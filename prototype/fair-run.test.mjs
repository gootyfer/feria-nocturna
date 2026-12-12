import assert from 'node:assert/strict';
import test from 'node:test';
import { advancePatrol, createPatrol, createRun, damage, hitsPlayer, openGate, shotHitsElevation } from './fair-run.mjs';

test('la patrulla cambia de ritmo solo al girar y conserva su posición continua', () => {
  const patrol = createPatrol(1.5, 2, () => 0);
  assert.equal(patrol.pace, 1.5);
  advancePatrol(patrol, 0.03, () => 0.9);
  assert.equal(patrol.pace, 1.5);
  advancePatrol(patrol, 0.03, () => 0.9);
  assert.ok(Math.abs(patrol.angle - 1.59) < 1e-8);
  assert.equal(patrol.pace, 2.58);
  advancePatrol(patrol, 0.03, () => 0);
  assert.ok(patrol.angle > 1.65);
  assert.equal(patrol.pace, 2.58);
});

test('tres golpes separados agotan la vida y otro intento empieza entero', () => {
  const run = createRun();
  assert.equal(damage(run, 0), true);
  assert.equal(damage(run, 100), false);
  damage(run, 1200);
  damage(run, 2400);
  assert.equal(run.life, 0);
  assert.equal(run.status, 'lost');
  assert.equal(damage(run, 3600), false);
  assert.equal(createRun().life, 3);
});

test('la nota alta golpea al fantasma de pie y pasa por encima al agacharse', () => {
  const note = { x: 200, y: 122, rx: 5, ry: 4 };
  const player = { x: 200, y: 138 };
  assert.equal(hitsPlayer(note, player, false), true);
  assert.equal(hitsPlayer(note, player, true), false);
  assert.equal(hitsPlayer(note, { ...player, x: 214 }, false), false);
});

test('cada diana abre su propia verja con un impacto diagonal', () => {
  const first = { open: false, target: { x: 600, y: 81 } };
  const second = { open: false, target: { x: 1200, y: 81 } };
  assert.equal(openGate(first, { ...first.target, vy: 0 }), false);
  assert.equal(openGate(first, { x: 610, y: 81, vy: -155 }), false);
  assert.equal(openGate(first, { ...first.target, vy: -155 }), true);
  assert.equal(second.open, false);
  assert.equal(openGate(second, { ...first.target, vy: -155 }), false);
});

test('el escalón bloquea estrellas incluso si cruzan todo el ancho en un fotograma', () => {
  const step = { x: 118, y: 138, width: 34, height: 10 };
  assert.equal(shotHitsElevation({ x: 110, y: 141 }, { x: 160, y: 141 }, step), true);
  assert.equal(shotHitsElevation({ x: 170, y: 141 }, { x: 110, y: 141 }, step), true);
  assert.equal(shotHitsElevation({ x: 110, y: 141 }, { x: 122, y: 141 }, step), true);
  assert.equal(shotHitsElevation({ x: 110, y: 128 }, { x: 160, y: 128 }, step), false);
  assert.equal(shotHitsElevation({ x: 110, y: 135 }, { x: 150, y: 95 }, step), false);
});
