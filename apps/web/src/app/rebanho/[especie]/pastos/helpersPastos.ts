// ==========================================
// HELPERS DA LISTA DE PASTOS
// ==========================================

// ------------------------------------------
// Cores de finalidade (badge)
// ------------------------------------------
export function corFinalidade(finalidade: string): string {
  const f = String(finalidade || 'EM PRODUCAO').toUpperCase();
  if (f === 'QUARENTENA') return 'bg-orange-50 text-orange-700 border-orange-200';
  if (f === 'TRATAMENTO') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (f === 'ISOLAMENTO') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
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
  if (s === 'BLOQUEADO') return 'bg-red-50 text-red-700 border-red-200';
  if (s === 'INATIVO') return 'bg-slate-100 text-slate-600 border-slate-200';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

// ==========================================
// TEMA VISUAL DO CARD (gradiente do cabeçalho, borda e corpo)
// Usado por CardPastos e CardPastosAcoes
// ==========================================
export function temaCardPasto(p: any): {
  header: string;
  border: string;
  body: string;
  accent: string;
} {
  const status = String(p.status || '').toUpperCase();
  const situacao = String(p.situacao || '').toUpperCase();
  const finalidade = String(p.finalidade || 'EM PRODUCAO').toUpperCase();

  // Bloqueado -> vermelho
  if (status === 'BLOQUEADO' || situacao === 'BLOQUEADO') {
    return {
      header: 'bg-gradient-to-r from-red-700 to-red-500',
      border: 'border-red-200',
      body: 'bg-gradient-to-br from-red-50/40 to-white',
      accent: 'border-l-red-500',
    };
  }

  // Em descanso / inativo -> cinza (slate)
  if (situacao === 'EM DESCANSO' || status === 'INATIVO') {
    return {
      header: 'bg-gradient-to-r from-slate-600 to-slate-400',
      border: 'border-slate-200',
      body: 'bg-gradient-to-br from-slate-50 to-white',
      accent: 'border-l-slate-500',
    };
  }

  // Observação sanitária -> âmbar suave
  if (
    finalidade === 'QUARENTENA' ||
    finalidade === 'TRATAMENTO' ||
    finalidade === 'ISOLAMENTO'
  ) {
    return {
      header: 'bg-gradient-to-r from-amber-500 to-amber-300',
      border: 'border-amber-200',
      body: 'bg-gradient-to-br from-amber-50/30 to-white',
      accent: 'border-l-amber-400',
    };
  }

  // Padrão (produção / ativo) -> verde
  return {
    header: 'bg-gradient-to-r from-[#1b4332] to-[#2d6a4f]',
    border: 'border-gray-200',
    body: 'bg-white',
    accent: 'border-l-[#2d6a4f]',
  };
}