import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVEIS, CENAS, LARGURA, ALTURA, criarDesafio, tocarEm, estrelas, comArtigo, raioToque } from '../games/procura/logic.js';
import { OBJETOS, FUNDOS } from '../games/procura/objetos.js';

test('cada cena tem fundo e só usa objetos que existem, sem repetir', () => {
  for (const c of CENAS) {
    assert.ok(FUNDOS[c.id], `falta o fundo de ${c.id}`);
    assert.equal(new Set(c.objetos).size, c.objetos.length, `objetos repetidos em ${c.id}`);
    for (const o of c.objetos) assert.ok(OBJETOS[o], `objeto ${o} não existe`);
    const maior = Math.max(...NIVEIS.map((n) => n.alvos));
    assert.ok(c.objetos.length >= maior + 8, `${c.id} precisa de mais objetos`);
  }
});

test('todos os objetos têm nome, artigos e desenho', () => {
  for (const [id, o] of Object.entries(OBJETOS)) {
    assert.ok(o.nome && o.o && o.um && o.svg.includes('<'), id);
  }
  assert.equal(comArtigo(OBJETOS.chave), 'a chave');
  assert.equal(comArtigo(OBJETOS.oculos, true), 'uns óculos');
});

test('os 4 níveis vão ficando mais difíceis', () => {
  assert.deepEqual(NIVEIS.map((n) => n.nome), ['Fácil', 'Médio', 'Difícil', 'Muito difícil']);
  for (let i = 1; i < NIVEIS.length; i++) {
    const a = NIVEIS[i - 1], b = NIVEIS[i];
    assert.ok(b.alvos > a.alvos && b.extras > a.extras && b.tamanho[1] < a.tamanho[1] && b.tapados >= a.tapados);
  }
});

test('cada desafio tem os alvos certos, uma vez cada, dentro da cena', () => {
  for (const nivel of NIVEIS) {
    for (const cena of CENAS) {
      for (let k = 0; k < 40; k++) {
        const d = criarDesafio(nivel.id, Math.random, cena.id);
        assert.equal(d.alvos.length, nivel.alvos);
        assert.equal(new Set(d.alvos).size, nivel.alvos);
        for (const a of d.alvos) {
          assert.equal(d.itens.filter((it) => it.obj === a).length, 1, `${a} tem de aparecer 1 vez`);
        }
        assert.ok(d.itens.filter((it) => !it.alvo).length >= nivel.extras * 0.9, 'pouca confusão');
        assert.equal(d.itens.filter((it) => it.tapa).length <= nivel.tapados, true);
        for (const it of d.itens) {
          assert.ok(it.x - it.tamanho / 2 >= 0 && it.x + it.tamanho / 2 <= LARGURA, 'fora em x');
          assert.ok(it.y - it.tamanho / 2 >= 0 && it.y + it.tamanho / 2 <= ALTURA, 'fora em y');
        }
      }
    }
  }
});

test('nos níveis mais difíceis há alvos meio tapados', () => {
  let tapados = 0;
  for (let k = 0; k < 30; k++) tapados += criarDesafio('muito').itens.filter((it) => it.tapa).length;
  assert.ok(tapados >= 30 * 3, `só ${tapados} tapados`);
});

test('tocar num alvo encontra-o, mesmo tapado; tocar noutra coisa diz o que é', () => {
  for (const nivel of NIVEIS) {
    for (let k = 0; k < 50; k++) {
      const d = criarDesafio(nivel.id);
      const achados = new Set();
      for (const it of d.itens.filter((x) => x.alvo)) {
        const r = tocarEm(d, it.x, it.y, achados);
        assert.equal(r?.tipo, 'alvo');
        assert.equal(r.item.obj, it.obj);
        achados.add(it.obj);
      }
      // Depois de encontrados, um distrator longe dos alvos é "outro".
      const outro = d.itens.find((x) => !x.alvo && d.itens.every((a) => !a.alvo || Math.hypot(a.x - x.x, a.y - x.y) > raioToque(a)));
      if (outro) assert.equal(tocarEm(d, outro.x, outro.y, new Set())?.tipo, 'outro');
    }
  }
});

test('os alvos não ficam em cima uns dos outros', () => {
  for (let k = 0; k < 100; k++) {
    const alvos = criarDesafio('muito').itens.filter((x) => x.alvo);
    for (const a of alvos) for (const b of alvos) {
      if (a === b) continue;
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.tamanho + b.tamanho) / 2 * 0.89);
    }
  }
});

test('estrelas', () => {
  assert.equal(estrelas(0, 0, 6), 3);
  assert.equal(estrelas(5, 0, 6), 2);
  assert.equal(estrelas(5, 5, 6), 1);
});
