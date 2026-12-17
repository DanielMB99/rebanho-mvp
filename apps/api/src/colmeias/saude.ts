// ==========================================
// SAÚDE DA COLMEIA
// Regras puras: recebem a rainha atual e a última revisão e dizem o que
// precisa de atenção. Datas em AAAA-MM-DD.
// ==========================================
export const OPCOES = {
  origem: ['NATURAL', 'CRIADA', 'COMPRADA'],
  marcacao: ['BRANCA', 'AMARELA', 'VERMELHA', 'VERDE', 'AZUL'],
  motivoFim: ['MORTE', 'SUBSTITUICAO', 'ENXAMEACAO', 'PERDIDA'],
  rainha: ['VISTA', 'SO_POSTURA', 'NAO_ENCONTRADA'],
  saudeRainha: ['SAUDAVEL', 'VELHA', 'FERIDA', 'DOENTE'],
  postura: ['BOA', 'IRREGULAR', 'AUSENTE'],
  saudeColmeia: ['SAUDAVEL', 'ATENCAO', 'DOENTE'],
  forca: ['FRACA', 'MEDIA', 'FORTE'],
  reservas: ['BAIXA', 'ADEQUADA'],
  problemas: [
    'VARROA',
    'CRIA_PUTRIDA',
    'CRIA_GIZ',
    'NOSEMOSE',
    'TRACA',
    'FORIDEOS',
    'FORMIGAS',
    'PILHAGEM',
    'INTOXICACAO',
    'OUTRO',
  ],
};

type Rainha = { inicio: string } | null;
type Revisao = {
  data: string;
  rainha: string;
  saudeRainha: string | null;
  postura: string;
  saudeColmeia: string;
  forca: string;
  reservas: string;
  problemas: string[];
  proximaRevisao: string | null;
} | null;

export type EstadoRainha =
  | 'SEM_RAINHA'
  | 'NAO_ENCONTRADA'
  | 'NAO_AVALIADA'
  | 'SAUDAVEL'
  | 'VELHA'
  | 'FERIDA'
  | 'DOENTE';

// Uma revisão anterior à rainha atual fala da rainha antiga, e não conta
export function estadoDaRainha(rainha: Rainha, revisao: Revisao): EstadoRainha {
  if (!rainha) return 'SEM_RAINHA';
  if (!revisao || revisao.data < rainha.inicio) return 'NAO_AVALIADA';
  if (revisao.rainha === 'NAO_ENCONTRADA') return 'NAO_ENCONTRADA';
  return (revisao.saudeRainha as EstadoRainha) ?? 'NAO_AVALIADA';
}

export function alertasDaColmeia(rainha: Rainha, revisao: Revisao, hoje: string): string[] {
  const alertas: string[] = [];
  const estado = estadoDaRainha(rainha, revisao);
  if (estado === 'SEM_RAINHA') alertas.push('Sem rainha');
  if (estado === 'NAO_ENCONTRADA') alertas.push('Rainha não encontrada');
  if (estado === 'VELHA') alertas.push('Rainha velha');
  if (estado === 'FERIDA') alertas.push('Rainha ferida');
  if (estado === 'DOENTE') alertas.push('Rainha doente');

  if (!revisao) return [...alertas, 'Nunca revisada'];

  const falaDaRainhaAtual = !!rainha && revisao.data >= rainha.inicio;
  if (falaDaRainhaAtual && revisao.postura === 'IRREGULAR') alertas.push('Postura irregular');
  if (falaDaRainhaAtual && revisao.postura === 'AUSENTE') alertas.push('Sem postura');
  if (revisao.saudeColmeia === 'DOENTE') alertas.push('Colmeia doente');
  if (revisao.saudeColmeia === 'ATENCAO') alertas.push('Colmeia em atenção');
  if (revisao.problemas.length > 0) alertas.push('Pragas ou doenças');
  if (revisao.forca === 'FRACA') alertas.push('Colônia fraca');
  if (revisao.reservas === 'BAIXA') alertas.push('Pouco alimento');
  if (revisao.proximaRevisao && revisao.proximaRevisao < hoje) alertas.push('Revisão atrasada');
  return alertas;
}
