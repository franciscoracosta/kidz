import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NIVEIS, NIVEL_MAX, lerNivel, caminho, pedraEmCima, pedraATremer, filasCobertas, faltaParaSubir,
  saltosPossiveis, presa, casaExiste, chave, PISCA, PEDRA_A, PEDRA_B, ALMOFADA, CAIXA, LAVA,
  SEGUNDOS_POR_SALTO,
} from '../games/lava/logic.js';

test('há 12 níveis, todos com partida em baixo e sofá em cima', () => {
  assert.equal(NIVEL_MAX, 12);
  for (let n = 1; n <= NIVEL_MAX; n++) {
    const nv = lerNivel(n);
    assert.ok(nv.inicio && nv.sofa, `nível ${n} sem partida ou sofá`);
    assert.equal(nv.inicio.r, nv.linhas - 1, `nível ${n}: a partida está na fila de baixo`);
    assert.equal(nv.sofa.r, 0, `nível ${n}: o sofá está na fila de cima`);
    for (const linha of NIVEIS[n - 1].mapa) assert.equal(linha.length, nv.colunas, `nível ${n}: filas do mesmo tamanho`);
  }
});

test('os níveis ficam maiores e mais difíceis', () => {
  for (let n = 2; n <= NIVEL_MAX; n++) {
    const a = lerNivel(n - 1);
    const b = lerNivel(n);
    if (b.novo) continue; // o 1.º nível de cada coisa nova pode ser pequeno
    assert.ok(b.linhas * b.colunas >= a.linhas * a.colunas - 6, `nível ${n} não encolhe muito`);
  }
  assert.ok(lerNivel(4).casas.flat().includes(CAIXA));
  assert.ok(lerNivel(7).casas.flat().includes(PEDRA_A));
  assert.ok(lerNivel(10).sobe);
});

test('todos os níveis têm caminho até ao sofá', () => {
  for (let n = 1; n <= NIVEL_MAX; n++) {
    const nv = lerNivel(n);
    const cam = caminho(nv, nv.inicio);
    assert.ok(cam.length > 2, `nível ${n} não tem caminho`);
    assert.deepEqual(cam.at(-1), nv.sofa);
  }
});

test('nos níveis da lava a subir dá tempo, a saltar devagar', () => {
  for (let n = 1; n <= NIVEL_MAX; n++) {
    const nv = lerNivel(n);
    if (!nv.sobe) continue;
    const cam = caminho(nv, nv.inicio);
    // Cada salto demora SEGUNDOS_POR_SALTO; as pedras podem obrigar a esperar até um ciclo inteiro.
    const pedras = cam.filter((p) => [PEDRA_A, PEDRA_B].includes(nv.casas[p.r][p.c])).length;
    let s = 0;
    for (let i = 1; i < cam.length; i++) {
      s += SEGUNDOS_POR_SALTO;
      if ([PEDRA_A, PEDRA_B].includes(nv.casas[cam[i].r][cam[i].c])) s += PISCA.ciclo / 1000 / 2;
      // Enquanto está nesta casa (até ao salto seguinte) a fila não pode ficar coberta.
      const cobertas = filasCobertas(nv, s + SEGUNDOS_POR_SALTO);
      assert.ok(casaExiste(nv, cam[i], new Set(), cobertas) || i === cam.length - 1,
        `nível ${n}: a lava apanha a Pipoca no salto ${i} (${s}s, ${pedras} pedras)`);
    }
  }
});

test('as pedras A e B nunca estão as duas na lava e há tempo para passar de uma para a outra', () => {
  let ambas = 0;
  for (let t = 0; t < PISCA.ciclo * 2; t += 50) {
    const a = pedraEmCima(PEDRA_A, t);
    const b = pedraEmCima(PEDRA_B, t);
    assert.ok(a || b, `em ${t}ms estão as duas em baixo`);
    if (a && b) ambas += 50;
  }
  assert.ok(ambas >= 300, 'há momentos com as duas em cima');
  assert.equal(pedraEmCima(ALMOFADA, 123456), true);
  assert.equal(pedraATremer(PEDRA_A, PISCA.cima - 100), true);
  assert.equal(pedraATremer(PEDRA_A, 100), false);
});

test('a lava sobe uma fila de cada vez e nunca tapa o sofá', () => {
  const nv = lerNivel(10);
  assert.equal(filasCobertas(nv, null), 0);
  assert.equal(filasCobertas(nv, 0), 0);
  assert.equal(filasCobertas(nv, nv.sobe.atraso), 1);
  assert.equal(filasCobertas(nv, nv.sobe.atraso + nv.sobe.cada), 2);
  assert.equal(filasCobertas(nv, 9999), nv.linhas - 1);
  assert.equal(faltaParaSubir(nv, 0), nv.sobe.atraso);
  assert.equal(faltaParaSubir(nv, 9999), null);
  assert.equal(filasCobertas(lerNivel(1), 100), 0);
});

test('só se salta para casas ao lado que existem', () => {
  const nv = lerNivel(1);
  const s = saltosPossiveis(nv, nv.inicio, 0, new Set(), 0);
  assert.deepEqual(s, [{ r: 3, c: 2 }]);
  // Depois de uma caixa afundar não se pode voltar para lá.
  const n4 = lerNivel(4);
  const caixa = { r: 3, c: 2 };
  assert.equal(n4.casas[3][2], CAIXA);
  assert.ok(saltosPossiveis(n4, { r: 3, c: 1 }, 0, new Set(), 0).some((q) => chave(q) === chave(caixa)));
  assert.ok(!saltosPossiveis(n4, { r: 3, c: 1 }, 0, new Set([chave(caixa)]), 0).some((q) => chave(q) === chave(caixa)));
});

test('fica presa quando à volta só há lava', () => {
  const nv = lerNivel(6);
  // Beco das caixas em cima à esquerda: (1,2) com (1,1) afundada.
  assert.equal(nv.casas[1][3], LAVA);
  assert.ok(presa(nv, { r: 1, c: 2 }, new Set(['1-1']), 0));
  assert.ok(!presa(nv, { r: 1, c: 2 }, new Set(), 0));
  // As pedras que vão e vêm não contam como prisão.
  const n7 = lerNivel(7);
  assert.ok(!presa(n7, { r: 3, c: 2 }, new Set(), 0));
});
