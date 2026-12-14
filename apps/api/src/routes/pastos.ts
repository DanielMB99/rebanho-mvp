import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { calcularStatusPasto } from './utils';

export default function pastosRoutes(prisma: PrismaClient) {
  const router = Router();

  // ROTA GET: Listar pastos (com contagem de animais)
  router.get('/', async (req, res) => {
    try {
      const { status } = req.query;
      const where: any = { deletado: false }; 
      if (status) where.status = String(status).toUpperCase();
      
      const pastos = await prisma.pasto.findMany({ 
        where, 
        include: { 
          especies: true,
          _count: { select: { animais: true } } // <-- AQUI ESTÁ A MÁGICA
        } 
      });
      res.json(pastos);
    } catch (error) { 
      console.error("Erro ao listar pastos:", error);
      res.json([]); 
    }
  });

  // ROTA POST: Criar pasto
  router.post('/', async (req, res) => {
    try {
      const { nome, hectares, tipo, situacao, especiesIds } = req.body;
      const statusCalculado = calcularStatusPasto(situacao);
      const nomeFormatado = nome.toUpperCase();

      const novoPasto = await prisma.pasto.create({
        data: {
          id: nomeFormatado,
          nome: nomeFormatado,
          hectares: parseFloat(hectares),
          tipo: tipo.toUpperCase(),
          situacao: situacao.toUpperCase(),
          status: statusCalculado,
          especies: tipo === 'MULTICULTURA' && especiesIds ? {
            connect: especiesIds.map((id: string) => ({ id }))
          } : undefined
        }
      });
      res.status(201).json(novoPasto);
    } catch (error) { 
      console.error("Erro ao criar pasto:", error);
      res.status(500).json({ error: 'Erro ao cadastrar pasto.' }); 
    }
  });

  // ROTA PUT: Editar pasto (necessária para o clique duplo funcionar)
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, hectares, tipo, situacao, especiesIds } = req.body;
      
      const statusCalculado = calcularStatusPasto(situacao);
      const nomeFormatado = nome.toUpperCase();

      const pastoAtualizado = await prisma.pasto.update({
        where: { id: id },
        data: {
          nome: nomeFormatado,
          hectares: parseFloat(hectares),
          tipo: tipo.toUpperCase(),
          situacao: situacao.toUpperCase(),
          status: statusCalculado,
          especies: {
            set: [], // Limpa as conexões antigas
            connect: tipo === 'MULTICULTURA' && especiesIds ? especiesIds.map((eId: string) => ({ id: eId })) : []
          }
        }
      });
      res.json(pastoAtualizado);
    } catch (error) { 
      console.error("Erro ao editar pasto:", error);
      res.status(500).json({ error: 'Erro ao editar pasto.' }); 
    }
  });

  // ROTA DELETE: Mover pasto para a lixeira
  router.delete('/:id', async (req, res) => {
    try {
      const animais = await prisma.animal.findMany({ where: { pastoId: req.params.id, deletado: false } });
      if (animais.length > 0) return res.status(400).json({ error: 'Não é possível excluir pasto com animais.' });
      
      await prisma.pasto.update({ where: { id: req.params.id }, data: { deletado: true, deletadoEm: new Date() } });
      res.status(204).send();
    } catch (error) { 
      console.error("Erro ao excluir pasto:", error);
      res.status(500).json({ error: 'Erro ao excluir pasto.' }); 
    }
  });

  return router;
}