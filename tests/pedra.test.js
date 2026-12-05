import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OPCOES, vencedor, frase, escolhaDoIpad, fimDoJogo, DESENHO } from '../games/pedra/logic.js';

test('pedra ganha à tesoura, tesoura ao papel, papel à pedra', () => {
  assert.equal(vencedor('pedra', 'tesoura'), 1);
  assert.equal(vencedor('tesoura', 'papel'), 1);
  assert.equal(vencedor('papel', 'pedra'), 1);
  assert.equal(vencedor('tesoura', 'pedra'), 2);
  assert.equal(vencedor('papel', 'tesoura'), 2);
  assert.equal(vencedor('pedra', 'papel'), 2);
});

test('escolhas iguais dão empate', () => {
  for (const o of OPCOES) assert.equal(vencedor(o, o), 0);
});

test('cada escolha ganha a uma, perde com uma e empata com uma', () => {
  for (const a of OPCOES) {
    const r = OPCOES.map((b) => vencedor(a, b)).sort();
    assert.deepEqual(r, [0, 1, 2]);
  }
});

test('a frase explica quem ganhou, seja qual for a ordem', () => {
  assert.equal(frase('pedra', 'tesoura'), 'A pedra parte a tesoura!');
  assert.equal(frase('tesoura', 'pedra'), 'A pedra parte a tesoura!');
  assert.equal(frase('papel', 'tesoura'), 'A tesoura corta o papel!');
  assert.equal(frase('pedra', 'papel'), 'O papel embrulha a pedra!');
  assert.match(frase('papel', 'papel'), /Empate/);
});

test('o iPad escolhe sempre uma opção válida e usa as três', () => {
  assert.equal(escolhaDoIpad(() => 0), 'pedra');
  assert.equal(escolhaDoIpad(() => 0.5), 'papel');
  assert.equal(escolhaDoIpad(() => 0.9999), 'tesoura');
  assert.equal(escolhaDoIpad(() => 1), 'tesoura');
  const vistas = new Set(Array.from({ length: 300 }, () => escolhaDoIpad()));
  assert.equal(vistas.size, 3);
});

test('o jogo acaba quando alguém chega a 3 pontos', () => {
  assert.equal(fimDoJogo([2, 2]), -1);
  assert.equal(fimDoJogo([3, 1]), 0);
  assert.equal(fimDoJogo([1, 3]), 1);
});

test('há desenho para cada opção', () => {
  for (const o of OPCOES) assert.ok(DESENHO[o]);
});

test('escolha inválida dá erro', () => {
  assert.throws(() => vencedor('pedra', 'lagarto'));
});
