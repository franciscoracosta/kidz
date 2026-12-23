import {
  NIVEIS, CARROS, nivel as nivelPorNumero, geometria, posicao, pontoDaPista, novoCarro, avancar,
  iaCarrega, faltaParaCurva, quemVaiAFrente, fracaoCurva,
} from './logic.js';

const TECLAS = { ' ': 0, ArrowUp: 0, Enter: 0, w: 1, W: 1, s: 1, S: 1 };

export function mount(root, { sound, celebrate, scoreboard, el }) {
  let alive = true;
  let limparJogo = () => {};
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  let ensinouCurvas = false;

  // ---------- Ecrãs de escolha ----------

  function carroMini(i) {
    return el('span', { class: `cr-mini c${i}`, 'aria-hidden': 'true' }, el('i'), el('b'));
  }

  function voltar(fn) {
    return el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); fn(); } }, '⬅️ Voltar');
  }

  function setup() {
    limparJogo();
    clearTimers();
    sound.stopSpeaking();
    const pick = (mode) => { sound.play('tap'); if (mode === 'ipad') escolherCarro(); else escolherNivel('dois', 0); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corridas'),
        el('div', { class: 'cr-intro', 'aria-hidden': 'true' }, carroMini(0), el('span', { class: 'cr-bandeira' }, '🏁'), carroMini(1)),
        el('p', { class: 'setup-hint' }, 'O carro encarnado e o carro preto dão voltas ao lago. Carrega no botão para acelerar!'),
        el('h2', { class: 'setup-question' }, 'Como queres jogar?'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: () => pick('ipad') },
            el('span', { class: 'big-emoji' }, '🤖'), 'Contra o iPad'),
          el('button', { class: 'big-btn', onclick: () => pick('dois') },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
        ),
      ),
    );
    sound.speak('Corridas! O carro encarnado e o carro preto. Carrega no botão para acelerar.');
  }

  function escolherCarro() {
    const pick = (i) => { sound.play('tap'); escolherNivel('ipad', i); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corridas'),
        el('h2', { class: 'setup-question' }, 'Qual é o teu carro?'),
        el('div', { class: 'choice-row' },
          CARROS.map((c, i) => el('button', { class: `big-btn cr-escolha c${i}`, onclick: () => pick(i) },
            carroMini(i), `O ${c.nome}`))),
        voltar(setup),
      ),
    );
    sound.speak('Qual é o teu carro? O encarnado ou o preto?');
  }

  function escolherNivel(mode, meu) {
    const pick = (n) => { sound.play('tap'); jogar(mode, meu, n); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corridas'),
        el('h2', { class: 'setup-question' }, 'Que corrida?'),
        el('div', { class: 'choice-row' },
          NIVEIS.map((v) => el('button', { class: `big-btn cr-nivel n${v.n}`, onclick: () => pick(v.n) },
            el('span', { class: 'big-emoji' }, v.emoji), v.nome,
            el('span', { class: 'cr-voltas' }, `${v.voltas} voltas`)))),
        voltar(mode === 'ipad' ? escolherCarro : setup),
      ),
    );
    sound.speak('Escolhe a corrida. No passeio é só acelerar. Nas curvas, cuidado para não derrapar!');
  }

  // ---------- A corrida ----------

  function jogar(mode, meu, n) {
    limparJogo();
    clearTimers();
    const vsIpad = mode === 'ipad';
    const niv = nivelPorNumero(n);
    const humano = [vsIpad ? meu === 0 : true, vsIpad ? meu === 1 : true];
    const nome = (i) => (vsIpad ? (humano[i] ? 'Tu' : 'iPad') : (i === 0 ? 'Encarnado' : 'Preto'));
    const sb = scoreboard([
      { name: nome(0), token: vsIpad && !humano[0] ? '🤖' : '🟥', cls: 'p1' },
      { name: nome(1), token: vsIpad && !humano[1] ? '🤖' : '⬛', cls: 'p2' },
    ]);
    const message = el('p', { class: 'message', 'aria-live': 'polite' });
    const canvas = el('canvas', { class: 'cr-pista', 'aria-label': 'Pista das corridas' });
    const wrap = el('div', { class: 'board-wrap cr-wrap' }, canvas);
    const carrega = [false, false];

    function pedal(i) {
      const b = el('button', { class: `cr-pedal c${i}`, 'aria-label': `Acelerar o carro ${CARROS[i].nome}` },
        carroMini(i), el('span', { class: 'cr-pedal-txt' }, 'Acelera!'));
      const dedos = new Set();
      const solta = (e) => {
        dedos.delete(e.pointerId);
        if (!dedos.size) { carrega[i] = false; b.classList.remove('carregado'); }
      };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dedos.add(e.pointerId);
        try { b.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
        carrega[i] = true;
        b.classList.add('carregado');
      });
      b.addEventListener('pointerup', solta);
      b.addEventListener('pointercancel', solta);
      b.addEventListener('lostpointercapture', solta);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      return b;
    }
    const pedais = [0, 1].map((i) => (humano[i] ? pedal(i) : null));

    const againBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); novaCorrida(); } }, '🔄 Outra corrida');
    const nivelBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); limparJogo(); clearTimers(); escolherNivel(mode, meu); } }, `${niv.emoji} Mudar corrida`);
    const modeBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⚙️ Mudar modo');
    const acoes = el('div', { class: 'cr-acoes' }, againBtn, nivelBtn, modeBtn);
    const comandos = el('div', { class: 'cr-comandos' }, ...[pedais[0], acoes, pedais[1]].filter(Boolean));

    root.replaceChildren(el('div', { class: 'play cr' }, sb.root, message, wrap, comandos));

    const g = canvas.getContext('2d');
    let L = 0; let A = 0; let geo = null;
    let carros = [novoCarro(), novoCarro()];
    let estado = 'contagem'; // contagem | corrida | aula | fim
    let luzes = 0; // semáforo: 0 apagado, 1-3 vermelhas, 4 verde
    let raf = 0;
    let ultimo = 0;
    let falouDerrapar = 0;
    const fumo = [];

    function medir() {
      const box = wrap.getBoundingClientRect();
      const nl = Math.max(200, Math.floor(box.width));
      const na = Math.max(160, Math.floor(box.height));
      if (nl === L && na === A) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = nl * dpr;
      canvas.height = na * dpr;
      canvas.style.width = `${nl}px`;
      canvas.style.height = `${na}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      L = nl; A = na;
      geo = geometria(L, A);
      desenhar();
    }
    const ro = new ResizeObserver(medir);
    ro.observe(wrap);

    const kd = (e) => {
      const i = vsIpad ? (e.key in TECLAS ? meu : -1) : (TECLAS[e.key] ?? -1);
      if (i < 0 || !humano[i]) return;
      e.preventDefault();
      carrega[i] = true;
      pedais[i]?.classList.add('carregado');
    };
    const ku = (e) => {
      const i = vsIpad ? (e.key in TECLAS ? meu : -1) : (TECLAS[e.key] ?? -1);
      if (i < 0 || !humano[i]) return;
      carrega[i] = false;
      pedais[i]?.classList.remove('carregado');
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    function novaCorrida() {
      clearTimers();
      carros = [novoCarro(), novoCarro()];
      fumo.length = 0;
      againBtn.hidden = true;
      againBtn.classList.remove('pulse');
      sb.setScores([0, 0]);
      sb.setTurn(-1);
      estado = 'contagem';
      luzes = 0;
      message.textContent = `🏁 ${niv.voltas} voltas ao lago. Prontos?`;
      sound.speak(niv.derrapa
        ? `${niv.voltas} voltas! Carrega no botão para acelerar. Nas curvas, larga o botão.`
        : `${niv.voltas} voltas! Carrega no botão para acelerar.`);
      [1, 2, 3].forEach((k) => later(() => { luzes = k; sound.play('p2'); }, 1800 + k * 700));
      later(() => {
        luzes = 4;
        estado = 'corrida';
        sound.play('p1');
        sound.speak('Já!', { rate: 1.1 });
        message.textContent = '🏎️ Já! Carrega no botão!';
        later(() => { if (luzes === 4) luzes = 0; }, 1200);
      }, 1800 + 4 * 700);
    }

    // A primeira vez que um carro chega a uma curva, o jogo pára e explica.
    function talvezEnsinar() {
      if (!niv.derrapa || ensinouCurvas) return;
      const perto = [0, 1].some((i) => humano[i] && carros[i].v > 0.05 && faltaParaCurva(carros[i].t) < 0.025);
      if (!perto) return;
      ensinouCurvas = true;
      estado = 'aula';
      message.textContent = '⚠️ Curva! Larga o botão para não derrapar.';
      sound.speak('Cuidado, vem aí uma curva! Larga o botão para o carro não derrapar.');
      later(() => {
        message.textContent = '🏎️ Agora sim! Nas retas carrega, nas curvas larga.';
        estado = 'corrida';
      }, 4200);
    }

    function aconteceu(i, evento) {
      if (!evento) return;
      if (evento === 'derrapou') {
        sound.play('oops');
        const p = posicao(carros[i].t, i, geo);
        for (let k = 0; k < 6; k++) fumo.push({ x: p.x, y: p.y, vida: 1, dx: Math.cos(k) * 0.4, dy: Math.sin(k) * 0.4 });
        if (humano[i]) {
          message.textContent = `💫 O carro ${CARROS[i].nome} derrapou! Nas curvas, larga o botão.`;
          if (performance.now() - falouDerrapar > 6000) {
            falouDerrapar = performance.now();
            sound.speak('Derrapou! Na curva, larga o botão.');
          }
        }
      } else if (evento === 'volta') {
        sb.setScores(carros.map((c) => c.voltas));
        sound.play('tap');
        const falta = niv.voltas - carros[i].voltas;
        if (humano[i] && (vsIpad || falta === 1)) {
          const frase = falta === 1 ? 'Última volta!' : `Volta ${carros[i].voltas + 1}!`;
          if (vsIpad) sound.speak(frase, { rate: 1.1 });
          message.textContent = `🏁 ${vsIpad ? '' : `Carro ${CARROS[i].nome}: `}${frase}`;
        }
      } else if (evento === 'chegou') {
        sb.setScores(carros.map((c) => c.voltas));
        acabar(i);
      }
    }

    function acabar(vencedor) {
      estado = 'fim';
      carrega[0] = false; carrega[1] = false;
      pedais.forEach((p) => p?.classList.remove('carregado'));
      sb.setTurn(vencedor);
      let fim;
      if (vsIpad) fim = humano[vencedor] ? 'Ganhaste a corrida! 🏆' : 'O iPad ganhou! Tenta outra vez 💪';
      else fim = `O carro ${CARROS[vencedor].nome} ganhou a corrida! 🏆`;
      message.textContent = fim;
      sound.speak(fim.replace(/[🏆💪]/gu, ''));
      if (vsIpad && !humano[vencedor]) sound.play('oops');
      else { sound.play('win'); celebrate(); }
      againBtn.hidden = false;
      againBtn.classList.add('pulse');
    }

    function frame(agora) {
      if (!alive) return;
      const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
      ultimo = agora;
      if (estado === 'corrida' && dt > 0 && geo) {
        talvezEnsinar();
        if (estado === 'corrida') {
          for (const i of [0, 1]) {
            const quer = humano[i] ? carrega[i] : iaCarrega(carros[i], niv.ia);
            const ev = avancar(carros[i], quer, dt, niv);
            aconteceu(i, ev);
            if (estado === 'fim') break;
          }
          if (estado === 'corrida') {
            const f = quemVaiAFrente(carros);
            sb.setTurn(f);
          }
        }
      }
      for (const f of fumo) { f.vida -= dt * 0.9; f.x += f.dx; f.y += f.dy; }
      while (fumo.length && fumo[0].vida <= 0) fumo.shift();
      desenhar();
      raf = requestAnimationFrame(frame);
    }

    // ---------- Desenhar ----------

    function caminho(off, t0 = 0, t1 = 1, passos = 160) {
      g.beginPath();
      for (let k = 0; k <= passos; k++) {
        const p = pontoDaPista(t0 + ((t1 - t0) * k) / passos, off, geo);
        if (k) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y);
      }
    }

    function desenhar() {
      if (!geo) return;
      const { faixa } = geo;
      // Relva às riscas.
      const riscas = 10;
      for (let i = 0; i < riscas; i++) {
        g.fillStyle = i % 2 ? '#7cc95a' : '#88d166';
        if (L >= A) g.fillRect((i * L) / riscas, 0, L / riscas + 1, A);
        else g.fillRect(0, (i * A) / riscas, L, A / riscas + 1);
      }
      desenharArvores();
      // Zebras das curvas (por baixo do alcatrão, a sair um bocadinho).
      const c = fracaoCurva();
      const meia = (1 - c) / 4;
      const curvas = [[meia, meia + c / 2], [3 * meia + c / 2, 1 - meia]];
      for (const [a, b] of curvas) {
        for (const off of [faixa + faixa * 0.12, -faixa - faixa * 0.12]) {
          g.lineWidth = faixa * 0.24;
          g.setLineDash([faixa * 0.35, faixa * 0.35]);
          g.strokeStyle = '#fff';
          caminho(off, a, b, 60); g.stroke();
          g.lineDashOffset = faixa * 0.35;
          g.strokeStyle = '#e53935';
          caminho(off, a, b, 60); g.stroke();
          g.lineDashOffset = 0;
        }
      }
      g.setLineDash([]);
      // Alcatrão.
      g.lineJoin = 'round';
      g.strokeStyle = '#55565c';
      g.lineWidth = faixa * 2;
      caminho(0); g.closePath(); g.stroke();
      // Bordas brancas.
      g.strokeStyle = '#f4f4f4';
      g.lineWidth = Math.max(2, faixa * 0.06);
      caminho(faixa * 0.97); g.closePath(); g.stroke();
      caminho(-faixa * 0.97); g.closePath(); g.stroke();
      // Risca do meio, aos bocadinhos.
      g.setLineDash([faixa * 0.4, faixa * 0.35]);
      g.strokeStyle = 'rgba(255,255,255,0.75)';
      g.lineWidth = Math.max(2, faixa * 0.05);
      caminho(0); g.closePath(); g.stroke();
      g.setLineDash([]);
      desenharMeta();
      desenharLago();
      // Fumo das derrapagens.
      for (const f of fumo) {
        g.fillStyle = `rgba(230,230,230,${Math.max(0, f.vida) * 0.7})`;
        g.beginPath(); g.arc(f.x, f.y, faixa * (0.25 + (1 - f.vida) * 0.5), 0, Math.PI * 2); g.fill();
      }
      // Os carros (o que vai à frente fica por cima).
      const ordem = quemVaiAFrente(carros) === 0 ? [1, 0] : [0, 1];
      for (const i of ordem) desenharCarro(i);
      if (estado === 'aula') desenharAula();
      if (luzes > 0) desenharSemaforo();
    }

    function desenharArvores() {
      const { R, faixa } = geo;
      // Árvores nos cantos de fora da pista (sempre nos mesmos sítios).
      const r = Math.min(L, A) * 0.045;
      const fora = R + faixa * 1.6 + r;
      for (const t of [0.07, 0.43, 0.57, 0.93]) {
        const p = pontoDaPista(t, fora, geo);
        if (p.x < r || p.y < r || p.x > L - r || p.y > A - r) continue;
        g.fillStyle = 'rgba(0,0,0,0.15)';
        g.beginPath(); g.arc(p.x + r * 0.15, p.y + r * 0.2, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2e8b3a';
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#4fb257';
        g.beginPath(); g.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.45, 0, Math.PI * 2); g.fill();
      }
    }

    function desenharMeta() {
      // Linha da partida aos quadradinhos, de lado a lado da pista.
      const { faixa } = geo;
      const p = pontoDaPista(0, 0, geo);
      const a = p.ang;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(a);
      const q = faixa / 4;
      for (let col = 0; col < 2; col++) {
        for (let lin = 0; lin < 8; lin++) {
          g.fillStyle = (col + lin) % 2 ? '#111' : '#fff';
          g.fillRect(-q + col * q, -faixa + lin * q, q, q);
        }
      }
      g.restore();
    }

    // O que está no meio da pista: um lago com uma ilha, uma palmeira e patos.
    function desenharLago() {
      const { cx, cy, R, S, faixa, dePe } = geo;
      const rx0 = S + (R - faixa) * 0.8;
      const ry0 = (R - faixa) * 0.72;
      const rx = dePe ? ry0 : rx0;
      const ry = dePe ? rx0 : ry0;
      g.fillStyle = '#e8d9a0'; // areia à volta
      g.beginPath(); g.ellipse(cx, cy, rx + faixa * 0.25, ry + faixa * 0.25, 0, 0, Math.PI * 2); g.fill();
      const agua = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
      agua.addColorStop(0, '#5ec8f2');
      agua.addColorStop(1, '#2d8fd1');
      g.fillStyle = agua;
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      // Ondinhas.
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = Math.max(1.5, faixa * 0.05);
      const onda = Math.min(rx, ry) * 0.18;
      const sitios = [[-0.55, -0.35], [0.5, 0.4], [-0.35, 0.5], [0.6, -0.4]];
      for (const [ox, oy] of sitios) {
        const x = cx + ox * rx; const y = cy + oy * ry;
        g.beginPath(); g.arc(x, y, onda, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
      // Ilha com palmeira.
      const ri = Math.min(rx, ry) * 0.38;
      g.fillStyle = '#f0dc94';
      g.beginPath(); g.ellipse(cx, cy, ri * 1.25, ri, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a5a2b';
      g.lineWidth = ri * 0.16;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - ri * 0.1, cy + ri * 0.45); g.quadraticCurveTo(cx + ri * 0.25, cy, cx + ri * 0.05, cy - ri * 0.55); g.stroke();
      g.fillStyle = '#2f9e44';
      const topo = { x: cx + ri * 0.05, y: cy - ri * 0.55 };
      for (let k = 0; k < 5; k++) {
        const ang = -Math.PI / 2 + (k - 2) * 0.75;
        g.beginPath();
        g.ellipse(topo.x + Math.cos(ang) * ri * 0.4, topo.y + Math.sin(ang) * ri * 0.4, ri * 0.48, ri * 0.15, ang, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#7b4a1e';
      g.beginPath(); g.arc(topo.x, topo.y + ri * 0.05, ri * 0.09, 0, Math.PI * 2); g.fill();
      // Dois patos a nadar devagarinho.
      const tempo = performance.now() / 4000;
      for (let k = 0; k < 2; k++) {
        const a = tempo + k * Math.PI;
        const px = cx + Math.cos(a) * rx * 0.68;
        const py = cy + Math.sin(a) * ry * 0.68;
        desenharPato(px, py, Math.min(rx, ry) * 0.13, Math.cos(a + Math.PI / 2) < 0 ? -1 : 1);
      }
    }

    function desenharPato(x, y, s, lado) {
      g.fillStyle = '#ffd43b';
      g.beginPath(); g.ellipse(x, y, s, s * 0.6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + lado * s * 0.7, y - s * 0.55, s * 0.42, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f76707';
      g.beginPath(); g.ellipse(x + lado * s * 1.15, y - s * 0.5, s * 0.25, s * 0.1, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#222';
      g.beginPath(); g.arc(x + lado * s * 0.8, y - s * 0.65, s * 0.08, 0, Math.PI * 2); g.fill();
    }

    function desenharCarro(i) {
      const c = carros[i];
      const cor = CARROS[i];
      const { faixa } = geo;
      // O centro do carro fica meio carro atrás de `t`: assim o nariz toca na linha da meta.
      const per = 4 * geo.S + 2 * Math.PI * geo.R;
      const p = posicao(c.t - (faixa * 0.65) / per, i, geo);
      const comp = faixa * 1.25;
      const larg = faixa * 0.62;
      let ang = p.ang;
      if (c.piao > 0) ang += (1 - c.piao / 1.4) * Math.PI * 3; // pião
      let tremer = 0;
      if (c.aviso > 0.25 && estado === 'corrida') tremer = Math.sin(performance.now() / 25) * larg * 0.08 * c.aviso;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(ang);
      g.translate(0, tremer);
      // Sombra.
      g.fillStyle = 'rgba(0,0,0,0.25)';
      redondo(-comp / 2 + 3, -larg / 2 + 4, comp, larg, larg * 0.3); g.fill();
      // Rodas.
      g.fillStyle = '#111';
      for (const [rx, ry] of [[0.28, -0.56], [0.28, 0.4], [-0.38, -0.58], [-0.38, 0.42]]) {
        redondo(rx * comp - comp * 0.1, ry * larg, comp * 0.22, larg * 0.18, 2); g.fill();
      }
      // Corpo.
      g.fillStyle = cor.corpo;
      redondo(-comp / 2, -larg / 2, comp, larg, larg * 0.35); g.fill();
      g.strokeStyle = cor.escuro;
      g.lineWidth = Math.max(1.5, larg * 0.06);
      g.stroke();
      // Risca ao comprido.
      g.fillStyle = cor.risca;
      g.fillRect(-comp / 2 + comp * 0.04, -larg * 0.08, comp * 0.92, larg * 0.16);
      // Vidro da frente e de trás.
      g.fillStyle = '#9ad8ff';
      redondo(comp * 0.08, -larg * 0.34, comp * 0.18, larg * 0.68, larg * 0.12); g.fill();
      g.fillStyle = '#6fb6e0';
      redondo(-comp * 0.3, -larg * 0.3, comp * 0.12, larg * 0.6, larg * 0.1); g.fill();
      // Faróis.
      g.fillStyle = '#fff6a8';
      g.beginPath(); g.arc(comp * 0.46, -larg * 0.3, larg * 0.09, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(comp * 0.46, larg * 0.3, larg * 0.09, 0, Math.PI * 2); g.fill();
      g.restore();
      // Aviso de que vai derrapar.
      if (c.aviso > 0.2 && estado === 'corrida') {
        g.font = `900 ${Math.round(faixa * 0.8)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#ffd43b';
        g.strokeStyle = '#7a1d00';
        g.lineWidth = 3;
        g.strokeText('!', p.x, p.y - faixa * 0.9);
        g.fillText('!', p.x, p.y - faixa * 0.9);
      }
      if (c.piao > 0) {
        g.font = `${Math.round(faixa * 0.7)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('💫', p.x, p.y - faixa * 0.9);
      }
    }

    function redondo(x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }

    function desenharAula() {
      // Mostra a curva que vem aí e uma mão a largar o botão.
      const { faixa } = geo;
      const i = humano[0] && humano[1] ? quemVaiAFrente(carros) === 1 ? 1 : 0 : (humano[0] ? 0 : 1);
      const t = carros[i].t + faltaParaCurva(carros[i].t) + 0.04;
      const p = pontoDaPista(t, 0, geo);
      const pulsa = 1 + Math.sin(performance.now() / 160) * 0.12;
      g.strokeStyle = '#ffd43b';
      g.lineWidth = faixa * 0.18;
      g.beginPath(); g.arc(p.x, p.y, faixa * 1.3 * pulsa, 0, Math.PI * 2); g.stroke();
      g.font = `900 ${Math.round(faixa * 1.1)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffd43b';
      g.strokeStyle = '#7a1d00';
      g.lineWidth = 4;
      g.strokeText('!', p.x, p.y);
      g.fillText('!', p.x, p.y);
      // Cartão no meio.
      const { cx, cy } = geo;
      const w = Math.min(L * 0.5, 360); const h = faixa * 2.6;
      g.fillStyle = 'rgba(255,255,255,0.93)';
      redondo(cx - w / 2, cy - h / 2, w, h, 18); g.fill();
      g.font = `${Math.round(h * 0.42)}px system-ui, sans-serif`;
      const sobe = Math.sin(performance.now() / 300) * h * 0.08;
      g.fillText('👆', cx - w * 0.25, cy - sobe);
      g.font = `900 ${Math.round(h * 0.2)}px system-ui, sans-serif`;
      g.fillStyle = '#3b2a55';
      g.fillText('Curva:', cx + w * 0.12, cy - h * 0.15);
      g.fillText('larga!', cx + w * 0.12, cy + h * 0.17);
    }

    function desenharSemaforo() {
      // Deitado no meio do lago, com as 3 luzes lado a lado.
      const { cx, cy, R, faixa } = geo;
      const s = (R - faixa) * 0.2;
      const w = s * 6.6; const h = s * 2.4;
      g.fillStyle = '#222';
      redondo(cx - w / 2, cy - h / 2, w, h, s * 0.6); g.fill();
      for (let k = 0; k < 3; k++) {
        const x = cx - w / 2 + s * 1.15 + k * s * 2.15;
        let cor = '#444';
        if (luzes === 4) cor = '#40c057';
        else if (luzes > k) cor = '#fa5252';
        g.fillStyle = cor;
        g.beginPath(); g.arc(x, cy, s * 0.85, 0, Math.PI * 2); g.fill();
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
    novaCorrida();
    raf = requestAnimationFrame(frame);
  }

  setup();
  return () => { alive = false; limparJogo(); clearTimers(); sound.stopSpeaking(); };
}
