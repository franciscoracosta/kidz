import { NIVEIS, CENAS, LARGURA, ALTURA, criarDesafio, tocarEm, estrelas, comArtigo, raioToque } from './logic.js';
import { OBJETOS, FUNDOS } from './objetos.js';

const NS = 'http://www.w3.org/2000/svg';
const TRACO = 'stroke="#3b2a55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

function svgEl(tag, attrs = {}) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

/** Um objeto sozinho, para a lista e para o ecrã de níveis. */
function desenhoObjeto(id, classe = 'pr-mini') {
  const svg = svgEl('svg', { viewBox: '-55 -55 110 110', class: classe, 'aria-hidden': 'true' });
  svg.innerHTML = `<g ${TRACO}>${OBJETOS[id].svg}</g>`;
  return svg;
}

const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function mount(root, { sound, celebrate, el }) {
  const timers = new Set();
  let ultimaCena = null;
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const limpar = () => { for (const t of timers) clearTimeout(t); timers.clear(); };

  function escolherNivel() {
    limpar();
    sound.stopSpeaking();
    const amostra = ['ursinho', 'chave', 'patinho', 'estrela'];
    root.replaceChildren(
      el('div', { class: 'setup' },
        el('h1', { class: 'setup-title' }, '🔎 Procura e Encontra'),
        el('p', { class: 'setup-hint' }, 'Está tudo desarrumado! Encontra as coisas da lista e toca nelas.'),
        el('div', { class: 'pr-amostra' }, amostra.map((id) => desenhoObjeto(id))),
        el('h2', { class: 'setup-question' }, 'Escolhe o nível'),
        el('div', { class: 'choice-row pr-niveis' },
          NIVEIS.map((n) => el('button', {
            class: 'big-btn',
            onclick: () => { sound.play('tap'); jogar(n); },
          }, el('span', { class: 'big-emoji' }, n.emoji), n.nome,
          el('small', { class: 'big-sub' }, `${n.alvos} coisas`))),
        ),
      ),
    );
    sound.speak('Está tudo desarrumado! Escolhe o nível.');
  }

  function jogar(nivel) {
    limpar();
    // Cada vez uma cena diferente da anterior.
    const cenas = CENAS.filter((c) => c.id !== ultimaCena);
    const cena = cenas[Math.floor(Math.random() * cenas.length)];
    ultimaCena = cena.id;
    const desafio = criarDesafio(nivel.id, Math.random, cena.id);
    const encontrados = new Set();
    let enganos = 0;
    let ajudas = 0;
    let acabou = false;

    // ---- Cena ----
    const quadro = svgEl('svg', { viewBox: `0 0 ${LARGURA} ${ALTURA}`, class: 'pr-cena', role: 'img', 'aria-label': cena.nome });
    const fundo = svgEl('g');
    fundo.innerHTML = FUNDOS[cena.id];
    const camada = svgEl('g');
    const marcas = svgEl('g', { class: 'pr-marcas' });
    const grupos = new Map();
    for (const it of desafio.itens) {
      const g = svgEl('g', {
        transform: `translate(${it.x} ${it.y}) rotate(${it.rodar}) scale(${(it.tamanho / 100).toFixed(3)})`,
        class: 'pr-item',
      });
      g.innerHTML = `<g ${TRACO}>${OBJETOS[it.obj].svg}</g>`;
      camada.append(g);
      grupos.set(it.n, g);
    }
    quadro.append(fundo, camada, marcas);
    quadro.addEventListener('pointerdown', tocar);

    // ---- Lista do que é preciso encontrar ----
    const cartas = new Map();
    for (const id of desafio.alvos) {
      cartas.set(id, el('button', {
        class: 'pr-carta',
        'aria-label': OBJETOS[id].nome,
        onclick: () => { sound.play('tap'); sound.speak(maiuscula(comArtigo(OBJETOS[id]))); },
      }, desenhoObjeto(id)));
    }
    const lista = el('div', { class: 'pr-lista' }, [...cartas.values()]);

    const contador = el('span', { class: 'stars-box' });
    const info = el('p', { class: 'message' }, `${cena.emoji} ${cena.nome}: encontra as coisas da lista!`);
    const ajudaBtn = el('button', { class: 'pill-btn', onclick: ajudar }, '💡 Ajuda');
    const outraBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); jogar(nivel); } }, '🔄 Outra cena');
    const nivelBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); escolherNivel(); } }, '⚙️ Nível');

    const n = desafio.alvos.length;
    const colsDeitado = n <= 5 ? 1 : 2;
    const colsPe = Math.min(n, n <= 6 ? n : Math.ceil(n / 2));
    const area = el('div', { class: 'pr-area' }, quadro, lista);
    area.style.setProperty('--cols-l', colsDeitado);
    area.style.setProperty('--rows-l', Math.ceil(n / colsDeitado));
    area.style.setProperty('--cols-p', colsPe);
    area.style.setProperty('--rows-p', Math.ceil(n / colsPe));

    root.replaceChildren(
      el('div', { class: 'play pr-play' },
        el('div', { class: 'scoreboard' }, contador), info,
        el('div', { class: 'board-wrap' }, area),
        el('div', { class: 'actions' }, ajudaBtn, outraBtn, nivelBtn),
      ),
    );
    atualizar();

    const nomes = desafio.alvos.map((id) => comArtigo(OBJETOS[id]));
    if (n <= 6) sound.speak(`Encontra ${nomes.slice(0, -1).join(', ')} e ${nomes[n - 1]}!`);
    else sound.speak(`Encontra as ${n} coisas da lista! Toca num desenho da lista para ouvires o nome.`);

    function atualizar() {
      contador.textContent = `🔎 ${encontrados.size} / ${n}`;
    }

    function ponto(e) {
      const ctm = quadro.getScreenCTM();
      if (!ctm) return null;
      const p = quadro.createSVGPoint();
      p.x = e.clientX;
      p.y = e.clientY;
      return p.matrixTransform(ctm.inverse());
    }

    function tocar(e) {
      if (acabou) return;
      const p = ponto(e);
      if (!p) return;
      const r = tocarEm(desafio, p.x, p.y, encontrados);
      if (!r) return; // tocar no fundo não faz mal
      const obj = OBJETOS[r.item.obj];
      if (r.tipo === 'outro') {
        enganos++;
        sound.play('oops');
        const g = grupos.get(r.item.n);
        g.classList.remove('pr-abana');
        void g.getBBox();
        g.classList.add('pr-abana');
        info.textContent = `Isso é ${comArtigo(obj, true)}. Procura outra vez 👀`;
        info.className = 'message';
        sound.speak(`Isso é ${comArtigo(obj, true)}.`);
        return;
      }
      encontrar(r.item);
    }

    function encontrar(it) {
      const obj = OBJETOS[it.obj];
      encontrados.add(it.obj);
      // O objeto encontrado vem para cima de tudo e dá um pulo.
      const g = grupos.get(it.n);
      camada.append(g);
      g.classList.add('pr-achado-obj');
      marcas.querySelectorAll('.pr-dica').forEach((c) => c.remove());
      marcas.append(svgEl('circle', { cx: it.x, cy: it.y, r: raioToque(it) + 6, class: 'pr-achado' }));
      cartas.get(it.obj).classList.add('pr-feita');
      atualizar();
      if (encontrados.size === n) return ganhar();
      sound.play('p1');
      const faltam = n - encontrados.size;
      info.textContent = `Boa! Encontraste ${comArtigo(obj)}! ${faltam === 1 ? 'Só falta uma! 🔥' : `Faltam ${faltam} ⭐`}`;
      info.className = 'message good';
      sound.speak(`Boa! Encontraste ${comArtigo(obj)}!`);
    }

    function ajudar() {
      if (acabou) return;
      const id = desafio.alvos.find((a) => !encontrados.has(a));
      const it = desafio.itens.find((x) => x.alvo && x.obj === id);
      ajudas++;
      sound.play('tap');
      marcas.querySelectorAll('.pr-dica').forEach((c) => c.remove());
      // Um círculo grande à volta: mostra a zona, não o sítio exato.
      const desvio = it.tamanho * 0.35;
      const c = svgEl('circle', {
        cx: Math.round(it.x + (Math.random() * 2 - 1) * desvio),
        cy: Math.round(it.y + (Math.random() * 2 - 1) * desvio),
        r: Math.round(it.tamanho * 1.25),
        class: 'pr-dica',
      });
      marcas.append(c);
      depois(() => c.remove(), 3500);
      const carta = cartas.get(id);
      carta.classList.add('pr-pisca');
      depois(() => carta.classList.remove('pr-pisca'), 3500);
      info.textContent = `Procura ${comArtigo(OBJETOS[id])} aqui 👉`;
      info.className = 'message';
      sound.speak(`Procura ${comArtigo(OBJETOS[id])} dentro do círculo.`);
    }

    function ganhar() {
      acabou = true;
      const e = estrelas(enganos, ajudas, n);
      info.textContent = `Encontraste tudo! ${'⭐'.repeat(e)}`;
      info.className = 'message good';
      outraBtn.classList.add('pulse', 'primary');
      sound.play('win');
      sound.speak('Muito bem! Encontraste tudo!');
      celebrate();
    }
  }

  escolherNivel();
  return () => { limpar(); sound.stopSpeaking(); };
}
