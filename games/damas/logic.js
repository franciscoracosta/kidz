// Regras das damas (regras portuguesas simples), sem DOM.
//
// Tabuleiro 8x8 guardado num array de 64 casas: índice = linha * 8 + coluna,
// linha 0 em cima. Só se joga nas casas escuras ((linha + coluna) ímpar).
// O jogador 1 começa em baixo e anda para cima; o jogador 2 começa em cima.
//
// Valores das casas: 0 vazia, 1 peça do jogador 1, 2 peça do jogador 2,
// 11 dama do jogador 1, 12 dama do jogador 2.
//
// Regras:
//  - a peça anda uma casa na diagonal, sempre para a frente;
//  - comer é obrigatório; a peça come para a frente, saltando por cima de
//    uma peça do outro para a casa vazia logo a seguir, e continua a comer
//    enquanto puder (comer várias numa só jogada);
//  - a peça que chega à última linha passa a dama; a dama anda e come em
//    todas as diagonais, quantas casas quiser ("dama voadora");
//  - perde quem ficar sem peças ou sem jogadas;
//  - se passarem EMPATE_SEM_COMER jogadas só com damas e sem ninguém comer,
//    é empate.

export const N = 8;
export const EMPATE_SEM_COMER = 40;
const DIAGONAIS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

export const dono = (v) => (v ? v % 10 : 0);
export const eDama = (v) => v > 10;
export const casaEscura = (i) => ((Math.floor(i / N) + (i % N)) % 2) === 1;
const idx = (r, c) => r * N + c;
const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
const frente = (jogador) => (jogador === 1 ? -1 : 1);
const outro = (jogador) => (jogador === 1 ? 2 : 1);

/** Tabuleiro inicial: 12 peças para cada lado nas 3 linhas de cada ponta. */
export function tabuleiroInicial() {
  const b = new Array(N * N).fill(0);
  for (let i = 0; i < N * N; i++) {
    if (!casaEscura(i)) continue;
    const r = Math.floor(i / N);
    if (r <= 2) b[i] = 2;
    else if (r >= 5) b[i] = 1;
  }
  return b;
}

export function novoEstado() {
  return { tabuleiro: tabuleiroInicial(), vez: 1, semComer: 0 };
}

/**
 * Jogadas que a peça na casa `de` pode fazer, sem olhar à regra "comer é obrigatório".
 * Cada jogada: { de, caminho: [casas por onde passa até ao fim], comidas: [casas], promove }.
 */
function jogadasDaPeca(b, de) {
  const v = b[de];
  const jogador = dono(v);
  const r0 = Math.floor(de / N);
  const c0 = de % N;
  const capturas = [];

  // Procura de saltos em profundidade: a peça que se mexe sai da casa de partida,
  // as comidas ficam no tabuleiro até ao fim (não se salta duas vezes a mesma).
  const tab = b.slice();
  tab[de] = 0;
  function saltar(r, c, caminho, comidas) {
    let continuou = false;
    for (const [dr, dc] of DIAGONAIS) {
      if (!eDama(v) && dr !== frente(jogador)) continue;
      if (eDama(v)) {
        let rr = r + dr;
        let cc = c + dc;
        while (dentro(rr, cc) && tab[idx(rr, cc)] === 0) { rr += dr; cc += dc; }
        if (!dentro(rr, cc)) continue;
        const alvo = idx(rr, cc);
        if (dono(tab[alvo]) !== outro(jogador) || comidas.includes(alvo)) continue;
        let lr = rr + dr;
        let lc = cc + dc;
        while (dentro(lr, lc) && tab[idx(lr, lc)] === 0) {
          continuou = true;
          saltar(lr, lc, [...caminho, idx(lr, lc)], [...comidas, alvo]);
          lr += dr; lc += dc;
        }
      } else {
        const mr = r + dr;
        const mc = c + dc;
        const lr = r + 2 * dr;
        const lc = c + 2 * dc;
        if (!dentro(lr, lc)) continue;
        const meio = idx(mr, mc);
        if (dono(tab[meio]) !== outro(jogador) || comidas.includes(meio)) continue;
        if (tab[idx(lr, lc)] !== 0) continue;
        continuou = true;
        saltar(lr, lc, [...caminho, idx(lr, lc)], [...comidas, meio]);
      }
    }
    if (!continuou && comidas.length) capturas.push(fazerJogada(de, caminho, comidas, v));
  }
  saltar(r0, c0, [], []);
  if (capturas.length) return { capturas, simples: [] };

  const simples = [];
  for (const [dr, dc] of DIAGONAIS) {
    if (!eDama(v) && dr !== frente(jogador)) continue;
    let r = r0 + dr;
    let c = c0 + dc;
    while (dentro(r, c) && b[idx(r, c)] === 0) {
      simples.push(fazerJogada(de, [idx(r, c)], [], v));
      if (!eDama(v)) break;
      r += dr; c += dc;
    }
  }
  return { capturas: [], simples };
}

function fazerJogada(de, caminho, comidas, v) {
  const fim = caminho[caminho.length - 1];
  const linhaFim = Math.floor(fim / N);
  const promove = !eDama(v) && linhaFim === (dono(v) === 1 ? 0 : N - 1);
  return { de, caminho, comidas, promove };
}

/** Todas as jogadas permitidas do jogador da vez (se pode comer, só as que comem). */
export function jogadasPermitidas(estado) {
  const b = estado.tabuleiro;
  const capturas = [];
  const simples = [];
  for (let i = 0; i < N * N; i++) {
    if (dono(b[i]) !== estado.vez) continue;
    const j = jogadasDaPeca(b, i);
    capturas.push(...j.capturas);
    simples.push(...j.simples);
  }
  return capturas.length ? capturas : simples;
}

export function temDeComer(estado) {
  const j = jogadasPermitidas(estado);
  return j.length > 0 && j[0].comidas.length > 0;
}

/** Aplica uma jogada e devolve o estado novo (não altera o antigo). */
export function aplicar(estado, jogada) {
  const b = estado.tabuleiro.slice();
  const v = b[jogada.de];
  b[jogada.de] = 0;
  for (const c of jogada.comidas) b[c] = 0;
  const fim = jogada.caminho[jogada.caminho.length - 1];
  b[fim] = jogada.promove ? v + 10 : v;
  const calma = jogada.comidas.length === 0 && eDama(v);
  return {
    tabuleiro: b,
    vez: outro(estado.vez),
    semComer: calma ? estado.semComer + 1 : 0,
  };
}

export function contarPecas(b, jogador) {
  return b.reduce((n, v) => n + (dono(v) === jogador ? 1 : 0), 0);
}

/**
 * Como está o jogo: { acabou: false } ou { acabou: true, vencedor: 1 | 2 | 0 }
 * (0 = empate). Quem não tem jogadas na sua vez perde.
 */
export function resultado(estado) {
  if (estado.semComer >= EMPATE_SEM_COMER) return { acabou: true, vencedor: 0 };
  if (jogadasPermitidas(estado).length === 0) return { acabou: true, vencedor: outro(estado.vez) };
  return { acabou: false };
}

// ---------------- O iPad a jogar ----------------

export const NIVEIS = {
  facil: { profundidade: 0, nome: 'Fácil' },
  medio: { profundidade: 2, nome: 'Médio' },
  esperto: { profundidade: 4, nome: 'Esperto' },
};

/** Pontos do tabuleiro do ponto de vista do `jogador`: peças, damas e avanço. */
export function avaliar(b, jogador) {
  let pontos = 0;
  for (let i = 0; i < N * N; i++) {
    const v = b[i];
    if (!v) continue;
    const r = Math.floor(i / N);
    const c = i % N;
    let p = eDama(v) ? 300 : 100;
    if (!eDama(v)) p += 3 * (dono(v) === 1 ? N - 1 - r : r); // avançar é bom
    if (c >= 2 && c <= 5 && r >= 2 && r <= 5) p += 4; // o meio é bom
    pontos += dono(v) === jogador ? p : -p;
  }
  return pontos;
}

function minimax(estado, prof, alfa, beta, eu) {
  const jogadas = jogadasPermitidas(estado);
  if (!jogadas.length) return estado.vez === eu ? -100000 - prof : 100000 + prof;
  if (prof === 0) return avaliar(estado.tabuleiro, eu);
  if (estado.vez === eu) {
    let melhor = -Infinity;
    for (const j of jogadas) {
      melhor = Math.max(melhor, minimax(aplicar(estado, j), prof - 1, alfa, beta, eu));
      alfa = Math.max(alfa, melhor);
      if (alfa >= beta) break;
    }
    return melhor;
  }
  let pior = Infinity;
  for (const j of jogadas) {
    pior = Math.min(pior, minimax(aplicar(estado, j), prof - 1, alfa, beta, eu));
    beta = Math.min(beta, pior);
    if (alfa >= beta) break;
  }
  return pior;
}

/**
 * Escolhe a jogada do jogador da vez. `nivel` é uma chave de NIVEIS.
 * No fácil escolhe ao calhas (mas come quando é obrigatório).
 */
export function melhorJogada(estado, nivel = 'medio', aleatorio = Math.random) {
  const jogadas = jogadasPermitidas(estado);
  if (!jogadas.length) return null;
  const prof = (NIVEIS[nivel] ?? NIVEIS.medio).profundidade;
  if (prof === 0) return jogadas[Math.floor(aleatorio() * jogadas.length) % jogadas.length];
  const eu = estado.vez;
  let melhores = [];
  let melhor = -Infinity;
  for (const j of jogadas) {
    const p = minimax(aplicar(estado, j), prof - 1, -Infinity, Infinity, eu);
    if (p > melhor) { melhor = p; melhores = [j]; } else if (p === melhor) melhores.push(j);
  }
  return melhores[Math.floor(aleatorio() * melhores.length) % melhores.length];
}

/** Para o ecrã: das jogadas de uma peça, uma por casa de chegada (a que come mais). */
export function destinosDaPeca(jogadas, de) {
  const porFim = new Map();
  for (const j of jogadas) {
    if (j.de !== de) continue;
    const fim = j.caminho[j.caminho.length - 1];
    const atual = porFim.get(fim);
    if (!atual || j.comidas.length > atual.comidas.length) porFim.set(fim, j);
  }
  return porFim;
}
