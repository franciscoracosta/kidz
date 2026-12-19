// Desenhos das peças do "Constrói com Tijolos" (SVG feito à mão, sem imagens de fora).
// Cada peça desenha-se numa caixa de 100 x 100 por casa: um tijolo (2 x 1) é 200 x 100.
import { PECAS, lerPlanta } from './logic.js';

const SVG = 'xmlns="http://www.w3.org/2000/svg"';

function bloco(w, h, cor, escura, clara) {
  return `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10" fill="${cor}" stroke="${escura}" stroke-width="6"/>`
    + `<rect x="14" y="12" width="${w - 28}" height="10" rx="5" fill="${clara}" opacity="0.7"/>`;
}

function tijolo(w) {
  // Pintinhas para parecer barro.
  const pintas = w > 100
    ? '<circle cx="50" cy="62" r="5"/><circle cx="120" cy="48" r="4"/><circle cx="160" cy="70" r="5"/>'
    : '<circle cx="34" cy="60" r="5"/><circle cx="70" cy="46" r="4"/>';
  return bloco(w, 100, '#d4553f', '#82301f', '#f08a6f') + `<g fill="#a63d2a" opacity="0.55">${pintas}</g>`;
}

function pedra(w) {
  const riscos = w > 100
    ? '<path d="M40 70 q12 -10 26 -2 M120 40 q14 8 30 0 M150 72 q10 -6 20 2"/>'
    : '<path d="M28 66 q12 -10 26 -2 M58 40 q10 6 20 0"/>';
  return bloco(w, 100, '#a9b0b8', '#5d6670', '#d3d8dd')
    + `<g fill="none" stroke="#7b848e" stroke-width="5" stroke-linecap="round">${riscos}</g>`;
}

export const DESENHOS = {
  tijolo: () => tijolo(200),
  meio: () => tijolo(100),
  porta: () => `
    <path d="M8 196 V50 a42 42 0 0 1 84 0 V196 Z" fill="#9a5b2a" stroke="#5a3214" stroke-width="7"/>
    <path d="M36 70 V186 M64 70 V186" stroke="#7a4520" stroke-width="5"/>
    <circle cx="76" cy="120" r="8" fill="#ffd54a" stroke="#a07a10" stroke-width="3"/>`,
  janela: () => `${tijolo(100)}
    <rect x="18" y="16" width="64" height="68" rx="6" fill="#8fd3ff" stroke="#fff" stroke-width="8"/>
    <path d="M50 18 V82 M20 50 H80" stroke="#fff" stroke-width="7"/>
    <path d="M28 26 l14 0 l-14 16 z" fill="#fff" opacity="0.6"/>`,
  telhaE: () => `
    <path d="M100 4 L100 96 L6 96 Z" fill="#e8743b" stroke="#9c3f14" stroke-width="7" stroke-linejoin="round"/>
    <path d="M70 40 L70 92 M40 70 L40 92" stroke="#b9541f" stroke-width="5"/>`,
  telha: () => `
    <rect x="3" y="3" width="94" height="94" rx="6" fill="#e8743b" stroke="#9c3f14" stroke-width="6"/>
    <path d="M6 40 q22 22 44 0 q22 22 44 0 M6 78 q22 22 44 0 q22 22 44 0" fill="none" stroke="#b9541f" stroke-width="5"/>`,
  telhaD: () => `
    <path d="M0 4 L0 96 L94 96 Z" fill="#e8743b" stroke="#9c3f14" stroke-width="7" stroke-linejoin="round"/>
    <path d="M30 40 L30 92 M60 70 L60 92" stroke="#b9541f" stroke-width="5"/>`,
  chamine: () => `
    <circle cx="62" cy="18" r="12" fill="#e3e6ea"/><circle cx="78" cy="10" r="9" fill="#eef0f2"/>
    <rect x="22" y="30" width="56" height="66" rx="5" fill="#d4553f" stroke="#82301f" stroke-width="6"/>
    <rect x="14" y="26" width="72" height="16" rx="5" fill="#6d6f73" stroke="#3d3f42" stroke-width="5"/>
    <path d="M24 64 H76" stroke="#a63d2a" stroke-width="4"/>`,
  pedra: () => pedra(200),
  pedrinha: () => pedra(100),
  portao: () => `
    <rect x="4" y="4" width="192" height="192" rx="10" fill="#a9b0b8" stroke="#5d6670" stroke-width="6"/>
    <path d="M30 196 V96 a70 70 0 0 1 140 0 V196 Z" fill="#7a4520" stroke="#3f230d" stroke-width="7"/>
    <path d="M65 60 V192 M100 30 V192 M135 60 V192" stroke="#3f230d" stroke-width="6"/>
    <path d="M34 120 H166 M34 160 H166" stroke="#3f230d" stroke-width="5"/>
    <circle cx="118" cy="140" r="6" fill="#ffd54a"/>`,
  // A ameia é mais escura e tem uma seteira, para não se confundir com a pedra pequena.
  ameia: () => `${bloco(100, 100, '#8a929c', '#4a525c', '#b9c0c7')}
    <rect x="42" y="30" width="16" height="50" rx="8" fill="#2e333a"/>
    <path d="M30 52 H70" stroke="#2e333a" stroke-width="8" stroke-linecap="round"/>`,
  bandeira: () => `
    <rect x="22" y="4" width="8" height="92" rx="3" fill="#6d4c2f"/>
    <path class="tj-pano" d="M30 8 Q60 0 92 16 Q66 28 30 40 Z" fill="#e53935" stroke="#9b1b17" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="26" cy="5" r="6" fill="#ffd54a"/>
    <rect x="10" y="90" width="32" height="8" rx="3" fill="#6d4c2f"/>`,
};

/** SVG de uma peça, do tamanho certo (w x h casas). */
export function svgPeca(tipo) {
  const p = PECAS[tipo];
  return `<svg ${SVG} viewBox="0 0 ${p.w * 100} ${p.h * 100}" preserveAspectRatio="none">${DESENHOS[tipo]()}</svg>`;
}

/** Desenho da construção acabada, para os cartões do menu (com céu e relva). */
export function svgPlanta(linhas) {
  const planta = lerPlanta(linhas);
  const lado = Math.max(planta.w, planta.h + 1);
  const V = lado * 100;
  const ox = ((lado - planta.w) * 100) / 2;
  const chao = V - 60;
  const pecas = planta.slots.map((s) => {
    const px = ox + s.x * 100;
    const py = chao - (s.y + s.h) * 100;
    return `<svg x="${px}" y="${py}" width="${s.w * 100}" height="${s.h * 100}" viewBox="0 0 ${s.w * 100} ${s.h * 100}" preserveAspectRatio="none">${DESENHOS[s.tipo]()}</svg>`;
  }).join('');
  return `<svg ${SVG} viewBox="0 0 ${V} ${V}">`
    + `<rect width="${V}" height="${V}" fill="#cdeeff"/>`
    + `<circle cx="${V - 70}" cy="70" r="40" fill="#ffd54a"/>`
    + `<rect y="${chao}" width="${V}" height="60" fill="#7cc46b"/>`
    + `${pecas}</svg>`;
}
