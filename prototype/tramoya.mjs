export const phaseDuration = 1200;
export const phaseRecharge = 2200;
export const puppeteerLife = 6;

export function createPhase(unlocked) {
  return { unlocked, endsAt: 0, readyAt: 0 };
}

export function phaseStatus(phase, time) {
  if (!phase.unlocked) return 'locked';
  if (time < phase.endsAt) return 'active';
  return time < phase.readyAt ? 'cooling' : 'ready';
}

export function activatePhase(phase, time) {
  if (phaseStatus(phase, time) !== 'ready') return false;
  phase.endsAt = time + phaseDuration;
  phase.readyAt = phase.endsAt + phaseRecharge;
  return true;
}

export function overlapsCurtain(x, curtain) {
  return Math.abs(x - curtain.x) < curtain.width / 2 + 7;
}

export function materializeAt(x, lastFreeX, curtains) {
  const curtain = curtains.find(candidate => overlapsCurtain(x, candidate));
  if (!curtain) return x;
  return curtain.x + (lastFreeX < curtain.x ? -1 : 1) * (curtain.width / 2 + 8);
}

export function createPuppeteer(time) {
  return { life: puppeteerLife, side: 'right', pattern: 'high', phase: 'warning', startedAt: time, nextAt: time + 850 };
}

export function puppeteerEncore(boss) {
  return boss.life <= puppeteerLife / 2;
}

export function puppeteerVolley(boss) {
  const first = { kind: boss.pattern, delay: 0 };
  const second = boss.pattern === 'high' ? 'low' : 'high';
  if (!puppeteerEncore(boss)) return [first, { kind: second, delay: 680 }];
  const vertical = boss.pattern === 'high' ? 'drop' : 'rise';
  return [first, { kind: vertical, delay: 540 }, { kind: second, delay: 1120 }];
}

export function advancePuppeteer(boss, time) {
  if (boss.phase === 'won' || time < boss.nextAt) return null;
  if (boss.phase === 'warning') {
    boss.phase = 'attack';
    boss.nextAt = time + (puppeteerEncore(boss) ? 2030 : 1670);
  } else if (boss.phase === 'attack') {
    boss.phase = 'exposed';
    boss.nextAt = time + (puppeteerEncore(boss) ? 2200 : 2550);
  } else {
    boss.side = boss.side === 'right' ? 'left' : 'right';
    boss.pattern = boss.pattern === 'high' ? 'low' : 'high';
    boss.phase = 'warning';
    boss.nextAt = time + 850;
  }
  boss.startedAt = time;
  return boss.phase;
}

export function cutString(boss, star, weak, time) {
  if (boss.phase !== 'exposed' || star.vy !== 0 || Math.hypot(star.x - weak.x, star.y - weak.y) > 10) return false;
  boss.life -= 1;
  boss.phase = boss.life ? 'recover' : 'won';
  boss.nextAt = time + 430;
  return true;
}
