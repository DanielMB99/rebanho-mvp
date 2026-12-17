// ==========================================
// HELPERS DA LISTA DE ANIMAIS
// ==========================================

// ------------------------------------------
// Fallback de rótulo "sem pasto" por espécie
// (usado quando a espécie não tem rotuloSemPasto no formularioConfig)
// ------------------------------------------
export const ROTULOS_SEM_PASTO_PADRAO: Record<string, string> = {
  BOVINO: 'SEM PASTO',
  SUINO: 'SEM PASTO',
  CAPRINO: 'SEM PASTO',
  OVINO: 'SEM PASTO',
  EQUINO: 'SEM PASTO',
  BUBALINOS: 'SEM PASTO',
  AVES: 'SEM GALPÃO',
  PEIXES: 'SEM TANQUE',
  ABELHAS: 'SEM APIÁRIO',
};

// ------------------------------------------
// Cálculo de idade (a partir da data de nascimento)
// Ex.: "3a 5m" ou "8 meses"
// ------------------------------------------
export function calcularIdade(dataNascimento: string | null | undefined): string {
  if (!dataNascimento) return '-';
  const hoje = new Date();
  const nasc = new Date(dataNascimento);
  if (Number.isNaN(nasc.getTime())) return '-';

  let anos = hoje.getFullYear() - nasc.getFullYear();
  let meses = hoje.getMonth() - nasc.getMonth();
  if (meses < 0 || (meses === 0 && hoje.getDate() < nasc.getDate())) {
    anos--;
    meses += 12;
  }
  if (anos > 0) return `${anos}a ${meses}m`;
  return meses === 1 ? '1 mês' : `${meses} meses`;
}

// ------------------------------------------
// Cores de situação (badge)
// ------------------------------------------
export function getSituacaoColor(situacao: string): string {
  const sit = String(situacao || '').toUpperCase();
  if (sit === 'SAUDÁVEL') return 'bg-green-100 text-green-800 border border-green-200';
  if (sit === 'EM TRATAMENTO' || sit === 'EM QUARENTENA')
    return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
  if (sit === 'VENDIDO') return 'bg-gray-100 text-gray-800 border border-gray-300';
  if (sit === 'MORTO' || sit === 'TRANSFERIDO')
    return 'bg-red-100 text-red-800 border border-red-200';
  return 'bg-gray-100 text-gray-800';
}