// ==========================================
// HELPERS DA TELA DO ANIMAL
// Tema visual por situação/status + formatação
// ==========================================

// ------------------------------------------
// Tema visual do card (cabeçalho, borda, corpo)
// ------------------------------------------
export function temaCardAnimal(animal: any): {
  header: string;
  border: string;
  body: string;
} {
  const status = String(animal?.status || '').toUpperCase();
  const situacao = String(animal?.situacao || '').toUpperCase();

  // Bloqueado / em tratamento / quarentena -> vermelho/âmbar
  if (status === 'BLOQUEADO' || situacao === 'EM TRATAMENTO') {
    return {
      header: 'bg-gradient-to-r from-red-700 to-red-500',
      border: 'border-red-200',
      body: 'bg-gradient-to-br from-red-50/40 to-white',
    };
  }
  if (situacao === 'EM QUARENTENA') {
    return {
      header: 'bg-gradient-to-r from-amber-500 to-amber-300',
      border: 'border-amber-200',
      body: 'bg-gradient-to-br from-amber-50/30 to-white',
    };
  }

  // Inativo (vendido/morto/transferido) -> cinza
  if (status === 'INATIVO') {
    return {
      header: 'bg-gradient-to-r from-slate-600 to-slate-400',
      border: 'border-slate-200',
      body: 'bg-gradient-to-br from-slate-50 to-white',
    };
  }

  // Padrão (saudável/ativo) -> verde
  return {
    header: 'bg-gradient-to-r from-[#1b4332] to-[#2d6a4f]',
    border: 'border-gray-200',
    body: 'bg-white',
  };
}

// ------------------------------------------
// Cor do badge de situação
// ------------------------------------------
export function corSituacao(situacao: string): string {
  const s = String(situacao || '').toUpperCase();
  if (s === 'SAUDÁVEL') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'EM TRATAMENTO') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s === 'EM QUARENTENA') return 'bg-orange-50 text-orange-700 border-orange-200';
  if (s === 'VENDIDO') return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (s === 'MORTO' || s === 'TRANSFERIDO') return 'bg-slate-100 text-slate-600 border-slate-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

// ------------------------------------------
// Cor do badge de status
// ------------------------------------------
export function corStatus(status: string): string {
  const s = String(status || '').toUpperCase();
  if (s === 'ATIVO') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'BLOQUEADO') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

// ------------------------------------------
// Formata data para dd/mm/aaaa
// ------------------------------------------
export function formatarData(valor: string | null | undefined): string {
  if (!valor) return '-';
  try {
    return new Date(valor).toLocaleDateString('pt-BR');
  } catch {
    return '-';
  }
}

// ------------------------------------------
// Converte "2024-01-01T00:00:00.000Z" -> "2024-01-01"
// ------------------------------------------
export function paraDataInput(valor: string | null | undefined): string {
  if (!valor) return '';
  try {
    return new Date(valor).toISOString().split('T')[0];
  } catch {
    return '';
  }
}

// ------------------------------------------
// Conversão de peso (unidade da espécie <-> kg)
// ARROBA: 1 @ = 15 kg
// ------------------------------------------
export function pesoSegundoUnidade(pesoKg: number | null | undefined, unidade: string | null | undefined): number {
  if (pesoKg === null || pesoKg === undefined) return 0;
  const u = String(unidade || 'KG').toUpperCase();
  if (u === 'ARROBA') return Number((pesoKg / 15).toFixed(2));
  return pesoKg;
}

export function pesoParaKg(valor: number | string, unidade: string | null | undefined): number {
  const n = Number(valor);
  if (Number.isNaN(n)) return 0;
  const u = String(unidade || 'KG').toUpperCase();
  if (u === 'ARROBA') return Number((n * 15).toFixed(2));
  return n;
}

// ------------------------------------------
// Conversão de área (unidade da espécie <-> hectares)
// ------------------------------------------
export function areaSegundoUnidade(areaHa: number | null | undefined, unidade: string | null | undefined): number {
  if (areaHa === null || areaHa === undefined) return 0;
  const u = String(unidade || 'HECTARE').toUpperCase();
  if (u === 'KM2') return Number((areaHa / 100).toFixed(4));
  if (u === 'M2') return Number((areaHa * 10000).toFixed(0));
  return areaHa;
}

export function areaParaHa(valor: number | string, unidade: string | null | undefined): number {
  const n = Number(valor);
  if (Number.isNaN(n)) return 0;
  const u = String(unidade || 'HECTARE').toUpperCase();
  if (u === 'KM2') return Number((n * 100).toFixed(2));
  if (u === 'M2') return Number((n / 10000).toFixed(4));
  return n;
}

export function labelUnidadePeso(unidade: string | null | undefined): string {
  const u = String(unidade || 'KG').toUpperCase();
  return u === 'ARROBA' ? '@' : 'kg';
}

export function labelUnidadeArea(unidade: string | null | undefined): string {
  const u = String(unidade || 'HECTARE').toUpperCase();
  if (u === 'KM2') return 'km²';
  if (u === 'M2') return 'm²';
  return 'ha';
}