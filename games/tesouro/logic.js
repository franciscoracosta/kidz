// Regras do jogo "Caça ao Tesouro" (sem DOM).
//
// Há uma ilha com sítios (casa, árvore, pedra...) arrumados numa grelha.
// Cada pista mostra onde está a pista seguinte; a última leva ao tesouro.
// As pistas funcionam sem ler (desenho, sombra, bocadinho, mapa, seta) e há
// níveis para quem está a aprender a ler (palavra com sílabas, palavra, frase).

// em = "na"/"no"; de = "da"/"do". silabas para quem está a aprender a ler.
export const LUGARES = [
  { id: 'casa', nome: 'casa', em: 'na', de: 'da', silabas: ['ca', 'sa'] },
  { id: 'arvore', nome: 'árvore', em: 'na', de: 'da', silabas: ['ár', 'vo', 're'] },
  { id: 'pedra', nome: 'pedra', em: 'na', de: 'da', silabas: ['pe', 'dra'] },
  { id: 'barco', nome: 'barco', em: 'no', de: 'do', silabas: ['bar', 'co'] },
  { id: 'poco', nome: 'poço', em: 'no', de: 'do', silabas: ['po', 'ço'] },
  { id: 'tenda', nome: 'tenda', em: 'na', de: 'da', silabas: ['ten', 'da'] },
  { id: 'barril', nome: 'barril', em: 'no', de: 'do', silabas: ['bar', 'ril'] },
  { id: 'farol', nome: 'farol', em: 'no', de: 'do', silabas: ['fa', 'rol'] },
  { id: 'ponte', nome: 'ponte', em: 'na', de: 'da', silabas: ['pon', 'te'] },
  { id: 'flor', nome: 'flor', em: 'na', de: 'da', silabas: ['flor'] },
  { id: 'vaso', nome: 'vaso', em: 'no', de: 'do', silabas: ['va', 'so'] },
  { id: 'balde', nome: 'balde', em: 'no', de: 'do', silabas: ['bal', 'de'] },
  { id: 'carro', nome: 'carro', em: 'no', de: 'do', silabas: ['car', 'ro'] },
  { id: 'caixa', nome: 'caixa', em: 'na', de: 'da', silabas: ['cai', 'xa'] },
  { id: 'mesa', nome: 'mesa', em: 'na', de: 'da', silabas: ['me', 'sa'] },
];

export const lugar = (id) => LUGARES.find((l) => l.id === id);

// Tipos de pista:
//   desenho  — o desenho do sítio
//   sombra   — só a sombra (silhueta) do sítio
//   bocado   — um bocadinho do desenho, ampliado
//   mapa     — um mapa pequeno da grelha com um X
//   seta     — o desenho de outro sítio e uma seta: "à direita da pedra"
//   silabas  — a palavra em maiúsculas, sílabas às cores, com o desenho pequeno
//   palavra  — só a palavra em maiúsculas, sílabas às cores
//   frase    — "na pedra", em minúsculas, sem cores
export const LEITURA = ['silabas', 'palavra', 'frase'];

// leitura: true = níveis para quem está a aprender a ler (botões azuis).
export const NIVEIS = [
  { n: 1, nome: 'Desenhos', emoji: '🖼️', cols: 3, rows: 2, pistas: 3, tipos: ['desenho'] },
  { n: 2, nome: 'Mais desenhos', emoji: '🖼️', cols: 4, rows: 2, pistas: 4, tipos: ['desenho'] },
  { n: 3, nome: 'Sombras', emoji: '👤', cols: 4, rows: 2, pistas: 4, tipos: ['sombra'] },
  { n: 4, nome: 'Bocadinhos', emoji: '🔍', cols: 3, rows: 3, pistas: 4, tipos: ['bocado'] },
  { n: 5, nome: 'Mapa', emoji: '🗺️', cols: 3, rows: 3, pistas: 4, tipos: ['mapa'] },
  { n: 6, nome: 'Setas', emoji: '➡️', cols: 3, rows: 3, pistas: 5, tipos: ['seta'] },
  { n: 7, nome: 'Tudo misturado', emoji: '🏴‍☠️', cols: 4, rows: 3, pistas: 6, tipos: ['sombra', 'bocado', 'mapa', 'seta'] },
  { n: 8, nome: 'Sílabas', emoji: '🔤', cols: 3, rows: 3, pistas: 4, tipos: ['silabas'], leitura: true },
  { n: 9, nome: 'Palavras', emoji: '📖', cols: 4, rows: 3, pistas: 5, tipos: ['palavra'], leitura: true },
  { n: 10, nome: 'Frases', emoji: '📜', cols: 4, rows: 3, pistas: 6, tipos: ['frase', 'palavra'], leitura: true },
];

export function baralhar(lista, random = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const DIRS = {
  direita: [1, 0],
  esquerda: [-1, 0],
  baixo: [0, 1],
  cima: [0, -1],
};

/**
 * Vizinhos de uma casa da grelha. Devolve [{ i, dir }], onde `dir` diz onde
 * fica a casa `alvo` em relação ao vizinho (ex.: o alvo está à 'direita' do vizinho).
 */
export function referencias(cols, rows, alvo) {
  const x = alvo % cols;
  const y = Math.floor(alvo / cols);
  const r = [];
  for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
    // vizinho fica do lado oposto da direção
    const vx = x - dx;
    const vy = y - dy;
    if (vx >= 0 && vx < cols && vy >= 0 && vy < rows) r.push({ i: vy * cols + vx, dir });
  }
  return r;
}

/**
 * Cria uma caça ao tesouro. Devolve { nivel, cols, rows, grade, passos }.
 * grade = ids dos lugares, um por casa (linha a linha).
 * passos = [{ alvo, tipo, ref?, dir?, canto? }]; o último passo leva ao tesouro.
 */
export function criarCaca(n, random = Math.random) {
  const nivel = NIVEIS.find((x) => x.n === n) || NIVEIS[0];
  const { cols, rows } = nivel;
  const total = cols * rows;
  const grade = baralhar(LUGARES, random).slice(0, total).map((l) => l.id);
  const casas = baralhar([...Array(total).keys()], random).slice(0, nivel.pistas);
  // Nos níveis com vários tipos, cada tipo aparece e a ordem muda de cada vez.
  let tipos = casas.map((_, k) => nivel.tipos[k % nivel.tipos.length]);
  if (nivel.tipos.length > 1) tipos = baralhar(tipos, random);
  const passos = casas.map((alvo, k) => {
    const passo = { alvo, tipo: tipos[k] };
    if (passo.tipo === 'seta') {
      const refs = referencias(cols, rows, alvo);
      const r = refs[Math.floor(random() * refs.length)];
      passo.ref = r.i;
      passo.dir = r.dir;
    }
    if (passo.tipo === 'bocado') passo.canto = Math.floor(random() * 4);
    return passo;
  });
  return { nivel, cols, rows, grade, passos };
}

const DIR_FRASE = {
  direita: (l) => `à direita ${l.de} ${l.nome}`,
  esquerda: (l) => `à esquerda ${l.de} ${l.nome}`,
  cima: (l) => `por cima ${l.de} ${l.nome}`,
  baixo: (l) => `por baixo ${l.de} ${l.nome}`,
};

/** O texto que a voz diz quando aparece a pista. */
export function vozPista(caca, k) {
  const p = caca.passos[k];
  const l = lugar(caca.grade[p.alvo]);
  const oQue = k === caca.passos.length - 1 ? 'O tesouro' : 'A pista';
  switch (p.tipo) {
    case 'desenho': return `${oQue} está ${l.em} ${l.nome}. Encontra este sítio na ilha!`;
    case 'sombra': return 'Olha para a sombra. Que sítio é? Toca nele!';
    case 'bocado': return 'Olha para este bocadinho. De que sítio é?';
    case 'mapa': return 'Olha para o mapa. Procura o sítio onde está a cruz!';
    case 'seta': return `${oQue} está ${DIR_FRASE[p.dir](lugar(caca.grade[p.ref]))}.`;
    case 'silabas': return 'Lê a palavra! Toca no altifalante se precisares de ajuda.';
    case 'palavra': return 'Lê a palavra! Toca no altifalante se precisares de ajuda.';
    case 'frase': return 'Lê onde está! Toca no altifalante se precisares de ajuda.';
    default: return `Procura ${l.em} ${l.nome}.`;
  }
}

/** O que a voz diz no botão 🔊 da pista (pode dizer a resposta, é ajuda). */
export function vozOuvir(caca, k) {
  const p = caca.passos[k];
  const l = lugar(caca.grade[p.alvo]);
  if (p.tipo === 'silabas' || p.tipo === 'palavra') return `${l.silabas.join(', ')}. ${l.nome}!`;
  if (p.tipo === 'frase') return `${l.em} ${l.nome}`;
  return vozPista(caca, k);
}

/** Frase escrita para o nível "Frases": "na pedra". */
export function frase(l) {
  return `${l.em} ${l.nome}`;
}

/** Tocar numa casa: 'certo' se é o sítio da pista, 'errado' se não. */
export function tocar(caca, k, casa) {
  return caca.passos[k].alvo === casa ? 'certo' : 'errado';
}

/** 3 estrelas sem erros nem ajudas, 2 com poucos, 1 com muitos. */
export function estrelas(enganos, ajudas, pistas) {
  const custo = enganos + ajudas * 2;
  if (custo === 0) return 3;
  if (custo <= Math.ceil(pistas / 2)) return 2;
  return 1;
}

/** Recorte (viewBox) para a pista "bocado": um quarto ampliado do desenho. */
export function recorte(canto) {
  const x = canto % 2 ? -14 : -44;
  const y = canto >= 2 ? -14 : -44;
  return `${x} ${y} 58 58`;
}
