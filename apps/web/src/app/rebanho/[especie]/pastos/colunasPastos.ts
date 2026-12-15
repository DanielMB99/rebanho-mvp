// ==========================================
// DEFINIÇÃO DAS COLUNAS DA LISTA DE PASTOS
// ==========================================

export type ColunaId =
  | 'nome'
  | 'finalidade'
  | 'situacao'
  | 'status'
  | 'especies'
  | 'tipo'
  | 'area'
  | 'animais';

export type Coluna = { id: ColunaId; label: string };

// Ordem padrão (lógica)
export const COLUNAS_PADRAO: Coluna[] = [
  { id: 'nome', label: 'Nome' },
  { id: 'finalidade', label: 'Finalidade' },
  { id: 'situacao', label: 'Situação' },
  { id: 'status', label: 'Status' },
  { id: 'especies', label: 'Espécies' },
  { id: 'tipo', label: 'Tipo' },
  { id: 'area', label: 'Área' },
  { id: 'animais', label: 'Animais' },
];

export const LS_COLUNAS = 'agrologix_pastos_colunas';
export const LS_ORDEM = 'agrologix_pastos_ordem';