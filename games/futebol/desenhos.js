// Desenhos em canvas do jogo de Futebol (tudo feito à mão, sem imagens).
// Os meninos são desenhos animados originais: o Salvador, o Manel (cabelo preto) e o Sassá (loiro).

const PELE = '#f5c99b';

/** Retângulo com cantos redondos (só o caminho). */
export function redondo(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

function cabelo(g, x, cy, r, quem, u) {
  g.fillStyle = quem.cabelo;
  if (quem.estilo === 'espetado') {
    // Cabelo preto espetado.
    g.beginPath();
    g.moveTo(x - r * 1.02, cy - r * 0.05);
    const picos = 7;
    for (let k = 0; k <= picos; k++) {
      const a = Math.PI + (k / picos) * Math.PI;
      const rr = k % 2 ? r * 1.38 : r * 1.02;
      g.lineTo(x + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.lineTo(x + r * 1.02, cy - r * 0.05);
    g.quadraticCurveTo(x, cy - r * 0.55, x - r * 1.02, cy - r * 0.05);
    g.fill();
  } else if (quem.estilo === 'loiro') {
    // Loiro, com franja de lado e caracóis por cima das orelhas.
    g.beginPath();
    g.arc(x, cy - r * 0.08, r * 1.1, Math.PI * 0.93, Math.PI * 2.07);
    g.quadraticCurveTo(x + r * 0.3, cy - r * 0.2, x - r * 0.25, cy - r * 0.45);
    g.quadraticCurveTo(x - r * 0.7, cy - r * 0.1, x - r * 1.05, cy + r * 0.15);
    g.fill();
    for (const lado of [-1, 1]) {
      g.beginPath(); g.arc(x + lado * r * 0.98, cy + r * 0.05, r * 0.26, 0, Math.PI * 2); g.fill();
    }
  } else {
    // Curto e liso.
    g.beginPath();
    g.arc(x, cy - r * 0.05, r * 1.06, Math.PI * 0.97, Math.PI * 2.03);
    g.quadraticCurveTo(x + r * 0.5, cy - r * 0.5, x - r * 0.1, cy - r * 0.42);
    g.quadraticCurveTo(x - r * 0.6, cy - r * 0.4, x - r * 1.03, cy);
    g.fill();
  }
  void u;
}

/**
 * Um menino em pé, de frente, com os pés em (x, y) e `h` píxeis de altura.
 * fase: passo da corrida; corre: está a correr; festa: braços no ar; braços: 'abertos' (guarda-redes);
 * dorme: olhos fechados; dir: para que lado olha (-1 ou 1).
 */
export function desenharMenino(g, x, y, h, quem, { fase = 0, corre = false, festa = false, abertos = false, dorme = false, dir = 1, mergulho = 0 } = {}) {
  const u = h / 100;
  g.save();
  // Sombra.
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.beginPath(); g.ellipse(x, y, 22 * u, 6 * u, 0, 0, Math.PI * 2); g.fill();
  const salto = festa ? Math.abs(Math.sin(fase * 1.5)) * 10 * u : corre ? Math.abs(Math.sin(fase)) * 3 * u : 0;
  const by = y - salto;
  if (mergulho) {
    g.translate(x, by - 40 * u);
    g.rotate(mergulho * 0.9);
    g.translate(-x, -(by - 40 * u));
  }
  const bal = corre ? Math.sin(fase) : 0;
  g.lineCap = 'round';
  // Pernas e chuteiras.
  for (const lado of [-1, 1]) {
    const px = x + lado * 8 * u + (corre ? lado * bal * 4 * u : 0);
    const sobe = corre ? Math.max(0, lado * bal) * 9 * u : 0;
    g.strokeStyle = PELE;
    g.lineWidth = 9 * u;
    g.beginPath(); g.moveTo(x + lado * 7 * u, by - 30 * u); g.lineTo(px, by - 8 * u - sobe); g.stroke();
    g.strokeStyle = '#fff';
    g.lineWidth = 9.5 * u;
    g.beginPath(); g.moveTo(px, by - 16 * u - sobe); g.lineTo(px, by - 7 * u - sobe); g.stroke();
    g.fillStyle = '#212529';
    g.beginPath(); g.ellipse(px + lado * 2 * u, by - 4 * u - sobe, 8 * u, 4.5 * u, 0, 0, Math.PI * 2); g.fill();
  }
  // Calções.
  g.fillStyle = quem.calcoes;
  redondo(g, x - 15 * u, by - 40 * u, 30 * u, 13 * u, 4 * u); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.15)';
  g.lineWidth = 1.5 * u;
  g.beginPath(); g.moveTo(x, by - 36 * u); g.lineTo(x, by - 28 * u); g.stroke();
  // Braços.
  for (const lado of [-1, 1]) {
    const ox = x + lado * 15 * u; const oy = by - 60 * u;
    let mx; let my;
    if (festa) { mx = x + lado * 24 * u; my = by - 92 * u; } else if (abertos) { mx = x + lado * 31 * u; my = by - 70 * u; } else { mx = x + lado * 21 * u; my = by - 40 * u + (corre ? lado * bal * 8 * u : 0); }
    g.strokeStyle = quem.camisola;
    g.lineWidth = 9 * u;
    g.beginPath(); g.moveTo(ox, oy); g.lineTo((ox + mx) / 2, (oy + my) / 2); g.stroke();
    g.strokeStyle = PELE;
    g.lineWidth = 7 * u;
    g.beginPath(); g.moveTo((ox + mx) / 2, (oy + my) / 2); g.lineTo(mx, my); g.stroke();
    g.fillStyle = quem.luvas || PELE;
    g.beginPath(); g.arc(mx, my, (quem.luvas ? 6.5 : 4.5) * u, 0, Math.PI * 2); g.fill();
  }
  // Camisola com número.
  g.fillStyle = quem.camisola;
  redondo(g, x - 16 * u, by - 64 * u, 32 * u, 27 * u, 7 * u); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.font = `900 ${Math.round(14 * u)}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (quem.luvas) g.fillStyle = '#343a40';
  g.fillText(quem.numero, x, by - 50 * u);
  // Cabeça.
  const cy = by - 78 * u; const r = 16 * u;
  g.fillStyle = PELE;
  g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill();
  for (const lado of [-1, 1]) { g.beginPath(); g.arc(x + lado * r, cy + 2 * u, 3.5 * u, 0, Math.PI * 2); g.fill(); }
  cabelo(g, x, cy, r, quem, u);
  // Cara.
  const ox = dir * 2 * u;
  g.strokeStyle = '#3b2a20';
  g.fillStyle = '#3b2a20';
  g.lineWidth = 2 * u;
  for (const lado of [-1, 1]) {
    const ex = x + ox + lado * 6 * u; const ey = cy + 2 * u;
    if (dorme) {
      g.beginPath(); g.arc(ex, ey, 3 * u, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    } else {
      g.beginPath(); g.arc(ex, ey, 2.6 * u, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(ex + 0.9 * u, ey - 0.9 * u, 0.9 * u, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3b2a20';
    }
  }
  g.fillStyle = 'rgba(255,120,120,0.35)';
  for (const lado of [-1, 1]) { g.beginPath(); g.arc(x + ox + lado * 10 * u, cy + 8 * u, 3 * u, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#8c3b2a';
  g.lineWidth = 2 * u;
  g.beginPath();
  if (festa) { g.fillStyle = '#8c3b2a'; g.arc(x + ox, cy + 8 * u, 4.5 * u, 0, Math.PI); g.fill(); } else if (dorme) { g.arc(x + ox, cy + 10 * u, 2 * u, 0, Math.PI * 2); g.stroke(); } else { g.arc(x + ox, cy + 7 * u, 4.5 * u, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.restore();
}

/** A bola de futebol, centrada em (x, y) com raio r. `roda` faz girar os desenhos. */
export function desenharBola(g, x, y, r, roda = 0, alto = 0) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(x, y + r * 0.8 + alto, r * 0.95, r * 0.35, 0, 0, Math.PI * 2); g.fill();
  g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  g.fillStyle = '#fff'; g.fill();
  g.clip();
  g.rotate(roda);
  g.fillStyle = '#212529';
  const pent = (cx, cy, s) => {
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
      g.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s);
    }
    g.closePath(); g.fill();
  };
  pent(0, 0, r * 0.38);
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    pent(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3);
  }
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  g.lineWidth = Math.max(1, r * 0.08);
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}
