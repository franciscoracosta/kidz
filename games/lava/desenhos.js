// Desenhos do jogo em SVG, feitos à mão (sem imagens da internet).
// A Pipoca é uma personagem original deste jogo.

export const PIPOCA = `
<svg viewBox="0 0 100 110" aria-hidden="true">
  <ellipse cx="50" cy="104" rx="26" ry="5" fill="rgba(0,0,0,.25)"/>
  <path d="M50 6c-4 6-12 6-12 0" stroke="#e8590c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M50 6c4 6 12 6 12 0" stroke="#e8590c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="36" cy="98" rx="11" ry="7" fill="#e8590c"/>
  <ellipse cx="64" cy="98" rx="11" ry="7" fill="#e8590c"/>
  <circle cx="50" cy="56" r="40" fill="#ffd43b" stroke="#f08c00" stroke-width="4"/>
  <ellipse cx="50" cy="70" rx="24" ry="17" fill="#fff3bf"/>
  <circle cx="36" cy="48" r="10" fill="#fff"/><circle cx="64" cy="48" r="10" fill="#fff"/>
  <circle class="lv-olho" cx="38" cy="50" r="5.5" fill="#212529"/><circle class="lv-olho" cx="66" cy="50" r="5.5" fill="#212529"/>
  <circle cx="40" cy="47" r="2" fill="#fff"/><circle cx="68" cy="47" r="2" fill="#fff"/>
  <circle cx="24" cy="64" r="6" fill="#ffa8a8" opacity=".8"/><circle cx="76" cy="64" r="6" fill="#ffa8a8" opacity=".8"/>
  <path class="lv-boca" d="M40 66q10 10 20 0" stroke="#212529" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M12 52q-8 4-6 14M88 52q8 4 6 14" stroke="#f08c00" stroke-width="6" fill="none" stroke-linecap="round"/>
</svg>`;

const CORES_ALMOFADA = [
  ['#74c0fc', '#339af0'], ['#b197fc', '#845ef7'], ['#8ce99a', '#40c057'],
  ['#ffa8a8', '#fa5252'], ['#ffc078', '#fd7e14'], ['#63e6be', '#12b886'],
];

export function almofada(r, c) {
  const [claro, escuro] = CORES_ALMOFADA[(r * 3 + c * 5) % CORES_ALMOFADA.length];
  return `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M14 18q36-10 72 0q10 32 0 64q-36 10-72 0q-10-32 0-64z" fill="${escuro}"/>
  <path d="M16 16q34-9 68 0q9 30 0 60q-34 9-68 0q-9-30 0-60z" fill="${claro}"/>
  <path d="M24 26q26-6 52 0q6 22 0 44q-26 6-52 0q-6-22 0-44z" fill="none" stroke="${escuro}" stroke-width="2.5" stroke-dasharray="5 5"/>
  <circle cx="50" cy="47" r="5" fill="${escuro}"/>
</svg>`;
}

export const CAIXA = `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="12" y="20" width="76" height="66" rx="4" fill="#c08552"/>
  <rect x="12" y="14" width="76" height="20" rx="3" fill="#d9a066"/>
  <rect x="43" y="14" width="14" height="72" fill="#f1d3a1"/>
  <path d="M22 50h14M22 58h10M64 50h14M68 58h10" stroke="#8d5a2b" stroke-width="3" stroke-linecap="round"/>
  <path d="M12 34h76" stroke="#8d5a2b" stroke-width="2"/>
</svg>`;

export const PEDRA = `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M16 62q-4-26 18-38q20-12 40-2q16 8 14 30q2 22-22 30q-30 8-46-6q-4-6-4-14z" fill="#868e96"/>
  <path d="M22 56q-2-20 16-30q18-9 34-2q12 6 10 22q-4 4-14 6q-24 6-46 4z" fill="#adb5bd"/>
  <path d="M38 36q8-4 16-2" stroke="#e9ecef" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="64" cy="66" r="3" fill="#495057"/><circle cx="34" cy="70" r="2.5" fill="#495057"/>
</svg>`;

export const SOFA = `
<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="16" y="22" width="68" height="36" rx="12" fill="#9c36b5"/>
  <rect x="20" y="48" width="60" height="22" rx="7" fill="#cc5de8"/>
  <rect x="6" y="40" width="18" height="36" rx="8" fill="#862e9c"/>
  <rect x="76" y="40" width="18" height="36" rx="8" fill="#862e9c"/>
  <rect x="14" y="74" width="8" height="10" rx="2" fill="#5f3dc4"/><rect x="78" y="74" width="8" height="10" rx="2" fill="#5f3dc4"/>
  <path d="M50 4l4.5 9 10 1.5-7.2 7 1.7 10-9-4.7-9 4.7 1.7-10-7.2-7 10-1.5z" fill="#ffd43b" stroke="#f08c00" stroke-width="2"/>
</svg>`;
