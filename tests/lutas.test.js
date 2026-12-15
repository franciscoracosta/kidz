import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  novaLuta, bater, defender, passo, apanharParafuso, decidirIpad, podeBater,
  GOLPES, ENERGIA_MAX, ESCUDO_MS, TONTO_MS, ADVERSARIOS, roboValido, nivelDesbloqueado, ROBO_INICIAL,
} from '../games/lutas/logic.js';

test('um soco tira 1 parafuso depois de preparar o braço', () => {
  const l = novaLuta([12, 8]);
  assert.ok(bater(l, 0, 'soco', 0));
  assert.deepEqual(passo(l, GOLPES.soco.preparar - 1), []);
  const ev = passo(l, GOLPES.soco.preparar);
  assert.equal(ev[0].tipo, 'golpe');
  assert.equal(l.robos[1].vida, 7);
  assert.equal(l.robos[0].energia, 1, 'bater dá energia');
  assert.equal(ev[0].parafusos, 2);
});

test('não se pode bater outra vez logo a seguir', () => {
  const l = novaLuta();
  bater(l, 0, 'soco', 0);
  assert.equal(bater(l, 0, 'soco', 10), false);
  passo(l, GOLPES.soco.preparar);
  assert.equal(podeBater(l, 0, 'soco', GOLPES.soco.preparar + 1), false);
  assert.equal(podeBater(l, 0, 'soco', GOLPES.soco.preparar + GOLPES.soco.descanso), true);
});

test('o escudo pára o soco e quem bateu fica tonto', () => {
  const l = novaLuta();
  bater(l, 0, 'soco', 0);
  assert.ok(defender(l, 1, 100));
  const [ev] = passo(l, GOLPES.soco.preparar);
  assert.equal(ev.tipo, 'defendido');
  assert.equal(l.robos[1].vida, 12);
  assert.equal(l.robos[0].acao, 'tonto');
  passo(l, GOLPES.soco.preparar + TONTO_MS);
  assert.equal(l.robos[0].acao, 'parado');
});

test('o escudo acaba e depois tem de descansar', () => {
  const l = novaLuta();
  defender(l, 1, 0);
  passo(l, ESCUDO_MS);
  assert.equal(l.robos[1].acao, 'parado');
  assert.equal(defender(l, 1, ESCUDO_MS + 1), false);
});

test('o super soco só com energia cheia, tira 3 e fura o escudo com 1', () => {
  const l = novaLuta();
  assert.equal(bater(l, 0, 'super', 0), false);
  for (let i = 0; i < ENERGIA_MAX + 2; i++) apanharParafuso(l, 0);
  assert.equal(l.robos[0].energia, ENERGIA_MAX);
  assert.ok(bater(l, 0, 'super', 0));
  assert.equal(l.robos[0].energia, 0);
  passo(l, GOLPES.super.preparar);
  assert.equal(l.robos[1].vida, 9);

  const l2 = novaLuta();
  for (let i = 0; i < ENERGIA_MAX; i++) apanharParafuso(l2, 0);
  bater(l2, 0, 'super', 0);
  defender(l2, 1, 10);
  passo(l2, GOLPES.super.preparar);
  assert.equal(l2.robos[1].vida, 11);
});

test('levar um soco interrompe o soco do outro', () => {
  const l = novaLuta();
  bater(l, 0, 'soco', 0);
  bater(l, 1, 'soco', 200);
  passo(l, GOLPES.soco.preparar);
  assert.equal(l.robos[1].acao, 'levou');
  passo(l, 200 + GOLPES.soco.preparar);
  assert.equal(l.robos[0].vida, 12);
});

test('quando acabam os parafusos é K.O.', () => {
  const l = novaLuta([12, 1]);
  bater(l, 0, 'soco', 0);
  const ev = passo(l, 1000);
  assert.deepEqual(ev.at(-1), { tipo: 'ko', vencedor: 0 });
  assert.ok(l.acabou);
  assert.equal(bater(l, 1, 'soco', 2000), false);
});

test('o iPad põe o escudo quando vê o soco a tempo, e bate ao seu ritmo', () => {
  const adv = { reacao: 200, escudo: 1, ritmo: 1000 };
  const l = novaLuta();
  const mem = {};
  assert.equal(decidirIpad(l, 1, 0, adv, mem, () => 0.5), null);
  bater(l, 0, 'soco', 100);
  assert.equal(decidirIpad(l, 1, 250, adv, mem, () => 0.5), null, 'ainda não viu');
  assert.equal(decidirIpad(l, 1, 300, adv, mem, () => 0.5), 'escudo');
  const l2 = novaLuta();
  const mem2 = {};
  decidirIpad(l2, 1, 0, adv, mem2, () => 0.5);
  assert.equal(decidirIpad(l2, 1, 1000, adv, mem2, () => 0.5), 'soco');
});

test('os primeiros robôs ensinam um botão de cada vez e não se defendem', () => {
  assert.deepEqual(ADVERSARIOS[0].botoes, ['soco']);
  assert.equal(ADVERSARIOS[0].ritmo, null, 'o robô de treino não bate');
  assert.ok(ADVERSARIOS[1].botoes.includes('escudo') && !ADVERSARIOS[1].botoes.includes('super'));
  assert.ok(ADVERSARIOS[2].botoes.includes('super'));
  for (let i = 0; i < 3; i++) assert.ok(ADVERSARIOS[i].reacao > 10000);
  for (let i = 1; i < ADVERSARIOS.length; i++) {
    assert.ok(ADVERSARIOS[i].vida >= ADVERSARIOS[i - 1].vida);
    if (i > 1) assert.ok(ADVERSARIOS[i].ritmo < ADVERSARIOS[i - 1].ritmo);
  }
});

test('o robô de treino nunca bate', () => {
  const l = novaLuta([12, 5]);
  const mem = {};
  for (let t = 0; t < 20000; t += 100) assert.equal(decidirIpad(l, 1, t, ADVERSARIOS[0], mem, () => 0.5), null);
});

test('um robô lento demora mais a preparar o soco', () => {
  const l = novaLuta([12, 12], [1, 2.5]);
  bater(l, 1, 'soco', 0);
  assert.deepEqual(passo(l, GOLPES.soco.preparar), []);
  assert.equal(passo(l, GOLPES.soco.preparar * 2.5)[0].tipo, 'golpe');
});

test('robô guardado estragado volta ao inicial e o nível fica dentro dos limites', () => {
  assert.deepEqual(roboValido(null), ROBO_INICIAL);
  assert.deepEqual(roboValido({ cor: 'azul', braco: 'xpto' }), { ...ROBO_INICIAL, cor: 'azul' });
  assert.equal(nivelDesbloqueado('abc'), 0);
  assert.equal(nivelDesbloqueado(99), ADVERSARIOS.length - 1);
});

test('os robôs que defendem conseguem ver o soco a tempo', () => {
  for (const a of ADVERSARIOS) {
    if (a.escudo > 0) assert.ok(a.reacao < GOLPES.soco.preparar, `${a.nome} nunca chegava a tempo`);
  }
});
