export const trainExtension = 640;

export const wagons = [
  { start: 34, end: 242, roof: 140 },
  { start: 278, end: 450, roof: 135 },
  { start: 492, end: 650, roof: 138 },
  { start: 699, end: 862, roof: 131 },
  { start: 903, end: 1078, roof: 137 },
  { start: 1117, end: 1287, roof: 130 },
  { start: 1332, end: 1482, roof: 134 },
  { start: 1521, end: 1690, roof: 128 },
  { start: 1733, end: 1929, roof: 136 },
  { start: 1332 + trainExtension, end: 1720 + trainExtension, roof: 135 },
];

export function wagonAt(x) {
  return wagons.find(wagon => x >= wagon.start && x <= wagon.end) ?? null;
}

const warningTime = 740;
const attackTime = 1850;
const openingTime = 2400;
const opposite = pattern => pattern === 'high' ? 'low' : 'high';

export const engineSwitches = [
  { x: 1444 + trainExtension, y: 128, high: false, direction: -1, cue: 'Desvío a la izquierda. Gírate y dispara de frente.' },
  { x: 1547 + trainExtension, y: 96, high: true, direction: 1, cue: 'Desvío elevado. Desde la marca dorada, dispara en diagonal.' },
  { x: 1579 + trainExtension, y: 128, high: false, direction: 1, cue: 'Último desvío. Desde la marca dorada, dispara de frente a la derecha.' },
];

export function createEngine(time) {
  return {
    switches: 0, pattern: 'high', firstPattern: 'high', attackIndex: 0, phase: 'warning',
    nextAt: time + warningTime,
  };
}

export function advanceEngine(engine, time) {
  if (engine.phase === 'won' || time < engine.nextAt) return null;
  if (engine.phase === 'warning') {
    engine.phase = 'attack';
    engine.nextAt = time + attackTime;
  } else if (engine.phase === 'attack' && engine.attackIndex === 1) {
    engine.phase = 'switch';
    engine.nextAt = time + openingTime + 1700;
  } else {
    const newPair = engine.phase === 'switch' || engine.phase === 'braking';
    if (newPair) engine.firstPattern = opposite(engine.firstPattern);
    engine.attackIndex = newPair ? 0 : 1;
    engine.pattern = newPair ? engine.firstPattern : opposite(engine.firstPattern);
    engine.phase = 'warning';
    engine.nextAt = time + warningTime;
  }
  return engine.phase;
}

export function activateSwitch(engine, star, time) {
  if (engine.phase !== 'switch') return false;
  const target = engineSwitches[engine.switches];
  if (!target || target.direction !== Math.sign(star.vx) || target.high !== (star.vy < 0)
      || Math.hypot(star.x - target.x, star.y - target.y) > 9) return false;
  engine.switches += 1;
  engine.phase = engine.switches === engineSwitches.length ? 'won' : 'braking';
  engine.nextAt = time + 640;
  return true;
}
