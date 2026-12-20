// ==========================================
// PLANTAÇÃO + MAQUINÁRIO
// - 3 plantações: MILHO SAFRINHA, SOJA, PASTAGEM.
// - 3 maquinários: TRATOR, COLHEDEIRA, PULVERIZADOR.
// - Campos conforme o schema:
//   * Plantacao: nome (único), cultura, areaHa, situacao, status.
//   * Maquinario: nome, tipo, marca, modelo, ano, valor, status.
// - Determinístico (dados fixos; upsert idempotente por nome).
// ==========================================
import { money } from './utils';

// ==========================================
// TIPOS
// ==========================================
type PlantacaoSeed = {
  nome: string;
  cultura: string;
  areaHa: number;
  situacao: string;
  status: string;
};

type MaquinarioSeed = {
  nome: string;
  tipo: string;
  marca: string;
  modelo: string;
  ano: number;
  valor: number;
  status: string;
};

// ==========================================
// LISTA DE PLANTAÇÕES (3)
// ==========================================
const plantacoes: PlantacaoSeed[] = [
  {
    nome: 'MILHO SAFRINHA',
    cultura: 'MILHO',
    areaHa: 45.0,
    situacao: 'EM PRODUÇÃO',
    status: 'ATIVO',
  },
  {
    nome: 'SOJA',
    cultura: 'SOJA',
    areaHa: 80.0,
    situacao: 'EM PRODUÇÃO',
    status: 'ATIVO',
  },
  {
    nome: 'PASTAGEM',
    cultura: 'PASTAGEM',
    areaHa: 120.0,
    situacao: 'EM PRODUÇÃO',
    status: 'ATIVO',
  },
];

// ==========================================
// LISTA DE MAQUINÁRIOS (3)
// ==========================================
const maquinarios: MaquinarioSeed[] = [
  {
    nome: 'TRATOR JOHN DEERE 6110J',
    tipo: 'TRATOR',
    marca: 'JOHN DEERE',
    modelo: '6110J',
    ano: 2022,
    valor: 285000,
    status: 'ATIVO',
  },
  {
    nome: 'COLHEDEIRA CASE IH 6130',
    tipo: 'COLHEDEIRA',
    marca: 'CASE IH',
    modelo: '6130',
    ano: 2021,
    valor: 520000,
    status: 'ATIVO',
  },
  {
    nome: 'PULVERIZADOR JACTO UNIPORT 3030',
    tipo: 'PULVERIZADOR',
    marca: 'JACTO',
    modelo: 'UNIPORT 3030',
    ano: 2023,
    valor: 390000,
    status: 'ATIVO',
  },
];

// ==========================================
// CRIAÇÃO
// - Plantacao: upsert por nome (nome é único no schema).
// - Maquinario: upsert por nome (não é único no schema, então
//   usa findFirst + create para não duplicar).
// ==========================================
export async function criarPlantacaoEMaquinario(prisma: any) {
  // ---------- 1) Plantações ----------
  for (const p of plantacoes) {
    await prisma.plantacao.upsert({
      where: { nome: p.nome },
      update: {},
      create: {
        nome: p.nome,
        cultura: p.cultura,
        areaHa: p.areaHa,
        situacao: p.situacao,
        status: p.status,
      },
    });
  }

  // ---------- 2) Maquinários ----------
  for (const m of maquinarios) {
    // Maquinario.nome não é único no schema; verifica se já existe
    const existente = await prisma.maquinario.findFirst({
      where: { nome: m.nome, deletado: false },
      select: { id: true },
    });
    if (existente) continue;

    await prisma.maquinario.create({
      data: {
        nome: m.nome,
        tipo: m.tipo,
        marca: m.marca,
        modelo: m.modelo,
        ano: m.ano,
        valor: money(m.valor),
        status: m.status,
      },
    });
  }

  console.log('✅ Plantação e maquinário criados.');
}