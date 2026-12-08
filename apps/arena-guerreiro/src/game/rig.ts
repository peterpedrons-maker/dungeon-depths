import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toonGradient } from "./materials";
import { cone, ell, mirrorPrim, paint, ring, sculpt, type Prim } from "./sculpt";

type V3 = [number, number, number];

// [nome, pai, offset local em repouso, ponta (offset do "fim" do osso, se não tiver filho óbvio)].
// Personagem olha pra +Z; a esquerda dele é +X.
const BONE_DEFS: [string, string | null, V3, V3?][] = [
  ["root", null, [0, 0, 0], [0, 0.01, 0]],
  ["hips", "root", [0, 0.95, 0], [0, 0.11, 0]],
  ["spine", "hips", [0, 0.11, 0], [0, 0.2, 0]],
  ["chest", "spine", [0, 0.2, 0], [0, 0.24, 0]],
  ["neck", "chest", [0, 0.24, 0], [0, 0.07, 0]],
  ["head", "neck", [0, 0.07, 0], [0, 0.27, 0]],
  ["plume1", "head", [0, 0.3, -0.03], [0, 0.02, -0.15]],
  ["plume2", "plume1", [0, 0.02, -0.15], [0, -0.06, -0.15]],
  ["clavicleL", "chest", [0.06, 0.19, 0], [0.19, 0.01, 0]],
  ["upperArmL", "clavicleL", [0.19, 0.01, 0], [0, -0.28, 0]],
  ["foreArmL", "upperArmL", [0, -0.28, 0], [0, -0.26, 0]],
  ["handL", "foreArmL", [0, -0.26, 0], [0, -0.12, 0]],
  ["clavicleR", "chest", [-0.06, 0.19, 0], [-0.19, 0.01, 0]],
  ["upperArmR", "clavicleR", [-0.19, 0.01, 0], [0, -0.28, 0]],
  ["foreArmR", "upperArmR", [0, -0.28, 0], [0, -0.26, 0]],
  ["handR", "foreArmR", [0, -0.26, 0], [0, -0.12, 0]],
  ["thighL", "hips", [0.11, -0.04, 0], [0, -0.43, 0]],
  ["shinL", "thighL", [0, -0.43, 0], [0, -0.42, 0]],
  ["footL", "shinL", [0, -0.42, 0], [0, -0.04, 0.12]],
  ["toeL", "footL", [0, -0.04, 0.12], [0, 0, 0.08]],
  ["thighR", "hips", [-0.11, -0.04, 0], [0, -0.43, 0]],
  ["shinR", "thighR", [0, -0.43, 0], [0, -0.42, 0]],
  ["footR", "shinR", [0, -0.42, 0], [0, -0.04, 0.12]],
  ["toeR", "footR", [0, -0.04, 0.12], [0, 0, 0.08]],
  ["cape1", "chest", [0, 0.2, -0.16], [0, -0.17, 0]],
  ["cape2", "cape1", [0, -0.17, 0], [0, -0.17, 0]],
  ["cape3", "cape2", [0, -0.17, 0], [0, -0.17, 0]],
  ["cape4", "cape3", [0, -0.17, 0], [0, -0.17, 0]],
  ["cape5", "cape4", [0, -0.17, 0], [0, -0.17, 0]],
  ["tabardF1", "hips", [0, -0.03, 0.13], [0, -0.17, 0]],
  ["tabardF2", "tabardF1", [0, -0.17, 0], [0, -0.17, 0]],
  ["tabardB1", "hips", [0, -0.03, -0.13], [0, -0.17, 0]],
  ["tabardB2", "tabardB1", [0, -0.17, 0], [0, -0.17, 0]],
];

const BONE_INDEX = new Map(BONE_DEFS.map((b, i) => [b[0], i]));

interface RestBone {
  head: THREE.Vector3;
  tail: THREE.Vector3;
}

function restBones(): Map<string, RestBone> {
  const map = new Map<string, RestBone>();
  for (const [name, parent, off, tail] of BONE_DEFS) {
    const head = new THREE.Vector3(...off);
    if (parent) head.add(map.get(parent)!.head);
    map.set(name, { head, tail: head.clone().add(new THREE.Vector3(...(tail ?? [0, 0.05, 0]))) });
  }
  return map;
}
const REST = restBones();
export const restHead = (b: string) => REST.get(b)!.head.clone();

// ------------------------------------------------------------------ construtor de malha orgânica
type Geo = THREE.BufferGeometry;

const tmpV = new THREE.Vector3();
const segA = new THREE.Vector3();
const segB = new THREE.Vector3();

function distToSegment(p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) {
  segA.subVectors(b, a);
  const len2 = segA.lengthSq();
  const t = len2 > 0 ? THREE.MathUtils.clamp(segB.subVectors(p, a).dot(segA) / len2, 0, 1) : 0;
  return tmpV.copy(a).addScaledVector(segA, t).distanceTo(p);
}

// Pesos automáticos: cada vértice é influenciado pelos 2 ossos (da lista permitida) mais
// próximos, com peso pelo inverso da distância^4 — juntas dobram de forma contínua.
function skin(g: Geo, bones: string[], color: string, sharp = 4): Geo {
  const pos = g.attributes.position;
  const n = pos.count;
  const skinIndex = new Uint16Array(n * 4);
  const skinWeight = new Float32Array(n * 4);
  const colors = new Float32Array(n * 3);
  const c = new THREE.Color(color).convertSRGBToLinear();
  const p = new THREE.Vector3();
  const ids = bones.map((b) => BONE_INDEX.get(b)!);
  const segs = bones.map((b) => REST.get(b)!);
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i);
    const ws = segs.map((s, k) => ({ id: ids[k], w: 1 / Math.pow(distToSegment(p, s.head, s.tail) + 0.015, sharp) }));
    ws.sort((a, b) => b.w - a.w);
    const top = ws.slice(0, 2);
    const sum = top.reduce((s, x) => s + x.w, 0);
    top.forEach((x, k) => {
      skinIndex[i * 4 + k] = x.id;
      skinWeight[i * 4 + k] = x.w / sum;
    });
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndex, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeight, 4));
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

function clean(g: Geo): Geo {
  // garante o mesmo conjunto de atributos em todas as peças (pro merge)
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
  g.computeVertexNormals();
  return g;
}

const LR = (s: string, side: "L" | "R") => s.replace(/L$/, side);

const W = {
  skin: "#eab48e",
  steel: "#c3cfdc",
  steelD: "#6f7e92",
  blue: "#2f5cb0",
  blueD: "#1f3f7c",
  leather: "#7b4a2a",
  leatherD: "#4a2d18",
  red: "#cc2f3a",
  redD: "#8a1c26",
  pants: "#525575",
  gold: "#e9b843",
  eye: "#120e18",
};

// só os atributos de skinning (a cor já vem da escultura)
function skinOnly(g: Geo, bones: string[], sharp = 4): Geo {
  const col = g.getAttribute("color");
  const colors = col ? (col.array as Float32Array).slice() : null;
  skin(g, bones, "#ffffff", sharp);
  if (colors) g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

// pano indexado com normais suaves (capa, tabardo)
function softCloth(top: V3, width: number, length: number, curve: number, dirZ: number, wSeg: number, lSeg: number, taper: number): Geo {
  const g = new THREE.PlaneGeometry(width, length, wSeg, lSeg);
  g.deleteAttribute("uv");
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) - length / 2;
    const t = -y / length;
    const w = 1 + (taper - 1) * t;
    // barra arredondada: os cantos de baixo sobem um pouco
    const hem = Math.pow(Math.abs(x) / (width / 2), 4) * 0.05 * t;
    pos.setXYZ(i, top[0] + x * w, top[1] + y + hem, top[2] + dirZ * (-curve * x * x * 4 + 0.02 * t));
  }
  g.computeVertexNormals();
  return g;
}

const P = (b: string, dx = 0, dy = 0, dz = 0): V3 => {
  const h = restHead(b);
  return [h.x + dx, h.y + dy, h.z + dz];
};

// esculpe um grupo do lado esquerdo e o espelho dele no direito
function sculptBoth(out: Geo[], prims: Prim[], bones: string[], voxel: number) {
  out.push(skinOnly(sculpt(prims, voxel), bones));
  out.push(skinOnly(sculpt(prims.map(mirrorPrim), voxel), bones.map((b) => LR(b, "R"))));
}

function buildWarrior(): Geo {
  const g: Geo[] = [];
  const hy = restHead("head").y;
  const torso: Prim[] = [
    ell([0, 0.93, 0], [0.155, 0.12, 0.115], W.blueD, 0.04),
    ell([0, 1.09, 0.005], [0.15, 0.13, 0.112], W.blue, 0.06),
    cone([0, 0.99, 0], [0, 0.8, 0], 0.158, 0.2, W.blueD, 0.03, { sz: 0.78 }),
    ell([0, 1.28, 0.012], [0.19, 0.17, 0.14], W.steel, 0.06),
    ell([0, 1.235, -0.02], [0.17, 0.14, 0.12], W.steel, 0.05),
    ell([0, 1.4, 0], [0.175, 0.09, 0.115], W.steel, 0.06),
    ring([0, 1.045, 0], 0.15, 0.024, W.leather, 0.012, { sz: 0.76 }),
    ell([0, 1.045, 0.128], [0.042, 0.032, 0.022], W.gold, 0.008),
    ring([0, 1.47, 0], 0.07, 0.03, W.steelD, 0.02, { sz: 0.9 }),
    cone([0, 1.45, 0], [0, 1.6, 0.005], 0.062, 0.054, W.skin, 0.03),
    paint(ell([0, 1.31, 0.15], [0.06, 0.065, 0.06], W.gold)),
    paint(ell([0, 1.31, 0.16], [0.028, 0.032, 0.06], W.red)),
    paint(ell([0, 1.15, 0.1], [0.21, 0.011, 0.1], W.steelD)),
  ];
  g.push(skinOnly(sculpt(torso, 0.022), ["hips", "spine", "chest", "neck"]));

  const head: Prim[] = [
    ell([0, hy + 0.12, -0.005], [0.132, 0.148, 0.142], W.steel, 0.03),
    ell([0, hy + 0.08, 0.07], [0.1, 0.1, 0.085], W.steel, 0.05),
    ell([0, hy + 0.035, 0], [0.125, 0.05, 0.13], W.steel, 0.04),
    ell([0, hy + 0.06, -0.02], [0.142, 0.024, 0.152], W.steelD, 0.01),
    ell([0, hy + 0.25, -0.01], [0.022, 0.035, 0.13], W.steelD, 0.02),
    paint(ell([0, hy + 0.13, 0.13], [0.095, 0.014, 0.07], W.eye)),
    paint(ell([0, hy + 0.07, 0.15], [0.012, 0.045, 0.06], W.eye)),
  ];
  g.push(skinOnly(sculpt(head, 0.016), ["neck", "head"]));

  const plume: Prim[] = [
    ell(P("plume1", 0, -0.02, 0.02), [0.028, 0.05, 0.09], W.red, 0.05),
    ell(P("plume1", 0, 0.0, -0.11), [0.034, 0.06, 0.09], W.red, 0.05),
    ell(P("plume2", 0, -0.04, -0.1), [0.024, 0.045, 0.085], W.redD, 0.05),
  ];
  g.push(skinOnly(sculpt(plume, 0.018), ["head", "plume1", "plume2"], 6));

  const arm: Prim[] = [
    ell(P("upperArmL", 0.02, 0.01), [0.115, 0.085, 0.115], W.steel, 0.02),
    ell(P("upperArmL", 0.045, -0.05), [0.1, 0.06, 0.105], W.steelD, 0.015),
    cone(P("upperArmL", 0, -0.02), P("foreArmL", 0, 0.02), 0.058, 0.048, W.blue, 0.03),
    ell(P("upperArmL", 0, -0.13, 0.01), [0.055, 0.07, 0.055], W.blue, 0.04),
    ell(P("foreArmL", 0, 0.005), [0.052, 0.048, 0.055], W.steelD, 0.02),
    cone(P("foreArmL", 0, -0.01), P("handL", 0, 0.03), 0.05, 0.04, W.steelD, 0.03),
    cone(P("foreArmL", 0, -0.12), P("handL", 0, 0.05), 0.062, 0.05, W.steel, 0.02),
    ell(P("handL", 0, -0.045, 0.01), [0.042, 0.058, 0.05], W.leatherD, 0.03),
    ell(P("handL", 0, -0.09, 0.025), [0.04, 0.035, 0.045], W.leatherD, 0.03),
    cone(P("handL", 0, -0.02, 0.035), P("handL", 0, -0.06, 0.06), 0.017, 0.014, W.leatherD, 0.02),
  ];
  sculptBoth(g, arm, ["chest", "clavicleL", "upperArmL", "foreArmL", "handL"], 0.018);

  const leg: Prim[] = [
    cone(P("thighL", 0, 0.01), P("shinL", 0, 0.02), 0.088, 0.064, W.pants, 0.03),
    ell(P("thighL", 0.005, -0.19, 0.025), [0.072, 0.15, 0.068], W.pants, 0.05),
    ell(P("shinL", 0, 0, 0.05), [0.058, 0.064, 0.04], W.steel, 0.015),
    cone(P("shinL", 0, -0.01), P("footL", 0, 0.02), 0.062, 0.048, W.leather, 0.03),
    ell(P("shinL", 0, -0.15, -0.025), [0.058, 0.1, 0.055], W.leather, 0.05),
    ring(P("shinL", 0, -0.17), 0.058, 0.02, W.leatherD, 0.01),
    ell(P("footL", 0, -0.015, 0.04), [0.056, 0.048, 0.115], W.leatherD, 0.03),
    ell(P("toeL", 0, -0.025, 0.03), [0.05, 0.034, 0.06], W.leatherD, 0.03),
  ];
  sculptBoth(g, leg, ["hips", "thighL", "shinL", "footL", "toeL"], 0.02);

  // tecido: tabardo e capa (com ossos próprios)
  g.push(skin(softCloth([0, 0.95, 0.15], 0.18, 0.3, 0.3, 1, 6, 12, 0.75), ["hips", "tabardF1", "tabardF2"], W.blue, 6));
  g.push(skin(softCloth([0, 0.95, -0.15], 0.2, 0.3, 0.3, -1, 6, 12, 0.75), ["hips", "tabardB1", "tabardB2"], W.blueD, 6));
  g.push(skin(softCloth([0, restHead("cape1").y + 0.02, -0.17], 0.36, 0.86, 0.35, -1, 8, 20, 1.25), ["chest", "cape1", "cape2", "cape3", "cape4", "cape5"], W.red, 6));
  return mergeGeometries(g)!;
}

const S = {
  sack: "#dcb987",
  sackD: "#b8915a",
  straw: "#e1bf6e",
  wood: "#7d5130",
  rope: "#5e3f22",
  target: "#c83a3a",
  white: "#efe6d2",
  pot: "#c27a42",
  potD: "#8a4f26",
};

function buildDummy(): Geo {
  const g: Geo[] = [];
  const hy = restHead("head").y;
  const body: Prim[] = [
    ell([0, 0.95, 0], [0.165, 0.13, 0.14], S.sackD, 0.05),
    ell([0, 1.12, 0], [0.185, 0.16, 0.15], S.sack, 0.06),
    ell([0, 1.3, 0.005], [0.2, 0.15, 0.15], S.sack, 0.06),
    ell([0, 1.42, 0], [0.2, 0.075, 0.13], S.sack, 0.05),
    ring([0, 1.08, 0], 0.178, 0.018, S.rope, 0.01, { sz: 0.82 }),
    ring([0, 1.4, 0], 0.19, 0.018, S.rope, 0.01, { sz: 0.68 }),
    cone([0, 1.45, 0], [0, 1.6, 0], 0.05, 0.048, S.sackD, 0.03),
    ell([0.05, 1.5, 0.03], [0.03, 0.05, 0.02], S.straw, 0.02),
    ell([-0.04, 1.5, -0.03], [0.03, 0.05, 0.02], S.straw, 0.02),
    paint(ell([0, 1.28, 0.15], [0.09, 0.09, 0.06], S.white)),
    paint(ell([0, 1.28, 0.16], [0.05, 0.05, 0.06], S.target)),
  ];
  g.push(skinOnly(sculpt(body, 0.026), ["hips", "spine", "chest", "neck"]));
  const head: Prim[] = [
    ell([0, hy + 0.14, 0], [0.13, 0.145, 0.13], S.sack, 0.04),
    ell([0, hy + 0.26, 0], [0.16, 0.06, 0.16], S.pot, 0.02),
    ell([0, hy + 0.22, 0], [0.175, 0.018, 0.175], S.potD, 0.01),
    ell([0, hy + 0.31, 0], [0.03, 0.02, 0.03], S.pot, 0.02),
    paint(ell([0.05, hy + 0.15, 0.12], [0.022, 0.022, 0.05], S.rope)),
    paint(ell([-0.05, hy + 0.15, 0.12], [0.022, 0.022, 0.05], S.rope)),
    paint(ell([0, hy + 0.07, 0.12], [0.05, 0.009, 0.05], S.rope)),
  ];
  g.push(skinOnly(sculpt(head, 0.02), ["neck", "head"]));
  const arm: Prim[] = [
    ell(P("upperArmL", 0, -0.01), [0.085, 0.075, 0.085], S.sackD, 0.03),
    cone(P("upperArmL", 0, -0.03), P("foreArmL"), 0.032, 0.03, S.wood, 0.02),
    cone(P("foreArmL"), P("handL", 0, 0.02), 0.03, 0.028, S.wood, 0.02),
    ell(P("handL", 0, -0.05), [0.05, 0.06, 0.05], S.straw, 0.03),
    ell(P("handL", 0.02, -0.11), [0.025, 0.035, 0.02], S.straw, 0.02),
    ell(P("handL", -0.02, -0.1, 0.02), [0.02, 0.03, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, arm, ["chest", "clavicleL", "upperArmL", "foreArmL", "handL"], 0.02);
  const leg: Prim[] = [
    cone(P("thighL", 0, 0.01), P("shinL", 0, 0.01), 0.08, 0.066, S.straw, 0.03),
    cone(P("shinL", 0, -0.01), P("footL", 0, 0.02), 0.066, 0.056, S.sackD, 0.03),
    ring(P("shinL"), 0.068, 0.016, S.rope, 0.01),
    ell(P("footL", 0, -0.01, 0.04), [0.055, 0.05, 0.105], S.wood, 0.03),
    ell(P("footL", 0.03, 0.06, -0.02), [0.025, 0.04, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, leg, ["hips", "thighL", "shinL", "footL", "toeL"], 0.024);
  return mergeGeometries(g)!;
}

export type BodyDef = () => Geo;
export const WARRIOR_PARTS: BodyDef = buildWarrior;
export const DUMMY_PARTS: BodyDef = buildDummy;

const geometryCache = new Map<BodyDef, Geo>();
function bodyGeometry(def: BodyDef) {
  let g = geometryCache.get(def);
  if (!g) {
    g = def();
    geometryCache.set(def, g);
  }
  return g;
}

// espada: lâmina extrudada com chanfro e ponta, guarda curva, empunhadura e pomo
export function buildSwordGeometry(): Geo {
  const color = new THREE.Color();
  const paint = (g: Geo, hex: string) => {
    g = clean(g);
    color.set(hex).convertSRGBToLinear();
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([color.r, color.g, color.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const shape = new THREE.Shape();
  shape.moveTo(-0.042, 0);
  shape.lineTo(-0.038, 0.82);
  shape.quadraticCurveTo(-0.034, 0.94, 0, 1.06);
  shape.quadraticCurveTo(0.034, 0.94, 0.038, 0.82);
  shape.lineTo(0.042, 0);
  shape.lineTo(-0.042, 0);
  const blade = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 6 });
  blade.translate(0, 0, -0.004);
  blade.rotateX(Math.PI / 2); // comprimento (Y do desenho) passa a apontar pra +Z
  blade.translate(0, 0, 0.13);
  const fuller = new THREE.BoxGeometry(0.012, 0.03, 0.7);
  fuller.translate(0, 0, 0.5);
  const guard = new THREE.CylinderGeometry(0.018, 0.026, 0.3, 7);
  guard.rotateZ(Math.PI / 2);
  guard.translate(0, 0, 0.115);
  const guardEnds = mergeGeometries([new THREE.SphereGeometry(0.03, 7, 5).translate(0.16, 0, 0.13), new THREE.SphereGeometry(0.03, 7, 5).translate(-0.16, 0, 0.13)])!;
  const grip = new THREE.CylinderGeometry(0.024, 0.026, 0.2, 8);
  grip.rotateX(Math.PI / 2);
  grip.translate(0, 0, -0.01);
  const pommel = new THREE.SphereGeometry(0.038, 8, 6);
  pommel.translate(0, 0, -0.13);
  const gem = new THREE.SphereGeometry(0.022, 6, 5);
  gem.translate(0, 0, 0.12);
  return mergeGeometries([
    paint(blade, "#dfe9f3"),
    paint(fuller, "#93a6bb"),
    paint(guard, W.gold),
    paint(guardEnds, W.gold),
    paint(grip, W.leatherD),
    paint(pommel, W.gold),
    paint(gem, "#3fa8ff"),
  ])!;
}

export interface RigOptions {
  parts: BodyDef;
  material?: THREE.Material;
  sword?: boolean;
  swordMaterial?: THREE.Material;
}

export class Rig {
  group = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  bones: Record<string, THREE.Bone> = {};
  boneList: THREE.Bone[] = [];
  sword: THREE.Mesh | null = null;
  material: THREE.Material;

  constructor(opts: RigOptions) {
    for (const [name, parent, off] of BONE_DEFS) {
      const b = new THREE.Bone();
      b.name = name;
      b.position.set(...off);
      if (parent) this.bones[parent].add(b);
      this.bones[name] = b;
      this.boneList.push(b);
    }
    this.material =
      opts.material ??
      new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0, 0, 0), side: THREE.DoubleSide });
    this.mesh = new THREE.SkinnedMesh(bodyGeometry(opts.parts), this.material);
    this.mesh.add(this.bones.root);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.boneList));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    if (opts.sword) {
      const mat =
        opts.swordMaterial ??
        new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0, 0, 0) });
      this.sword = new THREE.Mesh(buildSwordGeometry(), mat);
      this.sword.position.set(0, -0.07, 0.01);
      this.sword.castShadow = true;
      this.bones.handR.add(this.sword);
    }
  }

  // copia a pose (ossos + transform) de outro rig — usado pelas "pós-imagens" fantasmas
  copyPoseFrom(src: Rig) {
    this.group.position.copy(src.group.position);
    this.group.quaternion.copy(src.group.quaternion);
    for (let i = 0; i < this.boneList.length; i++) {
      this.boneList[i].position.copy(src.boneList[i].position);
      this.boneList[i].quaternion.copy(src.boneList[i].quaternion);
    }
  }
}
