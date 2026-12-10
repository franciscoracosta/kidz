import { MUNDOS, PERGUNTAS_POR_NIVEL, novaPergunta, chaveDe, decompor } from './logic.js';

// Contar até 1000: aprender os números aos poucos. 3 mundos (até 10, até 100,
// até 1000) com níveis de 5 perguntas: contar coisas e blocos (cubinho = 1,
// barra = 10, placa = 100), número seguinte, contar de 10 em 10 e de 100 em 100,
// ouvir um número e tocar nele, e a reta dos números com um sapo que salta.
// Cada nível começa com uma demonstração com a voz do iPad.
// Cores das casas: unidades verde, dezenas azul, centenas laranja, milhares roxo.

const GUARDAR = 'kidz:mil';
const PARAR = Symbol('parar');
const CASAS = ['u', 'd', 'c', 'm'];

function lerProgresso() {
  try { return JSON.parse(localStorage.getItem(GUARDAR)) || {}; } catch { return {}; }
}
function guardarProgresso(p) {
  try { localStorage.setItem(GUARDAR, JSON.stringify(p)); } catch { /* sem armazenamento */ }
}
const chave = (m, n) => `${MUNDOS[m].id}:${n}`;

function vozPT() {
  try {
    const v = speechSynthesis.getVoices();
    return v.find((x) => /^pt[-_]pt/i.test(x.lang)) || v.find((x) => /^pt/i.test(x.lang)) || null;
  } catch { return null; }
}

export function mount(root, { sound, celebrate, el }) {
  let progresso = lerProgresso();
  let mundoI = 0;
  let nivelI = 0;
  let q = null;
  let acertos = 0;
  let vistas = new Set();
  let corrida = 0;
  let ocupado = false;
  let acabou = false;
  let timers = [];
  let itens = [];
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

  // ---------- Peças de desenho ----------

  /** Número com cada algarismo da cor da sua casa (unidades, dezenas, centenas, milhares). */
  function numero(n) {
    const s = String(n);
    return el('span', { class: 'ml-num' }, [...s].map((a, i) => el('span', { class: `ml-${CASAS[s.length - 1 - i]}` }, a)));
  }

  const cubo = () => el('div', { class: 'ml-cubo' });
  const barra = () => el('div', { class: 'ml-barra' });
  const placa = () => el('div', { class: 'ml-placa' });

  /** Coisa que se pode tocar para contar. */
  function registar(node, valor) {
    const it = { el: node, valor, contado: false };
    node.classList.add('ml-contavel');
    node.addEventListener('click', (e) => { e.stopPropagation(); tocarItem(it); });
    itens.push(it);
    return it;
  }

  /** O número `n` feito com blocos: placas de 100, barras de 10 e cubinhos de 1. */
  function blocos(n, novo = null) {
    const { c, d, u } = decompor(n);
    const grupos = [];
    if (c) grupos.push(el('div', { class: `ml-placas${c > 5 ? ' duas' : ''}` }, Array.from({ length: c }, (_, i) => {
      const p = placa();
      registar(p, 100);
      if (novo === 'c' && i === c - 1) p.classList.add('ml-novo');
      return p;
    })));
    if (d) grupos.push(el('div', { class: 'ml-barras' }, Array.from({ length: d }, (_, i) => {
      const b = barra();
      registar(b, 10);
      if (novo === 'd' && i === d - 1) b.classList.add('ml-novo');
      return b;
    })));
    if (u) grupos.push(el('div', { class: 'ml-cubos' }, Array.from({ length: u }, (_, i) => {
      const k = cubo();
      registar(k, 1);
      if (novo === 'u' && i === u - 1) k.classList.add('ml-novo');
      return k;
    })));
    if (!grupos.length) grupos.push(el('div', { class: 'ml-zero' }, '0'));
    return el('div', { class: 'ml-blocos' }, grupos);
  }

  function coisas(n, vista) {
    if (vista === 'quadro') {
      return el('div', { class: 'ml-quadro' }, Array.from({ length: 10 }, (_, i) => {
        const cel = el('div', { class: 'ml-cel' });
        if (i < n) {
          const o = el('span', { class: 'ml-obj' }, q.emoji);
          registar(o, 1);
          cel.append(o);
        }
        return cel;
      }));
    }
    return el('div', { class: 'ml-soltos' }, Array.from({ length: n }, () => {
      const o = el('span', { class: 'ml-obj' }, q.emoji);
      registar(o, 1);
      return o;
    }));
  }

  /** Reta dos números de 0 a 10 × passo, com a seta na marca k e um sapo para saltar. */
  function cenaReta() {
    const sapo = el('span', { class: 'ml-sapo', 'aria-hidden': 'true' }, '🐸');
    const marcas = Array.from({ length: 11 }, (_, i) => {
      const valor = i * q.passo;
      const mostrar = i === 0 || i === 10 || (i === 5 && q.k !== 5);
      const b = el('button', {
        class: `ml-marca${i === q.k ? ' alvo' : ''}`,
        style: `left:${4 + i * 9.2}%`,
        'aria-label': i === q.k ? 'Seta' : String(valor),
        onclick: () => {
          if (ocupado || acabou) return;
          b.classList.add('ml-luz');
          sound.play('tap');
          sound.speak(String(valor), { rate: 1 });
        },
      },
      el('i', { class: 'ml-risco' }),
      i === q.k ? el('span', { class: 'ml-seta' }, '⬇️') : null,
      el('span', { class: 'ml-etiq' }, i === q.k ? '?' : mostrar ? numero(valor) : ''));
      return b;
    });
    sapo.style.left = '4%';
    return el('div', { class: 'ml-reta' }, el('i', { class: 'ml-linha' }), marcas, sapo);
  }

  // ---------- Ecrã dos mundos ----------

  function ecraMundos() {
    cancelar();
    const botoes = MUNDOS.map((m, i) => {
      const feitos = m.niveis.filter((_, j) => progresso[chave(i, j)]).length;
      return el('button', {
        class: 'big-btn ml-mundo',
        style: `--tema:${m.cor}`,
        'aria-label': m.nome,
        onclick: () => { sound.play('tap'); abrirMundo(i); },
      },
      el('span', { class: 'ml-mundo-n' }, String(i + 1)),
      el('span', { class: 'ml-sinal-grande' }, m.sinal),
      el('span', { class: 'ml-mundo-nome' }, m.nome),
      el('span', { class: 'ml-mundo-estrelas' }, m.niveis.map((_, j) => (progresso[chave(i, j)] ? '⭐' : '○')).join('')),
      feitos === m.niveis.length ? el('span', { class: 'ml-mundo-feito' }, '🏆') : null);
    });
    root.replaceChildren(
      el('div', { class: 'setup ml-setup' },
        el('div', { class: 'ml-hero', 'aria-hidden': 'true' },
          el('span', { class: 'ml-hero-p' }, cubo(), el('b', {}, '1')),
          el('span', { class: 'ml-hero-p' }, barra(), el('b', {}, '10')),
          el('span', { class: 'ml-hero-p' }, placa(), el('b', {}, '100')),
          el('span', { class: 'ml-hero-mil' }, '1000')),
        el('div', { class: 'choice-row ml-mundos' }, botoes),
        el('button', { class: 'pill-btn', 'aria-label': 'Ouvir', onclick: () => falarMundos() }, '🔊'),
      ),
    );
    falarMundos();
  }

  function falarMundos() {
    sound.speak('Vamos aprender a contar até 1000! Começa pelo 10. Depois vem o 100 e depois o 1000.');
  }

  function abrirMundo(i) {
    mundoI = i;
    const primeiro = MUNDOS[i].niveis.findIndex((_, j) => !progresso[chave(i, j)]);
    root.replaceChildren(jogo);
    abrirNivel(primeiro < 0 ? 0 : primeiro, true);
  }

  // ---------- Ecrã de jogo ----------

  const mundoBtn = el('button', { class: 'ml-chip', 'aria-label': 'Escolher o mundo', onclick: () => { sound.play('tap'); ecraMundos(); } });
  const niveisEl = el('div', { class: 'ml-niveis' });
  const estrelasEl = el('div', { class: 'ml-estrelas', 'aria-label': 'Respostas certas' });
  const btnAprender = el('button', { class: 'ml-ctl', 'aria-label': 'Aprender', onclick: () => { sound.play('tap'); demonstrar(false); } }, '🎓');
  const btnAjuda = el('button', { class: 'ml-ctl', 'aria-label': 'Ajuda', onclick: () => { sound.play('tap'); ajudar(false); } }, '💡');
  const btnOuvir = el('button', { class: 'ml-ctl', 'aria-label': 'Ouvir', onclick: () => { if (!ocupado && q) sound.speak(q.fala); } }, '🔊');
  const pergunta = el('div', { class: 'ml-pergunta' });
  const palco = el('div', { class: 'ml-palco' });
  const respostas = el('div', { class: 'ml-respostas' });
  const btnSaltar = el('button', { class: 'pill-btn primary ml-saltar', hidden: true, onclick: () => { sound.play('tap'); acabarDemo(); } }, 'Agora eu! 👉');
  const jogo = el('div', { class: 'play ml' },
    el('div', { class: 'ml-topo' }, mundoBtn, niveisEl, estrelasEl, el('div', { class: 'ml-ctls' }, btnAprender, btnAjuda, btnOuvir)),
    pergunta,
    palco,
    el('div', { class: 'ml-baixo' }, respostas, btnSaltar),
  );

  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => requestAnimationFrame(ajustar)) : null;
  ro?.observe(palco);
  window.addEventListener('resize', ajustar);

  function desenharTopo() {
    const m = MUNDOS[mundoI];
    jogo.style.setProperty('--tema', m.cor);
    mundoBtn.textContent = m.sinal;
    niveisEl.replaceChildren(...m.niveis.map((_, j) => el('button', {
      class: `ml-nivel${j === nivelI ? ' now' : ''}${progresso[chave(mundoI, j)] ? ' done' : ''}`,
      'aria-label': `Nível ${j + 1}`,
      onclick: () => { sound.play('tap'); abrirNivel(j, !progresso[chave(mundoI, j)]); },
    }, progresso[chave(mundoI, j)] ? '⭐' : String(j + 1))));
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
      sound.speak(`${MUNDOS[mundoI].niveis[i].voz} ${q.fala}`);
    }
  }

  function perguntaNova() {
    const nq = novaPergunta(mundoI, nivelI, vistas);
    vistas.add(chaveDe(nq));
    mostrar(nq);
  }

  // ---------- Mostrar uma pergunta ----------

  const slot = () => el('span', { class: 'ml-slot' }, '?');

  function cartao(v) {
    if (v === null) return slot();
    return el('button', {
      class: 'ml-cartao',
      'aria-label': String(v),
      onclick: () => { if (!ocupado && !acabou) { sound.play('tap'); sound.speak(String(v), { rate: 1 }); } },
    }, numero(v));
  }

  function mostrar(nq) {
    q = nq;
    acabou = false;
    jogo.classList.remove('demo');
    btnSaltar.hidden = true;
    jogo.dataset.tipo = q.tipo;

    if (q.tipo === 'seguinte' || q.tipo === 'saltos') {
      pergunta.replaceChildren(el('div', { class: 'ml-fila' }, q.fila.map(cartao)));
    } else if (q.tipo === 'ouvir') {
      pergunta.replaceChildren(
        el('button', { class: 'ml-ouvir', 'aria-label': 'Ouvir o número', onclick: () => { if (!ocupado) { sound.play('tap'); sound.speak(q.fala); } } }, '🔊'),
        slot());
    } else {
      pergunta.replaceChildren(el('span', { class: 'ml-igual' }, '='), slot());
    }
    pintarPalco();
    respostas.replaceChildren(...q.opcoes.map((v) => {
      const b = el('button', { class: 'ml-resp', 'aria-label': String(v), onclick: () => responder(v, b) }, numero(v));
      return b;
    }));
  }

  /** Desenha o palco da pergunta (ou, com `valor`, os blocos desse número). */
  function pintarPalco(valor = null, novo = null) {
    itens = [];
    total = 0;
    let cena;
    let fixa = false;
    if (valor !== null) cena = blocos(valor, novo);
    else if (q.tipo === 'contar') cena = q.vista === 'blocos' ? blocos(q.n) : coisas(q.n, q.vista);
    else if (q.tipo === 'seguinte' || q.tipo === 'saltos') cena = blocos(q.n);
    else if (q.tipo === 'ouvir') { cena = el('div', { class: 'ml-orelha', 'aria-hidden': 'true' }, '👂'); fixa = true; }
    else { cena = cenaReta(); fixa = true; }
    palco.replaceChildren(el('div', { class: `ml-cena${fixa ? ' fixa' : ''}` }, cena));
    ajustar();
  }

  /** Escolhe o tamanho da letra da cena para caber toda no espaço que há. */
  function ajustar() {
    const inner = palco.querySelector('.ml-cena');
    if (!inner || inner.classList.contains('fixa')) return;
    const W = palco.clientWidth;
    const H = palco.clientHeight;
    if (!W || !H) return;
    let lo = 6;
    let hi = 80;
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      inner.style.fontSize = `${mid}px`;
      if (inner.scrollHeight <= H && inner.scrollWidth <= W) lo = mid; else hi = mid;
    }
    inner.style.fontSize = `${Math.floor(lo)}px`;
  }

  // ---------- Contar a tocar ----------

  function contar(it) {
    if (it.contado) return;
    it.contado = true;
    total += it.valor;
    it.el.classList.add('ml-contado');
    // Só o último contado mostra o total, para os números não ficarem uns por cima dos outros.
    palco.querySelectorAll('.ml-badge').forEach((b) => b.remove());
    it.el.append(el('span', { class: 'ml-badge' }, String(total)));
  }
  function zerarContagem() {
    total = 0;
    for (const it of itens) {
      it.contado = false;
      it.el.classList.remove('ml-contado', 'ml-brilho');
    }
    palco.querySelectorAll('.ml-badge').forEach((b) => b.remove());
  }
  function tocarItem(it) {
    if (ocupado || acabou || it.contado) return;
    contar(it);
    sound.play('tap');
    sound.speak(String(total), { rate: 1 });
  }

  /** Conta em voz alta: primeiro as placas, depois as barras, depois os cubinhos. */
  async function contarTudo(s) {
    const lista = [...itens].sort((x, y) => y.valor - x.valor);
    for (const it of lista) {
      if (it.contado) continue;
      contar(it);
      it.el.classList.add('ml-brilho');
      sound.play('tap');
      await s.falar(String(total));
    }
  }

  async function contarBlocos(s, n) {
    const { c, d, u } = decompor(n);
    const ordem = [c && 'as placas de 100', d && 'as barras de 10', u && 'os cubinhos'].filter(Boolean);
    if (ordem.length > 1) await s.falar(`Primeiro ${ordem.slice(0, -1).join(', depois ')} e depois ${ordem.at(-1)}.`);
    await contarTudo(s);
  }

  // ---------- Explicar (demonstração e ajuda) ----------

  async function explicar(s) {
    if (q.tipo === 'contar') {
      pintarPalco();
      if (q.vista === 'blocos') {
        await contarBlocos(s, q.n);
        if (q.n === 1000) await s.falar('10 placas de 100 fazem 1000! Mil!');
      } else {
        await s.falar(q.vista === 'quadro' ? 'A caixa leva 10. Vamos contar um a um.' : 'Vamos contar um a um.');
        await contarTudo(s);
      }
    } else if (q.tipo === 'seguinte') {
      const vistos = q.fila.filter((v) => v !== null);
      await s.falar(q.antes ? 'Contamos para trás.' : 'Vamos contar.');
      const cartoes = [...pergunta.querySelectorAll('.ml-cartao')];
      const ordem = q.antes ? [...cartoes].reverse() : cartoes;
      const valores = q.antes ? [...vistos].reverse() : vistos;
      for (let i = 0; i < ordem.length; i++) {
        ordem[i].classList.add('ml-luz');
        await s.falar(String(valores[i]));
      }
      if (q.antes) {
        pintarPalco(q.resposta);
        await s.falar(`Tiramos um cubinho ao ${q.n}...`);
      } else if (q.resposta % 100 === 0) {
        pintarPalco(q.resposta, q.resposta === 1000 ? null : 'c');
        await s.falar(q.resposta === 1000
          ? 'Juntamos mais um! As 10 barras fazem mais uma placa, e 10 placas fazem 1000!'
          : 'Juntamos mais um cubinho. 10 cubinhos fazem uma barra, e 10 barras fazem mais uma placa de 100!');
      } else if (q.cruza) {
        pintarPalco(q.resposta, 'd');
        await s.falar('Juntamos mais um cubinho. 10 cubinhos fazem mais uma barra de 10!');
      } else {
        pintarPalco(q.resposta, 'u');
        await s.falar('Juntamos mais um cubinho.');
      }
    } else if (q.tipo === 'saltos') {
      await s.falar(`Contamos de ${q.passo} em ${q.passo}.`);
      const cartoes = [...pergunta.querySelectorAll('.ml-cartao')];
      for (let i = 0; i < cartoes.length; i++) {
        cartoes[i].classList.add('ml-luz');
        await s.falar(String(q.fila[i]));
      }
      pintarPalco(q.resposta, q.passo === 100 ? 'c' : 'd');
      await s.falar(q.passo === 100 ? 'Mais uma placa de 100!' : 'Mais uma barra de 10!');
    } else if (q.tipo === 'ouvir') {
      await s.falar(`Ouve: ${q.n}.`);
      pintarPalco(q.n);
      if (q.n > 0) await contarBlocos(s, q.n);
    } else if (q.tipo === 'reta') {
      pintarPalco();
      const sapo = palco.querySelector('.ml-sapo');
      const marcas = [...palco.querySelectorAll('.ml-marca')];
      await s.falar(`Cada salto do sapo vale ${q.passo}. Vamos saltar!`);
      for (let i = 0; i <= q.k; i++) {
        sapo.style.left = marcas[i].style.left;
        marcas[i].classList.add('ml-luz');
        sound.play('tap');
        await s.falar(String(i * q.passo));
      }
    }
    await s.falar(q.frase);
  }

  function preencher() {
    pergunta.querySelectorAll('.ml-slot').forEach((sl) => {
      sl.replaceChildren(numero(q.resposta));
      sl.classList.add('cheio');
    });
    const alvo = palco.querySelector('.ml-marca.alvo .ml-etiq');
    if (alvo) alvo.replaceChildren(numero(q.resposta));
  }

  function demonstrar(inicio) {
    acabou = false;
    const m = MUNDOS[mundoI];
    const nivel = m.niveis[nivelI];
    correr(async (s) => {
      mostrar(novaPergunta(mundoI, nivelI));
      jogo.classList.add('demo');
      btnSaltar.hidden = false;
      await s.falar(inicio && nivelI === 0 ? `${m.voz} ${nivel.voz} Vê como se faz.` : `${nivel.voz} Vê como se faz.`);
      await s.falar(q.fala);
      await explicar(s);
      preencher();
      respostas.querySelectorAll('.ml-resp').forEach((b, i) => { if (q.opcoes[i] === q.resposta) b.classList.add('certo'); });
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
    progresso[chave(mundoI, nivelI)] = true;
    guardarProgresso(progresso);
    desenharTopo();
    celebrate();
    sound.play('win');
    const m = MUNDOS[mundoI];
    const ultimo = nivelI === m.niveis.length - 1;
    const seguinteMundo = MUNDOS[mundoI + 1];
    const seguinte = () => {
      sound.play('tap');
      if (!ultimo) abrirNivel(nivelI + 1, !progresso[chave(mundoI, nivelI + 1)]);
      else if (seguinteMundo) { mundoI++; abrirNivel(0, !progresso[chave(mundoI, 0)]); }
      else ecraMundos();
    };
    palco.append(el('div', { class: 'ml-fim' },
      el('div', { class: 'ml-fim-estrela' }, ultimo ? '🏆' : '⭐'),
      el('div', { class: 'choice-row' },
        el('button', { class: 'big-btn', 'aria-label': 'Outra vez', onclick: () => { sound.play('tap'); abrirNivel(nivelI, false); } },
          el('span', { class: 'big-emoji' }, '🔁')),
        el('button', { class: 'big-btn ml-seguinte', 'aria-label': 'Seguinte', onclick: seguinte },
          el('span', { class: 'big-emoji' }, ultimo && seguinteMundo ? seguinteMundo.sinal : '▶️')))));
    sound.speak(ultimo
      ? (seguinteMundo ? `Fantástico! Já sabes ${m.ate}! A seguir vamos ${seguinteMundo.ate}.` : 'Fantástico! Já sabes contar até 1000!')
      : 'Muito bem! Ganhaste uma estrela! Vamos para o nível seguinte?');
  }

  ecraMundos();

  return () => {
    corrida++;
    timers.forEach(clearTimeout);
    timers = [];
    sound.stopSpeaking();
    ro?.disconnect();
    window.removeEventListener('resize', ajustar);
  };
}
