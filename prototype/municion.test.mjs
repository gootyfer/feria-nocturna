import assert from 'node:assert/strict';
import test from 'node:test';
import { collectAmmo, createAmmo, ammoCapacity, isAmmoAvailable, spendStar } from './municion.mjs';

test('cada estrella consume una unidad y la reserva vacía bloquea otro tiro', () => {
  const ammo = createAmmo();
  assert.equal(ammo.stars, 14);
  for (let shot = 0; shot < 14; shot++) assert.equal(spendStar(ammo), true);
  assert.equal(spendStar(ammo), false);
  assert.equal(ammo.stars, 0);
});

test('una bolsa suma hasta dos estrellas y conserva el límite de la reserva', () => {
  const ammo = createAmmo();
  const pack = { readyAt: 0 };
  assert.equal(collectAmmo(ammo, pack, 0), true);
  assert.equal(ammo.stars, 16);
  assert.equal(collectAmmo(ammo, pack, 1), false);
  ammo.stars = 23;
  assert.equal(collectAmmo(ammo, { readyAt: 0 }, 1), true);
  assert.equal(ammo.stars, ammoCapacity);
  const untouched = { readyAt: 0 };
  assert.equal(collectAmmo(ammo, untouched, 2), false);
  assert.equal(untouched.readyAt, 0);
});

test('la caja de emergencia vuelve a estar disponible al quedarse otra vez sin estrellas', () => {
  const ammo = createAmmo();
  const refill = { readyAt: 0, emergency: true };
  assert.equal(isAmmoAvailable(ammo, refill, 0), false);
  ammo.stars = 0;
  assert.equal(collectAmmo(ammo, refill, 0), true);
  assert.equal(ammo.stars, 4);
  ammo.stars = 0;
  assert.equal(isAmmoAvailable(ammo, refill, 1500), false);
  assert.equal(collectAmmo(ammo, refill, 1800), true);
});
