import {
  N, novoEstado, jogadasPermitidas, aplicar, resultado, melhorJogada, destinosDaPeca,
  casaEscura, dono, eDama, contarPecas, NIVEIS,
} from './logic.js';

const PASSO_MS = 320; // tempo de cada salto na animação
const IPAD_PENSA_MS = 700;
const COR = { 1: 'vermelhas', 2: 'azuis' };

function peca(v) {
  const span = document.createElement('span');
  span.className = `damas-peca p${dono(v)}${eDama(v) ? ' dama' : ''}`;
  if (eDama(v)) span.textContent = '👑';
  return span;
}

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
    const escolher = (modo, nivel) => { sound.play('tap'); jogar(modo, nivel); };
    const pergunta = el('h2', { class: 'setup-question' }, 'Como queres jogar?');
    const niveis = el('div', { class: 'choice-row', hidden: true },
      el('button', { class: 'big-btn level easy', onclick: () => escolher('ipad', 'facil') },
        el('span', { class: 'big-emoji' }, '🐣'), NIVEIS.facil.nome),
      el('button', { class: 'big-btn level damas-medio', onclick: () => escolher('ipad', 'medio') },
        el('span', { class: 'big-emoji' }, '🐥'), NIVEIS.medio.nome),
      el('button', { class: 'big-btn level hard', onclick: () => escolher('ipad', 'esperto') },
        el('span', { class: 'big-emoji' }, '🦊'), NIVEIS.esperto.nome),
    );
    const modos = el('div', { class: 'choice-row' },
      el('button', { class: 'big-btn', onclick: () => escolher('dois') },
        el('span', { class: 'big-emoji' }, '👫'), '2 jogadores'),
      el('button', {
        class: 'big-btn',
        onclick: () => {
          sound.play('tap');
          modos.hidden = true;
          niveis.hidden = false;
          pergunta.textContent = 'Escolhe o nível';
          sound.speak('Escolhe o nível');
        },
      }, el('span', { class: 'big-emoji' }, '🤖'), 'Contra o iPad'),
    );
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, 'Damas'),
        el('p', { class: 'setup-hint' },
          'Toca numa peça tua e depois na casa verde. Se puderes comer, tens de comer! Chega ao fim e a peça vira dama 👑.'),
        pergunta, modos, niveis,
      ),
    );
    sound.speak('Jogo das damas! Toca numa peça tua e depois na casa verde. Se puderes comer uma peça, tens de comer. Quem chegar ao fim ganha uma dama!');
  }

  function jogar(modo, nivel) {
    const vsIpad = modo === 'ipad';
    const nomes = vsIpad ? ['Tu', 'iPad'] : ['Vermelhas', 'Azuis'];
    const sb = scoreboard([
      { name: nomes[0], token: peca(1), cls: 'p1' },
      { name: nomes[1], token: peca(2), cls: 'p2' },
    ]);
    const vitorias = [0, 0];
    let quemComeca = 1;
    let estado;
    let historia;
    let selecionada = null;
    let destinos = new Map();
    let ajuda = null;
    let ocupado = false;
    let acabou = false;
    let ultima = [];

    const message = el('p', { class: 'message', 'aria-live': 'polite' });
    const contagem = el('p', { class: 'damas-contagem' });
    const tab = el('div', { class: 'damas-tabuleiro', role: 'grid', 'aria-label': 'Tabuleiro das damas' });
    const casas = Array.from({ length: N * N }, (_, k) => {
      const escura = casaEscura(k);
      return el('button', {
        class: `damas-casa ${escura ? 'escura' : 'clara'}`,
        disabled: !escura,
        'aria-label': `Casa ${String.fromCharCode(97 + (k % N))}${N - Math.floor(k / N)}`,
        onclick: () => tocar(k),
      });
    });
    tab.append(...casas);

    const voltarBtn = el('button', { class: 'pill-btn', onclick: desfazer }, '↩️ Desfazer');
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: mostrarAjuda }, '💡 Ajuda');
    const outraBtn = el('button', { class: 'pill-btn primary', onclick: () => { sound.play('tap'); novaPartida(); } }, '🔄 Outra vez');
    const modoBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); setup(); } }, '⚙️ Mudar modo');

    root.replaceChildren(
      el('div', { class: 'play damas-play' },
        el('div', { class: 'damas-lado' },
          sb.root, message, contagem,
          el('div', { class: 'actions' }, ajudaBtn, voltarBtn, outraBtn, modoBtn)),
        el('div', { class: 'board-wrap' }, tab),
      ),
    );

    const vezDoIpad = () => vsIpad && estado.vez === 2;

    function render() {
      const jogadas = acabou ? [] : jogadasPermitidas(estado);
      const podemMexer = new Set(jogadas.map((j) => j.de));
      const comidasAjuda = ajuda ? ajuda.comidas : [];
      estado.tabuleiro.forEach((v, k) => {
        const c = casas[k];
        if (!casaEscura(k)) return;
        if (c.dataset.v !== String(v)) {
          c.replaceChildren(...(v ? [peca(v)] : []));
          c.dataset.v = String(v);
        }
        c.classList.toggle('pode', !ocupado && !vezDoIpad() && podemMexer.has(k) && selecionada === null);
        c.classList.toggle('sel', selecionada === k);
        c.classList.toggle('destino', destinos.has(k));
        c.classList.toggle('come', destinos.has(k) && destinos.get(k).comidas.length > 0);
        c.classList.toggle('ultima', ultima.includes(k));
        c.classList.toggle('ajuda', !!ajuda && (ajuda.de === k || ajuda.caminho.at(-1) === k));
        c.classList.toggle('vitima', comidasAjuda.includes(k));
      });
      sb.setScores(vitorias);
      sb.setTurn(acabou ? -1 : estado.vez - 1);
      contagem.replaceChildren(
        el('span', { class: 'damas-conta p1' }, peca(1), `× ${contarPecas(estado.tabuleiro, 1)}`),
        el('span', { class: 'damas-conta p2' }, peca(2), `× ${contarPecas(estado.tabuleiro, 2)}`),
      );
      voltarBtn.disabled = ocupado || historia.length === 0;
      ajudaBtn.disabled = ocupado || acabou || vezDoIpad();
    }

    function anunciarVez() {
      const deve = !acabou && jogadasPermitidas(estado).some((j) => j.comidas.length);
      if (vezDoIpad()) {
        message.textContent = 'O iPad está a pensar… 🤔';
        return;
      }
      const quem = vsIpad ? 'É a tua vez!' : `Vez das ${COR[estado.vez]}!`;
      message.textContent = deve ? `${quem} Tens de comer! 😋` : quem;
      if (deve) sound.speak(vsIpad ? 'Tens de comer!' : `${COR[estado.vez]}, têm de comer!`);
      else if (!vsIpad) sound.speak(`Vez das ${COR[estado.vez]}`);
    }

    function novaPartida() {
      clearTimers();
      estado = { ...novoEstado(), vez: quemComeca };
      quemComeca = vsIpad ? 1 : (quemComeca === 1 ? 2 : 1);
      historia = [];
      selecionada = null;
      destinos = new Map();
      ajuda = null;
      ocupado = false;
      acabou = false;
      ultima = [];
      tab.classList.remove('fim');
      outraBtn.classList.remove('pulse');
      render();
      anunciarVez();
      if (vezDoIpad()) jogaIpad();
    }

    function tocar(k) {
      if (ocupado || acabou || vezDoIpad()) return;
      ajuda = null;
      if (destinos.has(k)) {
        const j = destinos.get(k);
        selecionada = null;
        destinos = new Map();
        executar(j);
        return;
      }
      const jogadas = jogadasPermitidas(estado);
      if (dono(estado.tabuleiro[k]) === estado.vez) {
        const d = destinosDaPeca(jogadas, k);
        if (d.size) {
          sound.play('tap');
          selecionada = selecionada === k ? null : k;
          destinos = selecionada === null ? new Map() : d;
        } else {
          sound.play('oops');
          selecionada = null;
          destinos = new Map();
          if (jogadas[0]?.comidas.length) {
            message.textContent = 'Tens de comer com outra peça! 😋';
            sound.speak('Tens de comer! Procura a peça que brilha.');
          } else {
            message.textContent = 'Essa peça não pode andar. Escolhe outra!';
            sound.speak('Essa peça não pode andar.');
          }
        }
      } else {
        selecionada = null;
        destinos = new Map();
      }
      render();
    }

    function executar(jogada) {
      ocupado = true;
      historia.push(estado);
      const v = estado.tabuleiro[jogada.de];
      const temp = estado.tabuleiro.slice();
      let atual = jogada.de;
      // anima salto a salto; as peças comidas desaparecem no fim, como na regra
      jogada.caminho.forEach((casa, passo) => {
        later(() => {
          temp[atual] = 0;
          temp[casa] = v;
          atual = casa;
          for (const c of jogada.comidas.slice(0, passo + 1)) casas[c].classList.add('a-sair');
          estado = { ...estado, tabuleiro: temp.slice() };
          ultima = [jogada.de, casa];
          render();
          sound.play(estado.vez === 1 ? 'p1' : 'p2');
        }, passo * PASSO_MS);
      });
      later(() => {
        casas.forEach((c) => c.classList.remove('a-sair'));
        estado = aplicar(historia[historia.length - 1], jogada);
        ultima = [jogada.de, ...jogada.caminho];
        ocupado = false;
        if (jogada.promove) {
          sound.play('win');
          sound.speak('Dama!');
        } else if (jogada.comidas.length > 1) {
          sound.speak(`Comeu ${jogada.comidas.length}!`);
        }
        depoisDaJogada();
      }, jogada.caminho.length * PASSO_MS);
      render();
    }

    function depoisDaJogada() {
      const r = resultado(estado);
      if (r.acabou) {
        acabou = true;
        tab.classList.add('fim');
        outraBtn.classList.add('pulse');
        if (r.vencedor === 0) {
          message.textContent = 'Empate! 🤝';
          sound.play('draw');
          sound.speak('Empate!');
        } else {
          vitorias[r.vencedor - 1]++;
          if (vsIpad && r.vencedor === 2) {
            message.textContent = 'O iPad ganhou! Tenta outra vez 💪';
            sound.play('oops');
            sound.speak('O iPad ganhou. Tenta outra vez!');
          } else {
            message.textContent = vsIpad ? 'Ganhaste! 🎉' : `As ${COR[r.vencedor]} ganharam! 🎉`;
            sound.play('win');
            sound.speak(vsIpad ? 'Ganhaste! Muito bem!' : `As ${COR[r.vencedor]} ganharam!`);
            celebrate();
          }
        }
        render();
        return;
      }
      render();
      anunciarVez();
      if (vezDoIpad()) jogaIpad();
    }

    function jogaIpad() {
      ocupado = true;
      render();
      later(() => {
        ocupado = false;
        const j = melhorJogada(estado, nivel);
        if (j) executar(j);
      }, IPAD_PENSA_MS);
    }

    function desfazer() {
      if (ocupado || !historia.length) return;
      sound.play('tap');
      clearTimers();
      // contra o iPad volta até à última vez em que eras tu a jogar
      do {
        estado = historia.pop();
      } while (vsIpad && estado.vez === 2 && historia.length);
      selecionada = null;
      destinos = new Map();
      ajuda = null;
      acabou = false;
      ultima = [];
      tab.classList.remove('fim');
      outraBtn.classList.remove('pulse');
      render();
      anunciarVez();
      if (vezDoIpad()) jogaIpad();
    }

    function mostrarAjuda() {
      if (ocupado || acabou || vezDoIpad()) return;
      sound.play('tap');
      ajuda = melhorJogada(estado, 'medio');
      selecionada = null;
      destinos = new Map();
      if (ajuda) {
        selecionada = ajuda.de;
        destinos = destinosDaPeca(jogadasPermitidas(estado), ajuda.de);
        sound.speak(ajuda.comidas.length ? 'Experimenta comer com esta peça!' : 'Experimenta mexer esta peça.');
      }
      render();
    }

    novaPartida();
  }

  setup();
  return () => { alive = false; clearTimers(); sound.stopSpeaking(); };
}
