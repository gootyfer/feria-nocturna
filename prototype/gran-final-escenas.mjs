import { makeCurtains, paintCurtains, updateCurtains } from './telones.mjs?v=1';
import { advanceShow, finaleBeats, hitShow, stages, startShow } from './gran-final.mjs?v=1';

const floor = 148;
const gold = 0xffd385;
const cream = 0xffe6ad;
const mint = 0xbdffdf;
const coral = 0xf787af;
const wood = 0x392946;
const shadow = 0x101028;

function paintPoint(layer, { x, y }, color) {
  layer.fillStyle(shadow, 0.9).fillCircle(x, y, 9);
  layer.lineStyle(2, color).strokeCircle(x, y, 8);
  layer.fillStyle(color).fillRect(x - 2, y - 2, 4, 4);
}

export function createFinalShows(Attraction, { paintWave }) {
  return stages.map((stage, index) => {
    const circus = index === 1;
    const { arena, width } = stage;
    const bossName = circus ? 'Maestra de Pista' : 'Caballo de Latón';
    const acts = circus ? 3 : 4;
    return class FinalShow extends Attraction {
      constructor() { super(stage.key); }

      preload() {
        this.load.image('atracciones', 'art/atracciones.png');
        this.load.image(stage.art, `art/${stage.art}.png`);
        if (!this.textures.exists('jefes-dash')) {
          this.load.spritesheet('jefes-dash', 'art/jefes-dash.png', { frameWidth: 887, frameHeight: 887 });
        }
      }

      create(data) {
        this.startAttraction({ name: stage.name, width, backdrop: stage.art, startX: 83, track: stage.art });
        this.physics.world.setBounds(0, 0, width, 204);
        this.enableDash(circus || Boolean(data?.dashUnlocked));
        this.noticeUntil = 0;
        this.bridgeStartedAt = this.time.now;
        this.practiceDone = false;
        this.practiceStart = 212;
        this.safe = { x: 83, roof: floor };
        this.board = null;
        this.decoy = null;
        this.beatSteps = [];
        this.mark = null;
        this.bossVolley = [];
        this.traps = stage.traps.map(([x, kind]) => ({ x, kind, fire: 0, next: 0 }));
        this.addCourse();
        makeCurtains(this, true, stage.curtains, floor);
        stage.riders.forEach(([x, y, flying]) => this.addRider(x, y ?? floor, flying));
        this.placeAmmo(stage.packs, stage.reserves);
        this.actor = this.add.image(arena + (circus ? 427 : 368), floor - 2, 'jefes-dash', index)
          .setOrigin(0.5, 1).setDisplaySize(circus ? 114 : 129, 112).setDepth(3).setVisible(false);
        this.showPhaseControl('ready', 100);
        this.showHintText(circus ? 'Cruza los telones y enlaza salto y dash sobre los huecos.'
          : this.dash.unlocked ? 'Prueba Salto → Dash. La red te devuelve al borde.' : 'Recoge la espuela encantada.');
      }

      addCourse() {
        const artwork = this.add.graphics();
        let start = 0;
        for (const [left, right] of stage.gaps) {
          this.platform({ x: start, y: floor, width: left - start, height: 40 }, artwork, circus);
          artwork.fillStyle(shadow, 0.94).fillRect(left, floor, right - left, 32);
          artwork.fillStyle(gold, 0.4).fillRect(left - 4, floor + 1, 4, 14).fillRect(right, floor + 1, 4, 14);
          start = right;
        }
        this.folding = [];
        if (circus) {
          for (const [offset, span] of [[64, 57], [179, 54], [290, 55]]) {
            const x = arena + offset;
            this.platform({ x: start, y: floor, width: x - start, height: 40 }, artwork, true);
            this.folding.push(this.makeBoard(x, floor, span, true));
            artwork.fillStyle(shadow, 0.94).fillRect(x, floor, span, 32);
            start = x + span;
          }
        }
        this.platform({ x: start, y: floor, width: width - start, height: 40 }, artwork, circus);
        for (const [x, y, span] of stage.steps) this.platform({ x, y, width: span, height: floor - y }, artwork, circus);

        const bridge = stage.bridge;
        this.bridge = this.makeBoard(bridge.x, bridge.y, bridge.width, true);
        this.board = this.makeBoard(arena + 120, 126, 54, false);
        this.decoy = this.makeBoard(arena + 320, 126, 54, false);
        if (circus) {
          this.beatSteps = [this.makeBoard(arena + 259, 136, 41, false), this.makeBoard(arena + 308, 129, 39, false)];
        }
      }

      makeBoard(x, y, width, enabled) {
        const wall = this.solid(x + width / 2, y + 4, width, 8);
        wall.body.checkCollision.left = false;
        wall.body.checkCollision.right = false;
        wall.body.checkCollision.down = false;
        wall.body.enable = enabled;
        return { x, y, width, wall, enabled };
      }

      standingOn(deck) {
        const { body } = this.player;
        return deck.enabled && body.center.x >= deck.x - 4 && body.center.x <= deck.x + deck.width + 4
          && Math.abs(body.bottom - deck.y) < 2 && body.velocity.y >= -1;
      }

      setBoard(deck, x, y, enabled) {
        if (enabled && this.standingOn(deck) && (x !== deck.x || y !== deck.y)) {
          const body = this.player.body;
          const vx = body.velocity.x;
          body.reset(body.center.x + x - deck.x, y - 10);
          body.setVelocityX(vx);
        }
        if (deck.x !== x || deck.y !== y) {
          deck.wall.setPosition(x + deck.width / 2, y + 4);
          deck.wall.body.updateFromGameObject();
        }
        deck.x = x;
        deck.y = y;
        deck.enabled = enabled;
        deck.wall.body.enable = enabled;
      }

      update(time, delta) {
        if (this.run.status !== 'playing') return;
        const seconds = delta / 1000;
        this.elapsed += seconds;
        this.pickUpSpur(time);
        const intangible = updateCurtains(this, time);
        const supported = this.standingOn(this.bridge) || this.standingOn(this.board) || this.standingOn(this.decoy)
          || this.beatSteps.some(deck => this.standingOn(deck));
        const state = this.movePlayer(time, supported);
        this.checkFall(time);
        this.trackCurtainCrossing(intangible);
        const bridge = stage.bridge;
        const cycle = (time - this.bridgeStartedAt) % 3750;
        this.bridgeWarning = circus && cycle >= 2510 && cycle < 3060;
        this.setBoard(this.bridge, bridge.x + Math.sin(time / bridge.cycle) * bridge.travel, bridge.y, !circus || cycle < 3060);
        this.updateArena(time);
        this.updateTraps(time);
        this.updateThreats(state, time, seconds, !intangible);
        if (this.run.status === 'lost') {
          this.finishDefeat('Vuelve a intentarlo desde la entrada de la atracción.',
            () => this.scene.restart({ dashUnlocked: this.dash.unlocked }));
          return;
        }
        const count = this.stars.length;
        this.fireStar(state, time, this.terrain, !intangible);
        if (this.stars.length > count) {
          this.stars.at(-1).board = !this.dashing && this.standingOn(this.board);
          this.stars.at(-1).airAt = this.dash.airAt;
        }
        this.drawPlayer(state, time, seconds);
        if (intangible) this.ghost.setAlpha(0.45);
        paintCurtains(this, time, intangible, floor);
        this.drawShow(time);
        this.updateHint();
      }

      pickUpSpur(time) {
        if (!this.dash.unlocked && Math.abs(this.player.x - 147) <= 13 && Math.abs(this.player.y - 135) < 17) {
          this.dash.unlocked = true;
          this.noticeUntil = time + 2650;
          this.showUnlock(true, 'Dash');
          this.cue('hit');
        }
        if (this.noticeUntil && time >= this.noticeUntil) {
          this.noticeUntil = 0;
          this.showUnlock(false);
        }
      }

      checkFall(time) {
        const { player } = this;
        const practice = !circus && !this.practiceDone;
        if (player.y >= 164) {
          if (!practice) this.damagePlayer(time);
          if (this.run.status !== 'playing') return;
          const safe = practice ? { x: this.practiceStart, roof: floor } : this.safe;
          this.dash.endsAt = 0;
          this.dash.airAt = -Infinity;
          this.dash.queuedAt = null;
          this.dashing = false;
          player.body.reset(safe.x, safe.roof - 10);
          player.body.setAllowGravity(true);
          return;
        }
        if (!(player.body.blocked.down || player.body.touching.down) || player.y > floor - 9
          || stage.gaps.some(([left, right]) => player.x >= left - 11 && player.x <= right + 11)
          || this.curtains.some(curtain => Math.abs(player.x - curtain.x) <= 16)
          || this.folding.some(deck => player.x >= deck.x - 8 && player.x <= deck.x + deck.width + 8)
          || (this.boss && player.y < floor - 11)) return;
        this.safe = { x: player.x, roof: player.y + 10 };
        if (player.x > 352) this.practiceDone = true;
      }

      trackCurtainCrossing(active) {
        if (!circus || this.boss?.act !== 1 || this.boss.crossed) return;
        const curtain = stage.curtains.at(-1);
        if (this.player.x <= curtain - 15) this.boss.sawLeft = true;
        if (active && this.boss.sawLeft && this.player.x >= curtain + 15) {
          this.boss.crossed = true;
          this.cue('hit');
        }
      }

      updateTraps(time) {
        if (this.boss) return;
        for (const trap of this.traps) {
          if (trap.fire && time >= trap.fire) {
            this.attack(trap.kind, trap.x, -1, time, 1080);
            trap.fire = 0;
            trap.next = time + 2390;
          } else if (!trap.fire && time >= trap.next && Math.abs(trap.x - this.player.x) < 80) {
            trap.fire = time + 730;
            this.cue(trap.kind === 'low' ? 'low' : 'high');
          }
        }
      }

      beginWarning(time) {
        const fromRight = this.boss.round % 2 === 0;
        this.mark = Math.max(arena + 12, Math.min(width - 13, this.player.x));
        this.foldingTarget = circus && this.boss.act === 0
          ? this.folding.reduce((nearest, deck) => Math.abs(deck.x + deck.width / 2 - this.mark)
            < Math.abs(nearest.x + nearest.width / 2 - this.mark) ? deck : nearest) : null;
        this.bossVolley = [];
        this.cue(fromRight ? 'low' : 'high');
        this.actor.setFlipX(!fromRight);
        if (!circus) this.actor.x = fromRight ? width - 58 : arena + 52;
      }

      beginAttack(time) {
        const right = this.boss.round % 2 === 0;
        const side = right ? -1 : 1;
        const edge = right ? width - 21 : arena - 10;
        this.bossVolley = circus
          ? [
            { kind: 'bolt', x: this.mark, direction: side, at: time },
            { kind: this.boss.act === 1 ? 'high' : 'low', x: edge, direction: side, at: time + 600 },
            { kind: 'bolt', x: null, direction: side, at: time + 1240 },
          ] : [
            { kind: right ? 'low' : 'high', x: edge, direction: side, at: time },
            { kind: this.boss.act >= 2 ? 'bolt' : right ? 'high' : 'low',
              x: this.boss.act >= 2 ? null : edge, direction: side, at: time + 700 },
          ];
        if (!circus) {
          this.tweens.add({ targets: this.actor, x: right ? arena + 77 : width - 77,
            duration: 1160, ease: 'Sine.InOut' });
        }
      }

      arrangeBoards(time) {
        const { boss } = this;
        const available = boss.phase === 'open' || boss.phase === 'attack';
        if (!circus) {
          const left = boss.round % 2 === 0;
          this.setBoard(this.board, arena + (left ? 104 : 293) + Math.sin((time - boss.leapSince) / 420) * 17, 127, available);
          this.setBoard(this.decoy, arena + (left ? 306 : 87) + Math.sin((time - boss.leapSince) / 320) * 12,
            129, available && boss.act >= 2);
          const direction = left ? 1 : -1;
          this.target = { x: this.board.x + this.board.width / 2 + direction * 49, y: 120, direction, diagonal: false };
          return;
        }

        if (boss.act < 2) {
          const left = boss.act === 0;
          this.setBoard(this.board, arena + (left ? 121 : 362), left ? 123 : 127, available);
          this.target = { x: arena + (left ? 199 : 338), y: left ? 74 : 78, direction: left ? 1 : -1, diagonal: true };
          return;
        }

        if (boss.phase === 'open' && boss.beat < finaleBeats.length
          && time >= boss.since + finaleBeats[boss.beat]) {
          boss.beat += 1;
          if (boss.beat === 3) boss.thirdBeatAt = time;
          this.cue('drum');
        }
        for (const [index, deck] of this.beatSteps.entries()) {
          this.setBoard(deck, deck.x, deck.y, boss.phase === 'open' && boss.beat > index);
        }
        this.setBoard(this.board, arena + 354, 120, boss.phase === 'open' && boss.beat === 3);
        this.target = { x: arena + 435, y: 75, direction: 1, diagonal: true };
      }

      updateArena(time) {
        if (!this.boss && this.player.x >= arena) {
          this.boss = startShow(time);
          this.safe = { x: arena + 14, roof: floor };
          this.hazards.length = 0;
          this.actor.setVisible(true);
          this.closeArena(arena - 25);
          this.showBossLabel(`${bossName} 0/${acts}`);
          this.beginWarning(time);
        }
        if (!this.boss) return;

        const phase = advanceShow(this.boss, time, circus);
        if (phase === 'warning') this.beginWarning(time);
        if (phase === 'attack') this.beginAttack(time);
        for (const deck of this.folding) {
          this.setBoard(deck, deck.x, deck.y, deck !== this.foldingTarget || this.boss.phase !== 'attack');
        }
        const shot = this.bossVolley[0];
        if (shot) {
          if (shot.x === null && time >= shot.at - 500) {
            shot.x = this.player.x;
            this.cue('high');
          }
          if (shot.x !== null && time >= shot.at) {
            this.attack(shot.kind, shot.x, shot.direction, time, 3000);
            this.bossVolley.shift();
          }
        }
        this.arrangeBoards(time);
        const charged = this.boss.phase === 'warning';
        this.actor.setTint(charged ? 0xf6d8df : 0xffffff);
        if (circus) this.actor.setY(floor - 2 + Math.sin(time / 160) * 3);
      }

      attack(kind, x, direction, time, travel) {
        if (kind === 'bolt') {
          this.hazards.push({ x, y: 21, vx: 0, vy: 214, rx: 8, ry: 8, end: time + 645, kind });
          return;
        }
        const high = kind === 'high';
        this.hazards.push({
          x, y: high ? floor - 26 : floor - 6, vx: direction * (high ? 173 : 160),
          rx: high ? 8 : 10, ry: high ? 5 : 6, end: time + travel, kind,
        });
      }

      hitBoss(star, time) {
        if (!this.boss || !hitShow(this.boss, star, this.target, time, circus)) return false;
        this.cue('hit');
        this.showBossLabel(`${bossName} ${this.boss.act}/${acts}`);
        if (this.boss.phase === 'won') {
          this.run.status = 'won';
          if (circus) {
            this.finishScreen('¡La función ha terminado!', 'La Maestra de Pista ha caído. Has superado las diez atracciones de la feria.', {
              label: 'Volver a la feria', complete: true, action: () => this.scene.start('fair'),
            });
          } else {
            this.finishScreen('¡Caballo de Latón derrotado!', 'Desde la gran carpa se oyen tres golpes de tambor.', {
              label: 'Nivel 10 · Carpa de Medianoche', next: 'bigtop', action: () => this.scene.start('bigtop'),
            });
          }
        }
        return true;
      }

      updateHint() {
        const { boss, player } = this;
        if (!boss) {
          if (!this.dash.unlocked) this.showHintText('Recoge la espuela encantada.');
          else if (!this.practiceDone && !circus) this.showHintText('Pulsa Saltar y después Dash. La red te devuelve al borde.');
          else if (Math.abs(player.x - this.bridge.x) < 138) this.showHintText('Espera a que la montura se acerque. Aterriza, vuelve a saltar y haz dash.');
          else if (circus) this.showHintText('Cruza los telones desvanecido. Desde el suelo firme enlaza salto y dash.');
          else this.showHintText('Salta los huecos con Dash. Agáchate bajo las descargas altas.');
          return;
        }
        if (boss.phase === 'won') return;
        if (boss.phase === 'recover') {
          this.showHintText(circus ? '¡Acierto! Cambia la disposición de la pista.' : '¡Riendas sueltas! El caballo prepara otra carga.');
        } else if (circus && boss.act === 1 && !boss.crossed) {
          this.showHintText('Cruza desvanecido al otro lado del telón. Haz dash al palco derecho.');
        } else if (circus && boss.act === 2) {
          this.showHintText(boss.beat < 3 ? 'Espera los tres golpes. La tercera luz marca el salto con dash.' : 'Haz dash al último palco y apunta en diagonal al medallón.');
        } else if (boss.phase === 'open') {
          this.showHintText(circus ? 'Aterriza con un dash en el palco y dispara en diagonal.' :
            boss.act >= 2 ? 'Haz dash hacia la montura con el farol encendido y dispara a las riendas.'
              : 'Salta, haz dash a la montura y dispara de frente a las riendas.');
        } else {
          this.showHintText(circus ? 'Sal de los focos rojos antes de que cedan las tablas.' : 'Esquiva la carga y busca el farol dorado.');
        }
      }

      paintBoard(board, lit) {
        if (!board.enabled) return;
        const { x, y, width } = board;
        const layer = this.shotLayer;
        layer.lineStyle(1, lit ? gold : 0x766575, 0.7).lineBetween(x + width / 2, y - 43, x + width / 2, y)
          .fillStyle(wood).fillRect(x, y, width, 10)
          .fillStyle(lit ? gold : 0x75667c).fillRect(x, y, width, 3)
          .fillRect(x + 4, y + 8, width - 8, 2)
          .fillStyle(lit ? cream : 0x524759).fillCircle(x + width / 2, y + 5, 3);
      }

      drawShow(time) {
        const layer = this.shotLayer;
        if (!circus && !this.practiceDone) {
          layer.fillStyle(gold, 0.57).fillRect(252, 170, 88, 2);
          for (let x = 254; x < 340; x += 8) layer.lineStyle(1, gold, 0.48).lineBetween(x, 171, x + 5, 177);
        }
        if (!this.dash.unlocked) {
          const y = 131 + Math.sin(time / 160) * 2;
          layer.fillStyle(gold, 0.32).fillCircle(147, y, 13);
          layer.fillStyle(gold).fillRect(140, y + 1, 13, 3).fillRect(140, y - 5, 4, 8)
            .fillTriangle(150, y - 4, 158, y + 2, 150, y + 5).fillStyle(mint).fillRect(149, y, 3, 3);
        }

        this.paintBoard(this.bridge, !this.bridgeWarning || Math.floor(time / 95) % 2 === 0);
        this.paintBoard(this.board, true);
        this.paintBoard(this.decoy, false);
        for (const board of this.beatSteps) this.paintBoard(board, true);
        for (const deck of this.folding) {
          if (!deck.enabled) continue;
          const warning = deck === this.foldingTarget && this.boss?.phase === 'warning';
          layer.fillStyle(wood).fillRect(deck.x, floor, deck.width, 16)
            .fillStyle(warning ? coral : gold).fillRect(deck.x, floor, deck.width, 3);
          if (warning) layer.fillStyle(coral, 0.22).fillRect(deck.x, 25, deck.width, floor - 25);
        }
        for (const shot of this.traps) {
          if (!this.boss && shot.fire) this.paintWarning(shot.kind, shot.x, time);
        }
        if (this.boss?.phase === 'warning' && circus) this.paintWarning('bolt', this.mark, time);
        const pending = this.bossVolley[0];
        if (pending && pending.x !== null && pending.at - time < 520) this.paintWarning(pending.kind, pending.x, time);
        for (const hazard of this.hazards) {
          if (hazard.kind === 'low') {
            paintWave(layer, hazard);
          } else if (hazard.kind === 'bolt') {
            layer.fillStyle(coral).fillTriangle(hazard.x - 8, hazard.y - 10, hazard.x + 7, hazard.y - 5, hazard.x - 2, hazard.y + 10)
              .fillStyle(cream).fillRect(hazard.x - 2, hazard.y - 5, 3, 9);
          } else {
            const direction = Math.sign(hazard.vx);
            layer.fillStyle(coral).fillTriangle(hazard.x - direction * 7, hazard.y - 5, hazard.x - direction * 7,
              hazard.y + 5, hazard.x + direction * 9, hazard.y).fillStyle(cream).fillRect(hazard.x - 2, hazard.y - 1, 4, 2);
          }
        }
        if (this.boss?.phase === 'open' && this.board.enabled) {
          if (!circus || this.boss.act < 2) {
            const { x, y } = this.target;
            layer.lineStyle(1, gold, 0.6).lineBetween(x, y - 9, x, circus ? 30 : 63);
          }
          const since = circus && this.boss.act === 2 ? this.boss.thirdBeatAt : this.boss.leapSince;
          const ready = !this.dashing && this.dash.airAt >= since && this.standingOn(this.board)
            && (!circus || this.boss.act !== 1 || this.boss.crossed);
          paintPoint(layer, this.target, ready ? mint : gold);
          if (circus && this.target.diagonal) {
            const { x, y, direction } = this.target;
            const launch = x - direction * (12 + this.board.y - 13 - y);
            layer.fillStyle(gold).fillTriangle(launch - 8, this.board.y - 2, launch + 8,
              this.board.y - 2, launch, this.board.y - 8);
          }
        }
      }

      paintWarning(kind, x, time) {
        const layer = this.shotLayer;
        if (kind === 'bolt') {
          layer.fillStyle(coral, 0.25 + 0.12 * Math.sin(time / 48)).fillRect(x - 9, 17, 18, floor - 17)
            .fillStyle(cream).fillTriangle(x - 6, 24, x + 6, 24, x, 34);
        } else {
          const span = this.boss ? width - arena - 18 : 101;
          const y = kind === 'low' ? floor - 6 : floor - 26;
          const left = this.boss ? arena : x - span;
          layer.fillStyle(coral, 0.26).fillRect(left, y - 3, span, 6);
        }
      }
    };
  });
}
