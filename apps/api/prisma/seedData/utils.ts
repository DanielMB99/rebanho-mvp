// ==========================================
// FUNÇÕES AUXILIARES DO SEED
// Random determinístico (reprodutível) + helpers
// ==========================================

// Semente interna para o random determinístico
let _seed = 1234567;

// Gera um número pseudo-aleatório entre 0 e 1 (reprodutível)
export function rand(): number {
  _seed = (_seed * 9301 + 49297) % 233280;
  return _seed / 233280;
}

// Inteiro aleatório entre min e max (inclusivo)
export function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

// Float aleatório entre min e max, com número de casas decimais
export function randFloat(min: number, max: number, casas = 1): number {
  const v = min + rand() * (max - min);
  return parseFloat(v.toFixed(casas));
}

// Escolhe um item aleatório de um array
export function escolher<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

// Gera uma data de nascimento aleatória entre os anos informados
export function dataNascimentoAleatoria(anoMin = 2018, anoMax = 2025): Date {
  const ano = randInt(anoMin, anoMax);
  const mes = randInt(1, 12);
  const dia = randInt(1, 28);
  return new Date(ano, mes - 1, dia);
}