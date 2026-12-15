// ==========================================
// HELPERS DO DASHBOARD
// Funções auxiliares usadas pelas rotas do dashboard.
// ==========================================
import { PrismaClient } from '@prisma/client';

// ==========================================
// CONTAGENS DE STATUS E SITUAÇÃO
// ==========================================
export async function contarStatusESituacao(prisma: PrismaClient, filtroAnimal: any) {
  const [
    totalAnimais,
    animaisAtivos,
    animaisBloqueados,
    animaisInativos,
    animaisVendidos,
    animaisMortos,
    animaisTransferidos,
    animaisEmTratamento,
    animaisEmQuarentena,
  ] = await Promise.all([
    prisma.animal.count({ where: filtroAnimal }),
    prisma.animal.count({ where: { ...filtroAnimal, status: 'ATIVO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, status: 'BLOQUEADO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, status: 'INATIVO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, situacao: 'VENDIDO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, situacao: 'MORTO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, situacao: 'TRANSFERIDO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, situacao: 'EM TRATAMENTO' } }),
    prisma.animal.count({ where: { ...filtroAnimal, situacao: 'EM QUARENTENA' } }),
  ]);

  return {
    totalAnimais,
    animaisAtivos,
    animaisBloqueados,
    animaisInativos,
    animaisVendidos,
    animaisMortos,
    animaisTransferidos,
    animaisEmTratamento,
    animaisEmQuarentena,
  };
}

// ==========================================
// ÁREA POR ESPÉCIE
// ==========================================
export async function calcularAreaPorEspecie(prisma: PrismaClient) {
  const especies = await prisma.especie.findMany({
    where: { deletado: false },
    select: { id: true, nome: true },
  });

  return Promise.all(
    especies.map(async (esp) => {
      const pastos = await prisma.pasto.findMany({
        where: {
          status: 'ATIVO',
          deletado: false,
          especies: { some: { id: esp.id } },
        },
        select: { hectares: true },
      });
      const area = pastos.reduce((acc, p) => acc + p.hectares, 0);
      return { especie: esp.nome, area };
    })
  );
}

// ==========================================
// DISTRIBUIÇÃO POR SITUAÇÃO (status sanitário)
// ==========================================
export async function calcularStatusSanitario(prisma: PrismaClient, filtroAnimal: any) {
  const animaisPorSituacao = await prisma.animal.groupBy({
    by: ['situacao'],
    where: filtroAnimal,
    _count: { situacao: true },
  });
  return animaisPorSituacao.map((item) => ({
    status: item.situacao,
    quantidade: item._count.situacao,
  }));
}

// ==========================================
// PESO MÉDIO POR ESPÉCIE
// ==========================================
export async function calcularPesoMedioPorEspecie(prisma: PrismaClient, filtroAnimal: any = {}) {
  const pesoMedioPorEspecie = await prisma.animal.groupBy({
    by: ['especieId'],
    where: { ...filtroAnimal, deletado: false, peso: { not: null } },
    _avg: { peso: true },
    _count: { peso: true },
  });
  return pesoMedioPorEspecie.map((item) => ({
    nome: item.especieId,
    valor: item._avg.peso ? parseFloat(item._avg.peso.toFixed(1)) : 0,
    quantidade: item._count.peso,
  }));
}

// ==========================================
// CATEGORIAS COM NOME, QUANTIDADE, PESO MÉDIO E TOTAL
// ==========================================
export async function calcularCategorias(prisma: PrismaClient, especie?: string) {
  const where: any = { deletado: false };
  if (especie) where.especieId = especie.toUpperCase();

  const categoriasRaw = await prisma.animal.groupBy({
    by: ['categoriaId'],
    where,
    _count: { categoriaId: true },
    _avg: { peso: true },
    _sum: { peso: true },
  });

  return Promise.all(
    categoriasRaw.map(async (c) => {
      let nome = c.categoriaId || 'SEM CATEGORIA';
      if (c.categoriaId) {
        const cat = await prisma.categoria.findUnique({
          where: { id: c.categoriaId },
          select: { nome: true },
        });
        if (cat?.nome) nome = cat.nome;
      }
      return {
        categoriaId: c.categoriaId,
        nome,
        quantidade: c._count.categoriaId,
        pesoMedio: c._avg.peso ? parseFloat(c._avg.peso.toFixed(1)) : 0,
        pesoTotal: c._sum.peso ? parseFloat(c._sum.peso.toFixed(1)) : 0,
      };
    })
  );
}