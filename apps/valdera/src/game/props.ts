import * as THREE from "three";
import { PIXEL_TEXTURES, applyTexFilter } from "./materials";
import { DETAIL } from "./detail";
import { terrainH } from "../sim/terrain";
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
  tex?: number; // camada de textura de detalhe (DETAIL.*); sem isso, escolhe pela cor
}

// textura de detalhe pela cor da peça (cinza = pedra, verde = folhagem, marrom = madeira...)
const hsl = { h: 0, s: 0, l: 0 };
function texFor(color: string): number {
  new THREE.Color(color).getHSL(hsl);
  const h = hsl.h * 360;
  if (hsl.l > 0.86) return DETAIL.plaster;
  if (hsl.s < 0.16) return DETAIL.stone;
  if (h >= 70 && h <= 170) return DETAIL.foliage;
  if (h >= 15 && h < 48) return hsl.l < 0.5 ? DETAIL.wood : DETAIL.grass;
  if (h >= 48 && h < 70) return DETAIL.grass;
  return DETAIL.cloth;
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
  g.setAttribute("tex", new THREE.BufferAttribute(new Float32Array(pos.count).fill(o.tex ?? texFor(color)), 1));
  return g;
}

export const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts, false)!;

const ico = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d);
const cyl = (rt: number, rb: number, h: number, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg, 1);

// ------------------------------------------------------------------ árvores
// Galho entre dois pontos (cilindro afinando de r0 pra r1)
function limb(a: V3, b: V3, r0: number, r1: number, color: string, seed: number, top?: string) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return piece(cyl(r1, r0, len, 5), color, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [e.x, e.y, e.z], top, jitter: r0 * 0.15, seed, tex: DETAIL.bark });
}

// Cartão de folha: um quadrado com a textura de folhas recortadas (alpha test), virado pra um
// lado qualquer dentro da copa. A normal aponta pra fora do centro do cacho (luz de copa redonda).
function leafCard(cards: THREE.BufferGeometry[], at: V3, center: V3, size: number, r: () => number, dark: THREE.Color, light: THREE.Color, rad: number) {
  const g = new THREE.PlaneGeometry(size, size);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 2.4, r() * Math.PI * 2, (r() - 0.5) * 1.2)));
  g.translate(at[0], at[1], at[2]);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i) - center[0], (pos.getY(i) - center[1]) * 1.2 + rad * 0.25, pos.getZ(i) - center[2]).normalize();
    nrm.setXYZ(i, v.x, v.y, v.z);
    const t = Math.max(0, Math.min(1, (pos.getY(i) - center[1]) / rad * 0.6 + 0.55));
    c.copy(dark).lerp(light, t).multiplyScalar(0.92 + r() * 0.16);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("tex", new THREE.BufferAttribute(new Float32Array(pos.count), 1));
  cards.push(g);
}

// Cacho de folhas: um miolo e uns montinhos em volta, pra silhueta ficar recortada (e não uma bola).
// Com `cards`, o miolo fica menor e escuro e a copa vira cartões de folhas recortadas por cima.
function leafCluster(parts: THREE.BufferGeometry[], c: V3, rad: number, dark: string, light: string, seed: number, cards?: THREE.BufferGeometry[]) {
  const r = rng(seed);
  if (cards) {
    parts.push(piece(ico(rad * 0.72, 1), dark, { p: c, s: [1, 0.78, 1], top: light, jitter: rad * 0.2, seed, vary: 0.14, tex: DETAIL.foliage }));
    const dk = new THREE.Color(dark), lt = new THREE.Color(light);
    const n = 9 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, el = (r() - 0.35) * 1.6;
      const d = rad * (0.45 + r() * 0.35);
      leafCard(cards, [c[0] + Math.cos(a) * Math.cos(el) * d, c[1] + Math.sin(el) * d * 0.8, c[2] + Math.sin(a) * Math.cos(el) * d], c, rad * (1.25 + r() * 0.45), r, dk, lt, rad);
    }
    return;
  }
  parts.push(piece(ico(rad, 1), dark, { p: c, s: [1, 0.8, 1], top: light, jitter: rad * 0.28, seed, vary: 0.14 }));
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + r() * 0.8;
    const rr = rad * (0.75 + r() * 0.3);
    const y = (r() - 0.25) * rad * 0.7;
    const s = rad * (0.42 + r() * 0.2);
    parts.push(piece(ico(s, 0), dark, { p: [c[0] + Math.cos(a) * rr, c[1] + y, c[2] + Math.sin(a) * rr], top: light, jitter: s * 0.3, seed: seed * 3 + i, vary: 0.16 }));
  }
}

export interface TreeGeo {
  wood: THREE.BufferGeometry; // tronco, galhos e miolo da copa
  leaves: THREE.BufferGeometry | null; // cartões de folha recortada
}

export function oakGeo(seed: number): TreeGeo {
  const r = rng(seed);
  const cards: THREE.BufferGeometry[] = [];
  const bark = "#5a3e28", barkT = "#7a5838";
  const H = 1.5 + r() * 0.3;
  const parts = [
    piece(cyl(0.16, 0.26, H, 7), bark, { p: [0, H / 2, 0], top: barkT, jitter: 0.05, seed, tex: DETAIL.bark }),
  ];
  // raízes saindo do chão
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.28 + r();
    parts.push(limb([0, 0.28, 0], [Math.cos(a) * 0.5, -0.02, Math.sin(a) * 0.5], 0.11, 0.04, bark, seed + 20 + i));
  }
  // galhos principais, cada um com um cacho na ponta (com vãos entre eles, mostrando o tronco)
  const nb = 4 + Math.floor(r() * 2);
  // paleta da copa pela centena da semente: verdes, verde-amarelado, dourado, laranja e
  // vermelho de outono — é a mistura de cores que dá vida (como nos MMOs da época)
  const PALS: [string, string][] = [
    ["#2f5a28", "#7cb24a"],
    ["#4e6a22", "#b8cc4e"],
    ["#8a6418", "#eec04a"],
    ["#8e4418", "#ee8e34"],
    ["#2c5530", "#6ea848"],
    ["#7e2c1c", "#dc5e3a"],
  ];
  const [dark, light] = PALS[Math.floor(seed / 100) % PALS.length];
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * 6.28 + r() * 0.7;
    const out = 0.85 + r() * 0.5, up = H + 0.5 + r() * 0.6;
    const y0 = H - 0.3 + r() * 0.3;
    const end: V3 = [Math.cos(a) * out, up, Math.sin(a) * out];
    parts.push(limb([0, y0, 0], end, 0.11, 0.05, bark, seed + 40 + i, barkT));
    // galhinho lateral
    const mid: V3 = [end[0] * 0.6, (y0 + up) / 2, end[2] * 0.6];
    parts.push(limb(mid, [mid[0] + Math.cos(a + 1.2) * 0.4, mid[1] + 0.35, mid[2] + Math.sin(a + 1.2) * 0.4], 0.04, 0.02, bark, seed + 60 + i));
    leafCluster(parts, [end[0], end[1] + 0.2, end[2]], 0.58 + r() * 0.16, dark, light, seed * 31 + i, cards);
  }
  // copa de cima
  leafCluster(parts, [(r() - 0.5) * 0.2, H + 1.45 + r() * 0.2, (r() - 0.5) * 0.2], 0.72, dark, light, seed * 31 + 9, cards);
  return { wood: merge(parts), leaves: merge(cards) };
}

export function pineGeo(seed: number): TreeGeo {
  const r = rng(seed);
  const parts = [piece(cyl(0.07, 0.18, 3.6, 6), "#4e3422", { p: [0, 1.8, 0], top: "#634430", seed, tex: DETAIL.bark })];
  // camadas de galhos caídos: cone baixo e largo com a borda serrilhada e caída, deixando o tronco
  // aparecer entre uma camada e outra
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const rad = 1.35 - t * 0.95 + r() * 0.1;
    const h = 0.95 - t * 0.35;
    const y = 0.75 + i * 0.6;
    const cone = new THREE.ConeGeometry(rad, h, 9, 2);
    // borda: pontas alternadas pra fora e pra baixo (ramos)
    const ps = cone.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < ps.count; v++) {
      const x = ps.getX(v), z = ps.getZ(v), yy = ps.getY(v);
      if (yy < -h / 2 + 0.01) {
        const ang = Math.atan2(z, x);
        const spike = Math.cos(ang * 9) > 0 ? 1.12 : 0.86;
        ps.setXYZ(v, x * spike, yy - (spike > 1 ? 0.12 : 0), z * spike);
      }
    }
    parts.push(piece(cone, "#1c4432", { p: [(r() - 0.5) * 0.06, y + h / 2, (r() - 0.5) * 0.06], r: [0, r() * 6.28, 0], top: "#4f8f58", jitter: 0.07, seed: seed * 13 + i, vary: 0.14 }));
  }
  parts.push(piece(new THREE.ConeGeometry(0.22, 0.6, 6), "#2e6a48", { p: [0, 4.05, 0], top: "#5a9a60", seed }));
  return { wood: merge(parts), leaves: null };
}

export function birchGeo(seed: number): TreeGeo {
  const r = rng(seed);
  const cards: THREE.BufferGeometry[] = [];
  const bark = "#d8d2c4";
  const parts = [piece(cyl(0.07, 0.13, 2.9, 6), bark, { p: [0, 1.45, 0], top: "#ece8dc", jitter: 0.03, seed, tex: DETAIL.bark })];
  for (let i = 0; i < 7; i++) {
    const y = 0.25 + i * 0.36 + r() * 0.1;
    parts.push(piece(new THREE.BoxGeometry(0.12, 0.035, 0.05), "#3a3430", { p: [Math.cos(i * 2.1) * 0.09, y, Math.sin(i * 2.1) * 0.09], r: [0, i * 2.1, 0], seed: seed + i }));
  }
  const [dark, light] = Math.floor(seed / 100) === 2 ? ["#8a7a20", "#f0d860"] : ["#4e8a34", "#c4e070"];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.28 + r();
    const y0 = 1.5 + i * 0.3;
    const end: V3 = [Math.cos(a) * (0.55 + r() * 0.25), y0 + 0.7, Math.sin(a) * (0.55 + r() * 0.25)];
    parts.push(limb([0, y0, 0], end, 0.05, 0.025, bark, seed + 30 + i));
    leafCluster(parts, end, 0.4 + r() * 0.1, dark, light, seed * 17 + i, cards);
  }
  leafCluster(parts, [0, 3.2, 0], 0.45, dark, light, seed * 17 + 8, cards);
  return { wood: merge(parts), leaves: merge(cards) };
}

export function bushGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  leafCluster(parts, [0, 0.34, 0], 0.42, "#356a2c", "#7cb84c", seed * 5);
  leafCluster(parts, [0.42, 0.24, 0.12], 0.28, "#356a2c", "#7cb84c", seed * 5 + 1);
  const fl = ["#f2f0f0", "#f6c8e0", "#ffd85a"][seed % 3];
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28;
    const rr = 0.3 + r() * 0.25;
    parts.push(piece(ico(0.055, 0), fl, { p: [Math.cos(a) * rr, 0.42 + r() * 0.25, Math.sin(a) * rr], seed: i }));
  }
  return merge(parts);
}

// arbusto de frutinhas (vermelhas ou azuis)
export function berryBushGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  leafCluster(parts, [0, 0.36, 0], 0.46, "#2c5a30", "#5e9a44", seed * 7);
  const c = seed % 2 ? "#c8283a" : "#4a4ab8";
  for (let i = 0; i < 12; i++) {
    const a = r() * 6.28, rr = 0.32 + r() * 0.2;
    parts.push(piece(ico(0.045, 0), c, { p: [Math.cos(a) * rr, 0.25 + r() * 0.4, Math.sin(a) * rr], seed: i }));
  }
  return merge(parts);
}

// samambaia: folhas compridas e arqueadas em roseta
export function fernGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + r() * 0.4;
    const len = 0.55 + r() * 0.25;
    // folha: losango achatado inclinado pra fora, com a ponta caindo
    const leaf = new THREE.OctahedronGeometry(0.5, 0);
    parts.push(
      piece(leaf, "#2e6a34", {
        p: [Math.cos(a) * len * 0.45, 0.2, Math.sin(a) * len * 0.45],
        r: [0, -a, 0.75],
        s: [len, 0.05, 0.13],
        top: "#78b850",
        seed: seed * 9 + i,
        vary: 0.16,
      }),
    );
  }
  return merge(parts);
}

// pedras: blocos facetados em camadas (estratos), com musgo em cima e lascas em volta
export function rockGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const base = ["#6c6e7a", "#74706e", "#666a76"][seed % 3], top = ["#a8aab4", "#aca69e", "#9ea4b2"][seed % 3];
  const kind = seed % 3;
  if (kind === 0) {
    // matacão: dois blocos encostados
    parts.push(piece(new THREE.DodecahedronGeometry(0.6, 0), base, { p: [0, 0.32, 0], s: [1.2, 0.8, 1.0], r: [r(), r() * 6, r() * 0.3], top, jitter: 0.18, seed, moss: "#5e8a3c", vary: 0.16 }));
    parts.push(piece(new THREE.DodecahedronGeometry(0.38, 0), base, { p: [0.62, 0.2, 0.28], s: [1, 0.8, 1], r: [r(), r() * 6, 0], top, jitter: 0.1, seed: seed + 9, moss: "#5e8a3c", vary: 0.16 }));
  } else if (kind === 1) {
    // laje em camadas
    for (let i = 0; i < 3; i++) {
      const w = 1.3 - i * 0.3;
      parts.push(piece(new THREE.BoxGeometry(w, 0.28, w * 0.75, 2, 1, 2), base, { p: [(r() - 0.5) * 0.2, 0.12 + i * 0.26, (r() - 0.5) * 0.2], r: [0, r() * 0.8, (r() - 0.5) * 0.12], top, jitter: 0.12, seed: seed + i, moss: "#5e8a3c", vary: 0.12 }));
    }
  } else {
    // pedra alta e lascada
    parts.push(piece(new THREE.CylinderGeometry(0.3, 0.55, 1.2, 6, 2), base, { p: [0, 0.55, 0], r: [0.1, r() * 6, -0.12], top, jitter: 0.16, seed, moss: "#5e8a3c", vary: 0.16 }));
    parts.push(piece(new THREE.DodecahedronGeometry(0.3, 0), base, { p: [-0.5, 0.15, 0.2], top, jitter: 0.08, seed: seed + 5, vary: 0.14 }));
  }
  // lascas e seixos em volta
  for (let i = 0; i < 4; i++) {
    const a = r() * 6.28, rr = 0.75 + r() * 0.35;
    parts.push(piece(new THREE.TetrahedronGeometry(0.09 + r() * 0.06, 0), base, { p: [Math.cos(a) * rr, 0.03, Math.sin(a) * rr], r: [r() * 3, r() * 3, 0], top, seed: seed * 7 + i }));
  }
  return merge(parts);
}

// junco/taboa na beira d'água
export function reedGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const x = (r() - 0.5) * 0.45, z = (r() - 0.5) * 0.45, h = 0.7 + r() * 0.5;
    const lean: V3 = [(r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25];
    parts.push(piece(new THREE.ConeGeometry(0.03, h, 3), "#4a6e2e", { p: [x, h / 2, z], r: lean, top: "#a8c464", seed: seed + i }));
    if (i < 3) parts.push(piece(cyl(0.035, 0.035, 0.18, 5), "#6a4428", { p: [x - lean[2] * h * 0.4, h * 0.82, z + lean[0] * h * 0.4], r: lean, seed: i }));
  }
  return merge(parts);
}

// vitória-régia / nenúfar: folha redonda com um corte, às vezes com flor
export function lilyGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const x = (r() - 0.5) * 0.9, z = (r() - 0.5) * 0.9, s = 0.22 + r() * 0.12;
    const pad = new THREE.CylinderGeometry(s, s, 0.02, 9, 1, false, 0.4, Math.PI * 2 - 0.4);
    parts.push(piece(pad, "#3e7a34", { p: [x, 0, z], r: [0, r() * 6, 0], top: "#6aa848", seed: seed + i, vary: 0.12 }));
  }
  if (seed % 2 === 0) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * 6.28;
      parts.push(piece(new THREE.OctahedronGeometry(0.06, 0), "#f2c8dc", { p: [0.15 + Math.cos(a) * 0.06, 0.05, 0.1 + Math.sin(a) * 0.06], r: [0, -a, 0.6], s: [1.4, 0.6, 0.8], seed: k }));
    }
    parts.push(piece(ico(0.035, 0), "#ffd85a", { p: [0.15, 0.07, 0.1] }));
  }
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
    piece(cyl(0.3, 0.38, 0.45, 8), "#5e4129", { p: [0, 0.22, 0], top: "#6e4c30", jitter: 0.04, seed, tex: DETAIL.bark }),
    piece(cyl(0.27, 0.27, 0.02, 8), "#c8a06a", { p: [0, 0.455, 0], seed }),
    piece(cyl(0.14, 0.14, 0.025, 8), "#a87e4e", { p: [0, 0.46, 0], seed }),
  ]);
}

export function logGeo(seed: number): THREE.BufferGeometry {
  return merge([
    piece(cyl(0.22, 0.24, 2.2, 8), "#5e4129", { p: [0, 0.22, 0], r: [0, 0, Math.PI / 2], jitter: 0.03, seed, moss: "#6c8c44", tex: DETAIL.bark }),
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

// ------------------------------------------------------------------ objetos de vila e estrada
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const WOOD = "#7a5634", WOOD_T = "#94704a", WOOD_D = "#5e4129", IRON = "#4a4a54";

export function crateGeo(seed: number): THREE.BufferGeometry {
  const s = 0.62;
  const parts = [piece(box(s, s, s), "#9a7048", { p: [0, s / 2, 0], top: "#b08458", seed, vary: 0.1 })];
  // ripas cruzadas e quinas escuras
  for (const z of [s / 2 + 0.01, -s / 2 - 0.01]) {
    parts.push(piece(box(0.07, s * 1.25, 0.03), WOOD_D, { p: [0, s / 2, z], r: [0, 0, 0.78] }));
    parts.push(piece(box(s + 0.02, 0.07, 0.03), WOOD_D, { p: [0, 0.04, z] }));
    parts.push(piece(box(s + 0.02, 0.07, 0.03), WOOD_D, { p: [0, s - 0.04, z] }));
  }
  return merge(parts);
}

export function barrelGeo(seed: number): THREE.BufferGeometry {
  const parts = [
    piece(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 10, 3), "#8a6038", { p: [0, 0.43, 0], top: "#a87a4a", seed, vary: 0.12 }),
    piece(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 10), "#6e4c30", { p: [0, 0.86, 0] }),
  ];
  // barriga do barril
  const b = parts[0].attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < b.count; i++) {
    const y = b.getY(i) - 0.43;
    const k = 1 + 0.12 * (1 - (y / 0.425) ** 2);
    b.setX(i, b.getX(i) * k);
    b.setZ(i, b.getZ(i) * k);
  }
  parts[0].computeVertexNormals();
  for (const y of [0.12, 0.74]) parts.push(piece(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 10), IRON, { p: [0, y, 0], top: "#6a6a76", tex: DETAIL.metal }));
  return merge(parts);
}

export function woodpileGeo(seed: number): THREE.BufferGeometry {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4 - row; i++) {
      const x = (i - (3 - row) / 2) * 0.3;
      parts.push(piece(cyl(0.14, 0.14, 1.2, 7), "#6e4c30", { p: [x, 0.14 + row * 0.25, (r() - 0.5) * 0.1], r: [Math.PI / 2, 0, 0], seed: seed + row * 5 + i }));
      parts.push(piece(cyl(0.12, 0.12, 0.02, 7), "#d0a86e", { p: [x, 0.14 + row * 0.25, 0.61], r: [Math.PI / 2, 0, 0] }));
    }
  parts.push(piece(box(0.6, 0.5, 0.6), "#7a5a3a", { p: [0.95, 0.25, 0], top: "#c8a06a" })); // cepo
  parts.push(piece(box(0.05, 0.5, 0.05), WOOD_D, { p: [0.95, 0.65, 0], r: [0, 0, 0.3] })); // cabo do machado
  parts.push(piece(box(0.18, 0.12, 0.04), "#8a8a96", { p: [1.02, 0.86, 0], r: [0, 0, 0.3] }));
  return merge(parts);
}

export function cartGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // caçamba
  parts.push(piece(box(1.3, 0.1, 2.0), WOOD, { p: [0, 0.75, 0], top: WOOD_T }));
  for (const x of [-0.65, 0.65]) parts.push(piece(box(0.06, 0.45, 2.0), WOOD, { p: [x, 1.0, 0], top: WOOD_T }));
  for (const z of [-1, 1]) parts.push(piece(box(1.3, 0.45, 0.06), WOOD, { p: [0, 1.0, z], top: WOOD_T }));
  // rodas com raios
  for (const x of [-0.75, 0.75]) {
    parts.push(piece(new THREE.TorusGeometry(0.45, 0.06, 4, 12), WOOD_D, { p: [x, 0.46, 0.25], r: [0, Math.PI / 2, 0] }));
    for (let k = 0; k < 4; k++) parts.push(piece(box(0.04, 0.85, 0.05), WOOD_D, { p: [x, 0.46, 0.25], r: [(k / 4) * Math.PI, 0, 0] }));
  }
  parts.push(piece(box(1.7, 0.07, 0.07), IRON, { p: [0, 0.46, 0.25] }));
  // varais
  for (const x of [-0.4, 0.4]) parts.push(piece(box(0.07, 0.07, 1.6), WOOD_D, { p: [x, 0.62, 1.7], r: [0.25, 0, 0] }));
  // carga: sacos e feno
  parts.push(piece(ico(0.32, 1), "#d8c49a", { p: [-0.25, 1.05, -0.4], s: [1, 0.8, 1.2], jitter: 0.05, top: "#ecdcb4" }));
  parts.push(piece(ico(0.3, 1), "#c8b48a", { p: [0.25, 1.05, -0.6], s: [1, 0.8, 1.2], jitter: 0.05, top: "#e4d4aa" }));
  parts.push(piece(ico(0.4, 1), "#c8a24a", { p: [0.1, 1.0, 0.45], s: [1.3, 0.6, 1], jitter: 0.08, top: "#e4c46a", vary: 0.16 }));
  return merge(parts);
}

// poste de lampião (a chama/luz vem à parte)
export function lampPostGeo(): THREE.BufferGeometry {
  return merge([
    piece(box(0.4, 0.2, 0.4), "#7a7480", { p: [0, 0.1, 0], top: "#9a96a2" }),
    piece(cyl(0.06, 0.08, 2.4, 6), WOOD_D, { p: [0, 1.3, 0], top: WOOD }),
    piece(box(0.6, 0.06, 0.06), WOOD_D, { p: [0.25, 2.4, 0] }),
    piece(box(0.26, 0.3, 0.26), IRON, { p: [0.5, 2.15, 0], top: "#6a6a76" }),
    piece(box(0.18, 0.2, 0.18), "#ffd88a", { p: [0.5, 2.13, 0] }),
    piece(new THREE.ConeGeometry(0.22, 0.16, 4), IRON, { p: [0.5, 2.38, 0], r: [0, Math.PI / 4, 0] }),
  ]);
}

// pequeno oratório de beira de estrada
export function shrineGeo(): THREE.BufferGeometry {
  return merge([
    piece(box(0.9, 0.3, 0.7), "#7a7c88", { p: [0, 0.15, 0], top: "#9a9caa", jitter: 0.03, moss: "#6c8c44" }),
    piece(box(0.6, 1.2, 0.45), "#8a8c98", { p: [0, 0.9, 0], top: "#a8aab4", jitter: 0.02 }),
    piece(box(0.36, 0.5, 0.1), "#3a3440", { p: [0, 1.05, 0.2] }),
    piece(new THREE.OctahedronGeometry(0.1, 0), "#f0c84a", { p: [0, 1.05, 0.26], s: [1, 1.3, 0.4] }),
    piece(new THREE.ConeGeometry(0.55, 0.45, 4), "#8a3a2e", { tex: DETAIL.shingle, p: [0, 1.72, 0], r: [0, Math.PI / 4, 0], top: "#b04a36" }),
    piece(ico(0.08, 0), "#f4f2ee", { p: [0.25, 0.36, 0.3] }),
    piece(ico(0.07, 0), "#ffd65a", { p: [-0.22, 0.35, 0.28] }),
    piece(cyl(0.04, 0.04, 0.12, 5), "#efe6d2", { p: [0.05, 0.36, 0.3] }),
  ]);
}

// barco a remo virado pro lado
export function boatGeo(): THREE.BufferGeometry {
  // casco: fundo chato + costados inclinados + proa em cunha (tudo fechado)
  const parts: THREE.BufferGeometry[] = [];
  parts.push(piece(box(0.9, 0.08, 2.2), "#5e4129", { p: [0, 0.1, -0.2] }));
  for (const sx of [-1, 1]) parts.push(piece(box(0.08, 0.45, 2.3), "#7a5634", { p: [sx * 0.5, 0.32, -0.2], r: [0, 0, sx * -0.35], top: "#9a7048" }));
  parts.push(piece(box(1.1, 0.45, 0.08), "#7a5634", { p: [0, 0.32, -1.35], r: [0.3, 0, 0], top: "#9a7048" }));
  const bow = new THREE.ConeGeometry(0.62, 1.0, 4, 1);
  parts.push(piece(bow, "#7a5634", { p: [0, 0.32, 1.35], r: [Math.PI / 2, Math.PI / 4, 0], s: [1, 1, 0.75], top: "#9a7048" }));
  parts.push(piece(box(1.05, 0.06, 0.28), WOOD_T, { p: [0, 0.45, 0.2] }));
  parts.push(piece(box(1.05, 0.06, 0.28), WOOD_T, { p: [0, 0.45, -0.8] }));
  parts.push(piece(box(0.06, 0.06, 2.0), WOOD_D, { p: [0.15, 0.5, -0.2], r: [0, 0.25, 0] }));
  parts.push(piece(box(0.2, 0.04, 0.5), WOOD_D, { p: [0.37, 0.5, 0.75], r: [0, 0.25, 0] }));
  return merge(parts);
}

// ------------------------------------------------------------------ texturas pintadas pixel a pixel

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
  grass: ["#33582b", "#416a33", "#4f7d3b", "#5e8f47", "#72a256"].map(hex),
  forestG: ["#25431f", "#2d5126", "#365e2d", "#406b33", "#4c783b"].map(hex),
  dirt: ["#644428", "#795634", "#8e6a42", "#a37e50", "#b89262"].map(hex),
  soil: ["#5e4430", "#6c5038", "#7a5c40", "#8a6a48"].map(hex),
  sand: ["#a8966a", "#b8a678", "#c8b688"].map(hex),
  bed: ["#22383e", "#2a4448", "#325050", "#3a5c58"].map(hex),
  wet: ["#5a5e48", "#6a6c52", "#7a7a5c", "#8c8a68"].map(hex),
  pebble: [hex("#8a8690"), hex("#a8a4ae"), hex("#6a6670")],
  flowers: ["#f4f2ee", "#ffd65a", "#f49ac2", "#9ab8ff"].map(hex),
  leaf: ["#8a5a2a", "#a86e30", "#6e4a26"].map(hex),
  rock: ["#5a524c", "#6e655c", "#857a6e", "#9c9184"].map(hex),
};
const NOISE = [makeNoise(3), makeNoise(7), makeNoise(11)];

// hash de texel: aleatório estável por posição no mundo (os blocos podem ser pintados em qualquer ordem)
function th(x: number, z: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Pinta as linhas [row0, row1) de um bloco de chão que começa em (x0, z0) e mede `size` metros.
// Pintura "à mão" lisa, na linha dos MMOs 3D antigos: manchas grandes de cor (grama mais seca ou
// mais viçosa), clareiras de terra, sombreado suave que finge ondulação do terreno, e bordas
// misturadas (estrada → grama, campo → mata) em vez de cortes secos.
const sm01 = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};
export function paintGround(d: Uint8ClampedArray, N: number, x0: number, z0: number, size: number, row0: number, row1: number, f: GroundFns) {
  const [n1, n2, n3] = NOISE;
  const tpm = N / size; // texels por metro
  const C = [0, 0, 0], T = [0, 0, 0];
  // amostra contínua da paleta (sem pontilhado)
  const samp = (pal: [number, number, number][], v: number, out: number[]) => {
    const t = Math.max(0, Math.min(0.999, v)) * (pal.length - 1);
    const i = Math.floor(t), k = t - i;
    const a = pal[i], b2 = pal[Math.min(pal.length - 1, i + 1)];
    out[0] = a[0] + (b2[0] - a[0]) * k;
    out[1] = a[1] + (b2[1] - a[1]) * k;
    out[2] = a[2] + (b2[2] - a[2]) * k;
  };
  const mixTo = (out: number[], c: ArrayLike<number>, w: number) => {
    out[0] += (c[0] - out[0]) * w;
    out[1] += (c[1] - out[1]) * w;
    out[2] += (c[2] - out[2]) * w;
  };
  const put = (i: number, c: number[], mul: number) => {
    d[i] = c[0] * mul;
    d[i + 1] = c[1] * mul;
    d[i + 2] = c[2] * mul;
    d[i + 3] = 255;
  };
  const DRY = hex("#b8a452"), LUSH = hex("#3f7a3e"), LITTER = hex("#6e5a36");
  // altura do relevo numa grade de 1 m (barato) — morro mais seco, encosta com pedra
  const GH = Math.ceil(size) + 3;
  const hg = new Float32Array(GH * GH);
  for (let j = 0; j < GH; j++) for (let k = 0; k < GH; k++) hg[j * GH + k] = terrainH(x0 - 1 + k, z0 - 1 + j);
  const hAt = (x: number, z: number) => {
    const fx = x - x0 + 1, fz = z - z0 + 1;
    const k = Math.min(GH - 2, Math.max(0, Math.floor(fx))), j = Math.min(GH - 2, Math.max(0, Math.floor(fz)));
    const u = fx - k, v = fz - j;
    const a = hg[j * GH + k], b = hg[j * GH + k + 1], c = hg[(j + 1) * GH + k], d2 = hg[(j + 1) * GH + k + 1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d2) * u * v;
  };
  for (let row = row0; row < row1; row++) {
    const z = z0 + ((row + 0.5) / N) * size;
    const gz = Math.round(z * tpm);
    for (let col = 0; col < N; col++) {
      const x = x0 + ((col + 0.5) / N) * size;
      const gx = Math.round(x * tpm);
      const i = (row * N + col) * 4;
      const q = th(gx, gz);
      const grain = (q - 0.5) * 0.07;
      const big = n1(x / 7, z / 7) * 0.6 + n2(x / 2.2, z / 2.2) * 0.3 + n3(x / 0.7, z / 0.7) * 0.1;
      // sombreado suave que imita ondulação do terreno (luz e sombra largas)
      const shade = 1 + (n1(x / 19, z / 19) - 0.5) * 0.2 + (n2(x / 6.5, z / 6.5) - 0.5) * 0.12;
      const w = f.water(x, z);
      if (w.depth > 0) {
        if (w.depth < 0.42 + (n3(x * 1.5, z * 1.5) - 0.5) * 0.12) {
          samp(PAL.wet, 0.75 - w.depth * 1.2 + (big - 0.5) * 0.5 + grain, C);
          if (q < 0.04) mixTo(C, PAL.pebble[Math.floor(th(gz, gx) * 3)], 0.7);
        } else samp(PAL.bed, 0.75 - w.depth * 0.7 + (big - 0.5) * 0.4 + grain, C);
        put(i, C, 1);
        continue;
      }
      // --- grama (base de todo chão seco): mancha grande + tufos médios + grão fino
      const fe = f.forest(x, z) + (n2(x / 2.5, z / 2.5) - 0.5) * 0.35;
      samp(PAL.grass, 0.5 + (n1(x / 9, z / 9) - 0.5) * 0.9 + (n3(x / 1.3, z / 1.3) - 0.5) * 0.4 + grain, C);
      // regiões mais secas (amareladas) e mais viçosas, em escala de dezenas de metros
      const dry = sm01((n2(x / 42 + 30, z / 42 - 11) - 0.45) * 3);
      mixTo(C, DRY, dry * 0.32);
      mixTo(C, LUSH, (1 - dry) * sm01((n1(x / 33 - 7, z / 33 + 5) - 0.5) * 3) * 0.25);
      // chão de mata: mistura gradual, mais escuro, com folhas secas
      const fw = sm01((fe - 0.32) / 0.35);
      if (fw > 0) {
        samp(PAL.forestG, 0.5 + (big - 0.5) * 0.9 + grain, T);
        mixTo(C, T, fw);
        mixTo(C, LITTER, fw * sm01((n3(x / 1.7 + 9, z / 1.7) - 0.55) * 4) * 0.55);
      }
      // relevo: alto do morro mais seco/dourado; encosta íngreme mostra pedra e terra
      {
        const hh = hAt(x, z);
        const slope = Math.hypot(hAt(x + 0.5, z) - hAt(x - 0.5, z), hAt(x, z + 0.5) - hAt(x, z - 0.5));
        mixTo(C, DRY, sm01((hh - 2.5) / 6) * 0.35 * (1 - fw * 0.6));
        const rock = sm01((slope - 0.32) / 0.3 + (n3(x / 2, z / 2) - 0.5) * 0.6);
        if (rock > 0) {
          samp(PAL.rock, 0.45 + (big - 0.5) * 0.8 + grain, T);
          mixTo(C, T, rock * 0.85);
        }
      }
      // clareiras de terra no meio do campo
      const patch = sm01((n2(x / 7 + 77, z / 7 + 13) - 0.74) * 7) * (1 - fw);
      if (patch > 0) {
        samp(PAL.dirt, 0.45 + (big - 0.5) * 0.6 + grain, T);
        mixTo(C, T, patch * 0.85);
      }
      // --- estrada / trilha com borda misturada e grama pisada em volta
      const rd = f.nearestRoad(x, z);
      const edge = rd.w - 0.1 + (n3(x * 1.3, z * 1.3) - 0.5) * (rd.kind === "path" ? 0.45 : 0.7);
      const roadW = sm01((edge + 0.25 - rd.d) / 0.5);
      if (roadW > 0) {
        let v = 0.45 + (big - 0.5) * 0.55 + (1 - Math.min(1, rd.d / edge)) * 0.15 + grain;
        if (rd.kind !== "path") v -= 0.22 * sm01(1 - Math.abs(rd.d - rd.w * 0.33) / 0.18); // sulcos das rodas
        samp(PAL.dirt, v, T);
        if (q < 0.02 * roadW) mixTo(T, PAL.pebble[Math.floor(th(gz, gx) * 3)], 0.8);
        mixTo(C, T, roadW);
      } else if (rd.d < edge + 0.9) mixTo(C, LITTER, (1 - (rd.d - edge) / 0.9) * 0.18);
      // --- margem de areia
      if (w.bank > 0) {
        samp(PAL.sand, 0.5 + (big - 0.5) * 0.8 + grain, T);
        mixTo(C, T, sm01(w.bank * 1.3 + (n3(x * 2, z * 2) - 0.5) * 0.5));
      }
      // --- terra batida em frente ao portão
      const plaza = f.plaza(x, z);
      if (plaza > 0) {
        samp(PAL.dirt, 0.5 + (big - 0.5) * 0.7 + grain, T);
        mixTo(C, T, sm01(plaza * 1.6 + (n3(x * 2, z * 2) - 0.5) * 0.6));
      }
      // --- terra arada em fileiras
      if (f.inWheat(x, z)) {
        const furrow = Math.abs(((z % 0.7) + 0.7) % 0.7 - 0.35) / 0.35;
        samp(PAL.soil, 0.25 + furrow * 0.55 + (big - 0.5) * 0.3 + grain, C);
      }
      // florzinhas soltas no campo aberto
      if (fw < 0.3 && roadW < 0.1 && q < 0.004 && n2(x / 3, z / 3) > 0.55) mixTo(C, PAL.flowers[Math.floor(th(gz, gx) * PAL.flowers.length)], 0.85);
      put(i, C, shade);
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
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = t.minFilter = THREE.NearestFilter;
  applyTexFilter(t);
  PIXEL_TEXTURES.add(t);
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
