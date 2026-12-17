// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ehGestor, exigirGestor } from '../auth/sessao';

export default function lixeiraRoutes(prisma: PrismaClient) {
  const router = Router();

  // Total de cada tipo. Funcionários só para gestores (null para os demais).
  router.get('/contagem', async (req, res) => {
    try {
      const where = { deletado: true };
      const [animais, pastos, insumos, funcionarios] = await Promise.all([
        prisma.animal.count({ where }),
        prisma.pasto.count({ where }),
        prisma.insumo.count({ where }),
        ehGestor(res) ? prisma.funcionario.count({ where }) : null,
      ]);
      res.json({ animais, pastos, insumos, funcionarios });
    } catch (error) {
      console.error('Erro ao contar a lixeira:', error);
      res.status(500).json({ error: 'Erro ao contar a lixeira.' });
    }
  });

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

  // ==========================================
  // INSUMOS (voltam com o estoque que tinham)
  // ==========================================
  router.get('/insumos', async (req, res) => {
    try {
      const insumos = await prisma.insumo.findMany({
        where: { deletado: true },
        orderBy: { deletadoEm: 'desc' },
      });
      res.json(insumos);
    } catch (error) {
      console.error('Erro ao listar insumos da lixeira:', error);
      res.status(500).json({ error: 'Erro ao listar insumos da lixeira.' });
    }
  });

  router.put('/insumos/:id/restaurar', async (req, res) => {
    try {
      const insumo = await prisma.insumo.findFirst({
        where: { id: req.params.id, deletado: true },
      });
      if (!insumo) return res.status(404).json({ error: 'Insumo não encontrado na lixeira.' });
      const repetido = await prisma.insumo.count({
        where: { nome: insumo.nome, deletado: false },
      });
      if (repetido) {
        return res.status(400).json({ error: `Já existe um insumo ativo com o nome ${insumo.nome}.` });
      }
      await prisma.insumo.update({
        where: { id: insumo.id },
        data: { deletado: false, deletadoEm: null },
      });
      res.json({ message: 'Insumo restaurado.' });
    } catch (error) {
      console.error('Erro ao restaurar insumo:', error);
      res.status(500).json({ error: 'Erro ao restaurar insumo.' });
    }
  });

  // ==========================================
  // FUNCIONÁRIOS
  // ==========================================
  router.get('/funcionarios', exigirGestor, async (req, res) => {
    try {
      const funcionarios = await prisma.funcionario.findMany({
        where: { deletado: true },
        orderBy: { deletadoEm: 'desc' },
      });
      res.json(funcionarios);
    } catch (error) {
      console.error('Erro ao listar funcionários da lixeira:', error);
      res.status(500).json({ error: 'Erro ao listar funcionários da lixeira.' });
    }
  });

  router.put('/funcionarios/:id/restaurar', exigirGestor, async (req, res) => {
    try {
      const { count } = await prisma.funcionario.updateMany({
        where: { id: String(req.params.id), deletado: true },
        data: { deletado: false, deletadoEm: null },
      });
      if (count === 0) {
        return res.status(404).json({ error: 'Funcionário não encontrado na lixeira.' });
      }
      res.json({ message: 'Funcionário restaurado.' });
    } catch (error) {
      console.error('Erro ao restaurar funcionário:', error);
      res.status(500).json({ error: 'Erro ao restaurar funcionário.' });
    }
  });

  return router;
}
