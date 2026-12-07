// Desenhos do jogo "Os Dentes": a boca, cada tipo de dente e a Fada Dentinha.
// Tudo feito à mão em SVG (sem imagens de fora).
import { LARGURA, ALTURA, pontosArco } from './logic.js';

const r1 = (n) => Math.round(n * 10) / 10;

/**
 * Coroa de um dente, centrada em (0,0), com w de largura e h de altura.
 * A ponta que morde fica para baixo (+y); a gengiva fica em cima (-y).
 */
export function formaDente(tipo, w, h) {
  const x = w / 2;
  const y = h / 2;
  const t = -y; // topo (gengiva)
  switch (tipo) {
    case 'incisivo': // pá: lados direitos e borda reta para cortar
      return `M${r1(-x * 0.9)} ${r1(t)} L${r1(x * 0.9)} ${r1(t)} L${r1(x)} ${r1(y - 4)} Q${r1(x)} ${r1(y)} ${r1(x - 4)} ${r1(y)} L${r1(-x + 4)} ${r1(y)} Q${r1(-x)} ${r1(y)} ${r1(-x)} ${r1(y - 4)} Z`;
    case 'canino': // bicudo
      return `M${r1(-x * 0.85)} ${r1(t)} L${r1(x * 0.85)} ${r1(t)} L${r1(x)} ${r1(y * 0.15)} Q${r1(x * 0.5)} ${r1(y * 0.6)} 0 ${r1(y)} Q${r1(-x * 0.5)} ${r1(y * 0.6)} ${r1(-x)} ${r1(y * 0.15)} Z`;
    case 'premolar': { // duas bossas
      const b = y * 0.45;
      return `M${r1(-x * 0.85)} ${r1(t)} L${r1(x * 0.85)} ${r1(t)} L${r1(x)} ${r1(b)} Q${r1(x)} ${r1(y)} ${r1(x / 2)} ${r1(y)} Q${r1(x * 0.12)} ${r1(y)} 0 ${r1(b + (y - b) * 0.35)} Q${r1(-x * 0.12)} ${r1(y)} ${r1(-x / 2)} ${r1(y)} Q${r1(-x)} ${r1(y)} ${r1(-x)} ${r1(b)} Z`;
    }
    default: { // molar: três bossas, largo
      const b = y * 0.35;
      const m = b + (y - b) * 0.4;
      return `M${r1(-x * 0.9)} ${r1(t)} L${r1(x * 0.9)} ${r1(t)} L${r1(x)} ${r1(b)} Q${r1(x)} ${r1(y)} ${r1(x * 0.66)} ${r1(y)} Q${r1(x * 0.4)} ${r1(y)} ${r1(x / 3)} ${r1(m)} Q${r1(x / 6)} ${r1(y)} 0 ${r1(y)} Q${r1(-x / 6)} ${r1(y)} ${r1(-x / 3)} ${r1(m)} Q${r1(-x * 0.4)} ${r1(y)} ${r1(-x * 0.66)} ${r1(y)} Q${r1(-x)} ${r1(y)} ${r1(-x)} ${r1(b)} Z`;
    }
  }
}

/** Um dente branco com brilho (string SVG, centrado em 0,0). */
export function svgDente(tipo, w, h) {
  const d = formaDente(tipo, w, h);
  return `<path d="${d}" fill="#fffdf6" stroke="#a8977a" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<path d="M${r1(-w * 0.22)} ${r1(-h * 0.3)} Q${r1(-w * 0.26)} 0 ${r1(-w * 0.18)} ${r1(h * 0.18)}" fill="none" stroke="#ffffff" stroke-width="${r1(Math.max(3, w * 0.1))}" stroke-linecap="round" opacity="0.9"/>`;
}

/** Ícone de um dente para os montes e os cartões (SVG inteiro). */
export function iconeDente(tipo) {
  const dim = { incisivo: [44, 60], canino: [44, 64], premolar: [48, 54], molar: [60, 52] }[tipo];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 80 80"><g>${svgDente(tipo, dim[0], dim[1])}</g></svg>`;
}

/** A boca (lábios, gengivas e língua), sem dentes. `grossura` = largura da gengiva. */
export function svgBoca(grossura) {
  const linha = (arco) => pontosArco(arco).map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join(' ');
  return `
    <ellipse cx="${LARGURA / 2}" cy="${ALTURA / 2}" rx="298" ry="296" fill="#e8576f"/>
    <ellipse cx="${LARGURA / 2}" cy="${ALTURA / 2}" rx="276" ry="274" fill="#6b1a2b"/>
    <ellipse cx="300" cy="350" rx="130" ry="92" fill="#ef7f92"/>
    <path d="M300 285 Q296 350 300 420" stroke="#d9667b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="${linha('cima')}" fill="none" stroke="#f6a7b8" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${linha('baixo')}" fill="none" stroke="#f6a7b8" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Moeda dourada (prémio da fada). */
export const svgMoeda = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#f5b70a" stroke="#b9800a" stroke-width="4"/><circle cx="30" cy="30" r="19" fill="none" stroke="#ffd95a" stroke-width="3"/><path d="M23 22 h14 l-2 12 q-5 6 -10 0 z" fill="#fff8de" stroke="#b9800a" stroke-width="2" stroke-linejoin="round"/></svg>`;

/**
 * A Fada Dentinha: personagem original do kidz.
 * Cabelo lilás apanhado, vestido cor-de-rosa, asas azuis e uma varinha com um dente-estrela.
 */
export const svgFada = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160">
  <g class="fada-asas">
    <ellipse cx="38" cy="78" rx="30" ry="20" transform="rotate(-25 38 78)" fill="#bfe8ff" stroke="#7cc3ec" stroke-width="3" opacity="0.92"/>
    <ellipse cx="102" cy="78" rx="30" ry="20" transform="rotate(25 102 78)" fill="#bfe8ff" stroke="#7cc3ec" stroke-width="3" opacity="0.92"/>
    <ellipse cx="44" cy="104" rx="20" ry="13" transform="rotate(20 44 104)" fill="#d8f1ff" stroke="#7cc3ec" stroke-width="3" opacity="0.92"/>
    <ellipse cx="96" cy="104" rx="20" ry="13" transform="rotate(-20 96 104)" fill="#d8f1ff" stroke="#7cc3ec" stroke-width="3" opacity="0.92"/>
  </g>
  <path d="M70 84 L46 138 Q70 148 94 138 Z" fill="#ff8fb8" stroke="#e0679a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 130 Q58 124 66 132 Q74 124 82 132 Q88 126 92 132" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 140 L58 154 M80 140 L82 154" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>
  <path d="M60 94 L36 76" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>
  <path d="M80 94 L104 70" stroke="#f2c29b" stroke-width="5" stroke-linecap="round"/>
  <path d="M104 70 L118 40" stroke="#b07a3c" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(120 34) rotate(15)">
    <path d="M0 -15 L4 -5 L15 -5 L6 2 L10 13 L0 6 L-10 13 L-6 2 L-15 -5 L-4 -5 Z" fill="#ffe14d" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-4 -4 h8 l-1 6 q-3 3 -6 0 z" fill="#fff" stroke="#c9a400" stroke-width="1.2"/>
  </g>
  <circle cx="70" cy="40" r="25" fill="#c49be8"/>
  <circle cx="70" cy="14" r="11" fill="#c49be8"/>
  <circle cx="70" cy="56" r="22" fill="#ffe1c7" stroke="#e8b996" stroke-width="2"/>
  <path d="M48 50 Q56 34 70 38 Q84 34 92 50 Q84 42 70 44 Q56 42 48 50 Z" fill="#c49be8"/>
  <circle cx="62" cy="56" r="3.4" fill="#3b2a55"/>
  <circle cx="78" cy="56" r="3.4" fill="#3b2a55"/>
  <circle cx="63.2" cy="54.8" r="1.1" fill="#fff"/>
  <circle cx="79.2" cy="54.8" r="1.1" fill="#fff"/>
  <circle cx="56" cy="64" r="4" fill="#ffa9b9" opacity="0.8"/>
  <circle cx="84" cy="64" r="4" fill="#ffa9b9" opacity="0.8"/>
  <path d="M62 66 Q70 74 78 66" fill="#fff" stroke="#b8475f" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M66 22 L70 12 L74 22 Z" fill="#ffe14d" stroke="#e0a800" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
