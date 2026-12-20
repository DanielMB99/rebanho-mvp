// ==========================================
// IMPORTAÇÕES E CONFIGURAÇÃO
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { calcularStatusPasto } from './utils';
import { cabecasPorPasto } from './dashboardHelpers';
import { registrarMovimentacaoAnimal } from './movimentacoes';

// ==========================================
// FINALIDADES VÁLIDAS
// ==========================================
const FINALIDADES_VALIDAS = ['EM PRODUCAO', 'QUARENTENA', 'TRATAMENTO', 'ISOLAMENTO'];

function normalizarFinalidade(finalidade: any): string {
  const f = String(finalidade || '').toUpperCase().trim();
  if (FINALIDADES_VALIDAS.includes(f)) return f;
  if (f === 'EM PRODUÇÃO' || f === 'PRODUCAO' || f === 'PRODUÇÃO' || f === 'ATIVO') {
    return 'EM PRODUCAO';
  }
  return 'EM PRODUCAO';
}

// ==========================================
// REGRA SANITÁRIA: o pasto aceita o animal?
// ==========================================
function pastoAceitaAnimal(pasto: any, situacao: string, especieId: string): { ok: boolean; motivo?: string } {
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
    return saudavel ? { ok: true } : { ok: false, motivo: 'Pasto EM PRODUCAO só recebe animal SAUDÁVEL.' };
  }
  if (fin === 'QUARENTENA') {
    return quarentena ? { ok: true } : { ok: false, motivo: 'Pasto de QUARENTENA só recebe animal EM QUARENTENA.' };
  }
  if (fin === 'TRATAMENTO') {
    return tratamento ? { ok: true } : { ok: false, motivo: 'Pasto de TRATAMENTO só recebe animal EM TRATAMENTO.' };
  }
  if (fin === 'ISOLAMENTO') {
    return quarentena || tratamento
      ? { ok: true }
      : { ok: false, motivo: 'Pasto de ISOLAMENTO só recebe EM QUARENTENA ou EM TRATAMENTO.' };
  }
  return { ok: true };
}

export default function pastosRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // GET / — LISTAR PASTOS
  // ==========================================
  router.get('/', async (req, res) => {
    try {
      const { status, especie } = req.query;
      const where: any = { deletado: false };

      if (status) where.status = String(status).toUpperCase();
      if (especie) {
        where.especies = { some: { id: String(especie).toUpperCase() } };
      }

      const pastos = await prisma.pasto.findMany({
        where,
        include: { especies: true },
      });
      // cabecasPorPasto já ignora animais externos (externo = false)
      const cabecas = await cabecasPorPasto(prisma);
      res.json(pastos.map((p) => ({ ...p, _count: { animais: cabecas.get(p.id) ?? 0 } })));
    } catch (error) {
      console.error('Erro ao listar pastos:', error);
      res.json([]);
    }
  });

  // ==========================================
  // GET /:id/animais — LISTAR ANIMAIS DO PASTO
  // ==========================================
  router.get('/:id/animais', async (req, res) => {
    try {
      const pasto = await prisma.pasto.findFirst({
        where: { id: req.params.id, deletado: false },
        include: { especies: true },
      });
      if (!pasto) return res.status(404).json({ error: 'Pasto não encontrado.' });

      // Ignora animais externos (usados apenas na genealogia)
      const animais = await prisma.animal.findMany({
        where: { pastoId: pasto.id, deletado: false, externo: false },
        include: { raca: true, categoria: true, lote: true },
        orderBy: { identificacao: 'asc' },
      });

      res.json({
        pasto,
        animais,
        totalCabecas: animais.reduce((acc, a) => acc + (a.quantidade || 1), 0),
      });
    } catch (error) {
      console.error('Erro ao listar animais do pasto:', error);
      res.status(500).json({ error: 'Erro ao listar animais do pasto.' });
    }
  });

  // ==========================================
  // POST /:id/animais — ADICIONAR ANIMAIS AO PASTO
  // ==========================================
  router.post('/:id/animais', async (req, res) => {
    try {
      const pasto = await prisma.pasto.findFirst({
        where: { id: req.params.id, deletado: false },
        include: { especies: true },
      });
      if (!pasto) return res.status(404).json({ error: 'Pasto não encontrado.' });

      const animaisIds: string[] = Array.isArray(req.body?.animaisIds)
        ? ([...new Set(req.body.animaisIds.map((id: any) => String(id)))] as string[])
        : [];

      if (animaisIds.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos um animal.' });
      }

      // Ignora animais externos: não podem ser alocados em pasto
      const animais = await prisma.animal.findMany({
        where: { id: { in: animaisIds }, deletado: false, externo: false },
        select: { id: true, identificacao: true, situacao: true, especieId: true, status: true, pastoId: true },
      });
      if (animais.length !== animaisIds.length) {
        return res.status(400).json({ error: 'Algum animal não existe mais. Atualize a lista.' });
      }

      const impedimentos: string[] = [];
      for (const a of animais) {
        if (a.status === 'INATIVO') {
          impedimentos.push(`${a.identificacao}: animal inativo.`);
          continue;
        }
        const check = pastoAceitaAnimal(pasto, a.situacao, a.especieId);
        if (!check.ok) impedimentos.push(`${a.identificacao}: ${check.motivo}`);
      }

      if (impedimentos.length > 0) {
        return res.status(400).json({
          error: 'Alguns animais não podem entrar neste pasto.',
          impedimentos,
        });
      }

      await prisma.$transaction(async (db) => {
        await db.animal.updateMany({
          where: { id: { in: animaisIds }, externo: false },
          data: { pastoId: pasto.id },
        });

        for (const a of animais) {
          await registrarMovimentacaoAnimal(db, {
            animalId: a.id,
            pastoAntesId: a.pastoId ?? null,
            pastoDepoisId: pasto.id,
          });
        }
      });

      res.json({ message: `${animais.length} animal(is) adicionado(s) ao pasto ${pasto.nome}.` });
    } catch (error) {
      console.error('Erro ao adicionar animais ao pasto:', error);
      res.status(500).json({ error: 'Erro ao adicionar animais ao pasto.' });
    }
  });

  // ==========================================
  // DELETE /:id/animais — RETIRAR ANIMAIS DO PASTO
  // ==========================================
  router.delete('/:id/animais', async (req, res) => {
    try {
      const pasto = await prisma.pasto.findFirst({
        where: { id: req.params.id, deletado: false },
      });
      if (!pasto) return res.status(404).json({ error: 'Pasto não encontrado.' });

      const animaisIds: string[] = Array.isArray(req.body?.animaisIds)
        ? ([...new Set(req.body.animaisIds.map((id: any) => String(id)))] as string[])
        : [];
      if (animaisIds.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos um animal.' });
      }

      const animais = await prisma.animal.findMany({
        where: { id: { in: animaisIds }, pastoId: pasto.id, deletado: false, externo: false },
        select: { id: true, pastoId: true },
      });

      await prisma.$transaction(async (db) => {
        const result = await db.animal.updateMany({
          where: { id: { in: animaisIds }, pastoId: pasto.id, deletado: false, externo: false },
          data: { pastoId: null },
        });

        for (const a of animais) {
          await registrarMovimentacaoAnimal(db, {
            animalId: a.id,
            pastoAntesId: pasto.id,
            pastoDepoisId: null,
          });
        }

        res.json({ message: `${result.count} animal(is) retirado(s) do pasto ${pasto.nome}.` });
      });
    } catch (error) {
      console.error('Erro ao retirar animais do pasto:', error);
      res.status(500).json({ error: 'Erro ao retirar animais do pasto.' });
    }
  });

  // ==========================================
  // POST / — CRIAR PASTO
  // ==========================================
  router.post('/', async (req, res) => {
    try {
      const { nome, hectares, situacao, especiesIds, finalidade } = req.body;

      if (!especiesIds || especiesIds.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos uma espécie para o pasto.' });
      }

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
          especies: { connect: especiesIds.map((id: string) => ({ id })) },
        },
      });
      res.status(201).json(novoPasto);
    } catch (error) {
      console.error('Erro ao criar pasto:', error);
      res.status(500).json({ error: 'Erro ao cadastrar pasto. Verifique se ele já existe.' });
    }
  });

  // ==========================================
  // PUT /:id — EDITAR PASTO
  // ==========================================
  router.put('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, hectares, situacao, especiesIds, finalidade } = req.body;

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
  // POST /excluir-massa — MOVER VÁRIOS PASTOS PARA A LIXEIRA
  // ==========================================
  router.post('/excluir-massa', async (req, res) => {
    try {
      const ids = Array.isArray(req.body?.ids) ? ([...new Set(req.body.ids.map(String))] as string[]) : [];
      if (ids.length === 0) {
        return res.status(400).json({ error: 'Selecione pelo menos um pasto.' });
      }

      // Ignora animais externos na contagem de ocupação
      const pastos = await prisma.pasto.findMany({
        where: { id: { in: ids }, deletado: false },
        include: { _count: { select: { animais: { where: { deletado: false, externo: false } } } } },
      });
      if (pastos.length !== ids.length) {
        return res.status(404).json({ error: 'Algum pasto selecionado não existe mais. Atualize a lista.' });
      }

      const ocupados = pastos.filter((p) => p._count.animais > 0);
      if (ocupados.length > 0) {
        const nomes = ocupados.map((p) => p.nome).join(', ');
        return res.status(400).json({
          error: `Nenhum pasto foi excluído. Mova antes os animais de: ${nomes}.`,
        });
      }

      const { count } = await prisma.pasto.updateMany({
        where: { id: { in: ids } },
        data: { deletado: true, deletadoEm: new Date() },
      });
      res.json({ message: `${count} pasto(s) enviado(s) para a lixeira.` });
    } catch (error) {
      console.error('Erro ao excluir pastos:', error);
      res.status(500).json({ error: 'Erro ao excluir pastos.' });
    }
  });

  // ==========================================
  // DELETE /:id — MOVER PASTO PARA A LIXEIRA
  // ==========================================
  router.delete('/:id', async (req, res) => {
    try {
      // Ignora animais externos: só conta animais reais do rebanho
      const animais = await prisma.animal.findMany({
        where: { pastoId: req.params.id, deletado: false, externo: false },
      });

      if (animais.length > 0) {
        return res.status(400).json({
          error: `Não é possível excluir. Existem ${animais.length} animais neste pasto.`,
        });
      }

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