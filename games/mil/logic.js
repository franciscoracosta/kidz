// Regras do jogo "Contar até 1000": os 3 mundos (até 10, até 100, até 1000),
// os níveis de cada um e o gerador de perguntas. Sem DOM, para se testar com `node --test`.
//
// Tipos de pergunta:
//   contar   — quantos são? (coisas soltas, quadro de 10 ou blocos de 1, 10 e 100)
//   seguinte — que número vem depois? (ou antes)
//   saltos   — contar de 10 em 10 ou de 100 em 100: qual é o próximo?
//   ouvir    — a voz diz um número e toca-se no número escrito
//   reta     — que número está na seta da reta numérica?

export const PERGUNTAS_POR_NIVEL = 5;
export const MAXIMO = 1000;

export const COISAS = ['🍎', '🍓', '🐥', '🎈', '⭐', '🐟', '🍪', '🚗', '🌸', '🐞', '🍌', '⚽', '🦋', '🍒'];

export const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
export const escolher = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];

function baralhar(lista, rnd) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Centenas, dezenas e unidades de um número (1000 = 10 centenas). */
export function decompor(n) {
  return { c: Math.floor(n / 100), d: Math.floor((n % 100) / 10), u: n % 10 };
}

/** "3 centenas, 1 dezena e 5 unidades" (salta os zeros). */
export function partesFala(n) {
  if (n === 0) return 'zero';
  const { c, d, u } = decompor(n);
  const nome = (k, um, muitos) => `${k} ${k === 1 ? um : muitos}`;
  const partes = [];
  if (c) partes.push(nome(c, 'centena', 'centenas'));
  if (d) partes.push(nome(d, 'dezena', 'dezenas'));
  if (u) partes.push(nome(u, 'unidade', 'unidades'));
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}` : partes[0];
}

/**
 * Três respostas por ordem crescente, uma delas certa. As erradas vêm de `candidatos`
 * (as primeiras têm prioridade), sem repetir, sem a certa e dentro de [min, max].
 */
export function tresOpcoes(resposta, candidatos, rnd, { min = 0, max = MAXIMO, proibidos = [] } = {}) {
  const ok = (v) => Number.isInteger(v) && v >= min && v <= max && v !== resposta && !proibidos.includes(v);
  const erradas = [];
  for (const grupo of candidatos) {
    for (const v of baralhar(grupo, rnd)) {
      if (erradas.length < 2 && ok(v) && !erradas.includes(v)) erradas.push(v);
    }
  }
  // Se faltar alguma (números muito pequenos), vai-se buscando mais perto.
  for (let k = 1; erradas.length < 2; k++) {
    for (const v of [resposta + k, resposta - k]) if (erradas.length < 2 && ok(v) && !erradas.includes(v)) erradas.push(v);
  }
  return [resposta, ...erradas].sort((x, y) => x - y);
}

/** Números que se confundem com `n`: algarismos trocados, uma dezena ou centena a mais ou a menos. */
export function confusoes(n) {
  const s = String(n);
  const trocas = [];
  if (s.length === 2) trocas.push(Number(s[1] + s[0]));
  if (s.length === 3) trocas.push(Number(s[1] + s[0] + s[2]), Number(s[0] + s[2] + s[1]), Number(s[2] + s[1] + s[0]));
  const semZero = trocas.filter((v) => String(v).length === s.length);
  if (n <= 10) return [[n + 1, n - 1, n + 2, n - 2]];
  if (n < 100) return [semZero, [n + 10, n - 10], [n + 1, n - 1]];
  return [semZero, [n + 100, n - 100, n + 10, n - 10], [n + 1, n - 1]];
}

// ---------- Perguntas ----------

function contar(n, vista, rnd) {
  const pequeno = vista !== 'blocos';
  const cand = pequeno
    ? [[n + 1, n - 1], [n + 2, n - 2]]
    : n % 100 === 0
      ? [[n / 100, n + 100, n - 100], [n + 10, n - 10]]
      : n % 10 === 0 && n < 100
        ? [[n / 10, n + 10, n - 10], [n + 1, n - 1]]
        : confusoes(n);
  return {
    tipo: 'contar', vista, n, resposta: n,
    emoji: escolher(rnd, COISAS),
    fala: pequeno ? 'Quantos são? Toca em cada um para contar.' : 'Quanto valem os blocos todos?',
    frase: pequeno || n < 10 ? `São ${n}!` : `${partesFala(n)}. São ${n}!`,
    opcoes: tresOpcoes(n, cand, rnd, { min: pequeno ? 1 : 0, max: pequeno ? 12 : MAXIMO }),
  };
}

/** Que número vem depois de `n` (ou antes, se `antes`). */
function seguinte(n, antes, rnd) {
  const r = antes ? n - 1 : n + 1;
  // Os números que se veem na fila, com null no sítio da pergunta.
  const fila = antes ? [null, n, n + 1, n + 2].filter((v) => v === null || v <= MAXIMO) : [n - 2, n - 1, n, null].filter((v) => v === null || v >= 0);
  return {
    tipo: 'seguinte', antes, n, resposta: r, fila,
    fala: antes ? `Que número vem antes do ${n}?` : `Que número vem depois do ${n}?`,
    frase: antes ? `Antes do ${n} vem o ${r}!` : `Depois do ${n} vem o ${r}!`,
    cruza: !antes && r % 10 === 0 && r > 0,
    opcoes: tresOpcoes(r, r <= 10 ? [[r + 1, r - 1], [r + 2, r - 2]] : [[r + 1, r - 1, r + 10, r - 10], [r + 2, r - 2]], rnd, { proibidos: fila }),
  };
}

/** Contar de `passo` em `passo` a partir de `inicio`: mostram-se 3 e pergunta-se o 4.º. */
function saltos(inicio, passo, rnd) {
  const fila = [inicio, inicio + passo, inicio + 2 * passo];
  const r = inicio + 3 * passo;
  return {
    tipo: 'saltos', passo, n: fila[2], resposta: r,
    fila: [...fila, null],
    fala: `Contamos de ${passo} em ${passo}. ${fila.join(', ')}... e a seguir?`,
    frase: `${fila.join(', ')}, ${r}!`,
    opcoes: tresOpcoes(r, [[r + passo, r + 1, r - 1], [r + 2 * passo, r + 10]], rnd, { proibidos: fila }),
  };
}

function ouvir(n, rnd) {
  return {
    tipo: 'ouvir', n, resposta: n,
    fala: `Toca no número ${n}.`,
    frase: n < 10 ? `Este é o ${n}!` : `O ${n} tem ${partesFala(n)}.`,
    opcoes: tresOpcoes(n, confusoes(n), rnd),
  };
}

/** Reta de 0 a 10 × `passo`, com marcas de `passo` em `passo` e a seta na marca `k`. */
function reta(passo, k, rnd) {
  const r = k * passo;
  return {
    tipo: 'reta', passo, k, n: r, resposta: r, max: 10 * passo,
    fala: 'Que número está na seta? Conta os saltos do sapo.',
    frase: `A seta está no ${r}!`,
    opcoes: tresOpcoes(r, [[r + passo, r - passo], [r + 2 * passo, r - 2 * passo]], rnd, { min: 0, max: 10 * passo }),
  };
}

// Números para cada nível
const dezenas = (rnd) => 10 * ri(rnd, 1, 9);
const centenas = (rnd) => 100 * ri(rnd, 1, 9);
const cd = (rnd) => 100 * ri(rnd, 1, 9) + 10 * ri(rnd, 1, 9);

/** Um número de onde se passa para a dezena (ou centena) seguinte: 29 → 30, 199 → 200. */
function antesDeCruzar(rnd, max) {
  if (max >= 1000 && rnd() < 0.15) return 999;
  if (max >= 1000 && rnd() < 0.4) return 100 * ri(rnd, 1, 9) - 1;
  const limite = Math.floor(max / 10);
  return 10 * ri(rnd, 1, limite) - 1;
}

// ---------- Mundos e níveis ----------

export const MUNDOS = [
  {
    id: 'dez', nome: 'Até 10', sinal: '10', cor: '#43a047', ate: 'contar até 10',
    voz: 'Vamos contar até 10!',
    niveis: [
      { voz: 'Conta as coisas, até 5.', gerar: (r) => contar(ri(r, 1, 5), 'soltos', r) },
      { voz: 'Conta as coisas, até 10. A caixa leva 10.', gerar: (r) => contar(ri(r, 6, 10), 'quadro', r) },
      { voz: 'Que número vem a seguir?', gerar: (r) => seguinte(ri(r, 2, 9), false, r) },
      { voz: 'Ouve o número e toca nele.', gerar: (r) => ouvir(ri(r, 0, 10), r) },
      { voz: 'A reta dos números, de 0 a 10.', gerar: (r) => reta(1, ri(r, 1, 9), r) },
    ],
  },
  {
    id: 'cem', nome: 'Até 100', sinal: '100', cor: '#1e88e5', ate: 'contar até 100',
    voz: 'Agora até 100! Cada barra azul tem 10 cubinhos: é uma dezena.',
    niveis: [
      { voz: 'Conta as barras de 10.', gerar: (r) => contar(dezenas(r), 'blocos', r) },
      { voz: 'Barras e cubinhos, até 50. Primeiro as barras!', gerar: (r) => contar(ri(r, 11, 49), 'blocos', r) },
      { voz: 'Barras e cubinhos, até 100.', gerar: (r) => contar(ri(r, 51, 99), 'blocos', r) },
      { voz: 'Contamos de 10 em 10.', gerar: (r) => saltos(10 * ri(r, 0, 6), 10, r) },
      {
        voz: 'Que número vem a seguir? E antes?',
        gerar: (r) => {
          const t = r();
          if (t < 0.25) return seguinte(ri(r, 11, 99), true, r);
          if (t < 0.65) return seguinte(antesDeCruzar(r, 99), false, r);
          return seguinte(ri(r, 10, 98), false, r);
        },
      },
      { voz: 'Ouve o número e toca nele.', gerar: (r) => ouvir(ri(r, 11, 99), r) },
      { voz: 'A reta dos números, de 0 a 100.', gerar: (r) => reta(10, ri(r, 1, 9), r) },
    ],
  },
  {
    id: 'mil', nome: 'Até 1000', sinal: '1000', cor: '#ff8f00', ate: 'contar até 1000',
    voz: 'Agora até 1000! Cada placa laranja tem 10 barras: é uma centena, vale 100.',
    niveis: [
      { voz: 'Conta as placas de 100.', gerar: (r) => contar(centenas(r), 'blocos', r) },
      { voz: 'Placas e barras. Primeiro as placas!', gerar: (r) => contar(cd(r), 'blocos', r) },
      { voz: 'Placas, barras e cubinhos.', gerar: (r) => contar(ri(r, 101, 999), 'blocos', r) },
      {
        voz: 'Contamos de 100 em 100.',
        gerar: (r) => (r() < 0.3 ? saltos(100 * ri(r, 0, 6) + 50, 100, r) : saltos(100 * ri(r, 0, 7), 100, r)),
      },
      {
        voz: 'Que número vem a seguir? E antes?',
        gerar: (r) => {
          const t = r();
          if (t < 0.2) return seguinte(ri(r, 101, 999), true, r);
          if (t < 0.7) return seguinte(antesDeCruzar(r, 1000), false, r);
          return seguinte(ri(r, 100, 998), false, r);
        },
      },
      { voz: 'Ouve o número e toca nele.', gerar: (r) => ouvir(ri(r, 101, 999), r) },
      { voz: 'A reta dos números, de 0 a 1000.', gerar: (r) => reta(100, ri(r, 1, 9), r) },
      {
        voz: 'Tudo misturado, até 1000!',
        gerar: (r) => {
          const t = ri(r, 0, 5);
          if (t === 0) return contar(r() < 0.25 ? 1000 : ri(r, 101, 999), 'blocos', r);
          if (t === 1) return seguinte(r() < 0.3 ? 999 : antesDeCruzar(r, 1000), false, r);
          if (t === 2) return saltos(100 * ri(r, 0, 7), 100, r);
          if (t === 3) return ouvir(r() < 0.2 ? 1000 : ri(r, 101, 999), r);
          if (t === 4) return reta(100, ri(r, 1, 9), r);
          return saltos(10 * ri(r, 10, 96), 10, r);
        },
      },
    ],
  },
];

export const chaveDe = (q) => `${q.tipo}:${q.antes ? 'a' : ''}${q.n}:${q.resposta}`;

/** Pergunta nova para um nível, diferente das já vistas. */
export function novaPergunta(mundoI, nivelI, vistas = new Set(), rnd = Math.random) {
  const nivel = MUNDOS[mundoI].niveis[nivelI];
  let q = nivel.gerar(rnd);
  for (let t = 0; t < 25 && vistas.has(chaveDe(q)); t++) q = nivel.gerar(rnd);
  return q;
}
