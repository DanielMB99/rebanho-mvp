// ==========================================
// REGULARIZA O formularioConfig DE TODAS AS ESPÉCIES
// - Mantém o rotuloSemPasto e o icone já existentes
// - Preenche as seções/campos a partir dos formulários padrão do seed
// ==========================================
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

import {
  formularioBovino,
  formularioAves,
  formularioPeixes,
  formularioAbelhas,
  formularioGenerico,
} from './seedData/formularios';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Mapa espécie -> formulário padrão
const FORMULARIOS_PADRAO: Record<string, any> = {
  BOVINO: formularioBovino,
  AVES: formularioAves,
  PEIXES: formularioPeixes,
  ABELHAS: formularioAbelhas,
};

async function main() {
  console.log('🔄 Regularizando formularioConfig das espécies...');

  const especies = await prisma.especie.findMany({ where: { deletado: false } });

  for (const esp of especies) {
    const padrao = FORMULARIOS_PADRAO[esp.id] || formularioGenerico;
    const configAtual: any = esp.formularioConfig || {};

    // Mantém rotuloSemPasto (se existir) e o restante do padrão
    const configNovo = {
      ...padrao,
      rotuloSemPasto:
        configAtual.rotuloSemPasto && String(configAtual.rotuloSemPasto).trim().length > 0
          ? configAtual.rotuloSemPasto
          : padrao.rotuloSemPasto || 'SEM PASTO',
    };

    await prisma.especie.update({
      where: { id: esp.id },
      data: { formularioConfig: configNovo },
    });

    console.log(`✅ ${esp.id} → formularioConfig regularizado.`);
  }

  console.log('🌱 Regularização concluída.');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });