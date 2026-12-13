import {
  lerNivel, NIVEL_MAX, CAIXA, PEDRA_A, PEDRA_B, LAVA, SOFA, filasCobertas, faltaParaSubir, filaCoberta,
  pedraEmCima, pedraATremer, seguraAgora, saltosPossiveis, presa, caminho, chave, ehCaixa, ehSofa, vizinhos,
} from './logic.js';
import { PIPOCA, almofada, CAIXA as DESENHO_CAIXA, PEDRA, SOFA as DESENHO_SOFA } from './desenhos.js';

const GUARDA_NIVEL = 'kidz-lava-nivel';
const GUARDA_FEITOS = 'kidz-lava-feitos';
const PASSOS_AJUDA = 3;

function ler(chaveGuardada, omissao) {
  try { return JSON.parse(localStorage.getItem(chaveGuardada)) ?? omissao; } catch { return omissao; }
}
function guardar(chaveGuardada, valor) {
  try { localStorage.setItem(chaveGuardada, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}

function explicacao(nv) {
  const tipos = new Set(nv.casas.flat());
  const partes = ['O chão é lava! Toca numa casa ao lado para a Pipoca saltar, até chegar ao sofá.'];
  if (tipos.has(CAIXA)) partes.push('Cuidado: as caixas afundam na lava depois de saltares delas.');
  if (tipos.has(PEDRA_A) || tipos.has(PEDRA_B)) partes.push('As pedras sobem e descem. Espera que saiam da lava e salta!');
  if (nv.sobe) partes.push('E a lava vai subir! Despacha-te!');
  return partes.join(' ');
}

const AVISO_NOVO = {
  [CAIXA]: 'Novidade! As caixas afundam depois de saltares delas. Pensa bem no caminho!',
  [PEDRA_A]: 'Novidade! As pedras sobem e descem. Espera na almofada e salta quando a pedra estiver fora da lava!',
  sobe: 'Novidade! Agora a lava sobe! Quando saltares, a lava começa a subir. Depressa até ao sofá!',
};

export function mount(root, { sound, celebrate, el }) {
  let n = Math.min(Math.max(1, Number(ler(GUARDA_NIVEL, 1)) || 1), NIVEL_MAX);
  let feitos = new Set(ler(GUARDA_FEITOS, []));
  let nv = null;
  let pos = null;
  let afundadas = new Set();
  let t0 = 0;
  let primeiroSalto = null;
  let cobertasAntes = 0;
  let acabou = false;
  let caindo = false;
  let casas = [];
  let timers = [];
  let pistaTimer = null;

  const nivelBtn = el('button', { class: 'stars-box level-box', onclick: () => abrirNiveis() });
  const estrelas = el('span', { class: 'stars-box' });
  const mensagem = el('p', { class: 'message' });
  const lavaFundo = el('div', { class: 'lv-fundo', 'aria-hidden': 'true' },
    ...Array.from({ length: 14 }, (_, i) => el('i', { style: `left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;animation-delay:${(i * 0.37) % 3}s` })));
  const grelha = el('div', { class: 'lv-grelha' });
  const pipoca = el('div', { class: 'lv-pipoca' });
  pipoca.innerHTML = PIPOCA;
  const tabuleiro = el('div', { class: 'lv-tabuleiro' }, lavaFundo, grelha, pipoca);
  const niveis = el('div', { class: 'lv-niveis', hidden: true });

  const ouvirBtn = el('button', { class: 'pill-btn', onclick: () => sound.speak(explicacao(nv)) }, '🔊 Ouvir');
  const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => ajuda() }, '💡 Ajuda');
  const recomecarBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); comecar(n); } }, '🔄 Outra vez');
  const seguinteBtn = el('button', { class: 'pill-btn primary pulse', hidden: true, onclick: () => { sound.play('tap'); comecar(n % NIVEL_MAX + 1); } }, '▶️ Seguinte');

  root.replaceChildren(
    el('div', { class: 'play lv' },
      el('div', { class: 'scoreboard' }, estrelas, nivelBtn),
      mensagem,
      el('div', { class: 'board-wrap lv-wrap' }, tabuleiro),
      el('div', { class: 'actions' }, ouvirBtn, ajudaBtn, recomecarBtn, seguinteBtn),
      niveis,
    ),
  );

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const agora = () => performance.now() - t0;
  const segundosLava = () => (primeiroSalto == null ? null : (performance.now() - primeiroSalto) / 1000);
  const cobertas = () => filasCobertas(nv, segundosLava());

  function dizer(texto, cls = '') {
    mensagem.textContent = texto;
    mensagem.className = `message ${cls}`.trim();
  }

  function atualizarTopo() {
    nivelBtn.textContent = `Nível ${n} ▾`;
    estrelas.textContent = `⭐ ${feitos.size}`;
  }

  function colocar(p, semAnimar = false) {
    pipoca.classList.toggle('lv-sem-mexer', semAnimar);
    pipoca.style.left = `${((p.c + 0.5) / nv.colunas) * 100}%`;
    pipoca.style.top = `${((p.r + 0.5) / nv.linhas) * 100}%`;
    if (semAnimar) { void pipoca.offsetWidth; pipoca.classList.remove('lv-sem-mexer'); }
  }

  function desenho(tipo, r, c) {
    if (tipo === CAIXA) return DESENHO_CAIXA;
    if (tipo === PEDRA_A || tipo === PEDRA_B) return PEDRA;
    if (tipo === SOFA) return DESENHO_SOFA;
    return almofada(r, c);
  }

  function comecar(novo) {
    timers.forEach(clearTimeout);
    timers = [];
    clearTimeout(pistaTimer);
    n = novo;
    guardar(GUARDA_NIVEL, n);
    nv = lerNivel(n);
    pos = { ...nv.inicio };
    afundadas = new Set();
    t0 = performance.now();
    primeiroSalto = null;
    cobertasAntes = 0;
    acabou = false;
    caindo = false;
    niveis.hidden = true;
    seguinteBtn.hidden = true;

    tabuleiro.style.setProperty('--cols', nv.colunas);
    tabuleiro.style.setProperty('--rows', nv.linhas);
    tabuleiro.classList.remove('lv-ganhou');
    casas = nv.casas.map((linha, r) => linha.map((tipo, c) => {
      const casa = el('div', { class: `lv-casa lv-${tipo}`, 'data-casa': `${r}-${c}` });
      if (tipo !== LAVA) {
        const peca = el('div', { class: 'lv-peca' });
        peca.innerHTML = desenho(tipo, r, c);
        casa.append(peca);
      }
      casa.addEventListener('pointerdown', (e) => { e.preventDefault(); tocar({ r, c }); });
      return casa;
    }));
    grelha.replaceChildren(...casas.flat());
    pipoca.className = 'lv-pipoca';
    colocar(pos, true);
    atualizarTopo();

    const aviso = AVISO_NOVO[nv.novo];
    dizer(nv.sobe ? 'Chega ao sofá antes da lava! 🔥' : 'Salta até ao sofá! 🛋️');
    if (n === 1) dizer('Toca numa almofada ao lado 👣');
    sound.speak(aviso || (n === 1 ? explicacao(nv) : `Nível ${n}. Leva a Pipoca até ao sofá!`));
    tique();
  }

  function tique() {
    if (!nv) return;
    const t = agora();
    const cob = cobertas();
    const falta = faltaParaSubir(nv, segundosLava());
    const filaQuente = falta != null && falta < 2 ? nv.linhas - 1 - cob : -1;
    const alvos = acabou || caindo ? new Set() : new Set(saltosPossiveis(nv, pos, t, afundadas, cob).map(chave));
    nv.casas.forEach((linha, r) => linha.forEach((tipo, c) => {
      const casa = casas[r][c];
      const k = `${r}-${c}`;
      casa.classList.toggle('lv-coberta', tipo !== LAVA && filaCoberta(nv, r, cob));
      casa.classList.toggle('lv-quente', r === filaQuente);
      casa.classList.toggle('lv-alvo', alvos.has(k));
      if (tipo === PEDRA_A || tipo === PEDRA_B) {
        casa.classList.toggle('lv-baixo', !pedraEmCima(tipo, t));
        casa.classList.toggle('lv-treme', pedraATremer(tipo, t));
      }
    }));
    if (cob > cobertasAntes) {
      cobertasAntes = cob;
      sound.play('p2');
      if (!acabou) dizer('A lava subiu! Depressa! 🔥');
    }
    if (!acabou && !caindo && !seguraAgora(nv, pos, t, afundadas, cob)) cair();
    later(tique, 100);
  }

  function tocar(q) {
    if (acabou || caindo) return;
    if (q.r === pos.r && q.c === pos.c) return;
    const t = agora();
    const cob = cobertas();
    const aoLado = vizinhos(nv, pos).some((v) => v.r === q.r && v.c === q.c);
    const tipo = nv.casas[q.r][q.c];
    if (!aoLado) {
      sound.play('oops');
      dizer('Só podes saltar para uma casa ao lado 👣');
      piscarAlvos();
      return;
    }
    if (!seguraAgora(nv, q, t, afundadas, cob)) {
      sound.play('oops');
      const pedra = (tipo === PEDRA_A || tipo === PEDRA_B) && !afundadas.has(chave(q)) && !filaCoberta(nv, q.r, cob);
      dizer(pedra ? 'Espera que a pedra saia da lava ⏳' : 'Aí é lava! 🔥 Escolhe outra casa');
      piscarAlvos();
      return;
    }
    saltar(q);
  }

  function piscarAlvos() {
    grelha.classList.remove('lv-mostra');
    void grelha.offsetWidth;
    grelha.classList.add('lv-mostra');
  }

  function saltar(q) {
    const antes = pos;
    pos = q;
    limparPista();
    pipoca.classList.remove('lv-salta');
    void pipoca.offsetWidth;
    pipoca.classList.add('lv-salta');
    colocar(pos);
    sound.play('p1');
    if (primeiroSalto == null && nv.sobe) {
      primeiroSalto = performance.now();
      dizer('A lava vai começar a subir! 🔥');
    }
    if (ehCaixa(nv, antes)) {
      afundadas.add(chave(antes));
      casas[antes.r][antes.c].classList.add('lv-afunda');
    }
    if (ehSofa(nv, pos)) { ganhou(); return; }
    if (presa(nv, pos, afundadas, cobertas())) {
      later(() => {
        if (acabou || caindo) return;
        dizer('Ups, ficaste presa! 😅 Vamos outra vez');
        sound.speak('Ups! A Pipoca ficou presa. Vamos tentar outra vez!');
        later(() => comecar(n), 2600);
      }, 700);
    }
  }

  function cair() {
    caindo = true;
    pipoca.classList.add('lv-cai');
    sound.play('oops');
    dizer('Ai, que quente! 🔥 Outra vez!');
    sound.speak('Ai, que quente! Vamos tentar outra vez.');
    later(() => comecar(n), 2300);
  }

  function ganhou() {
    acabou = true;
    feitos.add(n);
    guardar(GUARDA_FEITOS, [...feitos]);
    atualizarTopo();
    tabuleiro.classList.add('lv-ganhou');
    pipoca.classList.add('lv-feliz');
    sound.play('win');
    celebrate();
    if (n < NIVEL_MAX) {
      dizer('Boa! Chegaste ao sofá! 🎉', 'good');
      sound.speak('Boa! A Pipoca chegou ao sofá sem tocar na lava!');
      seguinteBtn.hidden = false;
      later(() => comecar(n + 1), 4500);
    } else {
      dizer('Fizeste todos os níveis! 🏆', 'good');
      sound.speak('Fantástico! Fizeste todos os níveis do chão é lava!');
      later(() => abrirNiveis(), 4000);
    }
  }

  function limparPista() {
    clearTimeout(pistaTimer);
    for (const casa of grelha.querySelectorAll('.lv-pista')) {
      casa.classList.remove('lv-pista');
      casa.removeAttribute('data-passo');
    }
  }

  function ajuda() {
    if (acabou || caindo) return;
    limparPista();
    const cam = caminho(nv, pos, afundadas, cobertas());
    if (cam.length < 2) {
      dizer('Por aqui não dá… toca em 🔄 Outra vez');
      sound.speak('Por aqui já não dá. Toca em outra vez para recomeçar.');
      return;
    }
    sound.play('tap');
    cam.slice(1, 1 + PASSOS_AJUDA).forEach((p, i) => {
      const casa = casas[p.r][p.c];
      casa.classList.add('lv-pista');
      casa.setAttribute('data-passo', String(i + 1));
    });
    dizer('Salta para o 1, depois o 2, depois o 3 👀');
    sound.speak('Segue os números: primeiro o um, depois o dois, depois o três.');
    pistaTimer = setTimeout(limparPista, 7000);
  }

  function abrirNiveis() {
    sound.play('tap');
    const botoes = Array.from({ length: NIVEL_MAX }, (_, i) => {
      const k = i + 1;
      const tipo = k <= 3 ? 'almofadas' : k <= 6 ? 'caixas' : k <= 9 ? 'pedras' : 'sobe';
      return el('button', {
        class: `lv-nivel lv-n-${tipo}${k === n ? ' lv-atual' : ''}`,
        onclick: () => { sound.play('tap'); comecar(k); },
      }, el('span', { class: 'lv-nivel-num' }, String(k)), el('span', { class: 'lv-nivel-estrela' }, feitos.has(k) ? '⭐' : ''));
    });
    niveis.replaceChildren(
      el('div', { class: 'lv-niveis-caixa' },
        el('h2', {}, 'Escolhe o nível'),
        el('div', { class: 'lv-niveis-grelha' }, ...botoes),
        el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); niveis.hidden = true; } }, '✖️ Fechar'),
      ),
    );
    niveis.hidden = false;
    sound.speak('Escolhe o nível.');
  }

  comecar(n);
  return () => {
    timers.forEach(clearTimeout);
    clearTimeout(pistaTimer);
    nv = null;
    sound.stopSpeaking();
  };
}
