// ==========================================
// ATUALIZA rotuloSemPasto NO formularioConfig DE CADA ESPÉCIE
// Não zera o banco; apenas injeta/atualiza a chave.
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const ROTULOS: Record<string, string> = {
  BOVINO: 'SEM PASTO',
  SUINO: 'SEM PASTO',
  CAPRINO: 'SEM PASTO',
  OVINO: 'SEM PASTO',
  EQUINO: 'SEM PASTO',
  BUBALINOS: 'SEM PASTO',
  AVES: 'SEM GALPÃO',
  PEIXES: 'SEM TANQUE',
  ABELHAS: 'SEM APIÁRIO',
};

async function main() {
  console.log('🔄 Atualizando rotuloSemPasto nos formularioConfig...');

  const especies = await prisma.especie.findMany({ where: { deletado: false } });

  for (const esp of especies) {
    const rotulo = ROTULOS[esp.id] || 'SEM PASTO';
    const configAtual: any = esp.formularioConfig || { versao: 1, secoes: [] };

    const configNovo = { ...configAtual, rotuloSemPasto: rotulo };

    await prisma.especie.update({
      where: { id: esp.id },
      data: { formularioConfig: configNovo },
    });

    console.log(`✅ ${esp.id} → ${rotulo}`);
  }

  console.log('🌱 Atualização concluída.');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });