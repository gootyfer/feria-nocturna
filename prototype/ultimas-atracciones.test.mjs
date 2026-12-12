import assert from 'node:assert/strict';
import test from 'node:test';
import * as campaign from './ultimas-atracciones.mjs';

test('los tres duelos aumentan en objetivos y tandas, y el último combina los dos flancos', () => {
  const { attractions } = campaign;
  assert.deepEqual(attractions.map(level => level.key), ['gallery', 'greenhouse', 'fireworks']);
  assert.deepEqual(attractions.map(level => level.goals.length), [7, 8, 9]);
  assert.deepEqual(attractions.map(level => Math.max(...level.patterns.map(pattern => pattern.length))), [3, 4, 5]);
  assert.ok(attractions[2].patterns.some(pattern => pattern.some(shot => shot.reverse)));
});

test('acertar la forma de tiro correcta durante la apertura avanza solo un objetivo', () => {
  const { attractions, makeDuel, advanceDuel, hitDuel } = campaign;
  const level = attractions[0];
  const duel = makeDuel(level, 0);
  const target = level.goals[0];
  const hit = { x: level.arena + target.x, y: target.y, vx: 155, vy: -155, launchY: 148 };
  assert.equal(hitDuel(level, duel, hit, 0), false);
  assert.equal(advanceDuel(level, duel, duel.until), 'attack');
  assert.equal(advanceDuel(level, duel, duel.until), 'open');
  assert.equal(hitDuel(level, duel, { ...hit, vy: 0 }, duel.until - 10), false);
  assert.equal(hitDuel(level, duel, { ...hit, vx: -155 }, duel.until - 10), false);
  assert.equal(hitDuel(level, duel, hit, duel.until - 10), true);
  assert.equal(duel.index, 1);
  assert.equal(hitDuel(level, duel, hit, 100000), false);
});

test('una apertura perdida conserva el objetivo, cambia la tanda y repite el aviso', () => {
  const { attractions, makeDuel, advanceDuel } = campaign;
  const level = attractions[1];
  const duel = makeDuel(level, 0);
  for (const phase of ['attack', 'open', 'warning']) assert.equal(advanceDuel(level, duel, duel.until), phase);
  assert.equal(duel.index, 0);
  assert.equal(duel.round, 1);
});

test('el último núcleo exige disparar desde altura y completa la Torre', () => {
  const { attractions, makeDuel, advanceDuel, hitDuel } = campaign;
  const level = attractions[2];
  const duel = makeDuel(level, 0);
  duel.index = level.goals.length - 1;
  advanceDuel(level, duel, duel.until);
  advanceDuel(level, duel, duel.until);
  const target = level.goals.at(-1);
  const hit = { x: level.arena + target.x, y: target.y, vx: 155, vy: -155, launchY: 148 };
  assert.equal(hitDuel(level, duel, hit, duel.until - 10), false);
  assert.equal(hitDuel(level, duel, { ...hit, launchY: 127 }, duel.until - 10), true);
  assert.equal(duel.phase, 'won');
});

test('las bolsas y reservas están a la altura del suelo que pisa el fantasma', () => {
  for (const level of campaign.attractions) {
    for (const [x, roof = campaign.routeFloor] of [...level.packs, ...level.reserves]) {
      const platform = level.steps.find(([left, y, width]) => x >= left - 6 && x <= left + width + 6);
      assert.equal(roof, platform?.[1] ?? campaign.routeFloor, `${level.name} x=${x}`);
      assert.ok(level.gaps.every(([left, right]) => x <= left || x >= right));
    }
  }
});
