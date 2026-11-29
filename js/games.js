// Lista de jogos que aparecem no ecrã inicial.
//
// Para acrescentar um jogo:
//   1. Cria a pasta games/<id>/ com um <id>.js que exporta `mount(root, ctx)`
//      (vê games/galo/galo.js como exemplo).
//   2. Acrescenta uma entrada aqui em baixo.
//   3. Acrescenta os ficheiros do jogo à lista em sw.js para funcionar offline.

export const GAMES = [
  {
    id: 'galo',
    title: 'Jogo do Galo',
    emoji: '❌⭕',
    description: 'Faz 3 em linha antes do teu amigo!',
    color: '#ff8a5b',
    tag: 'Estratégia',
    load: () => import('../games/galo/galo.js'),
  },
  {
    id: 'cinco',
    title: '5 em Linha',
    emoji: '🔴🟡',
    description: 'Junta 5 peças seguidas num tabuleiro grande.',
    color: '#5b9dff',
    tag: 'Estratégia',
    load: () => import('../games/cinco/cinco.js'),
  },
  {
    id: 'pintar',
    title: 'Pintar',
    emoji: '🎨🖌️',
    description: 'Escolhe as cores e o pincel e pinta um desenho.',
    color: '#b46cf0',
    tag: 'Criatividade',
    load: () => import('../games/pintar/pintar.js'),
  },
  {
    id: 'letras',
    title: 'Letras',
    emoji: '✏️🔤',
    description: 'Aprende a escrever as letras por cima do sombreado.',
    color: '#2bb673',
    tag: 'Aprender',
    load: () => import('../games/letras/letras.js'),
  },
  {
    id: 'memoria',
    title: 'Memória',
    emoji: '🧠🃏',
    description: 'Vira as cartas e encontra os pares iguais.',
    color: '#ff6f91',
    tag: 'Memória',
    load: () => import('../games/memoria/memoria.js'),
  },
  {
    id: 'sequencias',
    title: 'Sequências',
    emoji: '🔴🔵❓',
    description: 'Descobre o que vem a seguir na fila.',
    color: '#f5a623',
    tag: 'Lógica',
    load: () => import('../games/sequencias/sequencias.js'),
  },
  {
    id: 'animais',
    title: 'Sons dos Animais',
    emoji: '🐮🔊',
    description: 'Ouve o som e descobre que animal é.',
    color: '#3cb4c4',
    tag: 'Aprender',
    load: () => import('../games/animais/animais.js'),
  },
  {
    id: 'palavras',
    title: 'Diz uma Palavra',
    emoji: '🗣️🔤',
    description: 'Sai uma letra ou duas e dizes uma palavra que comece assim.',
    color: '#7a6cf0',
    tag: 'Aprender',
    load: () => import('../games/palavras/palavras.js'),
  },
  {
    id: 'adivinha',
    title: 'Adivinha a Palavra',
    emoji: '🔤❓',
    description: 'Aparecem 2 letras e depois mais uma de cada vez. Adivinha a palavra!',
    color: '#e0559b',
    tag: 'Aprender',
    load: () => import('../games/adivinha/adivinha.js'),
  },
  {
    id: 'diferencas',
    title: '7 Diferenças',
    emoji: '🔍🖼️',
    description: 'Dois desenhos quase iguais. Encontra as 7 diferenças!',
    color: '#8bc34a',
    tag: 'Atenção',
    load: () => import('../games/diferencas/diferencas.js'),
  },
  {
    id: 'sudoku',
    title: 'Sudoku de Figuras',
    emoji: '🐶🧩',
    description: 'Põe as figuras que faltam. Nada se pode repetir!',
    color: '#ef7d3c',
    tag: 'Lógica',
    load: () => import('../games/sudoku/sudoku.js'),
  },
  {
    id: 'esconde',
    title: 'Esconde a Bola',
    emoji: '⚽🧸',
    description: 'Um esconde a bola debaixo dos brinquedos e o outro tem de a encontrar.',
    color: '#26a69a',
    tag: 'A dois',
    load: () => import('../games/esconde/esconde.js'),
  },
  {
    id: 'canos',
    title: 'Leva a Água',
    emoji: '🚰🌻',
    description: 'Roda os canos para a água chegar às flores. Cada nível é mais difícil!',
    color: '#3f8fd8',
    tag: 'Lógica',
    load: () => import('../games/canos/canos.js'),
  },
  {
    id: 'puzzle',
    title: 'Puzzle',
    emoji: '🧩🐶',
    description: 'Junta as peças: cãezinhos de resgate, o Aranhito ou uma foto tua!',
    color: '#5c6bc0',
    tag: 'Atenção',
    load: () => import('../games/puzzle/puzzle.js'),
  },
  {
    id: 'robo',
    title: 'O Robô Vai Para Casa',
    emoji: '🤖🏠',
    description: 'Junta cartões com setas, voltas e cores para levar o robô a casa. Aprende a programar!',
    color: '#607d8b',
    tag: 'Programar',
    load: () => import('../games/robo/robo.js'),
  },
];

export function findGame(id) {
  return GAMES.find((g) => g.id === id) || null;
}
