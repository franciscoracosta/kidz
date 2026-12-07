// Regras do jogo "Os Dentes" (sem DOM).
//
// A boca está desenhada num retângulo de LARGURA x ALTURA (unidades do SVG).
// Os dentes de cima ficam num arco (os da frente em cima, ao meio) e os de
// baixo noutro arco (os da frente em baixo). Cada dente tem um sítio; a
// criança arrasta dentes de um monte de cada tipo para os sítios vazios.

export const LARGURA = 600;
export const ALTURA = 600;

export const TIPOS = {
  incisivo: {
    nome: 'incisivo', plural: 'incisivos', cor: '#3fa9f5',
    fala: 'Incisivo! Os incisivos são os dentes da frente. Cortam a comida, como uma tesoura.',
  },
  canino: {
    nome: 'canino', plural: 'caninos', cor: '#ff8a3d',
    fala: 'Canino! O canino é bicudo. Serve para rasgar a comida.',
  },
  premolar: {
    nome: 'pré-molar', plural: 'pré-molares', cor: '#2bb673',
    fala: 'Pré-molar! Os pré-molares ajudam a esmagar a comida. Só aparecem nos dentes de crescido.',
  },
  molar: {
    nome: 'molar', plural: 'molares', cor: '#a46be8',
    fala: 'Molar! Os molares são os dentes grandes lá de trás. Trituram a comida.',
  },
};

// De cada lado da boca, do meio para trás: tipo e largura relativa.
const LADO_LEITE = [
  ['incisivo', 1.0], ['incisivo', 0.85], ['canino', 0.95], ['molar', 1.15], ['molar', 1.3],
];
const LADO_ADULTO = [
  ['incisivo', 1.0], ['incisivo', 0.85], ['canino', 0.95], ['premolar', 0.95], ['premolar', 0.95],
  ['molar', 1.25], ['molar', 1.2], ['molar', 1.1],
];

// Arcos: elipses. `ang` é o ângulo do fim do arco (os dentes de trás).
const ARCOS = {
  cima: { cx: 300, cy: 282, rx: 222, ry: 205, frente: -90, tras: -10 },
  baixo: { cx: 300, cy: 318, rx: 208, ry: 205, frente: 90, tras: 10 },
};

const rad = (g) => (g * Math.PI) / 180;

/** Pontos de um arco (para desenhar a gengiva). */
export function pontosArco(arco, n = 40) {
  const a = ARCOS[arco];
  const pts = [];
  for (let k = 0; k <= n; k++) {
    // da parte de trás esquerda, pela frente, até à parte de trás direita
    const t = k / n;
    const esq = 180 - a.tras; // espelho do lado de trás
    const ang = arco === 'cima'
      ? esq + (360 + a.tras - esq) * t // 192 → 348 passando por 270 (= -90)
      : esq - (esq - a.tras) * t; // 168 → 12 passando por 90
    pts.push([a.cx + a.rx * Math.cos(rad(ang)), a.cy + a.ry * Math.sin(rad(ang))]);
  }
  return pts;
}

/**
 * Todos os sítios dos dentes para uma dentição ('leite' ou 'adulto').
 * Cada sítio: { id, tipo, arco, lado, ordem, x, y, rot, w, h }.
 * `rot` (graus) roda o desenho do dente para a coroa apontar para o meio da boca.
 */
export function sitios(denticao) {
  const lado = denticao === 'adulto' ? LADO_ADULTO : LADO_LEITE;
  const total = lado.reduce((s, [, w]) => s + w, 0);
  const out = [];
  for (const arco of ['cima', 'baixo']) {
    const a = ARCOS[arco];
    const span = a.tras - a.frente; // -90→-12 = 78 ; 90→12 = -78
    // comprimento aproximado do arco de um lado, para o tamanho dos dentes
    const comp = (Math.PI / 2) * ((a.rx + a.ry) / 2) * (Math.abs(span) / 90);
    const unidade = (comp / total) * 0.94;
    for (const sinal of [-1, 1]) { // -1 = lado esquerdo do ecrã, 1 = direito
      let acc = 0;
      lado.forEach(([tipo, wf], ordem) => {
        const meio = (acc + wf / 2) / total;
        acc += wf;
        // lado direito do ecrã: ângulo vai de frente para tras; esquerdo: espelho
        let ang = a.frente + span * meio;
        if (sinal < 0) ang = 180 - ang;
        const x = a.cx + a.rx * Math.cos(rad(ang));
        const y = a.cy + a.ry * Math.sin(rad(ang));
        const w = unidade * wf;
        const alto = tipo === 'molar' ? 1.05 : tipo === 'premolar' ? 1.15 : tipo === 'canino' ? 1.45 : 1.4;
        out.push({
          id: `${arco}-${sinal < 0 ? 'e' : 'd'}-${ordem}`,
          tipo, arco, lado: sinal < 0 ? 'e' : 'd', ordem,
          x: round(x), y: round(y), rot: round(ang + 90),
          w: round(w), h: round(Math.min(w * alto, unidade * 1.45)),
        });
      });
    }
  }
  return out;
}

const round = (n) => Math.round(n * 10) / 10;

// Níveis: que dentição, que dentes faltam (o resto já está na boca) e se as
// cores de cada tipo aparecem como ajuda.
export const NIVEIS = [
  { titulo: 'Incisivos', denticao: 'leite', faltam: (s) => s.tipo === 'incisivo' && s.arco === 'cima', cores: true,
    fala: 'Os incisivos são os dentes da frente. Põe os incisivos que faltam em cima!' },
  { titulo: 'Caninos', denticao: 'leite', faltam: (s) => s.tipo === 'canino', cores: true,
    fala: 'Os caninos são bicudos e ficam ao lado dos incisivos. Põe os quatro caninos!' },
  { titulo: 'Molares', denticao: 'leite', faltam: (s) => s.tipo === 'molar', cores: true,
    fala: 'Os molares são os dentes grandes lá de trás. Põe os molares!' },
  { titulo: 'Dentes de cima', denticao: 'leite', faltam: (s) => s.arco === 'cima', cores: true,
    fala: 'Faltam os dentes de cima todos! Incisivos, caninos e molares.' },
  { titulo: 'Dentes de leite', denticao: 'leite', faltam: () => true, cores: false,
    fala: 'Os meninos têm vinte dentes de leite. Põe-nos todos!' },
  { titulo: 'Pré-molares', denticao: 'adulto', faltam: (s) => s.tipo === 'premolar', cores: true,
    fala: 'Quando cresces, tens trinta e dois dentes. Aparecem os pré-molares, entre o canino e os molares!' },
  { titulo: 'Molares de crescido', denticao: 'adulto', faltam: (s) => s.tipo === 'molar', cores: true,
    fala: 'Os crescidos têm doze molares. Os últimos chamam-se dentes do siso!' },
  { titulo: 'Crescido, em cima', denticao: 'adulto', faltam: (s) => s.arco === 'cima', cores: false,
    fala: 'Põe os dezasseis dentes de cima de um crescido!' },
  { titulo: 'Crescido, tudo', denticao: 'adulto', faltam: () => true, cores: false,
    fala: 'O desafio maior: os trinta e dois dentes de um crescido!' },
];

/** Os sítios de um nível, com `vazio: true` nos que a criança tem de encher. */
export function montarNivel(n) {
  const nv = NIVEIS[n];
  return sitios(nv.denticao).map((s) => ({ ...s, vazio: !!nv.faltam(s) }));
}

/** Quantos dentes de cada tipo há para pôr: { incisivo: 4, ... } (só os tipos com algum). */
export function montes(lista) {
  const c = {};
  for (const s of lista) if (s.vazio) c[s.tipo] = (c[s.tipo] || 0) + 1;
  return Object.keys(TIPOS).filter((t) => c[t]).map((t) => ({ tipo: t, n: c[t] }));
}

/**
 * A criança largou um dente do `tipo` no ponto `p` (unidades do SVG).
 * Devolve { sitio, certo } ou null se largou longe de qualquer sítio vazio.
 * Se há um sítio vazio do tipo certo quase tão perto como o mais perto, fica nesse
 * (os dedos pequenos não são precisos).
 */
export function largar(lista, tipo, p, maxDist = 75) {
  const vazios = lista
    .filter((s) => s.vazio)
    .map((s) => ({ s, d: Math.hypot(s.x - p.x, s.y - p.y) }))
    .filter((o) => o.d <= maxDist)
    .sort((a, b) => a.d - b.d);
  if (!vazios.length) return null;
  const mesmo = vazios.find((o) => o.s.tipo === tipo);
  if (mesmo && mesmo.d <= vazios[0].d + 18) return { sitio: mesmo.s, certo: true };
  return { sitio: vazios[0].s, certo: false };
}

/** O primeiro nível ainda não feito (ou o último). */
export function proximoNivel(feitos, total = NIVEIS.length) {
  for (let i = 0; i < total; i++) if (!feitos.includes(i)) return i;
  return total - 1;
}
