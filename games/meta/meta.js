import {
  CORREDORES, NIVEIS, NIVEIS_DOIS, nivel as nivelPorNumero, novoCorredor, toque, saltar, avancar, iaPasso,
  alturaSalto, proximoObstaculo, progresso, camara, projetar, ATRAS, MEIA_PISTA, SALTO_TEMPO,
} from './logic.js';
import { desenharMenino, desenharEnfeite, desenharObstaculo, redondo } from './desenhos.js';

const GUARDAR_FEITOS = 'kidz-meta-feitos';
const GUARDAR_QUEM = 'kidz-meta-quem';

function lerFeitos() {
  try { return new Set(JSON.parse(localStorage.getItem(GUARDAR_FEITOS) || '[]')); } catch { return new Set(); }
}
function guardarFeitos(s) {
  try { localStorage.setItem(GUARDAR_FEITOS, JSON.stringify([...s])); } catch { /* sem armazenamento */ }
}
function lerQuem() {
  try { return localStorage.getItem(GUARDAR_QUEM) === '1' ? 1 : 0; } catch { return 0; }
}

/** "o balão" → "ao balão"; "a bola" → "à bola". */
function aA(nome) {
  return nome.startsWith('o ') ? `ao ${nome.slice(2)}` : `à ${nome.slice(2)}`;
}

const NOME_OBST = { poca: 'uma poça', caixa: 'uma caixa', cone: 'um cone' };

export function mount(root, { sound, celebrate, el }) {
  let alive = true;
  let limparJogo = () => {};
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  let ensinouCorrer = false;
  let ensinouSalto = false;
  let quem = lerQuem();
  const feitos = lerFeitos();

  function voltar(fn) {
    return el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); fn(); } }, '⬅️ Voltar');
  }

  /** Um menino pequenino desenhado num canvas (para os botões). */
  function retrato(i, larg = 110, alt = 130) {
    const c = el('canvas', { class: 'mt-retrato', width: larg * 2, height: alt * 2, 'aria-hidden': 'true' });
    c.style.width = `${larg}px`;
    c.style.height = `${alt}px`;
    const g = c.getContext('2d');
    g.scale(2, 2);
    desenharMenino(g, larg / 2, alt - 6, (alt - 12) / 1.45, CORREDORES[i], { fase: 1.1 });
    return c;
  }

  // ---------- Ecrãs de escolha ----------

  function setup() {
    limparJogo();
    clearTimers();
    sound.stopSpeaking();
    const pick = (mode) => { sound.play('tap'); if (mode === 'so') escolherQuem(); else escolherDois(); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corre até à Meta'),
        el('div', { class: 'mt-intro', 'aria-hidden': 'true' },
          el('span', { class: 'mt-intro-menino' }, retrato(quem, 70, 84)),
          el('span', { class: 'mt-intro-pista' }),
          el('span', { class: 'mt-intro-coisa' }, '🎈')),
        el('p', { class: 'setup-hint' }, 'Uma pista muito grande e, lá ao fundo, uma coisa. Toca no botão muitas vezes para correr até lá!'),
        el('h2', { class: 'setup-question' }, 'Como queres jogar?'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: () => pick('so') },
            el('span', { class: 'big-emoji' }, '🏃'), 'Sozinho'),
          el('button', { class: 'big-btn', onclick: () => pick('dois') },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
        ),
      ),
    );
    sound.speak('Corre até à meta! Lá ao fundo da pista há uma coisa. Toca no botão muitas vezes para correr até lá.');
  }

  function escolherQuem() {
    const pick = (i) => {
      sound.play('tap');
      quem = i;
      try { localStorage.setItem(GUARDAR_QUEM, String(i)); } catch { /* sem armazenamento */ }
      escolherNivel();
    };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corre até à Meta'),
        el('h2', { class: 'setup-question' }, 'Quem vai correr?'),
        el('div', { class: 'choice-row' },
          CORREDORES.map((c, i) => el('button', { class: 'big-btn mt-quem', onclick: () => pick(i) }, retrato(i), `O ${c.nome}`.replace('O Bia', 'A Bia')))),
        voltar(setup),
      ),
    );
    sound.speak('Quem vai correr? O Tó ou a Bia?');
  }

  function escolherNivel() {
    const outro = CORREDORES[1 - quem];
    const proximo = NIVEIS.find((v) => !feitos.has(v.n))?.n ?? 1;
    const grupo = (titulo, ns) => el('div', { class: 'mt-grupo' },
      el('h3', { class: 'mt-grupo-titulo' }, titulo),
      el('div', { class: 'mt-grelha' },
        ns.map((n) => {
          const v = nivelPorNumero(n);
          return el('button', {
            class: `mt-nivel${feitos.has(n) ? ' feito' : ''}${n === proximo ? ' proximo' : ''}`,
            'aria-label': `Nível ${n}: ${v.nome}, ${v.dist} metros`,
            onclick: () => { sound.play('tap'); jogar('so', v); },
          },
          el('span', { class: 'mt-nivel-coisa' }, v.coisa),
          el('span', { class: 'mt-nivel-num' }, String(n)),
          feitos.has(n) ? el('span', { class: 'mt-nivel-estrela' }, '⭐') : null);
        })));
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corre até à Meta'),
        el('h2', { class: 'setup-question' }, 'Até onde vais correr?'),
        el('div', { class: 'mt-grupos' },
          grupo('🏃 Só correr', [1, 2, 3]),
          grupo('🦘 Saltar as poças', [4, 5, 6]),
          grupo(`🏁 Contra ${outro.totos ? 'a' : 'o'} ${outro.nome}`, [7, 8, 9])),
        voltar(escolherQuem),
      ),
    );
    sound.speak(`Escolhe até onde vais correr. Primeiro é só correr, depois há poças para saltar, e no fim corres contra ${outro.totos ? 'a' : 'o'} ${outro.nome}.`);
  }

  function escolherDois() {
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Corre até à Meta'),
        el('div', { class: 'mt-intro', 'aria-hidden': 'true' }, retrato(0, 70, 84), el('span', { class: 'mt-vs' }, 'vs'), retrato(1, 70, 84)),
        el('h2', { class: 'setup-question' }, 'O Tó contra a Bia. Que corrida?'),
        el('div', { class: 'choice-row' },
          NIVEIS_DOIS.map((v) => el('button', { class: `big-btn mt-dois n${v.n}`, onclick: () => { sound.play('tap'); jogar('dois', v); } },
            el('span', { class: 'big-emoji' }, v.coisa), v.titulo,
            el('span', { class: 'mt-metros' }, `${v.dist} metros`)))),
        voltar(setup),
      ),
    );
    sound.speak('O Tó contra a Bia! Cada um tem o seu botão. Escolhe a corrida.');
  }

  // ---------- A corrida ----------

  function jogar(mode, niv) {
    limparJogo();
    clearTimers();
    const dois = mode === 'dois';
    const comSaltos = niv.obstaculos.length > 0;
    // Quem corre: no modo sozinho, o menino escolhido (e o amigo, se houver).
    const gente = dois
      ? [{ quem: 0, humano: true, x: -0.85 }, { quem: 1, humano: true, x: 0.85 }]
      : [{ quem, humano: true, x: niv.rival ? -0.85 : 0 }, ...(niv.rival ? [{ quem: 1 - quem, humano: false, x: 0.85 }] : [])];
    for (const p of gente) { p.c = novoCorredor(); p.toques = 0; }
    const nomeDe = (p) => CORREDORES[p.quem].nome;
    const artigo = (p) => (CORREDORES[p.quem].totos ? 'a' : 'o');

    const message = el('p', { class: 'message mt-msg', 'aria-live': 'polite' });
    const canvas = el('canvas', { class: 'mt-pista', 'aria-label': 'A pista, vista de trás do menino' });
    const wrap = el('div', { class: 'board-wrap mt-wrap' }, canvas);

    function botao(p, tipo) {
      const cor = CORREDORES[p.quem];
      const b = el('button', {
        class: `mt-btn mt-${tipo}`,
        style: tipo === 'corre' ? `background:${cor.camisola}` : '',
        'aria-label': tipo === 'corre' ? `Correr com ${artigo(p)} ${cor.nome}` : `Saltar com ${artigo(p)} ${cor.nome}`,
      },
      el('span', { class: 'mt-btn-icone' }, tipo === 'corre' ? '👟' : '⬆️'),
      el('span', { class: 'mt-btn-txt' }, tipo === 'corre' ? 'Corre!' : 'Salta!'));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.classList.add('carregado');
        if (tipo === 'corre') correr(p); else pular(p);
      });
      const solta = () => b.classList.remove('carregado');
      b.addEventListener('pointerup', solta);
      b.addEventListener('pointercancel', solta);
      b.addEventListener('pointerleave', solta);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      return b;
    }
    for (const p of gente) {
      if (!p.humano) continue;
      p.btnCorre = botao(p, 'corre');
      p.btnSalta = botao(p, 'salta');
      p.btnSalta.hidden = !comSaltos || !ensinouSalto;
    }

    const proxBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); jogar(mode, nivelPorNumero(niv.n + 1)); } }, 'Próximo ➡️');
    const againBtn = el('button', { class: 'pill-btn', hidden: true, onclick: () => { sound.play('tap'); novaCorrida(); } }, '🔄 Outra vez');
    const nivelBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); if (dois) escolherDois(); else escolherNivel(); } }, `${niv.coisa} Mudar corrida`);
    const modeBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⚙️ Mudar modo');
    const acoes = el('div', { class: 'mt-acoes' }, proxBtn, againBtn, nivelBtn, modeBtn);
    const lado = (p, esquerda) => el('div', { class: 'mt-lado' }, ...(esquerda ? [p.btnCorre, p.btnSalta] : [p.btnSalta, p.btnCorre]));
    const comandos = dois
      ? el('div', { class: 'mt-comandos' }, lado(gente[0], true), acoes, lado(gente[1], false))
      : el('div', { class: 'mt-comandos' }, el('div', { class: 'mt-lado' }, gente[0].btnSalta), acoes, el('div', { class: 'mt-lado' }, gente[0].btnCorre));

    root.replaceChildren(el('div', { class: 'play mt' }, message, wrap, comandos));

    const g = canvas.getContext('2d');
    let L = 0; let A = 0;
    let estado = 'contagem'; // contagem | corrida | aula | fim
    let letreiro = ''; // Preparar / Apontar / Já!
    let aula = null; // { p, o } enquanto o jogo está parado a ensinar a saltar
    let primeiroAChegar = null;
    let raf = 0;
    let ultimo = 0;
    let falouTropecar = 0;
    let inicioCorrida = 0;
    let relogio = 0;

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
      desenhar();
    }
    const ro = new ResizeObserver(medir);
    ro.observe(wrap);

    function correr(p) {
      if (estado === 'aula' || estado === 'fim' || !p.humano) return;
      if (estado === 'contagem') return;
      if (toque(p.c)) {
        p.toques++;
        if (p.toques === 6 && !ensinouCorrer) {
          ensinouCorrer = true;
          gente.forEach((q) => q.btnCorre?.classList.remove('mt-mao'));
          if (estado === 'corrida') message.textContent = `🏃 Isso! Corre até ${aA(niv.nome)}!`;
        }
        if (p.toques === 3) p.btnCorre.classList.remove('mt-mao');
      }
    }

    function pular(p) {
      if (estado === 'aula' && aula && aula.p === p) {
        // Acabou a aula: salta já e o jogo continua.
        // Velocidade para o salto passar mesmo por cima do obstáculo.
        p.c.v = Math.max(p.c.v, (aula.o.pos - p.c.pos) / (SALTO_TEMPO * 0.55));
        saltar(p.c);
        p.btnSalta.classList.remove('mt-mao', 'pulse');
        aula = null;
        ensinouSalto = true;
        estado = 'corrida';
        message.textContent = '🦘 Boa! Quando vires uma poça ou uma caixa, salta!';
        sound.speak('Boa! Salta sempre por cima!');
        return;
      }
      if (estado !== 'corrida') return;
      saltar(p.c);
    }

    const TECLAS = dois
      ? { a: [0, 'corre'], A: [0, 'corre'], q: [0, 'salta'], Q: [0, 'salta'], l: [1, 'corre'], L: [1, 'corre'], p: [1, 'salta'], P: [1, 'salta'] }
      : { ' ': [0, 'corre'], ArrowRight: [0, 'corre'], Enter: [0, 'corre'], ArrowUp: [0, 'salta'] };
    const kd = (e) => {
      const t = TECLAS[e.key];
      if (!t || e.repeat) return;
      e.preventDefault();
      const p = gente[t[0]];
      if (t[1] === 'corre') correr(p); else if (!p.btnSalta.hidden) pular(p);
    };
    window.addEventListener('keydown', kd);

    function novaCorrida() {
      clearTimers();
      for (const p of gente) { p.c = novoCorredor(); p.toques = 0; }
      primeiroAChegar = null;
      aula = null;
      proxBtn.hidden = true;
      againBtn.hidden = true;
      proxBtn.classList.remove('pulse');
      estado = 'contagem';
      letreiro = '';
      message.textContent = `${niv.coisa} Corre até ${aA(niv.nome)}! São ${niv.dist} metros.`;
      let frase = `Corre até ${aA(niv.nome)}!`;
      if (niv.rival) frase += ` ${artigo(gente[1]) === 'a' ? 'A' : 'O'} ${nomeDe(gente[1])} também vai correr. Chega primeiro!`;
      if (dois) frase = `O Tó contra a Bia, até ${aA(niv.nome)}! Cada um toca no seu botão.`;
      sound.speak(frase);
      if (!ensinouCorrer) gente.forEach((p) => p.btnCorre?.classList.add('mt-mao'));
      later(() => { letreiro = 'Preparar...'; sound.play('p2'); sound.speak('Preparar', { rate: 1 }); }, 2600);
      later(() => { letreiro = 'Apontar...'; sound.play('p2'); sound.speak('Apontar', { rate: 1 }); }, 3700);
      later(() => {
        letreiro = 'Já!';
        estado = 'corrida';
        inicioCorrida = performance.now();
        sound.play('p1');
        sound.speak('Já!', { rate: 1.1 });
        message.textContent = ensinouCorrer ? '🏃 Já! Corre!' : '👟 Toca no botão muitas vezes para correr!';
        later(() => { if (letreiro === 'Já!') letreiro = ''; }, 1000);
        later(lembrarCorrer, 3000);
      }, 4800);
    }

    // Se a criança ainda não tocou, lembra como se corre.
    function lembrarCorrer() {
      if (estado !== 'corrida') return;
      const parados = gente.filter((p) => p.humano && p.toques < 2);
      if (!parados.length) return;
      parados.forEach((p) => p.btnCorre.classList.add('mt-mao'));
      message.textContent = '👟 Toca no botão Corre muitas vezes, depressa!';
      sound.speak('Toca no botão muitas vezes, depressa, para correr!');
    }

    // A primeira vez que alguém chega perto de um obstáculo, o jogo pára e ensina a saltar.
    function talvezEnsinar() {
      if (!comSaltos || ensinouSalto) return;
      for (const p of gente) {
        if (!p.humano || p.c.tropeca > 0) continue;
        const o = proximoObstaculo(p.c, niv.obstaculos);
        if (!o || o.pos - p.c.pos > 2.2) continue;
        estado = 'aula';
        aula = { p, o };
        for (const q of gente) if (q.humano) q.btnSalta.hidden = false;
        p.btnSalta.classList.add('mt-mao', 'pulse');
        const quemTxt = dois ? `${artigo(p) === 'a' ? 'Bia' : 'Tó'}, ` : '';
        message.textContent = `⚠️ ${quemTxt}Olha, ${NOME_OBST[o.tipo]}! Toca em Salta!`;
        sound.speak(`${quemTxt}Olha, ${NOME_OBST[o.tipo]}! Toca no botão de saltar, para saltar por cima.`);
        return;
      }
    }

    function aconteceu(p, ev) {
      if (!ev) return;
      if (ev === 'tropecou') {
        if (!p.humano) return;
        sound.play('oops');
        message.textContent = `💫 Ups! ${dois ? `${artigo(p) === 'a' ? 'A' : 'O'} ${nomeDe(p)} tropeçou. ` : ''}Salta por cima com o botão Salta!`;
        if (relogio - falouTropecar > 7000) {
          falouTropecar = relogio;
          sound.speak('Ups! Tropeçou. Toca em salta antes de chegar lá.');
        }
      } else if (ev === 'chegou') {
        if (!primeiroAChegar) primeiroAChegar = p;
        if (dois) { acabar(p); return; }
        if (p.humano) acabar(p);
        else {
          sound.play('oops');
          message.textContent = `${artigo(p) === 'a' ? 'A' : 'O'} ${nomeDe(p)} já chegou! Corre!`;
          sound.speak(`${artigo(p) === 'a' ? 'A' : 'O'} ${nomeDe(p)} já chegou! Corre, corre!`);
        }
      }
    }

    function acabar(p) {
      estado = 'fim';
      letreiro = '';
      const segundos = Math.round((performance.now() - inicioCorrida) / 1000);
      let fim;
      let ganhou = true;
      if (dois) {
        fim = `${artigo(p) === 'a' ? 'A' : 'O'} ${nomeDe(p)} chegou primeiro ${aA(niv.nome)}! 🏆`;
      } else if (niv.rival) {
        ganhou = primeiroAChegar === p;
        const outro = gente[1];
        fim = ganhou
          ? `Ganhaste ${artigo(outro) === 'a' ? 'à' : 'ao'} ${nomeDe(outro)}! Chegaste ${aA(niv.nome)}! 🏆`
          : `${artigo(outro) === 'a' ? 'A' : 'O'} ${nomeDe(outro)} chegou primeiro. Tenta outra vez! 💪`;
      } else {
        fim = `Chegaste ${aA(niv.nome)}! ${niv.coisa} ${segundos} segundos.`;
      }
      message.textContent = fim;
      sound.speak(fim.replace(/[🏆💪]/gu, '').replace(niv.coisa, ''));
      if (ganhou) {
        sound.play('win');
        celebrate();
        if (!dois) { feitos.add(niv.n); guardarFeitos(feitos); }
      } else {
        sound.play('oops');
      }
      againBtn.hidden = false;
      const haProximo = !dois && ganhou && niv.n < NIVEIS.length;
      proxBtn.hidden = !haProximo;
      if (haProximo) proxBtn.classList.add('pulse');
      else againBtn.classList.add('primary');
    }

    function frame(agora) {
      if (!alive) return;
      const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
      ultimo = agora;
      relogio = agora;
      if (estado === 'corrida' && dt > 0) {
        talvezEnsinar();
        if (estado === 'corrida') {
          for (const p of gente) {
            if (!p.humano) iaPasso(p.c, dt, niv);
            aconteceu(p, avancar(p.c, dt, niv));
            if (estado !== 'corrida') break;
          }
        }
      } else if (estado === 'fim' && dt > 0) {
        for (const p of gente) {
          if (p.c.chegou) p.c.fase += dt * 2;
          else if (!dois) { if (!p.humano) iaPasso(p.c, dt, niv); avancar(p.c, dt, niv); }
        }
      }
      desenhar();
      raf = requestAnimationFrame(frame);
    }

    // ---------- Desenhar ----------

    function desenhar() {
      if (!L) return;
      const cam = camara(L, A);
      const humanos = gente.filter((p) => p.humano);
      const foco = Math.min(...humanos.map((p) => p.c.pos));
      const camZ = foco - ATRAS;
      const rel = (z) => z - camZ;
      const P = (x, z, y = 0) => projetar(cam, x, rel(z), y);
      const { hz } = cam;

      // Céu, sol, nuvens e montes.
      const ceu = g.createLinearGradient(0, 0, 0, hz);
      ceu.addColorStop(0, '#74c0fc');
      ceu.addColorStop(1, '#d0ebff');
      g.fillStyle = ceu;
      g.fillRect(0, 0, L, hz + 1);
      g.fillStyle = '#ffe066';
      g.beginPath(); g.arc(L * 0.85, hz * 0.35, Math.min(L, A) * 0.06, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      for (const [fx, fy, r] of [[0.15, 0.3, 1], [0.45, 0.2, 0.8], [0.68, 0.45, 0.7]]) {
        const x = ((fx * L - foco * 0.4) % (L + 200) + L + 200) % (L + 200) - 100;
        const rr = Math.min(L, A) * 0.04 * r;
        g.beginPath();
        g.arc(x, fy * hz, rr, 0, Math.PI * 2);
        g.arc(x + rr, fy * hz - rr * 0.4, rr * 1.1, 0, Math.PI * 2);
        g.arc(x + rr * 2.1, fy * hz, rr * 0.9, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#8ce99a';
      g.beginPath(); g.moveTo(0, hz);
      for (let k = 0; k <= 8; k++) g.quadraticCurveTo(((k - 0.5) * L) / 8, hz - A * (0.04 + (k % 3) * 0.02), (k * L) / 8, hz);
      g.fill();

      // Relva.
      g.fillStyle = '#69db7c';
      g.fillRect(0, hz, L, A - hz);
      // Pista inteira (até ao horizonte) e depois às riscas, de 4 em 4 metros.
      const zBaixo = (cam.altura * cam.f) / (A - hz);
      const baixoE = projetar(cam, -MEIA_PISTA, zBaixo); const baixoD = projetar(cam, MEIA_PISTA, zBaixo);
      g.fillStyle = '#e8590c';
      g.beginPath(); g.moveTo(baixoE.x, A); g.lineTo(L / 2, hz); g.lineTo(baixoD.x, A); g.closePath(); g.fill();
      const LONGE = 320;
      for (let k = Math.floor((camZ + zBaixo) / 4); k * 4 - camZ < LONGE; k++) {
        const z0 = Math.max(zBaixo, k * 4 - camZ); const z1 = k * 4 + 4 - camZ;
        if (z1 <= z0) continue;
        const a = projetar(cam, MEIA_PISTA, z0); const b = projetar(cam, MEIA_PISTA, z1);
        if (k % 2) {
          g.fillStyle = '#51cf66';
          g.fillRect(0, b.y, L, a.y - b.y + 0.5);
        }
        g.fillStyle = k % 2 ? '#d9480f' : '#e8590c';
        const ax = a.x - L / 2; const bx = b.x - L / 2;
        g.beginPath(); g.moveTo(L / 2 - ax, a.y); g.lineTo(L / 2 - bx, b.y); g.lineTo(L / 2 + bx, b.y); g.lineTo(L / 2 + ax, a.y); g.closePath(); g.fill();
      }
      // Bordas brancas da pista.
      g.strokeStyle = '#fff';
      g.lineWidth = Math.max(2, baixoD.s * 0.08);
      g.beginPath(); g.moveTo(baixoE.x, A); g.lineTo(L / 2, hz); g.lineTo(baixoD.x, A); g.stroke();
      // Riscas das pistas quando há dois a correr.
      if (gente.length > 1) {
        g.fillStyle = 'rgba(255,255,255,0.85)';
        for (let k = Math.floor((camZ + zBaixo) / 3); k * 3 - camZ < LONGE * 0.5; k++) {
          const a = P(0.05, Math.max(camZ + zBaixo, k * 3)); const b = P(0.05, k * 3 + 1.5);
          if (!a || !b || b.y >= a.y) continue;
          const wa = 0.06 * a.s; const wb = 0.06 * b.s;
          g.beginPath(); g.moveTo(L / 2 - wa, a.y); g.lineTo(L / 2 - wb, b.y); g.lineTo(L / 2 + wb, b.y); g.lineTo(L / 2 + wa, a.y); g.closePath(); g.fill();
        }
      }
      // Linha da partida e meta aos quadradinhos.
      linhaNoChao(0, 0.25, (c, l) => '#fff');
      linhaNoChao(niv.dist, 0.9, (c, l) => ((c + l) % 2 ? '#111' : '#fff'));

      // Tudo o que tem altura, do mais longe para o mais perto.
      const coisas = [];
      const z0 = Math.ceil((camZ + 0.5) / 3.5);
      for (let k = z0; k * 3.5 - camZ < 160; k++) {
        const h = (Math.sin(k * 12.9898) * 43758.5453) % 1;
        const r = Math.abs(h);
        const ladoS = k % 2 ? 1 : -1;
        const tipo = r < 0.5 ? 'arvore' : r < 0.7 ? 'arbusto' : r < 0.88 ? 'flores' : 'bandeira';
        const x = ladoS * (MEIA_PISTA + 1.4 + r * 2.6 + (tipo === 'arvore' ? 1 : 0));
        coisas.push({ z: k * 3.5, desenha: () => { const p = P(x, k * 3.5); if (p) desenharEnfeite(g, tipo, p.x, p.y, p.s, k); } });
      }
      for (const o of niv.obstaculos) {
        if (rel(o.pos) < 0.3 || rel(o.pos) > 200) continue;
        coisas.push({
          z: o.pos,
          desenha: () => {
            desenharObstaculo(g, o.tipo, (x, dz) => P(x, o.pos + dz), gente.map((p) => p.x));
            if (aula && aula.o === o) {
              const p = P(0, o.pos);
              const pulsa = 1 + Math.sin(relogio / 150) * 0.12;
              g.strokeStyle = '#ffd43b';
              g.lineWidth = Math.max(4, p.s * 0.12);
              g.beginPath(); g.ellipse(p.x, p.y - p.s * 0.3, p.s * 2.3 * pulsa, p.s * 0.9 * pulsa, 0, 0, Math.PI * 2); g.stroke();
            }
          },
        });
      }
      coisas.push({ z: niv.dist + 0.01, desenha: () => desenharArco() });
      coisas.push({ z: niv.dist + 2, desenha: () => desenharCoisa(niv.dist + 2) });
      for (const p of gente) {
        coisas.push({
          z: p.c.pos + 0.001,
          desenha: () => {
            const q = P(p.x, p.c.pos);
            if (!q) return;
            desenharMenino(g, q.x, q.y, q.s, CORREDORES[p.quem], {
              fase: p.c.fase,
              alt: alturaSalto(p.c),
              caido: p.c.tropeca > 0,
              festa: p.c.chegou && (estado === 'fim') && (dois ? primeiroAChegar === p : true),
              parado: p.c.v === 0,
            });
          },
        });
      }
      coisas.filter((c) => rel(c.z) > 0.4).sort((a, b) => b.z - a.z).forEach((c) => c.desenha());

      desenharBarra();
      if (letreiro) desenharLetreiro();
      if (estado === 'aula') desenharAula();

      // --- ajudantes de desenho que precisam da câmara ---
      function linhaNoChao(z, fundo, cor) {
        const cols = 8; const lins = fundo > 0.5 ? 2 : 1;
        for (let l = 0; l < lins; l++) {
          const za = z + (l * fundo) / lins; const zb = z + ((l + 1) * fundo) / lins;
          for (let c = 0; c < cols; c++) {
            const xa = -MEIA_PISTA + (c * 2 * MEIA_PISTA) / cols; const xb = xa + (2 * MEIA_PISTA) / cols;
            const p1 = P(xa, za); const p2 = P(xb, za); const p3 = P(xb, zb); const p4 = P(xa, zb);
            if (!p1 || !p3 || rel(za) < zBaixo * 0.5) continue;
            g.fillStyle = cor(c, l);
            g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.lineTo(p3.x, p3.y); g.lineTo(p4.x, p4.y); g.closePath(); g.fill();
          }
        }
      }

      function desenharArco() {
        const e = P(-MEIA_PISTA - 0.3, niv.dist); const d = P(MEIA_PISTA + 0.3, niv.dist);
        if (!e || !d) return;
        const s = e.s;
        const topo = e.y - 3.1 * s;
        g.strokeStyle = '#495057';
        g.lineWidth = Math.max(2, 0.14 * s);
        g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x, topo); g.moveTo(d.x, d.y); g.lineTo(d.x, topo); g.stroke();
        const bh = 0.7 * s;
        g.fillStyle = '#fff';
        g.fillRect(e.x, topo, d.x - e.x, bh);
        const q = bh / 2;
        const n = Math.max(2, Math.floor((d.x - e.x) / q));
        for (let k = 0; k < n; k++) {
          for (let l = 0; l < 2; l++) {
            if ((k + l) % 2) { g.fillStyle = '#212529'; g.fillRect(e.x + k * q, topo + l * q, Math.min(q, d.x - e.x - k * q), q); }
          }
        }
        if (bh > 10) {
          const w = Math.min(d.x - e.x, bh * 3.4);
          g.fillStyle = '#e03131';
          redondo(g, (e.x + d.x) / 2 - w / 2, topo - bh * 0.1, w, bh * 1.2, bh * 0.3); g.fill();
          g.fillStyle = '#fff';
          g.font = `900 ${Math.round(bh * 0.8)}px system-ui, sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('META', (e.x + d.x) / 2, topo + bh * 0.52);
        }
      }

      function desenharCoisa(z) {
        const p = P(0, z);
        if (!p) return;
        const fim = estado === 'fim' && humanos.some((h) => h.c.chegou);
        const salta = Math.abs(Math.sin(relogio / (fim ? 180 : 420))) * (fim ? 0.5 : 0.15);
        const tam = Math.max(46, 1.5 * p.s);
        const y = p.y - salta * tam;
        // Brilho à volta, para se ver bem lá ao fundo.
        const brilho = g.createRadialGradient(p.x, y - tam / 2, tam * 0.2, p.x, y - tam / 2, tam * 1.1);
        brilho.addColorStop(0, 'rgba(255,240,120,0.85)');
        brilho.addColorStop(1, 'rgba(255,240,120,0)');
        g.fillStyle = brilho;
        g.beginPath(); g.arc(p.x, y - tam / 2, tam * 1.1, 0, Math.PI * 2); g.fill();
        g.font = `${Math.round(tam)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(niv.coisa, p.x, y + tam * 0.08);
      }
    }

    function desenharBarra() {
      // Barra lá em cima: da bandeira da partida até à coisa, com uma bolinha por menino.
      const m = Math.min(70, L * 0.08);
      const x0 = m + 20; const x1 = L - m - 20; const y = 26;
      g.fillStyle = 'rgba(255,255,255,0.85)';
      redondo(g, x0 - 34, y - 20, x1 - x0 + 68, 40, 20); g.fill();
      g.strokeStyle = '#ced4da';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      g.fillStyle = '#1c7ed6';
      for (const o of niv.obstaculos) {
        g.beginPath(); g.arc(x0 + (x1 - x0) * (o.pos / niv.dist), y, 4, 0, Math.PI * 2); g.fill();
      }
      g.font = '22px system-ui, "Apple Color Emoji", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('🚩', x0 - 16, y);
      g.fillText(niv.coisa, x1 + 16, y);
      for (const p of [...gente].sort((a, b) => a.humano - b.humano)) {
        const x = x0 + (x1 - x0) * progresso(p.c, niv);
        const cor = CORREDORES[p.quem];
        g.fillStyle = cor.camisola;
        g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = cor.cabelo;
        g.beginPath(); g.arc(x, y - 4, 8, Math.PI, 0); g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 2.5;
        g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.stroke();
      }
    }

    function desenharLetreiro() {
      const tam = Math.min(L, A) * (letreiro === 'Já!' ? 0.2 : 0.11);
      g.font = `900 ${Math.round(tam)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = tam * 0.12;
      g.strokeStyle = '#3b2a55';
      g.fillStyle = letreiro === 'Já!' ? '#69db7c' : '#ffd43b';
      g.strokeText(letreiro, L / 2, A * 0.42);
      g.fillText(letreiro, L / 2, A * 0.42);
    }

    function desenharAula() {
      const w = Math.min(L * 0.6, 380); const h = Math.min(A * 0.2, 120);
      const x = L / 2 - w / 2; const y = A * 0.14;
      g.fillStyle = 'rgba(255,255,255,0.94)';
      redondo(g, x, y, w, h, 18); g.fill();
      const sobe = Math.sin(relogio / 260) * h * 0.08;
      g.font = `${Math.round(h * 0.5)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('⬆️', x + w * 0.2, y + h / 2 - sobe);
      g.font = `900 ${Math.round(h * 0.3)}px system-ui, sans-serif`;
      g.fillStyle = '#3b2a55';
      g.fillText('Salta!', x + w * 0.6, y + h / 2);
    }

    limparJogo = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', kd);
      limparJogo = () => {};
    };

    medir();
    novaCorrida();
    raf = requestAnimationFrame(frame);
  }

  setup();
  return () => { alive = false; limparJogo(); clearTimers(); sound.stopSpeaking(); };
}
