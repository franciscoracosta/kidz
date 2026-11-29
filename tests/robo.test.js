import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MUNDOS, lerMapa, mapaDoNivel, simular, executar, contarCartoes, pista, pistaLivre, caminhoPintado,
} from '../games/robo/logic.js';

const m = (d) => ({ t: 'mov', d });

test('cada nível tem solução que leva o robô a casa e respeita o limite', () => {
  for (const mundo of MUNDOS) {
    mundo.niveis.forEach((nivel, i) => {
      const vezes = nivel.gerar ? 60 : 1;
      for (let k = 0; k < vezes; k++) {
        const mapa = mapaDoNivel(nivel);
        const r = simular(nivel.solucao, mapa);
        assert.equal(r.resultado, 'casa', `${mundo.id} nível ${i + 1}`);
      }
      if (nivel.limite) assert.ok(contarCartoes(nivel.solucao) <= nivel.limite, `${mundo.id} ${i + 1} limite`);
    });
  }
});

test('nos níveis com limite, só setas não chegam', () => {
  for (const mundo of MUNDOS) {
    for (const nivel of mundo.niveis) {
      if (!nivel.limite || nivel.gerar) continue;
      const passos = simular(nivel.solucao, mapaDoNivel(nivel)).caminho.length - 1;
      assert.ok(passos > nivel.limite, `${mundo.id}: ${passos} passos cabem em ${nivel.limite} setas`);
    }
  }
});

test('bater numa pedra ou na borda pára o robô', () => {
  const mapa = lerMapa(['R#H']);
  assert.equal(simular({ main: [m('D')] }, mapa).ultimo.motivo, 'pedra');
  assert.equal(simular({ main: [m('C')] }, mapa).ultimo.motivo, 'borda');
  assert.equal(simular({ main: [] }, mapa).resultado, 'fim');
});

test('o portão só deixa passar com maçãs no frasco', () => {
  const mapa = lerMapa(['A..', 'R1H']);
  assert.equal(simular({ main: [m('D')] }, mapa).ultimo.motivo, 'portao');
  const r = simular({ main: [m('C'), m('B'), m('D'), m('D')] }, mapa);
  assert.equal(r.resultado, 'casa');
  assert.equal(r.frasco, 1);
});

test('o ciclo do frasco repete tantas vezes quantas maçãs', () => {
  const prog = { main: [{ t: 'rep', n: 3, corpo: [m('B')] }, { t: 'rep', n: 'frasco', corpo: [m('B')] }] };
  assert.equal(simular(prog, lerMapa(['R', 'A', 'A', '.', '.', 'H'])).resultado, 'casa'); // 3 + 2 passos
  assert.equal(simular(prog, lerMapa(['R', 'A', '.', '.', '.', 'H'])).resultado, 'fim'); // 3 + 1 passos
});

test('o ciclo até casa pára se o robô não andar', () => {
  const mapa = caminhoPintado({ w: 5, h: 1, dirs: ['D'], comprimento: 3, inicio: () => ({ r: 0, c: 0 }) });
  const prog = { main: [{ t: 'rep', n: 'casa', corpo: [{ t: 'se', cor: 'r', d: 'C' }] }] };
  assert.equal(simular(prog, mapa).resultado, 'parado');
});

test('a função ⭐ corre os cartões guardados', () => {
  const mapa = lerMapa(['R...H']);
  const prog = { main: [{ t: 'fun' }, { t: 'fun' }], fun: [m('D'), m('D')] };
  assert.equal(simular(prog, mapa).resultado, 'casa');
});

test('os eventos dizem que cartões estão a brilhar', () => {
  const prog = { main: [{ t: 'rep', n: 2, k: 1, corpo: [{ t: 'mov', d: 'D', k: 2 }] }] };
  const evs = [...executar(prog, lerMapa(['R..H']))];
  assert.deepEqual(evs[0].ativos, [1, 2]);
  assert.equal(evs.at(-1).tipo, 'fim');
});

test('a ajuda segue a solução até ao fim', () => {
  for (const mundo of MUNDOS) {
    for (const nivel of mundo.niveis) {
      const prog = { main: [], fun: [] };
      let k = 1;
      let alvo = prog.main;
      const contentores = { main: prog.main, fun: prog.fun };
      for (let passo = 0; passo < 60; passo++) {
        const p = pista(prog, nivel.solucao);
        if (p.acao === 'correr') break;
        if (p.acao === 'carta') {
          alvo = contentores[p.onde];
          const [tipo, x] = p.t.split(':');
          if (tipo === 'm') alvo.push({ t: 'mov', d: x, k: k++ });
          else if (tipo === 'f') alvo.push({ t: 'fun', k: k++ });
          else if (tipo === 's') alvo.push({ t: 'se', cor: x, d: null, k: k++ });
          else if (tipo === 'a') alvo.at(-1).d = x;
          else if (tipo === 'r') {
            const no = { t: 'rep', n: (nivel.voltas || [2])[0], corpo: [], k: k++ };
            alvo.push(no);
            contentores[`${p.onde}.${alvo.length - 1}`] = no.corpo;
          }
        } else if (p.acao === 'contar') {
          const acha = (lista) => lista.flatMap((n) => (n.k === p.k ? [n] : n.corpo ? acha(n.corpo) : []));
          const no = acha([...prog.main, ...prog.fun])[0];
          const v = nivel.voltas;
          no.n = v[(v.indexOf(no.n) + 1) % v.length];
        } else {
          assert.fail(`ajuda pediu ${p.acao}`);
        }
      }
      assert.equal(pista(prog, nivel.solucao).acao, 'correr', mundo.id);
      assert.equal(simular(prog, mapaDoNivel(nivel)).resultado, 'casa', mundo.id);
    }
  }
});

test('a ajuda manda tirar o cartão errado', () => {
  const sol = { main: [m('D'), m('D')] };
  assert.deepEqual(pista({ main: [{ t: 'mov', d: 'C', k: 7 }] }, sol), { acao: 'tirar', k: 7 });
});

test('nos níveis livres a ajuda aceita outro caminho', () => {
  const mapa = lerMapa(['...', 'R.H', '...']);
  const p = pistaLivre({ main: [{ t: 'mov', d: 'C', k: 1 }] }, mapa);
  assert.equal(p.acao, 'carta');
  assert.equal(p.t, 'm:D');
  assert.deepEqual(pistaLivre({ main: [{ t: 'mov', d: 'E', k: 3 }] }, mapa), { acao: 'tirar', k: 3 });
});
