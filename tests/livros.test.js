import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRATELEIRAS, LIVROS, PALAVRAS, livrosDa, palavras, limpo, cena, perguntas, estrelas, guardarNota, tempoPalavra,
} from '../games/livros/logic.js';
import { COISAS, FUNDOS, desenharCena } from '../games/livros/desenhos.js';

function semente(s) {
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

test('4 prateleiras com 3 livros cada, ids únicos', () => {
  assert.equal(PRATELEIRAS.length, 4);
  for (const p of PRATELEIRAS) assert.equal(livrosDa(p.n).length, 3, `prateleira ${p.n}`);
  assert.equal(new Set(LIVROS.map((l) => l.id)).size, LIVROS.length);
  assert.equal(new Set(LIVROS.map((l) => l.cor)).size, LIVROS.length, 'cores de capa repetidas');
});

test('todas as cenas usam fundos e desenhos que existem', () => {
  for (const l of LIVROS) {
    for (const t of [l.capa, ...l.paginas.map((p) => p.cena)]) {
      const c = cena(t);
      assert.ok(FUNDOS[c.fundo], `${l.id}: falta o fundo ${c.fundo}`);
      for (const k of c.coisas) {
        assert.ok(COISAS[k.id]?.includes('<'), `${l.id}: falta o desenho ${k.id}`);
        assert.ok(k.x >= 0 && k.x <= 400 && k.y >= 0 && k.y <= 300 && k.s > 0, `${l.id}: ${k.id} fora do quadro`);
      }
      assert.ok(desenharCena(c).length > 100);
    }
  }
});

test('os livros ficam mais difíceis de prateleira para prateleira', () => {
  const media = (n) => {
    const ls = livrosDa(n).flatMap((l) => l.paginas.map((p) => palavras(p.texto).length));
    return ls.reduce((a, b) => a + b, 0) / ls.length;
  };
  for (const l of livrosDa(1)) for (const p of l.paginas) assert.ok(palavras(p.texto).length <= 2, p.texto);
  for (let n = 2; n <= 4; n++) assert.ok(media(n) > media(n - 1), `prateleira ${n} devia ter mais palavras`);
  assert.ok(PRATELEIRAS[0].silabas && PRATELEIRAS[1].silabas && !PRATELEIRAS[3].silabas);
});

test('o texto não tem hífenes soltos nem sílabas vazias', () => {
  for (const l of LIVROS) {
    for (const t of [l.titulo, ...l.paginas.map((p) => p.texto)]) {
      assert.ok(!/--|- | -|-$|^-/.test(t), `${l.id}: "${t}"`);
      const ws = palavras(t);
      assert.ok(ws.every((w) => w.silabas.every((x) => x.length > 0)), t);
      assert.equal(ws.map((w) => w.antes + w.silabas.join('-') + w.depois).join(' '), t.split(/\s+/).join(' '));
    }
  }
  assert.deepEqual(palavras('O ga-to cor-re!').map((w) => w.palavra), ['O', 'gato', 'corre']);
  assert.equal(palavras('Bi-a!')[0].depois, '!');
  assert.equal(limpo('O ga-to.'), 'O gato.');
});

test('as palavras das perguntas têm desenho e cada livro tem 3 perguntas', () => {
  for (const id of Object.keys(PALAVRAS)) assert.ok(COISAS[id], `falta o desenho de ${id}`);
  for (const l of LIVROS) {
    assert.equal(l.perguntas.length, 3);
    for (let s = 1; s < 20; s++) {
      const qs = perguntas(l.id, semente(s * 7 + l.id.length));
      for (const q of qs) {
        assert.equal(q.opcoes.length, 3);
        assert.equal(new Set(q.opcoes).size, 3);
        assert.ok(q.opcoes.includes(q.certa));
        assert.equal(q.texto, PALAVRAS[q.certa]);
      }
    }
  }
});

test('estrelas, notas guardadas e tempo da voz', () => {
  assert.equal(estrelas(0), 3);
  assert.equal(estrelas(2), 2);
  assert.equal(estrelas(5), 1);
  assert.deepEqual(guardarNota({ campo: 3 }, 'campo', 1), { campo: 3 });
  assert.deepEqual(guardarNota({}, 'tico', 2), { tico: 2 });
  const [a, b] = palavras('sol bo-ni-ta.');
  assert.ok(tempoPalavra(b) > tempoPalavra(a));
  assert.ok(tempoPalavra(a, 0.5) > tempoPalavra(a, 1));
});
