import assert from 'node:assert/strict';
import test from 'node:test';
import { createAudioPlayer } from './audio-player.mjs';

function audioFixture() {
  const starts = [];
  const stops = [];
  const volume = [];
  const requested = new Map();
  const param = () => ({ value: 0, setTargetAtTime(value) { volume.push(value); } });
  class Context {
    state = 'suspended';
    currentTime = 0;
    destination = {};
    async resume() { this.state = 'running'; }
    createGain() { return { gain: param(), connect() {}, disconnect() {} }; }
    createBufferSource() {
      return {
        connect() {}, disconnect() {},
        start() { starts.push({ name: this.buffer, loop: this.loop }); },
        stop() { stops.push(this.buffer); },
      };
    }
    async decodeAudioData(bytes) { return bytes; }
  }
  const fetchAudio = url => new Promise(resolve => requested.set(url, () => resolve({ ok: true, arrayBuffer: async () => url })));
  const player = createAudioPlayer({
    Context, fetchAudio,
    tracks: { recorrido: 'fair', duelo: 'boss' },
    effects: { shoot: { url: 'star', volume: 0.6, minGap: 0.06 }, hurt: { url: 'hurt', volume: 0.9, minGap: 0.1 } },
  });
  return { player, starts, stops, volume, requested };
}

test('la música empieza al activar el audio, se enlaza al duelo y se detiene al terminar', async () => {
  const { player, starts, stops, requested } = audioFixture();
  await player.select('recorrido');
  assert.equal(requested.size, 0);
  const activated = player.activate();
  await Promise.resolve();
  requested.get('fair')();
  await activated;
  assert.deepEqual(starts, [{ name: 'fair', loop: true }]);
  assert.equal(requested.has('boss'), false, 'future tracks must wait until selected');
  const duel = player.select('duelo');
  requested.get('boss')();
  await duel;
  assert.deepEqual(starts.map(event => event.name), ['fair', 'boss']);
  assert.deepEqual(stops, ['fair']);
  await player.select(null);
  assert.deepEqual(stops, ['fair', 'boss']);
});

test('una pista que termina de cargar tarde no se reproduce sobre la pista nueva', async () => {
  const { player, starts, volume, requested } = audioFixture();
  await player.select('recorrido');
  const activated = player.activate();
  await Promise.resolve();
  const duel = player.select('duelo');
  requested.get('boss')();
  await duel;
  requested.get('fair')();
  await activated;
  assert.deepEqual(starts.map(event => event.name), ['boss']);
  player.setMuted(true);
  assert.equal(volume.at(-1), 0);
});

test('los efectos suenan una vez, limitan disparos muy rápidos y respetan el silencio', async () => {
  const { player, starts, requested } = audioFixture();
  await player.playEffect('shoot');
  assert.equal(starts.length, 0);
  await player.activate();
  requested.get('star')();
  requested.get('hurt')();
  await player.playEffect('shoot');
  await player.playEffect('shoot');
  assert.deepEqual(starts, [{ name: 'star', loop: false }]);
  player.setMuted(true);
  await player.playEffect('hurt');
  assert.equal(starts.length, 1);
});
