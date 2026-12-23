// Desenhos em canvas do Corre até à Meta (tudo feito à mão, sem imagens).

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

const PELE = '#f1c27d';

/**
 * Um menino visto de costas, com os pés em (x, y) e `s` píxeis por metro.
 * fase: passo da corrida; alt: altura do salto (0 a 1); caido: tropeçou; festa: braços no ar.
 */
export function desenharMenino(g, x, y, s, quem, { fase = 0, alt = 0, caido = false, festa = false, parado = false } = {}) {
  const u = (1.3 * s) / 100;
  // Sombra no chão (fica mais pequena quando salta).
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.beginPath(); g.ellipse(x, y, 24 * u * (1 - alt * 0.45), 6 * u * (1 - alt * 0.3), 0, 0, Math.PI * 2); g.fill();
  const by = y - alt * 0.9 * s - (festa ? Math.abs(Math.sin(fase * 3)) * 10 * u : 0);
  g.save();
  if (caido) {
    g.translate(x, by);
    g.rotate(1.35);
    g.translate(-x, -by);
  }
  const balanco = parado || festa || caido ? 0 : Math.sin(fase);
  g.lineCap = 'round';
  // Pernas.
  for (const lado of [-1, 1]) {
    const sobe = Math.max(0, lado * balanco) * 17 * u;
    const px = x + lado * 9 * u;
    const py = by - sobe;
    g.strokeStyle = quem.calcas;
    g.lineWidth = 12 * u;
    g.beginPath(); g.moveTo(x + lado * 8 * u, by - 46 * u); g.lineTo(px, py - 7 * u); g.stroke();
    // Meias e sapatilhas (quando o pé sobe vê-se a sola).
    g.strokeStyle = '#fff';
    g.lineWidth = 9 * u;
    g.beginPath(); g.moveTo(px, py - 9 * u); g.lineTo(px, py - 6 * u); g.stroke();
    g.fillStyle = '#343a40';
    g.beginPath(); g.ellipse(px, py - 3 * u, 8 * u, 5.5 * u, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = sobe > 2 * u ? '#ffd43b' : '#868e96';
    g.beginPath(); g.ellipse(px, py - 1.5 * u, 6 * u, 2.6 * u, 0, 0, Math.PI * 2); g.fill();
  }
  // Calções.
  g.fillStyle = quem.calcas;
  redondo(g, x - 16 * u, by - 54 * u, 32 * u, 12 * u, 4 * u); g.fill();
  // Braços (balançam ao contrário das pernas).
  for (const lado of [-1, 1]) {
    const ox = x + lado * 15 * u; const oy = by - 78 * u;
    let mx; let my;
    if (festa) { mx = x + lado * 27 * u; my = by - 110 * u; } else { mx = x + lado * 25 * u; my = by - 60 * u - lado * balanco * 12 * u; }
    const cx = (ox + mx) / 2; const cy = (oy + my) / 2;
    g.strokeStyle = PELE;
    g.lineWidth = 8 * u;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(mx, my); g.stroke();
    g.strokeStyle = quem.camisola;
    g.lineWidth = 10 * u;
    g.beginPath(); g.moveTo(ox, oy); g.lineTo(cx, cy); g.stroke();
    g.fillStyle = PELE;
    g.beginPath(); g.arc(mx, my, 5 * u, 0, Math.PI * 2); g.fill();
  }
  // Camisola com o dorsal.
  g.fillStyle = quem.camisola;
  redondo(g, x - 17 * u, by - 84 * u, 34 * u, 34 * u, 8 * u); g.fill();
  g.fillStyle = '#fff';
  redondo(g, x - 10 * u, by - 76 * u, 20 * u, 16 * u, 2 * u); g.fill();
  g.fillStyle = '#212529';
  g.font = `900 ${Math.max(6, Math.round(13 * u))}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(quem.dorsal), x, by - 67.5 * u);
  // Pescoço, orelhas e cabeça (de costas só se vê o cabelo).
  g.fillStyle = PELE;
  g.fillRect(x - 5 * u, by - 90 * u, 10 * u, 8 * u);
  g.beginPath(); g.arc(x - 14 * u, by - 97 * u, 4 * u, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(x + 14 * u, by - 97 * u, 4 * u, 0, Math.PI * 2); g.fill();
  g.fillStyle = quem.cabelo;
  g.beginPath(); g.arc(x, by - 100 * u, 14.5 * u, 0, Math.PI * 2); g.fill();
  if (quem.totos) {
    const bate = Math.sin(fase * 2) * 3 * u;
    for (const lado of [-1, 1]) {
      g.fillStyle = quem.cabelo;
      g.beginPath(); g.arc(x + lado * 19 * u, by - 96 * u + lado * bate, 7.5 * u, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff6b6b';
      g.beginPath(); g.arc(x + lado * 13.5 * u, by - 99 * u, 3 * u, 0, Math.PI * 2); g.fill();
    }
  } else {
    // Remoinho no cabelo.
    g.strokeStyle = 'rgba(0,0,0,0.25)';
    g.lineWidth = 2 * u;
    g.beginPath(); g.arc(x + 3 * u, by - 104 * u, 4 * u, 0.5, 4.5); g.stroke();
  }
  g.restore();
  if (caido) {
    g.font = `${Math.max(14, Math.round(26 * u))}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('💫', x, y - 50 * u);
  }
}

/** Árvore, arbusto ou flores ao lado da pista (pés em x, y). */
export function desenharEnfeite(g, tipo, x, y, s, variante = 0) {
  if (tipo === 'arvore') {
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.beginPath(); g.ellipse(x, y, 0.9 * s, 0.25 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a5a2b';
    g.fillRect(x - 0.15 * s, y - 1.5 * s, 0.3 * s, 1.5 * s);
    g.fillStyle = '#2f9e44';
    g.beginPath(); g.arc(x, y - 2.3 * s, 1.05 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#51cf66';
    g.beginPath(); g.arc(x - 0.35 * s, y - 2.6 * s, 0.45 * s, 0, Math.PI * 2); g.fill();
  } else if (tipo === 'arbusto') {
    g.fillStyle = '#37b24d';
    for (const [dx, dy, r] of [[-0.45, -0.35, 0.42], [0.45, -0.35, 0.42], [0, -0.55, 0.55]]) {
      g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill();
    }
  } else if (tipo === 'flores') {
    const cores = ['#ff6b6b', '#ffd43b', '#f783ac', '#fff'];
    for (let k = 0; k < 5; k++) {
      const fx = x + (k - 2) * 0.28 * s; const fy = y - (k % 2) * 0.12 * s;
      g.strokeStyle = '#2b8a3e'; g.lineWidth = Math.max(1, 0.05 * s);
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 0.35 * s); g.stroke();
      g.fillStyle = cores[k % cores.length];
      g.beginPath(); g.arc(fx, fy - 0.38 * s, 0.11 * s, 0, Math.PI * 2); g.fill();
    }
  } else if (tipo === 'bandeira') {
    g.strokeStyle = '#495057'; g.lineWidth = Math.max(1, 0.07 * s);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 2 * s); g.stroke();
    g.fillStyle = ['#ff922b', '#4dabf7', '#ffd43b'][variante % 3];
    g.beginPath(); g.moveTo(x, y - 2 * s); g.lineTo(x + 0.7 * s, y - 1.75 * s); g.lineTo(x, y - 1.5 * s); g.closePath(); g.fill();
  }
}

/**
 * Um obstáculo. A poça ocupa a pista toda; a caixa e o cone ficam em cada caminho.
 * `chao(x, dz)` dá o ponto do ecrã de um sítio do chão perto do obstáculo.
 */
export function desenharObstaculo(g, tipo, chao, xs) {
  if (tipo === 'poca') {
    const c = chao(0, 0); const f = chao(0, 0.45); const t = chao(0, -0.45);
    if (!c || !f || !t) return;
    const rx = 1.9 * c.s; const ry = Math.max(2, (t.y - f.y) / 2);
    g.fillStyle = '#1c7ed6';
    g.beginPath(); g.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#74c0fc';
    g.beginPath(); g.ellipse(c.x - rx * 0.15, c.y - ry * 0.15, rx * 0.7, ry * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.beginPath(); g.ellipse(c.x - rx * 0.4, c.y - ry * 0.3, rx * 0.12, ry * 0.18, 0, 0, Math.PI * 2); g.fill();
    return;
  }
  for (const x of xs) {
    const p = chao(x, 0);
    if (!p) continue;
    const s = p.s;
    if (tipo === 'caixa') {
      const w = 0.8 * s; const h = 0.6 * s; const topo = 0.18 * s;
      g.fillStyle = 'rgba(0,0,0,0.2)';
      g.fillRect(p.x - w / 2 - 0.05 * s, p.y - 0.04 * s, w + 0.1 * s, 0.08 * s);
      g.fillStyle = '#e2b97f';
      g.beginPath(); g.moveTo(p.x - w / 2, p.y - h); g.lineTo(p.x - w * 0.42, p.y - h - topo); g.lineTo(p.x + w * 0.42, p.y - h - topo); g.lineTo(p.x + w / 2, p.y - h); g.closePath(); g.fill();
      g.fillStyle = '#c8955a';
      g.fillRect(p.x - w / 2, p.y - h, w, h);
      g.fillStyle = '#f1dcb1';
      g.fillRect(p.x - w * 0.08, p.y - h, w * 0.16, h);
      g.strokeStyle = '#9c6b34'; g.lineWidth = Math.max(1, 0.03 * s);
      g.strokeRect(p.x - w / 2, p.y - h, w, h);
    } else if (tipo === 'cone') {
      const w = 0.55 * s; const h = 0.8 * s;
      g.fillStyle = '#495057';
      g.fillRect(p.x - w * 0.65, p.y - 0.08 * s, w * 1.3, 0.08 * s);
      g.fillStyle = '#fd7e14';
      g.beginPath(); g.moveTo(p.x - w / 2, p.y - 0.08 * s); g.lineTo(p.x, p.y - h); g.lineTo(p.x + w / 2, p.y - 0.08 * s); g.closePath(); g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(p.x - w * 0.32, p.y - h * 0.38); g.lineTo(p.x - w * 0.21, p.y - h * 0.6);
      g.lineTo(p.x + w * 0.21, p.y - h * 0.6); g.lineTo(p.x + w * 0.32, p.y - h * 0.38); g.closePath(); g.fill();
    }
  }
}
