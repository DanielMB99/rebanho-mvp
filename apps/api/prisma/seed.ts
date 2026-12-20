// ==========================================
// ORQUESTRADOR DO SEED — AGROLOGIX
// Ordem de execução respeitando dependências:
//   espécies -> raças/categorias -> pastos -> animais -> grupos -> colmeias
//   -> ancestrais externos -> ciclos -> lotes -> movimentações
//   -> insumos (estoque inicial) -> sanidade -> cadeias/despesas
//   -> funcionários/pagamentos -> plantação/maquinário -> lixeira
// A Fazenda é cadastrada manualmente (Configurações -> Fazenda).
// Determinístico (utils.ts com seed fixa).
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

// ==========================================
// DADOS E FUNÇÕES DO SEED
// ==========================================
import { especies } from './seedData/especies';
import { pastosBase } from './seedData/pastos';
import { criarAnimais } from './seedData/animais';
import { criarGrupos } from './seedData/grupos';
import { criarColmeias } from './seedData/colmeias';
import { criarExternos } from './seedData/externos';
import { criarCiclosELotes } from './seedData/lotes';
import { criarMovimentacoes } from './seedData/movimentacoes';
import { criarInsumos } from './seedData/insumos';
import { criarSanidade } from './seedData/sanidade';
import { criarCadeias } from './seedData/cadeias';
import { criarDespesasAvulsas } from './seedData/despesas';
import { criarFuncionarios } from './seedData/funcionarios';
import { criarPlantacaoEMaquinario } from './seedData/plantacao';
import { criarLixeira } from './seedData/lixeira';

dotenv.config();

// ==========================================
// CONEXÃO
// ==========================================
const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// ==========================================
// FUNÇÃO PRINCIPAL
// ==========================================
async function main() {
  console.log('🌱 Iniciando seed completo do Agrologix...');

  // ==========================================
  // 1) Espécies (icone, ordem, unidades, valorPorKg, formularioConfig)
  // ==========================================
  for (const esp of especies) {
    await prisma.especie.upsert({
      where: { id: esp.id },
      update: {
        nome: esp.nome,
        icone: esp.icone ?? null,
        ordem: esp.ordem ?? 0,
        formularioConfig: esp.formularioConfig as any,
        registroPadrao: esp.registroPadrao ?? 'INDIVIDUAL',
        unidadePeso: esp.unidadePeso ?? null,
        unidadeArea: esp.unidadeArea ?? null,
        valorPorKg: esp.valorPorKg != null ? esp.valorPorKg : null,
      },
      create: {
        id: esp.id,
        nome: esp.nome,
        icone: esp.icone ?? null,
        ordem: esp.ordem ?? 0,
        formularioConfig: esp.formularioConfig as any,
        registroPadrao: esp.registroPadrao ?? 'INDIVIDUAL',
        unidadePeso: esp.unidadePeso ?? null,
        unidadeArea: esp.unidadeArea ?? null,
        valorPorKg: esp.valorPorKg != null ? esp.valorPorKg : null,
      },
    });
  }
  console.log('✅ Espécies criadas/atualizadas.');

  // ==========================================
  // 2) Raças e Categorias (categorias com valorPorKg)
  // ==========================================
  for (const esp of especies) {
    for (const raca of esp.racas) {
      await prisma.raca.upsert({
        where: { id: `${esp.id}_${raca}` },
        update: {},
        create: { id: `${esp.id}_${raca}`, nome: raca, especieId: esp.id },
      });
    }
    for (const cat of esp.categorias) {
      const nome = typeof cat === 'string' ? cat : cat.nome;
      const valorPorKg = typeof cat === 'string' ? undefined : cat.valorPorKg;
      await prisma.categoria.upsert({
        where: { id: `${esp.id}_${nome}` },
        update: { valorPorKg: valorPorKg ?? null },
        create: {
          id: `${esp.id}_${nome}`,
          nome,
          especieId: esp.id,
          valorPorKg: valorPorKg ?? null,
        },
      });
    }
  }
  console.log('✅ Raças e Categorias criadas.');

  // ==========================================
  // 3) Pastos (mono/multi, finalidades, situações)
  // ==========================================
  for (const p of pastosBase) {
    await prisma.pasto.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        nome: p.nome,
        hectares: p.hectares,
        situacao: p.situacao,
        status: p.status,
        tipo: p.tipo,
        finalidade: p.finalidade === 'ATIVO' ? 'EM PRODUCAO' : p.finalidade,
        especies: { connect: p.especies.map((e) => ({ id: e })) },
      },
    });
  }
  console.log('✅ Pastos criados.');

  // ==========================================
  // 4) Animais individuais (BOVINO, SUINO, CAPRINO, OVINO, EQUINO, BUBALINOS)
  // ==========================================
  await criarAnimais(prisma, especies, pastosBase);
  console.log('✅ Animais individuais criados.');

  // ==========================================
  // 5) Grupos (AVES, PEIXES)
  // ==========================================
  await criarGrupos(prisma);
  console.log('✅ Grupos de aves e peixes criados.');

  // ==========================================
  // 6) Colmeias (ABELHAS) com rainhas e revisões
  // ==========================================
  await criarColmeias(prisma);
  console.log('✅ Colmeias criadas.');

  // ==========================================
  // 7) Ancestrais externos (só genealogia)
  // ==========================================
  await criarExternos(prisma);
  console.log('✅ Ancestrais externos criados.');

  // ==========================================
  // 8) Ciclos e Lotes (com membros)
  // ==========================================
  await criarCiclosELotes(prisma);
  console.log('✅ Ciclos e lotes criados.');

  // ==========================================
  // 9) Movimentações (animal e lote)
  // ==========================================
  await criarMovimentacoes(prisma);
  console.log('✅ Movimentações criadas.');

  // ==========================================
  // 10) Insumos com estoque inicial (via entrada)
  // ==========================================
  await criarInsumos(prisma);
  console.log('✅ Insumos criados.');

  // ==========================================
  // 11) Sanidade (consome estoque, gera despesa + parcela)
  // ==========================================
  await criarSanidade(prisma);
  console.log('✅ Aplicações sanitárias criadas.');

  // ==========================================
  // 12) Cadeias de custo + itens
  // ==========================================
  await criarCadeias(prisma);
  console.log('✅ Cadeias criadas.');

  // ==========================================
  // 13) Despesas avulsas + parcelas (rateio por cadeia/item/animal)
  // ==========================================
  await criarDespesasAvulsas(prisma);
  console.log('✅ Despesas avulsas criadas.');

  // ==========================================
  // 14) Funcionários + pagamentos (gera despesa)
  // ==========================================
  await criarFuncionarios(prisma);
  console.log('✅ Funcionários e pagamentos criados.');

  // ==========================================
  // 15) Plantação e Maquinário
  // ==========================================
  await criarPlantacaoEMaquinario(prisma);
  console.log('✅ Plantação e maquinário criados.');

  // ==========================================
  // 16) Lixeira (registros deletados para testar restauração)
  // ==========================================
  await criarLixeira(prisma);
  console.log('✅ Registros na lixeira criados.');

  console.log('🌱 Seed finalizado com sucesso!');
}

// ==========================================
// EXECUÇÃO
// ==========================================
main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });