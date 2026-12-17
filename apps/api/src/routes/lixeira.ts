// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function lixeiraRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ANIMAIS
  // ==========================================
  router.get('/animais', async (req, res) => {
    try {
      const animais = await prisma.animal.findMany({
        where: { deletado: true },
        include: { especie: true },
        orderBy: { deletadoEm: 'desc' },
      });
      res.json(animais);
    } catch (error) {
      console.error('Erro ao listar animais da lixeira:', error);
      res.status(500).json({ error: 'Erro ao listar animais da lixeira.' });
    }
  });

  router.put('/animais/:id/restaurar', async (req, res) => {
    try {
      const animal = await prisma.animal.findUnique({
        where: { id: req.params.id },
        include: { pasto: true },
      });
      if (!animal || !animal.deletado) {
        return res.status(404).json({ error: 'Animal não encontrado na lixeira.' });
      }

      await prisma.animal.update({
        where: { id: animal.id },
        data: {
          deletado: false,
          deletadoEm: null,
          // O pasto pode ter sido excluído depois do animal
          ...(animal.pasto?.deletado ? { pastoId: null } : {}),
        },
      });
      res.json({ message: 'Animal restaurado.' });
    } catch (error) {
      console.error('Erro ao restaurar animal:', error);
      res.status(500).json({ error: 'Erro ao restaurar animal.' });
    }
  });

  // ==========================================
  // PASTOS
  // ==========================================
  router.get('/pastos', async (req, res) => {
    try {
      const pastos = await prisma.pasto.findMany({
        where: { deletado: true },
        include: { especies: true },
        orderBy: { deletadoEm: 'desc' },
      });
      res.json(pastos);
    } catch (error) {
      console.error('Erro ao listar pastos da lixeira:', error);
      res.status(500).json({ error: 'Erro ao listar pastos da lixeira.' });
    }
  });

  router.put('/pastos/:id/restaurar', async (req, res) => {
    try {
      const { count } = await prisma.pasto.updateMany({
        where: { id: req.params.id, deletado: true },
        data: { deletado: false, deletadoEm: null },
      });
      if (count === 0) {
        return res.status(404).json({ error: 'Pasto não encontrado na lixeira.' });
      }
      res.json({ message: 'Pasto restaurado.' });
    } catch (error) {
      console.error('Erro ao restaurar pasto:', error);
      res.status(500).json({ error: 'Erro ao restaurar pasto.' });
    }
  });

  return router;
}
