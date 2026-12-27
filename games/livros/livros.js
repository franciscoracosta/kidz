import {
  PRATELEIRAS, LIVROS, livro, livrosDa, prateleira, limpo, palavras, cena,
  tempoPalavra, perguntas, estrelas, guardarNota, PALAVRAS,
} from './logic.js';
import { desenharCena, desenharCoisa } from './desenhos.js';

const NS = 'http://www.w3.org/2000/svg';
const GUARDAR = 'kidz-livros-notas';

function svg(viewBox, inner, classe = '') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  if (classe) s.setAttribute('class', classe);
  s.innerHTML = inner;
  return s;
}
const quadro = (texto, classe = 'lv-quadro') => svg('0 0 400 300', desenharCena(cena(texto)), classe);

function lerNotas() {
  try { return JSON.parse(localStorage.getItem(GUARDAR)) || {}; } catch { return {}; }
}
function escreverNotas(n) {
  try { localStorage.setItem(GUARDAR, JSON.stringify(n)); } catch { /* sem armazenamento */ }
}

// Nome de um desenho, com as sílabas marcadas.
const PALAVRA = (id) => PALAVRAS[id] || id;

const RAPIDEZ = { 1: 0.7, 2: 0.75, 3: 0.85, 4: 0.9 };

export function mount(root, { sound, celebrate, el }) {
  const timers = new Set();
  let apresentado = false;
  const depois = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const limpar = () => { for (const t of timers) clearTimeout(t); timers.clear(); };
  const calar = () => { limpar(); sound.stopSpeaking(); };

  // ---------- Estante ----------
  function estante() {
    calar();
    const notas = lerNotas();
    const prats = PRATELEIRAS.map((p) =>
      el('section', { class: `lv-prat lv-prat${p.n}` },
        el('h2', { class: 'lv-prat-nome' }, el('span', {}, p.emoji), ` ${p.n}. ${p.nome}`),
        el('div', { class: 'lv-livros' }, livrosDa(p.n).map((l) => {
          const n = notas[l.id] || 0;
          const b = el('button', {
            class: 'lv-capa',
            'aria-label': limpo(l.titulo),
            onclick: () => { sound.play('tap'); abrir(l.id); },
          },
          quadro(l.capa, 'lv-capa-img'),
          el('span', { class: 'lv-capa-titulo' }, limpo(l.titulo)),
          el('span', { class: 'lv-capa-estrelas' }, n ? '⭐'.repeat(n) : '·'));
          b.style.setProperty('--cor', l.cor);
          return b;
        }))));
    root.replaceChildren(
      el('div', { class: 'setup lv-setup' },
        el('h1', { class: 'setup-title' }, '📚 Livros'),
        el('p', { class: 'setup-hint' }, 'Escolhe um livro. Em cima são os mais fáceis!'),
        el('div', { class: 'lv-estante' }, prats),
      ),
    );
    sound.speak('Escolhe um livro para ler. Os de cima são os mais fáceis.');
  }

  // ---------- Ler um livro ----------
  function abrir(id) {
    calar();
    const l = livro(id);
    const p = prateleira(l.prateleira);
    let pag = 0; // 0 = capa; 1..n = páginas
    let comSilabas = p.silabas;
    const total = l.paginas.length;

    const imagem = el('div', { class: 'lv-pag lv-pag-img' });
    const texto = el('div', { class: `lv-pag lv-pag-txt lv-tam${l.prateleira}` });
    // O desenho fica escondido enquanto se lê, para não dar a resposta.
    // Só aparece depois de tocar em "Já li!".
    const folha = el('div', { class: 'lv-folhas lv-so-texto' }, imagem, texto);
    const antes = el('button', { class: 'lv-seta', 'aria-label': 'Página anterior', onclick: () => virar(-1) }, '◀');
    const seguinte = el('button', { class: 'lv-seta lv-seta-seg', 'aria-label': 'Página seguinte', onclick: () => virar(1) }, '▶');
    const livroEl = el('div', { class: 'lv-livro' }, antes, folha, seguinte);
    livroEl.style.setProperty('--cor', l.cor);

    const numero = el('span', { class: 'stars-box' });
    const lerBtn = el('button', { class: 'pill-btn lv-ler', onclick: lerPagina }, '🔊 Ouvir');
    const jaLiBtn = el('button', { class: 'pill-btn lv-ja-li', onclick: verDesenho }, '👀 Já li!');
    const silBtn = el('button', {
      class: 'pill-btn',
      onclick: () => { sound.play('tap'); comSilabas = !comSilabas; mostrar(); },
    }, '🌈 Sílabas');
    const estanteBtn = el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); estante(); } }, '📚 Estante');

    root.replaceChildren(
      el('div', { class: 'play lv-play' },
        el('div', { class: 'scoreboard' }, el('span', { class: 'stars-box' }, `${p.emoji} ${limpo(l.titulo)}`), numero),
        el('div', { class: 'board-wrap' }, livroEl),
        el('div', { class: 'actions' }, jaLiBtn, lerBtn, silBtn, estanteBtn),
      ),
    );

    function verDesenho() {
      sound.play('tap');
      folha.classList.remove('lv-so-texto');
      jaLiBtn.hidden = true;
    }

    let spans = [];
    function frase(txt) {
      spans = [];
      const ws = palavras(txt);
      const linha = el('p', { class: `lv-frase${comSilabas ? ' lv-com-sil' : ''}` });
      ws.forEach((w, i) => {
        const conteudo = comSilabas && w.silabas.length > 1
          ? w.silabas.map((s, k) => el('span', { class: `lv-sil lv-sil${k % 2}` }, s))
          : [w.palavra];
        const b = el('button', {
          class: 'lv-palavra',
          'aria-label': w.palavra,
          onclick: () => tocarPalavra(i),
        }, w.antes, conteudo, w.depois);
        spans.push({ w, b });
        linha.append(b, ' ');
      });
      return linha;
    }

    function mostrar() {
      calar();
      seguinte.classList.remove('lv-pulsar');
      folha.classList.remove('lv-vira');
      void folha.offsetWidth;
      folha.classList.add('lv-vira');
      antes.disabled = pag === 0;
      folha.classList.add('lv-so-texto');
      jaLiBtn.hidden = false;
      if (pag === 0) {
        numero.textContent = '📕 Capa';
        imagem.replaceChildren(quadro(l.capa));
        texto.replaceChildren(el('div', { class: 'lv-titulo' }, frase(l.titulo)));
        texto.classList.add('lv-pag-capa');
        lerBtn.hidden = false;
      } else {
        numero.textContent = `📄 ${pag} / ${total}`;
        const pg = l.paginas[pag - 1];
        imagem.replaceChildren(quadro(pg.cena));
        texto.replaceChildren(frase(pg.texto));
        texto.classList.remove('lv-pag-capa');
      }
      seguinte.setAttribute('aria-label', pag === total ? 'Acabar o livro' : 'Página seguinte');
      seguinte.textContent = pag === total ? '🏁' : '▶';
      // Para quem ainda não lê sozinho, a seta pisca depois de algum tempo.
      depois(() => seguinte.classList.add('lv-pulsar'), 9000);
    }

    function textoAtual() {
      return pag === 0 ? l.titulo : l.paginas[pag - 1].texto;
    }

    function tocarPalavra(i) {
      calar();
      for (const s of spans) s.b.classList.remove('lv-aceso');
      const { w, b } = spans[i];
      b.classList.add('lv-aceso');
      sound.speak(w.palavra, { rate: RAPIDEZ[l.prateleira] });
      depois(() => b.classList.remove('lv-aceso'), 1200);
    }

    function lerPagina() {
      calar();
      sound.speak(limpo(textoAtual()), { rate: RAPIDEZ[l.prateleira] });
      let t = 250;
      spans.forEach(({ w, b }, i) => {
        depois(() => {
          for (const s of spans) s.b.classList.remove('lv-aceso');
          b.classList.add('lv-aceso');
        }, t);
        t += tempoPalavra(w, RAPIDEZ[l.prateleira]);
        if (i === spans.length - 1) depois(() => b.classList.remove('lv-aceso'), t);
      });
    }

    function virar(d) {
      sound.play('tap');
      if (pag + d > total) { fim(l.id); return; }
      pag = Math.max(0, pag + d);
      mostrar();
    }

    mostrar();
    if (!apresentado) {
      apresentado = true;
      sound.speak('Tenta ler sozinho. Quando acabares, toca em Já li para veres o desenho. Se precisares, toca numa palavra para a ouvir. A seta vira a página.');
    }
  }

  // ---------- Perguntas do fim ----------
  function fim(id) {
    calar();
    const l = livro(id);
    const p = prateleira(l.prateleira);
    const lista = perguntas(id);
    let k = 0;
    let enganos = 0;
    let ocupado = false;

    const palavra = el('div', { class: 'lv-q-palavra' });
    const opcoes = el('div', { class: 'lv-q-opcoes' });
    const info = el('p', { class: 'message' }, '');
    const contador = el('span', { class: 'stars-box' });
    const ouvir = el('button', {
      class: 'pill-btn',
      onclick: () => { sound.play('tap'); sound.speak(limpo(lista[k].texto)); },
    }, '🔊 Ouvir');
    root.replaceChildren(
      el('div', { class: 'play lv-play' },
        el('div', { class: 'scoreboard' }, el('span', { class: 'stars-box' }, `${p.emoji} ${limpo(l.titulo)}`), contador),
        info,
        el('div', { class: 'board-wrap lv-q' }, el('div', { class: 'lv-q-caixa' }, palavra, opcoes)),
        el('div', { class: 'actions' }, ouvir,
          el('button', { class: 'pill-btn', onclick: () => { sound.play('tap'); estante(); } }, '📚 Estante')),
      ),
    );
    celebrate();
    sound.play('win');
    sound.speak('Leste o livro todo! Agora lê a palavra e toca no desenho certo.');
    pergunta();

    function pergunta() {
      ocupado = false;
      const q = lista[k];
      contador.textContent = `❓ ${k + 1} / ${lista.length}`;
      info.textContent = 'Lê a palavra e toca no desenho.';
      const ws = palavras(q.texto)[0];
      palavra.replaceChildren(
        ...(p.silabas
          ? ws.silabas.map((s, i) => el('span', { class: `lv-sil lv-sil${i % 2}` }, s))
          : [ws.palavra]));
      opcoes.replaceChildren(...q.opcoes.map((o) => el('button', {
        class: 'lv-q-op',
        'aria-label': limpo(PALAVRA(o)),
        onclick: (e) => escolher(o, e.currentTarget),
      }, svg('-55 -55 110 110', desenharCoisa(o), 'lv-q-img'))));
    }

    function escolher(o, botao) {
      if (ocupado) return;
      const q = lista[k];
      if (o === q.certa) {
        ocupado = true;
        sound.play('win');
        botao.classList.add('lv-certo');
        info.textContent = `Boa! ${limpo(q.texto)}!`;
        sound.speak(`Boa! ${limpo(q.texto)}!`);
        depois(() => {
          k++;
          if (k < lista.length) pergunta(); else acabar();
        }, 1600);
      } else {
        enganos++;
        sound.play('oops');
        botao.classList.add('lv-errado');
        botao.disabled = true;
        info.textContent = 'Esse não é. Tenta outra vez!';
        sound.speak(`Esse é ${limpo(PALAVRA(o))}. Tenta outra vez!`);
      }
    }

    function acabar() {
      const n = estrelas(enganos);
      escreverNotas(guardarNota(lerNotas(), id, n));
      celebrate();
      sound.play('win');
      const idx = LIVROS.findIndex((x) => x.id === id);
      const prox = LIVROS[idx + 1];
      info.textContent = `${'⭐'.repeat(n)} Muito bem!`;
      palavra.replaceChildren('⭐'.repeat(n));
      const botoes = [el('button', { class: 'big-btn', onclick: () => { sound.play('tap'); abrir(id); } },
        el('span', { class: 'big-emoji' }, '🔁'), 'Ler outra vez')];
      if (prox) {
        botoes.push(el('button', { class: 'big-btn', onclick: () => { sound.play('tap'); abrir(prox.id); } },
          el('span', { class: 'big-emoji' }, '📖'), 'Livro seguinte'));
      }
      opcoes.replaceChildren(...botoes);
      ouvir.hidden = true;
      sound.speak(prox ? 'Muito bem! Queres ler o livro seguinte?' : 'Muito bem! Leste o último livro da estante!');
    }
  }

  estante();
  return () => calar();
}
