// ==========================================
// DEFINIÇÃO DAS COLUNAS DA LISTA DE ANIMAIS
// (ordem padrão + tipos)
// ==========================================

export type ColunaId =
  | 'identificacao'
  | 'nome'
  | 'raca'
  | 'categoria'
  | 'sexo'
  | 'idade'
  | 'peso'
  | 'pasto'
  | 'lote'
  | 'quantidade'
  | 'situacao';

export type Coluna = { id: ColunaId; label: string };

// Ordem padrão (lógica) das colunas
export const COLUNAS_PADRAO: Coluna[] = [
  { id: 'identificacao', label: 'Brinco' },
  { id: 'nome', label: 'Nome' },
  { id: 'raca', label: 'Raça' },
  { id: 'categoria', label: 'Categoria' },
  { id: 'sexo', label: 'Sexo' },
  { id: 'idade', label: 'Idade' },
  { id: 'peso', label: 'Peso' },
  { id: 'pasto', label: 'Pasto' },
  { id: 'lote', label: 'Lote' },
  { id: 'quantidade', label: 'Qtd.' },
  { id: 'situacao', label: 'Situação' },
];

// Chaves de localStorage (por tela)
export const LS_COLUNAS = 'agrologix_animais_colunas';
export const LS_ORDEM = 'agrologix_animais_ordem';

// ------------------------------------------
// Grupo não tem apelido nem sexo; colmeia também não tem idade nem quantidade.
// Os nomes de raça e local vêm do formulário da espécie (ex.: "Galpão").
// ------------------------------------------
const FORA_DO_GRUPO: ColunaId[] = ['nome', 'sexo'];
const FORA_DA_COLMEIA: ColunaId[] = ['nome', 'sexo', 'idade', 'quantidade'];

function rotuloNoFormulario(formularioConfig: any, campoId: string): string | undefined {
  return (formularioConfig?.secoes || [])
    .flatMap((s: any) => s.campos || [])
    .find((c: any) => c.id === campoId)?.label;
}

export function colunasDoRegistro(
  colunas: Coluna[],
  registro: string,
  formularioConfig: any
): Coluna[] {
  if (registro === 'INDIVIDUAL') return colunas;
  const fora = registro === 'COLMEIA' ? FORA_DA_COLMEIA : FORA_DO_GRUPO;
  const rotulos: Partial<Record<ColunaId, string | undefined>> = {
    identificacao: registro === 'COLMEIA' ? 'Colmeia' : 'Grupo',
    raca: rotuloNoFormulario(formularioConfig, 'racaId'),
    pasto: rotuloNoFormulario(formularioConfig, 'pastoId'),
    ...(registro === 'GRUPO' && { peso: 'Peso médio' }),
  };
  return colunas
    .filter((c) => !fora.includes(c.id))
    .map((c) => ({ ...c, label: rotulos[c.id] || c.label }));
}
