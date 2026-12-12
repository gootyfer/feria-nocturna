import { advancePatrol, createPatrol, hitsPlayer, shotHitsElevation } from './fair-run.mjs?v=patrones-1';
import { activateSwitch, advanceEngine, createEngine, engineSwitches, trainExtension, wagonAt, wagons } from './tren.mjs?v=palomitas-1';

const width = wagons.at(-1).end;
const engineRoof = wagons.at(-1).roof;
const arenaEntry = 1425 + trainExtension;
const arenaDoor = 1404 + trainExtension;
const engineX = 1585 + trainExtension;
const switchMark = 1509 + trainExtension;
const gold = 0xffcb76;
const coral = 0xff9273;
const steam = 0xbfeae1;
const wagonTerrain = wagons.map(({ start, end, roof }) => ({ x: start, y: roof, width: end - start, height: 65 }));
const sweepLocations = [{ start: 290, source: 408 }, { start: 1118, source: 1264 }, { start: 1535, source: 1659 }];
const riders = [
  { x: 346, range: 24 }, { x: 565, range: 29, flying: true }, { x: 763, range: 28 },
  { x: 985, range: 26 }, { x: 1212, range: 25, flying: true },
  { x: 1400, range: 27 }, { x: 1590, range: 21, flying: true }, { x: 1838, range: 35 },
];

function paintTrainHazard(layer, hazard, paintWave) {
  const { x, y } = hazard;
  if (hazard.kind === 'low') {
    paintWave(layer, hazard);
    return;
  }
  if (hazard.kind === 'beam') {
    layer.fillStyle(0x513348).fillRect(x - 11, y - 4, 23, 8);
    layer.fillStyle(gold).fillRect(x - 9, y - 3, 5, 6).fillRect(x + 2, y - 3, 5, 6);
    layer.fillStyle(coral).fillRect(x - 1, y - 6, 3, 2);
    return;
  }
  layer.fillStyle(0x699b9f, 0.6).fillCircle(x + 8, y + 1, 4).fillCircle(x + 13, y, 3);
  layer.fillStyle(steam).fillCircle(x - 4, y, 4).fillCircle(x + 1, y - 1, 5).fillCircle(x + 6, y + 2, 3);
}

export function createTrainScene(ActionScene, { paintWave, paintStar, addLanternTexture }) {
  return class Train extends ActionScene {
    constructor() { super('train'); }

    preload() {
      this.load.image('tunel', 'art/tunel.png');
      this.load.image('tren', 'art/tren.png');
    }

    create() {
      this.startRun({ x: 86, roof: wagons[0].roof, width, name: 'Tren fantasma', track: 'tren' });
      this.placeAmmo([[314, 135], [608, 138], [1020, 137], [1439, 134],
        [1804, 136], [2020, engineRoof]], [[switchMark - 24, engineRoof]]);
      this.physics.world.setBounds(0, 0, width, 245);
      const atlas = this.textures.get('tren');
      if (!atlas.has('engine')) atlas.add('engine', 0, 53, 188, 774, 519);
      if (!atlas.has('wagon')) atlas.add('wagon', 0, 974, 346, 712, 359);
      this.tunnel = this.add.tileSprite(0, 0, width, 180, 'tunel').setOrigin(0).setTileScale(0.274, 180 / 941);

      for (const wagon of wagonTerrain) {
        this.add.image(wagon.x, wagon.y - 0.5, 'tren', 'wagon')
          .setOrigin(0).setDisplaySize(wagon.width, 51);
        this.solid(wagon.x + wagon.width / 2, wagon.y + wagon.height / 2, wagon.width, wagon.height);
      }
      this.arenaWall = this.solid(arenaDoor, 67, 10, 134);
      this.arenaWall.body.enable = false;
      this.solid(engineX + 5, 67, 10, 134);
      this.engineArt = this.add.image(engineX, engineRoof, 'tren', 'engine').setOrigin(0, 1).setDisplaySize(120, 80);
      this.add.graphics().fillStyle(gold).fillRect(switchMark - 6, engineRoof - 1, 12, 2)
        .fillTriangle(switchMark - 4, engineRoof - 4, switchMark + 4, engineRoof - 4, switchMark, engineRoof - 9);

      addLanternTexture(this);
      this.riders = riders.map(({ x, range, flying }, index) => {
        const roof = wagonAt(x).roof;
        const y = roof - (flying ? 43 : 12);
        const sprite = flying ? this.add.image(x, y, 'lantern').setScale(0.5)
          : this.add.image(x, y, 'personajes', 'toy').setOrigin(0.5, 0.55).setScale(0.059);
        return { x, y, range, flying, sprite, hp: flying ? 1 : 2, patrol: createPatrol(index * 1.1, 1.9) };
      });
      this.sweeps = sweepLocations.map(location => ({ ...location, at: null, used: false }));
      this.hazards = [];
      this.safe = { wagon: wagons[0], x: 86 };
      this.engine = null;
      this.showHint();
    }

    update(time, delta) {
      if (this.run.status !== 'playing') return;
      const state = this.movePlayer();
      const seconds = Math.min(delta, 34) / 1000;
      this.elapsed += seconds;
      this.updateWagons(time, seconds);
      this.updateEngine(time);
      this.fireStar(state, time, wagonTerrain);
      this.drawPlayer(state, time, seconds);
      this.drawTrain();

      const collision = this.hazards.find(hazard => !hazard.spent && hitsPlayer(hazard, this.player, state.crouch));
      const riderContact = this.riders.some(rider => rider.hp > 0 && hitsPlayer(
        { x: rider.sprite.x, y: rider.sprite.y, rx: 9, ry: 10 }, this.player, state.crouch));
      if ((collision || riderContact) && this.damagePlayer(time) && collision) collision.spent = true;
      if (this.run.status === 'lost') this.showDefeat();
      this.showHint();
    }

    updateWagons(time, seconds) {
      const wagon = wagonAt(this.player.x);
      if (wagon && Math.abs(this.player.y + 10 - wagon.roof) < 1.2
          && (this.player.body.blocked.down || this.player.body.touching.down)) {
        this.safe = { wagon, x: Math.max(wagon.start + 17, Math.min(this.player.x, wagon.end - 17)) };
      }
      if (this.player.y > 201) {
        const restartX = this.engine ? Math.max(this.safe.x, arenaEntry + 8) : this.safe.x;
        this.player.body.reset(restartX, this.safe.wagon.roof - 10);
        this.damagePlayer(time);
      }
      for (const rider of this.riders) {
        if (!rider.hp) continue;
        advancePatrol(rider.patrol, seconds);
        const angle = rider.patrol.angle;
        rider.sprite.setPosition(rider.x + Math.sin(angle) * rider.range,
          rider.y - Math.sin(this.elapsed * (rider.flying ? 3.8 : 10) + angle) * (rider.flying ? 6 : 1));
        rider.sprite.setFlipX(Math.cos(angle) > 0);
      }
      for (const sweep of this.sweeps) {
        if (sweep.used) continue;
        if (sweep.at === null && this.player.x >= sweep.start && this.player.x < sweep.source - 20) {
          sweep.at = time + 650;
          this.cue('high');
        }
        if (sweep.at !== null && time >= sweep.at) {
          this.hazards.push({ x: sweep.source, y: wagonAt(sweep.source).roof - 26,
            speed: 115, rx: 10, ry: 4, kind: 'beam', limit: sweep.start - 14 });
          sweep.used = true;
          sweep.at = null;
        }
      }
      for (const hazard of this.hazards) hazard.x -= hazard.speed * seconds;
      this.hazards = this.hazards.filter(hazard => !hazard.spent && hazard.x >= hazard.limit);
    }

    updateEngine(time) {
      const entered = !this.engine && this.player.x >= arenaEntry;
      if (entered) {
        this.engine = createEngine(time);
        this.arenaWall.body.enable = true;
        this.updateBossLabel();
      }
      if (!this.engine) return;
      const phase = advanceEngine(this.engine, time);
      if (entered || phase === 'warning') this.cue(this.engine.pattern);
      if (phase === 'attack') {
        const high = this.engine.pattern === 'high';
        this.hazards.push({ x: engineX + 25, y: engineRoof - (high ? 26 : 6),
          kind: this.engine.pattern, rx: high ? 8 : 10, ry: high ? 4 : 6,
          speed: high ? 147 : 132, limit: arenaDoor - 6 });
      }
      const compress = this.engine.phase === 'warning' && this.engine.pattern === 'low';
      this.engineArt.setDisplaySize(120, compress ? 70 : 80);
      this.engineArt.x = engineX + (this.engine.phase === 'braking' ? Math.sin(time / 40) * 4 : 0);
    }

    updateBossLabel() {
      this.showBossLabel(`Desvíos ${this.engine.switches}/${engineSwitches.length}`);
    }

    updateStar(star, time, seconds) {
      const previous = { x: star.x, y: star.y };
      star.x += star.vx * seconds;
      star.y += star.vy * seconds;
      star.age += seconds * 1000;
      if (wagonTerrain.some(wagon => shotHitsElevation(previous, star, wagon))) {
        this.cue('impact');
        return false;
      }
      const rider = this.riders.find(({ hp, sprite }) => hp > 0
        && Math.abs(star.x - sprite.x) < 11 && Math.abs(star.y - sprite.y) < 11);
      if (rider) {
        this.cue('impact');
        if (--rider.hp === 0) rider.sprite.setVisible(false);
        return false;
      }
      if (this.engine && activateSwitch(this.engine, star, time)) {
        this.cue('hit');
        this.updateBossLabel();
        if (this.engine.phase === 'won') {
          this.run.status = 'won';
          this.finishScreen('¡Locomotora detenida!', 'El tren ha parado frente a la casa de los espejos.', {
            label: 'Nivel 3 · Casa de los espejos', next: 'mirrors', action: () => this.scene.start('mirrors'),
          });
        }
        return false;
      }
      if (this.engine && star.x > engineX && star.y > engineRoof - this.engineArt.displayHeight) {
        this.cue('impact');
        return false;
      }
      if (star.x < -5 || star.x > width + 5 || star.y < -5) return false;
      paintStar(this.shotLayer, star);
      return true;
    }

    showDefeat() {
      this.finishDefeat('Vuelve a intentarlo desde el primer vagón.');
    }

    showHint() {
      const x = this.player.x;
      let label = 'Mantén Saltar para cruzar de un vagón al siguiente.';
      if (this.engine) {
        if (this.engine.phase === 'switch') label = engineSwitches[this.engine.switches].cue;
        else if (this.engine.phase === 'braking') label = '¡Desvío activado! La locomotora pierde velocidad.';
        else label = this.engine.pattern === 'high' ? '¡Vapor alto! Agáchate.' : '¡Chispas por el techo! Salta cuando se acerquen.';
      } else if (x >= wagons.at(-1).start) label = 'Avanza hasta la locomotora.';
      else if (this.sweeps.some(sweep => x >= sweep.start - 12 && x < sweep.source + 12)) {
        label = 'Señal ámbar. Agáchate hasta que pase el travesaño.';
      } else if (x >= 492) label = 'Esquiva a los revisores y salta entre los vagones.';
      this.showHintText(label);
    }

    drawTrain() {
      const layer = this.shotLayer;
      this.tunnel.tilePositionX = -this.player.x * 0.14;
      for (const sweep of this.sweeps) {
        if (sweep.at !== null) {
          layer.fillStyle(gold, 0.35).fillCircle(sweep.source, 83, 9);
          layer.fillStyle(gold).fillCircle(sweep.source, 83, 4);
        }
      }
      for (const hazard of this.hazards) paintTrainHazard(layer, hazard, paintWave);
      if (!this.engine) return;
      layer.fillStyle(0x554053).fillRect(arenaDoor - 4, 80, 8, 55);
      layer.fillStyle(gold).fillRect(arenaDoor - 4, 91, 8, 2).fillRect(arenaDoor - 4, 108, 8, 2);
      if (this.engine.phase === 'warning') {
        if (this.engine.pattern === 'high') {
          layer.fillStyle(steam, 0.35).fillCircle(engineX + 90, 62, 9);
          layer.fillStyle(steam).fillCircle(engineX + 90, 62, 3);
        } else layer.fillStyle(coral).fillRect(engineX - 2, engineRoof - 3, 90, 2);
      }
      for (const [index, target] of engineSwitches.entries()) {
        const active = this.engine.phase === 'switch' && this.engine.switches === index;
        const lit = this.engine.switches > index;
        layer.fillStyle(0x513348).fillRect(target.x - 7, target.y, 14, engineRoof - target.y);
        layer.fillStyle(active ? gold : lit ? steam : 0x7d586b).fillRect(target.x - 6, target.y - 6, 12, 12);
        layer.fillStyle(0x2b203b).fillRect(target.x - 2, target.y - 2, 4, 4);
        if (active) layer.lineStyle(1.25, 0xfff0c4).strokeCircle(target.x, target.y, 10);
      }
    }
  };
}
