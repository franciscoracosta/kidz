// Abre cada jogo num browser sem ecrã, do tamanho de um iPad, e verifica:
//   1. abre sem erros na consola (a "saúde" do jogo),
//   2. desenha alguma coisa no ecrã e cabe sem barra de deslocar de lado,
//   3. tira uma fotografia para se ver se está como foi pedido.
// Ideia tirada do OpenGame-Bench (github.com/leigest519/OpenGame).
//
// Uso:  node scripts/verificar-jogos.js            (todos os jogos)
//       node scripts/verificar-jogos.js robo puzzle (só estes)
// Precisa do Playwright (não faz parte da app): npm i -D playwright
// As fotografias ficam em verificacao/ (que não vai para o git).
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { GAMES } from '../js/games.js';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Falta o Playwright. Instala com: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const port = 8000 + Math.floor(Math.random() * 900);
const base = `http://localhost:${port}/`;
const server = spawn(process.execPath, ['scripts/serve.js'], {
  env: { ...process.env, PORT: String(port) },
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 400));

const pedidos = process.argv.slice(2);
const jogos = pedidos.length ? GAMES.filter((g) => pedidos.includes(g.id)) : GAMES;
if (!jogos.length) { console.error('Nenhum jogo com esse id.'); server.kill(); process.exit(2); }

await mkdir('verificacao', { recursive: true });
const browser = await chromium.launch();
const ipads = [
  { nome: 'deitado', viewport: { width: 1180, height: 820 } },
  { nome: 'pe', viewport: { width: 820, height: 1180 } },
];
let falhas = 0;

for (const jogo of jogos) {
  for (const ipad of ipads) {
    const ctx = await browser.newContext({ viewport: ipad.viewport, hasTouch: true, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });

    await page.goto(`${base}#/${jogo.id}`);
    await page.waitForTimeout(1200);
    // Todos os jogos têm pelo menos um botão grande (modo, nível, ajuda...).
    const botao = page.locator('.game button').first();
    const html = await page.locator('.game').innerHTML().catch(() => '');
    const largo = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await page.screenshot({ path: `verificacao/${jogo.id}-${ipad.nome}.png` });

    const problemas = [...erros];
    if (html.trim().length < 50) problemas.push('o jogo não desenhou nada');
    if (largo) problemas.push('a página é mais larga do que o ecrã');
    if (!(await botao.count())) problemas.push('não há nenhum botão no ecrã do jogo');
    if (problemas.length) falhas++;
    console.log(`${problemas.length ? '✗' : '✓'} ${jogo.id} (${ipad.nome})${problemas.map((p) => `\n    - ${p}`).join('')}`);
    await ctx.close();
  }
}

await browser.close();
server.kill();
console.log(falhas ? `\n${falhas} verificação(ões) com problemas.` : '\nTudo bem. Fotografias em verificacao/.');
process.exit(falhas ? 1 : 0);
