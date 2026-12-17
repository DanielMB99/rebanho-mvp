// ==========================================
// MOTOR DE RATEIO
// Não conhece banco nem HTTP. Trabalha em centavos inteiros, então a soma
// das partes é sempre exatamente o valor dividido.
// ==========================================
import { ErroValidacao } from '../routes/validacao';

export const RATEIOS = ['IGUAL', 'POR_PESO', 'POR_CONSUMO', 'MANUAL'] as const;
export type Rateio = (typeof RATEIOS)[number];

export type Participante = {
  id: string;
  identificacao: string;
  quantidade: number; // cabeças do registro
  peso: number | null; // kg por cabeça
};

export type Parte = { id: string; centavos: bigint };

// "1234.5" -> 123450n. Espera o texto já validado por lerDinheiro.
export function paraCentavos(valor: string): bigint {
  const [inteiro, fracao = ''] = valor.split('.');
  return BigInt(inteiro) * 100n + BigInt(fracao.padEnd(2, '0'));
}

export function paraDecimal(centavos: bigint): string {
  return `${centavos / 100n}.${String(centavos % 100n).padStart(2, '0')}`;
}

// Precisão dos pesos: seis casas (miligrama, quando a unidade é kg)
const ESCALA = 1_000_000;

// Divide proporcionalmente. Os centavos que sobram do arredondamento vão para
// as maiores frações; em empate, para o menor id, para o resultado se repetir.
export function dividir(total: bigint, pesos: { id: string; peso: number }[]): Parte[] {
  const itens = pesos.map(({ id, peso }) => {
    if (!Number.isFinite(peso) || peso < 0) {
      throw new ErroValidacao('O rateio recebeu uma proporção inválida.');
    }
    return { id, peso: BigInt(Math.round(peso * ESCALA)) };
  });
  const soma = itens.reduce((acc, i) => acc + i.peso, 0n);
  if (soma === 0n) throw new ErroValidacao('Não há como ratear: a soma das proporções é zero.');

  const partes = itens.map((i) => ({
    id: i.id,
    centavos: (total * i.peso) / soma,
    resto: (total * i.peso) % soma,
  }));
  const sobra = total - partes.reduce((acc, p) => acc + p.centavos, 0n);

  [...partes]
    .sort((a, b) =>
      a.resto === b.resto ? (a.id < b.id ? -1 : 1) : a.resto > b.resto ? -1 : 1
    )
    .slice(0, Number(sobra))
    .forEach((p) => (p.centavos += 1n));

  return partes.map(({ id, centavos }) => ({ id, centavos }));
}

// informado: consumo (POR_CONSUMO) ou valor em reais (MANUAL) por animal
export function ratear(
  total: bigint,
  rateio: Rateio,
  animais: Participante[],
  informado: Record<string, unknown> = {}
): Parte[] {
  if (animais.length === 0) throw new ErroValidacao('Não há animais para ratear.');

  if (rateio === 'POR_CONSUMO' || rateio === 'MANUAL') {
    const ids = new Set(animais.map((a) => a.id));
    if (Object.keys(informado).some((id) => !ids.has(id))) {
      throw new ErroValidacao('Há valores informados para animais fora do destino escolhido.');
    }
  }

  switch (rateio) {
    case 'IGUAL':
      return dividir(total, animais.map((a) => ({ id: a.id, peso: a.quantidade })));

    case 'POR_PESO': {
      const semPeso = animais.filter((a) => !a.peso || a.peso <= 0);
      if (semPeso.length > 0) {
        const exemplos = semPeso.slice(0, 5).map((a) => a.identificacao).join(', ');
        throw new ErroValidacao(
          `${semPeso.length} animal(is) sem peso registrado (${exemplos}). Registre a pesagem ou use outro rateio.`
        );
      }
      return dividir(
        total,
        animais.map((a) => ({ id: a.id, peso: (a.peso as number) * a.quantidade }))
      );
    }

    case 'POR_CONSUMO':
      return dividir(
        total,
        animais.map((a) => ({ id: a.id, peso: Number(informado[a.id] || 0) }))
      );

    case 'MANUAL': {
      const partes = animais.map((a) => {
        const texto = String(informado[a.id] ?? '').trim() || '0';
        if (!/^\d{1,12}(\.\d{1,2})?$/.test(texto)) {
          throw new ErroValidacao(`Valor inválido para o animal ${a.identificacao}.`);
        }
        return { id: a.id, centavos: paraCentavos(texto) };
      });
      const soma = partes.reduce((acc, p) => acc + p.centavos, 0n);
      if (soma !== total) {
        throw new ErroValidacao(
          `A soma dos valores (${paraDecimal(soma)}) é diferente do total (${paraDecimal(total)}).`
        );
      }
      return partes;
    }
  }
}
