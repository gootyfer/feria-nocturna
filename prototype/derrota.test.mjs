import assert from 'node:assert/strict';
import test from 'node:test';
import { defeatDuration, defeatFrame } from './derrota.mjs';

test('el último golpe se comprime antes de que el fantasma se eleve y se disuelva', () => {
  assert.equal(defeatFrame(0).alpha, 1);
  assert.ok(defeatFrame(110).scaleY < 1);
  assert.ok(defeatFrame(560).rise > 0);
  assert.equal(defeatFrame(560).alpha, 1);
  assert.ok(defeatFrame(980).alpha < 1);
  assert.ok(defeatFrame(980).embers > 0);
  assert.equal(defeatFrame(1400).alpha, 0);
  assert.ok(defeatDuration - 1400 >= 300);
});
