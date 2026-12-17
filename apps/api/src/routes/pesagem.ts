// ==========================================
// PESAGEM: o peso do animal é sempre o da pesagem mais recente
// ==========================================
import { Prisma, PrismaClient } from '@prisma/client';

export async function sincronizarPeso(tx: Prisma.TransactionClient, animalId: string) {
  const ultima = await tx.pesagem.findFirst({
    where: { animalId },
    orderBy: { data: 'desc' },
  });
  await tx.animal.update({
    where: { id: animalId },
    data: { peso: ultima?.peso ?? null, dataUltimaPesagem: ultima?.data ?? null },
  });
}

export async function registrarPesagem(
  prisma: PrismaClient,
  dados: { animalId: string; data: Date; peso: number; observacao: string | null }
) {
  const { animalId, data, peso, observacao } = dados;
  return prisma.$transaction(async (tx) => {
    const pesagem = await tx.pesagem.upsert({
      where: { animalId_data: { animalId, data } },
      update: { peso, observacao },
      create: { animalId, data, peso, observacao },
    });
    await sincronizarPeso(tx, animalId);
    return pesagem;
  });
}
