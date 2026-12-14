import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NIVEIS, nivel, obstaculosEmPixeis, posicoesIniciais, passoPara, passoDirecao, corrigir, apanhou,
  apanhadorDaRonda, pontoDaRonda, fimDoJogo, direcaoFugir, alvoApanhar, RAIO, PONTOS_PARA_GANHAR,
} from '../games/apanhada/logic.js';

test('há 3 sítios, com o iPad cada vez mais rápido e mais árvores', () => {
  assert.equal(NIVEIS.length, 3);
  for (let i = 1; i < NIVEIS.length; i++) {
    assert.ok(NIVEIS[i].ia > NIVEIS[i - 1].ia);
    assert.ok(NIVEIS[i].obstaculos.length > NIVEIS[i - 1].obstaculos.length);
  }
  assert.ok(NIVEIS.every((v) => v.ia < 1), 'o iPad nunca é mais rápido do que a criança');
  assert.equal(nivel(99), NIVEIS[0]);
});

test('as bolas começam longe uma da outra e fora das árvores', () => {
  for (const [L, A] of [[1180, 600], [800, 900]]) {
    const r = RAIO * Math.min(L, A);
    const [a, b] = posicoesIniciais(L, A);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > Math.min(L, A) * 0.7);
    for (const niv of NIVEIS) {
      const arv = obstaculosEmPixeis(niv, L, A);
      for (const p of [a, b]) {
        const c = corrigir(p, r, L, A, arv);
        assert.deepEqual(c, p, 'a partida não pode estar dentro de uma árvore');
      }
    }
  }
});

test('passoPara não passa do alvo e anda à velocidade certa', () => {
  assert.deepEqual(passoPara({ x: 0, y: 0 }, { x: 3, y: 4 }, 100, 1), { x: 3, y: 4 });
  const p = passoPara({ x: 0, y: 0 }, { x: 300, y: 400 }, 100, 1);
  assert.ok(Math.abs(p.x - 60) < 1e-9 && Math.abs(p.y - 80) < 1e-9);
  assert.deepEqual(passoDirecao({ x: 5, y: 5 }, { x: 0, y: 0 }, 100, 1), { x: 5, y: 5 });
  assert.deepEqual(passoDirecao({ x: 0, y: 0 }, { x: 2, y: 0 }, 50, 0.5), { x: 25, y: 0 });
});

test('corrigir mantém a bola dentro do campo e fora das árvores', () => {
  assert.deepEqual(corrigir({ x: -10, y: 900 }, 20, 500, 400, []), { x: 20, y: 380 });
  const c = corrigir({ x: 105, y: 100 }, 10, 500, 400, [{ x: 100, y: 100, r: 30 }]);
  assert.ok(Math.abs(Math.hypot(c.x - 100, c.y - 100) - 40) < 1e-9);
});

test('apanhar é as bolas tocarem-se', () => {
  assert.ok(apanhou({ x: 0, y: 0 }, { x: 19, y: 0 }, 10));
  assert.ok(!apanhou({ x: 0, y: 0 }, { x: 21, y: 0 }, 10));
});

test('quem apanha troca em cada ronda e os pontos vão para o sítio certo', () => {
  assert.deepEqual([0, 1, 2, 3].map(apanhadorDaRonda), [0, 1, 0, 1]);
  assert.equal(pontoDaRonda(0, true), 0);
  assert.equal(pontoDaRonda(0, false), 1);
  assert.equal(pontoDaRonda(1, true), 1);
  assert.equal(fimDoJogo([2, 2]), -1);
  assert.equal(fimDoJogo([PONTOS_PARA_GANHAR, 1]), 0);
  assert.equal(fimDoJogo([0, PONTOS_PARA_GANHAR]), 1);
});

test('o iPad foge para longe e não se mete no canto', () => {
  const L = 1000; const A = 600; const r = 40;
  // Apanhador à esquerda: foge para a direita.
  const d = direcaoFugir({ x: 500, y: 300 }, { x: 300, y: 300 }, r, L, A, [], 90, 0);
  assert.ok(d.x > 0.5);
  // Encostado à parede da direita com o apanhador a chegar: sai pelo lado, não fica parado.
  const d2 = direcaoFugir({ x: L - r, y: 300 }, { x: L - 250, y: 300 }, r, L, A, [], 90, 0);
  assert.ok(Math.abs(d2.y) > 0.5);
});

test('o iPad que apanha vai para onde a outra bola vai estar', () => {
  const alvo = alvoApanhar({ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 40, y: 0 }, 0.5);
  assert.deepEqual(alvo, { x: 120, y: 100 });
});
