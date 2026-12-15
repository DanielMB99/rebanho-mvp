// ==========================================
// MIGRAÇÃO DE FINALIDADE: ATIVO -> EM PRODUCAO
// Roda uma única vez para ajustar os pastos antigos.
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🔄 Migrando finalidades antigas (ATIVO -> EM PRODUCAO)...');

  const resultado = await prisma.pasto.updateMany({
    where: { finalidade: 'ATIVO' },
    data: { finalidade: 'EM PRODUCAO' },
  });

  console.log(`✅ Pastos atualizados: ${resultado.count}`);
}

main()
  .catch((e) => {
    console.error('❌ Erro na migração:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });