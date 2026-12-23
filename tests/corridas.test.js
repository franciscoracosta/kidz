import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NIVEIS, CARROS, nivel, geometria, posicao, emCurva, faltaParaCurva, fracaoCurva, novoCarro, avancar,
  iaCarrega, quemVaiAFrente, VEL_MAX, VEL_CURVA,
} from '../games/corridas/logic.js';

const DT = 1 / 60;

/** Corre um carro até chegar (ou até `max` segundos) e devolve o tempo e as derrapagens. */
function correr(decide, niv, max = 120) {
  const c = novoCarro();
  let t = 0; let derrapou = 0;
  while (!c.chegou && t < max) {
    if (avancar(c, decide(c), DT, niv) === 'derrapou') derrapou++;
    t += DT;
  }
  return { t, derrapou, chegou: c.chegou };
}

test('há um carro encarnado e um preto, e 3 corridas', () => {
  assert.deepEqual(CARROS.map((c) => c.id), ['encarnado', 'preto']);
  assert.equal(NIVEIS.length, 3);
  assert.equal(NIVEIS[0].derrapa, false, 'o passeio é só acelerar');
  assert.ok(NIVEIS[1].derrapa && NIVEIS[2].derrapa);
  assert.ok(NIVEIS[2].voltas > NIVEIS[1].voltas);
  assert.equal(nivel(42), NIVEIS[0]);
});

test('a pista cabe no campo, deitado e de pé', () => {
  for (const [L, A] of [[1100, 520], [760, 700], [800, 1180], [400, 260]]) {
    const geo = geometria(L, A);
    for (let k = 0; k < 200; k++) {
      for (const faixa of [0, 1]) {
        const p = posicao(k / 200, faixa, geo);
        assert.ok(p.x > 0 && p.x < L && p.y > 0 && p.y < A, `fora do campo em ${L}x${A}`);
      }
    }
  }
});

test('as duas faixas não se tocam e o carro anda de forma contínua', () => {
  const geo = geometria(1100, 520);
  let antes = posicao(0, 0, geo);
  for (let k = 1; k <= 400; k++) {
    const t = k / 400;
    const a = posicao(t, 0, geo);
    const b = posicao(t, 1, geo);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > geo.faixa * 0.9);
    assert.ok(Math.hypot(a.x - antes.x, a.y - antes.y) < geo.R * 0.1, 'o carro saltou');
    antes = a;
  }
});

test('começa e acaba na reta de cima, e há duas curvas', () => {
  assert.equal(emCurva(0), false);
  assert.equal(emCurva(0.5), false);
  assert.equal(emCurva(0.25), true);
  assert.equal(emCurva(0.75), true);
  let mudancas = 0;
  for (let k = 0; k < 1000; k++) if (emCurva(k / 1000) !== emCurva((k + 1) / 1000)) mudancas++;
  assert.equal(mudancas, 4);
  assert.ok(fracaoCurva() > 0.4 && fracaoCurva() < 0.7);
  assert.equal(faltaParaCurva(0.25), 0);
  assert.ok(faltaParaCurva(0) > 0);
  assert.ok(Math.abs(faltaParaCurva(0) - faltaParaCurva(0.5)) < 1e-9);
});

test('no passeio, carregar sempre chega ao fim sem derrapar', () => {
  const r = correr(() => true, NIVEIS[0]);
  assert.ok(r.chegou);
  assert.equal(r.derrapou, 0);
  assert.ok(r.t > 10 && r.t < 25, `demorou ${r.t.toFixed(1)} s`);
});

test('com curvas, carregar sempre faz derrapar; largar nas curvas não', () => {
  const sempre = correr(() => true, NIVEIS[1]);
  assert.ok(sempre.derrapou >= 3);
  const esperto = correr((c) => !emCurva(c.t) || c.v < VEL_CURVA * 0.95, NIVEIS[1]);
  assert.ok(esperto.chegou);
  assert.equal(esperto.derrapou, 0);
  assert.ok(esperto.t < sempre.t, 'quem larga nas curvas chega primeiro');
});

test('largar o botão a entrar na curva, à velocidade máxima, ainda não derrapa', () => {
  const c = novoCarro();
  c.t = 0.1; c.v = VEL_MAX;
  let ev = null;
  while (!emCurva(c.t)) avancar(c, true, DT, NIVEIS[1]);
  for (let k = 0; k < 90 && ev !== 'derrapou'; k++) ev = avancar(c, false, DT, NIVEIS[1]);
  assert.notEqual(ev, 'derrapou');
});

test('o iPad nunca derrapa e fica cada vez mais rápido', () => {
  const tempos = NIVEIS.map((v) => {
    const r = correr((c) => iaCarrega(c, v.ia), { ...v, voltas: 3 });
    assert.ok(r.chegou);
    assert.equal(r.derrapou, 0, `o iPad derrapou na corrida ${v.nome}`);
    return r.t;
  });
  assert.ok(tempos[0] > tempos[1] && tempos[1] > tempos[2]);
});

test('uma criança que joga bem ganha ao iPad em todas as corridas', () => {
  const crianca = (c) => !emCurva(c.t) || c.v < VEL_CURVA * 0.95;
  for (const v of NIVEIS) {
    const ipad = correr((c) => iaCarrega(c, v.ia), v);
    const eu = correr(crianca, v);
    assert.ok(eu.t < ipad.t, `${v.nome}: criança ${eu.t.toFixed(1)} s, iPad ${ipad.t.toFixed(1)} s`);
  }
});

test('conta as voltas e diz quem vai à frente', () => {
  const c = novoCarro();
  c.t = 0.999; c.v = VEL_MAX;
  assert.equal(avancar(c, true, 0.1, { derrapa: false, voltas: 3 }), 'volta');
  assert.equal(c.voltas, 1);
  c.t = 2.999;
  assert.equal(avancar(c, true, 0.1, { derrapa: false, voltas: 3 }), 'chegou');
  assert.equal(avancar(c, true, 0.1, { derrapa: false, voltas: 3 }), null);
  const a = novoCarro(); const b = novoCarro();
  assert.equal(quemVaiAFrente([a, b]), -1);
  b.t = 0.3;
  assert.equal(quemVaiAFrente([a, b]), 1);
});
