import { openGate } from './fair-run.mjs?v=patrones-1';
import {
  advancePuppeteer, createPuppeteer, cutString, puppeteerEncore, puppeteerLife, puppeteerVolley,
} from './tramoya.mjs?v=duelo-2';
import { makeCurtains, paintCurtains, updateCurtains } from './telones.mjs?v=1';

const width = 1640;
const floor = 148;
const arena = 1168;
const centerCurtain = 1380;
const gold = 0xffcd78;
const pink = 0xff9eee;
const violet = 0xbb79ff;
const mint = 0xbdffdf;
const steps = [
  { x: 356, y: 135, width: 58, height: 13 },
  { x: 566, y: 128, width: 61, height: 20 },
  { x: 758, y: 134, width: 84, height: 14 },
  { x: 1014, y: 127, width: 78, height: 21 },
];

export function createBackstageScene(Attraction, { paintWave }) {
  return class Backstage extends Attraction {
    constructor() { super('backstage'); }

    preload() {
      this.load.image('atracciones', 'art/atracciones.png');
      this.load.image('tramoya', 'art/tramoya.png');
      this.load.image('titiritero', 'art/titiritero.png');
    }

    create(data) {
      this.startAttraction({ name: 'La tramoya embrujada', width, backdrop: 'tramoya', startX: 83, track: 'tramoya' });
      const deck = this.add.graphics();
      this.platform({ x: 0, y: floor, width, height: 32 }, deck);
      steps.forEach(step => this.platform(step, deck));

      makeCurtains(this, Boolean(data?.unlocked), [252, 669, 916, 969, centerCurtain], floor);
      this.unlockUntil = 0;

      this.gate = { open: false, target: { x: 436, y: 81 }, wall: this.solid(490, floor / 2, 10, floor) };
      this.gateArt = this.add.graphics();
      this.gateArt.fillStyle(0x321f40).fillRect(484, 10, 12, 138)
        .fillStyle(0xaa5e7f).fillRect(485, 10, 3, 138);
      for (let y = 16; y < floor; y += 14) {
        this.gateArt.fillStyle(gold).fillRect(484, y, 12, 2);
      }

      this.placeAmmo([[398, 135], [604, 128], [811, 134], [1059, 127]], [[331], [1294], [1470]]);
      this.addRider(573, 128);
      this.addRider(770, 134, true);
      this.addRider(850, floor);
      this.addRider(1058, 127);
      this.addRider(1111, floor, true);
      this.puppet = this.add.image(1535, 144, 'titiritero').setOrigin(0.5, 1)
        .setDisplaySize(106, 119).setDepth(3).setVisible(false);
      this.showHintText(this.phase.unlocked ? 'Cruza el telón violeta con Desvanecerse.' : 'Recoge la máscara espectral.');
    }

    update(time, delta) {
      if (this.run.status !== 'playing') return;
      const seconds = delta / 1000;
      this.elapsed += seconds;
      const active = this.updatePhase(time);
      const state = this.movePlayer();
      this.updatePuppeteer(time);
      this.updateThreats(state, time, seconds, !active);
      if (this.run.status === 'lost') {
        this.finishDefeat('Vuelve a intentarlo desde la entrada de la tramoya.',
          () => this.scene.restart({ unlocked: this.phase.unlocked }));
        return;
      }
      this.fireStar(state, time, this.terrain, !active);
      this.drawPlayer(state, time, seconds);
      if (active) this.ghost.setAlpha(0.42);
      this.drawBackstage(time, active);
      this.updateHints(active);
    }

    updatePhase(time) {
      const { phase, player } = this;
      if (!phase.unlocked && Math.abs(player.x - 151) <= 13 && Math.abs(player.y - 131) <= 17) {
        phase.unlocked = true;
        this.unlockUntil = time + 2600;
        this.showUnlock(true);
        this.cue('hit');
      }
      if (this.unlockUntil && time >= this.unlockUntil) {
        this.unlockUntil = 0;
        this.showUnlock(false);
      }
      return updateCurtains(this, time);
    }

    updatePuppeteer(time) {
      if (!this.boss && this.player.x >= arena) {
        this.boss = createPuppeteer(time);
        this.boss.volley = [];
        this.puppet.setVisible(true);
        this.closeArena(arena - 25);
        this.showBossLabel(`Titiritero ${puppeteerLife}/${puppeteerLife}`);
        this.cue('high');
      }
      if (!this.boss) return;

      const boss = this.boss;
      const change = advancePuppeteer(boss, time);
      const onRight = boss.side === 'right';
      this.puppet.setFlipX(onRight);
      const direction = onRight ? -1 : 1;
      if (change === 'warning') {
        this.tweens.add({ targets: this.puppet, x: onRight ? 1535 : 1252, duration: 540, ease: 'Sine.InOut' });
        this.cue(boss.pattern);
        if (puppeteerEncore(boss) && !boss.summoned) {
          boss.summoned = true;
          this.addRider(1300, floor);
          this.addRider(1454, floor, true);
        }
      }
      boss.weak = { x: this.puppet.x + direction * 24, y: floor - 7 };
      if (change === 'attack') {
        boss.volley = puppeteerVolley(boss);
        boss.markX = this.player.x;
      }
      while (boss.phase === 'attack' && boss.volley.length && time >= boss.startedAt + boss.volley[0].delay) {
        const { kind } = boss.volley.shift();
        this.firePuppetAttack(kind, direction, time);
      }
    }

    firePuppetAttack(kind, direction, time) {
      if (kind === 'drop' || kind === 'rise') {
        const drops = kind === 'drop';
        this.hazards.push({
          kind, x: this.boss.markX, y: drops ? 19 : floor + 5, vx: 0,
          vy: drops ? 228 : -176, rx: 7, ry: 8, end: time + (drops ? 610 : 475),
        });
        return;
      }
      const high = kind === 'high';
      this.hazards.push({
        kind, x: this.boss.weak.x, y: high ? floor - 26 : floor - 6,
        vx: direction * (high ? 172 : 161), rx: high ? 9 : 11, ry: high ? 5 : 6,
        end: time + 2450,
      });
    }

    hitBoss(star, time) {
      if (openGate(this.gate, star)) {
        this.gate.wall.body.enable = false;
        this.gateArt.setVisible(false);
        this.cue('hit');
        return true;
      }
      if (!this.boss || !cutString(this.boss, star, this.boss.weak, time)) return false;
      this.cue('hit');
      this.showBossLabel(`Titiritero ${this.boss.life}/${puppeteerLife}`);
      if (!this.boss.life) {
        this.run.status = 'won';
        this.finishScreen('¡Titiritero derrotado!', 'Al fondo de la feria se acaba de encender la galería de tiro.', {
          label: 'Nivel 6 · Galería de tiro', next: 'gallery', action: () => this.scene.start('gallery'),
        });
      }
      return true;
    }

    updateHints(active) {
      if (!this.phase.unlocked) {
        this.showHintText('Recoge la máscara espectral.');
      } else if (this.player.x < 260 && !this.gate.open) {
        this.showHintText('Pulsa Desvanecerse y cruza el telón violeta.');
      } else if (!this.gate.open) {
        this.showHintText('Sube al escalón. Recupera la forma y dispara en diagonal a la diana.');
      } else if (!this.boss) {
        if (this.player.x < 872) {
          this.showHintText('Desvanécete para cruzar los telones y esquivar golpes. Vigila la recarga.');
        } else if (this.player.x < 986) {
          this.showHintText('Acércate a los dos telones y cruza ambos con una sola pulsación.');
        } else {
          this.showHintText('El titiritero espera al otro lado de las tablas.');
        }
      } else if (this.boss.phase === 'exposed') {
        const side = this.boss.side === 'right' ? 'derecha' : 'izquierda';
        const needsCrossing = (this.player.x < centerCurtain) === (this.boss.side === 'right');
        this.showHintText(needsCrossing ? `Cruza el telón hacia la ${side} para alcanzar los hilos.`
          : active ? 'Recupera tu forma y apunta a los hilos dorados.'
            : '¡Hilos expuestos! Dispara de frente.');
      } else if (this.boss.phase === 'recover') {
        this.showHintText(this.boss.life === puppeteerLife / 2 ? '¡Salen las marionetas! Cuidado con el techo y el suelo.'
          : '¡Hilo roto! El titiritero cambia de lado.');
      } else {
        const nextAttack = this.boss.volley[0]?.kind;
        if (nextAttack === 'drop' || nextAttack === 'rise') {
          this.showHintText(nextAttack === 'drop' ? '¡Corte desde el techo! Sal de la marca.'
            : '¡Corte desde el suelo! Sal de la marca.');
        } else {
          this.showHintText(this.boss.pattern === 'high' ? 'Agáchate bajo las tijeras y luego salta la onda.'
            : 'Salta la onda y luego agáchate bajo las tijeras.');
        }
      }
    }

    drawBackstage(time, active) {
      paintCurtains(this, time, active, floor);
      const layer = this.shotLayer;
      if (!this.phase.unlocked) {
        const y = Math.round(130 + Math.sin(time / 155) * 2);
        layer.fillStyle(violet, 0.32).fillCircle(151, y, 13);
        layer.fillStyle(gold).fillRect(143, y - 5, 16, 8).fillRect(147, y + 3, 8, 4);
        layer.fillStyle(0xffecc8).fillRect(145, y - 6, 12, 3);
        layer.fillStyle(0x392647).fillRect(146, y - 2, 4, 3).fillRect(153, y - 2, 4, 3);
      }
      if (!this.gate.open) {
        const { x, y } = this.gate.target;
        layer.lineStyle(1, violet).lineBetween(x, 12, x, y - 10);
        layer.fillStyle(violet, 0.38).fillCircle(x, y, 11)
          .fillStyle(gold).fillCircle(x, y, 8).fillStyle(0x61365e).fillCircle(x, y, 5)
          .fillStyle(mint).fillCircle(x, y, 2);
      }
      for (const hazard of this.hazards) {
        if (hazard.kind === 'low') {
          paintWave(layer, hazard);
          continue;
        }
        const { x, y, vx } = hazard;
        if (hazard.vy) {
          const direction = Math.sign(hazard.vy);
          layer.fillStyle(pink).fillTriangle(x - 7, y - direction * 8, x + 7, y - direction * 8, x, y + direction * 9)
            .fillStyle(gold).fillRect(x - 2, y - 5, 4, 8);
          continue;
        }
        const tip = x + Math.sign(vx) * 10;
        layer.fillStyle(pink).fillTriangle(x - 4, y - 5, tip, y, x + 3, y + 2)
          .fillTriangle(x - 4, y + 5, tip, y, x + 3, y - 2);
        layer.fillStyle(gold).fillCircle(x - Math.sign(vx) * 4, y, 2);
      }
      if (!this.boss) return;
      const nextAttack = this.boss.volley[0]?.kind;
      if (this.boss.phase === 'attack' && (nextAttack === 'drop' || nextAttack === 'rise')) {
        const x = this.boss.markX;
        const y = nextAttack === 'drop' ? 24 : floor - 9;
        const tip = nextAttack === 'drop' ? y + 9 : y - 9;
        layer.fillStyle(pink, 0.18 + 0.10 * Math.sin(time / 40)).fillRect(x - 9, 20, 18, floor - 20);
        layer.lineStyle(1, pink, 0.7).lineBetween(x - 9, 20, x - 9, floor)
          .lineBetween(x + 9, 20, x + 9, floor);
        layer.fillStyle(gold).fillTriangle(x - 6, y, x + 6, y, x, tip);
      }
      if (this.boss.phase === 'warning') {
        const { x } = this.puppet;
        const y = this.boss.pattern === 'high' ? floor - 26 : floor - 6;
        layer.fillStyle(pink, 0.43 + 0.22 * Math.sin(time / 48))
          .fillTriangle(x - 12, y - 8, x + 12, y - 8, x, y + 4);
      }
      if (this.boss.phase === 'exposed') {
        const { x, y } = this.boss.weak;
        layer.lineStyle(1, gold).lineBetween(this.puppet.x - 12, 62, x - 4, y)
          .lineBetween(this.puppet.x + 12, 62, x + 4, y);
        layer.fillStyle(gold, 0.43).fillCircle(x, y, 11);
        layer.lineStyle(1.5, mint).strokeCircle(x, y, 8);
        layer.fillStyle(gold).fillRect(x - 3, y - 3, 6, 6);
      }
    }
  };
}
