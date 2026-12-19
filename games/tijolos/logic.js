// Regras do "Constrói com Tijolos" (sem DOM).
//
// Constrói-se numa grelha de casas, de baixo para cima, como com tijolos a sério:
// a peça que se larga cai até ficar em cima do chão ou de outra peça.
// Nos níveis há uma planta (as sombras das peças) com uma casa ou um castelo;
// a peça só fica se cair numa sombra igual a ela.

/** Tipos de peça: tamanho em casas (w x h), nome e se é de casa ou de castelo. */
export const PECAS = {
  tijolo: { w: 2, h: 1, nome: 'tijolo', letra: '[' },
  meio: { w: 1, h: 1, nome: 'meio tijolo', letra: 'b' },
  porta: { w: 1, h: 2, nome: 'porta', letra: 'P' },
  janela: { w: 1, h: 1, nome: 'janela', letra: 'J' },
  telhaE: { w: 1, h: 1, nome: 'telhado da esquerda', letra: 'L' },
  telha: { w: 1, h: 1, nome: 'telha', letra: 't' },
  telhaD: { w: 1, h: 1, nome: 'telhado da direita', letra: 'R' },
  chamine: { w: 1, h: 1, nome: 'chaminé', letra: 'C' },
  pedra: { w: 2, h: 1, nome: 'pedra', letra: '{' },
  pedrinha: { w: 1, h: 1, nome: 'pedra pequena', letra: 's' },
  portao: { w: 2, h: 2, nome: 'portão', letra: 'G' },
  ameia: { w: 1, h: 1, nome: 'ameia', letra: 'A' },
  bandeira: { w: 1, h: 1, nome: 'bandeira', letra: 'F' },
};

const POR_LETRA = Object.fromEntries(Object.entries(PECAS).map(([tipo, p]) => [p.letra, tipo]));
// Letras que só continuam uma peça já começada à esquerda.
const CONTINUA = { ']': 'tijolo', '}': 'pedra' };

/**
 * Lê uma planta escrita em texto (linhas de cima para baixo) e devolve
 * { w, h, slots: [{ id, tipo, x, y, w, h }] } com y = 0 no chão.
 *   [] tijolo   b meio tijolo   P porta (2 de alto)   J janela
 *   L t R telhado (esquerda, telha, direita)   C chaminé
 *   {} pedra   s pedra pequena   G portão (2x2)   A ameia   F bandeira   . nada
 */
export function lerPlanta(linhas) {
  const h = linhas.length;
  const w = Math.max(...linhas.map((l) => l.length));
  const usada = linhas.map((l) => [...l.padEnd(w, '.')].map(() => false));
  const slots = [];
  for (let r = 0; r < h; r++) {
    const linha = linhas[r].padEnd(w, '.');
    for (let c = 0; c < w; c++) {
      const ch = linha[c];
      if (ch === '.' || usada[r][c]) continue;
      const tipo = POR_LETRA[ch];
      if (!tipo) throw new Error(`letra "${ch}" desconhecida na planta (linha ${r + 1}, coluna ${c + 1})`);
      const p = PECAS[tipo];
      for (let dr = 0; dr < p.h; dr++) {
        for (let dc = 0; dc < p.w; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          const esperado = dc > 0 && CONTINUA[linhas[rr]?.[cc]] === tipo ? linhas[rr][cc] : ch;
          if (rr >= h || cc >= w || usada[rr][cc] || linhas[rr][cc] !== esperado) {
            throw new Error(`a peça "${ch}" da linha ${r + 1}, coluna ${c + 1} está incompleta`);
          }
          usada[rr][cc] = true;
        }
      }
      // y conta de baixo: a linha de baixo da peça é r + p.h - 1.
      slots.push({ id: slots.length, tipo, x: c, y: h - (r + p.h), w: p.w, h: p.h });
    }
  }
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = linhas[r][c] ?? '.';
      if (ch !== '.' && !usada[r][c]) throw new Error(`"${ch}" sozinho na linha ${r + 1}, coluna ${c + 1}`);
    }
  }
  return { w, h, slots };
}

/** Grelha vazia: grelha[y][x] = null ou o número da peça que lá está. */
export function grelhaVazia(w, h) {
  return Array.from({ length: h }, () => new Array(w).fill(null));
}

/** Altura de cada coluna (primeira casa livre por cima da peça mais alta). */
function alturaColuna(grelha, x) {
  for (let y = grelha.length - 1; y >= 0; y--) if (grelha[y][x] != null) return y + 1;
  return 0;
}

/**
 * Onde cai uma peça de largura w e altura h largada na coluna x (a da esquerda)?
 * Devolve y, ou null se não couber (fora da grelha ou acima do teto).
 */
export function ondeCai(grelha, x, w, h) {
  const W = grelha[0].length;
  if (x < 0 || x + w > W) return null;
  let y = 0;
  for (let c = x; c < x + w; c++) y = Math.max(y, alturaColuna(grelha, c));
  return y + h <= grelha.length ? y : null;
}

/** Põe a peça na grelha (não verifica nada). */
export function por(grelha, id, x, y, w, h) {
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) grelha[y + dy][x + dx] = id;
}

/** Tira a peça `id` da grelha. */
export function tirar(grelha, id) {
  for (const linha of grelha) for (let x = 0; x < linha.length; x++) if (linha[x] === id) linha[x] = null;
}

/**
 * Na planta: a peça `tipo` largada perto da coluna `x` encaixa em que sombra?
 * Experimenta x, depois x-1 e x+1 (dedos pequenos). `livre(slot)` diz se a sombra
 * ainda está vazia. Devolve { slot, x, y } ou null.
 */
export function encaixe(planta, grelha, tipo, x, livre) {
  const p = PECAS[tipo];
  for (const xx of [x, x - 1, x + 1]) {
    const y = ondeCai(grelha, xx, p.w, p.h);
    if (y == null) continue;
    const slot = planta.slots.find((s) => s.tipo === tipo && s.x === xx && s.y === y && livre(s));
    if (slot) return { slot, x: xx, y };
  }
  return null;
}

/** As sombras que já dá para encher agora (a peça cairia mesmo lá). */
export function sombrasProntas(planta, grelha, livre) {
  return planta.slots.filter((s) => livre(s) && ondeCai(grelha, s.x, s.w, s.h) === s.y);
}

/** A sombra que a ajuda mostra: a mais baixa das prontas, da esquerda para a direita. */
export function proximaSombra(planta, grelha, livre) {
  const prontas = sombrasProntas(planta, grelha, livre);
  prontas.sort((a, b) => a.y - b.y || a.x - b.x);
  return prontas[0] || null;
}

/** Quantas peças de cada tipo faltam pôr. */
export function contarFaltam(planta, livre) {
  const n = {};
  for (const s of planta.slots) if (livre(s)) n[s.tipo] = (n[s.tipo] || 0) + 1;
  return n;
}

/** Tipos usados na planta, pela ordem de PECAS. */
export function tiposDaPlanta(planta) {
  const usados = new Set(planta.slots.map((s) => s.tipo));
  return Object.keys(PECAS).filter((t) => usados.has(t));
}

/** Próximo nível a jogar: o primeiro ainda não feito (ou o último). */
export function proximoNivel(feitos, total) {
  for (let i = 0; i < total; i++) if (!feitos.includes(i)) return i;
  return total - 1;
}

// ---------- Os níveis ----------

export const NIVEIS = [
  {
    nome: 'Casinha pequenina', fala: 'uma casinha pequenina', tema: 'casa',
    planta: [
      'LR',
      'Pb',
      'Pb',
    ],
  },
  {
    nome: 'Casa com janela', fala: 'uma casa com janela', tema: 'casa',
    planta: [
      '.LR.',
      'LttR',
      'bJPb',
      '[]Pb',
    ],
  },
  {
    nome: 'Torre do castelo', fala: 'a torre de um castelo', tema: 'castelo',
    planta: [
      'AFA',
      'sJs',
      '{}s',
      'sPs',
      'sPs',
    ],
  },
  {
    nome: 'Muralha com portão', fala: 'uma muralha com portão', tema: 'castelo',
    planta: [
      'A.A..A.A',
      '{}{}{}{}',
      's{}GG{}s',
      '{}sGGs{}',
    ],
  },
  {
    nome: 'Casa com chaminé', fala: 'uma casa com chaminé', tema: 'casa',
    planta: [
      '..LR..',
      '.LttC.',
      'LttttR',
      'bJPbJb',
      '[]P[]b',
    ],
  },
  {
    nome: 'Casa de dois andares', fala: 'uma casa de dois andares', tema: 'casa',
    planta: [
      '..LR..',
      '.LttC.',
      'LttttR',
      'bJ[]Jb',
      'bJPbJb',
      '[]P[]b',
    ],
  },
  {
    nome: 'Castelo pequeno', fala: 'um castelo pequeno', tema: 'castelo',
    planta: [
      'AF....FA',
      'sJ....Js',
      '{}A..A{}',
      'ss{}{}ss',
      '{}sGGs{}',
      '{}sGGs{}',
    ],
  },
  {
    nome: 'Castelo grande', fala: 'um castelo grande', tema: 'castelo',
    planta: [
      'AFA......AFA',
      '{}s.AFFA.s{}',
      'sJs.s{}s.sJs',
      '{}sAsJJsAs{}',
      's{}s{}{}s{}s',
      '{}s{}{}{}s{}',
      's{}ssGGss{}s',
      '{}s{}GG{}s{}',
    ],
  },
];

/** Grelha do "Constrói à vontade". */
export const LIVRE = { w: 12, h: 9 };
