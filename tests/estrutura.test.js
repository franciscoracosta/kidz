// Verificações de "arrumação" que valem para todos os jogos.
// Inspirado no protocolo de erros do OpenGame: os erros que mais aparecem
// quando se junta um jogo novo não estão nas regras, estão nas ligações
// (ficheiro esquecido no sw.js, id repetido, cor repetida...).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { GAMES } from '../js/games.js';

const root = new URL('..', import.meta.url);
const sw = await readFile(new URL('sw.js', root), 'utf8');

test('cada jogo tem id, cor e pasta únicos', async () => {
  const ids = GAMES.map((g) => g.id);
  const cores = GAMES.map((g) => g.color.toLowerCase());
  assert.equal(new Set(ids).size, ids.length, 'há ids repetidos em js/games.js');
  assert.equal(new Set(cores).size, cores.length, 'há cores repetidas em js/games.js');
  for (const g of GAMES) {
    assert.ok(g.title && g.emoji && g.description && g.tag, `falta texto no jogo ${g.id}`);
    const pasta = await stat(new URL(`games/${g.id}/${g.id}.js`, root)).catch(() => null);
    assert.ok(pasta, `falta games/${g.id}/${g.id}.js`);
  }
});

test('todos os ficheiros dos jogos estão no sw.js (para funcionar offline)', async () => {
  for (const pasta of await readdir(new URL('games/', root))) {
    for (const f of await readdir(new URL(`games/${pasta}/`, root))) {
      if (!f.endsWith('.js')) continue;
      assert.ok(sw.includes(`'./games/${pasta}/${f}'`), `games/${pasta}/${f} não está na lista do sw.js`);
    }
  }
});

test('cada jogo exporta mount()', async () => {
  for (const g of GAMES) {
    const src = await readFile(new URL(`games/${g.id}/${g.id}.js`, root), 'utf8');
    assert.match(src, /export (function|async function|const) mount\b/, `games/${g.id}/${g.id}.js não exporta mount`);
  }
});
