// AS PORTAS QUE SOBEM (DESIGN.md §189): a laje corre numa RANHURA de verdade, logo atrás do aro de pedra, e some para dentro da pedra por
// uma fresta escura, em vez de atravessar a parede. Aqui ficam a ranhura (o vão fundo em volta do arco, as guias de ferro nas ombreiras, o
// forro de pedra da garganta, a pedra de trás que fecha o corredor em cima, o lintel, e a soleira) e as TEXTURAS da laje, da guia e da
// soleira, pintadas à mão em pixel (madeira com cintas de ferro nas salas de tijolo; laje de pedra lavrada com sapata de ferro nas de cantaria).
// Tudo no quadro da porta de `buildDoor` (kit.ts): origem no meio do vão, no chão; a parede em z = z0; o corredor para -z.
import * as THREE from 'three';
import { coisa } from './textures';
import { pintaPorta } from './coisas';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// as medidas da porta (as mesmas de kit.ts; repetidas aqui para não criar ciclo de importação)
const DW = 0.95;
const DH = 1.7;

// A RANHURA, em profundidade a partir da face da parede (z0 - ...): a laje (z0-0,13 .. z0-0,04) corre entre SLOT_A e SLOT_B
export const SLOT_A = 0.015;
export const SLOT_B = 0.165;
const SLOT_G = 0.1; // quanto a ranhura entra na pedra além da borda do vão (a laje passa 8 cm de cada lado)
export const THROAT = 0.42; // a garganta de pedra atrás do aro (o corredor começa depois dela)

type RGB = [number, number, number];
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// um quadro de pixels em RGB (pinta-se como num caderno: pôr, escurecer, misturar)
class Pix {
  d: Float32Array;
  constructor(
    public w: number,
    public h: number,
  ) {
    this.d = new Float32Array(w * h * 3);
  }
  in(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  set(x: number, y: number, c: RGB) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.in(x, y)) return;
    const i = (y * this.w + x) * 3;
    this.d[i] = c[0];
    this.d[i + 1] = c[1];
    this.d[i + 2] = c[2];
  }
  mul(x: number, y: number, k: number) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.in(x, y)) return;
    const i = (y * this.w + x) * 3;
    this.d[i] *= k;
    this.d[i + 1] *= k;
    this.d[i + 2] *= k;
  }
  mix(x: number, y: number, c: RGB, t: number) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.in(x, y)) return;
    const i = (y * this.w + x) * 3;
    for (let k = 0; k < 3; k++) this.d[i + k] += (c[k] - this.d[i + k]) * t;
  }
  texture(smoothFar = true) {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0, j = 0; i < this.d.length; i += 3, j += 4) {
      img.data[j] = Math.max(0, Math.min(255, Math.round(this.d[i])));
      img.data[j + 1] = Math.max(0, Math.min(255, Math.round(this.d[i + 1])));
      img.data[j + 2] = Math.max(0, Math.min(255, Math.round(this.d[i + 2])));
      img.data[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    // de longe os pixels se fundem (mipmap "nearest") em vez de cintilar; de perto continuam quadrados
    t.minFilter = smoothFar ? THREE.NearestMipmapNearestFilter : THREE.NearestFilter;
    t.generateMipmaps = smoothFar;
    return t;
  }
}
const sc = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

// ── a laje ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// 192 x 256 px sobre 2,06 x 2,7 m (a mesma densidade da alvenaria). y = 0 é o ALTO da laje.
export type DoorKind = 'madeira' | 'pedra';
// a ferrugem escorre de um ferro para baixo (a água desce): 2 a 7 px, cada vez mais fraca
function rust(P: Pix, x: number, y: number, len: number, r: () => number) {
  let cx = x;
  for (let k = 0; k < len; k++) {
    P.mix(cx, y + k, [118, 62, 30], 0.55 * (1 - k / (len + 1)));
    if (r() < 0.15) cx += r() < 0.5 ? -1 : 1;
  }
}

export function doorSlabTexture(kind: DoorKind, theme = '') {
  const damp = theme === 'umida' ? 1 : theme === 'moss' ? 0.7 : 0;
  return coisa(`slab|${kind}|${damp}`, () => pintaPorta(kind === 'pedra', kind === 'pedra' ? 911 : 77, damp), 3.4); // (a laje, em coisas.ts, §266)
}

// ── a guia de ferro (as tiras nas ombreiras, dos dois lados da ranhura) ─────────────────────────────────────────────────────────────────
// 8 x 48 px sobre 5 cm x 1,7 m: o ferro escuro, a borda do lado da laje POLIDA de tanto a pedra raspar, riscos de arrasto, cravos e ferrugem
let guideTex: THREE.CanvasTexture | null = null;
function guideTexture() {
  if (guideTex) return guideTex;
  const P = new Pix(8, 48);
  const r = rng(5);
  const iron: RGB = [60, 60, 70];
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 8; x++) {
      let k = 0.9 + (r() - 0.5) * 0.12;
      if (x === 7) k = 1.9; // a borda que a laje raspa: metal vivo
      else if (x === 6) k = 1.35;
      if (x === 0) k *= 0.6;
      P.set(x, y, sc(iron, k));
      if (x >= 3 && x <= 5 && r() < 0.18) P.mul(x, y, 1.35); // riscos do arrasto
    }
  // ferrugem embaixo (a água do chão) e nos cravos
  for (let y = 36; y < 48; y++) for (let x = 0; x < 6; x++) if (r() < (y - 36) / 16) P.mix(x, y, [110, 58, 28], 0.5);
  for (const y of [5, 19, 33]) {
    P.set(2, y, sc(iron, 2.4));
    P.set(3, y, sc(iron, 1.4));
    P.set(2, y + 1, sc(iron, 1.3));
    P.set(3, y + 1, sc(iron, 0.6));
    rust(P, 2, y + 2, 3, r);
  }
  guideTex = P.texture(false);
  guideTex.wrapT = THREE.RepeatWrapping;
  return guideTex;
}

// ── a soleira: a pedra do chão onde a laje assenta, gasta no meio pelos pés e marcada onde a laje bate ────────────────────────────────
// 64 x 12 px sobre 1,9 x 0,24 m
let sillTex: THREE.CanvasTexture | null = null;
function sillTexture() {
  if (sillTex) return sillTex;
  const P = new Pix(64, 12);
  const r = rng(13);
  const base: RGB = [104, 98, 92];
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 64; x++) {
      const mid = 1 - Math.abs(x - 32) / 32;
      let k = 0.9 + (r() - 0.5) * 0.08 + 0.14 * mid * mid; // gasta e mais clara no meio, onde se pisa
      if (y === 0) k *= 1.2; // a quina do lado da sala
      if (y === 11) k *= 0.6;
      P.set(x, y, sc(base, k));
    }
  // a linha onde a laje bate (escura, fina) e lascas na quina
  for (let x = 2; x < 62; x++) P.mul(x, 5 + (r() < 0.1 ? 1 : 0), 0.62);
  for (let k = 0; k < 6; k++) {
    const x = Math.floor(r() * 62);
    P.mul(x, 0, 0.5);
    P.mul(x + 1, 0, 0.6);
  }
  sillTex = P.texture(false);
  return sillTex;
}

// ── a geometria da ranhura ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// o contorno do vão (ombreira esquerda, arco, ombreira direita) a uma distância `R` do meio: pontos e a normal "para dentro da pedra".
// O arco tem 16 gomos (há ponto exato a 45° e a 135°: a pedra de trás fecha os cantos do corredor sem fresta)
function profile(R: number, top = true) {
  const pts: [number, number][] = [];
  const nrm: [number, number][] = [];
  pts.push([-R, 0]);
  nrm.push([-1, 0]);
  const N = 16;
  for (let k = 0; k <= N; k++) {
    const a = Math.PI - (k / N) * Math.PI;
    if (!top && k > 0 && k < N) continue;
    pts.push([Math.cos(a) * R, DH + Math.sin(a) * R]);
    nrm.push([Math.cos(a), Math.sin(a)]);
  }
  pts.push([R, 0]);
  nrm.push([1, 0]);
  return { pts, nrm };
}

// uma faixa de quadriláteros com a normal desejada (o lado certo para a luz e para o descarte de faces de trás); u, v em metros / `uv`
class Strip {
  pos: number[] = [];
  nor: number[] = [];
  uvs: number[] = [];
  quad(a: number[], b: number[], c: number[], d: number[], n: number[], ua: number[], ub: number[], uc: number[], ud: number[]) {
    // a, b, c, d em volta; vira a ordem se a normal do triângulo não bater com `n`
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1];
    const cy = e1[2] * e2[0] - e1[0] * e2[2];
    const cz = e1[0] * e2[1] - e1[1] * e2[0];
    const ok = cx * n[0] + cy * n[1] + cz * n[2] >= 0;
    const tri = ok ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
    const tuv = ok ? [ua, ub, uc, ua, uc, ud] : [ua, uc, ub, ua, ud, uc];
    for (let i = 0; i < 6; i++) {
      this.pos.push(...tri[i]);
      this.nor.push(...n);
      this.uvs.push(...tuv[i]);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    return g;
  }
}

// os materiais da ranhura são os mesmos em todas as portas (feitos uma vez)
let MATS: { slotBot: THREE.Material; slotWall: THREE.Material; guide: THREE.Material; sill: THREE.Material[] } | null = null;
function mats() {
  if (!MATS) {
    const side = new THREE.MeshLambertMaterial({ color: 0x5a544e });
    MATS = {
      slotBot: new THREE.MeshLambertMaterial({ color: 0x0c0907 }), // o fundo da fresta: quase preto (a pedra entra e some para cima)
      slotWall: new THREE.MeshLambertMaterial({ color: 0x1c1612 }),
      guide: new THREE.MeshLambertMaterial({ map: guideTexture(), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
      sill: [side, side, new THREE.MeshLambertMaterial({ map: sillTexture() }), new THREE.MeshLambertMaterial({ color: 0x3a3530 }), new THREE.MeshLambertMaterial({ color: 0x6a645e }), new THREE.MeshLambertMaterial({ color: 0x4a4540 })],
    };
  }
  return MATS;
}

export interface GateSlotOpts {
  z0: number;
  thick?: number; // a parede tem espessura (a ombreira e o intradorso dela são a garganta até lá)
  liningMat: THREE.Material; // a pedra do aro (a garganta continua o aro para dentro)
  backMat: THREE.Material; // a pedra de trás (o lintel do corredor)
  uv: number; // metros por repetição da textura do aro
  backUv: number; // idem, na pedra de trás
}
// Monta a ranhura no grupo da porta. Devolve a profundidade da garganta (o corredor começa em z0 - ela).
export function buildGateSlot(g: THREE.Group, o: GateSlotOpts) {
  const z0 = o.z0;
  const thick = o.thick ?? 0;
  const D = Math.max(THROAT, thick);
  const zA = z0 - SLOT_A; // a frente da ranhura
  const zB = z0 - SLOT_B; // o fundo da ranhura
  const add = (m: THREE.Mesh) => {
    m.userData.noPlan = true; // (a garganta não conta na planta da sala)
    g.add(m);
    return m;
  };
  const inner = profile(DW);
  const outer = profile(DW + SLOT_G);
  const arcLen: number[] = [0];
  for (let i = 1; i < inner.pts.length; i++) arcLen.push(arcLen[i - 1] + Math.hypot(inner.pts[i][0] - inner.pts[i - 1][0], inner.pts[i][1] - inner.pts[i - 1][1]));
  const P3 = (p: [number, number], z: number) => [p[0], p[1], z];

  // 1) o FORRO de pedra da garganta (onde não há parede grossa para fazê-lo): na frente da ranhura e atrás dela até o corredor
  const lining = new Strip();
  const liningSpan = (za: number, zb: number) => {
    for (let i = 0; i < inner.pts.length - 1; i++) {
      const a = inner.pts[i];
      const b = inner.pts[i + 1];
      const na = [-inner.nrm[i][0], -inner.nrm[i][1], 0];
      lining.quad(P3(a, za), P3(b, za), P3(b, zb), P3(a, zb), na, [arcLen[i] / o.uv, za / o.uv], [arcLen[i + 1] / o.uv, za / o.uv], [arcLen[i + 1] / o.uv, zb / o.uv], [arcLen[i] / o.uv, zb / o.uv]);
    }
  };
  if (!thick) {
    liningSpan(zA, z0);
    liningSpan(z0 - D, zB);
  } else if (thick < D) liningSpan(z0 - D, z0 - thick);
  if (lining.pos.length) add(new THREE.Mesh(lining.geometry(), o.liningMat));

  // 2) a RANHURA: o fundo (escuro: a pedra entra 10 cm além do vão e some para cima) e as duas paredes dela
  const slotBot = new Strip();
  const slotWall = new Strip();
  for (let i = 0; i < inner.pts.length - 1; i++) {
    const a = outer.pts[i];
    const b = outer.pts[i + 1];
    const n = [-outer.nrm[i][0], -outer.nrm[i][1], 0];
    slotBot.quad(P3(a, zA), P3(b, zA), P3(b, zB), P3(a, zB), n, [0, 0], [1, 0], [1, 1], [0, 1]);
    const ia = inner.pts[i];
    const ib = inner.pts[i + 1];
    // a parede da frente olha para o fundo (-z), a de trás para a frente (+z)
    slotWall.quad(P3(ia, zA), P3(ib, zA), P3(b, zA), P3(a, zA), [0, 0, -1], [0, 0], [1, 0], [1, 1], [0, 1]);
    slotWall.quad(P3(ia, zB), P3(ib, zB), P3(b, zB), P3(a, zB), [0, 0, 1], [0, 0], [1, 0], [1, 1], [0, 1]);
  }
  const M = mats();
  add(new THREE.Mesh(slotBot.geometry(), M.slotBot));
  add(new THREE.Mesh(slotWall.geometry(), M.slotWall));

  // 3) a pedra de TRÁS da garganta: fecha o canto entre o arco e o corredor reto (é o lintel de quem olha do corredor para a sala)
  if (thick < THROAT) {
    const back = new Strip();
    const zb = z0 - D;
    for (let i = 1; i < inner.pts.length - 2; i++) {
      const a = inner.pts[i];
      const b = inner.pts[i + 1];
      const q = (k: number): [number, number] => {
        const [nx, ny] = inner.nrm[k];
        const t = DW / Math.max(Math.abs(nx), ny, 1e-6);
        return [nx * t, DH + ny * t];
      };
      const qa = q(i);
      const qb = q(i + 1);
      back.quad(P3(a, zb), P3(b, zb), P3(qb, zb), P3(qa, zb), [0, 0, -1], [a[0] / o.backUv, a[1] / o.backUv], [b[0] / o.backUv, b[1] / o.backUv], [qb[0] / o.backUv, qb[1] / o.backUv], [qa[0] / o.backUv, qa[1] / o.backUv]);
    }
    add(new THREE.Mesh(back.geometry(), o.backMat));
  }

  // 4) as GUIAS de ferro, dos dois lados da ranhura, rentes à pedra, pelo contorno inteiro (ombreiras e arco): a da frente encosta no aro.
  // A borda do lado da ranhura é metal vivo, polido de tanto a laje raspar (u = 1 da textura)
  const guide = new Strip();
  const GW = 0.05;
  const gin = profile(DW - 0.003);
  for (const [zf, zs] of [
    [zA + GW, zA], // (da borda de fora para a borda da ranhura)
    [zB - GW, zB],
  ]) {
    for (let i = 0; i < gin.pts.length - 1; i++) {
      const a = gin.pts[i];
      const b = gin.pts[i + 1];
      const n = [-gin.nrm[i][0], -gin.nrm[i][1], 0];
      const va = arcLen[i] / 1.7;
      const vb = arcLen[i + 1] / 1.7;
      guide.quad(P3(a, zf), P3(b, zf), P3(b, zs), P3(a, zs), n, [0, va], [0, vb], [1, vb], [1, va]);
    }
  }
  add(new THREE.Mesh(guide.geometry(), M.guide));

  // 5) a SOLEIRA: a pedra do chão sob a laje (1 cm acima do piso), gasta no meio
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2 * DW, 0.012, 0.26), M.sill);
  sill.position.set(0, 0.006, z0 - 0.11);
  sill.userData.walkOver = true; // (1 cm: o jogador passa por cima; o dado também)
  add(sill);
  return D;
}

// A parede GROSSA com o vão, cortada na ranhura: duas extrusões (a casca da frente, até a ranhura, e o resto, depois dela), para que o
// intradorso não tampe a fresta por onde a laje some
export function slottedWallGeometry(shape: THREE.Shape, thick: number, uvScale: number) {
  const part = (za: number, zb: number) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: zb - za, bevelEnabled: false, curveSegments: 12 });
    geo.translate(0, 0, -zb);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / uvScale, uv.getY(i) / uvScale);
    geo.clearGroups(); // (as duas peças precisam dos mesmos grupos para juntar; a parede usa um material só)
    return geo;
  };
  const geos = [part(0, SLOT_A)];
  if (thick > SLOT_B) geos.push(part(SLOT_B, thick));
  return geos.length > 1 ? mergeGeometries(geos, false)! : geos[0];
}
