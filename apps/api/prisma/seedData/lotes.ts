// ==========================================
// CICLOS E LOTES
// - Ciclo: membros são LOTES (Lote.cicloId).
// - Lote: membros são ANIMAIS (Animal.loteId).
// - Animal.cicloId fica nulo (ciclo efetivo vem do Lote.cicloId).
// - ~6 ciclos e ~15 lotes, nas espécies com animais individuais.
// - Membros escolhidos entre animais reais (externo=false,
//   deletado=false, status != INATIVO) da mesma espécie.
// - Cada animal em no máximo 1 lote; cada lote em no máximo 1 ciclo.
// - Alguns ciclos/lotes com `fim` para exercitar o filtro "abertos".
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import { escolher, randInt, d } from './utils';

// ==========================================
// TIPOS
// ==========================================
type CicloSeed = {
  id: string;
  nome: string;
  especieId: string;
  descricao?: string | null;
  inicio: string; // YYYY-MM-DD
  fim?: string | null; // YYYY-MM-DD (nulo = aberto)
};

type LoteSeed = {
  id: string;
  nome: string;
  especieId: string;
  cicloId?: string | null;
  descricao?: string | null;
  inicio: string;
  fim?: string | null;
  qtdAnimais: number; // quantos animais sortear para o lote
};

// ==========================================
// CICLOS (~6)
// - BOVINO: 2 ciclos (1 aberto, 1 encerrado)
// - SUINO: 1 ciclo (aberto)
// - CAPRINO: 1 ciclo (aberto)
// - OVINO: 1 ciclo (encerrado)
// - EQUINO: 1 ciclo (aberto)
// ==========================================
const ciclos: CicloSeed[] = [
  {
    id: 'CICLO_BOVINO_1',
    nome: 'CICLO BOVINO 2026/1',
    especieId: 'BOVINO',
    descricao: 'Ciclo de engorda e recria — aberto.',
    inicio: '2026-03-01',
    fim: null,
  },
  {
    id: 'CICLO_BOVINO_2',
    nome: 'CICLO BOVINO 2025/2',
    especieId: 'BOVINO',
    descricao: 'Ciclo de engorda — encerrado.',
    inicio: '2025-08-01',
    fim: '2025-12-20',
  },
  {
    id: 'CICLO_SUINO_1',
    nome: 'CICLO SUINO 2026/1',
    especieId: 'SUINO',
    descricao: 'Ciclo de terminação — aberto.',
    inicio: '2026-04-01',
    fim: null,
  },
  {
    id: 'CICLO_CAPRINO_1',
    nome: 'CICLO CAPRINO 2026/1',
    especieId: 'CAPRINO',
    descricao: 'Ciclo de recria — aberto.',
    inicio: '2026-05-01',
    fim: null,
  },
  {
    id: 'CICLO_OVINO_1',
    nome: 'CICLO OVINO 2025/2',
    especieId: 'OVINO',
    descricao: 'Ciclo de engorda — encerrado.',
    inicio: '2025-09-01',
    fim: '2025-12-15',
  },
  {
    id: 'CICLO_EQUINO_1',
    nome: 'CICLO EQUINO 2026/1',
    especieId: 'EQUINO',
    descricao: 'Ciclo de treinamento — aberto.',
    inicio: '2026-06-01',
    fim: null,
  },
];

// ==========================================
// LOTES (~15)
// Distribuição:
// - BOVINO: 5 lotes (3 no ciclo aberto, 1 no encerrado, 1 sem ciclo)
// - SUINO: 3 lotes (2 no ciclo aberto, 1 sem ciclo)
// - CAPRINO: 2 lotes (1 no ciclo aberto, 1 sem ciclo)
// - OVINO: 2 lotes (1 no ciclo encerrado, 1 sem ciclo)
// - EQUINO: 1 lote (no ciclo aberto)
// - BUBALINOS: 2 lotes (sem ciclo)
// ==========================================
const lotes: LoteSeed[] = [
  // ---------- BOVINO ----------
  {
    id: 'LOTE_BOVINO_1',
    nome: 'LOTE BOVINO ENGORDA A',
    especieId: 'BOVINO',
    cicloId: 'CICLO_BOVINO_1',
    descricao: 'Lote de engorda — ciclo aberto.',
    inicio: '2026-03-05',
    fim: null,
    qtdAnimais: 12,
  },
  {
    id: 'LOTE_BOVINO_2',
    nome: 'LOTE BOVINO RECRIA B',
    especieId: 'BOVINO',
    cicloId: 'CICLO_BOVINO_1',
    descricao: 'Lote de recria — ciclo aberto.',
    inicio: '2026-03-10',
    fim: null,
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_BOVINO_3',
    nome: 'LOTE BOVINO MATRIZES C',
    especieId: 'BOVINO',
    cicloId: 'CICLO_BOVINO_1',
    descricao: 'Lote de matrizes — ciclo aberto.',
    inicio: '2026-03-15',
    fim: null,
    qtdAnimais: 8,
  },
  {
    id: 'LOTE_BOVINO_4',
    nome: 'LOTE BOVINO ENGORDA 2025',
    especieId: 'BOVINO',
    cicloId: 'CICLO_BOVINO_2',
    descricao: 'Lote de engorda — ciclo encerrado.',
    inicio: '2025-08-10',
    fim: '2025-12-15',
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_BOVINO_5',
    nome: 'LOTE BOVINO AVULSO',
    especieId: 'BOVINO',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-01',
    fim: null,
    qtdAnimais: 6,
  },

  // ---------- SUINO ----------
  {
    id: 'LOTE_SUINO_1',
    nome: 'LOTE SUINO TERMINACAO A',
    especieId: 'SUINO',
    cicloId: 'CICLO_SUINO_1',
    descricao: 'Lote de terminação — ciclo aberto.',
    inicio: '2026-04-05',
    fim: null,
    qtdAnimais: 12,
  },
  {
    id: 'LOTE_SUINO_2',
    nome: 'LOTE SUINO CRIA B',
    especieId: 'SUINO',
    cicloId: 'CICLO_SUINO_1',
    descricao: 'Lote de cria — ciclo aberto.',
    inicio: '2026-04-10',
    fim: null,
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_SUINO_3',
    nome: 'LOTE SUINO AVULSO',
    especieId: 'SUINO',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-01',
    fim: null,
    qtdAnimais: 8,
  },

  // ---------- CAPRINO ----------
  {
    id: 'LOTE_CAPRINO_1',
    nome: 'LOTE CAPRINO RECRIA A',
    especieId: 'CAPRINO',
    cicloId: 'CICLO_CAPRINO_1',
    descricao: 'Lote de recria — ciclo aberto.',
    inicio: '2026-05-05',
    fim: null,
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_CAPRINO_2',
    nome: 'LOTE CAPRINO AVULSO',
    especieId: 'CAPRINO',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-01',
    fim: null,
    qtdAnimais: 8,
  },

  // ---------- OVINO ----------
  {
    id: 'LOTE_OVINO_1',
    nome: 'LOTE OVINO ENGORDA 2025',
    especieId: 'OVINO',
    cicloId: 'CICLO_OVINO_1',
    descricao: 'Lote de engorda — ciclo encerrado.',
    inicio: '2025-09-10',
    fim: '2025-12-10',
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_OVINO_2',
    nome: 'LOTE OVINO AVULSO',
    especieId: 'OVINO',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-01',
    fim: null,
    qtdAnimais: 8,
  },

  // ---------- EQUINO ----------
  {
    id: 'LOTE_EQUINO_1',
    nome: 'LOTE EQUINO TREINAMENTO',
    especieId: 'EQUINO',
    cicloId: 'CICLO_EQUINO_1',
    descricao: 'Lote de treinamento — ciclo aberto.',
    inicio: '2026-06-05',
    fim: null,
    qtdAnimais: 6,
  },

  // ---------- BUBALINOS ----------
  {
    id: 'LOTE_BUBALINO_1',
    nome: 'LOTE BUBALINO A',
    especieId: 'BUBALINOS',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-01',
    fim: null,
    qtdAnimais: 10,
  },
  {
    id: 'LOTE_BUBALINO_2',
    nome: 'LOTE BUBALINO B',
    especieId: 'BUBALINOS',
    cicloId: null,
    descricao: 'Lote sem ciclo — avulso.',
    inicio: '2026-07-05',
    fim: null,
    qtdAnimais: 8,
  },
];

// ==========================================
// CRIAÇÃO DOS CICLOS E LOTES
// 1) Ciclos (upsert por id)
// 2) Lotes (upsert por id, com cicloId)
// 3) Membros: sorteia animais reais da espécie do lote que ainda
//    não estão em outro lote (Animal.loteId nulo) e seta loteId.
//    Animal.cicloId fica nulo (ciclo efetivo vem do lote).
// ==========================================
export async function criarCiclosELotes(prisma: any) {
  // ---------- 1) Ciclos ----------
  for (const c of ciclos) {
    await prisma.ciclo.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        nome: c.nome,
        especieId: c.especieId,
        descricao: c.descricao ?? null,
        inicio: d(c.inicio),
        fim: c.fim ? d(c.fim) : null,
      },
    });
  }

  // ---------- 2) Lotes ----------
  for (const l of lotes) {
    await prisma.lote.upsert({
      where: { id: l.id },
      update: {},
      create: {
        id: l.id,
        nome: l.nome,
        especieId: l.especieId,
        cicloId: l.cicloId ?? null,
        descricao: l.descricao ?? null,
        inicio: d(l.inicio),
        fim: l.fim ? d(l.fim) : null,
      },
    });
  }

  // ---------- 3) Membros dos lotes ----------
  // Agrupa os lotes por espécie para sortear animais sem repetir
  const lotesPorEspecie = new Map<string, LoteSeed[]>();
  for (const l of lotes) {
    const atual = lotesPorEspecie.get(l.especieId) ?? [];
    atual.push(l);
    lotesPorEspecie.set(l.especieId, atual);
  }

  for (const [especieId, lotesDaEspecie] of lotesPorEspecie.entries()) {
    // Busca animais reais da espécie que ainda não estão em lote
    // (externo=false, deletado=false, status != INATIVO, loteId null)
    const animais = await prisma.animal.findMany({
      where: {
        especieId,
        deletado: false,
        externo: false,
        loteId: null,
        status: { not: 'INATIVO' },
      },
      select: { id: true },
      orderBy: { identificacao: 'asc' },
    });

    // Embaralha de forma determinística (escolherVarios já usa o rand)
    let restantes = [...animais];

    for (const l of lotesDaEspecie) {
      const qtd = Math.min(l.qtdAnimais, restantes.length);
      if (qtd === 0) continue;

      // Sorteia qtd animais distintos dos restantes
      const escolhidos: { id: string }[] = [];
      for (let i = 0; i < qtd; i++) {
        const idx = randInt(0, restantes.length - 1);
        escolhidos.push(restantes.splice(idx, 1)[0]);
      }

      const ids = escolhidos.map((a) => a.id);

      // Seta o loteId nos animais escolhidos (lote pertence ao ciclo via Lote.cicloId)
      await prisma.animal.updateMany({
        where: { id: { in: ids }, externo: false },
        data: { loteId: l.id },
      });
    }
  }

  console.log('✅ Ciclos e lotes criados.');
}