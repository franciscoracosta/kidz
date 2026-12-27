import {
  JOGADORES, NIVEIS, NIVEL_DOIS, nivel as nivelPorNumero, novoJogo, recomecar, passo, chutar, passar, acabou,
  LARG, COMP, POSTE_E, POSTE_D, ZONA_GR,
} from './logic.js';
import { desenharMenino, desenharBola, redondo } from './desenhos.js';

const GUARDAR_FEITOS = 'kidz-futebol-feitos';
const ALTURA = 3; // altura dos meninos no desenho, em metros (maiores do que a realidade, para se verem bem)

function lerFeitos() {
  try { return new Set(JSON.parse(localStorage.getItem(GUARDAR_FEITOS) || '[]')); } catch { return new Set(); }
}
function guardarFeitos(s) {
  try { localStorage.setItem(GUARDAR_FEITOS, JSON.stringify([...s])); } catch { /* sem armazenamento */ }
}

export function mount(root, { sound, celebrate, el }) {
  let alive = true;
  let limparJogo = () => {};
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  const feitos = lerFeitos();
  let ensinouCorrer = false;
  let ensinouChuta = false;
  let ensinouPasse = false;

  function voltar(fn) {
    return el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); fn(); } }, '⬅️ Voltar');
  }

  /** Um menino pequenino num canvas, para os ecrãs de escolha. */
  function retrato(id, larg = 96, alt = 120, extra = {}) {
    const c = el('canvas', { class: 'fb-retrato', width: larg * 2, height: alt * 2, 'aria-hidden': 'true' });
    c.style.width = `${larg}px`;
    c.style.height = `${alt}px`;
    const g = c.getContext('2d');
    g.scale(2, 2);
    desenharMenino(g, larg / 2, alt - 8, alt - 16, JOGADORES[id], extra);
    return c;
  }

  function bolaPequena(tam = 54) {
    const c = el('canvas', { class: 'fb-bola-intro', width: tam * 2, height: tam * 2, 'aria-hidden': 'true' });
    c.style.width = `${tam}px`;
    c.style.height = `${tam}px`;
    const g = c.getContext('2d');
    g.scale(2, 2);
    desenharBola(g, tam / 2, tam / 2 - 4, tam * 0.36, 0.3);
    return c;
  }

  const comNome = (id, extra) => el('span', { class: 'fb-quem' }, retrato(id, 96, 120, extra), el('span', { class: 'fb-quem-nome' }, JOGADORES[id].nome));

  // ---------- Ecrãs de escolha ----------

  function setup() {
    limparJogo();
    clearTimers();
    sound.stopSpeaking();
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Futebol'),
        el('div', { class: 'fb-intro' },
          comNome('sal', { corre: true, fase: 1 }), bolaPequena(), comNome('man'), comNome('gr', { abertos: true })),
        el('p', { class: 'setup-hint' }, 'O Salvador corre para onde tocas. O Manel passa a bola. O Sassá é o guarda-redes: marca golo!'),
        el('h2', { class: 'setup-question' }, 'Como queres jogar?'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: () => { sound.play('tap'); escolherNivel(); } },
            el('span', { class: 'big-emoji' }, '⚽'), 'Sozinho'),
          el('button', { class: 'big-btn', onclick: () => { sound.play('tap'); jogar(NIVEL_DOIS); } },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
        ),
      ),
    );
    sound.speak('Futebol! O Salvador corre, o Manel passa a bola e o Sassá é o guarda-redes. Marca golos!');
  }

  function escolherNivel() {
    const proximo = NIVEIS.find((v) => !feitos.has(v.n))?.n ?? 1;
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Futebol'),
        el('h2', { class: 'setup-question' }, 'Que jogo?'),
        el('div', { class: 'fb-grelha' },
          NIVEIS.map((v) => el('button', {
            class: `fb-nivel${feitos.has(v.n) ? ' feito' : ''}${v.n === proximo ? ' proximo' : ''}`,
            'aria-label': `Nível ${v.n}: ${v.nome}`,
            onclick: () => { sound.play('tap'); jogar(v); },
          },
          el('span', { class: 'fb-nivel-emoji' }, v.emoji),
          el('span', { class: 'fb-nivel-nome' }, `${v.n}. ${v.nome}`),
          el('span', { class: 'fb-nivel-golos' }, '⚽'.repeat(v.golos)),
          feitos.has(v.n) ? el('span', { class: 'fb-nivel-estrela' }, '⭐') : null))),
        voltar(setup),
      ),
    );
    sound.speak('Escolhe o jogo. No primeiro, o Sassá está a dormir!');
  }

  // ---------- O jogo ----------

  function jogar(niv) {
    limparJogo();
    clearTimers();
    sound.stopSpeaking();
    const dois = !!niv.dois;
    const j = novoJogo(niv);

    const message = el('p', { class: 'message fb-msg', 'aria-live': 'polite' });
    const canvas = el('canvas', { class: 'fb-campo', 'aria-label': 'O campo de futebol, visto de cima' });
    const wrap = el('div', { class: 'board-wrap fb-wrap' }, canvas);

    function botao(tipo) {
      const b = el('button', { class: `fb-btn fb-${tipo}`, 'aria-label': tipo === 'chuta' ? 'Chutar para a baliza' : 'Passar ao Manel' },
        el('span', { class: 'fb-btn-icone' }, tipo === 'chuta' ? '⚽' : '👉'),
        el('span', { class: 'fb-btn-txt' }, tipo === 'chuta' ? 'Chuta!' : 'Passa ao Manel'));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.classList.add('carregado');
        if (tipo === 'chuta') carregaChuta(); else carregaPasse();
      });
      const solta = () => b.classList.remove('carregado');
      b.addEventListener('pointerup', solta);
      b.addEventListener('pointercancel', solta);
      b.addEventListener('pointerleave', solta);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      return b;
    }
    const btnChuta = botao('chuta');
    const btnPassa = botao('passa');
    btnChuta.hidden = !dois && !ensinouChuta;
    btnPassa.hidden = !niv.passe || (!dois && !ensinouPasse);

    const proxBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); jogar(nivelPorNumero(niv.n + 1)); } }, 'Próximo ➡️');
    const againBtn = el('button', { class: 'pill-btn', hidden: true, onclick: () => { sound.play('tap'); jogar(niv); } }, '🔄 Outra vez');
    const nivelBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); if (dois) setup(); else escolherNivel(); } }, dois ? '⚙️ Mudar modo' : `${niv.emoji} Mudar jogo`);
    const acoes = el('div', { class: 'fb-acoes' }, proxBtn, againBtn, nivelBtn);
    const comandos = el('div', { class: 'fb-comandos' },
      el('div', { class: 'fb-lado' }, btnPassa), acoes, el('div', { class: 'fb-lado' }, btnChuta));

    root.replaceChildren(el('div', { class: 'play fb' }, message, wrap, comandos));

    const g = canvas.getContext('2d');
    let L = 0; let A = 0;
    let estado = 'jogo'; // jogo | aula | pausa | fim
    let aula = null; // 'chuta' | 'passa'
    let letreiro = '';
    let festa = null; // quem festeja um golo
    let raf = 0;
    let ultimo = 0;
    let relogio = 0;
    let falouSemBola = 0;
    let passesDoManel = 0;

    // ----- Câmara: de pé a baliza fica em cima; deitado fica à direita -----
    const X0 = -1; const X1 = LARG + 1; const Y0 = -2.2; const Y1 = COMP + 0.6;
    let cam = { deitado: false, s: 1, ox: 0, oy: 0 };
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
      const deitado = L > A * 1.1;
      const lx = deitado ? Y1 - Y0 : X1 - X0;
      const ly = deitado ? X1 - X0 : Y1 - Y0;
      const s = Math.min(L / lx, A / ly);
      cam = { deitado, s, ox: (L - lx * s) / 2, oy: (A - ly * s) / 2 };
      desenhar();
    }
    const ro = new ResizeObserver(medir);
    ro.observe(wrap);

    /** Metros do campo → píxeis do ecrã. */
    function P(x, y) {
      const { s, ox, oy } = cam;
      return cam.deitado ? { X: ox + (Y1 - y) * s, Y: oy + (x - X0) * s } : { X: ox + (x - X0) * s, Y: oy + (y - Y0) * s };
    }
    /** Píxeis do ecrã → metros do campo. */
    function M(X, Y) {
      const { s, ox, oy } = cam;
      return cam.deitado ? { x: (Y - oy) / s + X0, y: Y1 - (X - ox) / s } : { x: (X - ox) / s + X0, y: (Y - oy) / s + Y0 };
    }

    // ----- Toques no campo -----
    const dedos = new Map(); // pointerId → 'sal' | 'gr'
    function noCampo(e) {
      const r = canvas.getBoundingClientRect();
      return M(e.clientX - r.left, e.clientY - r.top);
    }
    let pendente = null; // toque durante a festa do golo: o Salvador corre para lá quando a jogada recomeça
    function apontar(quem, m) {
      if (estado === 'pausa') { if (quem === 'sal') pendente = m; return; }
      if (quem === 'gr') j.alvoGr = m;
      else {
        j.alvo = m;
        if (!ensinouCorrer) { ensinouCorrer = true; }
      }
    }
    const pd = (e) => {
      e.preventDefault();
      if (estado === 'fim') return;
      const m = noCampo(e);
      const quem = dois && m.y < ZONA_GR ? 'gr' : 'sal';
      dedos.set(e.pointerId, quem);
      canvas.setPointerCapture?.(e.pointerId);
      apontar(quem, m);
    };
    const pm = (e) => {
      const quem = dedos.get(e.pointerId);
      if (!quem || estado === 'fim') return;
      apontar(quem, noCampo(e));
    };
    const pu = (e) => { dedos.delete(e.pointerId); };
    canvas.addEventListener('pointerdown', pd);
    canvas.addEventListener('pointermove', pm);
    canvas.addEventListener('pointerup', pu);
    canvas.addEventListener('pointercancel', pu);

    const kd = (e) => {
      const passos = { ArrowUp: [0, -2], ArrowDown: [0, 2], ArrowLeft: [-2, 0], ArrowRight: [2, 0] }[e.key];
      if (passos) {
        e.preventDefault();
        // Deitado, a baliza está à direita: as setas seguem o ecrã.
        const [dx, dy] = cam.deitado ? [passos[1], -passos[0]] : passos;
        apontar('sal', { x: j.sal.x + dx, y: j.sal.y + dy });
      } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!btnChuta.hidden) carregaChuta(); } else if (e.key === 'p' || e.key === 'P') { if (!btnPassa.hidden) carregaPasse(); }
    };
    window.addEventListener('keydown', kd);

    // ----- Botões -----
    function carregaChuta() {
      if (estado === 'aula') {
        if (!chutar(j)) return;
        acabarAula();
        ensinouChuta = true;
        btnChuta.classList.remove('fb-mao', 'pulse');
        message.textContent = '⚽ Boa! Quando tiveres a bola, chuta!';
        return;
      }
      if (estado !== 'jogo') return;
      if (chutar(j)) { sound.play('tap'); return; }
      semBola();
    }
    function carregaPasse() {
      if (estado === 'aula') {
        if (aula !== 'passa' || !passar(j)) return;
        acabarAula();
        ensinouPasse = true;
        btnPassa.classList.remove('fb-mao', 'pulse');
        message.textContent = '👉 Boa! O Manel vai chutar!';
        return;
      }
      if (estado !== 'jogo') return;
      if (passar(j)) { sound.play('tap'); message.textContent = '👉 Passaste ao Manel!'; return; }
      semBola();
    }
    function semBola() {
      if (relogio - falouSemBola < 4000) return;
      falouSemBola = relogio;
      const txt = j.bola.dono === 'man' ? 'Espera, o Manel tem a bola!' : 'Primeiro vai buscar a bola!';
      message.textContent = `⚽ ${txt}`;
      sound.speak(txt);
    }
    function acabarAula() {
      sound.play('tap');
      aula = null;
      estado = 'jogo';
      ultimo = 0;
    }

    // ----- O que acontece no jogo -----
    function contagem() {
      if (dois) return `Salvador ${j.golos} · Sassá ${j.defesas}`;
      return `${'⚽'.repeat(j.golos)}${'○'.repeat(Math.max(0, niv.golos - j.golos))}`;
    }

    function inicio() {
      let frase;
      if (dois) {
        frase = 'Um mexe o Salvador e o outro mexe o Sassá, tocando perto da baliza. Ganha quem chegar a 5: golos do Salvador ou defesas do Sassá!';
        message.textContent = '👫 Um mexe o Salvador, o outro mexe o Sassá (toca perto da baliza).';
      } else if (niv.n === 1) {
        frase = 'O Sassá está a dormir! Toca na relva e o Salvador corre para lá. Vai buscar a bola!';
        message.textContent = '😴 O Sassá está a dormir! Toca na relva para o Salvador correr até à bola.';
      } else if (niv.manel && !niv.passe) {
        frase = 'O Manel vai passar-te a bola. Corre para ela e chuta!';
        message.textContent = '🤝 O Manel passa-te a bola. Corre para ela e chuta!';
      } else if (niv.n === 4) {
        frase = 'O Manel vai correr para o outro lado. Se o Sassá vier para o teu lado, passa ao Manel!';
        message.textContent = '👉 Se o Sassá vier para o teu lado, passa ao Manel!';
      } else {
        frase = `Marca ${niv.golos} golos ao Sassá!`;
        message.textContent = `${niv.emoji} Marca ${niv.golos} golos ao Sassá!`;
      }
      sound.speak(frase);
    }

    function trataEventos(evs) {
      for (const ev of evs) {
        if (ev === 'apanhou') {
          if (!dois && !ensinouChuta) {
            estado = 'aula'; aula = 'chuta';
            btnChuta.hidden = false;
            btnChuta.classList.add('fb-mao', 'pulse');
            message.textContent = '⚽ Tens a bola! Agora toca em Chuta!';
            sound.speak('Tens a bola! Agora toca no botão Chuta!');
            return;
          }
          if (!dois && niv.passe && !ensinouPasse && j.manelApoio) {
            estado = 'aula'; aula = 'passa';
            btnPassa.hidden = false;
            btnPassa.classList.add('fb-mao', 'pulse');
            message.textContent = '👉 O Manel está sozinho! Toca em Passa ao Manel.';
            sound.speak('Olha, o Manel está sozinho do outro lado! Toca em Passa ao Manel, e ele chuta.');
            return;
          }
          sound.play('p1');
          message.textContent = niv.passe ? '⚽ Chuta, ou passa ao Manel!' : '⚽ Chuta!';
        } else if (ev === 'manelPassou') {
          passesDoManel++;
          message.textContent = '🤝 O Manel passa-te a bola. Corre!';
          if (passesDoManel <= 2) sound.speak('O Manel passa-te a bola! Corre para ela!');
        } else if (ev === 'manelRecebeu') {
          message.textContent = '🙌 O Manel tem a bola. Vai chutar!';
        } else if (ev === 'golo') {
          golo();
          return;
        } else if (ev === 'defesa') {
          defesa();
          return;
        }
      }
    }

    function golo() {
      estado = 'pausa';
      const quem = j.bola.ultimo === 'man' ? 'man' : 'sal';
      festa = quem;
      letreiro = 'GOLO!';
      sound.play('win');
      const txt = `Golo do ${JOGADORES[quem].nome}!`;
      message.textContent = `🥅 ${txt} ${contagem()}`;
      sound.speak(`Golo! ${txt}`);
      later(depoisDaJogada, 2300);
    }

    function defesa() {
      estado = 'pausa';
      festa = 'gr';
      letreiro = dois ? 'DEFESA!' : '';
      sound.play(dois ? 'p2' : 'oops');
      let txt = 'Defendeu o Sassá!';
      let dica = '';
      if (!dois && (j.distRemate || 0) > 11) dica = ' Chega mais perto da baliza antes de chutar.';
      else if (!dois && niv.passe && Math.random() < 0.5) dica = ' Experimenta passar ao Manel.';
      if (dois) txt = 'Defesa do Sassá!';
      message.textContent = `🧤 ${txt}${dica} ${contagem()}`;
      sound.speak(txt + dica);
      later(depoisDaJogada, dica ? 3200 : 2400);
    }

    function depoisDaJogada() {
      festa = null;
      letreiro = '';
      if (acabou(j)) { fim(); return; }
      recomecar(j);
      if (pendente) { j.alvo = pendente; pendente = null; }
      estado = 'jogo';
      ultimo = 0;
      message.textContent = dois ? `👫 ${contagem()}` : `${niv.emoji} ${contagem()}`;
    }

    function fim() {
      estado = 'fim';
      againBtn.hidden = false;
      let txt;
      if (dois) {
        const ganhouSal = j.golos >= niv.golos;
        festa = ganhouSal ? 'sal' : 'gr';
        txt = ganhouSal ? `O Salvador ganhou! ${j.golos} golos!` : `O Sassá ganhou! ${j.defesas} defesas!`;
        againBtn.classList.add('primary');
      } else {
        festa = 'sal';
        txt = `Ganhaste! Marcaste ${j.golos} golos ao Sassá!`;
        feitos.add(niv.n);
        guardarFeitos(feitos);
        const haProximo = niv.n < NIVEIS.length;
        proxBtn.hidden = !haProximo;
        if (haProximo) proxBtn.classList.add('pulse'); else againBtn.classList.add('primary');
      }
      letreiro = '🏆';
      message.textContent = `🏆 ${txt}`;
      sound.play('win');
      sound.speak(txt);
      celebrate();
    }

    function frame(agora) {
      if (!alive) return;
      const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
      ultimo = agora;
      relogio = agora;
      if (estado === 'jogo' && dt > 0) trataEventos(passo(j, dt));
      if (festa && dt > 0) j[festa].fase += dt * 6;
      desenhar();
      raf = requestAnimationFrame(frame);
    }

    // ---------- Desenhar ----------

    function rect(x0, y0, x1, y1) {
      const a = P(x0, y0); const b = P(x1, y1);
      return [Math.min(a.X, b.X), Math.min(a.Y, b.Y), Math.abs(b.X - a.X), Math.abs(b.Y - a.Y)];
    }

    function desenhar() {
      if (!L) return;
      const { s } = cam;
      const bolaP = P(j.bola.x, j.bola.y);
      const rBola = Math.max(7, s * 0.42);
      const fora = j.bola.y < 0;
      g.fillStyle = '#2b8a3e';
      g.fillRect(0, 0, L, A);
      // Relva às riscas.
      for (let k = 0; k < 10; k++) {
        g.fillStyle = k % 2 ? '#40c057' : '#51cf66';
        g.fillRect(...rect(-1, (k * COMP) / 10, LARG + 1, ((k + 1) * COMP) / 10 + 0.02));
      }
      // Linhas brancas.
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = Math.max(2, s * 0.12);
      g.strokeRect(...rect(0, 0, LARG, COMP));
      g.strokeRect(...rect(4, 0, 16, 8));
      g.strokeRect(...rect(6, 0, 14, 3));
      const pen = P(10, 6);
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(pen.X, pen.Y, Math.max(2, s * 0.15), 0, Math.PI * 2); g.fill();
      g.save();
      g.beginPath(); g.rect(...rect(0, 0, LARG, COMP)); g.clip();
      const meio = P(10, COMP);
      g.beginPath(); g.arc(meio.X, meio.Y, 4 * s, 0, Math.PI * 2); g.stroke();
      g.restore();
      // A dois: a zona do Sassá.
      if (dois) {
        g.save();
        g.setLineDash([s * 0.5, s * 0.4]);
        g.strokeStyle = 'rgba(252,196,25,0.9)';
        g.lineWidth = Math.max(2, s * 0.1);
        const a = P(0, ZONA_GR); const b = P(LARG, ZONA_GR);
        g.beginPath(); g.moveTo(a.X, a.Y); g.lineTo(b.X, b.Y); g.stroke();
        g.restore();
      }
      desenharBaliza();

      // Para onde o Salvador vai.
      if (j.alvo && j.sal.corre) {
        const p = P(Math.max(0.5, Math.min(LARG - 0.5, j.alvo.x)), Math.max(1.2, Math.min(COMP - 0.5, j.alvo.y)));
        g.strokeStyle = 'rgba(255,255,255,0.8)';
        g.lineWidth = Math.max(2, s * 0.1);
        g.beginPath(); g.arc(p.X, p.Y, s * 0.5, 0, Math.PI * 2); g.stroke();
      }
      // Sítio para onde o Manel vai, quando é preciso passar-lhe a bola.
      if (estado === 'aula' && aula === 'passa') {
        const p = P(j.man.x, j.man.y);
        const pulsa = 1 + Math.sin(relogio / 150) * 0.15;
        g.strokeStyle = '#ffd43b';
        g.lineWidth = Math.max(3, s * 0.15);
        g.beginPath(); g.ellipse(p.X, p.Y, s * 1.2 * pulsa, s * 0.5 * pulsa, 0, 0, Math.PI * 2); g.stroke();
      }

      // Os três meninos e a bola, de trás para a frente.
      const h = ALTURA * s;
      const gente = ['gr', 'man', 'sal'].map((id) => ({ id, p: P(j[id].x, j[id].y) })).sort((a, b) => a.p.Y - b.p.Y);
      const dono = j.bola.dono;
      const bolaSolta = !dono;
      let desenhouBola = false;
      for (const q of gente) {
        if (bolaSolta && !desenhouBola && !fora && bolaP.Y < q.p.Y) { desenharBola(g, bolaP.X, bolaP.Y, rBola, j.bola.roda); desenhouBola = true; }
        const m = j[q.id];
        const quem = JOGADORES[q.id];
        const dirEcra = cam.deitado ? 1 : m.dir;
        desenharMenino(g, q.p.X, q.p.Y, h, quem, {
          fase: m.fase,
          corre: m.corre && festa !== q.id,
          festa: festa === q.id || (festa === 'man' && q.id === 'sal') || (festa === 'sal' && q.id === 'man'),
          abertos: q.id === 'gr' && dono !== 'gr' && festa !== 'gr',
          dorme: q.id === 'gr' && niv.dorme,
          dir: dirEcra,
        });
        if (q.id === 'gr' && niv.dorme) zzz(q.p, h);
        nome(q.p, h, quem.nome, q.id === 'gr' ? '#fcc419' : '#e03131');
        if (dono === q.id) {
          if (q.id === 'gr') desenharBola(g, q.p.X, q.p.Y - h * 0.5, rBola, 0);
          else {
            // A bola junto ao pé, para o lado da baliza.
            const pe = cam.deitado ? { X: q.p.X + h * 0.24, Y: q.p.Y - rBola * 0.2 } : { X: q.p.X + m.dir * h * 0.16, Y: q.p.Y - h * 0.1 };
            desenharBola(g, pe.X, pe.Y, rBola, j.bola.roda);
          }
        }
      }
      if (bolaSolta && !desenhouBola && !fora) desenharBola(g, bolaP.X, bolaP.Y, rBola, j.bola.roda);

      // Mão a mostrar onde tocar, no início do primeiro jogo.
      if (!ensinouCorrer && !dois && estado === 'jogo') {
        const p = P(j.bola.x, j.bola.y + 0.6);
        const sobe = Math.sin(relogio / 220) * s * 0.4;
        g.font = `${Math.round(s * 2)}px system-ui, "Apple Color Emoji", sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText('👆', p.X, p.Y + s * 0.4 + sobe);
      }

      desenharPlacar();
      if (letreiro) desenharLetreiro();
      if (estado === 'aula') desenharAula();

      function desenharBaliza() {
        // Rede.
        const [rx, ry, rw, rh] = rect(POSTE_E, -1.6, POSTE_D, 0);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(rx, ry, rw, rh);
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 1;
        const passo2 = s * 0.4;
        g.beginPath();
        for (let x = rx; x <= rx + rw + 0.5; x += passo2) { g.moveTo(x, ry); g.lineTo(x, ry + rh); }
        for (let y = ry; y <= ry + rh + 0.5; y += passo2) { g.moveTo(rx, y); g.lineTo(rx + rw, y); }
        g.stroke();
        // A bola dentro da baliza, depois de um golo.
        if (fora) desenharBola(g, bolaP.X, bolaP.Y, rBola, j.bola.roda);
        // Postes e trave.
        g.strokeStyle = '#fff';
        g.lineWidth = Math.max(4, s * 0.3);
        g.lineCap = 'round';
        const a = P(POSTE_E, 0); const b = P(POSTE_E, -1.6); const c = P(POSTE_D, -1.6); const d = P(POSTE_D, 0);
        g.beginPath(); g.moveTo(a.X, a.Y); g.lineTo(b.X, b.Y); g.lineTo(c.X, c.Y); g.lineTo(d.X, d.Y); g.stroke();
        g.strokeStyle = '#ced4da';
        g.lineWidth = Math.max(2, s * 0.12);
        g.beginPath(); g.moveTo(a.X, a.Y); g.lineTo(d.X, d.Y); g.stroke();
      }

      function nome(p, hh, txt, cor) {
        const fs = Math.max(11, Math.round(hh * 0.15));
        g.font = `800 ${fs}px system-ui, sans-serif`;
        const w = g.measureText(txt).width + fs * 0.8;
        const y = Math.max(3, p.Y - hh * 1.02 - fs);
        g.fillStyle = 'rgba(255,255,255,0.9)';
        redondo(g, p.X - w / 2, y - fs * 0.15, w, fs * 1.3, fs * 0.6); g.fill();
        g.fillStyle = cor === '#fcc419' ? '#8a6100' : cor;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(txt, p.X, y + fs * 0.02);
      }

      function zzz(p, hh) {
        const t = relogio / 600;
        g.fillStyle = '#fff';
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        for (let k = 0; k < 3; k++) {
          const f = (t + k / 3) % 1;
          g.globalAlpha = 1 - f;
          g.font = `900 ${Math.round(hh * (0.12 + k * 0.03))}px system-ui, sans-serif`;
          g.fillText('z', p.X + hh * (0.3 + f * 0.35), p.Y - hh * (0.75 + f * 0.25));
        }
        g.globalAlpha = 1;
      }
    }

    function desenharPlacar() {
      const txt = contagem();
      g.font = '800 22px system-ui, "Apple Color Emoji", sans-serif';
      const w = g.measureText(txt).width + 24;
      g.fillStyle = 'rgba(255,255,255,0.88)';
      redondo(g, 10, 10, w, 38, 19); g.fill();
      g.fillStyle = '#212529';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(txt, 22, 30);
    }

    function desenharLetreiro() {
      const tam = Math.min(L, A) * 0.17;
      g.font = `900 ${Math.round(tam)}px system-ui, "Apple Color Emoji", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const esc = 1 + Math.sin(relogio / 120) * 0.05;
      g.save();
      g.translate(L / 2, A * 0.3);
      g.scale(esc, esc);
      g.lineWidth = tam * 0.12;
      g.strokeStyle = '#1b1b3a';
      g.fillStyle = '#ffd43b';
      g.strokeText(letreiro, 0, 0);
      g.fillText(letreiro, 0, 0);
      g.restore();
    }

    function desenharAula() {
      const w = Math.min(L * 0.7, 420); const hh = Math.min(A * 0.18, 110);
      const x = L / 2 - w / 2; const y = A * 0.62;
      g.fillStyle = 'rgba(255,255,255,0.94)';
      redondo(g, x, y, w, hh, 18); g.fill();
      const sobe = Math.sin(relogio / 260) * hh * 0.06;
      g.font = `${Math.round(hh * 0.5)}px system-ui, "Apple Color Emoji", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(aula === 'passa' ? '👉' : '⚽', x + w * 0.18, y + hh / 2 - sobe);
      g.font = `900 ${Math.round(hh * 0.26)}px system-ui, sans-serif`;
      g.fillStyle = '#1b1b3a';
      g.fillText(aula === 'passa' ? 'Passa ao Manel!' : 'Chuta!', x + w * 0.6, y + hh / 2);
    }

    limparJogo = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', kd);
      limparJogo = () => {};
    };

    medir();
    inicio();
    raf = requestAnimationFrame(frame);
  }

  setup();
  return () => { alive = false; limparJogo(); clearTimers(); sound.stopSpeaking(); };
}
