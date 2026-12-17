import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dividir, paraCentavos, paraDecimal, Participante, ratear } from './rateio';

const animal = (id: string, quantidade = 1, peso: number | null = 100): Participante => ({
  id,
  identificacao: id,
  quantidade,
  peso,
});
const soma = (partes: { centavos: bigint }[]) => partes.reduce((acc, p) => acc + p.centavos, 0n);
const valores = (partes: { id: string; centavos: bigint }[]) =>
  Object.fromEntries(partes.map((p) => [p.id, paraDecimal(p.centavos)]));

test('converte dinheiro sem perder centavos', () => {
  for (const [texto, centavos] of [['0.01', 1n], ['10', 1000n], ['10.5', 1050n], ['999999999999.99', 99999999999999n]] as const) {
    assert.equal(paraCentavos(texto), centavos);
  }
  assert.equal(paraDecimal(5n), '0.05');
  assert.equal(paraDecimal(123450n), '1234.50');
});

test('IGUAL: 100,00 entre três fecha no centavo', () => {
  const partes = ratear(10000n, 'IGUAL', [animal('c'), animal('a'), animal('b')]);
  assert.deepEqual(valores(partes), { c: '33.33', a: '33.34', b: '33.33' });
});

test('IGUAL: grupo recebe pela quantidade de cabeças', () => {
  const partes = ratear(10000n, 'IGUAL', [animal('boi'), animal('grupo', 99)]);
  assert.deepEqual(valores(partes), { boi: '1.00', grupo: '99.00' });
});

test('POR_PESO: usa peso vezes quantidade', () => {
  const partes = ratear(40000n, 'POR_PESO', [animal('a', 1, 300), animal('b', 10, 10)]);
  assert.deepEqual(valores(partes), { a: '300.00', b: '100.00' });
});

test('POR_PESO: recusa animal sem peso e diz qual', () => {
  assert.throws(() => ratear(100n, 'POR_PESO', [animal('a'), animal('b', 1, null)]), /sem peso.*\(b\)/);
});

test('POR_CONSUMO: proporcional ao informado; quem não consumiu não paga', () => {
  const partes = ratear(9000n, 'POR_CONSUMO', [animal('a'), animal('b'), animal('c')], { a: 2, b: '1' });
  assert.deepEqual(valores(partes), { a: '60.00', b: '30.00', c: '0.00' });
});

test('POR_CONSUMO: recusa consumo zerado, negativo, inválido ou de animal de fora', () => {
  const animais = [animal('a')];
  for (const informado of [{}, { a: 0 }, { a: -1 }, { a: 'x' }, { a: 1, z: 1 }]) {
    assert.throws(() => ratear(100n, 'POR_CONSUMO', animais, informado));
  }
});

test('MANUAL: aceita só se a soma bater', () => {
  const animais = [animal('a'), animal('b')];
  assert.deepEqual(valores(ratear(1000n, 'MANUAL', animais, { a: '9.99', b: '0.01' })), { a: '9.99', b: '0.01' });
  assert.throws(() => ratear(1000n, 'MANUAL', animais, { a: '9.99' }), /soma dos valores/);
  assert.throws(() => ratear(1000n, 'MANUAL', animais, { a: '-1', b: '11' }), /inválido/);
});

test('recusa rateio sem animais', () => {
  assert.throws(() => ratear(100n, 'IGUAL', []), /Não há animais/);
});

test('um centavo entre muitos vai para um só', () => {
  const partes = dividir(1n, Array.from({ length: 180 }, (_, i) => ({ id: `a${i}`, peso: 1 })));
  assert.equal(soma(partes), 1n);
  assert.equal(partes.filter((p) => p.centavos > 0n).length, 1);
});

test('a ordem dos animais não muda o resultado', () => {
  const animais = ['d', 'a', 'c', 'b', 'e', 'f', 'g'].map((id) => animal(id));
  assert.deepEqual(
    valores(ratear(10000n, 'IGUAL', animais)),
    valores(ratear(10000n, 'IGUAL', [...animais].reverse()))
  );
});

test('a soma fecha em 5 mil rateios variados, e ninguém se afasta mais de 1 centavo', () => {
  let semente = 42;
  const sorteio = () => (semente = (semente * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 5000; i++) {
    const total = BigInt(1 + Math.floor(sorteio() * 1e9));
    const pesos = Array.from({ length: 1 + Math.floor(sorteio() * 60) }, (_, n) => ({
      id: `a${n}`,
      peso: Math.round((0.1 + sorteio() * 900) * 1000) / 1000,
    }));
    const partes = dividir(total, pesos);
    assert.equal(soma(partes), total);

    const somaPesos = pesos.reduce((acc, p) => acc + p.peso, 0);
    partes.forEach((p, n) => {
      const exato = (Number(total) * pesos[n].peso) / somaPesos;
      assert.ok(Math.abs(Number(p.centavos) - exato) < 1.001);
    });
  }
});
