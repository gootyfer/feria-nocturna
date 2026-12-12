import { openGate } from './fair-run.mjs?v=patrones-1';
import { makeCurtains, paintCurtains, updateCurtains } from './telones.mjs?v=1';
import {
  advanceDuel, attractions, duelPattern, hitDuel, makeDuel, routeFloor as floor,
} from './ultimas-atracciones.mjs?v=1';

const gold = 0xffd385;
const mint = 0xbdffdf;
const danger = 0xf07f89;
const directions = {
  high: 'Agáchate.', low: 'Salta la onda.', drop: 'Apártate de la caída.', rise: 'Sal de la marca del suelo.',
  root: '¡Brota una raíz! Sal de la marca.', flare: '¡Bengala! Apártate y salta las chispas.',
};

function isVertical(kind) {
  return kind === 'rise' || kind === 'drop' || kind === 'root' || kind === 'flare';
}

function paintTarget(layer, x, y, bright, color) {
  layer.fillStyle(0x1b1935, 0.94).fillCircle(x, y, 9);
  layer.lineStyle(bright ? 2 : 1, color, bright ? 1 : 0.63).strokeCircle(x, y, 8);
  layer.fillStyle(bright ? mint : color, bright ? 1 : 0.65).fillRect(x - 2, y - 2, 4, 4);
}

function paintLaunch(layer, x, roof, direction) {
  layer.fillStyle(0x241d37).fillRect(x - 7, roof - 5, 14, 5);
  layer.fillStyle(gold).fillRect(x - 6, roof - 2, 12, 2)
    .fillTriangle(x - 3 * direction, roof - 3, x - 3 * direction, roof - 8, x + 5 * direction, roof - 5);
}

export function createFinalAttractions(Attraction, { paintWave }) {
  return attractions.map((level, index) => {
    const next = attractions[index + 1];
    const { arena, width, colors: [shade, trim, accent] } = level;
    return class FinalAttraction extends Attraction {
      constructor() { super(level.key); }

      preload() {
        this.load.image('atracciones', 'art/atracciones.png');
        this.load.image(level.art, `art/${level.art}.png`);
        if (!this.textures.exists('jefes-finales')) {
          this.load.spritesheet('jefes-finales', 'art/jefes-finales.png', { frameWidth: 724, frameHeight: 724 });
        }
      }

      create() {
        this.startAttraction({ name: level.name, width, backdrop: level.art, startX: 83, track: level.art });
        this.physics.world.setBounds(0, 0, width, 204);
        const deck = this.add.graphics();
        let start = 0;
        for (const [left, right] of level.gaps) {
          this.addDeck(deck, start, floor, left - start);
          deck.fillStyle(0x0b102b).fillRect(left, floor, right - left, 32);
          deck.fillStyle(trim, 0.4).fillRect(left + 1, floor + 1, 2, 27).fillRect(right - 3, floor + 1, 2, 27);
          start = right;
        }
        this.addDeck(deck, start, floor, width - start);
        level.steps.forEach(([x, y, span]) => this.addDeck(deck, x, y, span));
        this.safeX = 83;
        this.safeRoof = floor;

        makeCurtains(this, true, level.curtains, floor);
        this.gates = level.gates.map(gate => {
          const wall = this.solid(gate.x, floor / 2, 10, floor);
          const blocking = { x: gate.x - 5, y: 0, width: 10, height: floor };
          this.terrain.push(blocking);
          const art = this.add.graphics();
          art.fillStyle(shade).fillRect(gate.x - 6, 14, 12, floor - 14);
          for (let y = 16; y < floor; y += 14) {
            art.fillStyle(trim).fillRect(gate.x - 6, y, 12, 2).fillStyle(accent).fillRect(gate.x - 2, y - 2, 4, 3);
          }
          return { ...gate, open: false, wall, art, blocking };
        });
        this.traps = level.traps.map(([x, kind]) => ({ x, kind, fireAt: 0, readyAt: 0 }));
        this.duel = null;
        this.volley = [];
        this.puppet = this.add.image(arena + level.bossAt, floor - 2, 'jefes-finales', index)
          .setOrigin(0.5, 1).setDisplaySize(...level.size).setDepth(3).setVisible(false);
        this.placeAmmo(level.packs, level.reserves);
        for (const rider of level.riders) this.addRider(rider[0], rider[1] ?? floor, rider[2]);
        this.showPhaseControl('ready', 100);
        this.showHintText(level.routeHint);
      }

      addDeck(deck, x, y, span) {
        this.platform({ x, y, width: span, height: y === floor ? 42 : floor - y });
        const depth = Math.min(17, y === floor ? 32 : floor - y);
        deck.fillStyle(shade).fillRect(x, y, span, depth)
          .fillStyle(trim).fillRect(x, y, span, 2);
        for (let nail = x + 6; nail < x + span - 3; nail += 12) {
          deck.fillStyle(accent, 0.58).fillRect(nail, y + 5, 2, 2);
        }
      }

      update(time, delta) {
        if (this.run.status !== 'playing') return;
        const seconds = delta / 1000;
        this.elapsed += seconds;
        const active = updateCurtains(this, time);
        const state = this.movePlayer();
        this.checkFloor(time);
        this.updateRouteTraps(time);
        this.updateArena(time);
        this.burstFlares(time);
        this.updateThreats(state, time, seconds, !active);
        if (this.run.status === 'lost') {
          this.finishDefeat('Vuelve a intentarlo desde la entrada de la atracción.');
          return;
        }
        const count = this.stars.length;
        this.fireStar(state, time, this.terrain, !active);
        if (this.stars.length > count) this.stars.at(-1).launchY = this.player.y + 10;
        this.drawPlayer(state, time, seconds);
        if (active) this.ghost.setAlpha(0.45);
        paintCurtains(this, time, active, floor);
        this.drawEncounter(time);
        this.updateGuidance(active);
      }

      checkFloor(time) {
        const { player } = this;
        if (player.y >= 162) {
          this.damagePlayer(time);
          if (this.run.status === 'playing') player.body.reset(this.safeX, this.safeRoof - 10);
        } else if (player.body.blocked.down && player.y <= floor - 9
          && !level.gaps.some(([left, right]) => player.x >= left - 11 && player.x <= right + 11)
          && !this.curtains.some(curtain => Math.abs(player.x - curtain.x) <= 16)) {
          this.safeX = player.x;
          this.safeRoof = player.y + 10;
        }
      }

      updateRouteTraps(time) {
        if (this.duel) return;
        for (const trap of this.traps) {
          if (trap.fireAt && time >= trap.fireAt) {
            this.launchAttack(trap.kind, trap.x, -1, time, 1130);
            trap.fireAt = 0;
            trap.readyAt = time + 2300;
          } else if (!trap.fireAt && time >= trap.readyAt && Math.abs(trap.x - this.player.x) <= 95) {
            trap.fireAt = time + 740;
            this.warn(trap.kind);
          }
        }
      }

      warn(kind) {
        this.cue(kind === 'high' || kind === 'drop' || kind === 'flare' ? 'high' : 'low');
      }

      prepareVolley(time) {
        this.volley = duelPattern(level, this.duel).map(shot => ({ ...shot, at: this.duel.until + shot.delay }));
        this.warn(this.volley[0].kind);
        this.duel.warningStarted = time;
      }

      updateArena(time) {
        if (!this.duel && this.player.x >= arena) {
          this.duel = makeDuel(level, time);
          this.hazards.length = 0;
          this.closeArena(arena - 25);
          this.puppet.setVisible(true);
          this.showBossLabel(`${level.boss} 0/${level.goals.length}`);
          this.prepareVolley(time);
        }
        if (!this.duel) return;

        if (advanceDuel(level, this.duel, time) === 'warning') this.prepareVolley(time);
        const pending = this.volley[0];
        if (pending && time >= pending.at - 510) {
          if (pending.x === undefined) {
            const fromRight = (this.duel.round % 2 === 0) !== pending.reverse;
            pending.direction = fromRight ? -1 : 1;
            pending.x = isVertical(pending.kind)
              ? Math.max(arena - 11, Math.min(width - 9, this.player.x))
              : fromRight ? width - 18 : arena - 10;
            if (pending.delay) this.warn(pending.kind);
          }
          if (time >= pending.at) {
            this.launchAttack(pending.kind, pending.x, pending.direction, time, 2850);
            this.volley.shift();
          }
        }
        const charge = this.duel.phase === 'warning' ? 0.65 + 0.35 * Math.sin((time - this.duel.warningStarted) / 85) : 1;
        this.puppet.setAlpha(charge).setY(floor - 2 + Math.sin(time / 180) * 2)
          .setFlipX(this.duel.round % 2 !== 0);
      }

      launchAttack(kind, x, direction, time, travel) {
        if (kind === 'root') {
          this.hazards.push({ kind, x, y: floor - 14, vx: 0, rx: 9, ry: 14, end: time + 730 });
          return;
        }
        if (isVertical(kind)) {
          const down = kind !== 'rise';
          this.hazards.push({
            kind, x, y: down ? 20 : floor + 6, vx: 0, vy: down ? 205 : -144,
            rx: 7, ry: 8, end: time + (down ? 680 : 510),
          });
        } else {
          const high = kind === 'high';
          this.hazards.push({
            kind, x, y: high ? floor - 26 : floor - 6, vx: direction * (high ? 166 + index * 6 : 152 + index * 6),
            rx: high ? 8 : 10, ry: high ? 5 : 6, end: time + travel,
          });
        }
      }

      burstFlares(time) {
        for (const hazard of this.hazards) {
          if (hazard.kind !== 'flare' || hazard.spent || hazard.y < floor - 16) continue;
          hazard.spent = true;
          for (const direction of [-1, 1]) this.launchAttack('low', hazard.x, direction, time, 1120);
        }
      }

      hitBoss(star, time) {
        const gate = this.gates.find(candidate => openGate(candidate, star));
        if (gate) {
          gate.wall.body.enable = false;
          gate.art.setVisible(false);
          this.terrain = this.terrain.filter(blocking => blocking !== gate.blocking);
          this.cue('hit');
          return true;
        }
        if (!this.duel || !hitDuel(level, this.duel, star, time)) return false;
        this.cue('hit');
        this.showBossLabel(`${level.boss} ${this.duel.index}/${level.goals.length}`);
        if (this.duel.phase === 'won') {
          this.run.status = 'won';
          if (next) {
            this.finishScreen('¡Atracción superada!', next.routeHint, {
              label: `Nivel ${index + 7} · ${next.name}`, next: next.key, action: () => this.scene.start(next.key),
            });
          } else {
            this.finishScreen('¡Rey de los Cohetes derrotado!', 'Tras la torre hay un carrusel que gira entre relámpagos.', {
              label: 'Nivel 9 · Carrusel de las tormentas', next: 'carousel', action: () => this.scene.start('carousel'),
            });
          }
        }
        return true;
      }

      updateGuidance(active) {
        if (this.run.status !== 'playing') return;
        if (!this.duel) {
          const gate = this.gates.find(candidate => !candidate.open && Math.abs(candidate.target.launch - this.player.x) < 88);
          const trap = this.traps.find(candidate => candidate.fireAt && Math.abs(candidate.x - this.player.x) < 100);
          this.showHintText(gate?.target.label ?? (trap ? directions[trap.kind] : level.routeHint));
        } else if (this.duel.phase === 'open') {
          this.showHintText(active ? 'Recupera tu forma y apunta al blanco iluminado.' : level.goals[this.duel.index].label);
        } else if (this.duel.phase === 'recover') {
          this.showHintText('¡Acierto! Busca la siguiente marca dorada.');
        } else {
          const pending = this.volley[0];
          this.showHintText(pending ? directions[pending.kind] : 'Prepárate en la marca dorada para la próxima apertura.');
        }
      }

      drawEncounter(time) {
        const layer = this.shotLayer;
        for (const gate of this.gates) {
          if (gate.open) continue;
          paintTarget(layer, gate.target.x, gate.target.y, true, gold);
          paintLaunch(layer, gate.target.launch, gate.target.roof, 1);
        }
        for (const trap of this.traps) {
          if (trap.fireAt && !this.duel) this.paintWarning(trap.kind, trap.x, -1, trap.fireAt - time);
        }
        for (const hazard of this.hazards) {
          if (hazard.kind === 'low') {
            paintWave(layer, hazard);
          } else if (hazard.kind === 'root') {
            const { x, y } = hazard;
            layer.fillStyle(0x9fe5a9).fillTriangle(x - 9, floor, x + 7, floor, x - 1, y - 14)
              .fillStyle(0x4c9f79).fillTriangle(x - 11, y + 3, x + 5, y + 6, x - 5, y - 3)
              .fillTriangle(x - 5, y + 7, x + 11, y, x + 5, y - 5);
          } else {
            const { x, y, vx, vy } = hazard;
            const tx = Math.sign(vx) * 10;
            const ty = Math.sign(vy ?? 0) * 10;
            const px = ty ? 7 : 0;
            const py = tx ? 5 : 0;
            layer.fillStyle(hazard.kind === 'flare' ? 0xffc267 : danger)
              .fillTriangle(x - px, y - py, x + px, y + py, x + tx, y + ty)
              .fillStyle(gold).fillRect(x - 2, y - 2, 4, 4);
          }
        }
        if (!this.duel || this.duel.phase === 'won') return;

        const pending = this.volley[0];
        if (pending?.x !== undefined) this.paintWarning(pending.kind, pending.x, pending.direction, pending.at - time);
        const goal = level.goals[this.duel.index];
        const bright = this.duel.phase === 'open';
        if (bright && goal.roof < floor) {
          layer.lineStyle(1, mint, 0.55).lineBetween(arena + goal.launch, goal.roof - 7, arena + goal.x, goal.y);
        }
        paintTarget(layer, arena + goal.x, goal.y, bright, accent);
        paintLaunch(layer, arena + goal.launch, goal.roof, goal.direction);
      }

      paintWarning(kind, x, direction, remaining) {
        const layer = this.shotLayer;
        const alpha = 0.19 + 0.14 * Math.sin(remaining / 39);
        if (isVertical(kind)) {
          const drops = kind === 'drop' || kind === 'flare';
          const y = drops ? 24 : floor - 9;
          const sign = drops ? 1 : -1;
          layer.fillStyle(danger, alpha).fillRect(x - 9, 18, 18, floor - 18);
          layer.lineStyle(1, danger, 0.8).lineBetween(x - 9, 18, x - 9, floor)
            .lineBetween(x + 9, 18, x + 9, floor);
          layer.fillStyle(gold).fillTriangle(x - 6, y, x + 6, y, x, y + sign * 8);
        } else {
          const y = kind === 'high' ? floor - 26 : floor - 6;
          const span = this.duel ? width - arena - 10 : 130;
          layer.fillStyle(danger, alpha * 0.68).fillRect(direction > 0 ? x : x - span, y - 3, span, 6);
          layer.fillStyle(gold).fillTriangle(x, y - 5, x, y + 5, x + direction * 11, y);
        }
      }
    };
  });
}
