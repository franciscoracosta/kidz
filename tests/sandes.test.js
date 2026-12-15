import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PAO, INGREDIENTES, SALGADOS, DOCES, NIVEIS, NIVEL_MAX, MAX_CAMADAS, lerNivel, criarPedido,
  podePor, fechada, comparar, conselho, vozPedido, proximo, vozInventada, juntar,
} from '../games/sandes/logic.js';
import { CAMADAS, camada } from '../games/sandes/desenhos.js';

function semente(s = 7) {
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

test('há 12 níveis, com recheios de 1 a 4 e ingredientes que existem', () => {
  assert.equal(NIVEL_MAX, 12);
  assert.equal(NIVEIS[0].recheios, 1);
  NIVEIS.forEach((nv, i) => {
    assert.equal(nv.n, i + 1);
    assert.ok(['mostrar', 'lembrar', 'ouvir'].includes(nv.ver));
    assert.ok(nv.recheios >= 1 && nv.recheios <= 4);
    for (const id of nv.ingredientes) assert.ok(INGREDIENTES[id] && id !== PAO, `${id} não existe`);
  });
  assert.equal(lerNivel(0).n, 1);
  assert.equal(lerNivel(99).n, 12);
  assert.equal(lerNivel('3').n, 3);
});

test('cada ingrediente tem desenho', () => {
  for (const id of Object.keys(INGREDIENTES)) {
    assert.ok(camada(id).svg.includes('<'), `falta desenho de ${id}`);
    assert.ok(camada(id).h > 0);
  }
  assert.notEqual(camada(PAO, true), camada(PAO, false));
  assert.ok(CAMADAS.paoCima && CAMADAS.paoBaixo);
});

test('os pedidos começam e acabam em pão, com o recheio certo e sem misturar doce e salgado', () => {
  const random = semente();
  for (const nv of NIVEIS) {
    for (let k = 0; k < 200; k++) {
      const p = criarPedido(nv, random);
      assert.equal(p[0], PAO);
      assert.equal(p.at(-1), PAO);
      const meio = p.slice(1, -1);
      assert.equal(meio.length, nv.recheios);
      for (const id of meio) assert.ok(nv.ingredientes.includes(id));
      const doce = meio.some((i) => DOCES.includes(i));
      const salgado = meio.some((i) => SALGADOS.includes(i));
      assert.ok(!(doce && salgado), `mistura em ${p}`);
      const distintos = new Set(meio).size;
      assert.equal(distintos, nv.repetir ? nv.recheios - 1 : nv.recheios, `nível ${nv.n}: ${p}`);
      assert.ok(p.length <= MAX_CAMADAS);
    }
  }
});

test('às vezes aparecem sandes doces nos primeiros níveis', () => {
  const random = semente(3);
  const doces = Array.from({ length: 100 }, () => criarPedido(NIVEIS[1], random)).filter((p) => DOCES.includes(p[1]));
  assert.ok(doces.length > 5 && doces.length < 60);
});

test('pôr coisas no prato: primeiro o pão, não fechar vazia, guardar lugar para o pão', () => {
  assert.equal(podePor([], 'queijo'), 'primeiro-pao');
  assert.equal(podePor([], PAO), 'ok');
  assert.equal(podePor([PAO], PAO), 'vazia');
  assert.equal(podePor([PAO], 'queijo'), 'ok');
  const quase = [PAO, 'queijo', 'queijo', 'queijo', 'queijo', 'queijo', 'queijo', 'queijo'];
  assert.equal(quase.length, MAX_CAMADAS - 1);
  assert.equal(podePor(quase, 'tomate'), 'cheia');
  assert.equal(podePor(quase, PAO), 'ok');
  assert.equal(fechada([PAO, 'queijo', PAO]), true);
  assert.equal(fechada([PAO, PAO]), false);
  assert.equal(fechada([PAO, 'queijo']), false);
});

test('comparar: tudo certo, falta, a mais e ordem', () => {
  const pedido = [PAO, 'queijo', 'tomate', PAO];
  assert.equal(comparar(pedido, [PAO, 'queijo', 'tomate', PAO], true).certo, true);
  assert.equal(comparar(pedido, [PAO, 'tomate', 'queijo', PAO], false).certo, true);
  const ordem = comparar(pedido, [PAO, 'tomate', 'queijo', PAO], true);
  assert.equal(ordem.certo, false);
  assert.equal(ordem.ordemErrada, true);
  const falta = comparar(pedido, [PAO, 'queijo', PAO], false);
  assert.deepEqual(falta.falta, ['tomate']);
  assert.deepEqual(falta.aMais, []);
  const mais = comparar(pedido, [PAO, 'queijo', 'pepino', 'tomate', PAO], false);
  assert.deepEqual(mais.aMais, ['pepino']);
  assert.equal(mais.certo, false);
  const dupla = comparar([PAO, 'queijo', 'queijo', PAO], [PAO, 'queijo', PAO], true);
  assert.deepEqual(dupla.falta, ['queijo']);
});

test('o cliente explica o que está mal', () => {
  assert.equal(conselho({ falta: ['tomate'], aMais: [], ordemErrada: false }), 'Falta o tomate!');
  assert.equal(conselho({ falta: ['tomate', 'alface'], aMais: ['pepino'], ordemErrada: false }), 'Falta o tomate e a alface e eu não pedi pepino!');
  assert.equal(conselho({ falta: [], aMais: ['ovo', 'ovo'], ordemErrada: false }), 'Eu não pedi ovo!');
  assert.equal(conselho({ falta: ['queijo', 'queijo'], aMais: [], ordemErrada: false }), 'Falta o queijo duas vezes!');
  assert.match(conselho({ falta: [], aMais: [], ordemErrada: true }), /ordem/);
});

test('a voz diz o pedido', () => {
  assert.equal(vozPedido([PAO, 'queijo', 'alface', PAO], false), 'Quero uma sandes com o queijo e a alface.');
  assert.equal(vozPedido([PAO, 'queijo', 'alface', PAO], true), 'Quero, de baixo para cima: pão, queijo, alface, e pão por cima.');
  assert.equal(juntar(['a', 'b', 'c']), 'a, b e c');
  assert.match(vozInventada([PAO, 'chocolate', 'tomate', PAO]), /maluca/);
});

test('a ajuda diz o que vem a seguir ou manda tirar', () => {
  const pedido = [PAO, 'queijo', 'tomate', PAO];
  assert.equal(proximo(pedido, [], true), PAO);
  assert.equal(proximo(pedido, [PAO], true), 'queijo');
  assert.equal(proximo(pedido, [PAO, 'queijo'], true), 'tomate');
  assert.equal(proximo(pedido, [PAO, 'queijo', 'tomate'], true), PAO);
  assert.equal(proximo(pedido, [PAO, 'tomate'], true), 'tirar');
  assert.equal(proximo(pedido, [PAO, 'tomate'], false), 'queijo');
  assert.equal(proximo(pedido, [PAO, 'pepino'], false), 'tirar');
  assert.equal(proximo(pedido, [PAO, 'tomate', 'queijo'], false), PAO);
});

test('seguir sempre a ajuda faz a sandes certa em todos os níveis', () => {
  const random = semente(11);
  for (const nv of NIVEIS) {
    const pedido = criarPedido(nv, random);
    let sandes = [];
    for (let passos = 0; passos < 20 && !fechada(sandes); passos++) {
      const p = proximo(pedido, sandes, nv.ordem);
      assert.notEqual(p, 'tirar');
      assert.equal(podePor(sandes, p), 'ok');
      sandes = [...sandes, p];
    }
    assert.equal(comparar(pedido, sandes, nv.ordem).certo, true, `nível ${nv.n}`);
  }
});

test('sandes inventada com muitas coisas não diz a lista toda', () => {
  assert.equal(vozInventada([PAO, 'queijo', 'fiambre', PAO]), 'Hum! Uma sandes de queijo e fiambre. Que delícia!');
  assert.match(vozInventada([PAO, 'queijo', 'fiambre', 'alface', 'ovo', 'pepino', PAO]), /5 coisas diferentes.*grande/);
});
