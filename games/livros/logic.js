// Regras do jogo "Livros" (sem DOM).
//
// Livros para aprender a ler: em cada página há um desenho de um lado e o
// texto do outro. Há 4 prateleiras, das mais fáceis às mais difíceis:
//   1. Uma palavra   — "o sa-po", sílabas às cores, letras enormes
//   2. Frases pequeninas — 3 a 6 palavras, sílabas às cores
//   3. Frases        — 1 ou 2 frases curtas, sem cores (há um botão para as mostrar)
//   4. Histórias     — 2 ou 3 frases por página
// No fim de cada livro há 3 perguntas: lê a palavra e toca no desenho certo.
//
// O texto é escrito com as sílabas separadas por "-" ("O ga-to cor-re.").
// Por isso nenhum texto pode ter hífenes verdadeiros (ri-se, fez-lhe...).
//
// A cena de cada página é um texto curto:
//   'fundo|coisa:x,y,tamanho|coisa:x,y,tamanho,f'
// num desenho de 400 x 300; cada coisa ocupa 100 x 100 × tamanho, centrada em x,y;
// "f" vira a coisa ao contrário (a olhar para o outro lado).

export const PRATELEIRAS = [
  { n: 1, nome: 'Uma palavra', emoji: '🐣', silabas: true },
  { n: 2, nome: 'Frases pequeninas', emoji: '🐥', silabas: true },
  { n: 3, nome: 'Frases', emoji: '🦊', silabas: false },
  { n: 4, nome: 'Histórias', emoji: '🦉', silabas: false },
];

// Palavras das perguntas do fim: id do desenho → palavra com sílabas.
export const PALAVRAS = {
  sapo: 'sa-po', vaca: 'va-ca', pato: 'pa-to', galo: 'ga-lo', gato: 'ga-to',
  casa: 'ca-sa', mesa: 'me-sa', cama: 'ca-ma', sofa: 'so-fá', janela: 'ja-ne-la',
  uva: 'u-va', bolo: 'bo-lo', sopa: 'so-pa', pera: 'pe-ra', tomate: 'to-ma-te',
  bola: 'bo-la', lua: 'lu-a', ovos: 'o-vos', forno: 'for-no',
  peixe: 'pei-xe', pedra: 'pe-dra', folha: 'fo-lha',
  cadela: 'ca-de-la', castelo: 'cas-te-lo', onda: 'on-da',
  balao: 'ba-lão', passaro: 'pás-sa-ro', arvore: 'ár-vo-re',
  vaso: 'va-so', girassol: 'gi-ras-sol', sol: 'sol',
  dragao: 'dra-gão', cachecol: 'ca-che-col', montanha: 'mon-ta-nha',
  foguetao: 'fo-gue-tão', estrela: 'es-tre-la', terra: 'ter-ra',
};

export const LIVROS = [
  // ---------- 1. Uma palavra ----------
  {
    id: 'campo', prateleira: 1, titulo: 'No cam-po', cor: '#7cb342',
    capa: 'campo|vaca:130,190,1.3|galo:290,200,1|sol:340,50,.7',
    paginas: [
      { texto: 'o sa-po', cena: 'lago|sapo:200,180,1.5' },
      { texto: 'a va-ca', cena: 'campo|vaca:200,180,1.8' },
      { texto: 'o pa-to', cena: 'lago|pato:200,175,1.5' },
      { texto: 'o ga-lo', cena: 'campo|galo:200,175,1.7' },
      { texto: 'o ga-to', cena: 'campo|gato:200,185,1.6' },
    ],
    perguntas: ['sapo', 'vaca', 'galo'],
  },
  {
    id: 'emcasa', prateleira: 1, titulo: 'Em ca-sa', cor: '#ef6c00',
    capa: 'campo|casa:200,160,2',
    paginas: [
      { texto: 'a ca-sa', cena: 'campo|casa:200,160,2' },
      { texto: 'a me-sa', cena: 'casa|mesa:200,190,1.8' },
      { texto: 'a ca-ma', cena: 'casa|cama:200,190,1.9' },
      { texto: 'o so-fá', cena: 'casa|sofa:200,190,2' },
      { texto: 'a ja-ne-la', cena: 'casa|janela:200,120,1.6' },
    ],
    perguntas: ['mesa', 'cama', 'janela'],
  },
  {
    id: 'comida', prateleira: 1, titulo: 'A co-mi-da', cor: '#e53935',
    capa: 'cozinha|bolo:140,200,1.2|pera:250,215,.8|uva:320,215,.8',
    paginas: [
      { texto: 'a u-va', cena: 'cozinha|uva:200,170,1.6' },
      { texto: 'o bo-lo', cena: 'cozinha|bolo:200,180,1.7' },
      { texto: 'a so-pa', cena: 'cozinha|sopa:200,190,1.6' },
      { texto: 'a pe-ra', cena: 'cozinha|pera:200,170,1.6' },
      { texto: 'o to-ma-te', cena: 'cozinha|tomate:200,175,1.6' },
    ],
    perguntas: ['uva', 'bolo', 'tomate'],
  },

  // ---------- 2. Frases pequeninas ----------
  {
    id: 'tico', prateleira: 2, titulo: 'O Ti-co', cor: '#8e24aa',
    capa: 'campo|gato:170,190,1.5|bola:290,230,.7',
    paginas: [
      { texto: 'O Ti-co é um ga-to.', cena: 'campo|gato:200,185,1.7' },
      { texto: 'O Ti-co vê a bo-la.', cena: 'campo|gato:130,190,1.4|bola:300,230,.7' },
      { texto: 'A bo-la ro-la.', cena: 'campo|bola:220,230,.9|risco:140,230,.8' },
      { texto: 'O Ti-co cor-re.', cena: 'campo|gato:220,190,1.4|risco:110,200,.9' },
      { texto: 'O Ti-co a-pa-nha a bo-la.', cena: 'campo|gato:190,190,1.5|bola:265,235,.6' },
      { texto: 'O Ti-co dor-me.', cena: 'casa|cama:200,200,1.8|gato:200,165,1|zzz:290,90,.7' },
    ],
    perguntas: ['gato', 'bola', 'cama'],
  },
  {
    id: 'lua', prateleira: 2, titulo: 'A Bi-a e a lu-a', cor: '#3949ab',
    capa: 'noite|lua:300,80,1|bia:150,190,1.6',
    paginas: [
      { texto: 'É de noi-te.', cena: 'noite|casa:200,175,1.7|lua:330,60,.7' },
      { texto: 'A Bi-a vê a lu-a.', cena: 'noite|bia:140,190,1.6|lua:300,80,1' },
      { texto: 'A lu-a é bo-ni-ta.', cena: 'noite|lua:200,130,1.8' },
      { texto: 'A Bi-a a-ce-na à lu-a.', cena: 'noite|bia:140,190,1.6|lua:300,80,1|mao:200,110,.5' },
      { texto: 'A Bi-a vai pa-ra a ca-ma.', cena: 'casa|cama:220,205,1.8|bia:110,190,1.5|janela:320,80,.8' },
      { texto: 'Bo-a noi-te, Bi-a!', cena: 'noite|cama:200,205,1.9|zzz:290,100,.7|lua:330,50,.6' },
    ],
    perguntas: ['lua', 'cama', 'casa'],
  },
  {
    id: 'bolo', prateleira: 2, titulo: 'O bo-lo do Tó', cor: '#d81b60',
    capa: 'cozinha|to:140,190,1.6|bolo:280,210,1.1',
    paginas: [
      { texto: 'O Tó faz um bo-lo.', cena: 'cozinha|to:140,190,1.6|bolo:280,210,1' },
      { texto: 'O bo-lo le-va o-vos.', cena: 'cozinha|ovos:200,200,1.5' },
      { texto: 'O bo-lo vai ao for-no.', cena: 'cozinha|forno:200,190,1.8' },
      { texto: 'O bo-lo es-tá pron-to!', cena: 'cozinha|bolo:200,185,1.7|brilho:300,100,.6' },
      { texto: 'O Tó dá bo-lo à Bi-a.', cena: 'cozinha|to:110,190,1.5|bolo:200,215,.7|bia:290,190,1.5,f' },
      { texto: 'Que bo-lo tão bom!', cena: 'cozinha|bia:140,190,1.5|to:260,190,1.5,f|coracao:200,80,.6' },
    ],
    perguntas: ['bolo', 'ovos', 'forno'],
  },

  // ---------- 3. Frases ----------
  {
    id: 'sapo', prateleira: 3, titulo: 'O sa-po sal-ti-tão', cor: '#2e7d32',
    capa: 'lago|sapo:200,150,1.4|folha:200,210,1',
    paginas: [
      { texto: 'O sa-po vi-ve no la-go. E-le gos-ta de sal-tar.', cena: 'lago|sapo:200,180,1.5' },
      { texto: 'Sal-ta pa-ra u-ma pe-dra. Sal-ta pa-ra u-ma fo-lha.', cena: 'lago|pedra:110,215,1|folha:280,225,.9|sapo:280,185,.9' },
      { texto: 'Um pei-xe diz: O-lá, sa-po!', cena: 'lago|peixe:130,220,1|sapo:280,180,1.2,f' },
      { texto: 'O sa-po dá um sal-to mui-to gran-de.', cena: 'ceu|sapo:200,120,1.4|nuvem:80,60,.8|nuvem:330,90,.7' },
      { texto: 'Splash! Ca-iu na á-gua.', cena: 'lago|salpico:200,200,1.6' },
      { texto: 'O pei-xe e o sa-po na-dam jun-tos.', cena: 'lago|peixe:150,225,.9|sapo:260,210,1' },
    ],
    perguntas: ['sapo', 'peixe', 'pedra'],
  },
  {
    id: 'praia', prateleira: 3, titulo: 'A Bo-li-nhas vai à prai-a', cor: '#0288d1',
    capa: 'praia|cadela:140,200,1.3|castelo:290,200,1.2',
    paginas: [
      { texto: 'A Bo-li-nhas é u-ma ca-de-la pe-que-na.', cena: 'campo|cadela:200,190,1.6' },
      { texto: 'Ho-je vai à prai-a com o Tó.', cena: 'praia|to:150,190,1.5|cadela:260,215,1,f' },
      { texto: 'O Tó faz um cas-te-lo de a-rei-a.', cena: 'praia|to:120,190,1.4|castelo:270,200,1.4' },
      { texto: 'A Bo-li-nhas ca-va um bu-ra-co.', cena: 'praia|cadela:170,205,1.3|buraco:280,250,1' },
      { texto: 'U-ma on-da vem e le-va o cas-te-lo!', cena: 'praia|onda:220,200,1.8|castelo:300,225,.7' },
      { texto: 'O Tó ri e faz ou-tro cas-te-lo.', cena: 'praia|to:120,190,1.4|castelo:270,200,1.4|cadela:340,230,.7,f' },
    ],
    perguntas: ['cadela', 'castelo', 'onda'],
  },
  {
    id: 'balao', prateleira: 3, titulo: 'O ba-lão ver-me-lho', cor: '#c62828',
    capa: 'ceu|balao:200,110,1.5|nuvem:80,70,.8|nuvem:320,180,.7',
    paginas: [
      { texto: 'A Bi-a tem um ba-lão ver-me-lho.', cena: 'campo|bia:170,190,1.6|balao:250,80,1' },
      { texto: 'Vem o ven-to e le-va o ba-lão.', cena: 'campo|bia:120,190,1.5|vento:200,110,1|balao:320,60,.8' },
      { texto: 'O ba-lão so-be por ci-ma das ár-vo-res.', cena: 'campo|arvore:110,170,1.5|arvore:260,175,1.3|balao:200,50,.7' },
      { texto: 'Um pás-sa-ro vê o ba-lão e a-ju-da.', cena: 'ceu|balao:150,120,1.2|passaro:290,100,1,f|nuvem:330,220,.7' },
      { texto: 'O pás-sa-ro traz o ba-lão de vol-ta.', cena: 'campo|passaro:230,60,.8|balao:200,110,.9|bia:120,195,1.4' },
      { texto: 'A Bi-a diz: O-bri-ga-da, pás-sa-ro!', cena: 'campo|bia:150,190,1.6|balao:220,85,.9|passaro:300,90,.8,f|coracao:240,40,.4' },
    ],
    perguntas: ['balao', 'passaro', 'arvore'],
  },

  // ---------- 4. Histórias ----------
  {
    id: 'semente', prateleira: 4, titulo: 'A se-men-te', cor: '#f9a825',
    capa: 'campo|girassol:200,140,2.2',
    paginas: [
      { texto: 'O Tó en-con-tra u-ma se-men-te pe-que-ni-na. Põe a se-men-te num va-so com ter-ra.', cena: 'campo|to:130,190,1.6|vaso:270,215,1' },
      { texto: 'To-dos os di-as, o Tó dá á-gua à se-men-te. O sol tam-bém a-ju-da.', cena: 'campo|regador:170,170,1|vaso:250,215,1|sol:340,50,.8' },
      { texto: 'Um di-a, a-pa-re-ce u-ma fo-lhi-nha ver-de. O Tó fi-ca mui-to con-ten-te.', cena: 'campo|to:130,190,1.6|vaso:270,215,1|rebento:270,165,.6' },
      { texto: 'A plan-ta cres-ce, cres-ce e cres-ce. Já é mai-or do que o Tó!', cena: 'campo|to:110,200,1.3|planta:250,130,2.4' },
      { texto: 'No fim, a-pa-re-ce u-ma flor a-ma-re-la e-nor-me. É um gi-ras-sol!', cena: 'campo|girassol:230,130,2.4|to:100,200,1.3' },
    ],
    perguntas: ['vaso', 'sol', 'girassol'],
  },
  {
    id: 'dragao', prateleira: 4, titulo: 'O dra-gão que ti-nha fri-o', cor: '#00897b',
    capa: 'montanha|dragao:200,180,1.8',
    paginas: [
      { texto: 'Nu-ma mon-ta-nha vi-vi-a um dra-gão. E-ra um dra-gão sim-pá-ti-co, mas ti-nha sem-pre fri-o.', cena: 'montanha|dragao:200,190,1.7|frio:300,110,.6' },
      { texto: 'E-le ten-ta-va dei-tar fo-go pe-la bo-ca, mas só sa-í-a fu-mo. Atchim!', cena: 'montanha|dragao:160,190,1.6|fumo:290,120,1' },
      { texto: 'A Bi-a viu o dra-gão a tre-mer. Foi a ca-sa bus-car um ca-che-col.', cena: 'montanha|dragao:250,190,1.5,f|bia:110,195,1.4|cachecol:110,90,.7' },
      { texto: 'Deu o ca-che-col ao dra-gão e fez u-ma so-pa quen-te pa-ra e-le.', cena: 'montanha|dragao:250,190,1.5,f|cachecol:240,175,.7|bia:110,195,1.4|sopa:170,240,.6' },
      { texto: 'O dra-gão fi-cou quen-ti-nho e, de re-pen-te, sa-iu fo-go! A-go-ra a-que-ce a ca-sa da Bi-a no in-ver-no.', cena: 'montanha|dragao:150,190,1.6|fogo:290,130,1|casa:330,220,.8' },
    ],
    perguntas: ['dragao', 'cachecol', 'montanha'],
  },
  {
    id: 'viagem', prateleira: 4, titulo: 'A vi-a-gem à lu-a', cor: '#5e35b1',
    capa: 'espaco|foguetao:200,150,1.8|lua:330,70,.8',
    paginas: [
      { texto: 'O Tó e a Bi-a fa-zem um fo-gue-tão de car-tão. Pin-tam o fo-gue-tão de ver-me-lho e a-zul.', cena: 'campo|to:90,195,1.3|foguetao:200,150,1.8|bia:310,195,1.3,f' },
      { texto: 'Três, dois, um... par-ti-da! O fo-gue-tão so-be a-té ao céu.', cena: 'ceu|foguetao:200,110,1.6|fumo:200,240,1.2' },
      { texto: 'Lá em ci-ma, as es-tre-las bri-lham. A Ter-ra pa-re-ce u-ma bo-la a-zul.', cena: 'espaco|terra:200,160,1.6|estrela:70,60,.4|estrela:330,80,.5|estrela:90,240,.3|estrela:320,240,.4' },
      { texto: 'Na lu-a, e-les sal-tam mui-to al-to, por-que a-li tu-do é le-ve.', cena: 'espacolua|to:140,120,1.3|bia:270,150,1.3,f|terra:350,50,.5' },
      { texto: 'De-pois vol-tam pa-ra ca-sa a tem-po do jan-tar. Que vi-a-gem!', cena: 'cozinha|to:110,190,1.4|sopa:200,215,.8|bia:290,190,1.4,f' },
    ],
    perguntas: ['foguetao', 'estrela', 'terra'],
  },
];

export const livro = (id) => LIVROS.find((l) => l.id === id) || null;
export const livrosDa = (n) => LIVROS.filter((l) => l.prateleira === n);
export const prateleira = (n) => PRATELEIRAS.find((p) => p.n === n);

/** Tira as marcas das sílabas: "O ga-to cor-re." → "O gato corre." */
export const limpo = (texto) => texto.replaceAll('-', '');

/**
 * Parte o texto em palavras para mostrar no ecrã:
 * [{ antes, silabas: ['ga','to'], palavra: 'gato', depois }, ...]
 * "antes"/"depois" guardam a pontuação colada à palavra.
 */
export function palavras(texto) {
  return texto.split(/\s+/).filter(Boolean).map((tok) => {
    const m = tok.match(/^([^\p{L}]*)([\p{L}-]*)(.*)$/u);
    const [, antes, nucleo, depois] = m;
    const silabas = nucleo ? nucleo.split('-').filter(Boolean) : [];
    return { antes, silabas, palavra: silabas.join(''), depois };
  });
}

/** Lê o texto de uma cena: 'campo|gato:200,180,1.5,f' */
export function cena(texto) {
  const [fundo, ...resto] = texto.split('|');
  const coisas = resto.map((c) => {
    const [id, nums] = c.split(':');
    const [x, y, s, f] = nums.split(',');
    return { id, x: Number(x), y: Number(y), s: Number(s), virar: f === 'f' };
  });
  return { fundo, coisas };
}

/** Quanto tempo (ms) a voz demora numa palavra, para a ir acendendo enquanto lê. */
export function tempoPalavra(p, rapidez = 1) {
  const n = Math.max(1, p.silabas.length);
  const pausa = /[.!?]/.test(p.depois) ? 380 : /[,:]/.test(p.depois) ? 220 : 60;
  return Math.round((n * 260 + pausa) / rapidez);
}

export function baralhar(lista, random = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * As 3 perguntas do fim de um livro. Cada uma: a palavra escrita e 3 desenhos,
 * um certo e dois de outros livros (ou do mesmo, mas diferentes).
 */
export function perguntas(idLivro, random = Math.random) {
  const l = livro(idLivro);
  const todas = Object.keys(PALAVRAS);
  return l.perguntas.map((certa) => {
    const outras = baralhar(todas.filter((w) => w !== certa), random).slice(0, 2);
    return { certa, texto: PALAVRAS[certa], opcoes: baralhar([certa, ...outras], random) };
  });
}

/** Estrelas de um livro: 3 sem enganos, 2 com 1 ou 2, 1 com mais. */
export function estrelas(enganos) {
  if (enganos === 0) return 3;
  if (enganos <= 2) return 2;
  return 1;
}

/** Guarda a melhor nota de cada livro: { campo: 3, tico: 2, ... } */
export function guardarNota(notas, id, n) {
  return { ...notas, [id]: Math.max(notas[id] || 0, n) };
}
