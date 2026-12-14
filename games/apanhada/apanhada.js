import {
  NIVEIS, nivel as nivelPorNumero, medida, obstaculosEmPixeis, posicoesIniciais, passoPara, passoDirecao,
  corrigir, apanhou, apanhadorDaRonda, pontoDaRonda, fimDoJogo, alvoApanhar, direcaoFugir,
  RAIO, VELOCIDADE_DEDO, BONUS_APANHADOR, SEGUNDOS_RONDA, PONTOS_PARA_GANHAR,
} from './logic.js';

const CORES = [
  { corpo: '#ff4d5e', escuro: '#c62839', nome: 'vermelha' },
  { corpo: '#3f8cff', escuro: '#1f5fc4', nome: 'azul' },
];
// Ruído do iPad quando foge: no nível 1 engana-se mais.
const RUIDO = { 1: 0.9, 2: 0.45, 3: 0.15 };
const TECLAS = {
  ArrowUp: [0, 0, -1], ArrowDown: [0, 0, 1], ArrowLeft: [0, -1, 0], ArrowRight: [0, 1, 0],
  w: [1, 0, -1], s: [1, 0, 1], a: [1, -1, 0], d: [1, 1, 0],
};

export function mount(root, { sound, celebrate, scoreboard, el }) {
  let alive = true;
  let limparJogo = () => {};
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  // ---------- Ecrãs de escolha ----------

  function setup() {
    limparJogo();
    clearTimers();
    sound.stopSpeaking();
    const pick = (mode) => { sound.play('tap'); escolherNivel(mode); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'A Apanhada'),
        el('div', { class: 'ap-intro', 'aria-hidden': 'true' },
          el('span', { class: 'ap-bola b0' }), el('span', { class: 'ap-seta' }, '💨'), el('span', { class: 'ap-bola b1' })),
        el('p', { class: 'setup-hint' }, `Uma bola apanha, a outra foge! Ganha quem chegar a ${PONTOS_PARA_GANHAR} pontos.`),
        el('h2', { class: 'setup-question' }, 'Como queres jogar?'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: () => pick('ipad') },
            el('span', { class: 'big-emoji' }, '🤖'), 'Contra o iPad'),
          el('button', { class: 'big-btn', onclick: () => pick('dois') },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
        ),
      ),
    );
    sound.speak('A apanhada! Uma bola apanha e a outra foge. Mexe a tua bola com o dedo.');
  }

  function escolherNivel(mode) {
    const pick = (n) => { sound.play('tap'); jogar(mode, n); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'A Apanhada'),
        el('h2', { class: 'setup-question' }, 'Onde queres jogar?'),
        el('div', { class: 'choice-row' },
          NIVEIS.map((v) => el('button', { class: `big-btn ap-nivel n${v.n}`, onclick: () => pick(v.n) },
            el('span', { class: 'big-emoji' }, v.emoji), v.nome,
            mode === 'ipad' ? el('span', { class: 'ap-velocidade' }, ['🐢', '🐇', '🐆'][v.n - 1]) : null))),
        el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⬅️ Voltar'),
      ),
    );
    sound.speak(mode === 'ipad'
      ? 'Escolhe o sítio. No campo aberto o iPad é lento, na floresta é rápido!'
      : 'Escolhe o sítio. Na floresta há árvores para fugir à volta!');
  }

  // ---------- O jogo ----------

  function jogar(mode, n) {
    limparJogo();
    clearTimers();
    const vsIpad = mode === 'ipad';
    const niv = nivelPorNumero(n);
    const nomes = vsIpad ? ['Tu', 'iPad'] : ['Vermelha', 'Azul'];
    const sb = scoreboard([
      { name: nomes[0], token: '🔴', cls: 'p1' },
      { name: nomes[1], token: vsIpad ? '🤖' : '🔵', cls: 'p2' },
    ]);
    const message = el('p', { class: 'message', 'aria-live': 'polite' });
    const relogio = el('div', { class: 'ap-relogio' }, el('div', { class: 'ap-relogio-barra' }));
    const barra = relogio.firstChild;
    const canvas = el('canvas', { class: 'ap-campo', 'aria-label': 'Campo da apanhada' });
    const wrap = el('div', { class: 'board-wrap ap-wrap' }, canvas);
    const againBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); novoJogo(); } }, '🔄 Jogar outra vez');
    const sitioBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); limparJogo(); escolherNivel(mode); } }, `${niv.emoji} Mudar sítio`);
    const modeBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⚙️ Mudar modo');

    root.replaceChildren(
      el('div', { class: 'play ap' }, sb.root, message, relogio, wrap,
        el('div', { class: 'actions' }, againBtn, sitioBtn, modeBtn)));

    const g = canvas.getContext('2d');
    let L = 0; let A = 0; let m = 1; let r = 1;
    let arvores = [];
    let bolas = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    const vel = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    const alvos = [null, null]; // para onde o dedo de cada jogador está a puxar
    const dedos = new Map(); // pointerId -> jogador
    const teclas = [new Set(), new Set()];
    let olhar = [{ x: 1, y: 0 }, { x: -1, y: 0 }];
    const pontos = [0, 0];
    let ronda = 0;
    let estado = 'contagem'; // contagem | jogo | pausa | fim
    let contagem = 3;
    let tempo = SEGUNDOS_RONDA;
    let apanhador = 0;
    let fugaDir = { x: 0, y: 0 };
    let fugaRecalc = 0;
    let piscar = 0;
    let raf = 0;
    let ultimo = 0;

    function medir() {
      const box = wrap.getBoundingClientRect();
      const nl = Math.max(200, Math.floor(box.width));
      const na = Math.max(200, Math.floor(box.height));
      if (nl === L && na === A) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = nl * dpr;
      canvas.height = na * dpr;
      canvas.style.width = `${nl}px`;
      canvas.style.height = `${na}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (L && A) bolas = bolas.map((b) => ({ x: (b.x / L) * nl, y: (b.y / A) * na }));
      L = nl; A = na;
      m = medida(L, A);
      r = RAIO * m;
      arvores = obstaculosEmPixeis(niv, L, A);
      bolas = bolas.map((b) => corrigir(b, r, L, A, arvores));
      desenhar();
    }
    const ro = new ResizeObserver(medir);
    ro.observe(wrap);

    function velocidade(j) {
      let v = VELOCIDADE_DEDO * m;
      if (vsIpad && j === 1) v *= niv.ia;
      if (j === apanhador) v *= BONUS_APANHADOR;
      return v;
    }

    // ----- Toques -----
    function ponto(e) {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    }
    function onDown(e) {
      e.preventDefault();
      const p = ponto(e);
      let j = 0;
      if (!vsIpad) {
        const livres = [0, 1].filter((k) => ![...dedos.values()].includes(k));
        if (!livres.length) return;
        // Fica com a bola livre mais perto do dedo.
        livres.sort((a, b) => Math.hypot(bolas[a].x - p.x, bolas[a].y - p.y) - Math.hypot(bolas[b].x - p.x, bolas[b].y - p.y));
        j = livres[0];
      }
      dedos.set(e.pointerId, j);
      alvos[j] = p;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
    }
    function onMove(e) {
      if (!dedos.has(e.pointerId)) return;
      e.preventDefault();
      alvos[dedos.get(e.pointerId)] = ponto(e);
    }
    function onUp(e) {
      if (!dedos.has(e.pointerId)) return;
      alvos[dedos.get(e.pointerId)] = null;
      dedos.delete(e.pointerId);
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    function tecla(e, carregou) {
      const t = TECLAS[e.key] || TECLAS[e.key?.toLowerCase?.()];
      if (!t) return;
      e.preventDefault();
      const j = vsIpad ? 0 : t[0];
      const chave = `${t[1]},${t[2]}`;
      if (carregou) teclas[j].add(chave); else teclas[j].delete(chave);
    }
    const kd = (e) => tecla(e, true);
    const ku = (e) => tecla(e, false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    // ----- Rondas -----
    function novoJogo() {
      clearTimers();
      pontos[0] = 0; pontos[1] = 0;
      ronda = 0;
      againBtn.hidden = true;
      againBtn.classList.remove('pulse');
      sb.setScores(pontos);
      novaRonda();
    }

    function novaRonda() {
      apanhador = apanhadorDaRonda(ronda);
      bolas = posicoesIniciais(L, A).map((b) => corrigir(b, r, L, A, arvores));
      olhar = [{ x: bolas[1].x - bolas[0].x, y: bolas[1].y - bolas[0].y }, { x: bolas[0].x - bolas[1].x, y: bolas[0].y - bolas[1].y }];
      alvos[0] = null; alvos[1] = null;
      dedos.clear();
      tempo = SEGUNDOS_RONDA;
      estado = 'contagem';
      contagem = 3;
      sb.setTurn(apanhador);
      let frase;
      if (vsIpad) frase = apanhador === 0 ? 'Tu apanhas! Apanha a bola azul!' : 'O iPad apanha! Foge!';
      else frase = `A bola ${CORES[apanhador].nome} apanha! Foge, bola ${CORES[1 - apanhador].nome}!`;
      message.textContent = `✋ ${frase}`;
      sound.speak(frase);
      [2, 1].forEach((c, i) => later(() => { contagem = c; sound.play('tap'); }, 1400 + i * 800));
      later(() => {
        estado = 'jogo';
        contagem = 0;
        sound.play('p1');
        sound.speak('Já!', { rate: 1.1 });
      }, 1400 + 2 * 800);
    }

    function acabarRonda(foiApanhado) {
      estado = 'pausa';
      const ganhou = pontoDaRonda(apanhador, foiApanhado);
      pontos[ganhou]++;
      sb.setScores(pontos);
      piscar = 1.2;
      let frase;
      if (vsIpad) {
        if (foiApanhado) frase = apanhador === 0 ? 'Apanhaste o iPad!' : 'O iPad apanhou-te!';
        else frase = apanhador === 0 ? 'O iPad fugiu!' : 'Fugiste bem!';
      } else if (foiApanhado) {
        frase = `A bola ${CORES[apanhador].nome} apanhou!`;
      } else {
        frase = `A bola ${CORES[1 - apanhador].nome} fugiu!`;
      }
      const ponto = `Ponto para ${vsIpad ? (ganhou === 0 ? 'ti' : 'o iPad') : `a ${CORES[ganhou].nome}`}.`;
      message.textContent = `${ganhou === 0 || !vsIpad ? '🎉' : '😅'} ${frase} ${ponto}`;
      sound.play(vsIpad && ganhou === 1 ? 'oops' : 'win');
      sound.speak(`${frase} ${ponto}`);

      const campeao = fimDoJogo(pontos);
      if (campeao >= 0) {
        later(() => {
          estado = 'fim';
          sb.setTurn(campeao);
          const fim = vsIpad
            ? (campeao === 0 ? 'Ganhaste o jogo! 🏆' : 'O iPad ganhou o jogo! Tenta outra vez 💪')
            : `A bola ${CORES[campeao].nome} ganhou o jogo! 🏆`;
          message.textContent = fim;
          sound.speak(fim.replace(/[🏆💪]/gu, ''));
          if (vsIpad && campeao === 1) sound.play('oops');
          else { sound.play('win'); celebrate(); }
          againBtn.hidden = false;
          againBtn.classList.add('pulse');
        }, 2600);
        return;
      }
      ronda++;
      later(novaRonda, 2800);
    }

    // ----- Mexer as bolas -----
    function direcaoTeclas(j) {
      let x = 0; let y = 0;
      for (const k of teclas[j]) { const [dx, dy] = k.split(',').map(Number); x += dx; y += dy; }
      return { x, y };
    }

    function mexer(j, dt) {
      const antes = bolas[j];
      let depois = antes;
      const v = velocidade(j);
      if (vsIpad && j === 1) {
        const outra = bolas[0];
        if (apanhador === 1) {
          depois = passoPara(antes, alvoApanhar(antes, outra, vel[0], n === 1 ? 0 : 0.3), v, dt);
        } else {
          fugaRecalc -= dt;
          if (fugaRecalc <= 0) {
            fugaRecalc = 0.15;
            fugaDir = direcaoFugir(antes, outra, r, L, A, arvores, m * 0.15, RUIDO[n] ?? 0.3);
          }
          const longe = Math.hypot(outra.x - antes.x, outra.y - antes.y) > m * 0.55;
          depois = passoDirecao(antes, fugaDir, longe ? v * 0.5 : v, dt);
        }
      } else {
        const t = direcaoTeclas(j);
        if (t.x || t.y) depois = passoDirecao(antes, t, v, dt);
        else if (alvos[j]) depois = passoPara(antes, alvos[j], v, dt);
      }
      depois = corrigir(depois, r, L, A, arvores);
      vel[j] = { x: (depois.x - antes.x) / dt, y: (depois.y - antes.y) / dt };
      if (Math.hypot(vel[j].x, vel[j].y) > m * 0.05) olhar[j] = vel[j];
      bolas[j] = depois;
    }

    function frame(agora) {
      if (!alive) return;
      const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
      ultimo = agora;
      if (estado === 'jogo' && dt > 0) {
        mexer(0, dt);
        mexer(1, dt);
        tempo = Math.max(0, tempo - dt);
        if (apanhou(bolas[0], bolas[1], r)) acabarRonda(true);
        else if (tempo <= 0) acabarRonda(false);
      }
      if (piscar > 0) piscar = Math.max(0, piscar - dt);
      barra.style.width = `${(tempo / SEGUNDOS_RONDA) * 100}%`;
      relogio.classList.toggle('pouco', tempo <= 5 && estado === 'jogo');
      desenhar();
      raf = requestAnimationFrame(frame);
    }

    // ----- Desenhar -----
    function desenhar() {
      if (!L) return;
      g.clearRect(0, 0, L, A);
      // Relva às riscas.
      const riscas = 8;
      for (let i = 0; i < riscas; i++) {
        g.fillStyle = i % 2 ? '#8fd16a' : '#9bd877';
        if (L >= A) g.fillRect((i * L) / riscas, 0, L / riscas + 1, A);
        else g.fillRect(0, (i * A) / riscas, L, A / riscas + 1);
      }
      // Flores pequeninas (sempre nos mesmos sítios).
      for (let i = 0; i < 18; i++) {
        const fx = ((i * 97) % 100) / 100 * L;
        const fy = ((i * 61 + 13) % 100) / 100 * A;
        g.fillStyle = ['#fff', '#ffe14d', '#ff9ec7'][i % 3];
        g.beginPath(); g.arc(fx, fy, m * 0.008, 0, Math.PI * 2); g.fill();
      }
      for (const a of arvores) desenharArvore(a);
      // Quem apanha fica desenhado por cima.
      const ordem = apanhador === 0 ? [1, 0] : [0, 1];
      for (const j of ordem) desenharBola(j);
      if (estado === 'contagem' && contagem > 0) {
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath(); g.arc(L / 2, A / 2, m * 0.16, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#3b2a55';
        g.font = `900 ${Math.round(m * 0.2)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(String(contagem), L / 2, A / 2 + m * 0.01);
      }
    }

    function desenharArvore(a) {
      g.fillStyle = 'rgba(0,0,0,0.15)';
      g.beginPath(); g.ellipse(a.x + a.r * 0.15, a.y + a.r * 0.2, a.r, a.r * 0.9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2e8b3a';
      g.beginPath(); g.arc(a.x, a.y, a.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#43a84d';
      for (const [dx, dy, s] of [[-0.35, -0.3, 0.5], [0.3, -0.25, 0.45], [0, 0.25, 0.5]]) {
        g.beginPath(); g.arc(a.x + dx * a.r, a.y + dy * a.r, s * a.r, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#6fcf6a';
      g.beginPath(); g.arc(a.x - a.r * 0.3, a.y - a.r * 0.35, a.r * 0.2, 0, Math.PI * 2); g.fill();
    }

    function desenharBola(j) {
      const b = bolas[j];
      const c = CORES[j];
      const eApanhador = j === apanhador;
      const apanhado = estado !== 'jogo' && estado !== 'contagem' && piscar > 0 && !eApanhador;
      // Sombra.
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.beginPath(); g.ellipse(b.x + r * 0.1, b.y + r * 0.85, r * 0.85, r * 0.3, 0, 0, Math.PI * 2); g.fill();
      // Anel dourado de quem apanha.
      if (eApanhador && estado !== 'fim') {
        const pulsa = 1.25 + Math.sin(performance.now() / 180) * 0.06;
        g.strokeStyle = '#ffd23f';
        g.lineWidth = r * 0.18;
        g.beginPath(); g.arc(b.x, b.y, r * pulsa, 0, Math.PI * 2); g.stroke();
      }
      // Corpo.
      const grad = g.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.1, b.x, b.y, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.25, c.corpo);
      grad.addColorStop(1, c.escuro);
      g.fillStyle = grad;
      g.beginPath(); g.arc(b.x, b.y, r, 0, Math.PI * 2); g.fill();
      // Olhos a olhar para onde vai.
      const d = Math.hypot(olhar[j].x, olhar[j].y) || 1;
      const ox = (olhar[j].x / d) * r * 0.12;
      const oy = (olhar[j].y / d) * r * 0.12;
      for (const lado of [-1, 1]) {
        const ex = b.x + lado * r * 0.32 + ox;
        const ey = b.y - r * 0.15 + oy;
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(ex, ey, r * 0.24, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2b1d3a';
        g.beginPath(); g.arc(ex + ox * 0.9, ey + oy * 0.9, r * (apanhado ? 0.07 : 0.12), 0, Math.PI * 2); g.fill();
        if (eApanhador) {
          // Sobrancelhas de quem vai apanhar.
          g.strokeStyle = '#2b1d3a';
          g.lineWidth = r * 0.08;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(ex - lado * r * 0.2, ey - r * 0.34);
          g.lineTo(ex + lado * r * 0.14, ey - r * 0.24);
          g.stroke();
        }
      }
      // Boca: sorriso para quem apanha, "ó" para quem foge.
      g.strokeStyle = '#2b1d3a';
      g.fillStyle = '#2b1d3a';
      g.lineWidth = r * 0.08;
      if (eApanhador) {
        g.beginPath(); g.arc(b.x + ox, b.y + r * 0.22 + oy, r * 0.22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      } else {
        g.beginPath(); g.ellipse(b.x + ox, b.y + r * 0.38 + oy, r * 0.1, r * 0.13, 0, 0, Math.PI * 2); g.fill();
      }
      // A mão por cima de quem apanha.
      if (eApanhador && estado !== 'fim') {
        g.font = `${Math.round(r * 0.9)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('✋', b.x, b.y - r * 1.75);
      }
    }

    limparJogo = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      limparJogo = () => {};
    };

    medir();
    novoJogo();
    raf = requestAnimationFrame(frame);
  }

  setup();
  return () => { alive = false; limparJogo(); clearTimers(); sound.stopSpeaking(); };
}
