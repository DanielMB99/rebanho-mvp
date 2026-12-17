// ==========================================
// CÁLCULO DE ESTOQUE
// Não conhece banco nem HTTP. Quantidades em milésimos e dinheiro em centavos,
// ambos inteiros. A baixa usa o custo médio ponderado do momento do registro.
// ==========================================
import { ErroValidacao } from '../routes/validacao';

export type Saldo = { milesimos: bigint; centavos: bigint };

export function paraMilesimos(quantidade: string): bigint {
  const [inteiro, fracao = ''] = quantidade.split('.');
  return BigInt(inteiro) * 1000n + BigInt(fracao.padEnd(3, '0'));
}

export function deMilesimos(milesimos: bigint): string {
  return `${milesimos / 1000n}.${String(milesimos % 1000n).padStart(3, '0')}`;
}

// Para mensagens: 1500500n -> "1.500,5"
export function formatarQuantidade(milesimos: bigint): string {
  return Number(deMilesimos(milesimos)).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
}

// Vazio vira zero; quem exige quantidade confere se é maior que zero
export function lerQuantidade(valor: unknown, campo = 'Quantidade'): bigint {
  const texto = String(valor ?? '').trim() || '0';
  if (!/^\d{1,11}(\.\d{1,3})?$/.test(texto)) {
    throw new ErroValidacao(`${campo} inválida: use um número positivo com até três casas.`);
  }
  return paraMilesimos(texto);
}

export function lerQuantidadePositiva(valor: unknown): bigint {
  const milesimos = lerQuantidade(valor);
  if (milesimos === 0n) throw new ErroValidacao('A quantidade deve ser maior que zero.');
  return milesimos;
}

export const somar = (a: Saldo, b: Saldo): Saldo => ({
  milesimos: a.milesimos + b.milesimos,
  centavos: a.centavos + b.centavos,
});

export function retirar(saldo: Saldo, parte: Saldo): Saldo {
  const novo = {
    milesimos: saldo.milesimos - parte.milesimos,
    centavos: saldo.centavos - parte.centavos,
  };
  if (novo.milesimos < 0n || novo.centavos < 0n) {
    throw new ErroValidacao('O estoque ficaria negativo.');
  }
  return novo;
}

// Zerar a quantidade leva todo o valor, sem deixar centavos para trás
export function custoDaBaixa(saldo: Saldo, milesimos: bigint): bigint {
  if (milesimos > saldo.milesimos) {
    throw new ErroValidacao(`Estoque insuficiente: há ${formatarQuantidade(saldo.milesimos)}.`);
  }
  if (milesimos === saldo.milesimos) return saldo.centavos;
  // Arredonda para o centavo mais próximo
  return (2n * saldo.centavos * milesimos + saldo.milesimos) / (2n * saldo.milesimos);
}
