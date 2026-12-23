import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MOVEIS, BLOCOS, CENAS, NIVEIS, montarCena, melhorVariante, posicaoEspreitar, posicaoSair,
  temperatura, surpresa, escolherAoCalhas, estrelasDaRonda, sitiosParaApagar,
} from '../games/escondidas/logic.js';
import { MOVEL, FUNDO, PERSONAGEM } from '../games/escondidas/desenhos.js';

const sobrepoe = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('cada móvel tem desenho, frase e sítio para espreitar', () => {
  for (const [id, m] of Object.entries(MOVEIS)) {
    assert.ok(MOVEL[id], `falta o desenho de ${id}`);
    assert.match(MOVEL[id], new RegExp(`viewBox="0 0 ${m.w} ${m.h}"`), `viewBox de ${id} não bate com o tamanho`);
    assert.match(m.onde, /^(atrás|dentro|debaixo) d/);
    assert.ok(m.espreita.s > 0 && m.espreita.s <= 1);
  }
  for (const tipo of Object.keys(BLOCOS)) assert.ok(FUNDO[tipo], `falta o fundo de ${tipo}`);
  assert.ok(PERSONAGEM.to && PERSONAGEM.bia);
});

test('os móveis cabem nos blocos e não se tapam uns aos outros', () => {
  for (const [tipo, b] of Object.entries(BLOCOS)) {
    const caixas = b.moveis.map(([id, x, y]) => ({ id, x, y, w: MOVEIS[id].w, h: MOVEIS[id].h }));
    for (const c of caixas) {
      assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= b.w && c.y + c.h <= b.h, `${c.id} sai do bloco ${tipo}`);
    }
    for (let i = 0; i < caixas.length; i++) {
      for (let j = i + 1; j < caixas.length; j++) {
        assert.ok(!sobrepoe(caixas[i], caixas[j]), `${caixas[i].id} e ${caixas[j].id} sobrepõem-se em ${tipo}`);
      }
    }
  }
});

test('as cenas têm o número de esconderijos certo, sem repetidos', () => {
  assert.equal(montarCena('sala').sitios.length, 6);
  assert.equal(montarCena('casa').sitios.length, 11);
  for (let v = 0; v < CENAS.jardim.length; v++) {
    const c = montarCena('jardim', v);
    assert.equal(c.sitios.length, 15);
    assert.equal(new Set(c.sitios.map((s) => s.id)).size, 15);
    for (const s of c.sitios) assert.ok(s.x + s.w <= c.W && s.y + s.h <= c.H);
  }
});

test('a casa com jardim fica com o jardim ao lado deitado e por baixo de pé', () => {
  assert.equal(melhorVariante('jardim', 1100, 560), 0);
  assert.equal(melhorVariante('jardim', 780, 900), 1);
  assert.equal(melhorVariante('sala', 780, 900), 0);
});

test('quem espreita fica dentro da cena e meio atrás do móvel', () => {
  for (const nome of Object.keys(CENAS)) {
    for (let v = 0; v < CENAS[nome].length; v++) {
      const c = montarCena(nome, v);
      for (const s of c.sitios) {
        const p = posicaoEspreitar(s);
        assert.ok(sobrepoe(p, s), `${s.id}: o menino não está atrás do móvel`);
        const sai = posicaoSair(s);
        assert.ok(sai.y >= 0 && sai.x >= 0 && sai.x + sai.w <= c.W, `${s.id}: o menino sai da cena`);
      }
    }
  }
});

test('quente perto, frio longe', () => {
  const c = montarCena('casa');
  const s = (id) => c.sitios.find((x) => x.id === id);
  assert.equal(temperatura(s('bau'), [s('cama')], c), 'muito quente');
  assert.equal(temperatura(s('cama'), [s('mesa')], c), 'frio');
  const ordem = ['muito quente', 'quente', 'morno', 'frio'];
  assert.ok(ordem.indexOf(temperatura(s('sofa'), [s('cama')], c)) <= ordem.indexOf(temperatura(s('mesa'), [s('cama')], c)));
});

test('o iPad esconde em sítios diferentes que existem', () => {
  const c = montarCena('jardim', 0);
  for (let k = 0; k < 50; k++) {
    const ids = escolherAoCalhas(c.sitios, 2);
    assert.equal(ids.length, 2);
    assert.notEqual(ids[0], ids[1]);
    for (const id of ids) assert.ok(c.sitios.some((s) => s.id === id));
  }
});

test('estrelas: 3 à primeira, 1 se procurou em quase todo o lado', () => {
  assert.equal(estrelasDaRonda(0, 11), 3);
  assert.equal(estrelasDaRonda(4, 11), 2);
  assert.equal(estrelasDaRonda(9, 11), 1);
});

test('a ajuda nunca apaga o esconderijo certo', () => {
  const c = montarCena('jardim', 1);
  for (const alvo of c.sitios) {
    const apagar = sitiosParaApagar(c.sitios, [alvo.id]);
    assert.ok(!apagar.includes(alvo.id));
    assert.equal(apagar.length, Math.floor((c.sitios.length - 1) / 2));
  }
});

test('surpresas: a casota tem sempre o cão', () => {
  assert.equal(surpresa('casota')[1], 'o cão');
  for (let k = 0; k < 20; k++) assert.equal(surpresa('sofa').length, 2);
});

test('níveis do mais fácil para o mais difícil', () => {
  assert.equal(NIVEIS.length, 5);
  assert.ok(NIVEIS[0].espreita && !NIVEIS[0].pistas);
  assert.equal(NIVEIS[4].meninos, 2);
  for (const nv of NIVEIS) assert.ok(CENAS[nv.cena]);
});
