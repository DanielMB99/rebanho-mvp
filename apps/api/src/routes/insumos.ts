// ==========================================
// INSUMOS: catálogo, compras (entradas) e aplicações
// A aplicação gera uma despesa, então rateio e cadeias seguem uma regra só.
// Não há edição de movimento: para corrigir, desfaça e lance de novo.
// ==========================================
import { Router } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';
import {
  custoDaBaixa,
  deMilesimos,
  formatarQuantidade,
  lerQuantidade,
  lerQuantidadePositiva,
  paraMilesimos,
  retirar,
  Saldo,
  somar,
} from '../custos/estoque';
import { detalharParcelas, gravarDespesa, lerValorPositivo, montarParcelas } from '../custos/lancamento';
import { dividir, paraCentavos, paraDecimal } from '../custos/rateio';
import { ErroValidacao, lerData } from './validacao';

const CATEGORIAS: Record<string, string[]> = {
  REBANHO: [
    'RAÇÃO', 'SUPLEMENTO', 'SAL MINERAL', 'VACINA', 'MEDICAMENTO', 'VERMÍFUGO', 'HIGIENE',
    'REPRODUÇÃO', 'OUTROS',
  ],
  PLANTACAO: ['SEMENTE', 'ADUBO', 'DEFENSIVO', 'CORRETIVO', 'OUTROS'],
  MAQUINARIO: ['COMBUSTÍVEL', 'LUBRIFICANTE', 'FILTRO', 'PEÇA', 'OUTROS'],
  FAZENDA: [
    'EPI', 'UNIFORME', 'ALIMENTAÇÃO', 'LIMPEZA', 'MANUTENÇÃO PREDIAL', 'FERRAMENTA', 'EMBALAGEM',
    'OUTROS',
  ],
};
const UNIDADES = ['KG', 'TON', 'G', 'L', 'ML', 'DOSE', 'UN', 'PAR', 'SACO', 'CAIXA', 'M', 'M3'];

const texto = (valor: unknown) => String(valor ?? '').trim().toUpperCase();

function lerInsumo(corpo: any) {
  const nome = texto(corpo?.nome);
  const modulo = texto(corpo?.modulo);
  const categoria = texto(corpo?.categoria);
  const unidade = texto(corpo?.unidade);
  if (!nome) throw new ErroValidacao('Informe o nome do insumo.');
  if (!Object.hasOwn(CATEGORIAS, modulo)) throw new ErroValidacao('Setor inválido.');
  if (!CATEGORIAS[modulo].includes(categoria)) {
    throw new ErroValidacao('Categoria inválida para este setor.');
  }
  if (!UNIDADES.includes(unidade)) throw new ErroValidacao('Unidade inválida.');
  return {
    nome,
    modulo,
    categoria,
    unidade,
    fornecedor: texto(corpo.fornecedor) || null,
    estoqueMinimo: deMilesimos(lerQuantidade(corpo.estoqueMinimo, 'Estoque mínimo')),
  };
}

type Insumo = NonNullable<Awaited<ReturnType<PrismaClient['insumo']['findFirst']>>>;

const saldoDe = (i: Insumo): Saldo => ({
  milesimos: paraMilesimos(i.quantidade.toFixed(3)),
  centavos: paraCentavos(i.valorEstoque.toFixed(2)),
});

const apresentar = (i: Insumo) => ({
  ...i,
  custoMedio: i.quantidade.isZero() ? null : i.valorEstoque.div(i.quantidade).toFixed(4),
  abaixoDoMinimo: i.quantidade.lt(i.estoqueMinimo),
});

class NaoEncontrado extends Error {}

export default function insumosRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof NaoEncontrado) return res.status(404).json({ error: error.message });
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error('Erro em insumos:', error);
    return res.status(500).json({ error: 'Erro ao processar insumo.' });
  };

  const buscar = async (db: Prisma.TransactionClient, id: string) => {
    const insumo = await db.insumo.findFirst({ where: { id, deletado: false } });
    if (!insumo) throw new NaoEncontrado('Insumo não encontrado.');
    return insumo;
  };

  // Segura a linha do insumo até o fim da transação: um movimento por vez
  const comInsumoTravado = <T>(
    id: string,
    acao: (db: Prisma.TransactionClient, insumo: Insumo) => Promise<T>
  ) =>
    prisma.$transaction(async (db) => {
      await db.$queryRaw`SELECT "id" FROM "Insumo" WHERE "id" = ${id} FOR UPDATE`;
      return acao(db, await buscar(db, id));
    });

  const gravarSaldo = (db: Prisma.TransactionClient, id: string, saldo: Saldo) =>
    db.insumo.update({
      where: { id },
      data: { quantidade: deMilesimos(saldo.milesimos), valorEstoque: paraDecimal(saldo.centavos) },
    });

  const exigirNomeLivre = async (nome: string, ignorarId?: string) => {
    const repetido = await prisma.insumo.findFirst({
      where: { nome, deletado: false, id: ignorarId ? { not: ignorarId } : undefined },
    });
    if (repetido) throw new ErroValidacao(`Já existe um insumo com o nome ${nome}.`);
  };

  // ==========================================
  // CATÁLOGO
  // ==========================================
  router.get('/opcoes', (req, res) => {
    res.json({ categorias: CATEGORIAS, unidades: UNIDADES });
  });

  router.get('/', async (req, res) => {
    try {
      const insumos = await prisma.insumo.findMany({
        where: { deletado: false },
        orderBy: { nome: 'asc' },
      });
      res.json(insumos.map(apresentar));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const insumo = await buscar(prisma, req.params.id);
      const where = { insumoId: insumo.id, deletado: false };
      const [entradas, aplicacoes] = await Promise.all([
        prisma.entradaEstoque.findMany({ where }),
        prisma.aplicacaoInsumo.findMany({ where }),
      ]);
      const movimentos = [
        ...entradas.map((e) => ({ ...e, tipo: 'ENTRADA' })),
        ...aplicacoes.map(({ custo, ...a }) => ({ ...a, valor: custo, tipo: 'APLICACAO' })),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      res.json({ ...apresentar(insumo), movimentos });
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/', async (req, res) => {
    try {
      const dados = lerInsumo(req.body);
      await exigirNomeLivre(dados.nome);
      res.status(201).json(apresentar(await prisma.insumo.create({ data: dados })));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.put('/:id', async (req, res) => {
    try {
      const dados = lerInsumo(req.body);
      await exigirNomeLivre(dados.nome, req.params.id);
      const insumo = await comInsumoTravado(req.params.id, async (db, atual) => {
        if (dados.unidade !== atual.unidade) {
          const where = { insumoId: atual.id, deletado: false };
          const movimentos =
            (await db.entradaEstoque.count({ where })) + (await db.aplicacaoInsumo.count({ where }));
          if (movimentos > 0) {
            throw new ErroValidacao('A unidade não muda depois do primeiro movimento de estoque.');
          }
        }
        return db.insumo.update({ where: { id: atual.id }, data: dados });
      });
      res.json(apresentar(insumo));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      await comInsumoTravado(req.params.id, (db, insumo) =>
        db.insumo.update({
          where: { id: insumo.id },
          data: { deletado: true, deletadoEm: new Date() },
        })
      );
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // ENTRADAS (COMPRAS)
  // ==========================================
  router.post('/:id/entradas', async (req, res) => {
    try {
      const corpo = req.body ?? {};
      const data = lerData(corpo.data, 'Data');
      const parte = {
        milesimos: lerQuantidadePositiva(corpo.quantidade),
        centavos: lerValorPositivo(corpo.valor, 'Valor total'),
      };
      const validade = corpo.validade ? lerData(corpo.validade, 'Validade', true) : null;

      const entrada = await comInsumoTravado(req.params.id, async (db, insumo) => {
        await gravarSaldo(db, insumo.id, somar(saldoDe(insumo), parte));
        return db.entradaEstoque.create({
          data: {
            insumoId: insumo.id,
            data,
            quantidade: deMilesimos(parte.milesimos),
            valor: paraDecimal(parte.centavos),
            fornecedor: texto(corpo.fornecedor) || insumo.fornecedor,
            loteProduto: texto(corpo.loteProduto) || null,
            validade,
            createdAt: new Date(), // dentro da trava: define a ordem dos movimentos
          },
        });
      });
      res.status(201).json(entrada);
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id/entradas/:entradaId', async (req, res) => {
    try {
      await comInsumoTravado(req.params.id, async (db, insumo) => {
        const entrada = await db.entradaEstoque.findFirst({
          where: { id: req.params.entradaId, insumoId: insumo.id, deletado: false },
        });
        if (!entrada) throw new NaoEncontrado('Entrada não encontrada.');
        // O custo das aplicações seguintes foi calculado com esta compra
        const posteriores = await db.aplicacaoInsumo.count({
          where: { insumoId: insumo.id, deletado: false, createdAt: { gte: entrada.createdAt } },
        });
        if (posteriores > 0) {
          throw new ErroValidacao('Há aplicações lançadas depois desta entrada. Desfaça-as antes.');
        }
        const saldo = retirar(saldoDe(insumo), {
          milesimos: paraMilesimos(entrada.quantidade.toFixed(3)),
          centavos: paraCentavos(entrada.valor.toFixed(2)),
        });
        await gravarSaldo(db, insumo.id, saldo);
        await db.entradaEstoque.update({
          where: { id: entrada.id },
          data: { deletado: true, deletadoEm: new Date() },
        });
      });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // APLICAÇÕES
  // Os destinos dividem a quantidade; o valor de cada um sai do custo médio.
  // ==========================================
  const calcular = async (db: Prisma.TransactionClient, insumo: Insumo, corpo: any) => {
    const data = lerData(corpo?.data, 'Data');
    const milesimos = lerQuantidadePositiva(corpo.quantidade);
    const custo = custoDaBaixa(saldoDe(insumo), milesimos);
    if (custo === 0n) throw new ErroValidacao('A quantidade é pequena demais: custa menos de um centavo.');

    const destinos = corpo.destinos ?? [];
    if (!Array.isArray(destinos)) throw new ErroValidacao('Destinos inválidos.');
    if (destinos.some((d) => d?.rateio === 'MANUAL')) {
      throw new ErroValidacao('Para insumos, informe a quantidade de cada animal (rateio por consumo).');
    }
    const quantidades =
      destinos.length === 1 ? [milesimos] : destinos.map((d) => lerQuantidadePositiva(d?.quantidade));
    const soma = quantidades.reduce((acc, q) => acc + q, 0n);
    if (destinos.length > 0 && soma !== milesimos) {
      throw new ErroValidacao(
        `A soma dos destinos (${formatarQuantidade(soma)}) é diferente da quantidade (${formatarQuantidade(milesimos)}).`
      );
    }
    const partes =
      destinos.length === 0
        ? []
        : dividir(custo, quantidades.map((q, i) => ({ id: String(i), peso: Number(q) / 1000 })));
    const parcelas = await montarParcelas(
      db,
      custo,
      destinos.map((d, i) => ({ ...d, valor: paraDecimal(partes[i].centavos) }))
    );
    return { data, milesimos, custo, parcelas };
  };

  router.post('/:id/aplicacoes/simular', async (req, res) => {
    try {
      const { custo, parcelas } = await calcular(
        prisma,
        await buscar(prisma, req.params.id),
        req.body
      );
      res.json({ custo: paraDecimal(custo), parcelas: await detalharParcelas(prisma, parcelas) });
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/:id/aplicacoes', async (req, res) => {
    try {
      const aplicacao = await comInsumoTravado(req.params.id, async (db, insumo) => {
        const { data, milesimos, custo, parcelas } = await calcular(db, insumo, req.body);
        // Quem conferiu viu um custo; outra compra ou baixa pode tê-lo mudado
        const conferido = req.body.custoConferido;
        if (conferido !== undefined && conferido !== paraDecimal(custo)) {
          throw new ErroValidacao('O estoque mudou desde a conferência. Confira o custo de novo.');
        }
        await gravarSaldo(db, insumo.id, retirar(saldoDe(insumo), { milesimos, centavos: custo }));
        const quantidade = deMilesimos(milesimos);
        const despesa = await gravarDespesa(
          db,
          {
            descricao: `${insumo.nome} (${formatarQuantidade(milesimos)} ${insumo.unidade})`,
            data,
            total: custo,
            origem: 'INSUMO',
          },
          parcelas
        );
        return db.aplicacaoInsumo.create({
          data: {
            insumoId: insumo.id,
            data,
            quantidade,
            custo: paraDecimal(custo),
            despesaId: despesa.id,
            createdAt: new Date(),
          },
        });
      });
      res.status(201).json(aplicacao);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // Desfazer devolve a quantidade e o valor que saíram
  router.delete('/:id/aplicacoes/:aplicacaoId', async (req, res) => {
    try {
      await comInsumoTravado(req.params.id, async (db, insumo) => {
        const aplicacao = await db.aplicacaoInsumo.findFirst({
          where: { id: req.params.aplicacaoId, insumoId: insumo.id, deletado: false },
        });
        if (!aplicacao) throw new NaoEncontrado('Aplicação não encontrada.');
        const saldo = somar(saldoDe(insumo), {
          milesimos: paraMilesimos(aplicacao.quantidade.toFixed(3)),
          centavos: paraCentavos(aplicacao.custo.toFixed(2)),
        });
        await gravarSaldo(db, insumo.id, saldo);
        const excluido = { deletado: true, deletadoEm: new Date() };
        await db.aplicacaoInsumo.update({ where: { id: aplicacao.id }, data: excluido });
        await db.despesa.update({ where: { id: aplicacao.despesaId }, data: excluido });
      });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}
