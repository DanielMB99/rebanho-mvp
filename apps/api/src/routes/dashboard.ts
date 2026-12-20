// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { ehGestor } from '../auth/sessao';
import {
  contarStatusESituacao,
  calcularAreaPorEspecie,
  calcularStatusSanitario,
  calcularPesoMedioPorEspecie,
  calcularCategorias,
  calcularPesos,
  calcularTaxaLotacao,
  cabecasPorPasto,
} from './dashboardHelpers';

export default function dashboardRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ESTATÍSTICAS GERAIS OU POR ESPÉCIE (query ?especie=)
  // ==========================================
  router.get('/estatisticas', async (req, res) => {
    try {
      const { especie } = req.query;

      // Filtro base: animais não deletados e NÃO externos (externos só servem para genealogia)
      const filtroAnimal: any = { deletado: false, externo: false };
      const especieId = especie ? String(especie).toUpperCase() : null;
      if (especieId) filtroAnimal.especieId = especieId;

      const contadores = await contarStatusESituacao(prisma, filtroAnimal);

      // Com espécie, só a parte dela nos pastos divididos; sem espécie, a área real
      const areaPorEspecie = await calcularAreaPorEspecie(prisma);
      const pastosAtivos = await prisma.pasto.findMany({
        where: { status: 'ATIVO', deletado: false },
        select: { hectares: true },
      });
      const areaOcupada = especieId
        ? (areaPorEspecie.find((e) => e.id === especieId)?.area ?? 0)
        : pastosAtivos.reduce((acc, p) => acc + p.hectares, 0);
      const taxaLotacao = await calcularTaxaLotacao(prisma, filtroAnimal, areaOcupada);

      const statusSanitario = await calcularStatusSanitario(prisma, filtroAnimal);
      const pesoMedioPorEspecie = await calcularPesoMedioPorEspecie(prisma, {
        especieId: filtroAnimal.especieId,
      });

      // Peso médio geral (do filtro) — ignora nulos/zeros
      const { pesoMedio } = await calcularPesos(prisma, filtroAnimal);

      res.json({
        ...contadores,
        areaOcupada,
        taxaLotacao,
        areaPorEspecie,
        statusSanitario,
        pesoMedioPorEspecie,
        pesoMedio,
      });
    } catch (error) {
      console.error('Erro ao gerar estatísticas:', error);
      res.status(500).json({ error: 'Erro ao gerar estatísticas.' });
    }
  });

  // ==========================================
  // ESTATÍSTICAS POR ESPÉCIE (parâmetro na rota)
  // ==========================================
  router.get('/estatisticas/:especie', async (req, res) => {
    try {
      const especie = req.params.especie.toUpperCase();

      // Filtro base: não deletados e NÃO externos
      const filtroAnimal = { especieId: especie, deletado: false, externo: false };
      const contadores = await contarStatusESituacao(prisma, filtroAnimal);

      const areas = await calcularAreaPorEspecie(prisma);
      const areaOcupada = areas.find((e) => e.id === especie)?.area ?? 0;
      const taxaLotacao = await calcularTaxaLotacao(prisma, filtroAnimal, areaOcupada);

      const categorias = await calcularCategorias(prisma, especie);
      const statusSanitario = await calcularStatusSanitario(prisma, filtroAnimal);

      // Peso médio e total da espécie — ignora nulos/zeros
      const { pesoMedio, pesoTotal } = await calcularPesos(prisma, filtroAnimal);

      res.json({
        ...contadores,
        areaOcupada,
        taxaLotacao,
        categorias,
        statusSanitario,
        pesoMedio,
        pesoTotal,
      });
    } catch (error) {
      console.error('Erro ao gerar estatísticas da espécie:', error);
      res.status(500).json({ error: 'Erro ao gerar estatísticas.' });
    }
  });

  // ==========================================
  // DASHBOARD GERAL DA FAZENDA
  // ==========================================
  router.get('/geral', async (req, res) => {
    try {
      // Filtro geral: não deletados e NÃO externos
      const filtroGeral = { deletado: false, externo: false };
      const contadores = await contarStatusESituacao(prisma, filtroGeral);

      const pastosAtivos = await prisma.pasto.findMany({
        where: { status: 'ATIVO', deletado: false },
        select: { hectares: true },
      });
      const areaOcupada = pastosAtivos.reduce((acc, p) => acc + p.hectares, 0);
      const taxaLotacao = await calcularTaxaLotacao(prisma, filtroGeral, areaOcupada);

      const areaPorEspecie = await calcularAreaPorEspecie(prisma);
      const statusSanitario = await calcularStatusSanitario(prisma, filtroGeral);
      const pesoMedioFormatado = await calcularPesoMedioPorEspecie(prisma);
      const categorias = await calcularCategorias(prisma);

      // Top 5 pastos mais ocupados
      const pastosComContagem = await prisma.pasto.findMany({
        where: { deletado: false, status: 'ATIVO' },
        select: { id: true, nome: true },
      });
      const cabecas = await cabecasPorPasto(prisma);

      const topPastos = pastosComContagem
        .map((p) => ({ nome: p.nome, valor: cabecas.get(p.id) ?? 0 }))
        .sort((a, b) => b.valor - a.valor)
        .slice(0, 5);

      // Pastos por situação
      const pastosPorSituacaoRaw = await prisma.pasto.groupBy({
        by: ['situacao'],
        where: { deletado: false },
        _count: { situacao: true },
      });
      const pastosPorSituacao = pastosPorSituacaoRaw.map((p) => ({
        situacao: p.situacao,
        quantidade: p._count.situacao,
      }));

      // Pastos por tipo (mono/multi)
      const pastosPorTipoRaw = await prisma.pasto.groupBy({
        by: ['tipo'],
        where: { deletado: false },
        _count: { tipo: true },
      });
      const pastosPorTipo = pastosPorTipoRaw.map((p) => ({
        tipo: p.tipo,
        quantidade: p._count.tipo,
      }));

      // Espécies cadastradas + ativas (com área > 0)
      const especies = await prisma.especie.findMany({
        where: { deletado: false },
        select: { id: true, nome: true, icone: true },
      });
      const especiesAtivas = areaPorEspecie.filter((e) => e.area > 0).length;

      // Despesas e equipe do mês corrente; a equipe só aparece para gestores
      const mes = new Date().toLocaleDateString('sv-SE').slice(0, 7);
      const inicio = new Date(`${mes}-01T00:00:00.000Z`);
      const fim = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, 1));
      const { _sum } = await prisma.despesa.aggregate({
        where: { deletado: false, data: { gte: inicio, lt: fim } },
        _sum: { valor: true },
      });
      let equipe = null;
      if (ehGestor(res)) {
        const porStatus = await prisma.funcionario.groupBy({
          by: ['status'],
          where: { deletado: false },
          _count: { status: true },
        });
        const contar = (status?: string) =>
          porStatus.reduce((acc, s) => acc + (!status || s.status === status ? s._count.status : 0), 0);
        const folha = await prisma.pagamentoFuncionario.aggregate({
          where: { deletado: false, competencia: inicio },
          _sum: { total: true },
        });
        equipe = {
          total: contar(),
          ativos: contar('ATIVO'),
          ferias: contar('FERIAS'),
          folha: folha._sum.total ?? 0,
        };
      }

      res.json({
        ...contadores,
        despesasMes: _sum.valor ?? 0,
        equipe,
        areaOcupada,
        taxaLotacao,
        areaPorEspecie,
        statusSanitario,
        pesoMedioFormatado,
        topPastos,
        categorias,
        pastosPorSituacao,
        pastosPorTipo,
        totalEspecies: especies.length,
        especiesAtivas,
        especies: especies.map((e) => ({ id: e.id, nome: e.nome, icone: e.icone })),
      });
    } catch (error) {
      console.error('Erro ao gerar dashboard geral:', error);
      res.status(500).json({ error: 'Erro ao gerar dashboard.' });
    }
  });

  return router;
}