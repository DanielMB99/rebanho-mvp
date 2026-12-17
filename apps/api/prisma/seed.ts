// ==========================================
// ORQUESTRADOR DO SEED
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

import { especies } from './seedData/especies';
import { pastosBase } from './seedData/pastos';
import { criarAnimais } from './seedData/animais';
import { criarCadeias } from './seedData/cadeias';
import { criarColmeias } from './seedData/colmeias';
import { criarGrupos } from './seedData/grupos';
import { criarInsumos } from './seedData/insumos';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// ==========================================
// FUNÇÃO PRINCIPAL
// ==========================================
async function main() {
  console.log('🌱 Iniciando seed completo do Agrologix...');

  // 1) Espécies
  for (const esp of especies) {
    await prisma.especie.upsert({
      where: { id: esp.id },
      update: {
        nome: esp.nome,
        formularioConfig: esp.formularioConfig as any,
        registroPadrao: esp.registroPadrao ?? 'INDIVIDUAL',
      },
      create: {
        id: esp.id,
        nome: esp.nome,
        formularioConfig: esp.formularioConfig as any,
        registroPadrao: esp.registroPadrao ?? 'INDIVIDUAL',
      },
    });
  }
  console.log('✅ Espécies criadas com formularioConfig.');

  // 2) Raças e Categorias
  for (const esp of especies) {
    for (const raca of esp.racas) {
      await prisma.raca.upsert({
        where: { id: `${esp.id}_${raca}` },
        update: {},
        create: { id: `${esp.id}_${raca}`, nome: raca, especieId: esp.id },
      });
    }
    for (const cat of esp.categorias) {
      await prisma.categoria.upsert({
        where: { id: `${esp.id}_${cat}` },
        update: {},
        create: { id: `${esp.id}_${cat}`, nome: cat, especieId: esp.id },
      });
    }
  }
  console.log('✅ Raças e Categorias criadas.');

  // 3) Pastos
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

  // 4) Animais (delegado para seedData/animais.ts)
  await criarAnimais(prisma, especies, pastosBase);

  // Aves e peixes, em grupos
  await criarGrupos(prisma);
  console.log('✅ Grupos de aves e peixes criados.');

  // Colmeias, com rainha e revisões
  await criarColmeias(prisma);
  console.log('✅ Colmeias criadas.');

  // 5) Cadeias de insumos
  await criarCadeias(prisma);
  console.log('✅ Cadeias criadas.');

  // 6) Insumos, com estoque inicial
  await criarInsumos(prisma);
  console.log('✅ Insumos criados.');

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