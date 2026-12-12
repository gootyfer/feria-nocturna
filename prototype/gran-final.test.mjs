import assert from 'node:assert/strict';
import test from 'node:test';
import * as finale from './gran-final.mjs';

test('la montura pide un dash aéreo de la tanda actual y un tiro frontal', () => {
  const boss = finale.startShow(0);
  assert.equal(finale.advanceShow(boss, boss.until, false), 'attack');
  assert.equal(finale.advanceShow(boss, boss.until, false), 'open');
  const star = { x: 175, y: 116, vx: 219, vy: 0, board: true, airAt: 12 };
  const target = { x: 175, y: 116, direction: 1, diagonal: false };
  assert.equal(finale.hitShow(boss, { ...star, board: false }, target, boss.since, false), false);
  assert.equal(finale.hitShow(boss, { ...star, airAt: -1 }, target, boss.since, false), false);
  assert.equal(finale.hitShow(boss, { ...star, vy: -155 }, target, boss.since, false), false);
  assert.equal(finale.hitShow(boss, star, target, boss.since, false), true);
  assert.equal(boss.act, 1);
});

test('la Maestra conserva la fase y el cruce al repetir la ventana del segundo acto', () => {
  const boss = finale.startShow(0);
  boss.act = 1;
  for (const phase of ['attack', 'open']) assert.equal(finale.advanceShow(boss, boss.until, true), phase);
  const target = { x: 150, y: 90, direction: -1, diagonal: true };
  const star = { x: 150, y: 90, vx: -155, vy: -155, board: true, airAt: 1500 };
  assert.equal(finale.hitShow(boss, star, target, boss.since, true), false);
  boss.crossed = true;
  assert.equal(finale.advanceShow(boss, boss.until, true), 'warning');
  assert.equal(boss.act, 1);
  assert.equal(boss.crossed, true);
});

test('el último tiro espera al tercer golpe y termina el espectáculo', () => {
  const boss = finale.startShow(0);
  boss.act = 2;
  for (const phase of ['attack', 'open']) assert.equal(finale.advanceShow(boss, boss.until, true), phase);
  const target = { x: 190, y: 75, direction: 1, diagonal: true };
  const star = { x: 190, y: 75, vx: 155, vy: -155, board: true, airAt: 2000 };
  assert.equal(finale.hitShow(boss, star, target, boss.since, true), false);
  boss.beat = 3;
  boss.thirdBeatAt = boss.since;
  assert.equal(finale.hitShow(boss, { ...star, airAt: boss.since - 10 }, target, boss.since, true), false);
  assert.equal(finale.hitShow(boss, { ...star, airAt: boss.since + 1 }, target, boss.since + 10, true), true);
  assert.equal(boss.phase, 'won');
});
