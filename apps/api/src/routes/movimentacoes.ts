// ==========================================
// MOVIMENTAÇÕES DE ANIMAL (histórico)
// - Helper registrarMovimentacaoAnimal: chamado quando pastoId/loteId mudam.
// - Rotas de leitura: histórico do animal, do pasto, do lote e geral.
// O histórico geral ignora animais externos (externo = true).
// ==========================================
import { Router } from 'express';
import { Prisma, PrismaClient } from '@prisma/client';

// --------------------------------------------------
// Helper: grava movimentação quando pasto/lote mudam
// Compara "antes" e "depois" (ids) e grava uma linha para cada mudança.
// origemLabel/destinoLabel são congelados para sobreviver à exclusão do pasto/lote.
// --------------------------------------------------
export async function registrarMovimentacaoAnimal(
  db: Prisma.TransactionClient | PrismaClient,
  dados: {
    animalId: string;
    pastoAntesId?: string | null;
    pastoDepoisId?: string | null;
    loteAntesId?: string | null;
    loteDepoisId?: string | null;
    observacao?: string | null;
    criadoPor?: string | null;
  }
) {
  const {
    animalId,
    pastoAntesId,
    pastoDepoisId,
    loteAntesId,
    loteDepoisId,
    observacao,
    criadoPor,
  } = dados;

  // PASTO mudou?
  if ((pastoAntesId ?? null) !== (pastoDepoisId ?? null)) {
    const [origem, destino] = await Promise.all([
      pastoAntesId ? db.pasto.findUnique({ where: { id: pastoAntesId }, select: { nome: true } }) : null,
      pastoDepoisId ? db.pasto.findUnique({ where: { id: pastoDepoisId }, select: { nome: true } }) : null,
    ]);
    await db.movimentacaoAnimal.create({
      data: {
        animalId,
        tipo: 'PASTO',
        origemId: pastoAntesId ?? null,
        destinoId: pastoDepoisId ?? null,
        origemLabel: origem?.nome ?? (pastoAntesId ? 'Sem pasto' : null),
        destinoLabel: destino?.nome ?? (pastoDepoisId ? null : 'Sem pasto'),
        observacao: observacao ?? null,
        criadoPor: criadoPor ?? null,
      },
    });
  }

  // LOTE mudou?
  if ((loteAntesId ?? null) !== (loteDepoisId ?? null)) {
    const [origem, destino] = await Promise.all([
      loteAntesId ? db.lote.findUnique({ where: { id: loteAntesId }, select: { nome: true } }) : null,
      loteDepoisId ? db.lote.findUnique({ where: { id: loteDepoisId }, select: { nome: true } }) : null,
    ]);
    await db.movimentacaoAnimal.create({
      data: {
        animalId,
        tipo: 'LOTE',
        origemId: loteAntesId ?? null,
        destinoId: loteDepoisId ?? null,
        origemLabel: origem?.nome ?? (loteAntesId ? 'Sem lote' : null),
        destinoLabel: destino?.nome ?? (loteDepoisId ? null : 'Sem lote'),
        observacao: observacao ?? null,
        criadoPor: criadoPor ?? null,
      },
    });
  }
}

export default function movimentacoesRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    console.error('Erro em movimentações:', error);
    return res.status(500).json({ error: 'Erro ao processar movimentações.' });
  };

  // ==========================================
  // HISTÓRICO DE UM ANIMAL
  // ==========================================
  router.get('/animais/:id/movimentacoes', async (req, res) => {
    try {
      const animal = await prisma.animal.findFirst({
        where: { id: req.params.id, deletado: false },
        select: { id: true, identificacao: true, nome: true },
      });
      if (!animal) return res.status(404).json({ error: 'Animal não encontrado.' });

      const movs = await prisma.movimentacaoAnimal.findMany({
        where: { animalId: animal.id },
        orderBy: { data: 'desc' },
      });
      res.json({ animal, movimentacoes: movs });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // HISTÓRICO DE UM PASTO (entradas/saídas dos animais)
  // ==========================================
  router.get('/pastos/:id/movimentacoes', async (req, res) => {
    try {
      const pasto = await prisma.pasto.findFirst({
        where: { id: req.params.id, deletado: false },
        select: { id: true, nome: true },
      });
      if (!pasto) return res.status(404).json({ error: 'Pasto não encontrado.' });

      const movs = await prisma.movimentacaoAnimal.findMany({
        where: {
          tipo: 'PASTO',
          OR: [{ origemId: pasto.id }, { destinoId: pasto.id }],
        },
        include: { animal: { select: { identificacao: true, nome: true } } },
        orderBy: { data: 'desc' },
      });
      res.json({ pasto, movimentacoes: movs });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // HISTÓRICO DE UM LOTE
  // Mescla: movimentação de animais (entrou/saiu do lote) + movimentação
  // do lote inteiro entre pastos (MovimentacaoLote).
  // ==========================================
  router.get('/lotes/:id/movimentacoes', async (req, res) => {
    try {
      const lote = await prisma.lote.findFirst({
        where: { id: req.params.id, deletado: false },
        select: { id: true, nome: true },
      });
      if (!lote) return res.status(404).json({ error: 'Lote não encontrado.' });

      const [movAnimais, movLote] = await Promise.all([
        prisma.movimentacaoAnimal.findMany({
          where: {
            tipo: 'LOTE',
            OR: [{ origemId: lote.id }, { destinoId: lote.id }],
          },
          include: { animal: { select: { identificacao: true, nome: true } } },
          orderBy: { data: 'desc' },
        }),
        prisma.movimentacaoLote.findMany({
          where: { loteId: lote.id },
          include: { pastoOrigem: true, pastoDestino: true },
          orderBy: { data: 'desc' },
        }),
      ]);

      res.json({ lote, movimentacoesAnimais: movAnimais, movimentacoesLote: movLote });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // HISTÓRICO GERAL (tela de Movimentação)
  // Filtros: especie, tipo, animalId, pastoId, loteId, dataInicio, dataFim
  // Ignora animais externos (externo = true).
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const { especie, tipo, animalId, pastoId, loteId, dataInicio, dataFim } = req.query;
      const where: Prisma.MovimentacaoAnimalWhereInput = {};

      if (tipo) where.tipo = String(tipo).toUpperCase();
      if (animalId) where.animalId = String(animalId);
      if (pastoId) {
        where.OR = [{ origemId: String(pastoId) }, { destinoId: String(pastoId) }];
      }
      if (loteId) {
        where.OR = [{ origemId: String(loteId) }, { destinoId: String(loteId) }];
      }
      if (dataInicio || dataFim) {
        where.data = {};
        if (dataInicio) where.data.gte = new Date(String(dataInicio));
        if (dataFim) where.data.lte = new Date(String(dataFim));
      }

      // Filtro por espécie via relação do animal; sempre ignora externos
      where.animal = {
        ...(especie ? { especieId: String(especie).toUpperCase() } : {}),
        externo: false,
      };

      const movs = await prisma.movimentacaoAnimal.findMany({
        where,
        include: {
          animal: { select: { identificacao: true, nome: true, especie: { select: { id: true, nome: true } } } },
        },
        orderBy: { data: 'desc' },
        take: 500,
      });

      res.json(movs);
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}