// Regras do Pedra, Papel ou Tesoura. Sem DOM: pode ser testado em Node.

export const OPCOES = ['pedra', 'papel', 'tesoura'];
export const DESENHO = { pedra: '✊', papel: '✋', tesoura: '✌️' };
export const NOME = { pedra: 'Pedra', papel: 'Papel', tesoura: 'Tesoura' };

/** Ganha o jogo quem chegar primeiro a estes pontos. */
export const PONTOS_PARA_GANHAR = 3;

// Quem ganha a quem, e porquê.
const GANHA_A = { pedra: 'tesoura', tesoura: 'papel', papel: 'pedra' };
const PORQUE = {
  pedra: 'A pedra parte a tesoura!',
  tesoura: 'A tesoura corta o papel!',
  papel: 'O papel embrulha a pedra!',
};

/** 0 = empate, 1 = ganha a primeira escolha, 2 = ganha a segunda. */
export function vencedor(a, b) {
  if (!OPCOES.includes(a) || !OPCOES.includes(b)) throw new Error(`escolha inválida: ${a}, ${b}`);
  if (a === b) return 0;
  return GANHA_A[a] === b ? 1 : 2;
}

/** Frase curta para a voz explicar a jogada. */
export function frase(a, b) {
  const v = vencedor(a, b);
  if (v === 0) return `Empate! Os dois escolheram ${NOME[a].toLowerCase()}.`;
  return PORQUE[v === 1 ? a : b];
}

/** O iPad escolhe ao calhas (é justo: não espreita). */
export function escolhaDoIpad(rng = Math.random) {
  return OPCOES[Math.min(OPCOES.length - 1, Math.floor(rng() * OPCOES.length))];
}

/** Índice (0 ou 1) de quem ganhou o jogo todo, ou -1 se ainda não acabou. */
export function fimDoJogo(pontos, alvo = PONTOS_PARA_GANHAR) {
  return pontos.findIndex((p) => p >= alvo);
}
