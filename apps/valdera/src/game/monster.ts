import * as THREE from "three";
import { animeMaterial } from "./materials";
import { cone, ell, paint, sculpt, type Prim } from "./sculpt";
import type { MonsterSim } from "../sim/monsterAI";

// Apresentação dos monstros: modelo esculpido em partes (corpo, cabeça, 4 patas, cauda)
// presas em pivôs e animadas por código a partir do estado da IA (src/sim/monsterAI.ts).
// Nada de regra de jogo aqui.

type V3 = [number, number, number];

interface PartDef {
  prims: Prim[];
  pivot: V3; // ponto de articulação, relativo ao corpo
}
interface ModelDef {
  body: Prim[];
  head: PartDef;
  legs: PartDef[]; // ordem: frente-esq, frente-dir, trás-esq, trás-dir
  tail: PartDef;
  legLen: number;
  chestY: number;
  topY: number;
}

// as formas de cada parte são descritas relativas ao pivô dela (0,0,0)
function wolf(): ModelDef {
  const g = "#9a9cac", gl = "#d4d6de", gd = "#6a6c7e", dk = "#2a2a34";
  const leg = (front: boolean): Prim[] => [
    cone([0, 0.02, 0], [0, -0.26, front ? 0.03 : -0.04], 0.075, 0.05, g, 0.03),
    cone([0, -0.26, front ? 0.03 : -0.04], [0, -0.5, front ? 0.02 : 0.02], 0.05, 0.04, g, 0.03),
    ell([0, -0.52, 0.05], [0.05, 0.03, 0.075], gd, 0.02),
  ];
  return {
    body: [
      ell([0, 0.6, -0.05], [0.19, 0.19, 0.46], g, 0.08),
      ell([0, 0.66, 0.24], [0.22, 0.24, 0.24], gl, 0.08),
      ell([0, 0.76, 0.2], [0.24, 0.17, 0.2], gd, 0.06),
      paint(ell([0, 0.47, 0.05], [0.16, 0.06, 0.38], gl)),
      paint(ell([0, 0.79, -0.1], [0.1, 0.05, 0.4], gd)),
      paint(ell([0, 0.55, 0.42], [0.14, 0.14, 0.08], gl)),
    ],
    head: {
      pivot: [0, 0.8, 0.42],
      prims: [
        ell([0, 0.04, 0.08], [0.14, 0.13, 0.15], g, 0.05),
        cone([0, 0.0, 0.16], [0, -0.04, 0.38], 0.085, 0.045, g, 0.04),
        ell([0, -0.03, 0.39], [0.032, 0.026, 0.026], dk, 0.01),
        cone([0.08, 0.12, 0.04], [0.1, 0.28, 0.02], 0.05, 0.006, gd, 0.02),
        cone([-0.08, 0.12, 0.04], [-0.1, 0.28, 0.02], 0.05, 0.006, gd, 0.02),
        paint(ell([0.065, 0.07, 0.2], [0.022, 0.016, 0.03], "#ffd84a")),
        paint(ell([-0.065, 0.07, 0.2], [0.022, 0.016, 0.03], "#ffd84a")),
        paint(ell([0, -0.08, 0.22], [0.07, 0.03, 0.12], gl)),
      ],
    },
    legs: [
      { pivot: [0.11, 0.55, 0.28], prims: leg(true) },
      { pivot: [-0.11, 0.55, 0.28], prims: leg(true) },
      { pivot: [0.11, 0.55, -0.34], prims: leg(false) },
      { pivot: [-0.11, 0.55, -0.34], prims: leg(false) },
    ],
    tail: { pivot: [0, 0.66, -0.48], prims: [cone([0, 0, 0], [0, -0.12, -0.34], 0.075, 0.035, gd, 0.04), paint(ell([0, -0.12, -0.32], [0.05, 0.05, 0.06], gl))] },
    legLen: 0.55,
    chestY: 0.65,
    topY: 1.05,
  };
}

function boar(): ModelDef {
  const b = "#8e6244", bd = "#56382a", bl = "#b88a62", pk = "#e0a090", iv = "#f4ecdc";
  const leg = (): Prim[] => [cone([0, 0.02, 0], [0, -0.33, 0.01], 0.09, 0.065, b, 0.03), ell([0, -0.37, 0.03], [0.06, 0.035, 0.07], "#2a1e18", 0.02)];
  const body: Prim[] = [
    ell([0, 0.58, -0.02], [0.32, 0.3, 0.55], b, 0.1),
    ell([0, 0.7, 0.22], [0.33, 0.3, 0.3], b, 0.08),
    paint(ell([0, 0.36, 0.0], [0.26, 0.08, 0.45], bl)),
  ];
  for (let i = 0; i < 7; i++) {
    const z = 0.38 - i * 0.12;
    body.push(cone([0, 0.84 - i * 0.015, z], [0, 1.0 - i * 0.02, z - 0.06], 0.05, 0.006, bd, 0.03));
  }
  return {
    body,
    head: {
      pivot: [0, 0.62, 0.5],
      prims: [
        cone([0, 0.02, 0.0], [0, -0.07, 0.3], 0.2, 0.11, b, 0.05),
        ell([0, -0.08, 0.32], [0.09, 0.08, 0.045], pk, 0.02),
        paint(ell([0.03, -0.08, 0.36], [0.015, 0.02, 0.02], bd)),
        paint(ell([-0.03, -0.08, 0.36], [0.015, 0.02, 0.02], bd)),
        cone([0.07, -0.11, 0.24], [0.12, 0.02, 0.36], 0.026, 0.004, iv, 0.01),
        cone([-0.07, -0.11, 0.24], [-0.12, 0.02, 0.36], 0.026, 0.004, iv, 0.01),
        cone([0.11, 0.12, 0.02], [0.17, 0.22, -0.04], 0.05, 0.008, bd, 0.02),
        cone([-0.11, 0.12, 0.02], [-0.17, 0.22, -0.04], 0.05, 0.008, bd, 0.02),
        paint(ell([0.1, 0.06, 0.14], [0.02, 0.02, 0.03], "#1a1010")),
        paint(ell([-0.1, 0.06, 0.14], [0.02, 0.02, 0.03], "#1a1010")),
      ],
    },
    legs: [
      { pivot: [0.17, 0.38, 0.32], prims: leg() },
      { pivot: [-0.17, 0.38, 0.32], prims: leg() },
      { pivot: [0.17, 0.38, -0.36], prims: leg() },
      { pivot: [-0.17, 0.38, -0.36], prims: leg() },
    ],
    tail: { pivot: [0, 0.62, -0.56], prims: [cone([0, 0, 0], [0, -0.12, -0.08], 0.025, 0.012, bd, 0.02)] },
    legLen: 0.4,
    chestY: 0.6,
    topY: 1.1,
  };
}

function bear(): ModelDef {
  const b = "#8a5a36", bl = "#c09068", bd = "#5a3a22", dk = "#241810";
  const leg = (front: boolean): Prim[] => [
    cone([0, 0.04, 0], [0, -0.36, front ? 0.03 : -0.02], 0.17, 0.14, b, 0.05),
    cone([0, -0.36, front ? 0.03 : -0.02], [0, -0.66, 0.03], 0.14, 0.12, b, 0.05),
    ell([0, -0.7, 0.07], [0.13, 0.06, 0.15], bd, 0.03),
    paint(ell([0, -0.7, 0.21], [0.12, 0.03, 0.03], "#e8dcc0")),
  ];
  return {
    body: [
      ell([0, 0.86, -0.08], [0.42, 0.42, 0.68], b, 0.12),
      ell([0, 1.06, 0.28], [0.4, 0.32, 0.36], b, 0.1),
      paint(ell([0, 0.55, 0.0], [0.34, 0.1, 0.55], bl)),
      paint(ell([0, 1.24, -0.1], [0.24, 0.08, 0.5], bd)),
      paint(ell([0, 0.85, 0.62], [0.22, 0.2, 0.08], bl)),
    ],
    head: {
      pivot: [0, 1.02, 0.66],
      prims: [
        ell([0, 0.02, 0.1], [0.25, 0.22, 0.24], b, 0.06),
        cone([0, -0.04, 0.22], [0, -0.08, 0.42], 0.13, 0.09, bl, 0.05),
        ell([0, -0.06, 0.44], [0.05, 0.035, 0.03], dk, 0.01),
        ell([0.16, 0.18, 0.02], [0.065, 0.065, 0.04], bd, 0.02),
        ell([-0.16, 0.18, 0.02], [0.065, 0.065, 0.04], bd, 0.02),
        paint(ell([0.09, 0.07, 0.3], [0.022, 0.022, 0.03], dk)),
        paint(ell([-0.09, 0.07, 0.3], [0.022, 0.022, 0.03], dk)),
      ],
    },
    legs: [
      { pivot: [0.26, 0.74, 0.42], prims: leg(true) },
      { pivot: [-0.26, 0.74, 0.42], prims: leg(true) },
      { pivot: [0.26, 0.74, -0.46], prims: leg(false) },
      { pivot: [-0.26, 0.74, -0.46], prims: leg(false) },
    ],
    tail: { pivot: [0, 0.92, -0.74], prims: [ell([0, 0, -0.03], [0.07, 0.07, 0.06], bd, 0.03)] },
    legLen: 0.74,
    chestY: 0.95,
    topY: 1.65,
  };
}

const DEFS: Record<string, () => ModelDef> = { lobo: wolf, javali: boar, urso: bear };
const geoCache = new Map<string, { body: THREE.BufferGeometry; head: THREE.BufferGeometry; legs: THREE.BufferGeometry[]; tail: THREE.BufferGeometry; def: ModelDef }>();
function geometries(kind: string) {
  let g = geoCache.get(kind);
  if (!g) {
    const def = DEFS[kind]();
    g = {
      def,
      body: sculpt(def.body, 0.03, 0.18),
      head: sculpt(def.head.prims, 0.018, 0.18),
      legs: def.legs.map((l) => sculpt(l.prims, 0.022, 0.18)),
      tail: sculpt(def.tail.prims, 0.02, 0.18),
    };
    geoCache.set(kind, g);
  }
  return g;
}

export class MonsterView {
  group = new THREE.Group();
  sim: MonsterSim;
  private body = new THREE.Group();
  private head = new THREE.Group();
  private legs: THREE.Group[] = [];
  private tail = new THREE.Group();
  private mat: THREE.MeshToonMaterial;
  private warn: THREE.Mesh;
  private phase = Math.random() * 10;
  private last = new THREE.Vector3();
  private speed = 0;
  private flashT = 0;
  def: ModelDef;
  size: number;

  constructor(sim: MonsterSim, scene: THREE.Scene) {
    this.sim = sim;
    const g = geometries(sim.tpl.id);
    this.def = g.def;
    // monstros de nível mais alto dentro da espécie são um pouco maiores
    const [lo, hi] = sim.tpl.levels;
    this.size = 0.92 + ((sim.level - lo) / Math.max(1, hi - lo)) * 0.18;
    this.mat = animeMaterial({ vertexColors: true });
    const mk = (geo: THREE.BufferGeometry) => {
      const m = new THREE.Mesh(geo, this.mat);
      m.castShadow = true;
      return m;
    };
    this.body.add(mk(g.body));
    // as partes foram descritas relativas ao pivô: monta a geometria já transladada
    const headMesh = mk(g.head);
    this.head.position.set(...g.def.head.pivot);
    this.head.add(headMesh);
    this.body.add(this.head);
    g.def.legs.forEach((l, i) => {
      const grp = new THREE.Group();
      grp.position.set(...l.pivot);
      grp.add(mk(g.legs[i]));
      this.body.add(grp);
      this.legs.push(grp);
    });
    this.tail.position.set(...g.def.tail.pivot);
    this.tail.add(mk(g.tail));
    this.body.add(this.tail);
    this.group.add(this.body);
    this.group.scale.setScalar(this.size);
    // aviso de golpe: anel vermelho no chão durante a preparação
    this.warn = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1, 28),
      new THREE.MeshBasicMaterial({ color: "#ff3a3a", transparent: true, opacity: 0, depthWrite: false }),
    );
    this.warn.rotation.x = -Math.PI / 2;
    this.warn.position.y = 0.03;
    this.group.add(this.warn);
    scene.add(this.group);
    this.last.set(sim.pos.x, sim.pos.y, sim.pos.z);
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
    this.group.position.set(s.pos.x, s.pos.y, s.pos.z);
    this.group.rotation.y = s.facing;
    // velocidade real pelo deslocamento (pra animar as patas no ritmo certo)
    const moved = Math.hypot(s.pos.x - this.last.x, s.pos.z - this.last.z) / Math.max(dt, 1e-4);
    this.last.set(s.pos.x, s.pos.y, s.pos.z);
    this.speed += (Math.min(moved, 12) - this.speed) * Math.min(1, dt * 10);
    const run = Math.min(1, this.speed / Math.max(0.5, s.tpl.speed));
    this.phase += dt * (2 + this.speed * (3.2 / this.def.legLen) * 0.55);

    let pitch = 0, roll = 0, lift = 0, fwd = 0, headPitch = 0;
    const sw = Math.sin(this.phase);
    const amp = 0.15 + run * 0.55;
    const legA = [sw * amp, -sw * amp, -sw * amp, sw * amp];
    lift = Math.abs(Math.cos(this.phase)) * 0.04 * run;
    headPitch = Math.sin(this.phase * 2) * 0.05 * run + Math.sin(performance.now() / 900 + s.id) * 0.06 * (1 - run);
    const breathe = 1 + Math.sin(performance.now() / 600 + s.id) * 0.015 * (1 - run);
    this.body.scale.set(1, breathe, 1);
    let tailRot = Math.sin(this.phase * 1.3) * 0.4;

    const beh = s.tpl.behavior;
    if (st === "windup") {
      const k = Math.min(1, s.t / s.tpl.windup);
      if (beh === "pack") {
        // agacha e baixa a cabeça antes do bote
        lift = -0.08 * k;
        headPitch = 0.35 * k;
        pitch = 0.08 * k;
      } else if (beh === "charger") {
        // cabeça baixa e pata da frente raspando o chão
        headPitch = 0.4 * k;
        pitch = 0.1 * k;
        legA[0] = Math.sin(s.t * 28) * 0.7;
      } else {
        // urso fica de pé nas patas de trás
        pitch = -0.75 * k;
        headPitch = -0.25 * k;
        legA[0] = -1.1 * k;
        legA[1] = -1.0 * k;
      }
    } else if (st === "strike") {
      const k = Math.min(1, s.t / 0.12);
      if (beh === "pack") {
        fwd = 0.35 * (1 - Math.abs(1 - k * 2) * 0.5);
        headPitch = -0.2;
        legA[0] = legA[1] = -0.8;
        legA[2] = legA[3] = 0.6;
      } else {
        // urso desce batendo com as patas da frente
        pitch = -0.75 + 0.95 * k;
        legA[0] = legA[1] = 0.7 * k;
      }
    } else if (st === "charge") {
      headPitch = 0.4;
      pitch = 0.08;
      tailRot = 0.6;
    } else if (st === "hit") {
      pitch = -0.18 * Math.max(0, 1 - s.t / 0.3);
    } else if (st === "air") {
      roll = Math.sin(performance.now() / 120) * 0.3;
      legA[0] = legA[1] = -0.6;
      legA[2] = legA[3] = 0.6;
    } else if (st === "down") {
      roll = 1.3;
      lift = -0.15;
    } else if (st === "dead") {
      const k = Math.min(1, s.deadT / 0.35);
      roll = 1.45 * k;
      lift = -0.2 * k - Math.max(0, s.deadT - 2) * 0.5;
      legA.fill(0.3);
    }

    this.body.position.set(0, lift, fwd);
    this.body.rotation.set(pitch, 0, roll);
    this.head.rotation.x = headPitch;
    this.tail.rotation.set(0.3, tailRot, 0);
    this.legs.forEach((l, i) => (l.rotation.x = legA[i]));

    // aviso de golpe
    const wm = this.warn.material as THREE.MeshBasicMaterial;
    if (st === "windup") {
      const k = Math.min(1, s.t / s.tpl.windup);
      wm.opacity = 0.25 + 0.45 * k;
      const r = s.tpl.reach + 0.3;
      this.warn.scale.setScalar((r / this.size) * (0.6 + 0.4 * k));
      this.warn.position.z = beh === "charger" ? 0 : (s.tpl.reach * 0.45) / this.size;
    } else wm.opacity = 0;

    // pisca branco ao levar golpe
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
