// ==========================================
// ANCESTRAIS EXTERNOS (SÓ GENEALOGIA)
// - Animal.externo = true: existe apenas para a árvore genealógica.
// - Ligação por brinco (paiBrinco/maeBrinco), árvore até 6 gerações.
// - Inclui X9001 (pai do 0717) e X9002 (mãe do 0717).
// - Espécies: BOVINO, SUINO, CAPRINO, OVINO, EQUINO (individuais).
// - racaId/categoriaId só são setados se a raça/categoria existir
//   no banco (evita FK quebrada — P2003). Senão, null.
// - Determinístico (utils.ts com semente fixa).
// ==========================================
import {
  randFloat,
  d,
} from './utils';

// ==========================================
// TIPOS
// ==========================================
type Externo = {
  brinco: string;
  especie: string;
  raca: string;
  categoria: string;
  sexo: 'MACHO' | 'FEMEA';
  nascimento: string; // YYYY-MM-DD
  peso?: number;
  paiBrinco?: string | null;
  maeBrinco?: string | null;
  valorAgregado?: number | null;
  motivoValorAgregado?: string | null;
};

// Tipos auxiliares para os selects
type RacaMin = { id: string };
type CategoriaMin = { id: string };

// ==========================================
// CONSTANTES
// ==========================================
const PREFIXO = 'X';
const DATA_PESAGEM = d('2026-12-01');

// ==========================================
// LISTA DE EXTERNOS
// ==========================================
const externos: Externo[] = [
  // ==========================================
  // LINHAGEM DO 0717 / LULU (BOVINO GIR)
  // ==========================================
  {
    brinco: 'X9001', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2019-04-10', peso: 720,
    paiBrinco: 'X9003', maeBrinco: 'X9004',
    valorAgregado: 12000, motivoValorAgregado: 'Touro Gir poedeira',
  },
  {
    brinco: 'X9002', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2020-02-15', peso: 480,
    paiBrinco: 'X9005', maeBrinco: 'X9006',
    valorAgregado: 8500, motivoValorAgregado: 'Matriz Gir leiteira',
  },
  {
    brinco: 'X9003', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2017-06-01', peso: 740,
    paiBrinco: 'X9007', maeBrinco: 'X9008',
  },
  {
    brinco: 'X9004', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2017-09-20', peso: 500,
    paiBrinco: null, maeBrinco: 'X9009',
  },
  {
    brinco: 'X9005', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2018-01-11', peso: 730,
    paiBrinco: 'X9010', maeBrinco: null,
  },
  {
    brinco: 'X9006', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2018-05-30', peso: 490,
    paiBrinco: null, maeBrinco: 'X9011',
  },
  {
    brinco: 'X9007', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2015-03-14', peso: 760,
    paiBrinco: 'X9012', maeBrinco: null,
  },
  {
    brinco: 'X9008', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2015-07-22', peso: 510,
    paiBrinco: null, maeBrinco: null,
  },
  {
    brinco: 'X9009', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2016-02-08', peso: 505,
    paiBrinco: null, maeBrinco: null,
  },
  {
    brinco: 'X9010', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2016-04-19', peso: 750,
    paiBrinco: null, maeBrinco: 'X9013',
  },
  {
    brinco: 'X9011', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2016-08-27', peso: 495,
    paiBrinco: null, maeBrinco: null,
  },
  {
    brinco: 'X9012', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2013-01-05', peso: 770,
    paiBrinco: 'X9014', maeBrinco: null,
  },
  {
    brinco: 'X9013', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2014-03-16', peso: 520,
    paiBrinco: null, maeBrinco: 'X9015',
  },
  {
    brinco: 'X9014', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO',
    sexo: 'MACHO', nascimento: '2011-06-09', peso: 780,
    paiBrinco: null, maeBrinco: null,
  },
  {
    brinco: 'X9015', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ',
    sexo: 'FEMEA', nascimento: '2012-10-02', peso: 525,
    paiBrinco: null, maeBrinco: null,
  },

  // ==========================================
  // BOVINO avulsos
  // ==========================================
  { brinco: 'X9016', especie: 'BOVINO', raca: 'NELORE', categoria: 'TOURO', sexo: 'MACHO', nascimento: '2018-09-12', peso: 800 },
  { brinco: 'X9017', especie: 'BOVINO', raca: 'NELORE', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2019-11-03', peso: 520 },
  { brinco: 'X9018', especie: 'BOVINO', raca: 'ANGUS', categoria: 'TOURO', sexo: 'MACHO', nascimento: '2018-02-20', peso: 850, valorAgregado: 15000, motivoValorAgregado: 'Touro Angus' },
  { brinco: 'X9019', especie: 'BOVINO', raca: 'ANGUS', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2019-04-14', peso: 540 },
  { brinco: 'X9020', especie: 'BOVINO', raca: 'GIROLANDO', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2018-12-01', peso: 560 },
  { brinco: 'X9021', especie: 'BOVINO', raca: 'GIROLANDO', categoria: 'TOURO', sexo: 'MACHO', nascimento: '2017-08-18', peso: 820 },
  { brinco: 'X9022', especie: 'BOVINO', raca: 'NELORE', categoria: 'GARANHÃO', sexo: 'MACHO', nascimento: '2020-05-07', peso: 780, valorAgregado: 11000, motivoValorAgregado: 'Garanhão Nelore' },
  { brinco: 'X9023', especie: 'BOVINO', raca: 'GIR', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2021-01-19', peso: 470 },
  { brinco: 'X9024', especie: 'BOVINO', raca: 'GIR', categoria: 'TOURO', sexo: 'MACHO', nascimento: '2019-07-25', peso: 710 },
  { brinco: 'X9025', especie: 'BOVINO', raca: 'TABAPUÃ', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2020-03-10', peso: 500 },

  // ==========================================
  // SUINO
  // ==========================================
  { brinco: 'X9026', especie: 'SUINO', raca: 'LARGE WHITE', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2021-02-10', peso: 260, valorAgregado: 3500, motivoValorAgregado: 'Reprodutor Large White' },
  { brinco: 'X9027', especie: 'SUINO', raca: 'LARGE WHITE', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2021-05-22', peso: 210 },
  { brinco: 'X9028', especie: 'SUINO', raca: 'LANDRACE', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2020-11-15', peso: 250 },
  { brinco: 'X9029', especie: 'SUINO', raca: 'DUROC', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2021-08-04', peso: 200 },
  { brinco: 'X9030', especie: 'SUINO', raca: 'LANDRACE', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2020-06-18', peso: 215 },

  // ==========================================
  // CAPRINO
  // ==========================================
  { brinco: 'X9031', especie: 'CAPRINO', raca: 'SAANEN', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2022-01-12', peso: 85 },
  { brinco: 'X9032', especie: 'CAPRINO', raca: 'SAANEN', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2022-04-25', peso: 65 },
  { brinco: 'X9033', especie: 'CAPRINO', raca: 'BOER', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2021-09-30', peso: 95 },
  { brinco: 'X9034', especie: 'CAPRINO', raca: 'BOER', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2022-02-14', peso: 70 },

  // ==========================================
  // OVINO
  // ==========================================
  { brinco: 'X9035', especie: 'OVINO', raca: 'SANTA INÊS', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2022-03-08', peso: 80 },
  { brinco: 'X9036', especie: 'OVINO', raca: 'SANTA INÊS', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2022-06-17', peso: 60 },
  { brinco: 'X9037', especie: 'OVINO', raca: 'DORPER', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2021-12-01', peso: 90 },
  { brinco: 'X9038', especie: 'OVINO', raca: 'DORPER', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2022-07-21', peso: 65 },

  // ==========================================
  // EQUINO
  // ==========================================
  { brinco: 'X9039', especie: 'EQUINO', raca: 'MANGALARGA', categoria: 'REPRODUTOR', sexo: 'MACHO', nascimento: '2020-09-05', peso: 420, valorAgregado: 18000, motivoValorAgregado: 'Reprodutor Mangalarga' },
  { brinco: 'X9040', especie: 'EQUINO', raca: 'QUARTO DE MILHA', categoria: 'MATRIZ', sexo: 'FEMEA', nascimento: '2021-03-19', peso: 400 },
];

// ==========================================
// CRIAÇÃO DOS EXTERNOS
// - externo = true (só genealogia)
// - sem pasto, lote, ciclo
// - racaId/categoriaId só setados se existirem no banco
// ==========================================
export async function criarExternos(prisma: any) {
  // Carrega raças e categorias existentes (para validar FK)
  const racas: RacaMin[] = await prisma.raca.findMany({
    where: { deletado: false },
    select: { id: true },
  });
  const categorias: CategoriaMin[] = await prisma.categoria.findMany({
    where: { deletado: false },
    select: { id: true },
  });

  const idsRacas = new Set<string>(racas.map((r: RacaMin) => r.id));
  const idsCategorias = new Set<string>(categorias.map((c: CategoriaMin) => c.id));

  for (const e of externos) {
    // Peso: se informado, usa; senão, estima por espécie
    const peso =
      e.peso ??
      (e.especie === 'BOVINO'
        ? randFloat(350, 600, 1)
        : e.especie === 'SUINO'
          ? randFloat(120, 220, 1)
          : e.especie === 'CAPRINO'
            ? randFloat(45, 80, 1)
            : e.especie === 'OVINO'
              ? randFloat(40, 75, 1)
              : e.especie === 'EQUINO'
                ? randFloat(300, 450, 1)
                : randFloat(300, 500, 1));

    // Só seta racaId/categoriaId se existirem no banco (evita FK P2003)
    const racaIdPretendido = `${e.especie}_${e.raca}`;
    const categoriaIdPretendido = `${e.especie}_${e.categoria}`;
    const racaId = idsRacas.has(racaIdPretendido) ? racaIdPretendido : null;
    const categoriaId = idsCategorias.has(categoriaIdPretendido) ? categoriaIdPretendido : null;

    await prisma.animal.upsert({
      where: { identificacao: e.brinco },
      update: {},
      create: {
        identificacao: e.brinco,
        nome: null,
        sexo: e.sexo,
        peso,
        dataUltimaPesagem: DATA_PESAGEM,
        pesagens: { create: { data: DATA_PESAGEM, peso } },
        registro: 'INDIVIDUAL',
        especieId: e.especie,
        racaId,
        categoriaId,
        dataNascimento: d(e.nascimento),
        origem: 'COMPRADO',
        origemVendedor: null,
        situacao: 'SAUDÁVEL',
        status: 'ATIVO',
        externo: true,
        pastoId: null,
        loteId: null,
        cicloId: null,
        paiBrinco: e.paiBrinco ?? null,
        maeBrinco: e.maeBrinco ?? null,
        valorAgregado: e.valorAgregado ?? null,
        motivoValorAgregado: e.motivoValorAgregado ?? null,
      },
    });
  }

  console.log('✅ Ancestrais externos criados.');
}