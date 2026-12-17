// ==========================================
// IMPORTAÇÕES
// ==========================================
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  contarStatusESituacao,
  calcularAreaPorEspecie,
  calcularStatusSanitario,
  calcularPesoMedioPorEspecie,
  calcularCategorias,
} from './dashboardHelpers';

export default function dashboardRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ESTATÍSTICAS GERAIS OU POR ESPÉCIE (query ?especie=)
  // ==========================================
  router.get('/estatisticas', async (req, res) => {
    try {
      const { especie } = req.query;

      const filtroAnimal: any = { deletado: false };
      const filtroPasto: any = { status: 'ATIVO', deletado: false };

      if (especie) {
        filtroAnimal.especieId = String(especie).toUpperCase();
        filtroPasto.especies = { some: { id: String(especie).toUpperCase() } };
      }

      const contadores = await contarStatusESituacao(prisma, filtroAnimal);

      const pastosAtivos = await prisma.pasto.findMany({
        where: filtroPasto,
        select: { hectares: true, especies: { select: { id: true } } },
      });
      // Área proporcional: pasto multicultura divide a área entre as espécies
      const areaOcupada = pastosAtivos.reduce((acc, p) => {
        const n = (p.especies || []).length || 1;
        return acc + p.hectares / n;
      }, 0);
      const taxaLotacao =
        areaOcupada > 0 ? (contadores.totalAnimais / areaOcupada).toFixed(2) : 0;

      const areaPorEspecie = await calcularAreaPorEspecie(prisma);
      const statusSanitario = await calcularStatusSanitario(prisma, filtroAnimal);
      const pesoMedioPorEspecie = await calcularPesoMedioPorEspecie(prisma, {
        especieId: filtroAnimal.especieId,
      });

      // Peso médio geral (do filtro) — ignora nulos/zeros
      const pesoAgg = await prisma.animal.aggregate({
        where: { ...filtroAnimal, peso: { gt: 0 } },
        _avg: { peso: true },
      });
      const pesoMedio = pesoAgg._avg.peso ? parseFloat(pesoAgg._avg.peso.toFixed(1)) : null;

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

      const filtroAnimal = { especieId: especie, deletado: false };
      const contadores = await contarStatusESituacao(prisma, filtroAnimal);

      const pastos = await prisma.pasto.findMany({
        where: {
          status: 'ATIVO',
          deletado: false,
          especies: { some: { id: especie } },
        },
        select: { hectares: true, especies: { select: { id: true } } },
      });
      // Área proporcional: pasto multicultura divide a área entre as espécies
      const areaOcupada = pastos.reduce((acc, p) => {
        const n = (p.especies || []).length || 1;
        return acc + p.hectares / n;
      }, 0);
      const taxaLotacao =
        areaOcupada > 0 ? (contadores.totalAnimais / areaOcupada).toFixed(2) : 0;

      const categorias = await calcularCategorias(prisma, especie);
      const statusSanitario = await calcularStatusSanitario(prisma, filtroAnimal);

      // Peso médio e total da espécie — ignora nulos/zeros
      const pesoAgg = await prisma.animal.aggregate({
        where: { ...filtroAnimal, peso: { gt: 0 } },
        _avg: { peso: true },
        _sum: { peso: true },
      });
      const pesoMedio = pesoAgg._avg.peso ? parseFloat(pesoAgg._avg.peso.toFixed(1)) : null;
      const pesoTotal = pesoAgg._sum.peso ? parseFloat(pesoAgg._sum.peso.toFixed(1)) : 0;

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
      const filtroGeral = { deletado: false };
      const contadores = await contarStatusESituacao(prisma, filtroGeral);

      const pastosAtivos = await prisma.pasto.findMany({
        where: { status: 'ATIVO', deletado: false },
        select: { hectares: true },
      });
      // No dashboard geral, a área é a soma real dos pastos (sem divisão)
      const areaOcupada = pastosAtivos.reduce((acc, p) => acc + p.hectares, 0);
      const taxaLotacao =
        areaOcupada > 0 ? (contadores.totalAnimais / areaOcupada).toFixed(2) : 0;

      const areaPorEspecie = await calcularAreaPorEspecie(prisma);
      const statusSanitario = await calcularStatusSanitario(prisma, filtroGeral);
      const pesoMedioFormatado = await calcularPesoMedioPorEspecie(prisma);
      const categorias = await calcularCategorias(prisma);

      // Top 5 pastos mais ocupados
      const pastosComContagem = await prisma.pasto.findMany({
        where: { deletado: false, status: 'ATIVO' },
        include: {
          _count: { select: { animais: { where: { deletado: false } } } },
        },
      });

      const topPastos = pastosComContagem
        .map((p) => ({ nome: p.nome, valor: p._count.animais }))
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

      res.json({
        ...contadores,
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