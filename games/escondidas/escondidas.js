import {
  NIVEIS, PERSONAGENS, BLOCOS, montarCena, melhorVariante, posicaoEspreitar, posicaoSair, temperatura,
  EMOJI_TEMPERATURA, surpresa, escolherAoCalhas, estrelasDaRonda, sitiosParaApagar,
} from './logic.js';
import { PERSONAGEM, MOVEL, FUNDO } from './desenhos.js';

// As Escondidas: um menino esconde o Tó (ou a Bia) atrás de um móvel da casa,
// carrega em Pronto e passa o iPad. A voz conta até 10 enquanto o outro fecha
// os olhos, e depois ele procura, tocando nos móveis. Nos primeiros níveis o
// escondido deixa ver um bocadinho; depois a voz diz "quente" ou "frio".

const GUARDA_NIVEL = 'kidz-escondidas-nivel';
const CONTAR_ATE = 10;

function ler(chave, omissao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? omissao; } catch { return omissao; }
}
function guardar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}
const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** "o Tó" ou "a Bia". */
const comArtigo = (p) => `${p.id === 'bia' ? 'a' : 'o'} ${p.nome}`;

export function mount(root, { sound, celebrate, el }) {
  let n = Math.min(Math.max(1, Number(ler(GUARDA_NIVEL, 1)) || 1), NIVEIS.length);
  let quem = 0; // índice em PERSONAGENS (quando só se esconde um)
  let fase = 'esconder'; // 'esconder' | 'contar' | 'procurar' | 'fim'
  let escondidos = []; // [{ sitio, pers }]
  let encontrados = new Set();
  let vistos = new Set();
  let enganos = 0;
  let passoAjuda = 0;
  let estrelas = 0;
  let variante = -1;
  let cena = null;
  let escala = 1;
  let timers = [];
  const movelNodes = new Map();
  const meninoNodes = new Map();
  const zMovel = new Map();

  const nv = () => NIVEIS[n - 1];
  const sitio = (id) => cena.sitios.find((s) => s.id === id);
  const pers = (id) => PERSONAGENS.find((p) => p.id === id);
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const contador = el('span', { class: 'stars-box' });
  const mensagem = el('p', { class: 'message' });
  const camada = el('div', { class: 'ec-camada' });
  const numero = el('div', { class: 'ec-numero' });
  const btnJaContei = el('button', { class: 'pill-btn primary', onclick: () => { sound.play('tap'); acabarContagem(); } }, '⏩ Já contei!');
  const tapa = el('div', { class: 'ec-tapa', hidden: true },
    el('div', { class: 'ec-olhos' }, '🙈'),
    el('p', { class: 'ec-tapa-texto' }, 'Fecha os olhos!'),
    numero, btnJaContei);
  const cenaEl = el('div', { class: 'ec-cena' }, camada, tapa);
  const wrap = el('div', { class: 'board-wrap ec-wrap' }, cenaEl);

  const btnNivel = el('button', { class: 'stars-box level-box', onclick: () => trocarNivel() });
  const btnQuem = el('button', { class: 'pill-btn', onclick: () => trocarQuem() });
  const btnIpad = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); ipadEsconde(); } }, '🤖 O iPad esconde');
  const btnPronto = el('button', { class: 'pill-btn primary', onclick: () => pronto() }, '▶️ Pronto');
  const btnAjuda = el('button', { class: 'pill-btn', onclick: () => ajuda() }, '💡 Ajuda');
  const btnDesisto = el('button', { class: 'pill-btn', onclick: () => desisto() }, '👀 Onde está?');
  const btnOutra = el('button', { class: 'pill-btn primary pulse', onclick: () => { sound.play('tap'); novaRonda(true); } }, '🔁 Outra vez');
  const btnOuvir = el('button', { class: 'pill-btn', onclick: () => explicar() }, '🔊 Ouvir');

  root.replaceChildren(
    el('div', { class: 'play ec' },
      el('div', { class: 'scoreboard' }, contador, btnNivel),
      mensagem,
      wrap,
      el('div', { class: 'actions' }, btnQuem, btnIpad, btnPronto, btnAjuda, btnDesisto, btnOutra, btnOuvir),
    ),
  );

  function dizer(texto, cls = '') {
    mensagem.textContent = texto;
    mensagem.className = `message ${cls}`.trim();
  }

  function nomesEscondidos() {
    return nv().meninos === 1 ? comArtigo(PERSONAGENS[quem]) : 'o Tó e a Bia';
  }

  function explicar() {
    const quemE = nomesEscondidos();
    if (fase === 'esconder') {
      sound.speak(nv().meninos === 1
        ? `Vamos jogar às escondidas! Toca num sítio da casa para esconder ${quemE}. Depois carrega em Pronto e passa o iPad. Quem procura fecha os olhos enquanto eu conto até dez.`
        : 'Vamos jogar às escondidas! Toca em dois sítios para esconder o Tó e a Bia. Depois carrega em Pronto e passa o iPad.');
    } else if (fase === 'contar') {
      sound.speak('Fecha os olhos! Eu estou a contar até dez.');
    } else if (fase === 'procurar') {
      sound.speak(`Toca nos móveis para procurar. ${nv().espreita ? 'Olha bem: às vezes vê-se um bocadinho!' : 'Eu digo se está quente ou frio. Quente é perto, frio é longe.'}`);
    } else {
      sound.speak('Carrega em Outra vez para jogar de novo. Agora troquem: quem procurou, esconde!');
    }
  }

  function atualizarBotoes() {
    const esc = fase === 'esconder';
    btnQuem.hidden = !esc || nv().meninos !== 1;
    btnQuem.textContent = `${PERSONAGENS[quem].emoji} ${PERSONAGENS[quem].nome}`;
    btnIpad.hidden = !esc;
    btnPronto.hidden = !esc;
    const completo = escondidos.length === nv().meninos;
    btnPronto.disabled = !completo;
    btnPronto.style.opacity = completo ? '' : '0.5';
    btnPronto.classList.toggle('pulse', completo);
    btnNivel.disabled = !esc;
    btnNivel.textContent = `${n}. ${nv().nome} ▸`;
    btnAjuda.hidden = fase !== 'procurar';
    btnDesisto.hidden = fase !== 'procurar';
    btnOutra.hidden = fase !== 'fim';
    contador.textContent = `⭐ ${estrelas}`;
  }

  // ---------- Desenhar a cena ----------

  function caixa(node, { x, y, w, h, rot = 0 }) {
    node.style.left = `${(x / cena.W) * 100}%`;
    node.style.top = `${(y / cena.H) * 100}%`;
    node.style.width = `${(w / cena.W) * 100}%`;
    node.style.height = `${(h / cena.H) * 100}%`;
    node.style.setProperty('--rot', `${rot}deg`);
  }

  function construir() {
    cena = montarCena(nv().cena, variante);
    cenaEl.style.aspectRatio = `${cena.W} / ${cena.H}`;
    movelNodes.clear();
    meninoNodes.clear();
    zMovel.clear();
    const fundos = cena.blocos.map((b) => {
      const node = el('div', { class: 'ec-fundo', 'aria-hidden': 'true' });
      node.innerHTML = FUNDO[b.tipo];
      caixa(node, { x: b.x, y: b.y, w: BLOCOS[b.tipo].w, h: BLOCOS[b.tipo].h });
      return node;
    });
    const porFundo = cena.sitios.slice().sort((a, b) => (a.y + a.h) - (b.y + b.h));
    porFundo.forEach((s, i) => zMovel.set(s.id, 10 + 2 * i));
    const moveis = cena.sitios.map((s) => {
      const node = el('div', { class: `ec-movel ec-m-${s.id}`, role: 'button', 'aria-label': s.onde });
      node.dataset.sitio = s.id;
      node.innerHTML = MOVEL[s.id];
      caixa(node, s);
      node.style.zIndex = String(zMovel.get(s.id));
      movelNodes.set(s.id, node);
      return node;
    });
    const meninos = PERSONAGENS.map((p) => {
      const node = el('div', { class: 'ec-menino', hidden: true, 'aria-label': p.nome });
      node.innerHTML = PERSONAGEM[p.id];
      meninoNodes.set(p.id, node);
      return node;
    });
    camada.replaceChildren(...fundos, ...moveis, ...meninos);
    atualizarMeninos();
    marcarMoveis();
  }

  function medir() {
    const W = wrap.clientWidth || 1;
    const H = wrap.clientHeight || 1;
    const v = melhorVariante(nv().cena, W, H);
    if (v !== variante || !cena) {
      variante = v;
      construir();
    }
    escala = Math.min(W / cena.W, H / cena.H);
    cenaEl.style.width = `${Math.floor(cena.W * escala)}px`;
    cenaEl.style.height = `${Math.floor(cena.H * escala)}px`;
  }

  function atualizarMeninos() {
    for (const p of PERSONAGENS) {
      const node = meninoNodes.get(p.id);
      const e = escondidos.find((x) => x.pers === p.id);
      node.className = 'ec-menino';
      if (!e || fase === 'contar') { node.hidden = true; continue; }
      const s = sitio(e.sitio);
      node.dataset.sitio = e.sitio;
      const achado = encontrados.has(e.sitio);
      if (fase === 'esconder') {
        node.hidden = false;
        caixa(node, posicaoSair(s));
        node.style.zIndex = '900';
        node.classList.add('ec-preview');
      } else if (achado || fase === 'fim') {
        node.hidden = false;
        caixa(node, posicaoSair(s));
        node.style.zIndex = '900';
        node.classList.add(achado ? 'ec-achado' : 'ec-revela');
      } else if (nv().espreita) {
        node.hidden = false;
        caixa(node, posicaoEspreitar(s));
        node.style.zIndex = String(zMovel.get(e.sitio) - 1);
        node.classList.add('ec-espreita');
      } else {
        node.hidden = true;
      }
    }
  }

  function marcarMoveis() {
    for (const [id, node] of movelNodes) {
      node.classList.toggle('ec-escolhido', fase === 'esconder' && escondidos.some((e) => e.sitio === id));
      node.classList.toggle('ec-visto', fase === 'procurar' && vistos.has(id));
    }
  }

  // ---------- Rondas ----------

  function limparTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function novaRonda(trocar = false) {
    limparTimers();
    fase = 'esconder';
    escondidos = [];
    encontrados = new Set();
    vistos = new Set();
    enganos = 0;
    passoAjuda = 0;
    tapa.hidden = true;
    cenaEl.classList.remove('ec-ganhou');
    for (const node of movelNodes.values()) node.classList.remove('ec-apagado', 'ec-brilha', 'ec-abre');
    camada.querySelectorAll('.ec-surpresa').forEach((s) => s.remove());
    atualizarMeninos();
    marcarMoveis();
    atualizarBotoes();
    dizer(trocar ? 'Agora troquem! Quem procurou, esconde 🙈' : `Toca num sítio para esconder ${nomesEscondidos()}.`);
    explicar();
  }

  function trocarNivel() {
    if (fase !== 'esconder') return;
    sound.play('tap');
    n = n % NIVEIS.length + 1;
    guardar(GUARDA_NIVEL, n);
    variante = -1;
    cena = null;
    medir();
    novaRonda();
    dizer(`${nv().nome}! ${nv().meninos === 2 ? 'Esconde o Tó e a Bia.' : 'Toca num sítio para esconder.'}`);
  }

  function trocarQuem() {
    if (fase !== 'esconder') return;
    sound.play('tap');
    quem = (quem + 1) % PERSONAGENS.length;
    escondidos = escondidos.map((e) => ({ ...e, pers: PERSONAGENS[quem].id }));
    atualizarMeninos();
    atualizarBotoes();
    const p = PERSONAGENS[quem];
    dizer(`Quem se esconde é ${comArtigo(p)} ${p.emoji}`);
    sound.speak(`Quem se esconde é ${comArtigo(p)}.`);
  }

  function esconderEm(id) {
    const s = sitio(id);
    if (nv().meninos === 1) {
      escondidos = [{ sitio: id, pers: PERSONAGENS[quem].id }];
    } else {
      const jaLa = escondidos.findIndex((e) => e.sitio === id);
      if (jaLa >= 0) {
        escondidos.splice(jaLa, 1);
        sound.play('p2');
        atualizarMeninos(); marcarMoveis(); atualizarBotoes();
        dizer('Toca noutro sítio 👆');
        return;
      }
      const livre = PERSONAGENS.find((p) => !escondidos.some((e) => e.pers === p.id));
      if (livre) escondidos.push({ sitio: id, pers: livre.id });
      else escondidos[escondidos.length - 1] = { sitio: id, pers: escondidos[escondidos.length - 1].pers };
    }
    const ultimo = escondidos.find((e) => e.sitio === id);
    const p = pers(ultimo.pers);
    sound.play('p1');
    atualizarMeninos();
    marcarMoveis();
    atualizarBotoes();
    const art = p.id === 'bia' ? 'A' : 'O';
    if (escondidos.length === nv().meninos) {
      dizer(`${art} ${p.nome} vai ${s.onde}. Carrega em Pronto ▶️`, 'good');
      sound.speak(`${art} ${p.nome} vai esconder-se ${s.onde}. Carrega em Pronto e passa o iPad!`);
    } else {
      dizer(`${art} ${p.nome} vai ${s.onde}. Agora esconde o outro 👆`);
      sound.speak(`${art} ${p.nome} vai esconder-se ${s.onde}. Agora toca noutro sítio.`);
    }
  }

  function pronto() {
    if (fase !== 'esconder' || escondidos.length !== nv().meninos) return;
    sound.play('tap');
    fase = 'contar';
    atualizarMeninos();
    marcarMoveis();
    atualizarBotoes();
    tapa.hidden = false;
    dizer('Passa o iPad! Quem procura fecha os olhos 🙈');
    let k = 0;
    numero.textContent = '';
    sound.speak('Passa o iPad! Quem procura fecha os olhos. Vou contar até dez!');
    const passo = () => {
      if (fase !== 'contar') return;
      k++;
      numero.textContent = String(k);
      numero.classList.remove('ec-salta');
      void numero.offsetWidth;
      numero.classList.add('ec-salta');
      sound.speak(String(k), { rate: 1, pitch: 1.1 });
      if (k < CONTAR_ATE) later(passo, 900);
      else later(acabarContagem, 900);
    };
    later(passo, 3800);
  }

  function acabarContagem() {
    if (fase !== 'contar') return;
    limparTimers();
    tapa.hidden = true;
    comecarProcura(`Lá vou eu! Onde ${nv().meninos === 1 ? 'está' : 'estão'} ${nomesEscondidos()}?`);
  }

  function comecarProcura(frase) {
    fase = 'procurar';
    atualizarMeninos();
    marcarMoveis();
    atualizarBotoes();
    dizer(`${frase} 🔎`);
    sound.play('p1');
    sound.speak(`${frase} Toca nos sítios para procurar.`);
  }

  function ipadEsconde() {
    if (fase !== 'esconder') return;
    const ids = escolherAoCalhas(cena.sitios, nv().meninos);
    escondidos = ids.map((id, i) => ({ sitio: id, pers: nv().meninos === 1 ? PERSONAGENS[quem].id : PERSONAGENS[i].id }));
    comecarProcura(`O iPad escondeu ${nomesEscondidos()}!`);
  }

  function abrir(id) {
    const node = movelNodes.get(id);
    node.classList.remove('ec-abre');
    void node.offsetWidth;
    node.classList.add('ec-abre');
    later(() => node.classList.remove('ec-abre'), 900);
  }

  function mostrarSurpresa(s, emoji) {
    const pop = el('div', { class: 'ec-surpresa', 'aria-hidden': 'true' }, emoji);
    pop.style.left = `${((s.x + s.w / 2) / cena.W) * 100}%`;
    pop.style.top = `${(s.y / cena.H) * 100}%`;
    pop.style.fontSize = `${Math.max(34, 90 * escala)}px`;
    camada.append(pop);
    later(() => pop.remove(), 1400);
  }

  function procurarEm(id) {
    const s = sitio(id);
    if (encontrados.has(id)) return;
    abrir(id);
    const e = escondidos.find((x) => x.sitio === id);
    if (e) {
      encontrados.add(id);
      const p = pers(e.pers);
      const art = p.id === 'bia' ? 'a' : 'o';
      atualizarMeninos();
      if (encontrados.size === escondidos.length) {
        fase = 'fim';
        const ganhas = estrelasDaRonda(enganos, cena.sitios.length, escondidos.length);
        estrelas += ganhas;
        cenaEl.classList.add('ec-ganhou');
        for (const node of movelNodes.values()) node.classList.remove('ec-apagado', 'ec-brilha');
        marcarMoveis();
        atualizarBotoes();
        dizer(`Encontraste ${art} ${p.nome}! ${'⭐'.repeat(ganhas)}`, 'good');
        sound.play('win');
        sound.speak(`Encontrei-te! ${maiuscula(art)} ${p.nome} estava ${s.onde}! ${enganos === 0 ? 'Logo à primeira!' : ''}`);
        celebrate();
      } else {
        sound.play('p1');
        const falta = pers(escondidos.find((x) => !encontrados.has(x.sitio)).pers);
        const artF = falta.id === 'bia' ? 'a' : 'o';
        dizer(`Encontraste ${art} ${p.nome}! Falta ${artF} ${falta.nome} 🔎`, 'good');
        sound.speak(`Encontrei-te! ${maiuscula(art)} ${p.nome} estava ${s.onde}. Agora falta ${artF} ${falta.nome}!`);
      }
      return;
    }
    enganos++;
    vistos.add(id);
    marcarMoveis();
    const [emoji, nome] = surpresa(id);
    mostrarSurpresa(s, emoji);
    sound.play('p2');
    const faltam = escondidos.filter((x) => !encontrados.has(x.sitio)).map((x) => sitio(x.sitio));
    if (nv().pistas) {
      const t = temperatura(s, faltam, cena);
      dizer(`${EMOJI_TEMPERATURA[t]} ${maiuscula(t)}!`, t === 'frio' ? '' : 'good');
      sound.speak(`${maiuscula(s.onde)} só está ${nome}! Está ${t}!`);
    } else {
      dizer(`Aqui não! Só está ${emoji}`);
      sound.speak(`${maiuscula(s.onde)} só está ${nome}! Procura noutro sítio.`);
    }
  }

  function ajuda() {
    if (fase !== 'procurar') return;
    sound.play('tap');
    const faltam = escondidos.filter((x) => !encontrados.has(x.sitio)).map((x) => x.sitio);
    if (passoAjuda === 0) {
      const apagar = sitiosParaApagar(cena.sitios, faltam, [...vistos]);
      apagar.forEach((id) => movelNodes.get(id).classList.add('ec-apagado'));
      passoAjuda = 1;
      dizer('Não está nos sítios clarinhos 💡');
      sound.speak('Não está nos sítios clarinhos. Procura nos outros!');
    } else {
      faltam.forEach((id) => movelNodes.get(id).classList.add('ec-brilha'));
      dizer('Olha o sítio a abanar! 💡');
      sound.speak('Olha o sítio que está a abanar!');
    }
  }

  function desisto() {
    if (fase !== 'procurar') return;
    sound.play('tap');
    fase = 'fim';
    for (const node of movelNodes.values()) node.classList.remove('ec-apagado', 'ec-brilha');
    atualizarMeninos();
    marcarMoveis();
    atualizarBotoes();
    const onde = escondidos.map((e) => {
      const p = pers(e.pers);
      return `${comArtigo(p)} estava ${sitio(e.sitio).onde}`;
    }).join(' e ');
    dizer('Estava aqui! 👀');
    sound.speak(`${maiuscula(onde)}!`);
  }

  // ---------- Toques ----------

  cenaEl.addEventListener('pointerdown', (e) => {
    const alvo = e.target.closest?.('[data-sitio]');
    if (!alvo || !tapa.hidden) return;
    const id = alvo.dataset.sitio;
    if (fase === 'esconder') esconderEm(id);
    else if (fase === 'procurar') procurarEm(id);
  });

  const observador = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => medir()) : null;
  observador?.observe(wrap);

  medir();
  novaRonda();
  return () => {
    limparTimers();
    observador?.disconnect();
    sound.stopSpeaking();
  };
}
