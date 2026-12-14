import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export default function dashboardRoutes(prisma: PrismaClient) {
  const router = Router();

  // ==========================================
  // ESTATÍSTICAS GERAIS OU POR ESPÉCIE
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

      const totalAnimais = await prisma.animal.count({ where: filtroAnimal });
      const animaisBloqueados = await prisma.animal.count({
        where: { ...filtroAnimal, status: 'BLOQUEADO' }
      });

      const pastosAtivos = await prisma.pasto.findMany({
        where: filtroPasto,
        select: { hectares: true }
      });
      const areaOcupada = pastosAtivos.reduce((total, pasto) => total + pasto.hectares, 0);
      const taxaLotacao = areaOcupada > 0 ? (totalAnimais / areaOcupada).toFixed(2) : 0;

      const especies = await prisma.especie.findMany({
        where: { deletado: false },
        select: { id: true, nome: true }
      });

      const areaPorEspecie = await Promise.all(especies.map(async (esp) => {
        const pastos = await prisma.pasto.findMany({
          where: {
            status: 'ATIVO',
            deletado: false,
            especies: { some: { id: esp.id } }
          },
          select: { hectares: true }
        });
        const area = pastos.reduce((acc, p) => acc + p.hectares, 0);
        return { especie: esp.nome, area };
      }));

      res.json({ 
        totalAnimais, 
        animaisBloqueados, 
        areaOcupada, 
        taxaLotacao,
        areaPorEspecie
      });
    } catch (error) {
      console.error("Erro ao gerar estatísticas:", error);
      res.status(500).json({ error: 'Erro ao gerar estatísticas.' });
    }
  });

  // ==========================================
  // ESTATÍSTICAS POR ESPÉCIE
  // ==========================================
  router.get('/estatisticas/:especie', async (req, res) => {
    try {
      const especie = req.params.especie.toUpperCase();

      const totalAnimais = await prisma.animal.count({
        where: { especieId: especie, deletado: false }
      });

      const animaisBloqueados = await prisma.animal.count({
        where: { especieId: especie, status: 'BLOQUEADO', deletado: false }
      });

      const pastos = await prisma.pasto.findMany({
        where: { 
          status: 'ATIVO', 
          deletado: false,
          especies: { some: { id: especie } }
        },
        select: { hectares: true }
      });
      const areaOcupada = pastos.reduce((acc, p) => acc + p.hectares, 0);
      const taxaLotacao = areaOcupada > 0 ? (totalAnimais / areaOcupada).toFixed(2) : 0;

      const categorias = await prisma.animal.groupBy({
        by: ['categoriaId'],
        where: { especieId: especie, deletado: false },
        _count: { categoriaId: true }
      });

      res.json({ totalAnimais, animaisBloqueados, areaOcupada, taxaLotacao, categorias });
    } catch (error) {
      console.error("Erro ao gerar estatísticas da espécie:", error);
      res.status(500).json({ error: 'Erro ao gerar estatísticas.' });
    }
  });

  // ==========================================
  // DASHBOARD GERAL DA FAZENDA
  // ==========================================
  router.get('/geral', async (req, res) => {
    try {
      // 1. Totais Gerais
      const totalAnimais = await prisma.animal.count({ where: { deletado: false } });
      const animaisBloqueados = await prisma.animal.count({ 
        where: { status: 'BLOQUEADO', deletado: false } 
      });

      const pastosAtivos = await prisma.pasto.findMany({
        where: { status: 'ATIVO', deletado: false },
        select: { hectares: true }
      });
      const areaOcupada = pastosAtivos.reduce((acc, p) => acc + p.hectares, 0);
      const taxaLotacao = areaOcupada > 0 ? (totalAnimais / areaOcupada).toFixed(2) : 0;

      // 2. Área por Espécie (Gráfico Donut)
      const especies = await prisma.especie.findMany({
        where: { deletado: false },
        select: { id: true, nome: true }
      });

      const areaPorEspecie = await Promise.all(especies.map(async (esp) => {
        const pastos = await prisma.pasto.findMany({
          where: {
            status: 'ATIVO',
            deletado: false,
            especies: { some: { id: esp.id } }
          },
          select: { hectares: true }
        });
        const area = pastos.reduce((acc, p) => acc + p.hectares, 0);
        return { especie: esp.nome, area };
      }));

      // 3. Status Sanitário (Gráfico Donut)
      const animaisPorSituacao = await prisma.animal.groupBy({
        by: ['situacao'],
        where: { deletado: false },
        _count: { situacao: true }
      });
      const statusSanitario = animaisPorSituacao.map(item => ({
        status: item.situacao,
        quantidade: item._count.situacao
      }));

      // 4. Peso Médio por Espécie (Gráfico de Barras)
      const pesoMedioPorEspecie = await prisma.animal.groupBy({
        by: ['especieId'],
        where: { deletado: false, peso: { not: null } },
        _avg: { peso: true }
      });
      const pesoMedioFormatado = pesoMedioPorEspecie.map(item => ({
        nome: item.especieId,
        valor: item._avg.peso ? parseFloat(item._avg.peso.toFixed(1)) : 0
      }));

      // 5. Top 5 Pastos Mais Ocupados (Gráfico de Barras)
      const pastosComContagem = await prisma.pasto.findMany({
        where: { deletado: false, status: 'ATIVO' },
        include: {
          _count: { select: { animais: { where: { deletado: false } } } }
        }
      });
      
      const topPastos = pastosComContagem
        .map(p => ({ nome: p.nome, valor: p._count.animais }))
        .sort((a, b) => b.valor - a.valor)
        .slice(0, 5);

      res.json({
        totalAnimais,
        animaisBloqueados,
        areaOcupada,
        taxaLotacao,
        areaPorEspecie,
        statusSanitario,
        pesoMedioFormatado,
        topPastos
      });
    } catch (error) {
      console.error("Erro ao gerar dashboard geral:", error);
      res.status(500).json({ error: 'Erro ao gerar dashboard.' });
    }
  });

  return router;
}