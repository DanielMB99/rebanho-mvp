// ==========================================
// SEED: LOTES
// ==========================================
import { PrismaClient } from '@prisma/client';

export async function seedLotes(prisma: PrismaClient) {
  console.log('🌱 Seed: Lotes...');

  const pastos = await prisma.pasto.findMany({ where: { deletado: false } });
  const especies = await prisma.especie.findMany({ where: { deletado: false } });

  const bovino = especies.find((e) => e.id === 'BOVINO');
  const suino = especies.find((e) => e.id === 'SUINO');

  const lotes = [
    { nome: 'Lote Engorda 1', especieId: bovino?.id, pastoId: pastos[0]?.id },
    { nome: 'Lote Engorda 2', especieId: bovino?.id, pastoId: pastos[1]?.id },
    { nome: 'Lote Matrizes', especieId: bovino?.id, pastoId: pastos[2]?.id },
    { nome: 'Lote Suínos Crescimento', especieId: suino?.id, pastoId: pastos[0]?.id },
  ];

  for (const l of lotes) {
    const existente = await prisma.lote.findFirst({ where: { nome: l.nome } });
    if (existente) continue;
    await prisma.lote.create({
      data: {
        nome: l.nome,
        especieId: l.especieId,
        pastoId: l.pastoId,
      },
    });
  }

  // Vincula alguns animais aos lotes (se ainda não estiverem)
  const animais = await prisma.animal.findMany({ where: { deletado: false, loteId: null }, take: 20 });
  const lotesCriados = await prisma.lote.findMany({ where: { deletado: false } });
  if (lotesCriados.length > 0 && animais.length > 0) {
    for (let i = 0; i < animais.length; i++) {
      const lote = lotesCriados[i % lotesCriados.length];
      await prisma.animal.update({
        where: { id: animais[i].id },
        data: { loteId: lote.id },
      });
    }
  }

  console.log('✅ Seed: Lotes.');
}