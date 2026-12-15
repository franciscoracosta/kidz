// Desenhos das camadas da sandes, vistas de lado, num retângulo de 300 de largura.
// Cada camada tem a sua altura `h`. O pão de cima é redondo, o de baixo é direito.

const L = 300;
const T = 'stroke-linejoin="round" stroke-linecap="round"';

function rodelas(n, y, r, cor, borda, miolo = '') {
  const passo = (L - 40) / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const cx = 20 + passo * (i + 0.5);
    s += `<ellipse cx="${cx}" cy="${y}" rx="${passo / 2 + 4}" ry="${r}" fill="${cor}" stroke="${borda}" stroke-width="4"/>`;
    if (miolo) s += miolo(cx, y);
  }
  return s;
}

export const CAMADAS = {
  paoBaixo: {
    h: 52,
    svg: `<rect x="6" y="5" width="288" height="42" rx="14" fill="#f3d39b" stroke="#a8682a" stroke-width="6"/>
      <rect x="18" y="14" width="264" height="22" rx="8" fill="#fbe6bf"/>`,
  },
  paoCima: {
    h: 66,
    svg: `<path d="M6 58 C6 10 60 5 150 5 C240 5 294 10 294 58 Z" fill="#e9b26a" stroke="#a8682a" stroke-width="6" ${T}/>
      <path d="M30 50 C34 22 80 16 150 16 C220 16 266 22 270 50 Z" fill="#f3c27f"/>
      <g fill="#fff6dc"><ellipse cx="90" cy="28" rx="7" ry="4" transform="rotate(-20 90 28)"/><ellipse cx="140" cy="20" rx="7" ry="4"/>
      <ellipse cx="195" cy="27" rx="7" ry="4" transform="rotate(20 195 27)"/><ellipse cx="118" cy="38" rx="7" ry="4" transform="rotate(10 118 38)"/>
      <ellipse cx="170" cy="40" rx="7" ry="4" transform="rotate(-10 170 40)"/></g>`,
  },
  queijo: {
    h: 34,
    svg: `<path d="M4 6 H296 V18 L280 30 L266 18 H70 L52 32 L36 18 H4 Z" fill="#ffd43b" stroke="#d99a00" stroke-width="5" ${T}/>
      <g fill="#f1b800"><circle cx="110" cy="12" r="4"/><circle cx="190" cy="11" r="5"/><circle cx="240" cy="13" r="3"/></g>`,
  },
  fiambre: {
    h: 26,
    svg: `<path d="M2 8 Q30 2 60 8 T120 8 T180 8 T240 8 T298 8 V16 Q270 24 240 18 T180 18 T120 18 T60 18 T2 16 Z" fill="#ff9eb5" stroke="#d6537a" stroke-width="5" ${T}/>
      <path d="M20 12 H280" stroke="#ffc6d4" stroke-width="3" fill="none"/>`,
  },
  alface: {
    h: 32,
    svg: `<path d="M0 14 Q15 2 30 14 T60 14 T90 14 T120 14 T150 14 T180 14 T210 14 T240 14 T270 14 T300 14 L296 22 Q280 30 262 22 T226 22 T190 22 T150 24 T110 22 T74 22 T38 22 T4 22 Z" fill="#69db7c" stroke="#2b8a3e" stroke-width="5" ${T}/>
      <path d="M30 18 Q90 12 150 18 T270 18" stroke="#b2f2bb" stroke-width="3" fill="none"/>`,
  },
  tomate: {
    h: 28,
    svg: rodelas(3, 14, 11, '#fa5252', '#c92a2a', (cx, y) =>
      `<ellipse cx="${cx}" cy="${y}" rx="26" ry="5" fill="#ff8787"/><circle cx="${cx - 12}" cy="${y}" r="2.5" fill="#ffe066"/><circle cx="${cx + 12}" cy="${y}" r="2.5" fill="#ffe066"/>`),
  },
  ovo: {
    h: 34,
    svg: `<path d="M8 20 C8 6 60 4 110 7 C150 2 200 3 240 7 C280 6 294 12 292 20 C292 30 240 31 150 30 C60 31 8 30 8 20 Z" fill="#fff" stroke="#adb5bd" stroke-width="5" ${T}/>
      <ellipse cx="150" cy="17" rx="44" ry="11" fill="#ffc034" stroke="#f08c00" stroke-width="4"/>
      <ellipse cx="138" cy="13" rx="12" ry="3.5" fill="#ffe08a"/>`,
  },
  pepino: {
    h: 26,
    svg: rodelas(4, 13, 10, '#d8f5a2', '#2f9e44', (cx, y) =>
      `<ellipse cx="${cx}" cy="${y}" rx="20" ry="4" fill="#a9e34b"/><circle cx="${cx - 7}" cy="${y}" r="1.8" fill="#5c940d"/><circle cx="${cx + 7}" cy="${y}" r="1.8" fill="#5c940d"/>`),
  },
  chocolate: {
    h: 24,
    svg: `<path d="M6 5 H294 V12 Q280 13 276 20 Q270 24 266 13 H200 Q196 22 188 20 Q184 14 180 13 H90 Q86 23 78 21 Q72 16 70 13 H6 Z" fill="#7b3f20" stroke="#4a2511" stroke-width="5" ${T}/>
      <path d="M30 8 H120" stroke="#a0603a" stroke-width="3" fill="none"/>`,
  },
  banana: {
    h: 28,
    svg: rodelas(4, 14, 11, '#fff3bf', '#e8b600', (cx, y) =>
      `<g fill="#c9a227"><circle cx="${cx}" cy="${y - 3}" r="1.8"/><circle cx="${cx - 5}" cy="${y + 3}" r="1.8"/><circle cx="${cx + 5}" cy="${y + 3}" r="1.8"/></g>`),
  },
  morango: {
    h: 30,
    svg: rodelas(4, 15, 12, '#ff4d6d', '#c9184a', (cx, y) =>
      `<path d="M${cx - 20} ${y} Q${cx} ${y - 9} ${cx + 20} ${y} Q${cx} ${y + 9} ${cx - 20} ${y} Z" fill="#ffccd5"/><g fill="#fff3bf"><circle cx="${cx - 24}" cy="${y - 6}" r="1.6"/><circle cx="${cx + 24}" cy="${y + 6}" r="1.6"/><circle cx="${cx + 22}" cy="${y - 7}" r="1.6"/></g>`),
  },
};

/** O desenho de uma camada. O pão é "de cima" se não for a primeira camada. */
export function camada(id, emCima = false) {
  if (id === 'pao') return emCima ? CAMADAS.paoCima : CAMADAS.paoBaixo;
  return CAMADAS[id];
}

export const LARGURA = L;

export const PRATO = `<ellipse cx="160" cy="34" rx="156" ry="28" fill="#dee2e6"/>
  <ellipse cx="160" cy="28" rx="156" ry="26" fill="#fff" stroke="#adb5bd" stroke-width="5"/>
  <ellipse cx="160" cy="27" rx="112" ry="16" fill="none" stroke="#e9ecef" stroke-width="5"/>`;
