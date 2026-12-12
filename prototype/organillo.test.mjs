import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceOrgan, createOrganFight, hitBellows, isExposed } from './organillo.mjs';
import { hitsPlayer } from './fair-run.mjs';

const bellows = { x: 100, y: 112 };
const diagonal = { ...bellows, vy: -155 };

test('el jefe puede empezar por la onda baja y conserva el aviso y la apertura', () => {
  const boss = createOrganFight(0, () => 0.9);
  assert.equal(boss.pattern, 'low');
  assert.equal(advanceOrgan(boss, boss.nextAt - 1), null);
  assert.equal(advanceOrgan(boss, boss.nextAt), 'attack');
  assert.equal(advanceOrgan(boss, boss.nextAt), 'exposed');
  assert.equal(advanceOrgan(boss, boss.nextAt, () => 0.1), 'warning');
  assert.equal(boss.pattern, 'high');
  assert.equal(advanceOrgan(boss, boss.nextAt), 'attack');
  assert.equal(advanceOrgan(boss, boss.nextAt), 'exposed');
});

test('el mismo ataque puede salir dos veces seguidas, con un máximo de dos', () => {
  const alwaysHigh = () => 0.1;
  const boss = createOrganFight(0, alwaysHigh);
  const patterns = [boss.pattern];
  for (let cycle = 0; cycle < 3; cycle++) {
    advanceOrgan(boss, boss.nextAt, alwaysHigh);
    advanceOrgan(boss, boss.nextAt, alwaysHigh);
    advanceOrgan(boss, boss.nextAt, alwaysHigh);
    patterns.push(boss.pattern);
  }
  assert.deepEqual(patterns, ['high', 'high', 'low', 'high']);
});

test('el fuelle solo recibe estrellas diagonales en su apertura y exige varios ciclos', () => {
  const boss = createOrganFight(0);
  assert.equal(hitBellows(boss, diagonal, bellows, 0), false);
  for (let cycle = 0; cycle < 3; cycle++) {
    advanceOrgan(boss, boss.nextAt);
    advanceOrgan(boss, boss.nextAt);
    const time = boss.nextAt - 1000;
    assert.equal(isExposed(boss), true);
    assert.equal(hitBellows(boss, { ...bellows, vy: 0 }, bellows, time), false);
    assert.equal(hitBellows(boss, { x: 120, y: 112, vy: -155 }, bellows, time), false);
    assert.equal(hitBellows(boss, diagonal, bellows, time), true);
    assert.equal(hitBellows(boss, diagonal, bellows, time + 50), false);
    assert.equal(hitBellows(boss, diagonal, bellows, time + 220), true);
    assert.equal(isExposed(boss), false);
    if (cycle < 2) advanceOrgan(boss, boss.nextAt);
  }
  assert.equal(boss.life, 0);
  assert.equal(boss.phase, 'won');
});

test('agacharse esquiva las notas, pero para evitar la onda hay que despegar del suelo', () => {
  const player = { x: 120, y: 138 };
  const note = { x: 120, y: 122, rx: 5, ry: 4 };
  const wave = { x: 120, y: 142, rx: 8, ry: 6 };
  assert.equal(hitsPlayer(note, player, false), true);
  assert.equal(hitsPlayer(note, player, true), false);
  assert.equal(hitsPlayer(wave, player, true), true);
  assert.equal(hitsPlayer(wave, { ...player, y: 123 }, false), false);
});
