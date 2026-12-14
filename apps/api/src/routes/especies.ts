// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function especiesRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // LISTAR ESPÉCIES (ABAS)
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const especies = await prisma.especie.findMany({ where: { deletado: false } });
      res.json(especies);
    } catch (error) { res.json([]); }
  });

  // ==========================================
  // CRIAR NOVA ESPÉCIE
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const { nome } = req.body;
      const nomeFormatado = nome.toUpperCase();
      const nova = await prisma.especie.create({ data: { id: nomeFormatado, nome: nomeFormatado } });
      res.status(201).json(nova);
    } catch (error) { res.status(500).json({ error: 'Erro ao criar espécie.' }); }
  });

  // ==========================================
  // EXCLUIR ESPÉCIE (SOFT DELETE)
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      // Verifica se existem animais vinculados a essa espécie
      const animais = await prisma.animal.findMany({
        where: { especieId: req.params.id, deletado: false }
      });

      if (animais.length > 0) {
        return res.status(400).json({ 
          error: `Não é possível excluir. Existem ${animais.length} animais cadastrados nesta espécie.` 
        });
      }

      // Se não houver animais, faz o Soft Delete
      await prisma.especie.update({
        where: { id: req.params.id },
        data: { deletado: true, deletadoEm: new Date() }
      });
      
      res.status(204).send();
    } catch (error) {
      console.error("Erro ao excluir espécie:", error);
      res.status(500).json({ error: 'Erro ao excluir espécie.' });
    }
  });

  return router;
}