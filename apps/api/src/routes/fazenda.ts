// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function fazendaRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // GET /api/fazenda
  // Retorna a fazenda (a primeira não deletada). Se não existir, cria padrão.
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      let fazenda = await prisma.fazenda.findFirst({
        where: { deletado: false },
        orderBy: { createdAt: 'asc' },
      });

      if (!fazenda) {
        fazenda = await prisma.fazenda.create({
          data: {
            nome: 'Fazenda Agrologix',
          },
        });
      }

      res.json(fazenda);
    } catch (error) {
      console.error('Erro ao buscar fazenda:', error);
      res.status(500).json({ error: 'Erro ao buscar fazenda.' });
    }
  });

  // ==========================================
  // PUT /api/fazenda
  // Atualiza a fazenda (cria se ainda não existir)
  // ==========================================
  router.put('/', async (req, res) => {
    try {
      const {
        nome,
        cidade,
        estado,
        telefone,
        email,
        cnpj,
        inscricaoEstadual,
      } = req.body;

      if (!nome || String(nome).trim().length === 0) {
        return res.status(400).json({ error: 'Informe o nome da fazenda.' });
      }

      let fazenda = await prisma.fazenda.findFirst({
        where: { deletado: false },
        orderBy: { createdAt: 'asc' },
      });

      const data = {
        nome: String(nome).trim(),
        cidade: cidade ? String(cidade).trim() : null,
        estado: estado ? String(estado).trim().toUpperCase() : null,
        telefone: telefone ? String(telefone).trim() : null,
        email: email ? String(email).trim().toLowerCase() : null,
        cnpj: cnpj ? String(cnpj).trim() : null,
        inscricaoEstadual: inscricaoEstadual ? String(inscricaoEstadual).trim() : null,
      };

      if (!fazenda) {
        fazenda = await prisma.fazenda.create({ data });
      } else {
        fazenda = await prisma.fazenda.update({
          where: { id: fazenda.id },
          data,
        });
      }

      res.json(fazenda);
    } catch (error) {
      console.error('Erro ao salvar fazenda:', error);
      res.status(500).json({ error: 'Erro ao salvar fazenda.' });
    }
  });

  return router;
}