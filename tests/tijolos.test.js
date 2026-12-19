import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PECAS, NIVEIS, LIVRE, lerPlanta, grelhaVazia, ondeCai, por, tirar, encaixe,
  sombrasProntas, proximaSombra, contarFaltam, tiposDaPlanta, proximoNivel,
} from '../games/tijolos/logic.js';

test('lerPlanta conta de baixo para cima e junta as peças grandes', () => {
  const p = lerPlanta(['.LR.', '[]Pb', 'bJPb']);
  assert.equal(p.w, 4);
  assert.equal(p.h, 3);
  const porta = p.slots.find((s) => s.tipo === 'porta');
  assert.deepEqual([porta.x, porta.y, porta.w, porta.h], [2, 0, 1, 2]);
  const tijolo = p.slots.find((s) => s.tipo === 'tijolo');
  assert.deepEqual([tijolo.x, tijolo.y], [0, 1]);
  assert.equal(p.slots.length, 8);
});

test('lerPlanta recusa peças partidas ou letras estranhas', () => {
  assert.throws(() => lerPlanta(['[.']));
  assert.throws(() => lerPlanta(['P']));
  assert.throws(() => lerPlanta(['x']));
  assert.throws(() => lerPlanta([']b']));
});

test('as peças caem até ao chão ou até outra peça', () => {
  const g = grelhaVazia(4, 3);
  assert.equal(ondeCai(g, 0, 2, 1), 0);
  por(g, 1, 0, 0, 2, 1);
  assert.equal(ondeCai(g, 1, 2, 1), 1, 'um tijolo por cima de meio tijolo fica em cima');
  assert.equal(ondeCai(g, 2, 2, 1), 0);
  assert.equal(ondeCai(g, 3, 2, 1), null, 'fora da grelha');
  assert.equal(ondeCai(g, 0, 1, 3), null, 'não cabe por baixo do teto');
  tirar(g, 1);
  assert.equal(ondeCai(g, 0, 2, 1), 0);
});

test('há 8 níveis de casas e castelos, cada um com mais peças', () => {
  assert.equal(NIVEIS.length, 8);
  let antes = 0;
  const temas = new Set();
  for (const nv of NIVEIS) {
    const p = lerPlanta(nv.planta);
    assert.ok(nv.nome && nv.fala);
    temas.add(nv.tema);
    assert.ok(p.slots.length > antes, `${nv.nome} devia ter mais peças`);
    antes = p.slots.length;
    assert.ok(p.w <= 12 && p.h <= 8, `${nv.nome} é grande demais para o ecrã`);
  }
  assert.deepEqual([...temas].sort(), ['casa', 'castelo']);
  assert.equal(lerPlanta(NIVEIS[0].planta).slots.length, 5);
});

test('cada planta dá para construir de baixo para cima, peça a peça', () => {
  for (const nv of NIVEIS) {
    const planta = lerPlanta(nv.planta);
    const g = grelhaVazia(planta.w, planta.h);
    const postas = new Set();
    const livre = (s) => !postas.has(s.id);
    for (let i = 0; i < planta.slots.length; i++) {
      const s = proximaSombra(planta, g, livre);
      assert.ok(s, `${nv.nome}: fica presa com ${postas.size} peças`);
      const e = encaixe(planta, g, s.tipo, s.x, livre);
      assert.ok(e, `${nv.nome}: a peça ${s.tipo} não encaixa na sua sombra`);
      por(g, s.id, e.x, e.y, s.w, s.h);
      postas.add(e.slot.id);
    }
    assert.equal(postas.size, planta.slots.length);
    assert.equal(sombrasProntas(planta, g, livre).length, 0);
  }
});

test('a peça errada ou no sítio errado não encaixa; ao lado encaixa', () => {
  const planta = lerPlanta(NIVEIS[0].planta); // LR / Pb / Pb
  const g = grelhaVazia(planta.w, planta.h);
  const livre = () => true;
  assert.equal(encaixe(planta, g, 'telhaE', 0, livre), null, 'o telhado não cai no chão');
  assert.equal(encaixe(planta, g, 'janela', 0, livre), null, 'não há janela nesta casa');
  const e = encaixe(planta, g, 'porta', 1, livre);
  assert.ok(e, 'largada uma casa ao lado, a porta ainda encaixa');
  assert.equal(e.x, 0);
});

test('contar o que falta e os tipos da planta', () => {
  const planta = lerPlanta(NIVEIS[1].planta);
  const faltam = contarFaltam(planta, () => true);
  assert.equal(faltam.telha, 2);
  assert.equal(faltam.porta, 1);
  assert.deepEqual(tiposDaPlanta(planta), ['tijolo', 'meio', 'porta', 'janela', 'telhaE', 'telha', 'telhaD']);
  for (const t of tiposDaPlanta(planta)) assert.ok(PECAS[t]);
});

test('próximo nível e grelha livre', () => {
  assert.equal(proximoNivel([], 8), 0);
  assert.equal(proximoNivel([0, 1], 8), 2);
  assert.equal(proximoNivel([0, 1, 2, 3, 4, 5, 6, 7], 8), 7);
  assert.ok(LIVRE.w >= 10 && LIVRE.h >= 8);
});
