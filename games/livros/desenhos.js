// Desenhos originais (SVG feito à mão) do jogo "Livros".
// Sem DOM: só texto SVG. Cada coisa cabe numa caixa de -50 a 50, centrada em 0,0.
// Os fundos ocupam 400 x 300. O traço (contorno) é posto por quem desenha.

export const TRACO = 'stroke="#3b2a55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

const olho = (x, y, r = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3b2a55" stroke="none"/>`;
const olhos = (x1, x2, y, r) => olho(x1, y, r) + olho(x2, y, r);
const sorriso = (x, y, w = 6) => `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none"/>`;
const bochechas = (x1, x2, y) =>
  `<circle cx="${x1}" cy="${y}" r="4" fill="#ff8a80" stroke="none" opacity=".6"/><circle cx="${x2}" cy="${y}" r="4" fill="#ff8a80" stroke="none" opacity=".6"/>`;

// Uma criança de frente. cabelo = desenho do cabelo; roupa = cor da camisola.
function crianca(cabelo, roupa, calcas, extra = '') {
  return (
    `<rect x="-14" y="22" width="11" height="26" rx="4" fill="${calcas}"/>` +
    `<rect x="3" y="22" width="11" height="26" rx="4" fill="${calcas}"/>` +
    '<ellipse cx="-9" cy="48" rx="9" ry="4" fill="#5d4037"/><ellipse cx="9" cy="48" rx="9" ry="4" fill="#5d4037"/>' +
    `<path d="M-18 -6 Q-30 10 -26 22 M18 -6 Q30 10 26 22" fill="none" stroke-width="8" stroke="${roupa}"/>` +
    `<path d="M-18 -8 Q0 -14 18 -8 L20 26 L-20 26 Z" fill="${roupa}"/>` +
    '<circle cx="-26" cy="23" r="5" fill="#ffcc9e"/><circle cx="26" cy="23" r="5" fill="#ffcc9e"/>' +
    '<circle cx="0" cy="-28" r="19" fill="#ffcc9e"/>' +
    cabelo + olhos(-7, 7, -28) + sorriso(0, -20, 6) + bochechas(-12, 12, -21) + extra
  );
}

// O traço fica com a mesma grossura no ecrã, seja a coisa grande ou pequena.
const traco = (s) => TRACO.replace('stroke-width="3"', `stroke-width="${(3 / Math.max(0.6, Math.sqrt(s))).toFixed(2)}"`);

export const COISAS = {
  // ---------- pessoas e animais ----------
  bia: crianca(
    '<path d="M-20 -30 Q-22 -52 0 -50 Q22 -52 20 -30 Q12 -42 -2 -40 Q-12 -40 -20 -30 Z" fill="#8d4f2a"/>' +
    '<path d="M-19 -32 Q-30 -20 -26 -6 L-18 -14 Z M19 -32 Q30 -20 26 -6 L18 -14 Z" fill="#8d4f2a"/>' +
    '<circle cx="16" cy="-46" r="6" fill="#ff4f8b"/>',
    '#ff6fa5', '#5c6bc0'),
  to: crianca(
    '<path d="M-19 -32 Q-20 -50 0 -49 Q20 -50 19 -32 Q14 -40 6 -38 Q-2 -44 -10 -38 Q-15 -38 -19 -32 Z" fill="#f2b33d"/>',
    '#29b6f6', '#455a64'),
  gato:
    '<path d="M24 22 Q46 16 40 -6" fill="none" stroke-width="7" stroke="#ff9f43"/>' +
    '<ellipse cx="0" cy="22" rx="28" ry="22" fill="#ff9f43"/>' +
    '<path d="M-14 22 L-14 0 M14 22 L14 0" fill="none" stroke="#e67e22" stroke-width="3"/>' +
    '<path d="M-24 -26 L-20 -48 L-6 -34 Z M24 -26 L20 -48 L6 -34 Z" fill="#ff9f43"/>' +
    '<circle cx="0" cy="-18" r="22" fill="#ff9f43"/>' +
    olhos(-8, 8, -20, 3.5) + '<path d="M-3 -12 L3 -12 L0 -9 Z" fill="#ff6f91"/>' +
    '<path d="M-6 -6 Q0 -2 6 -6" fill="none"/>' +
    '<path d="M-10 -10 L-26 -14 M-10 -7 L-26 -4 M10 -10 L26 -14 M10 -7 L26 -4" fill="none" stroke-width="1.5"/>' +
    '<ellipse cx="-12" cy="42" rx="8" ry="5" fill="#ffd2a1"/><ellipse cx="12" cy="42" rx="8" ry="5" fill="#ffd2a1"/>',
  cadela:
    '<path d="M30 6 Q44 -4 42 -18" fill="none" stroke-width="6" stroke="#fff"/>' +
    '<ellipse cx="6" cy="14" rx="34" ry="20" fill="#fff"/>' +
    '<circle cx="12" cy="8" r="7" fill="#3b2a55" stroke="none"/><circle cx="26" cy="20" r="5" fill="#3b2a55" stroke="none"/>' +
    '<rect x="-22" y="26" width="10" height="20" rx="4" fill="#fff"/><rect x="22" y="26" width="10" height="20" rx="4" fill="#fff"/>' +
    '<circle cx="-24" cy="-12" r="20" fill="#fff"/>' +
    '<path d="M-40 -24 Q-50 -6 -42 6 Q-34 -6 -36 -20 Z M-10 -26 Q0 -10 -6 2 Q-14 -8 -14 -22 Z" fill="#8d6e63"/>' +
    olhos(-30, -18, -14, 3.2) + '<ellipse cx="-24" cy="-4" rx="5" ry="3.5" fill="#3b2a55"/>' +
    '<path d="M-24 2 Q-24 10 -18 10" fill="none" stroke="#ff6f91" stroke-width="4"/>' +
    '<path d="M-38 4 L-12 4" fill="none" stroke="#e53935" stroke-width="5"/>',
  sapo:
    '<ellipse cx="0" cy="18" rx="38" ry="26" fill="#66bb6a"/>' +
    '<ellipse cx="0" cy="26" rx="24" ry="14" fill="#c5e1a5"/>' +
    '<circle cx="-18" cy="-12" r="14" fill="#66bb6a"/><circle cx="18" cy="-12" r="14" fill="#66bb6a"/>' +
    '<circle cx="-18" cy="-13" r="8" fill="#fff"/><circle cx="18" cy="-13" r="8" fill="#fff"/>' +
    olhos(-17, 17, -13, 4) + '<path d="M-20 8 Q0 22 20 8" fill="none"/>' +
    bochechas(-26, 26, 6) +
    '<path d="M-36 40 Q-48 44 -46 34 M36 40 Q48 44 46 34" fill="#66bb6a"/>',
  vaca:
    '<rect x="-34" y="22" width="10" height="24" fill="#fff"/><rect x="-14" y="22" width="10" height="24" fill="#fff"/>' +
    '<rect x="10" y="22" width="10" height="24" fill="#fff"/><rect x="28" y="22" width="10" height="24" fill="#fff"/>' +
    '<path d="M44 0 Q50 12 46 22" fill="none"/>' +
    '<rect x="-38" y="-14" width="82" height="42" rx="18" fill="#fff"/>' +
    '<path d="M-6 -14 Q4 0 -4 10 Q-16 6 -14 -14 Z M20 4 Q34 0 34 16 Q22 22 18 14 Z" fill="#3b2a55" stroke="none"/>' +
    '<path d="M-48 -34 L-42 -26 M-22 -34 L-28 -26" fill="none" stroke-width="5" stroke="#d7ccc8"/>' +
    '<ellipse cx="-35" cy="-14" rx="16" ry="18" fill="#fff"/>' +
    '<ellipse cx="-35" cy="0" rx="13" ry="9" fill="#ffb3c1"/>' +
    '<circle cx="-40" cy="0" r="2" fill="#3b2a55" stroke="none"/><circle cx="-30" cy="0" r="2" fill="#3b2a55" stroke="none"/>' +
    olhos(-41, -29, -18, 3) +
    '<ellipse cx="8" cy="30" rx="8" ry="5" fill="#ffb3c1"/>',
  pato:
    '<ellipse cx="6" cy="20" rx="34" ry="22" fill="#ffe14d"/>' +
    '<path d="M24 6 Q42 0 40 14 Q34 22 24 18 Z" fill="#ffd400"/>' +
    '<path d="M-6 12 Q8 24 20 14" fill="none"/>' +
    '<circle cx="-16" cy="-16" r="18" fill="#ffe14d"/>' +
    '<path d="M-34 -12 L-48 -8 L-34 -2 Z" fill="#ff9800"/>' +
    olho(-20, -20, 3.5) + bochechas(-10, -10, -10),
  galo:
    '<path d="M18 -6 Q44 -30 40 6 Q50 -14 46 18 Q36 26 18 18 Z" fill="#1e88e5"/>' +
    '<path d="M24 -2 Q40 -18 38 10" fill="none" stroke="#43a047" stroke-width="5"/>' +
    '<ellipse cx="0" cy="12" rx="26" ry="22" fill="#fff3e0"/>' +
    '<path d="M-6 32 L-6 48 M6 32 L6 48 M-12 48 L0 48 M0 48 L12 48" fill="none" stroke="#ff9800" stroke-width="4"/>' +
    '<circle cx="-12" cy="-20" r="15" fill="#fff3e0"/>' +
    '<path d="M-22 -32 Q-20 -46 -12 -36 Q-8 -50 -2 -36 Q4 -46 2 -30 Z" fill="#e53935"/>' +
    '<path d="M-27 -20 L-40 -16 L-27 -12 Z" fill="#ffb300"/>' +
    '<path d="M-24 -10 Q-26 0 -20 2 Q-16 -4 -18 -10 Z" fill="#e53935"/>' +
    olho(-16, -22, 3) +
    '<path d="M-10 6 Q6 20 18 8" fill="none"/>',
  peixe:
    '<path d="M26 0 L48 -18 L44 0 L48 18 Z" fill="#ff7043"/>' +
    '<ellipse cx="-4" cy="0" rx="34" ry="22" fill="#ff8a65"/>' +
    '<path d="M-2 -20 Q8 -34 18 -16" fill="#ff7043"/>' +
    '<path d="M4 -14 Q12 0 4 14 M14 -12 Q22 0 14 12" fill="none" stroke-width="2"/>' +
    olho(-22, -4, 4) + '<path d="M-36 6 Q-32 10 -28 8" fill="none"/>',
  passaro:
    '<path d="M18 4 L40 -6 L36 10 Z" fill="#1e88e5"/>' +
    '<ellipse cx="0" cy="6" rx="26" ry="20" fill="#42a5f5"/>' +
    '<ellipse cx="-2" cy="12" rx="14" ry="10" fill="#e3f2fd"/>' +
    '<path d="M4 -4 Q22 -30 30 -10 Q20 0 4 2 Z" fill="#1e88e5"/>' +
    '<circle cx="-18" cy="-10" r="13" fill="#42a5f5"/>' +
    '<path d="M-30 -10 L-42 -6 L-30 -3 Z" fill="#ffb300"/>' + olho(-21, -12, 3),
  dragao:
    '<path d="M24 22 Q48 26 46 4 Q44 -6 36 -4" fill="none" stroke="#26a69a" stroke-width="9"/>' +
    '<path d="M4 -10 Q26 -40 40 -20 Q28 -18 22 -4 Z" fill="#80cbc4"/>' +
    '<ellipse cx="8" cy="18" rx="28" ry="26" fill="#26a69a"/>' +
    '<ellipse cx="4" cy="24" rx="16" ry="18" fill="#fff59d"/>' +
    '<path d="M-2 16 L10 16 M-4 26 L12 26 M-2 36 L10 36" fill="none" stroke-width="1.5"/>' +
    '<rect x="-14" y="38" width="12" height="12" rx="4" fill="#26a69a"/><rect x="16" y="38" width="12" height="12" rx="4" fill="#26a69a"/>' +
    '<ellipse cx="-14" cy="-22" rx="22" ry="18" fill="#26a69a"/>' +
    '<ellipse cx="-30" cy="-16" rx="12" ry="9" fill="#4db6ac"/>' +
    '<circle cx="-36" cy="-18" r="1.8" fill="#3b2a55" stroke="none"/>' +
    '<path d="M-20 -38 L-24 -48 L-14 -40 M-6 -38 L-4 -48 L2 -36" fill="#ffb300"/>' +
    olhos(-18, -6, -26, 3.4) + '<path d="M-30 -8 Q-22 -4 -16 -10" fill="none"/>',

  // ---------- casa ----------
  casa:
    '<rect x="-34" y="-6" width="68" height="50" fill="#ffcf9e"/>' +
    '<path d="M-44 -4 L0 -44 L44 -4 Z" fill="#e5533d"/>' +
    '<rect x="-10" y="16" width="20" height="28" fill="#8d5a3b"/>' +
    '<rect x="-28" y="6" width="14" height="14" fill="#9fe0ff"/><rect x="14" y="6" width="14" height="14" fill="#9fe0ff"/>' +
    '<rect x="18" y="-38" width="9" height="18" fill="#b0503e"/>',
  mesa:
    '<rect x="-46" y="-12" width="92" height="12" rx="3" fill="#a1683a"/>' +
    '<rect x="-40" y="0" width="9" height="46" fill="#8d5a3b"/><rect x="31" y="0" width="9" height="46" fill="#8d5a3b"/>' +
    '<path d="M-14 -12 L-10 -24 L10 -24 L14 -12 Z" fill="#fff"/><circle cx="0" cy="-30" r="6" fill="#e53935"/>',
  cama:
    '<rect x="-46" y="-30" width="10" height="72" fill="#8d5a3b"/><rect x="36" y="-10" width="10" height="52" fill="#8d5a3b"/>' +
    '<rect x="-38" y="4" width="76" height="22" rx="4" fill="#fff"/>' +
    '<path d="M-14 0 L38 0 L38 26 L-14 26 Z" fill="#7986cb"/>' +
    '<path d="M-6 6 L-6 22 M8 6 L8 22 M22 6 L22 22" fill="none" stroke="#9fa8da" stroke-width="3"/>' +
    '<ellipse cx="-24" cy="-2" rx="12" ry="8" fill="#fff"/>',
  sofa:
    '<rect x="-40" y="-26" width="80" height="34" rx="12" fill="#ef5350"/>' +
    '<rect x="-48" y="-6" width="18" height="40" rx="8" fill="#e53935"/><rect x="30" y="-6" width="18" height="40" rx="8" fill="#e53935"/>' +
    '<rect x="-32" y="6" width="64" height="22" rx="6" fill="#ef9a9a"/>' +
    '<path d="M0 6 L0 28" fill="none"/>' +
    '<path d="M-42 34 L-42 44 M42 34 L42 44" fill="none" stroke-width="5"/>',
  janela:
    '<rect x="-38" y="-38" width="76" height="76" rx="4" fill="#9fe0ff"/>' +
    '<path d="M0 -38 L0 38 M-38 0 L38 0" fill="none" stroke-width="5" stroke="#fff"/>' +
    '<rect x="-38" y="-38" width="76" height="76" rx="4" fill="none" stroke-width="4"/>' +
    '<path d="M-48 -42 Q-40 0 -48 44 L-36 44 Q-30 0 -36 -42 Z M48 -42 Q40 0 48 44 L36 44 Q30 0 36 -42 Z" fill="#ffb74d"/>' +
    '<circle cx="18" cy="-18" r="8" fill="#ffe14d" stroke="none"/>' +
    '<rect x="-46" y="38" width="92" height="8" fill="#fff"/>',
  forno:
    '<rect x="-40" y="-40" width="80" height="84" rx="6" fill="#cfd8dc"/>' +
    '<rect x="-30" y="-16" width="60" height="44" rx="4" fill="#ffb74d"/>' +
    '<rect x="-30" y="-16" width="60" height="44" rx="4" fill="#ff7043" opacity=".4" stroke="none"/>' +
    '<path d="M-18 14 L18 14 L14 4 L-14 4 Z" fill="#8d5a3b"/>' +
    '<circle cx="-24" cy="-30" r="4" fill="#fff"/><circle cx="-10" cy="-30" r="4" fill="#fff"/><circle cx="4" cy="-30" r="4" fill="#fff"/>' +
    '<rect x="-20" y="-26" width="40" height="0" fill="none"/><path d="M-20 34 L20 34" fill="none" stroke-width="5"/>',

  // ---------- comida ----------
  uva:
    '<path d="M0 -34 Q6 -44 14 -46" fill="none" stroke="#6d4c41" stroke-width="4"/>' +
    '<path d="M2 -34 Q20 -48 28 -34 Q16 -30 2 -34 Z" fill="#7cb342"/>' +
    [[-14, -22], [0, -24], [14, -22], [-20, -6], [-6, -8], [8, -8], [20, -6], [-12, 8], [2, 8], [16, 8], [-4, 22], [10, 22], [3, 36]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#8e44ad"/>`).join('') +
    '<circle cx="-16" cy="-24" r="2.5" fill="#fff" stroke="none" opacity=".7"/>',
  bolo:
    '<ellipse cx="0" cy="36" rx="46" ry="8" fill="#e0e0e0"/>' +
    '<rect x="-36" y="-4" width="72" height="38" rx="6" fill="#d7a26c"/>' +
    '<path d="M-36 2 Q-30 14 -22 4 Q-14 16 -6 4 Q2 16 10 4 Q18 16 26 4 Q32 14 36 2 L36 -4 L-36 -4 Z" fill="#ff8fb1"/>' +
    '<rect x="-36" y="-10" width="72" height="8" rx="4" fill="#ff8fb1"/>' +
    '<rect x="-3" y="-34" width="6" height="22" fill="#4fc3f7"/>' +
    '<path d="M0 -36 Q-6 -44 0 -50 Q6 -44 0 -36 Z" fill="#ffb300"/>' +
    '<circle cx="-22" cy="-14" r="4" fill="#e53935"/><circle cx="20" cy="-14" r="4" fill="#e53935"/>',
  sopa:
    '<ellipse cx="0" cy="-6" rx="44" ry="12" fill="#ff9800"/>' +
    '<path d="M-44 -6 Q-40 36 0 38 Q40 36 44 -6 Q0 10 -44 -6 Z" fill="#fff"/>' +
    '<path d="M-30 -6 Q-30 26 0 28" fill="none" stroke="#4fc3f7" stroke-width="4"/>' +
    '<circle cx="-12" cy="-6" r="4" fill="#66bb6a" stroke="none"/><circle cx="10" cy="-8" r="4" fill="#ffe082" stroke="none"/>' +
    '<path d="M-10 -24 Q-16 -32 -10 -40 M4 -24 Q-2 -32 4 -42 M18 -24 Q12 -32 18 -40" fill="none" stroke="#b0bec5" stroke-width="3"/>' +
    '<path d="M24 -14 L44 -44" fill="none" stroke="#9e9e9e" stroke-width="5"/>',
  pera:
    '<path d="M0 -30 Q2 -42 8 -46" fill="none" stroke="#6d4c41" stroke-width="4"/>' +
    '<path d="M4 -38 Q22 -50 26 -36 Q14 -30 4 -38 Z" fill="#7cb342"/>' +
    '<path d="M0 -32 Q-14 -32 -14 -12 Q-14 -2 -24 10 Q-34 40 0 44 Q34 40 24 10 Q14 -2 14 -12 Q14 -32 0 -32 Z" fill="#c5e15a"/>' +
    '<ellipse cx="-10" cy="16" rx="5" ry="9" fill="#fff" stroke="none" opacity=".5"/>',
  tomate:
    '<circle cx="0" cy="8" r="38" fill="#e53935"/>' +
    '<path d="M-20 -26 L-6 -22 L0 -34 L6 -22 L20 -26 L10 -16 L0 -20 L-10 -16 Z" fill="#43a047"/>' +
    '<path d="M0 -32 L2 -44" fill="none" stroke="#2e7d32" stroke-width="4"/>' +
    '<ellipse cx="-16" cy="-2" rx="6" ry="10" fill="#fff" stroke="none" opacity=".45"/>',
  ovos:
    '<path d="M-44 20 Q0 54 44 20 Z" fill="#a1887f"/>' +
    '<ellipse cx="-18" cy="6" rx="14" ry="18" fill="#fff8e1"/>' +
    '<ellipse cx="16" cy="4" rx="14" ry="18" fill="#ffe0b2"/>' +
    '<ellipse cx="0" cy="-12" rx="14" ry="18" fill="#fff"/>' +
    '<path d="M-44 20 Q0 54 44 20" fill="#a1887f"/>' +
    '<path d="M-30 28 L30 28" fill="none" stroke-width="2"/>',
  bola:
    '<circle cx="0" cy="0" r="40" fill="#fff"/>' +
    '<path d="M-40 0 Q0 -20 40 0 Q0 20 -40 0 Z" fill="#e53935"/>' +
    '<path d="M0 -40 Q-16 0 0 40" fill="none" stroke="#1e88e5" stroke-width="6"/>' +
    '<circle cx="0" cy="0" r="40" fill="none"/>',

  // ---------- natureza ----------
  sol:
    '<g stroke="#ffb300" stroke-width="6">' +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return `<path d="M${(Math.cos(a) * 32).toFixed(1)} ${(Math.sin(a) * 32).toFixed(1)} L${(Math.cos(a) * 46).toFixed(1)} ${(Math.sin(a) * 46).toFixed(1)}"/>`;
    }).join('') + '</g>' +
    '<circle cx="0" cy="0" r="26" fill="#ffe14d"/>' + olhos(-8, 8, -4, 3) + sorriso(0, 6, 7),
  lua:
    '<path d="M10 -42 A44 44 0 1 0 10 42 A34 34 0 1 1 10 -42 Z" fill="#fff59d"/>' +
    '<circle cx="-22" cy="-4" r="3" fill="#3b2a55" stroke="none"/>' +
    '<path d="M-28 10 Q-22 16 -16 12" fill="none"/>',
  estrela:
    '<path d="M0 -46 L12 -14 L46 -14 L18 6 L28 40 L0 20 L-28 40 L-18 6 L-46 -14 L-12 -14 Z" fill="#ffe14d"/>',
  nuvem:
    '<path d="M-40 20 Q-50 0 -30 -4 Q-28 -26 -6 -22 Q6 -38 24 -24 Q46 -26 42 -2 Q52 16 34 20 Z" fill="#fff"/>',
  arvore:
    '<rect x="-8" y="6" width="16" height="42" fill="#8d5a3b"/>' +
    '<circle cx="0" cy="-18" r="28" fill="#43a047"/>' +
    '<circle cx="-24" cy="-2" r="18" fill="#4caf50"/><circle cx="24" cy="-2" r="18" fill="#4caf50"/>',
  pedra:
    '<path d="M-44 36 Q-46 6 -26 -10 Q-14 -30 8 -26 Q34 -24 42 4 Q48 24 40 36 Z" fill="#9e9e9e"/>' +
    '<ellipse cx="-14" cy="-10" rx="8" ry="4" fill="#fff" opacity=".45" stroke="none"/>',
  folha:
    '<path d="M0 0 L40 -10 A42 22 0 1 1 30 -18 Z" fill="#7cb342" transform="translate(0 6)"/>' +
    '<path d="M-36 8 L28 0" fill="none" stroke="#558b2f" stroke-width="2"/>',
  montanha:
    '<path d="M-48 44 L-10 -40 L10 -6 L22 -24 L48 44 Z" fill="#90a4ae"/>' +
    '<path d="M-22 -14 L-10 -40 L2 -14 L-4 -18 L-10 -10 L-16 -18 Z" fill="#fff"/>',
  girassol:
    '<path d="M0 10 L0 48" fill="none" stroke="#2e7d32" stroke-width="6"/>' +
    '<path d="M0 34 Q-20 22 -26 34 Q-14 42 0 34 Z M0 28 Q20 16 26 28 Q14 36 0 28 Z" fill="#43a047"/>' +
    Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-34" rx="6" ry="13" fill="#ffd600" transform="rotate(${i * 30} 0 -14)"/>`).join('') +
    '<circle cx="0" cy="-14" r="13" fill="#795548"/>',
  vaso:
    '<path d="M-28 -14 L28 -14 L20 40 L-20 40 Z" fill="#d84315"/>' +
    '<rect x="-32" y="-22" width="64" height="12" rx="3" fill="#e64a19"/>' +
    '<ellipse cx="0" cy="-22" rx="28" ry="4" fill="#5d4037"/>',
  rebento:
    '<path d="M0 40 L0 0" fill="none" stroke="#43a047" stroke-width="6"/>' +
    '<path d="M0 6 Q-30 -8 -34 10 Q-14 20 0 6 Z M0 0 Q26 -24 34 -4 Q16 8 0 0 Z" fill="#66bb6a"/>',
  planta:
    '<path d="M0 50 L0 -40" fill="none" stroke="#388e3c" stroke-width="5"/>' +
    '<path d="M0 30 Q-26 18 -30 32 Q-14 40 0 30 Z M0 12 Q26 0 30 14 Q14 22 0 12 Z M0 -8 Q-24 -20 -28 -6 Q-12 2 0 -8 Z M0 -26 Q22 -38 26 -24 Q12 -16 0 -26 Z" fill="#66bb6a"/>' +
    '<circle cx="0" cy="-42" r="6" fill="#a5d6a7"/>',

  // ---------- praia e mar ----------
  castelo:
    '<path d="M-44 44 L-40 -2 L40 -2 L44 44 Z" fill="#ffd180"/>' +
    '<path d="M-40 -2 L-40 -12 L-30 -12 L-30 -6 L-20 -6 L-20 -12 L-10 -12 L-10 -6 L0 -6 L0 -12 L10 -12 L10 -6 L20 -6 L20 -12 L30 -12 L30 -6 L40 -6 L40 -2 Z" fill="#ffc46b"/>' +
    '<path d="M-16 -2 L-14 -30 L14 -30 L16 -2 Z" fill="#ffd180"/>' +
    '<path d="M-14 -30 L-14 -38 L-6 -38 L-6 -34 L6 -34 L6 -38 L14 -38 L14 -30 Z" fill="#ffc46b"/>' +
    '<path d="M0 -38 L0 -50 L12 -46 L0 -42" fill="#e53935"/>' +
    '<path d="M-8 44 L-8 28 Q0 18 8 28 L8 44 Z" fill="#c69c5d"/>',
  buraco:
    '<ellipse cx="0" cy="10" rx="44" ry="18" fill="#c69c5d"/>' +
    '<ellipse cx="0" cy="14" rx="30" ry="11" fill="#6d4c41"/>' +
    '<circle cx="-40" cy="-6" r="4" fill="#ffd180"/><circle cx="34" cy="-10" r="5" fill="#ffd180"/><circle cx="20" cy="-20" r="3" fill="#ffd180"/>',
  onda:
    '<path d="M-50 44 L-50 10 Q-40 -40 10 -36 Q40 -32 40 -6 Q30 -22 14 -14 Q4 -6 18 6 Q40 18 50 10 L50 44 Z" fill="#4fc3f7"/>' +
    '<path d="M40 -6 Q30 -22 14 -14 Q4 -6 18 6" fill="none" stroke="#fff" stroke-width="5"/>',
  salpico:
    '<ellipse cx="0" cy="30" rx="44" ry="10" fill="#81d4fa"/>' +
    '<path d="M-20 26 Q-30 -10 -36 -24 M0 22 Q0 -20 0 -40 M20 26 Q30 -10 36 -24" fill="none" stroke="#4fc3f7" stroke-width="8"/>' +
    '<circle cx="-40" cy="-34" r="6" fill="#81d4fa"/><circle cx="0" cy="-48" r="6" fill="#81d4fa"/><circle cx="40" cy="-34" r="6" fill="#81d4fa"/>',

  // ---------- coisas da história ----------
  balao:
    '<path d="M0 26 Q-8 36 0 44 Q8 50 2 56" fill="none" stroke-width="2"/>' +
    '<ellipse cx="0" cy="-8" rx="28" ry="34" fill="#e53935"/>' +
    '<path d="M-5 26 L5 26 L0 20 Z" fill="#c62828"/>' +
    '<ellipse cx="-10" cy="-20" rx="6" ry="10" fill="#fff" stroke="none" opacity=".5"/>',
  regador:
    '<path d="M-30 -10 L20 -10 L16 34 L-26 34 Z" fill="#4db6ac"/>' +
    '<path d="M18 4 L46 -22" fill="none" stroke="#4db6ac" stroke-width="8"/>' +
    '<path d="M-30 -6 Q-48 10 -28 26" fill="none" stroke-width="5"/>' +
    '<path d="M46 -16 L40 0 M46 -12 L46 8 M48 -16 L54 0" fill="none" stroke="#4fc3f7" stroke-width="3" stroke-dasharray="4 4"/>',
  cachecol:
    '<path d="M-40 -20 Q0 -4 40 -20 L40 -6 Q0 10 -40 -6 Z" fill="#e53935"/>' +
    '<path d="M10 -4 L22 40 L36 36 L26 -6 Z" fill="#e53935"/>' +
    '<path d="M-24 -16 L-24 -2 M-6 -12 L-6 2 M24 -16 L24 -2 M14 10 L28 6 M18 24 L32 20" fill="none" stroke="#fff" stroke-width="4"/>',
  fumo:
    '<circle cx="-20" cy="20" r="18" fill="#cfd8dc"/><circle cx="6" cy="6" r="22" fill="#eceff1"/>' +
    '<circle cx="26" cy="-18" r="16" fill="#cfd8dc"/><circle cx="-6" cy="-24" r="12" fill="#eceff1"/>',
  fogo:
    '<path d="M-36 30 Q-44 -6 -20 -20 Q-18 -2 -8 0 Q-12 -34 12 -46 Q8 -20 24 -12 Q30 -24 28 -34 Q50 -6 36 30 Q0 44 -36 30 Z" fill="#ff7043"/>' +
    '<path d="M-20 28 Q-24 6 -8 -2 Q-6 10 4 12 Q2 -8 16 -16 Q14 4 24 10 Q28 22 20 30 Q0 36 -20 28 Z" fill="#ffd54f"/>',
  frio:
    '<g stroke="#4fc3f7" stroke-width="4"><path d="M0 -40 L0 40 M-34 -20 L34 20 M-34 20 L34 -20"/>' +
    '<path d="M-8 -32 L0 -24 L8 -32 M-8 32 L0 24 L8 32"/></g>',
  foguetao:
    '<path d="M-14 24 L-30 44 L-12 38 Z M14 24 L30 44 L12 38 Z" fill="#1e88e5"/>' +
    '<path d="M0 -50 Q22 -26 16 30 L-16 30 Q-22 -26 0 -50 Z" fill="#e53935"/>' +
    '<path d="M-13 -24 Q0 -34 13 -24 Q0 -50 0 -50 Q0 -50 -13 -24 Z" fill="#1e88e5"/>' +
    '<circle cx="0" cy="-4" r="9" fill="#9fe0ff"/>' +
    '<path d="M-10 30 L-6 46 L0 38 L6 46 L10 30 Z" fill="#ffb300"/>',
  terra:
    '<circle cx="0" cy="0" r="42" fill="#42a5f5"/>' +
    '<path d="M-30 -22 Q-10 -30 -6 -14 Q-20 -4 -14 10 Q-30 10 -36 -4 Z M8 -36 Q30 -30 34 -10 Q20 -4 22 12 Q10 20 6 4 Q14 -14 2 -24 Z M-10 24 Q8 18 16 32 Q2 40 -10 34 Z" fill="#66bb6a"/>',

  // ---------- sinais ----------
  risco:
    '<path d="M-40 -16 L30 -16 M-46 2 L20 2 M-36 20 L36 20" fill="none" stroke="#9575cd" stroke-width="5" stroke-dasharray="14 8"/>',
  zzz:
    '<text x="-30" y="20" font-size="40" font-weight="900" fill="#fff" stroke="#3b2a55" stroke-width="2" font-family="sans-serif">Z</text>' +
    '<text x="2" y="-6" font-size="30" font-weight="900" fill="#fff" stroke="#3b2a55" stroke-width="2" font-family="sans-serif">z</text>' +
    '<text x="24" y="-26" font-size="22" font-weight="900" fill="#fff" stroke="#3b2a55" stroke-width="2" font-family="sans-serif">z</text>',
  mao:
    '<path d="M-20 30 L-20 -6 Q-20 -14 -13 -14 L-13 -30 Q-13 -38 -6 -38 Q1 -38 1 -30 L1 -40 Q1 -48 8 -48 Q15 -48 15 -40 L15 -32 Q15 -40 22 -40 Q29 -40 29 -32 L29 10 Q29 30 10 34 Z" fill="#ffcc9e"/>' +
    '<path d="M-34 -30 L-42 -38 M-36 -14 L-46 -14 M44 -30 L50 -38" fill="none" stroke-width="3"/>',
  brilho:
    '<path d="M0 -40 Q4 -4 40 0 Q4 4 0 40 Q-4 4 -40 0 Q-4 -4 0 -40 Z" fill="#ffe14d"/>',
  coracao:
    '<path d="M0 40 Q-48 6 -38 -22 Q-26 -44 0 -20 Q26 -44 38 -22 Q48 6 0 40 Z" fill="#ff4f8b"/>',
  vento:
    '<path d="M-46 -20 L20 -20 Q36 -20 34 -34 Q30 -44 20 -38 M-46 0 L36 0 Q50 0 48 14 Q44 24 34 18 M-40 20 L10 20" fill="none" stroke="#90caf9" stroke-width="5"/>',
};

// ---------- fundos (400 x 300) ----------
const relva = (y, cor = '#8bd17c') => `<rect x="0" y="${y}" width="400" height="${300 - y}" fill="${cor}"/>`;
const estrelinhas = (cor = '#fff') =>
  [[30, 30], [90, 70], [150, 25], [240, 50], [300, 20], [370, 110], [60, 130], [200, 100], [120, 160]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${cor}"/>`).join('');

export const FUNDOS = {
  campo: '<rect width="400" height="300" fill="#bfe9ff"/>' + relva(200) +
    '<path d="M0 205 Q100 180 200 200 Q300 220 400 195 L400 300 L0 300 Z" fill="#7cc66b"/>',
  lago: '<rect width="400" height="300" fill="#bfe9ff"/>' + relva(160) +
    '<ellipse cx="200" cy="235" rx="190" ry="60" fill="#4fc3f7"/>' +
    '<path d="M60 230 Q80 226 100 230 M280 250 Q300 246 320 250" stroke="#b3e5fc" stroke-width="3" fill="none"/>',
  casa: '<rect width="400" height="300" fill="#ffe8c7"/>' +
    '<path d="M0 40 L400 40" stroke="#f5cf9f" stroke-width="6"/>' +
    '<rect x="0" y="230" width="400" height="70" fill="#d9a46c"/>' +
    '<path d="M0 260 L400 260 M100 230 L90 300 M220 230 L220 300 M330 230 L340 300" stroke="#c48b52" stroke-width="2"/>',
  cozinha: '<rect width="400" height="300" fill="#e8f6ff"/>' +
    '<path d="M0 60 L400 60 M0 120 L400 120 M0 180 L400 180 M60 0 L60 230 M140 0 L140 230 M220 0 L220 230 M300 0 L300 230 M380 0 L380 230" stroke="#cfe8f7" stroke-width="2"/>' +
    '<rect x="0" y="230" width="400" height="70" fill="#ffcc80"/>',
  noite: '<rect width="400" height="300" fill="#24306b"/>' + estrelinhas() + relva(215, '#2e5e3e'),
  ceu: '<rect width="400" height="300" fill="#9fdcff"/>',
  praia: '<rect width="400" height="300" fill="#bfe9ff"/>' +
    '<rect x="0" y="130" width="400" height="70" fill="#4fc3f7"/>' +
    '<path d="M0 200 Q100 186 200 198 Q300 210 400 196 L400 300 L0 300 Z" fill="#ffe0a3"/>' +
    '<circle cx="350" cy="50" r="24" fill="#ffe14d"/>',
  montanha: '<rect width="400" height="300" fill="#cfe8ff"/>' +
    '<path d="M-20 230 L90 60 L170 180 L250 40 L420 230 Z" fill="#90a4ae"/>' +
    '<path d="M68 94 L90 60 L112 94 L100 88 L90 100 L80 88 Z M228 74 L250 40 L272 74 L260 68 L250 80 L240 68 Z" fill="#fff"/>' +
    relva(225, '#e3eef5'),
  espaco: '<rect width="400" height="300" fill="#141b3c"/>' + estrelinhas('#fff59d') +
    '<circle cx="340" cy="250" r="3" fill="#fff"/><circle cx="40" cy="260" r="2" fill="#fff"/>',
  espacolua: '<rect width="400" height="300" fill="#141b3c"/>' + estrelinhas('#fff59d') +
    '<path d="M0 230 Q200 200 400 230 L400 300 L0 300 Z" fill="#e0e0e0"/>' +
    '<ellipse cx="90" cy="260" rx="26" ry="8" fill="#bdbdbd"/><ellipse cx="300" cy="270" rx="34" ry="9" fill="#bdbdbd"/>',
};

/** SVG (texto) de uma cena já lida por logic.cena(). */
export function desenharCena({ fundo, coisas }) {
  const partes = coisas.map(({ id, x, y, s, virar }) =>
    `<g transform="translate(${x} ${y}) scale(${virar ? -s : s} ${s})"><g ${traco(s)}>${COISAS[id] || ''}</g></g>`);
  return (FUNDOS[fundo] || FUNDOS.ceu) + partes.join('');
}

/** SVG (texto) de uma só coisa, para as perguntas. */
export const desenharCoisa = (id) => `<g ${TRACO}>${COISAS[id] || ''}</g>`;
