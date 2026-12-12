import assert from 'node:assert/strict';
import test from 'node:test';
import { activatePhase, createPhase, materializeAt, phaseStatus, createPuppeteer, advancePuppeteer, cutString, puppeteerVolley } from './tramoya.mjs';

test('desvanecerse se desbloquea, dura 1,2 s y debe recargarse', () => {
  const phase = createPhase(false);
  assert.equal(activatePhase(phase, 0), false);
  phase.unlocked = true;
  assert.equal(activatePhase(phase, 0), true);
  assert.equal(phaseStatus(phase, 1199), 'active');
  assert.equal(phaseStatus(phase, 1200), 'cooling');
  assert.equal(activatePhase(phase, 2000), false);
  assert.equal(activatePhase(phase, 3400), true);
});

test('si la forma vuelve dentro de un telón, se recupera el último lado seguro', () => {
  const curtain = { x: 252, width: 16 };
  assert.equal(materializeAt(252, 220, [curtain]), 236);
  assert.equal(materializeAt(251, 270, [curtain]), 268);
  assert.equal(materializeAt(278, 220, [curtain]), 278);
});

test('el titiritero tensa los hilos tras atacar y alterna el lado al recibir un disparo', () => {
  const boss = createPuppeteer(0);
  const hit = { x: 1520, y: 141 };
  assert.equal(boss.side, 'right');
  assert.equal(cutString(boss, { ...hit, vy: 0 }, hit, 0), false);
  assert.equal(advancePuppeteer(boss, boss.nextAt), 'attack');
  assert.equal(advancePuppeteer(boss, boss.nextAt), 'exposed');
  assert.equal(cutString(boss, { ...hit, vy: -155 }, hit, boss.nextAt - 1000), false);
  assert.equal(cutString(boss, { ...hit, vy: 0 }, hit, boss.nextAt - 1000), true);
  assert.equal(boss.life, 5);
  assert.equal(advancePuppeteer(boss, boss.nextAt), 'warning');
  assert.equal(boss.side, 'left');
});

test('el primer acto encadena tijeras y onda en orden opuesto en cada lado', () => {
  const boss = createPuppeteer(0);
  assert.deepEqual(puppeteerVolley(boss).map(shot => shot.kind), ['high', 'low']);
  boss.pattern = 'low';
  assert.deepEqual(puppeteerVolley(boss).map(shot => shot.kind), ['low', 'high']);
});

test('la segunda mitad introduce cortes desde el techo y el suelo entre tiros laterales', () => {
  const boss = createPuppeteer(0);
  boss.life = 3;
  const volley = puppeteerVolley(boss);
  assert.deepEqual(volley.map(shot => shot.kind), ['high', 'drop', 'low']);
  assert.ok(volley[1].delay >= 500);
  assert.ok(volley[2].delay - volley[1].delay >= 500);
  boss.pattern = 'low';
  assert.deepEqual(puppeteerVolley(boss).map(shot => shot.kind), ['low', 'rise', 'high']);
});
