// AS FACES QUE BRIGAM (DESIGN.md §211): duas superfícies no MESMO plano, uma por cima da outra (a ponta de um muro e a ombreira lavrada encostada
// nela, o chão e a laje rente a ele, o topo de um muro e o teto), não têm dono: a placa de vídeo decide pixel a pixel qual das duas aparece, por
// arredondamento, e a decisão muda a cada passo da câmera. Na tela isso é o "z-fighting": manchas que piscam e tremem nas paredes e no chão.
// Esta passada roda uma vez por sala, depois de montada: acha todas as faces coplanares que se sobrepõem (na geometria, sem depender do ponto de
// vista) e dá um dono a cada uma, sem mudar o desenho: a superfície MENOR (a peça de detalhe, posta ali de propósito) fica onde está, e a maior
// recua 2,5 mm para dentro (um nível por peça, se forem três ou mais). Os decalques transparentes (fuligem, umidade, poças) que estavam rentes a
// uma superfície ganham o mesmo `polygonOffset` dos outros decalques (ficam sempre na frente). Nada que o jogador alcança muda: colisão, mira e
// puzzles têm geometria própria, e 2,5 mm não se veem (um pixel do jogo, a 2 m, tem ~1 cm).
import * as THREE from 'three';

const STEP = 0.0025; // quanto recua cada nível (m)
const GAP = 0.0015; // até que distância entre os planos as faces ainda brigam (m)
const MIN_AREA = 1e-4; // sobreposição mínima que conta (1 cm²)

const area2 = (p: number[][]) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
// Sutherland–Hodgman: o polígono `poly` cortado pelo semiplano à esquerda de a→b
const clip = (poly: number[][], a: number[], b: number[]) => {
  const out: number[][] = [];
  const side = (p: number[]) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) {
      const u = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
    }
  }
  return out;
};

class UF {
  p: number[] = [];
  add() {
    this.p.push(this.p.length);
    return this.p.length - 1;
  }
  find(a: number): number {
    while (this.p[a] !== a) a = this.p[a] = this.p[this.p[a]];
    return a;
  }
  union(a: number, b: number) {
    a = this.find(a);
    b = this.find(b);
    if (a !== b) this.p[Math.max(a, b)] = Math.min(a, b);
  }
}

export type CoplanarStats = { tris: number; pairs: number; pushed: number; decals: number; ms: number };

/** Dá um dono às faces coplanares sobrepostas de um grupo (uma sala, um corredor). Roda uma vez, depois de montado e posto no lugar. */
export function fixCoplanar(root: THREE.Object3D): CoplanarStats {
  const t0 = performance.now();
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const hidden = (o: THREE.Object3D) => {
    for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) if (p.userData.noCoplanar) return true;
    return false;
  };
  // as malhas que entram (sólidas e decalques; nada de instâncias, esqueletos, pontos, sprites)
  const meshes: THREE.Mesh[] = [];
  let total = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || (m as unknown as THREE.SkinnedMesh).isSkinnedMesh) return;
    const g = m.geometry as THREE.BufferGeometry;
    const P = g?.attributes?.position;
    if (!P || P.itemSize !== 3 || g.morphAttributes?.position || hidden(m)) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if (mats.every((x) => !x || x.colorWrite === false || x.visible === false)) return;
    meshes.push(m);
    total += Math.floor((g.index ? g.index.count : P.count) / 3);
  });
  const stats: CoplanarStats = { tris: 0, pairs: 0, pushed: 0, decals: 0, ms: 0 };
  if (!total) return stats;
  // os triângulos, no espaço da sala, em vetores tipados (uma sala tem dezenas de milhares)
  const TV = new Float64Array(total * 9); // vértices
  const TN = new Float64Array(total * 3); // normal
  const TD = new Float64Array(total); // distância do plano
  const TA = new Float64Array(total); // área
  const TM = new Int32Array(total); // malha
  const TT = new Int32Array(total); // triângulo dentro da malha
  const TF = new Uint8Array(total); // 1 = decalque (transparente sem profundidade), 2 = já tem polygonOffset
  const TMat: THREE.Material[] = [];
  const toRoom: THREE.Matrix4[] = [];
  const v = new THREE.Vector3();
  let N = 0;
  meshes.forEach((m, mi) => {
    const g = m.geometry as THREE.BufferGeometry;
    const P = g.attributes.position;
    const M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    toRoom.push(M);
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const idx = g.index;
    const nT = Math.floor((idx ? idx.count : P.count) / 3);
    const groups = g.groups;
    let gi = 0;
    for (let t = 0; t < nT; t++) {
      let mat = mats[0];
      if (Array.isArray(m.material) && groups.length) {
        while (gi < groups.length - 1 && t * 3 >= groups[gi].start + groups[gi].count) gi++;
        mat = mats[groups[gi].materialIndex ?? 0];
      }
      if (!mat || mat.colorWrite === false || mat.visible === false) continue;
      const o = N * 9;
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(P, idx ? idx.getX(t * 3 + k) : t * 3 + k).applyMatrix4(M);
        TV[o + k * 3] = v.x;
        TV[o + k * 3 + 1] = v.y;
        TV[o + k * 3 + 2] = v.z;
      }
      const ax = TV[o + 3] - TV[o], ay = TV[o + 4] - TV[o + 1], az = TV[o + 5] - TV[o + 2];
      const bx = TV[o + 6] - TV[o], by = TV[o + 7] - TV[o + 1], bz = TV[o + 8] - TV[o + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz);
      if (l < 4e-5) continue;
      nx /= l;
      ny /= l;
      nz /= l;
      // (dupla face: a normal "canônica", para o teto de dupla face achar o topo do muro e vice-versa)
      if (mat.side === THREE.DoubleSide && (nx < -1e-6 || (Math.abs(nx) <= 1e-6 && (ny < -1e-6 || (Math.abs(ny) <= 1e-6 && nz < 0))))) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      TN[N * 3] = nx;
      TN[N * 3 + 1] = ny;
      TN[N * 3 + 2] = nz;
      TD[N] = nx * TV[o] + ny * TV[o + 1] + nz * TV[o + 2];
      TA[N] = l / 2;
      TM[N] = mi;
      TT[N] = t;
      TF[N] = (mat.transparent && !mat.depthWrite ? 1 : 0) | (mat.polygonOffset ? 2 : 0);
      TMat[N] = mat;
      N++;
    }
  });
  stats.tris = N;
  // baldes: a normal (arredondada) e a distância do plano em fatias de 2 mm (cada triângulo entra na fatia dele e na seguinte)
  const nkOf = (i: number) => ((Math.round(TN[i * 3] * 1000) + 1000) * 2001 + Math.round(TN[i * 3 + 1] * 1000) + 1000) * 2001 + Math.round(TN[i * 3 + 2] * 1000) + 1000;
  const NK = new Float64Array(N);
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < N; i++) {
    NK[i] = nkOf(i);
    const di = Math.floor(TD[i] / 0.002);
    for (const k of [di, di + 1]) {
      const key = NK[i] * 524288 + (k + 262144);
      const L = buckets.get(key);
      if (L) L.push(i);
      else buckets.set(key, [i]);
    }
  }
  // os pares que se sobrepõem de verdade
  const pairs: number[] = [];
  const seen = new Set<number>();
  const decalMats = new Set<THREE.Material>();
  const q2 = (i: number, ux: number, uy: number, uz: number, vx: number, vy: number, vz: number) => {
    const o = i * 9;
    const q: number[][] = [];
    for (let k = 0; k < 3; k++) {
      const x = TV[o + k * 3], y = TV[o + k * 3 + 1], z = TV[o + k * 3 + 2];
      q.push([x * ux + y * uy + z * uz, x * vx + y * vy + z * vz]);
    }
    return area2(q) < 0 ? q.reverse() : q;
  };
  const shared = (a: number, b: number) => {
    let c = 0;
    const oa = a * 9, ob = b * 9;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        if (TV[oa + i * 3] === TV[ob + j * 3] && TV[oa + i * 3 + 1] === TV[ob + j * 3 + 1] && TV[oa + i * 3 + 2] === TV[ob + j * 3 + 2]) {
          c++;
          break;
        }
    return c;
  };
  for (const L of buckets.values()) {
    if (L.length < 2) continue;
    const i0 = L[0];
    const nx = TN[i0 * 3], ny = TN[i0 * 3 + 1], nz = TN[i0 * 3 + 2];
    // base do plano (u, v)
    const ax = Math.abs(nx) < 0.9 ? 1 : 0, ay = 1 - ax;
    let ux = ny * 0 - nz * ay, uy = nz * ax - nx * 0, uz = nx * ay - ny * ax;
    const ul = Math.hypot(ux, uy, uz);
    ux /= ul;
    uy /= ul;
    uz /= ul;
    const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    const n = L.length;
    const BB = new Float64Array(n * 4);
    for (let k = 0; k < n; k++) {
      const o = L[k] * 9;
      let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
      for (let j = 0; j < 3; j++) {
        const x = TV[o + j * 3], y = TV[o + j * 3 + 1], z = TV[o + j * 3 + 2];
        const u = x * ux + y * uy + z * uz, w = x * vx + y * vy + z * vz;
        if (u < u0) u0 = u;
        if (u > u1) u1 = u;
        if (w < w0) w0 = w;
        if (w > w1) w1 = w;
      }
      BB[k * 4] = u0;
      BB[k * 4 + 1] = w0;
      BB[k * 4 + 2] = u1;
      BB[k * 4 + 3] = w1;
    }
    // varredura em u (o balde de um chão grande pode ter milhares de triângulos)
    const ord = Array.from({ length: n }, (_, k) => k).sort((a, b) => BB[a * 4] - BB[b * 4]);
    for (let x = 0; x < n; x++) {
      const ka = ord[x];
      const A = L[ka];
      for (let y = x + 1; y < n; y++) {
        const kb = ord[y];
        if (BB[kb * 4] >= BB[ka * 4 + 2] - 1e-4) break;
        if (BB[ka * 4 + 1] >= BB[kb * 4 + 3] - 1e-4 || BB[kb * 4 + 1] >= BB[ka * 4 + 3] - 1e-4) continue;
        const B = L[kb];
        if (NK[A] !== NK[B] || Math.abs(TD[A] - TD[B]) > GAP) continue;
        if (TF[A] & TF[B] & 1) continue; // (dois decalques se misturam, não brigam)
        if (TM[A] === TM[B] && shared(A, B) >= 2) continue; // (as duas metades da mesma face, vizinhas: não se sobrepõem)
        const key = A < B ? A * N + B : B * N + A;
        if (seen.has(key)) continue;
        seen.add(key);
        let poly = q2(A, ux, uy, uz, vx, vy, vz);
        const qb = q2(B, ux, uy, uz, vx, vy, vz);
        for (let k = 0; k < 3 && poly.length; k++) poly = clip(poly, qb[k], qb[(k + 1) % 3]);
        if (poly.length < 3 || area2(poly) < MIN_AREA) continue;
        stats.pairs++;
        if ((TF[A] | TF[B]) & 1) {
          // um decalque rente a uma superfície: ele fica na frente (como todos os outros decalques do jogo)
          const D = TF[A] & 1 ? A : B;
          if (!(TF[D] & 2)) decalMats.add(TMat[D]);
          continue;
        }
        if ((TF[A] & 2) !== (TF[B] & 2)) continue; // (quem já tem polygonOffset já tem dono)
        pairs.push(A, B);
      }
    }
  }
  decalMats.forEach((m) => {
    m.polygonOffset = true;
    m.polygonOffsetFactor = -1;
    m.polygonOffsetUnits = -2;
    m.needsUpdate = true;
  });
  stats.decals = decalMats.size;
  if (!pairs.length) {
    stats.ms = performance.now() - t0;
    return stats;
  }

  // OS RETALHOS: triângulos da mesma malha, no mesmo plano, ligados por uma aresta (as duas metades de uma face da caixa, um chão inteiro).
  // Um retalho recua inteiro (recuar só meio quadrado abriria uma fresta na diagonal). Só se montam os retalhos de quem briga
  const patchOf = new Map<number, number>(); // triângulo → retalho
  const patchTris: number[][] = [];
  const patchArea: number[] = [];
  const vk = (i: number, k: number) => `${Math.round(TV[i * 9 + k * 3] * 1e4)},${Math.round(TV[i * 9 + k * 3 + 1] * 1e4)},${Math.round(TV[i * 9 + k * 3 + 2] * 1e4)}`;
  const side = (i: number, a: number, b: number, c: number[]) => {
    // de que lado da aresta a→b (vértices a, b do triângulo i) fica o ponto c (na normal de i)
    const o = i * 9;
    const ex = TV[o + b * 3] - TV[o + a * 3], ey = TV[o + b * 3 + 1] - TV[o + a * 3 + 1], ez = TV[o + b * 3 + 2] - TV[o + a * 3 + 2];
    const cx = c[0] - TV[o + a * 3], cy = c[1] - TV[o + a * 3 + 1], cz = c[2] - TV[o + a * 3 + 2];
    return (ey * cz - ez * cy) * TN[i * 3] + (ez * cx - ex * cz) * TN[i * 3 + 1] + (ex * cy - ey * cx) * TN[i * 3 + 2];
  };
  const vert = (i: number, k: number) => [TV[i * 9 + k * 3], TV[i * 9 + k * 3 + 1], TV[i * 9 + k * 3 + 2]];
  // (cada plano de cada malha é montado uma vez só: todos os retalhos dele de uma vez)
  const makePatch = (s: number) => {
    const pick = new Set<number>();
    const di = Math.floor(TD[s] / 0.002);
    for (const k of [di, di + 1]) {
      for (const j of buckets.get(NK[s] * 524288 + (k + 262144)) ?? []) {
        if (TM[j] === TM[s] && NK[j] === NK[s] && Math.abs(TD[j] - TD[s]) < 1e-4 && !patchOf.has(j)) pick.add(j);
      }
    }
    const same = [...pick];
    const uf = new UF();
    same.forEach(() => uf.add());
    const edge = new Map<string, [number, number]>(); // aresta → (posição em `same`, o vértice que sobra)
    same.forEach((j, p) => {
      const ks = [vk(j, 0), vk(j, 1), vk(j, 2)];
      for (let k = 0; k < 3; k++) {
        const a = ks[k], b = ks[(k + 1) % 3];
        const e = a < b ? a + '/' + b : b + '/' + a;
        const prev = edge.get(e);
        if (!prev) edge.set(e, [p, (k + 2) % 3]);
        else {
          const [q, c] = prev;
          const C1 = vert(j, (k + 2) % 3), C2 = vert(same[q], c);
          if (side(j, k, (k + 1) % 3, C1) * side(j, k, (k + 1) % 3, C2) < 0) uf.union(p, q);
        }
      }
    });
    const ids = new Map<number, number>();
    same.forEach((j, p) => {
      const r = uf.find(p);
      let id = ids.get(r);
      if (id === undefined) {
        id = patchTris.length;
        ids.set(r, id);
        patchTris.push([]);
        patchArea.push(0);
      }
      patchTris[id].push(j);
      patchArea[id] += TA[j];
      patchOf.set(j, id);
    });
    return patchOf.get(s)!;
  };
  const comp = new UF();
  const pp: number[] = [];
  for (let k = 0; k < pairs.length; k += 2) {
    const pa = patchOf.get(pairs[k]) ?? makePatch(pairs[k]);
    const pb = patchOf.get(pairs[k + 1]) ?? makePatch(pairs[k + 1]);
    pp.push(pa, pb);
  }
  patchArea.forEach(() => comp.add());
  for (let k = 0; k < pp.length; k += 2) if (pp[k] !== pp[k + 1]) comp.union(pp[k], pp[k + 1]);
  // os níveis: em cada grupo de retalhos que brigam, o menor fica, os outros recuam (o maior, mais fundo)
  const groups = new Map<number, number[]>();
  new Set(pp).forEach((p) => {
    const r = comp.find(p);
    const g = groups.get(r);
    if (g) g.push(p);
    else groups.set(r, [p]);
  });
  const byMesh = new Map<number, { t: number; d: number; i: number }[]>();
  groups.forEach((ps) => {
    ps.sort((a, b) => patchArea[a] - patchArea[b] || a - b);
    ps.forEach((p, k) => {
      if (!k) return;
      const dist = Math.min(k, 4) * STEP;
      for (const i of patchTris[p]) {
        const L = byMesh.get(TM[i]) ?? [];
        L.push({ t: TT[i], d: dist, i });
        byMesh.set(TM[i], L);
      }
    });
  });
  // aplica, NA PRÓPRIA geometria (quem guarda a referência dela para mexer depois continua mexendo na mesma): os vértices dos retalhos recuam.
  // Se um vértice é também de um triângulo que não recua (uma forma de vértices compartilhados), a geometria perde o índice antes (cada triângulo
  // com os seus vértices). Uma geometria usada por mais de uma malha da sala ganha uma cópia só desta malha
  const users = new Map<THREE.BufferGeometry, number>();
  root.traverse((o) => {
    const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if ((o as THREE.Mesh).isMesh && g) users.set(g, (users.get(g) ?? 0) + 1);
  });
  byMesh.forEach((list, mi) => {
    const m = meshes[mi];
    let g = m.geometry as THREE.BufferGeometry;
    // (já mexida por outra sala: uma geometria guardada em cache e usada em várias; recuar de novo somaria os recuos)
    if ((users.get(g) ?? 0) > 1 || g.userData.coplanar) {
      g = g.clone();
      m.geometry = g;
    }
    g.userData.coplanar = true;
    const M = toRoom[mi];
    const Mi = new THREE.Matrix4().copy(M).invert();
    const off = new Map<number, number>(); // triângulo → índice em `list`
    list.forEach((e, k) => off.set(e.t, k));
    let idx = g.index;
    if (idx) {
      // cada vértice tocado precisa de um recuo só, e de ninguém que fique
      const want = new Map<number, number>();
      let clash = false;
      const nT = Math.floor(idx.count / 3);
      for (let t = 0; t < nT && !clash; t++) {
        const k = off.get(t);
        for (let c = 0; c < 3; c++) {
          const vi = idx.getX(t * 3 + c);
          const w = k === undefined ? -1 : k;
          const prev = want.get(vi);
          if (prev === undefined) want.set(vi, w);
          else if (prev !== w && (prev < 0 || w < 0 || list[prev].d !== list[w].d || list[prev].i === undefined || TN[list[prev].i * 3] !== TN[list[w].i * 3] || TN[list[prev].i * 3 + 1] !== TN[list[w].i * 3 + 1] || TN[list[prev].i * 3 + 2] !== TN[list[w].i * 3 + 2])) {
            clash = true;
            break;
          }
        }
      }
      if (clash) {
        const ng = g.toNonIndexed();
        g.setIndex(null);
        for (const k of Object.keys(ng.attributes)) g.setAttribute(k, ng.attributes[k]);
        idx = null;
      }
    }
    const P = g.attributes.position as THREE.BufferAttribute;
    const done = new Set<number>();
    for (const { t, d, i } of list) {
      for (let k = 0; k < 3; k++) {
        const j = idx ? idx.getX(t * 3 + k) : t * 3 + k;
        if (done.has(j)) continue;
        done.add(j);
        v.fromBufferAttribute(P, j).applyMatrix4(M);
        v.x -= TN[i * 3] * d;
        v.y -= TN[i * 3 + 1] * d;
        v.z -= TN[i * 3 + 2] * d;
        v.applyMatrix4(Mi);
        P.setXYZ(j, v.x, v.y, v.z);
      }
      stats.pushed++;
    }
    P.needsUpdate = true;
    g.computeBoundingSphere();
    g.computeBoundingBox();
  });
  stats.ms = performance.now() - t0;
  return stats;
}
