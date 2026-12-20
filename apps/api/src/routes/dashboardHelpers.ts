// ==========================================
// HELPERS DO DASHBOARD
// Funções auxiliares usadas pelas rotas do dashboard.
// Todos os cálculos do rebanho ignoram animais externos (externo = true),
// que existem apenas para compor a genealogia.
// ==========================================
import { PrismaClient } from '@prisma/client';

// ==========================================
// PESOS: um registro em GRUPO vale por "quantidade" cabeças,
// e o peso dele é a média por cabeça.
// ==========================================
type AnimalPeso = { peso: number | null; quantidade: number };

export function resumirPesos(animais: AnimalPeso[]) {
  let total = 0;
  let cabecas = 0;
  for (const a of animais) {
    if (!a.peso || a.peso <= 0) continue;
    total += a.peso * a.quantidade;
    cabecas += a.quantidade;
  }
  // Meio para cima; o toFixed descarta o resíduo binário (18.499999 -> 18.5).
  // Abaixo de 10 kg guarda três casas: um alevino de 10 g não pode virar zero.
  const arredondar = (v: number) => {
    const fator = v < 10 ? 1000 : 10;
    return Math.round(Number((v * fator).toFixed(6))) / fator;
  };
  return {
    cabecas,
    pesoTotal: arredondar(total),
    pesoMedio: cabecas > 0 ? arredondar(total / cabecas) : null,
  };
}

export async function calcularPesos(prisma: PrismaClient, filtroAnimal: any) {
  // Garante externo: false mesmo quando o chamador não passa
  return resumirPesos(
    await prisma.animal.findMany({
      where: { externo: false, ...filtroAnimal },
      select: { peso: true, quantidade: true },
    })
  );
}

// Taxa de lotação em UA/ha. Uma UA (unidade animal) são 450 kg de peso vivo.
// Vendidos, mortos e transferidos não ocupam pasto.
const KG_POR_UA = 450;

export async function calcularTaxaLotacao(
  prisma: PrismaClient,
  filtroAnimal: any,
  hectares: number
): Promise<string | number> {
  if (hectares <= 0) return 0;
  const { pesoTotal } = await calcularPesos(prisma, {
    ...filtroAnimal,
    externo: false,
    status: { not: 'INATIVO' },
  });
  return (pesoTotal / KG_POR_UA / hectares).toFixed(2);
}

// Cabeças em cada pasto (pastoId -> total)
export async function cabecasPorPasto(prisma: PrismaClient) {
  const linhas = await prisma.animal.groupBy({
    by: ['pastoId'],
    where: { deletado: false, externo: false, pastoId: { not: null } },
    _sum: { quantidade: true },
  });
  return new Map(linhas.map((l) => [l.pastoId as string, l._sum.quantidade ?? 0]));
}

// ==========================================
// CONTAGENS DE STATUS E SITUAÇÃO (em cabeças)
// ==========================================
export async function contarStatusESituacao(prisma: PrismaClient, filtroAnimal: any) {
  const linhas = await prisma.animal.groupBy({
    by: ['status', 'situacao'],
    where: { externo: false, ...filtroAnimal },
    _sum: { quantidade: true },
  });
  const somar = (filtro: (l: { status: string; situacao: string }) => boolean) =>
    linhas.filter(filtro).reduce((acc, l) => acc + (l._sum.quantidade ?? 0), 0);

  return {
    totalAnimais: somar(() => true),
    animaisAtivos: somar((l) => l.status === 'ATIVO'),
    animaisBloqueados: somar((l) => l.status === 'BLOQUEADO'),
    animaisInativos: somar((l) => l.status === 'INATIVO'),
    animaisVendidos: somar((l) => l.situacao === 'VENDIDO'),
    animaisMortos: somar((l) => l.situacao === 'MORTO'),
    animaisTransferidos: somar((l) => l.situacao === 'TRANSFERIDO'),
    animaisEmTratamento: somar((l) => l.situacao === 'EM TRATAMENTO'),
    animaisEmQuarentena: somar((l) => l.situacao === 'EM QUARENTENA'),
  };
}

// ==========================================
// ÁREA POR ESPÉCIE
// Um pasto com várias espécies divide a área igualmente entre elas, para que
// a soma por espécie bata com a área real dos pastos.
// ==========================================
export async function calcularAreaPorEspecie(prisma: PrismaClient) {
  const especies = await prisma.especie.findMany({
    where: { deletado: false },
    select: { id: true, nome: true },
  });
  const pastos = await prisma.pasto.findMany({
    where: { status: 'ATIVO', deletado: false },
    select: { hectares: true, especies: { where: { deletado: false }, select: { id: true } } },
  });

  const areas = new Map(especies.map((e) => [e.id, 0]));
  for (const p of pastos) {
    for (const { id } of p.especies) {
      areas.set(id, (areas.get(id) ?? 0) + p.hectares / p.especies.length);
    }
  }
  return especies.map((e) => ({ id: e.id, especie: e.nome, area: areas.get(e.id) ?? 0 }));
}

// ==========================================
// DISTRIBUIÇÃO POR SITUAÇÃO (status sanitário)
// ==========================================
export async function calcularStatusSanitario(prisma: PrismaClient, filtroAnimal: any) {
  const linhas = await prisma.animal.groupBy({
    by: ['situacao'],
    where: { externo: false, ...filtroAnimal },
    _sum: { quantidade: true },
  });
  return linhas.map((l) => ({ status: l.situacao, quantidade: l._sum.quantidade ?? 0 }));
}

// ==========================================
// PESO MÉDIO POR ESPÉCIE
// ==========================================
export async function calcularPesoMedioPorEspecie(prisma: PrismaClient, filtroAnimal: any = {}) {
  const animais = await prisma.animal.findMany({
    where: { ...filtroAnimal, deletado: false, externo: false, peso: { gt: 0 } },
    select: { especieId: true, peso: true, quantidade: true },
  });
  const porEspecie = new Map<string, AnimalPeso[]>();
  for (const a of animais) {
    const grupo = porEspecie.get(a.especieId);
    if (grupo) grupo.push(a);
    else porEspecie.set(a.especieId, [a]);
  }
  return [...porEspecie].map(([nome, grupo]) => {
    const { pesoMedio, cabecas } = resumirPesos(grupo);
    return { nome, valor: pesoMedio ?? 0, quantidade: cabecas };
  });
}

// ==========================================
// CATEGORIAS COM NOME, QUANTIDADE, PESO MÉDIO E TOTAL
// ==========================================
export async function calcularCategorias(prisma: PrismaClient, especie?: string) {
  // Sempre ignora externos
  const where: any = { deletado: false, externo: false };
  if (especie) where.especieId = especie.toUpperCase();

  const animais = await prisma.animal.findMany({
    where,
    select: {
      categoriaId: true,
      peso: true,
      quantidade: true,
      categoria: { select: { nome: true } },
    },
  });
  const grupos = new Map<string | null, typeof animais>();
  for (const a of animais) {
    const grupo = grupos.get(a.categoriaId);
    if (grupo) grupo.push(a);
    else grupos.set(a.categoriaId, [a]);
  }
  return [...grupos].map(([categoriaId, grupo]) => {
    const { pesoMedio, pesoTotal } = resumirPesos(grupo);
    return {
      categoriaId,
      nome: grupo[0].categoria?.nome || categoriaId || 'SEM CATEGORIA',
      quantidade: grupo.reduce((acc, a) => acc + a.quantidade, 0),
      pesoMedio: pesoMedio ?? 0,
      pesoTotal,
    };
  });
}