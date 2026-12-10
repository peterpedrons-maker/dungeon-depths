import * as THREE from "three";
import { animeMaterial } from "./materials";
import { cone, ell, paint, sculpt, type Prim } from "./sculpt";
import type { MonsterSim } from "../sim/monsterAI";

// Apresentação dos monstros: modelo esculpido em partes articuladas e animado por código a
// partir do estado da IA (src/sim/monsterAI.ts). Nada de regra de jogo aqui.
//
// Esqueleto de quadrúpede:
//   raiz (pivô na anca traseira — assim o urso fica de pé e o lobo dá o bote)
//    └ corpo ─ pescoço/cabeça ─ mandíbula
//            ├ 4 pernas: coxa → canela (joelho/jarrete) com a pata
//            └ cauda em 3 segmentos (cada um segue o anterior com atraso)

type V3 = [number, number, number];

interface LegDef {
  hip: V3; // relativo ao corpo
  upper: Prim[]; // relativo ao quadril
  knee: V3; // relativo ao quadril
  lower: Prim[]; // relativo ao joelho
  front: boolean;
}
interface ModelDef {
  body: Prim[];
  neck: V3;
  head: Prim[];
  jawPivot: V3; // relativo à cabeça
  jaw: Prim[];
  legs: LegDef[]; // frente-esq, frente-dir, trás-esq, trás-dir
  tailPivot: V3;
  tail: Prim[][]; // segmentos, cada um relativo ao próprio pivô
  tailSeg: V3; // deslocamento de um segmento pro próximo
  hipZ: number; // z da anca traseira (pivô da raiz)
  hipY: number;
  stride: number; // metros por ciclo de passada
  chestY: number;
  topY: number;
}

// --------------------------------------------------------------- Lobo Cinzento
function wolf(): ModelDef {
  const g = "#9a9cac", gl = "#d8dae2", gd = "#62647a", dk = "#25252e", pk = "#d88a8a";
  const front = (s: number): LegDef => ({
    hip: [0.1 * s, 0.57, 0.3],
    upper: [cone([0, 0.03, 0], [0, -0.26, 0.02], 0.075, 0.05, g, 0.03)],
    knee: [0, -0.26, 0.02],
    lower: [cone([0, 0, 0], [0, -0.26, -0.01], 0.045, 0.036, g, 0.02), ell([0, -0.285, 0.035], [0.05, 0.028, 0.072], gd, 0.02)],
    front: true,
  });
  const hind = (s: number): LegDef => ({
    hip: [0.1 * s, 0.57, -0.36],
    upper: [ell([0, -0.07, 0.01], [0.085, 0.12, 0.11], g, 0.04), cone([0, -0.06, 0], [0, -0.22, 0.07], 0.08, 0.05, g, 0.03)],
    knee: [0, -0.22, 0.07],
    lower: [cone([0, 0, 0], [0, -0.3, -0.06], 0.042, 0.034, g, 0.02), ell([0, -0.32, -0.02], [0.05, 0.028, 0.07], gd, 0.02)],
    front: false,
  });
  const body: Prim[] = [
    ell([0, 0.62, -0.03], [0.17, 0.18, 0.42], g, 0.07),
    ell([0, 0.65, 0.25], [0.21, 0.24, 0.22], g, 0.07),
    ell([0, 0.61, -0.36], [0.16, 0.17, 0.14], g, 0.06),
    paint(ell([0, 0.47, 0.05], [0.15, 0.06, 0.36], gl)),
    paint(ell([0, 0.79, -0.06], [0.11, 0.05, 0.38], gd)),
    paint(ell([0, 0.56, 0.42], [0.14, 0.16, 0.08], gl)),
  ];
  // juba: tufos de pelo em volta do pescoço
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI - Math.PI / 2;
    const x = Math.sin(a) * 0.17, y = 0.72 + Math.cos(a) * 0.12;
    body.push(cone([x * 0.6, y - 0.02, 0.33], [x * 1.25, y + 0.04, 0.16], 0.06, 0.008, i % 2 ? g : gd, 0.03));
  }
  return {
    body,
    neck: [0, 0.8, 0.42],
    head: [
      ell([0, 0.04, 0.07], [0.13, 0.12, 0.14], g, 0.05),
      cone([0, 0.0, 0.14], [0, -0.03, 0.37], 0.08, 0.042, g, 0.04),
      paint(ell([0, -0.05, 0.24], [0.06, 0.03, 0.12], gl)),
      ell([0, -0.005, 0.375], [0.03, 0.024, 0.024], dk, 0.01),
      cone([0.08, 0.11, 0.03], [0.1, 0.28, -0.005], 0.055, 0.006, gd, 0.02),
      cone([-0.08, 0.11, 0.03], [-0.1, 0.28, -0.005], 0.055, 0.006, gd, 0.02),
      paint(ell([0.088, 0.17, 0.045], [0.02, 0.05, 0.012], pk)),
      paint(ell([-0.088, 0.17, 0.045], [0.02, 0.05, 0.012], pk)),
      paint(ell([0.064, 0.065, 0.19], [0.022, 0.015, 0.03], "#ffd84a")),
      paint(ell([-0.064, 0.065, 0.19], [0.022, 0.015, 0.03], "#ffd84a")),
      paint(ell([0.07, 0.065, 0.205], [0.008, 0.012, 0.01], dk)),
      paint(ell([-0.07, 0.065, 0.205], [0.008, 0.012, 0.01], dk)),
      cone([0.11, -0.01, 0.05], [0.18, -0.06, -0.02], 0.05, 0.008, gl, 0.03),
      cone([-0.11, -0.01, 0.05], [-0.18, -0.06, -0.02], 0.05, 0.008, gl, 0.03),
      cone([0.025, -0.05, 0.33], [0.025, -0.085, 0.335], 0.01, 0.002, "#f4f0e4", 0.004),
      cone([-0.025, -0.05, 0.33], [-0.025, -0.085, 0.335], 0.01, 0.002, "#f4f0e4", 0.004),
    ],
    jawPivot: [0, -0.06, 0.14],
    jaw: [cone([0, 0, 0], [0, -0.012, 0.2], 0.05, 0.028, gl, 0.03), paint(ell([0, 0.02, 0.1], [0.03, 0.01, 0.08], "#a83a4a"))],
    legs: [front(1), front(-1), hind(1), hind(-1)],
    tailPivot: [0, 0.67, -0.5],
    tail: [
      [cone([0, 0, 0], [0, -0.05, -0.14], 0.055, 0.06, g, 0.03)],
      [cone([0, 0, 0], [0, -0.04, -0.14], 0.065, 0.062, gd, 0.03)],
      [cone([0, 0, 0], [0, -0.02, -0.16], 0.064, 0.02, g, 0.03), paint(ell([0, -0.015, -0.13], [0.05, 0.05, 0.05], gl))],
    ],
    tailSeg: [0, -0.045, -0.14],
    hipZ: -0.36,
    hipY: 0.57,
    stride: 1.25,
    chestY: 0.65,
    topY: 1.08,
  };
}

// --------------------------------------------------------------- Javali Selvagem
function boar(): ModelDef {
  const b = "#8e6244", bd = "#56382a", bl = "#b88a62", pk = "#e0a090", iv = "#f4ecdc", hoof = "#2a1e18";
  const leg = (s: number, frontLeg: boolean): LegDef =>
    frontLeg
      ? {
          hip: [0.17 * s, 0.38, 0.3],
          upper: [cone([0, 0.03, 0], [0, -0.17, 0.01], 0.1, 0.07, b, 0.03)],
          knee: [0, -0.17, 0.01],
          lower: [cone([0, 0, 0], [0, -0.17, 0.0], 0.06, 0.05, b, 0.02), ell([0, -0.19, 0.02], [0.055, 0.03, 0.06], hoof, 0.02)],
          front: true,
        }
      : {
          hip: [0.17 * s, 0.38, -0.38],
          upper: [ell([0, -0.05, 0], [0.11, 0.12, 0.12], b, 0.04), cone([0, -0.04, 0], [0, -0.15, 0.04], 0.09, 0.065, b, 0.03)],
          knee: [0, -0.15, 0.04],
          lower: [cone([0, 0, 0], [0, -0.2, -0.04], 0.055, 0.045, b, 0.02), ell([0, -0.22, -0.02], [0.055, 0.03, 0.06], hoof, 0.02)],
          front: false,
        };
  const body: Prim[] = [
    ell([0, 0.58, -0.06], [0.3, 0.29, 0.5], b, 0.1),
    ell([0, 0.72, 0.2], [0.31, 0.31, 0.29], b, 0.08),
    paint(ell([0, 0.36, 0.0], [0.24, 0.08, 0.42], bl)),
    paint(ell([0, 0.94, 0.12], [0.16, 0.07, 0.3], bd)),
  ];
  for (let i = 0; i < 8; i++) {
    const z = 0.4 - i * 0.12;
    body.push(cone([0, 0.92 - i * 0.02, z], [0, 1.07 - i * 0.025, z - 0.07], 0.05, 0.006, bd, 0.03));
  }
  return {
    body,
    neck: [0, 0.64, 0.5],
    head: [
      cone([0, 0.02, -0.02], [0, -0.07, 0.3], 0.21, 0.11, b, 0.05),
      ell([0, -0.08, 0.32], [0.085, 0.075, 0.04], pk, 0.02),
      paint(ell([0.03, -0.08, 0.36], [0.015, 0.02, 0.02], bd)),
      paint(ell([-0.03, -0.08, 0.36], [0.015, 0.02, 0.02], bd)),
      cone([0.07, -0.11, 0.22], [0.12, -0.04, 0.3], 0.028, 0.016, iv, 0.01),
      cone([0.12, -0.04, 0.3], [0.1, 0.05, 0.33], 0.016, 0.003, iv, 0.01),
      cone([-0.07, -0.11, 0.22], [-0.12, -0.04, 0.3], 0.028, 0.016, iv, 0.01),
      cone([-0.12, -0.04, 0.3], [-0.1, 0.05, 0.33], 0.016, 0.003, iv, 0.01),
      cone([0.11, 0.12, 0.0], [0.18, 0.23, -0.06], 0.055, 0.008, bd, 0.02),
      cone([-0.11, 0.12, 0.0], [-0.18, 0.23, -0.06], 0.055, 0.008, bd, 0.02),
      paint(ell([0.1, 0.06, 0.14], [0.02, 0.02, 0.03], "#1a1010")),
      paint(ell([-0.1, 0.06, 0.14], [0.02, 0.02, 0.03], "#1a1010")),
      paint(ell([0, 0.12, 0.08], [0.06, 0.03, 0.12], bd)),
    ],
    jawPivot: [0, -0.13, 0.12],
    jaw: [cone([0, 0, 0], [0, -0.01, 0.17], 0.07, 0.045, b, 0.03)],
    legs: [leg(1, true), leg(-1, true), leg(1, false), leg(-1, false)],
    tailPivot: [0, 0.62, -0.56],
    tail: [
      [cone([0, 0, 0], [0, -0.06, -0.05], 0.025, 0.02, bd, 0.02)],
      [cone([0, 0, 0], [0, -0.06, 0.0], 0.02, 0.016, bd, 0.02)],
      [ell([0, -0.04, 0], [0.03, 0.05, 0.03], bd, 0.02)],
    ],
    tailSeg: [0, -0.06, -0.03],
    hipZ: -0.38,
    hipY: 0.38,
    stride: 0.95,
    chestY: 0.6,
    topY: 1.12,
  };
}

// --------------------------------------------------------------- Urso Pardo
function bear(): ModelDef {
  const b = "#8a5a36", bl = "#c09068", bd = "#5a3a22", dk = "#241810", cl = "#efe6d2";
  // pata com 4 garras, centrada em (0, y, z) relativo ao joelho
  const paw = (y: number, z: number): Prim[] => {
    const p: Prim[] = [ell([0, y, z], [0.13, 0.06, 0.15], bd, 0.03)];
    for (let i = 0; i < 4; i++) p.push(cone([-0.075 + i * 0.05, y - 0.01, z + 0.12], [-0.075 + i * 0.05, y - 0.04, z + 0.2], 0.018, 0.003, cl, 0.006));
    return p;
  };
  const front = (s: number): LegDef => ({
    hip: [0.26 * s, 0.75, 0.42],
    upper: [cone([0, 0.05, 0], [0, -0.36, 0.03], 0.17, 0.14, b, 0.05)],
    knee: [0, -0.36, 0.03],
    lower: [cone([0, 0, 0], [0, -0.32, 0.02], 0.13, 0.12, b, 0.04), ...paw(-0.32, 0.04)],
    front: true,
  });
  const hind = (s: number): LegDef => ({
    hip: [0.26 * s, 0.75, -0.5],
    upper: [ell([0, -0.1, 0], [0.17, 0.25, 0.21], b, 0.06), cone([0, -0.1, 0], [0, -0.34, 0.06], 0.15, 0.12, b, 0.05)],
    knee: [0, -0.34, 0.06],
    lower: [cone([0, 0, 0], [0, -0.34, -0.04], 0.12, 0.11, b, 0.04), ...paw(-0.34, -0.02)],
    front: false,
  });
  return {
    body: [
      ell([0, 0.87, -0.1], [0.42, 0.4, 0.66], b, 0.12),
      ell([0, 1.07, 0.26], [0.42, 0.36, 0.38], b, 0.1),
      paint(ell([0, 0.55, 0.0], [0.32, 0.1, 0.52], bl)),
      paint(ell([0, 1.3, 0.12], [0.26, 0.09, 0.42], bd)),
      paint(ell([0, 0.86, 0.62], [0.22, 0.2, 0.08], bl)),
      cone([0, 1.22, 0.44], [0, 1.2, 0.68], 0.3, 0.2, b, 0.08),
    ],
    neck: [0, 1.06, 0.7],
    head: [
      ell([0, 0.02, 0.1], [0.25, 0.22, 0.24], b, 0.06),
      cone([0, -0.04, 0.22], [0, -0.08, 0.43], 0.13, 0.09, bl, 0.05),
      ell([0, -0.055, 0.445], [0.05, 0.035, 0.03], dk, 0.01),
      ell([0.16, 0.18, 0.02], [0.07, 0.07, 0.045], bd, 0.02),
      ell([-0.16, 0.18, 0.02], [0.07, 0.07, 0.045], bd, 0.02),
      paint(ell([0.16, 0.18, 0.06], [0.035, 0.035, 0.01], bl)),
      paint(ell([-0.16, 0.18, 0.06], [0.035, 0.035, 0.01], bl)),
      paint(ell([0.09, 0.075, 0.3], [0.022, 0.022, 0.03], dk)),
      paint(ell([-0.09, 0.075, 0.3], [0.022, 0.022, 0.03], dk)),
      paint(ell([0, 0.14, 0.24], [0.14, 0.03, 0.06], bd)),
    ],
    jawPivot: [0, -0.12, 0.22],
    jaw: [
      cone([0, 0, 0], [0, -0.012, 0.18], 0.085, 0.06, bl, 0.03),
      paint(ell([0, 0.03, 0.1], [0.05, 0.012, 0.08], "#a83a4a")),
      cone([0.04, 0.02, 0.15], [0.04, 0.06, 0.155], 0.012, 0.002, cl, 0.004),
      cone([-0.04, 0.02, 0.15], [-0.04, 0.06, 0.155], 0.012, 0.002, cl, 0.004),
    ],
    legs: [front(1), front(-1), hind(1), hind(-1)],
    tailPivot: [0, 0.98, -0.74],
    tail: [[ell([0, 0, -0.03], [0.07, 0.07, 0.06], bd, 0.03)], [ell([0, 0, 0], [0.02, 0.02, 0.02], bd, 0.01)], [ell([0, 0, 0], [0.02, 0.02, 0.02], bd, 0.01)]],
    tailSeg: [0, 0, -0.02],
    hipZ: -0.5,
    hipY: 0.75,
    stride: 1.5,
    chestY: 0.95,
    topY: 1.7,
  };
}

const DEFS: Record<string, () => ModelDef> = { lobo: wolf, javali: boar, urso: bear };
interface Geos {
  def: ModelDef;
  body: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  jaw: THREE.BufferGeometry;
  upper: THREE.BufferGeometry[];
  lower: THREE.BufferGeometry[];
  tail: THREE.BufferGeometry[];
}
const geoCache = new Map<string, Geos>();
function geometries(kind: string): Geos {
  let g = geoCache.get(kind);
  if (!g) {
    const def = DEFS[kind]();
    const AO = 0.18;
    g = {
      def,
      body: sculpt(def.body, 0.028, AO),
      head: sculpt(def.head, 0.016, AO),
      jaw: sculpt(def.jaw, 0.014, AO),
      upper: def.legs.map((l) => sculpt(l.upper, 0.02, AO)),
      lower: def.legs.map((l) => sculpt(l.lower, 0.018, AO)),
      tail: def.tail.map((t) => sculpt(t, 0.018, AO)),
    };
    geoCache.set(kind, g);
  }
  return g;
}

type Idle = "none" | "sniff" | "look" | "howl" | "root" | "rear";

export class MonsterView {
  group = new THREE.Group();
  sim: MonsterSim;
  private root = new THREE.Group(); // pivô na anca traseira
  private body = new THREE.Group();
  private head = new THREE.Group();
  private jaw = new THREE.Group();
  private upper: THREE.Group[] = [];
  private lower: THREE.Group[] = [];
  private tail: THREE.Group[] = [];
  private mat: THREE.MeshToonMaterial;
  private warn: THREE.Mesh;
  private phase = Math.random() * 10;
  private last = new THREE.Vector3();
  private lastFacing = 0;
  private turn = 0;
  private speed = 0;
  private flashT = 0;
  private t = Math.random() * 100;
  private idle: Idle = "none";
  private idleT = 0;
  private idleNext = 3 + Math.random() * 6;
  private tailLag = [0, 0, 0];
  private gaitMix = 0;
  def: ModelDef;
  size: number;

  constructor(sim: MonsterSim, scene: THREE.Scene) {
    this.sim = sim;
    const g = geometries(sim.tpl.id);
    const d = (this.def = g.def);
    const [lo, hi] = sim.tpl.levels;
    this.size = 0.92 + ((sim.level - lo) / Math.max(1, hi - lo)) * 0.18;
    this.mat = animeMaterial({ vertexColors: true });
    const mk = (geo: THREE.BufferGeometry) => {
      const m = new THREE.Mesh(geo, this.mat);
      m.castShadow = true;
      return m;
    };
    // a raiz fica na anca traseira; o corpo é deslocado pra que a geometria continue no lugar
    this.root.position.set(0, d.hipY, d.hipZ);
    this.body.position.set(0, -d.hipY, -d.hipZ);
    this.root.add(this.body);
    this.body.add(mk(g.body));
    this.head.position.set(...d.neck);
    this.head.add(mk(g.head));
    this.jaw.position.set(...d.jawPivot);
    this.jaw.add(mk(g.jaw));
    this.head.add(this.jaw);
    this.body.add(this.head);
    d.legs.forEach((l, i) => {
      const u = new THREE.Group();
      u.position.set(...l.hip);
      u.add(mk(g.upper[i]));
      const lo2 = new THREE.Group();
      lo2.position.set(...l.knee);
      lo2.add(mk(g.lower[i]));
      u.add(lo2);
      this.body.add(u);
      this.upper.push(u);
      this.lower.push(lo2);
    });
    let parent: THREE.Object3D = this.body;
    d.tail.forEach((_, i) => {
      const seg = new THREE.Group();
      if (i === 0) seg.position.set(...d.tailPivot);
      else seg.position.set(...d.tailSeg);
      seg.add(mk(g.tail[i]));
      parent.add(seg);
      this.tail.push(seg);
      parent = seg;
    });
    this.group.add(this.root);
    this.group.scale.setScalar(this.size);
    this.warn = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1, 28),
      new THREE.MeshBasicMaterial({ color: "#ff3a3a", transparent: true, opacity: 0, depthWrite: false }),
    );
    this.warn.rotation.x = -Math.PI / 2;
    this.warn.position.y = 0.03;
    this.group.add(this.warn);
    scene.add(this.group);
    this.last.set(sim.pos.x, sim.pos.y, sim.pos.z);
    this.lastFacing = sim.facing;
  }

  get topY() {
    return this.def.topY * this.size;
  }
  get chestY() {
    return this.def.chestY * this.size;
  }

  flash() {
    this.flashT = 0.1;
  }

  update(dt: number) {
    const s = this.sim;
    const st = s.state;
    const beh = s.tpl.behavior;
    const kind = s.tpl.id;
    this.t += dt;
    this.group.position.set(s.pos.x, s.pos.y, s.pos.z);
    this.group.rotation.y = s.facing;
    const moved = Math.hypot(s.pos.x - this.last.x, s.pos.z - this.last.z) / Math.max(dt, 1e-4);
    this.last.set(s.pos.x, s.pos.y, s.pos.z);
    this.speed += (Math.min(moved, 12) - this.speed) * Math.min(1, dt * 10);
    let dTurn = s.facing - this.lastFacing;
    dTurn = Math.atan2(Math.sin(dTurn), Math.cos(dTurn));
    this.lastFacing = s.facing;
    this.turn += (dTurn / Math.max(dt, 1e-4) - this.turn) * Math.min(1, dt * 6);
    const run = Math.min(1, this.speed / Math.max(0.5, s.tpl.speed));
    const moving = this.speed > 0.25;
    // ciclo da passada: uma volta completa a cada `stride` metros
    this.phase += dt * Math.max(0.6, (this.speed / (this.def.stride * this.size)) * Math.PI * 2) * (moving ? 1 : 0.15);
    // passo (lateral) → trote (diagonais juntas) conforme acelera
    this.gaitMix += ((run > 0.65 ? 1 : 0) - this.gaitMix) * Math.min(1, dt * 4);
    const walkOff = [0.25, 0.75, 0, 0.5];
    const trotOff = [0, 0.5, 0.5, 0];
    const amp = moving ? 0.22 + run * 0.4 : 0;
    const kneeAmp = moving ? 0.35 + run * 0.6 : 0;

    const legU = [0, 0, 0, 0];
    const legL = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const off = walkOff[i] + (trotOff[i] - walkOff[i]) * this.gaitMix;
      const p = this.phase + off * Math.PI * 2;
      legU[i] = Math.sin(p) * amp;
      // na fase de avanço (coxa indo pra frente) o joelho dobra e a pata sobe
      const swing = Math.max(0, -Math.cos(p));
      legL[i] = swing * kneeAmp * (this.def.legs[i].front ? 1 : -0.8) + (this.def.legs[i].front ? 0.05 : -0.05);
    }
    let pitch = 0, roll = 0, fwd = 0;
    let lift = Math.abs(Math.sin(this.phase * 2)) * 0.035 * run * (moving ? 1 : 0);
    let headX = Math.sin(this.phase * 2) * 0.05 * run, headY = -this.turn * 0.12, jawOpen = 0;
    const br = Math.sin(this.t * 2.4 + s.id) * (moving ? 0.004 : 0.012);
    this.body.scale.set(1, 1 + br, 1);
    let wag = Math.sin(this.t * (moving ? 7 : 2.2)) * (moving ? 0.25 : 0.18);
    let tailUp = 0.25 + run * 0.15;

    // comportamentos de quando está parado (uivar, fuçar, farejar, olhar em volta, ficar de pé)
    if (st === "idle" || st === "wander") {
      this.idleT += dt;
      if (this.idle === "none" && !moving && this.idleT > this.idleNext) {
        const r = Math.random();
        this.idle = kind === "lobo" ? (r < 0.3 ? "howl" : r < 0.65 ? "sniff" : "look") : kind === "javali" ? (r < 0.6 ? "root" : "look") : r < 0.35 ? "rear" : r < 0.7 ? "sniff" : "look";
        this.idleT = 0;
      }
      const dur = this.idle === "howl" ? 3.2 : this.idle === "rear" ? 2.6 : 2.2;
      if (this.idle !== "none") {
        const k = Math.min(1, this.idleT / 0.4, Math.max(0, (dur - this.idleT) / 0.4));
        if (moving || this.idleT > dur) {
          this.idle = "none";
          this.idleT = 0;
          this.idleNext = 4 + Math.random() * 7;
        } else if (this.idle === "sniff") {
          headX += 0.55 * k;
          headY += Math.sin(this.idleT * 3) * 0.25 * k;
          pitch += 0.06 * k;
        } else if (this.idle === "look") {
          headY += Math.sin(this.idleT * 1.6) * 0.7 * k;
          headX -= 0.1 * k;
        } else if (this.idle === "root") {
          headX += (0.55 + Math.sin(this.idleT * 10) * 0.15) * k;
          pitch += 0.1 * k;
          legU[0] += Math.sin(this.idleT * 9) * 0.35 * k;
        } else if (this.idle === "howl") {
          // senta nas patas de trás e uiva pro céu
          pitch -= 0.45 * k;
          legU[2] -= 1.0 * k;
          legU[3] -= 1.0 * k;
          legL[2] += 1.5 * k;
          legL[3] += 1.5 * k;
          legU[0] += 0.45 * k;
          legU[1] += 0.45 * k;
          headX -= 0.75 * k;
          jawOpen = 0.45 * k * (this.idleT > 0.6 ? 1 : 0);
          tailUp -= 0.4 * k;
        } else if (this.idle === "rear") {
          pitch -= 0.95 * k;
          legU[2] += 0.95 * k;
          legU[3] += 0.95 * k;
          legU[0] -= 0.5 * k;
          legU[1] -= 0.5 * k;
          legL[0] += 0.7 * k;
          legL[1] += 0.7 * k;
          headX += 0.35 * k;
          headY += Math.sin(this.idleT * 2) * 0.5 * k;
        }
      }
    } else {
      this.idle = "none";
      this.idleT = 0;
    }

    if (st === "chase" && kind === "lobo") jawOpen = 0.12 + Math.sin(this.t * 9) * 0.05; // ofegando
    if (st === "windup") {
      const k = Math.min(1, s.t / s.tpl.windup);
      if (beh === "pack") {
        // agacha, baixa a cabeça e rosna
        lift = -0.1 * k;
        pitch = 0.1 * k;
        legU[0] = legU[1] = -0.25 * k;
        legL[0] = legL[1] = 0.6 * k;
        legU[2] = legU[3] = -0.5 * k;
        legL[2] = legL[3] = -0.9 * k;
        headX = 0.3 * k;
        jawOpen = 0.35 * k;
        tailUp = -0.1;
        wag = 0;
      } else if (beh === "charger") {
        // cabeça baixa, presas à frente, pata raspando o chão
        headX = 0.45 * k;
        pitch = 0.12 * k;
        lift = -0.04 * k;
        legU[0] = Math.sin(s.t * 26) * 0.6 * k - 0.2;
        legL[0] = Math.max(0, Math.cos(s.t * 26)) * 0.6 * k;
        tailUp = 0.6;
        wag = Math.sin(this.t * 20) * 0.3;
      } else {
        // urso fica de pé nas patas de trás, braços erguidos, rugindo
        pitch = -1.05 * k;
        legU[2] = legU[3] = 1.05 * k;
        legL[2] = legL[3] = -0.1 * k;
        legU[0] = legU[1] = -1.2 * k;
        legL[0] = legL[1] = 0.9 * k;
        headX = 0.55 * k;
        jawOpen = 0.55 * k;
      }
    } else if (st === "strike") {
      const k = Math.min(1, s.t / 0.12);
      if (beh === "pack") {
        // bote: estica o corpo, patas da frente à frente, abocanha
        fwd = 0.4 * (1 - Math.abs(1 - k * 2) * 0.4);
        lift = 0.12 * Math.sin(k * Math.PI);
        pitch = -0.12;
        legU[0] = legU[1] = -1.1;
        legL[0] = legL[1] = 0.2;
        legU[2] = legU[3] = 0.8;
        legL[2] = legL[3] = -0.2;
        headX = -0.1;
        jawOpen = k < 0.6 ? 0.6 : 0.05;
      } else if (beh === "charger") {
        headX = -0.5 * k;
        jawOpen = 0.3;
      } else {
        // desce batendo as patas da frente
        pitch = -1.05 + 1.2 * k;
        legU[2] = legU[3] = 1.05 * (1 - k);
        legU[0] = -1.2 + 1.7 * k;
        legU[1] = -1.2 + 1.5 * k;
        legL[0] = legL[1] = 0.3;
        headX = 0.4 - 0.5 * k;
        jawOpen = 0.6;
      }
    } else if (st === "charge") {
      headX = 0.45;
      pitch = 0.1;
      tailUp = 0.7;
      wag = Math.sin(this.t * 22) * 0.2;
    } else if (st === "recover") {
      headX = Math.sin(Math.min(1, s.t / 0.4) * Math.PI) * -0.25;
    } else if (st === "hit") {
      const k = Math.max(0, 1 - s.t / 0.3);
      pitch = -0.2 * k;
      roll = 0.18 * k * (s.id % 2 ? 1 : -1);
      headX = -0.45 * k;
      headY = 0.3 * k;
      jawOpen = 0.45 * k;
    } else if (st === "air") {
      roll = Math.sin(this.t * 9) * 0.35;
      legU[0] = legU[1] = -0.7;
      legU[2] = legU[3] = 0.7;
      legL.fill(0.6);
      jawOpen = 0.5;
    } else if (st === "down") {
      roll = 1.35;
      lift = -0.15;
      legU[0] = legU[2] = 0.4;
      legU[1] = legU[3] = -0.3;
      legL.fill(0.5);
      headX = 0.2;
    } else if (st === "dead") {
      const k = Math.min(1, s.deadT / 0.35);
      roll = 1.5 * k;
      lift = -0.2 * k - Math.max(0, s.deadT - 2) * 0.5;
      legU[0] = legU[2] = 0.5 * k;
      legU[1] = legU[3] = -0.4 * k;
      legL.fill(0.8 * k);
      headX = 0.35 * k;
      jawOpen = 0.35 * k;
      wag = 0;
      tailUp = -0.3;
    }

    this.root.position.set(0, this.def.hipY + lift, this.def.hipZ + fwd);
    this.root.rotation.set(pitch, 0, roll);
    this.head.rotation.set(headX, THREE.MathUtils.clamp(headY, -0.8, 0.8), 0);
    this.jaw.rotation.x = jawOpen * 0.9;
    for (let i = 0; i < 4; i++) {
      this.upper[i].rotation.x = legU[i];
      this.lower[i].rotation.x = legL[i];
    }
    // cauda: cada segmento segue o anterior com atraso (e balança pro lado oposto da curva)
    const target = wag - this.turn * 0.25;
    for (let i = 0; i < this.tail.length; i++) {
      this.tailLag[i] += ((i === 0 ? target : this.tailLag[i - 1]) - this.tailLag[i]) * Math.min(1, dt * (12 - i * 3));
      this.tail[i].rotation.set(i === 0 ? tailUp : 0.12, this.tailLag[i], 0);
    }

    const wm = this.warn.material as THREE.MeshBasicMaterial;
    if (st === "windup") {
      const k = Math.min(1, s.t / s.tpl.windup);
      wm.opacity = 0.25 + 0.45 * k;
      const r = s.tpl.reach + 0.3;
      this.warn.scale.setScalar((r / this.size) * (0.6 + 0.4 * k));
      this.warn.position.z = beh === "charger" ? 0 : (s.tpl.reach * 0.45) / this.size;
    } else wm.opacity = 0;

    this.flashT = Math.max(0, this.flashT - dt);
    this.mat.emissive.setRGB(this.flashT > 0 ? 1 : 0, this.flashT > 0 ? 1 : 0, this.flashT > 0 ? 1 : 0);
    this.group.visible = !(st === "dead" && s.deadT > 3.2);
  }

  dispose() {
    this.group.removeFromParent();
    this.mat.dispose();
    (this.warn.geometry as THREE.BufferGeometry).dispose();
  }
}
