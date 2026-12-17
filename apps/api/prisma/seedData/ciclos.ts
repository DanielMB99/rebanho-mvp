// ==========================================
// SEED: CICLOS
// ==========================================
import { PrismaClient } from '@prisma/client';

export async function seedCiclos(prisma: PrismaClient) {
  console.log('🌱 Seed: Ciclos...');

  const ciclos = [
    { nome: 'Ciclo Engorda 2026', status: 'ABERTO' },
    { nome: 'Ciclo Lactação 2026', status: 'ABERTO' },
    { nome: 'Ciclo Safra 2025/2026', status: 'FECHADO' },
  ];

  for (const c of ciclos) {
    const existente = await prisma.ciclo.findFirst({ where: { nome: c.nome } });
    if (existente) continue;
    await prisma.ciclo.create({ data: c });
  }

  // Vincula alguns animais ao primeiro ciclo
  const ciclo = await prisma.ciclo.findFirst({ where: { nome: 'Ciclo Engorda 2026' } });
  const animais = await prisma.animal.findMany({ where: { deletado: false, cicloId: null }, take: 10 });
  if (ciclo && animais.length > 0) {
    for (const a of animais) {
      await prisma.animal.update({ where: { id: a.id }, data: { cicloId: ciclo.id } });
    }
  }

  console.log('✅ Seed: Ciclos.');
}