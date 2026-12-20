// ==========================================
// PASTOS (MONO/MULTI + FINALIDADE)
// - Cobre todas as finalidades: EM PRODUCAO, QUARENTENA, TRATAMENTO, ISOLAMENTO.
// - Cobre situações: EM USO, EM DESCANSO, EM REFORMA, ALUGADO, BLOQUEADO.
// - Mono e multicultura; pastos para todas as espécies.
// - Usado pelo seed para alocar animais respeitando a regra sanitária.
// ==========================================
export const pastosBase = [
  // ---------- EM PRODUCAO / ATIVO (comum) ----------
  { id: 'BRAQUIARIA DO RETIRO', nome: 'BRAQUIARIA DO RETIRO', hectares: 15.5, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO'] },
  { id: 'MOMBACA DO CORREGO', nome: 'MOMBACA DO CORREGO', hectares: 12.0, situacao: 'EM DESCANSO', status: 'INATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO'] },
  { id: 'PIQUETE DAS PALMEIRAS', nome: 'PIQUETE DAS PALMEIRAS', hectares: 8.2, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['SUINO'] },
  { id: 'VALE DO SOL', nome: 'VALE DO SOL', hectares: 10.4, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['CAPRINO'] },
  { id: 'MORRO DO VENTO', nome: 'MORRO DO VENTO', hectares: 9.1, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['OVINO'] },
  { id: 'CAMPO BELO', nome: 'CAMPO BELO', hectares: 14.3, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['EQUINO'] },
  { id: 'SÃO JORGE', nome: 'SÃO JORGE', hectares: 11.0, situacao: 'BLOQUEADO', status: 'BLOQUEADO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO'] },
  { id: 'BELO HORIZONTE', nome: 'BELO HORIZONTE', hectares: 18.0, situacao: 'EM REFORMA', status: 'INATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['SUINO'] },
  { id: 'PORTO ALEGRE', nome: 'PORTO ALEGRE', hectares: 16.5, situacao: 'ALUGADO', status: 'INATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['CAPRINO'] },

  { id: 'PASTO CENTRAL', nome: 'PASTO CENTRAL', hectares: 20.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO', 'SUINO', 'CAPRINO'] },
  { id: 'CHACARA VERDE', nome: 'CHACARA VERDE', hectares: 22.4, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO', 'OVINO'] },
  { id: 'BOA VISTA', nome: 'BOA VISTA', hectares: 17.8, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['SUINO', 'CAPRINO', 'OVINO'] },
  { id: 'ALTO DA SERRA', nome: 'ALTO DA SERRA', hectares: 19.2, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO', 'EQUINO'] },
  { id: 'SANTA CLARA', nome: 'SANTA CLARA', hectares: 13.6, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['CAPRINO', 'OVINO', 'EQUINO'] },
  { id: 'NOSSA SENHORA', nome: 'NOSSA SENHORA', hectares: 24.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO', 'SUINO', 'CAPRINO', 'OVINO', 'EQUINO'] },
  { id: 'CORREGO AZUL', nome: 'CORREGO AZUL', hectares: 7.5, situacao: 'EM DESCANSO', status: 'INATIVO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['BOVINO', 'OVINO'] },
  { id: 'FAZENDINHA', nome: 'FAZENDINHA', hectares: 21.1, situacao: 'BLOQUEADO', status: 'BLOQUEADO', tipo: 'MULTICULTURA', finalidade: 'EM PRODUCAO', especies: ['SUINO', 'CAPRINO'] },

  // ---------- PASTOS DAS ESPÉCIES ADICIONAIS (EM PRODUCAO) ----------
  { id: 'GALPÃO 1', nome: 'GALPÃO 1', hectares: 0.2, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['AVES'] },
  { id: 'GALPÃO 2', nome: 'GALPÃO 2', hectares: 0.2, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['AVES'] },
  { id: 'GALPÃO 3', nome: 'GALPÃO 3', hectares: 0.15, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['AVES'] },
  { id: 'TANQUE 1', nome: 'TANQUE 1', hectares: 0.4, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['PEIXES'] },
  { id: 'TANQUE 2', nome: 'TANQUE 2', hectares: 0.4, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['PEIXES'] },
  { id: 'TANQUE 3', nome: 'TANQUE 3', hectares: 0.3, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['PEIXES'] },
  { id: 'BERÇÁRIO', nome: 'BERÇÁRIO', hectares: 0.05, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['PEIXES'] },
  { id: 'PASTO DAS ABELHAS', nome: 'PASTO DAS ABELHAS', hectares: 4.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['ABELHAS'] },
  { id: 'PASTO DOS BUBALINOS', nome: 'PASTO DOS BUBALINOS', hectares: 18.5, situacao: 'EM USO', status: 'ATIVO', tipo: 'MONOCULTURA', finalidade: 'EM PRODUCAO', especies: ['BUBALINOS'] },

  // ---------- QUARENTENA ----------
  { id: 'QUARENTENA NORTE', nome: 'QUARENTENA NORTE', hectares: 4.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'QUARENTENA', especies: ['BOVINO', 'SUINO', 'CAPRINO', 'OVINO', 'EQUINO'] },
  { id: 'QUARENTENA SUL', nome: 'QUARENTENA SUL', hectares: 3.5, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'QUARENTENA', especies: ['AVES', 'PEIXES', 'ABELHAS', 'BUBALINOS'] },

  // ---------- TRATAMENTO ----------
  { id: 'TRATAMENTO CENTRAL', nome: 'TRATAMENTO CENTRAL', hectares: 3.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'TRATAMENTO', especies: ['BOVINO', 'SUINO', 'CAPRINO', 'OVINO', 'EQUINO'] },
  { id: 'TRATAMENTO LESTE', nome: 'TRATAMENTO LESTE', hectares: 2.5, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'TRATAMENTO', especies: ['AVES', 'PEIXES', 'ABELHAS', 'BUBALINOS'] },

  // ---------- ISOLAMENTO ----------
  { id: 'ISOLAMENTO TOTAL', nome: 'ISOLAMENTO TOTAL', hectares: 5.0, situacao: 'EM USO', status: 'ATIVO', tipo: 'MULTICULTURA', finalidade: 'ISOLAMENTO', especies: ['BOVINO', 'SUINO', 'CAPRINO', 'OVINO', 'EQUINO', 'AVES', 'PEIXES', 'ABELHAS', 'BUBALINOS'] },
];