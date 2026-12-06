import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  N, tabuleiroInicial, novoEstado, jogadasPermitidas, aplicar, resultado, melhorJogada,
  contarPecas, destinosDaPeca, temDeComer, casaEscura, EMPATE_SEM_COMER,
} from '../games/damas/logic.js';

const i = (r, c) => r * N + c;
function estadoCom(pecas, vez = 1) {
  const tabuleiro = new Array(64).fill(0);
  for (const [r, c, v] of pecas) tabuleiro[i(r, c)] = v;
  return { tabuleiro, vez, semComer: 0 };
}
const fins = (js) => js.map((j) => j.caminho[j.caminho.length - 1]).sort((a, b) => a - b);

test('começa com 12 peças de cada lado, só nas casas escuras', () => {
  const b = tabuleiroInicial();
  assert.equal(contarPecas(b, 1), 12);
  assert.equal(contarPecas(b, 2), 12);
  b.forEach((v, k) => { if (v) assert.ok(casaEscura(k)); });
  assert.ok(casaEscura(i(7, 0)), 'o canto de baixo à esquerda é escuro');
});

test('na primeira jogada há 7 jogadas, todas uma casa para a frente', () => {
  const js = jogadasPermitidas(novoEstado());
  assert.equal(js.length, 7);
  for (const j of js) assert.equal(Math.floor(j.caminho[0] / N), 4);
});

test('a peça só anda para a frente', () => {
  const e = estadoCom([[4, 3, 1], [0, 1, 2]]);
  assert.deepEqual(fins(jogadasPermitidas(e)), [i(3, 2), i(3, 4)]);
  const e2 = estadoCom([[4, 3, 2], [7, 0, 1]], 2);
  assert.deepEqual(fins(jogadasPermitidas(e2)), [i(5, 2), i(5, 4)]);
});

test('comer é obrigatório', () => {
  const e = estadoCom([[5, 2, 1], [4, 3, 2], [7, 6, 1]]);
  const js = jogadasPermitidas(e);
  assert.equal(js.length, 1);
  assert.deepEqual(js[0].comidas, [i(4, 3)]);
  assert.equal(js[0].caminho[0], i(3, 4));
  assert.ok(temDeComer(e));
  const depois = aplicar(e, js[0]);
  assert.equal(depois.tabuleiro[i(4, 3)], 0);
  assert.equal(contarPecas(depois.tabuleiro, 2), 0);
});

test('a peça não come para trás', () => {
  const e = estadoCom([[3, 2, 1], [4, 3, 2]]);
  assert.ok(jogadasPermitidas(e).every((j) => j.comidas.length === 0));
});

test('come várias seguidas numa só jogada', () => {
  const e = estadoCom([[7, 0, 1], [6, 1, 2], [4, 3, 2], [0, 7, 2]]);
  const js = jogadasPermitidas(e);
  assert.equal(js.length, 1);
  assert.deepEqual(js[0].caminho, [i(5, 2), i(3, 4)]);
  assert.equal(js[0].comidas.length, 2);
});

test('chegar ao fim faz dama', () => {
  const e = estadoCom([[1, 2, 1], [7, 7, 2]]);
  const j = jogadasPermitidas(e).find((x) => x.caminho[0] === i(0, 1));
  assert.ok(j.promove);
  assert.equal(aplicar(e, j).tabuleiro[i(0, 1)], 11);
});

test('a dama anda muitas casas e para trás', () => {
  const e = estadoCom([[4, 3, 11], [0, 1, 2]]);
  const js = jogadasPermitidas(e);
  assert.equal(js.length, 13);
  assert.ok(js.some((j) => j.caminho[0] === i(7, 0)));
  assert.ok(js.some((j) => j.caminho[0] === i(0, 7)));
});

test('a dama come ao longe e pode parar em qualquer casa a seguir', () => {
  const e = estadoCom([[7, 0, 11], [4, 3, 2]]);
  const js = jogadasPermitidas(e);
  assert.deepEqual(fins(js), [i(0, 7), i(1, 6), i(2, 5), i(3, 4)].sort((a, b) => a - b));
  assert.ok(js.every((j) => j.comidas[0] === i(4, 3)));
});

test('não se salta duas vezes por cima da mesma peça', () => {
  // dama rodeada: depois de comer não pode voltar a passar pela peça comida
  const e = estadoCom([[6, 1, 11], [5, 2, 2]]);
  for (const j of jogadasPermitidas(e)) assert.equal(new Set(j.comidas).size, j.comidas.length);
});

test('quem fica sem peças ou sem jogadas perde', () => {
  assert.deepEqual(resultado(estadoCom([[4, 3, 1]], 2)), { acabou: true, vencedor: 1 });
  // peça do 1 encurralada no topo, sem poder andar
  const preso = estadoCom([[7, 0, 1], [6, 1, 2], [5, 2, 2]], 1);
  assert.deepEqual(resultado(preso), { acabou: true, vencedor: 2 });
  assert.deepEqual(resultado(novoEstado()), { acabou: false });
});

test('muitas jogadas só com damas e sem comer dá empate', () => {
  const e = { ...estadoCom([[7, 0, 11], [0, 7, 12]]), semComer: EMPATE_SEM_COMER };
  assert.deepEqual(resultado(e), { acabou: true, vencedor: 0 });
});

test('o iPad joga sempre uma jogada permitida em todos os níveis', () => {
  for (const nivel of ['facil', 'medio', 'esperto']) {
    let e = novoEstado();
    for (let k = 0; k < 12 && !resultado(e).acabou; k++) {
      const j = melhorJogada(e, nivel);
      assert.ok(jogadasPermitidas(e).some((x) => JSON.stringify(x) === JSON.stringify(j)));
      e = aplicar(e, j);
    }
  }
});

test('o iPad médio come em vez de deixar comer', () => {
  // pode comer já, ou andar outra peça; comer é obrigatório de qualquer forma
  const e = estadoCom([[2, 3, 2], [3, 4, 1], [7, 0, 1]], 2);
  const j = melhorJogada(e, 'medio');
  assert.deepEqual(j.comidas, [i(3, 4)]);
});

test('o iPad esperto ganha muitas vezes ao fácil', () => {
  let ganhos = 0;
  for (let jogo = 0; jogo < 4; jogo++) {
    let e = novoEstado();
    for (let k = 0; k < 200 && !resultado(e).acabou; k++) {
      e = aplicar(e, melhorJogada(e, e.vez === 1 ? 'esperto' : 'facil'));
    }
    if (resultado(e).vencedor === 1) ganhos++;
  }
  assert.ok(ganhos >= 3, `ganhou só ${ganhos} de 4`);
});

test('destinos de uma peça: um por casa de chegada', () => {
  const e = novoEstado();
  const d = destinosDaPeca(jogadasPermitidas(e), i(5, 2));
  assert.deepEqual([...d.keys()].sort((a, b) => a - b), [i(4, 1), i(4, 3)]);
});
