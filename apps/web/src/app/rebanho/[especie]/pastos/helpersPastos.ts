// ==========================================
// HELPERS DA LISTA DE PASTOS
// ==========================================

// ------------------------------------------
// Cores de finalidade (badge)
// ------------------------------------------
export function corFinalidade(finalidade: string): string {
  const f = String(finalidade || 'EM PRODUCAO').toUpperCase();
  if (f === 'QUARENTENA') return 'bg-orange-100 text-orange-800 border-orange-200';
  if (f === 'TRATAMENTO') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  if (f === 'ISOLAMENTO') return 'bg-red-100 text-red-800 border-red-200';
  return 'bg-green-100 text-green-800 border-green-200';
}

// ------------------------------------------
// Label amigável da finalidade (EM PRODUCAO -> EM PRODUÇÃO)
// ------------------------------------------
export function labelFinalidade(finalidade: string): string {
  const f = String(finalidade || 'EM PRODUCAO').toUpperCase();
  if (f === 'EM PRODUCAO' || f === 'EM PRODUÇÃO') return 'EM PRODUÇÃO';
  return f;
}

// ------------------------------------------
// Cores de status (badge)
// ------------------------------------------
export function corStatus(status: string): string {
  const s = String(status || '').toUpperCase();
  if (s === 'BLOQUEADO') return 'bg-red-100 text-red-800 border-red-200';
  if (s === 'INATIVO') return 'bg-gray-100 text-gray-700 border-gray-200';
  return 'bg-green-100 text-green-800 border-green-200';
}