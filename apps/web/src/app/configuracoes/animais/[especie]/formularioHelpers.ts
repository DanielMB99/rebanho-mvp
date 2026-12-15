// ==========================================
// HELPERS DE CONFIGURAÇÃO DO FORMULÁRIO DA ESPÉCIE
// ==========================================

// Campos disponíveis para marcar/desmarcar no formulário
export const CAMPOS_FORMULARIO = [
  { id: 'identificacao', label: 'Brinco' },
  { id: 'nome', label: 'Nome / Apelido' },
  { id: 'sisbov', label: 'SISBOV' },
  { id: 'dataNascimento', label: 'Data de Nascimento' },
  { id: 'sexo', label: 'Sexo' },
  { id: 'racaId', label: 'Raça' },
  { id: 'categoriaId', label: 'Categoria' },
  { id: 'situacao', label: 'Situação' },
  { id: 'peso', label: 'Peso' },
  { id: 'dataUltimaPesagem', label: 'Data da Última Pesagem' },
  { id: 'pastoId', label: 'Pasto / Lote' },
  { id: 'origem', label: 'Origem' },
  { id: 'origemVendedor', label: 'Vendedor' },
  { id: 'paiBrinco', label: 'Brinco do Pai' },
  { id: 'maeBrinco', label: 'Brinco da Mãe' },
];

// Rótulos padrão de "sem pasto" por espécie
export const ROTULOS_SEM_PASTO_PADRAO: Record<string, string> = {
  BOVINO: 'SEM PASTO',
  SUINO: 'SEM PASTO',
  CAPRINO: 'SEM PASTO',
  OVINO: 'SEM PASTO',
  EQUINO: 'SEM PASTO',
  BUBALINOS: 'SEM PASTO',
  AVES: 'SEM GALPÃO',
  PEIXES: 'SEM TANQUE',
  ABELHAS: 'SEM COLMEIA',
};

// ------------------------------------------
// Extrai os ids dos campos visíveis de um formularioConfig
// Se não houver config ou nenhum campo visível, retorna todos os campos
// ------------------------------------------
export function extrairCamposVisiveis(config: any): string[] {
  let ids: string[] = [];

  if (config && Array.isArray(config.secoes)) {
    for (const secao of config.secoes) {
      for (const campo of secao.campos || []) {
        if (campo.visivel !== false) ids.push(campo.id);
      }
    }
  }

  if (ids.length === 0) ids = CAMPOS_FORMULARIO.map((c) => c.id);
  return ids;
}

// ------------------------------------------
// Monta o formularioConfig final para salvar
// - Se não existir config, monta um básico com os campos selecionados
// - Se existir, mescla mantendo seções/campos e ajusta "visivel"
// - Inclui o rotuloSemPasto
// ------------------------------------------
export function montarFormularioConfigFinal(
  configAtual: any,
  camposSelecionados: string[],
  rotuloSemPasto: string,
  especie: string
): any {
  const rotuloFinal =
    (rotuloSemPasto || '').trim() || ROTULOS_SEM_PASTO_PADRAO[especie] || 'SEM PASTO';

  if (!configAtual || !Array.isArray(configAtual.secoes) || configAtual.secoes.length === 0) {
    return {
      versao: 1,
      rotuloSemPasto: rotuloFinal,
      secoes: [
        {
          id: 'geral',
          titulo: 'Campos',
          ordem: 1,
          campos: CAMPOS_FORMULARIO.filter((c) => camposSelecionados.includes(c.id)).map(
            (c, idx) => ({
              id: c.id,
              label: c.label,
              tipo:
                c.id === 'peso'
                  ? 'numero'
                  : c.id.includes('data')
                    ? 'data'
                    : 'texto',
              fixo: true,
              visivel: true,
              obrigatorio: c.id === 'identificacao',
              ordem: idx + 1,
            })
          ),
        },
      ],
    };
  }

  const idsSelecionados = new Set(camposSelecionados);
  return {
    ...configAtual,
    rotuloSemPasto: rotuloFinal,
    secoes: configAtual.secoes.map((secao: any) => ({
      ...secao,
      campos: (secao.campos || []).map((campo: any) => ({
        ...campo,
        visivel: idsSelecionados.has(campo.id),
      })),
    })),
  };
}

// ------------------------------------------
// Ícone (emoji) da espécie para o cabeçalho
// ------------------------------------------
export function getEspecieIcon(especie: string): string {
  if (especie === 'BOVINO') return '🐂';
  if (especie === 'SUINO') return '🐖';
  if (especie === 'CAPRINO') return '🐐';
  if (especie === 'OVINO') return '🐑';
  if (especie === 'EQUINO') return '🐴';
  if (especie === 'AVES') return '🐔';
  if (especie === 'PEIXES') return '🐟';
  if (especie === 'ABELHAS') return '🐝';
  if (especie === 'BUBALINOS') return '🐃';
  return '🐾';
}