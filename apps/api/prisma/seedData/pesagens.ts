// ==========================================
// SEED: PESAGENS (histórico de peso)
// ==========================================
import { PrismaClient } from '@prisma/client';

export async function seedPesagens(prisma: PrismaClient) {
  console.log('🌱 Seed: Pesagens...');

  const animais = await prisma.animal.findMany({ where: { deletado: false }, take: 20 });

  for (const animal of animais) {
    const jaTem = await prisma.pesagem.count({ where: { animalId: animal.id } });
    if (jaTem > 0) continue;

    // Gera 3 pesagens históricas (nascimento, +6 meses, atual)
    const pesoAtual = animal.peso || 300;
    const datas = [
      new Date(Date.now() - 365 * 24 * 3600 * 1000),
      new Date(Date.now() - 180 * 24 * 3600 * 1000),
      new Date(),
    ];
    const pesos = [pesoAtual * 0.5, pesoAtual * 0.75, pesoAtual];

    for (let i = 0; i < datas.length; i++) {
      await prisma.pesagem.create({
        data: {
          animalId: animal.id,
          peso: Math.round(pesos[i] * 10) / 10,
          dataPesagem: datas[i],
        },
      });
    }
  }

  console.log('✅ Seed: Pesagens.');
}