const warningTime = 850;
const attackTime = 1850;
const openTime = 2250;

function randomPattern(random) {
  return random() < 0.5 ? 'high' : 'low';
}

export function createOrganFight(time, random = Math.random) {
  return {
    life: 6, phase: 'warning', pattern: randomPattern(random), repeatCount: 1,
    nextAt: time + warningTime, hits: 0, immuneUntil: 0,
  };
}

export function advanceOrgan(boss, time, random = Math.random) {
  if (boss.phase === 'won' || time < boss.nextAt) return null;
  if (boss.phase === 'warning') {
    boss.phase = 'attack';
    boss.nextAt = time + attackTime;
  } else if (boss.phase === 'attack') {
    boss.phase = 'exposed';
    boss.hits = 0;
    boss.nextAt = time + openTime;
  } else {
    boss.phase = 'warning';
    const nextPattern = boss.repeatCount < 2 ? randomPattern(random) : (boss.pattern === 'high' ? 'low' : 'high');
    boss.repeatCount = nextPattern === boss.pattern ? boss.repeatCount + 1 : 1;
    boss.pattern = nextPattern;
    boss.nextAt = time + warningTime;
  }
  return boss.phase;
}

export function isExposed(boss) {
  return boss.phase === 'exposed' && boss.hits < 2;
}

export function hitBellows(boss, star, bellows, time) {
  if (!isExposed(boss) || star.vy >= 0 || time < boss.immuneUntil
      || Math.hypot(star.x - bellows.x, star.y - bellows.y) > 10) return false;
  boss.life -= 1;
  boss.hits += 1;
  boss.immuneUntil = time + 220;
  if (boss.life === 0) boss.phase = 'won';
  else if (boss.hits === 2) boss.nextAt = Math.min(boss.nextAt, time + 300);
  return true;
}
