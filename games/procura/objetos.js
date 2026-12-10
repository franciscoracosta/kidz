// Desenhos originais (SVG feito à mão) dos objetos e das cenas do jogo
// "Procura e Encontra". Sem DOM: só texto SVG.
//
// Cada objeto cabe numa caixa de -50 a 50 (100 x 100), centrado em 0,0.
// `o` e `um` são os artigos, para a voz dizer "a chave" / "uma chave".

function estrela(r1, r2, pontas = 5) {
  const p = [];
  for (let i = 0; i < pontas * 2; i++) {
    const a = (-90 + i * (180 / pontas)) * Math.PI / 180;
    const r = i % 2 ? r2 : r1;
    p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r + 3).toFixed(1)}`);
  }
  return p.join(' ');
}

function flor() {
  let s = '<path d="M0 12 L0 48" fill="none" stroke="#43a047" stroke-width="6"/>';
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 72) * Math.PI / 180;
    s += `<circle cx="${(Math.cos(a) * 20).toFixed(1)}" cy="${(Math.sin(a) * 20 - 10).toFixed(1)}" r="15" fill="#ff8fab"/>`;
  }
  return `${s}<circle cx="0" cy="-10" r="12" fill="#ffe14d"/>`;
}

const OLHO = (x, y, r = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3b2a55" stroke="none"/>`;
const BRILHO = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" stroke="none"/>`;

export const OBJETOS = {
  bola: { nome: 'bola', o: 'a', um: 'uma', svg:
    '<circle r="40" fill="#fff"/><path d="M0 -40 A40 40 0 0 1 40 0 L0 0Z" fill="#ff5d73"/><path d="M0 40 A40 40 0 0 1 -40 0 L0 0Z" fill="#3fa9f5"/><path d="M-40 0 A40 40 0 0 1 0 -40 L0 0Z" fill="#ffe14d"/><circle r="40" fill="none"/><circle r="7" fill="#fff"/>' },
  patinho: { nome: 'patinho', o: 'o', um: 'um', svg:
    `<ellipse cx="4" cy="16" rx="40" ry="24" fill="#ffd93b"/><path d="M22 10 Q34 0 44 4 Q40 20 26 22" fill="#ffd93b"/><circle cx="-14" cy="-16" r="20" fill="#ffd93b"/><path d="M-32 -18 L-48 -12 L-32 -6Z" fill="#ff9a3c"/>${OLHO(-18, -21)}<path d="M2 12 Q14 4 22 14" fill="none"/>` },
  chave: { nome: 'chave', o: 'a', um: 'uma', svg:
    '<rect x="28" y="4" width="8" height="14" fill="#ffc83d"/><rect x="38" y="4" width="7" height="10" fill="#ffc83d"/><rect x="-8" y="-6" width="54" height="12" rx="3" fill="#ffc83d"/><circle cx="-26" cy="0" r="20" fill="#ffc83d"/><circle cx="-26" cy="0" r="7" fill="#fff"/>' },
  maca: { nome: 'maçã', o: 'a', um: 'uma', svg:
    `<path d="M0 -22 C-18 -34 -44 -26 -42 2 C-40 30 -20 44 0 36 C20 44 40 30 42 2 C44 -26 18 -34 0 -22Z" fill="#e53935"/><path d="M0 -22 Q2 -36 8 -44" fill="none"/><path d="M6 -34 Q22 -48 32 -34 Q16 -26 6 -34Z" fill="#43a047"/>${BRILHO(-22, -6, 5, 10)}` },
  banana: { nome: 'banana', o: 'a', um: 'uma', svg:
    '<path d="M-38 -24 Q-34 34 42 26 Q44 18 36 16 Q-14 20 -26 -26 Z" fill="#ffe14d"/><path d="M-38 -24 L-36 -34 L-26 -32 L-26 -26" fill="#8d6e63"/>' },
  peixe: { nome: 'peixe', o: 'o', um: 'um', svg:
    `<path d="M22 0 L46 -20 L46 20Z" fill="#ff9a3c"/><ellipse cx="-6" cy="0" rx="36" ry="24" fill="#ffa94d"/>${OLHO(-24, -6, 4.5)}<path d="M2 -16 Q10 0 2 16" fill="none"/>` },
  estrela: { nome: 'estrela', o: 'a', um: 'uma', svg:
    `<polygon points="${estrela(46, 20)}" fill="#ffe14d"/>` },
  balao: { nome: 'balão', o: 'o', um: 'um', svg:
    `<path d="M0 24 Q-8 36 4 48" fill="none"/><ellipse cx="0" cy="-12" rx="28" ry="34" fill="#a77bf3"/><path d="M-6 26 L6 26 L0 20Z" fill="#a77bf3"/>${BRILHO(-10, -24, 6, 11)}` },
  lapis: { nome: 'lápis', o: 'o', um: 'um', svg:
    '<g transform="rotate(-35)"><rect x="-46" y="-9" width="12" height="18" rx="3" fill="#ff8fab"/><rect x="-36" y="-9" width="58" height="18" fill="#ffb03a"/><path d="M22 -9 L46 0 L22 9Z" fill="#f3d2a2"/><path d="M38 -3 L46 0 L38 3Z" fill="#3b2a55"/></g>' },
  livro: { nome: 'livro', o: 'o', um: 'um', svg:
    '<rect x="-32" y="-26" width="70" height="60" rx="3" fill="#fff"/><rect x="-38" y="-34" width="70" height="60" rx="4" fill="#3f8fd8"/><rect x="-24" y="-22" width="40" height="12" rx="2" fill="#ffe14d"/>' },
  carro: { nome: 'carro', o: 'o', um: 'um', svg:
    '<path d="M-46 12 L-46 -4 Q-42 -10 -30 -10 L-18 -28 L18 -28 L30 -10 Q46 -8 46 4 L46 12Z" fill="#ff5d73"/><path d="M-14 -23 L-4 -23 L-4 -10 L-23 -10Z M3 -23 L14 -23 L24 -10 L3 -10Z" fill="#bfe6ff"/><circle cx="-24" cy="14" r="11" fill="#3b2a55"/><circle cx="24" cy="14" r="11" fill="#3b2a55"/><circle cx="-24" cy="14" r="4" fill="#ddd"/><circle cx="24" cy="14" r="4" fill="#ddd"/>' },
  meia: { nome: 'meia', o: 'a', um: 'uma', svg:
    '<path d="M-16 -44 L12 -44 L12 10 Q12 20 22 24 L34 28 Q46 34 38 44 L6 44 Q-16 44 -16 22Z" fill="#fff"/><rect x="-16" y="-44" width="28" height="10" fill="#ff5d73"/><rect x="-16" y="-22" width="28" height="8" fill="#3fa9f5"/><rect x="-16" y="-4" width="28" height="8" fill="#ff5d73"/>' },
  chapeu: { nome: 'chapéu', o: 'o', um: 'um', svg:
    '<ellipse cx="0" cy="20" rx="48" ry="12" fill="#8d6e63"/><path d="M-26 20 L-22 -24 Q0 -36 22 -24 L26 20Z" fill="#a1887f"/><path d="M-24.6 2 L24.6 2 L25.5 12 L-25.5 12Z" fill="#ff5d73"/>' },
  guardachuva: { nome: 'guarda-chuva', o: 'o', um: 'um', svg:
    '<path d="M0 0 L0 36 Q0 46 -10 46 Q-18 46 -18 38" fill="none" stroke-width="6"/><path d="M-46 0 Q-46 -42 0 -42 Q46 -42 46 0 Q34 -8 23 0 Q11 -8 0 0 Q-11 -8 -23 0 Q-34 -8 -46 0Z" fill="#3fa9f5"/><path d="M0 -42 L0 -48" fill="none" stroke-width="5"/>' },
  cenoura: { nome: 'cenoura', o: 'a', um: 'uma', svg:
    '<path d="M-6 -24 Q-26 -28 -34 -42 M0 -26 Q0 -42 6 -48 M6 -24 Q26 -30 32 -42" fill="none" stroke="#43a047" stroke-width="7"/><path d="M-18 -26 Q0 -32 18 -26 L3 46 Q0 49 -3 46Z" fill="#ff9a3c"/><path d="M-10 -6 L-2 -6 M4 12 L10 12 M-6 28 L0 28" fill="none"/>' },
  cogumelo: { nome: 'cogumelo', o: 'o', um: 'um', svg:
    '<path d="M-14 0 L-16 38 Q0 44 16 38 L14 0Z" fill="#fff4e0"/><path d="M-46 6 Q-44 -40 0 -40 Q44 -40 46 6Z" fill="#e53935"/><circle cx="-22" cy="-16" r="7" fill="#fff"/><circle cx="10" cy="-26" r="6" fill="#fff"/><circle cx="24" cy="-6" r="5" fill="#fff"/>' },
  flor: { nome: 'flor', o: 'a', um: 'uma', svg: flor() },
  sino: { nome: 'sino', o: 'o', um: 'um', svg:
    '<circle cx="0" cy="34" r="8" fill="#ffc83d"/><path d="M0 -40 Q-28 -40 -28 -6 L-28 14 L-40 28 L40 28 L28 14 L28 -6 Q28 -40 0 -40Z" fill="#ffc83d"/><circle cx="0" cy="-45" r="5" fill="none"/>' },
  caneca: { nome: 'caneca', o: 'a', um: 'uma', svg:
    '<path d="M22 -16 Q46 -16 46 4 Q46 24 22 24" fill="none" stroke-width="13"/><path d="M22 -16 Q46 -16 46 4 Q46 24 22 24" fill="none" stroke="#4cd97b" stroke-width="7"/><rect x="-34" y="-32" width="58" height="66" rx="8" fill="#4cd97b"/><circle cx="-5" cy="0" r="10" fill="#fff"/>' },
  garrafa: { nome: 'garrafa', o: 'a', um: 'uma', svg:
    '<path d="M-8 -42 L8 -42 L8 -30 Q22 -22 22 -6 L22 40 Q22 46 16 46 L-16 46 Q-22 46 -22 40 L-22 -6 Q-22 -22 -8 -30Z" fill="#9fe3d5"/><rect x="-10" y="-50" width="20" height="10" rx="2" fill="#3fa9f5"/><path d="M-22 4 L22 4 L22 22 L-22 22Z" fill="#fff"/>' },
  colher: { nome: 'colher', o: 'a', um: 'uma', svg:
    '<g transform="rotate(-40)"><rect x="-6" y="-4" width="54" height="9" rx="4" fill="#c9ccd6"/><ellipse cx="-26" cy="0" rx="22" ry="15" fill="#c9ccd6"/></g>' },
  garfo: { nome: 'garfo', o: 'o', um: 'um', svg:
    '<g transform="rotate(-40)"><rect x="-10" y="-4" width="56" height="9" rx="4" fill="#c9ccd6"/><path d="M-8 -14 L-8 14 L-44 14 L-44 9 L-20 9 L-20 3 L-44 3 L-44 -3 L-20 -3 L-20 -9 L-44 -9 L-44 -14Z" fill="#c9ccd6"/></g>' },
  relogio: { nome: 'relógio', o: 'o', um: 'um', svg:
    '<path d="M-24 30 L-32 44 M24 30 L32 44" fill="none" stroke-width="5"/><circle cx="-26" cy="-32" r="11" fill="#ff8a5b"/><circle cx="26" cy="-32" r="11" fill="#ff8a5b"/><circle r="38" fill="#ff8a5b"/><circle r="29" fill="#fff"/><path d="M0 0 L0 -20 M0 0 L14 7" fill="none" stroke-width="4"/><circle r="3" fill="#3b2a55"/>' },
  oculos: { nome: 'óculos', o: 'os', um: 'uns', svg:
    '<path d="M-6 -2 Q0 -9 6 -2 M-40 -4 L-48 -14 M40 -4 L48 -14" fill="none" stroke-width="5"/><circle cx="-23" cy="0" r="17" fill="#bfe6ff" stroke-width="5"/><circle cx="23" cy="0" r="17" fill="#bfe6ff" stroke-width="5"/>' },
  tesoura: { nome: 'tesoura', o: 'a', um: 'uma', svg:
    '<g transform="rotate(-30)"><path d="M-6 -7 L46 -2 L-6 5Z" fill="#c9ccd6"/><path d="M-6 7 L46 2 L-6 -5Z" fill="#c9ccd6"/><circle cx="-24" cy="-13" r="11" fill="none" stroke-width="9"/><circle cx="-24" cy="-13" r="11" fill="none" stroke="#ff5d73" stroke-width="5"/><circle cx="-24" cy="13" r="11" fill="none" stroke-width="9"/><circle cx="-24" cy="13" r="11" fill="none" stroke="#ff5d73" stroke-width="5"/><circle cx="0" cy="0" r="3" fill="#3b2a55"/></g>' },
  gelado: { nome: 'gelado', o: 'o', um: 'um', svg:
    '<path d="M-21 -4 L0 48 L21 -4Z" fill="#f3c27a"/><path d="M-12 8 L8 24 M-6 26 L12 10" fill="none" stroke-width="2"/><circle cx="-11" cy="-14" r="15" fill="#ff8fab"/><circle cx="11" cy="-14" r="15" fill="#fff1c1"/><circle cx="0" cy="-32" r="14" fill="#8d6e63"/>' },
  sapato: { nome: 'sapato', o: 'o', um: 'um', svg:
    '<path d="M-44 20 L-44 -18 Q-44 -26 -36 -26 L-14 -26 Q-12 -6 10 -2 L34 2 Q46 6 46 20Z" fill="#3fa9f5"/><rect x="-47" y="18" width="96" height="9" rx="4" fill="#fff"/><path d="M-10 -14 L0 -14 M-6 -6 L4 -6" fill="none"/>' },
  borboleta: { nome: 'borboleta', o: 'a', um: 'uma', svg:
    '<path d="M-3 -22 Q-10 -36 -18 -40 M3 -22 Q10 -36 18 -40" fill="none"/><ellipse cx="-21" cy="-14" rx="21" ry="18" fill="#ff8fab"/><ellipse cx="21" cy="-14" rx="21" ry="18" fill="#ff8fab"/><ellipse cx="-16" cy="16" rx="15" ry="15" fill="#a77bf3"/><ellipse cx="16" cy="16" rx="15" ry="15" fill="#a77bf3"/><circle cx="-20" cy="-14" r="6" fill="#fff"/><circle cx="20" cy="-14" r="6" fill="#fff"/><ellipse cx="0" cy="2" rx="6" ry="26" fill="#3b2a55"/>' },
  caracol: { nome: 'caracol', o: 'o', um: 'um', svg:
    `<path d="M30 0 L26 -26 M38 2 L40 -26" fill="none"/><path d="M-48 32 Q-48 18 -32 18 L26 18 Q26 -6 36 -6 Q46 -6 46 8 L46 32Z" fill="#c5e1a5"/>${OLHO(38, 4)}<circle cx="-8" cy="-4" r="30" fill="#ffa94d"/><path d="M-8 -4 m-6 0 a6 6 0 1 1 12 0 a12 12 0 1 1 -24 0 a18 18 0 1 1 36 0" fill="none"/>` },
  folha: { nome: 'folha', o: 'a', um: 'uma', svg:
    '<path d="M-42 42 Q-46 -30 42 -42 Q46 30 -42 42Z" fill="#7cb342"/><path d="M-42 42 L30 -30 M-10 10 L-18 -10 M6 -6 L20 4" fill="none"/>' },
  morango: { nome: 'morango', o: 'o', um: 'um', svg:
    '<path d="M0 44 Q-42 10 -32 -16 Q-20 -30 0 -24 Q20 -30 32 -16 Q42 10 0 44Z" fill="#e53935"/><g fill="#ffe14d" stroke="none"><ellipse cx="-14" cy="-6" rx="2.5" ry="4"/><ellipse cx="12" cy="-8" rx="2.5" ry="4"/><ellipse cx="0" cy="8" rx="2.5" ry="4"/><ellipse cx="-16" cy="14" rx="2.5" ry="4"/><ellipse cx="16" cy="12" rx="2.5" ry="4"/><ellipse cx="0" cy="26" rx="2.5" ry="4"/></g><path d="M-22 -24 L-12 -38 L0 -28 L12 -38 L22 -24 Q0 -16 -22 -24Z" fill="#43a047"/>' },
  dado: { nome: 'dado', o: 'o', um: 'um', svg:
    '<rect x="-36" y="-36" width="72" height="72" rx="12" fill="#fff"/><g fill="#e53935" stroke="none"><circle cx="-18" cy="-18" r="7"/><circle cx="18" cy="-18" r="7"/><circle cx="0" cy="0" r="7"/><circle cx="-18" cy="18" r="7"/><circle cx="18" cy="18" r="7"/></g>' },
  lua: { nome: 'lua', o: 'a', um: 'uma', svg:
    '<path d="M14 -44 A44 44 0 1 0 14 44 A50 50 0 0 1 14 -44Z" fill="#ffe14d"/>' },
  pente: { nome: 'pente', o: 'o', um: 'um', svg:
    '<path d="M-38 -4 L-38 22 M-30 -4 L-30 22 M-22 -4 L-22 22 M-14 -4 L-14 22 M-6 -4 L-6 22 M2 -4 L2 22 M10 -4 L10 22 M18 -4 L18 22 M26 -4 L26 22 M34 -4 L34 22" fill="none" stroke-width="4"/><rect x="-46" y="-20" width="92" height="18" rx="6" fill="#ff8fab"/>' },
  ursinho: { nome: 'ursinho', o: 'o', um: 'um', svg:
    `<ellipse cx="0" cy="26" rx="28" ry="22" fill="#c08a5b"/><ellipse cx="0" cy="30" rx="14" ry="12" fill="#f3d2a2"/><circle cx="-22" cy="-34" r="11" fill="#c08a5b"/><circle cx="22" cy="-34" r="11" fill="#c08a5b"/><circle cx="0" cy="-14" r="26" fill="#c08a5b"/><ellipse cx="0" cy="-6" rx="11" ry="8" fill="#f3d2a2"/>${OLHO(-10, -20)}${OLHO(10, -20)}<circle cx="0" cy="-9" r="3.5" fill="#3b2a55"/>` },
  concha: { nome: 'concha', o: 'a', um: 'uma', svg:
    '<path d="M-10 38 L10 38 L6 48 L-6 48Z" fill="#ffb4a2"/><path d="M0 40 L-42 -4 Q-32 -42 0 -44 Q32 -42 42 -4Z" fill="#ffb4a2"/><path d="M0 40 L-22 -36 M0 40 L0 -44 M0 40 L22 -36 M0 40 L-36 -18 M0 40 L36 -18" fill="none"/>' },
  balde: { nome: 'balde', o: 'o', um: 'um', svg:
    '<path d="M-32 -20 Q0 -64 32 -20" fill="none" stroke-width="4"/><path d="M-32 -20 L32 -20 L24 42 L-24 42Z" fill="#ffe14d"/><path d="M-29.4 0 L29.4 0 L28.1 10 L-28.1 10Z" fill="#ff5d73"/><ellipse cx="0" cy="-20" rx="32" ry="8" fill="#ffd23b"/>' },
  pa: { nome: 'pá', o: 'a', um: 'uma', svg:
    '<rect x="-4" y="-44" width="8" height="48" fill="#26a69a"/><rect x="-14" y="-50" width="28" height="9" rx="4" fill="#26a69a"/><path d="M-18 2 L18 2 L16 30 Q0 48 -16 30Z" fill="#26a69a"/>' },
  barco: { nome: 'barco', o: 'o', um: 'um', svg:
    '<path d="M-2 12 L-2 -44" fill="none" stroke-width="4"/><path d="M2 -42 L36 6 L2 6Z" fill="#fff"/><path d="M-6 -30 L-34 6 L-6 6Z" fill="#ff8a5b"/><path d="M-48 12 L48 12 L36 34 L-36 34Z" fill="#8d6e63"/>' },
  estrelamar: { nome: 'estrela-do-mar', o: 'a', um: 'uma', svg:
    `<polygon points="${estrela(46, 22)}" fill="#ff8a5b" stroke-width="5"/><g fill="#ffd0b5" stroke="none"><circle cx="0" cy="-20" r="3"/><circle cx="-19" cy="-3" r="3"/><circle cx="19" cy="-3" r="3"/><circle cx="-12" cy="22" r="3"/><circle cx="12" cy="22" r="3"/><circle cx="0" cy="4" r="4"/></g>` },
  caranguejo: { nome: 'caranguejo', o: 'o', um: 'um', svg:
    '<path d="M-24 14 L-42 26 M-22 20 L-34 36 M24 14 L42 26 M22 20 L34 36 M-26 0 L-38 -14 M26 0 L38 -14 M-8 -10 L-10 -26 M8 -10 L10 -26" fill="none" stroke-width="4"/><circle cx="-40" cy="-20" r="10" fill="#e53935"/><circle cx="40" cy="-20" r="10" fill="#e53935"/><ellipse cx="0" cy="6" rx="30" ry="20" fill="#e53935"/><circle cx="-10" cy="-28" r="5" fill="#fff"/><circle cx="10" cy="-28" r="5" fill="#fff"/><circle cx="-10" cy="-28" r="2" fill="#3b2a55"/><circle cx="10" cy="-28" r="2" fill="#3b2a55"/><path d="M-8 12 Q0 18 8 12" fill="none"/>' },
  ovo: { nome: 'ovo', o: 'o', um: 'um', svg:
    `<path d="M0 -44 Q30 -44 32 6 Q32 42 0 42 Q-32 42 -32 6 Q-30 -44 0 -44Z" fill="#fff8e7"/>${BRILHO(-12, -14, 5, 10)}` },
  queijo: { nome: 'queijo', o: 'o', um: 'um', svg:
    '<path d="M-46 -6 L40 -32 L46 -6Z" fill="#ffe680"/><path d="M-46 -6 L46 -6 L46 30 L-46 30Z" fill="#ffd23b"/><g fill="#f5b800"><circle cx="-24" cy="10" r="7"/><circle cx="10" cy="18" r="5"/><circle cx="28" cy="4" r="6"/></g>' },
  laranja: { nome: 'laranja', o: 'a', um: 'uma', svg:
    '<circle cx="0" cy="6" r="38" fill="#ffa53c"/><path d="M0 -32 Q12 -48 26 -40 Q14 -28 0 -32Z" fill="#43a047"/><g fill="#e07b00" stroke="none"><circle cx="-14" cy="0" r="2"/><circle cx="10" cy="14" r="2"/><circle cx="-4" cy="22" r="2"/><circle cx="18" cy="-6" r="2"/></g>' },
  pera: { nome: 'pera', o: 'a', um: 'uma', svg:
    '<path d="M0 -34 Q2 -42 8 -46" fill="none"/><path d="M0 -34 Q-14 -34 -14 -12 Q-14 -4 -26 10 Q-36 42 0 44 Q36 42 26 10 Q14 -4 14 -12 Q14 -34 0 -34Z" fill="#c0ca33"/><path d="M6 -40 Q20 -50 28 -38 Q16 -32 6 -40Z" fill="#43a047"/>' },
  joaninha: { nome: 'joaninha', o: 'a', um: 'uma', svg:
    '<path d="M-6 -34 Q-12 -44 -20 -46 M6 -34 Q12 -44 20 -46" fill="none"/><circle cx="0" cy="-26" r="14" fill="#3b2a55"/><ellipse cx="0" cy="8" rx="34" ry="32" fill="#e53935"/><path d="M0 -24 L0 40" fill="none"/><g fill="#3b2a55" stroke="none"><circle cx="-16" cy="-4" r="6"/><circle cx="16" cy="-4" r="6"/><circle cx="-18" cy="20" r="5"/><circle cx="18" cy="20" r="5"/></g>' },
  regador: { nome: 'regador', o: 'o', um: 'um', svg:
    '<path d="M-30 -20 Q-48 -20 -48 2 Q-48 22 -30 22" fill="none" stroke-width="7"/><path d="M8 -6 L40 -34 L46 -28 L16 6Z" fill="#26a69a"/><rect x="-32" y="-22" width="46" height="56" rx="6" fill="#26a69a"/><ellipse cx="44" cy="-34" rx="6" ry="10" fill="#26a69a" transform="rotate(-45 44 -34)"/>' },
  passarinho: { nome: 'passarinho', o: 'o', um: 'um', svg:
    `<path d="M-6 28 L-8 42 M6 28 L8 42" fill="none"/><path d="M22 2 L46 -10 L44 12Z" fill="#3fa9f5"/><ellipse cx="0" cy="8" rx="28" ry="22" fill="#3fa9f5"/><circle cx="-22" cy="-12" r="16" fill="#3fa9f5"/><path d="M-36 -14 L-48 -10 L-36 -5Z" fill="#ffb03a"/>${OLHO(-26, -16)}<path d="M-4 4 Q10 -6 20 10 Q6 18 -4 4Z" fill="#7cc4ff"/>` },
};

/** Desenhos de fundo das cenas (viewBox 0 0 1000 650). */
export const FUNDOS = {
  quarto: `
    <rect width="1000" height="650" fill="#ffe9d6"/>
    <g fill="#ffd9bd">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 10) * 100 + 50 + (Math.floor(i / 10) % 2) * 50}" cy="${Math.floor(i / 10) * 100 + 40}" r="8"/>`).join('')}</g>
    <rect y="430" width="1000" height="220" fill="#d7a76b"/>
    <path d="M0 470 H1000 M0 520 H1000 M0 575 H1000 M0 630 H1000" stroke="#c08a5b" stroke-width="3"/>
    <rect x="70" y="60" width="200" height="150" rx="8" fill="#bfe6ff" stroke="#8d6e63" stroke-width="10"/>
    <path d="M170 60 V210 M70 135 H270" stroke="#8d6e63" stroke-width="8"/>
    <rect x="360" y="150" width="240" height="14" rx="4" fill="#a1887f"/>
    <rect x="360" y="270" width="240" height="14" rx="4" fill="#a1887f"/>
    <rect x="640" y="250" width="40" height="230" rx="8" fill="#a1887f"/>
    <rect x="660" y="340" width="320" height="110" rx="16" fill="#90caf9"/>
    <rect x="690" y="310" width="90" height="50" rx="20" fill="#fff"/>
    <rect x="660" y="440" width="320" height="30" fill="#a1887f"/>
    <ellipse cx="420" cy="570" rx="280" ry="60" fill="#ff8fab" opacity=".55"/>`,
  cozinha: `
    <rect width="1000" height="650" fill="#e3f6f5"/>
    <path d="${Array.from({ length: 13 }, (_, i) => `M${i * 80} 0 V380`).join(' ')} ${Array.from({ length: 5 }, (_, i) => `M0 ${i * 80} H1000`).join(' ')}" stroke="#c8e6e4" stroke-width="3"/>
    <rect x="620" y="50" width="220" height="160" rx="8" fill="#bfe6ff" stroke="#fff" stroke-width="12"/>
    <rect x="60" y="40" width="220" height="140" rx="8" fill="#ffcc80"/>
    <path d="M170 40 V180" stroke="#e0a35a" stroke-width="4"/>
    <rect y="360" width="1000" height="34" fill="#8d6e63"/>
    <rect y="394" width="1000" height="256" fill="#ffcc80"/>
    <path d="M250 394 V650 M500 394 V650 M750 394 V650" stroke="#e0a35a" stroke-width="5"/>
    <g fill="#8d6e63"><rect x="215" y="480" width="12" height="50" rx="6"/><rect x="273" y="480" width="12" height="50" rx="6"/><rect x="715" y="480" width="12" height="50" rx="6"/><rect x="773" y="480" width="12" height="50" rx="6"/></g>
    <rect x="370" y="250" width="160" height="110" rx="12" fill="#c9ccd6"/>
    <rect x="390" y="270" width="120" height="60" rx="8" fill="#5c6bc0"/>`,
  jardim: `
    <rect width="1000" height="650" fill="#bfe6ff"/>
    <circle cx="880" cy="80" r="50" fill="#ffe14d"/>
    <g fill="#fff"><ellipse cx="200" cy="70" rx="70" ry="26"/><ellipse cx="250" cy="55" rx="50" ry="26"/><ellipse cx="560" cy="100" rx="60" ry="22"/></g>
    <g fill="#fff3e0" stroke="#d7a76b" stroke-width="3">${Array.from({ length: 21 }, (_, i) => `<rect x="${i * 50 - 10}" y="170" width="32" height="110" rx="10"/>`).join('')}</g>
    <rect y="240" width="1000" height="410" fill="#9ee07a"/>
    <rect x="70" y="120" width="44" height="180" fill="#8d6e63"/>
    <circle cx="92" cy="110" r="90" fill="#66bb6a"/>
    <ellipse cx="700" cy="470" rx="170" ry="60" fill="#7fd3f7"/>
    <g fill="#7cc35a">${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 137) % 1000} ${300 + (i * 71) % 330} l6 -16 l6 16z"/>`).join('')}</g>`,
  praia: `
    <rect width="1000" height="650" fill="#aee3ff"/>
    <circle cx="140" cy="80" r="50" fill="#ffe14d"/>
    <rect y="190" width="1000" height="140" fill="#4fc3f7"/>
    <path d="M0 230 q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#e1f5fe" stroke-width="5"/>
    <path d="M0 320 Q250 300 500 322 T1000 316 V650 H0Z" fill="#f6dfa4"/>
    <g transform="rotate(-6 760 520)"><rect x="640" y="460" width="240" height="120" rx="10" fill="#fff"/><path d="M670 460 V580 M730 460 V580 M790 460 V580 M850 460 V580" stroke="#ff8a5b" stroke-width="24"/></g>
    <path d="M90 600 L110 520 L140 520 L140 490 L170 490 L170 520 L200 520 L220 600Z" fill="#e8c27a" stroke="#c9a15a" stroke-width="3"/>
    <g fill="#e8c27a">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 173) % 1000}" cy="${360 + (i * 97) % 280}" r="4"/>`).join('')}</g>`,
};
