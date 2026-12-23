// Desenhos de "As Escondidas" em SVG, feitos à mão (sem imagens da internet).
// O Tó e a Bia são personagens originais deste jogo.
// Cada móvel usa um viewBox do tamanho dele em MOVEIS (logic.js).

const PELE = '#ffd8a8';

function menino({ camisola, calcas, cabelo, totos }) {
  return `
<svg viewBox="0 0 100 150" aria-hidden="true">
  <rect x="33" y="110" width="13" height="32" rx="5" fill="${calcas}"/>
  <rect x="54" y="110" width="13" height="32" rx="5" fill="${calcas}"/>
  <ellipse cx="38" cy="144" rx="11" ry="6" fill="#343a40"/>
  <ellipse cx="62" cy="144" rx="11" ry="6" fill="#343a40"/>
  <path d="M30 80 L14 104 M70 80 L86 104" stroke="${camisola}" stroke-width="11" stroke-linecap="round"/>
  <circle cx="13" cy="106" r="7" fill="${PELE}"/><circle cx="87" cy="106" r="7" fill="${PELE}"/>
  <rect x="24" y="68" width="52" height="52" rx="16" fill="${camisola}"/>
  ${totos ? `<circle cx="20" cy="40" r="11" fill="${cabelo}"/><circle cx="80" cy="40" r="11" fill="${cabelo}"/>` : ''}
  <circle cx="50" cy="42" r="28" fill="${PELE}"/>
  <path d="M22 42q0-32 28-32q28 0 28 32q-8-16-28-16q-20 0-28 16z" fill="${cabelo}"/>
  <circle cx="40" cy="44" r="4.5" fill="#212529"/><circle cx="60" cy="44" r="4.5" fill="#212529"/>
  <circle cx="41.5" cy="42.5" r="1.5" fill="#fff"/><circle cx="61.5" cy="42.5" r="1.5" fill="#fff"/>
  <circle cx="32" cy="54" r="5" fill="#ffa8a8" opacity=".8"/><circle cx="68" cy="54" r="5" fill="#ffa8a8" opacity=".8"/>
  <path d="M41 56q9 8 18 0" stroke="#212529" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;
}

export const PERSONAGEM = {
  to: menino({ camisola: '#e03131', calcas: '#1971c2', cabelo: '#6b3e1d' }),
  bia: menino({ camisola: '#ae3ec9', calcas: '#2b8a3e', cabelo: '#f08c00', totos: true }),
};

export const MOVEL = {
  planta: `
<svg viewBox="0 0 110 220" aria-hidden="true">
  <ellipse cx="55" cy="70" rx="26" ry="62" fill="#2f9e44"/>
  <ellipse cx="28" cy="100" rx="22" ry="50" transform="rotate(-30 28 100)" fill="#40c057"/>
  <ellipse cx="82" cy="100" rx="22" ry="50" transform="rotate(30 82 100)" fill="#40c057"/>
  <ellipse cx="55" cy="128" rx="44" ry="30" fill="#37b24d"/>
  <path d="M18 150h74l-9 68h-56z" fill="#d9480f"/>
  <rect x="12" y="146" width="86" height="14" rx="5" fill="#e8590c"/>
</svg>`,
  sofa: `
<svg viewBox="0 0 300 150" aria-hidden="true">
  <rect x="25" y="130" width="14" height="20" fill="#8d5524"/><rect x="261" y="130" width="14" height="20" fill="#8d5524"/>
  <rect x="14" y="0" width="272" height="96" rx="32" fill="#4dabf7"/>
  <path d="M150 12v70" stroke="#339af0" stroke-width="4"/>
  <rect x="30" y="72" width="240" height="60" rx="18" fill="#339af0"/>
  <path d="M150 76v52" stroke="#1c7ed6" stroke-width="4"/>
  <rect x="0" y="44" width="48" height="94" rx="20" fill="#1c7ed6"/>
  <rect x="252" y="44" width="48" height="94" rx="20" fill="#1c7ed6"/>
</svg>`,
  caixa: `
<svg viewBox="0 0 120 110" aria-hidden="true">
  <polygon points="0,22 14,0 58,0 60,22" fill="#e0b88a" stroke="#a47148" stroke-width="3"/>
  <polygon points="60,22 62,0 106,0 120,22" fill="#e0b88a" stroke="#a47148" stroke-width="3"/>
  <rect x="2" y="22" width="116" height="86" fill="#d4a373" stroke="#a47148" stroke-width="4"/>
  <rect x="50" y="22" width="20" height="86" fill="#e9c89b" opacity=".7"/>
  <path d="M20 60l10 10 18-22" stroke="#a47148" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`,
  cortina: `
<svg viewBox="0 0 120 360" aria-hidden="true">
  <rect x="0" y="0" width="120" height="10" rx="5" fill="#868e96"/>
  <path d="M4 8h112v352q-14-10-28 0q-14-10-28 0q-14-10-28 0q-14-10-28 0z" fill="#f783ac"/>
  <path d="M32 12v338M60 12v338M88 12v338" stroke="#e64980" stroke-width="4" opacity=".6"/>
  <circle cx="30" cy="80" r="6" fill="#fff" opacity=".7"/><circle cx="86" cy="150" r="6" fill="#fff" opacity=".7"/>
  <circle cx="44" cy="230" r="6" fill="#fff" opacity=".7"/><circle cx="74" cy="300" r="6" fill="#fff" opacity=".7"/>
</svg>`,
  poltrona: `
<svg viewBox="0 0 160 160" aria-hidden="true">
  <rect x="22" y="140" width="12" height="20" fill="#8d5524"/><rect x="126" y="140" width="12" height="20" fill="#8d5524"/>
  <rect x="16" y="0" width="128" height="112" rx="38" fill="#9775fa"/>
  <rect x="22" y="84" width="116" height="58" rx="18" fill="#845ef7"/>
  <rect x="0" y="56" width="36" height="88" rx="16" fill="#7048e8"/>
  <rect x="124" y="56" width="36" height="88" rx="16" fill="#7048e8"/>
</svg>`,
  mesa: `
<svg viewBox="0 0 200 140" aria-hidden="true">
  <rect x="0" y="0" width="200" height="16" rx="6" fill="#a0522d"/>
  <path d="M4 12h192l4 124q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-24 0q-12 6-12 0z" fill="#fff4e6"/>
  <path d="M28 14v120M68 14v120M108 14v120M148 14v120M188 14v118" stroke="#fa5252" stroke-width="10" opacity=".75"/>
  <path d="M4 40h196M4 80h196M4 118h196" stroke="#fa5252" stroke-width="10" opacity=".45"/>
</svg>`,
  cama: `
<svg viewBox="0 0 300 150" aria-hidden="true">
  <rect x="0" y="0" width="34" height="150" rx="10" fill="#8d5524"/>
  <rect x="274" y="44" width="26" height="106" rx="8" fill="#8d5524"/>
  <rect x="20" y="46" width="268" height="104" rx="14" fill="#74c0fc"/>
  <ellipse cx="78" cy="52" rx="42" ry="18" fill="#fff"/>
  <path d="M130 46v104" stroke="#4dabf7" stroke-width="6"/>
  <circle cx="190" cy="90" r="9" fill="#ffd43b"/><circle cx="240" cy="120" r="9" fill="#ffd43b"/><circle cx="170" cy="130" r="7" fill="#ffd43b"/>
</svg>`,
  bau: `
<svg viewBox="0 0 130 100" aria-hidden="true">
  <rect x="2" y="26" width="126" height="74" rx="10" fill="#e8590c"/>
  <path d="M2 34q0-32 63-32q63 0 63 32z" fill="#d9480f"/>
  <rect x="24" y="4" width="12" height="96" fill="#ffd43b"/><rect x="94" y="4" width="12" height="96" fill="#ffd43b"/>
  <rect x="56" y="30" width="18" height="20" rx="4" fill="#ffd43b"/>
  <text x="65" y="84" font-size="26" text-anchor="middle">⭐</text>
</svg>`,
  armario: `
<svg viewBox="0 0 170 310" aria-hidden="true">
  <rect x="10" y="296" width="16" height="14" fill="#7f4f24"/><rect x="144" y="296" width="16" height="14" fill="#7f4f24"/>
  <rect x="0" y="0" width="170" height="300" rx="10" fill="#b5835a"/>
  <rect x="10" y="12" width="72" height="276" rx="6" fill="#c69c6d"/>
  <rect x="88" y="12" width="72" height="276" rx="6" fill="#c69c6d"/>
  <circle cx="74" cy="150" r="6" fill="#ffd43b"/><circle cx="96" cy="150" r="6" fill="#ffd43b"/>
</svg>`,
  banheira: `
<svg viewBox="0 0 250 150" aria-hidden="true">
  <rect x="34" y="128" width="16" height="22" rx="6" fill="#adb5bd"/><rect x="200" y="128" width="16" height="22" rx="6" fill="#adb5bd"/>
  <path d="M2 34h246v40q0 64-62 64h-122q-62 0-62-64z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="4"/>
  <circle cx="30" cy="28" r="14" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
  <circle cx="58" cy="22" r="16" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
  <circle cx="196" cy="24" r="15" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
  <circle cx="224" cy="28" r="13" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
  <circle cx="90" cy="30" r="10" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
  <circle cx="164" cy="30" r="10" fill="#fff" stroke="#a5d8ff" stroke-width="3"/>
</svg>`,
  cesto: `
<svg viewBox="0 0 120 140" aria-hidden="true">
  <path d="M22 26q10-22 28-6l-6 14z" fill="#ff8787"/>
  <path d="M70 24q20-18 30 4l-16 8z" fill="#69db7c"/>
  <path d="M4 24h112l-10 116h-92z" fill="#e9c46a"/>
  <path d="M8 50h104M10 76h100M12 102h96M14 126h92" stroke="#c99a3a" stroke-width="5"/>
  <path d="M40 24v116M80 24v116" stroke="#c99a3a" stroke-width="5"/>
  <rect x="0" y="20" width="120" height="12" rx="6" fill="#d4a017"/>
</svg>`,
  arvore: `
<svg viewBox="0 0 260 420" aria-hidden="true">
  <path d="M100 420v-240h60v240z" fill="#8d5524"/>
  <path d="M118 260q6 20 0 40M140 330q-6 20 0 40" stroke="#6f4518" stroke-width="5" fill="none"/>
  <circle cx="64" cy="168" r="62" fill="#2f9e44"/>
  <circle cx="196" cy="168" r="62" fill="#2f9e44"/>
  <circle cx="130" cy="112" r="108" fill="#40c057"/>
  <circle cx="90" cy="90" r="10" fill="#fa5252"/><circle cx="170" cy="130" r="10" fill="#fa5252"/><circle cx="130" cy="60" r="10" fill="#fa5252"/>
</svg>`,
  arbusto: `
<svg viewBox="0 0 220 150" aria-hidden="true">
  <circle cx="50" cy="96" r="50" fill="#2b8a3e"/>
  <circle cx="170" cy="96" r="50" fill="#2b8a3e"/>
  <circle cx="110" cy="70" r="66" fill="#37b24d"/>
  <rect x="10" y="100" width="200" height="50" rx="20" fill="#2f9e44"/>
  <circle cx="70" cy="50" r="7" fill="#fff"/><circle cx="150" cy="60" r="7" fill="#ffd43b"/>
  <circle cx="110" cy="110" r="7" fill="#f783ac"/><circle cx="40" cy="120" r="7" fill="#ffd43b"/><circle cx="180" cy="120" r="7" fill="#fff"/>
</svg>`,
  casinha: `
<svg viewBox="0 0 240 240" aria-hidden="true">
  <path fill-rule="evenodd" d="M20 92h200v148h-200z M82 128h76v66h-76z" fill="#ffc9c9"/>
  <rect x="82" y="128" width="76" height="66" fill="none" stroke="#fff" stroke-width="8"/>
  <polygon points="0,104 120,4 240,104" fill="#e03131"/>
  <rect x="34" y="200" width="36" height="40" rx="4" fill="#c92a2a"/>
  <circle cx="200" cy="216" r="6" fill="#ffd43b"/>
</svg>`,
  casota: `
<svg viewBox="0 0 180 170" aria-hidden="true">
  <path fill-rule="evenodd" d="M16 62h148v108h-148z M55 170v-60a35 35 0 0 1 70 0v60z" fill="#ffa94d"/>
  <polygon points="2,70 90,2 178,70" fill="#1971c2"/>
  <rect x="62" y="40" width="56" height="18" rx="6" fill="#fff"/>
  <text x="90" y="54" font-size="15" text-anchor="middle">🦴</text>
</svg>`,
};

/** Paredes, chão, céu e relva de cada bloco (viewBox do tamanho do bloco). */
export const FUNDO = {
  sala: `
<svg viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
  <rect width="1200" height="470" fill="#fff3bf"/>
  <path d="M0 60h1200M0 140h1200M0 220h1200M0 300h1200M0 380h1200" stroke="#ffec99" stroke-width="18"/>
  <rect y="470" width="1200" height="130" fill="#c08552"/>
  <path d="M0 520h1200M0 565h1200M200 470v50M520 520v45M840 470v50M1060 520v45M360 565v35M700 565v35" stroke="#a0673a" stroke-width="5"/>
  <rect x="520" y="90" width="240" height="250" rx="8" fill="#fff" />
  <rect x="534" y="104" width="212" height="222" fill="#a5d8ff"/>
  <circle cx="590" cy="160" r="30" fill="#ffd43b"/>
  <path d="M640 104v222M534 215h212" stroke="#fff" stroke-width="12"/>
  <rect x="200" y="110" width="150" height="110" rx="6" fill="#e8590c"/>
  <rect x="212" y="122" width="126" height="86" fill="#d3f9d8"/>
  <path d="M220 200l40-50 30 34 20-20 26 36z" fill="#40c057"/>
  <rect x="900" y="120" width="12" height="100" fill="#495057"/>
  <path d="M870 120h72l-14-46h-44z" fill="#ffd43b"/>
</svg>`,
  cima: `
<svg viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
  <rect width="700" height="400" fill="#d0ebff"/>
  <rect x="700" width="500" height="400" fill="#e6fcf5"/>
  <path d="M700 80h500M700 160h500M700 240h500M700 320h500M800 0v400M900 0v400M1000 0v400M1100 0v400" stroke="#c3fae8" stroke-width="5"/>
  <rect x="694" width="14" height="400" fill="#868e96"/>
  <rect y="400" width="1200" height="20" fill="#a0522d"/>
  <rect y="0" width="1200" height="10" fill="#868e96"/>
  <text x="120" y="110" font-size="40">⭐</text><text x="250" y="80" font-size="34">🌙</text><text x="380" y="130" font-size="30">⭐</text>
  <rect x="1040" y="60" width="110" height="140" rx="50" fill="#99e9f2" stroke="#adb5bd" stroke-width="8"/>
  <rect x="760" y="70" width="60" height="16" rx="8" fill="#adb5bd"/>
  <rect x="770" y="86" width="40" height="80" rx="6" fill="#ffa8a8"/>
</svg>`,
  jardimAlto: `
<svg viewBox="0 0 600 1020" preserveAspectRatio="none" aria-hidden="true">
  <rect width="600" height="1020" fill="#a5d8ff"/>
  <circle cx="500" cy="70" r="44" fill="#ffd43b"/>
  <ellipse cx="180" cy="70" rx="60" ry="22" fill="#fff"/><ellipse cx="230" cy="60" rx="40" ry="20" fill="#fff"/>
  <rect y="440" width="600" height="580" fill="#8ce99a"/>
  <path d="M0 440q150-40 300 0t300 0v20h-600z" fill="#69db7c"/>
  <path d="M30 600l6-16 6 16M200 640l6-16 6 16M420 600l6-16 6 16M300 720l6-16 6 16M90 920l6-16 6 16M500 940l6-16 6 16" stroke="#2f9e44" stroke-width="4" fill="none"/>
  <circle cx="250" cy="980" r="8" fill="#f783ac"/><circle cx="560" cy="700" r="8" fill="#ffd43b"/><circle cx="320" cy="560" r="8" fill="#fff"/>
</svg>`,
  jardimLargo: `
<svg viewBox="0 0 1200 480" preserveAspectRatio="none" aria-hidden="true">
  <rect width="1200" height="480" fill="#a5d8ff"/>
  <circle cx="1100" cy="70" r="44" fill="#ffd43b"/>
  <ellipse cx="520" cy="70" rx="60" ry="22" fill="#fff"/><ellipse cx="570" cy="60" rx="40" ry="20" fill="#fff"/>
  <rect y="330" width="1200" height="150" fill="#8ce99a"/>
  <path d="M0 330q300-40 600 0t600 0v20h-1200z" fill="#69db7c"/>
  <path d="M320 440l6-16 6 16M600 420l6-16 6 16M900 450l6-16 6 16M1160 420l6-16 6 16" stroke="#2f9e44" stroke-width="4" fill="none"/>
  <circle cx="580" cy="460" r="8" fill="#f783ac"/><circle cx="1180" cy="460" r="8" fill="#ffd43b"/>
</svg>`,
};
