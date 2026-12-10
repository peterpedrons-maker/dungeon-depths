// A ROCHA BRUTA (DIRECAO_DE_ARTE.md §9: "uma caixa deformada por ruído, com faces chapadas, na mesma textura em metros e no mesmo relevo das
// peças de arch.ts"). A peça que o kit ganha quando a Casa começa a ceder (capítulo 3) e vira caverna (capítulo 4). Por ora só as salas-quadro
// de estilo usam (`?vitrine=cap3`, `?vitrine=cap4`; docs/cap3/arte.md, docs/cap4/arte.md).
//  · a TEXTURA: rocha partida em lascas (células irregulares, cada uma com a sua inclinação: a quina pega a luz da tocha pelo relevo), estratos
//    finos, rachaduras fundas e, se a sala quiser, VEIOS minerais (o verde-cobre do capítulo 4) num mapa de brilho próprio (`emissiveMap`);
//  · a FORMA: folhas (paredes, tetos, chão) e massas (blocos, pilares, cúpulas) deformadas por um campo de ruído CONTÍNUO (o mesmo ponto vai
//    para o mesmo lugar: as quinas de duas faces não se separam), com a normal por face (sem suavizar: a rocha lê como lascas no pixel) e a UV
//    projetada em metros pela face (nada esticado).
import * as THREE from 'three';
import type { Tex2 } from './arch';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type RGB = [number, number, number];
const hex = (c: string): RGB => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// ── o ruído (3D, de valor, contínuo, com semente) ──
function hash3(x: number, y: number, z: number, s: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise3(x: number, y: number, z: number, s = 1) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fy = y - yi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);
  const L = (a: number, b: number, k: number) => a + (b - a) * k;
  const c = (i: number, j: number, k: number) => hash3(xi + i, yi + j, zi + k, s);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
// o campo de deslocamento: três ruídos (um por eixo), duas oitavas; `f` = quantas ondulações por metro
export function rockField(p: THREE.Vector3, amp: number, f: number, seed: number, out = new THREE.Vector3()) {
  const a = (k: number) => noise3(p.x * f + k * 17.3, p.y * f + k * 5.1, p.z * f - k * 11.7, seed + k) + 0.45 * noise3(p.x * f * 2.3 + k, p.y * f * 2.3 - k, p.z * f * 2.3, seed + 7 + k);
  return out.set(a(0) * amp, a(1) * amp, a(2) * amp);
}

// ── a textura ──
export interface RockTexOpts {
  seed: number;
  base: string[]; // os tons da pedra (do escuro ao claro, escolhidos por lasca)
  crack?: string; // o fundo das rachaduras
  size?: number; // px por ladrilho (128 = 2,4 m: a régua da cantaria)
  cells?: number; // quantas lascas por ladrilho
  strata?: number; // força dos estratos (0..1)
  cracks?: number; // quantas rachaduras longas
  vein?: { color: string; glow: string; n: number }; // os veios minerais (o brilho vai para o `emissiveMap`)
}
export interface RockTex extends Tex2 {
  glow?: THREE.CanvasTexture;
}
export function rockTexture(o: RockTexOpts): RockTex {
  const S = o.size ?? 128;
  const r = rng(o.seed);
  const col = new Float32Array(S * S * 3);
  const hgt = new Float32Array(S * S);
  const glow = o.vein ? new Uint8ClampedArray(S * S * 4) : null;
  const base = o.base.map(hex);
  const crack = hex(o.crack ?? '#050608');
  const at = (x: number, y: number) => ((((y % S) + S) % S) * S + (((x % S) + S) % S));
  // as lascas: pontos de Voronoi periódicos, cada um com o seu tom e a sua inclinação
  const N = o.cells ?? 14;
  const pts = Array.from({ length: N }, () => ({ x: r() * S, y: r() * S, tone: r(), tx: (r() - 0.5) * 0.9, ty: (r() - 0.5) * 0.9, k: 0.85 + r() * 0.3 }));
  const blot = (x: number, y: number, f: number, s: number) => noise3((x / S) * f, (y / S) * f, 0.5, s); // (periódico só no inteiro de f: os ladrilhos casam pela borda)
  const per = (x: number, y: number, f: number, s: number) => {
    // ruído periódico no ladrilho: mistura das quatro cópias deslocadas
    const u = x / S;
    const v = y / S;
    const a = blot(x, y, f, s);
    const b = blot(x - S, y, f, s);
    const c = blot(x, y - S, f, s);
    const d = blot(x - S, y - S, f, s);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      // a lasca mais perto e a segunda (a borda entre elas é a quina)
      let d1 = 1e9;
      let d2 = 1e9;
      let best = 0;
      for (let i = 0; i < N; i++) {
        let dx = Math.abs(x - pts[i].x);
        let dy = Math.abs(y - pts[i].y);
        if (dx > S / 2) dx = S - dx;
        if (dy > S / 2) dy = S - dy;
        const d = Math.hypot(dx * 1.25, dy); // (lascas um pouco mais largas que altas: a rocha parte em camadas)
        if (d < d1) {
          d2 = d1;
          d1 = d;
          best = i;
        } else if (d < d2) d2 = d;
      }
      const p = pts[best];
      let dx = x - p.x;
      let dy = y - p.y;
      if (dx > S / 2) dx -= S;
      if (dx < -S / 2) dx += S;
      if (dy > S / 2) dy -= S;
      if (dy < -S / 2) dy += S;
      const edge = d2 - d1; // 0 na quina
      const n1 = per(x, y, 8, o.seed);
      const n2 = per(x, y, 24, o.seed + 3);
      let h = 0.6 + (p.tx * dx + p.ty * dy) / S + n1 * 0.08 + n2 * 0.04;
      let k = p.k * (0.92 + n1 * 0.1 + n2 * 0.06);
      if (edge < 1.2) {
        h -= 0.22;
        k *= 0.62;
      } else if (edge < 2.4) {
        h -= 0.06;
        k *= p.ty < 0 ? 1.12 : 0.86; // a quina de cima de cada lasca pega luz, a de baixo afunda
      }
      // os estratos: faixas finas quase horizontais, onduladas
      const st = o.strata ?? 0.5;
      const band = Math.sin((y + per(x, y, 3, o.seed + 9) * 10) * 0.42);
      if (band > 0.93) {
        k *= 1 - 0.3 * st;
        h -= 0.05 * st;
      }
      const g = r();
      if (g < 0.03) {
        k *= 0.74;
        h -= 0.1;
      } else if (g > 0.985) k *= 1.14;
      const ti = Math.min(base.length - 1, Math.max(0, Math.floor((p.tone * 0.7 + (n1 * 0.5 + 0.5) * 0.3) * base.length)));
      const c = base[ti];
      const i = at(x, y);
      col[i * 3] = c[0] * k;
      col[i * 3 + 1] = c[1] * k;
      col[i * 3 + 2] = c[2] * k;
      hgt[i] = h;
    }
  // as rachaduras longas (fundas e escuras; andam e às vezes se dividem)
  const walk = (x: number, y: number, dx: number, dy: number, len: number, w: number) => {
    for (let s = 0; s < len; s++) {
      for (let q = 0; q < w; q++) {
        const i = at(Math.round(x) + q, Math.round(y));
        col[i * 3] = crack[0];
        col[i * 3 + 1] = crack[1];
        col[i * 3 + 2] = crack[2];
        hgt[i] = Math.max(0, hgt[i] - 0.4);
      }
      const i2 = at(Math.round(x) + w, Math.round(y) - 1); // a beirada de cima da rachadura pega luz
      col[i2 * 3] *= 1.15;
      col[i2 * 3 + 1] *= 1.15;
      col[i2 * 3 + 2] *= 1.15;
      x += dx + (r() - 0.5) * 1.3;
      y += dy + (r() - 0.5) * 1.3;
      if (r() < 0.03 && len > 20) walk(x, y, dx + (r() - 0.5), dy + (r() - 0.5), Math.floor(len * 0.3), 1);
    }
  };
  for (let c = 0; c < (o.cracks ?? 3); c++) {
    const a = r() * Math.PI * 2;
    walk(r() * S, r() * S, Math.cos(a) * 0.8, Math.sin(a) * 0.8 + (r() < 0.5 ? 0.5 : 0), 30 + Math.floor(r() * 50), r() < 0.4 ? 2 : 1);
  }
  // os veios minerais: uma linha que serpenteia pelo ladrilho, com cristais (pixels acesos) aqui e ali
  if (o.vein && glow) {
    const vc = hex(o.vein.color);
    const vg = hex(o.vein.glow);
    for (let v = 0; v < o.vein.n; v++) {
      let x = r() * S;
      let y = r() * S;
      const a = (r() - 0.5) * 0.6;
      let dx = Math.cos(a);
      let dy = Math.sin(a);
      const len = 40 + Math.floor(r() * 80);
      for (let s = 0; s < len; s++) {
        const w = Math.sin(s * 0.11 + v) > 0.4 ? 2 : 1;
        for (let q = 0; q < w; q++) {
          const i = at(Math.round(x), Math.round(y) + q);
          col[i * 3] = vc[0] * (0.8 + r() * 0.3);
          col[i * 3 + 1] = vc[1] * (0.8 + r() * 0.3);
          col[i * 3 + 2] = vc[2] * (0.8 + r() * 0.3);
          hgt[i] += 0.05;
          if (r() < 0.22) {
            glow[i * 4] = vg[0];
            glow[i * 4 + 1] = vg[1];
            glow[i * 4 + 2] = vg[2];
          } else if (r() < 0.5) {
            glow[i * 4] = vg[0] * 0.35;
            glow[i * 4 + 1] = vg[1] * 0.35;
            glow[i * 4 + 2] = vg[2] * 0.35;
          }
          glow[i * 4 + 3] = 255;
        }
        x += dx;
        y += dy;
        dx += (r() - 0.5) * 0.16; // (o veio corre quase reto, ao longo dos estratos)
        dy += (r() - 0.5) * 0.16;
        const m = Math.hypot(dx, dy);
        dx /= m;
        dy /= m;
      }
    }
    for (let i = 3; i < glow.length; i += 4) glow[i] = 255;
  }
  const mk = (data: Uint8ClampedArray, srgb: boolean) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    cv.getContext('2d')!.putImageData(new ImageData(data as unknown as Uint8ClampedArray<ArrayBuffer>, S, S), 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapNearestFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  const cb = new Uint8ClampedArray(S * S * 4);
  const hb = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    cb[i * 4] = col[i * 3];
    cb[i * 4 + 1] = col[i * 3 + 1];
    cb[i * 4 + 2] = col[i * 3 + 2];
    cb[i * 4 + 3] = 255;
    hb[i * 4] = hb[i * 4 + 1] = hb[i * 4 + 2] = Math.round(Math.max(0, Math.min(1, hgt[i])) * 255);
    hb[i * 4 + 3] = 255;
  }
  return { map: mk(cb, true), bump: mk(hb, false), glow: glow ? mk(glow, true) : undefined };
}
// o material da rocha (relevo forte: a rocha é mais funda que a cantaria); com veios, o brilho mineral
export function rockMat(t: RockTex, o: { bump?: number; color?: number; glow?: number; glowK?: number } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: t.map, bumpMap: t.bump, bumpScale: o.bump ?? 5, color: o.color ?? 0xffffff });
  if (t.glow) {
    m.emissiveMap = t.glow;
    m.emissive = new THREE.Color(o.glow ?? 0xffffff);
    m.emissiveIntensity = o.glowK ?? 1;
  }
  return m;
}

// ── a forma ──
const TILE = 2.4; // metros por ladrilho (a régua da cantaria, arch.ts ST)
// UV projetada pela face de cada triângulo (em metros), normal por face: a geometria tem de estar SEM índice
function faceted(geo: THREE.BufferGeometry, tile = TILE) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    n.subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize();
    const ax = Math.abs(n.x);
    const ay = Math.abs(n.y);
    const az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) {
      const v = k === 0 ? a : k === 1 ? b : c;
      let u0: number;
      let v0: number;
      if (ay >= ax && ay >= az) {
        u0 = v.x;
        v0 = v.z;
      } else if (ax >= az) {
        u0 = n.x > 0 ? -v.z : v.z;
        v0 = v.y;
      } else {
        u0 = n.z > 0 ? v.x : -v.x;
        v0 = v.y;
      }
      uv[(i + k) * 2] = u0 / tile;
      uv[(i + k) * 2 + 1] = v0 / tile;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export interface SheetOpts {
  origin: THREE.Vector3; // um canto
  u: THREE.Vector3; // direção do comprimento (unitária)
  v: THREE.Vector3; // direção da altura (unitária)
  lu: number;
  lv: number;
  cell?: number; // tamanho da malha (m)
  amp?: number; // o quanto a rocha sai do plano (m)
  freq?: number; // ondulações por metro
  bulge?: (s: number, t: number) => number; // o deslocamento grande ao longo da normal (s, t em metros a partir da origem)
  seed: number;
  flip?: boolean; // vira a face para o outro lado
  pin?: (s: number, t: number) => number; // 0..1: quanto o ruído vale ali (0 = a borda fica presa no plano, para encostar noutra peça)
  skip?: (p: THREE.Vector3) => boolean; // sem as lascas cujo meio cai aqui (o buraco de um poço)
}
// uma FOLHA de rocha (parede, teto, chão): um plano deformado. A face olha para u × v (ou o contrário, com `flip`)
export function rockSheet(o: SheetOpts) {
  const cell = o.cell ?? 0.45;
  const nu = Math.max(1, Math.round(o.lu / cell));
  const nv = Math.max(1, Math.round(o.lv / cell));
  const nrm = new THREE.Vector3().crossVectors(o.u, o.v).normalize();
  if (o.flip) nrm.negate();
  const pos: number[] = [];
  const P: THREE.Vector3[] = [];
  const d = new THREE.Vector3();
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const s = (i / nu) * o.lu;
      const t = (j / nv) * o.lv;
      const p = o.origin.clone().addScaledVector(o.u, s).addScaledVector(o.v, t);
      const k = o.pin ? o.pin(s, t) : 1;
      rockField(p, (o.amp ?? 0.3) * k, o.freq ?? 0.7, o.seed, d);
      p.add(d);
      if (o.bulge) p.addScaledVector(nrm, o.bulge(s, t));
      P.push(p);
    }
  const idx = (i: number, j: number) => j * (nu + 1) + i;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = P[idx(i, j)];
      const b = P[idx(i + 1, j)];
      const c = P[idx(i + 1, j + 1)];
      const e = P[idx(i, j + 1)];
      if (o.skip && o.skip(new THREE.Vector3().addVectors(a, c).multiplyScalar(0.5))) continue;
      const tri = (x: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3) => (o.flip ? pos.push(x.x, x.y, x.z, z.x, z.y, z.z, y.x, y.y, y.z) : pos.push(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z));
      // (a diagonal alterna: sem isso a malha lê como listras)
      if ((i + j) % 2) {
        tri(a, b, c);
        tri(a, c, e);
      } else {
        tri(a, b, e);
        tri(b, c, e);
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return faceted(geo);
}

// uma MASSA de rocha (bloco caído, pilar natural, penedo): uma caixa subdividida e deformada; `squash` achata o alto (pedra assentada)
export function rockMass(o: { x: number; y: number; z: number; w: number; h: number; d: number; amp?: number; freq?: number; seed: number; cell?: number; rotY?: number; round?: number }) {
  const cell = o.cell ?? 0.35;
  const geo = new THREE.BoxGeometry(o.w, o.h, o.d, Math.max(1, Math.round(o.w / cell)), Math.max(1, Math.round(o.h / cell)), Math.max(1, Math.round(o.d / cell)));
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const d = new THREE.Vector3();
  const round = o.round ?? 0.35; // o quanto as quinas se arredondam (a caixa vira penedo)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // arredonda: puxa o vértice na direção do elipsoide inscrito
    const e = new THREE.Vector3(v.x / (o.w / 2), v.y / (o.h / 2), v.z / (o.d / 2));
    const L = e.length();
    if (L > 1e-4) v.multiplyScalar(1 - round + round / L);
    const w = v.clone().add(new THREE.Vector3(o.x, o.y, o.z));
    rockField(w, o.amp ?? 0.12, o.freq ?? 1.6, o.seed, d);
    v.add(d);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  if (o.rotY) geo.rotateY(o.rotY);
  geo.translate(o.x, o.y, o.z);
  return faceted(geo);
}

// uma CÚPULA de caverna vista de dentro (um elipsoide deformado; a metade de baixo some abaixo de `floorY`)
export function rockDome(o: { x: number; y: number; z: number; rx: number; ry: number; rz: number; amp?: number; freq?: number; seed: number; seg?: number; floorY?: number }) {
  const seg = o.seg ?? 40;
  const geo = new THREE.SphereGeometry(1, seg, Math.round(seg / 2), 0, Math.PI * 2, 0, Math.PI * 0.62);
  geo.scale(o.rx, o.ry, o.rz);
  geo.translate(o.x, o.y, o.z);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    rockField(v, o.amp ?? 0.7, o.freq ?? 0.35, o.seed, d);
    v.add(d);
    if (o.floorY !== undefined) v.y = Math.max(o.floorY - 0.4, v.y);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // (de dentro: inverte a ordem dos triângulos)
  const g = geo.toNonIndexed();
  const q = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < q.count; i += 3) {
    const ax = q.getX(i + 1);
    const ay = q.getY(i + 1);
    const az = q.getZ(i + 1);
    q.setXYZ(i + 1, q.getX(i + 2), q.getY(i + 2), q.getZ(i + 2));
    q.setXYZ(i + 2, ax, ay, az);
  }
  return faceted(g);
}

// junta várias geometrias com o mesmo material numa malha (um desenho só)
export function mergeInto(geos: THREE.BufferGeometry[], mat: THREE.Material) {
  const gs = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const n = gs.reduce((a, g) => a + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of gs) {
    pos.set(g.attributes.position.array as Float32Array, o * 3);
    nor.set(g.attributes.normal.array as Float32Array, o * 3);
    uv.set(g.attributes.uv.array as Float32Array, o * 2);
    o += g.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return new THREE.Mesh(geo, mat);
}
