// ==========================================
// DEFINIÇÃO DAS COLUNAS DA LISTA DE ANIMAIS
// Ordem padrão + tipos. Inclui Lote e Valor estimado.
// ==========================================
export type ColunaId =
  | 'identificacao'
  | 'nome'
  | 'raca'
  | 'categoria'
  | 'sexo'
  | 'idade'
  | 'peso'
  | 'valor'
  | 'pasto'
  | 'lote'
  | 'situacao';

export type Coluna = { id: ColunaId; label: string };

export const COLUNAS_PADRAO: Coluna[] = [
  { id: 'identificacao', label: 'Brinco' },
  { id: 'nome', label: 'Nome' },
  { id: 'raca', label: 'Raça' },
  { id: 'categoria', label: 'Categoria' },
  { id: 'sexo', label: 'Sexo' },
  { id: 'idade', label: 'Idade' },
  { id: 'peso', label: 'Peso' },
  { id: 'valor', label: 'Valor estimado' },
  { id: 'pasto', label: 'Pasto' },
  { id: 'lote', label: 'Lote' },
  { id: 'situacao', label: 'Situação' },
];

export const LS_COLUNAS = 'agrologix_animais_colunas';
export const LS_ORDEM = 'agrologix_animais_ordem';