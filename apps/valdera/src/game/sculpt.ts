import * as THREE from "three";

// =============================================================================
// Escultura por campo de distância (SDF): o corpo é descrito por formas que se fundem
// suavemente (smooth union), como argila, e depois vira malha contínua por Surface Nets.
// As normais saem do gradiente do campo — superfície lisa, sem facetas.
// =============================================================================

type V3 = [number, number, number];

export type Prim =
  | { kind: "ell"; c: V3; r: V3; k?: number; color: string; paint?: boolean; sub?: boolean }
  | { kind: "cone"; a: V3; b: V3; ra: number; rb: number; k?: number; color: string; paint?: boolean; sub?: boolean; sz?: number }
  | { kind: "ring"; c: V3; R: number; r: number; sz?: number; k?: number; color: string; paint?: boolean; sub?: boolean }
  // caixa com cantos arredondados e rotação (placas de armadura, fivelas, cintos): dá borda
  // definida onde ellipsoides ficariam "massinha"
  | { kind: "box"; c: V3; h: V3; round: number; rot?: V3; k?: number; color: string; paint?: boolean; sub?: boolean; m?: number[] };

export const ell = (c: V3, r: V3, color: string, k = 0.04, extra: Partial<Prim> = {}): Prim => ({ kind: "ell", c, r, color, k, ...extra }) as Prim;
export const cone = (a: V3, b: V3, ra: number, rb: number, color: string, k = 0.04, extra: Partial<Prim> = {}): Prim =>
  ({ kind: "cone", a, b, ra, rb, color, k, ...extra }) as Prim;
export const ring = (c: V3, R: number, r: number, color: string, k = 0.01, extra: Partial<Prim> = {}): Prim =>
  ({ kind: "ring", c, R, r, color, k, ...extra }) as Prim;
export const box = (c: V3, h: V3, color: string, round = 0.01, rot?: V3, k = 0.015, extra: Partial<Prim> = {}): Prim =>
  ({ kind: "box", c, h, round, rot, color, k, ...extra }) as Prim;
export const paint = (p: Prim): Prim => ({ ...p, paint: true });
export const carve = (p: Prim, k = 0.006): Prim => ({ ...p, sub: true, k });

export function mirrorPrim(p: Prim): Prim {
  if (p.kind === "cone") return { ...p, a: [-p.a[0], p.a[1], p.a[2]], b: [-p.b[0], p.b[1], p.b[2]] };
  if (p.kind === "box") return { ...p, c: [-p.c[0], p.c[1], p.c[2]], rot: p.rot ? [p.rot[0], -p.rot[1], -p.rot[2]] : undefined, m: undefined };
  return { ...p, c: [-p.c[0], p.c[1], p.c[2]] } as Prim;
}

function sdEll(px: number, py: number, pz: number, r: V3) {
  const ax = px / r[0], ay = py / r[1], az = pz / r[2];
  const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
  const bx = px / (r[0] * r[0]), by = py / (r[1] * r[1]), bz = pz / (r[2] * r[2]);
  const k1 = Math.sqrt(bx * bx + by * by + bz * bz) || 1e-9;
  return (k0 * (k0 - 1)) / k1;
}

// cone arredondado entre a e b com raios ra/rb (Inigo Quilez)
function sdCone(px: number, py: number, pz: number, a: V3, b: V3, r1: number, r2: number) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = r1 - r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y;
  const x2 = xx * xx + xy * xy + xz * xz;
  const y2 = y * y * l2;
  const z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

// matriz inversa (transposta) da rotação euler XYZ, guardada na própria primitiva
function boxMatrix(p: Extract<Prim, { kind: "box" }>) {
  if (p.m) return p.m;
  const e = new THREE.Euler(...(p.rot ?? [0, 0, 0]));
  const m = new THREE.Matrix4().makeRotationFromEuler(e).elements;
  // colunas da rotação = linhas da inversa
  p.m = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]];
  return p.m;
}

function primDist(p: Prim, x: number, y: number, z: number): number {
  if (p.kind === "ell") return sdEll(x - p.c[0], y - p.c[1], z - p.c[2], p.r);
  if (p.kind === "box") {
    const m = boxMatrix(p);
    const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
    const lx = m[0] * dx + m[1] * dy + m[2] * dz;
    const ly = m[3] * dx + m[4] * dy + m[5] * dz;
    const lz = m[6] * dx + m[7] * dy + m[8] * dz;
    const r = p.round;
    const qx = Math.abs(lx) - p.h[0] + r, qy = Math.abs(ly) - p.h[1] + r, qz = Math.abs(lz) - p.h[2] + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  }
  if (p.kind === "cone") {
    if (p.sz && p.sz !== 1) {
      // seção elíptica: achata o espaço em z em torno do eixo
      const cz = (p.a[2] + p.b[2]) / 2;
      return sdCone(x, y, cz + (z - cz) / p.sz, p.a, p.b, p.ra, p.rb) * Math.min(1, p.sz);
    }
    return sdCone(x, y, z, p.a, p.b, p.ra, p.rb);
  }
  const sz = p.sz ?? 1;
  const dx = x - p.c[0];
  const dz = (z - p.c[2]) / sz;
  const q = Math.hypot(dx, dz) - p.R;
  return Math.hypot(q, y - p.c[1]) - p.r;
}

function smin(a: number, b: number, k: number) {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function smax(a: number, b: number, k: number) {
  return -smin(-a, -b, k);
}

// esfera envolvente de cada primitiva (pra pular as que não podem mudar o resultado)
const SPHERES = new WeakMap<Prim, [number, number, number, number]>();
function sphere(p: Prim): [number, number, number, number] {
  let s = SPHERES.get(p);
  if (s) return s;
  if (p.kind === "ell") s = [p.c[0], p.c[1], p.c[2], Math.max(...p.r)];
  else if (p.kind === "box") s = [p.c[0], p.c[1], p.c[2], Math.hypot(...p.h)];
  else if (p.kind === "cone") {
    const z = Math.max(1, p.sz ?? 1);
    s = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2, (Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]) / 2 + Math.max(p.ra, p.rb)) * z];
  } else s = [p.c[0], p.c[1], p.c[2], (p.R + p.r) * Math.max(1, p.sz ?? 1)];
  SPHERES.set(p, s);
  return s;
}

export function field(prims: Prim[], x: number, y: number, z: number) {
  let d = 1e9;
  for (const p of prims) {
    if (p.paint) continue;
    const k = p.k ?? (p.sub ? 0.02 : 0.04);
    // limite inferior da distância: se nem a esfera envolvente alcança, a forma não muda nada
    const sp = sphere(p);
    const lb = Math.hypot(x - sp[0], y - sp[1], z - sp[2]) - sp[3];
    if (p.sub ? lb > -d + k : lb > d + k) continue;
    const dp = primDist(p, x, y, z);
    d = p.sub ? smax(d, -dp, k) : smin(d, dp, k);
  }
  return d;
}

// cores de metal (aço, ouro): ganham brilho especular no material dos personagens
const SHINY = new Map<string, number>();
export function markShiny(amount: number, ...hexes: string[]) {
  for (const h of hexes) SHINY.set(h.toLowerCase(), amount);
}

// identificador do material (cor base, antes da oclusão): o render desenha uma linha fina onde
// ele muda — separa pele, tecido, couro e metal como o traço interno da pixel art
export function materialId(hex: string) {
  const c = new THREE.Color(hex);
  const q = Math.floor(c.r * 7.99) * 64 + Math.floor(c.g * 7.99) * 8 + Math.floor(c.b * 7.99) + 1;
  return q / 513;
}

function bounds(prims: Prim[]) {
  const min = new THREE.Vector3(1e9, 1e9, 1e9);
  const max = new THREE.Vector3(-1e9, -1e9, -1e9);
  const grow = (c: V3, r: number) => {
    min.min(new THREE.Vector3(c[0] - r, c[1] - r, c[2] - r));
    max.max(new THREE.Vector3(c[0] + r, c[1] + r, c[2] + r));
  };
  for (const p of prims) {
    if (p.paint || p.sub) continue;
    if (p.kind === "ell") grow(p.c, Math.max(...p.r));
    else if (p.kind === "box") grow(p.c, Math.hypot(...p.h));
    else if (p.kind === "cone") {
      const s = Math.max(1, p.sz ?? 1);
      grow(p.a, p.ra * s);
      grow(p.b, p.rb * s);
    } else grow(p.c, (p.R + p.r) * Math.max(1, p.sz ?? 1));
  }
  return { min: min.subScalar(0.05), max: max.addScalar(0.05) };
}

// Gera a malha (indexada, normais suaves) de um grupo de primitivas, com cor por vértice.
const AO_STEPS = [0.012, 0.028, 0.055];
// Opção `groups`: cada grupo (tronco, braço esq., braço dir., perna esq., perna dir.) tem o
// próprio campo com as próprias fusões e entalhes, e os grupos se fundem entre si com uma
// junção curta (`k`) — a superfície fica contínua no ombro e no quadril sem "colar" o braço no
// tronco. O grupo dominante de cada vértice vai no atributo "grp" (pra o skinning).
export interface SculptOpts {
  groups?: Prim[][];
  k?: number;
  // camada de textura de detalhe por cor (DETAIL.*); padrão: roupa de personagem
  texFn?: (hex: string, shine: number) => number;
}

// textura de detalhe da roupa pela cor: metal onde brilha, couro nos marrons escuros, pano no
// resto; pele e cabelo claro ficam lisos
const hslT = { h: 0, s: 0, l: 0 };
const tmpT = new THREE.Color();
export function charTex(hex: string, shine: number): number {
  if (shine > 0.01) return 7; // metal
  tmpT.set(hex).getHSL(hslT);
  const h = hslT.h * 360;
  if (h >= 10 && h <= 45 && hslT.s > 0.2) return hslT.l < 0.42 ? 6 : 0; // couro / pele
  if (hslT.s < 0.12) return hslT.l < 0.25 ? 6 : 5;
  return 5; // pano
}
// multiplica o tamanho do voxel de tudo que for esculpido (figurantes: malha mais leve e rápida)
export const SCULPT_LOD = { k: 1 };
export function sculpt(prims: Prim[], voxel = 0.016, aoStrength = 0.32, opts: SculptOpts = {}): THREE.BufferGeometry {
  voxel *= SCULPT_LOD.k;
  const groups = opts.groups;
  const kx = opts.k ?? 0.025;
  // caixa de cada grupo: um grupo longe do ponto nem é avaliado
  const gb = groups?.map((gp) => bounds(gp));
  const F = groups
    ? (x: number, y: number, z: number) => {
        let d = 1e9;
        for (let g = 0; g < groups.length; g++) {
          const b = gb![g];
          const dx = Math.max(b.min.x - x, 0, x - b.max.x), dy = Math.max(b.min.y - y, 0, y - b.max.y), dz = Math.max(b.min.z - z, 0, z - b.max.z);
          if (Math.hypot(dx, dy, dz) > d + kx) continue;
          d = smin(d, field(groups[g], x, y, z), kx);
        }
        return d;
      }
    : (x: number, y: number, z: number) => field(prims, x, y, z);
  const { min, max } = bounds(prims);
  const nx = Math.ceil((max.x - min.x) / voxel) + 1;
  const ny = Math.ceil((max.y - min.y) / voxel) + 1;
  const nz = Math.ceil((max.z - min.z) / voxel) + 1;
  const f = new Float32Array(nx * ny * nz);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // grade grossa (a cada 2 voxels) e só refina perto da superfície: longe dela, o valor da
  // amostra grossa vizinha basta (o campo muda no máximo ~1 por unidade de distância)
  const even = (i: number, n: number) => Math.min(n - 1 - ((n - 1) % 2), 2 * Math.round(i / 2));
  for (let k = 0; k < nz; k += 2)
    for (let j = 0; j < ny; j += 2)
      for (let i = 0; i < nx; i += 2) f[id(i, j, k)] = F(min.x + i * voxel, min.y + j * voxel, min.z + k * voxel);
  const far = voxel * 3;
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (i % 2 === 0 && j % 2 === 0 && k % 2 === 0) continue;
        const c = f[id(even(i, nx), even(j, ny), even(k, nz))];
        f[id(i, j, k)] = Math.abs(c) > far ? c : F(min.x + i * voxel, min.y + j * voxel, min.z + k * voxel);
      }

  // Surface Nets: um vértice por célula cortada pela superfície (média dos cruzamentos nas arestas)
  const cx = nx - 1, cy = ny - 1, cz = nz - 1;
  const cellV = new Int32Array(cx * cy * cz).fill(-1);
  const cid = (i: number, j: number, k: number) => i + cx * (j + cy * k);
  const pos: number[] = [];
  const corners = [
    [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
    [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
  ];
  const edges = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const v = new Float32Array(8);
  for (let k = 0; k < cz; k++)
    for (let j = 0; j < cy; j++)
      for (let i = 0; i < cx; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          v[c] = f[id(i + corners[c][0], j + corners[c][1], k + corners[c][2])];
          if (v[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of edges) {
          const va = v[a], vb = v[b];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          sx += corners[a][0] + (corners[b][0] - corners[a][0]) * t;
          sy += corners[a][1] + (corners[b][1] - corners[a][1]) * t;
          sz += corners[a][2] + (corners[b][2] - corners[a][2]) * t;
          n++;
        }
        cellV[cid(i, j, k)] = pos.length / 3;
        pos.push(min.x + (i + sx / n) * voxel, min.y + (j + sy / n) * voxel, min.z + (k + sz / n) * voxel);
      }

  // faces: cada aresta da grade que cruza a superfície vira um quad entre as 4 células em volta
  const idx: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    idx.push(a, b, c, a, c, d);
  };
  // a superfície nunca encosta na borda (há margem), então só olhamos arestas internas;
  // a orientação de cada triângulo é corrigida depois pela normal do campo
  for (let k = 1; k < cz; k++)
    for (let j = 1; j < cy; j++)
      for (let i = 0; i < cx; i++)
        if (f[id(i, j, k)] < 0 !== f[id(i + 1, j, k)] < 0)
          quad(cellV[cid(i, j - 1, k - 1)], cellV[cid(i, j, k - 1)], cellV[cid(i, j, k)], cellV[cid(i, j - 1, k)]);
  for (let k = 1; k < cz; k++)
    for (let j = 0; j < cy; j++)
      for (let i = 1; i < cx; i++)
        if (f[id(i, j, k)] < 0 !== f[id(i, j + 1, k)] < 0)
          quad(cellV[cid(i - 1, j, k - 1)], cellV[cid(i - 1, j, k)], cellV[cid(i, j, k)], cellV[cid(i, j, k - 1)]);
  for (let k = 0; k < cz; k++)
    for (let j = 1; j < cy; j++)
      for (let i = 1; i < cx; i++)
        if (f[id(i, j, k)] < 0 !== f[id(i, j, k + 1)] < 0)
          quad(cellV[cid(i - 1, j - 1, k)], cellV[cid(i, j - 1, k)], cellV[cid(i, j, k)], cellV[cid(i - 1, j, k)]);

  // projeta os vértices na superfície exata e tira a normal do gradiente
  const nv = pos.length / 3;
  const nrm = new Float32Array(nv * 3);
  const e = voxel * 0.5;
  const grad = (x: number, y: number, z: number, out: number[]) => {
    // gradiente pelo tetraedro (4 amostras em vez de 6)
    const a = F(x + e, y - e, z - e), b = F(x - e, y - e, z + e), cc = F(x - e, y + e, z - e), dd = F(x + e, y + e, z + e);
    out[0] = a - b - cc + dd;
    out[1] = -a - b + cc + dd;
    out[2] = -a + b - cc + dd;
    const l = Math.hypot(out[0], out[1], out[2]) || 1;
    out[0] /= l;
    out[1] /= l;
    out[2] /= l;
  };
  const g = [0, 0, 0];
  for (let i = 0; i < nv; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    for (let it = 0; it < 2; it++) {
      const d = F(x, y, z);
      grad(x, y, z, g);
      const step = THREE.MathUtils.clamp(d, -voxel, voxel);
      x -= g[0] * step;
      y -= g[1] * step;
      z -= g[2] * step;
    }
    grad(x, y, z, g);
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    nrm.set(g, i * 3);
  }

  // orientação dos triângulos: concorda com a normal do campo
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (let t = 0; t < idx.length; t += 3) {
    A.fromArray(pos, idx[t] * 3);
    B.fromArray(pos, idx[t + 1] * 3);
    C.fromArray(pos, idx[t + 2] * 3);
    N.subVectors(B, A).cross(C.sub(A));
    const nx2 = nrm[idx[t] * 3] + nrm[idx[t + 1] * 3] + nrm[idx[t + 2] * 3];
    const ny2 = nrm[idx[t] * 3 + 1] + nrm[idx[t + 1] * 3 + 1] + nrm[idx[t + 2] * 3 + 1];
    const nz2 = nrm[idx[t] * 3 + 2] + nrm[idx[t + 1] * 3 + 2] + nrm[idx[t + 2] * 3 + 2];
    if (N.x * nx2 + N.y * ny2 + N.z * nz2 < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }

  // cor: forma sólida mais próxima; regiões "paint" (fendas, brasões) pintam por cima
  const colors = new Float32Array(nv * 3);
  const mids = new Float32Array(nv);
  const shine = new Float32Array(nv);
  const texA = new Float32Array(nv);
  const texFn = opts.texFn ?? charTex;
  const col = new THREE.Color();
  const solids = prims.filter((p) => !p.paint && !p.sub);
  const paints = prims.filter((p) => p.paint);
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let best = solids[0];
    let bd = 1e9;
    for (const p of solids) {
      // empate: a forma declarada depois (detalhe por cima) ganha
      const d = primDist(p, x, y, z);
      if (d <= bd + 0.004) {
        bd = Math.min(bd, d);
        best = p;
      }
    }
    let hex = best.color;
    for (const p of paints) if (primDist(p, x, y, z) < 0) hex = p.color;
    mids[i] = materialId(hex);
    shine[i] = SHINY.get(hex.toLowerCase()) ?? 0;
    texA[i] = texFn(hex, shine[i]);
    col.set(hex).convertSRGBToLinear();
    // oclusão de cavidade assada: amostra o campo ao longo da normal — dobras, encaixes de
    // placa e o vão entre peças escurecem, dando volume que a luz chapada sozinha não dá
    const ox = nrm[i * 3], oy = nrm[i * 3 + 1], oz = nrm[i * 3 + 2];
    let occ = 0;
    for (const d of AO_STEPS) occ += Math.max(0, d - F(x + ox * d, y + oy * d, z + oz * d)) / d;
    const ao = 1 - Math.min(0.5, occ * aoStrength);
    colors.set([col.r * ao, col.g * ao, col.b * ao], i * 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("mid", new THREE.BufferAttribute(mids, 1));
  geo.setAttribute("shine", new THREE.BufferAttribute(shine, 1));
  geo.setAttribute("tex", new THREE.BufferAttribute(texA, 1));
  if (groups) {
    const grp = new Float32Array(nv);
    for (let i = 0; i < nv; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      let best = 0, bd = 1e9;
      groups.forEach((gp, gi) => {
        const d = field(gp, x, y, z);
        if (d < bd) {
          bd = d;
          best = gi;
        }
      });
      grp[i] = best;
    }
    geo.setAttribute("grp", new THREE.BufferAttribute(grp, 1));
  }
  geo.setIndex(idx);
  return geo;
}
