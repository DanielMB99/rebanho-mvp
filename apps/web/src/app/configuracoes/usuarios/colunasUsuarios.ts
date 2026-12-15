// ==========================================
// DEFINIÇÃO DAS COLUNAS DA LISTA DE USUÁRIOS
// ==========================================

export type ColunaId =
  | 'nome'
  | 'cpf'
  | 'email'
  | 'telefone'
  | 'cargo'
  | 'papel'
  | 'status';

export type Coluna = { id: ColunaId; label: string };

export const COLUNAS_PADRAO: Coluna[] = [
  { id: 'nome', label: 'Nome' },
  { id: 'cargo', label: 'Cargo' },
  { id: 'papel', label: 'Papel' },
  { id: 'status', label: 'Status' },
  { id: 'email', label: 'E-mail' },
  { id: 'telefone', label: 'Telefone' },
  { id: 'cpf', label: 'CPF' },
];

export const LS_COLUNAS = 'agrologix_usuarios_colunas';
export const LS_ORDEM = 'agrologix_usuarios_ordem';