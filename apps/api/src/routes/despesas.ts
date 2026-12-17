// ==========================================
// DESPESAS
// Não há edição: para corrigir, exclua e lance de novo. As que vêm de insumo
// ou de pagamento só são desfeitas na origem, para não desencontrar os dois.
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { detalharParcelas, gravarDespesa, lerValorPositivo, montarParcelas } from '../custos/lancamento';
import { ehGestor } from '../auth/sessao';
import { paraCentavos, paraDecimal } from '../custos/rateio';
import { ErroValidacao, lerData } from './validacao';

// Quem não é gestor vê a folha do mês em uma linha só, sem nomes nem salários
function juntarFolha(despesas: any[]) {
  const folha = despesas.filter((d) => d.origem === 'PAGAMENTO');
  if (folha.length === 0) return despesas;

  const somar = (valores: any[]) =>
    paraDecimal(valores.reduce((acc: bigint, v) => acc + paraCentavos(v.toFixed(2)), 0n));
  const porDestino = new Map<string, any[]>();
  for (const x of folha.flatMap((d) => d.destinos)) {
    const chave = JSON.stringify([x.cadeia, x.item]);
    porDestino.set(chave, [...(porDestino.get(chave) ?? []), x]);
  }
  const linha = {
    id: 'folha',
    descricao: 'FOLHA DE PAGAMENTO',
    data: folha[0].data,
    origem: 'PAGAMENTO',
    valor: somar(folha.map((d) => d.valor)),
    destinos: [...porDestino.values()].map((xs) => ({
      cadeia: xs[0].cadeia,
      item: xs[0].item,
      valor: somar(xs.map((x) => x.valor)),
      animais: 0, // o mesmo animal pode estar em vários pagamentos
    })),
  };
  return [linha, ...despesas.filter((d) => d.origem !== 'PAGAMENTO')];
}

export default function despesasRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error('Erro em despesas:', error);
    return res.status(500).json({ error: 'Erro ao processar despesa.' });
  };

  const lerDespesa = async (corpo: any) => {
    const descricao = String(corpo?.descricao || '').trim();
    if (!descricao) throw new ErroValidacao('Informe a descrição.');
    const data = lerData(corpo.data, 'Data');
    const total = lerValorPositivo(corpo.valor, 'Valor');
    return { descricao, data, total, parcelas: await montarParcelas(prisma, total, corpo.destinos) };
  };

  // Lista do mês (?mes=AAAA-MM), com o resumo por cadeia de cada despesa
  router.get('/', async (req, res) => {
    try {
      const mes = String(req.query.mes || new Date().toISOString().slice(0, 7));
      const inicio = lerData(`${mes}-01`, 'Mês', true);
      const fim = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, 1));

      const despesas = await prisma.despesa.findMany({
        where: { deletado: false, data: { gte: inicio, lt: fim } },
        orderBy: [{ data: 'desc' }, { createdAt: 'desc' }],
      });
      const grupos = await prisma.parcelaCusto.groupBy({
        by: ['despesaId', 'cadeiaId', 'itemId'],
        where: { despesaId: { in: despesas.map((d) => d.id) } },
        _sum: { valor: true },
        _count: { animalId: true },
      });
      const cadeias = new Map((await prisma.cadeia.findMany()).map((c) => [c.id, c.nome]));
      const itens = new Map((await prisma.itemCadeia.findMany()).map((i) => [i.id, i.nome]));

      const lista = despesas.map((d) => ({
        ...d,
        destinos: grupos
          .filter((g) => g.despesaId === d.id)
          .map((g) => ({
            cadeia: g.cadeiaId ? cadeias.get(g.cadeiaId) : null,
            item: g.itemId ? itens.get(g.itemId) : null,
            valor: g._sum.valor,
            animais: g._count.animalId,
          })),
      }));
      res.json(ehGestor(res) ? lista : juntarFolha(lista));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const despesa = await prisma.despesa.findFirst({
        where: { id: req.params.id, deletado: false },
        include: {
          parcelas: {
            include: {
              cadeia: { select: { nome: true } },
              item: { select: { nome: true } },
              animal: { select: { identificacao: true, nome: true, quantidade: true } },
            },
            orderBy: [{ cadeiaId: 'asc' }, { animal: { identificacao: 'asc' } }],
          },
        },
      });
      // O total de um pagamento é o salário de alguém
      if (!despesa || (despesa.origem === 'PAGAMENTO' && !ehGestor(res))) {
        return res.status(404).json({ error: 'Despesa não encontrada.' });
      }
      res.json(despesa);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // Mostra como ficaria o rateio, sem gravar
  router.post('/simular', async (req, res) => {
    try {
      const { parcelas } = await lerDespesa(req.body);
      res.json(await detalharParcelas(prisma, parcelas));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/', async (req, res) => {
    try {
      const { parcelas, ...dados } = await lerDespesa(req.body);
      res.status(201).json(await gravarDespesa(prisma, { ...dados, origem: 'MANUAL' }, parcelas));
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const { count } = await prisma.despesa.updateMany({
        where: { id: req.params.id, deletado: false, origem: 'MANUAL' },
        data: { deletado: true, deletadoEm: new Date() },
      });
      if (count === 0) {
        const automatica = await prisma.despesa.count({
          where: { id: req.params.id, deletado: false },
        });
        if (automatica) {
          throw new ErroValidacao('Esta despesa vem de um insumo ou pagamento: desfaça-a por lá.');
        }
        return res.status(404).json({ error: 'Despesa não encontrada.' });
      }
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}
