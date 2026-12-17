// ==========================================
// SEED: INSUMOS (catálogo master + aplicações)
// ==========================================
import { PrismaClient } from '@prisma/client';

// Categorias por módulo (via seed, não nativo no código)
const CATEGORIAS: Record<string, string[]> = {
  REBANHO: [
    'RACAO', 'SUPLEMENTO', 'SAL_MINERAL', 'VACINA', 'MEDICAMENTO',
    'VERMIFUGO', 'HIGIENE', 'REPRODUCAO', 'OUTROS',
  ],
  PLANTACAO: ['SEMENTE', 'ADUBO', 'AGROTOXICO', 'CORRETIVO', 'MULCHING', 'OUTROS'],
  MAQUINARIO: ['PECA', 'COMBUSTIVEL', 'LUBRIFICANTE', 'FILTRO', 'MANUTENCAO', 'OUTROS'],
  FAZENDA: [
    'EPI', 'FARDA', 'ALIMENTACAO', 'LIMPEZA', 'MANUTENCAO_PREDIAL',
    'FERRAMENTA', 'UTILIDADES', 'SERVICOS', 'OUTROS',
  ],
};

// Insumos de exemplo (fazenda de médio porte multicultura no auge)
const INSUMOS: Array<{
  nome: string; modulo: any; categoria: string; unidade: string;
  estoqueAtual: number; estoqueMinimo: number; custoUnitario: number;
  fornecedor?: string; dadosExtras?: any;
}> = [
  // REBANHO
  { nome: 'Ração Engorda 18%', modulo: 'REBANHO', categoria: 'RACAO', unidade: 'KG', estoqueAtual: 5000, estoqueMinimo: 1000, custoUnitario: 2.8, fornecedor: 'NutriBov', dadosExtras: { pesoPorSaco: 40 } },
  { nome: 'Ração Bezerro 22%', modulo: 'REBANHO', categoria: 'RACAO', unidade: 'KG', estoqueAtual: 2000, estoqueMinimo: 500, custoUnitario: 3.5, fornecedor: 'NutriBov', dadosExtras: { pesoPorSaco: 40 } },
  { nome: 'Ração Suíno Crescimento', modulo: 'REBANHO', categoria: 'RACAO', unidade: 'KG', estoqueAtual: 3000, estoqueMinimo: 800, custoUnitario: 2.6, fornecedor: 'AgroSul', dadosExtras: { pesoPorSaco: 40 } },
  { nome: 'Ração Aves Postura', modulo: 'REBANHO', categoria: 'RACAO', unidade: 'KG', estoqueAtual: 1500, estoqueMinimo: 400, custoUnitario: 2.4, fornecedor: 'AgroSul', dadosExtras: { pesoPorSaco: 20 } },
  { nome: 'Sal Mineral Bovino', modulo: 'REBANHO', categoria: 'SAL_MINERAL', unidade: 'KG', estoqueAtual: 800, estoqueMinimo: 200, custoUnitario: 3.2, fornecedor: 'MinerNutri' },
  { nome: 'Suplemento Proteico', modulo: 'REBANHO', categoria: 'SUPLEMENTO', unidade: 'KG', estoqueAtual: 600, estoqueMinimo: 150, custoUnitario: 4.1, fornecedor: 'MinerNutri' },
  { nome: 'Vacina Febre Aftosa', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE', estoqueAtual: 500, estoqueMinimo: 100, custoUnitario: 8.5, fornecedor: 'VacBov', dadosExtras: { periodoCarencia: 0 } },
  { nome: 'Vacina Clostridiose', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE', estoqueAtual: 300, estoqueMinimo: 80, custoUnitario: 6.0, fornecedor: 'VacBov', dadosExtras: { periodoCarencia: 0 } },
  { nome: 'Vacina Raiva', modulo: 'REBANHO', categoria: 'VACINA', unidade: 'DOSE', estoqueAtual: 200, estoqueMinimo: 50, custoUnitario: 5.5, fornecedor: 'VacBov' },
  { nome: 'Vermífugo Bovino', modulo: 'REBANHO', categoria: 'VERMIFUGO', unidade: 'DOSE', estoqueAtual: 250, estoqueMinimo: 60, custoUnitario: 12.0, fornecedor: 'VetPlus', dadosExtras: { periodoCarencia: 28 } },
  { nome: 'Antibiótico Veterinário', modulo: 'REBANHO', categoria: 'MEDICAMENTO', unidade: 'DOSE', estoqueAtual: 100, estoqueMinimo: 30, custoUnitario: 25.0, fornecedor: 'VetPlus', dadosExtras: { periodoCarencia: 14 } },
  { nome: 'Anti-inflamatório', modulo: 'REBANHO', categoria: 'MEDICAMENTO', unidade: 'DOSE', estoqueAtual: 80, estoqueMinimo: 20, custoUnitario: 18.0, fornecedor: 'VetPlus', dadosExtras: { periodoCarencia: 7 } },
  { nome: 'Desinfetante de Curral', modulo: 'REBANHO', categoria: 'HIGIENE', unidade: 'L', estoqueAtual: 100, estoqueMinimo: 20, custoUnitario: 15.0, fornecedor: 'CleanAgro' },
  { nome: 'Sêmen Bovino Nelore', modulo: 'REBANHO', categoria: 'REPRODUCAO', unidade: 'DOSE', estoqueAtual: 50, estoqueMinimo: 10, custoUnitario: 45.0, fornecedor: 'GenBov' },

  // PLANTACAO
  { nome: 'Semente Milho Safrinha', modulo: 'PLANTACAO', categoria: 'SEMENTE', unidade: 'KG', estoqueAtual: 400, estoqueMinimo: 100, custoUnitario: 18.0, fornecedor: 'Sementes Sul', dadosExtras: { culturaAlvo: 'MILHO' } },
  { nome: 'Semente Soja', modulo: 'PLANTACAO', categoria: 'SEMENTE', unidade: 'KG', estoqueAtual: 600, estoqueMinimo: 150, custoUnitario: 14.0, fornecedor: 'Sementes Sul', dadosExtras: { culturaAlvo: 'SOJA' } },
  { nome: 'Adubo NPK 20-05-20', modulo: 'PLANTACAO', categoria: 'ADUBO', unidade: 'KG', estoqueAtual: 3000, estoqueMinimo: 500, custoUnitario: 3.8, fornecedor: 'FertMais', dadosExtras: { dosagemPorHectare: 300 } },
  { nome: 'Adubo Ureia', modulo: 'PLANTACAO', categoria: 'ADUBO', unidade: 'KG', estoqueAtual: 2000, estoqueMinimo: 400, custoUnitario: 3.2, fornecedor: 'FertMais', dadosExtras: { dosagemPorHectare: 200 } },
  { nome: 'Herbicida Glifosato', modulo: 'PLANTACAO', categoria: 'AGROTOXICO', unidade: 'L', estoqueAtual: 200, estoqueMinimo: 50, custoUnitario: 22.0, fornecedor: 'AgroDef', dadosExtras: { periodoCarencia: 7 } },
  { nome: 'Inseticida', modulo: 'PLANTACAO', categoria: 'AGROTOXICO', unidade: 'L', estoqueAtual: 120, estoqueMinimo: 30, custoUnitario: 35.0, fornecedor: 'AgroDef', dadosExtras: { periodoCarencia: 14 } },
  { nome: 'Calcário Dolomítico', modulo: 'PLANTACAO', categoria: 'CORRETIVO', unidade: 'KG', estoqueAtual: 5000, estoqueMinimo: 1000, custoUnitario: 0.6, fornecedor: 'FertMais' },

  // MAQUINARIO
  { nome: 'Óleo Motor 15W40', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'L', estoqueAtual: 80, estoqueMinimo: 20, custoUnitario: 28.0, fornecedor: 'Lubrax', dadosExtras: { kmTroca: 10000 } },
  { nome: 'Óleo Hidráulico', modulo: 'MAQUINARIO', categoria: 'LUBRIFICANTE', unidade: 'L', estoqueAtual: 60, estoqueMinimo: 15, custoUnitario: 24.0, fornecedor: 'Lubrax' },
  { nome: 'Diesel S10', modulo: 'MAQUINARIO', categoria: 'COMBUSTIVEL', unidade: 'L', estoqueAtual: 2000, estoqueMinimo: 500, custoUnitario: 6.2, fornecedor: 'Posto Agro' },
  { nome: 'Filtro de Óleo', modulo: 'MAQUINARIO', categoria: 'FILTRO', unidade: 'UN', estoqueAtual: 20, estoqueMinimo: 5, custoUnitario: 45.0, fornecedor: 'Filtros BR', dadosExtras: { kmTroca: 10000 } },
  { nome: 'Filtro de Ar', modulo: 'MAQUINARIO', categoria: 'FILTRO', unidade: 'UN', estoqueAtual: 15, estoqueMinimo: 4, custoUnitario: 60.0, fornecedor: 'Filtros BR' },
  { nome: 'Correia do Alternador', modulo: 'MAQUINARIO', categoria: 'PECA', unidade: 'UN', estoqueAtual: 8, estoqueMinimo: 2, custoUnitario: 85.0, fornecedor: 'Peças Agro' },
  { nome: 'Pastilha de Freio', modulo: 'MAQUINARIO', categoria: 'PECA', unidade: 'UN', estoqueAtual: 10, estoqueMinimo: 2, custoUnitario: 120.0, fornecedor: 'Peças Agro' },

  // FAZENDA
  { nome: 'Luva de Raspa', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'PAR', estoqueAtual: 40, estoqueMinimo: 10, custoUnitario: 12.0, fornecedor: 'EPI Brasil' },
  { nome: 'Bota de Borracha', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'PAR', estoqueAtual: 25, estoqueMinimo: 5, custoUnitario: 45.0, fornecedor: 'EPI Brasil' },
  { nome: 'Capacete', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'UN', estoqueAtual: 15, estoqueMinimo: 3, custoUnitario: 30.0, fornecedor: 'EPI Brasil' },
  { nome: 'Máscara PFF2', modulo: 'FAZENDA', categoria: 'EPI', unidade: 'UN', estoqueAtual: 100, estoqueMinimo: 20, custoUnitario: 3.5, fornecedor: 'EPI Brasil' },
  { nome: 'Camisa Uniforme', modulo: 'FAZENDA', categoria: 'FARDA', unidade: 'UN', estoqueAtual: 30, estoqueMinimo: 10, custoUnitario: 35.0, fornecedor: 'Confecção Rural' },
  { nome: 'Calça Uniforme', modulo: 'FAZENDA', categoria: 'FARDA', unidade: 'UN', estoqueAtual: 30, estoqueMinimo: 10, custoUnitario: 55.0, fornecedor: 'Confecção Rural' },
  { nome: 'Marmita', modulo: 'FAZENDA', categoria: 'ALIMENTACAO', unidade: 'UN', estoqueAtual: 200, estoqueMinimo: 50, custoUnitario: 12.0, fornecedor: 'Cozinha Central' },
  { nome: 'Café', modulo: 'FAZENDA', categoria: 'ALIMENTACAO', unidade: 'KG', estoqueAtual: 50, estoqueMinimo: 10, custoUnitario: 25.0, fornecedor: 'Cozinha Central' },
  { nome: 'Detergente', modulo: 'FAZENDA', categoria: 'LIMPEZA', unidade: 'L', estoqueAtual: 40, estoqueMinimo: 10, custoUnitario: 8.0, fornecedor: 'CleanAgro' },
  { nome: 'Arame Liso 500m', modulo: 'FAZENDA', categoria: 'MANUTENCAO_PREDIAL', unidade: 'UN', estoqueAtual: 10, estoqueMinimo: 3, custoUnitario: 180.0, fornecedor: 'CercaBem' },
  { nome: 'Mourão de Eucalipto', modulo: 'FAZENDA', categoria: 'MANUTENCAO_PREDIAL', unidade: 'UN', estoqueAtual: 100, estoqueMinimo: 20, custoUnitario: 15.0, fornecedor: 'CercaBem' },
  { nome: 'Tinta Acrílica', modulo: 'FAZENDA', categoria: 'MANUTENCAO_PREDIAL', unidade: 'L', estoqueAtual: 20, estoqueMinimo: 5, custoUnitario: 40.0, fornecedor: 'Tintas Sul' },
  { nome: 'Enxada', modulo: 'FAZENDA', categoria: 'FERRAMENTA', unidade: 'UN', estoqueAtual: 8, estoqueMinimo: 2, custoUnitario: 45.0, fornecedor: 'Ferramentas Agro' },
  { nome: 'Pá de Corte', modulo: 'FAZENDA', categoria: 'FERRAMENTA', unidade: 'UN', estoqueAtual: 6, estoqueMinimo: 2, custoUnitario: 55.0, fornecedor: 'Ferramentas Agro' },
  { nome: 'Energia Elétrica', modulo: 'FAZENDA', categoria: 'UTILIDADES', unidade: 'KWH', estoqueAtual: 0, estoqueMinimo: 0, custoUnitario: 0.85, fornecedor: 'Concessionária', dadosExtras: { periodicidade: 'MENSAL' } },
  { nome: 'Água', modulo: 'FAZENDA', categoria: 'UTILIDADES', unidade: 'M3', estoqueAtual: 0, estoqueMinimo: 0, custoUnitario: 4.5, fornecedor: 'Saneamento', dadosExtras: { periodicidade: 'MENSAL' } },
  { nome: 'Serviço de Contabilidade', modulo: 'FAZENDA', categoria: 'SERVICOS', unidade: 'MES', estoqueAtual: 0, estoqueMinimo: 0, custoUnitario: 800.0, fornecedor: 'Escritório Contábil', dadosExtras: { periodicidade: 'MENSAL' } },
];

export async function seedInsumos(prisma: PrismaClient) {
  console.log('🌱 Seed: Insumos...');

  // Cria os insumos (se ainda não existirem pelo nome)
  const criados: Record<string, any> = {};
  for (const i of INSUMOS) {
    const existente = await prisma.insumo.findFirst({ where: { nome: i.nome } });
    if (existente) {
      criados[i.nome] = existente;
      continue;
    }
    const novo = await prisma.insumo.create({
      data: {
        nome: i.nome,
        modulo: i.modulo,
        categoria: i.categoria,
        unidade: i.unidade,
        estoqueAtual: i.estoqueAtual,
        estoqueMinimo: i.estoqueMinimo,
        custoUnitario: i.custoUnitario,
        fornecedor: i.fornecedor,
        dadosExtras: i.dadosExtras ?? undefined,
      },
    });
    criados[i.nome] = novo;
  }

  // Busca animais, pastos e lotes para gerar aplicações de exemplo
  const animais = await prisma.animal.findMany({ where: { deletado: false }, take: 10 });
  const pastos = await prisma.pasto.findMany({ where: { deletado: false }, take: 3 });
  const lotes = await prisma.lote.findMany({ where: { deletado: false }, take: 3 });

  // Aplicações de exemplo (se ainda não houver nenhuma)
  const jaTemAplicacao = await prisma.aplicacaoInsumo.count();
  if (jaTemAplicacao === 0) {
    // Vacina em animal individual
    if (animais[0] && criados['Vacina Febre Aftosa']) {
      await prisma.aplicacaoInsumo.create({
        data: {
          insumoId: criados['Vacina Febre Aftosa'].id,
          modulo: 'REBANHO',
          quantidade: 1,
          custoTotal: criados['Vacina Febre Aftosa'].custoUnitario,
          destinoTipo: 'ANIMAL',
          destinoId: animais[0].id,
          dadosExtras: {
            loteProduto: 'LOTE-AFT-001',
            doseAplicada: '2ml',
            proximaDose: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString(),
          },
        },
      });
    }

    // Ração em lote (rateio por peso)
    if (lotes[0] && criados['Ração Engorda 18%']) {
      await prisma.aplicacaoInsumo.create({
        data: {
          insumoId: criados['Ração Engorda 18%'].id,
          modulo: 'REBANHO',
          quantidade: 200,
          custoTotal: 200 * criados['Ração Engorda 18%'].custoUnitario,
          destinoTipo: 'LOTE',
          destinoId: lotes[0].id,
          rateio: 'POR_PESO',
        },
      });
    }

    // Adubo em plantação
    const plantacao = await prisma.plantacao.findFirst({ where: { deletado: false } });
    if (plantacao && criados['Adubo NPK 20-05-20']) {
      await prisma.aplicacaoInsumo.create({
        data: {
          insumoId: criados['Adubo NPK 20-05-20'].id,
          modulo: 'PLANTACAO',
          quantidade: 300,
          custoTotal: 300 * criados['Adubo NPK 20-05-20'].custoUnitario,
          destinoTipo: 'PLANTACAO',
          destinoId: plantacao.id,
          rateio: 'IGUAL',
        },
      });
    }

    // Combustível em maquinário
    const maquinario = await prisma.maquinario.findFirst({ where: { deletado: false } });
    if (maquinario && criados['Diesel S10']) {
      await prisma.aplicacaoInsumo.create({
        data: {
          insumoId: criados['Diesel S10'].id,
          modulo: 'MAQUINARIO',
          quantidade: 100,
          custoTotal: 100 * criados['Diesel S10'].custoUnitario,
          destinoTipo: 'MAQUINARIO',
          destinoId: maquinario.id,
        },
      });
    }
  }

  console.log(`✅ Seed: ${Object.keys(criados).length} insumos.`);
}