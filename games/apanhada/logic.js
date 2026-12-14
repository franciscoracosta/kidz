// Regras do jogo da Apanhada, sem DOM (para se poder testar com node --test).
//
// O campo tem coordenadas em píxeis (largura L, altura A). As árvores e os
// pontos de partida estão em frações (0 a 1) para servirem deitado e de pé.
// As velocidades são em "campos por segundo" e multiplicam-se pelo lado menor.

export const PONTOS_PARA_GANHAR = 3;
export const SEGUNDOS_RONDA = 20;

/** Raio de cada bola, em fração do lado menor do campo. */
export const RAIO = 0.065;

/** Velocidade máxima de quem é mexido com o dedo (lados menores por segundo). */
export const VELOCIDADE_DEDO = 0.9;

/** Quem apanha é um bocadinho mais rápido, senão nunca se apanhava ninguém a dois. */
export const BONUS_APANHADOR = 1.12;

export const NIVEIS = [
  {
    n: 1, nome: 'Campo aberto', emoji: '🌼',
    ia: 0.55, // velocidade do iPad em relação à da criança
    obstaculos: [],
  },
  {
    n: 2, nome: 'Jardim', emoji: '🌳',
    ia: 0.72,
    obstaculos: [
      { x: 0.5, y: 0.5, r: 0.11 },
      { x: 0.22, y: 0.3, r: 0.07 },
      { x: 0.78, y: 0.7, r: 0.07 },
    ],
  },
  {
    n: 3, nome: 'Floresta', emoji: '🌲',
    ia: 0.88,
    obstaculos: [
      { x: 0.5, y: 0.5, r: 0.09 },
      { x: 0.25, y: 0.25, r: 0.07 },
      { x: 0.75, y: 0.25, r: 0.07 },
      { x: 0.25, y: 0.75, r: 0.07 },
      { x: 0.75, y: 0.75, r: 0.07 },
    ],
  },
];

export function nivel(n) {
  return NIVEIS.find((v) => v.n === n) || NIVEIS[0];
}

/** Lado menor do campo: é a medida de tudo (raios, velocidades, árvores). */
export function medida(L, A) {
  return Math.min(L, A);
}

/** Árvores em píxeis para um campo de L×A. */
export function obstaculosEmPixeis(niv, L, A) {
  const m = medida(L, A);
  return niv.obstaculos.map((o) => ({ x: o.x * L, y: o.y * A, r: o.r * m }));
}

/** Onde começam as duas bolas: uma de cada lado, a meio da altura (ou da largura, de pé). */
export function posicoesIniciais(L, A) {
  if (L >= A) return [{ x: L * 0.1, y: A * 0.5 }, { x: L * 0.9, y: A * 0.5 }];
  return [{ x: L * 0.5, y: A * 0.9 }, { x: L * 0.5, y: A * 0.1 }];
}

/** Dá um passo de `p` em direção a `alvo`, no máximo `vel * dt`. Não passa do alvo. */
export function passoPara(p, alvo, vel, dt) {
  const dx = alvo.x - p.x;
  const dy = alvo.y - p.y;
  const d = Math.hypot(dx, dy);
  const max = vel * dt;
  if (d <= max || d === 0) return { x: alvo.x, y: alvo.y };
  return { x: p.x + (dx / d) * max, y: p.y + (dy / d) * max };
}

/** Dá um passo numa direção (dx, dy normalizado ou não) à velocidade dada. */
export function passoDirecao(p, dir, vel, dt) {
  const d = Math.hypot(dir.x, dir.y);
  if (d === 0) return { x: p.x, y: p.y };
  return { x: p.x + (dir.x / d) * vel * dt, y: p.y + (dir.y / d) * vel * dt };
}

/** Mantém a bola dentro do campo e fora das árvores (empurra-a para fora). */
export function corrigir(p, r, L, A, obstaculos) {
  let x = Math.min(Math.max(p.x, r), L - r);
  let y = Math.min(Math.max(p.y, r), A - r);
  for (const o of obstaculos) {
    const dx = x - o.x;
    const dy = y - o.y;
    const d = Math.hypot(dx, dy);
    const min = o.r + r;
    if (d < min) {
      if (d === 0) { x = o.x + min; continue; }
      x = o.x + (dx / d) * min;
      y = o.y + (dy / d) * min;
    }
  }
  x = Math.min(Math.max(x, r), L - r);
  y = Math.min(Math.max(y, r), A - r);
  return { x, y };
}

/** As duas bolas tocaram-se? */
export function apanhou(a, b, r) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= r * 2;
}

/** Quem apanha na ronda `ronda` (começa em 0): alterna, começa o jogador 0. */
export function apanhadorDaRonda(ronda) {
  return ronda % 2;
}

/**
 * Quem ganha o ponto no fim de uma ronda.
 * Se apanhou, ganha quem apanhou; se o tempo acabou, ganha quem fugiu.
 */
export function pontoDaRonda(apanhador, foiApanhado) {
  return foiApanhado ? apanhador : 1 - apanhador;
}

/** Índice de quem ganhou o jogo, ou -1 se ainda não acabou. */
export function fimDoJogo(pontos) {
  const i = pontos.findIndex((p) => p >= PONTOS_PARA_GANHAR);
  return i;
}

/**
 * Para onde vai o iPad quando é ele que apanha: para onde a outra bola vai estar
 * daqui a um bocadinho (adivinha um pouco o caminho).
 */
export function alvoApanhar(eu, outra, velOutra, antecipar = 0.25) {
  return { x: outra.x + velOutra.x * antecipar, y: outra.y + velOutra.y * antecipar };
}

/**
 * Para onde foge o iPad: experimenta 16 direções e escolhe a que o deixa mais longe
 * de quem apanha, sem ficar encostado às paredes nem às árvores (os cantos são armadilhas).
 * `ruido` (0..1) é para não ser sempre perfeito.
 */
export function direcaoFugir(eu, apanhador, r, L, A, obstaculos, passo, ruido = 0, aleatorio = Math.random) {
  let melhor = null;
  let melhorNota = -Infinity;
  const m = medida(L, A);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const dir = { x: Math.cos(ang), y: Math.sin(ang) };
    const futuro = corrigir({ x: eu.x + dir.x * passo, y: eu.y + dir.y * passo }, r, L, A, obstaculos);
    const longe = Math.hypot(futuro.x - apanhador.x, futuro.y - apanhador.y);
    // Distância à parede mais perto: quanto mais perto, pior.
    const parede = Math.min(futuro.x - r, L - r - futuro.x, futuro.y - r, A - r - futuro.y);
    const penaParede = parede < m * 0.12 ? (m * 0.12 - parede) * 2.2 : 0;
    // Se não se mexeu (bateu na parede ou na árvore), não serve.
    const andou = Math.hypot(futuro.x - eu.x, futuro.y - eu.y);
    const penaPreso = andou < passo * 0.4 ? m : 0;
    const nota = longe - penaParede - penaPreso + (aleatorio() - 0.5) * ruido * m * 0.4;
    if (nota > melhorNota) { melhorNota = nota; melhor = dir; }
  }
  return melhor;
}
