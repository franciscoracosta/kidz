import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUGARES, NIVEIS, LEITURA, criarCaca, referencias, vozPista, vozOuvir, tocar, estrelas, frase, lugar } from '../games/tesouro/logic.js';
import { SITIOS } from '../games/tesouro/desenhos.js';

function semente(s) {
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

test('cada sítio tem desenho, artigos e sílabas que fazem a palavra', () => {
  for (const l of LUGARES) {
    assert.ok(SITIOS[l.id]?.includes('<'), `falta o desenho de ${l.id}`);
    assert.ok(['na', 'no'].includes(l.em) && ['da', 'do'].includes(l.de), l.id);
    assert.equal(l.silabas.join(''), l.nome, `sílabas de ${l.id}`);
  }
  const maior = Math.max(...NIVEIS.map((n) => n.cols * n.rows));
  assert.ok(LUGARES.length >= maior, 'não há sítios que cheguem para a maior ilha');
});

test('10 níveis: 7 sem ler e 3 para aprender a ler, cada vez maiores', () => {
  assert.equal(NIVEIS.length, 10);
  assert.equal(NIVEIS.filter((n) => !n.leitura).length, 7);
  for (const n of NIVEIS) {
    const ler = n.tipos.some((t) => LEITURA.includes(t));
    assert.equal(ler, !!n.leitura, `nível ${n.n}`);
    assert.ok(n.pistas <= n.cols * n.rows);
  }
  const semLer = NIVEIS.filter((n) => !n.leitura);
  for (let i = 1; i < semLer.length; i++) {
    assert.ok(semLer[i].cols * semLer[i].rows >= semLer[i - 1].cols * semLer[i - 1].rows);
    assert.ok(semLer[i].pistas >= semLer[i - 1].pistas);
  }
});

test('uma caça tem sítios diferentes e pistas em casas diferentes', () => {
  for (const nv of NIVEIS) {
    for (let s = 1; s < 40; s++) {
      const c = criarCaca(nv.n, semente(s * 31 + nv.n));
      assert.equal(c.grade.length, nv.cols * nv.rows);
      assert.equal(new Set(c.grade).size, c.grade.length);
      assert.equal(c.passos.length, nv.pistas);
      assert.equal(new Set(c.passos.map((p) => p.alvo)).size, nv.pistas);
      for (const t of nv.tipos) if (nv.pistas >= nv.tipos.length) assert.ok(c.passos.some((p) => p.tipo === t), `nível ${nv.n} sem ${t}`);
      c.passos.forEach((p, k) => {
        assert.ok(vozPista(c, k).length > 5);
        assert.ok(vozOuvir(c, k).length > 3);
        assert.equal(tocar(c, k, p.alvo), 'certo');
        assert.equal(tocar(c, k, (p.alvo + 1) % c.grade.length), 'errado');
      });
    }
  }
});

test('a seta aponta mesmo do sítio de referência para o sítio certo', () => {
  const passo = { direita: [1, 0], esquerda: [-1, 0], baixo: [0, 1], cima: [0, -1] };
  for (let s = 1; s < 60; s++) {
    const c = criarCaca(6, semente(s));
    for (const p of c.passos) {
      const [dx, dy] = passo[p.dir];
      const rx = p.ref % c.cols, ry = Math.floor(p.ref / c.cols);
      assert.equal((ry + dy) * c.cols + (rx + dx), p.alvo);
    }
  }
  // o canto de cima à esquerda de uma grelha 3x3 fica à esquerda da casa 1 e por cima da casa 3
  assert.deepEqual(referencias(3, 3, 0).map((r) => `${r.dir}:${r.i}`).sort(), ['cima:3', 'esquerda:1']);
  assert.deepEqual(referencias(3, 3, 4).map((r) => r.dir).sort(), ['baixo', 'cima', 'direita', 'esquerda']);
});

test('frases e voz em português', () => {
  assert.equal(frase(lugar('pedra')), 'na pedra');
  assert.equal(frase(lugar('barco')), 'no barco');
  const c = { grade: ['pedra', 'barco'], cols: 2, rows: 1, passos: [{ alvo: 1, tipo: 'seta', ref: 0, dir: 'direita' }] };
  assert.equal(vozPista(c, 0), 'O tesouro está à direita da pedra.');
  c.passos[0].tipo = 'palavra';
  assert.equal(vozOuvir(c, 0), 'bar, co. barco!');
});

test('estrelas', () => {
  assert.equal(estrelas(0, 0, 4), 3);
  assert.equal(estrelas(2, 0, 4), 2);
  assert.equal(estrelas(3, 2, 4), 1);
});
