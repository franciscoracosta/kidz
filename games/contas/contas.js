import { TEMAS, PERGUNTAS_POR_NIVEL, novaPergunta, chaveDe } from './logic.js';

// Contas: aprender a fazer contas de mais, menos, vezes, dividir e percentagens
// com coisas para contar. Cada nível começa com uma demonstração ("aprender")
// e depois a criança responde a 5 perguntas tocando no número certo.
// Tudo o que é preciso saber é dito pela voz do iPad.

const GUARDAR = 'kidz:contas';
const SVG = 'http://www.w3.org/2000/svg';
const PARAR = Symbol('parar');

function lerProgresso() {
  try { return JSON.parse(localStorage.getItem(GUARDAR)) || {}; } catch { return {}; }
}
function guardarProgresso(p) {
  try { localStorage.setItem(GUARDAR, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}
const chave = (t, n) => `${TEMAS[t].id}:${n}`;

function vozPT() {
  try {
    const v = speechSynthesis.getVoices();
    return v.find((x) => /^pt[-_]pt/i.test(x.lang)) || v.find((x) => /^pt/i.test(x.lang)) || null;
  } catch { return null; }
}

function svgEl(tag, attrs = {}) {
  const n = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

/** Caminho de uma fatia (i de n) de um círculo de raio R no centro (50, 50). */
function fatia(i, n, R = 46) {
  if (n === 1) return `M50 ${50 - R} A${R} ${R} 0 1 1 49.99 ${50 - R} Z`;
  const ang = (k) => ((-90 + (360 * k) / n) * Math.PI) / 180;
  const p = (a) => `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
  return `M50 50 L${p(ang(i))} A${R} ${R} 0 ${n < 2 ? 1 : 0} 1 ${p(ang(i + 1))} Z`;
}
function meioFatia(i, n, raio) {
  const a = ((-90 + (360 * (i + 0.5)) / n) * Math.PI) / 180;
  return { x: 50 + raio * Math.cos(a), y: 50 + raio * Math.sin(a) };
}

/** Pizza pequenina com `v` por cento (para os botões de resposta). */
function miniPizza(v) {
  const s = svgEl('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
  s.append(svgEl('circle', { cx: 50, cy: 50, r: 46, fill: '#fff', stroke: '#c9771d', 'stroke-width': 4, 'stroke-dasharray': '6 5' }));
  if (v >= 100) s.append(svgEl('circle', { cx: 50, cy: 50, r: 46, fill: '#ffcf5c', stroke: '#c9771d', 'stroke-width': 4 }));
  else if (v > 0) {
    const a = ((-90 + 3.6 * v) * Math.PI) / 180;
    const x = (50 + 46 * Math.cos(a)).toFixed(2);
    const y = (50 + 46 * Math.sin(a)).toFixed(2);
    s.append(svgEl('path', { d: `M50 50 L50 4 A46 46 0 ${v > 50 ? 1 : 0} 1 ${x} ${y} Z`, fill: '#ffcf5c', stroke: '#c9771d', 'stroke-width': 4 }));
  }
  return s;
}

export function mount(root, { sound, celebrate, el }) {
  let progresso = lerProgresso();
  let temaI = 0;
  let nivelI = 0;
  let q = null;
  let acertos = 0;
  let vistas = new Set();
  let corrida = 0;
  let ocupado = false;
  let acabou = false;
  let timers = [];
  let cena = { itens: [], fora: [], extra: {} };
  let total = 0;

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const esperar = (ms) => new Promise((r) => later(r, ms));
  vozPT(); // começa a carregar as vozes

  // ---------- Voz que espera pelo fim da frase ----------

  function falar(texto) {
    return new Promise((res) => {
      let feito = false;
      const fim = () => { if (!feito) { feito = true; res(); } };
      if (!sound.on || !('speechSynthesis' in window)) {
        later(fim, 350 + texto.length * 45);
        return;
      }
      later(fim, 1400 + texto.length * 100); // se a voz nunca disser que acabou
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(texto);
        u.lang = 'pt-PT';
        const v = vozPT();
        if (v) u.voice = v;
        u.rate = 0.9;
        u.pitch = 1.1;
        u.onend = fim;
        u.onerror = fim;
        speechSynthesis.speak(u);
      } catch { fim(); }
    });
  }

  function cancelar() {
    corrida++;
    ocupado = false;
    sound.stopSpeaking();
    jogo.classList.remove('ocupado');
  }

  /** Corre uma sequência (demonstração ou ajuda). Pára se outra começar. */
  async function correr(fn) {
    cancelar();
    const id = corrida;
    const s = {
      async falar(t) { await falar(t); if (id !== corrida) throw PARAR; },
      async esperar(ms) { await esperar(ms); if (id !== corrida) throw PARAR; },
    };
    ocupado = true;
    jogo.classList.add('ocupado');
    try {
      await fn(s);
    } catch (e) {
      if (e !== PARAR) throw e;
    }
    if (id === corrida) {
      ocupado = false;
      jogo.classList.remove('ocupado');
    }
  }

  // ---------- Ecrã dos temas ----------

  function ecraTemas() {
    cancelar();
    const botoes = TEMAS.map((t, i) => {
      const feitos = t.niveis.filter((_, j) => progresso[chave(i, j)]).length;
      return el('button', {
        class: 'big-btn ct-tema',
        style: `--tema:${t.cor}`,
        'aria-label': t.nome,
        onclick: () => { sound.play('tap'); abrirTema(i); },
      },
      el('span', { class: 'ct-tema-n' }, String(i + 1)),
      el('span', { class: 'ct-sinal-grande' }, t.sinal),
      el('span', { class: 'ct-tema-nome' }, t.nome),
      el('span', { class: 'ct-tema-estrelas' }, t.niveis.map((_, j) => (progresso[chave(i, j)] ? '⭐' : '○')).join('')),
      feitos === t.niveis.length ? el('span', { class: 'ct-tema-feito' }, '🏆') : null);
    });
    root.replaceChildren(
      el('div', { class: 'setup ct-setup' },
        el('div', { class: 'ct-hero', 'aria-hidden': 'true' }, '🍎🍎 + 🍎 = ❓'),
        el('div', { class: 'choice-row ct-temas' }, botoes),
        el('button', { class: 'pill-btn', onclick: () => falarTemas() }, '🔊'),
      ),
    );
    falarTemas();
  }

  function falarTemas() {
    sound.speak('Vamos aprender contas! Começa pelas de mais. Depois vêm as de menos, as de vezes, as de dividir e as percentagens.');
  }

  function abrirTema(i) {
    temaI = i;
    const primeiro = TEMAS[i].niveis.findIndex((_, j) => !progresso[chave(i, j)]);
    root.replaceChildren(jogo);
    abrirNivel(primeiro < 0 ? 0 : primeiro, true);
  }

  // ---------- Ecrã de jogo ----------

  const temaBtn = el('button', { class: 'ct-chip', 'aria-label': 'Escolher as contas', onclick: () => { sound.play('tap'); ecraTemas(); } });
  const niveisEl = el('div', { class: 'ct-niveis' });
  const estrelasEl = el('div', { class: 'ct-estrelas', 'aria-label': 'Respostas certas' });
  const btnAprender = el('button', { class: 'ct-ctl', 'aria-label': 'Aprender', onclick: () => { sound.play('tap'); demonstrar(false); } }, '🎓');
  const btnAjuda = el('button', { class: 'ct-ctl', 'aria-label': 'Ajuda', onclick: () => { sound.play('tap'); ajudar(false); } }, '💡');
  const btnOuvir = el('button', { class: 'ct-ctl', 'aria-label': 'Ouvir', onclick: () => { if (!ocupado && q) sound.speak(q.fala); } }, '🔊');
  const equacao = el('div', { class: 'ct-eq' });
  const palco = el('div', { class: 'ct-palco' });
  const respostas = el('div', { class: 'ct-respostas' });
  const btnVolta = el('button', {
    class: 'pill-btn ct-volta', 'aria-label': 'Dar um a cada prato', hidden: true,
    onclick: () => { if (!ocupado && !acabou) { darVolta(); sound.play('tap'); } },
  }, '🔄 1 a cada');
  const btnSaltar = el('button', { class: 'pill-btn primary ct-saltar', hidden: true, onclick: () => { sound.play('tap'); acabarDemo(); } }, 'Agora eu! 👉');
  const jogo = el('div', { class: 'play ct' },
    el('div', { class: 'ct-topo' }, temaBtn, niveisEl, estrelasEl, el('div', { class: 'ct-ctls' }, btnAprender, btnAjuda, btnOuvir)),
    equacao,
    palco,
    el('div', { class: 'ct-baixo' }, btnVolta, respostas, btnSaltar),
  );

  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => requestAnimationFrame(ajustar)) : null;
  ro?.observe(palco);
  window.addEventListener('resize', ajustar);

  function desenharTopo() {
    const t = TEMAS[temaI];
    jogo.style.setProperty('--tema', t.cor);
    temaBtn.textContent = t.sinal;
    niveisEl.replaceChildren(...t.niveis.map((_, j) => el('button', {
      class: `ct-nivel${j === nivelI ? ' now' : ''}${progresso[chave(temaI, j)] ? ' done' : ''}`,
      'aria-label': `Nível ${j + 1}`,
      onclick: () => { sound.play('tap'); abrirNivel(j, !progresso[chave(temaI, j)]); },
    }, progresso[chave(temaI, j)] ? '⭐' : String(j + 1))));
    desenharEstrelas();
  }

  function desenharEstrelas() {
    estrelasEl.replaceChildren(...Array.from({ length: PERGUNTAS_POR_NIVEL }, (_, i) => el('i', { class: i < acertos ? 'on' : '' }, '⭐')));
  }

  function abrirNivel(i, comDemo) {
    cancelar();
    nivelI = i;
    acertos = 0;
    vistas = new Set();
    desenharTopo();
    if (comDemo) demonstrar(true);
    else {
      perguntaNova();
      sound.speak(`${TEMAS[temaI].niveis[i].voz} ${q.fala}`);
    }
  }

  function perguntaNova() {
    const nq = novaPergunta(temaI, nivelI, vistas);
    vistas.add(chaveDe(nq));
    mostrar(nq);
  }

  // ---------- Mostrar uma pergunta ----------

  function mostrar(nq) {
    q = nq;
    acabou = false;
    total = 0;
    cena = { itens: [], fora: [], extra: {} };
    jogo.classList.remove('demo');
    btnSaltar.hidden = true;
    const partes = q.eq.map((t) => {
      if (t === '?') return el('span', { class: 'ct-slot' }, '?');
      const numero = typeof t === 'number' || /\d/.test(t);
      return el('span', { class: numero ? 'ct-n' : 'ct-s' }, String(t));
    });
    if (q.sufixo) partes.push(el('span', { class: 'ct-s' }, q.sufixo));
    equacao.replaceChildren(...partes);
    palco.replaceChildren(el('div', { class: 'ct-cena' }, construirCena()));
    btnVolta.hidden = q.tema !== 'dividir';
    respostas.replaceChildren(...q.opcoes.map((v) => {
      const b = el('button', { class: 'ct-resp', 'aria-label': `${v}${q.sufixo || ''}`, onclick: () => responder(v, b) },
        q.vista === 'pizza' ? miniPizza(v) : null,
        el('span', {}, `${v}${q.sufixo || ''}`));
      return b;
    }));
    ajustar();
  }

  /** Escolhe o tamanho da letra da cena para caber toda no espaço que há. */
  function ajustar() {
    const inner = palco.querySelector('.ct-cena');
    if (!inner) return;
    const W = palco.clientWidth;
    const H = palco.clientHeight;
    if (!W || !H) return;
    let lo = 10;
    let hi = 92;
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      inner.style.fontSize = `${mid}px`;
      if (inner.scrollHeight <= H && inner.scrollWidth <= W) lo = mid; else hi = mid;
    }
    inner.style.fontSize = `${Math.floor(lo)}px`;
  }

  // ---------- Coisas para contar ----------

  function registar(node, valor, extra = {}) {
    const it = { el: node, valor, contado: false, fora: false, ...extra };
    node.classList.add('ct-contavel');
    node.addEventListener('click', (e) => { e.stopPropagation(); tocarItem(it); });
    cena.itens.push(it);
    return it;
  }
  function marcarFora(it) {
    it.fora = true;
    it.el.classList.add('fora');
    it.el.classList.remove('ct-contavel');
    cena.fora.push(it);
  }
  const falaTotal = () => (q.sufixo ? `${total} por cento` : String(total));

  function contar(it, comEtiqueta = true) {
    if (it.contado || it.fora) return;
    it.contado = true;
    total += it.valor;
    it.el.classList.add('contado');
    if (!comEtiqueta) return;
    const b = el('span', { class: `ct-badge${it.pos ? ' abs' : ''}${it.lado ? ' lado' : ''}` }, `${total}${q.sufixo || ''}`);
    if (it.pos) { b.style.left = `${it.pos.x}%`; b.style.top = `${it.pos.y}%`; }
    (it.host || it.el).append(b);
    it.badge = b;
  }
  function zerarContagem() {
    total = 0;
    for (const it of cena.itens) {
      it.contado = false;
      it.el.classList.remove('contado', 'brilho');
      it.badge?.remove();
      it.badge = null;
    }
    palco.querySelectorAll('.destaque').forEach((n) => n.classList.remove('destaque'));
  }
  function tocarItem(it) {
    if (ocupado || acabou || it.contado || it.fora) return;
    contar(it);
    sound.play('tap');
    sound.speak(falaTotal(), { rate: 1 });
  }

  /** Conta em voz alta. Caixas de 10 cheias contam-se de uma vez. */
  async function contarTudo(s, itens) {
    const lista = itens.filter((it) => !it.fora).sort((x, y) => y.valor - x.valor);
    for (const it of lista) {
      if (it.contado) continue;
      const bloco = it.bloco?.filter((x) => !x.fora && !x.contado);
      if (bloco && bloco.length === 10) {
        bloco.forEach((x, j) => contar(x, j === 9));
        bloco.forEach((x) => x.el.classList.add('brilho'));
      } else {
        contar(it);
        it.el.classList.add('brilho');
      }
      sound.play('tap');
      await s.falar(falaTotal());
    }
  }

  const obj = (emoji) => el('span', { class: 'ct-obj' }, emoji);

  function construirCena() {
    switch (q.vista) {
      case 'soltos':
      case 'quadros':
      case 'barras':
        if (q.tema === 'somar') {
          return el('div', { class: 'ct-juntar' },
            grupoNumero(q.a, 0), el('span', { class: 'ct-op' }, '+'), grupoNumero(q.b, 0));
        }
        return el('div', { class: 'ct-juntar' }, grupoNumero(q.a, q.b));
      case 'grupos':
        return el('div', { class: 'ct-grupos' }, Array.from({ length: q.a }, () => {
          const g = el('div', { class: 'ct-prato' }, Array.from({ length: q.b }, () => obj(q.emoji)));
          registar(g, q.b);
          return g;
        }));
      case 'filas':
        return el('div', { class: 'ct-filas' }, Array.from({ length: q.a }, () => {
          const f = el('div', { class: 'ct-fila' }, Array.from({ length: q.b }, () => obj(q.emoji)));
          registar(f, q.b);
          return f;
        }));
      case 'dezenas':
        return el('div', { class: 'ct-grupos ct-dezenas' }, Array.from({ length: q.a }, () => {
          const b = barraDez();
          registar(b, 10);
          return b;
        }));
      case 'partilhar': return cenaPartilhar();
      case 'pizza': return cenaPizza();
      case 'barra': return cenaChocolate();
      case 'cem': return cenaCem();
      case 'partede': return cenaParteDe();
      default: return el('div');
    }
  }

  const barraDez = () => el('div', { class: 'ct-barra' }, Array.from({ length: 10 }, () => el('i')));

  /** O número `n` desenhado como coisas soltas, caixas de 10 ou barras de 10. Os últimos `fora` estão riscados. */
  function grupoNumero(n, fora) {
    if (q.vista === 'barras') {
      const t = Math.floor(n / 10);
      const u = n % 10;
      const tf = Math.floor(fora / 10);
      const uf = fora % 10;
      const barras = Array.from({ length: t }, (_, i) => {
        const b = barraDez();
        const it = registar(b, 10);
        if (i >= t - tf) marcarFora(it);
        return b;
      });
      const cubos = Array.from({ length: u }, (_, i) => {
        const c = el('div', { class: 'ct-cubo' });
        const it = registar(c, 1);
        if (i >= u - uf) marcarFora(it);
        return c;
      });
      return el('div', { class: 'ct-caixa ct-dez' }, el('div', { class: 'ct-barras' }, barras), cubos.length ? el('div', { class: 'ct-cubos' }, cubos) : null);
    }
    if (q.vista === 'quadros') {
      const quadros = [];
      for (let f = 0; f * 10 < n; f++) {
        const bloco = [];
        const cels = Array.from({ length: 10 }, (_, j) => {
          const idx = f * 10 + j;
          const cel = el('div', { class: 'ct-cel' });
          if (idx < n) {
            const o = obj(q.emoji);
            cel.append(o);
            const it = registar(o, 1, { bloco });
            if (idx >= n - fora) marcarFora(it);
            bloco.push(it);
          }
          return cel;
        });
        quadros.push(el('div', { class: 'ct-quadro' }, cels));
      }
      return el('div', { class: 'ct-caixa ct-quadros' }, quadros);
    }
    return el('div', { class: 'ct-caixa ct-soltos' }, Array.from({ length: n }, (_, i) => {
      const o = obj(q.emoji);
      const it = registar(o, 1);
      if (i >= n - fora) marcarFora(it);
      return o;
    }));
  }

  // ---------- Dividir: partilhar por pratos ----------

  function cenaPartilhar() {
    const taca = el('div', { class: 'ct-taca' });
    const cols = Math.ceil(Math.sqrt(q.resposta));
    const linhas = Math.ceil(q.resposta / cols);
    const pratos = Array.from({ length: q.b }, () => {
      const conta = el('span', { class: 'ct-badge ct-conta' }, '0');
      const p = el('div', { class: 'ct-prato ct-prato-div', style: `--cols:${cols};--linhas:${linhas}` }, conta);
      return { el: p, conta, n: 0 };
    });
    const objs = Array.from({ length: q.a }, () => {
      const o = obj(q.emoji);
      o.classList.add('ct-contavel');
      o.addEventListener('click', () => {
        if (ocupado || acabou || o.parentNode !== taca) return;
        darUm(o);
        sound.play('tap');
      });
      return o;
    });
    taca.append(...objs);
    cena.extra = { taca, pratos, objs, dados: 0 };
    return el('div', { class: 'ct-partilha' }, taca, el('div', { class: 'ct-pratos' }, pratos.map((p) => p.el)));
  }

  function darUm(o) {
    const x = cena.extra;
    const p = x.pratos[x.dados % x.pratos.length];
    x.dados++;
    p.el.insertBefore(o, p.conta);
    p.n++;
    p.conta.textContent = String(p.n);
    o.classList.remove('ct-contavel');
    o.classList.remove('salto');
    void o.offsetWidth;
    o.classList.add('salto');
    if (!x.taca.querySelector('.ct-obj')) {
      x.taca.classList.add('vazia');
      if (!ocupado) sound.speak('Já está! Quantos ficaram em cada prato?');
    }
  }
  function darVolta() {
    const x = cena.extra;
    for (let i = 0; i < x.pratos.length; i++) {
      const o = x.taca.querySelector('.ct-obj');
      if (o) darUm(o);
    }
  }
  function reporPartilha() {
    const x = cena.extra;
    x.dados = 0;
    x.taca.classList.remove('vazia');
    for (const o of x.objs) { o.classList.add('ct-contavel'); x.taca.append(o); }
    for (const p of x.pratos) { p.n = 0; p.conta.textContent = '0'; }
  }

  // ---------- Percentagens ----------

  function cenaPizza() {
    const s = svgEl('svg', { viewBox: '-4 -4 108 108', class: 'ct-pizza-svg' });
    s.append(svgEl('circle', { cx: 50, cy: 50, r: 49, class: 'ct-prato-pizza' }));
    const wrap = el('div', { class: 'ct-pizza' }, s);
    for (let i = 0; i < q.partes; i++) {
      const p = svgEl('path', { d: fatia(i, q.partes), class: i < q.k ? 'ct-fatia' : 'ct-vazia' });
      s.append(p);
      if (i < q.k) {
        for (const [r, d] of [[22, -0.18], [34, 0.2], [26, 0.32]]) {
          const c = meioFatia(i + d, q.partes, r);
          s.append(svgEl('circle', { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: 5, class: 'ct-pepe' }));
        }
        const m = meioFatia(i, q.partes, q.partes === 2 ? 30 : 32);
        registar(p, 100 / q.partes, { host: wrap, pos: { x: ((m.x + 4) / 108) * 100, y: ((m.y + 4) / 108) * 100 } });
      }
    }
    return wrap;
  }

  function cenaChocolate() {
    return el('div', { class: 'ct-choc' }, Array.from({ length: 10 }, (_, i) => {
      const c = el('div', { class: `ct-quad ${i < q.k ? 'cheio' : 'vazio'}` });
      if (i < q.k) registar(c, 10);
      return c;
    }));
  }

  function cenaCem() {
    const filas = Array.from({ length: 10 }, (_, r) => {
      const pintadas = Math.max(0, Math.min(10, q.n - r * 10));
      const cels = Array.from({ length: 10 }, (_, c) => el('i', { class: c < pintadas ? 'cheio' : '' }));
      const f = el('div', { class: 'ct-cem-fila' }, cels);
      if (pintadas === 10) registar(f, 10, { lado: true });
      else cels.slice(0, pintadas).forEach((c) => registar(c, 1));
      return f;
    });
    return el('div', { class: 'ct-cem' }, filas);
  }

  function cenaParteDe() {
    const cada = q.resposta;
    const primeira = [];
    const partes = Array.from({ length: q.partes }, (_, g) => el('div', { class: 'ct-parte' },
      el('span', { class: 'ct-parte-tag' }, `${q.p}%`),
      Array.from({ length: cada }, () => {
        const o = obj(q.emoji);
        const it = registar(o, 1);
        if (g === 0) primeira.push(it);
        return o;
      })));
    cena.extra = { primeira, caixa: partes[0] };
    return el('div', { class: 'ct-partes' }, partes);
  }

  // ---------- Explicar (demonstração e ajuda) ----------

  async function explicar(s) {
    zerarContagem();
    if (q.tema === 'somar') {
      await s.falar(q.vista === 'barras'
        ? `Temos ${q.a} e mais ${q.b}. Cada barra vale 10 e cada quadradinho vale 1. Primeiro as barras!`
        : `Temos ${q.a} e mais ${q.b}. ${q.vista === 'quadros' ? 'Cada caixa leva 10. ' : ''}Vamos juntar e contar tudo!`);
      await contarTudo(s, cena.itens);
    } else if (q.tema === 'subtrair') {
      for (const it of cena.fora) { it.el.classList.remove('fora'); it.fora = false; }
      await s.falar(`Temos ${q.a}. Vamos tirar ${q.b}.`);
      for (const it of [...cena.fora].reverse()) {
        it.fora = true;
        it.el.classList.add('fora');
        sound.play('p2');
        await s.esperar(cena.fora.length > 6 ? 200 : 380);
      }
      await s.falar('Quantos ficaram? Vamos contar.');
      await contarTudo(s, cena.itens);
    } else if (q.tema === 'multiplicar') {
      await s.falar(q.vista === 'dezenas'
        ? `São ${q.a} barras de 10. Contamos de 10 em 10.`
        : `São ${q.a} ${q.vista === 'filas' ? 'filas' : 'grupos'} com ${q.b} em cada. Contamos de ${q.b} em ${q.b}.`);
      await contarTudo(s, cena.itens);
    } else if (q.tema === 'dividir') {
      reporPartilha();
      await s.falar(`Temos ${q.a} para ${q.b} pratos. Damos um a cada prato, à vez.`);
      while (cena.extra.taca.querySelector('.ct-obj')) {
        for (let i = 0; i < q.b; i++) {
          const o = cena.extra.taca.querySelector('.ct-obj');
          if (o) { darUm(o); sound.play('tap'); }
          await s.esperar(q.a > 15 ? 160 : 280);
        }
        await s.esperar(200);
      }
      await s.falar(`Acabou! Cada prato ficou com ${q.resposta}.`);
    } else if (q.vista === 'pizza') {
      await s.falar(`A pizza inteira é 100 por cento. Está cortada em ${q.partes} partes iguais. Cada parte é ${100 / q.partes} por cento.`);
      await contarTudo(s, cena.itens);
    } else if (q.vista === 'barra') {
      await s.falar('O chocolate inteiro é 100 por cento. Tem 10 quadrados e cada um é 10 por cento. Contamos de 10 em 10.');
      await contarTudo(s, cena.itens);
    } else if (q.vista === 'cem') {
      await s.falar('O quadro tem 100 quadradinhos. Cada um é 1 por cento. Uma fila cheia é 10 por cento.');
      await contarTudo(s, cena.itens);
    } else if (q.vista === 'partede') {
      const nomes = { 50: 'Partimos em 2 partes iguais: cada parte é metade.', 25: 'Partimos em 4 partes iguais.', 10: 'Partimos em 10 partes iguais.' };
      await s.falar(`${q.p} por cento de ${q.n}. ${nomes[q.p]} Contamos o que tem uma parte.`);
      cena.extra.caixa.classList.add('destaque');
      await contarTudo(s, cena.extra.primeira);
    }
    await s.falar(q.frase);
  }

  function preencher() {
    const slot = equacao.querySelector('.ct-slot');
    slot.textContent = String(q.resposta);
    slot.classList.add('cheio');
  }

  function demonstrar(inicio) {
    acabou = false;
    const t = TEMAS[temaI];
    const nivel = t.niveis[nivelI];
    correr(async (s) => {
      mostrar(novaPergunta(temaI, nivelI));
      jogo.classList.add('demo');
      btnSaltar.hidden = false;
      await s.falar(inicio && nivelI === 0 ? `${t.voz} ${nivel.voz} Vê como se faz.` : `${nivel.voz} Vê como se faz.`);
      await explicar(s);
      preencher();
      respostas.querySelectorAll('.ct-resp').forEach((b, i) => { if (q.opcoes[i] === q.resposta) b.classList.add('certo'); });
      await s.esperar(500);
      await s.falar('Agora é a tua vez!');
      acabarDemo();
    });
  }

  function acabarDemo() {
    cancelar();
    perguntaNova();
    sound.speak(q.fala);
  }

  function ajudar(errou) {
    if (acabou || !q || jogo.classList.contains('demo')) return;
    correr(async (s) => {
      if (errou) await s.falar('Ainda não. Vamos ver juntos!');
      await explicar(s);
      await s.falar('Toca na resposta certa!');
    });
  }

  // ---------- Responder ----------

  function responder(v, botao) {
    if (ocupado || acabou || botao.disabled) return;
    if (v === q.resposta) {
      acabou = true;
      botao.classList.add('certo');
      preencher();
      sound.play('p1');
      acertos++;
      desenharEstrelas();
      correr(async (s) => {
        await s.falar(`Boa! ${q.frase}`);
        await s.esperar(250);
        if (acertos >= PERGUNTAS_POR_NIVEL) fimDoNivel();
        else { perguntaNova(); sound.speak(q.fala); }
      });
    } else {
      botao.disabled = true;
      botao.classList.add('errado');
      sound.play('oops');
      ajudar(true);
    }
  }

  function fimDoNivel() {
    acabou = true;
    btnVolta.hidden = true;
    progresso[chave(temaI, nivelI)] = true;
    guardarProgresso(progresso);
    desenharTopo();
    celebrate();
    sound.play('win');
    const t = TEMAS[temaI];
    const ultimo = nivelI === t.niveis.length - 1;
    const seguinteTema = TEMAS[temaI + 1];
    const seguinte = () => {
      sound.play('tap');
      if (!ultimo) abrirNivel(nivelI + 1, !progresso[chave(temaI, nivelI + 1)]);
      else if (seguinteTema) { temaI++; abrirNivel(0, !progresso[chave(temaI, 0)]); }
      else ecraTemas();
    };
    palco.append(el('div', { class: 'ct-fim' },
      el('div', { class: 'ct-fim-estrela' }, ultimo ? '🏆' : '⭐'),
      el('div', { class: 'choice-row' },
        el('button', { class: 'big-btn', 'aria-label': 'Outra vez', onclick: () => { sound.play('tap'); abrirNivel(nivelI, false); } },
          el('span', { class: 'big-emoji' }, '🔁')),
        el('button', { class: 'big-btn ct-seguinte', 'aria-label': 'Seguinte', onclick: seguinte },
          el('span', { class: 'big-emoji' }, ultimo && seguinteTema ? seguinteTema.sinal : '▶️')))));
    sound.speak(ultimo
      ? (seguinteTema ? `Fantástico! Já sabes ${t.contas}! A seguir vêm ${seguinteTema.contas}.` : 'Fantástico! Já sabes fazer todas as contas!')
      : 'Muito bem! Ganhaste uma estrela! Vamos para o nível seguinte?');
  }

  ecraTemas();

  return () => {
    corrida++;
    timers.forEach(clearTimeout);
    timers = [];
    sound.stopSpeaking();
    ro?.disconnect();
    window.removeEventListener('resize', ajustar);
  };
}
