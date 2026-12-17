// ==========================================
// CADEIAS PRONTAS PARA EDITAR
// especieId null = lavoura. origem = id da cadeia que produz o item.
// ==========================================
type ItemSeed = { nome: string; classe?: string; rateioPadrao?: string; origem?: string };
type CadeiaSeed = { id: string; nome: string; especieId: string | null; itens: ItemSeed[] };

const maoDeObra: ItemSeed = { nome: 'MÃO DE OBRA', classe: 'MAO_DE_OBRA' };
const veterinario: ItemSeed = { nome: 'VETERINÁRIO', classe: 'SERVICO' };
const vacina: ItemSeed = { nome: 'VACINA' };
const lavoura: ItemSeed[] = [
  { nome: 'SEMENTE' },
  { nome: 'ADUBO' },
  { nome: 'DEFENSIVO' },
  { nome: 'DIESEL', classe: 'MAQUINA' },
  { nome: 'TRATOR', classe: 'MAQUINA' },
  maoDeObra,
];
const silagem: ItemSeed = {
  nome: 'SILAGEM PRÓPRIA',
  classe: 'PRODUCAO_PROPRIA',
  rateioPadrao: 'POR_PESO',
  origem: 'SILAGEM',
};

// A silagem vem primeiro porque outras cadeias apontam para ela
export const cadeias: CadeiaSeed[] = [
  { id: 'SILAGEM', nome: 'SILAGEM', especieId: null, itens: lavoura },
  { id: 'SOJA', nome: 'SOJA', especieId: null, itens: lavoura },
  {
    id: 'BOI_GORDO',
    nome: 'BOI GORDO',
    especieId: 'BOVINO',
    itens: [
      silagem,
      { nome: 'RAÇÃO', rateioPadrao: 'POR_PESO' },
      { nome: 'SAL MINERAL', rateioPadrao: 'POR_PESO' },
      { nome: 'VERMÍFUGO', rateioPadrao: 'POR_PESO' },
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
      { nome: 'RAÇÃO', rateioPadrao: 'POR_CONSUMO' },
      { nome: 'ORDENHADEIRA', classe: 'MAQUINA' },
      { nome: 'MATERIAL DE HIGIENE' },
      vacina,
      veterinario,
      maoDeObra,
    ],
  },
  {
    id: 'OVOS',
    nome: 'OVOS',
    especieId: 'AVES',
    itens: [{ nome: 'RAÇÃO' }, { nome: 'EMBALAGEM' }, vacina, maoDeObra],
  },
  {
    id: 'MEL',
    nome: 'MEL',
    especieId: 'ABELHAS',
    itens: [{ nome: 'CERA' }, { nome: 'ALIMENTAÇÃO ARTIFICIAL' }, { nome: 'EMBALAGEM' }, maoDeObra],
  },
];

export async function criarCadeias(prisma: any) {
  for (const { id, nome, especieId, itens } of cadeias) {
    if (await prisma.cadeia.findUnique({ where: { id } })) continue; // não desfaz edições
    if (await prisma.cadeia.findFirst({ where: { nome, deletado: false } })) continue;
    await prisma.cadeia.create({
      data: {
        id,
        nome,
        especieId,
        itens: {
          create: itens.map(({ origem, ...i }) => ({ ...i, cadeiaOrigemId: origem ?? null })),
        },
      },
    });
  }
}
