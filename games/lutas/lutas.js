import {
  ADVERSARIOS, CORES, BRACOS, CABECAS, ROBO_INICIAL, ENERGIA_MAX, VIDA_JOGADOR,
  novaLuta, bater, defender, passo, apanharParafuso, decidirIpad,
  roboValido, nivelDesbloqueado,
} from './logic.js';
import { roboSVG, parafusoSolto, ferramentaSVG, parafuso } from './desenhos.js';

const CHAVE_ROBO = 'kidz-lutas-robo';
const CHAVE_NIVEL = 'kidz-lutas-nivel';
const ROBO_P2 = { cor: 'azul', braco: 'martelo', cabeca: 'antenas' };
const TECLAS = [
  { s: 'soco', ' ': 'soco', a: 'escudo', d: 'super' },
  { k: 'soco', l: 'escudo', j: 'super' },
];

function ler(chave, def) {
  try { const v = localStorage.getItem(chave); return v == null ? def : JSON.parse(v); } catch { return def; }
}
function guardar(chave, v) {
  try { localStorage.setItem(chave, JSON.stringify(v)); } catch { /* sem armazenamento */ }
}

export function mount(root, { sound, celebrate, el }) {
  let alive = true;
  let limparLuta = () => {};
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  // Som de metal ("clang!"), feito na hora.
  let audio = null;
  function metal(forte = false) {
    if (!sound.on) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime;
      for (const [f, tipo] of [[forte ? 140 : 220, 'square'], [forte ? 523 : 880, 'triangle'], [forte ? 787 : 1320, 'sine']]) {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.type = tipo;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.25);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(forte ? 0.22 : 0.14, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (forte ? 0.5 : 0.25));
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + 0.55);
      }
    } catch { /* sem som */ }
  }

  const html = (cls, svg) => { const d = el('div', { class: cls }); d.innerHTML = svg; return d; };
  const meuRobo = () => roboValido(ler(CHAVE_ROBO, ROBO_INICIAL));

  // ---------- Menu ----------

  function menu() {
    limparLuta();
    clearTimers();
    sound.stopSpeaking();
    const pick = (fn) => () => { sound.play('tap'); fn(); };
    root.replaceChildren(
      el('div', { class: 'setup lt-setup' },
        el('h1', { class: 'setup-title' }, 'Robôs Lutadores'),
        el('div', { class: 'lt-capa' },
          html('lt-capa-robo', roboSVG(meuRobo())),
          el('span', { class: 'lt-capa-vs' }, '💥'),
          html('lt-capa-robo virado', roboSVG(ADVERSARIOS[2].robo))),
        el('p', { class: 'setup-hint' }, 'Robôs cheios de parafusos e muito fortes! Tira os parafusos todos ao outro robô.'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: pick(() => (nivelDesbloqueado(ler(CHAVE_NIVEL, 0)) === 0 ? lutar({ nivel: 0 }) : escolherAdversario())) },
            el('span', { class: 'big-emoji' }, '🤖'), 'Contra o iPad'),
          el('button', { class: 'big-btn', onclick: pick(() => lutar({ dois: true })) },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
          el('button', { class: 'big-btn lt-oficina-btn', onclick: pick(oficina) },
            el('span', { class: 'big-emoji' }, '🔧'), 'Oficina'),
        ),
      ),
    );
    sound.speak('Robôs lutadores! Toca em contra o iPad para começar.');
  }

  // ---------- Oficina: montar o robô ----------

  function oficina() {
    const robo = meuRobo();
    const preview = el('div', { class: 'lt-oficina-robo' });
    const cabecas = [];
    const desenhar = () => {
      preview.innerHTML = roboSVG(robo);
      // As cabeças da oficina ficam da cor escolhida.
      for (const [b, c] of cabecas) b.innerHTML = roboSVG({ ...robo, cabeca: c.id }).replace('class="lt-robo ', 'class="lt-robo lt-so-cabeca ');
    };
    const linhas = [];
    function linha(titulo, lista, chave, conteudo) {
      const botoes = lista.map((item) => {
        const b = el('button', {
          class: `lt-peca${robo[chave] === item.id ? ' escolhida' : ''}`,
          'aria-label': item.nome,
          onclick: () => {
            robo[chave] = item.id;
            botoes.forEach((x) => x.classList.toggle('escolhida', x === b));
            sound.play('tap');
            metal();
            sound.speak(item.nome);
            desenhar();
            preview.classList.remove('lt-salta'); void preview.offsetWidth; preview.classList.add('lt-salta');
          },
        });
        conteudo(b, item);
        return b;
      });
      linhas.push(el('div', { class: 'lt-linha' }, el('h3', {}, titulo), el('div', { class: 'lt-pecas' }, botoes)));
    }
    linha('Cor', CORES, 'cor', (b, c) => { b.classList.add('lt-cor'); b.style.background = c.cor; });
    linha('Braço', BRACOS, 'braco', (b, f) => { b.innerHTML = ferramentaSVG(f.id); });
    linha('Cabeça', CABECAS, 'cabeca', (b, c) => { cabecas.push([b, c]); });
    desenhar();
    root.replaceChildren(
      el('div', { class: 'play lt-oficina' },
        el('h1', { class: 'setup-title' }, '🔧 Oficina'),
        el('div', { class: 'lt-oficina-corpo' }, preview, el('div', { class: 'lt-linhas' }, linhas)),
        el('div', { class: 'actions' },
          el('button', {
            class: 'pill-btn primary',
            onclick: () => { guardar(CHAVE_ROBO, robo); sound.play('win'); menu(); },
          }, '✅ Pronto!'),
          el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '↩️ Voltar')),
      ),
    );
    sound.speak('Monta o teu robô! Escolhe a cor, o braço e a cabeça.');
  }

  // ---------- Escolher o adversário ----------

  function escolherAdversario() {
    const aberto = nivelDesbloqueado(ler(CHAVE_NIVEL, 0));
    const cartoes = ADVERSARIOS.map((adv, i) => {
      const fechado = i > aberto;
      const c = el('button', {
        class: `lt-adv${fechado ? ' fechado' : ''}${i === aberto ? ' proximo' : ''}`,
        'aria-label': fechado ? `${adv.nome}, ainda fechado` : adv.nome,
        onclick: () => {
          if (fechado) { sound.play('oops'); sound.speak(`Primeiro tens de ganhar ao ${ADVERSARIOS[i - 1].nome}.`); return; }
          sound.play('tap');
          lutar({ nivel: i });
        },
      },
      html('lt-adv-robo', roboSVG(adv.robo, { classe: 'virado' })),
      el('span', { class: 'lt-adv-nome' }, adv.nome),
      adv.ensina
        ? el('span', { class: 'lt-adv-ensina' }, `Aprende ${({ soco: '👊', escudo: '🛡️', super: '⚡' })[adv.ensina]}`)
        : el('span', { class: 'lt-adv-forca' }, '💪'.repeat(i - 2)),
      fechado ? el('span', { class: 'lt-cadeado' }, '🔒') : null);
      return c;
    });
    root.replaceChildren(
      el('div', { class: 'setup lt-setup' },
        el('h1', { class: 'setup-title' }, 'Com quem vais lutar?'),
        el('div', { class: 'lt-advs' }, cartoes),
        el('div', { class: 'actions' },
          el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); menu(); } }, '↩️ Voltar')),
      ),
    );
    sound.speak('Com que robô vais lutar? Ganha a um para abrir o seguinte.');
  }

  // ---------- A luta ----------

  function lutar({ dois = false, nivel = 0 }) {
    limparLuta();
    clearTimers();
    sound.stopSpeaking();
    const adv = dois ? null : ADVERSARIOS[nivel];
    const r1 = meuRobo();
    const robos = [r1, dois ? (r1.cor === 'azul' ? { ...ROBO_P2, cor: 'verde' } : ROBO_P2) : adv.robo];
    const nomes = dois ? ['Jogador 1', 'Jogador 2'] : ['Tu', adv.nome];
    const luta = novaLuta([VIDA_JOGADOR, dois ? VIDA_JOGADOR : adv.vida], [1, dois ? 1 : adv.lento]);
    const botoes = dois ? ['escudo', 'soco', 'super'] : adv.botoes;
    const ensina = dois ? null : adv.ensina;
    // Relógio da luta: pára enquanto a voz ensina um botão.
    let pausadoTotal = 0;
    let pausaDesde = null;
    let aprender = null; // { acao } enquanto o jogo está parado à espera do botão certo
    const relogio = () => performance.now() - pausadoTotal - (pausaDesde == null ? 0 : performance.now() - pausaDesde);
    const pendente = [null, null]; // toque guardado quando o robô ainda está ocupado
    let ensinados = 0;
    const humano = dois ? [true, true] : [true, false];
    const mem = {};
    let comecou = false;
    let raf = 0;
    const superAvisado = [false, false];

    // Fichas de cada robô: nome, parafusos (vida) e energia.
    const fichas = [0, 1].map((i) => {
      const vida = Array.from({ length: luta.robos[i].vidaMax }, () => html('lt-vida-pf', `<svg viewBox="0 0 12 12">${parafuso(6, 6, 5)}</svg>`));
      const energia = Array.from({ length: ENERGIA_MAX }, () => el('span', { class: 'lt-energia-seg' }));
      const ficha = el('div', { class: `lt-ficha f${i}` },
        el('div', { class: 'lt-ficha-nome' }, nomes[i]),
        el('div', { class: 'lt-vida', 'aria-label': 'parafusos' }, vida),
        el('div', { class: 'lt-energia', 'aria-label': 'energia' }, el('span', { class: 'lt-raio' }, '⚡'), energia));
      return { ficha, vida, energia };
    });

    const lados = [0, 1].map((i) => {
      const boneco = html('lt-boneco', roboSVG(robos[i]));
      const lado = el('div', { class: `lt-lado l${i}` },
        el('div', { class: 'lt-aviso' }, '❗'),
        el('div', { class: 'lt-estrelas' }, '💫'),
        el('div', { class: 'lt-vira' }, el('div', { class: 'lt-anda' }, boneco)));
      return { lado, boneco, ultimo: '' };
    });
    const letreiro = el('div', { class: 'lt-letreiro' });
    const chao = el('div', { class: 'lt-chao' });
    const arena = el('div', { class: 'lt-arena' }, lados[0].lado, lados[1].lado, chao, letreiro);

    function painel(i) {
      const mk = (acao, emoji, nome) => el('button', {
        class: `lt-btn lt-${acao} p${i + 1}`, 'aria-label': nome,
        onpointerdown: (e) => { e.preventDefault(); agir(i, acao); },
        onclick: (e) => { if (e.detail === 0) agir(i, acao); }, // teclado / leitor de ecrã
      }, el('span', { class: 'lt-btn-emoji' }, emoji), el('span', { class: 'lt-btn-nome' }, nome));
      const b = { escudo: mk('escudo', '🛡️', 'Escudo'), soco: mk('soco', '👊', 'Soco'), super: mk('super', '⚡', 'Super') };
      const p = el('div', { class: `lt-painel p${i + 1} n${botoes.length}` }, botoes.map((k) => b[k]));
      return { p, b };
    }
    const paineis = dois ? [painel(0), painel(1)] : [painel(0)];

    const message = el('p', { class: 'message lt-msg', 'aria-live': 'polite' });
    const againBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); lutar({ dois, nivel }); } }, '🔄 Lutar outra vez');
    const nextBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); lutar({ nivel: nivel + 1 }); } }, 'Próximo robô ➜');
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); explicar(); } }, '❓ Como se joga');
    const sairBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); if (dois) menu(); else escolherAdversario(); } }, '↩️ Sair');

    const stage = el('div', { class: `lt-stage ${dois ? 'dois' : 'ipad'}` },
      dois ? paineis[1].p : null, arena, paineis[0].p);
    root.replaceChildren(
      el('div', { class: 'play lt' },
        el('div', { class: 'lt-fichas' }, fichas[0].ficha, el('span', { class: 'vs' }, 'vs'), fichas[1].ficha),
        stage, message,
        el('div', { class: 'actions' }, nextBtn, againBtn, ajudaBtn, sairBtn)));

    function explicar() {
      const partes = {
        soco: 'Toca no punho vermelho para bater no robô.',
        escudo: 'Quando aparecer o ponto de exclamação, toca no escudo azul.',
        super: 'Quando o raio estiver cheio, toca no super soco amarelo.',
      };
      sound.speak(botoes.map((k) => partes[k]).join(' '));
    }

    function tentar(i, acao) {
      const agora = relogio();
      const ok = acao === 'escudo' ? defender(luta, i, agora) : bater(luta, i, acao, agora);
      if (ok) {
        sound.play(acao === 'escudo' ? 'tap' : (i === 0 ? 'p1' : 'p2'));
        if (acao === 'super') sound.speak('Super soco!', { rate: 1.1, pitch: 0.8 });
      }
      return ok;
    }

    function agir(i, acao) {
      if (!comecou || luta.acabou || !humano[i] || !botoes.includes(acao)) return;
      if (aprender) {
        // O jogo está parado: só o botão que a voz pediu o faz andar outra vez.
        if (acao !== aprender.acao) { apontar(aprender.acao); return; }
        retomar();
      }
      pendente[i] = tentar(i, acao) ? null : { acao, ate: relogio() + 700 };
      if (ensina === 'soco' && acao === 'soco' && ++ensinados >= 3) apontar(null);
    }

    // ---------- Ensinar um botão de cada vez ----------

    const mao = el('span', { class: 'lt-mao', 'aria-hidden': 'true' }, '👆');
    function apontar(acao) {
      mao.remove();
      for (const pn of paineis) Object.values(pn.b).forEach((b) => b.classList.remove('ensina'));
      if (!acao) return;
      const b = paineis[0].b[acao];
      b.classList.add('ensina');
      b.append(mao);
    }
    const DICA = {
      soco: 'Toca no 👊 para bater no robô!',
      escudo: 'Quando vires o ❗, toca no 🛡️!',
      super: 'Raio ⚡ cheio? Toca no super!',
      todos: '👊 bater · 🛡️ quando vires o ❗ · ⚡ quando o raio está cheio',
    };
    const dica = () => DICA[ensina || 'todos'];
    const FALAS = {
      escudo: 'Cuidado! O robô vai bater! Toca no escudo azul!',
      super: 'O raio está cheio! Toca no super soco amarelo!',
    };
    function parar(acao) {
      pausaDesde = performance.now();
      aprender = { acao };
      arena.classList.add('parada');
      apontar(acao);
      message.textContent = acao === 'escudo' ? 'Toca no 🛡️ escudo!' : 'Toca no ⚡ super!';
      sound.speak(FALAS[acao]);
    }
    function retomar() {
      pausadoTotal += performance.now() - pausaDesde;
      pausaDesde = null;
      aprender = null;
      arena.classList.remove('parada');
      apontar(null);
      message.textContent = dica();
    }
    let vezesEscudo = 0;
    let socoVisto = null;
    let superEnsinado = false;
    function talvezEnsinar() {
      if (!ensina || aprender || luta.acabou) return;
      const ipad = luta.robos[1];
      if (ensina === 'escudo' && ipad.acao === 'prepara' && vezesEscudo < 2 && ipad.inicio !== socoVisto) {
        socoVisto = ipad.inicio;
        if (luta.robos[0].acao !== 'parado') return; // só se der para pôr o escudo já
        vezesEscudo++;
        parar('escudo');
      } else if (ensina === 'super' && !superEnsinado && luta.robos[0].energia >= ENERGIA_MAX && luta.robos[0].acao === 'parado') {
        superEnsinado = true;
        parar('super');
      }
    }

    function onKey(e) {
      for (const i of [0, 1]) {
        const acao = TECLAS[i][e.key.toLowerCase()];
        if (acao && humano[i]) { e.preventDefault(); agir(i, acao); return; }
      }
    }
    document.addEventListener('keydown', onKey);

    // ---------- Parafusos que saltam ----------

    const soltos = new Set();
    function saltarParafusos(alvo, dono, n) {
      const caixa = arena.getBoundingClientRect();
      if (!caixa.width) return;
      // Saem do meio do robô que levou o soco e caem no lado de quem bateu.
      const ox = alvo === 0 ? 0.25 : 0.75;
      for (let k = 0; k < n; k++) {
        if (soltos.size >= 14) break;
        const x = dono === 0 ? 0.05 + Math.random() * 0.36 : 0.59 + Math.random() * 0.36;
        const b = el('button', {
          class: `lt-parafuso d${dono}${humano[dono] ? '' : ' do-ipad'}`, 'aria-label': 'parafuso',
          style: `left:${(x * 100).toFixed(1)}%; bottom:${(2 + Math.random() * 9).toFixed(1)}%`,
        });
        b.innerHTML = parafusoSolto();
        const apanhar = (e) => {
          e?.preventDefault?.();
          if (!soltos.has(b) || luta.acabou) return;
          soltos.delete(b);
          const antes = luta.robos[dono].energia;
          apanharParafuso(luta, dono);
          if (luta.robos[dono].energia > antes) sound.play('tap');
          b.classList.add('apanhado');
          later(() => b.remove(), 350);
        };
        if (humano[dono]) b.addEventListener('pointerdown', apanhar);
        b.addEventListener('click', (e) => { if (e.detail === 0) apanhar(e); });
        chao.append(b);
        soltos.add(b);
        const dx = (ox - x) * caixa.width;
        const dy = -caixa.height * 0.4;
        b.animate([
          { transform: `translate(${dx}px, ${dy}px) rotate(0deg)` },
          { transform: `translate(${dx / 2}px, ${dy * 1.6}px) rotate(${200 + Math.random() * 300}deg)`, offset: 0.4 },
          { transform: 'translate(0, 0) rotate(720deg)' },
        ], { duration: 650 + Math.random() * 250, easing: 'ease-in' });
        // O iPad apanha os seus; os que ninguém apanha desaparecem.
        // Os do jogador, se ninguém lhes tocar, vão sozinhos para o raio.
        const vida = humano[dono] ? 3000 : (adv.apanha ?? 4500);
        later(() => {
          if (!soltos.has(b)) return;
          if (humano[dono] || adv.apanha != null) { apanhar(); return; }
          soltos.delete(b);
          b.remove();
        }, vida);
      }
    }

    // ---------- Desenhar ----------

    function desenhar() {
      for (const i of [0, 1]) {
        const r = luta.robos[i];
        const L = lados[i];
        let cls = `lt-boneco a-${r.acao}`;
        if (r.acao === 'prepara') cls += ` g-${r.golpe}`;
        if (r.energia >= ENERGIA_MAX) cls += ' cheio';
        if (cls !== L.ultimo) { L.boneco.className = cls; L.ultimo = cls; }
        L.lado.classList.toggle('avisa', r.acao === 'prepara' && (dois || i === 1));
        L.lado.classList.toggle('tonto', r.acao === 'tonto');
        fichas[i].vida.forEach((v, k) => v.classList.toggle('perdido', k >= r.vida));
        fichas[i].energia.forEach((s, k) => s.classList.toggle('on', k < r.energia));
        fichas[i].ficha.classList.toggle('cheio', r.energia >= ENERGIA_MAX);
        if (r.energia >= ENERGIA_MAX && !superAvisado[i] && humano[i] && comecou && !luta.acabou) {
          superAvisado[i] = true;
          sound.speak(dois ? `Super soco pronto, ${nomes[i]}!` : 'Super soco pronto!');
        }
        if (r.energia < ENERGIA_MAX) superAvisado[i] = false;
      }
      for (const [i, pn] of paineis.entries()) {
        const parado = comecou && !luta.acabou;
        const superOk = luta.robos[i].energia >= ENERGIA_MAX && parado;
        pn.b.super.classList.toggle('espera', !superOk);
        pn.b.super.classList.toggle('pronto', superOk);
      }
    }

    function golpeVisual(i, forte) {
      const b = lados[i].boneco;
      const cls = forte ? 'bate-forte' : 'bate';
      b.parentElement.classList.remove('bate', 'bate-forte');
      void b.parentElement.offsetWidth;
      b.parentElement.classList.add(cls);
      later(() => b.parentElement.classList.remove(cls), forte ? 420 : 260);
    }
    function levouVisual(i, forte) {
      const lado = lados[i].lado;
      lado.classList.remove('levou', 'levou-forte'); void lado.offsetWidth;
      lado.classList.add(forte ? 'levou-forte' : 'levou');
      if (forte) { arena.classList.remove('treme'); void arena.offsetWidth; arena.classList.add('treme'); }
    }
    function mostrar(texto, cls = '') {
      letreiro.textContent = texto;
      letreiro.className = `lt-letreiro on ${cls}`;
    }

    function tratar(ev) {
      if (ev.tipo === 'golpe') {
        const forte = ev.golpe === 'super';
        golpeVisual(ev.de, forte);
        levouVisual(1 - ev.de, forte);
        metal(forte);
        saltarParafusos(1 - ev.de, ev.de, ev.parafusos);
        if (forte) mostrar('POW!', 'pow');
      } else if (ev.tipo === 'defendido') {
        golpeVisual(ev.de, ev.golpe === 'super');
        sound.play('draw');
        mostrar(ev.golpe === 'super' ? 'CRASH!' : 'TÓIN!', 'toin');
        if (ev.dano) { levouVisual(1 - ev.de, false); saltarParafusos(1 - ev.de, ev.de, ev.parafusos); }
      } else if (ev.tipo === 'ko') {
        fim(ev.vencedor);
      }
    }

    function fim(v) {
      const perdeu = 1 - v;
      later(() => { lados[perdeu].boneco.parentElement.classList.add('desmonta'); metal(true); }, 250);
      mostrar('K.O.!', 'ko');
      let texto;
      if (dois) texto = `O ${nomes[v]} ganhou! 🏆`;
      else if (v === 0) texto = `Ganhaste ao ${adv.nome}! 🏆`;
      else texto = `O ${adv.nome} ganhou desta vez. Tenta outra vez! 💪`;
      if (!dois && v === 0 && nivel + 1 < ADVERSARIOS.length) {
        const aberto = nivelDesbloqueado(ler(CHAVE_NIVEL, 0));
        if (nivel + 1 > aberto) guardar(CHAVE_NIVEL, nivel + 1);
        nextBtn.hidden = false;
      }
      if (!dois && v === 0 && nivel === ADVERSARIOS.length - 1) texto = 'Ganhaste ao Rei dos Parafusos! És o campeão dos robôs! 🏆';
      message.textContent = texto;
      later(() => {
        sound.speak(`Pum! O robô desmontou-se! ${texto.replace(/[🏆💪]/gu, '')}`);
        if (!dois && v === 1) sound.play('oops');
        else { sound.play('win'); celebrate(); }
        againBtn.hidden = false;
        (nextBtn.hidden ? againBtn : nextBtn).classList.add('pulse');
      }, 900);
    }

    // ---------- Ciclo ----------

    function tick() {
      if (!alive) return;
      const agora = relogio();
      if (comecou && !luta.acabou && !aprender) {
        for (const i of [0, 1]) {
          const pd = pendente[i];
          if (pd && (agora > pd.ate || tentar(i, pd.acao))) pendente[i] = null;
        }
        if (!dois) {
          const d = decidirIpad(luta, 1, agora, adv, mem);
          if (d === 'escudo') defender(luta, 1, agora);
          else if (d) { if (bater(luta, 1, d, agora)) sound.play('p2'); }
        }
        for (const ev of passo(luta, agora)) tratar(ev);
        talvezEnsinar();
      }
      desenhar();
      raf = requestAnimationFrame(tick);
    }

    // Contagem: 3, 2, 1, luta!
    message.textContent = dois ? 'Jogador 1 em baixo, Jogador 2 em cima!' : `Vais lutar com o ${adv.nome}!`;
    if (dois && matchMedia('(orientation: landscape)').matches) message.textContent = 'Jogador 1 à esquerda, Jogador 2 à direita!';
    sound.speak(dois ? 'Preparados? Três, dois, um, luta!' : `${adv.nome}! Três, dois, um, luta!`);
    if (!dois && ensina === 'soco') message.textContent = 'Vamos treinar com o Ferrugento!';
    ['3', '2', '1'].forEach((n, k) => later(() => { mostrar(n, 'conta'); sound.play('tap'); }, 600 + k * 650));
    later(() => {
      mostrar('LUTA!', 'luta');
      metal(true);
      comecou = true;
      message.textContent = dica();
      if (ensina === 'soco') { apontar('soco'); sound.speak('Toca no punho vermelho para bater no robô!'); }
      later(() => { if (letreiro.textContent === 'LUTA!') letreiro.className = 'lt-letreiro'; }, 700);
    }, 600 + 3 * 650);
    letreiro.addEventListener('animationend', () => {
      if (!['K.O.!'].includes(letreiro.textContent) && comecou) letreiro.className = 'lt-letreiro';
    });

    raf = requestAnimationFrame(tick);
    limparLuta = () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      limparLuta = () => {};
    };
  }

  menu();
  return () => {
    alive = false;
    limparLuta();
    clearTimers();
    sound.stopSpeaking();
    try { audio?.close(); } catch { /* já fechado */ }
  };
}
