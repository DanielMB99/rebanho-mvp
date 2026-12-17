// ==========================================
// HELPERS DA TELA DO ANIMAL
// Tema visual por situação/status + formatação
// ==========================================

// ------------------------------------------
// Tema visual do card (cabeçalho, borda, corpo)
// ------------------------------------------
export function temaCardAnimal(animal: any): {
  header: string;
  border: string;
  body: string;
} {
  const status = String(animal?.status || '').toUpperCase();
  const situacao = String(animal?.situacao || '').toUpperCase();

  // Bloqueado / em tratamento / quarentena -> vermelho/âmbar
  if (status === 'BLOQUEADO' || situacao === 'EM TRATAMENTO') {
    return {
      header: 'bg-gradient-to-r from-red-700 to-red-500',
      border: 'border-red-200',
      body: 'bg-gradient-to-br from-red-50/40 to-white',
    };
  }
  if (situacao === 'EM QUARENTENA') {
    return {
      header: 'bg-gradient-to-r from-amber-500 to-amber-300',
      border: 'border-amber-200',
      body: 'bg-gradient-to-br from-amber-50/30 to-white',
    };
  }

  // Inativo (vendido/morto/transferido) -> cinza
  if (status === 'INATIVO') {
    return {
      header: 'bg-gradient-to-r from-slate-600 to-slate-400',
      border: 'border-slate-200',
      body: 'bg-gradient-to-br from-slate-50 to-white',
    };
  }

  // Padrão (saudável/ativo) -> verde
  return {
    header: 'bg-gradient-to-r from-[#1b4332] to-[#2d6a4f]',
    border: 'border-gray-200',
    body: 'bg-white',
  };
}

// ------------------------------------------
// Cor do badge de situação
// ------------------------------------------
export function corSituacao(situacao: string): string {
  const s = String(situacao || '').toUpperCase();
  if (s === 'SAUDÁVEL') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'EM TRATAMENTO') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s === 'EM QUARENTENA') return 'bg-orange-50 text-orange-700 border-orange-200';
  if (s === 'VENDIDO') return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (s === 'MORTO' || s === 'TRANSFERIDO') return 'bg-slate-100 text-slate-600 border-slate-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

// ------------------------------------------
// Cor do badge de status
// ------------------------------------------
export function corStatus(status: string): string {
  const s = String(status || '').toUpperCase();
  if (s === 'ATIVO') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'BLOQUEADO') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}
