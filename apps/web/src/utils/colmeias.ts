// ==========================================
// COLMEIAS: rótulos dos códigos gravados pela API (src/colmeias/saude.ts)
// ==========================================
export const ORIGEM_RAINHA: Record<string, string> = {
  NATURAL: 'Nascida na colmeia',
  CRIADA: 'Criada na fazenda',
  COMPRADA: 'Comprada',
};

// Cor internacional pelo último dígito do ano de nascimento
export const MARCACAO: Record<string, string> = {
  BRANCA: 'Branca (anos 1 e 6)',
  AMARELA: 'Amarela (anos 2 e 7)',
  VERMELHA: 'Vermelha (anos 3 e 8)',
  VERDE: 'Verde (anos 4 e 9)',
  AZUL: 'Azul (anos 5 e 0)',
};

export const MOTIVO_FIM: Record<string, string> = {
  SUBSTITUICAO: 'Substituída',
  MORTE: 'Morreu',
  ENXAMEACAO: 'Saiu com o enxame',
  PERDIDA: 'Sumiu',
};

export const RAINHA_NA_REVISAO: Record<string, string> = {
  VISTA: 'Vista',
  SO_POSTURA: 'Não vista, mas há ovos',
  NAO_ENCONTRADA: 'Não encontrada',
};

export const SAUDE_RAINHA: Record<string, string> = {
  SAUDAVEL: 'Saudável',
  VELHA: 'Velha',
  FERIDA: 'Ferida',
  DOENTE: 'Doente',
};

export const ESTADO_RAINHA: Record<string, string> = {
  ...SAUDE_RAINHA,
  SEM_RAINHA: 'Sem rainha',
  NAO_ENCONTRADA: 'Não encontrada',
  NAO_AVALIADA: 'Não avaliada',
};

export const POSTURA: Record<string, string> = {
  BOA: 'Boa',
  IRREGULAR: 'Irregular',
  AUSENTE: 'Ausente',
};

export const SAUDE_COLMEIA: Record<string, string> = {
  SAUDAVEL: 'Saudável',
  ATENCAO: 'Atenção',
  DOENTE: 'Doente',
};

export const FORCA: Record<string, string> = { FRACA: 'Fraca', MEDIA: 'Média', FORTE: 'Forte' };

export const RESERVAS: Record<string, string> = { ADEQUADA: 'Adequadas', BAIXA: 'Baixas' };

export const PROBLEMAS: Record<string, string> = {
  VARROA: 'Varroa',
  CRIA_PUTRIDA: 'Cria pútrida',
  CRIA_GIZ: 'Cria giz',
  NOSEMOSE: 'Nosemose',
  TRACA: 'Traça da cera',
  FORIDEOS: 'Forídeos',
  FORMIGAS: 'Formigas',
  PILHAGEM: 'Pilhagem',
  INTOXICACAO: 'Intoxicação',
  OUTRO: 'Outro',
};

// Verde: em ordem. Cinza: sem informação. Amarelo: acompanhar. Vermelho: agir.
export function corDoEstado(estado: string | undefined): string {
  if (estado === 'SAUDAVEL') return 'bg-green-100 text-green-800';
  if (estado === undefined || estado === 'NAO_AVALIADA') return 'bg-gray-100 text-gray-700';
  if (estado === 'VELHA' || estado === 'ATENCAO') return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

export function tempoDesde(data: string | null | undefined): string {
  if (!data) return '-';
  const dias = Math.max(0, Math.floor((Date.now() - new Date(data).getTime()) / 86_400_000));
  const meses = Math.floor(dias / 30.44);
  if (meses < 1) return dias === 1 ? '1 dia' : `${dias} dias`;
  if (meses < 12) return meses === 1 ? '1 mês' : `${meses} meses`;
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  return `${anos} ${anos === 1 ? 'ano' : 'anos'}${resto ? ` e ${resto} ${resto === 1 ? 'mês' : 'meses'}` : ''}`;
}
