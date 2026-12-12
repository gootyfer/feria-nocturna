export const routeFloor = 148;

function target(x, y, direction, label, roof = routeFloor, frontDistance = 38) {
  const diagonal = y !== routeFloor - 7;
  const launch = diagonal ? x - direction * (12 + roof - 13 - y) : x - direction * frontDistance;
  return { x, y, direction, diagonal, launch, roof, label };
}

function gate(x, goalX, y, roof) {
  return { x, target: target(goalX, y, 1, 'Dispara en diagonal desde la marca dorada.', roof) };
}

function shot(kind, delay = 0, reverse = false) {
  return { kind, delay, reverse };
}

export const attractions = [
  {
    key: 'gallery', name: 'Galería de tiro', art: 'galeria', boss: 'La Diana Mayor', width: 1900, arena: 1480,
    colors: [0x204052, 0x66b2b1, 0xffc974], gaps: [],
    steps: [[167, 134, 64], [610, 130, 73], [873, 135, 62], [1169, 128, 83]],
    curtains: [350, 814, 1320, 1635], gates: [gate(552, 518, 96), gate(1120, 1082, 94)],
    traps: [[233, 'high'], [772, 'low'], [1004, 'high'], [1278, 'low'], [1416, 'high']],
    riders: [[198, 134], [624, 130, true], [723], [900, 135], [1197, 128, true], [1284], [1771, 148, true]],
    packs: [[286], [658, 130], [950], [1241, 128], [1408], [1723]],
    reserves: [[450], [1018], [1552], [1702], [1785]],
    routeHint: 'Lee las luces de las casetas. Las dianas abren las verjas y los telones se cruzan con Desvanecerse.',
    bossAt: 278, size: [95, 98], opensFor: 2600, warningFor: 810,
    goals: [
      target(103, 94, 1, 'Apunta en diagonal al seguro dorado.'),
      target(236, 141, -1, 'Cruza el telón. Dispara al pestillo de frente hacia la izquierda.'),
      target(269, 141, 1, 'El centro de la diana se ha abierto. Dispara de frente.'),
      target(116, 87, 1, 'Vuelve al otro lado. El seguro de arriba está activo.'),
      target(230, 141, -1, 'Destraba el pestillo desde la derecha.'),
      target(264, 96, 1, 'El seguro superior de la diana queda a la derecha del telón.'),
      target(277, 141, 1, '¡Última apertura! Dispara de frente al centro.'),
    ],
    turns: [3, 5],
    patterns: [
      [shot('high'), shot('low', 690), shot('drop', 1280)],
      [shot('low'), shot('high', 720), shot('rise', 1320)],
      [shot('high'), shot('drop', 600), shot('low', 1180)],
    ],
  },
  {
    key: 'greenhouse', name: 'Invernadero de los sustos', art: 'invernadero', boss: 'Reina Zarza', width: 2060, arena: 1620,
    colors: [0x1d4140, 0x76ad76, 0xffb5c7],
    gaps: [[307, 343], [615, 651], [943, 980], [1368, 1408]],
    steps: [[157, 132, 66], [375, 131, 72], [701, 133, 66], [1032, 126, 62], [1230, 132, 55], [1750, 127, 49]],
    curtains: [505, 1136, 1732, 1896], gates: [gate(866, 836, 98), gate(1518, 1482, 94)],
    traps: [[240, 'root'], [447, 'drop'], [714, 'drop'], [911, 'root'], [1035, 'high'], [1290, 'root'], [1561, 'drop']],
    riders: [[185, 132], [390, 131, true], [570], [744, 133, true], [1010], [1266, 132], [1448, 148, true], [1720, 148, true], [1952]],
    packs: [[265], [423, 131], [784], [1067, 126], [1314], [1501], [1840], [1978]],
    reserves: [[753, 133], [1422], [1660], [1854], [2000]],
    routeHint: 'Salta los fosos. Si una raíz o una espina marca el suelo, aparta al fantasma de la línea.',
    bossAt: 205, size: [113, 108], opensFor: 2750, warningFor: 790,
    goals: [
      target(82, 96, 1, 'Corta la raíz izquierda con un disparo diagonal.'),
      target(327, 96, -1, 'Cruza los dos telones y corta la raíz derecha.'),
      target(208, 141, 1, 'Dispara de frente al tallo, en el centro.', routeFloor, 20),
      target(208, 89, 1, 'Sube al escalón central y alcanza el corazón.', 127),
      target(87, 92, 1, 'Otra raíz ha brotado a la izquierda.'),
      target(328, 92, -1, 'Rompe la raíz del extremo derecho.'),
      target(219, 141, -1, 'Dispara de frente desde el lado derecho del tallo.'),
      target(216, 85, 1, 'Vuelve al escalón y dispara en diagonal al corazón.', 127),
    ],
    turns: [2, 4, 7],
    patterns: [
      [shot('root'), shot('high', 560), shot('drop', 1110), shot('low', 1640)],
      [shot('drop'), shot('low', 610, true), shot('root', 1210), shot('high', 1710)],
      [shot('high'), shot('root', 510), shot('drop', 1090), shot('low', 1650, true)],
    ],
  },
  {
    key: 'fireworks', name: 'Torre de los fuegos', art: 'fuegos', boss: 'Rey de los Cohetes', width: 2260, arena: 1780,
    colors: [0x233555, 0x8c86bc, 0xffaa71],
    gaps: [[244, 282], [492, 531], [746, 786], [1057, 1097], [1284, 1324], [1608, 1650]],
    steps: [[307, 134, 61], [553, 127, 52], [835, 133, 68], [1137, 130, 64], [1551, 132, 40], [1953, 126, 51]],
    curtains: [401, 686, 1006, 1222, 1720, 1928, 2110],
    gates: [gate(963, 926, 94, 133), gate(1525, 1491, 90)],
    traps: [[183, 'high'], [338, 'drop'], [453, 'low'], [627, 'drop'], [891, 'rise'], [1021, 'drop'],
      [1125, 'high'], [1251, 'rise'], [1413, 'drop'], [1578, 'low'], [1688, 'rise']],
    riders: [[328, 134, true], [446], [578, 127], [864, 133, true], [1000], [1171, 130, true],
      [1362], [1568, 132], [1671, 148, true], [1841, 148, true], [2205]],
    packs: [[195], [365, 134], [595, 127], [913], [1186, 130], [1400], [1586, 132], [1751], [2045], [2209]],
    reserves: [[875, 133], [1434], [1838], [2027], [2170], [2232]],
    routeHint: 'Las señales marcan la siguiente descarga. Gasta Desvanecerse con cuidado entre los saltos y los telones.',
    bossAt: 251, size: [111, 121], opensFor: 2700, warningFor: 750,
    goals: [
      target(98, 91, 1, 'Dispara en diagonal a la mecha izquierda.'),
      target(386, 91, -1, 'Cruza al extremo opuesto y corta la mecha derecha.'),
      target(247, 141, 1, 'El blindaje ha cedido. Dispara de frente al motor.', routeFloor, 15),
      target(117, 87, 1, 'La mecha alta izquierda se ha vuelto a encender.'),
      target(381, 86, -1, 'Cruza al flanco derecho y apaga la otra mecha.'),
      target(253, 86, 1, 'Sube al escalón central y dispara al motor de arriba.', 126),
      target(89, 107, -1, 'Ataca la mecha izquierda desde el lado del telón.'),
      target(392, 107, 1, 'Apaga la mecha derecha desde el lado del telón.'),
      target(240, 85, 1, '¡Núcleo abierto! Desde el escalón, dispara en diagonal.', 126),
    ],
    turns: [2, 5, 6, 8],
    patterns: [
      [shot('high'), shot('flare', 520), shot('low', 1060, true), shot('rise', 1580), shot('high', 2060, true)],
      [shot('low'), shot('high', 560, true), shot('flare', 1150), shot('low', 1710, true), shot('rise', 2220)],
      [shot('flare'), shot('high', 540, true), shot('rise', 1080), shot('low', 1610), shot('high', 2170, true)],
    ],
  },
];

export function makeDuel(level, time) {
  return { index: 0, round: 0, phase: 'warning', until: time + level.warningFor };
}

export function duelPattern(level, duel) {
  const act = level.turns.filter(index => duel.index >= index).length;
  return level.patterns[(duel.round + act) % level.patterns.length];
}

export function advanceDuel(level, duel, time) {
  if (duel.phase === 'won' || time < duel.until) return null;
  if (duel.phase === 'warning') {
    duel.phase = 'attack';
    duel.until = time + duelPattern(level, duel).at(-1).delay + 875;
  } else if (duel.phase === 'attack') {
    duel.phase = 'open';
    duel.until = time + level.opensFor;
  } else {
    duel.round += 1;
    duel.phase = 'warning';
    duel.until = time + level.warningFor;
  }
  return duel.phase;
}

export function hitDuel(level, duel, star, time) {
  if (duel.phase !== 'open' || time >= duel.until) return false;
  const goal = level.goals[duel.index];
  if (goal.direction !== Math.sign(star.vx) || (goal.diagonal ? star.vy >= 0 : star.vy !== 0)) return false;
  if (goal.roof !== routeFloor && !(star.launchY <= goal.roof + 2)) return false;
  if (Math.hypot(star.x - level.arena - goal.x, star.y - goal.y) > 9) return false;
  duel.index += 1;
  duel.phase = duel.index === level.goals.length ? 'won' : 'recover';
  duel.until = time + 520;
  return true;
}
