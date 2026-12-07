// Os Dentes: uma boca aberta com dentes em falta. A criança arrasta cada dente
// (incisivo, canino, pré-molar, molar) do seu monte para o sítio certo.
// A Fada Dentinha ajuda e dá uma moeda no fim de cada nível.
import { LARGURA, ALTURA, TIPOS, NIVEIS, montarNivel, montes, largar, proximoNivel } from './logic.js';
import { svgDente, iconeDente, svgBoca, svgFada, svgMoeda } from './desenhos.js';

const FEITOS_KEY = 'kidz:dentes:feitos';
const NS = 'http://www.w3.org/2000/svg';

function lerFeitos() {
  try {
    const v = JSON.parse(localStorage.getItem(FEITOS_KEY) || '[]');
    return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : [];
  } catch { return []; }
}
function guardarFeitos(feitos) {
  try { localStorage.setItem(FEITOS_KEY, JSON.stringify(feitos)); } catch { /* sem armazenamento */ }
}

function html(el, tag, conteudo, attrs = {}) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (conteudo) n.innerHTML = conteudo;
  if (el) el.append(n);
  return n;
}

export function mount(root, { sound, celebrate, el }) {
  let feitos = lerFeitos();
  let timers = [];
  let limpezas = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function parar() {
    timers.forEach(clearTimeout);
    timers = [];
    limpezas.forEach((f) => f());
    limpezas = [];
  }

  const fadaEl = (cls = '') => {
    const f = el('div', { class: `dentes-fada ${cls}`.trim(), 'aria-hidden': 'true' });
    f.innerHTML = svgFada;
    return f;
  };
  const moedaEl = (cls = '') => {
    const m = el('span', { class: `dentes-moeda ${cls}`.trim(), 'aria-hidden': 'true' });
    m.innerHTML = svgMoeda;
    return m;
  };

  // ---------- Escolher o nível ----------

  function menu() {
    parar();
    const prox = proximoNivel(feitos);
    const cartoes = NIVEIS.map((nv, i) => {
      const tipos = montes(montarNivel(i)).map((m) => m.tipo);
      const total = montarNivel(i).filter((s) => s.vazio).length;
      const icones = el('span', { class: 'dentes-card-icones' });
      for (const t of tipos) {
        const ic = el('span', { class: 'dentes-icone', style: `--cor:${TIPOS[t].cor}` });
        ic.innerHTML = iconeDente(t);
        icones.append(ic);
      }
      const feito = feitos.includes(i);
      return el('button', {
        class: `dentes-card${i === prox ? ' proximo' : ''}${feito ? ' feito' : ''}${nv.denticao === 'adulto' ? ' adulto' : ''}`,
        onclick: () => { sound.play('tap'); jogar(i); },
      },
      el('span', { class: 'dentes-card-tag' }, nv.denticao === 'adulto' ? '🧑 Crescido' : '🧒 De leite'),
      icones,
      el('span', { class: 'dentes-card-nome' }, `${i + 1}. ${nv.titulo}`),
      el('span', { class: 'dentes-card-info' }, feito ? moedaEl('mini') : null, `${total} dentes`));
    });
    const moedas = el('span', { class: 'dentes-moedas' }, moedaEl(), `${feitos.length}`);
    root.replaceChildren(
      el('div', { class: 'setup dentes-setup' },
        el('div', { class: 'dentes-ola' }, fadaEl('menu'),
          el('div', {},
            el('h2', { class: 'setup-question' }, 'Põe os dentes no sítio!'),
            el('p', { class: 'dentes-ola-texto' }, 'Por cada boca completa, a Fada Dentinha dá-te uma moeda.'),
            moedas)),
        el('div', { class: 'dentes-cards' }, cartoes),
      ),
    );
    sound.speak('Olá! Eu sou a Fada Dentinha. Escolhe uma boca e põe os dentes no sítio certo. Por cada boca completa, dou-te uma moeda!');
  }

  // ---------- Jogar um nível ----------

  function jogar(nivel) {
    parar();
    const nv = NIVEIS[nivel];
    const lista = montarNivel(nivel);
    const total = lista.filter((s) => s.vazio).length;
    const contagem = Object.fromEntries(montes(lista).map((m) => [m.tipo, m.n]));
    const grossura = Math.max(...lista.map((s) => s.h)) + 14;
    let acabou = false;
    let arrasto = null;

    // --- a boca ---
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${LARGURA} ${ALTURA}`);
    svg.setAttribute('class', 'dentes-boca');
    html(svg, 'g', svgBoca(grossura));
    const gSitios = html(svg, 'g');
    const gDentes = html(svg, 'g');
    const gBrilho = html(svg, 'g');

    const transf = (s) => `translate(${s.x} ${s.y}) rotate(${s.rot})`;
    const nodosSitio = new Map();
    const pintarDente = (s, novo = false) => {
      const g = html(gDentes, 'g', svgDente(s.tipo, s.w, s.h), {
        transform: transf(s), class: `dentes-dente${novo ? ' novo' : ''}`, 'data-id': s.id,
      });
      return g;
    };
    for (const s of lista) {
      if (s.vazio) {
        const cor = nv.cores ? TIPOS[s.tipo].cor : '#c7b7a8';
        const g = html(gSitios, 'g', '', { transform: transf(s), class: 'dentes-sitio' });
        html(g, 'path', '', {
          d: svgDente(s.tipo, s.w, s.h).match(/d="([^"]+)"/)[1],
          fill: nv.cores ? `${cor}33` : '#8a2c3e', stroke: cor, 'stroke-width': '3', 'stroke-dasharray': '7 5',
        });
        nodosSitio.set(s.id, g);
      } else {
        pintarDente(s);
      }
    }

    // --- montes de dentes ---
    const montesEl = el('div', { class: 'dentes-montes' });
    const botoesMonte = {};
    for (const tipo of Object.keys(contagem)) {
      const ic = el('span', { class: 'dentes-icone' });
      ic.innerHTML = iconeDente(tipo);
      const n = el('span', { class: 'dentes-n' }, `${contagem[tipo]}`);
      const b = el('div', {
        class: 'dentes-monte', role: 'button', 'aria-label': TIPOS[tipo].nome, style: `--cor:${TIPOS[tipo].cor}`,
      }, ic, el('span', { class: 'dentes-monte-nome' }, TIPOS[tipo].nome), n);
      b.addEventListener('pointerdown', (e) => pegar(e, tipo));
      montesEl.append(b);
      botoesMonte[tipo] = { b, n };
    }

    const contador = el('span', { class: 'stars-box' });
    const nivelBox = el('span', { class: 'stars-box level-box' }, `Nível ${nivel + 1}/${NIVEIS.length}`);
    const mensagem = el('p', { class: 'message' });
    const fada = fadaEl('jogo');
    const palco = el('div', { class: 'dentes-palco' }, svg, montesEl, fada);
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => ajudar() }, '🧚 Ajuda');
    const acoes = el('div', { class: 'actions' },
      el('button', { class: 'pill-btn', onclick: () => sound.speak(nv.fala) }, '🔊 Ouvir'),
      ajudaBtn,
      el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '🦷 Bocas'),
    );
    root.replaceChildren(
      el('div', { class: 'play dentes' },
        el('div', { class: 'scoreboard' }, nivelBox, contador),
        mensagem,
        el('div', { class: 'board-wrap' }, palco),
        acoes,
      ),
    );

    const postos = () => lista.filter((s) => s.vazio === 'feito').length;
    function atualizar() {
      contador.textContent = `🦷 ${postos()}/${total}`;
      for (const [tipo, { b, n }] of Object.entries(botoesMonte)) {
        n.textContent = `${contagem[tipo]}`;
        b.classList.toggle('vazio', contagem[tipo] === 0);
      }
    }
    function dizer(texto, cls = '') {
      mensagem.textContent = texto;
      mensagem.className = `message ${cls}`.trim();
    }

    // Fada: fica no canto; na ajuda voa até ao sítio e aponta com a varinha.
    function fadaPara(px) {
      const fw = fada.offsetWidth;
      const fh = fada.offsetHeight;
      fada.classList.toggle('voando', !!px);
      const x = px ? px.x - fw * (120 / 140) : 4;
      const y = px ? px.y - fh * (34 / 160) : 20;
      fada.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    const fadaCanto = () => fadaPara(null);
    function ecraDoSitio(s) {
      const pt = svg.createSVGPoint();
      pt.x = s.x;
      pt.y = s.y;
      const p = pt.matrixTransform(svg.getScreenCTM());
      const r = palco.getBoundingClientRect();
      return { x: p.x - r.left, y: p.y - r.top };
    }
    function escala() {
      const m = svg.getScreenCTM();
      return m ? Math.hypot(m.a, m.b) : 1;
    }

    // ---------- Arrastar um dente do monte ----------

    function pegar(e, tipo) {
      if (acabou || arrasto || contagem[tipo] === 0) {
        if (contagem[tipo] === 0) sound.speak(`Já puseste todos os ${TIPOS[tipo].plural}!`);
        return;
      }
      e.preventDefault();
      const sitio = lista.find((s) => s.tipo === tipo);
      const k = Math.max(escala(), 0.7);
      const w = sitio.w * k * 1.25;
      const h = sitio.h * k * 1.25;
      const voa = el('div', { class: 'dentes-voa' });
      voa.innerHTML = `<svg xmlns="${NS}" viewBox="${-sitio.w * 0.6} ${-sitio.h * 0.6} ${sitio.w * 1.2} ${sitio.h * 1.2}">${svgDente(tipo, sitio.w, sitio.h)}</svg>`;
      Object.assign(voa.style, { width: `${w * 1.2}px`, height: `${h * 1.2}px` });
      palco.append(voa);
      arrasto = { tipo, voa, id: e.pointerId, w: w * 1.2, h: h * 1.2, x0: e.clientX, y0: e.clientY, moveu: false };
      moverVoa(e);
      botoesMonte[tipo].b.classList.add('pegado');
      fada.classList.remove('aponta');
      gBrilho.replaceChildren();
      sound.play('tap');
      sound.speak(TIPOS[tipo].fala, { rate: 1 });
      dizer(`${maiuscula(TIPOS[tipo].nome)}! 🦷`);
      window.addEventListener('pointermove', mexer);
      window.addEventListener('pointerup', soltar);
      window.addEventListener('pointercancel', soltar);
    }

    function moverVoa(e) {
      const r = palco.getBoundingClientRect();
      // o dente fica um pouco acima do dedo, para se ver onde vai
      const x = e.clientX - r.left - arrasto.w / 2;
      const y = e.clientY - r.top - arrasto.h * 0.85;
      arrasto.voa.style.transform = `translate(${x}px, ${y}px)`;
      arrasto.ponto = { x: e.clientX, y: e.clientY - arrasto.h * 0.35 };
    }

    function mexer(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      e.preventDefault();
      if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) > 8) arrasto.moveu = true;
      moverVoa(e);
    }

    function acabarArrasto() {
      window.removeEventListener('pointermove', mexer);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      if (!arrasto) return;
      arrasto.voa.remove();
      botoesMonte[arrasto.tipo]?.b.classList.remove('pegado');
      arrasto = null;
    }
    limpezas.push(acabarArrasto);

    function soltar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      const { tipo, moveu, ponto } = arrasto;
      acabarArrasto();
      if (!moveu) return; // foi só um toque: já disse o nome
      const pt = svg.createSVGPoint();
      pt.x = ponto.x;
      pt.y = ponto.y;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const vazios = lista.filter((s) => s.vazio === true);
      const r = largar(vazios, tipo, p, 75);
      if (!r) {
        dizer('Leva o dente até à boca! 👄');
        return;
      }
      if (!r.certo) {
        sound.play('oops');
        const certo = TIPOS[r.sitio.tipo];
        dizer(`Aí vai um ${certo.nome}. Tenta outro sítio! 🤔`);
        sound.speak(`Ups! Esse sítio é de um ${certo.nome}. O ${TIPOS[tipo].nome} vai para outro lado.`);
        piscar(r.sitio, 'errado');
        return;
      }
      por(r.sitio);
    }

    function piscar(s, cls) {
      const g = nodosSitio.get(s.id);
      if (!g) return;
      g.classList.remove('errado', 'aqui');
      void g.getBBox();
      g.classList.add(cls);
      later(() => g.classList.remove(cls), 1400);
    }

    function por(s) {
      s.vazio = 'feito';
      contagem[s.tipo]--;
      nodosSitio.get(s.id)?.remove();
      pintarDente(s, true);
      brilhar(s);
      atualizar();
      fadaCanto();
      if (postos() === total) return ganhou();
      sound.play('p1');
      const faltam = total - postos();
      dizer(faltam === 1 ? 'Só falta 1 dente! 🤩' : `Boa! Faltam ${faltam} dentes.`, 'good');
    }

    function brilhar(s) {
      const g = html(gBrilho, 'g', '', { transform: `translate(${s.x} ${s.y})`, class: 'dentes-brilho' });
      html(g, 'circle', '', { r: String(Math.max(s.w, s.h) * 0.8), fill: 'none', stroke: '#ffe14d', 'stroke-width': '5' });
      later(() => g.remove(), 700);
    }

    function ajudar() {
      if (acabou) return;
      sound.play('tap');
      const s = lista.find((q) => q.vazio === true);
      if (!s) return;
      const tipo = TIPOS[s.tipo];
      fadaPara(ecraDoSitio(s));
      fada.classList.add('aponta');
      piscar(s, 'aqui');
      const b = botoesMonte[s.tipo].b;
      b.classList.remove('chama');
      void b.offsetWidth;
      b.classList.add('chama');
      later(() => b.classList.remove('chama'), 2400);
      dizer(`Aqui vai um ${tipo.nome}! 🧚`);
      sound.speak(`Olha, aqui vai um ${tipo.nome}. Arrasta um ${tipo.nome} para o sítio onde eu estou!`);
      later(() => { fada.classList.remove('aponta'); fadaCanto(); }, 3200);
    }

    function ganhou() {
      acabou = true;
      ajudaBtn.disabled = true;
      fadaCanto();
      if (!feitos.includes(nivel)) {
        feitos = [...feitos, nivel];
        guardarFeitos(feitos);
      }
      sound.play('win');
      celebrate();
      svg.classList.add('ganhou');
      fada.classList.add('festa');
      const moeda = moedaEl('cai');
      palco.append(moeda);
      dizer('Que sorriso tão bonito! A fada deu-te uma moeda 🎉', 'good');
      sound.speak('Muito bem! A boca está completa. Que sorriso tão bonito! Toma uma moeda!');
      later(() => {
        const botoes = [];
        if (nivel + 1 < NIVEIS.length) {
          botoes.push(el('button', { class: 'pill-btn primary pulse', onclick: () => { sound.play('tap'); jogar(nivel + 1); } }, `▶️ ${NIVEIS[nivel + 1].titulo}`));
        }
        botoes.push(el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(nivel); } }, '🔁 Outra vez'));
        acoes.prepend(...botoes);
      }, 1200);
    }

    // Tocar num dente que já está na boca diz o nome dele.
    svg.addEventListener('pointerdown', (e) => {
      const g = e.target.closest?.('.dentes-dente');
      if (!g || arrasto) return;
      const s = lista.find((q) => q.id === g.dataset.id);
      if (s) { sound.speak(TIPOS[s.tipo].nome, { rate: 1 }); dizer(`${maiuscula(TIPOS[s.tipo].nome)} 🦷`); }
    });

    const ro = new ResizeObserver(() => { if (!fada.classList.contains('voando')) fadaCanto(); });
    ro.observe(palco);
    limpezas.push(() => ro.disconnect());

    atualizar();
    fadaCanto();
    dizer(`${nv.titulo}: arrasta os dentes para a boca! 🦷`);
    sound.speak(nv.fala);
  }

  menu();
  return () => {
    parar();
    sound.stopSpeaking();
  };
}

function maiuscula(t) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
