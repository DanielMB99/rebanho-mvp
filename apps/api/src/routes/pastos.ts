// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { calcularStatusPasto } from './utils';
import { cabecasPorPasto } from './dashboardHelpers';

// ==========================================
// FINALIDADES VÁLIDAS
// ==========================================
const FINALIDADES_VALIDAS = ['EM PRODUCAO', 'QUARENTENA', 'TRATAMENTO', 'ISOLAMENTO'];

function normalizarFinalidade(finalidade: any): string {
  const f = String(finalidade || '').toUpperCase().trim();

  if (FINALIDADES_VALIDAS.includes(f)) return f;

  // Aceita variações com acento/legado
  if (f === 'EM PRODUÇÃO' || f === 'PRODUCAO' || f === 'PRODUÇÃO' || f === 'ATIVO') {
    return 'EM PRODUCAO';
  }

  return 'EM PRODUCAO';
}

export default function pastosRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ROTA GET: LISTAR PASTOS
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const { status, especie } = req.query;
      const where: any = { deletado: false };

      // Filtro por status (ATIVO, INATIVO, BLOQUEADO)
      if (status) where.status = String(status).toUpperCase();

      // Filtro por espécie (funciona para monocultura e multicultura)
      if (especie) {
        where.especies = { some: { id: String(especie).toUpperCase() } };
      }

      const pastos = await prisma.pasto.findMany({
        where,
        include: {
          especies: true,
        },
      });
      // Conta cabeças, não registros: um grupo vale pela sua quantidade
      const cabecas = await cabecasPorPasto(prisma);
      res.json(pastos.map((p) => ({ ...p, _count: { animais: cabecas.get(p.id) ?? 0 } })));
    } catch (error) {
      console.error('Erro ao listar pastos:', error);
      res.json([]);
    }
  });

  // ==========================================
  // ROTA POST: CRIAR PASTO (tipo calculado automaticamente)
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const { nome, hectares, situacao, especiesIds, finalidade } = req.body;

      // Validação: precisa ter pelo menos uma espécie
      if (!especiesIds || especiesIds.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos uma espécie para o pasto.' });
      }

      // O sistema define o tipo automaticamente
      const tipoCalculado = especiesIds.length === 1 ? 'MONOCULTURA' : 'MULTICULTURA';

      const statusCalculado = calcularStatusPasto(situacao);
      const finalidadeCalculada = normalizarFinalidade(finalidade);
      const nomeFormatado = String(nome || '').trim().toUpperCase();

      if (!nomeFormatado) {
        return res.status(400).json({ error: 'Informe o nome do pasto.' });
      }

      const novoPasto = await prisma.pasto.create({
        data: {
          id: nomeFormatado,
          nome: nomeFormatado,
          hectares: parseFloat(hectares),
          tipo: tipoCalculado,
          finalidade: finalidadeCalculada,
          situacao: String(situacao || '').toUpperCase(),
          status: statusCalculado,
          especies: {
            connect: especiesIds.map((id: string) => ({ id })),
          },
        },
      });
      res.status(201).json(novoPasto);
    } catch (error) {
      console.error('Erro ao criar pasto:', error);
      res.status(500).json({ error: 'Erro ao cadastrar pasto. Verifique se ele já existe.' });
    }
  });

  // ==========================================
  // ROTA PUT: EDITAR PASTO (tipo recalculado automaticamente)
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, hectares, situacao, especiesIds, finalidade } = req.body;

      // Validação: precisa ter pelo menos uma espécie
      if (!especiesIds || especiesIds.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos uma espécie para o pasto.' });
      }

      const tipoCalculado = especiesIds.length === 1 ? 'MONOCULTURA' : 'MULTICULTURA';
      const statusCalculado = calcularStatusPasto(situacao);
      const finalidadeCalculada = normalizarFinalidade(finalidade);
      const nomeFormatado = String(nome || '').trim().toUpperCase();

      const pastoAtualizado = await prisma.pasto.update({
        where: { id },
        data: {
          nome: nomeFormatado,
          hectares: parseFloat(hectares),
          tipo: tipoCalculado,
          finalidade: finalidadeCalculada,
          situacao: String(situacao || '').toUpperCase(),
          status: statusCalculado,
          especies: {
            set: [],
            connect: especiesIds.map((eId: string) => ({ id: eId })),
          },
        },
      });
      res.json(pastoAtualizado);
    } catch (error) {
      console.error('Erro ao editar pasto:', error);
      res.status(500).json({ error: 'Erro ao editar pasto.' });
    }
  });

  // ==========================================
  // ROTA DELETE: MOVER PASTO PARA A LIXEIRA
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      // Verifica se há animais no pasto antes de excluir
      const animais = await prisma.animal.findMany({
        where: { pastoId: req.params.id, deletado: false },
      });

      if (animais.length > 0) {
        return res.status(400).json({
          error: `Não é possível excluir. Existem ${animais.length} animais neste pasto.`,
        });
      }

      // Soft Delete
      await prisma.pasto.update({
        where: { id: req.params.id },
        data: { deletado: true, deletadoEm: new Date() },
      });
      res.status(204).send();
    } catch (error) {
      console.error('Erro ao excluir pasto:', error);
      res.status(500).json({ error: 'Erro ao excluir pasto.' });
    }
  });

  return router;
}