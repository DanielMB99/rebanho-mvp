// ==========================================
// HELPERS DA LISTA DE USUÁRIOS
// ==========================================

// ------------------------------------------
// Cores de status (badge)
// ------------------------------------------
export function corStatus(status: string): string {
  const s = String(status || '').toUpperCase();
  if (s === 'INATIVO') return 'bg-gray-100 text-gray-700 border-gray-200';
  return 'bg-green-100 text-green-800 border-green-200';
}

// ------------------------------------------
// Cores de papel (badge)
// ------------------------------------------
export function corPapel(papel: string): string {
  const p = String(papel || '').toUpperCase();
  if (p === 'ADMIN') return 'bg-purple-100 text-purple-800 border-purple-200';
  if (p === 'GERENTE') return 'bg-blue-100 text-blue-800 border-blue-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

// ------------------------------------------
// Formatação de CPF (000.000.000-00)
// ------------------------------------------
export function formatarCpf(cpf: string | null | undefined): string {
  if (!cpf) return '-';
  const d = String(cpf).replace(/\D/g, '');
  if (d.length !== 11) return d || '-';
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

// ------------------------------------------
// Formatação de telefone ((00) 00000-0000 / (00) 0000-0000)
// ------------------------------------------
export function formatarTelefone(tel: string | null | undefined): string {
  if (!tel) return '-';
  const d = String(tel).replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return String(tel);
}