import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { animeMaterial } from "./materials";
import { Face } from "./face";
import { box, cone, ell, mirrorPrim, paint, ring, sculpt, type Prim } from "./sculpt";

type V3 = [number, number, number];

// [nome, pai, offset local em repouso, ponta (fim do osso)]. Personagem olha pra +Z; a
// esquerda dele é +X. Proporção anime "heroica atarracada": ~1,5 m, cabeça grande, ombros largos.
// Proporção "herói de fantasia estilizada" (~1,75 m): cabeça um pouco grande, ombros e mãos
// largos, pernas firmes. Cada osso longo é dividido em 2 (X e X2): o primeiro leva a dobra, a
// segunda metade divide a torção — o membro gira sem "torcer como bala de papel" e a pele
// dobra mais suave nas juntas (4 segmentos por braço/perna pra pesar os vértices).
const BONE_DEFS: [string, string | null, V3, V3?][] = [
  ["root", null, [0, 0, 0], [0, 0.01, 0]],
  ["hips", "root", [0, 0.84, 0], [0, 0.09, 0]],
  ["spine", "hips", [0, 0.09, 0], [0, 0.09, 0]],
  ["spine2", "spine", [0, 0.09, 0], [0, 0.09, 0]],
  ["chest", "spine2", [0, 0.09, 0], [0, 0.09, 0]],
  ["chest2", "chest", [0, 0.09, 0], [0, 0.13, 0]],
  ["neck", "chest2", [0, 0.13, 0], [0, 0.045, 0]],
  ["neck2", "neck", [0, 0.045, 0], [0, 0.045, 0]],
  ["head", "neck2", [0, 0.045, 0], [0, 0.27, 0]],
  // cabelo: rabo curto (3) e mechas laterais (2 cada) com física
  ["hairB1", "head", [0, 0.2, -0.13], [0, -0.066, -0.088]],
  ["hairB2", "hairB1", [0, -0.066, -0.088], [0, -0.066, -0.088]],
  ["hairB3", "hairB2", [0, -0.066, -0.088], [0, -0.066, -0.088]],
  ["hairSL1", "head", [0.12, 0.17, 0.05], [0, -0.07, 0]],
  ["hairSL2", "hairSL1", [0, -0.07, 0], [0, -0.07, 0]],
  ["hairSR1", "head", [-0.12, 0.17, 0.05], [0, -0.07, 0]],
  ["hairSR2", "hairSR1", [0, -0.07, 0], [0, -0.07, 0]],
  ["clavicleL", "chest2", [0.06, 0.09, 0], [0.2, 0, 0]],
  ["padL", "clavicleL", [0.2, 0.04, 0], [0.09, 0, 0]],
  ["upperArmL", "clavicleL", [0.2, 0, 0], [0, -0.135, 0]],
  ["upperArmL2", "upperArmL", [0, -0.135, 0], [0, -0.135, 0]],
  ["foreArmL", "upperArmL2", [0, -0.135, 0], [0, -0.125, 0]],
  ["foreArmL2", "foreArmL", [0, -0.125, 0], [0, -0.125, 0]],
  ["handL", "foreArmL2", [0, -0.125, 0], [0, -0.09, 0]],
  ["idxL1", "handL", [0, -0.085, 0.042], [0, -0.04, 0]],
  ["idxL2", "idxL1", [0, -0.04, 0], [0, -0.035, 0]],
  ["fingL1", "handL", [0, -0.085, 0], [0, -0.04, 0]],
  ["fingL2", "fingL1", [0, -0.04, 0], [0, -0.035, 0]],
  ["thumbL", "handL", [-0.015, -0.03, 0.052], [0, -0.035, 0.03]],
  ["clavicleR", "chest2", [-0.06, 0.09, 0], [-0.2, 0, 0]],
  ["padR", "clavicleR", [-0.2, 0.04, 0], [-0.09, 0, 0]],
  ["upperArmR", "clavicleR", [-0.2, 0, 0], [0, -0.135, 0]],
  ["upperArmR2", "upperArmR", [0, -0.135, 0], [0, -0.135, 0]],
  ["foreArmR", "upperArmR2", [0, -0.135, 0], [0, -0.125, 0]],
  ["foreArmR2", "foreArmR", [0, -0.125, 0], [0, -0.125, 0]],
  ["handR", "foreArmR2", [0, -0.125, 0], [0, -0.09, 0]],
  ["idxR1", "handR", [0, -0.085, 0.042], [0, -0.04, 0]],
  ["idxR2", "idxR1", [0, -0.04, 0], [0, -0.035, 0]],
  ["fingR1", "handR", [0, -0.085, 0], [0, -0.04, 0]],
  ["fingR2", "fingR1", [0, -0.04, 0], [0, -0.035, 0]],
  ["thumbR", "handR", [0.015, -0.03, 0.052], [0, -0.035, 0.03]],
  ["thighL", "hips", [0.12, -0.05, 0], [0, -0.18, 0]],
  ["thighL2", "thighL", [0, -0.18, 0], [0, -0.18, 0]],
  ["shinL", "thighL2", [0, -0.18, 0], [0, -0.18, 0]],
  ["shinL2", "shinL", [0, -0.18, 0], [0, -0.18, 0]],
  ["footL", "shinL2", [0, -0.18, 0], [0, -0.03, 0.12]],
  ["toeL", "footL", [0, -0.03, 0.12], [0, 0, 0.07]],
  ["thighR", "hips", [-0.12, -0.05, 0], [0, -0.18, 0]],
  ["thighR2", "thighR", [0, -0.18, 0], [0, -0.18, 0]],
  ["shinR", "thighR2", [0, -0.18, 0], [0, -0.18, 0]],
  ["shinR2", "shinR", [0, -0.18, 0], [0, -0.18, 0]],
  ["footR", "shinR2", [0, -0.18, 0], [0, -0.03, 0.12]],
  ["toeR", "footR", [0, -0.03, 0.12], [0, 0, 0.07]],
  // capa única: duas cadeias de física (borda esquerda cape*, direita scarf*) — o pano é
  // pesado entre elas, então balança e torce como um tecido só
  ["cape1", "chest2", [0.11, 0.1, -0.15], [0, -0.14, 0]],
  ["cape2", "cape1", [0, -0.14, 0], [0, -0.14, 0]],
  ["cape3", "cape2", [0, -0.14, 0], [0, -0.14, 0]],
  ["cape4", "cape3", [0, -0.14, 0], [0, -0.14, 0]],
  ["cape5", "cape4", [0, -0.14, 0], [0, -0.14, 0]],
  ["scarf1", "chest2", [-0.11, 0.1, -0.15], [0, -0.14, 0]],
  ["scarf2", "scarf1", [0, -0.14, 0], [0, -0.14, 0]],
  ["scarf3", "scarf2", [0, -0.14, 0], [0, -0.14, 0]],
  ["scarf4", "scarf3", [0, -0.14, 0], [0, -0.14, 0]],
  ["scarf5", "scarf4", [0, -0.14, 0], [0, -0.14, 0]],
  ["tabardF1", "hips", [0, -0.03, 0.15], [0, -0.14, 0]],
  ["tabardF2", "tabardF1", [0, -0.14, 0], [0, -0.14, 0]],
  ["tabardB1", "hips", [0, -0.03, -0.15], [0, -0.14, 0]],
  ["tabardB2", "tabardB1", [0, -0.14, 0], [0, -0.14, 0]],
];
export const CAPE_SEG = 0.14;
export const TABARD_SEG = 0.14;
export const HAIR_SEG = 0.11;
export const LOCK_SEG = 0.08;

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
export const CHEST_Y = REST.get("chest2")!.head.y - 0.02;
export const HEAD_TOP_Y = REST.get("head")!.head.y + 0.34;
// comprimentos (IK de 2 ossos da mão esquerda)
export const ARM_UPPER = REST.get("upperArmL")!.head.distanceTo(REST.get("foreArmL")!.head);
export const ARM_LOWER = REST.get("foreArmL")!.head.distanceTo(REST.get("handL")!.head) + 0.06;

// ------------------------------------------------------------------ skinning automático
export type Geo = THREE.BufferGeometry;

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
export function skin(g: Geo, bones: string[], color: string | null, sharp = 4): Geo {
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


// capa: um pano só, curvado nas costas, com barra (faixa de cor) e barra recortada opcional
export function capeCloth(top: V3, width: number, length: number, main: string, trim: string, ragged: boolean): Geo {
  const wSeg = 10, lSeg = 20;
  const g = new THREE.PlaneGeometry(width, length, wSeg, lSeg);
  g.deleteAttribute("uv");
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cm = new THREE.Color(main).convertSRGBToLinear();
  const ct = new THREE.Color(trim).convertSRGBToLinear();
  const cd = cm.clone().multiplyScalar(0.72);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = (length / 2 - pos.getY(i)) / length; // 0 no topo, 1 na barra
    const u = x / (width / 2);
    // abre um pouco embaixo, curva em volta das costas, dobras verticais suaves
    const w = 1 + t * 0.35;
    let y = -t * length;
    if (ragged && t > 0.92) y -= (Math.abs(Math.sin(u * 9)) - 0.5) * 0.05;
    const fold = Math.sin(u * Math.PI * 2.5) * 0.012 * t;
    pos.setXYZ(i, top[0] + x * w, top[1] + y, top[2] + (u * u) * 0.1 * (1 - t * 0.5) - 0.02 * t + fold);
    const c = t > 0.9 ? ct : t < 0.06 ? cd : cm;
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.computeVertexNormals();
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

// tabardo/saiote: painel com barra colorida e (opcional) emblema
export function panelCloth(top: V3, width: number, length: number, dirZ: number, main: string, trim: string, emblem: string | null, taper: number, curve: number, sideTrim = true): Geo {
  const g = new THREE.PlaneGeometry(width, length, 8, 14);
  g.deleteAttribute("uv");
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cm = new THREE.Color(main).convertSRGBToLinear();
  const ct = new THREE.Color(trim).convertSRGBToLinear();
  const ce = emblem ? new THREE.Color(emblem).convertSRGBToLinear() : null;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = (length / 2 - pos.getY(i)) / length;
    const u = x / (width / 2);
    const w = 1 + (taper - 1) * t;
    pos.setXYZ(i, top[0] + x * w, top[1] - t * length, top[2] + dirZ * (-curve * u * u * 0.08 + 0.03 * t));
    let c = cm;
    if (t > 0.88 || (sideTrim && Math.abs(u) > 0.86)) c = ct;
    if (ce && Math.hypot(u * 0.9, (t - 0.38) * 2.2) < 0.36) c = ce;
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.computeVertexNormals();
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

export const P = (b: string, dx = 0, dy = 0, dz = 0): V3 => {
  const h = restHead(b);
  return [h.x + dx, h.y + dy, h.z + dz];
};

export function sculptBoth(out: Geo[], prims: Prim[], bones: string[], voxel: number, sharp = 4) {
  out.push(skin(sculpt(prims, voxel), bones, null, sharp));
  out.push(skin(sculpt(prims.map(mirrorPrim), voxel), bones.map((b) => LR(b, "R")), null, sharp));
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
  g.push(skin(sculpt(body, 0.024), ["hips", "spine", "spine2", "chest", "chest2", "neck"], null));
  const head: Prim[] = [
    ell(P("head", 0, 0.15), [0.145, 0.155, 0.145], S.sack, 0.04),
    ell(P("head", 0, 0.28), [0.175, 0.065, 0.175], S.pot, 0.02),
    ell(P("head", 0, 0.24), [0.19, 0.02, 0.19], S.potD, 0.01),
    ell(P("head", 0, 0.34), [0.032, 0.022, 0.032], S.pot, 0.02),
    paint(ell(P("head", 0.055, 0.16, 0.13), [0.024, 0.024, 0.06], S.rope)),
    paint(ell(P("head", -0.055, 0.16, 0.13), [0.024, 0.024, 0.06], S.rope)),
    paint(ell(P("head", 0, 0.07, 0.13), [0.055, 0.01, 0.06], S.rope)),
  ];
  g.push(skin(sculpt(head, 0.018), ["neck2", "head"], null));
  const arm: Prim[] = [
    ell(P("upperArmL", 0, -0.01), [0.09, 0.08, 0.09], S.sackD, 0.03),
    cone(P("upperArmL", 0, -0.03), P("foreArmL"), 0.036, 0.033, S.wood, 0.02),
    cone(P("foreArmL"), P("handL", 0, 0.02), 0.033, 0.03, S.wood, 0.02),
    ell(P("handL", 0, -0.05), [0.055, 0.062, 0.055], S.straw, 0.03),
    ell(P("handL", 0.02, -0.105), [0.026, 0.035, 0.022], S.straw, 0.02),
    ell(P("handL", -0.02, -0.095, 0.02), [0.022, 0.03, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, arm, ["chest2", "clavicleL", "upperArmL", "upperArmL2", "foreArmL", "foreArmL2", "handL"], 0.018);
  const leg: Prim[] = [
    cone(P("thighL", 0, 0.01), P("shinL", 0, 0.01), 0.092, 0.075, S.straw, 0.03),
    cone(P("shinL", 0, -0.01), P("footL", 0, 0.03), 0.075, 0.062, S.sackD, 0.03),
    ring(P("shinL"), 0.078, 0.018, S.rope, 0.01),
    ell(P("footL", 0, 0.015, 0.045), [0.062, 0.052, 0.105], S.wood, 0.03),
    ell(P("footL", 0.035, 0.07, -0.02), [0.026, 0.04, 0.02], S.straw, 0.02),
  ];
  sculptBoth(g, leg, ["hips", "thighL", "thighL2", "shinL", "shinL2", "footL", "toeL"], 0.02);
  return mergeGeometries(g)!;
}

export type BodyDef = () => Geo;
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

// variantes visuais de cada tipo de arma (mesmo comprimento/empunhadura — mesmo moveset)
function buildWeapon(id: WeaponId, v = 0): Geo {
  const gold = "#f2bd3e";
  const leatherD = "#4a2d18";
  if (id === "sword" && v === 0) {
    // espada de ferro: simples, guarda reta de ferro e pomo redondo
    return mergeGeometries([
      paintGeo(blade(0.8, 0.07, 0.11, 0.1), "#c9d1da"),
      paintGeo(blade(0.6, 0.016, 0.13, 0.05, 0.0095), "#9aa6b4"),
      carved([box([0, 0, 0.1], [0.11, 0.018, 0.016], "#7a828e", 0.008)], 0.01),
      carved([cone([0, 0, 0.07], [0, 0, -0.1], 0.021, 0.023, "#6a4428"), ell([0, 0, -0.12], [0.03, 0.03, 0.03], "#7a828e", 0.02)], 0.012),
    ])!;
  }
  if (id === "sword" && v === 2) {
    // lâmina rúnica: aço escuro com sulco de runas brilhando, guarda em asas
    return mergeGeometries([
      paintGeo(blade(0.86, 0.08, 0.11, 0.14), "#5a6274"),
      paintGeo(blade(0.66, 0.018, 0.14, 0.06, 0.0095), "#5ae0ff"),
      carved([cone([0, 0, 0.1], [0.15, 0, 0.17], 0.02, 0.006, "#3a3448", 0.02), cone([0, 0, 0.1], [-0.15, 0, 0.17], 0.02, 0.006, "#3a3448", 0.02), ell([0, 0, 0.1], [0.045, 0.032, 0.035], "#3a3448", 0.02), ell([0, 0, 0.1], [0.022, 0.022, 0.036], "#b04aff", 0.0)], 0.01),
      carved([cone([0, 0, 0.07], [0, 0, -0.11], 0.021, 0.024, "#2a2234"), cone([0, 0, -0.11], [0, 0, -0.17], 0.03, 0.004, "#3a3448", 0.01)], 0.011),
    ])!;
  }
  if (id === "greatsword" && v === 1) {
    // montante negro: lâmina escura com fio vermelho e guarda de espinhos
    return mergeGeometries([
      paintGeo(blade(1.12, 0.14, 0.16, 0.22, 0.011), "#3c404c"),
      paintGeo(blade(0.82, 0.03, 0.2, 0.08, 0.013), "#d8343c"),
      carved([cone([-0.2, 0, 0.12], [0.2, 0, 0.12], 0.03, 0.03, "#2a2a32", 0.02), cone([0.2, 0, 0.12], [0.26, 0, 0.26], 0.026, 0.004, "#2a2a32", 0.02), cone([-0.2, 0, 0.12], [-0.26, 0, 0.26], 0.026, 0.004, "#2a2a32", 0.02), ell([0, 0, 0.13], [0.06, 0.045, 0.05], "#2a2a32", 0.02), ell([0, 0, 0.13], [0.028, 0.028, 0.052], "#ff3a3a", 0)], 0.012),
      carved([cone([0, 0, 0.1], [0, 0, -0.3], 0.026, 0.028, "#3a1a1a"), ell([0, 0, -0.33], [0.04, 0.04, 0.05], "#2a2a32", 0.02)], 0.014),
    ])!;
  }
  if (id === "sword") {
    return mergeGeometries([
      paintGeo(blade(0.82, 0.075, 0.11, 0.12), "#dfe9f3"),
      carved([cone([-0.13, 0, 0.1], [0.13, 0, 0.1], 0.022, 0.022, gold, 0.02), ell([0, 0, 0.1], [0.04, 0.03, 0.03], gold, 0.02), ell([0, 0, 0.1], [0.02, 0.02, 0.035], "#3fa8ff", 0.0)], 0.012),
      carved([cone([0, 0, 0.07], [0, 0, -0.1], 0.022, 0.024, leatherD), ell([0, 0, -0.12], [0.035, 0.035, 0.035], gold, 0.02)], 0.012),
    ])!;
  }
  if (id === "greatsword") {
    return mergeGeometries([
      paintGeo(blade(1.12, 0.13, 0.16, 0.18, 0.011), "#d6e2ee"),
      paintGeo(blade(0.7, 0.03, 0.2, 0.06, 0.013), "#8fa3b8"),
      carved([cone([-0.2, 0, 0.14], [0.2, 0, 0.14], 0.028, 0.028, gold, 0.02), ell([-0.21, 0, 0.17], [0.03, 0.03, 0.05], gold, 0.03), ell([0.21, 0, 0.17], [0.03, 0.03, 0.05], gold, 0.03), ell([0, 0, 0.14], [0.055, 0.04, 0.04], gold, 0.02)], 0.012),
      carved([cone([0, 0, 0.12], [0, 0, -0.3], 0.026, 0.028, leatherD), ell([0, 0, -0.33], [0.045, 0.045, 0.045], gold, 0.02)], 0.014),
    ])!;
  }
  if (id === "axe" && v === 1) {
    // machado duplo de bronze: duas lâminas em meia-lua, cabo envolto em couro
    const half = (sx: number) => {
      const h = new THREE.Shape();
      h.moveTo(0, -0.1);
      h.quadraticCurveTo(0.1, -0.13, 0.22, -0.2);
      h.quadraticCurveTo(0.29, 0, 0.22, 0.2);
      h.quadraticCurveTo(0.1, 0.13, 0, 0.1);
      h.lineTo(0, -0.1);
      const g = new THREE.ExtrudeGeometry(h, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 8 });
      g.translate(0, 0, -0.01);
      g.rotateX(Math.PI / 2);
      if (sx < 0) g.scale(-1, 1, 1);
      g.translate(0.02 * sx, 0, 0.82);
      return paintGeo(g, "#d8a050");
    };
    return mergeGeometries([
      carved([cone([0, 0, -0.35], [0, 0, 0.98], 0.026, 0.024, "#5a3a22"), ell([0, 0, -0.36], [0.035, 0.035, 0.04], "#a8783a", 0.02), cone([0, 0, 0.98], [0, 0, 1.06], 0.022, 0.004, "#a8783a", 0.01)], 0.014),
      carved([cone([0, 0, -0.25], [0, 0, 0.0], 0.03, 0.03, "#3a2414", 0.01)], 0.012),
      half(1),
      half(-1),
      carved([ell([0, 0, 0.82], [0.055, 0.05, 0.11], "#8a5a2a", 0.02)], 0.012),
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
      carved([ell([0, 0, 0.82], [0.05, 0.045, 0.1], "#6f7e92", 0.02), ell([-0.06, 0, 0.82], [0.06, 0.02, 0.03], "#6f7e92", 0.02)], 0.012),
    ])!;
  }
  if (id === "bow" && v === 1) {
    // arco élfico: madeira clara recurvada, pontas douradas em folha, empunhadura verde
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const z = (t - 0.5) * 1.0;
      const u = 2 * t - 1;
      const y = -0.1 * (1 - u * u) + 0.05 * Math.pow(Math.abs(u), 5);
      pts.push(new THREE.Vector3(0, y, z));
    }
    const limb = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.016, 6, false);
    const string = new THREE.CylinderGeometry(0.004, 0.004, 0.98, 4);
    string.rotateX(Math.PI / 2);
    string.translate(0, -0.035, 0);
    return mergeGeometries([
      paintGeo(limb, "#e2c48a"),
      carved([cone([0, -0.1, -0.08], [0, -0.1, 0.08], 0.026, 0.026, "#2f7a3c")], 0.012),
      paintGeo(string, "#f6f2e6"),
      carved([ell([0, 0.05, 0.5], [0.018, 0.03, 0.05], gold, 0.01), ell([0, 0.05, -0.5], [0.018, 0.03, 0.05], gold, 0.01), ell([0, -0.1, 0], [0.03, 0.02, 0.02], "#5ae07a", 0)], 0.01),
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
      carved([cone([0, -0.085, -0.07], [0, -0.085, 0.07], 0.026, 0.026, leatherD)], 0.012),
      paintGeo(string, "#efe6d2"),
      carved([ell([0, -0.06, 0.47], [0.02, 0.02, 0.03], gold, 0.01), ell([0, -0.06, -0.47], [0.02, 0.02, 0.03], gold, 0.01)], 0.01),
    ])!;
  }
  if (v === 1) {
    // cajado de fogo: madeira escura com anel de brasas segurando um cristal laranja
    const sh: Prim[] = [cone([0, 0, -0.55], [0, 0, 0.6], 0.024, 0.03, "#3a2418", 0.02)];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      sh.push(cone([Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.58], [Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0.8], 0.014, 0.004, "#3a2418", 0.02));
    }
    sh.push(ring([0, 0, 0.6], 0.045, 0.014, "#c0502a", 0.01), ell([0, 0, 0.2], [0.034, 0.034, 0.02], "#c0502a", 0.01));
    return mergeGeometries([carved(sh, 0.012), carved([ell([0, 0, 0.73], [0.05, 0.05, 0.075], "#ff8a2a", 0.01)], 0.01)])!;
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

const weaponGeoCache = new Map<string, Geo>();
export function weaponGeometry(id: WeaponId, variant = 0) {
  const key = id + ":" + variant;
  let g = weaponGeoCache.get(key);
  if (!g) {
    g = buildWeapon(id, variant);
    weaponGeoCache.set(key, g);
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
  face?: boolean;
}

export class Rig {
  group = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  bones: Record<string, THREE.Bone> = {};
  boneList: THREE.Bone[] = [];
  weapon: THREE.Mesh | null = null;
  weaponId: WeaponId | null = null;
  weaponVariant = 0;
  material: THREE.Material;
  weaponMaterial: THREE.Material;
  face: Face | null = null;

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
      opts.material ?? animeMaterial();
    this.mesh = new THREE.SkinnedMesh(bodyGeometry(opts.parts), this.material);
    this.mesh.add(this.bones.root);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.boneList));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.group.add(this.mesh);
    this.weaponMaterial =
      opts.weaponMaterial ?? animeMaterial();
    if (opts.weapon) this.setWeapon(opts.weapon);
    if (opts.face) this.face = new Face(this.bones.head);
  }

  // troca o corpo (outra classe) mantendo esqueleto, pose e materiais
  setBody(def: BodyDef) {
    this.mesh.geometry = bodyGeometry(def);
  }

  // corpo já montado (personagem com equipamentos — ver gear.ts)
  setGeometry(g: Geo) {
    this.mesh.geometry = g;
  }

  setWeapon(id: WeaponId, variant = 0) {
    if (this.weaponId === id && this.weaponVariant === variant) return;
    const wasVisible = this.weapon?.visible ?? true;
    if (this.weapon) this.weapon.removeFromParent();
    this.weaponId = id;
    this.weaponVariant = variant;
    const info = WEAPON_INFO[id];
    this.weapon = new THREE.Mesh(weaponGeometry(id, variant), this.weaponMaterial);
    this.weapon.visible = wasVisible;
    this.weapon.castShadow = true;
    this.weapon.layers.mask = this.mesh.layers.mask;
    if (info.hand === "handR") this.weapon.position.set(0, -0.06, 0.01);
    else this.weapon.position.set(0, -0.055, 0.01);
    this.bones[info.hand].add(this.weapon);
  }

  // copia a pose (ossos + transform + arma) de outro rig — usado pelas pós-imagens
  copyPoseFrom(src: Rig) {
    if (src.weaponId) this.setWeapon(src.weaponId, src.weaponVariant);
    if (this.mesh.geometry !== src.mesh.geometry) this.mesh.geometry = src.mesh.geometry;
    this.group.position.copy(src.group.position);
    this.group.quaternion.copy(src.group.quaternion);
    for (let i = 0; i < this.boneList.length; i++) {
      this.boneList[i].position.copy(src.boneList[i].position);
      this.boneList[i].quaternion.copy(src.boneList[i].quaternion);
    }
  }
}
