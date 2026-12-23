// Regras de "As Escondidas", sem nada de ecrã.
//
// A cena é feita de blocos (sala, andar de cima, jardim) postos lado a lado ou
// uns por baixo dos outros. Tudo é medido em "unidades de cena". Cada bloco tem
// móveis (os esconderijos) com o tamanho e o sítio de onde o menino espreita.

/** Tamanho do desenho do menino (antes da escala de cada esconderijo). */
export const MENINO = { w: 100, h: 150 };

/**
 * Esconderijos. w/h = tamanho do móvel. espreita = onde fica o meio do menino
 * (relativo ao canto do móvel), a escala e a rotação quando ele deixa ver um
 * bocadinho. surpresa = o que lá está quando o menino não está (se não houver,
 * sai uma ao calhas).
 */
export const MOVEIS = {
  planta: { w: 110, h: 220, onde: 'atrás da planta', espreita: { cx: 98, cy: 150, s: 0.9 } },
  sofa: { w: 300, h: 150, onde: 'atrás do sofá', espreita: { cx: 110, cy: 25, s: 1 } },
  caixa: { w: 120, h: 110, onde: 'dentro da caixa', espreita: { cx: 60, cy: 15, s: 0.8 } },
  cortina: { w: 120, h: 360, onde: 'atrás da cortina', espreita: { cx: 60, cy: 313, s: 1 } },
  poltrona: { w: 160, h: 160, onde: 'atrás da poltrona', espreita: { cx: 80, cy: 30, s: 1 } },
  mesa: { w: 200, h: 140, onde: 'debaixo da mesa', espreita: { cx: 205, cy: 75, s: 0.8 } },
  cama: { w: 300, h: 150, onde: 'debaixo da cama', espreita: { cx: 298, cy: 110, s: 0.8, rot: 90 } },
  bau: { w: 130, h: 100, onde: 'dentro do baú dos brinquedos', espreita: { cx: 65, cy: 15, s: 0.8 } },
  armario: { w: 170, h: 310, onde: 'dentro do armário', espreita: { cx: 160, cy: 237, s: 0.9 } },
  banheira: { w: 250, h: 150, onde: 'dentro da banheira', espreita: { cx: 125, cy: 19, s: 0.85 }, surpresa: ['🦆', 'um pato de borracha'] },
  cesto: { w: 120, h: 140, onde: 'atrás do cesto da roupa', espreita: { cx: 60, cy: 15, s: 0.8 }, surpresa: ['🧦', 'uma meia'] },
  arvore: { w: 260, h: 420, onde: 'atrás da árvore', espreita: { cx: 145, cy: 345, s: 1 }, surpresa: ['🐦', 'um passarinho'] },
  arbusto: { w: 220, h: 150, onde: 'atrás do arbusto', espreita: { cx: 110, cy: 27, s: 0.9 } },
  casinha: { w: 240, h: 240, onde: 'dentro da casinha', espreita: { cx: 120, cy: 175, s: 0.8 } },
  casota: { w: 180, h: 170, onde: 'dentro da casota do cão', espreita: { cx: 90, cy: 125, s: 0.6 }, surpresa: ['🐶', 'o cão'] },
};

/** Coisas que podem estar num esconderijo vazio: [emoji, nome para a voz]. */
export const SURPRESAS = [
  ['🐱', 'um gato'], ['🐭', 'um rato'], ['🧸', 'um ursinho'], ['🍪', 'uma bolacha'],
  ['🐌', 'um caracol'], ['🎈', 'um balão'], ['⚽', 'uma bola'], ['🧦', 'uma meia'],
];

/** Blocos da cena: tamanho e móveis (tipo e canto de cima à esquerda). */
export const BLOCOS = {
  sala: {
    w: 1200, h: 600,
    moveis: [['planta', 30, 250], ['sofa', 160, 320], ['caixa', 480, 360], ['cortina', 640, 80], ['poltrona', 790, 310], ['mesa', 970, 330]],
  },
  cima: {
    w: 1200, h: 420,
    moveis: [['bau', 20, 300], ['cama', 160, 250], ['armario', 520, 90], ['banheira', 720, 250], ['cesto', 1000, 260]],
  },
  jardimAlto: {
    w: 600, h: 1020,
    moveis: [['arvore', 40, 100], ['arbusto', 330, 370], ['casinha', 40, 760], ['casota', 360, 830]],
  },
  jardimLargo: {
    w: 1200, h: 480,
    moveis: [['arvore', 40, 50], ['arbusto', 340, 320], ['casinha', 640, 230], ['casota', 960, 300]],
  },
};

/** Cenas: uma ou mais maneiras de pôr os blocos (para caber deitado e de pé). */
export const CENAS = {
  sala: [[['sala', 0, 0]]],
  casa: [[['cima', 0, 0], ['sala', 0, 420]]],
  jardim: [
    [['cima', 0, 0], ['sala', 0, 420], ['jardimAlto', 1200, 0]],
    [['cima', 0, 0], ['sala', 0, 420], ['jardimLargo', 0, 1020]],
  ],
};

export const PERSONAGENS = [
  { id: 'to', nome: 'Tó', emoji: '👦' },
  { id: 'bia', nome: 'Bia', emoji: '👧' },
];

export const NIVEIS = [
  { id: 1, nome: 'Na sala', cena: 'sala', espreita: true, pistas: false, meninos: 1 },
  { id: 2, nome: 'Na casa', cena: 'casa', espreita: true, pistas: false, meninos: 1 },
  { id: 3, nome: 'Casa e jardim', cena: 'jardim', espreita: true, pistas: false, meninos: 1 },
  { id: 4, nome: 'Quente ou frio', cena: 'jardim', espreita: false, pistas: true, meninos: 1 },
  { id: 5, nome: 'Dois amigos', cena: 'jardim', espreita: false, pistas: true, meninos: 2 },
];

/** Monta uma maneira de uma cena: tamanho total, blocos e esconderijos já no sítio. */
export function montarCena(nome, variante = 0) {
  const maneiras = CENAS[nome] || CENAS.sala;
  const blocos = maneiras[Math.min(variante, maneiras.length - 1)];
  let W = 0;
  let H = 0;
  const sitios = [];
  for (const [tipo, bx, by] of blocos) {
    const b = BLOCOS[tipo];
    W = Math.max(W, bx + b.w);
    H = Math.max(H, by + b.h);
    for (const [movel, x, y] of b.moveis) {
      const m = MOVEIS[movel];
      sitios.push({ id: movel, x: bx + x, y: by + y, w: m.w, h: m.h, onde: m.onde });
    }
  }
  return { W, H, blocos: blocos.map(([tipo, x, y]) => ({ tipo, x, y })), sitios };
}

/** Escolhe a maneira de pôr a cena que fica maior num quadro de largura x altura. */
export function melhorVariante(nome, largura, altura) {
  const maneiras = CENAS[nome] || CENAS.sala;
  let melhor = 0;
  let escalaMelhor = -1;
  maneiras.forEach((_, i) => {
    const { W, H } = montarCena(nome, i);
    const escala = Math.min(largura / W, altura / H);
    if (escala > escalaMelhor + 1e-9) { escalaMelhor = escala; melhor = i; }
  });
  return melhor;
}

/** Onde se desenha o menino quando espreita de um esconderijo (canto, tamanho e rotação). */
export function posicaoEspreitar(sitio) {
  const { cx, cy, s, rot = 0 } = MOVEIS[sitio.id].espreita;
  const w = MENINO.w * s;
  const h = MENINO.h * s;
  return { x: sitio.x + cx - w / 2, y: sitio.y + cy - h / 2, w, h, rot };
}

/** Onde o menino aparece quando é encontrado: à frente do móvel, em pé no chão dele. */
export function posicaoSair(sitio) {
  const s = Math.min(1, sitio.h / MENINO.h + 0.25);
  const w = MENINO.w * s;
  const h = MENINO.h * s;
  return { x: sitio.x + sitio.w / 2 - w / 2, y: sitio.y + sitio.h - h, w, h, rot: 0 };
}

function centro(s) {
  return { x: s.x + s.w / 2, y: s.y + s.h / 2 };
}

/**
 * Quente ou frio: quão perto está o sítio tocado do esconderijo mais próximo.
 * Devolve 'muito quente' | 'quente' | 'morno' | 'frio'.
 */
export function temperatura(tocado, escondidos, cena) {
  const diag = Math.hypot(cena.W, cena.H);
  const a = centro(tocado);
  const d = Math.min(...escondidos.map((s) => {
    const b = centro(s);
    return Math.hypot(a.x - b.x, a.y - b.y);
  }));
  const r = d / diag;
  if (r < 0.2) return 'muito quente';
  if (r < 0.35) return 'quente';
  if (r < 0.55) return 'morno';
  return 'frio';
}

export const EMOJI_TEMPERATURA = {
  'muito quente': '🔥', quente: '🥵', morno: '🙂', frio: '🥶',
};

/** O que está num esconderijo vazio. */
export function surpresa(idSitio, rng = Math.random) {
  const fixa = MOVEIS[idSitio]?.surpresa;
  if (fixa) return fixa;
  return SURPRESAS[Math.floor(rng() * SURPRESAS.length)];
}

/** O iPad escolhe esconderijos diferentes, ao calhas. */
export function escolherAoCalhas(sitios, quantos = 1, rng = Math.random) {
  const ids = sitios.map((s) => s.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.min(quantos, ids.length));
}

/** Estrelas de uma ronda: 3 se procurou pouco, 2 a meio, 1 se procurou muito. */
export function estrelasDaRonda(enganos, totalSitios, meninos = 1) {
  const livres = Math.max(1, totalSitios - meninos);
  const r = enganos / livres;
  if (r <= 0.25) return 3;
  if (r <= 0.55) return 2;
  return 1;
}

/** Ajuda: os esconderijos vazios mais longe dos escondidos (metade deles), para apagar. */
export function sitiosParaApagar(sitios, escondidos, jaVistos = []) {
  const alvos = sitios.filter((s) => escondidos.includes(s.id));
  const vazios = sitios.filter((s) => !escondidos.includes(s.id) && !jaVistos.includes(s.id));
  const dist = (s) => Math.min(...alvos.map((t) => {
    const a = centro(s);
    const b = centro(t);
    return Math.hypot(a.x - b.x, a.y - b.y);
  }));
  return vazios
    .sort((a, b) => dist(b) - dist(a))
    .slice(0, Math.floor(vazios.length / 2))
    .map((s) => s.id);
}
