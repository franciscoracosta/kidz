import { NIVEIS, LEITURA, lugar, criarCaca, vozPista, vozOuvir, frase, tocar, estrelas, recorte } from './logic.js';
import { SITIOS, ILHA, TRACO, bau, PAPAGAIO, PERGAMINHO, SETA } from './desenhos.js';

const NS = 'http://www.w3.org/2000/svg';
const GUARDAR = 'kidz-tesouro-nivel';

function svg(viewBox, inner, classe = '') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('aria-hidden', 'true');
  if (classe) s.setAttribute('class', classe);
  s.innerHTML = inner;
  return s;
}

const desenhoSitio = (id, classe = 'ts-desenho', viewBox = '-50 -50 100 100') =>
  svg(viewBox, `<g ${TRACO}>${SITIOS[id]}</g>`, classe);

function lerNivel() {
  try { return Number(localStorage.getItem(GUARDAR)) || 1; } catch { return 1; }
}
function guardarNivel(n) {
  try { localStorage.setItem(GUARDAR, String(n)); } catch { /* sem armazenamento */ }
}

// Rotação da seta e onde fica o "?" em relação ao sítio de referência.
const SETAS = {
  direita: { rodar: 0, vertical: false, primeiro: 'ref' },
  esquerda: { rodar: 180, vertical: false, primeiro: 'alvo' },
  baixo: { rodar: 90, vertical: true, primeiro: 'ref' },
  cima: { rodar: -90, vertical: true, primeiro: 'alvo' },
};

export function mount(root, { sound, celebrate, el }) {
  const timers = new Set();
  let apresentado = false;
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const limpar = () => { for (const t of timers) clearTimeout(t); timers.clear(); };

  function botaoNivel(nv, atual) {
    return el('button', {
      class: `ts-nivel${nv.leitura ? ' ts-ler' : ''}${nv.n === atual ? ' ts-atual' : ''}`,
      'aria-label': `Nível ${nv.n}: ${nv.nome}`,
      onclick: () => { sound.play('tap'); jogar(nv.n); },
    },
    el('span', { class: 'ts-nivel-num' }, String(nv.n)),
    el('span', { class: 'ts-nivel-emoji' }, nv.emoji),
    el('span', { class: 'ts-nivel-nome' }, nv.nome));
  }

  function escolherNivel() {
    limpar();
    sound.stopSpeaking();
    const atual = lerNivel();
    root.replaceChildren(
      el('div', { class: 'setup ts-setup' },
        el('div', { class: 'ts-topo' },
          svg('-60 -70 120 135', PAPAGAIO, 'ts-louro'),
          el('div', {},
            el('h1', { class: 'setup-title' }, '🏴‍☠️ Caça ao Tesouro'),
            el('p', { class: 'setup-hint' }, 'Segue as pistas pela ilha até encontrares o tesouro!')),
          svg('-60 -75 120 125', bau(false), 'ts-louro')),
        el('h2', { class: 'ts-grupo' }, '👀 Sem ler'),
        el('div', { class: 'ts-niveis ts-semler' }, NIVEIS.filter((n) => !n.leitura).map((n) => botaoNivel(n, atual))),
        el('h2', { class: 'ts-grupo' }, '🔤 A aprender a ler'),
        el('div', { class: 'ts-niveis' }, NIVEIS.filter((n) => n.leitura).map((n) => botaoNivel(n, atual))),
      ),
    );
    sound.speak('Vamos à caça do tesouro! Escolhe um nível.');
  }

  function jogar(n) {
    limpar();
    guardarNivel(n);
    const caca = criarCaca(n);
    const { nivel, cols, rows, grade, passos } = caca;
    let k = 0; // pista atual
    let enganos = 0;
    let ajudas = 0;
    let ajudaNesta = 0;
    let ocupado = false;
    let acabou = false;

    // ---- Ilha com os sítios ----
    const sitios = grade.map((id, i) => el('button', {
      class: 'ts-sitio',
      'aria-label': lugar(id).nome,
      onclick: () => tocarSitio(i),
    }, desenhoSitio(id)));
    const grelha = el('div', { class: 'ts-grelha' }, sitios);
    grelha.style.setProperty('--cols', cols);
    grelha.style.setProperty('--rows', rows);
    const ilha = el('div', { class: 'ts-ilha' }, svg('0 0 1000 700', ILHA, 'ts-fundo'), grelha);

    // ---- Cartão da pista ----
    const cartao = el('div', { class: 'ts-cartao' });
    const area = el('div', { class: 'ts-area' }, cartao, ilha);

    const contador = el('span', { class: 'stars-box' });
    const info = el('p', { class: 'message' }, '');
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: ajudar }, '💡 Ajuda');
    const outraBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(n); } }, '🔄 Outra caça');
    const nivelBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); escolherNivel(); } }, '⚙️ Níveis');
    const acoes = el('div', { class: 'actions' }, ajudaBtn, outraBtn, nivelBtn);

    root.replaceChildren(
      el('div', { class: 'play ts-play' },
        el('div', { class: 'scoreboard' }, el('span', { class: 'stars-box' }, `${nivel.emoji} Nível ${n}`), contador), info,
        el('div', { class: 'board-wrap' }, area),
        acoes,
      ),
    );

    let intro = '';
    if (!apresentado) {
      apresentado = true;
      intro = 'Olá! Sou o Louro, o papagaio pirata. Escondi um tesouro na ilha. Segue as pistas! ';
    }
    mostrarPista(intro);

    function atualizar() {
      contador.textContent = `📜 ${Math.min(k + 1, passos.length)} / ${passos.length}`;
    }

    function conteudoPista(p) {
      const id = grade[p.alvo];
      const l = lugar(id);
      switch (p.tipo) {
        case 'desenho':
          return el('div', { class: 'ts-pista-desenho' }, desenhoSitio(id));
        case 'sombra':
          return el('div', { class: 'ts-pista-desenho' }, desenhoSitio(id, 'ts-desenho ts-sombra'));
        case 'bocado':
          return el('div', { class: 'ts-pista-desenho ts-lupa' }, desenhoSitio(id, 'ts-desenho', recorte(p.canto)));
        case 'mapa': {
          const mapa = el('div', { class: 'ts-mapa' },
            grade.map((_, i) => el('span', { class: i === p.alvo ? 'ts-x' : '' }, i === p.alvo ? '✖' : '')));
          mapa.style.setProperty('--cols', cols);
          mapa.style.setProperty('--rows', rows);
          return el('div', { class: 'ts-pista-desenho' }, mapa);
        }
        case 'seta': {
          const s = SETAS[p.dir];
          const ref = el('div', { class: 'ts-seta-sitio' }, desenhoSitio(grade[p.ref]));
          const seta = el('div', { class: 'ts-seta' }, svg('-50 -50 100 100', `<g transform="rotate(${s.rodar})">${SETA}</g>`));
          const alvo = el('div', { class: 'ts-seta-sitio ts-seta-alvo' }, '?');
          const fila = s.primeiro === 'ref' ? [ref, seta, alvo] : [alvo, seta, ref];
          return el('div', { class: `ts-pista-seta${s.vertical ? ' ts-vertical' : ''}` }, fila);
        }
        case 'silabas':
        case 'palavra': {
          const palavra = el('div', { class: 'ts-palavra' },
            l.silabas.map((sl, i) => el('span', { class: `ts-sil ts-sil${i % 2}` }, sl.toUpperCase())));
          const dica = el('div', { class: 'ts-pista-mini', hidden: p.tipo !== 'silabas' }, desenhoSitio(id));
          return el('div', { class: 'ts-pista-ler' }, palavra, dica);
        }
        case 'frase': {
          const dica = el('div', { class: 'ts-pista-mini', hidden: true }, desenhoSitio(id));
          return el('div', { class: 'ts-pista-ler' }, el('div', { class: 'ts-palavra ts-frase' }, frase(l)), dica);
        }
        default:
          return null;
      }
    }

    function mostrarPista(antes = '') {
      const p = passos[k];
      const ultima = k === passos.length - 1;
      ajudaNesta = 0;
      ocupado = false;
      sitios.forEach((b) => b.classList.remove('ts-apagado', 'ts-brilha'));
      atualizar();
      const ouvir = el('button', {
        class: 'pill-btn ts-ouvir',
        'aria-label': 'Ouvir a pista',
        onclick: () => { sound.play('tap'); sound.speak(vozOuvir(caca, k)); },
      }, '🔊');
      cartao.replaceChildren(
        el('div', { class: 'ts-cartao-titulo' }, ultima ? '💰 Tesouro' : `📜 Pista ${k + 1}`),
        conteudoPista(p),
        ouvir,
      );
      cartao.classList.remove('ts-novo');
      void cartao.offsetWidth;
      cartao.classList.add('ts-novo');
      info.className = 'message';
      info.textContent = ultima ? 'Última pista: onde está o tesouro? 💰' : 'Onde está a pista? 👀';
      if (LEITURA.includes(p.tipo)) info.textContent = 'Lê e encontra o sítio! 📖';
      sound.speak(antes + vozPista(caca, k));
    }

    function tocarSitio(i) {
      if (acabou || ocupado) return;
      const b = sitios[i];
      const l = lugar(grade[i]);
      if (tocar(caca, k, i) === 'errado') {
        enganos++;
        sound.play('oops');
        b.classList.remove('ts-abana');
        void b.offsetWidth;
        b.classList.add('ts-abana');
        const ja = b.classList.contains('ts-visto');
        const texto = ja ? `Já cá estiveste. Isso é ${l.em === 'na' ? 'a' : 'o'} ${l.nome}.` : `Aqui não está. Isso é ${l.em === 'na' ? 'a' : 'o'} ${l.nome}.`;
        info.className = 'message';
        info.textContent = `${ja ? 'Já cá estiveste' : 'Aqui não há nada'} 🙈 Tenta outra vez!`;
        sound.speak(texto);
        return;
      }
      ocupado = true;
      sitios.forEach((x) => x.classList.remove('ts-apagado', 'ts-brilha'));
      if (k === passos.length - 1) return ganhar(b);
      b.classList.add('ts-visto');
      const rolo = svg('-40 -40 80 80', PERGAMINHO, 'ts-rolo');
      b.append(rolo);
      depois(() => rolo.remove(), 1500);
      sound.play('p1');
      info.className = 'message good';
      info.textContent = `Boa! Encontraste a pista ${l.em} ${l.nome}! 📜`;
      sound.speak(`Boa! Encontraste uma pista ${l.em} ${l.nome}!`);
      k++;
      depois(() => mostrarPista(), 1700);
    }

    function ajudar() {
      if (acabou || ocupado) return;
      const p = passos[k];
      ajudas++;
      ajudaNesta++;
      sound.play('tap');
      if (ajudaNesta === 1) {
        // 1.ª ajuda: mostra o desenho (nos níveis de ler) e apaga metade dos sítios errados.
        const mini = cartao.querySelector('.ts-pista-mini');
        if (mini) mini.hidden = false;
        const errados = sitios.map((_, i) => i).filter((i) => i !== p.alvo && !sitios[i].classList.contains('ts-apagado'));
        errados.sort(() => Math.random() - 0.5).slice(0, Math.ceil(errados.length / 2))
          .forEach((i) => sitios[i].classList.add('ts-apagado'));
        info.className = 'message';
        info.textContent = 'Apaguei alguns sítios. Procura nos outros! 💡';
        sound.speak(`${vozOuvir(caca, k)} Apaguei alguns sítios onde não está.`);
      } else {
        // 2.ª ajuda: o sítio certo brilha.
        sitios[p.alvo].classList.add('ts-brilha');
        info.className = 'message';
        info.textContent = 'É aquele que está a brilhar! ✨';
        sound.speak('É aquele que está a brilhar!');
      }
    }

    function ganhar(b) {
      acabou = true;
      ajudaBtn.hidden = true;
      b.replaceChildren(svg('-60 -75 120 125', bau(true), 'ts-desenho'));
      b.classList.add('ts-tesouro');
      const e = estrelas(enganos, ajudas, passos.length);
      cartao.replaceChildren(
        el('div', { class: 'ts-cartao-titulo' }, '🎉 Tesouro!'),
        el('div', { class: 'ts-pista-desenho ts-fim' },
          svg('-60 -75 120 125', bau(true), 'ts-desenho'),
          svg('-60 -70 120 135', PAPAGAIO, 'ts-louro-fim')),
        el('div', { class: 'ts-estrelas' }, '⭐'.repeat(e)),
      );
      info.className = 'message good';
      info.textContent = 'Encontraste o tesouro! 💰';
      const prox = NIVEIS.find((x) => x.n === n + 1);
      if (prox) {
        guardarNivel(prox.n);
        acoes.prepend(el('button', {
          class: 'pill-btn primary',
          onclick: () => { sound.play('tap'); jogar(prox.n); },
        }, `➡️ Nível ${prox.n}`));
      }
      sound.play('win');
      sound.speak(prox ? 'Encontraste o tesouro! Muito bem, pirata!' : 'Encontraste o tesouro! És o maior pirata da ilha!');
      celebrate();
    }
  }

  escolherNivel();
  return () => { limpar(); sound.stopSpeaking(); };
}
