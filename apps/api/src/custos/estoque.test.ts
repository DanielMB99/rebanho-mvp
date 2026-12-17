import { test } from 'node:test';
import assert from 'node:assert/strict';
import { custoDaBaixa, deMilesimos, formatarQuantidade, lerQuantidade, lerQuantidadePositiva, retirar, Saldo, somar } from './estoque';

test('lê e escreve quantidades com até três casas', () => {
  assert.equal(lerQuantidade('12.5'), 12500n);
  assert.equal(lerQuantidade(0.001), 1n);
  assert.equal(lerQuantidade(''), 0n);
  assert.equal(deMilesimos(12005n), '12.005');
  assert.equal(formatarQuantidade(1500500n), '1.500,5');
  for (const ruim of ['-1', '1.2345', 'abc', '1e3', '1,5']) assert.throws(() => lerQuantidade(ruim));
  assert.throws(() => lerQuantidadePositiva('0'));
});

test('duas compras com preços diferentes: baixa pelo custo médio', () => {
  // 100 kg a 2,00 + 300 kg a 3,00 = 1.100,00 por 400 kg = 2,75
  const saldo = somar({ milesimos: 100000n, centavos: 20000n }, { milesimos: 300000n, centavos: 90000n });
  assert.equal(custoDaBaixa(saldo, 200000n), 55000n);
});

test('baixas sucessivas até zerar somam o valor da compra', () => {
  let saldo: Saldo = { milesimos: 3000n, centavos: 1000n };
  let total = 0n;
  for (let i = 0; i < 3; i++) {
    const centavos = custoDaBaixa(saldo, 1000n);
    saldo = retirar(saldo, { milesimos: 1000n, centavos });
    total += centavos;
  }
  assert.equal(total, 1000n);
  assert.deepEqual(saldo, { milesimos: 0n, centavos: 0n });
});

test('baixa maior que o estoque é recusada', () => {
  assert.throws(() => custoDaBaixa({ milesimos: 1000n, centavos: 100n }, 1001n), /insuficiente/);
  assert.throws(() => custoDaBaixa({ milesimos: 0n, centavos: 0n }, 1n), /insuficiente/);
});

test('retirar não deixa saldo negativo', () => {
  const saldo = { milesimos: 1000n, centavos: 100n };
  assert.throws(() => retirar(saldo, { milesimos: 2000n, centavos: 0n }), /negativo/);
  assert.throws(() => retirar(saldo, { milesimos: 0n, centavos: 101n }), /negativo/);
});
