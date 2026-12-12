import assert from 'node:assert/strict';
import test from 'node:test';
import { activateSwitch, advanceEngine, createEngine, engineSwitches, wagonAt, wagons } from './tren.mjs';

test('hay huecos reales entre vagones y el salto sostenido alcanza el siguiente techo', () => {
  for (let index = 1; index < wagons.length; index++) {
    const previous = wagons[index - 1];
    const next = wagons[index];
    assert.ok(next.start - previous.end >= 30 && next.start - previous.end <= 49);
    assert.equal(wagonAt((previous.end + next.start) / 2), null);
    assert.equal(wagonAt(next.start + 14), next);
  }
});

test('la locomotora anuncia dos ataques diferentes antes de habilitar un desvío', () => {
  const engine = createEngine(0);
  assert.equal(advanceEngine(engine, 200), null);
  assert.equal(engine.pattern, 'high');
  assert.equal(advanceEngine(engine, engine.nextAt), 'attack');
  assert.equal(advanceEngine(engine, engine.nextAt), 'warning');
  assert.equal(engine.pattern, 'low');
  assert.equal(engine.phase, 'warning');
  advanceEngine(engine, engine.nextAt);
  assert.equal(advanceEngine(engine, engine.nextAt), 'switch');
  advanceEngine(engine, engine.nextAt);
  assert.equal(engine.pattern, 'low');
});

test('después de accionar un desvío hay una breve frenada', () => {
  const engine = createEngine(0);
  for (let i = 0; i < 4; i++) advanceEngine(engine, engine.nextAt);
  const time = engine.nextAt - 1000;
  assert.equal(activateSwitch(engine, { ...engineSwitches[0], vx: -219, vy: 0 }, time), true);
  assert.equal(engine.phase, 'braking');
  assert.equal(advanceEngine(engine, time + 600), null);
  assert.equal(advanceEngine(engine, engine.nextAt), 'warning');
});
