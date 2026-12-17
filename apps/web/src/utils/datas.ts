// ==========================================
// DATAS SEM HORA
// A API guarda o dia em UTC; exibir no fuso local mostraria o dia anterior.
// ==========================================
export function formatarData(valor: string | null | undefined): string {
  if (!valor) return '-';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '-' : data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

// Hoje no fuso do usuário, em AAAA-MM-DD (formato do input type="date")
export function hojeLocal(): string {
  return new Date().toLocaleDateString('sv-SE');
}
