// A ROCHA BRUTA (DIRECAO_DE_ARTE.md §9: "uma caixa deformada por ruído, com faces chapadas, na mesma textura em metros e no mesmo relevo das
// peças de arch.ts"). A peça que o kit ganha quando a Casa começa a ceder (capítulo 3) e vira caverna (capítulo 4). Por ora só as salas-quadro
// de estilo usam (`?vitrine=cap3`, `?vitrine=cap4`; docs/cap3/arte.md, docs/cap4/arte.md).
//  · a TEXTURA: rocha partida em lascas (células irregulares, cada uma com a sua inclinação: a quina pega a luz da tocha pelo relevo), estratos
//    finos, rachaduras fundas e, se a sala quiser, VEIOS minerais (o verde-cobre do capítulo 4) num mapa de brilho próprio (`emissiveMap`);
//  · a FORMA: folhas (paredes, tetos, chão) e massas (blocos, pilares, cúpulas) deformadas por um campo de ruído CONTÍNUO (o mesmo ponto vai
//    para o mesmo lugar: as quinas de duas faces não se separam), com a normal por face (sem suavizar: a rocha lê como lascas no pixel) e a UV
//    projetada em metros pela face (nada esticado).
import * as THREE from 'three';
import { alturaCanais, MEIO } from './pedra';
import { relevo } from './patina';
import type { Tex2 } from './arch';
import { fxDim } from './fx';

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

// ══ O PIXEL DA ROCHA (DESIGN.md §333; pedido do Pedro, 29/12: «se o pixel tá sempre do mesmo jeito») ══
// A rocha era a única pedra do jogo pintada a 53 px por metro: ao lado da cantaria (107), o pixel dela tinha o dobro do tamanho. O DESENHO é o
// mesmo (os estratos, as juntas, as lascas, no mesmo lugar); aqui cada pixel vira quatro, com detalhe de verdade: a diagonal deixa de ser degrau
// (Scale2x, a regra clássica de dobrar pixel art), a beirada das quinas e das juntas ganha um fio de luz e de sombra pela altura, e o grão é do
// pixel novo. No celular fica como estava (lá a cantaria também é 53).
function acaba(S0: number, sombra: (i: number) => number, col0: Float32Array, hgt0: Float32Array, glow0: Uint8ClampedArray | null, repete: number): RockTex {
  const d = MEIO ? 1 : 2;
  const S = S0 * d;
  const cb = new Uint8ClampedArray(S * S * 4);
  const hgt = d === 1 ? hgt0 : new Float32Array(S * S);
  const glow = glow0 && (d === 1 ? glow0 : new Uint8ClampedArray(S * S * 4));
  if (d === 1)
    for (let i = 0; i < S * S; i++) {
      const k = sombra(i);
      for (let c = 0; c < 3; c++) cb[i * 4 + c] = col0[i * 3 + c] * k;
      cb[i * 4 + 3] = 255;
    }
  else {
    const W = (v: number) => (v + S0) % S0;
    const luz = new Float32Array(S0 * S0);
    for (let i = 0; i < S0 * S0; i++) luz[i] = (col0[i * 3] + col0[i * 3 + 1] + col0[i * 3 + 2]) * sombra(i);
    const perto = (a: number, b: number) => Math.abs(luz[a] - luz[b]) < 9;
    const de = new Int32Array(S * S);
    for (let y = 0; y < S0; y++)
      for (let x = 0; x < S0; x++) {
        const e = y * S0 + x;
        const b = W(y - 1) * S0 + x;
        const h = W(y + 1) * S0 + x;
        const l = y * S0 + W(x - 1);
        const r = y * S0 + W(x + 1);
        const q = !perto(b, h) && !perto(l, r);
        const o = y * 2 * S + x * 2;
        de[o] = q && perto(l, b) ? l : e;
        de[o + 1] = q && perto(b, r) ? r : e;
        de[o + S] = q && perto(l, h) ? l : e;
        de[o + S + 1] = q && perto(h, r) ? r : e;
      }
    const q = rng(S0 * 31 + Math.round(luz[7] * 13));
    // a altura: a do pixel de onde veio, alisada só onde os vizinhos são quase iguais (a pedra lisa não fica em degraus; a junta continua funda)
    for (let i = 0; i < S * S; i++) hgt[i] = hgt0[de[i]];
    const liso = hgt.slice();
    const w = (v: number) => (v + S) % S;
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let s = 0;
        let n = 0;
        for (const v of [i, y * S + w(x - 1), y * S + w(x + 1), w(y - 1) * S + x, w(y + 1) * S + x])
          if (Math.abs(liso[v] - liso[i]) < 0.12) {
            s += liso[v];
            n++;
          }
        hgt[i] = s / n;
      }
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const o = de[i];
        const a = hgt[i];
        const cima = hgt[w(y - 1) * S + x] - a;
        const baixo = hgt[w(y + 1) * S + x] - a;
        let k = sombra(o);
        // a quina: o último pixel antes de um buraco apanha luz (em cima) ou perde (embaixo); dentro do buraco, encostado na quina, escurece
        if (cima < -0.14) k *= 1.13;
        else if (baixo < -0.14) k *= 0.88;
        else if (cima > 0.2) k *= 0.86;
        // o grão do pixel novo: poucos poros e pontos claros, e um tremido leve, em degraus
        const g = q();
        let f = 0;
        if (g < 0.035) {
          k *= 0.84;
          f = -0.05;
        } else if (g > 0.975) {
          k *= 1.12;
          f = 0.03;
        } else if (g < 0.24) k *= 0.955;
        else if (g > 0.8) k *= 1.04;
        for (let c = 0; c < 3; c++) cb[i * 4 + c] = col0[o * 3 + c] * k;
        cb[i * 4 + 3] = 255;
        hgt[i] = Math.max(0, a + f);
        if (glow && glow0) for (let c = 0; c < 4; c++) glow[i * 4 + c] = glow0[o * 4 + c];
      }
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
    t.repeat.set(repete, repete);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  return { map: mk(cb, true), bump: mk(alturaCanais(hgt, S, S), false), glow: glow ? mk(glow, true) : undefined }; // (alturaCanais: §267)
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
  return acaba(S, () => 1, col, hgt, glow, 1);
}
// o material da rocha (relevo forte: a rocha é mais funda que a cantaria); com veios, o brilho mineral
export function rockMat(t: RockTex, o: { bump?: number; color?: number; glow?: number; glowK?: number } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: t.map, bumpMap: t.bump, bumpScale: o.bump ?? 5, color: o.color ?? 0xffffff });
  relevo(m); // (§266)
  m.userData.rocha = true;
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

// ══ A ROCHA EM ESTRATOS (cenógrafo, 20/12, DESIGN.md §248; pedido do Pedro: «a textura de rocha está fraca, o teto da Nave ficou estranho») ══
// A rocha do capítulo 4 (paredes e tetos) de VERDADE, em pixel art: em vez das lascas de Voronoi (que liam como manchas soltas, iguais em todo
// lugar), a rocha SEDIMENTAR que a caverna corta: ESTRATOS de espessuras diferentes (cada camada o seu tom e o seu grão; as duras saem um dedo e
// fazem SALIÊNCIA, com a beirada clara em cima e a sombra embaixo; as moles recuam), cortados por JUNTAS em pé (uma camada parte em BLOCOS, as
// juntas desencontradas de uma camada para a outra, algumas tortas), as quinas dos blocos lascadas, umas FRATURAS longas que atravessam várias
// camadas, a UMIDADE que escorre das juntas (mais escura, com o sal branco que a água deixa em cima) e o grão pontilhado (Bayer, nunca ruído).
// 256 px num ladrilho de 4,8 m (a mesma régua de ~53 px por metro das paredes: o `repeat` 0,5 deixa a UV de sempre, em ladrilhos de 2,4 m) e,
// por cima, a VARIAÇÃO GRANDE (`rochaMacro`): o tom muda devagar pelo mundo (no shader), e a repetição de 4,8 m não se vê.
function perN(x: number, y: number, S: number, f: number, s: number) {
  const u = x / S;
  const v = y / S;
  const b = (xx: number, yy: number) => noise3((xx / S) * f, (yy / S) * f, 0.5, s);
  return (b(x, y) * (1 - u) + b(x - S, y) * u) * (1 - v) + (b(x, y - S) * (1 - u) + b(x - S, y - S) * u) * v;
}
const BAYER_R = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export interface EstratosOpts {
  seed: number;
  base: string[]; // os tons, do escuro ao claro
  junta?: string; // o fundo das juntas e das fraturas
  umido?: number; // quantos escorridos de umidade (0..)
  sal?: string; // o sal que a água deixa (o claro em cima do escorrido)
  veio?: { color: string; glow: string; n: number }; // o veio mineral (o brilho vai para o `emissiveMap`)
}
// (de uma vez; aos poucos, com um sítio para parar a cada oito linhas: `fazRocha`, a cabine do elevador, DESIGN.md §341)
export function rochaEstratos(o: EstratosOpts): RockTex {
  const g = fazRocha(o);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
export function* fazRocha(o: EstratosOpts): Generator<undefined | void, RockTex, unknown> {
  const S = 256;
  const r = rng(o.seed);
  const col = new Float32Array(S * S * 3);
  const hgt = new Float32Array(S * S);
  const shade = new Float32Array(S * S).fill(1);
  const glow = o.veio ? new Uint8ClampedArray(S * S * 4) : null;
  const base = o.base.map(hex);
  const junta = hex(o.junta ?? '#070605');
  const sal = hex(o.sal ?? '#5c5850');
  const W = (v: number) => ((v % S) + S) % S;
  const at = (x: number, y: number) => W(y) * S + W(x);
  // ── os estratos: espessuras de 6 a 42 px (a maioria entre 10 e 24), que fecham o ladrilho ──
  interface Banda { y0: number; h: number; tom: number; dura: boolean; grao: number; off: Float32Array; juntas: { x: number; s: number; anda: Float32Array; parte: number }[]; blocos: { tom: number; tx: number; ty: number }[] }
  const bandas: Banda[] = [];
  let y = 0;
  while (y < S - 6) {
    let h = Math.round(r() < 0.18 ? 6 + r() * 6 : r() < 0.25 ? 28 + r() * 14 : 11 + r() * 14);
    if (S - (y + h) < 8) h = S - y;
    const b: Banda = { y0: y, h, tom: r(), dura: r() < 0.42, grao: 0.6 + r() * 0.7, off: new Float32Array(S), juntas: [], blocos: [] };
    // a borda de cima ondula devagar (periódica no ladrilho) e às vezes se inclina um pouco
    const fa = 2 + Math.floor(r() * 3);
    const sa = o.seed * 7 + bandas.length * 13;
    const amp = 2 + r() * 5;
    const sk = Math.floor(r() * 3) - 1;
    let tr = 0;
    for (let x = 0; x < S; x++) {
      // (a onda larga, o recorte miúdo e uns degraus de 1 a 2 px: a borda de uma camada de pedra, nunca a régua de um tijolo)
      if (r() < 0.12) tr = Math.max(-2, Math.min(2, tr + (r() < 0.5 ? -1 : 1)));
      b.off[x] = Math.round(perN(x, y, S, fa, sa) * amp + perN(x, y, S, 12, sa + 5) * 2.2 + Math.sin((x / S) * Math.PI * 2 * (sk || 1)) * (sk ? 2.5 : 0) + tr * (x > 6 && x < S - 6 ? 1 : 0));
    }
    // as juntas em pé (as camadas finas partem mais, as grossas menos)
    const passo = h < 12 ? [14, 40] : h > 26 ? [34, 90] : [20, 64];
    const xj0 = r() * 40;
    for (let x = xj0; x < xj0 + S - passo[0] * 0.7; x += passo[0] + r() * (passo[1] - passo[0])) {
      // (a junta anda torta, às vezes só corta parte da camada: de cima ou de baixo)
      const anda = new Float32Array(48);
      let a = 0;
      for (let q = 0; q < 48; q++) anda[q] = a += r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0;
      const parte = r() < 0.3 ? (r() < 0.5 ? 1 : -1) * (0.35 + r() * 0.4) : 0;
      b.juntas.push({ x, s: (r() - 0.5) * (r() < 0.25 ? 1.0 : 0.35), anda, parte });
    }
    for (let k = 0; k < Math.max(1, b.juntas.length); k++) b.blocos.push({ tom: r(), tx: (r() - 0.5) * 0.9, ty: (r() - 0.5) * 0.7 });
    bandas.push(b);
    y += h;
  }
  const NB = bandas.length;
  // ── cada pixel: a camada, o bloco, a distância à junta, a distância às bordas da camada ──
  const bandaDe = new Int16Array(S * S);
  const vDe = new Float32Array(S * S); // (a distância à borda de cima da camada)
  for (let x = 0; x < S; x++) {
    const ini = bandas.map((b) => b.y0 + b.off[x]);
    for (let bi = 0; bi < NB; bi++) {
      const a = ini[bi];
      const z = bi + 1 < NB ? ini[bi + 1] : ini[0] + S;
      for (let yy = a; yy < z; yy++) {
        const i = at(x, yy);
        bandaDe[i] = bi;
        vDe[i] = yy - a;
      }
    }
  }
  const n1s = o.seed + 3;
  for (let yy = 0; yy < S; yy++) {
    if (yy % 8 === 0) yield;
    for (let x = 0; x < S; x++) {
      const i = yy * S + x;
      const b = bandas[bandaDe[i]];
      const v = vDe[i];
      const hb = Math.max(4, b.h);
      // a junta mais perto (com a inclinação dela e um tremido), e o bloco em que o pixel cai
      let dj = 1e9;
      let lado = 0;
      let bk = 0;
      const J = b.juntas.length;
      const j0 = J ? b.juntas[0].x + b.juntas[0].s * v : 0;
      const xr = W(x - j0);
      for (let k = 0; k < J; k++) {
        const jk = b.juntas[k];
        if (jk.parte > 0 ? v > hb * jk.parte : jk.parte < 0 && v < hb * (1 + jk.parte)) continue;
        const jx = jk.x + jk.s * v + jk.anda[Math.min(47, Math.floor(v))];
        let d = x - jx;
        d -= Math.round(d / S) * S;
        if (Math.abs(d) < Math.abs(dj)) dj = d;
        if (jx - j0 <= xr) bk = k;
      }
      lado = Math.sign(dj);
      const adj = Math.abs(dj);
      const bl = b.blocos[bk % b.blocos.length];
      const n1 = perN(x, yy, S, 16, n1s);
      const n2 = perN(x, yy, S, 48, n1s + 1);
      const n0 = perN(x, yy, S, 5, n1s + 2); // (as manchas grandes: a mesma camada muda de tom pelo caminho)
      // a altura: a camada dura sai, a mole recua; cada bloco inclinado um pouco (a quina pega a luz); o grão
      let h = 0.55 + (b.dura ? 0.12 : -0.05) + (bl.tx * dj) / 60 + (bl.ty * (v - hb / 2)) / 40 + n1 * 0.05 + n2 * 0.03 * b.grao;
      let k = 0.9 + n1 * 0.1;
      // a borda de cima da camada: na dura, a BEIRADA clara (a saliência que pega a luz de cima); a de baixo, a sombra do plano de acamamento
      if (v < 1) {
        if (b.dura) {
          k *= 1.22;
          h += 0.05;
        } else {
          k *= 0.82;
          h -= 0.08;
        }
      } else if (v < 2 && b.dura) k *= 1.08;
      if (v > hb - 1.5) {
        k *= b.dura ? 0.55 : 0.82;
        h -= b.dura ? 0.25 : 0.08;
      } else if (v > hb - 3 && b.dura) k *= 0.8;
      // as juntas: o risco escuro, a quina da esquerda clara, a da direita na sombra
      let ehJunta = false;
      if (J && adj < 0.9) {
        ehJunta = true;
        h -= 0.38;
      } else if (J && adj < 2.2) {
        k *= lado < 0 ? 0.8 : 1.1;
        h -= 0.08;
      }
      // as quinas lascadas (onde a junta encontra a borda da camada)
      if (J && adj < 4 && (v < 3 || v > hb - 4) && ((x * 31 + yy * 17 + o.seed) % 7) < 3) {
        k *= 0.72;
        h -= 0.15;
      }
      // o tom: o da camada, o do bloco e o grão, em degraus da paleta, pontilhado (Bayer) entre dois tons vizinhos
      const t = Math.max(0, Math.min(0.999, b.tom * 0.4 + bl.tom * 0.2 + (n0 * 0.5 + 0.5) * 0.3 + (n1 * 0.5 + 0.5) * 0.1 + n2 * 0.12 * b.grao));
      const f = t * (base.length - 1);
      let ti = Math.floor(f);
      if (f - ti > BAYER_R[(yy & 3) * 4 + (x & 3)]) ti = Math.min(base.length - 1, ti + 1);
      // os poros e os grãos claros (poucos)
      const g = r();
      if (g < 0.025) {
        k *= 0.7;
        h -= 0.08;
      } else if (g > 0.992) k *= 1.18;
      const c = ehJunta ? junta : base[ti];
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
      shade[i] = ehJunta ? 1 : k;
      hgt[i] = h;
    }
  }
  yield;
  // ── as FRATURAS longas (atravessam várias camadas, quase em pé, com a beirada de cima clara) ──
  for (let c = 0; c < 4; c++) {
    let x = r() * S;
    let yy = r() * S;
    const len = 50 + r() * 110;
    const dx0 = (r() - 0.5) * 0.9;
    for (let s = 0; s < len; s++) {
      const grossa = Math.sin(s * 0.07 + c) > 0.3 ? 2 : 1;
      for (let q = 0; q < grossa; q++) {
        const i = at(Math.round(x) + q, Math.round(yy));
        col[i * 3] = junta[0];
        col[i * 3 + 1] = junta[1];
        col[i * 3 + 2] = junta[2];
        shade[i] = 1;
        hgt[i] = Math.max(0, hgt[i] - 0.4);
      }
      const i2 = at(Math.round(x) - 1, Math.round(yy));
      shade[i2] *= 1.15;
      x += dx0 + (r() - 0.5) * 1.1;
      yy += 0.9 + r() * 0.3;
    }
  }
  // ── a UMIDADE: escorridos que descem das juntas (mais escuros, a borda pontilhada), o sal claro onde a água sai ──
  for (let c = 0; c < (o.umido ?? 3); c++) {
    const b = bandas[Math.floor(r() * NB)];
    const jj = b.juntas.length ? b.juntas[Math.floor(r() * b.juntas.length)] : { x: r() * S };
    let x = jj.x + 1;
    const y0 = b.y0 + b.h - 1;
    const len = 30 + r() * 90;
    let w = 2 + r() * 4;
    for (let s = 0; s < len; s++) {
      const yy = y0 + s;
      const fade = 1 - s / len;
      for (let q = -Math.ceil(w); q <= Math.ceil(w); q++) {
        const e = 1 - Math.abs(q) / (w + 0.5);
        if (e * fade < BAYER_R[(W(yy) & 3) * 4 + (W(x + q) & 3)] * 0.9) continue;
        const i = at(Math.round(x + q), yy);
        shade[i] *= 0.74;
        col[i * 3 + 2] = Math.min(255, col[i * 3 + 2] * 1.06);
      }
      if (s < 3)
        for (let q = -2; q <= 2; q++) {
          if (r() < 0.5) continue;
          const i = at(Math.round(x + q), yy - 1);
          col[i * 3] = sal[0];
          col[i * 3 + 1] = sal[1];
          col[i * 3 + 2] = sal[2];
          shade[i] = 1;
        }
      x += (r() - 0.5) * 0.7;
      w = Math.max(1, Math.min(6, w + (r() - 0.5) * 0.6));
    }
  }
  // ── o VEIO mineral (corre ao longo dos estratos, numa camada mole) ──
  if (o.veio && glow) {
    const vc = hex(o.veio.color);
    const vg = hex(o.veio.glow);
    for (let v = 0; v < o.veio.n; v++) {
      const b = bandas.filter((q) => !q.dura && q.h > 8)[v] ?? bandas[0];
      let x = r() * S;
      let yy = b.y0 + b.h * (0.3 + r() * 0.4);
      const len = 60 + r() * 120;
      for (let s = 0; s < len; s++) {
        const i = at(Math.round(x), Math.round(yy));
        col[i * 3] = vc[0];
        col[i * 3 + 1] = vc[1];
        col[i * 3 + 2] = vc[2];
        shade[i] = 0.9 + r() * 0.25;
        if (r() < 0.2) {
          glow[i * 4] = vg[0];
          glow[i * 4 + 1] = vg[1];
          glow[i * 4 + 2] = vg[2];
        } else if (r() < 0.4) {
          glow[i * 4] = vg[0] * 0.35;
          glow[i * 4 + 1] = vg[1] * 0.35;
          glow[i * 4 + 2] = vg[2] * 0.35;
        }
        x += 1;
        yy += (r() - 0.5) * 0.9;
      }
    }
    for (let i = 3; i < glow.length; i += 4) glow[i] = 255;
  }
  yield;
  return acaba(S, (i) => shade[i], col, hgt, glow, 0.5); // (4,8 m por ladrilho: a UV continua em ladrilhos de 2,4 m)
}

// A VARIAÇÃO GRANDE da rocha (no shader, pela posição no mundo): o tom sobe e desce devagar, em manchas de 4 a 10 m, e a repetição do ladrilho
// some. Barato (um ruído de valor por pixel), sem textura nova
// (`rebate`: a luz que volta do chão e das paredes e chega fraca a um teto alto, somada por cima como brilho próprio, no tom da própria pedra:
// sem ela, o teto de rocha a 7 ou 10 m ficava preto, e o relevo não se lia; apaga no ESCURO da Casa)
export function rochaMacro<M extends THREE.MeshLambertMaterial>(m: M, k = 0.3, rebate = 0): M {
  const antes = m.onBeforeCompile; // (o relevo da rocha, §266)
  m.onBeforeCompile = (sh, r) => {
    sh.uniforms.uRebate = { value: rebate };
    sh.uniforms.uDimR = fxDim;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMacroW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMacroW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMacroW; uniform float uRebate; uniform float uDimR;
        float hMac(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float nMac(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hMac(i), hMac(i + vec3(1,0,0)), f.x), mix(hMac(i + vec3(0,1,0)), hMac(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(hMac(i + vec3(0,0,1)), hMac(i + vec3(1,0,1)), f.x), mix(hMac(i + vec3(0,1,1)), hMac(i + vec3(1,1,1)), f.x), f.y), f.z); }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        { float mm = 0.62 * nMac(vMacroW * 0.17) + 0.38 * nMac(vMacroW * 0.47 + 7.3);
          diffuseColor.rgb *= ${(1 - k).toFixed(3)} + ${(2 * k).toFixed(3)} * mm; }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uRebate * uDimR;');
    antes.call(m, sh, r);
  };
  m.customProgramCacheKey = () => `rochaMacro${k}|${rebate > 0 ? 1 : 0}`;
  return m;
}
export { faceted as facetada };
