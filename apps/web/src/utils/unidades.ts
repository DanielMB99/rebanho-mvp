// ==========================================
// CONVERSÃO DAS UNIDADES DIGITADAS
// O banco guarda sempre quilos e hectares.
// ==========================================
const KG_POR_ARROBA = 15;
const HA_POR_UNIDADE: Record<string, number> = { HECTARE: 1, KM2: 100, M2: 0.0001 };

// Tira o resíduo do ponto flutuante (20.3 ha não pode virar 203000.00000000003 m²)
const limpar = (n: number) => Number(n.toFixed(6));

export const rotuloPeso = (unidade: string) => (unidade === 'ARROBA' ? '@' : 'kg');

export const rotuloArea = (unidade: string) =>
  unidade === 'KM2' ? 'km²' : unidade === 'M2' ? 'm²' : 'ha';

export const pesoParaKg = (valor: number | string, unidade: string) =>
  unidade === 'ARROBA' ? Number((Number(valor) * KG_POR_ARROBA).toFixed(2)) : Number(valor);

export const areaParaHa = (valor: number | string, unidade: string) =>
  limpar(Number(valor) * (HA_POR_UNIDADE[unidade] ?? 1));

export const haParaUnidade = (hectares: number, unidade: string) =>
  limpar(hectares / (HA_POR_UNIDADE[unidade] ?? 1));
