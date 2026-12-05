import { OPCOES, DESENHO, NOME, PONTOS_PARA_GANHAR, vencedor, frase, escolhaDoIpad, fimDoJogo } from './logic.js';

const CONTAGEM = ['Pedra…', 'Papel…', 'Tesoura!'];

export function mount(root, { sound, celebrate, scoreboard, el }) {
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  function setup() {
    clearTimers();
    sound.stopSpeaking();
    const pick = (mode) => { sound.play('tap'); play(mode); };
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Pedra, Papel ou Tesoura'),
        el('div', { class: 'rps-regras', 'aria-label': 'A pedra parte a tesoura, a tesoura corta o papel, o papel embrulha a pedra' },
          regra('pedra', 'tesoura'), regra('tesoura', 'papel'), regra('papel', 'pedra')),
        el('p', { class: 'setup-hint' }, `Ganha quem chegar primeiro a ${PONTOS_PARA_GANHAR} pontos.`),
        el('h2', { class: 'setup-question' }, 'Como queres jogar?'),
        el('div', { class: 'choice-row' },
          el('button', { class: 'big-btn', onclick: () => pick('ipad') },
            el('span', { class: 'big-emoji' }, '🤖'), 'Contra o iPad'),
          el('button', { class: 'big-btn', onclick: () => pick('dois') },
            el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
        ),
      ),
    );
    sound.speak('Pedra, papel ou tesoura! A pedra parte a tesoura, a tesoura corta o papel e o papel embrulha a pedra.');
  }

  function regra(a, b) {
    return el('div', { class: 'rps-regra' },
      el('span', { class: 'rps-regra-mao' }, DESENHO[a]),
      el('span', { class: 'rps-regra-seta' }, '➜'),
      el('span', { class: 'rps-regra-mao perde' }, DESENHO[b]));
  }

  function play(mode) {
    const vsIpad = mode === 'ipad';
    const nomes = vsIpad ? ['Tu', 'iPad'] : ['Jogador 1', 'Jogador 2'];
    const sb = scoreboard([
      { name: nomes[0], token: '✊', cls: 'p1' },
      { name: nomes[1], token: vsIpad ? '🤖' : '✊', cls: 'p2' },
    ]);
    const pontos = [0, 0];
    let escolhas = [null, null];
    let aContar = false;
    let acabou = false;

    const message = el('p', { class: 'message', 'aria-live': 'polite' });
    const maos = [0, 1].map((i) => el('div', { class: `rps-mao m${i + 1}` }, DESENHO.pedra));
    const nomesArena = [0, 1].map((i) => el('div', { class: `rps-nome p${i + 1}` }, nomes[i]));
    const meio = el('div', { class: 'rps-meio' }, 'vs');
    const arena = el('div', { class: 'rps-arena' },
      el('div', { class: 'rps-lado' }, maos[0], nomesArena[0]),
      meio,
      el('div', { class: 'rps-lado' }, maos[1], nomesArena[1]));

    // Um painel de 3 botões por jogador (no modo iPad só há o do jogador 1).
    const paineis = (vsIpad ? [0] : [0, 1]).map((jog) => {
      const botoes = OPCOES.map((op) => el('button', {
        class: `rps-btn p${jog + 1}`,
        'aria-label': NOME[op],
        onclick: () => escolher(jog, op),
      }, el('span', { class: 'rps-btn-mao' }, DESENHO[op]), el('span', { class: 'rps-btn-nome' }, NOME[op])));
      const pronto = el('div', { class: 'rps-pronto', hidden: true }, '🤫 Já escolhi!');
      const painel = el('div', { class: `rps-painel p${jog + 1}` },
        vsIpad ? null : el('div', { class: 'rps-painel-nome' }, nomes[jog]),
        el('div', { class: 'rps-botoes' }, botoes), pronto);
      return { painel, botoes, pronto, jog };
    });

    const againBtn = el('button', { class: 'pill-btn primary', hidden: true, onclick: () => { sound.play('tap'); novoJogo(); } }, '🔄 Jogar outra vez');
    const modeBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⚙️ Mudar modo');

    const stage = el('div', { class: `rps-stage ${vsIpad ? 'ipad' : 'dois'}` },
      vsIpad ? null : paineis[1].painel,
      arena,
      paineis[0].painel);

    root.replaceChildren(
      el('div', { class: 'play rps' },
        sb.root, message, stage,
        el('div', { class: 'actions' }, againBtn, modeBtn)));

    function mostrarPaineis() {
      for (const p of paineis) {
        const escolheu = escolhas[p.jog] !== null;
        const bloqueado = aContar || acabou || escolheu;
        p.botoes.forEach((b) => { b.disabled = bloqueado; });
        // A dois, quem já escolheu fica com o painel tapado até o outro escolher.
        const tapado = !vsIpad && escolheu && !(escolhas[0] && escolhas[1]);
        p.botoes.forEach((b) => { b.hidden = tapado; });
        p.pronto.hidden = !tapado;
        p.painel.classList.toggle('espera', bloqueado);
      }
    }

    function novaRonda() {
      escolhas = [null, null];
      aContar = false;
      // A dois, a mão fica a pensar 🤔 até o jogador escolher.
      maos.forEach((m) => { m.textContent = vsIpad ? DESENHO.pedra : '🤔'; m.classList.remove('ganha', 'perde', 'abana'); });
      meio.textContent = 'vs';
      meio.classList.remove('conta');
      message.textContent = vsIpad ? 'Escolhe: pedra, papel ou tesoura?' : 'Escolham os dois às escondidas!';
      sb.setScores(pontos);
      sb.setTurn(-1);
      mostrarPaineis();
    }

    function novoJogo() {
      clearTimers();
      pontos[0] = 0; pontos[1] = 0;
      acabou = false;
      againBtn.hidden = true;
      againBtn.classList.remove('pulse');
      novaRonda();
      sound.speak(vsIpad ? 'Escolhe pedra, papel ou tesoura!' : 'Escolham os dois às escondidas!');
    }

    function escolher(jog, op) {
      if (aContar || acabou || escolhas[jog] !== null) return;
      sound.play(jog === 0 ? 'p1' : 'p2');
      escolhas[jog] = op;
      maos[jog].textContent = DESENHO.pedra;
      if (vsIpad) escolhas[1] = escolhaDoIpad();
      if (escolhas[0] && escolhas[1]) {
        contar();
      } else {
        message.textContent = `${nomes[jog]} já escolheu. Agora o ${nomes[1 - jog]}!`;
        mostrarPaineis();
      }
    }

    // "Pedra… papel… tesoura!" com as mãos a abanar, e depois mostra as escolhas.
    function contar() {
      aContar = true;
      mostrarPaineis();
      maos.forEach((m) => { m.textContent = DESENHO.pedra; });
      message.textContent = '';
      meio.classList.add('conta');
      CONTAGEM.forEach((palavra, i) => later(() => {
        meio.textContent = palavra;
        maos.forEach((m) => { m.classList.remove('abana'); void m.offsetWidth; m.classList.add('abana'); });
        sound.speak(palavra.replace('…', ''), { rate: 1.1 });
        sound.play('tap');
      }, i * 700));
      later(revelar, CONTAGEM.length * 700 + 150);
    }

    function revelar() {
      const [a, b] = escolhas;
      maos[0].textContent = DESENHO[a];
      maos[1].textContent = DESENHO[b];
      maos.forEach((m) => m.classList.remove('abana'));
      meio.classList.remove('conta');
      meio.textContent = 'vs';
      const v = vencedor(a, b);
      const porque = frase(a, b);
      let fala;
      if (v === 0) {
        message.textContent = `🤝 ${porque}`;
        fala = porque;
        sound.play('draw');
      } else {
        const g = v - 1;
        pontos[g]++;
        maos[g].classList.add('ganha');
        maos[1 - g].classList.add('perde');
        const quem = vsIpad ? (g === 0 ? 'Ganhaste!' : 'Ganhou o iPad!') : `Ganhou o ${nomes[g]}!`;
        message.textContent = `${porque} ${quem}`;
        fala = `${porque} ${quem}`;
        sound.play(vsIpad && g === 1 ? 'oops' : 'p1');
      }
      sb.setScores(pontos);
      const campeao = fimDoJogo(pontos);
      if (campeao >= 0) {
        acabou = true;
        aContar = false;
        mostrarPaineis();
        sb.setTurn(campeao);
        const fim = vsIpad
          ? (campeao === 0 ? 'Ganhaste o jogo! 🏆' : 'O iPad ganhou o jogo! Tenta outra vez 💪')
          : `O ${nomes[campeao]} ganhou o jogo! 🏆`;
        later(() => {
          message.textContent = fim;
          sound.speak(fim.replace(/[🏆💪]/gu, ''));
          if (vsIpad && campeao === 1) sound.play('oops');
          else { sound.play('win'); celebrate(); }
          againBtn.hidden = false;
          againBtn.classList.add('pulse');
        }, 2400);
        sound.speak(fala);
        return;
      }
      sound.speak(fala);
      // Passado um bocadinho, outra ronda.
      later(novaRonda, 2600);
    }

    novoJogo();
  }

  setup();
  return () => { alive = false; clearTimers(); sound.stopSpeaking(); };
}
