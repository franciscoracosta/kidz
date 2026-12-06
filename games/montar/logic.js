// Regras do "Monta Outra Vez" (sem DOM).
//
// Um objeto (casa, relógio, robô...) está desenhado num quadrado de 400 x 400.
// Cada peça tem o seu sítio ("slot"). As peças caem para o lado e a criança
// arrasta-as de volta. Peças do mesmo `grupo` (duas janelas iguais, as rodas)
// servem em qualquer sítio desse grupo.

export const LADO = 400; // tamanho do desenho original

/**
 * Onde fica o objeto e onde ficam as peças soltas, para um palco w x h.
 * Deitado: objeto à esquerda e peças à direita. De pé: objeto em cima e peças em baixo.
 */
export function arrumar(w, h) {
  const margem = 8;
  const deitado = w >= h * 1.1;
  let lado;
  let obj;
  let zona;
  if (deitado) {
    lado = Math.min(h - 2 * margem, w * 0.56);
    obj = { x: margem, y: (h - lado) / 2, lado };
    const x = obj.x + lado + 16;
    zona = { x, y: margem, w: w - x - margem, h: h - 2 * margem };
  } else {
    lado = Math.min(w - 2 * margem, h * 0.56);
    obj = { x: (w - lado) / 2, y: margem, lado };
    const y = obj.y + lado + 16;
    zona = { x: margem, y, w: w - 2 * margem, h: h - y - margem };
  }
  return { deitado, obj, escala: lado / LADO, zona };
}

function sobreposicao(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * Espalha peças de tamanhos `tamanhos` ([{ w, h }]) dentro da `zona`, tentando
 * que se tapem o menos possível. As maiores escolhem primeiro.
 * Devolve [{ x, y }] pela mesma ordem de `tamanhos`.
 */
export function espalhar(tamanhos, zona, random = Math.random) {
  const ordem = tamanhos.map((t, i) => i).sort((a, b) => tamanhos[b].w * tamanhos[b].h - tamanhos[a].w * tamanhos[a].h);
  const postas = [];
  const res = new Array(tamanhos.length);
  for (const i of ordem) {
    const { w, h } = tamanhos[i];
    const maxX = Math.max(zona.x, zona.x + zona.w - w);
    const maxY = Math.max(zona.y, zona.y + zona.h - h);
    let melhor = null;
    let melhorCusto = Infinity;
    for (let k = 0; k < 60; k++) {
      const c = { x: zona.x + random() * (maxX - zona.x), y: zona.y + random() * (maxY - zona.y), w, h };
      const custo = postas.reduce((s, p) => s + sobreposicao(c, p), 0);
      if (custo < melhorCusto) { melhorCusto = custo; melhor = c; }
      if (custo === 0) break;
    }
    postas.push(melhor);
    res[i] = { x: melhor.x, y: melhor.y };
  }
  return res;
}

/** Quanta folga (em px) há para uma peça encaixar sozinha. */
export function folga(w, h) {
  return Math.min(70, Math.max(38, 0.32 * Math.min(w, h)));
}

/**
 * Procura o sítio livre onde a peça encaixa, com o centro da peça em `centro`.
 * `slots`: [{ id, grupo, cx, cy, livre }]. A peça serve no seu sítio ou em qualquer
 * sítio livre do mesmo grupo. Devolve o slot mais perto dentro da folga, ou null.
 */
export function slotPara(peca, centro, slots, tol) {
  let melhor = null;
  let dist = tol;
  for (const s of slots) {
    if (!s.livre) continue;
    const serve = s.id === peca.id || (peca.grupo && s.grupo === peca.grupo);
    if (!serve) continue;
    const d = Math.hypot(centro.x - s.cx, centro.y - s.cy);
    if (d <= dist) { dist = d; melhor = s; }
  }
  return melhor;
}

/** O ponto está dentro do quadrado do objeto? */
export function dentroDoObjeto(ponto, obj) {
  return ponto.x >= obj.x && ponto.x <= obj.x + obj.lado && ponto.y >= obj.y && ponto.y <= obj.y + obj.lado;
}

/** Próximo nível a jogar: o primeiro ainda não feito (ou o último). */
export function proximoNivel(feitos, total) {
  for (let i = 0; i < total; i++) if (!feitos.includes(i)) return i;
  return total - 1;
}
