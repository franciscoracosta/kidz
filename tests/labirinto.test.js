import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  labirinto, andar, caminho, direcaoEntre, gerarLabirinto, NIVEIS, NIVEL_MAX, ANIMAIS, ateA, maiuscula,
  CIMA, DIREITA, BAIXO, ESQUERDA, DIRECOES,
} from '../games/labirinto/logic.js';

test('o labirinto liga todas as casas sem voltas fechadas', () => {
  for (const [l, c] of [[3, 3], [6, 9], [20, 20]]) {
    for (let k = 0; k < 20; k++) {
      const g = labirinto(l, c);
      const aberturas = g.flat().reduce((s, casa) => s + DIRECOES.filter((d) => casa & d).length, 0) / 2;
      assert.equal(aberturas, l * c - 1);
      for (let r = 0; r < l; r++) {
        for (let q = 0; q < c; q++) {
          assert.ok(caminho(g, { r: 0, c: 0 }, { r, c: q }).length > 0);
        }
      }
      // Não há saídas para fora da grelha.
      for (let q = 0; q < c; q++) {
        assert.equal(g[0][q] & CIMA, 0);
        assert.equal(g[l - 1][q] & BAIXO, 0);
      }
      for (let r = 0; r < l; r++) {
        assert.equal(g[r][0] & ESQUERDA, 0);
        assert.equal(g[r][c - 1] & DIREITA, 0);
      }
    }
  }
});

test('andar respeita as paredes', () => {
  const g = [[DIREITA, ESQUERDA | BAIXO], [0, CIMA]];
  assert.deepEqual(andar(g, { r: 0, c: 0 }, DIREITA), { r: 0, c: 1 });
  assert.equal(andar(g, { r: 0, c: 0 }, BAIXO), null);
  assert.equal(andar(g, { r: 0, c: 0 }, CIMA), null);
  assert.deepEqual(andar(g, { r: 0, c: 1 }, BAIXO), { r: 1, c: 1 });
  assert.equal(direcaoEntre({ r: 0, c: 0 }, { r: 0, c: 1 }), DIREITA);
});

test('cada nível tem animal em cima, comida em baixo e caminho que se consegue fazer', () => {
  for (let nivel = 1; nivel <= NIVEL_MAX; nivel++) {
    for (let k = 0; k < 10; k++) {
      const lab = gerarLabirinto(nivel);
      const cfg = NIVEIS[nivel - 1];
      assert.equal(lab.linhas, cfg.linhas);
      assert.equal(lab.colunas, cfg.colunas);
      assert.equal(lab.inicio.r, 0);
      assert.equal(lab.comida.r, cfg.linhas - 1);
      // Seguir a solução com andar() chega à comida.
      let pos = lab.inicio;
      for (let i = 1; i < lab.solucao.length; i++) {
        pos = andar(lab.grelha, pos, direcaoEntre(pos, lab.solucao[i]));
        assert.ok(pos);
      }
      assert.deepEqual(pos, lab.comida);
    }
  }
});

test('os níveis vão ficando mais difíceis (caminhos mais compridos)', () => {
  const media = (nivel) => {
    let s = 0;
    for (let k = 0; k < 30; k++) s += gerarLabirinto(nivel).solucao.length;
    return s / 30;
  };
  let antes = 0;
  for (const nivel of [1, 3, 5, 7, 9, 12]) {
    const m = media(nivel);
    assert.ok(m > antes, `nível ${nivel}: ${m} não é maior que ${antes}`);
    antes = m;
  }
  assert.ok(antes > 100, 'o último nível tem de ser muito difícil');
});

test('textos para a voz', () => {
  assert.equal(ateA('a cenoura'), 'à cenoura');
  assert.equal(ateA('o osso'), 'ao osso');
  assert.equal(maiuscula('o coelho'), 'O coelho');
  for (const a of ANIMAIS) assert.match(a.nome + a.prato, /^(o|a) .+(o|a) /);
});
