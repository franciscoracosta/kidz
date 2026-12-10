import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUNDOS, PERGUNTAS_POR_NIVEL, novaPergunta, chaveDe, decompor, partesFala, confusoes, tresOpcoes } from '../games/mil/logic.js';

function semente(s) {
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test('3 mundos por ordem: até 10, até 100, até 1000', () => {
  assert.deepEqual(MUNDOS.map((m) => m.id), ['dez', 'cem', 'mil']);
  for (const m of MUNDOS) assert.ok(m.niveis.length >= 5, `${m.id} tem poucos níveis`);
  assert.equal(PERGUNTAS_POR_NIVEL, 5);
});

test('decompor e dizer centenas, dezenas e unidades', () => {
  assert.deepEqual(decompor(315), { c: 3, d: 1, u: 5 });
  assert.deepEqual(decompor(1000), { c: 10, d: 0, u: 0 });
  assert.equal(partesFala(315), '3 centenas, 1 dezena e 5 unidades');
  assert.equal(partesFala(40), '4 dezenas');
  assert.equal(partesFala(102), '1 centena e 2 unidades');
  assert.equal(partesFala(7), '7 unidades');
});

test('confusões trocam algarismos sem pôr zero à frente', () => {
  assert.deepEqual(confusoes(14)[0], [41]);
  assert.ok(confusoes(315)[0].includes(135));
  assert.ok(confusoes(30)[0].every((v) => v >= 10));
  assert.deepEqual(tresOpcoes(1, [[2, 0]], () => 0, { min: 1 }).length, 3);
});

test('cada pergunta tem 3 respostas diferentes, por ordem, uma certa e todas até 1000', () => {
  const rnd = semente(11);
  MUNDOS.forEach((m, mi) => m.niveis.forEach((_, ni) => {
    for (let k = 0; k < 400; k++) {
      const q = novaPergunta(mi, ni, new Set(), rnd);
      const onde = `${m.id} nível ${ni + 1}: ${JSON.stringify(q.opcoes)} (${q.resposta})`;
      assert.equal(q.opcoes.length, 3, onde);
      assert.equal(new Set(q.opcoes).size, 3, onde);
      assert.ok(q.opcoes.includes(q.resposta), onde);
      assert.deepEqual([...q.opcoes].sort((a, b) => a - b), q.opcoes, onde);
      assert.ok(q.opcoes.every((v) => Number.isInteger(v) && v >= 0 && v <= 1000), onde);
      assert.ok(q.fala && q.frase, onde);
      if (q.fila) {
        assert.ok(q.fila.every((v) => v === null || (v >= 0 && v <= 1000)), onde);
        assert.ok(!q.opcoes.some((v) => v !== q.resposta && q.fila.includes(v)), `${onde} repete um número que já se vê`);
      }
    }
  }));
});

test('os números de cada mundo não passam do limite dele', () => {
  const rnd = semente(3);
  const limites = [10, 100, 1000];
  MUNDOS.forEach((m, mi) => m.niveis.forEach((_, ni) => {
    for (let k = 0; k < 300; k++) {
      const q = novaPergunta(mi, ni, new Set(), rnd);
      assert.ok(q.resposta <= limites[mi] && q.resposta >= 0, `${m.id} ${ni}: ${q.resposta}`);
    }
  }));
});

test('as contas estão certas', () => {
  const rnd = semente(5);
  MUNDOS.forEach((m, mi) => m.niveis.forEach((_, ni) => {
    for (let k = 0; k < 200; k++) {
      const q = novaPergunta(mi, ni, new Set(), rnd);
      if (q.tipo === 'seguinte') assert.equal(q.resposta, q.n + (q.antes ? -1 : 1));
      if (q.tipo === 'saltos') assert.equal(q.resposta, q.fila[2] + q.passo);
      if (q.tipo === 'reta') assert.equal(q.resposta, q.k * q.passo);
      if (q.tipo === 'contar' || q.tipo === 'ouvir') assert.equal(q.resposta, q.n);
    }
  }));
});

test('um nível tem 5 perguntas diferentes', () => {
  const rnd = semente(9);
  MUNDOS.forEach((m, mi) => m.niveis.forEach((_, ni) => {
    const vistas = new Set();
    for (let k = 0; k < PERGUNTAS_POR_NIVEL; k++) vistas.add(chaveDe(novaPergunta(mi, ni, vistas, rnd)));
    assert.equal(vistas.size, PERGUNTAS_POR_NIVEL, `${m.id} ${ni}`);
  }));
});

test('há perguntas que passam a dezena e a centena (29 → 30, 199 → 200, 999 → 1000)', () => {
  const rnd = semente(21);
  const vistos = new Set();
  for (let k = 0; k < 2000; k++) {
    const q = novaPergunta(2, 4, new Set(), rnd);
    if (!q.antes) vistos.add(q.resposta % 100 === 0 ? (q.resposta === 1000 ? 'mil' : 'centena') : q.resposta % 10 === 0 ? 'dezena' : 'outro');
  }
  assert.ok(vistos.has('mil') && vistos.has('centena'));
});
