// Sandes: os animais têm fome. A criança põe um pão no prato, depois o que
// o animal pediu, e fecha com outro pão por cima.
import {
  PAO, INGREDIENTES, SALGADOS, DOCES, NIVEIS, NIVEL_MAX, PEDIDOS_POR_NIVEL, CLIENTES,
  lerNivel, criarPedido, podePor, fechada, comparar, conselho, vozPedido, proximo, vozInventada,
} from './logic.js';
import { camada, LARGURA, PRATO } from './desenhos.js';

const NS = 'http://www.w3.org/2000/svg';
const GUARDAR = 'kidz-sandes-nivel';
const SEGUNDOS_LEMBRAR = 5;

function lerGuardado() {
  try { return lerNivel(localStorage.getItem(GUARDAR)).n; } catch { return 1; }
}
function guardar(n) {
  try { localStorage.setItem(GUARDAR, String(n)); } catch { /* sem armazenamento */ }
}

function svg(viewBox, inner, classe = '') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('aria-hidden', 'true');
  if (classe) s.setAttribute('class', classe);
  s.innerHTML = inner;
  return s;
}

function desenhoCamada(id, emCima, classe = '', zoom = false) {
  const c = camada(id, emCima);
  // Nos botões vê-se só o meio da camada, maior (senão ficava um risco fininho).
  const x = zoom ? 50 : 0;
  const w = LARGURA - 2 * x;
  const s = svg(`${x} 0 ${w} ${c.h}`, c.svg, classe);
  s.style.aspectRatio = `${w} / ${c.h}`;
  return s;
}

/** Uma pilha de camadas (de baixo para cima). */
function desenhoPilha(ids, el, classe) {
  return el('div', { class: classe }, ids.map((id, i) => desenhoCamada(id, i > 0)));
}

export function mount(root, { sound, celebrate, el }) {
  const timers = new Set();
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const limpar = () => { for (const t of timers) clearTimeout(t); timers.clear(); };

  // ---------- Escolher o nível ----------

  function menu() {
    limpar();
    sound.stopSpeaking();
    const atual = lerGuardado();
    const botoes = NIVEIS.map((nv) => el('button', {
      class: `sd-nivel${nv.n === atual ? ' sd-atual' : ''} sd-v-${nv.ver}`,
      'aria-label': `Nível ${nv.n}: ${nv.nome}`,
      onclick: () => { sound.play('tap'); jogar(nv.n); },
    },
    el('span', { class: 'sd-nivel-num' }, String(nv.n)),
    el('span', { class: 'sd-nivel-emoji' }, nv.emoji),
    el('span', { class: 'sd-nivel-nome' }, nv.nome)));
    root.replaceChildren(
      el('div', { class: 'setup sd-setup' },
        el('div', { class: 'sd-topo' },
          desenhoPilha([PAO, 'alface', 'queijo', 'tomate', PAO], el, 'sd-pilha sd-logo'),
          el('div', {},
            el('h1', { class: 'setup-title' }, 'Sandes'),
            el('p', { class: 'setup-hint' }, 'Os animais têm fome! Faz a sandes que eles pedem: um pão em baixo, o recheio e outro pão por cima.'))),
        el('div', { class: 'sd-niveis' }, botoes),
        el('button', { class: 'big-btn sd-inventar', onclick: () => { sound.play('tap'); jogar(0); } },
          el('span', { class: 'big-emoji' }, '🎨'), 'Inventa a tua sandes'),
      ),
    );
    sound.speak('Os animais têm fome! Escolhe um nível, ou inventa a tua sandes.');
  }

  // ---------- Jogar ----------

  /** n = 0 é "inventa a tua sandes" (sem pedido, com tudo). */
  function jogar(n) {
    limpar();
    sound.stopSpeaking();
    const inventar = n === 0;
    const nivel = inventar ? null : lerNivel(n);
    if (!inventar) guardar(nivel.n);
    const disponiveis = [PAO, ...(inventar ? [...SALGADOS, ...DOCES] : nivel.ingredientes)];

    let sandes = [];
    let pedido = null;
    let cliente = null;
    let feitos = 0;
    let estado = 'jogar'; // 'jogar' | 'espera' | 'fim'
    let pistaVisivel = false;
    let vez = 0; // muda a cada sandes comida (para a ajuda não tapar o pedido a meio)

    // --- elementos ---
    const nivelBox = el('span', { class: 'stars-box level-box' }, inventar ? '🎨 Inventa' : `Nível ${nivel.n}/${NIVEL_MAX}`);
    const contador = el('span', { class: 'stars-box' });
    const mensagem = el('p', { class: 'message' });
    const animal = el('div', { class: 'sd-animal' });
    const balao = el('div', { class: 'sd-balao' });
    const pilha = el('div', { class: 'sd-pilha sd-grande' });
    const prato = svg('0 0 320 64', PRATO, 'sd-prato');
    const tirarBtn = el('button', { class: 'pill-btn small sd-tirar', onclick: () => tirar() }, '↩️ Tirar');
    const limparBtn = el('button', { class: 'pill-btn small', 'aria-label': 'Começar de novo', onclick: () => recomecar() }, '🗑️');
    const botoes = new Map();
    const grelha = el('div', { class: `sd-ingr${disponiveis.length <= 5 ? ' sd-poucos' : ''}` },
      disponiveis.map((id) => {
        const b = el('button', { class: `sd-btn${id === PAO ? ' sd-btn-pao' : ''}`, 'aria-label': INGREDIENTES[id].nome, onclick: () => por(id) },
          desenhoCamada(id, id === PAO, '', id !== PAO),
          el('span', { class: 'sd-btn-nome' }, INGREDIENTES[id].nome));
        botoes.set(id, b);
        return b;
      }));
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => ajudar() }, '💡 Ajuda');
    const acoes = el('div', { class: 'actions' },
      el('button', { class: 'pill-btn', onclick: () => ouvir() }, '🔊 Ouvir'),
      ajudaBtn,
      el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '🥪 Níveis'),
    );

    root.replaceChildren(
      el('div', { class: 'play sd' },
        el('div', { class: 'scoreboard' }, nivelBox, contador),
        mensagem,
        el('div', { class: 'sd-area' },
          el('div', { class: 'sd-cliente' }, animal, balao),
          el('div', { class: 'sd-zona-prato' },
            el('div', { class: 'sd-sitio' }, pilha, prato),
            el('div', { class: 'sd-prato-botoes' }, tirarBtn, limparBtn)),
          grelha),
        acoes,
      ),
    );

    function dizer(texto, cls = '') {
      mensagem.textContent = texto;
      mensagem.className = `message ${cls}`.trim();
    }
    function atualizarContador() {
      contador.textContent = inventar ? `🥪 ${feitos}` : `🥪 ${feitos}/${PEDIDOS_POR_NIVEL}`;
    }

    function desenharSandes(nova = false) {
      pilha.className = 'sd-pilha sd-grande';
      pilha.replaceChildren(...sandes.map((id, i) => desenhoCamada(id, i > 0, nova && i === sandes.length - 1 ? 'sd-cai' : '')));
      tirarBtn.disabled = !sandes.length;
      limparBtn.disabled = !sandes.length;
    }

    // --- o balão com o pedido ---
    function mostrarPedido() {
      pistaVisivel = true;
      balao.className = 'sd-balao';
      balao.replaceChildren(desenhoPilha(pedido, el, 'sd-pilha sd-mini'));
    }
    function esconderPedido() {
      pistaVisivel = false;
      balao.className = 'sd-balao sd-tapado';
      if (nivel.ver === 'ouvir') {
        balao.replaceChildren(el('button', { class: 'sd-ouvir', 'aria-label': 'Ouvir o pedido', onclick: () => ouvir() }, '🔊'));
      } else {
        balao.replaceChildren(el('span', { class: 'sd-pergunta' }, '🤔'));
      }
    }

    function novoCliente() {
      const outros = CLIENTES.filter((c) => c !== cliente);
      cliente = outros[Math.floor(Math.random() * outros.length)];
      animal.className = 'sd-animal sd-chega';
      animal.textContent = cliente.emoji;
    }

    function novoPedido() {
      limpar();
      estado = 'jogar';
      sandes = [];
      desenharSandes();
      novoCliente();
      atualizarContador();
      ajudaBtn.disabled = false;
      if (inventar) {
        balao.className = 'sd-balao sd-tapado';
        balao.replaceChildren(el('span', { class: 'sd-pergunta' }, '😋'));
        dizer('Inventa uma sandes! 🍞 em baixo e 🍞 em cima.');
        sound.speak(`Olá! Sou ${cliente.nome}. Faz-me uma sandes com o que quiseres! Primeiro um pão, depois o que quiseres, e outro pão por cima.`);
        return;
      }
      pedido = criarPedido(nivel);
      const ola = `Olá! Sou ${cliente.nome}.`;
      if (nivel.ver === 'mostrar') {
        mostrarPedido();
        dizer(nivel.ordem ? 'Faz a sandes igual, de baixo para cima ⬆️' : 'Faz uma sandes igual a esta!');
        sound.speak(`${ola} ${vozPedido(pedido, nivel.ordem)}`);
      } else if (nivel.ver === 'lembrar') {
        mostrarPedido();
        estado = 'espera';
        balao.classList.add('sd-conta');
        balao.style.setProperty('--seg', `${SEGUNDOS_LEMBRAR}s`);
        dizer('Olha bem e lembra-te! 👀');
        sound.speak(`${ola} Olha bem para a minha sandes e lembra-te${nivel.ordem ? ' da ordem' : ''}!`);
        depois(() => {
          esconderPedido();
          estado = 'jogar';
          dizer('Agora faz a sandes de memória! 🧠');
          sound.speak('Agora faz a sandes de memória!');
        }, SEGUNDOS_LEMBRAR * 1000);
      } else {
        esconderPedido();
        dizer('Ouve bem o que eu quero! 👂');
        sound.speak(`${ola} ${vozPedido(pedido, nivel.ordem)}`);
      }
    }

    function brilhar(b) {
      if (!b) return;
      root.querySelectorAll('.sd-brilha').forEach((x) => x.classList.remove('sd-brilha'));
      void b.offsetWidth;
      b.classList.add('sd-brilha');
      depois(() => b.classList.remove('sd-brilha'), 2400);
    }

    // --- pôr e tirar ---
    function por(id) {
      if (estado !== 'jogar') return;
      const r = podePor(sandes, id);
      if (r === 'primeiro-pao') {
        sound.play('oops');
        dizer('Primeiro põe um pão no prato! 🍞');
        sound.speak('Primeiro põe um pão no prato!');
        brilhar(botoes.get(PAO));
        return;
      }
      if (r === 'vazia') {
        sound.play('oops');
        dizer('Põe alguma coisa dentro antes do outro pão! 🧀');
        sound.speak('Põe alguma coisa dentro antes do outro pão!');
        return;
      }
      if (r === 'cheia') {
        sound.play('oops');
        dizer('Já não cabe mais nada! Fecha com o pão 🍞');
        sound.speak('Já não cabe mais nada! Fecha a sandes com o pão.');
        brilhar(botoes.get(PAO));
        return;
      }
      sandes = [...sandes, id];
      sound.play('tap');
      desenharSandes(true);
      if (fechada(sandes)) { fechar(); return; }
      sound.speak(INGREDIENTES[id].nome, { rate: 1 });
      if (sandes.length === 1) dizer(inventar ? 'Agora o que quiseres! 😋' : 'Boa! Agora o recheio.');
      else dizer('');
    }

    function tirar() {
      if (estado !== 'jogar' || !sandes.length) return;
      sound.play('p2');
      sandes = sandes.slice(0, -1);
      desenharSandes();
      dizer('');
    }

    function recomecar() {
      if (estado !== 'jogar' || !sandes.length) return;
      sound.play('p2');
      sandes = [];
      desenharSandes();
      dizer('Prato vazio. Começa com um pão! 🍞');
    }

    // --- a sandes fechou ---
    function fechar() {
      if (inventar) {
        comer(vozInventada(sandes), () => novoPedido());
        return;
      }
      const res = comparar(pedido, sandes, nivel.ordem);
      if (res.certo) {
        feitos += 1;
        atualizarContador();
        const fim = feitos >= PEDIDOS_POR_NIVEL;
        comer(fim ? 'Hum! Era mesmo esta! Que delícia!' : 'Hum! Era mesmo esta! Obrigado!', () => (fim ? ganhou() : novoPedido()));
        return;
      }
      // Não está como foi pedido: o cliente diz o que falta e o pão de cima sai.
      estado = 'espera';
      const texto = conselho(res);
      sound.play('oops');
      animal.className = 'sd-animal sd-nao';
      dizer(`${texto} 🤔`);
      sound.speak(`Hum… ${texto}`);
      if (res.aMais.length || res.ordemErrada) brilhar(tirarBtn);
      depois(() => {
        sandes = sandes.slice(0, -1);
        desenharSandes();
        animal.className = 'sd-animal';
        estado = 'jogar';
      }, 1600);
    }

    function comer(frase, seguinte) {
      estado = 'espera';
      vez += 1;
      ajudaBtn.disabled = true;
      sound.play('p1');
      dizer(`${frase} 😋`, 'good');
      sound.speak(frase);
      animal.className = 'sd-animal sd-mastiga';
      pilha.classList.add('sd-comida');
      if (!inventar && nivel.ver !== 'mostrar') mostrarPedido();
      [500, 900, 1300].forEach((ms) => depois(() => sound.play('tap'), ms));
      if (inventar) { feitos += 1; atualizarContador(); }
      depois(seguinte, 2300);
    }

    function ganhou() {
      estado = 'fim';
      ajudaBtn.disabled = true;
      sound.play('win');
      celebrate();
      const ultimo = nivel.n >= NIVEL_MAX;
      if (!ultimo) guardar(nivel.n + 1);
      dizer(ultimo ? 'És um grande chef! 👨‍🍳🎉' : `Fizeste ${PEDIDOS_POR_NIVEL} sandes! 🎉`, 'good');
      sound.speak(ultimo ? 'Fizeste todas as sandes! És um grande chef!' : `Boa! Fizeste ${PEDIDOS_POR_NIVEL} sandes e os animais já não têm fome!`);
      const novos = [];
      if (!ultimo) novos.push(el('button', { class: 'pill-btn primary pulse', onclick: () => { sound.play('tap'); jogar(nivel.n + 1); } }, `▶️ Nível ${nivel.n + 1}`));
      novos.push(el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(nivel.n); } }, '🔁 Outra vez'));
      acoes.prepend(...novos);
    }

    // --- ouvir e ajuda ---
    function ouvir() {
      if (inventar) {
        sound.speak('Toca nas coisas para as pores no prato. Primeiro um pão, depois o que quiseres, e outro pão por cima para fechar a sandes.');
      } else if (nivel.ver === 'lembrar' && !pistaVisivel) {
        sound.speak('Lembras-te da minha sandes? Se não te lembrares, carrega na ajuda.');
      } else {
        sound.speak(vozPedido(pedido, nivel.ordem));
      }
    }

    function ajudar() {
      if (estado !== 'jogar') return;
      sound.play('tap');
      if (inventar) {
        brilhar(botoes.get(PAO));
        sound.speak(sandes.length ? 'Quando quiseres acabar, põe outro pão por cima.' : 'Começa com um pão.');
        return;
      }
      if (!pistaVisivel) {
        mostrarPedido();
        const esta = vez;
        depois(() => { if (vez === esta) esconderPedido(); }, 3000);
      }
      const p = proximo(pedido, sandes, nivel.ordem);
      if (p === 'tirar') {
        brilhar(tirarBtn);
        sound.speak('Há uma coisa que não é daí. Tira o que está em cima.');
        dizer('Tira o que está em cima ↩️');
        return;
      }
      brilhar(botoes.get(p));
      const texto = p === PAO && sandes.length ? 'Agora fecha com o pão.' : `Agora põe ${INGREDIENTES[p].fala}.`;
      sound.speak(texto);
    }

    novoPedido();
  }

  menu();
  return () => {
    limpar();
    sound.stopSpeaking();
  };
}
