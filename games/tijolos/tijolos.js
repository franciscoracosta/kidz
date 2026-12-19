// Constrói com Tijolos: arrasta tijolos, telhas, portas e pedras para construir
// uma casa ou um castelo. As peças caem como tijolos a sério, de baixo para cima,
// e só ficam se caírem numa sombra igual a elas. Há também "Constrói à vontade".
import {
  PECAS, NIVEIS, LIVRE, lerPlanta, grelhaVazia, ondeCai, por, tirar, encaixe,
  sombrasProntas, proximaSombra, contarFaltam, tiposDaPlanta, proximoNivel,
} from './logic.js';
import { svgPeca, svgPlanta } from './desenhos.js';

const FEITOS_KEY = 'kidz-tijolos-feitos';
const urlSvg = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

function lerFeitos() {
  try {
    const v = JSON.parse(localStorage.getItem(FEITOS_KEY) || '[]');
    return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : [];
  } catch { return []; }
}
function guardarFeitos(feitos) {
  try { localStorage.setItem(FEITOS_KEY, JSON.stringify(feitos)); } catch { /* sem armazenamento */ }
}

const PLANTA_LIVRE_DESENHO = [
  '..F.......',
  '.AAA.LR...',
  '.sJsLttR..',
  '.{}s[]Pb..',
  '.s{}bJPb..',
];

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

  // ---------- Escolher o que construir ----------

  function menu() {
    parar();
    const prox = proximoNivel(feitos, NIVEIS.length);
    const cartoes = NIVEIS.map((nv, i) => {
      const feito = feitos.includes(i);
      const n = lerPlanta(nv.planta).slots.length;
      return el('button', {
        class: `montar-card tj-card${i === prox ? ' proximo' : ''}${feito ? ' feito' : ''}`,
        onclick: () => { sound.play('tap'); jogar(i); },
      },
      el('img', { src: urlSvg(svgPlanta(nv.planta)), alt: '', draggable: 'false' }),
      el('span', { class: 'montar-card-nome' }, `${i + 1}. ${nv.nome}`),
      el('span', { class: 'montar-card-info' }, `${feito ? '⭐ ' : ''}${n} peças`));
    });
    cartoes.push(el('button', {
      class: 'montar-card tj-card tj-card-livre',
      onclick: () => { sound.play('tap'); jogar(null); },
    },
    el('img', { src: urlSvg(svgPlanta(PLANTA_LIVRE_DESENHO)), alt: '', draggable: 'false' }),
    el('span', { class: 'montar-card-nome' }, '🎨 Constrói à vontade'),
    el('span', { class: 'montar-card-info' }, 'Sem sombras')));
    root.replaceChildren(
      el('div', { class: 'setup montar-setup' },
        el('h2', { class: 'setup-question' }, 'O que vamos construir?'),
        el('div', { class: 'montar-cards' }, cartoes),
      ),
    );
    sound.speak('O que vamos construir? Uma casa ou um castelo?');
  }

  // ---------- Construir ----------

  function jogar(nivel) {
    parar();
    const livreModo = nivel == null;
    const nv = livreModo ? null : NIVEIS[nivel];
    const planta = livreModo ? null : lerPlanta(nv.planta);
    const W = livreModo ? LIVRE.w : planta.w;
    const H = livreModo ? LIVRE.h : planta.h;
    const grelha = grelhaVazia(W, H);
    const tipos = livreModo ? Object.keys(PECAS) : tiposDaPlanta(planta);
    const total = livreModo ? 0 : planta.slots.length;

    const postas = []; // { id, tipo, x, y, el, slot }
    const slotsPostos = new Set();
    const livre = (s) => !slotsPostos.has(s.id);
    let proximoId = 1;
    let terminado = false;
    let escolhido = null; // tipo tocado na caixa (sem arrastar)
    let arrasto = null;
    let cel = 60;
    let mao = null;

    const contador = el('span', { class: 'stars-box' });
    const nivelBox = el('span', { class: 'stars-box level-box' }, livreModo ? '🎨 À vontade' : `Nível ${nivel + 1}/${NIVEIS.length}`);
    const mensagem = el('p', { class: 'message' });
    const obra = el('div', { class: 'tj-obra' });
    const ceu = el('div', { class: 'tj-ceu' }, el('div', { class: 'tj-sol' }), el('div', { class: 'tj-relva' }), obra);
    const caixa = el('div', { class: `tj-caixa${tipos.length > 8 ? ' muitas' : ''}` });
    const previa = el('div', { class: 'tj-previa' });
    obra.append(previa);

    // As sombras da planta.
    const sombras = new Map();
    if (!livreModo) {
      for (const s of planta.slots) {
        const sombra = el('div', { class: `tj-sombra tj-t-${s.tipo}` });
        sombra.innerHTML = svgPeca(s.tipo);
        posicionar(sombra, s.x, s.y, s.w, s.h);
        obra.append(sombra);
        sombras.set(s.id, sombra);
      }
    }

    // A caixa das peças.
    const botoesTipo = new Map();
    for (const tipo of tipos) {
      const p = PECAS[tipo];
      const mini = el('span', { class: 'tj-mini', style: `--w:${p.w};--h:${p.h}` });
      mini.innerHTML = svgPeca(tipo);
      const conta = el('span', { class: 'tj-conta' });
      const b = el('button', { class: 'tj-tipo', 'aria-label': p.nome }, mini, conta);
      b.addEventListener('pointerdown', (e) => pegar(e, tipo, b));
      caixa.append(b);
      botoesTipo.set(tipo, { b, conta });
    }

    const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => ajudar() }, '💡 Ajuda');
    const acoes = el('div', { class: 'actions' },
      el('button', { class: 'pill-btn', onclick: () => explicar() }, '🔊 Ouvir'),
      ...(livreModo
        ? [
          el('button', { class: 'pill-btn', onclick: () => desfazer() }, '↩️ Tirar'),
          el('button', { class: 'pill-btn', onclick: () => limpar() }, '🗑️ Limpar'),
        ]
        : [ajudaBtn]),
      el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '🏠 Construções'),
    );

    const palco = el('div', { class: 'tj-palco' }, ceu, caixa);
    root.replaceChildren(
      el('div', { class: 'play tj' },
        el('div', { class: 'scoreboard' }, nivelBox, contador),
        mensagem,
        palco,
        acoes,
      ),
    );

    function posicionar(elem, x, y, w, h) {
      Object.assign(elem.style, {
        left: `calc(var(--c) * ${x})`,
        bottom: `calc(var(--c) * ${y})`,
        width: `calc(var(--c) * ${w})`,
        height: `calc(var(--c) * ${h})`,
      });
    }

    function dizer(texto, cls = '') {
      mensagem.textContent = texto;
      mensagem.className = `message ${cls}`.trim();
    }

    function explicar() {
      if (terminado) return sound.speak(`Conseguiste! Construíste ${nv.fala}!`);
      if (livreModo) return sound.speak('Arrasta as peças para construíres o que quiseres. Elas caem como tijolos a sério!');
      sound.speak(`Vamos construir ${nv.fala}. Arrasta cada peça para uma sombra igual. Começa por baixo, porque as peças caem como tijolos a sério!`);
    }

    function atualizar() {
      if (livreModo) {
        contador.textContent = `🧱 ${postas.length}`;
        for (const { conta } of botoesTipo.values()) conta.textContent = '';
        return;
      }
      contador.textContent = `🧱 ${slotsPostos.size}/${total}`;
      const faltam = contarFaltam(planta, livre);
      for (const [tipo, { b, conta }] of botoesTipo) {
        const n = faltam[tipo] || 0;
        conta.textContent = n ? `×${n}` : '✓';
        b.disabled = n === 0;
        b.classList.toggle('acabou', n === 0);
        if (n === 0 && escolhido === tipo) escolher(null);
      }
      const prontas = new Set(sombrasProntas(planta, grelha, livre).map((s) => s.id));
      for (const [id, sombra] of sombras) {
        sombra.classList.toggle('posta', !livre(planta.slots[id]));
        sombra.classList.toggle('pronta', prontas.has(id));
      }
    }

    // ---------- Tamanho (deitado / de pé) ----------

    function medir() {
      const w = ceu.clientWidth;
      const h = ceu.clientHeight;
      if (!w || !h) return;
      const relva = Math.max(26, Math.min(48, h * 0.07));
      cel = Math.floor(Math.min((w - 24) / W, (h - relva - 24) / H, 120));
      obra.style.setProperty('--c', `${cel}px`);
      Object.assign(obra.style, { width: `${cel * W}px`, height: `${cel * H}px`, bottom: `${relva}px` });
      ceu.style.setProperty('--relva', `${relva}px`);
      palco.style.setProperty('--c', `${cel}px`);
      if (mao) mostrarMao();
    }

    // ---------- Pegar, arrastar e largar ----------

    function colunaEm(px, w) {
      const r = obra.getBoundingClientRect();
      return Math.round((px - r.left) / cel - w / 2);
    }
    function sobreAObra(px, py) {
      const r = ceu.getBoundingClientRect();
      return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
    }

    function escolher(tipo) {
      escolhido = tipo;
      for (const [t, { b }] of botoesTipo) b.classList.toggle('escolhido', t === tipo);
    }

    function pegar(e, tipo, botao) {
      if (terminado || arrasto) return;
      e.preventDefault();
      const p = PECAS[tipo];
      const voa = el('div', { class: 'tj-voa', style: `width:${cel * p.w}px;height:${cel * p.h}px` });
      voa.innerHTML = svgPeca(tipo);
      document.body.append(voa);
      arrasto = { tipo, botao, voa, id: e.pointerId, x0: e.clientX, y0: e.clientY, mexeu: false };
      try { botao.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
      moverVoa(e.clientX, e.clientY);
      voa.style.visibility = 'hidden';
      botao.addEventListener('pointermove', arrastar);
      botao.addEventListener('pointerup', largar);
      botao.addEventListener('pointercancel', cancelar);
      sound.play('tap');
      sound.speak(p.nome, { rate: 1 });
    }

    function moverVoa(px, py) {
      const p = PECAS[arrasto.tipo];
      // A peça fica um bocadinho acima do dedo, para se ver onde vai.
      arrasto.voa.style.transform = `translate(${px - (cel * p.w) / 2}px, ${py - cel * p.h - 14}px)`;
    }

    function arrastar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      e.preventDefault();
      if (!arrasto.mexeu && Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) > 12) {
        arrasto.mexeu = true;
        arrasto.voa.style.visibility = '';
        esconderMao();
      }
      if (!arrasto.mexeu) return;
      moverVoa(e.clientX, e.clientY);
      mostrarPrevia(arrasto.tipo, e.clientX, e.clientY - (cel * PECAS[arrasto.tipo].h) / 2 - 14);
    }

    function acabarArrasto() {
      const a = arrasto;
      arrasto = null;
      a.voa.remove();
      a.botao.removeEventListener('pointermove', arrastar);
      a.botao.removeEventListener('pointerup', largar);
      a.botao.removeEventListener('pointercancel', cancelar);
      previa.classList.remove('show', 'certa');
      return a;
    }

    function cancelar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      acabarArrasto();
    }

    function largar(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      const a = acabarArrasto();
      if (!a.mexeu) {
        // Só tocou: fica escolhida, e depois toca-se na obra para a largar.
        escolher(escolhido === a.tipo ? null : a.tipo);
        if (escolhido) dizer('Agora toca na obra, no sítio onde a queres pôr 👇');
        return;
      }
      const py = e.clientY - (cel * PECAS[a.tipo].h) / 2 - 14;
      if (!sobreAObra(e.clientX, py) && !sobreAObra(e.clientX, e.clientY)) return;
      tentar(a.tipo, colunaEm(e.clientX, PECAS[a.tipo].w));
    }

    function mostrarPrevia(tipo, px, py) {
      const p = PECAS[tipo];
      if (!sobreAObra(px, py) && !sobreAObra(px, py + 40)) { previa.classList.remove('show'); return; }
      const x = colunaEm(px, p.w);
      let alvo = null;
      let certa = false;
      if (livreModo) {
        const xx = Math.min(Math.max(x, 0), W - p.w);
        const y = ondeCai(grelha, xx, p.w, p.h);
        if (y != null) alvo = { x: xx, y };
      } else {
        const e = encaixe(planta, grelha, tipo, x, livre);
        if (e) { alvo = e; certa = true; } else {
          const y = ondeCai(grelha, x, p.w, p.h);
          if (y != null) alvo = { x, y };
        }
      }
      if (!alvo) { previa.classList.remove('show'); return; }
      posicionar(previa, alvo.x, alvo.y, p.w, p.h);
      previa.classList.add('show');
      previa.classList.toggle('certa', certa || livreModo);
    }

    function tocarObra(e) {
      if (!escolhido || terminado || arrasto) return;
      e.preventDefault();
      tentar(escolhido, colunaEm(e.clientX, PECAS[escolhido].w));
    }

    function tentar(tipo, x) {
      const p = PECAS[tipo];
      if (livreModo) {
        const xx = Math.min(Math.max(x, 0), W - p.w);
        const y = ondeCai(grelha, xx, p.w, p.h);
        if (y == null) {
          sound.play('oops');
          dizer('Aí já não cabe. Experimenta noutro sítio! 🤔');
          return;
        }
        colocar(tipo, xx, y, null);
        dizer(postas.length === 1 ? 'Boa! Continua a construir 🧱' : '', 'good');
        return;
      }
      const e = encaixe(planta, grelha, tipo, x, livre);
      if (e) {
        colocar(tipo, e.x, e.y, e.slot);
        if (slotsPostos.size === total) return ganhou();
        const faltam = total - slotsPostos.size;
        dizer(faltam === 1 ? 'Só falta 1 peça! 🤩' : `Boa! Faltam ${faltam} peças.`, 'good');
        return;
      }
      sound.play('oops');
      const algumaPronta = sombrasProntas(planta, grelha, livre).some((s) => s.tipo === tipo);
      if (algumaPronta) {
        dizer(`A ${p.nome} não vai para aí. Procura uma sombra igual! 🤔`);
        sound.speak(`Aí não. Procura uma sombra igual à ${p.nome}.`);
      } else {
        dizer('Primeiro é preciso construir o que está por baixo! 👇');
        sound.speak(`Para a ${p.nome}, primeiro é preciso construir o que está por baixo.`);
      }
    }

    function colocar(tipo, x, y, slot) {
      const p = PECAS[tipo];
      const id = proximoId++;
      por(grelha, id, x, y, p.w, p.h);
      const pe = el('div', { class: `tj-peca tj-t-${tipo}` });
      pe.innerHTML = svgPeca(tipo);
      posicionar(pe, x, y, p.w, p.h);
      pe.style.setProperty('--cai', String(Math.min(H - y, 4)));
      obra.append(pe);
      postas.push({ id, tipo, x, y, el: pe, slot });
      if (slot) slotsPostos.add(slot.id);
      sound.play('p1');
      escolher(escolhido); // mantém a escolha para pôr várias seguidas
      esconderMao();
      atualizar();
    }

    // ---------- Botões ----------

    function ajudar() {
      if (terminado || livreModo) return;
      const s = proximaSombra(planta, grelha, livre);
      if (!s) return;
      const sombra = sombras.get(s.id);
      const { b } = botoesTipo.get(s.tipo);
      sombra.classList.add('mostra');
      b.classList.add('mostra');
      sound.speak(`Olha, a ${PECAS[s.tipo].nome} vai para aqui.`);
      dizer(`A ${PECAS[s.tipo].nome} vai para aqui 👀`);
      later(() => {
        sombra.classList.remove('mostra');
        b.classList.remove('mostra');
        if (terminado || !livre(s) || ondeCai(grelha, s.x, s.w, s.h) !== s.y) return;
        colocar(s.tipo, s.x, s.y, s);
        if (slotsPostos.size === total) ganhou();
      }, 1300);
    }

    function desfazer() {
      const ult = postas.pop();
      if (!ult) return;
      tirar(grelha, ult.id);
      ult.el.remove();
      sound.play('p2');
      atualizar();
    }

    function limpar() {
      if (!postas.length) return;
      while (postas.length) {
        const p = postas.pop();
        tirar(grelha, p.id);
        p.el.classList.add('sai');
        later(() => p.el.remove(), 400);
      }
      sound.play('oops');
      dizer('Tudo arrumado. Constrói outra coisa! 🧱');
      atualizar();
    }

    function ganhou() {
      terminado = true;
      ajudaBtn.disabled = true;
      escolher(null);
      if (!feitos.includes(nivel)) {
        feitos = [...feitos, nivel];
        guardarFeitos(feitos);
      }
      ceu.classList.add('feita');
      sound.play('win');
      celebrate();
      dizer(`Construíste ${nv.fala}! 🎉`, 'good');
      sound.speak(`Conseguiste! Construíste ${nv.fala}!`);
      later(() => {
        const botoes = [];
        if (nivel + 1 < NIVEIS.length) {
          botoes.push(el('button', { class: 'pill-btn primary pulse', onclick: () => { sound.play('tap'); jogar(nivel + 1); } }, `▶️ ${NIVEIS[nivel + 1].nome}`));
        }
        botoes.push(el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(nivel); } }, '🔁 Outra vez'));
        acoes.prepend(...botoes);
      }, 900);
    }

    // ---------- A mão que ensina (1.º nível) ----------

    function mostrarMao() {
      const s = proximaSombra(planta, grelha, livre);
      if (!s) return esconderMao();
      const { b } = botoesTipo.get(s.tipo);
      const rp = palco.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const ro = obra.getBoundingClientRect();
      const de = { x: rb.left + rb.width / 2 - rp.left, y: rb.top + rb.height / 2 - rp.top };
      const para = { x: ro.left + (s.x + s.w / 2) * cel - rp.left, y: ro.bottom - (s.y + s.h / 2) * cel - rp.top };
      if (!mao) {
        mao = el('div', { class: 'tj-mao' }, '👆');
        palco.append(mao);
      }
      mao.style.setProperty('--dx', `${de.x}px`);
      mao.style.setProperty('--dy', `${de.y}px`);
      mao.style.setProperty('--px', `${para.x}px`);
      mao.style.setProperty('--py', `${para.y}px`);
    }
    function esconderMao() {
      if (mao) { mao.remove(); mao = null; }
    }

    obra.addEventListener('pointerdown', tocarObra);
    ceu.addEventListener('pointerdown', (e) => { if (e.target === ceu) tocarObra(e); });
    const ro = new ResizeObserver(() => medir());
    ro.observe(ceu);
    limpezas.push(() => ro.disconnect(), () => { if (arrasto) acabarArrasto(); }, esconderMao);

    atualizar();
    medir();
    if (livreModo) {
      dizer('Constrói o que quiseres! 🧱');
      sound.speak('Constrói o que quiseres! Arrasta as peças para a obra.');
    } else {
      dizer(`Vamos construir ${nv.fala}! 🧱`);
      explicar();
      if (nivel === 0) later(() => { if (!slotsPostos.size && !terminado) mostrarMao(); }, 600);
    }
  }

  menu();
  return () => {
    parar();
    sound.stopSpeaking();
  };
}
