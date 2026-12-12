import { createControls } from './controls.mjs?v=gran-final';
import { advancePatrol, createPatrol, createRun, damage, hitsPlayer, openGate, shotHitsElevation } from './fair-run.mjs?v=patrones-1';
import { advanceOrgan, createOrganFight, hitBellows, isExposed } from './organillo.mjs?v=patrones-1';
import { createAudioPlayer } from './audio-player.mjs?v=musica-niveles-1';
import { createTrainScene } from './train-scene.mjs?v=derrota-1';
import { createBonusScenes } from './bonus-scenes.mjs?v=gran-final';
import { createDash, dashSpeed, stepDash } from './dash.mjs?v=1';
import { ammoCapacity, collectAmmo, createAmmo, isAmmoAvailable, spendStar } from './municion.mjs?v=palomitas-2';
import { defeatDuration, defeatFrame, defeatTexture } from './derrota.mjs?v=rostro-1';

const controls = createControls();
const joystick = document.querySelector('#joystick');
const knob = document.querySelector('#knob');
const jump = document.querySelector('#jump');
const fire = document.querySelector('#fire');
const phaseButton = document.querySelector('#phase');
const phaseNotice = document.querySelector('#phase-notice');
const phaseKey = document.querySelector('#phase-key');
const dashButton = document.querySelector('#dash');
const dashKey = document.querySelector('#dash-key');
const title = document.querySelector('#level-title');
const life = document.querySelector('#life');
const ammoCount = document.querySelector('#ammo');
const bossLife = document.querySelector('#boss-life');
const hint = document.querySelector('#hint');
const result = document.querySelector('#result');
const resultTitle = document.querySelector('#result-title');
const resultText = document.querySelector('#result-text');
const resultStage = document.querySelector('#result-stage');
const resultArt = document.querySelector('#result-art');
const retry = document.querySelector('#retry');
const intro = document.querySelector('#intro');
const startButton = document.querySelector('#start');
const playLayer = document.querySelector('#play-layer');
const stage = document.querySelector('#stage');
const muteButton = document.querySelector('#mute-audio');
const keys = new Set();
const keyboardStick = 'keyboard-stick';
const landscape = window.matchMedia('(orientation: landscape)');

const musicFormat = new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"') ? 'm4a' : 'ogg';
const audio = createAudioPlayer({
  Context: window.AudioContext || window.webkitAudioContext,
  fetchAudio: fetch,
  tracks: {
    recorrido: `audio/recorrido.${musicFormat}`, duelo: `audio/organillo.${musicFormat}`,
    tren: `audio/tren.${musicFormat}`, espejos: `audio/espejos.${musicFormat}`, noria: `audio/noria.${musicFormat}`,
    tramoya: `audio/tramoya.${musicFormat}`,
    galeria: `audio/galeria.${musicFormat}`, invernadero: `audio/invernadero.${musicFormat}`, fuegos: `audio/fuegos.${musicFormat}`,
    carrusel: `audio/carrusel.${musicFormat}`, carpa: `audio/carpa.${musicFormat}`,
  },
  effects: {
    shoot: { url: 'audio/estrella.mp3', volume: 0.53, minGap: 0.055 },
    impact: { url: 'audio/impacto.mp3', volume: 0.62, minGap: 0.075 },
    hit: { url: 'audio/acierto.mp3', volume: 0.72, minGap: 0.12 },
    high: { url: 'audio/aviso-alto.mp3', volume: 0.87, minGap: 0.2 },
    low: { url: 'audio/aviso-bajo.mp3', volume: 0.94, minGap: 0.2 },
    hurt: { url: 'audio/dano.mp3', volume: 0.93, minGap: 0.2 },
    death: { url: 'audio/derrota.mp3?v=espectral-2', volume: 1, minGap: 0.2 },
    drum: { url: 'audio/tambor-carpa.mp3', volume: 0.9, minGap: 0.2 },
  },
});
let audioMuted = false;
try { audioMuted = localStorage.getItem('feria-musica-silenciada') === '1'; } catch { /* Optional storage. */ }

function syncAudioMute() {
  muteButton.setAttribute('aria-pressed', String(audioMuted));
  audio.setMuted(audioMuted || document.hidden);
}

syncAudioMute();
muteButton.addEventListener('click', () => {
  audioMuted = !audioMuted;
  try { localStorage.setItem('feria-musica-silenciada', audioMuted ? '1' : '0'); } catch { /* Optional storage. */ }
  syncAudioMute();
});
function resumeAudio() {
  if (intro.hidden) void audio.activate();
}
for (const type of ['pointerup', 'click']) stage.addEventListener(type, resumeAudio, true);
window.addEventListener('keydown', resumeAudio, true);
document.addEventListener('visibilitychange', syncAudioMute);

// Some mobile browsers recognize pinch gestures even on a touch-action surface.
for (const type of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange']) {
  window.addEventListener(type, (event) => {
    if (!landscape.matches || !event.cancelable) return;
    if ('touches' in event && event.touches.length < 2) return;
    event.preventDefault();
  }, { capture: true, passive: false });
}

function showControls() {
  const state = controls.read();
  jump.dataset.held = state.jump;
  fire.dataset.held = state.fire;
}

function steerPointer(event) {
  const bounds = joystick.getBoundingClientRect();
  const radius = bounds.width / 2;
  const x = (event.clientX - bounds.left - radius) / radius;
  const y = (event.clientY - bounds.top - radius) / radius;
  const length = Math.max(1, Math.hypot(x, y));
  controls.steer(event.pointerId, x / length, y / length);
  knob.style.transform = `translate(calc(-50% + ${x / length * radius * 0.6}px), calc(-50% + ${y / length * radius * 0.6}px))`;
}

for (const [element, action] of [[joystick, 'stick'], [jump, 'jump'], [fire, 'fire'], [phaseButton, 'phase'], [dashButton, 'dash']]) {
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !controls.press(event.pointerId, action)) return;
    event.preventDefault();
    element.setPointerCapture(event.pointerId);
    if (action === 'stick') steerPointer(event);
    showControls();
  });
  element.addEventListener('pointermove', (event) => {
    if (!element.hasPointerCapture(event.pointerId)) return;
    if (action === 'stick') steerPointer(event);
    if (action === 'jump' && fire.contains(document.elementFromPoint(event.clientX, event.clientY))) {
      controls.slideToFire(event.pointerId);
      showControls();
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, (event) => {
      if (type === 'pointerup') controls.release(event.pointerId);
      else controls.cancel(event.pointerId);
      if (action === 'stick') knob.style.transform = '';
      showControls();
    });
  }
}

for (const [button, action] of [[phaseButton, 'phase'], [dashButton, 'dash']]) {
  button.addEventListener('click', event => {
    if (event.detail !== 0 || playLayer.inert || button.dataset.state !== 'ready') return;
    controls.press(button, action);
    controls.release(button);
  });
}

const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
for (const type of ['keydown', 'keyup']) {
  window.addEventListener(type, (event) => {
    if (playLayer.inert) return;
    const down = type === 'keydown';
    const action = { KeyZ: 'jump', KeyX: 'fire', KeyC: 'phase', KeyV: 'dash' }[event.code];
    if (action) {
      event.preventDefault();
      if (down && !event.repeat) controls.press(event.code, action);
      if (!down) controls.release(event.code);
      showControls();
    }
    if (arrowKeys.includes(event.code)) {
      event.preventDefault();
      if (down) keys.add(event.code);
      else keys.delete(event.code);
      if (keys.size) controls.press(keyboardStick, 'stick');
      else controls.release(keyboardStick);
      controls.steer(keyboardStick, Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')),
        Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp')));
    }
  });
}

function clearInput() {
  controls.clear();
  keys.clear();
  knob.style.transform = '';
  showControls();
}

window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });

const Phaser = window.Phaser;
const mint = 0xbce7d7;
const white = 0xe7ffe9;
const amber = 0xffca7d;
const backgroundWidth = 320;
const fairExtension = 640;
const worldWidth = 1920 + fairExtension;
const worldHeight = 180;
const renderScale = 3;
const canvasHeight = worldHeight * renderScale;
const floor = 148;
const coral = 0xff7f86;
const organX = 1840 + fairExtension;
const organScale = 0.116;
const arenaEntry = 1674 + fairExtension;
const bellows = { x: 1806 + fairExtension, y: 112 };
const bellowsMark = 1771 + fairExtension;
const checkpoints = [
  { x: 715, target: { x: 642, y: 81 } },
  { x: 1320, target: { x: 1242, y: 81 } },
  { x: 1650, target: { x: 1582, y: 81 } },
  { x: 2220, target: { x: 2152, y: 81 } },
];
const steps = [
  { x: 118, y: 138, width: 34, height: 10 },
  ...checkpoints.map(({ target }) => ({ x: target.x - 78, y: 135, width: 47, height: 13 })),
];
const corridors = [{ start: 270, source: 490 }, { start: 900, source: 1120 }, { start: 1795, source: 2040 }];
const enemies = [
  { x: 207, range: 28, pace: 1.35, kind: 'toy' },
  { x: 822, range: 31, pace: 1.65, kind: 'toy' },
  { x: 968, range: 20, pace: 1.7, kind: 'lantern' },
  { x: 1063, range: 22, pace: 2, kind: 'toy' },
  { x: 1389, range: 29, pace: 1.7, kind: 'toy' },
  { x: 1458, range: 16, pace: 1.9, kind: 'lantern' },
  { x: 1730, range: 28, pace: 1.75, kind: 'toy' },
  { x: 1850, range: 24, pace: 1.95, kind: 'lantern' },
  { x: 1975, range: 25, pace: 2.05, kind: 'toy' },
];
const ghostScale = 0.051;

const artFrames = {
  feria: {
    midway: [0, 0, 1330, 797],
    wheel: [322, 0, 1028, 797],
    booths: [288, 0, 1002, 797],
    skyline: [0, 0, 1672, 797],
    paving: [0, 797, 1672, 144],
    step: [0, 797, 246, 60],
  },
  fantasma: {
    idle: [118, 68, 413, 490],
    crouch: [730, 147, 423, 405],
    front: [89, 695, 447, 490],
    diagonal: [716, 695, 449, 491],
  },
  personajes: {
    toy: [194, 287, 422, 461],
    organ: [824, 115, 905, 652],
  },
};

function addArtFrames(scene) {
  for (const [asset, frames] of Object.entries(artFrames)) {
    const texture = scene.textures.get(asset);
    for (const [frame, [x, y, width, height]] of Object.entries(frames)) {
      if (!texture.has(frame)) texture.add(frame, 0, x, y, width, height);
    }
  }
}

function addFair(scene) {
  const tiles = ['midway', 'booths', 'wheel', 'booths', 'wheel', 'midway', 'booths', 'skyline'];
  tiles.forEach((frame, index) => {
    const x = index * backgroundWidth;
    scene.add.image(x, 0, 'feria', frame).setOrigin(0)
      .setDisplaySize(backgroundWidth, floor);
    scene.add.image(x, floor, 'feria', 'paving').setOrigin(0)
      .setDisplaySize(backgroundWidth, worldHeight - floor);
  });

  for (const step of steps) {
    scene.add.image(step.x, step.y, 'feria', 'step').setOrigin(0)
      .setDisplaySize(step.width, step.height);
  }
  const marks = scene.add.graphics().fillStyle(amber);
  for (const { target } of checkpoints) marks.fillRect(target.x - 57, 134, 7, 2);
  marks.fillRect(bellowsMark - 5, floor - 1, 10, 2).fillTriangle(
    bellowsMark - 3, floor - 4, bellowsMark + 3, floor - 4, bellowsMark, floor - 8);
}

function addLanternTexture(scene) {
  if (scene.textures.exists('lantern')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x392740).fillRect(14, 1, 12, 4).fillRect(17, 0, 6, 8)
    .fillRect(8, 9, 24, 23).fillRect(12, 32, 16, 5);
  g.fillStyle(0xb67558).fillRect(12, 6, 16, 5).fillRect(7, 10, 26, 4)
    .fillRect(7, 29, 26, 4).fillRect(12, 35, 16, 2);
  g.fillStyle(0xea995a).fillRect(10, 10, 20, 2).fillRect(10, 29, 20, 2);
  g.fillStyle(0xfb9956).fillRect(12, 14, 16, 14);
  g.fillStyle(amber).fillRect(14, 16, 12, 9);
  g.fillStyle(0x723e46).fillRect(14, 19, 3, 5).fillRect(22, 18, 3, 5);
  g.fillStyle(0x754754).fillRect(2, 15, 5, 3).fillRect(33, 17, 5, 3);
  g.generateTexture('lantern', 40, 38);
  g.destroy();
}

function paintNote(layer, note) {
  const x = Math.round(note.x);
  const y = Math.round(note.y);
  layer.fillStyle(0x5d304e).fillRect(x + 5, y - 1, 8, 2).fillRect(x + 8, y + 3, 5, 1);
  layer.fillStyle(coral).fillRect(x - 5, y + 1, 6, 4)
    .fillRect(x - 1, y - 5, 2, 8).fillRect(x, y - 5, 5, 2).fillRect(x + 3, y - 4, 2, 3);
}

function paintWave(layer, wave) {
  const x = Math.round(wave.x);
  const y = Math.round(wave.y);
  layer.fillStyle(0x63344d).fillRect(x - 11, y + 3, 36, 3)
    .fillTriangle(x - 10, y + 4, x - 2, y - 6, x + 17, y + 3);
  layer.fillStyle(coral).fillRect(x - 11, y + 3, 23, 2)
    .fillPoints([{ x: x - 10, y: y + 3 }, { x: x - 2, y: y - 6 },
      { x: x + 9, y: y - 3 }, { x: x + 2, y: y - 2 }, { x: x - 3, y: y + 3 }], true);
  layer.fillStyle(amber).fillRect(x - 3, y - 5, 6, 1);
}

function showGhost(sprite, player, state, pose) {
  const facing = state.high ? state.facing : (pose?.facing ?? state.facing);
  const aimingUp = state.high || pose?.high;
  const frame = aimingUp ? 'diagonal' : pose ? 'front' : state.crouch ? 'crouch' : 'idle';
  sprite.setFrame(frame).setFlipX(facing < 0);
  sprite.setPosition(player.x + (aimingUp || pose ? facing * 1.8 : 0), player.y + 10);
  sprite.setScale(ghostScale, state.crouch && pose ? ghostScale * 0.8 : ghostScale);
}

function paintStar(graphics, star) {
  const angle = star.age * 0.006;
  const x = star.x;
  const y = star.y;
  const points = Array.from({ length: 8 }, (_, index) => {
    const ray = angle + index * Math.PI / 4;
    const radius = index % 2 ? 1 : 3.5;
    return { x: x + Math.cos(ray) * radius, y: y + Math.sin(ray) * radius };
  });
  graphics.fillStyle(mint).fillPoints(points, true);
  graphics.fillStyle(white).fillRect(x - 0.65, y - 0.65, 1.3, 1.3);
}

function paintPopcorn(layer, { x, y, emergency }, time, available) {
  if (emergency) {
    layer.fillStyle(0x463c5b).fillRect(x - 9, y + 2, 18, 8);
    layer.fillStyle(available ? amber : 0x796b82).fillRect(x - 9, y + 2, 18, 2);
    layer.fillRect(x - 1, y + 5, 2, 3);
  }
  if (!available) return;
  const top = Math.round(y - 4 + Math.sin(time / 160 + x) * 1.2);
  layer.fillStyle(0x31203f, 0.75).fillCircle(x, top + 5, 9);
  layer.fillStyle(0xe88774).fillRect(x - 5, top + 3, 10, 7);
  layer.fillStyle(0xffdf98).fillRect(x - 3, top + 3, 2, 7).fillRect(x + 2, top + 3, 2, 7);
  layer.fillStyle(0xffe6a3).fillRect(x - 5, top, 10, 4).fillRect(x - 3, top - 2, 3, 4).fillRect(x + 2, top - 3, 3, 5);
  layer.fillStyle(0xfff1cc).fillRect(x - 2, top - 1, 2, 2).fillRect(x + 3, top - 2, 2, 2);
}

const levelPosters = {
  train: 'art/tunel.png', mirrors: 'art/espejos.png', wheel: 'art/noria.png', backstage: 'art/tramoya.png',
  gallery: 'art/galeria.png', greenhouse: 'art/invernadero.png', fireworks: 'art/fuegos.png',
  carousel: 'art/carrusel.png', bigtop: 'art/carpa.png',
};

class ActionScene extends Phaser.Scene {
  startRun({ x, roof, width, name, track = 'recorrido' }) {
    this.levelWidth = width;
    this.cameras.main.setZoom(renderScale);
    this.physics.world.setBounds(0, 0, width, worldHeight);
    this.player = this.add.rectangle(x, roof - 10, 14, 20).setVisible(false);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    this.ghost = this.add.sprite(x, roof, 'fantasma', 'idle').setOrigin(0.5, 1).setDepth(5);
    this.shotLayer = this.add.graphics().setDepth(8);
    this.stars = [];
    this.ammo = createAmmo();
    this.ammoPacks = [];
    this.run = createRun();
    this.nextShot = 0;
    this.poseUntil = 0;
    this.elapsed = 0;
    this.defeatPlaying = false;
    this.dash = null;
    this.dashing = false;
    delete stage.dataset.defeat;
    title.textContent = name;
    stage.setAttribute('aria-label', name);
    this.showLife();
    this.showAmmo();
    bossLife.hidden = true;
    this.showPhaseControl('locked', 0);
    this.showDashControl('locked');
    this.showUnlock(false);
    result.hidden = true;
    retry.onclick = null;
    intro.hidden = true;
    playLayer.inert = false;
    this.music(track);
  }

  solid(x, y, width, height) {
    const solid = this.add.rectangle(x, y, width, height).setVisible(false);
    this.physics.add.existing(solid, true);
    this.physics.add.collider(this.player, solid);
    return solid;
  }

  showLife() {
    life.textContent = `Vida ${this.run.life}/3`;
  }

  showAmmo() {
    const empty = this.ammo.stars === 0;
    ammoCount.textContent = `✦ ${this.ammo.stars}`;
    ammoCount.setAttribute('aria-label', `${this.ammo.stars} de ${ammoCapacity} estrellas`);
    ammoCount.dataset.empty = String(empty);
    fire.dataset.empty = String(empty);
  }

  placeAmmo(packs, reserves) {
    const add = (locations, emergency) => locations.map(([x, roof = floor]) => ({ x, y: roof - 10, emergency, readyAt: 0 }));
    this.ammoPacks = [...add(packs, false), ...add(reserves, true)];
  }

  drawAmmo(time) {
    for (const pack of this.ammoPacks) {
      const near = Math.abs(this.player.x - pack.x) <= 12 && Math.abs(this.player.y - pack.y) <= 13;
      if (near && collectAmmo(this.ammo, pack, time)) {
        this.showAmmo();
        this.cue('hit');
      }
      const visible = pack.emergency ? isAmmoAvailable(this.ammo, pack, time) : time >= pack.readyAt;
      paintPopcorn(this.shotLayer, pack, time, visible);
    }
  }

  showBossLabel(label) {
    bossLife.hidden = false;
    bossLife.textContent = label;
  }

  showHintText(label) {
    if (hint.textContent !== label) hint.textContent = label;
  }

  takePhase() { return controls.take('phase'); }

  showUnlock(visible, ability = 'Desvanecerse') {
    if (visible) phaseNotice.textContent = `Nueva habilidad · ${ability}`;
    phaseNotice.hidden = !visible;
  }

  showDashControl(status) {
    const locked = status === 'locked';
    dashButton.hidden = locked;
    dashKey.hidden = locked;
    if (dashButton.dataset.state !== status) {
      dashButton.dataset.state = status;
      dashButton.setAttribute('aria-disabled', String(status !== 'ready'));
    }
  }

  enableDash(unlocked) {
    this.dash = createDash(unlocked);
    this.showDashControl(unlocked ? 'ready' : 'locked');
  }

  showPhaseControl(status, percent) {
    const locked = status === 'locked';
    phaseButton.hidden = locked;
    phaseKey.hidden = locked;
    if (locked) return;
    if (phaseButton.dataset.state !== status) {
      phaseButton.dataset.state = status;
      phaseButton.setAttribute('aria-disabled', String(status !== 'ready'));
    }
    phaseButton.style.setProperty('--phase-charge', `${percent}%`);
  }

  music(track) { void audio.select(track); }

  cue(effect) { void audio.playEffect(effect); }

  movePlayer(time, onPlatform = false) {
    const state = controls.read();
    const body = this.player.body;
    const grounded = body.blocked.down || body.touching.down || onPlatform;
    const jumpNow = controls.take('jump') && grounded && !state.crouch;
    if (this.dash) {
      const direction = this.dash.direction;
      const blocked = this.dashing && (direction < 0 ? body.blocked.left : body.blocked.right);
      const status = stepDash(this.dash, time, grounded, controls.take('dash'), state.facing, blocked, jumpNow && !this.dashing);
      this.dashing = status === 'active';
      this.showDashControl(status);
      body.setAllowGravity(!this.dashing);
      if (this.dashing) {
        body.setVelocity(this.dash.direction * dashSpeed, 0);
        return { ...state, facing: this.dash.direction, crouch: false };
      }
    }
    body.setVelocityX(state.move * 87);
    if (jumpNow) body.setVelocityY(-225);
    if (!state.jump && body.velocity.y < -145) body.setVelocityY(-145);
    return state;
  }

  fireStar(state, time, terrain, allowed = true) {
    const tapped = controls.take('fire');
    if (!allowed || (!tapped && !(state.fire && time >= this.nextShot))) return;
    this.nextShot = time + 155;
    if (!spendStar(this.ammo)) return;
    this.showAmmo();
    this.cue('shoot');
    const speed = state.high ? 155 : 219;
    const star = {
      x: this.player.x + state.facing * 12,
      y: this.player.y + 10 - (state.crouch ? 5 : state.high ? 13 : 7),
      vx: state.facing * speed,
      vy: state.high ? -speed : 0,
      age: 0,
    };
    if (!terrain.some(step => shotHitsElevation({ x: this.player.x, y: star.y }, star, step))) {
      this.stars.push(star);
    } else this.cue('impact');
    this.pose = { facing: state.facing, high: state.high };
    this.poseUntil = time + 85;
  }

  drawPlayer(state, time, seconds) {
    const camera = this.cameras.main;
    const halfWidth = camera.displayWidth / 2;
    const center = Phaser.Math.Clamp(this.player.x + 33, halfWidth, this.levelWidth - halfWidth);
    camera.centerOn(center, worldHeight / 2);
    showGhost(this.ghost, this.player, state, time < this.poseUntil ? this.pose : null);
    this.ghost.setAlpha(time < this.run.immuneUntil && Math.floor(time / 65) % 2 ? 0.4 : 1);
    this.shotLayer.clear();
    if (this.dashing) {
      const { x, y } = this.player;
      const direction = this.dash.direction;
      for (let afterimage = 1; afterimage <= 3; afterimage++) {
        this.shotLayer.fillStyle(amber, 0.54 / afterimage)
          .fillRect(x - direction * (8 + 7 * afterimage) - 5, y - 9 + afterimage * 4, 10, 2);
      }
    }
    this.drawAmmo(time);
    this.stars = this.stars.filter(star => this.updateStar(star, time, seconds));
  }

  damagePlayer(time) {
    if (!damage(this.run, time)) return false;
    if (this.run.status === 'playing') this.cue('hurt');
    this.showLife();
    return true;
  }

  finishDefeat(message, action) {
    if (this.defeatPlaying) return;
    this.defeatPlaying = true;
    this.player.body.stop();
    this.player.body.enable = false;
    this.music(null);
    this.cue('death');
    clearInput();
    playLayer.inert = true;
    stage.dataset.defeat = 'true';

    const ghost = this.ghost;
    const { x, y } = ghost;
    const particles = this.add.graphics().setDepth(10);
    ghost.setTexture(defeatTexture(this.textures)).setScale(ghostScale).setAlpha(1).setDepth(11);
    this.tweens.addCounter({
      from: 0, to: defeatDuration, duration: defeatDuration,
      onUpdate: tween => {
        const time = tween.getValue();
        const frame = defeatFrame(time);
        ghost.setPosition(x, y - frame.rise)
          .setScale(ghostScale * frame.scaleX, ghostScale * frame.scaleY)
          .setRotation(frame.rotation).setAlpha(frame.alpha);
        particles.clear();
        if (time < 790 || frame.embers >= 1) return;
        for (let index = 0; index < 9; index++) {
          const angle = index * 2.4;
          const radius = (8 + index * 0.8) * frame.embers;
          const sparkX = x + Math.cos(angle) * radius;
          const sparkY = y - 45 + Math.sin(angle) * radius - 10 * frame.embers;
          particles.fillStyle(index % 3 ? mint : amber, (1 - frame.embers) * 0.9)
            .fillRect(sparkX, sparkY, index % 2 + 1, index % 2 + 1);
        }
      },
      onComplete: () => {
        particles.destroy();
        this.finishScreen('El fantasma se quedó sin vida', message, { action });
      },
    });
  }

  finishScreen(heading, message, {
    label = 'Reintentar', next, complete = false, action = () => this.scene.restart(),
  } = {}) {
    this.player.body.stop();
    this.music(null);
    clearInput();
    playLayer.inert = true;
    result.dataset.kind = next ? 'next' : complete ? 'complete' : 'defeat';
    result.dataset.area = next ?? '';
    resultStage.textContent = next ? 'Nivel completado' : complete ? 'Feria completada' : `Fin del intento · ${title.textContent}`;
    resultArt.src = next ? levelPosters[next] : complete ? 'art/feria.png' : 'art/icon-512.png';
    resultTitle.textContent = heading;
    resultText.textContent = message;
    retry.textContent = label;
    retry.disabled = false;
    retry.onclick = () => {
      retry.disabled = true;
      clearInput();
      action();
    };
    result.hidden = false;
    retry.focus({ preventScroll: true });
  }
}

class Fair extends ActionScene {
  constructor() { super('fair'); }

  preload() {
    this.load.image('feria', 'art/feria.png');
    this.load.image('fantasma', 'art/fantasma.png');
    this.load.image('personajes', 'art/personajes.png');
  }

  create() {
    addArtFrames(this);
    this.startRun({ x: 74, roof: floor, width: worldWidth, name: 'Feria nocturna' });
    this.placeAmmo([[165], [392, 121], [587, 135], [1016, 119], [1187, 135],
      [1428], [1708], [1888, 118], [2098, 135]],
    [...checkpoints.map(({ target }) => [target.x - 96]), [bellowsMark - 60]]);
    addFair(this);
    this.solid(worldWidth / 2, (worldHeight + floor) / 2, worldWidth, worldHeight - floor);
    for (const step of steps) this.solid(step.x + step.width / 2, step.y + step.height / 2, step.width, step.height);
    this.gates = checkpoints.map(spec => ({
      ...spec, open: false, wall: this.solid(spec.x, floor / 2, 10, floor),
    }));
    this.arenaGate = this.solid(arenaEntry - 20, floor / 2, 10, floor);
    this.arenaGate.body.enable = false;
    this.solid(organX - 48, floor / 2, 10, floor);
    this.organ = this.add.image(organX, floor, 'personajes', 'organ').setOrigin(0.5, 1)
      .setScale(organScale).setFlipX(true);

    addLanternTexture(this);
    this.enemies = enemies.map((spec, index) => {
      const toy = spec.kind === 'toy';
      const centerY = floor - (toy ? 12 : 39);
      const sprite = toy ? this.add.image(spec.x, centerY, 'personajes', 'toy').setScale(0.059).setOrigin(0.5, 0.55)
        : this.add.image(spec.x, centerY, 'lantern').setScale(0.5);
      const phase = index * 1.3;
      return { ...spec, centerY, sprite, health: toy ? 2 : 1, phase, flashUntil: 0, patrol: createPatrol(phase, spec.pace) };
    });
    this.corridors = corridors.map(spec => ({ ...spec, note: null, at: null, readyAt: 0 }));
    this.boss = null;
    this.bossShots = [];
    this.showHint();
  }

  showHint() {
    const x = this.player.x;
    const goal = this.gates.find(gate => !gate.open);
    let instructions = x < 166 ? 'Salta el escalón y recoge palomitas para recargar estrellas.'
      : 'Dispara al juguete de cuerda y sigue hacia los puestos.';
    if (this.boss) {
      if (isExposed(this.boss)) instructions = 'Fuelle expuesto. Desde la marca dorada, dispara en diagonal.';
      else if (this.boss.phase === 'exposed') instructions = 'El fuelle vuelve a cerrarse.';
      else instructions = this.boss.pattern === 'high'
        ? 'Tubos encendidos. Agáchate para esquivar las notas.'
        : 'El organillo se comprime. Salta cuando se acerque la onda.';
    } else if (!goal) instructions = 'El camino está abierto. Sigue hasta el organillo.';
    else if (x >= goal.target.x - 125) instructions = 'Desde el escalón, apunta arriba y dispara en diagonal a la diana.';
    else if (this.corridors.some(lane => x >= lane.start - 4 && x < lane.source + 24)) {
      instructions = 'Cuando se iluminen los puestos, mantén el joystick abajo para esquivar la nota.';
    } else if (x > checkpoints[0].x) instructions = 'En los puestos patrullan juguetes y faroles encantados.';
    this.showHintText(instructions);
  }

  showResult(won) {
    if (won) {
      this.finishScreen('¡Organillo derrotado!', 'Ahora toca cruzar el túnel saltando de vagón en vagón.', {
        label: 'Nivel 2 · Tren fantasma', next: 'train', action: () => this.scene.start('train'),
      });
    } else {
      this.finishDefeat('Vuelve a intentarlo desde la entrada.');
    }
  }

  update(time, delta) {
    if (this.run.status !== 'playing') return;
    const state = this.movePlayer();
    const seconds = Math.min(delta, 34) / 1000;

    this.elapsed += seconds;
    this.updateEnemies(time, seconds);
    for (const lane of this.corridors) this.updateNote(lane, time, seconds);
    this.updateBoss(time, seconds);

    this.fireStar(state, time, steps);
    this.drawPlayer(state, time, seconds);
    this.drawObstacles(time);

    const enemyContact = this.enemies.some(enemy => enemy.health > 0 && hitsPlayer(
      { x: enemy.sprite.x, y: enemy.sprite.y, rx: 9, ry: 10 }, this.player, state.crouch));
    const laneHit = this.corridors.find(lane => lane.note && hitsPlayer(lane.note, this.player, state.crouch));
    const bossHit = this.bossShots.find(shot => !shot.spent && hitsPlayer(shot, this.player, state.crouch));
    if ((enemyContact || laneHit || bossHit) && this.damagePlayer(time)) {
      if (laneHit) laneHit.note = null;
      if (bossHit) bossHit.spent = true;
      this.showLife();
      if (this.run.status === 'lost') this.showResult(false);
    }
    this.showHint();
  }

  updateEnemies(time, seconds) {
    for (const enemy of this.enemies) {
      if (!enemy.health) continue;
      advancePatrol(enemy.patrol, seconds);
      const stride = enemy.patrol.angle;
      const bob = enemy.kind === 'toy' ? Math.abs(Math.sin(this.elapsed * 13 + enemy.phase)) * 1.6
        : Math.sin(this.elapsed * 3.2 + enemy.phase) * 7;
      enemy.sprite.setPosition(enemy.x + Math.sin(stride) * enemy.range, enemy.centerY - bob);
      enemy.sprite.setFlipX(Math.cos(stride) > 0).setAlpha(time < enemy.flashUntil ? 0.45 : 1);
    }
  }

  updateNote(lane, time, seconds) {
    if (lane.note) {
      lane.note.x -= 108 * seconds;
      if (lane.note.x < lane.start + 5) lane.note = null;
    }
    if (lane.at !== null && time >= lane.at) {
      if (this.player.x < lane.source - 14) lane.note = { x: lane.source, y: floor - 26, rx: 5, ry: 4 };
      lane.at = null;
      lane.readyAt = time + 2700;
    }
    if (lane.at === null && time >= lane.readyAt && this.player.x >= lane.start && this.player.x < lane.source - 14) {
      lane.at = time + 620;
    }
  }

  updateBoss(time, seconds) {
    const entered = !this.boss && this.player.x >= arenaEntry;
    if (entered) {
      this.boss = createOrganFight(time);
      void audio.select('duelo');
      this.arenaGate.body.enable = true;
      this.showBossLife();
    }
    if (!this.boss) return;
    const phase = advanceOrgan(this.boss, time);
    if (entered || phase === 'warning') void audio.playEffect(this.boss.pattern);
    if (phase === 'attack') {
      this.nextBossShot = time;
      this.bossVolley = this.boss.pattern === 'high' ? 3 : 1;
    } else if (phase === 'exposed') {
      this.bossShots = [];
    }
    if (this.boss.phase === 'attack' && this.bossVolley && time >= this.nextBossShot) {
      const high = this.boss.pattern === 'high';
      this.bossShots.push({
        x: bellows.x + 14, y: floor - (high ? 26 : 6), rx: high ? 5 : 8, ry: high ? 4 : 6,
        speed: high ? 125 : 112, high,
      });
      this.bossVolley -= 1;
      this.nextBossShot = time + 165;
    }
    for (const shot of this.bossShots) shot.x -= shot.speed * seconds;
    this.bossShots = this.bossShots.filter(shot => !shot.spent && shot.x >= arenaEntry - 28);
    const compress = this.boss.phase === 'warning' && this.boss.pattern === 'low';
    this.organ.setScale(organScale, organScale * (compress ? 0.83 : 1));
  }

  showBossLife() {
    this.showBossLabel(`Organillo ${this.boss.life}/6`);
  }

  updateStar(star, time, seconds) {
    const previous = { x: star.x, y: star.y };
    star.x += star.vx * seconds;
    star.y += star.vy * seconds;
    star.age += seconds * 1000;
    if (steps.some(step => shotHitsElevation(previous, star, step))) {
      void audio.playEffect('impact');
      return false;
    }
    const enemy = this.enemies.find(({ health, sprite }) => health > 0
      && Math.abs(star.x - sprite.x) < 11 && Math.abs(star.y - sprite.y) < 11);
    if (enemy) {
      void audio.playEffect('impact');
      enemy.health -= 1;
      enemy.flashUntil = time + 100;
      if (!enemy.health) enemy.sprite.setVisible(false);
      return false;
    }
    const gate = this.gates.find(candidate => openGate(candidate, star));
    if (gate) {
      void audio.playEffect('hit');
      gate.wall.body.enable = false;
      return false;
    }
    if (this.boss && hitBellows(this.boss, star, bellows, time)) {
      void audio.playEffect('hit');
      this.showBossLife();
      if (this.boss.life === 0) {
        this.run.status = 'won';
        this.showResult(true);
      }
      return false;
    }
    if (this.boss && star.x > bellows.x + 14) {
      if (star.y >= floor - this.organ.displayHeight && star.y <= floor) void audio.playEffect('impact');
      return false;
    }
    if (star.x < -5 || star.x > worldWidth + 5 || star.y < -5) return false;
    paintStar(this.shotLayer, star);
    return true;
  }

  drawObstacles(time) {
    const layer = this.shotLayer;
    for (const lane of this.corridors) {
      if (lane.at !== null) {
        const size = 2 + Math.floor((lane.at - time) / 180);
        layer.fillStyle(coral);
        for (let x = lane.source - 26; x <= lane.source; x += 13) layer.fillCircle(x, 109, size);
      }
      if (lane.note) paintNote(layer, lane.note);
    }
    for (const { target, open, x } of this.gates) {
      layer.lineStyle(1, 0x987759).lineBetween(target.x, 62, target.x, target.y);
      layer.fillStyle(open ? mint : amber).fillCircle(target.x, target.y, 7);
      layer.fillStyle(0x98556d).fillCircle(target.x, target.y, 4);
      layer.fillStyle(open ? white : amber).fillRect(target.x - 1, target.y - 1, 2, 2);
      if (!open) this.drawGate(x);
    }
    if (!this.boss) return;
    if (this.boss.phase !== 'won') this.drawGate(arenaEntry - 20);
    if (this.boss.phase === 'warning') {
      if (this.boss.pattern === 'high') {
        layer.fillStyle(amber).fillCircle(organX - 1, 79, 3)
          .fillCircle(organX - 10, 82, 2).fillCircle(organX + 8, 84, 2);
      } else {
        layer.fillStyle(coral).fillRect(bellows.x - 24, floor - 4, 72, 2);
      }
    }
    if (isExposed(this.boss)) {
      layer.fillStyle(time < this.boss.immuneUntil ? white : amber, 0.36).fillCircle(bellows.x, bellows.y, 12);
      layer.lineStyle(1.25, white).strokeCircle(bellows.x, bellows.y, 10);
      layer.fillStyle(amber).fillRect(bellows.x - 1, bellows.y - 1, 2, 2);
    }
    for (const shot of this.bossShots) {
      if (shot.high) paintNote(layer, shot);
      else paintWave(layer, shot);
    }
  }

  drawGate(x) {
    const layer = this.shotLayer;
    layer.fillStyle(0x39263f).fillRect(x - 8, 88, 16, floor - 88);
    layer.fillStyle(0x9b6b66).fillRect(x - 8, 86, 2, floor - 86)
      .fillRect(x + 6, 86, 2, floor - 86).fillRect(x - 8, 91, 16, 2)
      .fillRect(x - 6, 127, 12, 2);
    layer.fillStyle(amber).fillRect(x - 2, 124, 4, 5);
  }
}

const gameSurface = document.querySelector('#game');

function canvasWidth() {
  const { width, height } = gameSurface.getBoundingClientRect();
  return width && height ? Math.round(canvasHeight * width / height) : 960;
}

const gameConfig = {
  type: Phaser.CANVAS,
  parent: 'game',
  width: canvasWidth(),
  height: canvasHeight,
  pixelArt: true,
  backgroundColor: '#171b3c',
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 620 } } },
  callbacks: {
    postBoot(game) {
      new ResizeObserver(() => {
        const width = canvasWidth();
        if (game.scale.gameSize.width !== width) game.scale.setGameSize(width, canvasHeight);
      }).observe(gameSurface);
    },
  },
  scene: [Fair, createTrainScene(ActionScene, { paintWave, paintStar, addLanternTexture }),
    ...createBonusScenes(ActionScene, { paintWave, paintStar, addLanternTexture })],
};

startButton.disabled = false;
startButton.addEventListener('click', () => {
  startButton.disabled = true;
  startButton.textContent = 'Abriendo la feria…';
  clearInput();
  void audio.activate();
  new Phaser.Game(gameConfig);
}, { once: true });
