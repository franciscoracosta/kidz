import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOGADORES, NIVEIS, NIVEL_DOIS, nivel, novoJogo, recomecar, passo, chutar, passar, acabou, alvoRemate,
  POSTE_E, POSTE_D, MEIO,
} from '../games/futebol/logic.js';

const DT = 1 / 60;

/** Põe a bola no pé do Salvador em (x, y), deixa o Sassá posicionar-se e chuta. Devolve 'golo', 'defesa' ou null. */
function rematar(niv, x, y) {
  const j = novoJogo(niv);
  j.bola.dono = 'sal';
  j.sal.x = x; j.sal.y = y;
  for (let i = 0; i < 60; i++) passo(j, DT);
  if (!chutar(j)) return 'defesa';
  for (let i = 0; i < 600; i++) {
    const ev = passo(j, DT);
    if (ev.includes('golo')) return 'golo';
    if (ev.includes('defesa')) return 'defesa';
  }
  return null;
}

/** O Salvador corre sempre para a bola e chuta quando está a `perto` metros da baliza. */
function jogarSozinho(niv, perto = 6, max = 120) {
  const j = novoJogo(niv);
  let t = 0;
  while (!acabou(j) && t < max) {
    if (j.bola.dono === 'sal') {
      j.alvo = { x: MEIO, y: 1 };
      if (j.sal.y <= perto) chutar(j);
    } else {
      j.alvo = { x: j.bola.x, y: j.bola.y + 0.4 };
    }
    const ev = passo(j, DT);
    if (ev.includes('golo') || ev.includes('defesa')) recomecar(j);
    t += DT;
  }
  return { j, t };
}

test('os três meninos e 6 níveis', () => {
  assert.equal(JOGADORES.sal.nome, 'Salvador');
  assert.equal(JOGADORES.man.nome, 'Manel');
  assert.equal(JOGADORES.gr.nome, 'Sassá');
  assert.equal(JOGADORES.man.estilo, 'espetado', 'o Manel tem cabelo preto');
  assert.equal(JOGADORES.gr.estilo, 'loiro', 'o Sassá é loiro');
  assert.equal(NIVEIS.length, 6);
  assert.ok(NIVEIS[0].dorme, 'no treino o Sassá dorme');
  for (let k = 1; k < NIVEIS.length; k++) assert.ok(NIVEIS[k].vGR > NIVEIS[k - 1].vGR, 'o Sassá fica mais rápido');
  assert.equal(nivel(4).passe, true);
  assert.equal(nivel(3).passe, false);
  assert.equal(nivel(99).n, 1);
});

test('o remate vai para o lado da baliza mais longe do Sassá', () => {
  const j = novoJogo(nivel(2));
  j.gr.x = 12;
  assert.ok(alvoRemate(j).x < MEIO);
  j.gr.x = 8;
  assert.ok(alvoRemate(j).x > MEIO);
  assert.ok(alvoRemate(j).x > POSTE_E && alvoRemate(j).x < POSTE_D);
});

test('a dormir, o Sassá deixa entrar todos os remates', () => {
  for (const [x, y] of [[10, 5], [5, 6], [15, 10], [10, 14]]) assert.equal(rematar(nivel(1), x, y), 'golo', `de ${x},${y}`);
});

test('perto da baliza marca-se; de longe o Sassá defende', () => {
  for (const niv of NIVEIS.slice(1, 5)) {
    assert.equal(rematar(niv, 10, 6), 'golo', `nível ${niv.n} de 6 m`);
    assert.equal(rematar(niv, 10, 16), 'defesa', `nível ${niv.n} de 16 m`);
  }
});

test('sem bola não se chuta nem se passa; no nível 3 não há passe', () => {
  const j = novoJogo(nivel(3));
  assert.equal(j.bola.dono, 'man', 'o Manel começa com a bola');
  assert.equal(chutar(j), false);
  j.bola.dono = 'sal';
  assert.equal(passar(j), false);
});

test('o Manel passa ao Salvador e o Salvador apanha a bola', () => {
  const j = novoJogo(nivel(3));
  const evs = [];
  for (let i = 0; i < 60 * 5 && j.bola.dono !== 'sal'; i++) evs.push(...passo(j, DT));
  assert.ok(evs.includes('manelPassou'));
  assert.ok(evs.includes('apanhou'));
  assert.equal(j.bola.dono, 'sal');
});

test('passar ao Manel: ele recebe e remata', () => {
  const j = novoJogo(nivel(4));
  for (let i = 0; i < 60 * 5 && j.bola.dono !== 'sal'; i++) passo(j, DT);
  // O Manel corre para o outro lado; esperamos que chegue.
  j.alvo = { x: 6, y: 12 };
  for (let i = 0; i < 60 * 4; i++) passo(j, DT);
  assert.equal(j.bola.dono, 'sal');
  assert.ok(passar(j));
  const evs = [];
  for (let i = 0; i < 60 * 6 && !evs.includes('golo') && !evs.includes('defesa'); i++) evs.push(...passo(j, DT));
  assert.ok(evs.includes('manelRecebeu'), 'o Manel recebe');
  assert.ok(evs.includes('manelRematou'), 'o Manel remata');
});

test('dá para ganhar todos os níveis a correr para a bola e chutar de perto', () => {
  for (const niv of NIVEIS) {
    const { j, t } = jogarSozinho(niv, niv.sai ? 7 : 6);
    assert.ok(acabou(j), `nível ${niv.n}: ${j.golos} golos e ${j.defesas} defesas em ${Math.round(t)} s`);
  }
});

test('a dois acaba aos 5 golos ou 5 defesas', () => {
  const j = novoJogo(NIVEL_DOIS);
  j.golos = 4; assert.equal(acabou(j), false);
  j.golos = 5; assert.equal(acabou(j), true);
  j.golos = 0; j.defesas = 5; assert.equal(acabou(j), true);
});
