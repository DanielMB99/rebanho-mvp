// ==========================================
// FUNÇÕES AUXILIARES DO SEED
// Random determinístico (reprodutível) + helpers de data, valor e escolha.
// A semente é fixa para o seed ser sempre igual entre execuções.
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

// Escolhe N itens distintos de um array (sem repetição)
export function escolherVarios<T>(arr: T[], n: number): T[] {
  const copia = [...arr];
  const out: T[] = [];
  const qtd = Math.min(n, copia.length);
  for (let i = 0; i < qtd; i++) {
    const idx = randInt(0, copia.length - 1);
    out.push(copia.splice(idx, 1)[0]);
  }
  return out;
}

// Gera uma data de nascimento aleatória entre os anos informados
export function dataNascimentoAleatoria(anoMin = 2018, anoMax = 2025): Date {
  const ano = randInt(anoMin, anoMax);
  const mes = randInt(1, 12);
  const dia = randInt(1, 28);
  return new Date(ano, mes - 1, dia);
}

// Data no formato ISO (YYYY-MM-DD) -> Date à meia-noite UTC
// (usado para campos @db.Date, evitando fuso horário)
export function d(texto: string): Date {
  return new Date(`${texto}T00:00:00.000Z`);
}

// Data de hoje à meia-noite UTC
export function hoje(): Date {
  return d(new Date().toISOString().slice(0, 10));
}

// Soma dias a uma data (retorna nova Date)
export function somarDias(base: Date, dias: number): Date {
  const nova = new Date(base);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

// Soma meses a uma data (retorna nova Date)
export function somarMeses(base: Date, meses: number): Date {
  const nova = new Date(base);
  nova.setMonth(nova.getMonth() + meses);
  return nova;
}

// Formata número como string de 2 casas (para Decimal do Prisma)
export function money(v: number): string {
  return v.toFixed(2);
}

// Formata número como string de 3 casas (para quantidades de estoque)
export function qtd(v: number): string {
  return v.toFixed(3);
}

// Gera um CPF válido (com dígitos verificadores) para funcionários
// Determinístico: usa o random interno, então o mesmo seed gera o mesmo CPF.
export function cpfAleatorio(): string {
  const n = () => randInt(0, 9);
  const base = [n(), n(), n(), n(), n(), n(), n(), n(), n()];
  const dv = (arr: number[]) => {
    let soma = 0;
    for (let i = 0; i < arr.length; i++) soma += arr[i] * (arr.length + 1 - i);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = dv(base);
  const d2 = dv([...base, d1]);
  return `${base.join('')}${d1}${d2}`;
}

// Gera um telefone brasileiro fictício (determinístico)
export function telefoneAleatorio(): string {
  const ddd = escolher(['11', '21', '31', '41', '51', '61', '71', '81', '91']);
  const nono = randInt(1, 9);
  const resto = String(randInt(10000000, 99999999));
  return `(${ddd}) 9${nono}${resto.slice(0, 4)}-${resto.slice(4)}`;
}

// Gera um CNPJ fictício (determinístico) — apenas para preencher a fazenda
export function cnpjAleatorio(): string {
  const n = () => randInt(0, 9);
  const base = [n(), n(), n(), n(), n(), n(), n(), n()];
  const dv = (arr: number[]) => {
    let soma = 0;
    let peso = arr.length + 5;
    for (let i = 0; i < arr.length; i++) {
      soma += arr[i] * peso;
      peso--;
      if (peso < 2) peso = 9;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = dv(base);
  const d2 = dv([...base, d1]);
  return `${base.slice(0, 2).join('')}.${base.slice(2, 5).join('')}.${base.slice(5, 8).join('')}/0001-${d1}${d2}`;
}