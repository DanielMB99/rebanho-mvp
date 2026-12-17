// ==========================================
// HELPERS DO FORMULÁRIO DE ANIMAL
// ==========================================

import { hojeLocal } from '@/utils/datas';

// Fallback de rótulo "sem pasto" por espécie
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

// Regra de compatibilidade pasto x situação
export function pastoCompativelComSituacao(pasto: any, situacao: string): boolean {
  if (!pasto) return false;
  if (pasto.status === 'BLOQUEADO' || pasto.situacao === 'BLOQUEADO') return false;
  if (pasto.status !== 'ATIVO') return false;

  const sit = String(situacao || '').toUpperCase();
  const fin = String(pasto.finalidade || 'EM PRODUCAO').toUpperCase();

  if (fin === 'EM PRODUCAO' || fin === 'EM PRODUÇÃO' || fin === 'ATIVO') {
    return sit === 'SAUDÁVEL';
  }
  if (fin === 'QUARENTENA') return sit === 'EM QUARENTENA';
  if (fin === 'TRATAMENTO') return sit === 'EM TRATAMENTO';
  if (fin === 'ISOLAMENTO') return sit === 'EM QUARENTENA' || sit === 'EM TRATAMENTO';
  return true;
}

// Converte data ISO para input type=date (YYYY-MM-DD)
export function paraDataInput(valor: string | null | undefined): string {
  if (!valor) return '';
  try {
    return new Date(valor).toISOString().split('T')[0];
  } catch {
    return '';
  }
}

// Valores iniciais do formulário (cadastro ou edição)
export function valoresIniciais(
  animalInicial: any | null,
  config: any,
  registroPadrao = 'INDIVIDUAL'
) {
  const hoje = hojeLocal();

  if (animalInicial) {
    const base: Record<string, any> = {
      identificacao: animalInicial.identificacao || '',
      nome: animalInicial.nome || '',
      sisbov: animalInicial.sisbov || '',
      dataNascimento: paraDataInput(animalInicial.dataNascimento),
      sexo: animalInicial.sexo || 'MACHO',
      racaId: animalInicial.racaId || '',
      categoriaId: animalInicial.categoriaId || '',
      situacao: animalInicial.situacao || 'SAUDÁVEL',
      peso: animalInicial.peso ?? '',
      dataUltimaPesagem: paraDataInput(animalInicial.dataUltimaPesagem),
      pastoId: animalInicial.pastoId || '',
      origem: animalInicial.origem || 'NASCIDO NA FAZENDA',
      origemVendedor: animalInicial.origemVendedor || '',
      paiBrinco: animalInicial.paiBrinco || '',
      maeBrinco: animalInicial.maeBrinco || '',
      registro: animalInicial.registro || 'INDIVIDUAL',
      quantidade: animalInicial.quantidade ?? 1,
      loteId: animalInicial.loteId || '',
      cicloId: animalInicial.cicloId || '',
      dataCompra: paraDataInput(animalInicial.dataCompra),
      valorCompra: animalInicial.valorCompra ?? '',
    };

    const extras = animalInicial.dadosExtras || {};
    if (extras && typeof extras === 'object') {
      for (const [k, v] of Object.entries(extras)) {
        base[k] = v;
      }
    }

    return base;
  }

  const base: Record<string, any> = {
    identificacao: '',
    nome: '',
    sisbov: '',
    dataNascimento: hoje,
    sexo: 'MACHO',
    racaId: '',
    categoriaId: '',
    situacao: 'SAUDÁVEL',
    peso: '',
    dataUltimaPesagem: hoje,
    pastoId: '',
    origem: 'NASCIDO NA FAZENDA',
    origemVendedor: '',
    paiBrinco: '',
    maeBrinco: '',
    registro: registroPadrao,
    quantidade: '', // preenchida só em grupo
    loteId: '',
    cicloId: '',
    dataCompra: hoje,
    valorCompra: '',
  };

  for (const secao of config?.secoes || []) {
    for (const c of secao.campos || []) {
      if (!c.fixo && base[c.id] === undefined) {
        if (c.tipo === 'booleano') base[c.id] = false;
        else if (c.tipo === 'multiselecao') base[c.id] = [];
        else base[c.id] = '';
      }
    }
  }

  return base;
}