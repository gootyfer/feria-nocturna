export const stages = [
  {
    key: 'carousel', name: 'Carrusel de las tormentas', art: 'carrusel', width: 1915, arena: 1430,
    gaps: [[252, 340], [618, 777], [1037, 1128], [1215, 1303]],
    curtains: [501, 914], bridge: { x: 682, y: 138, width: 44, travel: 23, cycle: 830 },
    steps: [[389, 135, 66], [800, 133, 52], [1321, 134, 61]],
    riders: [[415, 135], [574, 148, true], [835, 133, true], [982], [1169, 148, true], [1357, 134]],
    packs: [[381], [552], [824, 133], [1151], [1359, 134], [1478]],
    reserves: [[1528], [1702], [1815]], traps: [[452, 'bolt'], [871, 'high'], [983, 'low'], [1374, 'bolt']],
  },
  {
    key: 'bigtop', name: 'Carpa de Medianoche', art: 'carpa', width: 2160, arena: 1580,
    gaps: [[259, 351], [613, 706], [987, 1143], [1304, 1394]],
    curtains: [497, 795, 1218, 1825], bridge: { x: 1041, y: 134, width: 42, travel: 12, cycle: 940 },
    steps: [[382, 134, 55], [733, 131, 41], [852, 130, 77], [1434, 127, 67]],
    riders: [[416, 134], [565, 148, true], [759, 131, true], [895, 130], [1171, 148, true], [1266], [1456, 127, true]],
    packs: [[395, 134], [574], [759, 131], [913, 130], [1246], [1477, 127], [1545], [1880]],
    reserves: [[1630], [1750], [1978], [2051]], traps: [[437, 'bolt'], [547, 'low'], [814, 'high'], [943, 'bolt'], [1190, 'low'], [1506, 'bolt']],
  },
];

export const finaleBeats = [0, 545, 1110];

export function startShow(time) {
  return { act: 0, round: 0, beat: 0, crossed: false, phase: 'warning', since: time, until: time + 880, leapSince: time };
}

export function advanceShow(boss, time, circus) {
  if (boss.phase === 'won' || time < boss.until) return null;
  boss.since = time;
  if (boss.phase === 'warning') {
    boss.phase = 'attack';
    boss.until = time + (circus ? 1750 : 1320);
  } else if (boss.phase === 'attack') {
    boss.phase = 'open';
    boss.beat = 0;
    boss.until = time + (circus && boss.act === 2 ? 5200 : circus ? 4350 : 3400);
  } else {
    boss.phase = 'warning';
    boss.round += 1;
    boss.leapSince = time;
    boss.beat = 0;
    boss.until = time + 880;
  }
  return boss.phase;
}

export function hitShow(boss, star, target, time, circus) {
  if (boss.phase !== 'open' || time >= boss.until || !star.board || !(star.airAt >= boss.leapSince)) return false;
  if (circus && boss.act === 1 && !boss.crossed) return false;
  if (circus && boss.act === 2 && (boss.beat !== 3 || star.airAt < boss.thirdBeatAt)) return false;
  if (Math.sign(star.vx) !== target.direction || (target.diagonal ? star.vy >= 0 : star.vy !== 0)) return false;
  if (Math.hypot(star.x - target.x, star.y - target.y) > 10) return false;

  boss.act += 1;
  boss.phase = boss.act === (circus ? 3 : 4) ? 'won' : 'recover';
  boss.until = time + 700;
  return true;
}
