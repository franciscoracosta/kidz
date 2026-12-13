// O Chão é Lava: regras sem DOM (para se poderem testar com node --test).
//
// O tabuleiro é visto de cima. Cada casa é lava ou uma coisa onde se pode pôr os pés.
// A Pipoca salta uma casa de cada vez (cima, baixo, esquerda, direita) e tem de chegar
// ao sofá sem tocar na lava.
//
// Letras dos mapas (linha 0 é a de cima):
//   .  lava
//   o  almofada (fica sempre)
//   x  caixa de cartão (afunda na lava depois de saíres de cima dela)
//   a  pedra que sobe e desce (turno A)
//   b  pedra que sobe e desce (turno B, ao contrário da A)
//   S  partida (é uma almofada)
//   G  o sofá (chegada)

export const LAVA = 'lava';
export const ALMOFADA = 'almofada';
export const CAIXA = 'caixa';
export const PEDRA_A = 'pedraA';
export const PEDRA_B = 'pedraB';
export const SOFA = 'sofa';

const LETRAS = { '.': LAVA, o: ALMOFADA, x: CAIXA, a: PEDRA_A, b: PEDRA_B, S: ALMOFADA, G: SOFA };

/** Pedras: ciclo de 4 s; cada pedra está fora da lava 2,2 s e treme nos últimos 0,6 s. */
export const PISCA = { ciclo: 4000, cima: 2200, aviso: 700 };

/** Tempo que se conta para cada salto de uma criança, nos testes de "dá tempo". */
export const SEGUNDOS_POR_SALTO = 1.5;

// sobe: a lava sobe uma fila (a de baixo primeiro) `cada` segundos,
// a primeira `atraso` segundos depois do primeiro salto.
export const NIVEIS = [
  // 1-3: só almofadas
  { mapa: ['.G..', '.o..', '.oo.', '..o.', '..S.'] },
  { mapa: ['...G.', '.o.o.', '.ooo.', '.o..o', '.oo.o', '..S..'] },
  { mapa: ['.G...', '.o.oo', '.oooo', '....o', '.oooo', '.o...', '.oS..'] },
  // 4-6: caixas que afundam
  { mapa: ['..G..', '..x..', '..x..', '.oxo.', '.o.o.', '.oSo.'], novo: CAIXA },
  { mapa: ['.G...', '.x...', '.xxx.', '...x.', '.ooxo', '.o..o', '.oSoo'] },
  { mapa: ['....G.', '.xx.x.', '.x..x.', '.xxxx.', '.x..o.', '.o..o.', '.ooSo.'] },
  // 7-9: pedras que sobem e descem
  { mapa: ['..G..', '..o..', '..a..', '..o..', '..b..', '..S..'], novo: PEDRA_A },
  { mapa: ['.G....', '.ab...', '..o...', '..bao.', '....a.', '.oooo.', '.S....'] },
  { mapa: ['...G..', '...a..', '.xxo..', '.x....', '.xbo..', '...x..', '.oox..', '.S....'] },
  // 10-12: a lava sobe!
  { mapa: ['..G..', '.oo..', '.o...', '.ooo.', '...o.', '.ooo.', '.oS..'], sobe: { atraso: 5, cada: 4 }, novo: 'sobe' },
  { mapa: ['..G...', '..o...', '..xxo.', '....o.', '.oxxo.', '.o....', '.oo...', '..S...'], sobe: { atraso: 5, cada: 3.5 } },
  { mapa: ['....G.', '...oo.', '.oba..', '.o....', '.ox...', '..x.o.', '..xao.', '.oo...', '..S...'], sobe: { atraso: 6, cada: 4 } },
];

export const NIVEL_MAX = NIVEIS.length;

/** Lê o mapa de um nível (1 a NIVEL_MAX). */
export function lerNivel(n) {
  const def = NIVEIS[n - 1];
  if (!def) throw new Error(`nível ${n} não existe`);
  const linhas = def.mapa.length;
  const colunas = def.mapa[0].length;
  let inicio = null;
  let sofa = null;
  const casas = def.mapa.map((linha, r) => [...linha].map((letra, c) => {
    if (letra === 'S') inicio = { r, c };
    if (letra === 'G') sofa = { r, c };
    const tipo = LETRAS[letra];
    if (!tipo) throw new Error(`letra desconhecida "${letra}" no nível ${n}`);
    return tipo;
  }));
  return { n, linhas, colunas, casas, inicio, sofa, sobe: def.sobe || null, novo: def.novo || null };
}

/** A pedra está fora da lava no instante t (ms desde o início do nível)? */
export function pedraEmCima(tipo, t) {
  if (tipo !== PEDRA_A && tipo !== PEDRA_B) return true;
  const desvio = tipo === PEDRA_B ? PISCA.ciclo / 2 : 0;
  const fase = (((t - desvio) % PISCA.ciclo) + PISCA.ciclo) % PISCA.ciclo;
  return fase < PISCA.cima;
}

/** A pedra está quase a descer (treme)? */
export function pedraATremer(tipo, t) {
  if (tipo !== PEDRA_A && tipo !== PEDRA_B) return false;
  const desvio = tipo === PEDRA_B ? PISCA.ciclo / 2 : 0;
  const fase = (((t - desvio) % PISCA.ciclo) + PISCA.ciclo) % PISCA.ciclo;
  return fase >= PISCA.cima - PISCA.aviso && fase < PISCA.cima;
}

/**
 * Quantas filas (a contar de baixo) já estão cobertas de lava, `s` segundos depois
 * do primeiro salto. A fila do sofá nunca fica coberta.
 */
export function filasCobertas(nivel, s) {
  if (!nivel.sobe || s == null || s < nivel.sobe.atraso) return 0;
  const n = Math.floor((s - nivel.sobe.atraso) / nivel.sobe.cada) + 1;
  return Math.min(n, nivel.linhas - 1 - nivel.sofa.r);
}

/** Segundos que faltam para a próxima fila ficar coberta (null se a lava não sobe mais). */
export function faltaParaSubir(nivel, s) {
  if (!nivel.sobe || s == null) return null;
  const cobertas = filasCobertas(nivel, s);
  if (cobertas >= nivel.linhas - 1 - nivel.sofa.r) return null;
  return nivel.sobe.atraso + cobertas * nivel.sobe.cada - s;
}

/** A fila r já está coberta de lava? */
export function filaCoberta(nivel, r, cobertas) {
  return r >= nivel.linhas - cobertas;
}

export function vizinhos(nivel, p) {
  return [[-1, 0], [1, 0], [0, -1], [0, 1]]
    .map(([dr, dc]) => ({ r: p.r + dr, c: p.c + dc }))
    .filter((q) => q.r >= 0 && q.c >= 0 && q.r < nivel.linhas && q.c < nivel.colunas);
}

export const chave = (p) => `${p.r}-${p.c}`;

/** Ainda há coisa nesta casa (não é lava, não afundou, não foi coberta)? Ignora as pedras a subir/descer. */
export function casaExiste(nivel, p, afundadas = new Set(), cobertas = 0) {
  const tipo = nivel.casas[p.r][p.c];
  if (tipo === LAVA) return false;
  if (afundadas.has(chave(p))) return false;
  if (filaCoberta(nivel, p.r, cobertas)) return false;
  return true;
}

/** Pode-se pôr os pés nesta casa agora? */
export function seguraAgora(nivel, p, t, afundadas, cobertas) {
  return casaExiste(nivel, p, afundadas, cobertas) && pedraEmCima(nivel.casas[p.r][p.c], t);
}

/** Casas para onde a Pipoca pode saltar agora. */
export function saltosPossiveis(nivel, pos, t, afundadas, cobertas) {
  return vizinhos(nivel, pos).filter((q) => seguraAgora(nivel, q, t, afundadas, cobertas));
}

/** Ficou presa: à volta só há lava (as pedras que sobem ainda contam como saída). */
export function presa(nivel, pos, afundadas, cobertas) {
  return !vizinhos(nivel, pos).some((q) => casaExiste(nivel, q, afundadas, cobertas));
}

/** Caminho mais curto (lista de casas, da partida ao destino), sem contar com o tempo das pedras. */
export function caminho(nivel, de, afundadas = new Set(), cobertas = 0, para = nivel.sofa) {
  const vindo = new Map([[chave(de), null]]);
  const fila = [de];
  while (fila.length) {
    const p = fila.shift();
    if (p.r === para.r && p.c === para.c) {
      const lista = [];
      for (let q = p; q; q = vindo.get(chave(q))) lista.unshift(q);
      return lista;
    }
    for (const q of vizinhos(nivel, p)) {
      if (vindo.has(chave(q)) || !casaExiste(nivel, q, afundadas, cobertas)) continue;
      vindo.set(chave(q), p);
      fila.push(q);
    }
  }
  return [];
}

export const ehCaixa = (nivel, p) => nivel.casas[p.r][p.c] === CAIXA;
export const ehSofa = (nivel, p) => p.r === nivel.sofa.r && p.c === nivel.sofa.c;
