import * as THREE from "three";
import { Animator } from "./anim";
import { CLIPS } from "./clips";
import { CHEST_Y, DUMMY_PARTS, Rig } from "./rig";
import { Articulation, DUMMY_SPRINGS } from "./articulation";
import { ARENA_HALF } from "./world";
import { sfx } from "./audio";
import type { GameCtx } from "./ctx";

const G = 30;
export const ENEMY_MAX_HP = 260;

export interface EnemyHit {
  dmg: number;
  dir: THREE.Vector3;
  kb: number;
  launch?: number;
  airBump?: number;
  spike?: boolean;
  heavy?: boolean;
}

type State = "idle" | "walk" | "attack" | "hit" | "air" | "down" | "getup" | "dead";

const WALK_SPEED = 1.7;
const AGGRO = 8.5;
const REACH = 1.45;

let nextId = 1;

export class Enemy {
  id = nextId++;
  rig = new Rig({ parts: DUMMY_PARTS });
  anim = new Animator(this.rig.bones);
  // braços de pau e cabeça balançam soltos (molas frouxas) — boneco de treino molenga
  art = new Articulation(this.rig.bones, { springs: DUMMY_SPRINGS, breathe: 0 });
  pos: THREE.Vector3;
  vel = new THREE.Vector3();
  spawn: THREE.Vector3;
  hp = ENEMY_MAX_HP;
  facing = 0;
  state: State = "idle";
  stateT = 0;
  radius = 0.42;
  private lastHit = -99;
  private spiked = false;
  private flashT = 0;
  private hitN = 0;
  private attackCD = 1.5 + Math.random() * 2;
  private struck = false;
  private mat: THREE.MeshToonMaterial;

  constructor(spawn: THREE.Vector3, scene: THREE.Scene) {
    this.spawn = spawn.clone();
    this.pos = spawn.clone();
    this.mat = this.rig.material as THREE.MeshToonMaterial;
    scene.add(this.rig.group);
    this.anim.play(CLIPS.eIdle, 0);
    this.anim.time = Math.random() * 2;
  }

  get alive() {
    return this.state !== "dead";
  }
  get airborne() {
    return this.pos.y > 0.02 || this.state === "air";
  }
  // ponto de impacto aproximado (peito), mais baixo quando está caído
  chest(out: THREE.Vector3) {
    return out.copy(this.pos).add(new THREE.Vector3(0, this.state === "down" ? 0.25 : CHEST_Y, 0));
  }

  takeHit(h: EnemyHit, now: number) {
    if (!this.alive) return;
    this.hp = Math.max(0, this.hp - h.dmg);
    this.flashT = 0.09;
    this.lastHit = now;
    this.attackCD = Math.max(this.attackCD, 1.3);
    this.facing = Math.atan2(-h.dir.x, -h.dir.z);
    this.vel.x = h.dir.x * h.kb;
    this.vel.z = h.dir.z * h.kb;
    const wasAir = this.airborne;
    if (h.spike && wasAir) {
      this.vel.y = -24;
      this.spiked = true;
      this.setState("air");
    } else if (h.launch) {
      this.vel.y = Math.max(this.vel.y, h.launch);
      this.setState("air");
    } else if (wasAir) {
      this.vel.y = Math.max(this.vel.y, h.airBump ?? 4.5);
      this.setState("air");
    } else if (this.hp <= 0) {
      this.vel.y = 6;
      this.setState("air");
    } else {
      this.setState("hit");
      const variants = [CLIPS.eHit, CLIPS.eHit2, CLIPS.eHit3];
      this.anim.play(h.heavy ? CLIPS.eHit3 : variants[this.hitN++ % 2], 0.03);
    }
  }

  private setState(s: State) {
    if (s !== this.state || s === "air") this.stateT = 0;
    if (s === "air" && this.state !== "air") this.anim.play(CLIPS.eAir, 0.06);
    this.state = s;
  }

  update(dt: number, ctx: GameCtx, playerPos: THREE.Vector3) {
    this.stateT += dt;
    this.attackCD -= dt;
    this.flashT = Math.max(0, this.flashT - dt);

    if (this.state === "dead") {
      this.updateDead(dt, ctx);
      return;
    }

    // física vertical: sobe com gravidade cheia; logo após apanhar, desce flutuando (juggle)
    if (this.pos.y > 0 || this.vel.y > 0) {
      const floating = ctx.now - this.lastHit < 0.55 && this.vel.y < 0 && !this.spiked;
      this.vel.y -= G * (floating ? 0.3 : 1) * dt;
      if (floating) this.vel.y = Math.max(this.vel.y, -4.5);
      this.pos.y += this.vel.y * dt;
      if (this.pos.y <= 0) {
        this.pos.y = 0;
        if (this.spiked) {
          // quica no chão e fica vulnerável de novo
          this.spiked = false;
          this.vel.y = 7.5;
          this.pos.y = 0.01;
          ctx.vfx.dustBurst(this.pos, 16, 4);
          ctx.vfx.ring(this.pos, 2.2, 0.3, "#ffcf8a");
          ctx.vfx.crack(this.pos, 1.8);
          ctx.shake(0.25);
          sfx.land();
        } else {
          this.vel.y = 0;
          if (this.state === "air") {
            ctx.vfx.dustBurst(this.pos, 10, 2.5);
            sfx.land();
            this.setState("down");
            this.anim.play(CLIPS.eDown, 0.05);
          }
        }
      }
    }

    const drag = this.pos.y > 0 ? 1.5 : 9;
    const k = Math.exp(-drag * dt);
    this.vel.x *= k;
    this.vel.z *= k;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -ARENA_HALF, ARENA_HALF);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -ARENA_HALF, ARENA_HALF);

    switch (this.state) {
      case "idle":
      case "walk": {
        // persegue o jogador quando ele chega perto; ataca quando está ao alcance; senão volta pro posto
        const dx = playerPos.x - this.pos.x;
        const dz = playerPos.z - this.pos.z;
        const dist = Math.hypot(dx, dz);
        const playerLow = playerPos.y < 1.2;
        let goal: THREE.Vector3 | null = null;
        if (dist < AGGRO && dist > REACH && playerLow) goal = playerPos;
        else if (dist >= AGGRO && this.pos.distanceTo(this.spawn) > 0.4) goal = this.spawn;
        const lookAt = dist < AGGRO ? Math.atan2(dx, dz) : goal ? Math.atan2(goal.x - this.pos.x, goal.z - this.pos.z) : this.facing;
        this.facing = turnToward(this.facing, lookAt, 4 * dt);
        if (goal) {
          const g = new THREE.Vector3(goal.x - this.pos.x, 0, goal.z - this.pos.z);
          const gl = g.length();
          if (gl > 0.05) this.pos.addScaledVector(g.normalize(), Math.min(gl, WALK_SPEED * dt));
          if (this.state !== "walk") {
            this.state = "walk";
            this.anim.play(CLIPS.eWalk, 0.2);
          }
        } else if (this.state !== "idle") {
          this.state = "idle";
          this.anim.play(CLIPS.eIdle, 0.25);
        }
        if (dist <= REACH + 0.1 && playerLow && this.attackCD <= 0) {
          this.state = "attack";
          this.stateT = 0;
          this.struck = false;
          this.attackCD = 2.4 + Math.random() * 1.8;
          this.anim.play(CLIPS.eAttack, 0.1);
        }
        break;
      }
      case "attack": {
        // vira pro jogador durante a preparação; o golpe sai em 0.52s
        if (this.stateT < 0.45) this.facing = turnToward(this.facing, Math.atan2(playerPos.x - this.pos.x, playerPos.z - this.pos.z), 5 * dt);
        if (!this.struck && this.stateT >= 0.52) {
          this.struck = true;
          const fx = Math.sin(this.facing);
          const fz = Math.cos(this.facing);
          const dx = playerPos.x - this.pos.x;
          const dz = playerPos.z - this.pos.z;
          const d = Math.hypot(dx, dz);
          const front = (dx * fx + dz * fz) / Math.max(d, 1e-4);
          const slam = this.pos.clone().add(new THREE.Vector3(fx * 0.8, 0, fz * 0.8));
          ctx.vfx.dustBurst(slam, 6, 2);
          sfx.land();
          if (d < REACH + 0.45 && front > 0.35 && playerPos.y < 1.2) ctx.hurtPlayer(this, new THREE.Vector3(dx, 0, dz).normalize());
        }
        if (this.stateT > 1.05) {
          this.state = "idle";
          this.anim.play(CLIPS.eIdle, 0.2);
        }
        break;
      }
      case "hit":
        if (this.stateT > (this.anim.clip?.dur ?? 0.42)) {
          this.state = "idle";
          this.anim.play(CLIPS.eIdle, 0.15);
        }
        break;
      case "air":
        break;
      case "down":
        if (this.hp <= 0) {
          if (this.stateT > 0.35) this.die(ctx);
        } else if (this.stateT > 0.85) {
          this.state = "getup";
          this.stateT = 0;
          this.anim.play(CLIPS.eGetup, 0.05);
        }
        break;
      case "getup":
        if (this.stateT > 0.6) {
          this.state = "idle";
          this.anim.play(CLIPS.eIdle, 0.1);
        }
        break;
    }

    this.anim.update(dt);
    this.syncVisual(dt);
  }

  private die(ctx: GameCtx) {
    this.state = "dead";
    this.stateT = 0;
    this.mat.transparent = true;
    sfx.ko();
    for (let i = 0; i < 22; i++) {
      ctx.vfx.puff({
        pos: this.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, Math.random() * 0.5, (Math.random() - 0.5) * 1.2)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 3, (Math.random() - 0.5) * 3),
        color: "#e7cf8e",
        color2: "#a8823f",
        life: 0.6 + Math.random() * 0.5,
        size: 3,
        gravity: 6,
        drag: 2,
      });
    }
  }

  private updateDead(dt: number, ctx: GameCtx) {
    const fade = Math.max(0, 1 - this.stateT / 0.8);
    this.mat.opacity = fade;
    this.rig.group.visible = fade > 0.02;
    this.anim.update(dt);
    if (this.stateT > 2.2) {
      // reaparece no ponto de origem
      this.state = "idle";
      this.stateT = 0;
      this.hp = ENEMY_MAX_HP;
      this.pos.copy(this.spawn);
      this.vel.set(0, 0, 0);
      this.mat.opacity = 1;
      this.mat.transparent = false;
      this.rig.group.visible = true;
      this.anim.play(CLIPS.eIdle, 0);
      this.art.reset();
      sfx.respawn();
      ctx.vfx.ring(this.pos, 1.6, 0.45, "#9fe8ff");
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        ctx.vfx.spark({
          pos: this.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6)),
          vel: new THREE.Vector3(0, 2 + Math.random() * 3, 0),
          color: "#ffffff",
          color2: "#5fc8ff",
          life: 0.5,
          size: 2,
          drag: 1,
        });
      }
    }
    this.syncVisual(dt);
  }

  private syncVisual(dt: number) {
    this.art.preUpdate(dt);
    this.rig.group.position.copy(this.pos);
    this.rig.group.rotation.y = this.facing;
    this.rig.group.updateMatrixWorld(true);
    this.art.postUpdate(dt);
    const f = this.flashT > 0 ? 1 : 0;
    this.mat.emissive.setRGB(f, f, f * 0.9);
  }
}

export function turnToward(cur: number, target: number, maxStep: number) {
  let d = target - cur;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return cur + THREE.MathUtils.clamp(d, -maxStep, maxStep);
}
