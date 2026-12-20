// ==========================================
// MOVIMENTAÇÕES (HISTÓRICO)
// - MovimentacaoAnimal: PASTO e LOTE por animal.
//   Rótulos congelados (origemLabel/destinoLabel).
// - MovimentacaoLote: lote inteiro movido entre pastos.
// - Coerência com o estado atual + histórico anterior.
// - Não cria movimentação para animais externos.
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import { escolher, randInt, d, somarDias } from './utils';

// ==========================================
// TIPOS
// ==========================================
type MovAnimalSeed = {
  animalId: string;
  tipo: 'PASTO' | 'LOTE';
  origemId?: string | null;
  destinoId?: string | null;
  origemLabel?: string | null;
  destinoLabel?: string | null;
  data: Date;
  observacao?: string | null;
};

type MovLoteSeed = {
  loteId: string;
  pastoOrigemId?: string | null;
  pastoDestinoId?: string | null;
  data: Date;
  observacao?: string | null;
};

// Tipos auxiliares para os selects (evitam unknown nos callbacks)
type PastoMin = { id: string; nome: string };
type LoteMin = { id: string; nome: string };
type AnimalMin = { id: string; identificacao: string; pastoId: string | null; loteId: string | null };
type LoteComAnimais = {
  id: string;
  nome: string;
  animais: { id: string; pastoId: string | null }[];
};

// ==========================================
// HELPERS
// ==========================================
function labelPasto(pasto: PastoMin | null | undefined): string | null {
  return pasto?.nome ?? null;
}
function labelLote(lote: LoteMin | null | undefined): string | null {
  return lote?.nome ?? null;
}

// ==========================================
// CRIAÇÃO DAS MOVIMENTAÇÕES
// ==========================================
export async function criarMovimentacoes(prisma: any) {
  // --------------------------------------------------
  // 1) Pastos e lotes
  // --------------------------------------------------
  const pastos: PastoMin[] = await prisma.pasto.findMany({
    where: { deletado: false },
    select: { id: true, nome: true },
  });
  const pastoPorId = new Map<string, PastoMin>();
  for (const p of pastos) pastoPorId.set(p.id, p);

  const lotes: LoteComAnimais[] = await prisma.lote.findMany({
    where: { deletado: false },
    select: {
      id: true,
      nome: true,
      animais: {
        where: { deletado: false, externo: false },
        select: { id: true, pastoId: true },
      },
    },
  });
  const lotePorId = new Map<string, LoteMin>();
  for (const l of lotes) lotePorId.set(l.id, { id: l.id, nome: l.nome });

  // --------------------------------------------------
  // 2) Animais reais
  // --------------------------------------------------
  const animais: AnimalMin[] = await prisma.animal.findMany({
    where: { deletado: false, externo: false },
    select: { id: true, identificacao: true, pastoId: true, loteId: true },
  });

  const DATA_BASE = d('2026-12-01');
  const pastosDisponiveis = pastos.map((p: PastoMin) => p.id);
  const lotesDisponiveis = lotes.map((l: LoteComAnimais) => l.id);

  const movsAnimais: MovAnimalSeed[] = [];

  for (const a of animais) {
    // ---- PASTO atual ----
    if (a.pastoId) {
      const pastoAtual = pastoPorId.get(a.pastoId);
      const labelAtual = labelPasto(pastoAtual);

      movsAnimais.push({
        animalId: a.id,
        tipo: 'PASTO',
        origemId: null,
        destinoId: a.pastoId,
        origemLabel: null,
        destinoLabel: labelAtual,
        data: DATA_BASE,
        observacao: 'Entrada no pasto atual',
      });

      if (randInt(0, 99) < 20) {
        const candidatos = pastosDisponiveis.filter((id: string) => id !== a.pastoId);
        const outroPastoId: string | null = candidatos.length > 0 ? escolher(candidatos) : null;
        if (outroPastoId) {
          const outroPasto = pastoPorId.get(outroPastoId);
          const dataAnterior = somarDias(DATA_BASE, -randInt(30, 180));
          movsAnimais.push({
            animalId: a.id,
            tipo: 'PASTO',
            origemId: outroPastoId,
            destinoId: a.pastoId,
            origemLabel: labelPasto(outroPasto),
            destinoLabel: labelAtual,
            data: dataAnterior,
            observacao: 'Mudança de pasto',
          });
        }
      }
    }

    // ---- LOTE atual ----
    if (a.loteId) {
      const loteAtual = lotePorId.get(a.loteId);
      const labelLoteAtual = labelLote(loteAtual);

      movsAnimais.push({
        animalId: a.id,
        tipo: 'LOTE',
        origemId: null,
        destinoId: a.loteId,
        origemLabel: null,
        destinoLabel: labelLoteAtual,
        data: DATA_BASE,
        observacao: 'Entrada no lote atual',
      });

      if (randInt(0, 99) < 15) {
        const candidatos = lotesDisponiveis.filter((id: string) => id !== a.loteId);
        const outroLoteId: string | null = candidatos.length > 0 ? escolher(candidatos) : null;
        if (outroLoteId) {
          const outroLote = lotePorId.get(outroLoteId);
          const dataAnterior = somarDias(DATA_BASE, -randInt(30, 180));
          movsAnimais.push({
            animalId: a.id,
            tipo: 'LOTE',
            origemId: outroLoteId,
            destinoId: a.loteId,
            origemLabel: labelLote(outroLote),
            destinoLabel: labelLoteAtual,
            data: dataAnterior,
            observacao: 'Mudança de lote',
          });
        }
      }
    }
  }

  if (movsAnimais.length > 0) {
    await prisma.movimentacaoAnimal.createMany({
      data: movsAnimais,
      skipDuplicates: true,
    });
  }

  // --------------------------------------------------
  // 3) MovimentacaoLote
  // --------------------------------------------------
  const movsLote: MovLoteSeed[] = [];

  for (const l of lotes) {
    if (l.animais.length === 0) continue;
    if (randInt(0, 99) >= 50) continue;

    const pastoAtualId: string | null =
      l.animais.find((a: { id: string; pastoId: string | null }) => a.pastoId)?.pastoId ?? null;

    const candidatosOrigem = pastosDisponiveis.filter((id: string) => id !== pastoAtualId);
    const origemId: string | null = candidatosOrigem.length > 0 ? escolher(candidatosOrigem) : null;

    const dataMov = somarDias(DATA_BASE, -randInt(10, 120));

    movsLote.push({
      loteId: l.id,
      pastoOrigemId: origemId,
      pastoDestinoId: pastoAtualId,
      data: dataMov,
      observacao: `Lote ${l.nome} movido de pasto`,
    });
  }

  if (movsLote.length > 0) {
    await prisma.movimentacaoLote.createMany({
      data: movsLote,
      skipDuplicates: true,
    });
  }

  console.log(
    `✅ Movimentações criadas (${movsAnimais.length} de animal, ${movsLote.length} de lote).`
  );
}