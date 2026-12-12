export function createRun() {
  return { life: 3, immuneUntil: 0, status: 'playing' };
}

export function damage(run, time) {
  if (run.status !== 'playing' || time < run.immuneUntil) return false;
  run.life -= 1;
  run.immuneUntil = time + 1100;
  if (run.life === 0) run.status = 'lost';
  return true;
}

export function hitsPlayer(hazard, player, crouch) {
  const feet = player.y + 10;
  const head = feet - (crouch ? 20 : 24);
  return Math.abs(player.x - hazard.x) < 7 + hazard.rx
    && hazard.y + hazard.ry > head && hazard.y - hazard.ry < feet;
}

export function openGate(gate, star) {
  if (gate.open || star.vy >= 0 || Math.hypot(star.x - gate.target.x, star.y - gate.target.y) > 8) return false;
  gate.open = true;
  return true;
}

function randomPace(basePace, random) {
  return basePace * (0.75 + 0.6 * random());
}

export function createPatrol(angle, basePace, random = Math.random) {
  return { angle, basePace, pace: randomPace(basePace, random) };
}

export function advancePatrol(patrol, seconds, random = Math.random) {
  const previousTurn = Math.floor((patrol.angle + Math.PI / 2) / Math.PI);
  patrol.angle += patrol.pace * seconds;
  const nextTurn = Math.floor((patrol.angle + Math.PI / 2) / Math.PI);
  if (nextTurn !== previousTurn) patrol.pace = randomPace(patrol.basePace, random);
}

function crossingTimes(start, end, lower, upper) {
  if (start === end) return start >= lower && start <= upper ? [0, 1] : [1, 0];
  const first = (lower - start) / (end - start);
  const last = (upper - start) / (end - start);
  return [Math.min(first, last), Math.max(first, last)];
}

export function shotHitsElevation(start, end, elevation) {
  const padding = 2;
  const [enterX, leaveX] = crossingTimes(start.x, end.x,
    elevation.x - padding, elevation.x + elevation.width + padding);
  const [enterY, leaveY] = crossingTimes(start.y, end.y,
    elevation.y - padding, elevation.y + elevation.height + padding);
  return Math.max(0, enterX, enterY) <= Math.min(1, leaveX, leaveY);
}
