import {
  activatePhase, createPhase, materializeAt, overlapsCurtain,
  phaseDuration, phaseRecharge, phaseStatus,
} from './tramoya.mjs?v=duelo-2';

export function makeCurtains(scene, unlocked, positions, floor) {
  scene.phase = createPhase(unlocked);
  scene.lastFreeX = scene.player.x;
  scene.wasActive = false;
  scene.curtains = positions.map(x => ({
    x, width: 16, wall: scene.solid(x, floor / 2, 16, floor),
  }));
  scene.terrain.push(...scene.curtains.map(curtain => ({
    x: curtain.x - curtain.width / 2, y: 0, width: curtain.width, height: floor,
  })));
  scene.curtainArt = scene.add.graphics().setDepth(4);
}

export function updateCurtains(scene, time) {
  const { phase, player } = scene;
  if (scene.takePhase()) activatePhase(phase, time);
  const status = phaseStatus(phase, time);
  const active = status === 'active';
  if (scene.wasActive && !active) {
    const safeX = materializeAt(player.x, scene.lastFreeX, scene.curtains);
    if (safeX !== player.x) {
      const verticalSpeed = player.body.velocity.y;
      player.body.reset(safeX, player.y);
      player.body.setVelocityY(verticalSpeed);
    }
  }
  if (active !== scene.wasActive) {
    for (const curtain of scene.curtains) curtain.wall.body.enable = !active;
  }
  scene.wasActive = active;
  if (!scene.curtains.some(curtain => overlapsCurtain(player.x, curtain))) scene.lastFreeX = player.x;

  let charge = 100;
  if (active) charge *= (phase.endsAt - time) / phaseDuration;
  if (status === 'cooling') charge *= 1 - (phase.readyAt - time) / phaseRecharge;
  scene.showPhaseControl(status, Math.round(charge));
  return active;
}

export function paintCurtains(scene, time, active, floor) {
  const layer = scene.curtainArt;
  layer.clear();
  const camera = scene.cameras.main.worldView;
  for (const { x } of scene.curtains) {
    if (x + 12 < camera.left || x - 12 > camera.right) continue;
    layer.fillStyle(0x512981, active ? 0.25 : 0.74).fillRect(x - 8, 12, 16, floor - 12);
    layer.fillStyle(0xbb79ff, active ? 0.38 : 0.87).fillRect(x - 7, 12, 2, floor - 12);
    for (let y = 15; y < floor - 4; y += 8) {
      const wave = Math.round(Math.sin(time / 145 + y / 12) * 4);
      layer.fillStyle(0xff9eee, active ? 0.48 : 0.78).fillRect(x + wave, y, 3, 4);
    }
    layer.fillStyle(0xffcd78).fillRect(x - 11, 9, 22, 3);
  }
}
