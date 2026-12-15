// Desenhos dos robôs (SVG feito à mão). Robôs originais, cheios de parafusos.
// O robô olha para a direita; o da direita é virado ao contrário com CSS.
import { corDe } from './logic.js';

function escurecer(hex, f = 0.3) {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - f)));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Um parafuso: cabeça redonda com uma cruz. */
export function parafuso(x, y, r = 5) {
  const d = r * 0.55;
  return `<g class="lt-pf"><circle cx="${x}" cy="${y}" r="${r}" fill="#dfe6ea" stroke="#607d8b" stroke-width="1.6"/>`
    + `<path d="M${x - d} ${y}H${x + d}M${x} ${y - d}V${y + d}" stroke="#607d8b" stroke-width="1.6" stroke-linecap="round"/></g>`;
}

function ferramenta(tipo) {
  switch (tipo) {
    case 'martelo':
      return `<rect x="160" y="112" width="12" height="18" rx="3" fill="#8d6e63" stroke="#4e342e" stroke-width="2"/>`
        + `<rect x="168" y="94" width="30" height="54" rx="6" fill="#90a4ae" stroke="#37474f" stroke-width="3"/>`
        + parafuso(183, 106, 4) + parafuso(183, 136, 4);
    case 'garra':
      return `<circle cx="168" cy="121" r="11" fill="#90a4ae" stroke="#37474f" stroke-width="3"/>`
        + `<path d="M172 112 Q194 96 198 116 L186 116 Q184 108 176 116Z" fill="#b0bec5" stroke="#37474f" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="M172 130 Q194 146 198 126 L186 126 Q184 134 176 126Z" fill="#b0bec5" stroke="#37474f" stroke-width="3" stroke-linejoin="round"/>`
        + parafuso(168, 121, 4);
    case 'broca':
      return `<rect x="160" y="106" width="14" height="30" rx="4" fill="#90a4ae" stroke="#37474f" stroke-width="3"/>`
        + `<path d="M174 104 L199 121 L174 138Z" fill="#cfd8dc" stroke="#37474f" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="M180 108 L184 133 M187 113 L190 129" stroke="#78909c" stroke-width="2.5"/>`;
    default: // luva de boxe
      return `<rect x="158" y="110" width="12" height="22" rx="3" fill="#fff" stroke="#b71c1c" stroke-width="2.5"/>`
        + `<rect x="166" y="100" width="34" height="42" rx="17" fill="#e53935" stroke="#b71c1c" stroke-width="3"/>`
        + `<path d="M176 108 Q186 104 194 112" stroke="#ff8a80" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
}

function cabeca(tipo, cor, escuro) {
  const olhos = `<g class="lt-olhos"><circle cx="122" cy="58" r="9" fill="#fff" stroke="${escuro}" stroke-width="2.5"/>`
    + `<circle cx="144" cy="58" r="9" fill="#fff" stroke="${escuro}" stroke-width="2.5"/>`
    + `<circle class="lt-pupila" cx="125" cy="58" r="4.5" fill="#263238"/><circle class="lt-pupila" cx="147" cy="58" r="4.5" fill="#263238"/></g>`
    + `<rect x="120" y="74" width="30" height="7" rx="3" fill="#263238"/>`
    + `<path d="M125 74V81M130 74V81M135 74V81M140 74V81M145 74V81" stroke="#90a4ae" stroke-width="1.5"/>`;
  const orelhas = `<rect x="66" y="50" width="12" height="20" rx="3" fill="#90a4ae" stroke="#37474f" stroke-width="2.5"/>`
    + parafuso(72, 60, 4.5);
  if (tipo === 'redonda') {
    return `<g class="lt-cabeca">${orelhas}<path d="M78 90 V58 a42 38 0 0 1 84 0 V90Z" fill="${cor}" stroke="${escuro}" stroke-width="4"/>`
      + `<rect x="106" y="10" width="28" height="12" rx="4" fill="#90a4ae" stroke="#37474f" stroke-width="2.5"/>`
      + parafuso(120, 16, 4) + parafuso(88, 82, 4) + parafuso(152, 82, 4) + olhos + `</g>`;
  }
  if (tipo === 'antenas') {
    return `<g class="lt-cabeca">${orelhas}`
      + `<path d="M100 32 L88 6 M140 32 L152 6" stroke="#37474f" stroke-width="4" stroke-linecap="round"/>`
      + `<circle class="lt-luz" cx="88" cy="6" r="6" fill="#ffeb3b" stroke="#37474f" stroke-width="2"/>`
      + `<circle class="lt-luz" cx="152" cy="6" r="6" fill="#ffeb3b" stroke="#37474f" stroke-width="2"/>`
      + `<path d="M80 34 H160 L154 90 H86Z" fill="${cor}" stroke="${escuro}" stroke-width="4" stroke-linejoin="round"/>`
      + parafuso(90, 42, 4) + parafuso(150, 42, 4) + parafuso(94, 82, 4) + parafuso(146, 82, 4) + olhos + `</g>`;
  }
  return `<g class="lt-cabeca">${orelhas}<rect x="78" y="28" width="84" height="62" rx="10" fill="${cor}" stroke="${escuro}" stroke-width="4"/>`
    + `<path d="M120 28 V14" stroke="#37474f" stroke-width="4"/><circle class="lt-luz" cx="120" cy="12" r="6" fill="#ff5252" stroke="#37474f" stroke-width="2"/>`
    + parafuso(88, 37, 4) + parafuso(152, 37, 4) + parafuso(88, 81, 4) + parafuso(152, 81, 4) + olhos + `</g>`;
}

/** SVG de um robô. `robo` = { cor, braco, cabeca } (ids de logic.js). */
export function roboSVG(robo, { classe = '' } = {}) {
  const cor = corDe(robo.cor);
  const escuro = escurecer(cor, 0.35);
  const sombra = escurecer(cor, 0.18);
  const pernas = `<g class="lt-pernas">`
    + `<rect x="84" y="190" width="14" height="14" fill="#78909c"/><rect x="132" y="190" width="14" height="14" fill="#78909c"/>`
    + `<rect x="46" y="200" width="138" height="36" rx="18" fill="#455a64" stroke="#263238" stroke-width="4"/>`
    + [66, 93, 120, 147, 164].map((x) => `<circle cx="${x}" cy="218" r="10" fill="#90a4ae" stroke="#263238" stroke-width="3"/>`
      + `<circle cx="${x}" cy="218" r="3" fill="#263238"/>`).join('')
    + `</g>`;
  const bracoTras = `<g class="lt-braco-tras"><rect x="40" y="110" width="26" height="54" rx="10" fill="${sombra}" stroke="${escuro}" stroke-width="3.5"/>`
    + `<circle cx="53" cy="168" r="12" fill="#78909c" stroke="#37474f" stroke-width="3"/>${parafuso(53, 120, 4)}</g>`;
  const corpo = `<g class="lt-corpo">`
    + `<rect x="106" y="88" width="28" height="12" fill="#78909c" stroke="#37474f" stroke-width="2.5"/>`
    + `<rect x="56" y="96" width="128" height="100" rx="14" fill="${cor}" stroke="${escuro}" stroke-width="4"/>`
    + `<rect x="80" y="114" width="80" height="58" rx="8" fill="${sombra}" stroke="${escuro}" stroke-width="3"/>`
    + `<rect class="lt-peito" x="92" y="124" width="56" height="16" rx="5" fill="#263238"/>`
    + `<circle class="lt-peito-luz" cx="104" cy="132" r="4" fill="#69f0ae"/><circle class="lt-peito-luz" cx="120" cy="132" r="4" fill="#ffd740"/><circle class="lt-peito-luz" cx="136" cy="132" r="4" fill="#ff5252"/>`
    + `<path d="M92 152H148M92 162H148" stroke="${escuro}" stroke-width="3" stroke-linecap="round"/>`
    + [[66, 106], [90, 104], [120, 104], [150, 104], [174, 106], [66, 130], [174, 130], [66, 156], [174, 156], [66, 184], [90, 187], [120, 187], [150, 187], [174, 184]]
      .map(([x, y]) => parafuso(x, y, 4.5)).join('')
    + `</g>`;
  const bracoFrente = `<g class="lt-braco-frente">`
    + `<circle cx="134" cy="121" r="15" fill="#90a4ae" stroke="#37474f" stroke-width="3"/>`
    + `<rect x="134" y="110" width="30" height="22" rx="6" fill="${cor}" stroke="${escuro}" stroke-width="3.5"/>`
    + parafuso(134, 121, 5) + parafuso(150, 121, 3.5)
    + ferramenta(robo.braco) + `</g>`;
  return `<svg class="lt-robo ${classe}" viewBox="0 0 230 240" aria-hidden="true">`
    + `<ellipse class="lt-sombra" cx="115" cy="236" rx="80" ry="6" fill="rgba(0,0,0,0.2)"/>`
    + bracoTras + pernas + corpo + cabeca(robo.cabeca, cor, escuro) + bracoFrente
    + `<g class="lt-escudo-svg"><path d="M196 58 Q244 140 196 222 Q176 140 196 58Z" fill="rgba(100,200,255,0.55)" stroke="#29b6f6" stroke-width="5"/>`
    + `<path d="M204 100 Q212 140 204 180" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/></g>`
    + `</svg>`;
}

/** Um parafuso solto (para saltar do robô e ficar no chão). */
export function parafusoSolto() {
  return `<svg viewBox="0 0 40 40" aria-hidden="true">`
    + `<rect x="15" y="16" width="10" height="20" fill="#b0bec5" stroke="#546e7a" stroke-width="2"/>`
    + `<path d="M15 21H25M15 26H25M15 31H25" stroke="#546e7a" stroke-width="2"/>`
    + `<rect x="6" y="6" width="28" height="12" rx="4" fill="#dfe6ea" stroke="#546e7a" stroke-width="2.5"/>`
    + `<path d="M16 12H24M20 8V16" stroke="#546e7a" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}

/** Desenho pequeno de uma ferramenta (para a oficina). */
export function ferramentaSVG(tipo) {
  return `<svg viewBox="150 88 54 66" aria-hidden="true">${ferramenta(tipo)}</svg>`;
}
