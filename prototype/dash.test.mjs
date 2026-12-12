import assert from 'node:assert/strict';
import test from 'node:test';
import * as skill from './dash.mjs';

test('puede hacer un solo dash por salto y recuperarlo al aterrizar', () => {
  const dash = skill.createDash(true);
  assert.equal(skill.stepDash(dash, 0, false, true, -1), 'active');
  assert.equal(dash.direction, -1);
  assert.equal(skill.stepDash(dash, 250, false, true, 1), 'spent');
  assert.equal(skill.stepDash(dash, 1200, false, true, 1), 'spent');
  assert.equal(skill.stepDash(dash, 1216, true, false, 1), 'ready');
  assert.equal(skill.stepDash(dash, 1232, false, true, 1), 'active');
});

test('la espuela desbloquea la acción y el impulso acaba al chocar', () => {
  const dash = skill.createDash(false);
  assert.equal(skill.stepDash(dash, 0, true, true, 1), 'locked');
  dash.unlocked = true;
  assert.equal(skill.stepDash(dash, 16, false, true, 1), 'active');
  assert.equal(skill.stepDash(dash, 32, false, false, 1, true), 'spent');
  assert.equal(skill.stepDash(dash, 48, true, true, 1), 'spent');
  assert.equal(skill.stepDash(dash, 450, true, false, 1), 'ready');
});

test('dos toques en el mismo fotograma aplican el salto antes del dash aéreo', () => {
  const dash = skill.createDash(true);
  assert.equal(skill.stepDash(dash, 0, true, true, 1, false, true), 'ready');
  assert.equal(skill.stepDash(dash, 48, false, false, 1), 'ready');
  assert.equal(skill.stepDash(dash, 100, false, false, 1), 'active');
  assert.equal(dash.airAt, 100);
  assert.equal(skill.stepDash(dash, 600, true, false, 1, false, true), 'ready');
  assert.equal(dash.airAt, -Infinity);
});
