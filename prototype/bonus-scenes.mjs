import { advancePatrol, createPatrol, hitsPlayer, shotHitsElevation } from './fair-run.mjs?v=patrones-1';
import { advanceMirror, createMirror, hitMirror, liftHeight, mirrorExtension, mirrorFrames, noriaHit } from './atracciones.mjs?v=palomitas-1';
import { createBackstageScene } from './tramoya-scene.mjs?v=campana-8';
import { createFinalAttractions } from './ultimas-escenas.mjs?v=gran-final';
import { createFinalShows } from './gran-final-escenas.mjs?v=1';

const gold = 0xffcb76;
const mint = 0xc3ffe2;
const violet = 0xff9aee;
const rail = 0x426e80;
const floor = 148;
const mirrorWidth = 1390 + mirrorExtension;
const mirrorArena = 978 + mirrorExtension;
const noriaExtension = 480;
const noriaWidth = 1230 + noriaExtension;
const noriaArena = 900 + noriaExtension;
const cycleTime = 5200;
const mirrorSteps = [
  { x: 171, y: 136, width: 61, height: 12 }, { x: 432, y: 133, width: 75, height: 15 },
  { x: 752, y: 130, width: 68, height: 18 },
  { x: 1010, y: 134, width: 70, height: 14 }, { x: 1258, y: 128, width: 69, height: 20 },
];
const noriaDecks = [
  { x: 0, y: 148, width: 250, height: 68 }, { x: 362, y: 129, width: 179, height: 68 },
  { x: 662, y: 114, width: 169, height: 68 }, { x: 952, y: 124, width: 126, height: 68 },
  { x: 1200, y: 110, width: 112, height: 68 }, { x: 858 + noriaExtension, y: 148, width: 372, height: 68 },
];

function addFrames(texture) {
  if (!texture.has('mirror')) texture.add('mirror', 0, 139, 10, 408, 702);
  if (!texture.has('clock')) texture.add('clock', 0, 697, 10, 722, 704);
  if (!texture.has('gondola')) texture.add('gondola', 0, 1545, 202, 555, 410);
}

function drawDeck(g, { x, y, width, height }, metallic) {
  const bodyDepth = Math.min(height, 18);
  g.fillStyle(metallic ? 0x1b2c4a : 0x453055).fillRect(x, y, width, bodyDepth);
  g.fillStyle(metallic ? rail : 0x896279).fillRect(x, y, width, 3).fillRect(x, y + bodyDepth - 3, width, 1);
  for (let rivet = x + 7; rivet < x + width - 3; rivet += 11) {
    g.fillStyle(metallic ? gold : 0xb78497).fillRect(rivet, y + 4, 2, 2);
  }
}

function paintShard(layer, hazard) {
  const { x, y, rx } = hazard;
  layer.fillStyle(0x935eaa, 0.62).fillRect(x - rx, y - 2, rx * 2 + 5, 4);
  layer.fillStyle(violet).fillTriangle(x - rx, y, x + rx, y - 4, x + rx - 2, y + 4);
  layer.fillStyle(0xffe6f9).fillRect(x - 1, y - 1, 3, 2);
}

export function createBonusScenes(ActionScene, { paintWave, paintStar, addLanternTexture }) {
  class Attraction extends ActionScene {
    startAttraction({ name, width, backdrop, startX, track }) {
      this.startRun({ x: startX, roof: floor, width, name, track });
      addFrames(this.textures.get('atracciones'));
      const panels = Math.ceil(width / 480);
      const panelWidth = width / panels;
      for (let index = 0; index < panels; index++) {
        this.add.image((index + 0.5) * panelWidth, 90, backdrop)
          .setDisplaySize(panelWidth, 180).setFlipX(index % 2 !== 0);
      }
      this.hazards = [];
      this.terrain = [];
      this.riders = [];
      this.boss = null;
      addLanternTexture(this);
    }

    platform(platform, graphics, metal = false) {
      this.solid(platform.x + platform.width / 2, platform.y + platform.height / 2, platform.width, platform.height);
      this.terrain.push(platform);
      if (graphics) drawDeck(graphics, platform, metal);
    }

    addRider(x, roof, flying = false) {
      const y = roof - (flying ? 42 : 12);
      const sprite = flying ? this.add.image(x, y, 'lantern').setScale(0.49)
        : this.add.image(x, y, 'personajes', 'toy').setOrigin(0.5, 0.55).setScale(0.057);
      this.riders.push({ x, y, flying, sprite, hp: flying ? 1 : 2, patrol: createPatrol(this.riders.length, 1.8) });
    }

    updateThreats(state, time, seconds, canTakeDamage = true) {
      for (const rider of this.riders) {
        if (!rider.hp) continue;
        advancePatrol(rider.patrol, seconds);
        rider.sprite.setPosition(rider.x + Math.sin(rider.patrol.angle) * 22,
          rider.y + Math.sin(this.elapsed * 7) * (rider.flying ? 5 : 1));
        rider.sprite.setFlipX(Math.cos(rider.patrol.angle) > 0);
      }
      for (const hazard of this.hazards) {
        hazard.x += hazard.vx * seconds;
        hazard.y += (hazard.vy ?? 0) * seconds;
      }
      this.hazards = this.hazards.filter(hazard => !hazard.spent && time < hazard.end && hazard.x >= 0 && hazard.x < this.levelWidth);
      if (!canTakeDamage) return;
      const collision = this.hazards.find(hazard => hitsPlayer(hazard, this.player, state.crouch));
      const riderContact = this.riders.some(rider => rider.hp > 0 && hitsPlayer(
        { x: rider.sprite.x, y: rider.sprite.y, rx: 9, ry: 10 }, this.player, state.crouch));
      if ((collision || riderContact) && this.damagePlayer(time) && collision) collision.spent = true;
    }

    updateStar(star, time, seconds) {
      const previous = { x: star.x, y: star.y };
      star.x += star.vx * seconds;
      star.y += star.vy * seconds;
      star.age += seconds * 1000;
      if (this.terrain.some(platform => shotHitsElevation(previous, star, platform))) {
        this.cue('impact');
        return false;
      }
      const rider = this.riders.find(({ hp, sprite }) => hp && Math.abs(star.x - sprite.x) < 11 && Math.abs(star.y - sprite.y) < 11);
      if (rider) {
        if (--rider.hp === 0) rider.sprite.setVisible(false);
        this.cue('impact');
        return false;
      }
      if (this.hitBoss(star, time)) return false;
      if (star.x < -5 || star.x > this.levelWidth + 5 || star.y < -5) return false;
      paintStar(this.shotLayer, star);
      return true;
    }

    closeArena(x) {
      this.solid(x, floor / 2, 9, floor);
      this.add.graphics().fillStyle(0x493249).fillRect(x - 4, 87, 8, floor - 87)
        .fillStyle(gold).fillRect(x - 3, 96, 6, 2).fillRect(x - 3, 121, 6, 2);
    }

    failStage(message) {
      this.finishDefeat(message);
    }
  }

  class Mirrors extends Attraction {
    constructor() { super('mirrors'); }

    preload() {
      this.load.image('atracciones', 'art/atracciones.png');
      this.load.image('espejos', 'art/espejos.png');
    }

    create() {
      this.startAttraction({ name: 'Casa de los espejos', width: mirrorWidth, backdrop: 'espejos', startX: 83, track: 'espejos' });
      this.placeAmmo([[207, 136], [485, 133], [783, 130], [1044, 134],
        [1288, 128], [1408]], [[1618]]);
      this.platform({ x: 0, y: floor, width: mirrorWidth, height: 34 });
      const ledges = this.add.graphics();
      mirrorSteps.forEach(step => this.platform(step, ledges));
      for (const [x, flying] of [[288, false], [560, true], [641, false], [846, false],
        [962, false], [1149, true], [1375, false]]) this.addRider(x, floor, flying);
      this.traps = [
        { x: 386, pattern: 'high', at: null, used: false }, { x: 739, pattern: 'low', at: null, used: false },
        { x: 1128, pattern: 'high', at: null, used: false }, { x: 1408, pattern: 'low', at: null, used: false },
      ];
      this.frames = mirrorFrames.map(x => this.add.image(x, floor, 'atracciones', 'mirror')
        .setOrigin(0.5, 1).setDisplaySize(36, 61).setAlpha(0.34));
      this.original = this.add.image(mirrorFrames[0], floor, 'atracciones', 'mirror')
        .setOrigin(0.5, 1).setDisplaySize(38, 65).setVisible(false);
      this.showHintText('Cruza los salones. El cristal que se ilumina anuncia una esquirla.');
    }

    update(time, delta) {
      if (this.run.status !== 'playing') return;
      const state = this.movePlayer();
      const seconds = Math.min(delta, 34) / 1000;
      this.elapsed += seconds;
      this.stepMirrors(time);
      this.updateThreats(state, time, seconds);
      if (this.run.status === 'lost') {
        this.failStage('Vuelve a intentarlo desde el primer salón.');
        return;
      }
      this.fireStar(state, time, mirrorSteps);
      this.drawPlayer(state, time, seconds);
      this.drawMirrors();
    }

    shard(x, pattern, time, direction = -1) {
      const high = pattern === 'high';
      this.hazards.push({ x, y: floor - (high ? 26 : 6), vx: direction * 165, rx: 7, ry: 4, end: time + 1700 });
    }

    stepMirrors(time) {
      for (const trap of this.traps) {
        if (trap.used) continue;
        if (trap.at === null && this.player.x >= trap.x - 100 && this.player.x < trap.x - 14) {
          trap.at = time + 730;
          this.cue(trap.pattern);
        }
        if (trap.at !== null && time >= trap.at) {
          this.shard(trap.x, trap.pattern, time);
          trap.at = null;
          trap.used = true;
        }
      }
      if (!this.boss && this.player.x >= mirrorArena) {
        this.boss = createMirror(time);
        this.original.setVisible(true);
        this.closeArena(mirrorArena - 27);
        this.showBossLabel('Espejo 4/4');
        this.cue('high');
      }
      if (!this.boss) {
        const trap = this.traps.find(t => t.at !== null);
        if (trap) this.showHintText(trap.pattern === 'high' ? '¡Esquirla alta! Agáchate.' : '¡Esquirla baja! Salta.');
        return;
      }
      const boss = this.boss;
      const phase = advanceMirror(boss, time);
      if (phase === 'warning') this.cue(boss.pattern);
      if (phase === 'crossing') {
        const x = mirrorFrames[boss.nextIndex];
        this.shard(x, boss.pattern, time, this.player.x > x ? 1 : -1);
      }
      const crossing = boss.phase === 'crossing';
      const progress = crossing ? Math.min(1, (time - boss.crossAt) / 700) : 0;
      this.original.x = mirrorFrames[boss.index] + (mirrorFrames[boss.nextIndex] - mirrorFrames[boss.index]) * progress;
      this.original.setAlpha(crossing ? 0.58 : 1);
      this.showHintText(boss.phase === 'exposed' ? 'El original brilla en verde. Gírate y dispara de frente.'
        : boss.phase === 'recover' ? 'El original se prepara para cambiar de marco.'
          : boss.pattern === 'high' ? 'El marco rosa anuncia una esquirla alta. Agáchate.' : 'El marco rosa anuncia una esquirla baja. Salta.');
    }

    hitBoss(star, time) {
      if (!this.boss || !hitMirror(this.boss, star, time)) return false;
      this.cue('hit');
      this.showBossLabel(`Espejo ${this.boss.life}/4`);
      if (!this.boss.life) {
        this.run.status = 'won';
        this.finishScreen('¡Espejo roto!', 'La noria se ha puesto en marcha. Sube a las góndolas para llegar al relojero.', {
          label: 'Nivel 4 · Noria averiada', next: 'wheel', action: () => this.scene.start('wheel'),
        });
      }
      return true;
    }

    drawMirrors() {
      const layer = this.shotLayer;
      for (const trap of this.traps) if (trap.at !== null) {
        layer.fillStyle(violet, 0.4).fillCircle(trap.x, 100, 13).fillStyle(violet).fillCircle(trap.x, 100, 5);
      }
      for (const hazard of this.hazards) paintShard(layer, hazard);
      if (!this.boss) return;
      if (this.boss.phase === 'warning') {
        layer.lineStyle(2, violet).strokeRect(mirrorFrames[this.boss.nextIndex] - 14, 99, 28, 48);
      } else if (this.boss.phase === 'exposed') {
        const x = mirrorFrames[this.boss.index];
        layer.fillStyle(mint, 0.4).fillCircle(x, 141, 11);
        layer.lineStyle(1.4, mint).strokeCircle(x, 141, 8);
      }
    }
  }

  class Wheel extends Attraction {
    constructor() { super('wheel'); }

    preload() {
      this.load.image('atracciones', 'art/atracciones.png');
      this.load.image('noria', 'art/noria.png');
    }

    create() {
      this.startAttraction({ name: 'Noria averiada', width: noriaWidth, backdrop: 'noria', startX: 85, track: 'noria' });
      this.placeAmmo([[194], [395, 129], [702, 114], [984, 124],
        [1237, 110], [1398]], [[1412]]);
      this.physics.world.setBounds(0, 0, noriaWidth, 240);
      const deck = this.add.graphics();
      for (let index = 1; index < noriaDecks.length; index++) {
        const previous = noriaDecks[index - 1];
        const edge = previous.x + previous.width;
        deck.fillStyle(0x0d152c, 0.82).fillRect(edge, 150, noriaDecks[index].x - edge, 30);
      }
      noriaDecks.forEach(platform => this.platform(platform, deck, true));
      this.routeLifts = [this.makeLift(272, 64, 143, 111), this.makeLift(564, 66, 131, 98),
        this.makeLift(854, 70, 134, 100), this.makeLift(1100, 70, 132, 93)];
      this.bossLift = this.makeLift(963 + noriaExtension, 73, 148, 75);
      this.lifts = [...this.routeLifts, this.bossLift];
      this.addRider(151, 148);
      this.addRider(453, 129);
      this.addRider(747, 114, true);
      this.addRider(1013, 124);
      this.addRider(1257, 110, true);
      this.clock = this.add.image(1125 + noriaExtension, 112, 'atracciones', 'clock').setOrigin(0.5, 1).setDisplaySize(78, 76);
      this.safe = { x: 85, roof: floor };
      this.showHintText('Salta al techo de la góndola y cruza al otro lado.');
    }

    makeLift(x, width, bottom, top) {
      const solid = this.solid(x + width / 2, bottom + 4, width, 8);
      solid.body.checkCollision.left = false;
      solid.body.checkCollision.right = false;
      solid.body.checkCollision.down = false;
      const art = this.add.image(x, bottom - 3, 'atracciones', 'gondola').setOrigin(0).setDisplaySize(width, 35);
      return { x, width, y: bottom, bottom, top, solid, art };
    }

    standingOn(lift) {
      return this.player.x >= lift.x - 3 && this.player.x <= lift.x + lift.width + 3
        && Math.abs(this.player.y + 10 - lift.y) < 2 && this.player.body.velocity.y >= -1;
    }

    moveLift(lift, top) {
      if (Math.abs(lift.y - top) < 0.001) return;
      if (this.standingOn(lift)) {
        const vx = this.player.body.velocity.x;
        this.player.body.reset(this.player.x, top - 10);
        this.player.body.setVelocityX(vx);
      }
      lift.y = top;
      lift.art.y = top - 3;
      lift.solid.y = top + 4;
      lift.solid.body.updateFromGameObject();
    }

    update(time, delta) {
      if (this.run.status !== 'playing') return;
      const state = this.movePlayer();
      const seconds = Math.min(delta, 34) / 1000;
      this.elapsed += seconds;
      this.stepWheel(time);
      this.updateThreats(state, time, seconds);
      if (this.run.status === 'lost') {
        this.failStage('Vuelve a intentarlo desde la entrada a la noria.');
        return;
      }
      const before = this.stars.length;
      this.fireStar(state, time, this.terrain);
      if (this.stars.length > before) {
        const lift = this.bossLift;
        this.stars.at(-1).fromLift = lift.y < 81 && this.standingOn(lift);
      }
      this.drawPlayer(state, time, seconds);
      this.drawWheel();
    }

    stepWheel(time) {
      const deck = noriaDecks.find(platform => this.player.x >= platform.x + 5 && this.player.x <= platform.x + platform.width - 5
        && Math.abs(this.player.y + 10 - platform.y) < 1.1);
      if (deck) this.safe = { x: Math.max(deck.x + 17, Math.min(this.player.x, deck.x + deck.width - 17)), roof: deck.y };
      if (this.player.y > 201) {
        this.player.body.reset(this.safe.x, this.safe.roof - 10);
        this.damagePlayer(time);
      }
      for (const lift of this.routeLifts) this.moveLift(lift, liftHeight(this.elapsed * 1000, 4900, lift.bottom, lift.top));
      if (!this.boss && this.player.x >= noriaArena) {
        this.boss = { life: 4, started: time, cycle: -1, opened: false, hit: false, fired: false, age: 0 };
        this.closeArena(noriaArena - 27);
        this.showBossLabel('Relojero 4/4');
      }
      if (!this.boss) return;
      const boss = this.boss;
      const elapsed = time - boss.started;
      const cycle = Math.floor(elapsed / cycleTime);
      boss.age = elapsed % cycleTime;
      const high = cycle % 2 === 1;
      if (boss.cycle !== cycle) {
        boss.cycle = cycle;
        boss.hit = false;
        boss.fired = false;
        this.cue(high ? 'high' : 'low');
      }
      this.clock.x = 1124 + noriaExtension + Math.sin(elapsed / 780) * 24;
      this.clock.y = 113 + Math.sin(elapsed / 485) * 4;
      boss.weak = { x: this.clock.x + 12, y: 68 };
      const lift = this.bossLift;
      this.moveLift(lift, liftHeight(elapsed, cycleTime, lift.bottom, lift.top));
      if (!boss.fired && boss.age >= 680) {
        this.hazards.push({ x: this.clock.x - 28, y: floor - (high ? 26 : 6), vx: -151,
          rx: 9, ry: high ? 4 : 6, high, end: time + 1640 });
        boss.fired = true;
      }
      for (const hazard of this.hazards) if (hazard.high) hazard.y = lift.y - 26;
      boss.opened = !boss.hit && boss.age >= 2330 && boss.age < 3650;
      const text = boss.opened ? 'Desde el techo de la góndola, dispara de frente al engranaje.'
        : boss.age > 1500 ? 'Sube a la góndola para quedar a la altura del relojero.'
          : high ? 'Descarga alta. Agáchate y busca la góndola.' : 'Chispas por el suelo. Salta hacia la góndola.';
      this.showHintText(text);
    }

    hitBoss(star) {
      if (!this.boss || !noriaHit(this.boss, this.boss.weak, star, star.fromLift)) return false;
      this.boss.hit = true;
      this.cue('hit');
      this.showBossLabel(`Relojero ${this.boss.life}/4`);
      if (!this.boss.life) {
        this.run.status = 'won';
        this.finishScreen('¡Noria reparada!', 'Tras el escenario, algo agita los telones violetas.', {
          label: 'Nivel 5 · La tramoya', next: 'backstage', action: () => this.scene.start('backstage'),
        });
      }
      return true;
    }

    drawWheel() {
      const layer = this.shotLayer;
      for (const lift of this.lifts) {
        const x = lift.x + lift.width / 2;
        layer.lineStyle(1, 0x674e61, 0.72).lineBetween(x, 44, x, lift.y - 2);
      }
      for (const hazard of this.hazards) {
        if (hazard.high) paintShard(layer, hazard);
        else paintWave(layer, hazard);
      }
      if (this.boss?.opened) {
        const { x, y } = this.boss.weak;
        layer.fillStyle(gold, 0.35).fillCircle(x, y, 13);
        layer.lineStyle(1.5, mint).strokeCircle(x, y, 10);
      } else if (this.boss && !this.boss.fired) {
        layer.fillStyle(gold, 0.72).fillCircle(this.clock.x - 8, this.clock.y - 45, 5);
      }
    }
  }

  return [Mirrors, Wheel, createBackstageScene(Attraction, { paintWave }),
    ...createFinalAttractions(Attraction, { paintWave }), ...createFinalShows(Attraction, { paintWave })];
}
