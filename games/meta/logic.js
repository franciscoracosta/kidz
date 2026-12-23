// Corre até à Meta: regras sem DOM.
// Uma pista muito comprida, vista de trás do menino. Lá ao fundo está uma coisa
// (um balão, um gelado, uma taça...) e cada toque no botão é um passo de corrida.
// Mais tarde aparecem poças e caixas para saltar e um amigo para apanhar.

/** O Tó e a Bia (os mesmos meninos originais das Escondidas). */
export const CORREDORES = [
  { id: 'to', nome: 'Tó', camisola: '#e03131', calcas: '#1971c2', cabelo: '#6b3e1d', totos: false, dorsal: 1 },
  { id: 'bia', nome: 'Bia', camisola: '#ae3ec9', calcas: '#2b8a3e', cabelo: '#f08c00', totos: true, dorsal: 2 },
];

export const IMPULSO = 1.5; // m/s que cada toque dá
export const VEL_MAX = 9; // m/s
export const TRAVAO = 1.1; // quanto abranda por segundo sem toques (exponencial)
export const SALTO_TEMPO = 0.75; // segundos no ar
export const TROPECA_TEMPO = 1.0; // segundos sentado no chão depois de tropeçar

/**
 * Obstáculos espalhados pela pista, sempre nos mesmos sítios para cada nível.
 * Ficam entre os 20 m e 15 m antes da meta.
 */
export function gerarObstaculos(dist, n, tipos = ['poca']) {
  if (!n) return [];
  const ini = 20;
  const fim = dist - 15;
  const passo = (fim - ini) / n;
  const lista = [];
  for (let k = 0; k < n; k++) {
    const mexe = ((k * 7) % 5 - 2) * passo * 0.08; // um bocadinho irregular
    lista.push({ pos: Math.round(ini + passo * (k + 0.5) + mexe), tipo: tipos[k % tipos.length] });
  }
  return lista;
}

function nv(n, coisa, nome, dist, nObst, tipos, rival) {
  return { n, coisa, nome, dist, obstaculos: gerarObstaculos(dist, nObst, tipos), rival };
}

/** 9 níveis: 1-3 só correr, 4-6 com saltos, 7-9 contra um amigo. */
export const NIVEIS = [
  nv(1, '🎈', 'o balão', 50, 0, [], null),
  nv(2, '🍦', 'o gelado', 100, 0, [], null),
  nv(3, '🎁', 'o presente', 150, 0, [], null),
  nv(4, '⚽', 'a bola', 100, 3, ['poca'], null),
  nv(5, '🧸', 'o ursinho', 150, 5, ['poca', 'caixa'], null),
  nv(6, '🍉', 'a melancia', 200, 7, ['poca', 'caixa', 'cone'], null),
  nv(7, '🎂', 'o bolo', 100, 0, [], 3.4),
  nv(8, '🐶', 'o cãozinho', 150, 4, ['poca', 'caixa'], 3.8),
  nv(9, '🏆', 'a taça', 250, 8, ['poca', 'caixa', 'cone'], 4.2),
];

/** Corridas a dois (cada um com o seu botão). */
export const NIVEIS_DOIS = [
  { n: 1, coisa: '🎈', nome: 'o balão', titulo: 'Curta', dist: 80, obstaculos: [], rival: null },
  { n: 2, coisa: '🏆', nome: 'a taça', titulo: 'Comprida', dist: 200, obstaculos: [], rival: null },
  { n: 3, coisa: '🎁', nome: 'o presente', titulo: 'Com saltos', dist: 150, obstaculos: gerarObstaculos(150, 5, ['poca', 'caixa']), rival: null },
];

export function nivel(n, lista = NIVEIS) {
  return lista.find((v) => v.n === n) || lista[0];
}

export function novoCorredor() {
  return { pos: 0, v: 0, salto: 0, tropeca: 0, fase: 0, chegou: false, passou: 0 };
}

/** Um toque no botão de correr: mais um passo, mais velocidade. */
export function toque(c) {
  if (c.chegou || c.tropeca > 0) return false;
  c.v = Math.min(VEL_MAX, c.v + IMPULSO);
  return true;
}

/** Salta (se estiver no chão). */
export function saltar(c) {
  if (c.chegou || c.tropeca > 0 || c.salto > 0) return false;
  c.salto = SALTO_TEMPO;
  return true;
}

/** Altura do salto, de 0 (chão) a 1 (no ponto mais alto). */
export function alturaSalto(c) {
  if (c.salto <= 0) return 0;
  return Math.sin(Math.PI * (1 - c.salto / SALTO_TEMPO));
}

/** O próximo obstáculo à frente (ou null). */
export function proximoObstaculo(c, obstaculos) {
  return obstaculos.find((o) => o.pos > c.pos) || null;
}

/**
 * Avança `dt` segundos. Devolve 'tropecou', 'chegou' ou null.
 * Tropeçar não obriga a voltar atrás: o menino cai, levanta-se do outro lado
 * do obstáculo e perde só um bocadinho de tempo.
 */
export function avancar(c, dt, niv) {
  if (c.chegou) return null;
  if (c.tropeca > 0) {
    c.tropeca = Math.max(0, c.tropeca - dt);
    c.v = 0;
    return null;
  }
  const noAr = c.salto > 0;
  if (noAr) c.salto = Math.max(0, c.salto - dt);
  else if (!c.ia) c.v *= Math.exp(-TRAVAO * dt); // no ar não se abranda; o amigo do iPad corre sempre igual
  if (c.v < 0.05) c.v = 0;
  const antes = c.pos;
  c.pos += c.v * dt;
  c.fase += c.v * dt * 1.7;
  // Passou por cima de um obstáculo?
  for (let k = c.passou; k < niv.obstaculos.length; k++) {
    const o = niv.obstaculos[k];
    if (o.pos > c.pos) break;
    c.passou = k + 1;
    if (o.pos > antes && !noAr) {
      c.tropeca = TROPECA_TEMPO;
      c.v = 0;
      c.salto = 0;
      c.pos = o.pos + 0.6;
      return 'tropecou';
    }
  }
  if (c.pos >= niv.dist) {
    c.pos = niv.dist;
    c.v = 0;
    c.chegou = true;
    return 'chegou';
  }
  return null;
}

/** O amigo que corre contra nós: vai à velocidade do nível e salta sozinho. */
export function iaPasso(c, dt, niv) {
  c.ia = true;
  if (c.chegou || c.tropeca > 0) return;
  c.v += (niv.rival - c.v) * Math.min(1, dt * 1.5);
  const o = proximoObstaculo(c, niv.obstaculos);
  if (o && c.salto <= 0 && o.pos - c.pos < c.v * SALTO_TEMPO * 0.5) c.salto = SALTO_TEMPO;
}

/** Quantos toques por segundo são precisos para manter a velocidade `v`. */
export function toquesPorSegundo(v) {
  return (v * TRAVAO) / IMPULSO;
}

/** Fração da pista já corrida (0 a 1). */
export function progresso(c, niv) {
  return Math.max(0, Math.min(1, c.pos / niv.dist));
}

// ---------- Perspetiva (a câmara vai atrás do menino) ----------

export const ATRAS = 3.5; // metros entre a câmara e os pés do menino
export const MEIA_PISTA = 2.2; // metade da largura da pista, em metros

/**
 * Câmara para um ecrã L×A: o horizonte fica a 30% da altura e os pés do menino a 86%.
 * Se o ecrã for estreito (de pé), a câmara sobe para a pista caber na largura.
 */
export function camara(L, A) {
  const hz = A * 0.3;
  const pes = A * 0.86;
  const f = Math.min(((pes - hz) * ATRAS) / 1.6, (0.84 * L * ATRAS) / (2 * MEIA_PISTA));
  const altura = ((pes - hz) * ATRAS) / f;
  return { L, A, hz, f, altura };
}

/** Projeta um ponto do mundo (x para o lado, z à frente da câmara, y para cima) no ecrã. */
export function projetar(cam, x, z, y = 0) {
  if (z <= 0.05) return null;
  const s = cam.f / z;
  return { x: cam.L / 2 + x * s, y: cam.hz + (cam.altura - y) * s, s };
}
