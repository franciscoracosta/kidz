// Regras do jogo "Labirinto dos Animais" (sem DOM).
//
// O labirinto é uma grelha de casas. Cada casa guarda por onde se pode sair
// como um número com 4 bits: cima = 1, direita = 2, baixo = 4, esquerda = 8.
// O animal começa na fila de cima e a comida fica na fila de baixo.
// Anda-se uma casa de cada vez com as setas; se houver parede, não anda.
//
// Os labirintos são "perfeitos": há sempre um caminho, e só um, entre
// quaisquer duas casas (sem voltas fechadas). Faz-se com uma caminhada ao
// calhas que vai abrindo paredes e volta para trás quando fica presa.
// Nos níveis fáceis escolhe-se, entre vários labirintos, o de caminho mais
// curto; nos difíceis o de caminho mais comprido.

export const CIMA = 1;
export const DIREITA = 2;
export const BAIXO = 4;
export const ESQUERDA = 8;
export const DIRECOES = [CIMA, DIREITA, BAIXO, ESQUERDA];
export const PASSO = { [CIMA]: [-1, 0], [DIREITA]: [0, 1], [BAIXO]: [1, 0], [ESQUERDA]: [0, -1] };
const OPOSTA = { [CIMA]: BAIXO, [DIREITA]: ESQUERDA, [BAIXO]: CIMA, [ESQUERDA]: DIREITA };

// Cada nível: tamanho (linhas x colunas) e se se escolhe o caminho mais curto
// ('curto') ou mais comprido ('longo') entre os labirintos gerados.
export const NIVEIS = [
  { linhas: 3, colunas: 3, escolha: 'curto' },
  { linhas: 4, colunas: 4, escolha: 'curto' },
  { linhas: 5, colunas: 5, escolha: 'curto' },
  { linhas: 6, colunas: 6, escolha: 'meio' },
  { linhas: 7, colunas: 7, escolha: 'meio' },
  { linhas: 8, colunas: 8, escolha: 'longo' },
  { linhas: 10, colunas: 10, escolha: 'longo' },
  { linhas: 12, colunas: 12, escolha: 'longo' },
  { linhas: 14, colunas: 14, escolha: 'longo' },
  { linhas: 16, colunas: 16, escolha: 'longo' },
  { linhas: 18, colunas: 18, escolha: 'longo' },
  { linhas: 20, colunas: 20, escolha: 'longo' },
];
export const NIVEL_MAX = NIVEIS.length;

/** Cria um labirinto perfeito ao calhas: grelha de linhas x colunas com as saídas de cada casa. */
export function labirinto(linhas, colunas, rnd = Math.random) {
  const g = Array.from({ length: linhas }, () => Array(colunas).fill(0));
  const visto = g.map((l) => l.map(() => false));
  const pilha = [[Math.floor(rnd() * linhas), Math.floor(rnd() * colunas)]];
  visto[pilha[0][0]][pilha[0][1]] = true;
  while (pilha.length) {
    const [r, c] = pilha[pilha.length - 1];
    const livres = DIRECOES.filter((d) => {
      const [dr, dc] = PASSO[d];
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < linhas && nc >= 0 && nc < colunas && !visto[nr][nc];
    });
    if (!livres.length) {
      pilha.pop();
      continue;
    }
    const d = livres[Math.floor(rnd() * livres.length)];
    const [dr, dc] = PASSO[d];
    g[r][c] |= d;
    g[r + dr][c + dc] |= OPOSTA[d];
    visto[r + dr][c + dc] = true;
    pilha.push([r + dr, c + dc]);
  }
  return g;
}

/** Tenta andar uma casa na direção `d`. Devolve a nova posição, ou null se houver parede. */
export function andar(grelha, pos, d) {
  if (!(grelha[pos.r][pos.c] & d)) return null;
  const [dr, dc] = PASSO[d];
  const r = pos.r + dr;
  const c = pos.c + dc;
  if (r < 0 || r >= grelha.length || c < 0 || c >= grelha[0].length) return null;
  return { r, c };
}

/** Caminho mais curto (lista de casas, da origem ao destino, incluindo as duas). */
export function caminho(grelha, de, para) {
  const colunas = grelha[0].length;
  const veio = new Map();
  const chave = (p) => p.r * colunas + p.c;
  const fila = [de];
  veio.set(chave(de), null);
  while (fila.length) {
    const p = fila.shift();
    if (p.r === para.r && p.c === para.c) break;
    for (const d of DIRECOES) {
      const q = andar(grelha, p, d);
      if (q && !veio.has(chave(q))) {
        veio.set(chave(q), p);
        fila.push(q);
      }
    }
  }
  if (!veio.has(chave(para))) return [];
  const lista = [];
  for (let p = para; p; p = veio.get(chave(p))) lista.unshift(p);
  return lista;
}

/** Direção a seguir para ir de uma casa para a casa vizinha. */
export function direcaoEntre(a, b) {
  return DIRECOES.find((d) => a.r + PASSO[d][0] === b.r && a.c + PASSO[d][1] === b.c) ?? null;
}

/** Gera o labirinto de um nível: { grelha, linhas, colunas, inicio, comida, solucao }. */
export function gerarLabirinto(nivel, rnd = Math.random) {
  const cfg = NIVEIS[Math.min(Math.max(nivel, 1), NIVEL_MAX) - 1];
  const { linhas, colunas, escolha } = cfg;
  const meio = Math.floor(colunas / 2);
  const candidatos = [];
  for (let k = 0; k < 8; k++) {
    const grelha = labirinto(linhas, colunas, rnd);
    let inicio;
    let comida;
    if (escolha === 'curto') {
      inicio = { r: 0, c: meio };
      comida = { r: linhas - 1, c: meio };
    } else {
      // Animal e comida em lados diferentes, para o caminho dar mais voltas.
      const esq = Math.floor(rnd() * Math.ceil(colunas / 3));
      const dir = colunas - 1 - Math.floor(rnd() * Math.ceil(colunas / 3));
      const troca = rnd() < 0.5;
      inicio = { r: 0, c: troca ? dir : esq };
      comida = { r: linhas - 1, c: troca ? esq : dir };
      if (escolha === 'meio') {
        inicio = { r: 0, c: Math.floor(rnd() * colunas) };
        comida = { r: linhas - 1, c: Math.floor(rnd() * colunas) };
      }
    }
    const solucao = caminho(grelha, inicio, comida);
    candidatos.push({ grelha, linhas, colunas, inicio, comida, solucao });
  }
  candidatos.sort((a, b) => a.solucao.length - b.solucao.length);
  const pos = escolha === 'curto' ? 0 : escolha === 'meio' ? Math.floor(candidatos.length / 2) : candidatos.length - 1;
  return { nivel, ...candidatos[pos] };
}

/** Pares de animal e comida (com o artigo, para a voz dizer certo). */
export const ANIMAIS = [
  { animal: '🐰', nome: 'o coelho', comida: '🥕', prato: 'a cenoura' },
  { animal: '🐶', nome: 'o cão', comida: '🦴', prato: 'o osso' },
  { animal: '🐭', nome: 'o rato', comida: '🧀', prato: 'o queijo' },
  { animal: '🐵', nome: 'o macaco', comida: '🍌', prato: 'a banana' },
  { animal: '🐻', nome: 'o urso', comida: '🍯', prato: 'o mel' },
  { animal: '🐱', nome: 'o gato', comida: '🐟', prato: 'o peixe' },
  { animal: '🐼', nome: 'o panda', comida: '🎋', prato: 'o bambu' },
  { animal: '🐔', nome: 'a galinha', comida: '🌽', prato: 'o milho' },
  { animal: '🐿️', nome: 'o esquilo', comida: '🌰', prato: 'a bolota' },
  { animal: '🐝', nome: 'a abelha', comida: '🌻', prato: 'a flor' },
  { animal: '🐷', nome: 'o porquinho', comida: '🍎', prato: 'a maçã' },
  { animal: '🐴', nome: 'o cavalo', comida: '🍏', prato: 'a maçã verde' },
];

/** "o coelho" -> "O coelho"; "a cenoura" -> "à cenoura" (para "chegar à / ao"). */
export function ateA(prato) {
  if (prato.startsWith('a ')) return `à ${prato.slice(2)}`;
  if (prato.startsWith('o ')) return `ao ${prato.slice(2)}`;
  return prato;
}

export function maiuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
