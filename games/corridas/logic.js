// Regras das Corridas, sem DOM (para se poder testar com node --test).
//
// A pista é um "estádio": duas retas e duas curvas em meia-volta, com um lago
// no meio. Cada carro tem a sua faixa (encarnado por dentro, preto por fora).
// A posição de um carro é a distância andada em VOLTAS (0.5 = meia volta),
// por isso as duas faixas demoram o mesmo tempo apesar de terem tamanhos diferentes.
//
// Só há um botão: carregado, o carro acelera; largado, o carro abranda (sem parar).
// Nos níveis com curvas, quem entra muito depressa numa curva enche o
// "aviso" (❗) e, se o encher todo, derrapa e fica parado um bocadinho.

/** Velocidades em voltas por segundo. */
export const VEL_MAX = 0.2;
export const VEL_CURVA = 0.13; // acima disto, na curva, enche o aviso
export const ACELERA = 0.13; // por segundo², com o botão carregado
export const TRAVA_RETA = 0.08; // a abrandar sozinho na reta
export const TRAVA_CURVA = 0.35; // a abrandar sozinho na curva (as rodas agarram)
export const ENCHE_AVISO = 2.6; // quanto o aviso enche por segundo, à velocidade máxima
export const ESVAZIA_AVISO = 1.6;
export const SEGUNDOS_PIAO = 1.4;
/** Largado, o carro abranda até aqui e não pára (assim largar numa curva nunca deixa o carro parado). */
export const VEL_CRUZEIRO = 0.8 * VEL_CURVA;

/** Raio da curva = metade de cada reta. A forma da pista é sempre a mesma (2:1). */
export const RETA_SOBRE_RAIO = 2;

export const CARROS = [
  { id: 'encarnado', nome: 'encarnado', corpo: '#e53935', escuro: '#a31515', risca: '#ffffff', numero: '1' },
  { id: 'preto', nome: 'preto', corpo: '#26262b', escuro: '#000000', risca: '#ffd23f', numero: '2' },
];

export const NIVEIS = [
  {
    n: 1, nome: 'Passeio', emoji: '🐢', voltas: 3, derrapa: false,
    ia: { reta: 0.5 * VEL_MAX, curva: 0.5 * VEL_MAX },
  },
  {
    n: 2, nome: 'Curvas', emoji: '🏁', voltas: 3, derrapa: true,
    ia: { reta: 0.75 * VEL_MAX, curva: 0.88 * VEL_CURVA },
  },
  {
    n: 3, nome: 'Campeonato', emoji: '🏆', voltas: 5, derrapa: true,
    ia: { reta: 0.93 * VEL_MAX, curva: 0.96 * VEL_CURVA },
  },
];

export function nivel(n) {
  return NIVEIS.find((v) => v.n === n) || NIVEIS[0];
}

/** Que fração da volta é curva (o resto é reta). */
export function fracaoCurva() {
  const reta = 2 * RETA_SOBRE_RAIO; // as duas retas, em raios
  const curvas = 2 * Math.PI;
  return curvas / (reta + curvas);
}

/**
 * Onde fica a pista num campo de L×A píxeis. Deitado, as retas são horizontais;
 * de pé, são verticais. Devolve o centro, o raio do meio da pista, metade de uma
 * reta, a largura de uma faixa e se está de pé.
 */
export function geometria(L, A) {
  const dePe = A > L;
  const comp = dePe ? A : L; // ao longo das retas
  const larg = dePe ? L : A;
  const margem = Math.min(L, A) * 0.04;
  // S (metade de uma reta) = k·R. Cada faixa tem f·R de largura.
  // A pista toda mede 2S + 2(R + f·R) ao comprido e 2(R + f·R) ao largo.
  const k = RETA_SOBRE_RAIO / 2;
  const f = 0.42;
  const rPorComp = (comp - 2 * margem) / (2 * k + 2 * (1 + f));
  const rPorLarg = (larg - 2 * margem) / (2 * (1 + f));
  const R = Math.max(10, Math.min(rPorComp, rPorLarg));
  return { cx: L / 2, cy: A / 2, R, S: R * k, faixa: R * f, dePe };
}

/** É curva neste ponto da volta? (t em voltas, só conta a parte decimal) */
export function emCurva(t) {
  const u = frac(t);
  const c = fracaoCurva();
  const reta = (1 - c) / 2;
  // Começa a meio da reta de cima: meia reta, curva, reta, curva, meia reta.
  const meia = reta / 2;
  return (u >= meia && u < meia + c / 2) || (u >= meia + c / 2 + reta && u < 1 - meia);
}

/** Quanto falta (em voltas) até à próxima curva; 0 se já está numa. */
export function faltaParaCurva(t) {
  if (emCurva(t)) return 0;
  const u = frac(t);
  const c = fracaoCurva();
  const meia = (1 - c) / 4;
  const inicio1 = meia;
  const inicio2 = meia + c / 2 + 2 * meia;
  if (u < inicio1) return inicio1 - u;
  if (u < inicio2) return inicio2 - u;
  return 1 - u + inicio1;
}

function frac(t) {
  return ((t % 1) + 1) % 1;
}

/**
 * Posição em píxeis de um carro na faixa `faixa` (0 = de dentro, 1 = de fora)
 * a `t` voltas da partida. Anda no sentido dos ponteiros do relógio.
 * Devolve { x, y, ang } com `ang` a direção para onde o carro aponta.
 */
export function posicao(t, faixa, geo) {
  return pontoDaPista(t, (faixa === 0 ? -0.5 : 0.5) * geo.faixa, geo);
}

/** Ponto a `t` voltas da partida, `off` píxeis para fora (negativo: para dentro) da linha do meio. */
export function pontoDaPista(t, off, geo) {
  const { cx, cy, R, S, dePe } = geo;
  const per = 4 * S + 2 * Math.PI * R; // perímetro da linha do meio
  let d = (frac(t) * per + S) % per; // a partida é a meio da reta de cima
  let x; let y; let ang;
  const r = R + off;
  if (d < 2 * S) { // reta de cima, para a direita
    x = cx - S + d; y = cy - r; ang = 0;
  } else if ((d -= 2 * S) < Math.PI * R) { // curva da direita, a descer
    const a = -Math.PI / 2 + d / R;
    x = cx + S + Math.cos(a) * r; y = cy + Math.sin(a) * r; ang = a + Math.PI / 2;
  } else if ((d -= Math.PI * R) < 2 * S) { // reta de baixo, para a esquerda
    x = cx + S - d; y = cy + r; ang = Math.PI;
  } else { // curva da esquerda, a subir
    d -= 2 * S;
    const a = Math.PI / 2 + d / R;
    x = cx - S + Math.cos(a) * r; y = cy + Math.sin(a) * r; ang = a + Math.PI / 2;
  }
  if (dePe) {
    // Roda a pista um quarto de volta: as retas ficam ao alto (a de cima passa para a direita).
    const dx = x - cx; const dy = y - cy;
    return { x: cx - dy, y: cy + dx, ang: ang + Math.PI / 2 };
  }
  return { x, y, ang };
}

/** Novo carro parado na partida. */
export function novoCarro() {
  return { t: 0, v: 0, aviso: 0, piao: 0, voltas: 0, chegou: false };
}

/**
 * Avança um carro `dt` segundos. `carrega` diz se o botão está carregado.
 * Devolve o evento que aconteceu: 'derrapou', 'volta', 'chegou' ou null.
 */
export function avancar(carro, carrega, dt, { derrapa, voltas }) {
  if (carro.chegou) return null;
  let evento = null;
  const curva = emCurva(carro.t);
  if (carro.piao > 0) {
    carro.piao = Math.max(0, carro.piao - dt);
    carro.v = 0;
    carro.aviso = 0;
    return null;
  }
  if (carrega) carro.v = Math.min(VEL_MAX, carro.v + ACELERA * dt);
  else if (carro.v > VEL_CRUZEIRO) carro.v = Math.max(VEL_CRUZEIRO, carro.v - (curva ? TRAVA_CURVA : TRAVA_RETA) * dt);

  if (derrapa && curva && carro.v > VEL_CURVA) {
    carro.aviso += ((carro.v - VEL_CURVA) / (VEL_MAX - VEL_CURVA)) * ENCHE_AVISO * dt;
  } else {
    carro.aviso = Math.max(0, carro.aviso - ESVAZIA_AVISO * dt);
  }
  if (carro.aviso >= 1) {
    carro.aviso = 0;
    carro.v = 0;
    carro.piao = SEGUNDOS_PIAO;
    return 'derrapou';
  }

  const antes = Math.floor(carro.t);
  carro.t += carro.v * dt;
  const depois = Math.floor(carro.t);
  if (depois > antes) {
    carro.voltas = depois;
    evento = 'volta';
    if (carro.voltas >= voltas) {
      carro.chegou = true;
      carro.t = voltas;
      evento = 'chegou';
    }
  }
  return evento;
}

/**
 * O iPad decide se carrega no botão: quer ir à velocidade da reta, mas
 * abranda antes de cada curva para lá entrar à velocidade da curva.
 */
export function iaCarrega(carro, ia) {
  let alvo = ia.reta;
  const falta = faltaParaCurva(carro.t);
  if (falta === 0) alvo = ia.curva;
  else if (ia.curva < ia.reta) {
    // Distância para travar de v até à velocidade da curva (abranda sozinho na reta).
    const travar = (carro.v * carro.v - ia.curva * ia.curva) / (2 * TRAVA_RETA);
    if (falta <= Math.max(0, travar)) alvo = ia.curva;
  }
  return carro.v < alvo;
}

/** Quem vai à frente: 0, 1, ou -1 se empatados. */
export function quemVaiAFrente(carros) {
  if (carros[0].t === carros[1].t) return -1;
  return carros[0].t > carros[1].t ? 0 : 1;
}
