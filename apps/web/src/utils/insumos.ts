// ==========================================
// RÓTULOS DE INSUMOS E ESTOQUE
// ==========================================
export const SETORES: Record<string, string> = {
  REBANHO: 'Rebanho',
  PLANTACAO: 'Plantação',
  MAQUINARIO: 'Maquinário',
  FAZENDA: 'Fazenda',
};

export function formatarQuantidade(valor: string | number, unidade = ''): string {
  return `${Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${unidade}`.trim();
}

// Custo por unidade: até quatro casas, porque há insumo de centavos por quilo
export function formatarCusto(valor: string | number | null): string {
  if (valor === null) return '-';
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 4,
  });
}
