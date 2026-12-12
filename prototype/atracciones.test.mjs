import assert from 'node:assert/strict';
import test from 'node:test';
import { activateSwitch, createEngine, engineSwitches } from './tren.mjs';
import { advanceMirror, createMirror, hitMirror, liftHeight, mirrorFrames, noriaHit } from './atracciones.mjs';

test('el tren solo se detiene activando sus tres desvíos con el tiro indicado', () => {
  const engine = createEngine(0);
  for (const [index, target] of engineSwitches.entries()) {
    const star = { ...target, vx: target.direction * 155, vy: target.high ? -155 : 0 };
    assert.equal(activateSwitch(engine, star, 1000), false);
    engine.phase = 'switch';
    assert.equal(activateSwitch(engine, { ...star, vy: target.high ? 0 : -155 }, 1000), false);
    assert.equal(activateSwitch(engine, { ...star, vx: -star.vx }, 1000), false);
    assert.equal(activateSwitch(engine, star, 1000), true);
    assert.equal(engine.switches, index + 1);
  }
  assert.equal(engine.phase, 'won');
});

test('en los espejos solo cuenta el original cuando sale de otro marco', () => {
  const boss = createMirror(0);
  advanceMirror(boss, boss.nextAt);
  advanceMirror(boss, boss.nextAt);
  assert.notEqual(boss.index, 0);
  assert.equal(hitMirror(boss, { x: mirrorFrames[0], y: 141, vy: 0 }, 3000), false);
  const star = { x: mirrorFrames[boss.index], y: 141, vy: 0 };
  assert.equal(hitMirror(boss, star, 3000), true);
  assert.equal(hitMirror(boss, star, 3001), false);
});

test('el relojero solo recibe un impacto frontal desde la góndola elevada', () => {
  const boss = { life: 4, opened: true };
  const weak = { x: 1130, y: 68 };
  assert.equal(noriaHit(boss, weak, { ...weak, vy: 0 }, false), false);
  assert.equal(noriaHit(boss, weak, { ...weak, vy: -155 }, true), false);
  assert.equal(noriaHit(boss, weak, { ...weak, vy: 0 }, true), true);
  assert.equal(noriaHit(boss, weak, { ...weak, vy: 0 }, true), false);
  assert.equal(boss.life, 3);
  assert.equal(liftHeight(0, 5200, 148, 75), 148);
  assert.equal(liftHeight(3000, 5200, 148, 75), 75);
  assert.equal(liftHeight(5200, 5200, 148, 75), 148);
});
