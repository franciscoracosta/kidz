import {
  MUNDOS, SETAS, CORES, executar, contarCartoes, pista, pistaLivre, noCaminho, mapaDoNivel,
} from './logic.js';

// O Robô Vai Para Casa: a criança monta um programa com cartões (setas,
// voltas, cores, frasco e estrela) e o robô faz o que os cartões dizem.
// Tudo funciona com desenhos e com a voz do iPad, para quem ainda não lê.

const GUARDAR = 'kidz:robo';
const MAX_CARTOES = 14; // nos níveis sem limite, para caber no ecrã
const PASSO_MS = 480;
const PENSAR_MS = 320;
const PINTAS = ['', '●', '●●', '●●●', '●●●●', '●●●●●'];

function lerProgresso() {
  try { return JSON.parse(localStorage.getItem(GUARDAR)) || {}; } catch { return {}; }
}
function guardarProgresso(p) {
  try { localStorage.setItem(GUARDAR, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}

const rotuloVoltas = (n) => (n === 'casa' ? '🏠' : n === 'frasco' ? '🫙' : PINTAS[n]);
const assinatura = (mapa) => mapa.cel.map((l) => l.map((x) => x.tipo[0] + (x.cor || '')).join('')).join('|') + `@${mapa.inicio.r},${mapa.inicio.c}`;

export function mount(root, { sound, celebrate, el }) {
  let progresso = lerProgresso();
  let mundoI = 0;
  let nivelI = 0;
  let nivel = null;
  let mapa = null;
  let vistos = new Set();
  let variante = 0;
  let prog = { main: [], fun: [] };
  let alvo = 'main'; // 'main' | 'fun' | k de um ciclo
  let proxK = 1;
  let exec = null; // { gen, modo: 'auto' | 'passo', timer }
  let frasco = 0;
  let timers = [];
  let ativosEl = [];
  const cartaoEl = new Map(); // k -> elemento do cartão
  const contagemEl = new Map(); // k -> pintas do ciclo
  let tiles = [];
  let maoTimer = null;

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const limparTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // ---------- Ecrã dos mundos ----------

  function ecraMundos() {
    pararExec();
    limparTimers();
    const botoes = MUNDOS.map((mundo, i) => {
      const feitos = mundo.niveis.filter((_, j) => progresso[`${mundo.id}:${j}`]).length;
      return el('button', {
        class: 'big-btn robo-world',
        style: `--mundo:${mundo.cor}`,
        'aria-label': `Mundo ${i + 1}`,
        onclick: () => { sound.play('tap'); abrirMundo(i); },
      },
      el('span', { class: 'big-emoji' }, mundo.icone),
      el('span', { class: 'robo-world-stars' }, mundo.niveis.map((_, j) => (progresso[`${mundo.id}:${j}`] ? '⭐' : '○')).join('')),
      feitos === mundo.niveis.length ? el('span', { class: 'robo-world-done' }, '🏆') : null);
    });
    root.replaceChildren(
      el('div', { class: 'setup robo-setup' },
        el('div', { class: 'robo-hero', 'aria-hidden': 'true' }, '🤖 ➡️ 🏠'),
        el('div', { class: 'choice-row robo-worlds' }, botoes),
        el('button', { class: 'pill-btn', onclick: () => falarMundos() }, '🔊'),
      ),
    );
    falarMundos();
  }

  function falarMundos() {
    sound.speak('Ajuda o robô a ir para casa! Escolhe um mundo.');
  }

  function abrirMundo(i) {
    mundoI = i;
    const mundo = MUNDOS[i];
    const primeiro = mundo.niveis.findIndex((_, j) => !progresso[`${mundo.id}:${j}`]);
    montarJogo();
    abrirNivel(primeiro < 0 ? 0 : primeiro, true);
  }

  // ---------- Ecrã de jogo ----------

  const mundoBtn = el('button', { class: 'robo-chip robo-world-btn', 'aria-label': 'Mundos', onclick: () => { sound.play('tap'); ecraMundos(); } });
  const pontos = el('div', { class: 'robo-dots' });
  const frascoEl = el('span', { class: 'robo-chip robo-jar', 'aria-label': 'Frasco' });
  const bateria = el('span', { class: 'robo-chip robo-battery', 'aria-label': 'Cartões' });
  const mensagem = el('p', { class: 'message robo-msg' });
  const tabuleiro = el('div', { class: 'robo-board' });
  const robo = el('div', { class: 'robo-bot', 'aria-label': 'Robô' }, el('span', { class: 'robo-face' }, '🤖'));
  const filaMain = el('div', { class: 'robo-row', 'data-fila': 'main', onclick: (e) => tocarFila(e, 'main') });
  const filaFun = el('div', { class: 'robo-row fun', 'data-fila': 'fun', onclick: (e) => tocarFila(e, 'fun') });
  const caixa = el('div', { class: 'robo-palette' });
  const btnCorrer = el('button', { class: 'robo-ctl go', 'aria-label': 'Correr', onclick: () => botaoCorrer() }, '▶️');
  const btnPasso = el('button', { class: 'robo-ctl', 'aria-label': 'Passo a passo', onclick: () => botaoPasso() }, '🐞');
  const btnLimpar = el('button', { class: 'robo-ctl', 'aria-label': 'Apagar tudo', onclick: () => limparTudo() }, '🗑️');
  const btnAjuda = el('button', { class: 'robo-ctl', 'aria-label': 'Ajuda', onclick: () => mostrarPista(true) }, '💡');
  const btnOuvir = el('button', { class: 'robo-ctl', 'aria-label': 'Ouvir', onclick: () => falarNivel() }, '🔊');
  const mao = el('div', { class: 'robo-hand', 'aria-hidden': 'true', hidden: true }, '👆');
  const jogo = el('div', { class: 'play robo' },
    el('div', { class: 'robo-top' }, mundoBtn, pontos, frascoEl, bateria),
    mensagem,
    el('div', { class: 'robo-main' },
      el('div', { class: 'board-wrap robo-wrap' }, tabuleiro),
      el('div', { class: 'robo-side' },
        el('div', { class: 'robo-prog' },
          el('div', { class: 'robo-line' }, el('span', { class: 'robo-label' }, '🤖'), filaMain),
          el('div', { class: 'robo-line fun-line' }, el('span', { class: 'robo-label' }, '⭐'), filaFun),
        ),
        caixa,
        el('div', { class: 'robo-controls' }, btnCorrer, btnPasso, btnLimpar, btnAjuda, btnOuvir),
      ),
    ),
    mao,
  );

  function montarJogo() {
    root.replaceChildren(jogo);
  }

  function dizer(texto, cls = '') {
    mensagem.textContent = texto;
    mensagem.className = `message robo-msg ${cls}`.trim();
  }

  function falarNivel() {
    sound.speak(nivel.voz);
  }

  function abrirNivel(i, comVozDoMundo = false) {
    pararExec();
    limparTimers();
    esconderMao();
    nivelI = i;
    const mundo = MUNDOS[mundoI];
    nivel = mundo.niveis[i];
    prog = { main: [], fun: [] };
    alvo = 'main';
    variante = 0;
    vistos = new Set();
    novoMapa();
    jogo.style.setProperty('--mundo', mundo.cor);
    mundoBtn.textContent = mundo.icone;
    jogo.classList.toggle('com-estrela', !!nivel.estrela);
    pontos.replaceChildren(...mundo.niveis.map((_, j) => el('button', {
      class: `robo-dot${j === i ? ' now' : ''}${progresso[`${mundo.id}:${j}`] ? ' done' : ''}`,
      'aria-label': `Nível ${j + 1}`,
      onclick: () => { sound.play('tap'); abrirNivel(j); },
    }, progresso[`${mundo.id}:${j}`] ? '⭐' : String(j + 1))));
    desenharCaixa();
    desenharPrograma();
    dizer('🤖 ➡️ 🏠');
    if (comVozDoMundo && i === 0) sound.speak(`${mundo.voz} ${nivel.voz}`);
    else falarNivel();
    if (nivel.guia) later(() => mostrarPista(false), 1200);
  }

  function novoMapa() {
    let m = mapaDoNivel(nivel);
    for (let t = 0; t < 30 && vistos.has(assinatura(m)); t++) m = mapaDoNivel(nivel);
    vistos.add(assinatura(m));
    mapa = m;
    desenharTabuleiro();
  }

  // ---------- Tabuleiro ----------

  function desenharTabuleiro() {
    tabuleiro.style.setProperty('--w', mapa.w);
    tabuleiro.style.setProperty('--h', mapa.h);
    tabuleiro.classList.remove('won');
    tiles = mapa.cel.map((linha) => linha.map((x) => {
      const t = el('div', { class: `robo-tile ${x.tipo}` });
      if (x.cor) {
        t.classList.add('pintado');
        t.style.setProperty('--cor', CORES[x.cor]);
      }
      if (x.tipo === 'pedra') t.append(el('span', { class: 'robo-thing' }, '🪨'));
      if (x.tipo === 'casa') t.append(el('span', { class: 'robo-thing' }, '🏠'));
      if (x.tipo === 'maca') t.append(el('span', { class: 'robo-thing' }, '🍎'));
      if (x.tipo === 'portao') {
        t.append(el('span', { class: 'robo-thing' }, '🚧'), el('span', { class: 'robo-need' }, '🍎'.repeat(x.precisa)));
      }
      return t;
    }));
    tabuleiro.replaceChildren(...tiles.flat(), robo);
    const temMacas = mapa.cel.flat().some((x) => x.tipo === 'maca');
    frascoEl.hidden = !temMacas;
    voltarAoInicio(false);
  }

  function porRobo({ r, c }, animar = true) {
    robo.classList.toggle('no-anim', !animar);
    robo.style.left = `${(c * 100) / mapa.w}%`;
    robo.style.top = `${(r * 100) / mapa.h}%`;
    if (!animar) void robo.offsetWidth;
  }

  function atualizarFrasco() {
    frascoEl.replaceChildren(el('span', {}, '🫙'), el('span', { class: 'robo-jar-n' }, frasco ? '🍎'.repeat(frasco) : '·'));
    mapa.cel.forEach((l, r) => l.forEach((x, c) => {
      if (x.tipo === 'portao') tiles[r][c].classList.toggle('aberto', frasco >= x.precisa);
    }));
  }

  /** Põe o robô e as maçãs como no início. */
  function voltarAoInicio(animar = true) {
    frasco = 0;
    mapa.cel.forEach((l, r) => l.forEach((x, c) => {
      if (x.tipo === 'maca') tiles[r][c].classList.remove('apanhada');
    }));
    robo.className = 'robo-bot';
    porRobo(mapa.inicio, animar);
    atualizarFrasco();
  }

  // ---------- Caixa de cartões ----------

  function desenharCaixa() {
    caixa.replaceChildren(...nivel.cartas.map((c) => {
      let conteudo;
      let cls = 'robo-card';
      if (SETAS[c]) conteudo = SETAS[c];
      else if (c === 'rep') { conteudo = '🔁'; cls += ' loop-card'; }
      else if (c === 'fun') { conteudo = '⭐'; cls += ' star-card'; }
      else if (c.startsWith('se:')) {
        conteudo = '❓';
        cls += ' if-card';
      }
      const b = el('button', { class: cls, 'data-carta': c, onclick: () => tocarCaixa(c) }, conteudo);
      if (c.startsWith('se:')) b.style.setProperty('--cor', CORES[c.slice(3)]);
      return b;
    }));
  }

  function contentor(onde) {
    if (onde === 'main') return prog.main;
    if (onde === 'fun') return prog.fun;
    return acharCartao(onde)?.corpo || prog.main;
  }

  function acharCartao(k, lista = [...prog.main, ...prog.fun]) {
    for (const n of lista) {
      if (n.k === k) return n;
      if (n.corpo) {
        const f = acharCartao(k, n.corpo);
        if (f) return f;
      }
    }
    return null;
  }

  function cheio() {
    const max = nivel.limite || MAX_CARTOES;
    return contarCartoes(prog) >= max;
  }

  function avisarCheio() {
    sound.play('oops');
    bateria.classList.remove('shake');
    void bateria.offsetWidth;
    bateria.classList.add('shake');
    dizer('🔋 ✋');
    sound.speak(nivel.limite ? 'Já não cabem mais cartões! Usa as voltas ou tira algum.' : 'Já não cabem mais cartões.');
  }

  function tocarCaixa(c) {
    if (exec) return;
    esconderMao();
    const lista = contentor(alvo);
    const ultimo = lista.at(-1);
    if (SETAS[c] && ultimo?.t === 'se' && !ultimo.d) {
      // A seta entra no cartão da cor que está à espera.
      ultimo.d = c;
      sound.play('p1');
      return depoisDeMudar(ultimo.k);
    }
    if (cheio()) return avisarCheio();
    let no;
    if (SETAS[c]) no = { t: 'mov', d: c };
    else if (c === 'fun') {
      if (alvo === 'fun') {
        sound.play('oops');
        sound.speak('A estrela não pode estar dentro dela própria. Põe a estrela na fila do robô.');
        return mostrarMaoEm(filaMain);
      }
      no = { t: 'fun' };
    } else if (c.startsWith('se:')) no = { t: 'se', cor: c.slice(3), d: null };
    else if (c === 'rep') {
      no = { t: 'rep', n: (nivel.voltas || [2])[0], corpo: [] };
      no.k = proxK++;
      prog.main.push(no);
      alvo = no.k;
      sound.play('p2');
      return depoisDeMudar(no.k);
    }
    no.k = proxK++;
    lista.push(no);
    sound.play('tap');
    depoisDeMudar(no.k);
  }

  function depoisDeMudar(novoK = null) {
    desenharPrograma(novoK);
    if (nivel.guia && !variante) later(() => mostrarPista(false), 450);
  }

  // ---------- Programa ----------

  function tocarFila(e, onde) {
    if (exec || e.target.closest('.robo-card, .robo-loop')) return;
    if (alvo !== onde) {
      sound.play('tap');
      alvo = onde;
      esconderMao();
      depoisDeMudar();
    }
  }

  function tirar(k) {
    if (exec) return;
    esconderMao();
    const tira = (lista) => {
      const i = lista.findIndex((n) => n.k === k);
      if (i >= 0) { lista.splice(i, 1); return true; }
      return lista.some((n) => n.corpo && tira(n.corpo));
    };
    tira(prog.main) || tira(prog.fun);
    if (!acharCartao(alvo) && alvo !== 'main' && alvo !== 'fun') alvo = 'main';
    sound.play('p2');
    depoisDeMudar();
  }

  function mudarVoltas(no) {
    if (exec) return;
    esconderMao();
    const v = nivel.voltas || [2, 3, 4, 5];
    if (v.length < 2) {
      sound.play('oops');
      sound.speak('Estas voltas repetem até o robô chegar a casa.');
      return;
    }
    no.n = v[(v.indexOf(no.n) + 1) % v.length];
    sound.play('tap');
    if (no.n === 'frasco') sound.speak('Tantas vezes quantas as maçãs do frasco.');
    else if (typeof no.n === 'number') sound.speak(String(no.n));
    alvo = no.k;
    depoisDeMudar();
  }

  function desenharCartao(n, novoK) {
    let node;
    if (n.t === 'rep') {
      const contagem = el('button', {
        class: 'robo-count',
        'aria-label': 'Quantas vezes',
        onclick: (e) => { e.stopPropagation(); mudarVoltas(n); },
      }, rotuloVoltas(n.n));
      contagemEl.set(n.k, contagem);
      const corpo = el('div', { class: 'robo-loop-body' },
        n.corpo.length ? n.corpo.map((x) => desenharCartao(x, novoK)) : el('span', { class: 'robo-slot' }, '＋'));
      node = el('div', {
        class: `robo-loop${alvo === n.k ? ' selected' : ''}`,
        onclick: (e) => {
          e.stopPropagation();
          if (exec || e.target.closest('.robo-card')) return;
          if (alvo !== n.k) { sound.play('tap'); alvo = n.k; esconderMao(); depoisDeMudar(); }
        },
      },
      el('div', { class: 'robo-loop-head' },
        el('span', { class: 'robo-loop-icon' }, '🔁'),
        contagem,
        el('button', { class: 'robo-x', 'aria-label': 'Tirar', onclick: (e) => { e.stopPropagation(); tirar(n.k); } }, '✖')),
      corpo);
    } else {
      let conteudo = '';
      let cls = 'robo-card';
      if (n.t === 'mov') conteudo = SETAS[n.d];
      if (n.t === 'fun') { conteudo = '⭐'; cls += ' star-card'; }
      if (n.t === 'se') {
        cls += ' if-card';
        conteudo = n.d ? SETAS[n.d] : '❓';
        if (!n.d) cls += ' waiting';
      }
      node = el('button', { class: cls, onclick: (e) => { e.stopPropagation(); tirar(n.k); } }, conteudo);
      if (n.t === 'se') node.style.setProperty('--cor', CORES[n.cor]);
    }
    if (n.k === novoK) node.classList.add('new');
    cartaoEl.set(n.k, node);
    return node;
  }

  function desenharPrograma(novoK = null) {
    cartaoEl.clear();
    contagemEl.clear();
    ativosEl = [];
    for (const [fila, lista, onde] of [[filaMain, prog.main, 'main'], [filaFun, prog.fun, 'fun']]) {
      fila.classList.toggle('selected', alvo === onde);
      fila.replaceChildren(...(lista.length ? lista.map((n) => desenharCartao(n, novoK)) : [el('span', { class: 'robo-slot' }, '＋')]));
    }
    const usados = contarCartoes(prog);
    if (nivel.limite) {
      bateria.hidden = false;
      bateria.replaceChildren(
        el('span', {}, '🔋'),
        ...Array.from({ length: nivel.limite }, (_, i) => el('i', { class: i < usados ? 'cheio' : '' })),
      );
    } else {
      bateria.hidden = true;
    }
    caixa.classList.toggle('full', cheio());
  }

  function limparTudo() {
    if (exec) pararExec();
    sound.play('p2');
    prog = { main: [], fun: [] };
    alvo = 'main';
    voltarAoInicio();
    esconderMao();
    depoisDeMudar();
  }

  // ---------- Correr ----------

  function emCorrida(sim) {
    jogo.classList.toggle('running', sim);
    btnCorrer.textContent = sim && exec?.modo === 'auto' ? '⏹️' : '▶️';
  }

  function comecar(modo) {
    esconderMao();
    if (!prog.main.length) {
      sound.play('oops');
      sound.speak('Primeiro põe cartões na fila do robô.');
      mostrarPista(false);
      return false;
    }
    if (podeFaltarSeta()) return false;
    voltarAoInicio(false);
    tabuleiro.classList.remove('won');
    exec = { gen: executar(prog, mapa), modo, timer: null };
    emCorrida(true);
    dizer('🤖 …');
    return true;
  }

  function podeFaltarSeta() {
    const espera = [...prog.main, ...prog.fun].flatMap((n) => (n.corpo ? [n, ...n.corpo] : [n])).find((n) => n.t === 'se' && !n.d);
    if (!espera) return false;
    sound.play('oops');
    sound.speak('O cartão da cor precisa de uma seta. Toca numa seta.');
    mostrarMaoEm(cartaoEl.get(espera.k));
    return true;
  }

  function botaoCorrer() {
    if (exec && exec.modo === 'auto') {
      sound.play('tap');
      pararExec();
      voltarAoInicio();
      dizer('🤖 ➡️ 🏠');
      return;
    }
    sound.play('tap');
    if (exec) {
      exec.modo = 'auto';
      emCorrida(true);
      return tick();
    }
    if (comecar('auto')) later(tick, 250);
  }

  function botaoPasso() {
    sound.play('tap');
    if (exec) {
      clearTimeout(exec.timer);
      exec.modo = 'passo';
      emCorrida(true);
      return tick();
    }
    if (comecar('passo')) tick();
  }

  function pararExec() {
    if (exec) clearTimeout(exec.timer);
    exec = null;
    brilhar([]);
    emCorrida(false);
  }

  function brilhar(ks, cls = '') {
    ativosEl.forEach((e) => e.classList.remove('ativo', 'sim', 'nao'));
    ativosEl = ks.map((k) => cartaoEl.get(k)).filter(Boolean);
    ativosEl.forEach((e) => e.classList.add('ativo'));
    if (cls) ativosEl.at(-1)?.classList.add(cls);
  }

  function seguinte(ms) {
    if (exec?.modo === 'auto') exec.timer = setTimeout(tick, ms);
  }

  function tick() {
    if (!exec) return;
    const { value: ev, done } = exec.gen.next();
    if (done || !ev) return acabar(false);
    if (ev.tipo === 'passo') {
      brilhar(ev.ativos);
      porRobo(ev.para);
      robo.dataset.dir = ev.d;
      if (ev.maca) {
        frasco = ev.frasco;
        tiles[ev.para.r][ev.para.c].classList.add('apanhada');
        sound.play('p1');
        atualizarFrasco();
        frascoEl.classList.remove('pop');
        void frascoEl.offsetWidth;
        frascoEl.classList.add('pop');
      } else {
        sound.play('tap');
      }
      return seguinte(PASSO_MS);
    }
    if (ev.tipo === 'pensar') {
      brilhar(ev.ativos, ev.sim ? 'sim' : 'nao');
      return seguinte(PENSAR_MS);
    }
    if (ev.tipo === 'bater') {
      brilhar(ev.ativos);
      robo.classList.add('bump', `bump-${ev.d}`);
      sound.play('oops');
      const frases = {
        pedra: 'Ups! O robô bateu numa pedra.',
        borda: 'Ups! Ali não há caminho.',
        portao: `O portão está fechado. Precisa de ${ev.precisa} ${ev.precisa > 1 ? 'maçãs' : 'maçã'} no frasco.`,
      };
      dizer(ev.motivo === 'portao' ? '🚧 🍎?' : '💥');
      sound.speak(`${frases[ev.motivo]} Muda os cartões e tenta outra vez.`);
      return acabar(false);
    }
    if (ev.tipo === 'casa') return acabar(true);
    if (ev.tipo === 'fim') {
      dizer('🤖 ❓ 🏠');
      sound.speak('Acabaram-se os cartões e o robô ainda não chegou a casa. Põe mais cartões.');
      return acabar(false);
    }
    if (ev.tipo === 'parado') {
      brilhar(ev.ativos);
      dizer('🤖 🤔');
      sound.speak('O robô ficou parado. Nenhum cartão serve para esta cor.');
      return acabar(false);
    }
    dizer('🤖 😴');
    sound.speak('O robô andou tanto que se cansou. Tenta com menos voltas.');
    return acabar(false);
  }

  function acabar(ok) {
    const estava = exec;
    if (estava) clearTimeout(estava.timer);
    exec = null;
    emCorrida(false);
    if (!ok) {
      later(() => { if (!exec) { brilhar([]); voltarAoInicio(); } }, 2200);
      return;
    }
    brilhar([]);
    tabuleiro.classList.add('won');
    robo.classList.add('happy');
    const total = nivel.variantes || 1;
    variante++;
    if (variante < total) {
      sound.play('p1');
      dizer('🎉 ➡️ 🗺️');
      sound.speak('Boa! Agora um caminho novo. Será que o teu programa também funciona?');
      later(() => {
        novoMapa();
        later(() => { if (comecar('auto')) later(tick, 250); }, 900);
      }, 2600);
      return;
    }
    ganhou();
  }

  function ganhou() {
    const mundo = MUNDOS[mundoI];
    progresso[`${mundo.id}:${nivelI}`] = true;
    guardarProgresso(progresso);
    sound.play('win');
    celebrate();
    const ultimo = nivelI === mundo.niveis.length - 1;
    dizer('🏠 🎉', 'good');
    sound.speak(ultimo ? 'Conseguiste! Acabaste este mundo. És um grande programador!' : 'Conseguiste! O robô chegou a casa!');
    later(() => {
      if (ultimo) ecraMundos();
      else abrirNivel(nivelI + 1);
    }, 3600);
  }

  // ---------- Ajuda (a mão que aponta) ----------

  function esconderMao() {
    clearTimeout(maoTimer);
    mao.hidden = true;
  }

  function mostrarMaoEm(alvoEl, ms = 4000) {
    if (!alvoEl || !alvoEl.isConnected) return;
    const a = alvoEl.getBoundingClientRect();
    const b = jogo.getBoundingClientRect();
    mao.style.left = `${a.left - b.left + a.width / 2}px`;
    mao.style.top = `${a.top - b.top + a.height * 0.6}px`;
    mao.hidden = false;
    mao.classList.remove('bob');
    void mao.offsetWidth;
    mao.classList.add('bob');
    clearTimeout(maoTimer);
    maoTimer = setTimeout(esconderMao, ms);
  }

  function elementoDaFila(onde) {
    if (onde === 'main') return filaMain;
    if (onde === 'fun') return filaFun;
    const no = noCaminho(prog, onde);
    return no ? cartaoEl.get(no.k) : filaMain;
  }

  function alvoDe(onde) {
    if (onde === 'main' || onde === 'fun') return onde;
    return noCaminho(prog, onde)?.k ?? 'main';
  }

  function mostrarPista(comVoz) {
    if (exec) return;
    let p = nivel.livre ? pistaLivre(prog, mapa) : null;
    if (!p) p = pista(prog, nivel.solucao);
    if (comVoz) sound.play('p2');
    if (p.acao === 'correr') {
      mostrarMaoEm(btnCorrer);
      if (comVoz) sound.speak('Já está! Carrega no botão verde.');
      return;
    }
    if (p.acao === 'tirar') {
      const no = acharCartao(p.k);
      const e = no?.t === 'rep' ? cartaoEl.get(p.k)?.querySelector('.robo-x') : cartaoEl.get(p.k);
      mostrarMaoEm(e);
      if (comVoz) sound.speak('Este cartão não está certo. Toca nele para o tirar.');
      return;
    }
    if (p.acao === 'contar') {
      mostrarMaoEm(contagemEl.get(p.k));
      if (comVoz) sound.speak('Toca aqui para mudar quantas vezes.');
      return;
    }
    // Falta um cartão: primeiro escolher a fila certa, depois o cartão da caixa.
    const [tipo, x] = p.t.split(':');
    const quer = alvoDe(p.onde);
    if (tipo !== 'r' && quer !== alvo) {
      mostrarMaoEm(elementoDaFila(p.onde));
      if (comVoz) sound.speak(p.onde === 'fun' ? 'Toca na fila da estrela.' : 'Toca aqui para pores os cartões aqui.');
      return;
    }
    const carta = { m: x, a: x, r: 'rep', f: 'fun', s: `se:${x}` }[tipo];
    mostrarMaoEm(caixa.querySelector(`[data-carta="${carta}"]`));
    if (comVoz) sound.speak('Toca neste cartão.');
  }

  ecraMundos();
  return () => {
    pararExec();
    limparTimers();
    esconderMao();
    sound.stopSpeaking();
  };
}
