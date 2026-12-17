// ==========================================
// ORQUESTRADOR DO SEED
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

// Seeds base (seus arquivos atuais)
import { especies } from './seedData/especies';
import { pastosBase } from './seedData/pastos';
import { criarAnimais } from './seedData/animais';

// Novos seeds do módulo financeiro/insumos
import { seedCiclos } from './seedData/ciclos';
import { seedLotes } from './seedData/lotes';
import { seedPesagens } from './seedData/pesagens';
import { seedFuncionarios } from './seedData/funcionarios';
import { seedInsumos } from './seedData/insumos';
import { seedProducoes } from './seedData/producoes';
import { seedReceitas } from './seedData/receitas';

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
      },
      create: {
        id: esp.id,
        nome: esp.nome,
        formularioConfig: esp.formularioConfig as any,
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
        especies: { connect: p.especies.map((e) => ({ id: e })) },
      },
    });
  }
  console.log('✅ Pastos criados.');

  // 4) Animais (delegado para seedData/animais.ts)
  await criarAnimais(prisma, especies, pastosBase);

  // 5) Novos módulos (ordem importa: ciclos/lotes antes de aplicações)
  await seedCiclos(prisma);
  await seedLotes(prisma);
  await seedPesagens(prisma);
  await seedFuncionarios(prisma);
  await seedInsumos(prisma);
  await seedProducoes(prisma);
  await seedReceitas(prisma);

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