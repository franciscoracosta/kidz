import {
  gerarLabirinto, andar, caminho, CIMA, DIREITA, BAIXO, ESQUERDA, NIVEL_MAX, ANIMAIS, ateA, maiuscula,
} from './logic.js';

const NS = 'http://www.w3.org/2000/svg';
const AJUDA_PASSOS = 14;
const SETAS = [
  { d: CIMA, cls: 'a-up', rodar: 0, nome: 'Cima' },
  { d: ESQUERDA, cls: 'a-left', rodar: 270, nome: 'Esquerda' },
  { d: DIREITA, cls: 'a-right', rodar: 90, nome: 'Direita' },
  { d: BAIXO, cls: 'a-down', rodar: 180, nome: 'Baixo' },
];
const TECLAS = {
  ArrowUp: CIMA, ArrowRight: DIREITA, ArrowDown: BAIXO, ArrowLeft: ESQUERDA,
  w: CIMA, d: DIREITA, s: BAIXO, a: ESQUERDA,
};

function svg(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/** Desenha as paredes de um labirinto como um só caminho SVG (1 casa = 1 unidade). */
function paredes(grelha) {
  const linhas = grelha.length;
  const colunas = grelha[0].length;
  let d = '';
  for (let r = 0; r < linhas; r++) {
    for (let c = 0; c < colunas; c++) {
      const casa = grelha[r][c];
      if (!(casa & CIMA)) d += `M${c} ${r}H${c + 1}`;
      if (!(casa & ESQUERDA)) d += `M${c} ${r}V${r + 1}`;
      if (r === linhas - 1 && !(casa & BAIXO)) d += `M${c} ${r + 1}H${c + 1}`;
      if (c === colunas - 1 && !(casa & DIREITA)) d += `M${c + 1} ${r}V${r + 1}`;
    }
  }
  return d;
}

export function mount(root, { sound, celebrate, el }) {
  let nivel = 1;
  let estrelas = 0;
  let lab = null;
  let par = null;
  let pos = null;
  let acabou = false;
  let timers = [];
  let repetir = null;
  let ultimoPar = -1;

  const contador = el('span', { class: 'stars-box' });
  const nivelBtn = el('button', { class: 'stars-box level-box', onclick: () => trocarNivel() });
  const mensagem = el('p', { class: 'message' });

  const desenho = svg('svg', { class: 'maze-svg', 'aria-hidden': 'true', preserveAspectRatio: 'none' });
  const rasto = svg('g', { class: 'maze-trail' });
  const ajuda = svg('g', { class: 'maze-help' });
  const muros = svg('path', { class: 'maze-walls' });
  desenho.append(rasto, ajuda, muros);
  const animal = el('span', { class: 'maze-token maze-animal' });
  const comida = el('span', { class: 'maze-token maze-food' });
  const tabuleiro = el('div', { class: 'maze-board' }, desenho, comida, animal);

  const setas = SETAS.map(({ d, cls, rodar, nome }) => {
    // Seta desenhada em SVG (os caracteres ▶ ◀ viram emoji coloridos no iPad).
    const icone = svg('svg', { viewBox: '0 0 100 100', class: 'maze-arrow-icon', 'aria-hidden': 'true' });
    icone.append(svg('path', { d: 'M50 14 L88 62 H64 V86 H36 V62 H12 Z', transform: `rotate(${rodar} 50 50)` }));
    const b = el('button', { class: `maze-arrow ${cls}`, 'aria-label': nome }, icone);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch { /* sem captura */ }
      b.classList.add('pressed');
      comecarRepetir(d);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      b.addEventListener(ev, () => { b.classList.remove('pressed'); pararRepetir(); });
    }
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  });
  const comando = el('div', { class: 'maze-pad' }, ...setas);

  const ouvirBtn = el('button', { class: 'pill-btn', onclick: () => explicar() }, '🔊 Ouvir');
  const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => mostrarCaminho() }, '💡 Ajuda');
  const outroBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); novo(); } }, '⏭️ Outro');

  root.replaceChildren(
    el('div', { class: 'play labirinto' },
      el('div', { class: 'scoreboard' }, contador, nivelBtn),
      mensagem,
      el('div', { class: 'maze-area' },
        el('div', { class: 'board-wrap maze-wrap' }, tabuleiro),
        comando,
      ),
      el('div', { class: 'actions' }, ouvirBtn, ajudaBtn, outroBtn),
    ),
  );

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

  function explicar() {
    sound.speak(`Usa as setas para levar ${par.nome} até ${ateA(par.prato)}!`);
  }

  function dizer(texto, cls = '') {
    mensagem.textContent = texto;
    mensagem.className = `message ${cls}`.trim();
  }

  function atualizarTopo() {
    contador.textContent = `⭐ ${estrelas}`;
    nivelBtn.textContent = `Nível ${nivel}`;
  }

  function trocarNivel() {
    sound.play('tap');
    nivel = nivel % NIVEL_MAX + 1;
    novo();
  }

  function colocar(token, p) {
    token.style.left = `${((p.c + 0.5) / lab.colunas) * 100}%`;
    token.style.top = `${((p.r + 0.5) / lab.linhas) * 100}%`;
  }

  function pegada(p) {
    rasto.append(svg('rect', { x: p.c + 0.08, y: p.r + 0.08, width: 0.84, height: 0.84, rx: 0.2 }));
  }

  function novo() {
    timers.forEach(clearTimeout);
    timers = [];
    pararRepetir();
    acabou = false;
    lab = gerarLabirinto(nivel);
    let i;
    do { i = Math.floor(Math.random() * ANIMAIS.length); } while (i === ultimoPar && ANIMAIS.length > 1);
    ultimoPar = i;
    par = ANIMAIS[i];
    pos = { ...lab.inicio };

    tabuleiro.style.setProperty('--cols', lab.colunas);
    tabuleiro.style.setProperty('--rows', lab.linhas);
    tabuleiro.classList.remove('solved');
    desenho.setAttribute('viewBox', `0 0 ${lab.colunas} ${lab.linhas}`);
    muros.setAttribute('d', paredes(lab.grelha));
    muros.style.strokeWidth = `${Math.round(Math.max(4, Math.min(12, 60 / lab.colunas)))}px`;
    rasto.replaceChildren();
    ajuda.replaceChildren();
    pegada(pos);

    animal.textContent = par.animal;
    comida.textContent = par.comida;
    comida.classList.remove('eaten');
    animal.classList.remove('happy', 'bump');
    animal.classList.add('no-move');
    colocar(animal, pos);
    colocar(comida, lab.comida);
    void animal.offsetWidth;
    animal.classList.remove('no-move');

    dizer(`Leva ${par.animal} até ${par.comida}`);
    atualizarTopo();
    explicar();
  }

  function mover(d) {
    if (acabou) return false;
    const nova = andar(lab.grelha, pos, d);
    if (!nova) {
      animal.classList.remove('bump');
      void animal.offsetWidth;
      animal.classList.add('bump');
      sound.play('oops');
      return false;
    }
    pos = nova;
    colocar(animal, pos);
    pegada(pos);
    for (const ponto of ajuda.querySelectorAll(`[data-casa="${pos.r}-${pos.c}"]`)) ponto.remove();
    sound.play('tap');
    if (pos.r === lab.comida.r && pos.c === lab.comida.c) ganhou();
    return true;
  }

  function comecarRepetir(d) {
    pararRepetir();
    if (!mover(d)) return;
    // Manter o dedo na seta faz o animal continuar a andar.
    repetir = setTimeout(function passo() {
      if (mover(d)) repetir = setTimeout(passo, 170);
      else repetir = null;
    }, 380);
  }

  function pararRepetir() {
    clearTimeout(repetir);
    repetir = null;
  }

  function mostrarCaminho() {
    if (acabou) return;
    sound.play('p2');
    // Mostra só os próximos passos, para não dar o labirinto todo de uma vez.
    const lista = caminho(lab.grelha, pos, lab.comida).slice(1, -1).slice(0, AJUDA_PASSOS);
    ajuda.replaceChildren(...lista.map((p, k) => {
      const ponto = svg('circle', { cx: p.c + 0.5, cy: p.r + 0.5, r: 0.17, 'data-casa': `${p.r}-${p.c}` });
      ponto.style.animationDelay = `${Math.min(k * 25, 800)}ms`;
      return ponto;
    }));
    dizer('Segue as bolinhas amarelas 👀');
    sound.speak(`Segue as bolinhas amarelas até ${ateA(par.prato)}.`);
    later(() => ajuda.replaceChildren(), 6000);
  }

  function ganhou() {
    acabou = true;
    pararRepetir();
    estrelas++;
    const subiu = nivel < NIVEL_MAX;
    if (subiu) nivel++;
    atualizarTopo();
    comida.classList.add('eaten');
    animal.classList.add('happy');
    tabuleiro.classList.add('solved');
    dizer(subiu ? `Nham nham! 😋 Agora o nível ${nivel} 🚀` : 'Nham nham! 😋', 'good');
    sound.play('win');
    sound.speak(`Nham nham! ${maiuscula(par.nome)} chegou ${ateA(par.prato)}!${subiu ? ` Agora o nível ${nivel}.` : ''}`);
    celebrate();
    later(novo, 3000);
  }

  function tecla(e) {
    const d = TECLAS[e.key] ?? TECLAS[e.key?.toLowerCase?.()];
    if (!d) return;
    e.preventDefault();
    mover(d);
  }
  window.addEventListener('keydown', tecla);

  novo();
  return () => {
    timers.forEach(clearTimeout);
    pararRepetir();
    window.removeEventListener('keydown', tecla);
    sound.stopSpeaking();
  };
}
