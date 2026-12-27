// Regras do jogo de Futebol (sem DOM, para se poder testar).
// Meio campo visto de cima, em metros. A baliza está em y = 0, entre x = 7 e x = 13.
// O Salvador corre para onde se toca, o Manel passa-lhe a bola e o Sassá é o guarda-redes.

export const LARG = 20; // largura do campo (x)
export const COMP = 28; // comprimento do meio campo (y)
export const POSTE_E = 7;
export const POSTE_D = 13;
export const MEIO = 10;
export const LINHA_GR = 0.8; // onde o Sassá está, à frente da baliza
export const ZONA_GR = 6; // a dois: quem toca até aqui (perto da baliza) mexe o Sassá

export const VEL_SAL = 6.5; // m/s do Salvador
export const VEL_MANEL = 4;
export const VEL_GR_HUMANO = 5; // a dois, o Sassá não pode ser rápido demais
export const VEL_REMATE = 15;
export const VEL_PASSE = 11;
export const ATRITO = 0.8; // a bola perde velocidade: v *= e^(-ATRITO·dt)
export const ALCANCE_BOLA = 0.9; // a esta distância o Salvador (ou o Manel) fica com a bola
export const ALCANCE_GR = 0.8; // a esta distância o Sassá agarra a bola
export const ALCANCE_GR_HUMANO = 0.8;

export const JOGADORES = {
  sal: { nome: 'Salvador', cabelo: '#8b5a2b', estilo: 'curto', camisola: '#e03131', calcoes: '#ffffff', numero: '7' },
  man: { nome: 'Manel', cabelo: '#1b1b1b', estilo: 'espetado', camisola: '#e03131', calcoes: '#ffffff', numero: '10' },
  gr: { nome: 'Sassá', cabelo: '#f6d55c', estilo: 'loiro', camisola: '#fcc419', calcoes: '#343a40', numero: '1', luvas: '#40c057' },
};

/**
 * Níveis: velocidade do Sassá (vGR, m/s), o tempo que ele demora a reagir ao remate (reacao, s),
 * se o Manel começa com a bola (manel), se há botão de passar ao Manel (passe),
 * se o Sassá sai da baliza para tirar a bola (sai) e quantos golos são precisos.
 */
export const NIVEIS = [
  { n: 1, nome: 'Treino', emoji: '😴', dorme: true, vGR: 0, reacao: 1, manel: false, passe: false, sai: false, golos: 3 },
  { n: 2, nome: 'O Sassá acorda', emoji: '🧤', vGR: 1.4, reacao: 0.35, manel: false, passe: false, sai: false, golos: 3 },
  { n: 3, nome: 'O Manel passa', emoji: '🤝', vGR: 1.8, reacao: 0.3, manel: true, passe: false, sai: false, golos: 3 },
  { n: 4, nome: 'Passa ao Manel', emoji: '👉', vGR: 2.2, reacao: 0.25, manel: true, passe: true, sai: false, golos: 3 },
  { n: 5, nome: 'Sassá rápido', emoji: '⚡', vGR: 2.7, reacao: 0.2, manel: true, passe: true, sai: false, golos: 4 },
  { n: 6, nome: 'Grande jogo', emoji: '🏆', vGR: 3.2, reacao: 0.15, manel: true, passe: true, sai: true, golos: 5 },
].map((v) => ({ dorme: false, ...v }));

/** A dois: um mexe o Salvador, o outro mexe o Sassá. Ganha quem chega primeiro a 5. */
export const NIVEL_DOIS = { n: 0, nome: 'A dois', emoji: '👫', dois: true, dorme: false, vGR: VEL_GR_HUMANO, reacao: 0, manel: true, passe: true, sai: true, golos: 5 };

export function nivel(n) {
  return NIVEIS.find((v) => v.n === n) || NIVEIS[0];
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

/** Anda de `p` para (tx, ty) no máximo `vel·dt` metros. Devolve true se se mexeu. */
function andar(p, tx, ty, vel, dt) {
  const dx = tx - p.x; const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 0.05) return false;
  const k = Math.min(1, (vel * dt) / d);
  p.x += dx * k; p.y += dy * k;
  if (Math.abs(dx) > 0.05) p.dir = dx > 0 ? 1 : -1;
  return true;
}

export function novoJogo(niv) {
  const j = {
    niv,
    golos: 0, // golos da equipa (Salvador e Manel)
    defesas: 0,
    sal: { x: MEIO, y: 22, dir: 1, corre: false, fase: 0 },
    man: { x: 4, y: 15, dir: 1, corre: false, fase: 0 },
    gr: { x: 11.5, y: LINHA_GR, dir: -1, corre: false, fase: 0 },
    bola: { x: MEIO, y: 15, vx: 0, vy: 0, dono: null, ultimo: null, passe: false, roda: 0 },
    alvo: null, // para onde o Salvador vai a correr
    alvoGr: null, // a dois: para onde o Sassá vai
    espera: 0, // tempo que o dono da bola espera antes de a largar (Manel ou Sassá)
    desdeRemate: 99,
    semToque: 0, // depois de chutar, o Salvador não volta a apanhar logo a bola
    manelApoio: false, // o Manel já passou e foi para o outro lado, à espera da bola
  };
  recomecar(j);
  return j;
}

/** Põe toda a gente no sítio do início de uma jogada. */
export function recomecar(j) {
  const { niv } = j;
  Object.assign(j.sal, { x: MEIO, y: 22, corre: false });
  Object.assign(j.man, { x: 4, y: 15, corre: false });
  Object.assign(j.gr, { x: niv.dorme ? 11.5 : MEIO, y: LINHA_GR, corre: false });
  Object.assign(j.bola, { vx: 0, vy: 0, ultimo: null, passe: false });
  j.alvo = null;
  j.alvoGr = null;
  j.desdeRemate = 99;
  j.semToque = 0;
  j.manelApoio = false;
  if (niv.manel) {
    j.bola.dono = 'man';
    j.espera = 1.6;
  } else {
    j.bola.dono = null;
    Object.assign(j.bola, { x: MEIO, y: 15 });
    j.espera = 0;
  }
  colarBola(j);
}

/** Para onde vai um remate: para o lado da baliza mais longe do Sassá. */
export function alvoRemate(j) {
  const x = j.gr.x >= MEIO ? POSTE_E + 0.6 : POSTE_D - 0.6;
  return { x, y: 0 };
}

function lancar(j, de, para, vel) {
  const dx = para.x - de.x; const dy = para.y - de.y;
  const d = Math.hypot(dx, dy) || 1;
  j.bola.vx = (dx / d) * vel;
  j.bola.vy = (dy / d) * vel;
}

/** O Salvador chuta para a baliza. Devolve false se não tinha a bola. */
export function chutar(j) {
  if (j.bola.dono !== 'sal') return false;
  j.distRemate = Math.hypot(j.bola.x - MEIO, j.bola.y);
  j.bola.dono = null;
  j.bola.ultimo = 'sal';
  j.bola.passe = false;
  lancar(j, j.bola, alvoRemate(j), VEL_REMATE);
  j.desdeRemate = 0;
  j.semToque = 0.5;
  return true;
}

/** O Salvador passa ao Manel. Devolve false se não tinha a bola ou se não há passes neste nível. */
export function passar(j) {
  if (j.bola.dono !== 'sal' || !j.niv.passe) return false;
  j.bola.dono = null;
  j.bola.ultimo = 'sal';
  j.bola.passe = true;
  const d = dist(j.bola, j.man);
  // Força para a bola chegar ao Manel ainda a rolar (uns 4 m/s).
  lancar(j, j.bola, j.man, limitar(d * ATRITO + 4, 6, VEL_PASSE + 2));
  j.semToque = 0.6;
  return true;
}

/** O Manel passa ao Salvador, um bocadinho à frente dele. */
function manelPassa(j) {
  j.bola.dono = null;
  j.bola.ultimo = 'man';
  j.bola.passe = true;
  const para = { x: j.sal.x, y: j.sal.y - 1 };
  const d = dist(j.bola, para);
  lancar(j, j.bola, para, limitar(d * ATRITO + 4, 6, VEL_PASSE + 2));
  j.manelApoio = true;
}

function manelRemata(j) {
  j.bola.dono = null;
  j.bola.ultimo = 'man';
  j.bola.passe = false;
  lancar(j, j.bola, alvoRemate(j), VEL_REMATE);
  j.desdeRemate = 0;
}

/** Sítio para onde o Manel corre depois de passar: o lado contrário ao do Salvador, perto da baliza. */
export function sitioManel(j) {
  return { x: j.sal.x < MEIO ? 15.5 : 4.5, y: 7.5 };
}

function colarBola(j) {
  const b = j.bola;
  if (!b.dono) return;
  const p = j[b.dono];
  if (b.dono === 'sal') {
    // A bola vai à frente do Salvador, para o lado da baliza e um pouco para onde corre.
    b.x = p.x + p.dir * 0.25;
    b.y = p.y - 0.65;
  } else if (b.dono === 'gr') {
    b.x = p.x; b.y = p.y + 0.3;
  } else {
    b.x = p.x + 0.5; b.y = p.y - 0.4;
  }
  b.vx = 0; b.vy = 0;
}

/** Para onde o Sassá (do iPad) quer ir. */
function alvoGuardaRedes(j) {
  const { niv, bola, gr } = j;
  let tx;
  let ty = LINHA_GR;
  if (!bola.dono && bola.vy < -0.5 && j.desdeRemate >= niv.reacao) {
    const t = (bola.y - gr.y) / -bola.vy;
    tx = bola.x + bola.vx * t;
  } else {
    tx = MEIO + (bola.x - MEIO) * 0.45;
  }
  tx = limitar(tx, POSTE_E + 0.3, POSTE_D - 0.3);
  if (niv.sai && bola.dono === 'sal' && bola.y < 11) ty = 2.8;
  return { x: tx, y: ty };
}

/**
 * Um passo do jogo. `alvo` é para onde o Salvador corre (ou null); a dois, `alvoGr` é para onde vai o Sassá.
 * Devolve uma lista de acontecimentos: 'apanhou', 'manelPassou', 'manelRecebeu', 'manelRematou', 'golo', 'defesa'.
 */
export function passo(j, dt) {
  const ev = [];
  const { niv, sal, man, gr, bola } = j;
  j.desdeRemate += dt;
  j.semToque = Math.max(0, j.semToque - dt);

  // Salvador.
  sal.corre = j.alvo ? andar(sal, limitar(j.alvo.x, 0.5, LARG - 0.5), limitar(j.alvo.y, 1.2, COMP - 0.5), VEL_SAL, dt) : false;
  if (sal.corre) sal.fase += dt * 14;

  // Manel.
  let mAlvo = { x: 4, y: 15 };
  if (j.manelApoio) mAlvo = sitioManel(j);
  if (!niv.manel) mAlvo = { x: 1.6, y: 19 }; // nos primeiros níveis fica de lado a ver e a dar força
  man.corre = bola.dono === 'man' ? false : andar(man, mAlvo.x, mAlvo.y, VEL_MANEL, dt);
  if (man.corre) man.fase += dt * 12;

  // Sassá.
  if (niv.dois) {
    if (j.alvoGr) gr.corre = andar(gr, limitar(j.alvoGr.x, POSTE_E - 2, POSTE_D + 2), limitar(j.alvoGr.y, 0.5, ZONA_GR - 1), VEL_GR_HUMANO, dt);
    else gr.corre = false;
  } else if (!niv.dorme && bola.dono !== 'gr') {
    const a = alvoGuardaRedes(j);
    gr.corre = andar(gr, a.x, a.y, niv.vGR, dt);
  } else {
    gr.corre = false;
  }
  if (gr.corre) gr.fase += dt * 12;

  // Quem tem a bola espera um bocadinho e larga-a.
  if (bola.dono === 'man' || bola.dono === 'gr') {
    j.espera -= dt;
    if (j.espera <= 0 && bola.dono === 'man') {
      if (j.manelApoio) { manelRemata(j); ev.push('manelRematou'); } else { manelPassa(j); ev.push('manelPassou'); }
    }
  }

  // A bola.
  if (bola.dono) {
    colarBola(j);
    if (bola.dono === 'sal' && niv.sai && dist(gr, bola) < (niv.dois ? ALCANCE_GR_HUMANO : ALCANCE_GR)) {
      bola.dono = 'gr';
      j.defesas++;
      colarBola(j);
      ev.push('defesa');
    }
    return ev;
  }
  const y0 = bola.y;
  bola.x += bola.vx * dt;
  bola.y += bola.vy * dt;
  const trava = Math.exp(-ATRITO * dt);
  bola.vx *= trava; bola.vy *= trava;
  bola.roda += Math.hypot(bola.vx, bola.vy) * dt;
  if (Math.hypot(bola.vx, bola.vy) < 0.15) { bola.vx = 0; bola.vy = 0; }

  // O Sassá agarra?
  const alcanceGr = niv.dois ? ALCANCE_GR_HUMANO : ALCANCE_GR;
  if (!niv.dorme && dist(gr, bola) < alcanceGr) {
    bola.dono = 'gr';
    colarBola(j);
    j.defesas++;
    ev.push('defesa');
    j.espera = 99;
    return ev;
  }

  // Golo? (a bola passa a linha entre os postes)
  if (y0 >= 0 && bola.y < 0) {
    if (bola.x > POSTE_E + 0.2 && bola.x < POSTE_D - 0.2) {
      j.golos++;
      bola.vx *= 0.2; bola.vy *= 0.2;
      bola.y = -0.6;
      ev.push('golo');
      return ev;
    }
    bola.y = 0.01; bola.vy = Math.abs(bola.vy) * 0.6; // bate na tabela ao lado da baliza
  }
  // O campo tem tabelas: a bola bate e volta.
  if (bola.x < 0.3) { bola.x = 0.3; bola.vx = Math.abs(bola.vx) * 0.7; }
  if (bola.x > LARG - 0.3) { bola.x = LARG - 0.3; bola.vx = -Math.abs(bola.vx) * 0.7; }
  if (bola.y > COMP - 0.3) { bola.y = COMP - 0.3; bola.vy = -Math.abs(bola.vy) * 0.7; }

  // O Manel recebe o passe do Salvador.
  if (bola.passe && bola.ultimo === 'sal' && dist(man, bola) < ALCANCE_BOLA + 0.3) {
    bola.dono = 'man';
    j.espera = 0.45;
    colarBola(j);
    ev.push('manelRecebeu');
    return ev;
  }
  // O Salvador apanha a bola.
  // Com a bola parada ou devagar, chega estar perto (a criança toca ao lado da bola e já conta).
  const devagar = Math.hypot(bola.vx, bola.vy) < 2;
  if (j.semToque <= 0 && dist(sal, { x: bola.x, y: bola.y + 0.4 }) < (devagar ? 1.8 : ALCANCE_BOLA + 0.2)) {
    bola.dono = 'sal';
    bola.passe = false;
    colarBola(j);
    ev.push('apanhou');
  }
  return ev;
}

/** A jogada acabou e o nível está ganho? (a dois: alguém chegou ao fim) */
export function acabou(j) {
  if (j.niv.dois) return j.golos >= j.niv.golos || j.defesas >= j.niv.golos;
  return j.golos >= j.niv.golos;
}
