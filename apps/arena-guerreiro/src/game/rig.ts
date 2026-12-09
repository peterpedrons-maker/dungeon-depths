import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { animeMaterial } from "./materials";
import { Face } from "./face";
import { cone, ell, mirrorPrim, paint, ring, sculpt, type Prim } from "./sculpt";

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

// ------------------------------------------------------------------ proporções
// "hero": ~1,75 m. "chibi": chibi heroico (~3 cabeças) — pernas, braços, coluna e pescoço
// encurtados no esqueleto; cabeça, mãos (com a arma) e pés aumentados por escala do osso.
export type Profile = "hero" | "chibi";
interface ProfileDef {
  len: Record<string, number>; // multiplicador do comprimento de cada grupo de ossos
  hipsY: number;
  scale: Record<string, number>; // escala uniforme aplicada no osso (afeta filhos)
  hScale: number; // escala da altura do quadril nos clipes (agachar, pulo)
}
const SEG_GROUP: Record<string, string> = {};
for (const s of ["L", "R"]) {
  for (const b of ["thigh" + s, "thigh" + s + "2", "shin" + s, "shin" + s + "2"]) SEG_GROUP[b] = "leg";
  for (const b of ["upperArm" + s, "upperArm" + s + "2", "foreArm" + s, "foreArm" + s + "2"]) SEG_GROUP[b] = "arm";
}
for (const b of ["spine", "spine2", "chest"]) SEG_GROUP[b] = "spine";
SEG_GROUP.chest2 = "chest2";
SEG_GROUP.neck = "neck";
SEG_GROUP.neck2 = "neck";
export const PROFILES: Record<Profile, ProfileDef> = {
  hero: { len: {}, hipsY: 0.84, scale: {}, hScale: 1 },
  chibi: {
    len: { leg: 0.6, arm: 0.76, spine: 0.78, chest2: 0.85, neck: 0.45 },
    hipsY: 0.552,
    scale: { head: 1.42, handL: 1.22, handR: 1.22, footL: 1.18, footR: 1.18 },
    hScale: 0.6,
  },
};
// offset do osso = comprimento do PAI; ponta = comprimento do próprio osso
function defsFor(p: Profile): [string, string | null, V3, V3?][] {
  const pd = PROFILES[p];
  const k = (b: string | null) => (b && SEG_GROUP[b] ? pd.len[SEG_GROUP[b]] ?? 1 : 1);
  return BONE_DEFS.map(([name, parent, off, tail]) => {
    let o: V3 = [off[0], off[1], off[2]];
    const kp = k(parent);
    if (kp !== 1 && SEG_GROUP[parent!]) o = [off[0] * kp, off[1] * kp, off[2] * kp];
    if (name === "hips") o = [0, pd.hipsY, 0];
    const kt = k(name);
    const t: V3 | undefined = tail ? [tail[0] * kt, tail[1] * kt, tail[2] * kt] : undefined;
    return [name, parent, o, t];
  });
}
function restBones(p: Profile = "hero"): Map<string, RestBone> {
  const map = new Map<string, RestBone>();
  for (const [name, parent, off, tail] of defsFor(p)) {
    const head = new THREE.Vector3(...off);
    if (parent) head.add(map.get(parent)!.head);
    map.set(name, { head, tail: head.clone().add(new THREE.Vector3(...(tail ?? [0, 0.05, 0]))) });
  }
  return map;
}
const REST_BY: Record<Profile, Map<string, RestBone>> = { hero: restBones("hero"), chibi: restBones("chibi") };
const REST = REST_BY.hero;
// esqueleto "atual" usado durante a escultura/pesagem (troca ao construir outro perfil)
let CUR = REST;
export const restHead = (b: string) => CUR.get(b)!.head.clone();
// altura do peito em repouso (ponto de impacto, efeitos)
export const CHEST_Y = REST.get("chest2")!.head.y - 0.02;
export const HEAD_TOP_Y = REST.get("head")!.head.y + 0.34;
// comprimentos (IK de 2 ossos da mão esquerda)
export const ARM_UPPER = REST.get("upperArmL")!.head.distanceTo(REST.get("foreArmL")!.head);
export const ARM_LOWER = REST.get("foreArmL")!.head.distanceTo(REST.get("handL")!.head) + 0.06;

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
  const segs = bones.map((b) => CUR.get(b)!);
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
function capeCloth(top: V3, width: number, length: number, main: string, trim: string, ragged: boolean): Geo {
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
function panelCloth(top: V3, width: number, length: number, dirZ: number, main: string, trim: string, emblem: string | null, taper: number, curve: number, sideTrim = true): Geo {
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

const P = (b: string, dx = 0, dy = 0, dz = 0): V3 => {
  const h = restHead(b);
  return [h.x + dx, h.y + dy, h.z + dz];
};

function sculptBoth(out: Geo[], prims: Prim[], bones: string[], voxel: number) {
  out.push(skin(sculpt(prims, voxel), bones, null));
  out.push(skin(sculpt(prims.map(mirrorPrim), voxel), bones.map((b) => LR(b, "R")), null));
}

// ------------------------------------------------------------------ classes (visual)
// Cada classe é o mesmo esqueleto com outra "roupa": paleta, tipo de armadura, cabeça,
// cabelo/barba, capa. Tudo esculpido pelo mesmo sistema (estética única).
export type Armor = "plate" | "holy" | "bare" | "leather" | "robe";
export interface HeroLook {
  armor: Armor;
  head: "none" | "crest" | "horns" | "hood" | "hat";
  hair: "swept" | "wild" | "braid" | "none";
  beard: "short" | "big" | "long" | "none";
  female?: boolean;
  skin: string;
  hair1: string;
  hair2: string;
  metal: string; // peça principal (aço/ouro/couro)
  metalD: string;
  trim: string; // friso
  trimD: string;
  cloth: string; // tabardo/manga/robe
  clothD: string;
  pants: string;
  leather: string;
  leatherD: string;
  boot: string;
  cape: [string, string] | null;
  accent: string; // gemas/brasão
}

export const HERO_LOOKS: Record<WeaponId, HeroLook> = {
  sword: {
    armor: "plate", head: "none", hair: "swept", beard: "short",
    skin: "#f0bb94", hair1: "#7a4a2a", hair2: "#b07a48",
    metal: "#b4c0d2", metalD: "#8592aa", trim: "#f2bd3e", trimD: "#b0802a",
    cloth: "#2f5fd0", clothD: "#1f3c8e", pants: "#3a3f6a", leather: "#7a4a2c", leatherD: "#4e2e1a", boot: "#5a3a26",
    cape: ["#b8283a", "#f2bd3e"], accent: "#c8303c",
  },
  greatsword: {
    armor: "holy", head: "crest", hair: "swept", beard: "short",
    skin: "#eab48e", hair1: "#e8c870", hair2: "#fff0b0",
    metal: "#f0e6cc", metalD: "#c4b48e", trim: "#ffcc44", trimD: "#c08a20",
    cloth: "#f4f0e8", clothD: "#cfc6b4", pants: "#5a5a78", leather: "#8a6040", leatherD: "#5a3a22", boot: "#6a5040",
    cape: ["#f2ede2", "#ffcc44"], accent: "#3ab8ff",
  },
  axe: {
    armor: "bare", head: "horns", hair: "wild", beard: "big",
    skin: "#e2a47c", hair1: "#c4502a", hair2: "#f08a4a",
    metal: "#8a8a96", metalD: "#5a5a66", trim: "#d8d0c0", trimD: "#a8a090",
    cloth: "#6a4a2a", clothD: "#4a3018", pants: "#5a3a22", leather: "#7a4a2c", leatherD: "#4e2e1a", boot: "#6a4a30",
    cape: null, accent: "#3aa8ff",
  },
  bow: {
    armor: "leather", head: "hood", hair: "braid", beard: "none", female: true,
    skin: "#f4c4a0", hair1: "#e8c060", hair2: "#fff0a0",
    metal: "#8a5a34", metalD: "#5e3a20", trim: "#d8b070", trimD: "#a8803a",
    cloth: "#3a8a4a", clothD: "#24603a", pants: "#4a4030", leather: "#8a5a34", leatherD: "#5e3a20", boot: "#5a3a24",
    cape: ["#2f6a3c", "#1e4a2a"], accent: "#ffd84a",
  },
  staff: {
    armor: "robe", head: "hat", hair: "none", beard: "long",
    skin: "#f0bf9a", hair1: "#e8e8f0", hair2: "#ffffff",
    metal: "#4a3aa8", metalD: "#2e2470", trim: "#f2c84a", trimD: "#b08a2a",
    cloth: "#5a44c8", clothD: "#3a2a90", pants: "#2a2450", leather: "#6a4428", leatherD: "#3e2614", boot: "#3a2a4a",
    cape: null, accent: "#5ae0ff",
  },
};

function buildHero(L: HeroLook): Geo {
  const g: Geo[] = [];
  const fem = !!L.female;
  const plateLike = L.armor === "plate" || L.armor === "holy";
  // ---- tronco
  const torso: Prim[] = [ell(P("hips", 0, -0.02), [fem ? 0.165 : 0.17, 0.11, 0.13], L.pants, 0.04)];
  if (plateLike) {
    torso.push(
      ell(P("spine", 0, 0.04, 0.01), [0.15, 0.1, 0.12], L.leather, 0.06),
      ell(P("spine2", 0, 0.04, 0.01), [0.16, 0.09, 0.125], L.leather, 0.06),
      ell(P("chest", 0, 0.06, 0.025), [0.215, 0.13, 0.155], L.metal, 0.06),
      ell(P("chest2", 0, 0.02, 0.01), [0.235, 0.12, 0.155], L.metal, 0.06),
      ell(P("chest2", 0, 0.1, -0.005), [0.2, 0.06, 0.125], L.metalD, 0.05),
      ring(P("neck", 0, 0.0), 0.085, 0.04, L.metalD, 0.02, { sz: 0.92 }),
      paint(ell(P("chest", 0, -0.05, 0.11), [0.24, 0.016, 0.12], L.trim)),
      paint(ell(P("chest2", 0, 0.01, 0.17), [0.06, 0.06, 0.06], L.trim)),
      paint(ell(P("chest2", 0, 0.01, 0.18), [0.032, 0.032, 0.06], L.accent)),
      paint(ell(P("chest2", 0, 0.08, 0.15), [0.22, 0.014, 0.1], L.trimD)),
    );
    if (L.armor === "holy") {
      // sol dourado em relevo no peito e raios
      torso.push(paint(ell(P("chest2", 0, 0.0, 0.17), [0.1, 0.1, 0.07], L.trim)), paint(ell(P("chest2", 0, 0.0, 0.18), [0.05, 0.05, 0.07], L.metal)), paint(ell(P("chest2", 0, 0.0, 0.185), [0.026, 0.026, 0.07], L.accent)));
    }
  } else if (L.armor === "bare") {
    // peito nu musculoso, manto de pele nos ombros, tatuagens azuis
    torso.push(
      ell(P("spine", 0, 0.04, 0.01), [0.15, 0.1, 0.12], L.skin, 0.06),
      ell(P("spine2", 0, 0.04, 0.015), [0.165, 0.09, 0.13], L.skin, 0.06),
      ell(P("chest", 0, 0.06, 0.03), [0.22, 0.13, 0.155], L.skin, 0.06),
      ell(P("chest2", 0, 0.0, 0.02), [0.235, 0.12, 0.15], L.skin, 0.06),
      ell(P("chest2", -0.075, 0.0, 0.11), [0.075, 0.06, 0.05], L.skin, 0.04),
      ell(P("chest2", 0.075, 0.0, 0.11), [0.075, 0.06, 0.05], L.skin, 0.04),
      ell(P("chest2", 0, 0.12, -0.02), [0.25, 0.08, 0.17], L.cloth, 0.04),
      paint(ell(P("chest2", 0, 0.08, 0.0), [0.27, 0.03, 0.19], L.clothD)),
      paint(cone(P("chest2", 0.09, 0.02, 0.15), P("chest", 0.05, 0.0, 0.17), 0.012, 0.01, "#3a6ad8", 0)),
      paint(cone(P("chest2", -0.09, 0.02, 0.15), P("chest", -0.05, 0.0, 0.17), 0.012, 0.01, "#3a6ad8", 0)),
      paint(ell(P("spine2", 0, 0.02, 0.13), [0.05, 0.008, 0.04], L.skin === "#e2a47c" ? "#c8865e" : L.skin)),
      // correia em X segurando o machado nas costas
      cone(P("chest2", 0.18, 0.08, 0.0), P("spine", -0.15, 0.0, 0.0), 0.03, 0.03, L.leatherD, 0.01, { sz: 1 }),
    );
    for (let i = 0; i < 9; i++) {
      const ang = (i / 8) * Math.PI - Math.PI / 2;
      torso.push(cone(P("chest2", Math.sin(ang) * 0.22, 0.13, Math.cos(ang) * 0.1 - 0.04), P("chest2", Math.sin(ang) * 0.28, 0.02, Math.cos(ang) * 0.13 - 0.04), 0.04, 0.01, L.cloth, 0.03));
    }
  } else if (L.armor === "leather") {
    torso.push(
      ell(P("spine", 0, 0.04, 0.01), [0.13, 0.1, 0.11], L.leather, 0.06),
      ell(P("spine2", 0, 0.04, 0.01), [0.135, 0.09, 0.11], L.leather, 0.06),
      ell(P("chest", 0, 0.05, 0.02), [0.17, 0.12, 0.13], L.cloth, 0.06),
      ell(P("chest2", 0, 0.01, 0.01), [0.19, 0.11, 0.13], L.cloth, 0.06),
      ell(P("chest2", -0.06, -0.02, 0.09), [0.06, 0.055, 0.05], L.cloth, 0.04),
      ell(P("chest2", 0.06, -0.02, 0.09), [0.06, 0.055, 0.05], L.cloth, 0.04),
      paint(ell(P("spine2", 0, 0.03, 0.1), [0.15, 0.1, 0.06], L.leatherD)),
      paint(cone(P("spine2", 0, 0.1, 0.13), P("spine", 0, -0.02, 0.12), 0.006, 0.006, L.trim, 0)),
      // aljava nas costas
      cone(P("chest2", -0.06, 0.12, -0.14), P("spine", 0.06, -0.05, -0.17), 0.045, 0.04, L.leatherD, 0.01),
      cone(P("chest2", -0.075, 0.16, -0.13), P("chest2", -0.09, 0.24, -0.12), 0.012, 0.012, "#f2ece0", 0.0),
      cone(P("chest2", -0.04, 0.16, -0.14), P("chest2", -0.05, 0.25, -0.13), 0.012, 0.012, "#c8303c", 0.0),
    );
  } else {
    // robe: tronco de pano com faixa e gola alta
    torso.push(
      ell(P("spine", 0, 0.04, 0.01), [0.16, 0.1, 0.13], L.cloth, 0.06),
      ell(P("spine2", 0, 0.04, 0.01), [0.165, 0.09, 0.13], L.cloth, 0.06),
      ell(P("chest", 0, 0.05, 0.02), [0.2, 0.12, 0.145], L.cloth, 0.06),
      ell(P("chest2", 0, 0.01, 0.01), [0.21, 0.11, 0.14], L.cloth, 0.06),
      ring(P("neck", 0, 0.0), 0.09, 0.04, L.clothD, 0.02, { sz: 0.92 }),
      paint(cone(P("chest2", 0, 0.1, 0.14), P("spine", 0, -0.06, 0.13), 0.03, 0.04, L.trim, 0, { sz: 0.5 })),
      ring(P("spine", 0, -0.02), 0.165, 0.03, L.trim, 0.015, { sz: 0.8 }),
      ell(P("spine", 0.06, -0.02, 0.15), [0.03, 0.06, 0.02], L.trim, 0.01),
      paint(ell(P("chest2", 0, 0.0, 0.15), [0.03, 0.03, 0.04], L.accent)),
    );
  }
  if (!plateLike && L.armor !== "robe") torso.push(ring(P("spine", 0, -0.03), fem ? 0.14 : 0.165, 0.032, L.leatherD, 0.015, { sz: 0.8 }), ell(P("spine", 0, -0.03, fem ? 0.12 : 0.14), [0.045, 0.04, 0.03], L.trim, 0.01));
  if (plateLike) torso.push(ring(P("spine", 0, -0.03), 0.165, 0.035, L.leatherD, 0.015, { sz: 0.8 }), ell(P("spine", 0, -0.03, 0.14), [0.055, 0.05, 0.03], L.trim, 0.01), paint(ell(P("spine", 0, -0.03, 0.17), [0.025, 0.025, 0.03], L.trimD)));
  torso.push(cone(P("neck", 0, -0.02), P("neck2", 0, 0.05, 0.005), 0.055, 0.05, L.skin, 0.03));
  g.push(skin(sculpt(torso, 0.02), ["hips", "spine", "spine2", "chest", "chest2", "neck"], null));

  // ---- cabeça
  const head: Prim[] = [
    ell(P("head", 0, 0.13, 0), [0.13, 0.14, 0.135], L.skin, 0.03),
    ell(P("head", 0, 0.07, 0.03), [fem ? 0.095 : 0.105, 0.085, 0.1], L.skin, 0.06),
    ell(P("head", 0, 0.03, 0.06), [fem ? 0.045 : 0.06, 0.04, 0.05], L.skin, 0.05),
    cone(P("head", 0, 0.12, 0.125), P("head", 0, 0.085, 0.152), 0.016, fem ? 0.012 : 0.016, L.skin, 0.02),
    ell(P("head", 0.128, 0.11, 0), [0.022, 0.035, 0.022], L.skin, 0.02),
    ell(P("head", -0.128, 0.11, 0), [0.022, 0.035, 0.022], L.skin, 0.02),
  ];
  if (L.beard === "short") head.push(ell(P("head", 0, 0.035, 0.065), [0.075, 0.045, 0.05], L.hair1, 0.03), paint(ell(P("head", 0, 0.06, 0.06), [0.11, 0.05, 0.08], L.hair1)), paint(ell(P("head", 0, 0.085, 0.125), [0.045, 0.012, 0.03], L.hair1)));
  if (L.beard === "big") head.push(ell(P("head", 0, 0.02, 0.07), [0.11, 0.08, 0.07], L.hair1, 0.04), cone(P("head", 0, 0.0, 0.09), P("head", 0, -0.12, 0.1), 0.07, 0.025, L.hair1, 0.04), paint(ell(P("head", 0, 0.085, 0.125), [0.05, 0.014, 0.03], L.hair1)), paint(cone(P("head", 0, -0.02, 0.15), P("head", 0, -0.1, 0.13), 0.012, 0.01, L.trim, 0)));
  if (L.beard === "long") head.push(ell(P("head", 0, 0.03, 0.07), [0.11, 0.07, 0.07], L.hair1, 0.04), cone(P("head", 0, 0.0, 0.09), P("head", 0, -0.26, 0.12), 0.08, 0.02, L.hair1, 0.04), cone(P("head", 0.03, 0.09, 0.13), P("head", 0.09, 0.07, 0.12), 0.02, 0.008, L.hair1, 0.01), cone(P("head", -0.03, 0.09, 0.13), P("head", -0.09, 0.07, 0.12), 0.02, 0.008, L.hair1, 0.01));
  g.push(skin(sculpt(head, 0.012), ["neck2", "head"], null));

  // ---- cabelo + cobertura da cabeça
  const hair: Prim[] = [];
  if (L.hair === "swept") {
    hair.push(ell(P("head", 0, 0.19, -0.02), [0.145, 0.11, 0.15], L.hair1, 0.03), ell(P("head", 0, 0.14, -0.06), [0.14, 0.11, 0.12], L.hair1, 0.04));
    for (const x of [-0.09, -0.03, 0.03, 0.09]) hair.push(cone(P("head", x * 0.8, 0.27, 0.07), P("head", x * 1.1, 0.22, -0.15), 0.05, 0.025, L.hair1, 0.04));
    hair.push(cone(P("head", 0.02, 0.27, 0.1), P("head", 0.07, 0.2, 0.145), 0.035, 0.01, L.hair1, 0.02), paint(ell(P("head", -0.03, 0.27, 0.02), [0.07, 0.03, 0.12], L.hair2)));
  } else if (L.hair === "wild") {
    hair.push(ell(P("head", 0, 0.18, -0.03), [0.15, 0.11, 0.15], L.hair1, 0.03));
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI;
      hair.push(cone(P("head", Math.cos(a) * 0.1, 0.16, -0.04 - Math.sin(a) * 0.04), P("head", Math.cos(a) * 0.2, 0.0 - Math.sin(a) * 0.03, -0.1 - Math.sin(a) * 0.08), 0.05, 0.012, L.hair1, 0.03));
    }
    hair.push(paint(ell(P("head", -0.04, 0.25, 0.0), [0.08, 0.03, 0.1], L.hair2)));
  } else if (L.hair === "braid") {
    hair.push(ell(P("head", 0, 0.19, -0.02), [0.142, 0.11, 0.148], L.hair1, 0.03), ell(P("head", 0, 0.14, -0.06), [0.14, 0.11, 0.12], L.hair1, 0.04));
    for (const x of [-0.08, -0.02, 0.05]) hair.push(cone(P("head", x, 0.25, 0.1), P("head", x * 1.3, 0.17, 0.14), 0.04, 0.01, L.hair1, 0.02));
  }
  if (L.head === "crest") {
    // elmo aberto dourado/branco com crista
    hair.push(ell(P("head", 0, 0.19, -0.01), [0.152, 0.12, 0.158], L.metal, 0.02), cone(P("head", 0.12, 0.17, 0.04), P("head", 0.115, 0.04, 0.07), 0.035, 0.03, L.metal, 0.02), cone(P("head", -0.12, 0.17, 0.04), P("head", -0.115, 0.04, 0.07), 0.035, 0.03, L.metal, 0.02));
    hair.push(cone(P("head", 0, 0.31, 0.06), P("head", 0, 0.34, -0.12), 0.03, 0.015, L.trim, 0.02), ell(P("head", 0, 0.33, -0.04), [0.02, 0.05, 0.12], L.accent === "#3ab8ff" ? "#3a7ae8" : L.accent, 0.03));
    hair.push(paint(ring(P("head", 0, 0.2, -0.01), 0.15, 0.016, L.trim, 0, { sz: 1.04 })), paint(ell(P("head", 0, 0.24, 0.15), [0.03, 0.04, 0.03], L.accent)));
  } else if (L.head === "horns") {
    hair.push(ell(P("head", 0, 0.21, -0.01), [0.148, 0.1, 0.152], L.metal, 0.02), paint(ring(P("head", 0, 0.19, -0.01), 0.15, 0.016, L.metalD, 0, { sz: 1.03 })));
    for (const sx of [1, -1]) {
      hair.push(cone(P("head", sx * 0.13, 0.22, 0), P("head", sx * 0.24, 0.27, 0.02), 0.04, 0.03, L.trim, 0.02));
      hair.push(cone(P("head", sx * 0.24, 0.27, 0.02), P("head", sx * 0.27, 0.4, 0.06), 0.03, 0.006, L.trim, 0.02));
    }
  } else if (L.head === "hood") {
    hair.push(ell(P("head", 0, 0.17, -0.02), [0.165, 0.165, 0.168], L.clothD, 0.03), ell(P("head", 0, 0.11, 0.1), [0.12, 0.13, 0.1], L.clothD, 0.0, { sub: true }), cone(P("head", 0, 0.24, -0.12), P("head", 0, 0.05, -0.24), 0.07, 0.02, L.clothD, 0.04));
    hair.push(paint(ring(P("head", 0, 0.12, 0.1), 0.12, 0.012, L.trim, 0, { sz: 0.6 })));
  } else if (L.head === "hat") {
    hair.push(ring(P("head", 0, 0.22, -0.01), 0.2, 0.03, L.metal, 0.02, { sz: 1 }), cone(P("head", 0, 0.22, -0.01), P("head", 0.04, 0.5, -0.06), 0.15, 0.05, L.metal, 0.04), cone(P("head", 0.04, 0.5, -0.06), P("head", 0.14, 0.6, -0.16), 0.05, 0.01, L.metal, 0.03));
    hair.push(paint(ring(P("head", 0, 0.27, -0.015), 0.135, 0.022, L.trim, 0)), paint(ell(P("head", 0.06, 0.34, 0.1), [0.03, 0.03, 0.04], L.accent)));
    hair.push(cone(P("head", 0.12, 0.18, -0.02), P("head", 0.13, 0.02, -0.04), 0.05, 0.02, L.hair1, 0.03), cone(P("head", -0.12, 0.18, -0.02), P("head", -0.13, 0.02, -0.04), 0.05, 0.02, L.hair1, 0.03));
  }
  if (hair.length) g.push(skin(sculpt(hair, 0.013), ["head"], null));
  if ((L.hair === "swept" && L.head === "none") || L.hair === "braid") {
    const long = L.hair === "braid";
    const tail: Prim[] = [
      cone(P("hairB1", 0, 0.02, 0.02), P("hairB2"), long ? 0.04 : 0.045, long ? 0.036 : 0.04, L.hair1, 0.03),
      cone(P("hairB2"), P("hairB3"), long ? 0.036 : 0.04, 0.03, L.hair1, 0.03),
      cone(P("hairB3"), P("hairB3", 0, long ? -0.12 : -0.06, long ? -0.06 : -0.08), 0.03, 0.006, L.hair1, 0.03),
      ring(P("hairB1", 0, 0.0, 0.01), 0.04, 0.012, L.trim, 0.005, { sz: 1 }),
    ];
    if (long) for (const k of [0.3, 0.6]) tail.push(paint(ring(P("hairB2", 0, -0.066 * k * 2, -0.088 * k * 2), 0.04, 0.008, L.hair2, 0)));
    g.push(skin(sculpt(tail, 0.012), ["head", "hairB1", "hairB2", "hairB3"], null, 6));
  }
  if (L.head === "none" || L.hair === "braid") {
    const lock: Prim[] = [cone(P("hairSL1", 0, 0.03, 0), P("hairSL2"), 0.03, 0.024, L.hair1, 0.02), cone(P("hairSL2"), P("hairSL2", 0, -0.06, 0.01), 0.024, 0.005, L.hair1, 0.02)];
    sculptBoth(g, lock, ["head", "hairSL1", "hairSL2"], 0.011);
  }

  // ---- ombros
  const pad: Prim[] = [];
  if (plateLike) {
    // ombreira em lâminas que abraçam o ombro e descem pelo braço (não um disco solto)
    const big = L.armor === "holy" ? 1.1 : 1;
    pad.push(
      ell(P("padL", 0.02, 0.0, 0), [0.11 * big, 0.085 * big, 0.12 * big], L.metal, 0.02),
      ell(P("padL", 0.06, -0.05, 0), [0.1 * big, 0.05, 0.115 * big], L.metalD, 0.015),
      ell(P("padL", 0.085, -0.095, 0), [0.088 * big, 0.042, 0.105 * big], L.metal, 0.015),
      paint(ell(P("padL", 0.02, -0.02, 0), [0.125 * big, 0.014, 0.135 * big], L.trim)),
      paint(ell(P("padL", 0.085, -0.125, 0), [0.1 * big, 0.012, 0.115 * big], L.trimD)),
      paint(ell(P("padL", 0.0, 0.06, 0.08), [0.03, 0.03, 0.04], L.accent)),
    );
    if (L.armor === "holy") pad.push(ell(P("padL", -0.01, 0.06, -0.02), [0.07, 0.045, 0.1], L.trim, 0.02), paint(ell(P("padL", -0.01, 0.1, -0.02), [0.04, 0.02, 0.08], L.metal)));
  } else if (L.armor === "leather") {
    pad.push(ell(P("padL", 0.04, 0.0, 0), [0.1, 0.05, 0.11], L.leather, 0.02), paint(ell(P("padL", 0.04, -0.01, 0), [0.11, 0.012, 0.12], L.trim)));
  } else if (L.armor === "robe") {
    pad.push(ell(P("padL", 0.0, 0.0, 0), [0.11, 0.06, 0.12], L.clothD, 0.03), paint(ell(P("padL", 0.02, -0.03, 0), [0.12, 0.012, 0.13], L.trim)));
  } else {
    pad.push(ell(P("padL", 0.02, 0.01, 0), [0.11, 0.06, 0.12], L.cloth, 0.03));
  }
  sculptBoth(g, pad, ["padL"], 0.015);

  // ---- braços
  const arm: Prim[] = [];
  const sleeve = L.armor === "bare" ? L.skin : L.armor === "robe" ? L.cloth : L.armor === "leather" ? L.cloth : L.cloth;
  arm.push(
    ell(P("upperArmL", 0, -0.01), [fem ? 0.06 : 0.075, 0.075, fem ? 0.06 : 0.075], sleeve, 0.03),
    cone(P("upperArmL", 0, -0.02), P("upperArmL2", 0, -0.05), fem ? 0.056 : L.armor === "bare" ? 0.078 : 0.07, fem ? 0.05 : 0.064, sleeve, 0.03),
    cone(P("upperArmL2", 0, -0.04), P("foreArmL", 0, 0.02), fem ? 0.05 : 0.062, fem ? 0.044 : 0.056, L.armor === "robe" ? L.cloth : sleeve, 0.03),
  );
  if (L.armor === "robe") {
    // manga larga que abre no antebraço
    arm.push(cone(P("foreArmL", 0, 0.0), P("foreArmL2", 0, -0.08), 0.06, 0.11, L.cloth, 0.03), paint(ring(P("foreArmL2", 0, -0.06), 0.105, 0.016, L.trim)), ell(P("handL", 0, -0.0), [0.045, 0.04, 0.045], L.skin, 0.02));
  } else {
    if (plateLike) arm.push(ell(P("foreArmL", 0, 0.0, -0.01), [0.065, 0.06, 0.07], L.metal, 0.02), cone(P("foreArmL", 0, 0.03, -0.055), P("foreArmL", 0, -0.04, -0.075), 0.03, 0.008, L.metalD, 0.01));
    arm.push(cone(P("foreArmL", 0, -0.03), P("foreArmL2", 0, -0.02), fem ? 0.046 : 0.058, fem ? 0.05 : 0.064, L.armor === "bare" ? L.skin : L.leather, 0.03));
    const bracer = plateLike ? L.metal : L.leather;
    arm.push(cone(P("foreArmL2", 0, 0.03), P("handL", 0, 0.03), fem ? 0.052 : 0.064, fem ? 0.058 : 0.076, bracer, 0.02), paint(ring(P("foreArmL2", 0, 0.02), fem ? 0.06 : 0.075, 0.014, L.trim)), paint(ring(P("handL", 0, 0.035), fem ? 0.068 : 0.09, 0.012, L.trimD)));
    if (L.armor === "bare") arm.push(paint(ring(P("upperArmL2", 0, -0.02), 0.075, 0.012, "#3a6ad8")));
  }
  sculptBoth(g, arm, ["chest2", "clavicleL", "upperArmL", "upperArmL2", "foreArmL", "foreArmL2", "handL"], 0.016);

  // ---- mãos
  const gl = L.armor === "bare" || L.armor === "robe" ? L.skin : L.leatherD;
  const hk = fem ? 0.85 : 1;
  const hand: Prim[] = [
    ell(P("handL", 0, -0.045, 0.015), [0.045 * hk, 0.055 * hk, 0.06 * hk], gl, 0.02),
    ell(P("fingL1", 0, -0.02, -0.01), [0.03 * hk, 0.028 * hk, 0.038 * hk], gl, 0.012),
    ell(P("fingL2", 0, -0.017, -0.01), [0.027 * hk, 0.025 * hk, 0.034 * hk], gl, 0.012),
    cone(P("idxL1"), P("idxL2"), 0.02 * hk, 0.018 * hk, gl, 0.01),
    cone(P("idxL2"), P("idxL2", 0, -0.03), 0.018 * hk, 0.015 * hk, gl, 0.01),
    cone(P("thumbL"), P("thumbL", 0, -0.035, 0.03), 0.021 * hk, 0.016 * hk, gl, 0.012),
  ];
  sculptBoth(g, hand, ["handL", "idxL1", "idxL2", "fingL1", "fingL2", "thumbL"], 0.011);

  // ---- pernas
  const leg: Prim[] = [];
  const tk = fem ? 0.88 : 1;
  leg.push(cone(P("thighL", 0, 0.01), P("thighL2", 0, -0.02), 0.105 * tk, 0.09 * tk, L.pants, 0.03), cone(P("thighL2", 0, -0.02), P("shinL", 0, 0.03), 0.09 * tk, 0.075 * tk, L.pants, 0.03));
  if (plateLike) {
    leg.push(ell(P("shinL", 0, 0.0, 0.05), [0.068, 0.07, 0.05], L.metal, 0.015), cone(P("shinL", 0, 0.06, 0.08), P("shinL", 0, 0.1, 0.1), 0.03, 0.008, L.trim, 0.01), cone(P("shinL", 0, -0.05), P("shinL2", 0, -0.02), 0.068, 0.072, L.metalD, 0.03));
  } else {
    leg.push(cone(P("shinL", 0, -0.02), P("shinL2", 0, -0.02), 0.07 * tk, 0.062 * tk, L.pants, 0.03));
  }
  const fur = L.armor === "bare";
  leg.push(
    cone(P("shinL2", 0, fem ? 0.1 : 0.02), P("footL", 0, 0.02), 0.085 * tk, 0.08 * tk, L.boot, 0.03),
    ell(P("shinL2", 0, fem ? 0.12 : 0.05, 0), [fur ? 0.115 : 0.1 * tk, fur ? 0.06 : 0.035, fur ? 0.115 : 0.1 * tk], fur ? L.cloth : L.leather, 0.02),
    ell(P("footL", 0, 0.0, 0.05), [0.078 * tk, 0.06, 0.13 * tk], L.boot, 0.03),
    ell(P("toeL", 0, 0.0, 0.03), [0.07 * tk, 0.05, 0.075 * tk], L.boot, 0.03),
    paint(ell(P("footL", 0, -0.05, 0.06), [0.1, 0.016, 0.22], L.leatherD)),
  );
  if (!fur) leg.push(paint(ring(P("shinL2", 0, fem ? 0.12 : 0.05), 0.1 * tk, 0.012, L.trim, 0)));
  sculptBoth(g, leg, ["hips", "thighL", "thighL2", "shinL", "shinL2", "footL", "toeL"], 0.018);

  // ---- panos: tabardo/saiote/robe e capa única presa nos ombros
  const hipY = restHead("hips").y;
  const front = ["hips", "tabardF1", "tabardF2"], back = ["hips", "tabardB1", "tabardB2"];
  if (L.armor === "robe") {
    // robe: painéis largos que abraçam as pernas até o tornozelo
    // saia por baixo (preenche as laterais entre os painéis)
    g.push(skin(sculpt([cone(P("hips", 0, 0.02), P("hips", 0, -0.42), 0.18, 0.25, L.clothD, 0.03, { sz: 0.85 })], 0.022), ["hips", "thighL", "thighR"], null, 3));
    g.push(skin(panelCloth([0, hipY + 0.03, 0.15], 0.42, 0.86, 1, L.cloth, L.trim, null, 1.3, 3, false), front, null, 6));
    g.push(skin(panelCloth([0, hipY + 0.03, -0.15], 0.44, 0.86, -1, L.clothD, L.trim, null, 1.3, 3, false), back, null, 6));
  } else if (L.armor === "bare") {
    g.push(skin(panelCloth([0, hipY - 0.02, 0.16], 0.26, 0.34, 1, L.leather, L.cloth, null, 0.9, 2.5), front, null, 6));
    g.push(skin(panelCloth([0, hipY - 0.02, -0.16], 0.28, 0.34, -1, L.leatherD, L.cloth, null, 0.9, 2.5), back, null, 6));
  } else if (L.armor === "leather") {
    g.push(skin(panelCloth([0, hipY - 0.02, 0.15], 0.2, 0.26, 1, L.leather, L.trim, null, 1.0, 2.5), front, null, 6));
    g.push(skin(panelCloth([0, hipY - 0.02, -0.15], 0.22, 0.26, -1, L.leatherD, L.trim, null, 1.0, 2.5), back, null, 6));
  } else {
    // tabardo com barra e brasão da classe
    g.push(skin(panelCloth([0, hipY - 0.01, 0.165], 0.22, 0.36, 1, L.cloth, L.trim, L.armor === "holy" ? L.accent : L.trim, 0.9, 2.5), front, null, 6));
    g.push(skin(panelCloth([0, hipY - 0.01, -0.165], 0.24, 0.36, -1, L.clothD, L.trim, null, 0.9, 2.5), back, null, 6));
  }
  if (L.cape) {
    // gola enrolada atrás do pescoço + fivelas na frente dos ombros: a capa "nasce" ali
    const c1 = restHead("cape1");
    const collar: Prim[] = [
      ell(P("chest2", 0, 0.12, -0.1), [0.2, 0.055, 0.075], L.cape[0], 0.04),
      ell(P("chest2", 0.13, 0.11, 0.02), [0.05, 0.05, 0.11], L.cape[0], 0.03),
      ell(P("chest2", -0.13, 0.11, 0.02), [0.05, 0.05, 0.11], L.cape[0], 0.03),
      ell(P("chest2", 0.12, 0.1, 0.12), [0.03, 0.03, 0.025], L.trim, 0.01),
      ell(P("chest2", -0.12, 0.1, 0.12), [0.03, 0.03, 0.025], L.trim, 0.01),
    ];
    g.push(skin(sculpt(collar, 0.014), ["chest2", "neck"], null));
    const hood = L.head === "hood";
    const len = hood ? 0.62 : L.armor === "holy" ? 0.82 : 0.76;
    const capeBones = ["chest2", "cape1", "cape2", "cape3", "cape4", "cape5", "scarf1", "scarf2", "scarf3", "scarf4", "scarf5"];
    g.push(skin(capeCloth([0, c1.y + 0.04, c1.z - 0.01], hood ? 0.4 : 0.46, len, L.cape[0], L.cape[1], hood), capeBones, null, 6));
  }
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
export const CLASS_BODIES = Object.fromEntries(
  (Object.keys(HERO_LOOKS) as WeaponId[]).map((k) => [k, () => buildHero(HERO_LOOKS[k])]),
) as Record<WeaponId, BodyDef>;
export const WARRIOR_PARTS: BodyDef = CLASS_BODIES.sword;
export const DUMMY_PARTS: BodyDef = buildDummy;

const geometryCache = new Map<string, Map<BodyDef, Geo>>();
function bodyGeometry(def: BodyDef, profile: Profile = "hero") {
  let m = geometryCache.get(profile);
  if (!m) geometryCache.set(profile, (m = new Map()));
  let g = m.get(def);
  if (!g) {
    CUR = REST_BY[profile];
    g = def();
    CUR = REST;
    m.set(def, g);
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
  const gold = "#f2bd3e";
  const leatherD = "#4a2d18";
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
  profile?: Profile;
  face?: boolean;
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
  face: Face | null = null;
  profile: Profile = "hero";
  private bodyDef: BodyDef;

  constructor(opts: RigOptions) {
    this.bodyDef = opts.parts;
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
    if (opts.profile && opts.profile !== "hero") this.setProfile(opts.profile);
  }

  // troca o corpo (outra classe) mantendo esqueleto, pose e materiais
  setBody(def: BodyDef) {
    this.bodyDef = def;
    this.mesh.geometry = bodyGeometry(def, this.profile);
  }

  // troca as proporções (herói ↔ chibi): reposiciona os ossos em repouso, refaz o bind
  // da pele e aplica a escala de cabeça/mãos/pés; a pose atual é preservada
  setProfile(p: Profile) {
    if (p === this.profile && this.mesh.geometry === bodyGeometry(this.bodyDef, p)) return;
    this.profile = p;
    const saved = this.boneList.map((b) => b.quaternion.clone());
    // refaz o bind no mesmo espaço do bind original (grupo na origem)
    const g = this.group;
    const gp = g.position.clone(), gq = g.quaternion.clone(), gs = g.scale.clone();
    g.position.set(0, 0, 0);
    g.quaternion.identity();
    g.scale.set(1, 1, 1);
    const defs = defsFor(p);
    defs.forEach(([, , off], i) => {
      const b = this.boneList[i];
      b.position.set(...off);
      b.quaternion.identity();
      b.scale.setScalar(1);
    });
    g.updateMatrixWorld(true);
    this.mesh.skeleton.calculateInverses();
    g.position.copy(gp);
    g.quaternion.copy(gq);
    g.scale.copy(gs);
    this.boneList.forEach((b, i) => b.quaternion.copy(saved[i]));
    for (const [name, k] of Object.entries(PROFILES[p].scale)) this.bones[name]?.scale.setScalar(k);
    this.mesh.geometry = bodyGeometry(this.bodyDef, p);
    g.updateMatrixWorld(true);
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
    if (src.profile !== this.profile) this.setProfile(src.profile);
    if (this.mesh.geometry !== src.mesh.geometry) this.mesh.geometry = src.mesh.geometry;
    this.group.position.copy(src.group.position);
    this.group.quaternion.copy(src.group.quaternion);
    for (let i = 0; i < this.boneList.length; i++) {
      this.boneList[i].position.copy(src.boneList[i].position);
      this.boneList[i].quaternion.copy(src.boneList[i].quaternion);
      this.boneList[i].scale.copy(src.boneList[i].scale);
    }
  }
}
