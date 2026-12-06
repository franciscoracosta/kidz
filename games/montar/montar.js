// Monta Outra Vez: um objeto desfaz-se, as peças caem para o lado
// e a criança arrasta-as de volta para o sítio certo.
import { LADO, arrumar, espalhar, folga, slotPara, dentroDoObjeto, proximoNivel } from './logic.js';
import { OBJETOS, NIVEIS, svgInteiro } from './objetos.js';

const FEITOS_KEY = 'kidz:montar:feitos';
const SVG = 'xmlns="http://www.w3.org/2000/svg"';

function lerFeitos() {
  try {
    const v = JSON.parse(localStorage.getItem(FEITOS_KEY) || '[]');
    return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : [];
  } catch { return []; }
}
function guardarFeitos(feitos) {
  try { localStorage.setItem(FEITOS_KEY, JSON.stringify(feitos)); } catch { /* sem armazenamento */ }
}

const urlSvg = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Mede cada peça (caixa à volta do desenho, em unidades do desenho de 400). */
function medir(obj) {
  const caixa = document.createElement('div');
  caixa.style.cssText = 'position:absolute;left:-9999px;top:0;width:400px;height:400px;visibility:hidden;pointer-events:none';
  caixa.innerHTML = `<svg ${SVG} viewBox="0 0 ${LADO} ${LADO}" width="${LADO}" height="${LADO}">${obj.pecas.map((p) => `<g>${p.svg}</g>`).join('')}</svg>`;
  document.body.append(caixa);
  const gs = caixa.querySelectorAll('svg > g');
  const pad = 9; // para o contorno grosso e as pontas redondas não ficarem cortados
  const caixas = obj.pecas.map((p, i) => {
    const b = gs[i].getBBox();
    return { x: b.x - pad, y: b.y - pad, w: b.width + 2 * pad, h: b.height + 2 * pad };
  });
  caixa.remove();
  return caixas;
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

  // ---------- Escolher o objeto ----------

  function menu() {
    parar();
    const prox = proximoNivel(feitos, NIVEIS.length);
    const cartoes = NIVEIS.map((nv, i) => {
      const obj = OBJETOS[nv.objeto];
      const feito = feitos.includes(i);
      return el('button', {
        class: `montar-card${i === prox ? ' proximo' : ''}${feito ? ' feito' : ''}`,
        onclick: () => { sound.play('tap'); jogar(i); },
      },
      el('img', { src: urlSvg(svgInteiro(obj)), alt: '', draggable: 'false' }),
      el('span', { class: 'montar-card-nome' }, `${i + 1}. ${obj.nome}`),
      el('span', { class: 'montar-card-info' }, `${feito ? '⭐ ' : ''}${obj.pecas.length} peças`));
    });
    root.replaceChildren(
      el('div', { class: 'setup montar-setup' },
        el('h2', { class: 'setup-question' }, 'O que vamos montar?'),
        el('div', { class: 'montar-cards' }, cartoes),
      ),
    );
    sound.speak('Escolhe o que queres montar.');
  }

  // ---------- Jogar um nível ----------

  function jogar(nivel) {
    parar();
    const { objeto, guia } = NIVEIS[nivel];
    const obj = OBJETOS[objeto];
    const caixas = medir(obj);
    const total = obj.pecas.length;

    let lay = null;
    let estado = 'inicio'; // 'inicio' (objeto inteiro) → 'cair' → 'jogar' → 'fim'
    let arrasto = null;
    let topo = 100;

    const contador = el('span', { class: 'stars-box' });
    const nivelBox = el('span', { class: 'stars-box level-box' }, `Nível ${nivel + 1}/${NIVEIS.length}`);
    const mensagem = el('p', { class: 'message' });
    const palco = el('div', { class: 'montar-stage' });
    const objetoEl = el('div', { class: 'montar-objeto' });
    objetoEl.innerHTML = `<svg ${SVG} viewBox="0 0 ${LADO} ${LADO}">${obj.base}</svg>`;
    // O sítio das peças que faltam fica numa camada por cima das peças já postas
    // (senão a janela da torre ficava escondida debaixo da torre).
    const guiaEl = el('div', { class: 'montar-guias' });
    guiaEl.innerHTML = `<svg ${SVG} viewBox="0 0 ${LADO} ${LADO}"><g class="montar-guia ${guia}">${obj.pecas.map((p) => `<g>${p.svg}</g>`).join('')}</g></svg>`;
    const guias = [...guiaEl.querySelectorAll('.montar-guia > g')];
    const realce = el('div', { class: 'montar-realce' });
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => ajudar() }, '💡 Ajuda');
    const acoes = el('div', { class: 'actions' },
      el('button', { class: 'pill-btn', onclick: () => explicar() }, '🔊 Ouvir'),
      ajudaBtn,
      el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '🧸 Objetos'),
    );
    palco.append(objetoEl, guiaEl, realce);

    const slots = obj.pecas.map((p, i) => ({ i, id: p.id, grupo: p.grupo || null, x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0, livre: false }));
    const pecas = obj.pecas.map((def, i) => {
      const pe = el('div', { class: 'montar-peca' });
      const b = caixas[i];
      pe.innerHTML = `<svg ${SVG} viewBox="${b.x} ${b.y} ${b.w} ${b.h}" preserveAspectRatio="none">${def.svg}</svg>`;
      palco.append(pe);
      return { i, def, b, el: pe, x: 0, y: 0, w: 0, h: 0, hx: 0, hy: 0, tilt: 0, slot: i };
    });

    root.replaceChildren(
      el('div', { class: 'play montar' },
        el('div', { class: 'scoreboard' }, nivelBox, contador),
        mensagem,
        el('div', { class: 'board-wrap' }, palco),
        acoes,
      ),
    );

    const certas = () => pecas.filter((p) => p.slot != null).length;
    function atualizar() {
      contador.textContent = `🧩 ${estado === 'inicio' ? 0 : certas()}/${total}`;
      for (const s of slots) {
        s.livre = !pecas.some((p) => p.slot === s.i);
        guias[s.i].style.visibility = s.livre ? 'visible' : 'hidden';
      }
    }
    function dizer(texto, cls = '') {
      mensagem.textContent = texto;
      mensagem.className = `message ${cls}`.trim();
    }
    function explicar() {
      if (estado === 'fim') sound.speak(obj.fim);
      else sound.speak(`Arrasta as peças com o dedo para montar ${obj.fala} outra vez. Quando a peça está perto do sítio certo, encaixa sozinha!`);
    }

    function mover(p) {
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.tilt}deg)`;
    }
    function zPeca(p) {
      p.el.style.zIndex = String(p.slot != null ? 2 + p.slot : ++topo);
    }

    /** Arruma tudo (ao começar e quando o iPad roda). */
    function arrumarTudo() {
      const w = palco.clientWidth;
      const h = palco.clientHeight;
      if (!w || !h) return;
      const antes = lay;
      lay = arrumar(w, h);
      if (antes && antes.escala === lay.escala && antes.obj.x === lay.obj.x && antes.obj.y === lay.obj.y && antes.zona.w === lay.zona.w) return;
      const { obj: o, escala: e } = lay;
      for (const camada of [objetoEl, guiaEl]) {
        Object.assign(camada.style, { width: `${o.lado}px`, height: `${o.lado}px`, transform: `translate(${o.x}px, ${o.y}px)` });
      }
      slots.forEach((s, i) => {
        const b = caixas[i];
        Object.assign(s, { x: o.x + b.x * e, y: o.y + b.y * e, w: b.w * e, h: b.h * e });
        s.cx = s.x + s.w / 2;
        s.cy = s.y + s.h / 2;
      });
      for (const p of pecas) {
        p.w = p.b.w * e;
        p.h = p.b.h * e;
        Object.assign(p.el.style, { width: `${p.w}px`, height: `${p.h}px` });
      }
      const soltas = pecas.filter((p) => p.slot == null || estado === 'inicio');
      const casas = espalhar(soltas.map((p) => ({ w: p.w, h: p.h })), lay.zona);
      soltas.forEach((p, k) => { p.hx = casas[k].x; p.hy = casas[k].y; });
      for (const p of pecas) {
        if (p.slot != null) {
          const s = slots[p.slot];
          p.x = s.x;
          p.y = s.y;
        } else if (estado !== 'inicio') {
          p.x = p.hx;
          p.y = p.hy;
        }
        mover(p);
      }
    }

    // ---------- O objeto desfaz-se ----------

    function desfazer() {
      estado = 'cair';
      objetoEl.classList.add('treme');
      pecas.forEach((p) => p.el.classList.add('treme'));
      sound.play('oops');
      later(() => {
        objetoEl.classList.remove('treme');
        pecas.forEach((p, k) => {
          p.el.classList.remove('treme');
          p.slot = null;
          p.tilt = Math.round((Math.random() - 0.5) * 24);
          p.el.style.transitionDelay = `${k * 70}ms`;
          p.el.classList.add('cai');
          p.x = p.hx;
          p.y = p.hy;
          zPeca(p);
          mover(p);
        });
        atualizar();
        dizer(`Ups! ${maiuscula(obj.fala)} desfez-se! Monta outra vez 🧩`);
        sound.speak(`Ups! ${maiuscula(obj.fala)} desfez-se! Arrasta as peças para o sítio certo.`);
      }, 650);
      later(() => {
        pecas.forEach((p) => { p.el.classList.remove('cai'); p.el.style.transitionDelay = ''; });
        estado = 'jogar';
      }, 650 + 900 + total * 70);
    }

    // ---------- Arrastar ----------

    function ponto(e) {
      const r = palco.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function pecaEm(x, y) {
      const soltas = pecas.filter((p) => p.slot == null).sort((a, b) => (+b.el.style.zIndex || 0) - (+a.el.style.zIndex || 0));
      const MIN = 72; // dedos pequenos: as peças pequenas apanham-se numa zona maior
      for (const p of soltas) {
        const ex = Math.max(0, (MIN - p.w) / 2);
        const ey = Math.max(0, (MIN - p.h) / 2);
        if (x >= p.x - ex && x <= p.x + p.w + ex && y >= p.y - ey && y <= p.y + p.h + ey) return p;
      }
      return null;
    }

    function pegar(e) {
      if (estado !== 'jogar' || arrasto) return;
      const { x, y } = ponto(e);
      const p = pecaEm(x, y);
      if (!p) return;
      e.preventDefault();
      arrasto = { peca: p, dx: x - p.x, dy: y - p.y, id: e.pointerId };
      try { palco.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
      p.el.classList.remove('volta', 'encaixa');
      p.el.classList.add('dragging');
      p.tilt = 0;
      zPeca(p);
      mover(p);
      realce.classList.remove('show');
      sound.play('tap');
      sound.speak(p.def.nome, { rate: 1 });
    }

    function arrastar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      e.preventDefault();
      const { x, y } = ponto(e);
      const p = arrasto.peca;
      p.x = Math.min(Math.max(x - arrasto.dx, -p.w / 2), palco.clientWidth - p.w / 2);
      p.y = Math.min(Math.max(y - arrasto.dy, -p.h / 2), palco.clientHeight - p.h / 2);
      mover(p);
    }

    function largar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      const p = arrasto.peca;
      arrasto = null;
      p.el.classList.remove('dragging');
      const centro = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
      const s = slotPara(p.def, centro, slots, folga(p.w, p.h));
      if (s) return encaixar(p, s);
      if (dentroDoObjeto(centro, lay.obj)) {
        // Não é daí: volta para o lado, sem castigo.
        sound.play('oops');
        dizer('Essa peça não é daí. Experimenta outro sítio! 🤔');
        p.el.classList.add('volta');
        p.x = p.hx;
        p.y = p.hy;
        mover(p);
        later(() => p.el.classList.remove('volta'), 450);
        return;
      }
      // Largou no lado das peças: fica onde está (mas dentro do palco).
      p.x = Math.min(Math.max(p.x, 0), palco.clientWidth - p.w);
      p.y = Math.min(Math.max(p.y, 0), palco.clientHeight - p.h);
      p.hx = p.x;
      p.hy = p.y;
      mover(p);
    }

    function encaixar(p, s, ajuda = false) {
      p.slot = s.i;
      p.x = s.x;
      p.y = s.y;
      p.tilt = 0;
      p.el.classList.add('encaixa');
      zPeca(p);
      mover(p);
      later(() => p.el.classList.remove('encaixa'), 350);
      atualizar();
      if (certas() === total) return ganhou();
      sound.play(ajuda ? 'p2' : 'p1');
      const faltam = total - certas();
      dizer(faltam === 1 ? 'Só falta 1 peça! 🤩' : `Boa! Faltam ${faltam} peças.`, 'good');
    }

    function ajudar() {
      if (estado !== 'jogar') return;
      const p = pecas.find((q) => q.slot == null);
      if (!p) return;
      const s = slots[p.i].livre ? slots[p.i] : slots.find((q) => q.livre && q.grupo && q.grupo === p.def.grupo);
      if (!s) return;
      Object.assign(realce.style, {
        width: `${s.w + 16}px`, height: `${s.h + 16}px`, transform: `translate(${s.x - 8}px, ${s.y - 8}px)`,
      });
      realce.classList.add('show');
      later(() => realce.classList.remove('show'), 1600);
      sound.speak(`Olha, ${p.def.nome} vai para aqui.`);
      p.el.classList.add('volta');
      later(() => p.el.classList.remove('volta'), 450);
      encaixar(p, s, true);
    }

    function ganhou() {
      estado = 'fim';
      ajudaBtn.disabled = true;
      if (!feitos.includes(nivel)) {
        feitos = [...feitos, nivel];
        guardarFeitos(feitos);
      }
      sound.play('win');
      celebrate();
      objetoEl.classList.add('ganhou');
      dizer(`${obj.fim} 🎉`, 'good');
      sound.speak(`Conseguiste! ${obj.fim}`);
      later(() => {
        const botoes = [];
        if (nivel + 1 < NIVEIS.length) {
          botoes.push(el('button', { class: 'pill-btn primary pulse', onclick: () => { sound.play('tap'); jogar(nivel + 1); } }, `▶️ ${OBJETOS[NIVEIS[nivel + 1].objeto].nome}`));
        }
        botoes.push(el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(nivel); } }, '🔁 Outra vez'));
        acoes.prepend(...botoes);
      }, 900);
    }

    palco.addEventListener('pointerdown', pegar);
    palco.addEventListener('pointermove', arrastar);
    palco.addEventListener('pointerup', largar);
    palco.addEventListener('pointercancel', largar);
    const ro = new ResizeObserver(() => arrumarTudo());
    ro.observe(palco);
    limpezas.push(() => ro.disconnect());

    atualizar();
    arrumarTudo();
    pecas.forEach(zPeca);
    dizer(`Olha bem para ${obj.fala}! 👀`);
    sound.speak(`Olha bem para ${obj.fala}!`);
    later(desfazer, 2600);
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
