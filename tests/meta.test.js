import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORREDORES, NIVEIS, NIVEIS_DOIS, nivel, novoCorredor, toque, saltar, avancar, iaPasso, alturaSalto,
  gerarObstaculos, toquesPorSegundo, camara, projetar, ATRAS, MEIA_PISTA, SALTO_TEMPO, VEL_MAX,
} from '../games/meta/logic.js';

const DT = 1 / 60;

/** Corre com `porSegundo` toques por segundo; salta (ou não) antes de cada obstáculo. */
function correr(niv, porSegundo, { salta = true, max = 300 } = {}) {
  const c = novoCorredor();
  let t = 0; let proximoToque = 0; let tropecou = 0;
  while (!c.chegou && t < max) {
    if (t >= proximoToque) { toque(c); proximoToque += 1 / porSegundo; }
    const o = niv.obstaculos.find((x) => x.pos > c.pos);
    if (salta && o && o.pos - c.pos < c.v * SALTO_TEMPO * 0.5) saltar(c);
    if (avancar(c, DT, niv) === 'tropecou') tropecou++;
    t += DT;
  }
  return { t, tropecou, chegou: c.chegou };
}

function rival(niv) {
  const c = novoCorredor();
  let t = 0; let tropecou = 0;
  while (!c.chegou && t < 300) {
    iaPasso(c, DT, niv);
    if (avancar(c, DT, niv) === 'tropecou') tropecou++;
    t += DT;
  }
  return { t, tropecou };
}

test('o Tó e a Bia, 9 níveis e 3 corridas a dois', () => {
  assert.deepEqual(CORREDORES.map((c) => c.nome), ['Tó', 'Bia']);
  assert.equal(NIVEIS.length, 9);
  assert.equal(NIVEIS_DOIS.length, 3);
  assert.ok(NIVEIS.slice(0, 3).every((v) => !v.obstaculos.length && !v.rival), '1-3 é só correr');
  assert.ok(NIVEIS.slice(3, 6).every((v) => v.obstaculos.length && !v.rival), '4-6 tem saltos');
  assert.ok(NIVEIS.slice(6).every((v) => v.rival), '7-9 tem um amigo a correr');
  assert.equal(nivel(99), NIVEIS[0]);
  for (const v of [...NIVEIS, ...NIVEIS_DOIS]) assert.ok(v.dist >= 50 && /^(o|a) /.test(v.nome));
});

test('os obstáculos ficam dentro da pista, por ordem e afastados', () => {
  for (const v of [...NIVEIS, ...NIVEIS_DOIS]) {
    let antes = 0;
    for (const o of v.obstaculos) {
      assert.ok(o.pos >= 18 && o.pos <= v.dist - 12, `obstáculo fora do sítio no nível ${v.n}`);
      assert.ok(o.pos - antes >= 8, 'obstáculos demasiado juntos');
      antes = o.pos;
    }
  }
  assert.deepEqual(gerarObstaculos(100, 0), []);
});

test('sem tocar não se sai do sítio; cada toque dá velocidade até ao máximo', () => {
  const c = novoCorredor();
  for (let k = 0; k < 120; k++) avancar(c, DT, NIVEIS[0]);
  assert.equal(c.pos, 0);
  for (let k = 0; k < 50; k++) toque(c);
  assert.equal(c.v, VEL_MAX);
  for (let k = 0; k < 600; k++) avancar(c, DT, NIVEIS[2]);
  assert.equal(c.v, 0, 'sem toques acaba por parar');
});

test('o 1.º nível faz-se a tocar devagar (2 toques por segundo) em menos de 30 s', () => {
  const r = correr(NIVEIS[0], 2);
  assert.ok(r.chegou && r.t < 30, `demorou ${r.t.toFixed(1)} s`);
});

test('tropeçar não obriga a voltar atrás: só se perde tempo', () => {
  const niv = NIVEIS[3];
  const sem = correr(niv, 4, { salta: false });
  const com = correr(niv, 4);
  assert.ok(sem.chegou, 'chega mesmo sem saltar');
  assert.equal(sem.tropecou, niv.obstaculos.length);
  assert.equal(com.tropecou, 0, 'a saltar na altura certa não tropeça');
  assert.ok(sem.t > com.t + 2);
});

test('no ar não se tropeça e o salto sobe e desce', () => {
  const c = novoCorredor();
  assert.equal(alturaSalto(c), 0);
  assert.ok(saltar(c));
  assert.equal(saltar(c), false, 'não salta no ar');
  avancar(c, SALTO_TEMPO / 2, NIVEIS[0]);
  assert.ok(alturaSalto(c) > 0.95);
  avancar(c, SALTO_TEMPO, NIVEIS[0]);
  assert.equal(alturaSalto(c), 0);
});

test('o amigo salta sozinho e dá para lhe ganhar a tocar 4 vezes por segundo', () => {
  for (const niv of NIVEIS.filter((v) => v.rival)) {
    const r = rival(niv);
    assert.equal(r.tropecou, 0, `o amigo tropeçou no nível ${niv.n}`);
    const eu = correr(niv, 4);
    assert.ok(eu.t < r.t, `nível ${niv.n}: eu ${eu.t.toFixed(1)} s, amigo ${r.t.toFixed(1)} s`);
    const devagar = correr(niv, 2);
    assert.ok(devagar.t > r.t, `nível ${niv.n}: a tocar devagar ganha-se sem esforço`);
    assert.ok(toquesPorSegundo(niv.rival) < 4.5);
  }
});

test('a câmara: os pés do menino a 86% da altura e a pista cabe na largura', () => {
  for (const [L, A] of [[1150, 560], [790, 840], [400, 300]]) {
    const cam = camara(L, A);
    const pes = projetar(cam, 0, ATRAS);
    assert.ok(Math.abs(pes.y - A * 0.86) < 1);
    const borda = projetar(cam, MEIA_PISTA, ATRAS);
    assert.ok(borda.x < L * 0.95, `pista larga demais em ${L}x${A}`);
    assert.ok(projetar(cam, 0, 300).y > cam.hz && projetar(cam, 0, 300).y < cam.hz + 10, 'ao longe fica no horizonte');
    assert.equal(projetar(cam, 0, -1), null);
  }
});
