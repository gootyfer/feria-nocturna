export const mirrorExtension = 480;
export const mirrorFrames = [999, 1146, 1285].map(x => x + mirrorExtension);
const mirrorOrder = [0, 2, 1, 0, 1, 2];

export function createMirror(time) {
  return { life: 4, phase: 'warning', index: 0, step: 0, nextIndex: 2, pattern: 'high', nextAt: time + 850 };
}

export function advanceMirror(boss, time) {
  if (boss.phase === 'won' || time < boss.nextAt) return null;
  if (boss.phase === 'warning') {
    boss.phase = 'crossing';
    boss.crossAt = time;
    boss.nextAt = time + 1250;
  } else if (boss.phase === 'crossing') {
    boss.index = boss.nextIndex;
    boss.phase = 'exposed';
    boss.nextAt = time + 2100;
  } else {
    boss.step += 1;
    boss.nextIndex = mirrorOrder[(boss.step + 1) % mirrorOrder.length];
    boss.pattern = boss.step % 2 ? 'low' : 'high';
    boss.phase = 'warning';
    boss.nextAt = time + 850;
  }
  return boss.phase;
}

export function hitMirror(boss, star, time) {
  if (boss.phase !== 'exposed' || star.vy !== 0 || Math.hypot(star.x - mirrorFrames[boss.index], star.y - 141) > 9) return false;
  boss.life -= 1;
  boss.phase = boss.life ? 'recover' : 'won';
  boss.nextAt = time + 480;
  return true;
}

export function liftHeight(time, cycle, bottom, top) {
  const phase = ((time % cycle) + cycle) % cycle / cycle;
  const progress = Math.max(0, Math.min(1, (phase - 0.21) / 0.23, (0.92 - phase) / 0.22));
  return bottom + (top - bottom) * progress;
}

export function noriaHit(boss, weak, star, fromLift) {
  if (!boss.opened || !fromLift || star.vy !== 0 || Math.hypot(star.x - weak.x, star.y - weak.y) > 11) return false;
  boss.life -= 1;
  boss.opened = false;
  return true;
}
