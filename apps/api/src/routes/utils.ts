// ==========================================
// FUNÇÕES DE REGRA DE NEGÓCIO COMPARTILHADAS
// ==========================================
export function calcularStatusAnimal(situacao: string): string {
  const sit = situacao.toUpperCase();
  if (sit === 'SAUDÁVEL') return 'ATIVO';
  if (sit === 'EM TRATAMENTO' || sit === 'EM QUARENTENA') return 'BLOQUEADO';
  return 'INATIVO'; 
}

export function calcularStatusPasto(situacao: string): string {
  const sit = situacao.toUpperCase();
  if (sit === 'EM USO') return 'ATIVO';
  if (sit === 'BLOQUEADO') return 'BLOQUEADO';
  return 'INATIVO'; 
}