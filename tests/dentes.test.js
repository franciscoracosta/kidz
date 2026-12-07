import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sitios, NIVEIS, montarNivel, montes, largar, proximoNivel, TIPOS, LARGURA, ALTURA } from '../games/dentes/logic.js';

const conta = (lista, tipo) => lista.filter((s) => s.tipo === tipo).length;

test('dentes de leite: 20 (8 incisivos, 4 caninos, 8 molares, nenhum pré-molar)', () => {
  const l = sitios('leite');
  assert.equal(l.length, 20);
  assert.equal(conta(l, 'incisivo'), 8);
  assert.equal(conta(l, 'canino'), 4);
  assert.equal(conta(l, 'molar'), 8);
  assert.equal(conta(l, 'premolar'), 0);
});

test('dentes de crescido: 32 (8 incisivos, 4 caninos, 8 pré-molares, 12 molares)', () => {
  const l = sitios('adulto');
  assert.equal(l.length, 32);
  assert.deepEqual(['incisivo', 'canino', 'premolar', 'molar'].map((t) => conta(l, t)), [8, 4, 8, 12]);
});

test('os sítios ficam dentro da boca, com ids únicos, e não se tapam uns aos outros', () => {
  for (const d of ['leite', 'adulto']) {
    const l = sitios(d);
    assert.equal(new Set(l.map((s) => s.id)).size, l.length);
    for (const s of l) {
      assert.ok(s.x > 40 && s.x < LARGURA - 40 && s.y > 40 && s.y < ALTURA - 40, `${d} ${s.id} fora da boca`);
      assert.ok(TIPOS[s.tipo]);
    }
    for (let i = 0; i < l.length; i++) {
      for (let j = i + 1; j < l.length; j++) {
        const dist = Math.hypot(l[i].x - l[j].x, l[i].y - l[j].y);
        assert.ok(dist > (Math.min(l[i].w, l[j].w)) * 0.8, `${d}: ${l[i].id} e ${l[j].id} muito juntos`);
      }
    }
  }
});

test('os incisivos ficam à frente (ao meio) e os molares atrás', () => {
  const l = sitios('adulto');
  const inc = l.find((s) => s.id === 'cima-d-0');
  const mol = l.find((s) => s.id === 'cima-d-7');
  assert.ok(Math.abs(inc.x - LARGURA / 2) < 40);
  assert.ok(inc.y < mol.y);
  assert.ok(mol.x > inc.x + 150);
});

test('cada nível tem dentes para pôr e os montes somam o total', () => {
  NIVEIS.forEach((nv, i) => {
    const l = montarNivel(i);
    const vazios = l.filter((s) => s.vazio).length;
    assert.ok(vazios >= 4, `nível ${i + 1}`);
    assert.equal(montes(l).reduce((a, m) => a + m.n, 0), vazios);
    assert.ok(nv.fala && nv.titulo);
  });
  assert.equal(montarNivel(0).filter((s) => s.vazio).length, 4);
  assert.equal(montarNivel(4).filter((s) => s.vazio).length, 20);
  assert.equal(montarNivel(NIVEIS.length - 1).filter((s) => s.vazio).length, 32);
});

test('largar: sítio certo, sítio errado e longe da boca', () => {
  const l = montarNivel(4); // todos os de leite vazios
  const can = l.find((s) => s.tipo === 'canino');
  assert.deepEqual(largar(l, 'canino', { x: can.x, y: can.y }), { sitio: can, certo: true });
  const r = largar(l, 'molar', { x: can.x, y: can.y });
  assert.equal(r.certo, false);
  assert.equal(r.sitio, can);
  assert.equal(largar(l, 'molar', { x: 300, y: 300 }), null);
});

test('largar perdoa um dedo pouco preciso entre dois sítios', () => {
  const l = montarNivel(4);
  const a = l.find((s) => s.id === 'cima-d-1'); // incisivo lateral
  const b = l.find((s) => s.id === 'cima-d-2'); // canino ao lado
  const meio = { x: (a.x * 0.45 + b.x * 0.55), y: (a.y * 0.45 + b.y * 0.55) };
  assert.equal(largar(l, 'incisivo', meio).sitio, a);
});

test('largar ignora sítios já cheios', () => {
  const l = montarNivel(1).map((s) => ({ ...s }));
  const can = l.find((s) => s.vazio && s.tipo === 'canino');
  const outros = l.filter((s) => s !== can && s.vazio);
  assert.equal(largar(outros, 'canino', { x: can.x, y: can.y }), null);
});

test('próximo nível', () => {
  assert.equal(proximoNivel([]), 0);
  assert.equal(proximoNivel([0, 1]), 2);
  assert.equal(proximoNivel(NIVEIS.map((_, i) => i)), NIVEIS.length - 1);
});
