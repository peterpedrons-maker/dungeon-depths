import * as THREE from "three";
import { arrowGeometry, weaponGeometry } from "./rig";
import { toonGradient } from "./materials";
import { LAYER_FX } from "./render";
import { sfx } from "./audio";
import type { Enemy } from "./enemy";
import type { GameCtx, HitDef } from "./ctx";

export type ShotKind = "arrow" | "arrowLaunch" | "arrowPierce" | "arrowBomb" | "rainArrow" | "bolt" | "fireball" | "orb" | "meteor" | "axe";

interface Spec {
  speed: number;
  gravity: number;
  life: number;
  radius: number;
  hit: Omit<HitDef, "t0" | "t1" | "range" | "arc">;
  pierce?: boolean;
  homing?: number;
  // acerto repetido (orbe): intervalo e máximo por inimigo
  multi?: [number, number];
  explode?: { radius: number; dmg: number; launch: number; color: string; crack?: number };
  color: string;
  core: string;
  size: number;
}

const ARROW_HIT = { dmg: 10, kb: 2.2, airBump: 4.6, hitstop: 0.04, shake: 0.06 };
const SPECS: Record<ShotKind, Spec> = {
  arrow: { speed: 28, gravity: 3, life: 1.2, radius: 0.5, hit: ARROW_HIT, color: "#ffffff", core: "#ffffff", size: 0 },
  arrowLaunch: { speed: 30, gravity: 2, life: 1.2, radius: 0.55, hit: { dmg: 14, kb: 1, launch: 12.5, hitstop: 0.08, shake: 0.14, heavy: true }, color: "#ffe28a", core: "#ffffff", size: 0 },
  arrowPierce: { speed: 40, gravity: 0, life: 1, radius: 0.7, pierce: true, hit: { dmg: 26, kb: 7, hitstop: 0.07, shake: 0.2, heavy: true }, color: "#ffd47f", core: "#ffffff", size: 0 },
  arrowBomb: { speed: 26, gravity: 4, life: 1.3, radius: 0.55, hit: { dmg: 8, kb: 1, hitstop: 0.02, shake: 0.05 }, explode: { radius: 2.8, dmg: 26, launch: 10, color: "#ff9a4a", crack: 2.6 }, color: "#ff8a3a", core: "#ffd47f", size: 0 },
  rainArrow: { speed: 22, gravity: 6, life: 1.4, radius: 0.55, hit: { dmg: 7, kb: 0.6, airBump: 3.5, hitstop: 0.015, shake: 0.03 }, color: "#ffffff", core: "#ffffff", size: 0 },
  bolt: { speed: 19, gravity: 0, life: 1.1, radius: 0.55, homing: 7, hit: { dmg: 11, kb: 2, airBump: 4.6, hitstop: 0.04, shake: 0.06 }, color: "#59c8ff", core: "#e8fbff", size: 0.14 },
  fireball: { speed: 16, gravity: 0, life: 1.2, radius: 0.6, homing: 4, hit: { dmg: 10, kb: 1, hitstop: 0.03, shake: 0.06 }, explode: { radius: 2.2, dmg: 18, launch: 7, color: "#ff8a3a" }, color: "#ff6a2a", core: "#ffe08a", size: 0.24 },
  orb: { speed: 4.5, gravity: 0, life: 2.4, radius: 1.3, pierce: true, multi: [0.12, 12], hit: { dmg: 6, kb: 1.5, airBump: 3.2, hitstop: 0.015, shake: 0.04 }, explode: { radius: 2.6, dmg: 22, launch: 9, color: "#b36aff" }, color: "#9a5aff", core: "#f0e0ff", size: 0.5 },
  // machado giratório: vai, corta tudo no caminho e volta pra mão de quem lançou
  axe: { speed: 17, gravity: 0, life: 2.4, radius: 0.95, pierce: true, multi: [0.22, 4], hit: { dmg: 9, kb: 2.5, airBump: 3.4, hitstop: 0.035, shake: 0.08 }, color: "#ff8a4a", core: "#ffe0a0", size: 0 },
  meteor: { speed: 24, gravity: 0, life: 2, radius: 0.8, hit: { dmg: 0, kb: 0, hitstop: 0, shake: 0 }, explode: { radius: 3.4, dmg: 36, launch: 12, color: "#ff7a2a", crack: 4 }, color: "#ff6a2a", core: "#ffd47f", size: 0.5 },
};

export interface Proj {
  kind: ShotKind;
  home?: THREE.Vector3;
  spec: Spec;
  obj: THREE.Object3D;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  t: number;
  hits: Map<number, { last: number; n: number }>;
  target: Enemy | null;
  trailT: number;
}

interface Bolt {
  line: THREE.Line;
  t: number;
}

export class Projectiles {
  private list: Proj[] = [];
  private bolts: Bolt[] = [];
  private group = new THREE.Group();
  private arrowMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0.15, 0.12, 0.08) });
  private sphere = new THREE.SphereGeometry(1, 12, 9);
  private rock = new THREE.IcosahedronGeometry(1, 1);
  private tmp = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
  }

  fire(kind: ShotKind, from: THREE.Vector3, dir: THREE.Vector3, target: Enemy | null = null, home?: THREE.Vector3): Proj {
    const spec = SPECS[kind];
    let obj: THREE.Object3D;
    if (kind === "axe") {
      obj = new THREE.Group();
      const ax = new THREE.Mesh(weaponGeometry("axe"), this.arrowMat);
      ax.position.z = -0.35;
      const spin = new THREE.Group();
      spin.add(ax);
      spin.rotation.x = Math.PI / 2;
      obj.add(spin);
      obj.add(this.glowBall(spec.color, 0.5, 0.25));
    } else if (kind.startsWith("arrow") || kind === "rainArrow") {
      obj = new THREE.Mesh(arrowGeometry(), this.arrowMat);
      const glow = new THREE.Mesh(
        this.sphere,
        new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: kind === "arrow" || kind === "rainArrow" ? 0 : 0.7, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      glow.scale.set(0.07, 0.07, 0.38);
      glow.layers.set(LAYER_FX);
      obj.add(glow);
    } else if (kind === "meteor") {
      obj = new THREE.Group();
      const r = new THREE.Mesh(this.rock, new THREE.MeshToonMaterial({ color: "#5a3a2a", gradientMap: toonGradient(), emissive: new THREE.Color("#ff5a1a"), emissiveIntensity: 0.6 }));
      r.scale.setScalar(spec.size);
      obj.add(r);
      obj.add(this.glowBall(spec.color, spec.size * 1.5, 0.6));
    } else {
      obj = new THREE.Group();
      obj.add(this.glowBall(spec.color, spec.size, 0.85));
      obj.add(this.glowBall(spec.core, spec.size * 0.55, 1));
    }
    obj.position.copy(from);
    this.group.add(obj);
    const p: Proj = { kind, spec, obj, pos: from.clone(), vel: dir.clone().normalize().multiplyScalar(spec.speed), t: 0, hits: new Map(), target, trailT: 0, home };
    this.list.push(p);
    return p;
  }

  static dead(p: Proj | null) {
    return !p || p.t >= 1e8;
  }

  private glowBall(color: string, size: number, opacity: number) {
    const m = new THREE.Mesh(this.sphere, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.scale.setScalar(size);
    m.layers.set(LAYER_FX);
    return m;
  }

  // raio em cadeia: segmentos em zigue-zague entre os pontos, somem rápido
  lightning(points: THREE.Vector3[]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const n = 8;
      for (let k = 0; k < n; k++) {
        const p = a.clone().lerp(b, k / n);
        if (k > 0) p.add(new THREE.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35));
        pts.push(p);
      }
    }
    pts.push(points[points.length - 1].clone());
    for (const [color, op] of [
      ["#8fd8ff", 0.9],
      ["#ffffff", 1],
    ] as const) {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts.map((p) => p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.08, 0, 0)))),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      line.layers.set(LAYER_FX);
      this.group.add(line);
      this.bolts.push({ line, t: 0 });
    }
  }

  update(dt: number, ctx: GameCtx) {
    for (const b of this.bolts) {
      b.t += dt;
      (b.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, 1 - b.t / 0.22);
    }
    this.bolts = this.bolts.filter((b) => {
      if (b.t < 0.22) return true;
      this.group.remove(b.line);
      b.line.geometry.dispose();
      (b.line.material as THREE.Material).dispose();
      return false;
    });

    for (const p of this.list) {
      p.t += dt;
      const s = p.spec;
      // teleguiado suave na direção do peito do alvo
      if (s.homing && p.target?.alive) {
        const want = p.target.chest(this.tmp).sub(p.pos).normalize().multiplyScalar(s.speed);
        p.vel.lerp(want, Math.min(1, s.homing * dt));
      }
      // machado: freia, faz a curva e volta pra mão (zera os acertos na volta)
      if (p.kind === "axe" && p.home) {
        if (p.t > 0.42) {
          if (p.t - dt <= 0.42) p.hits.clear();
          const want = this.tmp.copy(p.home).setY(p.home.y + 1.1).sub(p.pos).normalize().multiplyScalar(21);
          p.vel.lerp(want, Math.min(1, 5 * dt));
          if (p.pos.distanceTo(this.tmp.copy(p.home).setY(p.home.y + 1.1)) < 0.8) p.t = Math.max(p.t, s.life);
        } else p.vel.multiplyScalar(Math.exp(-1.2 * dt));
      }
      p.vel.y -= s.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.obj.position.copy(p.pos);
      if (p.kind.startsWith("arrow") || p.kind === "rainArrow") p.obj.lookAt(this.tmp.copy(p.pos).add(p.vel));
      else if (p.kind === "axe") p.obj.rotation.y += dt * 24;
      else p.obj.rotation.y += dt * 6;

      // rastro
      p.trailT -= dt;
      if (p.trailT <= 0) {
        p.trailT = p.kind === "orb" || p.kind === "meteor" ? 0.012 : 0.02;
        const n = p.kind === "meteor" || p.kind === "orb" ? 3 : 1;
        for (let i = 0; i < n; i++)
          ctx.vfx.spark({
            pos: p.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * s.size, (Math.random() - 0.5) * s.size, (Math.random() - 0.5) * s.size)),
            vel: p.vel.clone().multiplyScalar(-0.08).add(new THREE.Vector3(0, 0.6, 0)),
            color: s.core,
            color2: s.color,
            life: p.kind === "arrow" || p.kind === "rainArrow" ? 0.15 : 0.35,
            size: p.kind === "meteor" || p.kind === "orb" ? 3 : 2,
            drag: 3,
          });
      }

      let dead = p.t >= s.life || (p.kind !== "axe" && (Math.abs(p.pos.x) > 12 || Math.abs(p.pos.z) > 12));
      // acertos
      for (const e of ctx.enemies) {
        if (!e.alive || dead) continue;
        const c = e.chest(this.tmp);
        const d = Math.hypot(c.x - p.pos.x, (c.y - p.pos.y) * 0.7, c.z - p.pos.z);
        if (d > s.radius + e.radius) continue;
        const rec = p.hits.get(e.id);
        if (rec && (!s.multi || p.t - rec.last < s.multi[0] || rec.n >= s.multi[1])) continue;
        p.hits.set(e.id, { last: p.t, n: (rec?.n ?? 0) + 1 });
        if (s.hit.dmg > 0) {
          const dir = new THREE.Vector3(p.vel.x, 0, p.vel.z);
          if (dir.lengthSq() < 1e-4) dir.set(e.pos.x - p.pos.x, 0, e.pos.z - p.pos.z);
          ctx.applyHit(e, { ...s.hit, t0: 0, t1: 0, range: 0, arc: 180 }, dir.normalize());
        }
        if (!s.pierce) dead = true;
      }
      if (p.pos.y <= 0.05 && p.kind !== "axe") {
        dead = true;
        ctx.vfx.dustBurst(p.pos, p.kind === "meteor" ? 30 : 4, p.kind === "meteor" ? 6 : 1.5);
      }
      if (dead) {
        if (s.explode) this.explode(p, ctx);
        p.t = 1e9;
      }
    }
    this.list = this.list.filter((p) => {
      if (p.t < 1e8) return true;
      this.group.remove(p.obj);
      return false;
    });
  }

  private explode(p: Proj, ctx: GameCtx) {
    const ex = p.spec.explode!;
    const c = p.pos.clone();
    c.y = Math.max(0, c.y);
    ctx.vfx.ring(c.clone().setY(0), ex.radius * 1.1, 0.4, ex.color, 0.3);
    ctx.vfx.impact(c.clone().setY(Math.max(0.4, c.y)), true, ex.color);
    if (ex.crack) ctx.vfx.crack(c, ex.crack);
    for (let i = 0; i < 26; i++) {
      ctx.vfx.spark({
        pos: c,
        vel: new THREE.Vector3((Math.random() - 0.5) * 12, 2 + Math.random() * 8, (Math.random() - 0.5) * 12),
        color: "#fff0b8",
        color2: ex.color,
        life: 0.5,
        size: 3,
        gravity: 12,
        drag: 2,
      });
    }
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
      if (d.length() > ex.radius + e.radius || Math.abs(e.pos.y - c.y) > 3) continue;
      if (d.lengthSq() < 1e-4) d.set(0, 0, 1);
      ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: ex.dmg, kb: 5, launch: ex.launch, heavy: true, hitstop: 0.1, shake: 0.2 }, d.normalize());
    }
    ctx.shake(p.kind === "meteor" ? 0.6 : 0.32);
    if (p.kind === "meteor") ctx.flash(0.25, "#ffc27a");
    sfx.slam();
  }
}
