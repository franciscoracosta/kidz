// Desenhos dos objetos do "Monta Outra Vez", feitos à mão em SVG (400 x 400).
// `base` é o que fica sempre no sítio; cada peça cai e tem de voltar.
// As peças estão pela ordem em que se desenham (as de cima no fim).
// Peças com o mesmo `grupo` são iguais e trocam de sítio entre si.

const L = 'stroke="#3b2a55" stroke-width="4" stroke-linejoin="round"';
const FONTE = 'font-family="Arial Rounded MT Bold, Nunito, system-ui, sans-serif" font-weight="800"';

function estrela(cx, cy, r) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="#ffe14d" ${L}/>`;
}

// ---------- Boneco de neve ----------
const boneco = {
  id: 'boneco',
  nome: 'Boneco de Neve',
  fala: 'o boneco de neve',
  fim: 'O boneco de neve já tem chapéu, nariz e cachecol!',
  base: `
    <rect x="0" y="362" width="400" height="38" fill="#e3f2fd"/>
    <path d="M115 265 L45 215 M70 233 L52 200 M285 265 L355 215 M330 233 L348 200" stroke="#7a4b2a" stroke-width="8" stroke-linecap="round" fill="none"/>
    <circle cx="200" cy="290" r="95" fill="#fff" ${L}/>
    <circle cx="200" cy="150" r="62" fill="#fff" ${L}/>
    <circle cx="200" cy="250" r="9" fill="#3b2a55"/><circle cx="200" cy="292" r="9" fill="#3b2a55"/><circle cx="200" cy="334" r="9" fill="#3b2a55"/>
    <circle cx="178" cy="136" r="8" fill="#3b2a55"/><circle cx="222" cy="136" r="8" fill="#3b2a55"/>
    <circle cx="178" cy="182" r="4" fill="#3b2a55"/><circle cx="190" cy="188" r="4" fill="#3b2a55"/><circle cx="210" cy="188" r="4" fill="#3b2a55"/><circle cx="222" cy="182" r="4" fill="#3b2a55"/>`,
  pecas: [
    { id: 'cachecol', nome: 'o cachecol', svg: `
      <rect x="220" y="208" width="30" height="70" rx="10" fill="#3f8fd8" ${L}/>
      <path d="M224 250 H246 M224 264 H246" stroke="#fff" stroke-width="5"/>
      <rect x="138" y="198" width="124" height="28" rx="14" fill="#3f8fd8" ${L}/>` },
    { id: 'nariz', nome: 'o nariz de cenoura', svg: `<polygon points="198,152 262,165 198,174" fill="#ff8f1f" ${L}/>` },
    { id: 'chapeu', nome: 'o chapéu', svg: `
      <rect x="156" y="14" width="88" height="72" rx="8" fill="#3b2a55"/>
      <rect x="156" y="62" width="88" height="14" fill="#e53935"/>
      <rect x="128" y="80" width="144" height="18" rx="8" fill="#3b2a55"/>` },
  ],
};

// ---------- Casa ----------
const janelaCasa = (x) => `
  <rect x="${x}" y="218" width="58" height="52" rx="6" fill="#8fd3ff" ${L}/>
  <path d="M${x + 29} 218 V270 M${x} 244 H${x + 58}" stroke="#3b2a55" stroke-width="4"/>`;
const casa = {
  id: 'casa',
  nome: 'Casa',
  fala: 'a casa',
  fim: 'A casa tem outra vez telhado, porta, janelas e chaminé!',
  base: `
    <rect x="0" y="365" width="400" height="35" fill="#9ed36a"/>
    <rect x="80" y="190" width="240" height="178" fill="#ffd27a" ${L}/>`,
  pecas: [
    { id: 'telhado', nome: 'o telhado', svg: `
      <polygon points="56,198 200,78 344,198" fill="#e2553f" ${L}/>
      <path d="M112 160 H288 M142 130 H258" stroke="#b8402e" stroke-width="4"/>` },
    { id: 'chamine', nome: 'a chaminé', svg: `
      <rect x="252" y="96" width="36" height="50" fill="#a0522d" ${L}/>
      <rect x="246" y="86" width="48" height="14" rx="4" fill="#7a3d22" ${L}/>` },
    { id: 'porta', nome: 'a porta', svg: `
      <rect x="170" y="278" width="60" height="90" rx="10" fill="#8d5a3b" ${L}/>
      <circle cx="216" cy="326" r="5" fill="#ffd27a"/>` },
    { id: 'janela1', grupo: 'janela', nome: 'a janela', svg: janelaCasa(100) },
    { id: 'janela2', grupo: 'janela', nome: 'a janela', svg: janelaCasa(242) },
  ],
};

// ---------- Carro ----------
const roda = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3b2a55"/><circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.42)}" fill="#cfd8dc" ${L}/>`;
const carro = {
  id: 'carro',
  nome: 'Carro',
  fala: 'o carro',
  fim: 'O carro já tem rodas e pode andar. Vrum vrum!',
  base: `
    <rect x="0" y="330" width="400" height="70" fill="#9e9e9e"/>
    <path d="M20 368 H80 M130 368 H190 M240 368 H300 M350 368 H400" stroke="#fff" stroke-width="6"/>
    <polygon points="112,205 152,132 272,132 312,205" fill="#e53935" ${L}/>
    <rect x="36" y="200" width="328" height="92" rx="30" fill="#e53935" ${L}/>
    <path d="M202 208 V280 M220 236 H240" stroke="#b71c1c" stroke-width="5" stroke-linecap="round"/>`,
  pecas: [
    { id: 'janelaTras', nome: 'a janela de trás', svg: `<polygon points="128,200 160,144 196,144 196,200" fill="#bfe9ff" ${L}/>` },
    { id: 'janelaFrente', nome: 'a janela da frente', svg: `<polygon points="208,144 264,144 296,200 208,200" fill="#bfe9ff" ${L}/>` },
    { id: 'farol', nome: 'o farol', svg: `<ellipse cx="350" cy="232" rx="14" ry="18" fill="#ffe14d" ${L}/>` },
    { id: 'roda1', grupo: 'roda', nome: 'a roda', svg: roda(112, 292, 40) },
    { id: 'roda2', grupo: 'roda', nome: 'a roda', svg: roda(288, 292, 40) },
  ],
};

// ---------- Robô ----------
const braco = (x) => `<rect x="${x}" y="178" width="36" height="96" rx="16" fill="#90a4ae" ${L}/><circle cx="${x + 18}" cy="282" r="16" fill="#78909c" ${L}/>`;
const perna = (x) => `<rect x="${x}" y="292" width="40" height="70" rx="10" fill="#78909c" ${L}/><rect x="${x - 8}" y="354" width="56" height="22" rx="10" fill="#546e7a" ${L}/>`;
const robo = {
  id: 'robo',
  nome: 'Robô',
  fala: 'o robô',
  fim: 'O robô está montado e diz olá! Bip bip!',
  base: `
    <rect x="0" y="372" width="400" height="28" fill="#d7ccc8"/>
    <rect x="185" y="148" width="30" height="26" fill="#78909c" ${L}/>
    <rect x="132" y="170" width="136" height="124" rx="16" fill="#90a4ae" ${L}/>
    <rect x="160" y="196" width="80" height="46" rx="8" fill="#cfd8dc" ${L}/>
    <circle cx="178" cy="219" r="8" fill="#e53935"/><circle cx="200" cy="219" r="8" fill="#ffe14d"/><circle cx="222" cy="219" r="8" fill="#4cd97b"/>`,
  pecas: [
    { id: 'antena', nome: 'a antena', svg: `<path d="M200 70 V38" stroke="#3b2a55" stroke-width="6"/><circle cx="200" cy="28" r="11" fill="#e53935" ${L}/>` },
    { id: 'cabeca', nome: 'a cabeça', svg: `
      <rect x="142" y="66" width="116" height="88" rx="18" fill="#b0bec5" ${L}/>
      <circle cx="175" cy="102" r="14" fill="#fff" ${L}/><circle cx="225" cy="102" r="14" fill="#fff" ${L}/>
      <circle cx="177" cy="104" r="6" fill="#3b2a55"/><circle cx="227" cy="104" r="6" fill="#3b2a55"/>
      <rect x="172" y="128" width="56" height="12" rx="6" fill="#3b2a55"/>` },
    { id: 'braco1', grupo: 'braco', nome: 'o braço', svg: braco(92) },
    { id: 'braco2', grupo: 'braco', nome: 'o braço', svg: braco(272) },
    { id: 'perna1', grupo: 'perna', nome: 'a perna', svg: perna(150) },
    { id: 'perna2', grupo: 'perna', nome: 'a perna', svg: perna(210) },
  ],
};

// ---------- Relógio ----------
const NOMES_NUM = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
function numero(k) {
  const a = (k * Math.PI) / 6;
  const x = (200 + 118 * Math.sin(a)).toFixed(1);
  const y = (200 - 118 * Math.cos(a)).toFixed(1);
  return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="42" ${FONTE} fill="#3b2a55">${k}</text>`;
}
function tracos() {
  let s = '';
  for (let k = 0; k < 60; k++) {
    const a = (k * Math.PI) / 30;
    const r1 = k % 5 ? 146 : 138;
    s += `<line x1="${(200 + r1 * Math.sin(a)).toFixed(1)}" y1="${(200 - r1 * Math.cos(a)).toFixed(1)}" x2="${(200 + 150 * Math.sin(a)).toFixed(1)}" y2="${(200 - 150 * Math.cos(a)).toFixed(1)}" stroke="#3b2a55" stroke-width="${k % 5 ? 2 : 5}"/>`;
  }
  return s;
}
function relogio({ id, nome, soltos, horas }) {
  const fixos = [];
  for (let k = 1; k <= 12; k++) if (!soltos.includes(k)) fixos.push(numero(k));
  // Ponteiro das horas a apontar para `horas` (3 ou 9).
  const ph = horas === 3 ? 'M186 200 H268' : 'M214 200 H132';
  return {
    id,
    nome,
    fala: 'o relógio',
    fim: `O relógio está montado. São ${NOMES_NUM[horas]} horas!`,
    base: `
      <circle cx="200" cy="200" r="178" fill="#ffb03a" ${L}/>
      <circle cx="200" cy="200" r="154" fill="#fffaf0" ${L}/>
      ${tracos()}
      ${fixos.join('')}`,
    pecas: [
      ...soltos.map((k) => ({ id: `n${k}`, nome: `o número ${NOMES_NUM[k]}`, svg: numero(k) })),
      { id: 'horas', nome: 'o ponteiro pequeno, das horas', svg: `<path d="${ph}" stroke="#3b2a55" stroke-width="15" stroke-linecap="round"/>` },
      { id: 'minutos', nome: 'o ponteiro grande, dos minutos', svg: `<path d="M200 214 V106" stroke="#e53935" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="200" r="12" fill="#3b2a55"/>` },
    ],
  };
}

// ---------- Comboio ----------
const rodaComboio = (cx) => roda(cx, 292, 30);
const comboio = {
  id: 'comboio',
  nome: 'Comboio',
  fala: 'o comboio',
  fim: 'O comboio está pronto para partir. Pouca terra, pouca terra!',
  base: `
    <rect x="0" y="322" width="400" height="10" fill="#8d6e63"/>
    <path d="M20 332 V346 M80 332 V346 M140 332 V346 M200 332 V346 M260 332 V346 M320 332 V346 M380 332 V346" stroke="#8d6e63" stroke-width="10"/>
    <rect x="140" y="176" width="200" height="108" rx="12" fill="#3f8fd8" ${L}/>
    <path d="M140 230 H250" stroke="#ffe14d" stroke-width="8"/>`,
  pecas: [
    { id: 'fumo', nome: 'o fumo', svg: `<circle cx="176" cy="74" r="18" fill="#e0e0e0" ${L}/><circle cx="206" cy="54" r="22" fill="#e0e0e0" ${L}/><circle cx="242" cy="40" r="16" fill="#e0e0e0" ${L}/>` },
    { id: 'chamine', nome: 'a chaminé', svg: `<rect x="168" y="118" width="38" height="60" fill="#5d5d6e" ${L}/><rect x="158" y="104" width="58" height="18" rx="6" fill="#3b2a55"/>` },
    { id: 'cabine', nome: 'a cabine do maquinista', svg: `
      <rect x="250" y="98" width="90" height="82" rx="6" fill="#2f6fb0" ${L}/>
      <rect x="272" y="116" width="46" height="38" rx="6" fill="#bfe9ff" ${L}/>
      <rect x="240" y="86" width="110" height="16" rx="6" fill="#e53935" ${L}/>` },
    { id: 'limpavias', nome: 'o limpa-vias', svg: `<polygon points="142,282 100,318 142,318" fill="#ffb03a" ${L}/>` },
    { id: 'roda1', grupo: 'roda', nome: 'a roda', svg: rodaComboio(180) },
    { id: 'roda2', grupo: 'roda', nome: 'a roda', svg: rodaComboio(246) },
    { id: 'roda3', grupo: 'roda', nome: 'a roda', svg: rodaComboio(310) },
  ],
};

// ---------- Palhaço ----------
const olho = (cx) => `<ellipse cx="${cx}" cy="190" rx="26" ry="30" fill="#fff" ${L}/><circle cx="${cx + 4}" cy="196" r="11" fill="#3b2a55"/>`;
const cabelo = (cx) => `<circle cx="${cx - 12}" cy="150" r="28" fill="#ff8f1f" ${L}/><circle cx="${cx + 8}" cy="176" r="28" fill="#ff8f1f" ${L}/><circle cx="${cx - 8}" cy="204" r="26" fill="#ff8f1f" ${L}/>`;
const palhaco = {
  id: 'palhaco',
  nome: 'Palhaço',
  fala: 'o palhaço',
  fim: 'O palhaço está outra vez a sorrir!',
  base: `
    <circle cx="200" cy="215" r="128" fill="#ffe0bd" ${L}/>
    <circle cx="128" cy="252" r="17" fill="#ffab91"/><circle cx="272" cy="252" r="17" fill="#ffab91"/>`,
  pecas: [
    { id: 'cabelo1', grupo: 'cabelo', nome: 'o cabelo', svg: cabelo(84) },
    { id: 'cabelo2', grupo: 'cabelo', nome: 'o cabelo', svg: cabelo(320) },
    { id: 'chapeu', nome: 'o chapéu', svg: `<polygon points="150,104 200,22 250,104" fill="#7a6cf0" ${L}/><path d="M168 76 H232" stroke="#ffe14d" stroke-width="6"/><circle cx="200" cy="20" r="13" fill="#ffe14d" ${L}/>` },
    { id: 'olho1', grupo: 'olho', nome: 'o olho', svg: olho(155) },
    { id: 'olho2', grupo: 'olho', nome: 'o olho', svg: olho(245) },
    { id: 'boca', nome: 'a boca', svg: `<path d="M140 272 Q200 334 260 272 Q200 300 140 272 Z" fill="#c62828" ${L}/>` },
    { id: 'nariz', nome: 'o nariz', svg: `<circle cx="200" cy="238" r="26" fill="#e53935" ${L}/><circle cx="191" cy="229" r="7" fill="#fff" opacity="0.7"/>` },
    { id: 'laco', nome: 'o laço', svg: `<polygon points="200,352 148,326 148,378" fill="#4cd97b" ${L}/><polygon points="200,352 252,326 252,378" fill="#4cd97b" ${L}/><circle cx="200" cy="352" r="13" fill="#2bb673" ${L}/>` },
  ],
};

// ---------- Foguetão ----------
const foguetao = {
  id: 'foguetao',
  nome: 'Foguetão',
  fala: 'o foguetão',
  fim: 'O foguetão está pronto! Três, dois, um... descolar!',
  base: `
    <rect x="4" y="4" width="392" height="392" rx="28" fill="#1e2a4a"/>
    <circle cx="110" cy="130" r="3" fill="#fff"/><circle cx="300" cy="140" r="3" fill="#fff"/><circle cx="90" cy="300" r="3" fill="#fff"/><circle cx="330" cy="290" r="3" fill="#fff"/>
    <rect x="150" y="110" width="100" height="210" rx="22" fill="#eceff1" ${L}/>
    <rect x="152" y="272" width="96" height="16" fill="#3f8fd8"/>`,
  pecas: [
    { id: 'chama', nome: 'o fogo', svg: `<path d="M166 318 Q200 400 234 318 Z" fill="#ffb03a" ${L}/><path d="M182 320 Q200 366 218 320 Z" fill="#ffe14d"/>` },
    { id: 'asaEsq', nome: 'a asa da esquerda', svg: `<polygon points="150,236 94,320 94,352 150,316" fill="#e53935" ${L}/>` },
    { id: 'asaDir', nome: 'a asa da direita', svg: `<polygon points="250,236 306,320 306,352 250,316" fill="#e53935" ${L}/>` },
    { id: 'ponta', nome: 'a ponta', svg: `<path d="M146 130 Q200 6 254 130 Z" fill="#e53935" ${L}/>` },
    { id: 'janela', nome: 'a janela', svg: `<circle cx="200" cy="182" r="30" fill="#3f8fd8" ${L}/><circle cx="200" cy="182" r="18" fill="#8fd3ff" ${L}/>` },
    { id: 'estrela1', grupo: 'estrela', nome: 'a estrela', svg: estrela(66, 70, 26) },
    { id: 'estrela2', grupo: 'estrela', nome: 'a estrela', svg: estrela(334, 66, 26) },
    { id: 'estrela3', grupo: 'estrela', nome: 'a estrela', svg: estrela(62, 214, 26) },
  ],
};

// ---------- Castelo ----------
const torre = (x) => `<rect x="${x}" y="150" width="72" height="214" fill="#a69cbf" ${L}/>`;
const telhadoTorre = (cx) => `<polygon points="${cx - 46},152 ${cx},70 ${cx + 46},152" fill="#5c6bc0" ${L}/>`;
const janelaCastelo = (x, y) => `<path d="M${x} ${y + 36} V${y + 12} A12 12 0 0 1 ${x + 24} ${y + 12} V${y + 36} Z" fill="#3b2a55"/>`;
const castelo = {
  id: 'castelo',
  nome: 'Castelo',
  fala: 'o castelo',
  fim: 'O castelo está montado. Viva o rei e a rainha!',
  base: `
    <rect x="0" y="360" width="400" height="40" fill="#9ed36a"/>
    ${[114, 150, 186, 222, 258].map((x) => `<rect x="${x}" y="176" width="24" height="24" fill="#b8b0cc" ${L}/>`).join('')}
    <rect x="110" y="196" width="180" height="168" fill="#b8b0cc" ${L}/>`,
  pecas: [
    { id: 'torre1', grupo: 'torre', nome: 'a torre', svg: torre(46) },
    { id: 'torre2', grupo: 'torre', nome: 'a torre', svg: torre(282) },
    { id: 'telhado1', grupo: 'telhado', nome: 'o telhado da torre', svg: telhadoTorre(82) },
    { id: 'telhado2', grupo: 'telhado', nome: 'o telhado da torre', svg: telhadoTorre(318) },
    { id: 'bandeira', nome: 'a bandeira', svg: `<path d="M318 74 V22" stroke="#3b2a55" stroke-width="5"/><polygon points="318,22 362,35 318,48" fill="#e53935" ${L}/>` },
    { id: 'porta', nome: 'a porta', svg: `<path d="M168 364 V306 A32 32 0 0 1 232 306 V364 Z" fill="#6d4c3d" ${L}/>` },
    { id: 'janela1', grupo: 'janela', nome: 'a janela', svg: janelaCastelo(148, 226) },
    { id: 'janela2', grupo: 'janela', nome: 'a janela', svg: janelaCastelo(228, 226) },
    { id: 'janela3', grupo: 'janela', nome: 'a janela', svg: janelaCastelo(70, 196) },
    { id: 'janela4', grupo: 'janela', nome: 'a janela', svg: janelaCastelo(306, 196) },
  ],
};

export const OBJETOS = {
  boneco,
  casa,
  carro,
  robo,
  relogioFacil: relogio({ id: 'relogioFacil', nome: 'Relógio', soltos: [12, 3, 6, 9], horas: 3 }),
  comboio,
  palhaco,
  foguetao,
  castelo,
  relogio: relogio({ id: 'relogio', nome: 'Relógio Inteiro', soltos: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], horas: 9 }),
};

/**
 * Os níveis, do mais fácil ao mais difícil. `guia` diz como se vê o sítio das peças:
 * 'contorno' (tracejado bem visível), 'sombra' (só a sombra) ou 'clara' (sombra muito leve).
 */
export const NIVEIS = [
  { objeto: 'boneco', guia: 'contorno' },
  { objeto: 'casa', guia: 'contorno' },
  { objeto: 'carro', guia: 'contorno' },
  { objeto: 'robo', guia: 'contorno' },
  { objeto: 'relogioFacil', guia: 'contorno' },
  { objeto: 'comboio', guia: 'sombra' },
  { objeto: 'palhaco', guia: 'sombra' },
  { objeto: 'foguetao', guia: 'sombra' },
  { objeto: 'castelo', guia: 'sombra' },
  { objeto: 'relogio', guia: 'clara' },
];

/** O SVG completo de um objeto (para a fotografia do menu). */
export function svgInteiro(obj) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${obj.base}${obj.pecas.map((p) => p.svg).join('')}</svg>`;
}
