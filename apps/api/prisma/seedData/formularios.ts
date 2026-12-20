// ==========================================
// CONFIGURAÇÕES DE FORMULÁRIO POR ESPÉCIE
// Estrutura: { versao, rotuloSemPasto, secoes: [...] }
// - BOVINO: formulário completo (identificação, características, peso/local, origem/genealogia)
// - AVES / PEIXES / ABELHAS: formulários específicos com campos custom_*
// - Genérico: usado por SUINO, CAPRINO, OVINO, EQUINO, BUBALINOS
// ==========================================

export const formularioBovino = {
  versao: 1,
  rotuloSemPasto: 'SEM PASTO',
  secoes: [
    {
      id: 'identificacao',
      titulo: 'Identificação',
      ordem: 1,
      campos: [
        { id: 'identificacao', label: 'Brinco', tipo: 'texto', fixo: true, visivel: true, obrigatorio: true, validacao: { apenasNumeros: true }, ordem: 1 },
        { id: 'nome', label: 'Nome / Apelido', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'sisbov', label: 'SISBOV', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'dataNascimento', label: 'Data Nascimento', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 4 },
      ],
    },
    {
      id: 'caracteristicas',
      titulo: 'Características',
      ordem: 2,
      campos: [
        { id: 'sexo', label: 'Sexo', tipo: 'selecao', opcoes: [{ valor: 'MACHO', label: 'MACHO' }, { valor: 'FEMEA', label: 'FÊMEA' }], fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'racaId', label: 'Raça', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'categoriaId', label: 'Categoria', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'situacao', label: 'Situação', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 4 },
      ],
    },
    {
      id: 'peso_local',
      titulo: 'Peso e Localização',
      ordem: 3,
      campos: [
        { id: 'peso', label: 'Peso (kg)', tipo: 'numero', fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'dataUltimaPesagem', label: 'Data da Pesagem', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'pastoId', label: 'Pasto', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'origem_genealogia',
      titulo: 'Origem e Genealogia',
      ordem: 4,
      campos: [
        { id: 'origem', label: 'Origem', tipo: 'selecao', opcoes: [{ valor: 'NASCIDO NA FAZENDA', label: 'NASCIDO NA FAZENDA' }, { valor: 'COMPRADO', label: 'COMPRADO' }], fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'origemVendedor', label: 'Vendedor', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'paiBrinco', label: 'Brinco do Pai', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'maeBrinco', label: 'Brinco da Mãe', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 4 },
      ],
    },
  ],
};

export const formularioAves = {
  versao: 1,
  rotuloSemPasto: 'SEM GALPÃO',
  secoes: [
    {
      id: 'identificacao',
      titulo: 'Identificação',
      ordem: 1,
      campos: [
        { id: 'identificacao', label: 'Código / Anilha', tipo: 'texto', fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'nome', label: 'Nome / Apelido', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'dataNascimento', label: 'Data Nascimento', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'caracteristicas',
      titulo: 'Características',
      ordem: 2,
      campos: [
        { id: 'sexo', label: 'Sexo', tipo: 'selecao', opcoes: [{ valor: 'MACHO', label: 'MACHO' }, { valor: 'FEMEA', label: 'FÊMEA' }], fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'racaId', label: 'Raça / Linhagem', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'categoriaId', label: 'Categoria', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'situacao', label: 'Situação', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 4 },
      ],
    },
    {
      id: 'peso_local',
      titulo: 'Peso e local',
      ordem: 3,
      campos: [
        { id: 'pastoId', label: 'Galpão', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'peso', label: 'Peso por cabeça (kg)', tipo: 'numero', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'dataUltimaPesagem', label: 'Data da pesagem', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'aves',
      titulo: 'Dados de Avicultura',
      ordem: 4,
      campos: [
        { id: 'custom_finalidade', label: 'Finalidade', tipo: 'selecao', opcoes: [{ valor: 'OVO', label: 'OVO' }, { valor: 'CARNE', label: 'CARNE' }, { valor: 'DUPLA', label: 'DUPLA' }], fixo: false, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'custom_vacinacao', label: 'Vacinação em dia?', tipo: 'booleano', fixo: false, visivel: true, obrigatorio: false, ordem: 2 },
      ],
    },
  ],
};

export const formularioPeixes = {
  versao: 1,
  rotuloSemPasto: 'SEM TANQUE',
  secoes: [
    {
      id: 'identificacao',
      titulo: 'Identificação',
      ordem: 1,
      campos: [
        { id: 'identificacao', label: 'Código / Lote', tipo: 'texto', fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'nome', label: 'Nome / Apelido', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'dataNascimento', label: 'Data Nascimento', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'caracteristicas',
      titulo: 'Características',
      ordem: 2,
      campos: [
        { id: 'sexo', label: 'Sexo', tipo: 'selecao', opcoes: [{ valor: 'MACHO', label: 'MACHO' }, { valor: 'FEMEA', label: 'FÊMEA' }], fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'racaId', label: 'Espécie / Linhagem', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'categoriaId', label: 'Categoria', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'situacao', label: 'Situação', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 4 },
      ],
    },
    {
      id: 'peso_local',
      titulo: 'Peso e local',
      ordem: 3,
      campos: [
        { id: 'pastoId', label: 'Tanque / Viveiro', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'peso', label: 'Peso por cabeça (kg)', tipo: 'numero', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'dataUltimaPesagem', label: 'Data da pesagem', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'pesca',
      titulo: 'Dados de Piscicultura',
      ordem: 4,
      campos: [
        { id: 'custom_ph', label: 'PH da água', tipo: 'numero', fixo: false, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'custom_temperatura', label: 'Temperatura (°C)', tipo: 'numero', fixo: false, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'custom_densidade', label: 'Densidade (peixes/m³)', tipo: 'numero', fixo: false, visivel: true, obrigatorio: false, ordem: 4 },
      ],
    },
  ],
};

export const formularioAbelhas = {
  versao: 1,
  rotuloSemPasto: 'SEM APIÁRIO',
  secoes: [
    {
      id: 'identificacao',
      titulo: 'Colmeia',
      ordem: 1,
      campos: [
        { id: 'identificacao', label: 'Código da Colmeia', tipo: 'texto', fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'racaId', label: 'Espécie de abelha', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 2 },
        { id: 'categoriaId', label: 'Categoria', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'situacao', label: 'Situação', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 4 },
        { id: 'pastoId', label: 'Apiário / Local', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 5 },
      ],
    },
    {
      id: 'abelhas',
      titulo: 'Dados de Apicultura / Meliponicultura',
      ordem: 2,
      campos: [
        { id: 'custom_florada', label: 'Florada predominante', tipo: 'texto', fixo: false, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'custom_producao', label: 'Produção de mel (kg/ano)', tipo: 'numero', fixo: false, visivel: true, obrigatorio: false, ordem: 2 },
      ],
    },
  ],
};

export const formularioGenerico = {
  versao: 1,
  rotuloSemPasto: 'SEM PASTO',
  secoes: [
    {
      id: 'identificacao',
      titulo: 'Identificação',
      ordem: 1,
      campos: [
        { id: 'identificacao', label: 'Identificação', tipo: 'texto', fixo: true, visivel: true, obrigatorio: true, ordem: 1 },
        { id: 'nome', label: 'Nome / Apelido', tipo: 'texto', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'dataNascimento', label: 'Data Nascimento', tipo: 'data', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
      ],
    },
    {
      id: 'caracteristicas',
      titulo: 'Características',
      ordem: 2,
      campos: [
        { id: 'sexo', label: 'Sexo', tipo: 'selecao', opcoes: [{ valor: 'MACHO', label: 'MACHO' }, { valor: 'FEMEA', label: 'FÊMEA' }], fixo: true, visivel: true, obrigatorio: false, ordem: 1 },
        { id: 'racaId', label: 'Raça / Tipo', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 2 },
        { id: 'categoriaId', label: 'Categoria', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: false, ordem: 3 },
        { id: 'situacao', label: 'Situação', tipo: 'selecao', fixo: true, visivel: true, obrigatorio: true, ordem: 4 },
      ],
    },
    {
      id: 'extras',
      titulo: 'Extras',
      ordem: 3,
      campos: [
        { id: 'custom_observacoes', label: 'Observações', tipo: 'texto_longo', fixo: false, visivel: true, obrigatorio: false, ordem: 1 },
      ],
    },
  ],
};