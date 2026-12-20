// ==========================================
// TIPOS DO MÓDULO DE SANIDADE (frontend)
// ==========================================

// Aplicação sanitária retornada pela API
export type Aplicacao = {
  id: string;
  data: string;
  quantidade: string;
  dose: string | null;
  via: string | null;
  loteProduto: string | null;
  carenciaDias: number | null;
  proximaDose: string | null;
  observacao: string | null;
  destinoTipo: string;
  destinoId: string | null;
  // Rótulo legível do destino (brinco/nome do animal, nome do lote/pasto etc.)
  // Vem do backend já resolvido, para não exibir o ID interno.
  destinoLabel?: string | null;
  insumo?: { nome: string; unidade: string } | null;
};

// Insumo do catálogo (usado no select do modal)
export type Insumo = {
  id: string;
  nome: string;
  unidade: string;
  categoria: string;
  dadosExtras?: any;
};