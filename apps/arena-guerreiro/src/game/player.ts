import * as THREE from "three";
import { Animator, BONE_IDX } from "./anim";
import { JiggleChain } from "./jiggle";
import { CLIPS } from "./clips";
import { Rig, WARRIOR_PARTS } from "./rig";
import { ARENA_HALF } from "./world";
import { sfx } from "./audio";
import { turnToward, type Enemy } from "./enemy";
import type { GameCtx, HitDef } from "./ctx";

const G = 32;
const RUN_SPEED = 6.8;

type MoveName =
  | "a1"
  | "a2"
  | "a3"
  | "a4"
  | "launcher"
  | "air1"
  | "air2"
  | "air3"
  | "plungeLand"
  | "dashSlash"
  | "quake"
  | "celestial";

interface MoveDef {
  clip: string;
  dur: number;
  hits: HitDef[];
  // a partir daqui aceita o próximo golpe / cancelamento
  cancel: number;
  // a partir daqui o movimento do analógico interrompe o golpe
  recover: number;
  air?: boolean;
  // queda bem lenta durante o golpe (combos aéreos "pairando")
  hang?: boolean;
  lunge?: [number, number, number];
  trail?: [number, number, string];
  sfx?: [number, keyof typeof sfx][];
  events?: [number, string][];
  fade?: number;
}

const SWIPE: Omit<HitDef, "t0" | "t1"> = { range: 2.05, arc: 80, dmg: 12, kb: 3.2, hitstop: 0.06, shake: 0.08 };
const AIRSWIPE: Omit<HitDef, "t0" | "t1"> = { range: 2.15, arc: 95, dmg: 10, kb: 1.2, airBump: 5, hitstop: 0.055, shake: 0.07, yMin: -1.7, yMax: 1.9 };

const MOVES: Record<MoveName, MoveDef> = {
  a1: {
    clip: "a1",
    dur: 0.46,
    hits: [{ ...SWIPE, t0: 0.08, t1: 0.2 }],
    cancel: 0.19,
    recover: 0.34,
    lunge: [0.04, 0.14, 0.55],
    trail: [0.05, 0.24, "#c4f1ff"],
    sfx: [[0.06, "swing"]],
  },
  a2: {
    clip: "a2",
    dur: 0.46,
    hits: [{ ...SWIPE, t0: 0.07, t1: 0.19, dmg: 13 }],
    cancel: 0.19,
    recover: 0.34,
    lunge: [0.03, 0.13, 0.5],
    trail: [0.04, 0.23, "#c4f1ff"],
    sfx: [[0.05, "swing"]],
  },
  a3: {
    clip: "a3",
    dur: 0.5,
    hits: [{ range: 2.7, arc: 38, dmg: 16, kb: 5, hitstop: 0.07, shake: 0.12, t0: 0.12, t1: 0.24 }],
    cancel: 0.26,
    recover: 0.4,
    lunge: [0.1, 0.18, 1.3],
    trail: [0.1, 0.3, "#c4f1ff"],
    sfx: [[0.1, "swing"]],
  },
  a4: {
    clip: "a4",
    dur: 0.82,
    hits: [{ range: 2.5, arc: 70, dmg: 28, kb: 8.5, launch: 6, heavy: true, hitstop: 0.13, shake: 0.35, t0: 0.26, t1: 0.36, center: 0.4 }],
    cancel: 0.55,
    recover: 0.62,
    lunge: [0.14, 0.3, 0.7],
    trail: [0.18, 0.42, "#ffd47f"],
    sfx: [[0.2, "heavySwing"]],
    events: [[0.3, "a4Impact"]],
  },
  launcher: {
    clip: "launcher",
    dur: 0.45,
    hits: [{ range: 2.1, arc: 75, dmg: 14, kb: 1.2, launch: 13.5, hitstop: 0.08, shake: 0.15, t0: 0.1, t1: 0.22, yMax: 2.6 }],
    cancel: 0.3,
    recover: 0.45,
    trail: [0.1, 0.32, "#ffe28a"],
    sfx: [[0.1, "heavySwing"]],
    events: [[0.14, "selfLaunch"]],
  },
  air1: {
    clip: "air1",
    dur: 0.36,
    air: true,
    hang: true,
    hits: [{ ...AIRSWIPE, t0: 0.05, t1: 0.16 }],
    cancel: 0.16,
    recover: 0.3,
    trail: [0.02, 0.2, "#c4f1ff"],
    sfx: [[0.04, "swing"]],
  },
  air2: {
    clip: "air2",
    dur: 0.36,
    air: true,
    hang: true,
    hits: [{ ...AIRSWIPE, t0: 0.05, t1: 0.16, dmg: 11 }],
    cancel: 0.16,
    recover: 0.3,
    trail: [0.02, 0.2, "#c4f1ff"],
    sfx: [[0.04, "swing"]],
  },
  air3: {
    clip: "air3",
    dur: 0.46,
    air: true,
    hang: true,
    hits: [
      { ...AIRSWIPE, arc: 130, airBump: 6.5, dmg: 9, t0: 0.04, t1: 0.15 },
      { ...AIRSWIPE, arc: 130, airBump: 7, dmg: 12, kb: 2, t0: 0.17, t1: 0.3, hitstop: 0.08, shake: 0.12 },
    ],
    cancel: 0.32,
    recover: 0.42,
    trail: [0.0, 0.34, "#ffe28a"],
    sfx: [
      [0.03, "swing"],
      [0.16, "swing"],
    ],
  },
  plungeLand: {
    clip: "plungeLand",
    dur: 0.55,
    hits: [],
    cancel: 0.3,
    recover: 0.36,
    fade: 0.02,
  },
  dashSlash: {
    clip: "dashSlash",
    dur: 0.5,
    hits: [{ range: 2.5, arc: 100, dmg: 22, kb: 7, heavy: true, hitstop: 0.1, shake: 0.25, t0: 0.04, t1: 0.16 }],
    cancel: 0.3,
    recover: 0.36,
    trail: [0.02, 0.24, "#9fe0ff"],
    sfx: [[0.03, "heavySwing"]],
    fade: 0.03,
  },
  quake: {
    clip: "quake",
    dur: 0.98,
    hits: [],
    cancel: 0.72,
    recover: 0.76,
    trail: [0.26, 0.46, "#ffb35a"],
    sfx: [[0.3, "heavySwing"]],
    events: [
      [0.3, "quakeJump"],
      [0.38, "quake"],
    ],
  },
  celestial: {
    clip: "celestial",
    dur: 1.02,
    hits: [{ range: 2.4, arc: 70, dmg: 18, kb: 4, heavy: true, hitstop: 0.06, shake: 0.2, t0: 0.55, t1: 0.66 }],
    cancel: 0.86,
    recover: 0.86,
    trail: [0.5, 0.72, "#9fe8ff"],
    events: [
      [0.04, "charge"],
      [0.59, "celestial"],
    ],
  },
};

const GROUND_COMBO: MoveName[] = ["a1", "a2", "a3", "a4"];
const AIR_COMBO: MoveName[] = ["air1", "air2", "air3"];

export const SKILLS = [
  { id: "s1", name: "Redemoinho", key: "U", cd: 4.5 },
  { id: "s2", name: "Investida", key: "I", cd: 3 },
  { id: "s3", name: "Terremoto", key: "O", cd: 6 },
  { id: "s4", name: "Lâmina Celestial", key: "P", cd: 8 },
] as const;

type State = "ground" | "air" | "attack" | "roll" | "whirl" | "dash" | "plunge" | "emote";

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  rig = new Rig({ parts: WARRIOR_PARTS, sword: true });
  anim = new Animator(this.rig.bones);
  pos = new THREE.Vector3(0, 0, 3.2);
  vel = new THREE.Vector3();
  facing = Math.PI;
  state: State = "ground";
  cooldowns = [0, 0, 0, 0];
  lastMoveLabel = "";

  private move: MoveDef | null = null;
  private moveName: MoveName | null = null;
  private moveT = 0;
  private hitDone = new Set<string>();
  private comboStep = 0;
  private comboTimer = 0;
  private airStep = 0;
  private airAttacks = 0;
  private canDouble = true;
  private flipping = 0;
  private stateT = 0;
  private spin = 0;
  private ghostT = 0;
  private rollDir = new THREE.Vector3();
  private whirlTick = 0;
  private dashHit = new Set<number>();
  private charging = false;
  // camada de locomoção (pernas) misturada por cima dos golpes quando anda atacando
  private loco = new Animator(this.rig.bones, true);
  private moveW = 0;
  private jiggles: JiggleChain[] = [];
  private hipsInv = new THREE.Matrix4();
  private kneeL = new THREE.Vector3();
  private kneeR = new THREE.Vector3();
  private bank = 0;
  private pitch = 0;
  private headYaw = 0;
  private prevFacing = Math.PI;
  private prevSpeed = 0;
  private idleT = 0;
  private qa = new THREE.Quaternion();
  private qb = new THREE.Quaternion();
  private stepT = 0;
  private swordMat: THREE.MeshToonMaterial;
  private tmpA = new THREE.Vector3();
  private tmpB = new THREE.Vector3();
  private tmpC = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    scene.add(this.rig.group);
    this.swordMat = this.rig.sword!.material as THREE.MeshToonMaterial;
    this.anim.play(CLIPS.idle, 0);
    this.buildJiggles();
  }

  private buildJiggles() {
    const B = this.rig.bones;
    const local = new THREE.Vector3();
    const toLocal = (p: THREE.Vector3) => local.copy(p).applyMatrix4(this.hipsInv);
    const fromLocal = (p: THREE.Vector3) => p.copy(local).applyMatrix4(B.hips.matrixWorld);
    const down = new THREE.Vector3(0, -1, 0);
    // capa: 5 ossos, nunca atravessa as costas
    this.jiggles.push(
      new JiggleChain([B.cape1, B.cape2, B.cape3, B.cape4, B.cape5], [0.17, 0.17, 0.17, 0.17, 0.17], {
        restDir: down,
        stiffness: 0.05,
        damping: 0.93,
        gravity: 9,
        constrain: (p) => {
          toLocal(p);
          if (local.y > -0.6 && local.z > -0.17) {
            local.z = -0.17;
            fromLocal(p);
          }
        },
      }),
    );
    // penacho do elmo
    this.jiggles.push(
      new JiggleChain([B.plume1, B.plume2], [0.15, 0.16], {
        restDir: new THREE.Vector3(0, 0.13, -1).normalize(),
        stiffness: 0.2,
        damping: 0.86,
        gravity: 3,
      }),
    );
    // tabardo: as coxas empurram a aba da frente e a de trás
    this.jiggles.push(
      new JiggleChain([B.tabardF1, B.tabardF2], [0.17, 0.17], {
        restDir: down,
        stiffness: 0.14,
        damping: 0.88,
        gravity: 8,
        constrain: (p) => {
          toLocal(p);
          const lim = Math.max(0.13, Math.max(this.kneeL.z, this.kneeR.z) * (local.y < -0.15 ? 1 : 0.5) + 0.08);
          if (local.z < lim) {
            local.z = lim;
            fromLocal(p);
          }
        },
      }),
    );
    this.jiggles.push(
      new JiggleChain([B.tabardB1, B.tabardB2], [0.17, 0.17], {
        restDir: down,
        stiffness: 0.14,
        damping: 0.88,
        gravity: 8,
        constrain: (p) => {
          toLocal(p);
          const lim = Math.min(-0.13, Math.min(this.kneeL.z, this.kneeR.z) * (local.y < -0.15 ? 1 : 0.5) - 0.08);
          if (local.z > lim) {
            local.z = lim;
            fromLocal(p);
          }
        },
      }),
    );
  }

  get forward() {
    return this.tmpC.set(Math.sin(this.facing), 0, Math.cos(this.facing));
  }

  // ------------------------------------------------------------------ atualização
  update(dt: number, ctx: GameCtx) {
    if (dt <= 0) return;
    for (let i = 0; i < 4; i++) this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    this.comboTimer -= dt;
    if (this.comboTimer <= 0) this.comboStep = 0;
    this.stateT += dt;
    if (this.flipping > 0) this.flipping -= dt;

    const ax = ctx.input.axis();
    const dir = this.tmpA.copy(ctx.camRight).multiplyScalar(ax.x).addScaledVector(ctx.camFwd, ax.y);
    const hasDir = dir.lengthSq() > 0.04;

    switch (this.state) {
      case "ground":
        this.updateGround(dt, ctx, dir, hasDir);
        break;
      case "air":
        this.updateAir(dt, ctx, dir, hasDir);
        break;
      case "attack":
        this.updateAttack(dt, ctx, dir, hasDir);
        break;
      case "roll":
        this.updateRoll(dt, ctx);
        break;
      case "whirl":
        this.updateWhirl(dt, ctx, dir, hasDir);
        break;
      case "dash":
        this.updateDash(dt, ctx);
        break;
      case "plunge":
        this.updatePlunge(dt, ctx);
        break;
      case "emote":
        this.updateEmote(dt, ctx, hasDir);
        break;
    }

    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -ARENA_HALF, ARENA_HALF);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -ARENA_HALF, ARENA_HALF);

    this.anim.update(dt);
    this.layerLegs(dt, dir, hasDir);
    this.proceduralPolish(dt, ctx);
    this.rig.group.position.copy(this.pos);
    this.rig.group.rotation.y = this.facing + this.spin;
    this.rig.group.updateMatrixWorld(true);
    // física secundária (capa, penacho, tabardo) depois da pose final do quadro
    const B = this.rig.bones;
    this.hipsInv.copy(B.hips.matrixWorld).invert();
    this.kneeL.copy(B.shinL.getWorldPosition(this.kneeL)).applyMatrix4(this.hipsInv);
    this.kneeR.copy(B.shinR.getWorldPosition(this.kneeR)).applyMatrix4(this.hipsInv);
    for (const j of this.jiggles) j.update(dt);

    // brilho da espada nas skills
    const glow = this.charging ? 0.6 + 0.4 * Math.sin(ctx.now * 30) : this.state === "whirl" ? 0.5 : 0;
    this.swordMat.emissive.setRGB(glow * 0.45, glow * 0.85, glow);
    if (this.charging) this.chargeFx(ctx);

    // rastro da espada
    const sw = this.rig.sword!;
    sw.localToWorld(this.tmpA.set(0, 0, 0.3));
    sw.localToWorld(this.tmpB.set(0, 0, 1.18));
    ctx.vfx.trail.push(this.tmpA, this.tmpB, ctx.now);
  }

  private updateGround(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const inp = ctx.input;
    if (inp.take("jump")) return this.jump(ctx);
    if (inp.take("dodge")) return this.startRoll(ctx, hasDir ? dir : this.forward);
    if (inp.take("attack")) return this.startMove(GROUND_COMBO[this.comboStep % 4], ctx, dir, hasDir);
    if (inp.take("heavy")) return this.startMove("launcher", ctx, dir, hasDir);
    if (this.trySkills(ctx, dir, hasDir)) return;
    if (inp.take("taunt")) return this.startEmote(CLIPS.taunt, "Saudação");

    const target = this.tmpB.copy(dir).multiplyScalar(RUN_SPEED);
    const k = 1 - Math.exp(-16 * dt);
    this.vel.x += (target.x - this.vel.x) * k;
    this.vel.z += (target.z - this.vel.z) * k;
    this.vel.y = 0;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.pos.y = 0;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    if (hasDir) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 15 * dt);
    if (speed > 0.8) {
      this.anim.play(CLIPS.run, 0.12, Math.max(0.7, speed / RUN_SPEED), false);
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.stepT = 0.14;
        ctx.vfx.puff({
          pos: this.tmpB.copy(this.pos).addScaledVector(this.forward, -0.2).setY(0.05),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6, (Math.random() - 0.5) * 0.8),
          color: "#b9a585",
          color2: "#8a7a62",
          life: 0.35,
          size: 2,
          drag: 3,
        });
      }
      this.idleT = 0;
    } else {
      // freada brusca: derrapa antes de parar
      if (this.prevSpeed > 5 && !hasDir && this.anim.clip === CLIPS.run) {
        this.anim.play(CLIPS.skid, 0.06);
        ctx.vfx.dustBurst(this.pos, 8, 2);
      }
      const busy = (this.anim.clip === CLIPS.land || this.anim.clip === CLIPS.skid) && !this.anim.finished;
      if (!busy) this.anim.play(CLIPS.idle, 0.2, 1, false);
      this.idleT += dt;
      if (this.idleT > 5 && this.anim.clip === CLIPS.idle) return this.startEmote(CLIPS.idleFlourish, "");
    }
  }

  private startEmote(clip: (typeof CLIPS)[string], label: string) {
    this.state = "emote";
    this.stateT = 0;
    this.idleT = 0;
    this.vel.set(0, 0, 0);
    this.anim.play(clip, 0.15);
    if (label) this.lastMoveLabel = label;
  }

  private updateEmote(dt: number, ctx: GameCtx, hasDir: boolean) {
    const inp = ctx.input;
    const interrupt = hasDir || ["attack", "heavy", "jump", "dodge", "s1", "s2", "s3", "s4"].some((a) => inp.peek(a as never));
    if (interrupt || this.anim.finished) {
      this.state = "ground";
      this.idleT = 0;
      if (!interrupt) this.anim.play(CLIPS.idle, 0.25);
      return;
    }
    void dt;
  }

  private updateAir(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const inp = ctx.input;
    if (inp.take("jump") && this.canDouble) {
      this.canDouble = false;
      this.vel.y = 11;
      this.flipping = 0.4;
      this.anim.play(CLIPS.flip, 0.04);
      sfx.jump();
      ctx.vfx.ring(this.pos.clone().setY(this.pos.y), 1.1, 0.25, "#cfefff", 0.2, this.pos.y + 0.05);
    }
    if (inp.take("attack") && this.airAttacks < 9) return this.startMove(AIR_COMBO[this.airStep % 3], ctx, dir, hasDir);
    if (inp.take("heavy")) return this.startPlunge(ctx, dir, hasDir);

    const target = this.tmpB.copy(dir).multiplyScalar(5.5);
    const k = 1 - Math.exp(-5 * dt);
    this.vel.x += (target.x - this.vel.x) * k;
    this.vel.z += (target.z - this.vel.z) * k;
    if (hasDir) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 8 * dt);
    this.vel.y -= G * dt;
    this.pos.addScaledVector(this.vel, dt);
    if (this.flipping <= 0) {
      if (this.vel.y > 1.5 && this.anim.clip !== CLIPS.jump) this.anim.play(CLIPS.jump, 0.08);
      else if (this.vel.y <= 1.5 && this.anim.clip !== CLIPS.fall) this.anim.play(CLIPS.fall, 0.2);
    }
    if (this.pos.y <= 0 && this.vel.y <= 0) this.land(ctx);
  }

  private updateAttack(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const m = this.move!;
    const prevT = this.moveT;
    this.moveT += dt;
    const t = this.moveT;
    const fwd = this.forward;

    // avanço do golpe (root motion simples)
    if (m.lunge) {
      const [l0, l1, dist] = m.lunge;
      const a = Math.max(prevT, l0);
      const b = Math.min(t, l1);
      if (b > a && !this.blockedAhead(ctx)) this.pos.addScaledVector(fwd, (dist * (b - a)) / (l1 - l0));
    }

    // física vertical durante o golpe
    const airborne = this.pos.y > 0.001 || this.vel.y > 0;
    if (airborne) {
      const g = m.hang ? G * 0.2 : G;
      this.vel.y -= g * dt;
      if (m.hang) this.vel.y = Math.max(this.vel.y, -3.5);
      this.pos.y += this.vel.y * dt;
      this.vel.x *= Math.exp(-4 * dt);
      this.vel.z *= Math.exp(-4 * dt);
      this.pos.x += this.vel.x * dt;
      this.pos.z += this.vel.z * dt;
      if (this.pos.y <= 0 && this.vel.y <= 0) {
        this.pos.y = 0;
        this.vel.y = 0;
        if (m.air) {
          ctx.vfx.trail.cut();
          return this.land(ctx);
        }
      }
    } else {
      // continua andando durante o golpe, mais devagar (as pernas recebem a camada de corrida)
      this.pos.y = 0;
      this.vel.y = 0;
      const target = this.tmpB.set(0, 0, 0);
      if (hasDir && !m.air) target.copy(dir).multiplyScalar(RUN_SPEED * 0.42);
      const k = 1 - Math.exp(-12 * dt);
      this.vel.x += (target.x - this.vel.x) * k;
      this.vel.z += (target.z - this.vel.z) * k;
      this.pos.x += this.vel.x * dt;
      this.pos.z += this.vel.z * dt;
      if (hasDir && t > (m.hits[0]?.t1 ?? 0)) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 2.5 * dt);
    }

    // janelas de acerto
    m.hits.forEach((h, i) => {
      if (t >= h.t0 && prevT < h.t1) this.processHit(h, i, ctx);
    });
    for (const [et, id] of m.events ?? []) if (prevT < et && t >= et) this.onEvent(id, ctx, dir, hasDir);
    for (const [st, name] of m.sfx ?? []) if (prevT < st && t >= st) (sfx[name] as (p?: number) => void)(this.moveName === "a2" ? 1.15 : 1);

    // rastro ativo só na janela do corte
    const tr = m.trail;
    ctx.vfx.trail.active = !!tr && t >= tr[0] && t <= tr[1];
    if (tr) ctx.vfx.trail.color.set(tr[2]);

    // encadeamento / cancelamentos
    if (t >= m.cancel) {
      const inp = ctx.input;
      const onGround = this.pos.y <= 0.001;
      if (inp.peek("attack")) {
        if (m.air && !onGround && this.airAttacks < 9) {
          inp.take("attack");
          return this.startMove(AIR_COMBO[this.airStep % 3], ctx, dir, hasDir);
        }
        if (!m.air && onGround && this.moveName && GROUND_COMBO.includes(this.moveName)) {
          inp.take("attack");
          return this.startMove(GROUND_COMBO[this.comboStep % 4], ctx, dir, hasDir);
        }
      }
      if (inp.peek("heavy")) {
        inp.take("heavy");
        if (!onGround) return this.startPlunge(ctx, dir, hasDir);
        return this.startMove("launcher", ctx, dir, hasDir);
      }
      if (inp.peek("jump")) {
        inp.take("jump");
        if (onGround) return this.jump(ctx);
        if (this.canDouble) {
          this.state = "air";
          this.move = null;
          ctx.vfx.trail.active = false;
          this.canDouble = false;
          this.vel.y = 11;
          this.flipping = 0.4;
          this.anim.play(CLIPS.flip, 0.04);
          sfx.jump();
          return;
        }
      }
      if (onGround && inp.take("dodge")) return this.startRoll(ctx, hasDir ? dir : fwd);
      if (onGround && this.trySkills(ctx, dir, hasDir)) return;
    }

    if (t >= m.recover && hasDir && this.pos.y <= 0.001) return this.endMove();
    if (t >= m.dur) this.endMove();
  }

  private updateRoll(dt: number, ctx: GameCtx) {
    const dur = 0.42;
    const f = this.stateT / dur;
    const v = 11.5 * Math.max(0, 1 - f * f);
    this.pos.addScaledVector(this.rollDir, v * dt);
    this.ghostT -= dt;
    if (this.ghostT <= 0 && f < 0.75) {
      this.ghostT = 0.05;
      ctx.vfx.afterimage(this.rig, "#7fdcff", 0.25);
    }
    if (this.stateT > 0.3 && ctx.input.peek("attack")) {
      ctx.input.take("attack");
      this.comboStep = 0;
      return this.startMove("a1", ctx, this.rollDir, true);
    }
    if (this.stateT >= dur) {
      this.state = "ground";
      this.vel.copy(this.rollDir).multiplyScalar(3);
    }
  }

  private updateWhirl(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const dur = 1.4;
    this.spin += 20 * dt;
    if (hasDir) this.pos.addScaledVector(dir, 3.4 * dt);
    ctx.vfx.trail.active = true;
    ctx.vfx.trail.color.set("#9ff3ff");
    this.whirlTick -= dt;
    if (this.whirlTick <= 0) {
      this.whirlTick = 0.12;
      this.hitDone.clear();
      sfx.whirl();
      ctx.vfx.ring(this.pos, 2.5, 0.22, "#7fe6ff", 1.2);
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = this.tmpB.copy(e.pos).sub(this.pos);
        const dy = d.y;
        d.y = 0;
        if (d.length() > 2.4 + e.radius || dy > 2.4 || dy < -0.8) continue;
        const out = d.lengthSq() > 1e-4 ? d.normalize() : this.forward.clone();
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 6, kb: 2.2, airBump: 3.8, hitstop: 0.02, shake: 0.05 }, out);
      }
    }
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * Math.PI * 2;
      ctx.vfx.spark({
        pos: this.tmpB.set(this.pos.x + Math.cos(a) * 1.8, 0.2 + Math.random() * 1.4, this.pos.z + Math.sin(a) * 1.8),
        vel: new THREE.Vector3(-Math.sin(a) * 7, 0.8, Math.cos(a) * 7),
        color: "#e9fdff",
        color2: "#3aaeff",
        life: 0.25,
        size: 2,
        drag: 2,
      });
    }
    if (this.stateT >= dur) {
      this.state = "ground";
      this.spin = 0;
      ctx.vfx.trail.active = false;
      this.anim.play(CLIPS.idle, 0.2);
    }
  }

  private updateDash(dt: number, ctx: GameCtx) {
    const dur = 0.2;
    const fwd = this.forward;
    this.pos.addScaledVector(fwd, 32 * dt);
    this.ghostT -= dt;
    if (this.ghostT <= 0) {
      this.ghostT = 0.022;
      ctx.vfx.afterimage(this.rig, "#59b8ff", 0.32, 0.6);
    }
    ctx.vfx.spark({
      pos: this.tmpB.copy(this.pos).setY(0.1 + Math.random() * 1.4),
      vel: new THREE.Vector3(-fwd.x * 6, 0.5, -fwd.z * 6),
      color: "#dff6ff",
      color2: "#2f7dff",
      life: 0.3,
      size: 2,
      drag: 3,
    });
    for (const e of ctx.enemies) {
      if (!e.alive || this.dashHit.has(e.id)) continue;
      const d = this.tmpB.copy(e.pos).sub(this.pos);
      if (Math.abs(d.y) > 1.8) continue;
      d.y = 0;
      if (d.length() > 1.5) continue;
      this.dashHit.add(e.id);
      const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
      if (side.dot(d) < 0) side.negate();
      ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 10, kb: 5, hitstop: 0.03, shake: 0.1 }, side.addScaledVector(fwd, 0.6).normalize());
    }
    if (this.stateT >= dur || Math.abs(this.pos.x) >= ARENA_HALF || Math.abs(this.pos.z) >= ARENA_HALF) {
      this.startMove("dashSlash", ctx, fwd, false, true);
    }
  }

  private updatePlunge(dt: number, ctx: GameCtx) {
    if (this.stateT < 0.13) {
      this.vel.y = 2;
      if (this.stateT + dt >= 0.13) {
        // primeiro golpe da descida: crava pra baixo quem está perto no ar
        const f = this.forward;
        for (const e of ctx.enemies) {
          if (!e.alive || !e.airborne) continue;
          const dx = e.pos.x - this.pos.x;
          const dz = e.pos.z - this.pos.z;
          const dy = e.pos.y - this.pos.y;
          if (Math.hypot(dx, dz) > 2.8 || dy < -2.5 || dy > 2) continue;
          const dir = new THREE.Vector3(dx, 0, dz);
          if (dir.lengthSq() < 1e-4) dir.copy(f);
          ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 14, kb: 0.5, spike: true, heavy: true, hitstop: 0.09, shake: 0.2 }, dir.normalize());
        }
      }
    } else {
      this.vel.y = -30;
      ctx.vfx.trail.active = true;
      ctx.vfx.trail.color.set("#ffd27f");
      this.ghostT -= dt;
      if (this.ghostT <= 0) {
        this.ghostT = 0.04;
        ctx.vfx.afterimage(this.rig, "#ffb35a", 0.2, 0.45);
      }
    }
    this.pos.y += this.vel.y * dt;
    if (this.pos.y <= 0) {
      this.pos.y = 0;
      this.vel.set(0, 0, 0);
      ctx.vfx.trail.active = false;
      this.meteorImpact(ctx);
      this.startMove("plungeLand", ctx, this.forward, false, true);
    }
  }

  // ------------------------------------------------------------------ ações
  private jump(ctx: GameCtx) {
    this.state = "air";
    this.move = null;
    ctx.vfx.trail.active = false;
    this.vel.y = 11.5;
    this.anim.play(CLIPS.jump, 0.05);
    sfx.jump();
    ctx.vfx.dustBurst(this.pos, 8, 2.2);
  }

  private land(ctx: GameCtx) {
    this.pos.y = 0;
    this.vel.y = 0;
    this.state = "ground";
    this.move = null;
    this.airStep = 0;
    this.airAttacks = 0;
    this.canDouble = true;
    this.flipping = 0;
    ctx.vfx.trail.active = false;
    this.anim.play(CLIPS.land, 0.05);
    sfx.land();
    ctx.vfx.dustBurst(this.pos, 10, 2.6);
  }

  private startRoll(ctx: GameCtx, dir: THREE.Vector3) {
    this.state = "roll";
    this.stateT = 0;
    this.move = null;
    ctx.vfx.trail.active = false;
    this.rollDir.copy(dir).setY(0).normalize();
    this.facing = Math.atan2(this.rollDir.x, this.rollDir.z);
    this.ghostT = 0;
    this.anim.play(CLIPS.roll, 0.04);
    sfx.roll();
    ctx.vfx.dustBurst(this.pos, 8, 2);
  }

  private startPlunge(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    this.aim(ctx, dir, hasDir, 6);
    this.state = "plunge";
    this.stateT = 0;
    this.move = null;
    this.ghostT = 0;
    this.anim.play(CLIPS.plunge, 0.04);
    this.lastMoveLabel = "Queda Meteoro";
    sfx.heavySwing();
  }

  private trySkills(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean): boolean {
    const inp = ctx.input;
    const keys = ["s1", "s2", "s3", "s4"] as const;
    for (let i = 0; i < 4; i++) {
      if (!inp.peek(keys[i])) continue;
      inp.take(keys[i]);
      if (this.cooldowns[i] > 0) continue;
      this.cooldowns[i] = SKILLS[i].cd;
      this.lastMoveLabel = SKILLS[i].name;
      if (i === 0) {
        this.state = "whirl";
        this.stateT = 0;
        this.move = null;
        this.whirlTick = 0;
        this.anim.play(CLIPS.whirl, 0.06);
      } else if (i === 1) {
        this.aim(ctx, dir, hasDir, 8);
        this.state = "dash";
        this.stateT = 0;
        this.move = null;
        this.dashHit.clear();
        this.ghostT = 0;
        this.anim.play(CLIPS.dash, 0.04);
        sfx.dash();
        ctx.vfx.dustBurst(this.pos, 12, 3);
      } else {
        this.aim(ctx, dir, hasDir, 12);
        this.startMove(i === 2 ? "quake" : "celestial", ctx, dir, hasDir, true);
      }
      return true;
    }
    return false;
  }

  private startMove(name: MoveName, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean, keepFacing = false) {
    const m = MOVES[name];
    if (!keepFacing) this.aim(ctx, dir, hasDir, m.air ? 4 : 4.5);
    else if (hasDir) this.facing = Math.atan2(dir.x, dir.z);
    this.state = "attack";
    this.move = m;
    this.moveName = name;
    this.moveT = 0;
    this.hitDone.clear();
    ctx.vfx.trail.cut();
    this.anim.play(CLIPS[m.clip], m.fade ?? 0.05);
    const gi = GROUND_COMBO.indexOf(name);
    if (gi >= 0) {
      this.comboStep = (gi + 1) % 4;
      this.comboTimer = 0.9;
    } else if (name === "launcher") {
      this.comboStep = 0;
    }
    const ai = AIR_COMBO.indexOf(name);
    if (ai >= 0) {
      this.airStep = (ai + 1) % 3;
      this.airAttacks++;
      this.vel.y = Math.max(this.vel.y, this.airAttacks <= 6 ? 2.2 : 0);
      this.vel.x *= 0.3;
      this.vel.z *= 0.3;
    }
    this.lastMoveLabel = LABELS[name] ?? this.lastMoveLabel;
  }

  private endMove() {
    const wasGroundCombo = this.moveName && GROUND_COMBO.includes(this.moveName);
    this.move = null;
    this.state = this.pos.y > 0.001 ? "air" : "ground";
    if (wasGroundCombo) this.comboTimer = this.moveName === "a4" ? 0 : 0.45;
    if (this.state === "air") this.anim.play(CLIPS.fall, 0.15);
  }

  // vira pra direção do analógico, ou pro boneco mais próximo se não houver input
  private aim(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean, range: number) {
    if (hasDir) {
      this.facing = Math.atan2(dir.x, dir.z);
      return;
    }
    let best: Enemy | null = null;
    let bestD = range;
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
      if (d < bestD && Math.abs(e.pos.y - this.pos.y) < 3) {
        bestD = d;
        best = e;
      }
    }
    if (best) this.facing = Math.atan2(best.pos.x - this.pos.x, best.pos.z - this.pos.z);
  }

  private blockedAhead(ctx: GameCtx) {
    const f = this.forward;
    for (const e of ctx.enemies) {
      if (!e.alive || Math.abs(e.pos.y - this.pos.y) > 1.2) continue;
      const dx = e.pos.x - this.pos.x;
      const dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.95 && (dx * f.x + dz * f.z) / Math.max(d, 1e-4) > 0.5) return true;
    }
    return false;
  }

  private processHit(h: HitDef, idx: number, ctx: GameCtx) {
    const f = this.forward;
    const center = this.tmpB.copy(this.pos).addScaledVector(f, h.center ?? 0);
    const cosArc = Math.cos((Math.min(h.arc, 180) * Math.PI) / 180);
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const key = `${idx}:${e.id}`;
      if (this.hitDone.has(key)) continue;
      const dy = e.pos.y - this.pos.y;
      if (dy < (h.yMin ?? -0.7) || dy > (h.yMax ?? 2.0)) continue;
      const dx = e.pos.x - center.x;
      const dz = e.pos.z - center.z;
      const d = Math.hypot(dx, dz);
      if (d > h.range + e.radius) continue;
      if (h.arc < 180 && d > 0.5) {
        const px = e.pos.x - this.pos.x;
        const pz = e.pos.z - this.pos.z;
        const pd = Math.hypot(px, pz);
        if ((px * f.x + pz * f.z) / Math.max(pd, 1e-4) < cosArc) continue;
      }
      this.hitDone.add(key);
      const dir = new THREE.Vector3(e.pos.x - this.pos.x, 0, e.pos.z - this.pos.z);
      if (dir.lengthSq() < 1e-4) dir.copy(f);
      dir.normalize();
      ctx.applyHit(e, h, dir);
      if (this.move?.air) this.vel.y = Math.max(this.vel.y, this.airAttacks <= 6 ? 3 : 0.5);
    }
  }

  // ------------------------------------------------------------------ eventos das skills
  private onEvent(id: string, ctx: GameCtx, _dir: THREE.Vector3, _hasDir: boolean) {
    const f = this.forward;
    if (id === "selfLaunch") {
      this.vel.y = 12.5;
      this.pos.y = Math.max(this.pos.y, 0.01);
      ctx.vfx.dustBurst(this.pos, 12, 3);
      ctx.vfx.ring(this.pos, 1.6, 0.3, "#ffe28a");
    } else if (id === "a4Impact") {
      const p = this.tmpB.copy(this.pos).addScaledVector(f, 1.6);
      ctx.vfx.ring(p, 2.6, 0.4, "#ffd47f");
      ctx.vfx.crack(p, 2.4);
      ctx.vfx.dustBurst(p, 20, 4.5);
      for (let i = 0; i < 5; i++) {
        const a = this.facing + (i - 2) * 0.35;
        ctx.vfx.spike(new THREE.Vector3(p.x + Math.sin(a) * 1.0, 0, p.z + Math.cos(a) * 1.0), i * 0.02, 0.6);
      }
      ctx.shake(0.3);
      sfx.slam();
    } else if (id === "quakeJump") {
      ctx.vfx.dustBurst(this.pos, 10, 2.5);
    } else if (id === "quake") {
      const c = this.tmpB.copy(this.pos).addScaledVector(f, 0.8).setY(0);
      ctx.vfx.ring(c, 5.4, 0.55, "#ffae4a", 0.4);
      ctx.vfx.crack(c, 5);
      ctx.vfx.impact(c.clone().setY(0.4), true, "#ffb35a");
      ctx.vfx.ring(c, 3.2, 0.35, "#fff1c4", 0.2);
      const radii = [1.5, 2.6, 3.7];
      radii.forEach((r, ri) => {
        const n = 6 + ri * 4;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + ri * 0.3;
          ctx.vfx.spike(new THREE.Vector3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r), ri * 0.07 + Math.random() * 0.03, 0.9 + ri * 0.25);
        }
      });
      ctx.vfx.dustBurst(c, 40, 7);
      for (let i = 0; i < 30; i++) {
        ctx.vfx.spark({
          pos: c.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.1, (Math.random() - 0.5) * 2)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 10, 4 + Math.random() * 8, (Math.random() - 0.5) * 10),
          color: "#fff0b8",
          color2: "#ff7a2a",
          life: 0.6,
          size: 3,
          gravity: 14,
          drag: 1,
        });
      }
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
        if (d.length() > 5 + e.radius || e.pos.y > 2.5) continue;
        if (d.lengthSq() < 1e-4) d.copy(f);
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 32, kb: 5, launch: 12, heavy: true, hitstop: 0.14, shake: 0.2 }, d.normalize());
      }
      ctx.shake(0.65);
      ctx.flash(0.3, "#ffc27a");
      sfx.slam();
    } else if (id === "charge") {
      this.charging = true;
      sfx.charge();
    } else if (id === "celestial") {
      this.charging = false;
      const p = this.pos.clone().addScaledVector(f, 1.0).setY(0);
      ctx.vfx.wave(p, f.clone());
      ctx.vfx.ring(this.pos, 2.4, 0.3, "#9fe8ff");
      ctx.shake(0.35);
      ctx.flash(0.22, "#b8f0ff");
      sfx.release();
    }
  }

  private meteorImpact(ctx: GameCtx) {
    const c = this.tmpB.copy(this.pos).addScaledVector(this.forward, 0.6).setY(0);
    ctx.vfx.ring(c, 3.6, 0.42, "#ffcf7a", 0.3);
    ctx.vfx.crack(c, 3.4);
    ctx.vfx.impact(c.clone().setY(0.3), true, "#ffcf7a");
    ctx.vfx.ring(c, 2.0, 0.25, "#ffffff", 0.2);
    ctx.vfx.dustBurst(c, 34, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.vfx.spike(new THREE.Vector3(c.x + Math.cos(a) * 1.6, 0, c.z + Math.sin(a) * 1.6), 0.02 + Math.random() * 0.04, 0.7);
    }
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
      if (d.length() > 3.3 + e.radius || e.pos.y > 4) continue;
      if (d.lengthSq() < 1e-4) d.copy(this.forward);
      const air = e.airborne;
      ctx.applyHit(
        e,
        air
          ? { t0: 0, t1: 0, range: 0, arc: 180, dmg: 26, kb: 2, spike: true, heavy: true, hitstop: 0.12, shake: 0.2 }
          : { t0: 0, t1: 0, range: 0, arc: 180, dmg: 20, kb: 4, launch: 9, heavy: true, hitstop: 0.1, shake: 0.2 },
        d.normalize(),
      );
    }
    ctx.shake(0.5);
    sfx.slam();
  }

  private chargeFx(ctx: GameCtx) {
    const tip = this.rig.sword!.localToWorld(this.tmpB.set(0, 0, 1.15));
    for (let i = 0; i < 3; i++) {
      const off = new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4);
      ctx.vfx.spark({
        pos: tip.clone().add(off),
        vel: off.multiplyScalar(-4.5),
        color: "#ffffff",
        color2: "#56c8ff",
        life: 0.22,
        size: 2,
        drag: 0,
      });
    }
  }

  // pernas: quando anda atacando, coxas/canelas/pés vêm do ciclo de corrida (ou de recuo, se
  // estiver andando pra trás), compensando o giro do quadril do golpe pra elas seguirem o chão.
  private layerLegs(dt: number, dir: THREE.Vector3, hasDir: boolean) {
    const moving = this.state === "attack" && !!this.move && !this.move.air && this.pos.y <= 0.001 && hasDir;
    this.moveW += ((moving ? 1 : 0) - this.moveW) * (1 - Math.exp(-10 * dt));
    if (this.moveW < 0.01) return;
    let yaw = hasDir ? wrapAngle(Math.atan2(dir.x, dir.z) - this.facing) : 0;
    let sign = 1;
    if (Math.abs(yaw) > Math.PI / 2) {
      yaw = wrapAngle(yaw + Math.PI);
      sign = -1;
    }
    const spd = Math.hypot(this.vel.x, this.vel.z);
    this.loco.play(CLIPS.run, 0.12, sign * Math.max(0.55, (spd / RUN_SPEED) * 1.7), false);
    this.loco.update(dt);
    const B = this.rig.bones;
    const o = this.loco.out;
    const w = this.moveW;
    const hipsInv = this.qa.copy(B.hips.quaternion).invert();
    const frame = this.qb.setFromAxisAngle(Y_AXIS, yaw).multiply(o[BONE_IDX.hips]);
    const tmp = new THREE.Quaternion();
    for (const side of ["L", "R"] as const) {
      const thigh = B["thigh" + side];
      tmp.copy(hipsInv).multiply(frame).multiply(o[BONE_IDX[("thigh" + side) as "thighL"]]);
      thigh.quaternion.slerp(tmp, w);
      for (const part of ["shin", "foot", "toe"]) {
        const name = (part + side) as "shinL";
        B[name].quaternion.slerp(o[BONE_IDX[name]], w);
      }
    }
    B.hips.position.y += (this.loco.outH - this.anim.outH) * w * 0.7;
  }

  // inclinação nas curvas/acelerações e cabeça acompanhando o boneco mais próximo
  private proceduralPolish(dt: number, ctx: GameCtx) {
    const B = this.rig.bones;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    const grounded = this.state === "ground" || (this.state === "attack" && this.pos.y <= 0.001);
    const turn = wrapAngle(this.facing - this.prevFacing) / dt;
    const accel = (speed - this.prevSpeed) / dt;
    this.prevFacing = this.facing;
    this.prevSpeed = speed;
    const bankT = grounded ? THREE.MathUtils.clamp(-turn * 0.045 * Math.min(1, speed / 4), -0.38, 0.38) : 0;
    const pitchT = grounded ? THREE.MathUtils.clamp(accel * 0.012, -0.22, 0.25) : 0;
    const k = 1 - Math.exp(-9 * dt);
    this.bank += (bankT - this.bank) * k;
    this.pitch += (pitchT - this.pitch) * k;
    B.hips.quaternion.premultiply(this.qa.setFromAxisAngle(new THREE.Vector3(0, 0, 1), this.bank));
    B.spine.quaternion.premultiply(this.qa.setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.pitch));

    let want = 0;
    if (this.state === "ground" || this.state === "attack" || this.state === "emote") {
      let best = 7;
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
        if (d < best) {
          best = d;
          want = wrapAngle(Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z) - this.facing);
        }
      }
      want = THREE.MathUtils.clamp(want, -1.0, 1.0) * (this.state === "attack" ? 0.4 : 1);
    }
    this.headYaw += (want - this.headYaw) * (1 - Math.exp(-6 * dt));
    B.neck.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.headYaw * 0.4));
    B.head.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.headYaw * 0.6));
  }
}

const LABELS: Partial<Record<MoveName, string>> = {
  a1: "Corte I",
  a2: "Corte II",
  a3: "Estocada",
  a4: "Golpe Esmagador",
  launcher: "Corte Ascendente",
  air1: "Corte Aéreo I",
  air2: "Corte Aéreo II",
  air3: "Mortal Cortante",
  dashSlash: "Investida",
  quake: "Terremoto",
  celestial: "Lâmina Celestial",
};
