// Regras do jogo "Procura e Encontra" (sem DOM).
//
// Uma cena tem muitas coisas espalhadas e desarrumadas. Algumas são os
// "alvos": aparecem numa lista ao lado e é preciso tocar nelas na cena.
// Coordenadas num quadro de LARGURA x ALTURA.

export const LARGURA = 1000;
export const ALTURA = 650;

export const CENAS = [
  { id: 'quarto', nome: 'Quarto', emoji: '🛏️', zona: [40, 40, 960, 620],
    objetos: ['bola', 'patinho', 'carro', 'livro', 'lapis', 'meia', 'chapeu', 'ursinho', 'dado', 'balao', 'relogio', 'oculos', 'tesoura', 'sapato', 'estrela', 'chave', 'sino', 'guardachuva', 'caneca', 'pente', 'lua', 'banana', 'barco', 'peixe'] },
  { id: 'cozinha', nome: 'Cozinha', emoji: '🍳', zona: [40, 40, 960, 620],
    objetos: ['maca', 'banana', 'cenoura', 'caneca', 'garrafa', 'colher', 'garfo', 'ovo', 'queijo', 'morango', 'laranja', 'pera', 'gelado', 'peixe', 'cogumelo', 'relogio', 'chave', 'oculos', 'tesoura', 'livro', 'sino', 'patinho', 'lapis', 'pente'] },
  { id: 'jardim', nome: 'Jardim', emoji: '🌳', zona: [40, 150, 960, 620],
    objetos: ['flor', 'borboleta', 'caracol', 'folha', 'joaninha', 'cogumelo', 'regador', 'pa', 'bola', 'maca', 'cenoura', 'passarinho', 'balao', 'chapeu', 'sapato', 'patinho', 'morango', 'pera', 'guardachuva', 'balde', 'ovo', 'chave', 'oculos', 'carro'] },
  { id: 'praia', nome: 'Praia', emoji: '🏖️', zona: [40, 170, 960, 620],
    objetos: ['concha', 'balde', 'pa', 'peixe', 'barco', 'estrelamar', 'chapeu', 'oculos', 'gelado', 'guardachuva', 'bola', 'sapato', 'garrafa', 'banana', 'livro', 'patinho', 'caranguejo', 'balao', 'laranja', 'meia', 'chave', 'caneca', 'relogio', 'folha'] },
];

// alvos: quantas coisas há para encontrar. extras: quantas coisas a mais
// (a "confusão"). tamanho: em unidades do quadro (1000 de largura).
// junto: quanto se podem chegar umas às outras (1 = encostadas, menos = por cima).
// tapados: quantos alvos ficam meio escondidos debaixo de outra coisa.
export const NIVEIS = [
  { id: 'facil', nome: 'Fácil', emoji: '🐣', alvos: 4, extras: 10, tamanho: [100, 120], rodar: 0, junto: 1.05, tapados: 0 },
  { id: 'medio', nome: 'Médio', emoji: '🐥', alvos: 6, extras: 22, tamanho: [78, 96], rodar: 25, junto: 0.95, tapados: 0 },
  { id: 'dificil', nome: 'Difícil', emoji: '🦉', alvos: 8, extras: 36, tamanho: [62, 82], rodar: 60, junto: 0.8, tapados: 2 },
  { id: 'muito', nome: 'Muito difícil', emoji: '🦁', alvos: 10, extras: 52, tamanho: [52, 70], rodar: 180, junto: 0.7, tapados: 5 },
];

export function baralhar(lista, random = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const entre = (a, b, random) => a + random() * (b - a);
const pick = (lista, random) => lista[Math.floor(random() * lista.length)];

/** Raio onde um toque conta como tocar no objeto. */
export function raioToque(item) {
  return Math.max(item.tamanho * 0.58, 30);
}

/**
 * Cria um desafio. Devolve { cena, nivel, alvos, itens }.
 * `alvos` = lista de ids de objetos a encontrar (cada um aparece 1 vez na cena).
 * `itens` = tudo o que se desenha, pela ordem de desenho:
 *   { n, obj, x, y, tamanho, rodar, alvo, tapa }  (tapa = está por cima de um alvo)
 */
export function criarDesafio(nivelId, random = Math.random, cenaId = null) {
  const nivel = NIVEIS.find((n) => n.id === nivelId) || NIVEIS[0];
  const cena = CENAS.find((c) => c.id === cenaId) || pick(CENAS, random);
  const [x0, y0, x1, y1] = cena.zona;
  const sorteio = baralhar(cena.objetos, random);
  const alvos = sorteio.slice(0, nivel.alvos);
  const outros = sorteio.slice(nivel.alvos);

  const postos = [];
  const novoItem = (obj, alvo) => ({
    obj,
    alvo,
    tapa: false,
    tamanho: Math.round(entre(nivel.tamanho[0], nivel.tamanho[1], random)),
    rodar: nivel.rodar ? Math.round(entre(-nivel.rodar, nivel.rodar, random)) : 0,
    x: 0,
    y: 0,
  });

  // Procura um sítio livre; se não houver, deixa chegar um pouco mais.
  function colocar(item, junto) {
    const meio = item.tamanho / 2;
    for (let tentativa = 0; tentativa < 400; tentativa++) {
      const folga = junto * (1 - Math.floor(tentativa / 100) * 0.12);
      const x = entre(x0 + meio, x1 - meio, random);
      const y = entre(y0 + meio, y1 - meio, random);
      const ok = postos.every((p) => {
        const minimo = ((p.tamanho + item.tamanho) / 2) * (p.alvo || item.alvo ? Math.max(folga, 0.9) : folga);
        return Math.hypot(p.x - x, p.y - y) >= minimo;
      });
      if (ok) { item.x = Math.round(x); item.y = Math.round(y); postos.push(item); return true; }
    }
    return false;
  }

  for (const obj of alvos) {
    const item = novoItem(obj, true);
    if (!colocar(item, Math.max(nivel.junto, 1))) {
      // Muito raro: começa de novo com outra sorte.
      return criarDesafio(nivel.id, random, cena.id);
    }
  }
  for (let i = 0; i < nivel.extras; i++) {
    colocar(novoItem(outros[i % outros.length], false), nivel.junto);
  }

  // Alguns alvos ficam meio tapados: põe-se outra coisa a cobrir um lado.
  const tapadores = [];
  const alvosPostos = postos.filter((p) => p.alvo);
  for (const alvo of baralhar(alvosPostos, random).slice(0, nivel.tapados)) {
    for (let tentativa = 0; tentativa < 30; tentativa++) {
      const t = novoItem(pick(outros, random), false);
      t.tapa = true;
      const ang = random() * Math.PI * 2;
      const dist = (alvo.tamanho + t.tamanho) / 2 * 0.62;
      const x = alvo.x + Math.cos(ang) * dist;
      const y = alvo.y + Math.sin(ang) * dist;
      const meio = t.tamanho / 2;
      if (x < x0 + meio || x > x1 - meio || y < y0 + meio || y > y1 - meio) continue;
      // Não pode tapar o centro de outro alvo.
      const tapaOutro = alvosPostos.some((a) => a !== alvo && Math.hypot(a.x - x, a.y - y) < (a.tamanho + t.tamanho) / 2 * 0.7);
      if (tapaOutro) continue;
      t.x = Math.round(x);
      t.y = Math.round(y);
      tapadores.push(t);
      break;
    }
  }

  const itens = [...baralhar(postos, random), ...tapadores].map((it, n) => ({ ...it, n }));
  return { cena, nivel, alvos, itens };
}

/**
 * O que está onde se tocou. Os alvos ainda por encontrar ganham sempre
 * (assim um alvo meio tapado também se apanha a tocar na parte de cima).
 * Devolve { tipo: 'alvo' | 'outro', item } ou null.
 */
export function tocarEm(desafio, x, y, encontrados = new Set()) {
  let melhor = null;
  let melhorDist = Infinity;
  for (const it of desafio.itens) {
    if (!it.alvo || encontrados.has(it.obj)) continue;
    const d = Math.hypot(it.x - x, it.y - y);
    if (d <= raioToque(it) && d < melhorDist) { melhor = it; melhorDist = d; }
  }
  if (melhor) return { tipo: 'alvo', item: melhor };
  // Outra coisa qualquer: a que está mais por cima.
  for (let i = desafio.itens.length - 1; i >= 0; i--) {
    const it = desafio.itens[i];
    if (it.alvo) continue;
    if (Math.hypot(it.x - x, it.y - y) <= it.tamanho * 0.45) return { tipo: 'outro', item: it };
  }
  return null;
}

/** Estrelas no fim: menos enganos e ajudas, mais estrelas. */
export function estrelas(enganos, ajudas, alvos = 4) {
  const pontos = enganos + ajudas * 2;
  if (pontos <= Math.ceil(alvos / 2)) return 3;
  if (pontos <= alvos * 1.5) return 2;
  return 1;
}

/** "a chave" / "uma chave" para a voz. */
export function comArtigo(objeto, indefinido = false) {
  return `${indefinido ? objeto.um : objeto.o} ${objeto.nome}`;
}
