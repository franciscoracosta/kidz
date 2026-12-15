// Regras dos Robôs Lutadores. Sem DOM: pode ser testado em Node.
//
// A luta corre no tempo (milissegundos). Cada robô pode:
//   - dar um soco: prepara o braço (aviso), e depois bate;
//   - pôr o escudo: se o soco chegar com o escudo posto, não tira parafusos
//     e quem bateu fica tonto um bocadinho;
//   - dar o super soco quando a energia ⚡ está cheia: bate com muita força
//     e, mesmo contra o escudo, ainda tira 1 parafuso.
// A vida de cada robô são parafusos. Quando acabam, o robô desmonta-se.

export const ENERGIA_MAX = 5;
export const VIDA_JOGADOR = 12;

export const GOLPES = {
  soco: { preparar: 300, dano: 1, contraEscudo: 0, descanso: 200, parafusos: 2 },
  super: { preparar: 650, dano: 3, contraEscudo: 1, descanso: 500, parafusos: 6 },
};
export const ESCUDO_MS = 800;
export const ESCUDO_DESCANSO = 1300;
export const TONTO_MS = 700;
export const LEVOU_MS = 260;

export const CORES = [
  { id: 'vermelho', nome: 'vermelho', cor: '#e53935' },
  { id: 'azul', nome: 'azul', cor: '#1e88e5' },
  { id: 'verde', nome: 'verde', cor: '#43a047' },
  { id: 'laranja', nome: 'cor de laranja', cor: '#fb8c00' },
  { id: 'roxo', nome: 'roxo', cor: '#8e24aa' },
  { id: 'amarelo', nome: 'amarelo', cor: '#fdd835' },
];
export const BRACOS = [
  { id: 'luva', nome: 'luva de boxe' },
  { id: 'martelo', nome: 'martelo' },
  { id: 'garra', nome: 'garra' },
  { id: 'broca', nome: 'broca' },
];
export const CABECAS = [
  { id: 'quadrada', nome: 'cabeça quadrada' },
  { id: 'redonda', nome: 'cabeça redonda' },
  { id: 'antenas', nome: 'cabeça com antenas' },
];

export const ROBO_INICIAL = { cor: 'vermelho', braco: 'luva', cabeca: 'quadrada' };

// Robôs adversários, do mais fraquinho ao mais forte. Os primeiros ensinam um botão de cada vez.
//   vida: parafusos; botoes: os botões que aparecem; ensina: botão que a voz ensina com o jogo parado;
//   reacao: ms que o iPad demora a ver um soco a vir; escudo: probabilidade de o pôr quando o vê a tempo;
//   ritmo: ms entre socos do iPad (null = não bate); lento: quanto mais devagar o iPad prepara o soco;
//   apanha: ms até o iPad apanhar os seus parafusos do chão (null = nunca).
const TODOS = ['escudo', 'soco', 'super'];
export const ADVERSARIOS = [
  { nome: 'Ferrugento', robo: { cor: 'laranja', braco: 'garra', cabeca: 'redonda' }, vida: 5, botoes: ['soco'], ensina: 'soco', reacao: Infinity, escudo: 0, ritmo: null, lento: 1, apanha: null },
  { nome: 'Porquinha', robo: { cor: 'roxo', braco: 'luva', cabeca: 'antenas' }, vida: 6, botoes: ['escudo', 'soco'], ensina: 'escudo', reacao: Infinity, escudo: 0, ritmo: 3200, lento: 2.6, apanha: null },
  { nome: 'Martelão', robo: { cor: 'verde', braco: 'martelo', cabeca: 'quadrada' }, vida: 8, botoes: TODOS, ensina: 'super', reacao: Infinity, escudo: 0, ritmo: 2800, lento: 2.2, apanha: null },
  { nome: 'Faísca', robo: { cor: 'amarelo', braco: 'broca', cabeca: 'antenas' }, vida: 10, botoes: TODOS, ensina: null, reacao: 270, escudo: 0.3, ritmo: 2200, lento: 1.7, apanha: null },
  { nome: 'Titânio', robo: { cor: 'azul', braco: 'martelo', cabeca: 'redonda' }, vida: 12, botoes: TODOS, ensina: null, reacao: 230, escudo: 0.45, ritmo: 1700, lento: 1.4, apanha: 2600 },
  { nome: 'Rei dos Parafusos', robo: { cor: 'vermelho', braco: 'broca', cabeca: 'quadrada' }, vida: 14, botoes: TODOS, ensina: null, reacao: 200, escudo: 0.55, ritmo: 1300, lento: 1.2, apanha: 2000 },
];

export function corDe(id) {
  return (CORES.find((c) => c.id === id) || CORES[0]).cor;
}

/** Garante que um robô guardado só tem peças que existem. */
export function roboValido(r) {
  const ok = (lista, v, def) => (lista.some((x) => x.id === v) ? v : def);
  return {
    cor: ok(CORES, r?.cor, ROBO_INICIAL.cor),
    braco: ok(BRACOS, r?.braco, ROBO_INICIAL.braco),
    cabeca: ok(CABECAS, r?.cabeca, ROBO_INICIAL.cabeca),
  };
}

function novoRobo(vida, lento = 1) {
  return {
    vida, vidaMax: vida, energia: 0, lento,
    acao: 'parado', // parado | prepara | escudo | tonto | levou | ko
    golpe: null, ate: 0, inicio: 0,
    descansoAte: 0, escudoPronto: 0,
  };
}

/**
 * Começa uma luta. `vidas` = [vida do robô 0, vida do robô 1];
 * `lentos` = quantas vezes mais devagar cada robô prepara os golpes (1 = normal).
 */
export function novaLuta(vidas = [VIDA_JOGADOR, VIDA_JOGADOR], lentos = [1, 1]) {
  return { robos: vidas.map((v, i) => novoRobo(v, lentos[i])), acabou: false, vencedor: -1 };
}

export function podeBater(luta, i, golpe, agora) {
  const r = luta.robos[i];
  if (luta.acabou || r.acao !== 'parado' || agora < r.descansoAte) return false;
  if (golpe === 'super' && r.energia < ENERGIA_MAX) return false;
  return golpe in GOLPES;
}

/** O robô i começa um soco (ou super soco). Devolve true se começou. */
export function bater(luta, i, golpe, agora) {
  if (!podeBater(luta, i, golpe, agora)) return false;
  const r = luta.robos[i];
  r.acao = 'prepara';
  r.golpe = golpe;
  r.inicio = agora;
  r.ate = agora + GOLPES[golpe].preparar * r.lento;
  if (golpe === 'super') r.energia = 0;
  return true;
}

export function podeDefender(luta, i, agora) {
  const r = luta.robos[i];
  return !luta.acabou && r.acao === 'parado' && agora >= r.escudoPronto;
}

/** O robô i põe o escudo. Devolve true se pôs. */
export function defender(luta, i, agora) {
  if (!podeDefender(luta, i, agora)) return false;
  const r = luta.robos[i];
  r.acao = 'escudo';
  r.ate = agora + ESCUDO_MS;
  r.escudoPronto = agora + ESCUDO_MS + ESCUDO_DESCANSO;
  return true;
}

/** Um parafuso apanhado do chão dá 1 de energia. */
export function apanharParafuso(luta, i) {
  const r = luta.robos[i];
  r.energia = Math.min(ENERGIA_MAX, r.energia + 1);
  return r.energia;
}

/**
 * Faz andar o tempo até `agora`. Devolve a lista do que aconteceu:
 *   { tipo: 'golpe', de, golpe, dano, parafusos }
 *   { tipo: 'defendido', de, golpe, dano, parafusos }
 *   { tipo: 'ko', vencedor }
 */
export function passo(luta, agora) {
  const eventos = [];
  if (luta.acabou) return eventos;
  // Quem começou primeiro bate primeiro.
  const ordem = [0, 1].sort((a, b) => luta.robos[a].ate - luta.robos[b].ate);
  for (const i of ordem) {
    const r = luta.robos[i];
    if (r.acao === 'prepara' && agora >= r.ate) {
      const alvo = luta.robos[1 - i];
      const g = GOLPES[r.golpe];
      r.acao = 'parado';
      r.descansoAte = agora + g.descanso;
      const defendido = alvo.acao === 'escudo';
      const dano = defendido ? g.contraEscudo : g.dano;
      alvo.vida = Math.max(0, alvo.vida - dano);
      const ev = { tipo: defendido ? 'defendido' : 'golpe', de: i, golpe: r.golpe, dano, parafusos: dano ? g.parafusos : 0 };
      if (defendido) {
        if (r.golpe === 'soco') { r.acao = 'tonto'; r.ate = agora + TONTO_MS; }
      } else {
        r.energia = Math.min(ENERGIA_MAX, r.energia + 1);
        // Levar um soco interrompe o que o outro estava a preparar.
        alvo.acao = 'levou';
        alvo.golpe = null;
        alvo.ate = agora + LEVOU_MS;
      }
      r.golpe = r.acao === 'parado' ? null : r.golpe;
      eventos.push(ev);
      if (alvo.vida <= 0) {
        alvo.acao = 'ko';
        luta.acabou = true;
        luta.vencedor = i;
        eventos.push({ tipo: 'ko', vencedor: i });
        return eventos;
      }
    } else if ((r.acao === 'escudo' || r.acao === 'tonto' || r.acao === 'levou') && agora >= r.ate) {
      r.acao = 'parado';
    }
  }
  return eventos;
}

/**
 * O que o iPad (robô `i`) faz agora: 'escudo', 'super', 'soco' ou null.
 * `mem` guarda a memória do iPad entre chamadas ({ proximoSoco, visto }).
 */
export function decidirIpad(luta, i, agora, adv, mem, rng = Math.random) {
  if (luta.acabou) return null;
  const eu = luta.robos[i];
  const outro = luta.robos[1 - i];
  // Vê o soco a vir? Decide uma vez por soco, depois de `reacao` ms.
  if (outro.acao === 'prepara' && mem.visto !== outro.inicio && agora - outro.inicio >= adv.reacao) {
    mem.visto = outro.inicio;
    if (rng() < adv.escudo && podeDefender(luta, i, agora)) return 'escudo';
  }
  if (adv.ritmo == null) return null; // o robô de treino não bate
  if (mem.proximoSoco == null) mem.proximoSoco = agora + adv.ritmo;
  if (agora >= mem.proximoSoco && eu.acao === 'parado' && agora >= eu.descansoAte) {
    mem.proximoSoco = agora + adv.ritmo * (0.6 + rng() * 0.8);
    return eu.energia >= ENERGIA_MAX ? 'super' : 'soco';
  }
  return null;
}

/** Até que adversário (índice) se pode escolher, a partir do guardado. */
export function nivelDesbloqueado(guardado) {
  const n = Number.parseInt(guardado, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(ADVERSARIOS.length - 1, n);
}
