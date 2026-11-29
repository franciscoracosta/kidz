// Regras do jogo "O Robô Vai Para Casa" (sem DOM).
//
// A criança monta um programa com cartões e o robô executa-o num tabuleiro
// até chegar a casa. Cada mundo ensina uma ideia de programação:
//   1. Sequências: setas, uma a seguir à outra.
//   2. Ciclos: o cartão 🔁 repete o que tem dentro (as pintas dizem quantas vezes).
//   3. Condições: "se o chão for vermelho, anda para cima". O 🔁🏠 repete até casa.
//   4. Variáveis: o frasco 🫙 conta as maçãs; o portão só abre com maçãs que cheguem,
//      e o 🔁🫙 repete tantas vezes quantas maçãs há no frasco.
//   5. Funções: a ⭐ guarda uma sequência para usar muitas vezes.
//
// Um programa é { main: [...], fun: [...] } e cada cartão é um destes:
//   { t: 'mov', d: 'C'|'D'|'B'|'E' }          seta (cima, direita, baixo, esquerda)
//   { t: 'rep', n: 2..5|'casa'|'frasco', corpo: [...] }
//   { t: 'se', cor: 'r'|'b'|'y'|'g', d: 'C'|... ou null }
//   { t: 'fun' }                              faz o que está na ⭐
// Os cartões podem ter um `k` (identificador) para o ecrã saber qual brilha.

export const DIRS = { C: [-1, 0], D: [0, 1], B: [1, 0], E: [0, -1] };
export const SETAS = { C: '⬆️', D: '➡️', B: '⬇️', E: '⬅️' };
export const CORES = { r: '#ff6b6b', b: '#4a9ff5', y: '#ffd23f', g: '#5cd16f' };
export const MAX_PASSOS = 120;

// ---------- Mapas ----------

// Letras dos mapas:
//   .  chão      #  pedra     R  robô (começa aqui)     H  casa
//   A  maçã      1-5  portão que precisa dessas maçãs no frasco
//   r b y g  chão pintado (vermelho, azul, amarelo, verde)
export function lerMapa(linhas, inicioDado = null) {
  const h = linhas.length;
  const w = linhas[0].length;
  let inicio = inicioDado;
  const cel = linhas.map((linha, r) => [...linha].map((ch, c) => {
    if (ch === 'R') { inicio = { r, c }; return { tipo: 'chao' }; }
    if (ch === '#') return { tipo: 'pedra' };
    if (ch === 'H') return { tipo: 'casa' };
    if (ch === 'A') return { tipo: 'maca' };
    if (ch >= '1' && ch <= '5') return { tipo: 'portao', precisa: Number(ch) };
    if (CORES[ch]) return { tipo: 'chao', cor: ch };
    return { tipo: 'chao' };
  }));
  if (!inicio) throw new Error('Mapa sem robô');
  return { w, h, cel, inicio };
}

function mapaVazio(w, h) {
  return Array.from({ length: h }, () => Array(w).fill('.'));
}
const juntar = (g) => g.map((l) => l.join(''));

function baralhar(lista, random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const COR_DE = { C: 'r', D: 'b', B: 'y', E: 'g' };

/**
 * Caminho pintado ao calhas (mundo das condições). Cada quadrado do caminho
 * tem a cor da direção para onde o robô tem de ir a seguir.
 */
export function caminhoPintado({ w, h, dirs, comprimento, inicio }, random = Math.random) {
  for (let tentativa = 0; tentativa < 500; tentativa++) {
    const g = mapaVazio(w, h);
    const pos = { ...inicio(random) };
    const visto = new Set([`${pos.r},${pos.c}`]);
    const caminho = [];
    let ok = true;
    for (let i = 0; i < comprimento; i++) {
      const opcoes = baralhar(dirs, random).filter((d) => {
        const r = pos.r + DIRS[d][0];
        const c = pos.c + DIRS[d][1];
        if (r < 0 || c < 0 || r >= h || c >= w || visto.has(`${r},${c}`)) return false;
        // Não encostar a quadrados do caminho que não sejam o atual (para não baralhar).
        for (const [dr, dc] of Object.values(DIRS)) {
          const k = `${r + dr},${c + dc}`;
          if (k !== `${pos.r},${pos.c}` && visto.has(k)) return false;
        }
        return true;
      });
      if (!opcoes.length) { ok = false; break; }
      const d = opcoes[0];
      caminho.push({ ...pos, d });
      pos.r += DIRS[d][0];
      pos.c += DIRS[d][1];
      visto.add(`${pos.r},${pos.c}`);
    }
    if (!ok) continue;
    // Tem de usar todas as cores pedidas, senão a regra não se aprende.
    if (!dirs.every((d) => caminho.some((p) => p.d === d))) continue;
    for (const p of caminho) g[p.r][p.c] = COR_DE[p.d];
    g[pos.r][pos.c] = 'H';
    return lerMapa(juntar(g), { r: caminho[0].r, c: caminho[0].c });
  }
  throw new Error('Não consegui fazer um caminho');
}

/**
 * Mundo das variáveis: o robô anda `largura` quadrados e apanha as maçãs que
 * houver; a casa fica tantos quadrados para o lado quantas as maçãs.
 */
export function corredorMacas({ largura, ida, altura }, random = Math.random) {
  const w = ida === 'D' ? largura + 2 : altura;
  const h = ida === 'D' ? altura : largura + 2;
  const g = mapaVazio(w, h);
  const k = 1 + Math.floor(random() * Math.min(largura, altura - 1));
  const sitios = baralhar(Array.from({ length: largura }, (_, i) => i + 1), random).slice(0, k);
  if (ida === 'D') {
    // Robô em baixo à esquerda, anda para a direita e depois sobe.
    const base = h - 1;
    g[base][0] = 'R';
    for (const i of sitios) g[base][i] = 'A';
    g[base - k][largura] = 'H';
    g[base][largura + 1] = '#';
  } else {
    // Robô em cima à esquerda, desce e depois vai para a direita.
    g[0][0] = 'R';
    for (const i of sitios) g[i][0] = 'A';
    g[largura][k] = 'H';
    g[largura + 1][0] = '#';
  }
  return lerMapa(juntar(g));
}

// ---------- Contar cartões ----------

export function contarCartoes(prog) {
  const contar = (lista) => lista.reduce((s, n) => s + 1 + (n.t === 'rep' ? contar(n.corpo) : 0), 0);
  return contar(prog.main) + contar(prog.fun || []);
}

// ---------- Correr o programa ----------

function novoEstado(mapa) {
  return {
    r: mapa.inicio.r,
    c: mapa.inicio.c,
    frasco: 0,
    apanhadas: new Set(),
    passos: 0,
  };
}

export function celula(mapa, est, r, c) {
  if (r < 0 || c < 0 || r >= mapa.h || c >= mapa.w) return null;
  const x = mapa.cel[r][c];
  if (x.tipo === 'maca' && est.apanhadas.has(`${r},${c}`)) return { tipo: 'chao' };
  return x;
}

class Parar {
  constructor(evento) { this.evento = evento; }
}

/**
 * Executa o programa passo a passo. Cada `yield` é uma coisa que o ecrã mostra:
 *   { tipo: 'passo', d, de, para, ativos, maca, frasco }
 *   { tipo: 'pensar', ativos, sim }          um "se" a olhar para o chão
 *   { tipo: 'bater', d, ativos, motivo }      'pedra' | 'borda' | 'portao'   (fim)
 *   { tipo: 'casa' }                           chegou a casa                  (fim)
 *   { tipo: 'fim' }                            acabaram os cartões            (fim)
 *   { tipo: 'parado', ativos }                 o 🔁🏠 deu uma volta sem andar (fim)
 *   { tipo: 'cansado' }                        passos demais                  (fim)
 */
export function* executar(prog, mapa) {
  const est = novoEstado(mapa);
  const fun = prog.fun || [];

  function* mover(d, ativos) {
    const de = { r: est.r, c: est.c };
    const r = est.r + DIRS[d][0];
    const c = est.c + DIRS[d][1];
    const alvo = celula(mapa, est, r, c);
    if (!alvo) throw new Parar({ tipo: 'bater', d, ativos, motivo: 'borda', de });
    if (alvo.tipo === 'pedra') throw new Parar({ tipo: 'bater', d, ativos, motivo: 'pedra', de });
    if (alvo.tipo === 'portao' && est.frasco < alvo.precisa) {
      throw new Parar({ tipo: 'bater', d, ativos, motivo: 'portao', de, precisa: alvo.precisa });
    }
    est.r = r;
    est.c = c;
    est.passos++;
    let maca = false;
    if (alvo.tipo === 'maca') {
      est.apanhadas.add(`${r},${c}`);
      est.frasco++;
      maca = true;
    }
    yield { tipo: 'passo', d, de, para: { r, c }, ativos, maca, frasco: est.frasco };
    if (alvo.tipo === 'casa') throw new Parar({ tipo: 'casa' });
    if (est.passos >= MAX_PASSOS) throw new Parar({ tipo: 'cansado' });
  }

  function* correr(lista, pais, fundo) {
    if (fundo > 6) throw new Parar({ tipo: 'cansado' });
    for (const n of lista) {
      const ativos = [...pais, n.k];
      if (n.t === 'mov') {
        yield* mover(n.d, ativos);
      } else if (n.t === 'se') {
        const aqui = celula(mapa, est, est.r, est.c);
        const sim = !!aqui && aqui.cor === n.cor && !!n.d;
        yield { tipo: 'pensar', ativos, sim };
        if (sim) yield* mover(n.d, ativos);
      } else if (n.t === 'fun') {
        yield* correr(fun, ativos, fundo + 1);
      } else if (n.t === 'rep') {
        if (n.n === 'casa') {
          for (let volta = 0; ; volta++) {
            const antes = est.passos;
            yield* correr(n.corpo, ativos, fundo + 1);
            if (est.passos === antes) throw new Parar({ tipo: 'parado', ativos });
            if (volta > MAX_PASSOS) throw new Parar({ tipo: 'cansado' });
          }
        } else {
          const vezes = n.n === 'frasco' ? est.frasco : n.n;
          for (let i = 0; i < vezes; i++) yield* correr(n.corpo, ativos, fundo + 1);
        }
      }
    }
  }

  try {
    yield* correr(prog.main, [], 0);
    yield { tipo: 'fim' };
  } catch (e) {
    if (e instanceof Parar) { yield e.evento; return; }
    throw e;
  }
}

/** Corre tudo de uma vez e diz como acabou (para testes e ajudas). */
export function simular(prog, mapa) {
  let ultimo = null;
  const caminho = [{ ...mapa.inicio }];
  let frasco = 0;
  for (const ev of executar(prog, mapa)) {
    ultimo = ev;
    if (ev.tipo === 'passo') { caminho.push(ev.para); frasco = ev.frasco; }
  }
  return { resultado: ultimo.tipo, ultimo, caminho, frasco };
}

// ---------- Ajuda: o que tocar a seguir ----------

/**
 * Transforma um programa numa lista de "toques" pela ordem em que a criança
 * os faz. Cada toque sabe em que fila/ciclo vai (`onde`, um caminho como
 * 'main', 'main.2' ou 'fun') e a que cartão corresponde (`k`).
 */
export function toques(prog, raiz = null) {
  const out = [];
  const andar = (lista, onde) => {
    lista.forEach((n, i) => {
      const aqui = `${onde}.${i}`;
      if (n.t === 'mov') out.push({ t: `m:${n.d}`, onde, k: n.k });
      else if (n.t === 'fun') out.push({ t: 'f', onde, k: n.k });
      else if (n.t === 'se') {
        out.push({ t: `s:${n.cor}`, onde, k: n.k });
        if (n.d) out.push({ t: `a:${n.d}`, onde, k: n.k });
      } else if (n.t === 'rep') {
        out.push({ t: 'r', onde, k: n.k });
        out.push({ t: `n:${n.n}`, onde: aqui, k: n.k });
        andar(n.corpo, aqui);
      }
    });
  };
  if (!raiz || raiz === 'main') andar(prog.main, 'main');
  if (!raiz || raiz === 'fun') andar(prog.fun || [], 'fun');
  return out;
}

/** Encontra o cartão (ou a fila) que está num caminho como 'main.2'. */
export function noCaminho(prog, onde) {
  const [raiz, ...idx] = onde.split('.');
  let lista = raiz === 'fun' ? (prog.fun || []) : prog.main;
  let no = null;
  for (const i of idx) {
    no = lista[Number(i)];
    if (!no) return null;
    lista = no.corpo || [];
  }
  return no;
}

/**
 * Compara o programa da criança com a solução e diz o que fazer a seguir:
 *   { acao: 'tirar', k }          tirar este cartão (está a mais ou errado)
 *   { acao: 'contar', k }         tocar nas pintas deste ciclo
 *   { acao: 'escolher', onde }    tocar nesta fila/ciclo para pôr lá os cartões
 *   { acao: 'carta', t, onde }    tocar neste cartão da caixa
 *   { acao: 'correr' }            já está: carregar no ▶
 */
export function pista(prog, solucao) {
  const filas = solucao.fun?.length ? ['fun', 'main'] : ['main'];
  const estado = filas.map((raiz) => {
    const a = toques(prog, raiz);
    const b = toques(solucao, raiz);
    let i = 0;
    while (i < a.length && i < b.length && a[i].t === b[i].t && a[i].onde === b[i].onde) i++;
    return { a, b, i };
  });
  // Primeiro: cartões errados ou a mais, em qualquer fila.
  for (const { a, b, i } of estado) {
    if (i < a.length) {
      if (i < b.length && a[i].t.startsWith('n:') && b[i].t.startsWith('n:') && a[i].onde === b[i].onde) {
        return { acao: 'contar', k: a[i].k };
      }
      return { acao: 'tirar', k: a[i].k };
    }
  }
  // Depois: o que falta, primeiro na ⭐ e depois no programa.
  for (const { a, b, i } of estado) {
    if (i >= b.length) continue;
    const prox = b[i];
    if (prox.t.startsWith('n:')) return { acao: 'contar', k: a[i - 1].k };
    return { acao: 'carta', t: prox.t, onde: prox.onde };
  }
  return { acao: 'correr' };
}

/**
 * Ajuda para níveis livres (só setas): se as setas que já lá estão não batem,
 * procura o caminho mais curto a partir de onde o robô fica e sugere a seta seguinte.
 */
export function pistaLivre(prog, mapa) {
  if (prog.main.some((n) => n.t !== 'mov')) return null;
  const est = novoEstado(mapa);
  for (const n of prog.main) {
    const r = est.r + DIRS[n.d][0];
    const c = est.c + DIRS[n.d][1];
    const alvo = celula(mapa, est, r, c);
    if (!alvo || alvo.tipo === 'pedra' || (alvo.tipo === 'portao' && est.frasco < alvo.precisa) || alvo.tipo === 'casa') {
      return alvo?.tipo === 'casa' ? { acao: 'correr' } : { acao: 'tirar', k: n.k };
    }
    est.r = r; est.c = c;
    if (alvo.tipo === 'maca') { est.apanhadas.add(`${r},${c}`); est.frasco++; }
  }
  const d = primeiroPasso(mapa, est);
  return d ? { acao: 'carta', t: `m:${d}`, onde: 'main' } : null;
}

function primeiroPasso(mapa, est) {
  const macas = [];
  mapa.cel.forEach((l, r) => l.forEach((x, c) => { if (x.tipo === 'maca') macas.push(`${r},${c}`); }));
  const bit = (k) => 1 << macas.indexOf(k);
  let mask0 = 0;
  for (const k of est.apanhadas) mask0 |= bit(k);
  const chave = (r, c, m) => `${r},${c},${m}`;
  const fila = [{ r: est.r, c: est.c, m: mask0, primeiro: null }];
  const visto = new Set([chave(est.r, est.c, mask0)]);
  while (fila.length) {
    const s = fila.shift();
    for (const d of Object.keys(DIRS)) {
      const r = s.r + DIRS[d][0];
      const c = s.c + DIRS[d][1];
      if (r < 0 || c < 0 || r >= mapa.h || c >= mapa.w) continue;
      const x = mapa.cel[r][c];
      let m = s.m;
      if (x.tipo === 'pedra') continue;
      if (x.tipo === 'maca') m |= bit(`${r},${c}`);
      if (x.tipo === 'portao') {
        let n = 0;
        for (let v = s.m; v; v &= v - 1) n++;
        if (n < x.precisa) continue;
      }
      const primeiro = s.primeiro || d;
      if (x.tipo === 'casa') return primeiro;
      const k = chave(r, c, m);
      if (visto.has(k)) continue;
      visto.add(k);
      fila.push({ r, c, m, primeiro });
    }
  }
  return null;
}

// ---------- Mundos e níveis ----------

const m = (d) => ({ t: 'mov', d });
const rep = (n, ...corpo) => ({ t: 'rep', n, corpo });
const se = (cor, d) => ({ t: 'se', cor, d });
const estrela = { t: 'fun' };
const SETAS4 = ['C', 'D', 'B', 'E'];

export const MUNDOS = [
  {
    id: 'sequencias',
    icone: '➡️',
    cor: '#ff8a5b',
    voz: 'Mundo das setas. Põe as setas pela ordem certa para o robô chegar a casa.',
    niveis: [
      {
        mapa: ['.....', 'R.H..', '.....'],
        cartas: SETAS4,
        solucao: { main: [m('D'), m('D')] },
        voz: 'Ajuda o robô a ir para casa! Toca na seta para a direita duas vezes e depois carrega no botão verde.',
        guia: true,
        livre: true,
      },
      {
        mapa: ['..H..', '.....', 'R....'],
        cartas: SETAS4,
        solucao: { main: [m('C'), m('C'), m('D'), m('D')] },
        voz: 'A casa está lá em cima. Que setas é que o robô precisa?',
        livre: true,
      },
      {
        mapa: ['.....', 'R.#.H', '.....'],
        cartas: SETAS4,
        solucao: { main: [m('D'), m('C'), m('D'), m('D'), m('B'), m('D')] },
        voz: 'Cuidado com a pedra! O robô tem de dar a volta.',
        livre: true,
      },
      {
        mapa: ['#..H#', '#.#..', 'R..#.'],
        cartas: SETAS4,
        solucao: { main: [m('D'), m('C'), m('C'), m('D'), m('D')] },
        voz: 'Há muitas pedras. Descobre o caminho para casa.',
        livre: true,
      },
      {
        mapa: ['R.#...', '..#.#.', '....#H', '##....'],
        cartas: SETAS4,
        solucao: { main: [m('B'), m('B'), m('D'), m('D'), m('D'), m('B'), m('D'), m('D'), m('C')] },
        voz: 'Um caminho comprido. Vai pondo as setas e experimenta!',
        livre: true,
      },
    ],
  },
  {
    id: 'ciclos',
    icone: '🔁',
    cor: '#5b9dff',
    voz: 'Mundo das voltas. O cartão das voltas repete as setas que tem lá dentro.',
    niveis: [
      {
        mapa: ['......', 'R....H', '......'],
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5],
        limite: 2,
        solucao: { main: [rep(5, m('D'))] },
        voz: 'Só cabem dois cartões! Toca nas voltas, depois na seta. Toca nas pintas para escolher quantas vezes.',
        guia: true,
      },
      {
        mapa: ['....H', '.....', '.....', '.....', 'R....'],
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5],
        limite: 4,
        solucao: { main: [rep(4, m('C')), rep(4, m('D'))] },
        voz: 'Primeiro sobe muitas vezes, depois anda para o lado muitas vezes. Usa duas voltas.',
      },
      {
        mapa: ['##.H', '#..#', '..##', 'R###'],
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5],
        limite: 3,
        solucao: { main: [rep(3, m('C'), m('D'))] },
        voz: 'Uma escada! Põe duas setas dentro da mesma volta.',
      },
      {
        mapa: ['R...', '###.', '###.', '#H..'],
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5],
        limite: 6,
        solucao: { main: [rep(3, m('D')), rep(3, m('B')), rep(2, m('E'))] },
        voz: 'Dá a volta às pedras. Usa as voltas para poupar cartões.',
      },
      {
        mapa: ['R..##', '##.##', '##...', '####.', '####H'],
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5],
        limite: 5,
        solucao: { main: [rep(2, m('D'), m('D'), m('B'), m('B'))] },
        voz: 'Este é difícil! Olha bem: o caminho repete-se.',
      },
    ],
  },
  {
    id: 'condicoes',
    icone: '🚦',
    cor: '#2bb673',
    voz: 'Mundo das cores. O robô olha para a cor do chão e decide para onde vai.',
    niveis: [
      {
        gerar: (rnd) => caminhoPintado({ w: 5, h: 4, dirs: ['C', 'D'], comprimento: 4, inicio: () => ({ r: 3, c: 0 }) }, rnd),
        cartas: [...SETAS4, 'rep', 'se:r', 'se:b'],
        voltas: ['casa'],
        limite: 3,
        solucao: { main: [rep('casa', se('r', 'C'), se('b', 'D'))] },
        voz: 'O robô olha para o chão. Toca nas voltas da casinha: repetem até chegar a casa. Lá dentro põe o vermelho com a seta para cima, e o azul com a seta para a direita.',
        guia: true,
      },
      {
        gerar: (rnd) => caminhoPintado({ w: 6, h: 5, dirs: ['C', 'D'], comprimento: 6, inicio: () => ({ r: 4, c: 0 }) }, rnd),
        cartas: [...SETAS4, 'rep', 'se:r', 'se:b'],
        voltas: ['casa'],
        limite: 3,
        variantes: 2,
        solucao: { main: [rep('casa', se('r', 'C'), se('b', 'D'))] },
        voz: 'No vermelho o robô sobe, no azul vai para a direita. Ensina-lhe as duas regras dentro das voltas. Depois o caminho muda!',
      },
      {
        gerar: (rnd) => caminhoPintado({ w: 7, h: 5, dirs: ['C', 'D', 'B'], comprimento: 8, inicio: () => ({ r: 1 + Math.floor(rnd() * 3), c: 0 }) }, rnd),
        cartas: [...SETAS4, 'rep', 'se:r', 'se:b', 'se:y'],
        voltas: ['casa'],
        limite: 4,
        variantes: 2,
        solucao: { main: [rep('casa', se('r', 'C'), se('b', 'D'), se('y', 'B'))] },
        voz: 'Agora há três cores. O amarelo é para baixo. Faz uma regra para cada cor.',
      },
      {
        gerar: (rnd) => caminhoPintado({ w: 6, h: 6, dirs: ['C', 'D', 'B', 'E'], comprimento: 10, inicio: () => ({ r: Math.floor(rnd() * 6), c: Math.floor(rnd() * 6) }) }, rnd),
        cartas: [...SETAS4, 'rep', 'se:r', 'se:b', 'se:y', 'se:g'],
        voltas: ['casa'],
        limite: 5,
        variantes: 3,
        solucao: { main: [rep('casa', se('r', 'C'), se('b', 'D'), se('y', 'B'), se('g', 'E'))] },
        voz: 'Quatro cores! O verde é para a esquerda. Consegues fazer um programa que funcione em todos os caminhos?',
      },
    ],
  },
  {
    id: 'variaveis',
    icone: '🫙',
    cor: '#f5a623',
    voz: 'Mundo do frasco. O frasco guarda as maçãs que o robô apanha.',
    niveis: [
      {
        mapa: ['.A###', 'R..2H', '.A###'],
        cartas: SETAS4,
        solucao: { main: [m('D'), m('C'), m('B'), m('B'), m('C'), m('D'), m('D'), m('D')] },
        voz: 'O portão só abre com duas maçãs no frasco. Apanha as maçãs primeiro!',
        livre: true,
      },
      {
        mapa: ['A.#..', '.A#..', 'R.3.H', 'A.#..'],
        cartas: SETAS4,
        solucao: {
          main: [m('C'), m('C'), m('B'), m('D'), m('B'), m('E'), m('B'), m('C'), m('D'), m('D'), m('D'), m('D')],
        },
        voz: 'Agora o portão quer três maçãs. Onde estão elas?',
        livre: true,
      },
      {
        gerar: (rnd) => corredorMacas({ largura: 3, ida: 'D', altura: 4 }, rnd),
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5, 'frasco'],
        limite: 4,
        variantes: 3,
        solucao: { main: [rep(3, m('D')), rep('frasco', m('C'))] },
        voz: 'O robô anda três vezes e apanha as maçãs. Depois sobe uma vez por cada maçã do frasco. Toca nas pintas até aparecer o frasco!',
        guia: true,
      },
      {
        gerar: (rnd) => corredorMacas({ largura: 3, ida: 'B', altura: 4 }, rnd),
        cartas: [...SETAS4, 'rep'],
        voltas: [2, 3, 4, 5, 'frasco'],
        limite: 4,
        variantes: 3,
        solucao: { main: [rep(3, m('B')), rep('frasco', m('D'))] },
        voz: 'Agora para baixo. Depois o robô vai para o lado uma vez por cada maçã.',
      },
    ],
  },
  {
    id: 'funcoes',
    icone: '⭐',
    cor: '#b46cf0',
    voz: 'Mundo da estrela. A estrela guarda um truque que o robô pode usar muitas vezes.',
    niveis: [
      {
        mapa: ['.......', 'R#.#.#H', '.......'],
        cartas: [...SETAS4, 'fun'],
        limite: 7,
        estrela: true,
        solucao: { main: [estrela, estrela, estrela], fun: [m('C'), m('D'), m('D'), m('B')] },
        voz: 'Ensina o robô a saltar a pedra na fila da estrela: cima, direita, direita, baixo. Depois usa a estrela no programa.',
        guia: true,
      },
      {
        mapa: ['.......', 'R#..#.H', '.......'],
        cartas: [...SETAS4, 'fun'],
        limite: 8,
        estrela: true,
        solucao: { main: [estrela, m('D'), estrela, m('D')], fun: [m('C'), m('D'), m('D'), m('B')] },
        voz: 'Salta, anda, salta, anda. Usa a estrela para os saltos.',
      },
      {
        mapa: ['.........', 'R#.#.#.#H', '.........'],
        cartas: [...SETAS4, 'rep', 'fun'],
        voltas: [2, 3, 4, 5],
        limite: 6,
        estrela: true,
        solucao: { main: [rep(4, estrela)], fun: [m('C'), m('D'), m('D'), m('B')] },
        voz: 'Quatro pedras! Mete a estrela dentro das voltas.',
      },
    ],
  },
];

/** Prepara o mapa de um nível (os gerados mudam cada vez). */
export function mapaDoNivel(nivel, random = Math.random) {
  return nivel.gerar ? nivel.gerar(random) : lerMapa(nivel.mapa);
}
