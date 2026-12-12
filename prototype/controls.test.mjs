import assert from 'node:assert/strict';
import test from 'node:test';
import { createControls } from './controls.mjs';

test('joystick y botones conservan sus propios dedos', () => {
  const controls = createControls();
  controls.press(1, 'stick');
  controls.steer(1, 0.9, -0.7);
  controls.press(2, 'fire');
  assert.deepEqual(controls.read(), { move: 1, crouch: false, facing: 1, high: true, jump: false, fire: true });
  assert.equal(controls.take('fire'), true);
  controls.release(2);
  assert.equal(controls.read().move, 1);
  assert.equal(controls.read().fire, false);
  controls.release(1);
  assert.equal(controls.read().move, 0);
});

test('arriba conserva el último lado, abajo agacha y la zona muerta estabiliza el joystick', () => {
  const controls = createControls();
  controls.press(1, 'stick');
  controls.steer(1, -0.8, 0);
  controls.steer(1, 0.1, -0.9);
  assert.deepEqual(controls.read(), { move: 0, crouch: false, facing: -1, high: true, jump: false, fire: false });
  controls.steer(1, 0.8, 0.8);
  assert.equal(controls.read().crouch, true);
  assert.equal(controls.read().move, 0);
  controls.steer(1, 0.12, -0.1);
  assert.equal(controls.read().high, false);
  assert.equal(controls.read().crouch, false);
});

test('un toque corto llega al juego aunque se suelte antes del siguiente fotograma', () => {
  const controls = createControls();
  controls.press(2, 'fire');
  controls.release(2);
  assert.equal(controls.take('fire'), true);
  assert.equal(controls.take('fire'), false);
});

test('cancelar un dedo descarta sus acciones pendientes y conserva las de otro dedo', () => {
  const controls = createControls();
  controls.press(1, 'fire');
  controls.press(2, 'jump');
  controls.slideToFire(2);
  controls.cancel(2);
  assert.equal(controls.take('jump'), false);
  assert.equal(controls.take('fire'), true);
  controls.release(1);
  assert.equal(controls.read().fire, false);
});

test('pasar de salto a disparo cambia de acción sin soltar el joystick', () => {
  const controls = createControls();
  controls.press(1, 'stick');
  controls.steer(1, -1, 0);
  controls.press(2, 'jump');
  controls.slideToFire(2);
  assert.equal(controls.take('jump'), true);
  assert.equal(controls.take('fire'), true);
  assert.equal(controls.read().jump, false);
  assert.equal(controls.read().move, -1);
  controls.clear();
  assert.equal(controls.read().fire, false);
  assert.equal(controls.read().move, 0);
});
