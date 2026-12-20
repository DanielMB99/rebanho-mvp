// ==========================================
// ESPÉCIES: RAÇAS, CATEGORIAS, NOMES E CONFIGURAÇÕES
// - Cada espécie tem: id, nome, icone (emoji), ordem, unidades, valorPorKg,
//   formularioConfig, registroPadrao, nomes, qtdAnimais, pesoMin/Max, prefixoBrinco.
// - Categorias podem ser string ou { nome, valorPorKg } (valor estimado por kg).
// - BRU é exclusiva do animal 0717 / LULU (não é sorteada para os demais).
// ==========================================
import {
  formularioBovino,
  formularioAves,
  formularioPeixes,
  formularioAbelhas,
  formularioGenerico,
} from './formularios';

export type CategoriaSeed = string | { nome: string; valorPorKg?: number };

export const especies = [
  // ---------- BOVINO ----------
  {
    id: 'BOVINO',
    nome: 'BOVINO',
    icone: '🐄',
    ordem: 1,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 12.5,
    racas: ['NELORE', 'ANGUS', 'GIR', 'GIROLANDO', 'BRANGUS', 'SIMENTAL'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 11.0 },
      { nome: 'TOURO', valorPorKg: 13.5 },
      { nome: 'BEZERRO', valorPorKg: 16.0 },
      { nome: 'NOVILHO', valorPorKg: 14.0 },
      { nome: 'BRU', valorPorKg: 15.0 }, // exclusiva do 0717 / LULU
    ] as CategoriaSeed[],
    formularioConfig: formularioBovino,
    nomes: ['TROVÃO', 'ESTRELA', 'MIMOSO', 'DAMA', 'BARONESA', 'VALENTE', 'DIAMANTE', 'PÉROLA', 'TEMPESTADE', 'LUA', 'CORONEL', 'XAVANTE', 'MELODIA', 'CAPITÃO', 'JURUBEBA', 'ITALIANA', 'GAVIÃO', 'SERENA', 'ZUMBI', 'AUSTRALIA', 'LULU'],
    qtdAnimais: 26,
    pesoMin: 150, pesoMax: 600,
    prefixoBrinco: '1',
  },

  // ---------- SUINO ----------
  {
    id: 'SUINO',
    nome: 'SUINO',
    icone: '🐖',
    ordem: 2,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 9.5,
    racas: ['LANDRACE', 'LARGE WHITE', 'DUROC', 'PIETRAIN', 'MOURO', 'HAMPSHIRE'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 8.5 },
      { nome: 'CACHAÇO', valorPorKg: 10.5 },
      { nome: 'LEITÃO', valorPorKg: 14.0 },
      { nome: 'TERMINAÇÃO', valorPorKg: 10.0 },
      { nome: 'REPRODUTOR', valorPorKg: 11.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioGenerico,
    nomes: ['PANCETA', 'LOMBO', 'TORRESMO', 'MOCOTÓ', 'BISTECA', 'COSTELA', 'PALETA', 'BACON', 'LINGUIÇA', 'PERNIL', 'TOSCANA', 'CROCANTE', 'FORMOSA', 'JAVALI', 'SAUDADE', 'COURO', 'FAROFA', 'QUENTÃO', 'MULETA', 'ROSCA'],
    qtdAnimais: 22,
    pesoMin: 20, pesoMax: 180,
    prefixoBrinco: '2',
  },

  // ---------- CAPRINO ----------
  {
    id: 'CAPRINO',
    nome: 'CAPRINO',
    icone: '🐐',
    ordem: 3,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 11.0,
    racas: ['BOER', 'SAANEN', 'ALPINA', 'TOGGENBURG', 'ANGLO-NUBIANA', 'MURCIANA'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 10.0 },
      { nome: 'REPRODUTOR', valorPorKg: 12.0 },
      { nome: 'CABRITO', valorPorKg: 15.0 },
      { nome: 'LACTANTE', valorPorKg: 14.0 },
      { nome: 'DESMAMADO', valorPorKg: 12.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioGenerico,
    nomes: ['BANDEIRA', 'CABRITA', 'NUVEM', 'PEDRINHO', 'TREVO', 'ALECRIM', 'PITANGA', 'JUREMA', 'CORUJA', 'BENTO', 'FUBÁ', 'MANDACARU', 'SERTÃO', 'AZALEIA', 'TIJUCA', 'ARIRANHA', 'CAJU', 'MORENA'],
    qtdAnimais: 18,
    pesoMin: 15, pesoMax: 70,
    prefixoBrinco: '3',
  },

  // ---------- OVINO ----------
  {
    id: 'OVINO',
    nome: 'OVINO',
    icone: '🐑',
    ordem: 4,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 10.5,
    racas: ['SANTA INÊS', 'DORPER', 'TEXEL', 'CORRIEDALE', 'ILE DE FRANCE', 'MORADA NOVA'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 9.5 },
      { nome: 'REPRODUTOR', valorPorKg: 11.5 },
      { nome: 'CORDEIRO', valorPorKg: 14.0 },
      { nome: 'LACTANTE', valorPorKg: 13.0 },
      { nome: 'CARNIÇÃO', valorPorKg: 11.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioGenerico,
    nomes: ['NUVEM', 'ALGODÃO', 'SEDA', 'COTTON', 'MANTEIGA', 'CHIPS', 'BRANQUINHO', 'PIPOCA', 'LÃ', 'TRICÔ', 'NEVE', 'SONHO', 'CRISTAL', 'PAÇOCA', 'MARIA MOLE', 'FARINHA', 'RABIOLA', 'SUAVE'],
    qtdAnimais: 20,
    pesoMin: 20, pesoMax: 90,
    prefixoBrinco: '4',
  },

  // ---------- EQUINO ----------
  {
    id: 'EQUINO',
    nome: 'EQUINO',
    icone: '🐎',
    ordem: 5,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 18.0,
    racas: ['MANGALARGA MARCHADOR', 'CRIOULO', 'QUARTO DE MILHA', 'ÁRABE', 'PAINT HORSE', 'CAMPOLINO'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 16.0 },
      { nome: 'GARANHÃO', valorPorKg: 20.0 },
      { nome: 'POTRO', valorPorKg: 22.0 },
      { nome: 'CAVALO DE TRABALHO', valorPorKg: 15.0 },
      { nome: 'MONTARIA', valorPorKg: 18.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioGenerico,
    nomes: ['TROVADOR', 'TEMPESTADE', 'FOGO', 'RELÂMPAGO', 'VENTANIA', 'JAZZ', 'PANTERA', 'TITÃ', 'XERIFE', 'PERIGOSA', 'MARCOS', 'DANDARA', 'GAÚCHO', 'MALACARA', 'MONTANHA', 'PÉ ROXO', 'FAÍSCA', 'ALAZÃO', 'VIOLETA'],
    qtdAnimais: 14,
    pesoMin: 250, pesoMax: 500,
    prefixoBrinco: '5',
  },

  // ---------- AVES ----------
  {
    id: 'AVES',
    nome: 'AVES',
    icone: '🐔',
    ordem: 6,
    unidadePeso: 'KG',
    unidadeArea: 'M2',
    valorPorKg: 8.0,
    racas: ['CAIPIRA', 'POEDEIRA', 'CORTE', 'PATO', 'CODORNA'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 7.0 },
      { nome: 'POSTURA', valorPorKg: 8.0 },
      { nome: 'CORTE', valorPorKg: 9.0 },
      { nome: 'PINTINHO', valorPorKg: 12.0 },
      { nome: 'REPRODUTOR', valorPorKg: 8.5 },
    ] as CategoriaSeed[],
    formularioConfig: formularioAves,
    registroPadrao: 'GRUPO',
    nomes: [],
    qtdAnimais: 0, // criados em grupos.ts
    pesoMin: 0, pesoMax: 0,
    prefixoBrinco: '6',
  },

  // ---------- PEIXES ----------
  {
    id: 'PEIXES',
    nome: 'PEIXES',
    icone: '🐟',
    ordem: 7,
    unidadePeso: 'KG',
    unidadeArea: 'M2',
    valorPorKg: 14.0,
    racas: ['TILÁPIA', 'TAMBAQUI', 'PIRARUCU', 'PACU', 'PINTADO'],
    categorias: [
      { nome: 'ALEVINO', valorPorKg: 20.0 },
      { nome: 'JUVENIL', valorPorKg: 16.0 },
      { nome: 'ADULTO', valorPorKg: 14.0 },
      { nome: 'REPRODUTOR', valorPorKg: 18.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioPeixes,
    registroPadrao: 'GRUPO',
    nomes: [],
    qtdAnimais: 0, // criados em grupos.ts
    pesoMin: 0, pesoMax: 0,
    prefixoBrinco: '7',
  },

  // ---------- ABELHAS ----------
  {
    id: 'ABELHAS',
    nome: 'ABELHAS',
    icone: '🐝',
    ordem: 8,
    unidadePeso: 'KG',
    unidadeArea: 'M2',
    valorPorKg: 25.0,
    racas: ['APIS MELLIFERA', 'JANDAÍRA', 'URUÇU', 'MANDAÇAIA', 'TIÚBA'],
    categorias: [
      { nome: 'COLMEIA', valorPorKg: 25.0 },
      { nome: 'NÚCLEO', valorPorKg: 30.0 },
      { nome: 'ENXAME', valorPorKg: 28.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioAbelhas,
    registroPadrao: 'COLMEIA',
    nomes: [],
    qtdAnimais: 0, // criadas em colmeias.ts
    pesoMin: 0, pesoMax: 0,
    prefixoBrinco: '8',
  },

  // ---------- BUBALINOS ----------
  {
    id: 'BUBALINOS',
    nome: 'BUBALINOS',
    icone: '🐃',
    ordem: 9,
    unidadePeso: 'KG',
    unidadeArea: 'HECTARE',
    valorPorKg: 11.5,
    racas: ['MURRAH', 'JAFARABADI', 'MEDITERÂNEO', 'CARABAO'],
    categorias: [
      { nome: 'MATRIZ', valorPorKg: 10.5 },
      { nome: 'REPRODUTOR', valorPorKg: 12.5 },
      { nome: 'BEZERRO', valorPorKg: 15.0 },
      { nome: 'NOVILHO', valorPorKg: 13.0 },
    ] as CategoriaSeed[],
    formularioConfig: formularioGenerico,
    nomes: ['MARAJÓ', 'MURRAH', 'JAFAR', 'BÚFALO', 'DAMA', 'TITÃ', 'GIGANTE', 'LAGOA', 'NORTE', 'SUL'],
    qtdAnimais: 12,
    pesoMin: 150, pesoMax: 500,
    prefixoBrinco: '9',
  },
];