// ==========================================
// SEED: PRODUÇÕES (vinculadas ao animal)
// ==========================================
import { PrismaClient } from '@prisma/client';

export async function seedProducoes(prisma: PrismaClient) {
  console.log('🌱 Seed: Produções...');

  const animais = await prisma.animal.findMany({ where: { deletado: false }, take: 30 });

  // Leite (bovinos fêmeas), ovos (aves), mel (abelhas), peso ganho (machos)
  const produtos = [
    { produto: 'LEITE', unidade: 'L', valorUnitario: 2.5 },
    { produto: 'OVOS', unidade: 'UN', valorUnitario: 0.8 },
    { produto: 'MEL', unidade: 'KG', valorUnitario: 35 },
    { produto: 'PESO_GANHO', unidade: 'KG', valorUnitario: 12 },
  ];

  for (let i = 0; i < animais.length; i++) {
    const animal = animais[i];
    const jaTem = await prisma.producao.count({ where: { animalId: animal.id } });
    if (jaTem > 0) continue;

    const p = produtos[i % produtos.length];
    const quantidade = p.produto === 'LEITE' ? 15 : p.produto === 'OVOS' ? 30 : p.produto === 'MEL' ? 2 : 10;

    await prisma.producao.create({
      data: {
        produto: p.produto,
        unidade: p.unidade,
        quantidade,
        valorUnitario: p.valorUnitario,
        valorTotal: quantidade * p.valorUnitario,
        animalId: animal.id,
      },
    });

    // Receita vinculada (tipo=PRODUCAO, referencia producaoId — não duplica no balanço)
    const producao = await prisma.producao.findFirst({ where: { animalId: animal.id } });
    if (producao) {
      await prisma.receita.create({
        data: {
          tipo: 'PRODUCAO',
          descricao: `Produção ${p.produto}`,
          valor: 0, // não soma no balanço (usa producao.valorTotal)
          animalId: animal.id,
          producaoId: producao.id,
        },
      });
    }
  }

  console.log('✅ Seed: Produções + receitas de produção.');
}