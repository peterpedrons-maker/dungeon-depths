import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toonGradient } from "./materials";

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

function orientY(g: Geo, a: THREE.Vector3, b: THREE.Vector3) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

// tubo afinado com pontas arredondadas indo de a até b (raio r0 em a, r1 em b)
function capsule(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, radial = 9, sx = 1, sz = 1): Geo {
  const L = a.distanceTo(b);
  const pts: THREE.Vector2[] = [];
  const capSeg = 4;
  for (let i = 0; i <= capSeg; i++) {
    const t = -Math.PI / 2 + (i / capSeg) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.cos(t) * r0, Math.sin(t) * r0));
  }
  const mid = 4;
  for (let i = 1; i < mid; i++) {
    const t = i / mid;
    pts.push(new THREE.Vector2(r0 + (r1 - r0) * t, L * t));
  }
  for (let i = 0; i <= capSeg; i++) {
    const t = (i / capSeg) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, Math.cos(t) * r1), L + Math.sin(t) * r1));
  }
  pts[0].x = 1e-4;
  const g = new THREE.LatheGeometry(pts, radial);
  g.scale(sx, 1, sz);
  return orientY(clean(g), a, b);
}

// sólido de revolução em torno do eixo vertical: perfil [raio, altura], com seção elíptica
function lathe(profile: [number, number][], cx: number, cz: number, sx = 1, sz = 1, radial = 14, phiStart = 0, phiLen = Math.PI * 2): Geo {
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)),
    radial,
    phiStart,
    phiLen,
  );
  g.scale(sx, 1, sz);
  g.translate(cx, 0, cz);
  return clean(g);
}

function ellipsoid(c: V3, r: V3, seg = 10, rot?: V3): Geo {
  const g = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.75)));
  g.scale(r[0], r[1], r[2]);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  g.translate(...c);
  return clean(g);
}

// casca (parte de esfera) — ombreiras, elmo
function shell(c: V3, r: V3, thetaLen: number, rot?: V3, seg = 12): Geo {
  const g = new THREE.SphereGeometry(1, seg, 8, 0, Math.PI * 2, 0, thetaLen);
  g.scale(r[0], r[1], r[2]);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  g.translate(...c);
  return clean(g);
}

// pano: tira subdividida pendurada a partir de `top`, curvada em volta do corpo
function cloth(top: V3, width: number, length: number, curve: number, dirZ: number, wSeg = 4, lSeg = 10, taper = 1): Geo {
  const g = new THREE.PlaneGeometry(width, length, wSeg, lSeg);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) - length / 2; // 0 no topo, -length embaixo
    const t = -y / length;
    const w = 1 + (taper - 1) * t;
    pos.setXYZ(i, top[0] + x * w, top[1] + y, top[2] + dirZ * (-curve * (x * x) * 4 + 0.02 * t));
  }
  return clean(g);
}

function V(b: string, dx = 0, dy = 0, dz = 0) {
  return restHead(b).add(new THREE.Vector3(dx, dy, dz));
}

function mirrorX(g: Geo): Geo {
  const m = g.clone();
  m.scale(-1, 1, 1);
  // escala negativa inverte a ordem dos triângulos: corrige a face
  const pos = m.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 3) {
    const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
    pos.setXYZ(i, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
    pos.setXYZ(i + 2, ax, ay, az);
  }
  m.computeVertexNormals();
  return m;
}

const LR = (s: string, side: "L" | "R") => s.replace(/L$/, side);

// peça dos dois lados: construída no lado esquerdo (+X) e espelhada, trocando os ossos
function both(out: Geo[], make: () => Geo, bones: string[], color: string, sharp?: number) {
  out.push(skin(make(), bones, color, sharp));
  out.push(skin(mirrorX(make()), bones.map((b) => LR(b, "R")), color, sharp));
}

const W = {
  skin: "#eab48e",
  skinD: "#c98a66",
  steel: "#c2ceda",
  steelD: "#6f7e92",
  blue: "#2f5cb0",
  blueD: "#1f3f7c",
  leather: "#7b4a2a",
  leatherD: "#4a2d18",
  red: "#cc2f3a",
  redD: "#8a1c26",
  pants: "#414258",
  gold: "#e9b843",
  eye: "#120e18",
};

function buildWarrior(): Geo {
  const g: Geo[] = [];
  const torso = ["hips", "spine", "chest"];
  // tronco: túnica azul (abdômen) e peitoral de aço por cima, torneados
  g.push(skin(lathe([[0.0, 0.93], [0.15, 0.95], [0.165, 1.02], [0.16, 1.12], [0.17, 1.2], [0.0, 1.21]], 0, 0, 1, 0.72), torso, W.blue));
  g.push(
    skin(
      lathe([[0.0, 1.15], [0.175, 1.16], [0.205, 1.25], [0.22, 1.36], [0.2, 1.45], [0.13, 1.5], [0.0, 1.51]], 0, 0.005, 1, 0.74, 16),
      ["spine", "chest", "neck"],
      W.steel,
    ),
  );
  // gola/placa do peito e brasão
  g.push(skin(ellipsoid([0, 1.33, 0.155], [0.07, 0.07, 0.02], 8), ["chest"], W.gold));
  g.push(skin(capsule(V("chest", -0.17, 0.04, 0.13), V("chest", 0.17, 0.04, 0.13), 0.022, 0.022, 6), ["chest"], W.steelD));
  // cinto + saia curta da túnica
  g.push(skin(lathe([[0.168, 1.0], [0.175, 1.03], [0.175, 1.07], [0.168, 1.09]], 0, 0, 1, 0.74), ["hips", "spine"], W.leather));
  g.push(skin(ellipsoid([0, 1.045, 0.13], [0.045, 0.035, 0.015], 8), ["hips"], W.gold));
  g.push(skin(lathe([[0.168, 1.0], [0.19, 0.93], [0.21, 0.84], [0.0, 0.84]], 0, 0, 1, 0.78), ["hips"], W.blueD));
  // tabardo (frente e trás) com ossos próprios
  g.push(skin(cloth([0, 0.95, 0.15], 0.22, 0.36, 0.25, 1, 3, 8, 0.85), ["hips", "tabardF1", "tabardF2"], W.blue, 6));
  g.push(skin(cloth([0, 0.95, -0.15], 0.24, 0.36, 0.25, -1, 3, 8, 0.85), ["hips", "tabardB1", "tabardB2"], W.blueD, 6));

  // pescoço e cabeça
  g.push(skin(capsule(V("neck", 0, -0.02), V("neck", 0, 0.08), 0.06, 0.055, 8), ["chest", "neck", "head"], W.skin));
  g.push(skin(ellipsoid([0, restHead("head").y + 0.12, 0.02], [0.115, 0.13, 0.12], 12), ["head"], W.skin));
  // elmo: casca arredondada com abertura no rosto, crista e penacho
  const hy = restHead("head").y;
  g.push(skin(shell([0, hy + 0.11, -0.005], [0.145, 0.165, 0.15], Math.PI * 0.58, undefined, 14), ["head"], W.steel));
  g.push(skin(shell([0, hy + 0.09, -0.02], [0.148, 0.15, 0.14], Math.PI * 0.62, [-Math.PI * 0.55, 0, 0], 12), ["head"], W.steel));
  g.push(skin(capsule(new THREE.Vector3(0, hy + 0.02, 0.13), new THREE.Vector3(0, hy + 0.17, 0.14), 0.018, 0.016, 6), ["head"], W.steelD));
  g.push(skin(capsule(new THREE.Vector3(0.015, hy + 0.125, 0.125), new THREE.Vector3(0.085, hy + 0.12, 0.1), 0.012, 0.01, 5), ["head"], W.eye));
  g.push(skin(capsule(new THREE.Vector3(-0.015, hy + 0.125, 0.125), new THREE.Vector3(-0.085, hy + 0.12, 0.1), 0.012, 0.01, 5), ["head"], W.eye));
  g.push(skin(capsule(new THREE.Vector3(0, hy + 0.27, 0.1), new THREE.Vector3(0, hy + 0.3, -0.06), 0.022, 0.03, 6), ["head"], W.steelD));
  g.push(skin(capsule(V("plume1", 0, 0.02, 0.06), V("plume2", 0, -0.04, -0.12), 0.045, 0.02, 7, 0.55, 1), ["head", "plume1", "plume2"], W.red, 6));
  g.push(skin(capsule(V("plume1", 0, 0.05, 0.02), V("plume2", 0, 0.0, -0.06), 0.03, 0.015, 6, 0.5, 1), ["head", "plume1", "plume2"], W.redD, 6));

  // braços (feitos do lado esquerdo e espelhados)
  both(g, () => shell(V("upperArmL", 0.01, 0.0, 0).toArray() as V3, [0.12, 0.1, 0.12], Math.PI * 0.55, [0, 0, -0.35], 12), ["clavicleL", "upperArmL"], W.steel);
  both(g, () => shell(V("upperArmL", 0.035, -0.04, 0).toArray() as V3, [0.1, 0.08, 0.11], Math.PI * 0.5, [0, 0, -0.6], 10), ["clavicleL", "upperArmL"], W.steelD);
  both(g, () => capsule(V("upperArmL", 0, -0.02), V("foreArmL", 0, 0.01), 0.062, 0.052), ["chest", "upperArmL", "foreArmL"], W.blue);
  both(g, () => capsule(V("foreArmL", 0, 0.0), V("handL", 0, 0.02), 0.052, 0.046), ["upperArmL", "foreArmL", "handL"], W.steelD);
  both(g, () => lathe([[0.05, -0.06], [0.072, -0.03], [0.07, 0.0], [0.05, 0.01]], 0, 0).translate(...(V("handL", 0, 0.08).toArray() as V3)), ["foreArmL", "handL"], W.leather);
  both(g, () => ellipsoid(V("handL", 0, -0.055, 0.01).toArray() as V3, [0.05, 0.065, 0.055], 9), ["handL"], W.leatherD);
  both(g, () => capsule(V("handL", 0, -0.03, 0.04), V("handL", 0, -0.07, 0.07), 0.018, 0.016, 6), ["handL"], W.leatherD);

  // pernas
  both(g, () => capsule(V("thighL", 0, 0.03), V("shinL", 0, 0.02), 0.088, 0.066, 10), ["hips", "thighL", "shinL"], W.pants);
  both(g, () => ellipsoid(V("shinL", 0, 0.0, 0.05).toArray() as V3, [0.06, 0.06, 0.04], 8), ["thighL", "shinL"], W.steel);
  both(g, () => capsule(V("shinL", 0, -0.02), V("footL", 0, 0.03), 0.065, 0.052, 9), ["thighL", "shinL", "footL"], W.leather);
  both(g, () => lathe([[0.07, -0.05], [0.082, 0.0], [0.07, 0.02]], 0, 0, 1, 1.05).translate(...(V("shinL", 0, -0.13).toArray() as V3)), ["shinL"], W.leatherD);
  both(g, () => ellipsoid(V("footL", 0, -0.02, 0.04).toArray() as V3, [0.06, 0.05, 0.11], 9), ["shinL", "footL", "toeL"], W.leatherD);
  both(g, () => ellipsoid(V("toeL", 0, -0.035, 0.035).toArray() as V3, [0.055, 0.035, 0.06], 8), ["footL", "toeL"], W.leatherD);

  // capa: tecido com 5 ossos em cadeia
  g.push(skin(cloth([0, restHead("cape1").y + 0.02, -0.17], 0.36, 0.86, 0.35, -1, 6, 14, 1.25), ["chest", "cape1", "cape2", "cape3", "cape4", "cape5"], W.red, 6));
  g.push(skin(capsule(V("cape1", -0.17, 0.02, 0.03), V("cape1", 0.17, 0.02, 0.03), 0.03, 0.03, 6), ["chest"], W.gold));
  return mergeGeometries(g)!;
}

const S = {
  sack: "#cfab7c",
  sackD: "#a9844f",
  straw: "#e1bf6e",
  wood: "#7d5130",
  rope: "#5e3f22",
  target: "#c83a3a",
  white: "#efe6d2",
  pot: "#5f6672",
};

function buildDummy(): Geo {
  const g: Geo[] = [];
  g.push(skin(lathe([[0.0, 0.85], [0.16, 0.88], [0.19, 1.0], [0.19, 1.15], [0.22, 1.3], [0.2, 1.42], [0.11, 1.5], [0.0, 1.51]], 0, 0, 1, 0.82, 14), ["hips", "spine", "chest"], S.sack));
  g.push(skin(lathe([[0.2, 1.06], [0.205, 1.09], [0.2, 1.12]], 0, 0, 1, 0.84), ["spine"], S.rope));
  g.push(skin(lathe([[0.215, 1.38], [0.22, 1.41], [0.205, 1.44]], 0, 0, 1, 0.84), ["chest"], S.rope));
  g.push(skin(ellipsoid([0, 1.28, 0.175], [0.09, 0.09, 0.02], 10), ["chest"], S.white));
  g.push(skin(ellipsoid([0, 1.28, 0.188], [0.05, 0.05, 0.015], 10), ["chest"], S.target));
  g.push(skin(capsule(V("neck", 0, -0.03), V("neck", 0, 0.07), 0.05, 0.05, 7), ["chest", "neck", "head"], S.sackD));
  const hy = restHead("head").y;
  g.push(skin(ellipsoid([0, hy + 0.13, 0], [0.13, 0.14, 0.13], 12), ["head"], S.sack));
  g.push(skin(capsule(new THREE.Vector3(0.025, hy + 0.15, 0.12), new THREE.Vector3(0.075, hy + 0.15, 0.11), 0.012, 0.012, 5), ["head"], S.rope));
  g.push(skin(capsule(new THREE.Vector3(-0.025, hy + 0.15, 0.12), new THREE.Vector3(-0.075, hy + 0.15, 0.11), 0.012, 0.012, 5), ["head"], S.rope));
  g.push(skin(capsule(new THREE.Vector3(-0.05, hy + 0.06, 0.125), new THREE.Vector3(0.05, hy + 0.07, 0.125), 0.01, 0.01, 5), ["head"], S.rope));
  g.push(skin(lathe([[0.0, 0.3], [0.17, 0.25], [0.15, 0.21], [0.16, 0.19], [0.0, 0.2]], 0, 0, 1, 1, 12).translate(0, hy, 0), ["head"], S.pot));
  both(g, () => ellipsoid(V("upperArmL", 0, -0.01).toArray() as V3, [0.08, 0.07, 0.08], 8), ["chest", "upperArmL"], S.sackD);
  both(g, () => capsule(V("upperArmL", 0, -0.03), V("foreArmL"), 0.032, 0.03, 7), ["upperArmL", "foreArmL"], S.wood);
  both(g, () => capsule(V("foreArmL"), V("handL", 0, 0.01), 0.03, 0.028, 7), ["upperArmL", "foreArmL", "handL"], S.wood);
  both(g, () => ellipsoid(V("handL", 0, -0.05).toArray() as V3, [0.055, 0.06, 0.055], 8), ["handL"], S.straw);
  both(g, () => capsule(V("thighL", 0, 0.03), V("shinL", 0, 0.01), 0.08, 0.065, 9), ["hips", "thighL", "shinL"], S.straw);
  both(g, () => capsule(V("shinL", 0, -0.01), V("footL", 0, 0.03), 0.065, 0.055, 9), ["thighL", "shinL", "footL"], S.sackD);
  both(g, () => lathe([[0.068, -0.02], [0.072, 0.0], [0.068, 0.02]], 0, 0).translate(...(V("shinL").toArray() as V3)), ["shinL"], S.rope);
  both(g, () => ellipsoid(V("footL", 0, -0.02, 0.05).toArray() as V3, [0.055, 0.045, 0.1], 8), ["footL", "toeL"], S.wood);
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
