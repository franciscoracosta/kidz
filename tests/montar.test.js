import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrumar, espalhar, folga, slotPara, dentroDoObjeto, proximoNivel } from '../games/montar/logic.js';
import { OBJETOS, NIVEIS, svgInteiro } from '../games/montar/objetos.js';

test('há 10 níveis e cada um tem pelo menos tantas peças como o anterior', () => {
  assert.equal(NIVEIS.length, 10);
  let antes = 0;
  for (const nv of NIVEIS) {
    const obj = OBJETOS[nv.objeto];
    assert.ok(obj, `falta o objeto ${nv.objeto}`);
    assert.ok(['contorno', 'sombra', 'clara'].includes(nv.guia));
    assert.ok(obj.pecas.length >= antes, `${obj.id} tem menos peças do que o nível anterior`);
    antes = obj.pecas.length;
  }
  assert.equal(OBJETOS[NIVEIS[0].objeto].pecas.length, 3);
  assert.equal(OBJETOS[NIVEIS.at(-1).objeto].pecas.length, 14);
});

test('cada objeto tem peças com id único, nome e desenho; os grupos têm pelo menos 2 peças', () => {
  for (const obj of Object.values(OBJETOS)) {
    assert.ok(obj.nome && obj.fala && obj.fim && obj.base);
    const ids = obj.pecas.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, `ids repetidos em ${obj.id}`);
    const grupos = {};
    for (const p of obj.pecas) {
      assert.ok(p.nome && p.svg.includes('<'), `peça ${obj.id}/${p.id} sem nome ou desenho`);
      if (p.grupo) grupos[p.grupo] = (grupos[p.grupo] || 0) + 1;
    }
    for (const [g, n] of Object.entries(grupos)) assert.ok(n >= 2, `grupo ${g} em ${obj.id} só tem 1 peça`);
    assert.match(svgInteiro(obj), /^<svg[^>]*viewBox="0 0 400 400"/);
  }
});

test('o relógio fácil já mostra os outros números e o inteiro não mostra nenhum', () => {
  const facil = OBJETOS.relogioFacil;
  assert.deepEqual(facil.pecas.filter((p) => p.id.startsWith('n')).map((p) => p.id), ['n12', 'n3', 'n6', 'n9']);
  assert.equal((facil.base.match(/<text/g) || []).length, 8);
  assert.equal((OBJETOS.relogio.base.match(/<text/g) || []).length, 0);
});

test('arrumar: deitado o objeto fica à esquerda, de pé fica em cima, e tudo cabe', () => {
  for (const [w, h] of [[1150, 560], [790, 900], [600, 400], [360, 560]]) {
    const l = arrumar(w, h);
    assert.ok(l.obj.x >= 0 && l.obj.y >= 0);
    assert.ok(l.obj.x + l.obj.lado <= w && l.obj.y + l.obj.lado <= h);
    assert.ok(l.zona.w > 0 && l.zona.h > 0);
    assert.ok(l.zona.x + l.zona.w <= w && l.zona.y + l.zona.h <= h);
    if (l.deitado) assert.ok(l.zona.x >= l.obj.x + l.obj.lado);
    else assert.ok(l.zona.y >= l.obj.y + l.obj.lado);
    assert.equal(l.escala, l.obj.lado / 400);
  }
  assert.equal(arrumar(1150, 560).deitado, true);
  assert.equal(arrumar(790, 900).deitado, false);
});

test('espalhar põe as peças dentro da zona e sem se taparem quando há espaço', () => {
  const zona = { x: 600, y: 10, w: 500, h: 540 };
  const tamanhos = [{ w: 100, h: 80 }, { w: 60, h: 60 }, { w: 120, h: 50 }, { w: 40, h: 40 }];
  for (let k = 0; k < 20; k++) {
    const pos = espalhar(tamanhos, zona);
    pos.forEach((p, i) => {
      assert.ok(p.x >= zona.x && p.x + tamanhos[i].w <= zona.x + zona.w + 1e-9);
      assert.ok(p.y >= zona.y && p.y + tamanhos[i].h <= zona.y + zona.h + 1e-9);
    });
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = { ...pos[i], ...tamanhos[i] };
        const b = { ...pos[j], ...tamanhos[j] };
        const tapa = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
        assert.ok(!tapa, 'duas peças tapam-se');
      }
    }
  }
});

test('slotPara: encaixa no sítio certo ou num livre do mesmo grupo, nunca noutro', () => {
  const slots = [
    { i: 0, id: 'telhado', grupo: null, cx: 200, cy: 100, livre: true },
    { i: 1, id: 'janela1', grupo: 'janela', cx: 100, cy: 250, livre: true },
    { i: 2, id: 'janela2', grupo: 'janela', cx: 300, cy: 250, livre: true },
  ];
  assert.equal(slotPara({ id: 'telhado' }, { x: 210, y: 110 }, slots, 40).id, 'telhado');
  assert.equal(slotPara({ id: 'telhado' }, { x: 100, y: 250 }, slots, 40), null);
  assert.equal(slotPara({ id: 'janela1', grupo: 'janela' }, { x: 305, y: 245 }, slots, 40).id, 'janela2');
  slots[2].livre = false;
  assert.equal(slotPara({ id: 'janela1', grupo: 'janela' }, { x: 305, y: 245 }, slots, 40), null);
  assert.equal(slotPara({ id: 'janela1', grupo: 'janela' }, { x: 150, y: 250 }, slots, 40), null);
});

test('folga, dentroDoObjeto e proximoNivel', () => {
  assert.equal(folga(20, 20), 38);
  assert.equal(folga(500, 500), 70);
  assert.ok(dentroDoObjeto({ x: 50, y: 50 }, { x: 0, y: 0, lado: 100 }));
  assert.ok(!dentroDoObjeto({ x: 150, y: 50 }, { x: 0, y: 0, lado: 100 }));
  assert.equal(proximoNivel([], 10), 0);
  assert.equal(proximoNivel([0, 1, 3], 10), 2);
  assert.equal(proximoNivel([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 10), 9);
});
