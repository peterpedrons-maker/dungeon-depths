import * as THREE from "three";
import { LAYER_FX } from "./render";
import { Rig, WARRIOR_PARTS } from "./rig";
import { toon } from "./materials";

function fx<T extends THREE.Object3D>(o: T): T {
  o.layers.set(LAYER_FX);
  o.traverse((c) => c.layers.set(LAYER_FX));
  return o;
}

// ------------------------------------------------------------------ partículas
const pVert = /* glsl */ `
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vAlpha = aAlpha;
  vColor = aColor;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize;
}
`;
const pFrag = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  if (vAlpha <= 0.01) discard;
  gl_FragColor = vec4(vColor, vAlpha);
}
`;

export interface ParticleOpts {
  pos: THREE.Vector3;
  vel?: THREE.Vector3;
  color: THREE.ColorRepresentation;
  color2?: THREE.ColorRepresentation;
  life?: number;
  size?: number;
  gravity?: number;
  drag?: number;
}

class ParticleSystem {
  points: THREE.Points;
  private max: number;
  private count = 0;
  private pos: Float32Array;
  private vel: Float32Array;
  private col: Float32Array;
  private col2: Float32Array;
  private life: Float32Array;
  private maxLife: Float32Array;
  private size: Float32Array;
  private grav: Float32Array;
  private drag: Float32Array;
  private aPos: THREE.BufferAttribute;
  private aCol: THREE.BufferAttribute;
  private aAlpha: THREE.BufferAttribute;
  private aSize: THREE.BufferAttribute;
  private tmpC = new THREE.Color();

  constructor(max: number, additive: boolean) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.col2 = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.size = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aAlpha = new THREE.BufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", this.aPos);
    g.setAttribute("aColor", this.aCol);
    g.setAttribute("aAlpha", this.aAlpha);
    g.setAttribute("aSize", this.aSize);
    g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({
      vertexShader: pVert,
      fragmentShader: pFrag,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = fx(new THREE.Points(g, m));
    this.points.frustumCulled = false;
  }

  spawn(o: ParticleOpts) {
    if (this.count >= this.max) return;
    const i = this.count++;
    this.pos.set([o.pos.x, o.pos.y, o.pos.z], i * 3);
    const v = o.vel ?? new THREE.Vector3();
    this.vel.set([v.x, v.y, v.z], i * 3);
    this.tmpC.set(o.color);
    this.col.set([this.tmpC.r, this.tmpC.g, this.tmpC.b], i * 3);
    this.tmpC.set(o.color2 ?? o.color);
    this.col2.set([this.tmpC.r, this.tmpC.g, this.tmpC.b], i * 3);
    this.life[i] = this.maxLife[i] = o.life ?? 0.5;
    this.size[i] = o.size ?? 2;
    this.grav[i] = o.gravity ?? 0;
    this.drag[i] = o.drag ?? 2;
  }

  update(dt: number) {
    let n = this.count;
    for (let i = 0; i < n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        n--;
        this.copy(n, i);
        i--;
        continue;
      }
      const k = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= k;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt;
      this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < 0.02 && this.grav[i] > 0) {
        this.pos[i * 3 + 1] = 0.02;
        this.vel[i * 3 + 1] *= -0.3;
      }
    }
    this.count = n;
    const ap = this.aPos.array as Float32Array;
    const ac = this.aCol.array as Float32Array;
    const aa = this.aAlpha.array as Float32Array;
    const as = this.aSize.array as Float32Array;
    for (let i = 0; i < n; i++) {
      const f = this.life[i] / this.maxLife[i];
      ap[i * 3] = this.pos[i * 3];
      ap[i * 3 + 1] = this.pos[i * 3 + 1];
      ap[i * 3 + 2] = this.pos[i * 3 + 2];
      for (let c = 0; c < 3; c++) ac[i * 3 + c] = this.col2[i * 3 + c] + (this.col[i * 3 + c] - this.col2[i * 3 + c]) * f;
      aa[i] = Math.min(1, f * 1.6);
      as[i] = Math.max(1, Math.round(this.size[i] * (0.4 + 0.6 * f)));
    }
    this.aPos.needsUpdate = this.aCol.needsUpdate = this.aAlpha.needsUpdate = this.aSize.needsUpdate = true;
    this.points.geometry.setDrawRange(0, n);
  }

  private copy(from: number, to: number) {
    this.pos.copyWithin(to * 3, from * 3, from * 3 + 3);
    this.vel.copyWithin(to * 3, from * 3, from * 3 + 3);
    this.col.copyWithin(to * 3, from * 3, from * 3 + 3);
    this.col2.copyWithin(to * 3, from * 3, from * 3 + 3);
    this.life[to] = this.life[from];
    this.maxLife[to] = this.maxLife[from];
    this.size[to] = this.size[from];
    this.grav[to] = this.grav[from];
    this.drag[to] = this.drag[from];
  }
}

// ------------------------------------------------------------------ rastro da espada
interface TrailSample {
  a: THREE.Vector3;
  b: THREE.Vector3;
  t: number;
}

export class SwordTrail {
  mesh: THREE.Mesh;
  active = false;
  color = new THREE.Color("#bfefff");
  life = 0.11;
  private samples: TrailSample[] = [];
  private geo: THREE.BufferGeometry;
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private readonly maxPts = 96;
  private readonly sub = 4;

  constructor() {
    this.geo = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(new Float32Array(this.maxPts * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(new Float32Array(this.maxPts * 2 * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute("position", this.posAttr);
    this.geo.setAttribute("color", this.colAttr);
    const idx: number[] = [];
    for (let i = 0; i < this.maxPts - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.geo.setIndex(idx);
    this.geo.setDrawRange(0, 0);
    this.mesh = fx(
      new THREE.Mesh(
        this.geo,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    this.mesh.frustumCulled = false;
  }

  push(a: THREE.Vector3, b: THREE.Vector3, now: number) {
    if (!this.active) return;
    this.samples.push({ a: a.clone(), b: b.clone(), t: now });
    if (this.samples.length > 40) this.samples.shift();
  }

  // quebra a fita (ex.: entre golpes) sem esperar o fade
  cut() {
    this.samples.length = 0;
  }

  update(now: number) {
    while (this.samples.length && now - this.samples[0].t > this.life) this.samples.shift();
    const s = this.samples;
    if (s.length < 2) {
      this.geo.setDrawRange(0, 0);
      return;
    }
    const pos = this.posAttr.array as Float32Array;
    const col = this.colAttr.array as Float32Array;
    let n = 0;
    const pa = new THREE.Vector3();
    const pb = new THREE.Vector3();
    for (let i = 0; i < s.length - 1 && n < this.maxPts - 1; i++) {
      const p0 = s[Math.max(0, i - 1)];
      const p1 = s[i];
      const p2 = s[i + 1];
      const p3 = s[Math.min(s.length - 1, i + 2)];
      for (let k = 0; k < this.sub && n < this.maxPts; k++) {
        const u = k / this.sub;
        catmull(p0.a, p1.a, p2.a, p3.a, u, pa);
        catmull(p0.b, p1.b, p2.b, p3.b, u, pb);
        const age = (now - (p1.t + (p2.t - p1.t) * u)) / this.life;
        writeVert(pos, col, n * 2, pa, this.color, (1 - age) * 0.35);
        writeVert(pos, col, n * 2 + 1, pb, this.color, (1 - age) * 1.0);
        n++;
      }
    }
    const last = s[s.length - 1];
    writeVert(pos, col, n * 2, last.a, this.color, 0.35);
    writeVert(pos, col, n * 2 + 1, last.b, this.color, 1);
    n++;
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.geo.setDrawRange(0, (n - 1) * 6);
  }
}

function writeVert(pos: Float32Array, col: Float32Array, i: number, p: THREE.Vector3, c: THREE.Color, a: number) {
  pos[i * 3] = p.x;
  pos[i * 3 + 1] = p.y;
  pos[i * 3 + 2] = p.z;
  const al = Math.max(0, Math.min(1, a));
  col[i * 4] = c.r;
  col[i * 4 + 1] = c.g;
  col[i * 4 + 2] = c.b;
  col[i * 4 + 3] = al;
}

function catmull(p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, t: number, out: THREE.Vector3) {
  const t2 = t * t;
  const t3 = t2 * t;
  out.set(0, 0, 0);
  out.addScaledVector(p0, -0.5 * t3 + t2 - 0.5 * t);
  out.addScaledVector(p1, 1.5 * t3 - 2.5 * t2 + 1);
  out.addScaledVector(p2, -1.5 * t3 + 2 * t2 + 0.5 * t);
  out.addScaledVector(p3, 0.5 * t3 - 0.5 * t2);
  return out;
}

// ------------------------------------------------------------------ efeitos com pool
interface Ring {
  mesh: THREE.Mesh;
  t: number;
  dur: number;
  r0: number;
  r1: number;
  alive: boolean;
}
interface Spike {
  mesh: THREE.Mesh;
  t: number;
  delay: number;
  alive: boolean;
  h: number;
}
interface Ghost {
  rig: Rig;
  mat: THREE.MeshBasicMaterial;
  t: number;
  dur: number;
  alive: boolean;
}
export const WAVE_SPEED = 11;

export interface Wave {
  group: THREE.Group;
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  t: number;
  dur: number;
  alive: boolean;
  hitTimers: Map<unknown, number>;
  hitCounts: Map<unknown, number>;
}

export class VFX {
  group = new THREE.Group();
  sparks = new ParticleSystem(1600, true);
  dust = new ParticleSystem(900, false);
  trail = new SwordTrail();
  waves: Wave[] = [];
  private rings: Ring[] = [];
  private spikes: Spike[] = [];
  private ghosts: Ghost[] = [];
  private ringGeo = new THREE.RingGeometry(0.82, 1, 40);
  private spikeGeo = new THREE.ConeGeometry(0.32, 1, 4);
  private spikeMat = toon("#8b7a66");
  private tmp = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
    this.group.add(this.sparks.points, this.dust.points, this.trail.mesh);
    for (let i = 0; i < 10; i++) {
      const ghostMat = new THREE.MeshBasicMaterial({
        color: "#6fd6ff",
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rig = new Rig({ parts: WARRIOR_PARTS, material: ghostMat, sword: true, swordMaterial: ghostMat });
      rig.mesh.castShadow = false;
      if (rig.sword) rig.sword.castShadow = false;
      fx(rig.group);
      rig.group.visible = false;
      this.group.add(rig.group);
      this.ghosts.push({ rig, mat: ghostMat, t: 0, dur: 0.3, alive: false });
    }
  }

  spark(o: ParticleOpts) {
    this.sparks.spawn(o);
  }
  puff(o: ParticleOpts) {
    this.dust.spawn(o);
  }

  hitBurst(p: THREE.Vector3, dir: THREE.Vector3, heavy: boolean, color = "#fff2b0") {
    const n = heavy ? 26 : 14;
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 - 0.2, Math.random() - 0.5).normalize();
      v.addScaledVector(dir, 0.8).normalize().multiplyScalar(5 + Math.random() * (heavy ? 12 : 8));
      this.sparks.spawn({ pos: p, vel: v, color: "#ffffff", color2: color, life: 0.18 + Math.random() * 0.2, size: heavy ? 3 : 2, drag: 6 });
    }
    for (let i = 0; i < 4; i++) {
      this.sparks.spawn({
        pos: p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3)),
        color: "#ffffff",
        color2: color,
        life: 0.08,
        size: heavy ? 9 : 6,
        drag: 0,
      });
    }
  }

  dustBurst(p: THREE.Vector3, n = 10, spread = 3, color = "#b9a585") {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = spread * (0.4 + Math.random() * 0.6);
      this.dust.spawn({
        pos: new THREE.Vector3(p.x + Math.cos(a) * 0.2, 0.08, p.z + Math.sin(a) * 0.2),
        vel: new THREE.Vector3(Math.cos(a) * s, 0.8 + Math.random() * 1.5, Math.sin(a) * s),
        color,
        color2: "#7d6e5a",
        life: 0.4 + Math.random() * 0.35,
        size: 3,
        drag: 4,
      });
    }
  }

  ring(p: THREE.Vector3, r1: number, dur: number, color: THREE.ColorRepresentation, r0 = 0.2, y = 0.06) {
    let ring = this.rings.find((r) => !r.alive);
    if (!ring) {
      const mesh = fx(
        new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
        ),
      );
      mesh.rotation.x = -Math.PI / 2;
      this.group.add(mesh);
      ring = { mesh, t: 0, dur, r0, r1, alive: false };
      this.rings.push(ring);
    }
    ring.alive = true;
    ring.t = 0;
    ring.dur = dur;
    ring.r0 = r0;
    ring.r1 = r1;
    ring.mesh.visible = true;
    ring.mesh.position.set(p.x, y, p.z);
    (ring.mesh.material as THREE.MeshBasicMaterial).color.set(color);
  }

  spike(p: THREE.Vector3, delay: number, h = 1) {
    let s = this.spikes.find((x) => !x.alive);
    if (!s) {
      const mesh = new THREE.Mesh(this.spikeGeo, this.spikeMat);
      mesh.castShadow = true;
      this.group.add(mesh);
      s = { mesh, t: 0, delay, alive: false, h };
      this.spikes.push(s);
    }
    s.alive = true;
    s.t = 0;
    s.delay = delay;
    s.h = h;
    s.mesh.visible = false;
    s.mesh.position.set(p.x, 0, p.z);
    s.mesh.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * Math.PI, (Math.random() - 0.5) * 0.4);
  }

  afterimage(src: Rig, color: THREE.ColorRepresentation, dur = 0.3, opacity = 0.55) {
    const g = this.ghosts.find((x) => !x.alive) ?? this.ghosts[0];
    g.alive = true;
    g.t = 0;
    g.dur = dur;
    g.mat.color.set(color);
    g.mat.opacity = opacity;
    g.rig.copyPoseFrom(src);
    g.rig.group.visible = true;
    g.rig.group.updateMatrixWorld(true);
  }

  wave(pos: THREE.Vector3, dir: THREE.Vector3) {
    const group = fx(new THREE.Group());
    const mk = (r0: number, r1: number, color: string, op: number) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r0, r1, 24, 1, -Math.PI * 0.42, Math.PI * 0.84),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      m.rotation.y = -Math.PI / 2;
      return m;
    };
    group.add(mk(0.85, 1.85, "#59c8ff", 0.85), mk(1.25, 1.6, "#ffffff", 1));
    fx(group);
    group.position.copy(pos);
    group.rotation.y = Math.atan2(dir.x, dir.z);
    this.group.add(group);
    const w: Wave = { group, pos: pos.clone(), dir: dir.clone(), t: 0, dur: 1.15, alive: true, hitTimers: new Map(), hitCounts: new Map() };
    this.waves.push(w);
    return w;
  }

  // a onda anda no tempo de GAMEPLAY (para junto no hitstop), não no tempo real
  advanceWaves(dt: number) {
    for (const w of this.waves) {
      if (!w.alive) continue;
      w.t += dt;
      w.pos.addScaledVector(w.dir, WAVE_SPEED * dt);
    }
  }

  update(dt: number) {
    this.sparks.update(dt);
    this.dust.update(dt);
    for (const r of this.rings) {
      if (!r.alive) continue;
      r.t += dt;
      const f = r.t / r.dur;
      if (f >= 1) {
        r.alive = false;
        r.mesh.visible = false;
        continue;
      }
      const e = 1 - Math.pow(1 - f, 3);
      const s = r.r0 + (r.r1 - r.r0) * e;
      r.mesh.scale.set(s, s, s);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - f) * 0.95;
    }
    for (const s of this.spikes) {
      if (!s.alive) continue;
      s.t += dt;
      const lt = s.t - s.delay;
      if (lt < 0) continue;
      if (!s.mesh.visible) {
        s.mesh.visible = true;
        this.dustBurst(s.mesh.position, 5, 2.2, "#9c8a70");
      }
      let k: number;
      if (lt < 0.08) k = lt / 0.08;
      else if (lt < 0.5) k = 1;
      else k = Math.max(0, 1 - (lt - 0.5) / 0.25);
      const hgt = s.h * 1.1 * k;
      s.mesh.scale.set(1, Math.max(0.001, hgt), 1);
      s.mesh.position.y = hgt / 2 - 0.05;
      if (lt > 0.75) {
        s.alive = false;
        s.mesh.visible = false;
      }
    }
    for (const g of this.ghosts) {
      if (!g.alive) continue;
      g.t += dt;
      const f = g.t / g.dur;
      if (f >= 1) {
        g.alive = false;
        g.rig.group.visible = false;
        continue;
      }
      g.mat.opacity = (1 - f) * 0.5;
    }
    for (const w of this.waves) {
      if (!w.alive) continue;
      const f = w.t / w.dur;
      if (f >= 1) {
        w.alive = false;
        this.group.remove(w.group);
        w.group.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            (o.material as THREE.Material).dispose();
          }
        });
        continue;
      }
      w.group.position.copy(w.pos);
      const sc = 1 + f * 0.6;
      w.group.scale.set(sc, sc, sc);
      w.group.children.forEach((m, i) => {
        ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - f * f) * (i ? 1 : 0.85);
      });
      for (let i = 0; i < 3; i++) {
        this.tmp.set((Math.random() - 0.5) * 0.6, Math.random() * 2.6, (Math.random() - 0.5) * 0.6).add(w.pos);
        this.sparks.spawn({
          pos: this.tmp,
          vel: new THREE.Vector3(-w.dir.x * 2, 1 + Math.random() * 2, -w.dir.z * 2),
          color: "#e8fbff",
          color2: "#3aa0ff",
          life: 0.35,
          size: 2,
          drag: 3,
        });
      }
    }
    this.waves = this.waves.filter((w) => w.alive);
  }
}
