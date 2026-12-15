// Regras da "Sandes" (sem DOM).
//
// Um animal pede uma sandes. A criança põe as coisas no prato, de baixo para
// cima: primeiro um pão, depois o recheio, e no fim outro pão por cima.
// Quando o segundo pão fecha a sandes, vê-se se está como foi pedido.

export const PAO = 'pao';

/** Tudo o que se pode pôr na sandes. `fala` é como a voz o diz (com artigo). */
export const INGREDIENTES = {
  pao: { nome: 'Pão', fala: 'o pão' },
  queijo: { nome: 'Queijo', fala: 'o queijo' },
  fiambre: { nome: 'Fiambre', fala: 'o fiambre' },
  alface: { nome: 'Alface', fala: 'a alface' },
  tomate: { nome: 'Tomate', fala: 'o tomate' },
  ovo: { nome: 'Ovo', fala: 'o ovo' },
  pepino: { nome: 'Pepino', fala: 'o pepino' },
  chocolate: { nome: 'Chocolate', fala: 'o chocolate' },
  banana: { nome: 'Banana', fala: 'a banana' },
  morango: { nome: 'Morango', fala: 'o morango' },
};

export const SALGADOS = ['queijo', 'fiambre', 'alface', 'tomate', 'ovo', 'pepino'];
export const DOCES = ['chocolate', 'banana', 'morango'];
const TODOS = [...SALGADOS, ...DOCES];

/** Quantas coisas cabem no prato (pão de baixo + 7 + pão de cima). */
export const MAX_CAMADAS = 9;
/** Sandes a fazer em cada nível. */
export const PEDIDOS_POR_NIVEL = 3;

// ver: 'mostrar' (o desenho fica no balão), 'lembrar' (aparece e esconde-se),
//      'ouvir' (só a voz diz o pedido).
// ordem: se a ordem das camadas conta.  repetir: uma coisa vem duas vezes.
export const NIVEIS = [
  { n: 1, emoji: '🧀', nome: 'A primeira', recheios: 1, ver: 'mostrar', ordem: false, ingredientes: ['queijo', 'fiambre', 'alface', 'tomate'] },
  { n: 2, emoji: '🍅', nome: 'Duas coisas', recheios: 2, ver: 'mostrar', ordem: false, ingredientes: ['queijo', 'fiambre', 'alface', 'tomate', 'chocolate', 'banana'] },
  { n: 3, emoji: '🥚', nome: 'Mais coisas', recheios: 2, ver: 'mostrar', ordem: false, ingredientes: TODOS },
  { n: 4, emoji: '⬆️', nome: 'Pela ordem', recheios: 2, ver: 'mostrar', ordem: true, ingredientes: TODOS },
  { n: 5, emoji: '🥪', nome: 'Três coisas', recheios: 3, ver: 'mostrar', ordem: true, ingredientes: TODOS },
  { n: 6, emoji: '🏗️', nome: 'Quatro coisas', recheios: 4, ver: 'mostrar', ordem: true, ingredientes: TODOS },
  { n: 7, emoji: '🤔', nome: 'Lembra-te', recheios: 2, ver: 'lembrar', ordem: false, ingredientes: TODOS },
  { n: 8, emoji: '🧠', nome: 'Lembra-te bem', recheios: 3, ver: 'lembrar', ordem: true, ingredientes: TODOS },
  { n: 9, emoji: '👂', nome: 'Ouve bem', recheios: 2, ver: 'ouvir', ordem: false, ingredientes: TODOS },
  { n: 10, emoji: '🔊', nome: 'Ouve a ordem', recheios: 3, ver: 'ouvir', ordem: true, ingredientes: TODOS },
  { n: 11, emoji: '✌️', nome: 'Dose dupla', recheios: 4, ver: 'mostrar', ordem: true, repetir: true, ingredientes: TODOS },
  { n: 12, emoji: '👨‍🍳', nome: 'Grande chef', recheios: 4, ver: 'ouvir', ordem: true, repetir: true, ingredientes: TODOS },
];
export const NIVEL_MAX = NIVEIS.length;

export function lerNivel(n) {
  return NIVEIS[Math.min(Math.max(Math.trunc(Number(n)) || 1, 1), NIVEL_MAX) - 1];
}

/** Os clientes: animais antigos nos emoji (aparecem em todos os iPads). */
export const CLIENTES = [
  { emoji: '🐻', nome: 'o Urso' },
  { emoji: '🐰', nome: 'a Coelhinha' },
  { emoji: '🐸', nome: 'o Sapo' },
  { emoji: '🐷', nome: 'a Porquinha' },
  { emoji: '🐱', nome: 'o Gato' },
  { emoji: '🐶', nome: 'o Cão' },
  { emoji: '🐼', nome: 'o Panda' },
  { emoji: '🐵', nome: 'o Macaco' },
  { emoji: '🐨', nome: 'a Coala' },
  { emoji: '🦊', nome: 'a Raposa' },
];

function baralhar(lista, random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Inventa um pedido para o nível: [pão, ...recheio, pão].
 * Os doces não se misturam com os salgados (nada de chocolate com tomate).
 */
export function criarPedido(nivel, random = Math.random) {
  const doces = nivel.ingredientes.filter((i) => DOCES.includes(i));
  const salgados = nivel.ingredientes.filter((i) => SALGADOS.includes(i));
  const distintos = nivel.repetir ? nivel.recheios - 1 : nivel.recheios;
  const doce = !nivel.repetir && doces.length >= distintos && random() < 0.3;
  const escolhidos = baralhar(doce ? doces : salgados, random).slice(0, distintos);
  if (nivel.repetir) {
    const dobro = escolhidos[Math.floor(random() * escolhidos.length)];
    const sitio = Math.floor(random() * (escolhidos.length + 1));
    escolhidos.splice(sitio, 0, dobro);
  }
  return [PAO, ...escolhidos, PAO];
}

function contar(lista) {
  const m = new Map();
  for (const x of lista) m.set(x, (m.get(x) || 0) + 1);
  return m;
}

/**
 * Pode pôr-se `id` no prato agora? 'ok', 'primeiro-pao', 'vazia' ou 'cheia'.
 * O último lugar fica sempre guardado para o pão de cima.
 */
export function podePor(sandes, id) {
  if (!sandes.length) return id === PAO ? 'ok' : 'primeiro-pao';
  if (id === PAO) return sandes.length === 1 ? 'vazia' : 'ok';
  if (sandes.length >= MAX_CAMADAS - 1) return 'cheia';
  return 'ok';
}

/** A sandes está fechada: pão em baixo, pão em cima e alguma coisa no meio. */
export function fechada(sandes) {
  return sandes.length >= 3 && sandes[0] === PAO && sandes.at(-1) === PAO;
}

/**
 * Compara a sandes feita com o pedido.
 * Devolve { certo, falta: [ids], aMais: [ids], ordemErrada }.
 */
export function comparar(pedido, sandes, ordemConta) {
  const quer = contar(pedido.slice(1, -1));
  const tem = contar(sandes.slice(1, -1));
  const falta = [];
  const aMais = [];
  for (const [id, n] of quer) for (let k = (tem.get(id) || 0); k < n; k++) falta.push(id);
  for (const [id, n] of tem) for (let k = (quer.get(id) || 0); k < n; k++) aMais.push(id);
  const mesmasCoisas = !falta.length && !aMais.length && fechada(sandes);
  const mesmaOrdem = sandes.length === pedido.length && sandes.every((x, i) => x === pedido[i]);
  const ordemErrada = mesmasCoisas && ordemConta && !mesmaOrdem;
  return { certo: mesmasCoisas && !ordemErrada, falta, aMais, ordemErrada };
}

/** "o queijo, a alface e o tomate" */
export function juntar(lista) {
  if (lista.length <= 1) return lista.join('');
  return `${lista.slice(0, -1).join(', ')} e ${lista.at(-1)}`;
}

const fala = (id) => INGREDIENTES[id].fala;
const semArtigo = (id) => INGREDIENTES[id].nome.toLowerCase();

/** Diz uma lista juntando os repetidos: "o queijo duas vezes e o tomate". */
function listaFalada(ids) {
  const m = contar(ids);
  return juntar([...m].map(([id, n]) => (n > 1 ? `${fala(id)} ${n === 2 ? 'duas' : n} vezes` : fala(id))));
}

/** O que o cliente diz quando a sandes não está como pediu. */
export function conselho({ falta, aMais, ordemErrada }) {
  if (ordemErrada) return 'Tem tudo, mas não está pela ordem que eu pedi. Olha bem de baixo para cima!';
  const partes = [];
  if (falta.length) partes.push(`Falta ${listaFalada(falta)}`);
  if (aMais.length) partes.push(`eu não pedi ${juntar([...new Set(aMais)].map(semArtigo))}`);
  const frase = partes.join(' e ');
  return `${frase.charAt(0).toUpperCase()}${frase.slice(1)}!`;
}

/** Como o cliente pede a sandes, em voz alta. */
export function vozPedido(pedido, ordemConta) {
  const meio = pedido.slice(1, -1);
  if (ordemConta) {
    return `Quero, de baixo para cima: pão, ${meio.map(semArtigo).join(', ')}, e pão por cima.`;
  }
  return `Quero uma sandes com ${listaFalada(meio)}.`;
}

/**
 * O que pôr a seguir para chegar ao pedido: um id, ou 'tirar' se há uma coisa
 * a mais ou fora de ordem que tem de sair primeiro.
 */
export function proximo(pedido, sandes, ordemConta) {
  if (!sandes.length) return PAO;
  if (sandes[0] !== PAO) return 'tirar';
  if (ordemConta) {
    const prefixo = sandes.length < pedido.length && sandes.every((x, i) => x === pedido[i]);
    return prefixo ? pedido[sandes.length] : 'tirar';
  }
  const resta = contar(pedido.slice(1, -1));
  for (const id of sandes.slice(1)) {
    const n = resta.get(id) || 0;
    if (!n) return 'tirar';
    resta.set(id, n - 1);
  }
  for (const [id, n] of resta) if (n > 0) return id;
  return PAO;
}

/** O que diz o cliente quando come uma sandes inventada. */
export function vozInventada(sandes) {
  const meio = sandes.slice(1, -1);
  const doce = meio.some((i) => DOCES.includes(i));
  const salgado = meio.some((i) => SALGADOS.includes(i));
  const extra = doce && salgado ? ' Que mistura tão maluca!' : meio.length >= 5 ? ' Que sandes tão grande!' : '';
  const coisas = [...new Set(meio)];
  const de = coisas.length > 3 ? `com ${coisas.length} coisas diferentes` : `de ${juntar(coisas.map(semArtigo))}`;
  return `Hum! Uma sandes ${de}.${extra} Que delícia!`;
}
