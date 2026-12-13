// Desenhos originais (SVG feito à mão) do jogo "Caça ao Tesouro".
// Sem DOM: só texto SVG. Cada sítio cabe numa caixa de -50 a 50, centrado em 0,0.
// O traço (contorno) é posto por quem desenha, à volta de cada desenho.

export const TRACO = 'stroke="#3b2a55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

export const SITIOS = {
  casa:
    '<rect x="-34" y="-6" width="68" height="46" fill="#ffcf9e"/>' +
    '<path d="M-44 -4 L0 -42 L44 -4 Z" fill="#e5533d"/>' +
    '<rect x="-10" y="14" width="20" height="26" fill="#8d5a3b"/>' +
    '<rect x="-28" y="6" width="14" height="14" fill="#9fe0ff"/>' +
    '<rect x="14" y="6" width="14" height="14" fill="#9fe0ff"/>' +
    '<rect x="18" y="-36" width="9" height="18" fill="#b0503e"/>',
  arvore:
    '<rect x="-8" y="6" width="16" height="40" fill="#8d5a3b"/>' +
    '<circle cx="0" cy="-18" r="26" fill="#43a047"/>' +
    '<circle cx="-22" cy="-2" r="18" fill="#4caf50"/>' +
    '<circle cx="22" cy="-2" r="18" fill="#4caf50"/>' +
    '<circle cx="-10" cy="-20" r="4" fill="#e53935"/><circle cx="12" cy="-8" r="4" fill="#e53935"/><circle cx="6" cy="-30" r="4" fill="#e53935"/>',
  pedra:
    '<path d="M-44 36 Q-46 6 -26 -10 Q-14 -30 8 -26 Q34 -24 42 4 Q48 24 40 36 Z" fill="#9e9e9e"/>' +
    '<path d="M-20 -2 Q-8 -14 6 -10" fill="none"/><path d="M14 10 Q24 14 28 26" fill="none"/>' +
    '<ellipse cx="-14" cy="-10" rx="8" ry="4" fill="#fff" opacity=".45" stroke="none"/>',
  barco:
    '<path d="M-44 14 L44 14 L30 38 L-30 38 Z" fill="#c0703a"/>' +
    '<rect x="-3" y="-42" width="6" height="56" fill="#8d5a3b"/>' +
    '<path d="M3 -40 L36 6 L3 6 Z" fill="#fff"/>' +
    '<path d="M-3 -32 L-30 6 L-3 6 Z" fill="#ffe14d"/>' +
    '<circle cx="-18" cy="26" r="4" fill="#fff"/><circle cx="0" cy="26" r="4" fill="#fff"/><circle cx="18" cy="26" r="4" fill="#fff"/>',
  poco:
    '<rect x="-30" y="-4" width="60" height="42" fill="#bdbdbd"/>' +
    '<path d="M-30 10 L30 10 M-30 24 L30 24 M-10 -4 L-10 10 M14 10 L14 24 M-14 24 L-14 38 M10 24 L10 38" fill="none"/>' +
    '<rect x="-30" y="-46" width="5" height="44" fill="#8d5a3b"/><rect x="25" y="-46" width="5" height="44" fill="#8d5a3b"/>' +
    '<path d="M-40 -40 L0 -50 L40 -40 Z" fill="#e5533d"/>' +
    '<path d="M0 -40 L0 -22" fill="none"/><rect x="-7" y="-22" width="14" height="12" fill="#a1887f"/>',
  tenda:
    '<path d="M-46 40 L0 -40 L46 40 Z" fill="#ff8a65"/>' +
    '<path d="M-14 -16 L-2 -36 M14 -16 L2 -36" fill="none"/>' +
    '<path d="M-14 40 L0 6 L14 40 Z" fill="#5d4037"/>' +
    '<path d="M0 -40 L0 -50 L14 -46 L0 -42" fill="#ffe14d"/>' +
    '<path d="M-23 0 L23 0" fill="none" stroke-dasharray="6 6"/>',
  barril:
    '<path d="M-28 -40 Q-40 0 -28 40 L28 40 Q40 0 28 -40 Z" fill="#c68642"/>' +
    '<path d="M-33 -22 Q0 -18 33 -22 M-33 22 Q0 26 33 22" fill="none" stroke-width="5"/>' +
    '<path d="M-10 -40 Q-14 0 -10 40 M10 -40 Q14 0 10 40" fill="none"/>' +
    '<ellipse cx="0" cy="-40" rx="28" ry="6" fill="#a0522d"/>',
  farol:
    '<path d="M-20 44 L-12 -20 L12 -20 L20 44 Z" fill="#fff"/>' +
    '<path d="M-18 30 L18 30 L16 14 L-16 14 Z M-15 0 L15 0 L14 -12 L-14 -12 Z" fill="#e53935"/>' +
    '<rect x="-14" y="-36" width="28" height="16" fill="#ffe14d"/>' +
    '<path d="M-18 -36 L0 -50 L18 -36 Z" fill="#e53935"/>' +
    '<path d="M-24 -30 L-44 -38 L-44 -22 Z M24 -30 L44 -38 L44 -22 Z" fill="#fff59d" opacity=".9"/>',
  ponte:
    '<path d="M-48 12 Q0 -28 48 12 L48 24 Q0 -14 -48 24 Z" fill="#a1887f"/>' +
    '<path d="M-36 4 L-36 -16 M-18 -6 L-18 -24 M0 -10 L0 -28 M18 -6 L18 -24 M36 4 L36 -16" fill="none" stroke-width="4"/>' +
    '<path d="M-36 -16 Q0 -44 36 -16" fill="none" stroke-width="4"/>' +
    '<path d="M-48 36 Q-30 30 -12 36 Q6 42 24 36 Q36 32 48 36" fill="none" stroke="#3fa9f5" stroke-width="5"/>',
  flor:
    '<path d="M0 6 L0 46" fill="none" stroke="#2e7d32" stroke-width="6"/>' +
    '<path d="M0 30 Q-20 18 -26 30 Q-14 40 0 32" fill="#66bb6a"/>' +
    '<circle cx="0" cy="-34" r="14" fill="#ba68c8"/><circle cx="18" cy="-20" r="14" fill="#ba68c8"/><circle cx="-18" cy="-20" r="14" fill="#ba68c8"/>' +
    '<circle cx="11" cy="0" r="14" fill="#ba68c8"/><circle cx="-11" cy="0" r="14" fill="#ba68c8"/>' +
    '<circle cx="0" cy="-16" r="11" fill="#ffe14d"/>',
  vaso:
    '<path d="M-26 0 L26 0 L18 44 L-18 44 Z" fill="#e07a3f"/>' +
    '<rect x="-30" y="-8" width="60" height="12" fill="#ef8f52"/>' +
    '<path d="M0 -8 Q-4 -30 -22 -42 M0 -8 Q2 -34 4 -48 M0 -8 Q8 -30 26 -38" fill="none" stroke="#2e7d32" stroke-width="5"/>' +
    '<ellipse cx="-22" cy="-42" rx="9" ry="5" fill="#66bb6a"/><ellipse cx="26" cy="-38" rx="9" ry="5" fill="#66bb6a"/>',
  balde:
    '<path d="M-28 -14 L28 -14 L20 40 L-20 40 Z" fill="#3fa9f5"/>' +
    '<ellipse cx="0" cy="-14" rx="28" ry="7" fill="#90caf9"/>' +
    '<path d="M-28 -14 Q0 -60 28 -14" fill="none" stroke-width="4"/>' +
    '<circle cx="0" cy="14" r="8" fill="#ffe14d"/>',
  carro:
    '<path d="M-46 22 L-46 4 Q-44 -2 -34 -4 L-22 -26 L18 -26 L32 -4 Q46 -2 46 8 L46 22 Z" fill="#e53935"/>' +
    '<path d="M-16 -20 L-2 -20 L-2 -6 L-26 -6 Z M4 -20 L16 -20 L26 -6 L4 -6 Z" fill="#9fe0ff"/>' +
    '<circle cx="-26" cy="24" r="11" fill="#424242"/><circle cx="26" cy="24" r="11" fill="#424242"/>' +
    '<circle cx="-26" cy="24" r="4" fill="#bdbdbd"/><circle cx="26" cy="24" r="4" fill="#bdbdbd"/>',
  caixa:
    '<path d="M-38 -10 L0 -26 L38 -10 L0 6 Z" fill="#e8b878"/>' +
    '<path d="M-38 -10 L0 6 L0 44 L-38 28 Z" fill="#d49a55"/>' +
    '<path d="M38 -10 L0 6 L0 44 L38 28 Z" fill="#c4863f"/>' +
    '<path d="M-19 -18 L19 -2 L19 36" fill="none" stroke="#fff59d" stroke-width="5"/>',
  mesa:
    '<rect x="-46" y="-12" width="92" height="12" rx="3" fill="#a1887f"/>' +
    '<rect x="-40" y="0" width="9" height="42" fill="#8d6e63"/><rect x="31" y="0" width="9" height="42" fill="#8d6e63"/>' +
    '<path d="M-20 -12 L-16 -32 L-4 -32 L0 -12 Z" fill="#fff"/>' +
    '<circle cx="20" cy="-20" r="9" fill="#ff7043"/>',
};

/** Fundo da ilha (quadro de 1000 x 700). */
export const ILHA =
  '<rect width="1000" height="700" fill="#7fd3f7"/>' +
  '<path d="M0 90 Q60 70 120 90 T240 90 T360 90 T480 90 T600 90 T720 90 T840 90 T960 90 T1080 90" fill="none" stroke="#b3e5fc" stroke-width="6"/>' +
  '<path d="M0 640 Q60 620 120 640 T240 640 T360 640 T480 640 T600 640 T720 640 T840 640 T960 640 T1080 640" fill="none" stroke="#b3e5fc" stroke-width="6"/>' +
  '<path d="M60 160 Q20 360 80 560 Q300 660 520 630 Q800 660 930 540 Q990 340 920 150 Q700 60 480 80 Q240 60 60 160 Z" fill="#f6dc9a" stroke="#e0bf6e" stroke-width="8"/>' +
  '<path d="M130 210 Q100 360 150 500 Q330 580 520 560 Q760 580 860 480 Q900 340 850 210 Q680 140 490 150 Q290 140 130 210 Z" fill="#9ccc65" opacity=".85"/>' +
  '<g fill="#7cb342" opacity=".7"><circle cx="230" cy="260" r="6"/><circle cx="700" cy="230" r="6"/><circle cx="420" cy="470" r="6"/><circle cx="780" cy="420" r="6"/><circle cx="300" cy="420" r="5"/><circle cx="560" cy="300" r="5"/></g>' +
  '<path d="M150 600 l14 -8 M820 590 l12 -10 M90 300 l-10 6" stroke="#e0bf6e" stroke-width="5" stroke-linecap="round"/>';

/** Baú do tesouro (caixa -60..60). aberto = com moedas a brilhar. */
export function bau(aberto) {
  const tampa = aberto
    ? '<path d="M-46 -20 L-38 -54 L38 -54 L46 -20 Z" fill="#a0522d"/><path d="M-38 -54 L38 -54" fill="none" stroke="#ffc83d" stroke-width="6"/>' +
      '<g stroke="#c79100" stroke-width="2"><circle cx="-22" cy="-22" r="10" fill="#ffd54f"/><circle cx="0" cy="-28" r="10" fill="#ffd54f"/><circle cx="22" cy="-22" r="10" fill="#ffd54f"/><circle cx="-10" cy="-14" r="10" fill="#ffd54f"/><circle cx="12" cy="-14" r="10" fill="#ffd54f"/></g>' +
      '<path d="M-40 -60 l6 6 M40 -62 l-6 8 M0 -70 l0 10" stroke="#fff176" stroke-width="5"/>'
    : '<path d="M-48 -14 Q-48 -46 0 -46 Q48 -46 48 -14 Z" fill="#a0522d"/>' +
      '<path d="M-24 -44 L-24 -14 M24 -44 L24 -14" fill="none" stroke="#ffc83d" stroke-width="6"/>';
  return `<g ${TRACO}>${tampa}` +
    '<rect x="-48" y="-14" width="96" height="56" rx="6" fill="#b5652b"/>' +
    '<path d="M-24 -14 L-24 42 M24 -14 L24 42" fill="none" stroke="#ffc83d" stroke-width="6"/>' +
    '<rect x="-9" y="-6" width="18" height="20" rx="3" fill="#ffc83d"/><circle cx="0" cy="3" r="3" fill="#3b2a55"/></g>';
}

/** Papagaio pirata original, o Louro (caixa -60..60). */
export const PAPAGAIO =
  `<g ${TRACO}>` +
  '<path d="M-6 30 L-14 58 M6 30 L4 58" fill="none" stroke="#ffa726" stroke-width="5"/>' +
  '<path d="M-10 40 Q-30 50 -24 60 L-4 40 Z" fill="#1e88e5"/>' +
  '<ellipse cx="0" cy="8" rx="26" ry="34" fill="#43a047"/>' +
  '<path d="M-22 0 Q-42 20 -26 40 Q-12 30 -12 6 Z" fill="#2e7d32"/>' +
  '<circle cx="0" cy="-26" r="22" fill="#e53935"/>' +
  '<path d="M14 -30 Q34 -26 30 -10 Q24 -14 14 -16 Z" fill="#ffca28"/>' +
  '<circle cx="4" cy="-32" r="7" fill="#fff"/><circle cx="6" cy="-32" r="3.5" fill="#3b2a55" stroke="none"/>' +
  '<path d="M-22 -36 Q0 -62 22 -36 Z" fill="#3b2a55"/>' +
  '<circle cx="0" cy="-46" r="4" fill="#fff" stroke="none"/>' +
  '<path d="M-26 -36 L26 -36" fill="none" stroke-width="5"/>' +
  '</g>';

/** Pergaminho enrolado (a pista), caixa -40..40. */
export const PERGAMINHO =
  `<g ${TRACO}>` +
  '<rect x="-30" y="-20" width="60" height="40" fill="#fff3c4"/>' +
  '<ellipse cx="-30" cy="0" rx="8" ry="22" fill="#f3d98b"/><ellipse cx="30" cy="0" rx="8" ry="22" fill="#f3d98b"/>' +
  '<path d="M-14 -6 L14 -6 M-14 6 L8 6" fill="none" stroke-width="3"/>' +
  '<path d="M-4 20 L-8 34 M4 20 L8 34" fill="none" stroke="#e53935" stroke-width="4"/>' +
  '</g>';

/** Seta grossa a apontar para a direita (caixa -50..50); roda-se para as outras direções. */
export const SETA = `<path d="M-40 -12 L10 -12 L10 -32 L44 0 L10 32 L10 12 L-40 12 Z" fill="#ff7043" ${TRACO}/>`;
