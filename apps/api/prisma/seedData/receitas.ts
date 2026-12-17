// ==========================================
// SEED: RECEITAS AVULSAS (venda de animal, serviço)
// ==========================================
import { PrismaClient } from '@prisma/client';

export async function seedReceitas(prisma: PrismaClient) {
  console.log('🌱 Seed: Receitas avulsas...');

  const animais = await prisma.animal.findMany({ where: { deletado: false }, take: 5 });

  for (const animal of animais) {
    const jaTem = await prisma.receita.count({ where: { animalId: animal.id, tipo: 'VENDA_ANIMAL' } });
    if (jaTem > 0) continue;

    await prisma.receita.create({
      data: {
        tipo: 'VENDA_ANIMAL',
        descricao: `Venda do animal ${animal.identificacao}`,
        valor: (animal.peso || 300) * 12,
        animalId: animal.id,
      },
    });
  }

  console.log('✅ Seed: Receitas avulsas.');
}