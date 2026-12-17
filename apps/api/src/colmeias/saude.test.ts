import assert from 'node:assert/strict';
import test from 'node:test';
import { alertasDaColmeia, estadoDaRainha } from './saude';

const rainha = { inicio: '2026-06-01' };
const boa = {
  data: '2026-12-01',
  rainha: 'VISTA',
  saudeRainha: 'SAUDAVEL',
  postura: 'BOA',
  saudeColmeia: 'SAUDAVEL',
  forca: 'FORTE',
  reservas: 'ADEQUADA',
  problemas: [],
  proximaRevisao: '2026-12-20',
};

test('colmeia em ordem não tem alertas', () => {
  assert.deepEqual(alertasDaColmeia(rainha, boa, '2026-12-20'), []);
});

test('revisão atrasa só depois do dia marcado', () => {
  assert.deepEqual(alertasDaColmeia(rainha, boa, '2026-12-21'), ['Revisão atrasada']);
});

test('sem rainha e sem revisão', () => {
  assert.equal(estadoDaRainha(null, boa), 'SEM_RAINHA');
  assert.deepEqual(alertasDaColmeia(null, null, '2026-12-01'), ['Sem rainha', 'Nunca revisada']);
});

test('a saúde da rainha antiga não passa para a nova', () => {
  const ruim = { ...boa, saudeRainha: 'DOENTE', postura: 'AUSENTE' };
  assert.equal(estadoDaRainha(rainha, ruim), 'DOENTE');
  const nova = { inicio: '2026-12-02' };
  assert.equal(estadoDaRainha(nova, ruim), 'NAO_AVALIADA');
  assert.deepEqual(alertasDaColmeia(nova, ruim, '2026-12-10'), []);
});

test('saúde da rainha e da colmeia são independentes', () => {
  const doente = { ...boa, saudeColmeia: 'DOENTE', problemas: ['VARROA'], forca: 'FRACA' };
  assert.deepEqual(alertasDaColmeia(rainha, doente, '2026-12-10'), [
    'Colmeia doente',
    'Pragas ou doenças',
    'Colônia fraca',
  ]);
});
