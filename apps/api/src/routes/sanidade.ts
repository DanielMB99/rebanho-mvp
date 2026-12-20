// ==========================================
// SANIDADE: aplicações (vacinas, vermífugos, medicamentos)
// Reaproveita o estoque (AplicacaoInsumo) e a despesa (Despesa + ParcelaCusto),
// então o custo entra no animal/cadeia sem duplicar.
// Animais externos (externo = true) são ignorados: existem só para genealogia.
// ==========================================
import { Router } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';
import {
  custoDaBaixa,
  deMilesimos,
  formatarQuantidade,
  lerQuantidadePositiva,
  paraMilesimos,
  retirar,
  Saldo,
  somar,
} from '../custos/estoque';
import { detalharParcelas, gravarDespesa, montarParcelas } from '../custos/lancamento';
import { paraCentavos, paraDecimal } from '../custos/rateio';
import { ErroValidacao, lerData } from './validacao';
import {
  OPCOES,
  alertasProximasDoses,
  calcularProximaDose,
} from '../sanidade/regras';

const texto = (valor: unknown) => String(valor ?? '').trim() || null;
const dia = (data: Date | null) => (data ? data.toISOString().slice(0, 10) : null);

type Insumo = NonNullable<Awaited<ReturnType<PrismaClient['insumo']['findFirst']>>>;

const saldoDe = (i: Insumo): Saldo => ({
  milesimos: paraMilesimos(i.quantidade.toFixed(3)),
  centavos: paraCentavos(i.valorEstoque.toFixed(2)),
});

class NaoEncontrado extends Error {}

export default function sanidadeRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof NaoEncontrado) return res.status(404).json({ error: error.message });
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error('Erro em sanidade:', error);
    return res.status(500).json({ error: 'Erro ao processar sanidade.' });
  };

  const buscarInsumo = async (db: Prisma.TransactionClient, id: string) => {
    const insumo = await db.insumo.findFirst({ where: { id, deletado: false } });
    if (!insumo) throw new NaoEncontrado('Insumo não encontrado.');
    return insumo;
  };

  const comInsumoTravado = <T>(
    id: string,
    acao: (db: Prisma.TransactionClient, insumo: Insumo) => Promise<T>
  ) =>
    prisma.$transaction(async (db) => {
      await db.$queryRaw`SELECT "id" FROM "Insumo" WHERE "id" = ${id} FOR UPDATE`;
      return acao(db, await buscarInsumo(db, id));
    });

  const gravarSaldo = (db: Prisma.TransactionClient, id: string, saldo: Saldo) =>
    db.insumo.update({
      where: { id },
      data: { quantidade: deMilesimos(saldo.milesimos), valorEstoque: paraDecimal(saldo.centavos) },
    });

  // ==========================================
  // HELPER: monta os rótulos legíveis dos destinos
  // Evita o front precisar buscar cada destino individualmente e impede
  // que o ID interno (cuid) apareça para o usuário.
  // ==========================================
  const montarRotulosDestino = async (lista: any[]) => {
    const idsPorTipo: Record<string, Set<string>> = {};
    for (const a of lista) {
      if (!a.destinoId) continue;
      if (!idsPorTipo[a.destinoTipo]) idsPorTipo[a.destinoTipo] = new Set();
      idsPorTipo[a.destinoTipo].add(a.destinoId);
    }

    const rotulos: Record<string, string> = {};

    // Animais e grupos (ambos ficam na tabela Animal) — ignora externos
    const idsAnimal = [
      ...(idsPorTipo.ANIMAL ? Array.from(idsPorTipo.ANIMAL) : []),
      ...(idsPorTipo.GRUPO ? Array.from(idsPorTipo.GRUPO) : []),
    ];
    if (idsAnimal.length > 0) {
      const animais = await prisma.animal.findMany({
        where: { id: { in: idsAnimal }, externo: false },
        select: { id: true, identificacao: true, nome: true, quantidade: true, registro: true },
      });
      for (const a of animais) {
        const base = a.nome ? `${a.identificacao} — ${a.nome}` : a.identificacao;
        const label = a.registro === 'GRUPO' ? `${base} (${a.quantidade} cabeças)` : base;
        rotulos[`${a.registro === 'GRUPO' ? 'GRUPO' : 'ANIMAL'}:${a.id}`] = label;
      }
    }

    // Lotes
    if (idsPorTipo.LOTE?.size) {
      const lotes = await prisma.lote.findMany({
        where: { id: { in: Array.from(idsPorTipo.LOTE) } },
        select: { id: true, nome: true },
      });
      for (const l of lotes) rotulos[`LOTE:${l.id}`] = l.nome;
    }

    // Ciclos
    if (idsPorTipo.CICLO?.size) {
      const ciclos = await prisma.ciclo.findMany({
        where: { id: { in: Array.from(idsPorTipo.CICLO) } },
        select: { id: true, nome: true },
      });
      for (const c of ciclos) rotulos[`CICLO:${c.id}`] = c.nome;
    }

    // Pastos
    if (idsPorTipo.PASTO?.size) {
      const pastos = await prisma.pasto.findMany({
        where: { id: { in: Array.from(idsPorTipo.PASTO) } },
        select: { id: true, nome: true },
      });
      for (const p of pastos) rotulos[`PASTO:${p.id}`] = p.nome;
    }

    return rotulos;
  };

  // ==========================================
  // OPÇÕES
  // ==========================================
  router.get('/opcoes', (req, res) => {
    res.json({
      via: OPCOES.via,
      destino: OPCOES.destino,
      rateio: OPCOES.rateio,
    });
  });

  // ==========================================
  // LISTAGEM E DETALHE
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const { insumoId, especie, animalId, dataInicio, dataFim } = req.query;
      const where: Prisma.SanidadeAplicacaoWhereInput = { deletado: false };
      if (insumoId) where.insumoId = String(insumoId);
      if (animalId) {
        where.OR = [
          { destinoTipo: 'ANIMAL', destinoId: String(animalId) },
          { destinoTipo: 'GRUPO', destinoId: String(animalId) },
        ];
      }
      if (dataInicio || dataFim) {
        where.data = {};
        if (dataInicio) where.data.gte = new Date(String(dataInicio));
        if (dataFim) where.data.lte = new Date(String(dataFim));
      }

      const lista = await prisma.sanidadeAplicacao.findMany({
        where,
        include: { insumo: true },
        orderBy: [{ data: 'desc' }, { createdAt: 'desc' }],
      });

      // Filtro opcional por espécie do destino — ignora animais externos
      let resultado = lista;
      if (especie) {
        const esp = String(especie).toUpperCase();
        const idsPorTipo: Record<string, Set<string>> = {
          ANIMAL: new Set(),
          GRUPO: new Set(),
          LOTE: new Set(),
          CICLO: new Set(),
          PASTO: new Set(),
        };
        const [animais, lotes, ciclos, pastos] = await Promise.all([
          prisma.animal.findMany({
            where: { especieId: esp, deletado: false, externo: false },
            select: { id: true, registro: true },
          }),
          prisma.lote.findMany({ where: { especieId: esp, deletado: false }, select: { id: true } }),
          prisma.ciclo.findMany({ where: { especieId: esp, deletado: false }, select: { id: true } }),
          prisma.pasto.findMany({ where: { especies: { some: { id: esp } }, deletado: false }, select: { id: true } }),
        ]);
        for (const a of animais) {
          if (a.registro === 'GRUPO') idsPorTipo.GRUPO.add(a.id);
          else idsPorTipo.ANIMAL.add(a.id);
        }
        for (const l of lotes) idsPorTipo.LOTE.add(l.id);
        for (const c of ciclos) idsPorTipo.CICLO.add(c.id);
        for (const p of pastos) idsPorTipo.PASTO.add(p.id);

        resultado = resultado.filter((r: any) => {
          if (r.destinoTipo === 'TODOS') return true;
          const set = idsPorTipo[r.destinoTipo] as Set<string> | undefined;
          return !!(set && r.destinoId && set.has(r.destinoId));
        });
      }

      const rotulos = await montarRotulosDestino(resultado);
      res.json(
        resultado.map((r: any) => ({
          ...r,
          destinoLabel:
            r.destinoTipo === 'TODOS'
              ? 'Todos os animais da espécie'
              : rotulos[`${r.destinoTipo}:${r.destinoId}`] || r.destinoId || '-',
        }))
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.get('/alertas', async (req, res) => {
    try {
      const hoje = new Date().toLocaleDateString('sv-SE');
      const aplicacoes = await prisma.sanidadeAplicacao.findMany({
        where: { deletado: false, proximaDose: { not: null } },
        include: { insumo: true },
        orderBy: { proximaDose: 'asc' },
      });
      const alertas = alertasProximasDoses(
        aplicacoes.map((a) => ({
          id: a.id,
          data: dia(a.data)!,
          carenciaDias: a.carenciaDias,
          proximaDose: dia(a.proximaDose),
          deletado: a.deletado,
        })),
        hoje
      );
      const porId = new Map(aplicacoes.map((a) => [a.id, a]));
      const rotulos = await montarRotulosDestino(aplicacoes);
      res.json(
        alertas.map((al) => {
          const a = porId.get(al.aplicacaoId);
          return {
            ...al,
            insumo: a?.insumo?.nome ?? null,
            destinoTipo: a?.destinoTipo ?? null,
            destinoId: a?.destinoId ?? null,
            destinoLabel:
              a?.destinoTipo === 'TODOS'
                ? 'Todos os animais da espécie'
                : rotulos[`${a?.destinoTipo}:${a?.destinoId}`] || a?.destinoId || '-',
          };
        })
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const aplicacao: any = await prisma.sanidadeAplicacao.findFirst({
        where: { id: req.params.id, deletado: false },
        include: { insumo: true, despesa: { include: { parcelas: true } } },
      });
      if (!aplicacao) throw new NaoEncontrado('Aplicação não encontrada.');
      const rotulos = await montarRotulosDestino([aplicacao]);
      res.json({
        ...aplicacao,
        destinoLabel:
          aplicacao.destinoTipo === 'TODOS'
            ? 'Todos os animais da espécie'
            : rotulos[`${aplicacao.destinoTipo}:${aplicacao.destinoId}`] || aplicacao.destinoId || '-',
      });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // REGISTRAR APLICAÇÃO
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
    const parcelas = await montarParcelas(
      db,
      custo,
      destinos.map((d, i) => ({
        ...d,
        valor: paraDecimal((custo * quantidades[i]) / milesimos),
      }))
    );
    return { data, milesimos, custo, parcelas };
  };

  router.post('/', async (req, res) => {
    try {
      const corpo = req.body ?? {};
      const insumoId = String(corpo.insumoId || '').trim();
      if (!insumoId) throw new ErroValidacao('Informe o insumo.');
      const destinoTipo = String(corpo.destinoTipo || '').toUpperCase();
      if (!OPCOES.destino.includes(destinoTipo)) throw new ErroValidacao('Destino inválido.');
      const destinoId = texto(corpo.destinoId);

      const via = texto(corpo.via);
      if (via && !OPCOES.via.includes(via)) throw new ErroValidacao('Via inválida.');
      const rateio = texto(corpo.rateio)?.toUpperCase() || null;
      if (rateio && !OPCOES.rateio.includes(rateio)) throw new ErroValidacao('Rateio inválido.');

      const aplicacao = await comInsumoTravado(insumoId, async (db, insumo) => {
        const { data, milesimos, custo, parcelas } = await calcular(db, insumo, corpo);

        // Aplica o rateio e gera a despesa com as parcelas
        await gravarSaldo(db, insumo.id, retirar(saldoDe(insumo), { milesimos, centavos: custo }));
        const quantidade = deMilesimos(milesimos);

        const despesa = await gravarDespesa(
          db,
          {
            descricao: `Sanidade: ${insumo.nome} (${formatarQuantidade(milesimos)} ${insumo.unidade})`,
            data,
            total: custo,
            origem: 'MANUAL',
          },
          parcelas
        );

        const aplicacaoInsumo = await db.aplicacaoInsumo.create({
          data: {
            insumoId: insumo.id,
            data,
            quantidade,
            custo: paraDecimal(custo),
            despesaId: despesa.id,
            createdAt: new Date(),
          },
        });

        // Próxima dose: explícita ou calculada pela periodicidade do insumo
        const dadosExtras = (insumo as any).dadosExtras ?? {};
        const periodicidade = Number(dadosExtras?.periodicidadeDias) || null;
        const proximaDose =
          corpo.proximaDose
            ? lerData(corpo.proximaDose, 'Próxima dose', true)
            : calcularProximaDose(dia(data)!, periodicidade);
        const carenciaDias =
          corpo.carenciaDias !== undefined && corpo.carenciaDias !== null
            ? Number(corpo.carenciaDias)
            : (Number(dadosExtras?.periodoCarenciaDias) || null);

        const sanidade = await db.sanidadeAplicacao.create({
          data: {
            insumoId: insumo.id,
            data,
            quantidade,
            dose: texto(corpo.dose),
            via,
            loteProduto: texto(corpo.loteProduto),
            carenciaDias: carenciaDias && carenciaDias > 0 ? carenciaDias : null,
            proximaDose: proximaDose ? new Date(proximaDose) : null,
            observacao: texto(corpo.observacao),
            destinoTipo,
            destinoId,
            rateio,
            rateioManual: corpo.rateioManual ?? undefined,
            aplicacaoInsumoId: aplicacaoInsumo.id,
            despesaId: despesa.id,
          },
        });
        return sanidade;
      });

      res.status(201).json(aplicacao);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // DESFAZER APLICAÇÃO
  // Devolve o estoque e marca a despesa como deletada.
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      const aplicacao = await prisma.sanidadeAplicacao.findFirst({
        where: { id: req.params.id, deletado: false },
        include: { aplicacaoInsumo: true },
      });
      if (!aplicacao) throw new NaoEncontrado('Aplicação não encontrada.');

      await comInsumoTravado(aplicacao.insumoId, async (db, insumo) => {
        const aplicacaoInsumo = aplicacao.aplicacaoInsumo;
        if (aplicacaoInsumo) {
          const saldo = somar(saldoDe(insumo), {
            milesimos: paraMilesimos(aplicacaoInsumo.quantidade.toFixed(3)),
            centavos: paraCentavos(aplicacaoInsumo.custo.toFixed(2)),
          });
          await gravarSaldo(db, insumo.id, saldo);
          const excluido = { deletado: true, deletadoEm: new Date() };
          await db.aplicacaoInsumo.update({ where: { id: aplicacaoInsumo.id }, data: excluido });
          await db.despesa.update({ where: { id: aplicacaoInsumo.despesaId }, data: excluido });
        } else if (aplicacao.despesaId) {
          await db.despesa.update({
            where: { id: aplicacao.despesaId },
            data: { deletado: true, deletadoEm: new Date() },
          });
        }
        await db.sanidadeAplicacao.update({
          where: { id: aplicacao.id },
          data: { deletado: true, deletadoEm: new Date() },
        });
      });

      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}