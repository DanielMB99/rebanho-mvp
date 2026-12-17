// ==========================================
// DEFINIÇÃO DAS COLUNAS DA LISTA DE ANIMAIS
// (ordem padrão + tipos)
// ==========================================

export type ColunaId =
  | 'identificacao'
  | 'nome'
  | 'raca'
  | 'categoria'
  | 'sexo'
  | 'idade'
  | 'peso'
  | 'pasto'
  | 'lote'
  | 'quantidade'
  | 'situacao';

export type Coluna = { id: ColunaId; label: string };

// Ordem padrão (lógica) das colunas
export const COLUNAS_PADRAO: Coluna[] = [
  { id: 'identificacao', label: 'Brinco' },
  { id: 'nome', label: 'Nome' },
  { id: 'raca', label: 'Raça' },
  { id: 'categoria', label: 'Categoria' },
  { id: 'sexo', label: 'Sexo' },
  { id: 'idade', label: 'Idade' },
  { id: 'peso', label: 'Peso' },
  { id: 'pasto', label: 'Pasto' },
  { id: 'lote', label: 'Lote' },
  { id: 'quantidade', label: 'Qtd.' },
  { id: 'situacao', label: 'Situação' },
];

// Chaves de localStorage (por tela)
export const LS_COLUNAS = 'agrologix_animais_colunas';
export const LS_ORDEM = 'agrologix_animais_ordem';

// Colmeia não tem apelido, sexo nem idade própria
export const FORA_DA_COLMEIA = new Set<ColunaId>(['nome', 'sexo', 'idade', 'quantidade']);
export const ROTULOS_COLMEIA: Partial<Record<ColunaId, string>> = {
  identificacao: 'Colmeia',
  raca: 'Espécie de abelha',
  pasto: 'Local',
};
