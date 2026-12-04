import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMAS, opcoes, novaPergunta, ordemPartilha, PERGUNTAS_POR_NIVEL } from '../games/contas/logic.js';

function semente(s) {
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test('5 temas pela ordem pedida, com vários níveis cada', () => {
  assert.deepEqual(TEMAS.map((t) => t.id), ['somar', 'subtrair', 'multiplicar', 'dividir', 'percentagens']);
  for (const t of TEMAS) assert.ok(t.niveis.length >= 4, `${t.id} tem poucos níveis`);
  assert.equal(PERGUNTAS_POR_NIVEL, 5);
});

test('as respostas para escolher são 3, diferentes, por ordem, e uma é a certa', () => {
  const rnd = semente(7);
  TEMAS.forEach((t, ti) => t.niveis.forEach((_, ni) => {
    for (let k = 0; k < 300; k++) {
      const q = novaPergunta(ti, ni, new Set(), rnd);
      assert.equal(q.opcoes.length, 3, `${t.id} ${ni}`);
      assert.equal(new Set(q.opcoes).size, 3, `${t.id} ${ni} ${q.opcoes}`);
      assert.ok(q.opcoes.includes(q.resposta));
      assert.deepEqual([...q.opcoes].sort((a, b) => a - b), q.opcoes);
      assert.ok(q.opcoes.every((v) => Number.isInteger(v) && v >= 0));
      assert.ok(Number.isInteger(q.resposta));
      assert.ok(q.fala && q.frase && q.eq.includes('?'));
    }
  }));
});

test('a resposta certa não fica sempre no meio', () => {
  const rnd = semente(3);
  const sitios = new Set();
  for (let k = 0; k < 100; k++) sitios.add(opcoes(5, {}, rnd).indexOf(5));
  assert.deepEqual([...sitios].sort(), [0, 1, 2]);
});

test('os níveis vão ficando mais difíceis e as contas estão certas', () => {
  const rnd = semente(11);
  const todas = (t, n) => Array.from({ length: 400 }, () => novaPergunta(t, n, new Set(), rnd));
  for (const q of todas(0, 0)) assert.ok(q.a + q.b <= 5 && q.resposta === q.a + q.b);
  for (const q of todas(0, 1)) assert.ok(q.resposta <= 10);
  for (const q of todas(0, 2)) assert.ok(q.resposta >= 11 && q.resposta <= 20 && q.a <= 10 && q.b <= 10);
  for (const q of todas(0, 3)) assert.ok((q.a % 10) + (q.b % 10) <= 9 && q.a >= 10 && q.b >= 10, 'dezenas sem transporte');
  for (const q of todas(1, 0)) assert.ok(q.a <= 5 && q.resposta >= 1 && q.resposta === q.a - q.b);
  for (const q of todas(1, 2)) assert.ok(q.a >= 11 && q.a <= 20 && q.b <= 10 && q.resposta >= 1);
  for (const q of todas(1, 3)) assert.ok(q.b % 10 <= q.a % 10 && q.b >= 10 && q.resposta >= 1, 'sem empréstimo');
  for (const q of todas(2, 4)) assert.ok(q.b === 10 && q.resposta === q.a * 10);
  for (let n = 0; n < 5; n++) for (const q of todas(2, n)) assert.ok(q.resposta === q.a * q.b && q.resposta <= 90);
  for (let n = 0; n < 4; n++) for (const q of todas(3, n)) assert.ok(q.a % q.b === 0 && q.resposta === q.a / q.b && q.resposta >= 1);
  for (const q of todas(3, 0)) assert.equal(q.b, 2);
  for (const q of todas(4, 0)) assert.ok([50, 100].includes(q.resposta));
  for (const q of todas(4, 1)) assert.ok([25, 50, 75, 100].includes(q.resposta));
  for (const q of todas(4, 2)) assert.ok(q.resposta % 10 === 0 && q.resposta >= 10 && q.resposta <= 100);
  for (const q of todas(4, 3)) assert.ok(q.resposta % 5 === 0 && q.resposta < 100);
  for (const q of todas(4, 4)) assert.ok(q.resposta === (q.n * q.p) / 100 && q.n % q.partes === 0);
});

test('não repete a mesma conta seguida no mesmo nível', () => {
  const vistas = new Set();
  const rnd = semente(5);
  for (let k = 0; k < 5; k++) {
    const q = novaPergunta(0, 1, vistas, rnd);
    const c = q.eq.join(' ');
    assert.ok(!vistas.has(c));
    vistas.add(c);
  }
});

test('partilhar dá um a cada prato, à vez', () => {
  assert.deepEqual(ordemPartilha(7, 3), [0, 1, 2, 0, 1, 2, 0]);
});
