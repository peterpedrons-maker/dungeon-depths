import * as THREE from "three";
import { PixelRenderer } from "./render";
import { buildWorld, type Torch } from "./world";
import { VFX, WAVE_SPEED } from "./vfx";
import { Overlay } from "./overlay";
import { Input } from "./input";
import { Enemy, ENEMY_MAX_HP } from "./enemy";
import { Player, WEAPON_LIST } from "./player";
import { Projectiles } from "./projectiles";
import { HEAD_TOP_Y, shieldGeometry, weaponGeometry, type WeaponId } from "./rig";
import { equipStats, type Equipment } from "./gear";
import { sfx, unlockAudio } from "./audio";
import { CLIPS } from "./clips";
import type { GameCtx, HitDef } from "./ctx";

export interface HudState {
  weapon: WeaponId;
  equipment: Equipment;
  stats: { atk: number; def: number };
  weapons: { id: WeaponId; name: string }[];
  combo: number;
  comboDmg: number;
  comboAlpha: number;
  move: string;
  cooldowns: { name: string; key: string; frac: number; left: number }[];
}

const CAM_DIR = new THREE.Vector3(1, 0.95, 1).normalize();

export class Game implements GameCtx {
  now = 0;
  vfx: VFX;
  overlay: Overlay;
  input = new Input();
  enemies: Enemy[] = [];
  projectiles: Projectiles;
  player: Player;
  camRight = new THREE.Vector3();
  camFwd = new THREE.Vector3();

  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private pr: PixelRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  private camTarget = new THREE.Vector3(0, 0, 1.5);
  // deslocamento vertical do foco da câmera (retratos/depuração)
  camLift = 0;
  private torches: Torch[];
  private runes: THREE.Mesh;
  private raf = 0;
  private last = 0;
  private freeze = 0;
  private slowT = 0;
  private shakeAmt = 0;
  private flashAmt = 0;
  private flashColor = new THREE.Color();
  private viewMin = 7.6;
  private speedTarget = 0;
  private speedAmt = 0;
  private impactT = 0;
  private lastImpact = -10;
  private realTime = 0;
  private combo = 0;
  private comboDmg = 0;
  private comboTimer = 0;
  private cssW = 1;
  private cssH = 1;
  private ro: ResizeObserver;
  private camUp = new THREE.Vector3();
  private camRightFull = new THREE.Vector3();
  private offset = new THREE.Vector2();
  private debugFreeze = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "game-canvas";
    container.appendChild(this.canvas);
    this.pr = new PixelRenderer(this.canvas);
    this.overlay = new Overlay(container);

    this.scene.background = new THREE.Color("#151226");
    const hemi = new THREE.HemisphereLight("#b9d4ff", "#4a3426", 1.3);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffe6c2", 2.6);
    sun.position.set(7, 13, 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -13;
    sc.right = 13;
    sc.top = 13;
    sc.bottom = -13;
    sc.near = 1;
    sc.far = 40;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.03;
    this.scene.add(sun, sun.target);

    const w = buildWorld(this.scene);
    this.torches = w.torches;
    this.runes = w.runes;
    this.vfx = new VFX(this.scene);
    this.projectiles = new Projectiles(this.scene);
    this.player = new Player(this.scene);
    for (const p of [
      [-2.6, 0, -1.2],
      [0.6, 0, -2.6],
      [3.0, 0, -0.6],
    ]) {
      this.enemies.push(new Enemy(new THREE.Vector3(...(p as [number, number, number])), this.scene));
    }

    this.camera.position.copy(CAM_DIR).multiplyScalar(40);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();
    this.camRight.setFromMatrixColumn(this.camera.matrixWorld, 0).setY(0).normalize();
    this.camFwd.set(-CAM_DIR.x, 0, -CAM_DIR.z).normalize();
    this.camUp.setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    this.camRightFull.setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();

    this.input.onFirstInput = () => unlockAudio();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();

    // gancho de depuração/teste
    (window as unknown as { __arena: Game }).__arena = this;
  }

  start() {
    this.last = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      this.frame(t);
    };
    this.raf = requestAnimationFrame(loop);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.input.dispose();
    this.overlay.dispose();
    this.pr.dispose();
    this.canvas.remove();
  }

  private resize() {
    const r = this.container.getBoundingClientRect();
    this.cssW = Math.max(1, r.width);
    this.cssH = Math.max(1, r.height);
    this.pr.setSize(this.cssW, this.cssH);
    this.updateFrustum();
  }

  private updateFrustum() {
    const aspect = this.pr.lowW / this.pr.lowH;
    let halfW: number;
    let halfH: number;
    if (aspect < 1) {
      halfW = this.viewMin / 2;
      halfH = halfW / aspect;
    } else {
      halfH = this.viewMin / 2;
      halfW = halfH * aspect;
    }
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------------ GameCtx
  applyHit(e: Enemy, h: HitDef, dir: THREE.Vector3) {
    const wasAlive = e.hp > 0;
    // buffs do jogador (Grito de Guerra, Fúria) aumentam o dano
    h = { ...h, dmg: Math.round(h.dmg * this.player.dmgMul) };
    e.takeHit({ dmg: h.dmg, dir, kb: h.kb, launch: h.launch, airBump: h.airBump, spike: h.spike, heavy: h.heavy }, this.now);
    const p = e.chest(new THREE.Vector3()).addScaledVector(dir, -0.25);
    this.vfx.hitBurst(p, dir, !!h.heavy);
    this.hitstop(h.hitstop);
    this.shake(h.shake);
    sfx.hit(!!h.heavy);
    this.combo++;
    this.comboDmg += h.dmg;
    this.comboTimer = 2.2;
    this.overlay.damage(p.clone().add(new THREE.Vector3(0, 0.6, 0)), h.dmg, !!h.heavy || h.dmg >= 20);
    if (wasAlive && e.hp <= 0) {
      this.slowT = 0.5;
      this.flash(0.18);
      this.impactFrame(0.1);
    } else if (h.heavy) this.impactFrame(0.06);
  }
  hurtPlayer(_from: Enemy, dir: THREE.Vector3) {
    if (this.player.takeHit(dir, this)) this.hitstop(0.06);
  }
  shake(a: number) {
    this.shakeAmt = Math.max(this.shakeAmt, a);
  }
  hitstop(t: number) {
    this.freeze = Math.max(this.freeze, t);
  }
  speedLines(a: number) {
    this.speedTarget = Math.max(this.speedTarget, a);
  }
  impactFrame(t: number) {
    if (this.realTime - this.lastImpact < 0.45) return;
    this.lastImpact = this.realTime;
    this.impactT = Math.max(this.impactT, t);
  }
  flash(a: number, color = "#ffffff") {
    if (a >= this.flashAmt) this.flashColor.set(color);
    this.flashAmt = Math.max(this.flashAmt, a);
  }

  getHud(): HudState {
    return {
      combo: this.combo,
      comboDmg: this.comboDmg,
      comboAlpha: Math.min(1, this.comboTimer / 0.5),
      move: this.player.lastMoveLabel,
      weapon: this.player.weapon,
      equipment: this.player.equipment,
      stats: equipStats(this.player.equipment),
      weapons: WEAPON_LIST,
      cooldowns: this.player.skillDefs.map((s, i) => ({ name: s.name, key: "UIOP"[i], frac: this.player.cooldowns[i] / s.cd, left: this.player.cooldowns[i] })),
    };
  }

  // ------------------------------------------------------------------ loop
  private frame(t: number) {
    const realDt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    if (this.debugFreeze) {
      this.render(realDt);
      return;
    }
    let dt = realDt;
    if (this.slowT > 0) {
      this.slowT -= realDt;
      dt *= 0.3;
    }
    if (this.freeze > 0) {
      this.freeze -= realDt;
      dt = 0;
    }
    this.now += dt;

    if (this.input.zoomDelta) {
      this.viewMin = THREE.MathUtils.clamp(this.viewMin + this.input.zoomDelta * 0.8, 7, 17);
      this.input.zoomDelta = 0;
      this.updateFrustum();
    }

    if (dt > 0) this.speedTarget = 0;
    this.player.update(dt, this);
    for (const e of this.enemies) e.update(dt, this, this.player.pos);
    if (dt > 0) {
      this.projectiles.update(dt, this);
      this.resolveCollisions();
      this.updateWaves(dt);
    }

    this.comboTimer -= realDt;
    if (this.comboTimer <= 0) {
      this.combo = 0;
      this.comboDmg = 0;
    }

    this.render(realDt);
  }

  private render(realDt: number) {
    this.vfx.update(realDt);
    this.vfx.trail.update(this.now);

    // tochas tremulando + fagulhas
    for (const tc of this.torches) {
      const f = 0.75 + 0.25 * Math.sin(this.now * 13 + tc.seed) * Math.sin(this.now * 7.3 + tc.seed * 2);
      tc.light.intensity = 9 * f;
      tc.flame.scale.set(1, 0.8 + f * 0.5, 1);
      if (Math.random() < realDt * 9) {
        this.vfx.spark({
          pos: tc.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.1, 0.05, (Math.random() - 0.5) * 0.1)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, 1 + Math.random(), (Math.random() - 0.5) * 0.4),
          color: "#ffe08a",
          color2: "#ff5a1a",
          life: 0.5 + Math.random() * 0.4,
          size: 1,
          drag: 1,
        });
      }
    }
    (this.runes.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.2 * Math.sin(this.now * 2);

    // câmera: segue o jogador suavemente, treme, e encaixa no grid de pixels
    const p = this.player.pos;
    const desired = new THREE.Vector3(p.x, Math.min(p.y, 3) * 0.5 + this.camLift, p.z + 0.4);
    this.camTarget.lerp(desired, 1 - Math.exp(-6 * realDt));
    this.shakeAmt = Math.max(0, this.shakeAmt - realDt * 1.8);
    const s = this.shakeAmt * this.shakeAmt * 0.9;
    const target = this.camTarget.clone();
    if (s > 0) target.add(new THREE.Vector3((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s));
    const upp = (this.camera.top - this.camera.bottom) / this.pr.lowH;
    const right = this.camRightFull;
    const tr = target.dot(right);
    const tu = target.dot(this.camUp);
    const sr = Math.round(tr / upp) * upp;
    const su = Math.round(tu / upp) * upp;
    target.addScaledVector(right, sr - tr).addScaledVector(this.camUp, su - tu);
    this.offset.set((tr - sr) / upp, (tu - su) / upp);
    this.pr.offset = this.offset;
    this.camera.position.copy(target).addScaledVector(CAM_DIR, 40);
    this.camera.updateMatrixWorld();

    this.realTime += realDt;
    this.impactT = Math.max(0, this.impactT - realDt);
    this.pr.impact = this.impactT > 0 ? 1 : 0;
    this.speedAmt += (this.speedTarget - this.speedAmt) * (1 - Math.exp(-(this.speedTarget > this.speedAmt ? 20 : 6) * realDt));
    if (this.speedAmt > 0.01) {
      const sp = this.player.pos.clone().setY(this.player.pos.y + 0.8).project(this.camera);
      this.pr.setSpeedLines(this.speedAmt, ((sp.x * 0.5 + 0.5) * this.canvas.width) / this.pr.scale, ((sp.y * 0.5 + 0.5) * this.canvas.height) / this.pr.scale, this.realTime);
    } else this.pr.setSpeedLines(0, 0, 0, this.realTime);
    this.flashAmt = Math.max(0, this.flashAmt - realDt * 2.2);
    this.pr.flash = this.flashAmt;
    this.pr.flashColor = this.flashColor;

    this.pr.render(this.scene, this.camera);

    for (const e of this.enemies) {
      this.overlay.bar(e.id, e.pos.clone().add(new THREE.Vector3(0, HEAD_TOP_Y + 0.12, 0)), e.hp / ENEMY_MAX_HP, e.alive);
    }
    this.overlay.update(realDt, this.camera, this.cssW, this.cssH);
  }

  private resolveCollisions() {
    // bonecos não se sobrepõem
    for (let i = 0; i < this.enemies.length; i++)
      for (let j = i + 1; j < this.enemies.length; j++) {
        const a = this.enemies[i];
        const b = this.enemies[j];
        if (!a.alive || !b.alive || a.state === "down" || b.state === "down") continue;
        const dx = a.pos.x - b.pos.x;
        const dz = a.pos.z - b.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.85 && d > 1e-4 && Math.abs(a.pos.y - b.pos.y) < 1.2) {
          const push = ((0.85 - d) / d) * 0.5;
          a.pos.x += dx * push;
          a.pos.z += dz * push;
          b.pos.x -= dx * push;
          b.pos.z -= dz * push;
        }
      }
    const pl = this.player;
    if (pl.state === "dash" || pl.state === "roll") return;
    for (const e of this.enemies) {
      if (!e.alive || e.state === "down") continue;
      if (Math.abs(e.pos.y - pl.pos.y) > 1.4) continue;
      const dx = pl.pos.x - e.pos.x;
      const dz = pl.pos.z - e.pos.z;
      const d = Math.hypot(dx, dz);
      const min = 0.78;
      if (d < min && d > 1e-4) {
        const push = (min - d) / d;
        pl.pos.x += dx * push * 0.7;
        pl.pos.z += dz * push * 0.7;
        e.pos.x -= dx * push * 0.3;
        e.pos.z -= dz * push * 0.3;
      }
    }
  }

  private updateWaves(dt: number) {
    this.vfx.advanceWaves(dt);
    for (const w of this.vfx.waves) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const rel = new THREE.Vector3(e.pos.x - w.pos.x, 0, e.pos.z - w.pos.z);
        const along = rel.dot(w.dir);
        const lateral = Math.abs(rel.x * w.dir.z - rel.z * w.dir.x);
        if (Math.abs(along) > 1.1 || lateral > 2.1 || e.pos.y > 3.4) continue;
        const cd = (w.hitTimers.get(e) ?? 0) - dt;
        w.hitTimers.set(e, cd);
        const count = w.hitCounts.get(e) ?? 0;
        if (cd > 0 || count >= 6) continue;
        w.hitTimers.set(e, 0.09);
        w.hitCounts.set(e, count + 1);
        const last = count === 5;
        this.applyHit(
          e,
          {
            t0: 0,
            t1: 0,
            range: 0,
            arc: 180,
            dmg: last ? 24 : 12,
            kb: last ? 9 : WAVE_SPEED + 1.5,
            launch: last ? 9 : 3.5,
            airBump: 4,
            heavy: last,
            hitstop: last ? 0.1 : 0.03,
            shake: last ? 0.3 : 0.08,
          },
          w.dir,
        );
      }
    }
  }

  // ------------------------------------------------------------------ depuração (usado nos testes)
  debugPose(clipName: string, time: number, facing?: number) {
    this.debugFreeze = true;
    if (facing !== undefined) {
      this.player.facing = facing;
      this.player.rig.group.rotation.y = facing;
    }
    const a = this.player.anim;
    a.play(CLIPS[clipName], 0);
    a.update(time);
    this.player.art.preUpdate(1);
    this.player.rig.group.updateMatrixWorld(true);
    this.player.art.reset();
    this.player.art.postUpdate(0);
  }
  // vitrine (depuração/divulgação): mostra armas/escudos soltos, de pé, lado a lado em frente
  // à câmera, perto do jogador (que fica escondido)
  private showcaseGroup: THREE.Group | null = null;
  debugShowcase(kind: WeaponId | "shield" | null, variants: number[] = [0, 1, 2], gap = 0.7) {
    this.showcaseGroup?.removeFromParent();
    this.showcaseGroup = null;
    this.player.rig.group.visible = !kind;
    if (!kind) return;
    const root = new THREE.Group();
    const right = new THREE.Vector3(1, 0, -1).normalize();
    variants.forEach((v, i) => {
      const geo = kind === "shield" ? shieldGeometry(v) : weaponGeometry(kind, v);
      const m = new THREE.Mesh(geo, this.player.rig.weaponMaterial);
      const g = new THREE.Group();
      if (kind === "shield") g.rotation.y = -Math.PI / 4;
      else {
        m.rotation.x = -Math.PI / 2;
        g.rotation.y = kind === "bow" ? -Math.PI / 4 : Math.PI / 4;
      }
      g.add(m);
      g.position.copy(this.player.pos).add(new THREE.Vector3(0, 0, 0.4)).addScaledVector(right, (i - (variants.length - 1) / 2) * gap);
      g.position.y = kind === "shield" ? 0.9 : kind === "bow" ? 1.0 : kind === "greatsword" || kind === "staff" ? 0.75 : kind === "axe" ? 0.5 : 0.35;
      root.add(g);
    });
    this.scene.add(root);
    this.showcaseGroup = root;
  }

  debugResume() {
    this.debugFreeze = false;
  }
}
