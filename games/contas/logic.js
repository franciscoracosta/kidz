// Regras do jogo "Contas": os 5 temas (mais, menos, vezes, dividir e
// percentagens), os níveis de cada um e o gerador de perguntas.
// Sem DOM, para se poder testar com `node --test`.

export const PERGUNTAS_POR_NIVEL = 5;

export const COISAS = ['🍎', '🍓', '🐥', '🎈', '⭐', '🐟', '🍪', '🚗', '🌸', '🐞', '🍌', '⚽', '🦋', '🍒'];
export const COMIDAS = ['🍪', '🍓', '🍬', '🥕', '🍒', '🍎', '🧁', '🍇'];

export const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
export const escolher = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];
const sao = (n) => (n === 1 ? 'é' : 'são');

function baralhar(lista, rnd) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Três respostas para escolher, por ordem crescente, uma delas certa.
 * As erradas ficam perto da certa (a `passo` ou 2×`passo`), para obrigar a contar,
 * e a certa não fica sempre no meio.
 */
export function opcoes(resposta, { passo = 1, min = 0, max = Infinity } = {}, rnd = Math.random) {
  const perto = [];
  const longe = [];
  for (let k = 1; k <= 3; k++) {
    for (const s of [-1, 1]) {
      const v = resposta + s * k * passo;
      if (v < min || v > max) continue;
      (k <= 2 ? perto : longe).push(v);
    }
  }
  const erradas = [...baralhar(perto, rnd), ...baralhar(longe, rnd)].slice(0, 2);
  return [resposta, ...erradas].sort((x, y) => x - y);
}

// ---------- Perguntas ----------

function somar(a, b, vista, rnd) {
  const r = a + b;
  return {
    tema: 'somar', vista, a, b, resposta: r,
    eq: [a, '+', b, '=', '?'],
    fala: `Quanto é ${a} mais ${b}?`,
    frase: `${a} mais ${b} ${sao(r)} ${r}!`,
    emoji: escolher(rnd, COISAS),
    opcoes: opcoes(r, { passo: vista === 'barras' && rnd() < 0.5 ? 10 : 1, min: 1 }, rnd),
  };
}

function subtrair(a, b, vista, rnd) {
  const r = a - b;
  return {
    tema: 'subtrair', vista, a, b, resposta: r,
    eq: [a, '−', b, '=', '?'],
    fala: `Quanto é ${a} menos ${b}?`,
    frase: `${a} menos ${b} ${sao(r)} ${r}!`,
    emoji: escolher(rnd, COISAS),
    opcoes: opcoes(r, { passo: vista === 'barras' && rnd() < 0.5 ? 10 : 1, min: 0 }, rnd),
  };
}

/** `a` grupos com `b` em cada um. */
function multiplicar(a, b, vista, rnd) {
  const r = a * b;
  const passo = vista === 'dezenas' ? 10 : (b >= 2 && rnd() < 0.5 ? b : 1);
  return {
    tema: 'multiplicar', vista, a, b, resposta: r,
    eq: [a, '×', b, '=', '?'],
    fala: `Quanto é ${a} vezes ${b}?`,
    frase: `${a} vezes ${b} ${sao(r)} ${r}!`,
    emoji: escolher(rnd, COISAS),
    opcoes: opcoes(r, { passo, min: 1 }, rnd),
  };
}

/** `a` coisas partilhadas por `b` pratos. */
function dividir(a, b, rnd) {
  const r = a / b;
  return {
    tema: 'dividir', vista: 'partilhar', a, b, resposta: r,
    eq: [a, '÷', b, '=', '?'],
    fala: `Temos ${a} para ${b} pratos. Quantos ficam em cada prato?`,
    frase: `${a} a dividir por ${b} dá ${r}!`,
    emoji: escolher(rnd, COMIDAS),
    opcoes: opcoes(r, { min: 1 }, rnd),
  };
}

const NOME_PIZZA = { 25: 'um quarto da pizza', 50: 'metade da pizza', 75: 'três quartos da pizza', 100: 'a pizza toda' };

/** Pizza cortada em `partes`, das quais sobram `k`. */
function pizza(partes, k, rnd) {
  const r = (100 * k) / partes;
  return {
    tema: 'percentagens', vista: 'pizza', partes, k, resposta: r, sufixo: '%',
    eq: ['🍕', '=', '?'],
    fala: 'Quanta pizza sobrou?',
    frase: `Sobrou ${NOME_PIZZA[r]}: ${r} por cento!`,
    opcoes: partes === 2 ? [0, 50, 100] : opcoes(r, { passo: 25, min: 25, max: 100 }, rnd),
  };
}

/** Tablete de chocolate com 10 quadrados, dos quais sobram `k`. */
function chocolate(k, rnd) {
  const r = 10 * k;
  return {
    tema: 'percentagens', vista: 'barra', k, resposta: r, sufixo: '%',
    eq: ['🍫', '=', '?'],
    fala: 'Quanto chocolate sobrou?',
    frase: `Sobraram ${k} ${k === 1 ? 'quadrado' : 'quadrados'}: ${r} por cento!`,
    opcoes: opcoes(r, { passo: 10, min: 10, max: 100 }, rnd),
  };
}

/** Quadro de 100 quadradinhos com `n` pintados. */
function cem(n, rnd) {
  return {
    tema: 'percentagens', vista: 'cem', n, resposta: n, sufixo: '%',
    eq: ['💯', '=', '?'],
    fala: 'Que parte do quadro está pintada?',
    frase: `Estão pintados ${n} quadradinhos em 100: ${n} por cento!`,
    opcoes: opcoes(n, { passo: 10, min: 5, max: 100 }, rnd),
  };
}

/** `p` por cento de `n` coisas. */
function parteDe(p, n, rnd) {
  const r = (n * p) / 100;
  return {
    tema: 'percentagens', vista: 'partede', p, n, partes: 100 / p, resposta: r,
    eq: [`${p}%`, 'de', n, '=', '?'],
    fala: `Quanto é ${p} por cento de ${n}?`,
    frase: `${p} por cento de ${n} ${sao(r)} ${r}!`,
    emoji: escolher(rnd, COISAS),
    opcoes: opcoes(r, { min: 1 }, rnd),
  };
}

// ---------- Temas e níveis ----------

export const TEMAS = [
  {
    id: 'somar', nome: 'Mais', sinal: '+', cor: '#43a047', contas: 'as contas de mais',
    voz: 'Somar é juntar! Juntamos tudo e contamos.',
    niveis: [
      { voz: 'Contas de mais até 5.', gerar: (r) => { const a = ri(r, 1, 4); return somar(a, ri(r, 1, 5 - a), 'soltos', r); } },
      { voz: 'Contas de mais até 10.', gerar: (r) => { const a = ri(r, 2, 8); return somar(a, ri(r, 2, 10 - a), 'soltos', r); } },
      {
        voz: 'Contas de mais até 20. Cada caixa leva 10.',
        gerar: (r) => { const a = ri(r, 3, 10); return somar(a, ri(r, Math.max(1, 11 - a), 10), 'quadros', r); },
      },
      {
        voz: 'Números grandes! Cada barra vale 10.',
        gerar: (r) => {
          const u1 = ri(r, 0, 8);
          return somar(ri(r, 1, 4) * 10 + u1, ri(r, 1, 4) * 10 + ri(r, 0, 9 - u1), 'barras', r);
        },
      },
    ],
  },
  {
    id: 'subtrair', nome: 'Menos', sinal: '−', cor: '#e53935', contas: 'as contas de menos',
    voz: 'Fazer contas de menos é tirar! Tiramos alguns e contamos os que ficam.',
    niveis: [
      { voz: 'Contas de menos até 5.', gerar: (r) => { const a = ri(r, 2, 5); return subtrair(a, ri(r, 1, a - 1), 'soltos', r); } },
      { voz: 'Contas de menos até 10.', gerar: (r) => { const a = ri(r, 5, 10); return subtrair(a, ri(r, 1, a - 1), 'soltos', r); } },
      {
        voz: 'Contas de menos até 20. Cada caixa leva 10.',
        gerar: (r) => { const a = ri(r, 11, 20); return subtrair(a, ri(r, 1, Math.min(10, a - 1)), 'quadros', r); },
      },
      {
        voz: 'Números grandes! Cada barra vale 10.',
        gerar: (r) => {
          const t1 = ri(r, 2, 6);
          const u1 = ri(r, 0, 9);
          return subtrair(t1 * 10 + u1, ri(r, 1, t1 - 1) * 10 + ri(r, 0, u1), 'barras', r);
        },
      },
    ],
  },
  {
    id: 'multiplicar', nome: 'Vezes', sinal: '×', cor: '#1e88e5', contas: 'as contas de vezes',
    voz: 'Vezes é juntar grupos iguais! Contamos de grupo em grupo.',
    niveis: [
      { voz: 'Grupos pequeninos.', gerar: (r) => multiplicar(ri(r, 2, 3), ri(r, 1, 3), 'grupos', r) },
      { voz: 'Grupos de 2 e de 3.', gerar: (r) => multiplicar(ri(r, 2, 5), ri(r, 2, 3), 'grupos', r) },
      { voz: 'Grupos de 4 e de 5.', gerar: (r) => multiplicar(ri(r, 2, 5), ri(r, 4, 5), 'grupos', r) },
      { voz: 'Filas iguais.', gerar: (r) => multiplicar(ri(r, 2, 6), ri(r, 2, 6), 'filas', r) },
      { voz: 'Vezes 10, com barras de 10.', gerar: (r) => multiplicar(ri(r, 2, 9), 10, 'dezenas', r) },
    ],
  },
  {
    id: 'dividir', nome: 'Dividir', sinal: '÷', cor: '#8e24aa', contas: 'as contas de dividir',
    voz: 'Dividir é partilhar! Damos um a cada prato, à vez, até acabar.',
    niveis: [
      { voz: 'Partilhar por 2 pratos.', gerar: (r) => { const b = 2; return dividir(b * ri(r, 1, 4), b, r); } },
      { voz: 'Partilhar por 2 ou 3 pratos.', gerar: (r) => { const b = ri(r, 2, 3); return dividir(b * ri(r, 1, 4), b, r); } },
      { voz: 'Partilhar por mais pratos.', gerar: (r) => { const b = ri(r, 2, 5); return dividir(b * ri(r, 2, 5), b, r); } },
      { voz: 'Muitas coisas e muitos pratos!', gerar: (r) => { const b = ri(r, 3, 6); return dividir(b * ri(r, 3, 6), b, r); } },
    ],
  },
  {
    id: 'percentagens', nome: 'Percentagens', sinal: '%', cor: '#fb8c00', contas: 'as percentagens',
    voz: 'As percentagens dizem que parte temos de uma coisa. A coisa inteira é 100 por cento.',
    niveis: [
      { voz: 'Metade da pizza.', gerar: (r) => pizza(2, ri(r, 1, 2), r) },
      { voz: 'Uma pizza com 4 fatias.', gerar: (r) => pizza(4, ri(r, 1, 4), r) },
      { voz: 'Um chocolate com 10 quadrados.', gerar: (r) => chocolate(ri(r, 1, 10), r) },
      { voz: 'Um quadro com 100 quadradinhos.', gerar: (r) => cem(ri(r, 1, 19) * 5, r) },
      {
        voz: 'Percentagem de coisas.',
        gerar: (r) => {
          const p = escolher(r, [50, 25, 10]);
          const n = p === 50 ? 2 * ri(r, 1, 6) : p === 25 ? 4 * ri(r, 1, 4) : 10 * ri(r, 1, 3);
          return parteDe(p, n, r);
        },
      },
    ],
  },
];

/** Pergunta nova para um nível, diferente das já vistas (pelo texto da conta). */
export function novaPergunta(temaI, nivelI, vistas = new Set(), rnd = Math.random) {
  const nivel = TEMAS[temaI].niveis[nivelI];
  let q = nivel.gerar(rnd);
  for (let t = 0; t < 25 && vistas.has(chaveDe(q)); t++) q = nivel.gerar(rnd);
  return q;
}

export const chaveDe = (q) => q.eq.join(' ') + (q.vista === 'pizza' || q.vista === 'barra' || q.vista === 'cem' ? `:${q.resposta}` : '');

/** Ordem em que se dá a cada prato: 1.º prato, 2.º, ..., e volta ao 1.º. */
export function ordemPartilha(total, pratos) {
  return Array.from({ length: total }, (_, i) => i % pratos);
}
