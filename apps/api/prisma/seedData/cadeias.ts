// ==========================================
// CADEIAS DE CUSTO + ITENS (REVISADO)
// - Cadeia: agrupa custos de uma espécie (ou geral/lavoura, especieId null).
// - ItemCadeia: item de custo dentro da cadeia, com:
//   * classe: INSUMO (padrão), MAO_DE_OBRA, SERVICO, MAQUINA,
//     PRODUCAO_PROPRIA.
//   * rateioPadrao: IGUAL, POR_PESO, POR_CONSUMO, MANUAL.
//   * cadeiaOrigemId: encadeia o custo de uma cadeia em outra
//     (ex.: SILAGEM abastece o item SILAGEM PRÓPRIA de BOI_GORDO).
// - Cadeias de lavoura (SILAGEM, SOJA) vêm primeiro porque
//   outras cadeias apontam para elas.
// - Determinístico (ids fixos; upsert idempotente).
// ==========================================

// ==========================================
// TIPOS
// ==========================================
type ItemSeed = {
  nome: string;
  classe?: string;
  rateioPadrao?: string;
  origem?: string; // id da cadeia que produz o item
};

type CadeiaSeed = {
  id: string;
  nome: string;
  especieId: string | null;
  itens: ItemSeed[];
};

// ==========================================
// ITENS REUTILIZÁVEIS
// ==========================================
const maoDeObra: ItemSeed = { nome: 'MÃO DE OBRA', classe: 'MAO_DE_OBRA', rateioPadrao: 'IGUAL' };
const veterinario: ItemSeed = { nome: 'VETERINÁRIO', classe: 'SERVICO', rateioPadrao: 'IGUAL' };
const vacina: ItemSeed = { nome: 'VACINA', classe: 'INSUMO', rateioPadrao: 'IGUAL' };
const racao: ItemSeed = { nome: 'RAÇÃO', classe: 'INSUMO', rateioPadrao: 'POR_CONSUMO' };
const salMineral: ItemSeed = { nome: 'SAL MINERAL', classe: 'INSUMO', rateioPadrao: 'POR_CONSUMO' };
const vermifugo: ItemSeed = { nome: 'VERMÍFUGO', classe: 'INSUMO', rateioPadrao: 'POR_PESO' };
const diesel: ItemSeed = { nome: 'DIESEL', classe: 'MAQUINA', rateioPadrao: 'IGUAL' };
const trator: ItemSeed = { nome: 'TRATOR', classe: 'MAQUINA', rateioPadrao: 'IGUAL' };

// Itens da lavoura (base para SILAGEM e SOJA)
const lavoura: ItemSeed[] = [
  { nome: 'SEMENTE', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
  { nome: 'ADUBO', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
  { nome: 'DEFENSIVO', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
  diesel,
  trator,
  maoDeObra,
];

// Silagem própria: produzida pela cadeia SILAGEM, rateio por peso
const silagem: ItemSeed = {
  nome: 'SILAGEM PRÓPRIA',
  classe: 'PRODUCAO_PROPRIA',
  rateioPadrao: 'POR_PESO',
  origem: 'SILAGEM',
};

// Soja produzida pela cadeia SOJA (usada como ração em outras cadeias)
const sojaPropria: ItemSeed = {
  nome: 'SOJA PRÓPRIA',
  classe: 'PRODUCAO_PROPRIA',
  rateioPadrao: 'POR_CONSUMO',
  origem: 'SOJA',
};

// ==========================================
// LISTA DE CADEIAS
// Ordem: lavoura primeiro (SILAGEM, SOJA), depois as espécies.
// ==========================================
export const cadeias: CadeiaSeed[] = [
  // ---------- LAVOURA (especieId null) ----------
  { id: 'SILAGEM', nome: 'SILAGEM', especieId: null, itens: lavoura },
  { id: 'SOJA', nome: 'SOJA', especieId: null, itens: lavoura },

  // ---------- BOVINO ----------
  {
    id: 'BOI_GORDO',
    nome: 'BOI GORDO',
    especieId: 'BOVINO',
    itens: [
      silagem,
      sojaPropria,
      racao,
      salMineral,
      vermifugo,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },
  {
    id: 'LEITE',
    nome: 'LEITE',
    especieId: 'BOVINO',
    itens: [
      silagem,
      racao,
      { nome: 'ORDENHADEIRA', classe: 'MAQUINA', rateioPadrao: 'IGUAL' },
      { nome: 'MATERIAL DE HIGIENE', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- AVES ----------
  {
    id: 'OVOS',
    nome: 'OVOS',
    especieId: 'AVES',
    itens: [
      racao,
      sojaPropria,
      { nome: 'EMBALAGEM', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
      vacina,
      maoDeObra,
    ],
  },

  // ---------- ABELHAS ----------
  {
    id: 'MEL',
    nome: 'MEL',
    especieId: 'ABELHAS',
    itens: [
      { nome: 'CERA', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
      { nome: 'ALIMENTAÇÃO ARTIFICIAL', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
      { nome: 'EMBALAGEM', classe: 'INSUMO', rateioPadrao: 'IGUAL' },
      maoDeObra,
    ],
  },

  // ---------- SUINO ----------
  {
    id: 'SUINO_TERMINACAO',
    nome: 'SUÍNO TERMINAÇÃO',
    especieId: 'SUINO',
    itens: [
      sojaPropria,
      racao,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- CAPRINO ----------
  {
    id: 'CAPRINO_RECRIA',
    nome: 'CAPRINO RECRIA',
    especieId: 'CAPRINO',
    itens: [
      silagem,
      racao,
      salMineral,
      vermifugo,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- OVINO ----------
  {
    id: 'OVINO_ENGORDA',
    nome: 'OVINO ENGORDA',
    especieId: 'OVINO',
    itens: [
      silagem,
      racao,
      salMineral,
      vermifugo,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- EQUINO ----------
  {
    id: 'EQUINO_TREINAMENTO',
    nome: 'EQUINO TREINAMENTO',
    especieId: 'EQUINO',
    itens: [
      racao,
      salMineral,
      vermifugo,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- BUBALINOS ----------
  {
    id: 'BUBALINO_LEITE',
    nome: 'BUBALINO LEITE',
    especieId: 'BUBALINOS',
    itens: [
      silagem,
      racao,
      salMineral,
      vacina,
      veterinario,
      maoDeObra,
    ],
  },

  // ---------- PEIXES ----------
  {
    id: 'PEIXES_ENGORDA',
    nome: 'PEIXES ENGORDA',
    especieId: 'PEIXES',
    itens: [
      { nome: 'RAÇÃO PEIXES', classe: 'INSUMO', rateioPadrao: 'POR_CONSUMO' },
      sojaPropria,
      { nome: 'AERAÇÃO', classe: 'MAQUINA', rateioPadrao: 'IGUAL' },
      vacina,
      veterinario,
      maoDeObra,
    ],
  },
];

// ==========================================
// CRIAÇÃO DAS CADEIAS
// - Pula se a cadeia já existe (por id ou por nome).
// - Cria os itens com cadeiaOrigemId (encadeamento).
// - Não desfaz edições (idempotente).
// ==========================================
export async function criarCadeias(prisma: any) {
  for (const { id, nome, especieId, itens } of cadeias) {
    // Já existe por id? pula
    const porId = await prisma.cadeia.findUnique({ where: { id } });
    if (porId) continue;

    // Já existe por nome (não deletada)? pula
    const porNome = await prisma.cadeia.findFirst({ where: { nome, deletado: false } });
    if (porNome) continue;

    await prisma.cadeia.create({
      data: {
        id,
        nome,
        especieId,
        itens: {
          create: itens.map(({ origem, ...i }) => ({
            ...i,
            cadeiaOrigemId: origem ?? null,
          })),
        },
      },
    });
  }

  console.log('✅ Cadeias de custo criadas.');
}