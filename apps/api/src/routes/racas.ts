import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function racasRoutes(prisma: PrismaClient) {
  const router = Router();

  // --- RAÇAS ---
  router.get('/racas', async (req, res) => {
    try {
      const racas = await prisma.raca.findMany({ where: { deletado: false } });
      res.json(racas);
    } catch (error) { res.json([]); }
  });

  router.post('/racas', async (req, res) => {
    try {
      const { nome, especieId } = req.body;
      const nomeFormatado = nome.toUpperCase();
      const nova = await prisma.raca.create({ data: { id: nomeFormatado, nome: nomeFormatado, especieId } });
      res.status(201).json(nova);
    } catch (error) { res.status(500).json({ error: 'Erro ao criar raça.' }); }
  });

  router.delete('/racas/:id', async (req, res) => {
    try {
      await prisma.raca.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { res.status(500).json({ error: 'Erro ao excluir raça.' }); }
  });

  // --- CATEGORIAS ---
  router.get('/categorias', async (req, res) => {
    try {
      const categorias = await prisma.categoria.findMany({ where: { deletado: false } });
      res.json(categorias);
    } catch (error) { res.json([]); }
  });

  router.post('/categorias', async (req, res) => {
    try {
      const { nome, especieId } = req.body;
      const nomeFormatado = nome.toUpperCase();
      const nova = await prisma.categoria.create({ data: { id: nomeFormatado, nome: nomeFormatado, especieId } });
      res.status(201).json(nova);
    } catch (error) { res.status(500).json({ error: 'Erro ao criar categoria.' }); }
  });

  router.delete('/categorias/:id', async (req, res) => {
    try {
      await prisma.categoria.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { res.status(500).json({ error: 'Erro ao excluir categoria.' }); }
  });

  return router;
}