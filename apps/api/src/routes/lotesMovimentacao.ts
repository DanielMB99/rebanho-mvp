// ==========================================
// MOVIMENTAÇÃO DE LOTE (mover o lote inteiro entre pastos)
// Animais externos (externo = true) ficam de fora da movimentação.
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ErroValidacao } from './validacao';
import { registrarMovimentacaoAnimal } from './movimentacoes';

class NaoEncontrado extends Error {}

// ==========================================
// REGRA: o pasto aceita o animal? (mesma lógica de animais.ts)
// ==========================================
function pastoAceita(
  pasto: any,
  situacao: string,
  especieId: string
): { ok: boolean; motivo?: string } {
  if (!pasto) return { ok: false, motivo: 'Pasto não encontrado.' };
  if (String(pasto.status).toUpperCase() === 'BLOQUEADO') {
    return { ok: false, motivo: 'Pasto BLOQUEADO não recebe animais.' };
  }
  const temEspecie = (pasto.especies || []).some((e: any) => e.id === especieId);
  if (!temEspecie) return { ok: false, motivo: 'Pasto não é compatível com a espécie.' };

  const fin = String(pasto.finalidade || 'EM PRODUCAO').toUpperCase();
  const sit = String(situacao || '').toUpperCase();
  const saudavel = sit === 'SAUDÁVEL';
  const quarentena = sit === 'EM QUARENTENA';
  const tratamento = sit === 'EM TRATAMENTO';

  if (fin === 'EM PRODUCAO' || fin === 'ATIVO') {
    return saudavel
      ? { ok: true }
      : { ok: false, motivo: 'Pasto EM PRODUCAO só recebe animal SAUDÁVEL.' };
  }
  if (fin === 'QUARENTENA') {
    return quarentena
      ? { ok: true }
      : { ok: false, motivo: 'Pasto de QUARENTENA só recebe animal EM QUARENTENA.' };
  }
  if (fin === 'TRATAMENTO') {
    return tratamento
      ? { ok: true }
      : { ok: false, motivo: 'Pasto de TRATAMENTO só recebe animal EM TRATAMENTO.' };
  }
  if (fin === 'ISOLAMENTO') {
    return quarentena || tratamento
      ? { ok: true }
      : { ok: false, motivo: 'Pasto de ISOLAMENTO só recebe EM QUARENTENA ou EM TRATAMENTO.' };
  }
  return { ok: true };
}

export default function lotesMovimentacaoRoutes(prisma: PrismaClient) {
  const router = Router();

  const responderErro = (res: any, error: unknown) => {
    if (error instanceof NaoEncontrado) return res.status(404).json({ error: error.message });
    if (error instanceof ErroValidacao) return res.status(400).json({ error: error.message });
    console.error('Erro em movimentação de lote:', error);
    return res.status(500).json({ error: 'Erro ao processar movimentação do lote.' });
  };

  // ==========================================
  // MOVER LOTE INTEIRO ENTRE PASTOS
  // ==========================================
  router.post('/:id/mover-pasto', async (req, res) => {
    try {
      const pastoDestinoId = String(req.body?.pastoDestinoId || '').trim() || null;

      const lote = await prisma.lote.findFirst({
        where: { id: req.params.id, deletado: false },
        include: {
          animais: {
            // Ignora externos: lote só contém animais reais
            where: { deletado: false, externo: false },
            select: { id: true, identificacao: true, situacao: true, especieId: true, pastoId: true },
          },
        },
      });
      if (!lote) throw new NaoEncontrado('Lote não encontrado.');
      if (lote.animais.length === 0) throw new ErroValidacao('O lote não tem animais.');

      let pastoDestino: any = null;
      if (pastoDestinoId) {
        pastoDestino = await prisma.pasto.findFirst({
          where: { id: pastoDestinoId, deletado: false },
          include: { especies: true },
        });
        if (!pastoDestino) throw new ErroValidacao('Pasto destino não encontrado.');

        const impedimentos: string[] = [];
        for (const a of lote.animais) {
          const check = pastoAceita(pastoDestino, a.situacao, a.especieId);
          if (!check.ok) impedimentos.push(`${a.identificacao}: ${check.motivo}`);
        }
        if (impedimentos.length > 0) {
          return res.status(400).json({
            error: 'Alguns animais impedem a movimentação.',
            impedimentos,
          });
        }
      }

      const pastoOrigemId = lote.animais[0]?.pastoId ?? null;

      await prisma.$transaction(async (db) => {
        // Atualiza apenas animais reais
        await db.animal.updateMany({
          where: { id: { in: lote.animais.map((a) => a.id) }, externo: false },
          data: { pastoId: pastoDestinoId },
        });

        // Registra movimentação (PASTO) para cada animal do lote
        for (const a of lote.animais) {
          await registrarMovimentacaoAnimal(db, {
            animalId: a.id,
            pastoAntesId: a.pastoId ?? null,
            pastoDepoisId: pastoDestinoId ?? null,
            observacao: `Lote ${lote.nome} movido de pasto`,
          });
        }

        await db.movimentacaoLote.create({
          data: {
            loteId: lote.id,
            pastoOrigemId,
            pastoDestinoId,
            observacao: String(req.body?.observacao || '').trim() || null,
          },
        });
      });

      res.json({ message: 'Lote movido com sucesso.' });
    } catch (error) {
      responderErro(res, error);
    }
  });

  // ==========================================
  // HISTÓRICO DE MOVIMENTAÇÃO DO LOTE
  // ==========================================
  router.get('/:id/movimentacoes', async (req, res) => {
    try {
      const lote = await prisma.lote.findFirst({ where: { id: req.params.id, deletado: false } });
      if (!lote) throw new NaoEncontrado('Lote não encontrado.');

      const movs = await prisma.movimentacaoLote.findMany({
        where: { loteId: req.params.id },
        include: { pastoOrigem: true, pastoDestino: true },
        orderBy: { data: 'desc' },
      });
      res.json(movs);
    } catch (error) {
      responderErro(res, error);
    }
  });

  return router;
}