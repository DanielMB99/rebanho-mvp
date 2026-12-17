// ==========================================
// DESPESAS
// Não há edição: para corrigir, exclua e lance de novo.
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { lerValorPositivo, montarParcelas, Parcela } from '../custos/lancamento';
import { paraDecimal } from '../custos/rateio';
import { ErroValidacao, lerData } from './validacao';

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

      res.json(
        despesas.map((d) => ({
          ...d,
          destinos: grupos
            .filter((g) => g.despesaId === d.id)
            .map((g) => ({
              cadeia: g.cadeiaId ? cadeias.get(g.cadeiaId) : null,
              item: g.itemId ? itens.get(g.itemId) : null,
              valor: g._sum.valor,
              animais: g._count.animalId,
            })),
        }))
      );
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
      if (!despesa) return res.status(404).json({ error: 'Despesa não encontrada.' });
      res.json(despesa);
    } catch (error) {
      responderErro(res, error);
    }
  });

  // Mostra como ficaria o rateio, sem gravar
  router.post('/simular', async (req, res) => {
    try {
      const { parcelas } = await lerDespesa(req.body);
      const animais = new Map(
        (
          await prisma.animal.findMany({
            where: { id: { in: parcelas.flatMap((p) => p.animalId ?? []) } },
            select: { id: true, identificacao: true, nome: true, quantidade: true },
          })
        ).map((a) => [a.id, a])
      );
      res.json(
        parcelas.map(({ centavos, ...p }: Parcela) => ({
          ...p,
          valor: paraDecimal(centavos),
          animal: p.animalId ? animais.get(p.animalId) : null,
        }))
      );
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.post('/', async (req, res) => {
    try {
      const { descricao, data, total, parcelas } = await lerDespesa(req.body);
      const despesa = await prisma.despesa.create({
        data: {
          descricao,
          data,
          valor: paraDecimal(total),
          parcelas: {
            createMany: {
              data: parcelas.map(({ centavos, ...p }) => ({ ...p, valor: paraDecimal(centavos) })),
            },
          },
        },
      });
      res.status(201).json(despesa);
    } catch (error) {
      responderErro(res, error);
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const { count } = await prisma.despesa.updateMany({
        where: { id: req.params.id, deletado: false },
        data: { deletado: true, deletadoEm: new Date() },
      });
      if (count === 0) return res.status(404).json({ error: 'Despesa não encontrada.' });
      res.status(204).send();
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}
