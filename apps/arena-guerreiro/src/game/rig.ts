import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toonGradient } from "./materials";
import { cone, ell, mirrorPrim, paint, ring, sculpt, type Prim } from "./sculpt";

type V3 = [number, number, number];

// [nome, pai, offset local em repouso, ponta (fim do osso)]. Personagem olha pra +Z; a
// esquerda dele é +X. Proporção "heroica atarracada": ~1,45 m, cabeça grande, ombros largos.
const BONE_DEFS: [string, string | null, V3, V3?][] = [
  ["root", null, [0, 0, 0], [0, 0.01, 0]],
  ["hips", "root", [0, 0.66, 0], [0, 0.1, 0]],
  ["spine", "hips", [0, 0.1, 0], [0, 0.16, 0]],
  ["chest", "spine", [0, 0.16, 0], [0, 0.2, 0]],
  ["neck", "chest", [0, 0.2, 0], [0, 0.06, 0]],
  ["head", "neck", [0, 0.06, 0], [0, 0.3, 0]],
  ["plume1", "head", [0, 0.33, -0.03], [0, 0.02, -0.14]],
  ["plume2", "plume1", [0, 0.02, -0.14], [0, -0.06, -0.13]],
  ["clavicleL", "chest", [0.07, 0.16, 0], [0.19, 0, 0]],
  ["upperArmL", "clavicleL", [0.19, 0, 0], [0, -0.22, 0]],
  ["foreArmL", "upperArmL", [0, -0.22, 0], [0, -0.2, 0]],
  ["handL", "foreArmL", [0, -0.2, 0], [0, -0.1, 0]],
  ["clavicleR", "chest", [-0.07, 0.16, 0], [-0.19, 0, 0]],
  ["upperArmR", "clavicleR", [-0.19, 0, 0], [0, -0.22, 0]],
  ["foreArmR", "upperArmR", [0, -0.22, 0], [0, -0.2, 0]],
  ["handR", "foreArmR", [0, -0.2, 0], [0, -0.1, 0]],
  ["thighL", "hips", [0.12, -0.04, 0], [0, -0.3, 0]],
  ["shinL", "thighL", [0, -0.3, 0], [0, -0.29, 0]],
  ["footL", "shinL", [0, -0.29, 0], [0, -0.01, 0.1]],
  ["toeL", "footL", [0, -0.01, 0.1], [0, 0, 0.06]],
  ["thighR", "hips", [-0.12, -0.04, 0], [0, -0.3, 0]],
  ["shinR", "thighR", [0, -0.3, 0], [0, -0.29, 0]],
  ["footR", "shinR", [0, -0.29, 0], [0, -0.01, 0.1]],
  ["toeR", "footR", [0, -0.01, 0.1], [0, 0, 0.06]],
  ["cape1", "chest", [0, 0.17, -0.16], [0, -0.12, 0]],
  ["cape2", "cape1", [0, -0.12, 0], [0, -0.12, 0]],
  ["cape3", "cape2", [0, -0.12, 0], [0, -0.12, 0]],
  ["cape4", "cape3", [0, -0.12, 0], [0, -0.12, 0]],
  ["cape5", "cape4", [0, -0.12, 0], [0, -0.12, 0]],
  ["tabardF1", "hips", [0, -0.03, 0.14], [0, -0.12, 0]],
  ["tabardF2", "tabardF1", [0, -0.12, 0], [0, -0.12, 0]],
  ["tabardB1", "hips", [0, -0.03, -0.14], [0, -0.12, 0]],
  ["tabardB2", "tabardB1", [0, -0.12, 0], [0, -0.12, 0]],
];
export const CAPE_SEG = 0.12;
export const TABARD_SEG = 0.12;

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
// altura do peito em repouso (ponto de impacto, efeitos)
export const CHEST_Y = REST.get("chest")!.head.y + 0.06;
export const HEAD_TOP_Y = REST.get("head")!.head.y + 0.34;

// ------------------------------------------------------------------ skinning automático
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

// cada vértice é influenciado pelos 2 ossos (da lista permitida) mais próximos, com peso pelo
// inverso da distância^n — as juntas dobram de forma contínua
function skin(g: Geo, bones: string[], color: string | null, sharp = 4): Geo {
  const pos = g.attributes.position;
  const n = pos.count;
  const skinIndex = new Uint16Array(n * 4);
  const skinWeight = new Float32Array(n * 4);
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
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndex, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeight, 4));
  if (color) {
    const c = new THREE.Color(color).convertSRGBToLinear();
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }
  return g;
}

const LR = (s: string, side: "L" | "R") => s.replace(/L$/, side);

// pano indexado com normais suaves (capa, tabardo) e barra arredondada
function softCloth(top: V3, width: number, length: number, curve: number, dirZ: number, wSeg: number, lSeg: number, taper: number): Geo {
  const g = new THREE.PlaneGeometry(width, length, wSeg, lSeg);
  g.deleteAttribute("uv");
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) - length / 2;
    const t = -y / length;
    const w = 1 + (taper - 1) * t;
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

function sculptBoth(out: Geo[], prims: Prim[], bones: string[], voxel: number) {
  out.push(skin(sculpt(prims, voxel), bones, null));
  out.push(skin(sculpt(prims.map(mirrorPrim), voxel), bones.map((b) => LR(b, "R")), null));
}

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

function buildWarrior(): Geo {
  const g: Geo[] = [];
  const torso: Prim[] = [
    ell(P("hips", 0, -0.03), [0.17, 0.11, 0.13], W.blueD, 0.04),
    ell(P("spine", 0, 0.02, 0.01), [0.165, 0.11, 0.125], W.blue, 0.06),
    cone(P("hips", 0, 0.03), P("hips", 0, -0.14), 0.17, 0.21, W.blueD, 0.03, { sz: 0.8 }),
    ell(P("chest", 0, 0.06, 0.015), [0.21, 0.15, 0.155], W.steel, 0.06),
    ell(P("chest", 0, 0.02, -0.02), [0.19, 0.13, 0.13], W.steel, 0.05),
    ell(P("chest", 0, 0.15, 0), [0.2, 0.08, 0.125], W.steel, 0.06),
    ring(P("spine", 0, -0.04), 0.165, 0.026, W.leather, 0.012, { sz: 0.78 }),
    ell(P("spine", 0, -0.04, 0.14), [0.045, 0.035, 0.022], W.gold, 0.008),
    ring(P("neck", 0, 0.0), 0.075, 0.032, W.steelD, 0.02, { sz: 0.9 }),
    cone(P("neck", 0, -0.03), P("neck", 0, 0.08, 0.005), 0.068, 0.06, W.skin, 0.03),
    paint(ell(P("chest", 0, 0.07, 0.16), [0.065, 0.07, 0.07], W.gold)),
    paint(ell(P("chest", 0, 0.07, 0.17), [0.03, 0.034, 0.07], W.red)),
    paint(ell(P("chest", 0, -0.08, 0.11), [0.23, 0.011, 0.1], W.steelD)),
  ];
  g.push(skin(sculpt(torso, 0.02), ["hips", "spine", "chest", "neck"], null));

  const head: Prim[] = [
    ell(P("head", 0, 0.15, -0.005), [0.16, 0.17, 0.165], W.steel, 0.03),
    ell(P("head", 0, 0.1, 0.08), [0.12, 0.115, 0.1], W.steel, 0.05),
    ell(P("head", 0, 0.04, 0), [0.145, 0.06, 0.15], W.steel, 0.04),
    ell(P("head", 0, 0.07, -0.02), [0.168, 0.026, 0.178], W.steelD, 0.01),
    ell(P("head", 0, 0.3, -0.01), [0.026, 0.04, 0.15], W.steelD, 0.02),
    paint(ell(P("head", 0, 0.16, 0.16), [0.11, 0.017, 0.08], W.eye)),
    paint(ell(P("head", 0, 0.09, 0.18), [0.014, 0.05, 0.07], W.eye)),
  ];
  g.push(skin(sculpt(head, 0.015), ["neck", "head"], null));

  const plume: Prim[] = [
    ell(P("plume1", 0, -0.02, 0.02), [0.032, 0.055, 0.09], W.red, 0.05),
    ell(P("plume1", 0, 0.0, -0.1), [0.038, 0.065, 0.09], W.red, 0.05),
    ell(P("plume2", 0, -0.04, -0.09), [0.028, 0.05, 0.08], W.redD, 0.05),
  ];
  g.push(skin(sculpt(plume, 0.016), ["head", "plume1", "plume2"], null, 6));

  const arm: Prim[] = [
    ell(P("upperArmL", 0.02, 0.02), [0.13, 0.095, 0.13], W.steel, 0.02),
    ell(P("upperArmL", 0.05, -0.04), [0.115, 0.065, 0.12], W.steelD, 0.015),
    cone(P("upperArmL", 0, -0.02), P("foreArmL", 0, 0.02), 0.068, 0.056, W.blue, 0.03),
    ell(P("upperArmL", 0, -0.1, 0.01), [0.062, 0.07, 0.062], W.blue, 0.04),
    ell(P("foreArmL", 0, 0.005), [0.058, 0.052, 0.06], W.steelD, 0.02),
    cone(P("foreArmL", 0, -0.01), P("handL", 0, 0.03), 0.058, 0.048, W.steelD, 0.03),
    cone(P("foreArmL", 0, -0.1), P("handL", 0, 0.04), 0.07, 0.058, W.steel, 0.02),
    ell(P("handL", 0, -0.045, 0.01), [0.05, 0.062, 0.058], W.leatherD, 0.03),
    ell(P("handL", 0, -0.085, 0.025), [0.048, 0.04, 0.05], W.leatherD, 0.03),
    cone(P("handL", 0, -0.02, 0.04), P("handL", 0, -0.06, 0.065), 0.02, 0.017, W.leatherD, 0.02),
  ];
  sculptBoth(g, arm, ["chest", "clavicleL", "upperArmL", "foreArmL", "handL"], 0.018);

  const leg: Prim[] = [
    cone(P("thighL", 0, 0.01), P("shinL", 0, 0.02), 0.1, 0.075, W.pants, 0.03),
    ell(P("thighL", 0.005, -0.13, 0.025), [0.085, 0.11, 0.08], W.pants, 0.05),
    ell(P("shinL", 0, 0, 0.055), [0.065, 0.07, 0.045], W.steel, 0.015),
    cone(P("shinL", 0, -0.01), P("footL", 0, 0.03), 0.072, 0.058, W.leather, 0.03),
    ell(P("shinL", 0, -0.1, -0.025), [0.068, 0.08, 0.064], W.leather, 0.05),
    ring(P("shinL", 0, -0.11), 0.068, 0.022, W.leatherD, 0.01),
    ell(P("footL", 0, 0.015, 0.045), [0.065, 0.05, 0.115], W.leatherD, 0.03),
    ell(P("toeL", 0, 0.015, 0.025), [0.058, 0.038, 0.06], W.leatherD, 0.03),
  ];
  sculptBoth(g, leg, ["hips", "thighL", "shinL", "footL", "toeL"], 0.018);

  const hipY = restHead("hips").y;
  g.push(skin(softCloth([0, hipY - 0.02, 0.16], 0.19, 0.24, 0.3, 1, 6, 10, 0.75), ["hips", "tabardF1", "tabardF2"], W.blue, 6));
  g.push(skin(softCloth([0, hipY - 0.02, -0.16], 0.21, 0.24, 0.3, -1, 6, 10, 0.75), ["hips", "tabardB1", "tabardB2"], W.blueD, 6));
  g.push(skin(softCloth([0, restHead("cape1").y + 0.02, -0.17], 0.4, 0.6, 0.32, -1, 8, 16, 1.2), ["chest", "cape1", "cape2", "cape3", "cape4", "cape5"], W.red, 6));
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
  const body: Prim[] = [
    ell(P("hips", 0, -0.02), [0.175, 0.12, 0.15], S.sackD, 0.05),
    ell(P("spine", 0, 0.03), [0.195, 0.13, 0.16], S.sack, 0.06),
    ell(P("chest", 0, 0.06), [0.21, 0.13, 0.16], S.sack, 0.06),
    ell(P("chest", 0, 0.16), [0.21, 0.065, 0.14], S.sack, 0.05),
    ring(P("spine", 0, -0.02), 0.188, 0.02, S.rope, 0.01, { sz: 0.82 }),
    ring(P("chest", 0, 0.15), 0.2, 0.02, S.rope, 0.01, { sz: 0.68 }),
    cone(P("neck", 0, -0.02), P("neck", 0, 0.09), 0.055, 0.052, S.sackD, 0.03),
    ell(P("neck", 0.05, 0.03, 0.03), [0.03, 0.05, 0.02], S.straw, 0.02),
    ell(P("neck", -0.04, 0.03, -0.03), [0.03, 0.05, 0.02], S.straw, 0.02),
    paint(ell(P("chest", 0, 0.05, 0.16), [0.095, 0.095, 0.07], S.white)),
    paint(ell(P("chest", 0, 0.05, 0.17), [0.052, 0.052, 0.07], S.target)),
  ];
  g.push(skin(sculpt(body, 0.024), ["hips", "spine", "chest", "neck"], null));
  const head: Prim[] = [
    ell(P("head", 0, 0.15), [0.145, 0.155, 0.145], S.sack, 0.04),
    ell(P("head", 0, 0.28), [0.175, 0.065, 0.175], S.pot, 0.02),
    ell(P("head", 0, 0.24), [0.19, 0.02, 0.19], S.potD, 0.01),
    ell(P("head", 0, 0.34), [0.032, 0.022, 0.032], S.pot, 0.02),
    paint(ell(P("head", 0.055, 0.16, 0.13), [0.024, 0.024, 0.06], S.rope)),
    paint(ell(P("head", -0.055, 0.16, 0.13), [0.024, 0.024, 0.06], S.rope)),
    paint(ell(P("head", 0, 0.07, 0.13), [0.055, 0.01, 0.06], S.rope)),
  ];
  g.push(skin(sculpt(head, 0.018), ["neck", "head"], null));
  const arm: Prim[] = [
    ell(P("upperArmL", 0, -0.01), [0.09, 0.08, 0.09], S.sackD, 0.03),
    cone(P("upperArmL", 0, -0.03), P("foreArmL"), 0.036, 0.033, S.wood, 0.02),
    cone(P("foreArmL"), P("handL", 0, 0.02), 0.033, 0.03, S.wood, 0.02),
    ell(P("handL", 0, -0.05), [0.055, 0.062, 0.055], S.straw, 0.03),
    ell(P("handL", 0.02, -0.105), [0.026, 0.035, 0.022], S.straw, 0.02),
    ell(P("handL", -0.02, -0.095, 0.02), [0.022, 0.03, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, arm, ["chest", "clavicleL", "upperArmL", "foreArmL", "handL"], 0.018);
  const leg: Prim[] = [
    cone(P("thighL", 0, 0.01), P("shinL", 0, 0.01), 0.092, 0.075, S.straw, 0.03),
    cone(P("shinL", 0, -0.01), P("footL", 0, 0.03), 0.075, 0.062, S.sackD, 0.03),
    ring(P("shinL"), 0.078, 0.018, S.rope, 0.01),
    ell(P("footL", 0, 0.015, 0.045), [0.062, 0.052, 0.105], S.wood, 0.03),
    ell(P("footL", 0.035, 0.07, -0.02), [0.026, 0.04, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, leg, ["hips", "thighL", "shinL", "footL", "toeL"], 0.02);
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

// ------------------------------------------------------------------ armas
export type WeaponId = "sword" | "greatsword" | "axe" | "bow" | "staff";

function paintGeo(g: Geo, hex: string): Geo {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
  const c = new THREE.Color(hex).convertSRGBToLinear();
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g;
}
// escultura sem skinning (armas): mesma técnica do corpo, convertida pra não indexada
function carved(prims: Prim[], voxel: number): Geo {
  return sculpt(prims, voxel).toNonIndexed();
}

// lâmina extrudada (desenho em XY, comprimento em +Y) virada pra +Z da mão
function blade(len: number, width: number, z0: number, tipLen: number, thick = 0.008): Geo {
  const s = new THREE.Shape();
  const w = width / 2;
  s.moveTo(-w, 0);
  s.lineTo(-w * 0.92, len - tipLen);
  s.quadraticCurveTo(-w * 0.8, len - tipLen * 0.4, 0, len);
  s.quadraticCurveTo(w * 0.8, len - tipLen * 0.4, w * 0.92, len - tipLen);
  s.lineTo(w, 0);
  s.lineTo(-w, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: thick, bevelSize: thick, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -thick / 2);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, z0);
  return g;
}

function buildWeapon(id: WeaponId): Geo {
  const gold = W.gold;
  if (id === "sword") {
    return mergeGeometries([
      paintGeo(blade(0.82, 0.075, 0.11, 0.12), "#dfe9f3"),
      carved([cone([-0.13, 0, 0.1], [0.13, 0, 0.1], 0.022, 0.022, gold, 0.02), ell([0, 0, 0.1], [0.04, 0.03, 0.03], gold, 0.02), ell([0, 0, 0.1], [0.02, 0.02, 0.035], "#3fa8ff", 0.0)], 0.012),
      carved([cone([0, 0, 0.07], [0, 0, -0.1], 0.022, 0.024, W.leatherD), ell([0, 0, -0.12], [0.035, 0.035, 0.035], gold, 0.02)], 0.012),
    ])!;
  }
  if (id === "greatsword") {
    return mergeGeometries([
      paintGeo(blade(1.12, 0.13, 0.16, 0.18, 0.011), "#d6e2ee"),
      paintGeo(blade(0.7, 0.03, 0.2, 0.06, 0.013), "#8fa3b8"),
      carved([cone([-0.2, 0, 0.14], [0.2, 0, 0.14], 0.028, 0.028, gold, 0.02), ell([-0.21, 0, 0.17], [0.03, 0.03, 0.05], gold, 0.03), ell([0.21, 0, 0.17], [0.03, 0.03, 0.05], gold, 0.03), ell([0, 0, 0.14], [0.055, 0.04, 0.04], gold, 0.02)], 0.012),
      carved([cone([0, 0, 0.12], [0, 0, -0.3], 0.026, 0.028, W.leatherD), ell([0, 0, -0.33], [0.045, 0.045, 0.045], gold, 0.02)], 0.014),
    ])!;
  }
  if (id === "axe") {
    // cabo longo; lâmina em meia-lua do lado de fora (+X) perto da ponta
    const head = new THREE.Shape();
    head.moveTo(0, -0.12);
    head.quadraticCurveTo(0.12, -0.16, 0.26, -0.22);
    head.quadraticCurveTo(0.34, 0, 0.26, 0.22);
    head.quadraticCurveTo(0.12, 0.16, 0, 0.12);
    head.lineTo(0, -0.12);
    const hg = new THREE.ExtrudeGeometry(head, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 8 });
    hg.translate(0, 0, -0.01);
    // desenho em XY → lâmina no plano X-Z, centrada no alto do cabo
    hg.rotateX(Math.PI / 2);
    hg.translate(0.02, 0, 0.82);
    return mergeGeometries([
      carved([cone([0, 0, -0.35], [0, 0, 0.95], 0.026, 0.024, "#6b4426"), ell([0, 0, -0.36], [0.035, 0.035, 0.04], "#4a2d18", 0.02)], 0.014),
      paintGeo(hg, "#cfd9e4"),
      carved([ell([0, 0, 0.82], [0.05, 0.045, 0.1], W.steelD, 0.02), ell([-0.06, 0, 0.82], [0.06, 0.02, 0.03], W.steelD, 0.02)], 0.012),
    ])!;
  }
  if (id === "bow") {
    // arco curvo no plano Y-Z da mão esquerda (fica de pé com o braço esticado), corda reta
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const z = (t - 0.5) * 0.95;
      const y = -0.09 * (1 - Math.pow(2 * t - 1, 2)) - 0.04 * Math.pow(Math.abs(2 * t - 1), 6);
      pts.push(new THREE.Vector3(0, y, z));
    }
    const limb = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.018, 6, false);
    const string = new THREE.CylinderGeometry(0.004, 0.004, 0.93, 4);
    string.rotateX(Math.PI / 2);
    string.translate(0, -0.035, 0);
    return mergeGeometries([
      paintGeo(limb, "#7a4a22"),
      carved([cone([0, -0.085, -0.07], [0, -0.085, 0.07], 0.026, 0.026, W.leatherD)], 0.012),
      paintGeo(string, "#efe6d2"),
      carved([ell([0, -0.06, 0.47], [0.02, 0.02, 0.03], gold, 0.01), ell([0, -0.06, -0.47], [0.02, 0.02, 0.03], gold, 0.01)], 0.01),
    ])!;
  }
  // cajado: madeira torcida com garra segurando um cristal
  const shaft: Prim[] = [cone([0, 0, -0.55], [0, 0, 0.62], 0.024, 0.03, "#5d3b20", 0.02)];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    shaft.push(cone([0, 0, 0.6], [Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.76], 0.016, 0.01, "#5d3b20", 0.03));
  }
  shaft.push(ell([0, 0, 0.25], [0.036, 0.036, 0.016], gold, 0.01));
  shaft.push(ell([0, 0, -0.2], [0.032, 0.032, 0.014], gold, 0.01));
  return mergeGeometries([
    carved(shaft, 0.012),
    carved([ell([0, 0, 0.73], [0.055, 0.055, 0.065], "#5fd0ff", 0.01)], 0.01),
  ])!;
}

// ponta do rastro, empunhadura da mão esquerda (IK) e mão onde a arma fica, por arma
export interface WeaponInfo {
  hand: "handR" | "handL";
  trail: [V3, V3] | null;
  grip: V3 | null; // ponto (local da arma) onde a mão esquerda segura, se for de duas mãos
  tip: V3; // ponta (origem de projéteis / efeitos)
}
export const WEAPON_INFO: Record<WeaponId, WeaponInfo> = {
  sword: { hand: "handR", trail: [[0, 0, 0.25], [0, 0, 0.92]], grip: null, tip: [0, 0, 0.92] },
  greatsword: { hand: "handR", trail: [[0, 0, 0.3], [0, 0, 1.26]], grip: [0, 0, -0.2], tip: [0, 0, 1.26] },
  axe: { hand: "handR", trail: [[0, 0, 0.66], [0.3, 0, 0.82]], grip: [0, 0, -0.26], tip: [0.3, 0, 0.82] },
  bow: { hand: "handL", trail: null, grip: null, tip: [0, -0.06, 0] },
  staff: { hand: "handR", trail: [[0, 0, 0.45], [0, 0, 0.78]], grip: [0, 0, -0.28], tip: [0, 0, 0.74] },
};

const weaponGeoCache = new Map<WeaponId, Geo>();
export function weaponGeometry(id: WeaponId) {
  let g = weaponGeoCache.get(id);
  if (!g) {
    g = buildWeapon(id);
    weaponGeoCache.set(id, g);
  }
  return g;
}

// flecha (projétil) — haste, ponta e penas
let arrowGeo: Geo | null = null;
export function arrowGeometry(): Geo {
  if (arrowGeo) return arrowGeo;
  const shaft = new THREE.CylinderGeometry(0.008, 0.008, 0.62, 5);
  shaft.rotateX(Math.PI / 2);
  const tip = new THREE.ConeGeometry(0.022, 0.07, 5);
  tip.rotateX(Math.PI / 2);
  tip.translate(0, 0, 0.34);
  const f1 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -0.3), new THREE.Vector3(0, 0.04, -0.24), new THREE.Vector3(0, 0, -0.18)]);
  f1.setIndex([0, 1, 2]);
  f1.computeVertexNormals();
  const f2 = f1.clone().rotateZ(Math.PI * 0.66);
  const f3 = f1.clone().rotateZ(-Math.PI * 0.66);
  arrowGeo = mergeGeometries([paintGeo(shaft, "#8a5a2a"), paintGeo(tip, "#cfd9e4"), paintGeo(f1, "#f0f0f0"), paintGeo(f2, "#cc2f3a"), paintGeo(f3, "#f0f0f0")])!;
  return arrowGeo;
}

export interface RigOptions {
  parts: BodyDef;
  material?: THREE.Material;
  weapon?: WeaponId | null;
  weaponMaterial?: THREE.Material;
}

export class Rig {
  group = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  bones: Record<string, THREE.Bone> = {};
  boneList: THREE.Bone[] = [];
  weapon: THREE.Mesh | null = null;
  weaponId: WeaponId | null = null;
  material: THREE.Material;
  weaponMaterial: THREE.Material;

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
    this.weaponMaterial =
      opts.weaponMaterial ??
      new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0, 0, 0), side: THREE.DoubleSide });
    if (opts.weapon) this.setWeapon(opts.weapon);
  }

  setWeapon(id: WeaponId) {
    if (this.weaponId === id) return;
    if (this.weapon) this.weapon.removeFromParent();
    this.weaponId = id;
    const info = WEAPON_INFO[id];
    this.weapon = new THREE.Mesh(weaponGeometry(id), this.weaponMaterial);
    this.weapon.castShadow = true;
    this.weapon.layers.mask = this.mesh.layers.mask;
    if (info.hand === "handR") this.weapon.position.set(0, -0.06, 0.01);
    else this.weapon.position.set(0, -0.055, 0.01);
    this.bones[info.hand].add(this.weapon);
  }

  // copia a pose (ossos + transform + arma) de outro rig — usado pelas pós-imagens
  copyPoseFrom(src: Rig) {
    if (src.weaponId && src.weaponId !== this.weaponId) this.setWeapon(src.weaponId);
    this.group.position.copy(src.group.position);
    this.group.quaternion.copy(src.group.quaternion);
    for (let i = 0; i < this.boneList.length; i++) {
      this.boneList[i].position.copy(src.boneList[i].position);
      this.boneList[i].quaternion.copy(src.boneList[i].quaternion);
    }
  }
}
