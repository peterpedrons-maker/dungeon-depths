import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Modelos de cenário em low-poly facetado (faces chapadas + cor por vértice). Com o cel shading
// e o contorno do render, isso vira pixel art nítida — bem melhor que as bolhas esculpidas.

type V3 = [number, number, number];
export interface PieceOpts {
  p?: V3; // posição
  r?: V3; // rotação (euler)
  s?: V3 | number; // escala
  jitter?: number; // deformação dos vértices (formas orgânicas)
  seed?: number;
  top?: string; // cor no topo da peça (gradiente vertical)
  vary?: number; // variação de tom por face
  moss?: string; // cor nas faces voltadas pra cima
}

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// hash de posição: vértices repetidos (geometria sem índice) se deformam igual, sem rachar a malha
function hash3(x: number, y: number, z: number, seed: number) {
  const k = Math.round(x * 1000) * 73856093 ^ Math.round(y * 1000) * 19349663 ^ Math.round(z * 1000) * 83492791 ^ seed * 2654435761;
  const r = rng(k);
  return [r() - 0.5, r() - 0.5, r() - 0.5];
}

const tmpC = new THREE.Color();
const tmpC2 = new THREE.Color();

export function piece(src: THREE.BufferGeometry, color: string, o: PieceOpts = {}): THREE.BufferGeometry {
  let g = src.index ? src.toNonIndexed() : src.clone();
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const pos = g.attributes.position as THREE.BufferAttribute;
  const seed = o.seed ?? 1;
  if (o.jitter) {
    for (let i = 0; i < pos.count; i++) {
      const [a, b, c] = hash3(pos.getX(i), pos.getY(i), pos.getZ(i), seed);
      pos.setXYZ(i, pos.getX(i) + a * o.jitter, pos.getY(i) + b * o.jitter, pos.getZ(i) + c * o.jitter);
    }
  }
  const s = o.s === undefined ? [1, 1, 1] : typeof o.s === "number" ? [o.s, o.s, o.s] : o.s;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(o.p ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r ?? [0, 0, 0]))),
    new THREE.Vector3(s[0], s[1], s[2]),
  );
  // gradiente vertical medido antes de posicionar (em coordenadas da própria peça)
  g.computeBoundingBox();
  const bb = g.boundingBox!;
  const ys = Array.from({ length: pos.count }, (_, i) => (pos.getY(i) - bb.min.y) / Math.max(1e-4, bb.max.y - bb.min.y));
  g.applyMatrix4(m);
  g.computeVertexNormals();
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const base = new THREE.Color(color);
  const top = o.top ? new THREE.Color(o.top) : null;
  const moss = o.moss ? new THREE.Color(o.moss) : null;
  const r = rng(seed * 7 + 3);
  const vary = o.vary ?? 0.08;
  for (let f = 0; f < pos.count; f += 3) {
    const k = 1 - vary / 2 + r() * vary;
    const mossy = moss && nrm.getY(f) > 0.55 && r() < 0.8;
    for (let v = f; v < f + 3; v++) {
      tmpC.copy(base);
      if (top) tmpC.lerp(tmpC2.copy(top), ys[v]);
      if (mossy) tmpC.lerp(moss!, 0.65);
      tmpC.multiplyScalar(k);
      col[v * 3] = tmpC.r;
      col[v * 3 + 1] = tmpC.g;
      col[v * 3 + 2] = tmpC.b;
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

export const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts, false)!;

const ico = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d);
const cyl = (rt: number, rb: number, h: number, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg, 1);

// ------------------------------------------------------------------ árvores
export function oakGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts = [
    piece(cyl(0.17, 0.27, 1.8, 7), "#5e4129", { p: [0, 0.9, 0], top: "#7a5636", jitter: 0.04, seed }),
    piece(cyl(0.3, 0.44, 0.26, 7), "#5a3e27", { p: [0, 0.1, 0], jitter: 0.05, seed: seed + 1 }),
    piece(cyl(0.05, 0.1, 0.9, 5), "#6a4a2e", { p: [0.32, 1.65, 0.05], r: [0, 0, -0.85], seed: seed + 2 }),
    piece(cyl(0.05, 0.09, 0.8, 5), "#6a4a2e", { p: [-0.28, 1.7, -0.1], r: [0.2, 0, 0.8], seed: seed + 3 }),
  ];
  const puffs: [V3, number][] = [
    [[0, 2.55, 0], 1.2],
    [[0.85, 2.25, 0.35], 0.85],
    [[-0.85, 2.35, -0.2], 0.9],
    [[0.15, 3.2, -0.15], 0.82],
    [[-0.25, 2.15, 0.8], 0.75],
    [[0.35, 2.25, -0.85], 0.78],
  ];
  puffs.forEach(([c, rad], i) => {
    const k = 0.9 + r() * 0.2;
    parts.push(piece(ico(rad * k, 1), "#3b6a2e", { p: [c[0] + (r() - 0.5) * 0.2, c[1], c[2] + (r() - 0.5) * 0.2], top: "#7cb24a", jitter: rad * 0.22, seed: seed * 11 + i, vary: 0.12 }));
  });
  return merge(parts);
}

export function pineGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts = [piece(cyl(0.1, 0.18, 1.3, 6), "#4e3422", { p: [0, 0.65, 0], top: "#634430", seed })];
  const tiers: [number, number, number][] = [
    [1.35, 1.5, 0.85],
    [1.08, 1.3, 1.6],
    [0.82, 1.15, 2.28],
    [0.52, 1.0, 2.9],
  ];
  tiers.forEach(([rad, h, y], i) => {
    parts.push(
      piece(new THREE.ConeGeometry(rad, h, 8, 1), "#1f4a36", {
        p: [(r() - 0.5) * 0.08, y + h / 2, (r() - 0.5) * 0.08],
        r: [0, r() * 6.28, 0],
        top: "#4f8f58",
        jitter: 0.12,
        seed: seed * 13 + i,
        vary: 0.12,
      }),
    );
  });
  return merge(parts);
}

export function birchGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts = [piece(cyl(0.09, 0.14, 2.6, 6), "#d8d2c4", { p: [0, 1.3, 0], top: "#ece8dc", jitter: 0.03, seed })];
  for (let i = 0; i < 6; i++) {
    const y = 0.3 + i * 0.38 + r() * 0.1;
    parts.push(piece(new THREE.BoxGeometry(0.1, 0.04, 0.05), "#3a3430", { p: [Math.cos(i * 2.1) * 0.1, y, Math.sin(i * 2.1) * 0.1], r: [0, i * 2.1, 0], seed: seed + i }));
  }
  const puffs: [V3, number][] = [
    [[0, 2.8, 0], 0.75],
    [[0.45, 2.45, 0.2], 0.55],
    [[-0.4, 2.55, -0.15], 0.58],
    [[0.05, 3.35, 0.05], 0.5],
  ];
  puffs.forEach(([c, rad], i) => parts.push(piece(ico(rad, 1), "#5e9a3c", { p: c, top: "#c4e070", jitter: rad * 0.2, seed: seed * 17 + i, vary: 0.12 })));
  return merge(parts);
}

export function bushGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const puffs: [V3, number][] = [
    [[0, 0.32, 0], 0.48],
    [[0.42, 0.26, 0.15], 0.36],
    [[-0.38, 0.27, -0.1], 0.38],
    [[0.05, 0.25, 0.4], 0.32],
  ];
  puffs.forEach(([c, rad], i) => parts.push(piece(ico(rad, 1), "#3a6e30", { p: c, top: "#7cb84c", jitter: rad * 0.25, seed: seed * 5 + i, vary: 0.14 })));
  const fl = ["#f2f0f0", "#f6c8e0", "#ffd85a"][seed % 3];
  for (let i = 0; i < 6; i++) {
    const a = r() * 6.28;
    const rr = 0.3 + r() * 0.2;
    parts.push(piece(ico(0.06, 0), fl, { p: [Math.cos(a) * rr, 0.45 + r() * 0.2, Math.sin(a) * rr], seed: i }));
  }
  return merge(parts);
}

export function rockGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts = [
    piece(ico(0.62, 1), "#6c6e7a", { p: [0, 0.3, 0], s: [1.15, 0.72, 0.95], top: "#a8aab4", jitter: 0.24, seed, moss: "#6c8c44", vary: 0.14 }),
  ];
  if (r() < 0.7) parts.push(piece(ico(0.32, 1), "#6c6e7a", { p: [0.6, 0.14, 0.3], s: [1, 0.7, 1], top: "#a8aab4", jitter: 0.12, seed: seed + 9, moss: "#6c8c44", vary: 0.14 }));
  return merge(parts);
}

export function tuftGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.28 + r();
    parts.push(
      piece(new THREE.ConeGeometry(0.04, 0.32 + r() * 0.18, 3), "#3e6e2e", {
        p: [Math.cos(a) * 0.07, 0.16, Math.sin(a) * 0.07],
        r: [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45],
        top: "#9ccc5c",
        seed: seed + i,
        vary: 0.1,
      }),
    );
  }
  return merge(parts);
}

export function flowerGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const cols = ["#f4f2ee", "#ffd65a", "#f49ac2", "#9ab8ff", "#ff7a5a"];
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const x = (r() - 0.5) * 0.5, z = (r() - 0.5) * 0.5, h = 0.14 + r() * 0.12;
    parts.push(piece(cyl(0.012, 0.012, h, 3), "#4a7a34", { p: [x, h / 2, z], seed: i }));
    parts.push(piece(ico(0.055, 0), cols[(seed + i) % cols.length], { p: [x, h + 0.02, z], s: [1, 0.6, 1], seed: i }));
  }
  return merge(parts);
}

export function wheatGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const x = (r() - 0.5) * 0.32, z = (r() - 0.5) * 0.32, h = 0.4 + r() * 0.2;
    const lean: V3 = [(r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25];
    parts.push(piece(new THREE.BoxGeometry(0.03, h, 0.03), "#a8843a", { p: [x, h / 2, z], r: lean, top: "#d8b45a", seed: seed + i }));
    parts.push(piece(new THREE.OctahedronGeometry(0.05, 0), "#e8c868", { p: [x + lean[2] * -h * 0.5, h + 0.06, z + lean[0] * h * 0.5], s: [0.9, 2.4, 0.9], r: lean, seed: i, vary: 0.15 }));
  }
  return merge(parts);
}

export function mushroomGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const x = (r() - 0.5) * 0.4, z = (r() - 0.5) * 0.4, s = 0.6 + r() * 0.6;
    parts.push(piece(cyl(0.035, 0.045, 0.14, 5), "#efe6d2", { p: [x, 0.07 * s, z], s, seed: i }));
    parts.push(piece(new THREE.SphereGeometry(0.11, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), "#c83a2e", { p: [x, 0.13 * s, z], s, top: "#e85a3e", seed: i }));
    parts.push(piece(ico(0.022, 0), "#fff4e4", { p: [x + 0.04 * s, 0.2 * s, z], seed: i }));
  }
  return merge(parts);
}

export function stumpGeo(seed: number): THREE.BufferGeometry {
  return merge([
    piece(cyl(0.3, 0.38, 0.45, 8), "#5e4129", { p: [0, 0.22, 0], top: "#6e4c30", jitter: 0.04, seed }),
    piece(cyl(0.27, 0.27, 0.02, 8), "#c8a06a", { p: [0, 0.455, 0], seed }),
    piece(cyl(0.14, 0.14, 0.025, 8), "#a87e4e", { p: [0, 0.46, 0], seed }),
  ]);
}

export function logGeo(seed: number): THREE.BufferGeometry {
  return merge([
    piece(cyl(0.22, 0.24, 2.2, 8), "#5e4129", { p: [0, 0.22, 0], r: [0, 0, Math.PI / 2], jitter: 0.03, seed, moss: "#6c8c44" }),
    piece(cyl(0.2, 0.2, 0.02, 8), "#c8a06a", { p: [1.11, 0.22, 0], r: [0, 0, Math.PI / 2], seed }),
  ]);
}

export function hayGeo(seed: number): THREE.BufferGeometry {
  return merge([
    piece(cyl(0.55, 0.55, 1.0, 10), "#c8a24a", { p: [0, 0.55, 0], r: [Math.PI / 2, 0, 0], jitter: 0.03, seed, vary: 0.12 }),
    piece(cyl(0.56, 0.56, 0.06, 10), "#8a6a30", { p: [0, 0.55, 0.2], r: [Math.PI / 2, 0, 0], seed }),
    piece(cyl(0.56, 0.56, 0.06, 10), "#8a6a30", { p: [0, 0.55, -0.2], r: [Math.PI / 2, 0, 0], seed }),
  ]);
}

export function scarecrowGeo(): THREE.BufferGeometry {
  return merge([
    piece(new THREE.BoxGeometry(0.1, 2.0, 0.1), "#6e4c30", { p: [0, 1.0, 0] }),
    piece(new THREE.BoxGeometry(1.5, 0.08, 0.08), "#6e4c30", { p: [0, 1.45, 0] }),
    piece(new THREE.BoxGeometry(0.55, 0.62, 0.3), "#a84a3a", { p: [0, 1.32, 0], jitter: 0.03, top: "#c85a46" }),
    piece(new THREE.BoxGeometry(0.42, 0.2, 0.2), "#a84a3a", { p: [0.42, 1.45, 0], r: [0, 0, -0.1] }),
    piece(new THREE.BoxGeometry(0.42, 0.2, 0.2), "#a84a3a", { p: [-0.42, 1.45, 0], r: [0, 0, 0.1] }),
    piece(ico(0.2, 1), "#e8d8a0", { p: [0, 1.82, 0], jitter: 0.03 }),
    piece(new THREE.ConeGeometry(0.42, 0.34, 8), "#d8b45a", { p: [0, 2.03, 0], top: "#ecd078", jitter: 0.03 }),
    piece(cyl(0.42, 0.42, 0.03, 8), "#c89a44", { p: [0, 1.95, 0] }),
    piece(ico(0.06, 0), "#e8c868", { p: [0.68, 1.4, 0.05] }),
    piece(ico(0.06, 0), "#e8c868", { p: [-0.68, 1.4, 0.05] }),
  ]);
}

// ------------------------------------------------------------------ texturas pintadas pixel a pixel
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ruído de valor suave (pra manchas grandes de cor)
function makeNoise(seed: number) {
  const r = rng(seed);
  const P = Array.from({ length: 512 }, () => r());
  const h = (i: number, j: number) => P[(((i * 157) ^ (j * 311)) >>> 0) & 511];
  const sm = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y);
    const fx = sm(x - i), fy = sm(y - j);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

export interface GroundFns {
  nearestRoad: (x: number, z: number) => { d: number; w: number; kind: string };
  water: (x: number, z: number) => { depth: number; bank: number };
  inWheat: (x: number, z: number) => boolean;
  forest: (x: number, z: number) => number; // 0..1
  plaza: (x: number, z: number) => number; // 0..1 (terra batida perto do portão)
}

const PAL = {
  grass: ["#3c6a30", "#477a36", "#54883d", "#62964a", "#72a454"].map(hex),
  forestG: ["#2e5228", "#365e2c", "#3f6a32", "#4a7638", "#55823f"].map(hex),
  dirt: ["#6e5034", "#7e5e3e", "#8f6e48", "#a07e56", "#b08e64"].map(hex),
  soil: ["#5e4430", "#6c5038", "#7a5c40", "#8a6a48"].map(hex),
  sand: ["#a8966a", "#b8a678", "#c8b688"].map(hex),
  bed: ["#2e4a4a", "#355654", "#3c6260"].map(hex),
  pebble: [hex("#8a8690"), hex("#a8a4ae"), hex("#6a6670")],
  flowers: ["#f4f2ee", "#ffd65a", "#f49ac2", "#9ab8ff"].map(hex),
  leaf: ["#8a5a2a", "#a86e30", "#6e4a26"].map(hex),
};
const NOISE = [makeNoise(3), makeNoise(7), makeNoise(11)];

// hash de texel: aleatório estável por posição no mundo (os blocos podem ser pintados em qualquer ordem)
function th(x: number, z: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Pinta as linhas [row0, row1) de um bloco de chão que começa em (x0, z0) e mede `size` metros.
// Texels de ~5 cm, paleta quantizada com pontilhado (dithering).
export function paintGround(d: Uint8ClampedArray, N: number, x0: number, z0: number, size: number, row0: number, row1: number, f: GroundFns) {
  const [n1, n2, n3] = NOISE;
  const tpm = N / size; // texels por metro
  const put = (i: number, c: [number, number, number]) => {
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
    d[i + 3] = 255;
  };
  const pick = (pal: [number, number, number][], v: number, gz: number, gx: number) => {
    const t = Math.max(0, Math.min(0.999, v + BAYER[(gz & 3) * 4 + (gx & 3)] * 0.22));
    return pal[Math.floor(t * pal.length)];
  };
  for (let row = row0; row < row1; row++) {
    const z = z0 + ((row + 0.5) / N) * size;
    const gz = Math.round(z * tpm);
    for (let col = 0; col < N; col++) {
      const x = x0 + ((col + 0.5) / N) * size;
      const gx = Math.round(x * tpm);
      const i = (row * N + col) * 4;
      const q = th(gx, gz);
      const big = n1(x / 7, z / 7) * 0.6 + n2(x / 2.2, z / 2.2) * 0.3 + n3(x / 0.7, z / 0.7) * 0.1;
      const w = f.water(x, z);
      if (w.depth > 0) {
        // leito do rio/lago (a água por cima é uma malha animada)
        put(i, pick(PAL.bed, 0.6 - w.depth * 0.5 + (big - 0.5) * 0.4, gz, gx));
        continue;
      }
      const rd = f.nearestRoad(x, z);
      const edge = rd.w - 0.15 + (n3(x * 1.3, z * 1.3) - 0.5) * (rd.kind === "path" ? 0.4 : 0.7);
      if (rd.d < edge) {
        // estrada de terra: sulcos das rodas, cascalho e o meio mais claro
        let v = 0.45 + (big - 0.5) * 0.6 + (1 - rd.d / edge) * 0.15;
        if (rd.kind !== "path" && Math.abs(rd.d - rd.w * 0.33) < 0.1) v -= 0.25;
        put(i, pick(PAL.dirt, v, gz, gx));
        if (q < 0.025) put(i, PAL.pebble[Math.floor(th(gz, gx) * 3)]);
        continue;
      }
      if (w.bank > 0 && q < w.bank * 1.2) {
        put(i, pick(PAL.sand, 0.5 + (big - 0.5) * 0.8, gz, gx));
        if (q < 0.02) put(i, PAL.pebble[Math.floor(th(gz, gx) * 3)]);
        continue;
      }
      const plaza = f.plaza(x, z);
      if (plaza > 0 && q < plaza * 0.9 + (n3(x * 2, z * 2) - 0.5) * 0.6) {
        put(i, pick(PAL.dirt, 0.5 + (big - 0.5) * 0.7, gz, gx));
        if (th(gz, gx) < 0.02) put(i, PAL.pebble[Math.floor(q * 3)]);
        continue;
      }
      if (f.inWheat(x, z)) {
        // terra arada em fileiras (mesmo espaçamento das plantas)
        const furrow = Math.abs(((z % 0.7) + 0.7) % 0.7 - 0.35) / 0.35;
        put(i, pick(PAL.soil, 0.25 + furrow * 0.55 + (big - 0.5) * 0.3, gz, gx));
        if (q < 0.04) put(i, hex("#c8a858"));
        continue;
      }
      const fe = f.forest(x, z) + (n2(x / 1.6, z / 1.6) - 0.5) * 0.7;
      const pal = fe > 0.5 ? PAL.forestG : PAL.grass;
      let v = big;
      if (rd.d < edge + 0.35) v -= 0.35; // grama pisada na beira do caminho
      put(i, pick(pal, v, gz, gx));
      if (fe > 0.5 && q < 0.006) put(i, PAL.leaf[Math.floor(th(gz, gx) * 3)]);
      else if (q < 0.012) put(i, pal[pal.length - 1]);
      else if (q < 0.0145 && fe < 0.5 && n2(x / 3, z / 3) > 0.55) put(i, PAL.flowers[Math.floor(th(gz, gx) * PAL.flowers.length)]);
    }
  }
}

// água: ondinhas claras e brilhos sobre azul (textura que desliza com o tempo)
export function waterTexture(): THREE.CanvasTexture {
  return pixelCanvas(
    48,
    48,
    (ctx, r) => {
      ctx.fillStyle = "#3a7aa0";
      ctx.fillRect(0, 0, 48, 48);
      for (let k = 0; k < 90; k++) {
        ctx.fillStyle = r() < 0.5 ? "#346e92" : "#4288ae";
        ctx.fillRect(Math.floor(r() * 48), Math.floor(r() * 48), 2 + Math.floor(r() * 4), 1);
      }
      for (let k = 0; k < 18; k++) {
        ctx.fillStyle = "#8ccae6";
        ctx.fillRect(Math.floor(r() * 46), Math.floor(r() * 48), 2 + Math.floor(r() * 3), 1);
      }
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = "#e8f8ff";
        ctx.fillRect(Math.floor(r() * 48), Math.floor(r() * 48), 1, 1);
      }
    },
    21,
  );
}

function pixelCanvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, r: () => number) => void, seed: number) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d")!;
  draw(ctx, rng(seed));
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// pedras de muralha: fiadas desencontradas, argamassa escura, tom por bloco e arranhões
export function stoneTexture(): THREE.CanvasTexture {
  return pixelCanvas(
    64,
    64,
    (ctx, r) => {
      ctx.fillStyle = "#4a4652";
      ctx.fillRect(0, 0, 64, 64);
      const tones = ["#8e8a96", "#9a96a2", "#a6a2ae", "#84808e", "#928ea0"];
      for (let row = 0; row < 4; row++) {
        const y = row * 16;
        let x = row % 2 ? -10 : 0;
        while (x < 64) {
          const w = 14 + Math.floor(r() * 10);
          ctx.fillStyle = tones[Math.floor(r() * tones.length)];
          ctx.fillRect(x + 1, y + 1, w - 1, 14);
          // luz no topo, sombra embaixo
          ctx.fillStyle = "rgba(255,255,255,0.18)";
          ctx.fillRect(x + 1, y + 1, w - 1, 2);
          ctx.fillStyle = "rgba(20,10,40,0.22)";
          ctx.fillRect(x + 1, y + 13, w - 1, 2);
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = r() < 0.5 ? "rgba(30,20,50,0.25)" : "rgba(255,255,255,0.12)";
            ctx.fillRect(x + 2 + Math.floor(r() * (w - 4)), y + 3 + Math.floor(r() * 9), 2, 1);
          }
          // wrap horizontal: o bloco que sai pela direita volta na esquerda
          if (x + w > 64) {
            ctx.fillStyle = tones[Math.floor(r() * tones.length)];
            ctx.fillRect(1, y + 1, x + w - 64 - 1, 14);
          }
          x += w;
        }
      }
    },
    5,
  );
}

// tábuas verticais com faixas de ferro e rebites
export function plankTexture(): THREE.CanvasTexture {
  return pixelCanvas(
    64,
    64,
    (ctx, r) => {
      const tones = ["#6a4a2e", "#74522f", "#5e4128", "#7a5834"];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = tones[i % tones.length];
        ctx.fillRect(i * 8, 0, 8, 64);
        ctx.fillStyle = "#3a2618";
        ctx.fillRect(i * 8, 0, 1, 64);
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = "rgba(40,20,10,0.35)";
          ctx.fillRect(i * 8 + 2 + Math.floor(r() * 4), Math.floor(r() * 60), 1, 4);
        }
      }
      for (const y of [10, 50]) {
        ctx.fillStyle = "#3e3e48";
        ctx.fillRect(0, y, 64, 5);
        ctx.fillStyle = "#6a6a78";
        ctx.fillRect(0, y, 64, 1);
        for (let x = 4; x < 64; x += 8) {
          ctx.fillStyle = "#9a9aa8";
          ctx.fillRect(x, y + 2, 1, 1);
        }
      }
    },
    9,
  );
}

// reboco claro com manchas (moinho)
export function plasterTexture(): THREE.CanvasTexture {
  return pixelCanvas(
    32,
    32,
    (ctx, r) => {
      ctx.fillStyle = "#e6dcc8";
      ctx.fillRect(0, 0, 32, 32);
      for (let k = 0; k < 60; k++) {
        ctx.fillStyle = r() < 0.5 ? "#d8ccb4" : "#f0e8d8";
        ctx.fillRect(Math.floor(r() * 32), Math.floor(r() * 32), 1 + Math.floor(r() * 2), 1);
      }
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = "#a8a0a0";
        const x = Math.floor(r() * 28), y = Math.floor(r() * 28);
        ctx.fillRect(x, y, 4, 3);
        ctx.fillStyle = "#c8c0bc";
        ctx.fillRect(x, y, 4, 1);
      }
    },
    13,
  );
}

// Caixa com UV em metros (a textura repete a cada `tile` metros, contínua entre peças vizinhas)
export function texturedBox(w: number, h: number, dd: number, at: THREE.Vector3, tile: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, dd);
  g.translate(at.x, at.y, at.z);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z / tile, y / tile);
    else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x / tile, z / tile);
    else uv.setXY(i, x / tile, y / tile);
  }
  return g;
}
