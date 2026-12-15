// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function racasRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ROTAS DE RAÇAS
  // ==========================================

  // Lista todas as raças (com filtro opcional por espécie)
  router.get('/racas', async (req, res) => {
    try {
      const { especie } = req.query;
      const where: any = { deletado: false };
      if (especie) where.especieId = String(especie).toUpperCase();

      const racas = await prisma.raca.findMany({ where });
      res.json(racas);
    } catch (error) { res.json([]); }
  });

  // Cadastra uma nova raça
  router.post('/racas', async (req, res) => {
    try {
      const { nome, especieId } = req.body;
      const nomeFormatado = nome.toUpperCase();
      const nova = await prisma.raca.create({ data: { id: nomeFormatado, nome: nomeFormatado, especieId } });
      res.status(201).json(nova);
    } catch (error) { res.status(500).json({ error: 'Erro ao criar raça.' }); }
  });

  // Exclui uma raça (Soft Delete)
  router.delete('/racas/:id', async (req, res) => {
    try {
      await prisma.raca.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { res.status(500).json({ error: 'Erro ao excluir raça.' }); }
  });

  // ==========================================
  // ROTAS DE CATEGORIAS
  // ==========================================

  // Lista todas as categorias (com filtro opcional por espécie)
  router.get('/categorias', async (req, res) => {
    try {
      const { especie } = req.query;
      const where: any = { deletado: false };
      if (especie) where.especieId = String(especie).toUpperCase();

      const categorias = await prisma.categoria.findMany({ where });
      res.json(categorias);
    } catch (error) { res.json([]); }
  });

  // Cadastra uma nova categoria
  router.post('/categorias', async (req, res) => {
    try {
      const { nome, especieId } = req.body;
      const nomeFormatado = nome.toUpperCase();
      const nova = await prisma.categoria.create({ data: { id: nomeFormatado, nome: nomeFormatado, especieId } });
      res.status(201).json(nova);
    } catch (error) { res.status(500).json({ error: 'Erro ao criar categoria.' }); }
  });

  // Exclui uma categoria (Soft Delete)
  router.delete('/categorias/:id', async (req, res) => {
    try {
      await prisma.categoria.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { res.status(500).json({ error: 'Erro ao excluir categoria.' }); }
  });

  return router;
}