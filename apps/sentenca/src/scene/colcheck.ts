// A CONFERÊNCIA DE COLISÃO (só em desenvolvimento; DESIGN.md §124). Pergunta, sala por sala, se tudo que se vê e é sólido segura o jogador e o
// dado. Não confia em olho nem em lista: testa o que o motor faz de verdade.
//  1. ONDE O JOGADOR CHEGA: a partir do começo da sala, anda numa grade de 10 cm com as mesmas regras do motor (o círculo de 0,3 m contra os
//     `rects` da sala na altura dos pés, `clampPlayer`, o chão de `groundY` escolhido pelos pés). Cada casa guarda as alturas de pé que alcança.
//  2. O QUE SE VÊ: cada malha visível e sólida da sala, amostrada na superfície a cada ~8 cm (depois do `kit.bake`, as peças estão juntas por
//     material: o relatório agrupa os pontos em montinhos, com o lugar, o tamanho e a cor).
//  3. BURACO DO JOGADOR: um ponto da superfície a menos de 0,2 m (em planta) de um lugar onde o centro do jogador consegue ficar, na altura do
//     corpo (de 0,3 m acima do pé, o degrau que o motor sobe sozinho, até 1,85 m). Quer dizer que o corpo dele entra 10 cm ou mais no objeto.
//  4. BURACO DO DADO: um ponto da superfície até 2,5 m acima de um chão que o jogador pisa (a 1 m dele), acima do chão do dado (`dieFloor`), que
//     não está dentro (com folga de 5 cm) de nenhuma caixa de `boxes` nem fora dos limites de `clampDie`: o dado atravessaria ali.
// O que NÃO precisa de colisão (e o critério): o que não é malha (chamas, brilhos, partículas, linhas), o invisível, o transparente que é luz
// (somado, sem gravar profundidade, ou quase transparente), os decalques e escritas (desenhados com `polygonOffset`: fuligem, musgo, riscos,
// sombras de contato, tapetes), os personagens (malha com esqueleto: o Escrivão fica atrás de grade ou de mesa, conferido à mão) e o que a sala
// marca com `userData.noCollide` (com o motivo no código; `userData.walkOver` = só o jogador passa por cima, o dado bate). Montinhos do dado com menos de 20 cm de altura acima do que está embaixo deles (o
// chão do dado ou o alto de uma caixa: lascas, cinza, um osso, uma vela num nicho, um livro na mesa) contam à parte, como miúdos: o dado tem 22 cm
// de raio e passa por cima. Uma parede de fora da sala (a que `clampDie` segura) leva junto o que sai menos de 12 cm dela (relevo, argola).
import * as THREE from 'three';
import type { Rect, Room } from './types';

export interface ColHole {
  kind: 'jogador' | 'dado';
  n: number;
  min: number[];
  max: number[];
  mesh: string;
  low?: boolean;
  h?: number; // (dado) a maior altura de um ponto acima do que está embaixo dele
  at?: number[]; // (jogador) de onde ele encosta: o x, o z e a altura do pé de uma casa alcançada
}
export interface ColReport {
  cells: number;
  states: number;
  feet: [number, number];
  meshes: number;
  samples: number;
  skipped: Record<string, number>;
  player: ColHole[];
  die: ColHole[];
  dieLow: ColHole[];
  ms: number;
  trace?: number[][];
}

const H = 0.1; // a grade de onde se anda
const PR = 0.3; // o raio do jogador (scene.ts)
const NEAR = 0.2; // a menos disto do centro do jogador, o corpo entra no objeto
const BODY0 = 0.3; // o motor sobe sozinho o que tem menos de 30 cm (o `r[4] - 0.3` de pushOut)
const BODY1 = 1.85;
const DIE_NEAR = 1.0;
const DIE_TOP = 2.5;
const DIE_TOL = 0.05;
const STEP = 0.08;
const WALL = 0.12;

const r2 = (v: number) => Math.round(v * 100) / 100;

function solidMaterial(m: THREE.Material | undefined): string | null {
  if (!m) return 'sem material'; // i18n-ok (relatório de teste, não é texto do jogo)
  if (!m.visible || m.colorWrite === false) return 'invisível'; // i18n-ok
  if (m.polygonOffset) return 'decalque';
  if (m.transparent && (!m.depthWrite || m.blending === THREE.AdditiveBlending || m.opacity < 0.9)) return 'luz/transparente';
  return null;
}

export function collisionCheck(room: Room, bounds: THREE.Box3, o: { start?: THREE.Vector3[]; G?: number; extra?: Rect[]; trace?: [number, number]; pes?: (F: number) => void } = {}): ColReport {
  const t0 = performance.now();
  const X0 = bounds.min.x - 0.5;
  const Z0 = bounds.min.z - 0.5;
  const NX = Math.ceil((bounds.max.x + 0.5 - X0) / H);
  const NZ = Math.ceil((bounds.max.z + 0.5 - Z0) / H);
  const cx = (i: number) => X0 + (i + 0.5) * H;
  const cz = (k: number) => Z0 + (k + 0.5) * H;
  // ── os obstáculos por altura de pé (com cache) e um balde de 1 m para achar os de perto ──
  type Act = { r: Rect[]; bucket: Map<number, number[]> };
  const rectCache = new Map<number, Act>();
  const BK = 1;
  const bkey = (a: number, b: number) => (a + 1000) * 4096 + (b + 1000);
  // (as passagens para as salas vizinhas ficam tampadas: o corredor de ligação tem as paredes dele, que não são desta sala)
  const lids: Rect[] = [];
  const ex = room.exit ?? { x: 0, z: room.doorZ, dx: 0, dz: -1 };
  const en = room.entry ?? { x: 0, z: room.entranceZ, dx: 0, dz: -1 };
  for (const [o, s] of [[ex, 1], [en, -1]] as const) {
    const px = o.x + o.dx * s * 0.75;
    const pz = o.z + o.dz * s * 0.75;
    const hx = Math.abs(o.dx) > 0.5 ? 0.35 : 1.6;
    const hz = Math.abs(o.dz) > 0.5 ? 0.35 : 1.6;
    lids.push([px - hx, pz - hz, px + hx, pz + hz]);
  }
  const rectsAt = (F: number): Act => {
    const key = Math.round(F * 100);
    let a = rectCache.get(key);
    if (a) return a;
    const f = key / 100;
    const all = [...room.rects(f), ...lids, ...(o.extra ?? [])];
    const r = all.filter((q) => !(q[4] !== undefined && f >= q[4] - 0.3) && !(q[5] !== undefined && f < q[5] - 0.5));
    const bucket = new Map<number, number[]>();
    r.forEach((q, idx) => {
      for (let a0 = Math.floor((q[0] - PR) / BK); a0 <= Math.floor((q[2] + PR) / BK); a0++)
        for (let b0 = Math.floor((q[1] - PR) / BK); b0 <= Math.floor((q[3] + PR) / BK); b0++) {
          const kk = bkey(a0, b0);
          const l = bucket.get(kk);
          if (l) l.push(idx);
          else bucket.set(kk, [idx]);
        }
    });
    a = { r, bucket };
    rectCache.set(key, a);
    return a;
  };
  const cp = new THREE.Vector3();
  const blocked = (x: number, z: number, F: number) => {
    const a = rectsAt(F);
    const l = a.bucket.get(bkey(Math.floor(x / BK), Math.floor(z / BK)));
    if (l)
      for (const idx of l) {
        const q = a.r[idx];
        const dx = x - Math.max(q[0], Math.min(x, q[2]));
        const dz = z - Math.max(q[1], Math.min(z, q[3]));
        if (dx * dx + dz * dz < (PR - 0.02) * (PR - 0.02)) return true;
      }
    if (room.clampPlayer) {
      o.pes?.(F); // (a borda de algumas salas depende da altura dos pés, e lê-a do jogador: `ctx.feetY()`)
      cp.set(x, F + 1.6, z);
      room.clampPlayer(cp);
      if (Math.abs(cp.x - x) + Math.abs(cp.z - z) > 0.02) return true;
    }
    return false;
  };
  // ── 1. onde o jogador chega ──
  const reach: (number[] | undefined)[] = new Array(NX * NZ);
  const qc: number[] = [];
  const qf: number[] = [];
  const qp: number[] = []; // (de onde veio: para `trace`)
  let states = 0;
  let from = -1;
  const visit = (c: number, F: number) => {
    const l = reach[c];
    if (l) {
      for (const f of l) if (Math.abs(f - F) < 0.04) return;
      l.push(F);
    } else reach[c] = [F];
    qc.push(c);
    qf.push(F);
    qp.push(from);
    states++;
  };
  const starts = o.start ?? [room.start];
  for (const s of starts) {
    const i = Math.floor((s.x - X0) / H);
    const k = Math.floor((s.z - Z0) / H);
    if (i < 0 || k < 0 || i >= NX || k >= NZ) continue;
    visit(k * NX + i, room.groundY(cx(i), cz(k), s.y));
  }
  const floorMin = bounds.min.y - 3;
  for (let h = 0; h < qc.length && states < 4e6; h++) {
    const c = qc[h];
    const F = qf[h];
    from = h;
    const i = c % NX;
    const k = (c - i) / NX;
    for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di;
      const kk = k + dk;
      if (ii < 0 || kk < 0 || ii >= NX || kk >= NZ) continue;
      const x = cx(ii);
      const z = cz(kk);
      if (blocked(x, z, F)) continue;
      const F2 = room.groundY(x, z, F);
      if (!Number.isFinite(F2) || F2 < floorMin || F2 - F > 0.65) continue;
      if (Math.abs(F2 - F) > 0.01 && blocked(x, z, F2)) continue;
      visit(kk * NX + ii, F2);
    }
  }
  let trace: number[][] | undefined;
  if (o.trace) {
    const tc = Math.floor((o.trace[1] - Z0) / H) * NX + Math.floor((o.trace[0] - X0) / H);
    let h = qc.indexOf(tc);
    trace = [];
    while (h >= 0) {
      const c = qc[h];
      const i = c % NX;
      trace.push([r2(cx(i)), r2(cz((c - i) / NX)), r2(qf[h])]);
      h = qp[h];
    }
    trace = trace.reverse().filter((_, k, a) => k % 10 === 0 || k === a.length - 1);
  }
  let cells = 0;
  let fMin = Infinity;
  let fMax = -Infinity;
  for (const l of reach)
    if (l) {
      cells++;
      for (const f of l) {
        fMin = Math.min(fMin, f);
        fMax = Math.max(fMax, f);
      }
    }
  // a máscara do dado: em cada casa, o pé mais alto alcançado a até 1 m (o dado vai até 2,5 m acima dele)
  const dieTop = new Float32Array(NX * NZ).fill(-Infinity);
  const DR = Math.ceil(DIE_NEAR / H);
  for (let c = 0; c < reach.length; c++) {
    const l = reach[c];
    if (!l) continue;
    const top = Math.max(...l) + DIE_TOP;
    const i = c % NX;
    const k = (c - i) / NX;
    for (let dk = -DR; dk <= DR; dk++) {
      const kk = k + dk;
      if (kk < 0 || kk >= NZ) continue;
      for (let di = -DR; di <= DR; di++) {
        const ii = i + di;
        if (ii < 0 || ii >= NX || di * di + dk * dk > DR * DR) continue;
        const j = kk * NX + ii;
        if (dieTop[j] < top) dieTop[j] = top;
      }
    }
  }
  // ── as caixas do dado, num balde de 1 m ──
  const boxes = room.boxes;
  const bb = new Map<number, number[]>();
  boxes.forEach((b, idx) => {
    if (b.max.x - b.min.x > 200 || b.max.z - b.min.z > 200) return;
    for (let a0 = Math.floor((b.min.x - DIE_TOL) / BK); a0 <= Math.floor((b.max.x + DIE_TOL) / BK); a0++)
      for (let b0 = Math.floor((b.min.z - DIE_TOL) / BK); b0 <= Math.floor((b.max.z + DIE_TOL) / BK); b0++) {
        const kk = bkey(a0, b0);
        const l = bb.get(kk);
        if (l) l.push(idx);
        else bb.set(kk, [idx]);
      }
  });
  const dp = new THREE.Vector3();
  const dv = new THREE.Vector3();
  const dieCovered = (x: number, y: number, z: number) => {
    const l = bb.get(bkey(Math.floor(x / BK), Math.floor(z / BK)));
    if (l)
      for (const idx of l) {
        const b = boxes[idx];
        if (x > b.min.x - DIE_TOL && x < b.max.x + DIE_TOL && y > b.min.y - DIE_TOL && y < b.max.y + DIE_TOL && z > b.min.z - DIE_TOL && z < b.max.z + DIE_TOL) return true;
      }
    // (a parede de fora da sala, que `clampDie` segura: o que sai menos de 12 cm dela, relevo, argola, lousa, escrita, conta como a parede)
    dp.set(x, y, z);
    dv.set(0, 0, 0);
    room.clampDie(dp, dv, 0.5, WALL);
    return Math.abs(dp.x - x) + Math.abs(dp.y - y) + Math.abs(dp.z - z) > 0.012;
  };
  // ── 2. o que se vê ──
  room.group.updateMatrixWorld(true);
  const inv = room.group.matrixWorld.clone().invert();
  const skipped: Record<string, number> = {};
  const skip = (why: string) => (skipped[why] = (skipped[why] ?? 0) + 1);
  type Hit = { mesh: number; x: number; y: number; z: number; w?: number[]; h?: number };
  const pHits: Hit[] = [];
  const dHits: Hit[] = [];
  const names: string[] = [];
  let samples = 0;
  let meshes = 0;
  // (o que o jogador passa por cima de propósito, `userData.walkOver`: o dado bate, o jogador não)
  const walkOver = (obj: THREE.Object3D) => {
    for (let p: THREE.Object3D | null = obj; p && p !== room.group; p = p.parent) if (p.userData.walkOver) return true;
    return false;
  };
  const noPlayer = new Set<number>();
  const shown = (obj: THREE.Object3D) => {
    for (let p: THREE.Object3D | null = obj; p && p !== room.group; p = p.parent) if (!p.visible || p.userData.noCollide) return false;
    return true;
  };
  const yLo = fMin + 0.02;
  const yHi = fMax + DIE_TOP + 0.05;
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const C = new THREE.Vector3();
  const M = new THREE.Matrix4();
  const MI = new THREE.Matrix4();
  // o chão em que o ponto está, mais o degrau que o motor sobe sozinho (30 cm); numa rampa (a escada), mais um espelho e o focinho (45 cm)
  const groundAt = (x: number, z: number, F: number) => {
    const g = room.groundY(x, z, F);
    const slope = Math.abs(room.groundY(x + 0.12, z, F) - room.groundY(x - 0.12, z, F)) + Math.abs(room.groundY(x, z + 0.12, F) - room.groundY(x, z - 0.12, F));
    return g + (slope > 0.04 && slope < 0.7 ? 0.45 : BODY0);
  };
  const sample = (mi: number, x: number, y: number, z: number) => {
    samples++;
    const i = Math.floor((x - X0) / H);
    const k = Math.floor((z - Z0) / H);
    if (i < 0 || k < 0 || i >= NX || k >= NZ) return;
    // o jogador
    let pl: number[] | null = null;
    let gP = NaN; // (o chão de onde o ponto está: numa escada, a rampa; o degrau sai dela menos de 30 cm, como o motor sobe)
    for (let dk = -2; dk <= 2 && !pl; dk++) {
      const kk = k + dk;
      if (kk < 0 || kk >= NZ) continue;
      for (let di = -2; di <= 2 && !pl; di++) {
        const ii = i + di;
        if (ii < 0 || ii >= NX) continue;
        const l = reach[kk * NX + ii];
        if (!l) continue;
        const ddx = cx(ii) - x;
        const ddz = cz(kk) - z;
        if (ddx * ddx + ddz * ddz > NEAR * NEAR) continue;
        for (const F of l)
          if (y > F + BODY0 && y < F + BODY1 && y > (Number.isNaN(gP) ? (gP = groundAt(x, z, F)) : gP)) {
            pl = [r2(cx(ii)), r2(cz(kk)), r2(F)];
            break;
          }
      }
    }
    if (pl && !noPlayer.has(mi)) pHits.push({ mesh: mi, x, y, z, w: pl });
    // o dado
    if (y <= dieTop[k * NX + i]) {
      const f0 = room.dieFloor(x, z);
      if (y <= f0 + 0.03) return;
      // (numa rampa do dado, a escada de verdade: o degrau sai da rampa até um espelho e o focinho, até ~40 cm; o dado rola pela rampa)
      if (y <= f0 + 0.4 && Math.abs(room.dieFloor(x + 0.12, z) - room.dieFloor(x - 0.12, z)) + Math.abs(room.dieFloor(x, z + 0.12) - room.dieFloor(x, z - 0.12)) > 0.04) return;
      if (!dieCovered(x, y, z)) {
        // (a altura do ponto acima do que está embaixo dele: o chão do dado ou o alto de uma caixa; para os miúdos)
        let under = f0;
        const l = bb.get(bkey(Math.floor(x / BK), Math.floor(z / BK)));
        if (l) for (const idx of l) { const b = boxes[idx]; if (x >= b.min.x - 0.03 && x <= b.max.x + 0.03 && z >= b.min.z - 0.03 && z <= b.max.z + 0.03 && b.max.y <= y + 0.05 && b.max.y > under) under = b.max.y; }
        dHits.push({ mesh: mi, x, y, z, h: y - under });
      }
    }
  };
  room.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!shown(mesh)) return skip(mesh.userData.noCollide ? 'noCollide' : 'invisível'); // i18n-ok
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) return skip('personagem');
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const whyNot = mats.map(solidMaterial);
    if (whyNot.every((w) => w)) return skip(whyNot[0]!);
    const geo = mesh.geometry;
    const pos = geo.attributes.position as THREE.BufferAttribute | undefined;
    if (!pos) return;
    meshes++;
    const mat0 = mats.find((_, j) => !whyNot[j]) as THREE.MeshLambertMaterial;
    const mi = names.length;
    if (walkOver(mesh)) noPlayer.add(mi);
    names.push(`${mesh.name || geo.type}·${mat0.type.replace('Mesh', '').replace('Material', '')}·${mat0.color ? '#' + mat0.color.getHexString() : '-'}${mat0.map ? '·tex' : ''}`);
    const idx = geo.index;
    const nTri = idx ? idx.count / 3 : pos.count / 3;
    const inst = (mesh as THREE.InstancedMesh).isInstancedMesh ? (mesh as THREE.InstancedMesh) : null;
    const nInst = inst ? inst.count : 1;
    // (os grupos de material: só os triângulos dos materiais sólidos)
    const groups = geo.groups.length && Array.isArray(mesh.material) ? geo.groups.filter((g) => !whyNot[g.materialIndex ?? 0]) : null;
    const triOk = (t: number) => !groups || groups.some((g) => t * 3 >= g.start && t * 3 < g.start + g.count);
    for (let n = 0; n < nInst; n++) {
      M.multiplyMatrices(inv, mesh.matrixWorld);
      if (inst) {
        inst.getMatrixAt(n, MI);
        M.multiply(MI);
      }
      for (let t = 0; t < nTri; t++) {
        if (!triOk(t)) continue;
        const a = idx ? idx.getX(t * 3) : t * 3;
        const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        A.fromBufferAttribute(pos, a).applyMatrix4(M);
        B.fromBufferAttribute(pos, b).applyMatrix4(M);
        C.fromBufferAttribute(pos, c).applyMatrix4(M);
        if (Math.max(A.y, B.y, C.y) < yLo || Math.min(A.y, B.y, C.y) > yHi) continue;
        if (Math.max(A.x, B.x, C.x) < X0 || Math.min(A.x, B.x, C.x) > X0 + NX * H || Math.max(A.z, B.z, C.z) < Z0 || Math.min(A.z, B.z, C.z) > Z0 + NZ * H) continue;
        const e = Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A));
        const s = Math.min(320, Math.max(1, Math.ceil(e / STEP)));
        for (let u = 0; u <= s; u++)
          for (let v = 0; v <= s - u; v++) {
            const fu = u / s;
            const fv = v / s;
            const x = A.x + (B.x - A.x) * fu + (C.x - A.x) * fv;
            const y = A.y + (B.y - A.y) * fu + (C.y - A.y) * fv;
            if (y < yLo || y > yHi) continue;
            const z = A.z + (B.z - A.z) * fu + (C.z - A.z) * fv;
            sample(mi, x, y, z);
          }
      }
    }
  });
  // ── os montinhos: pontos a até ~0,5 m uns dos outros (de uma ou mais malhas: um objeto, como o relatório conta) ──
  const cluster = (hits: Hit[], kind: 'jogador' | 'dado'): ColHole[] => {
    const G = o.G ?? 0.5;
    const key = (h: Hit) => `${Math.floor(h.x / G)}|${Math.floor(h.y / G)}|${Math.floor(h.z / G)}`;
    const cellsOf = new Map<string, Hit[]>();
    for (const h of hits) {
      const kk = key(h);
      const l = cellsOf.get(kk);
      if (l) l.push(h);
      else cellsOf.set(kk, [h]);
    }
    const seen = new Set<string>();
    const out: ColHole[] = [];
    for (const k0 of cellsOf.keys()) {
      if (seen.has(k0)) continue;
      seen.add(k0);
      const stack = [k0];
      const mn = [Infinity, Infinity, Infinity];
      const mx = [-Infinity, -Infinity, -Infinity];
      let n = 0;
      let w: number[] | undefined;
      let hMax = 0;
      const by = new Map<number, number>();
      while (stack.length) {
        const kk = stack.pop()!;
        const [a, b, c] = kk.split('|').map(Number);
        for (const h of cellsOf.get(kk)!) {
          n++;
          w ??= h.w;
          hMax = Math.max(hMax, h.h ?? 0);
          by.set(h.mesh, (by.get(h.mesh) ?? 0) + 1);
          mn[0] = Math.min(mn[0], h.x);
          mn[1] = Math.min(mn[1], h.y);
          mn[2] = Math.min(mn[2], h.z);
          mx[0] = Math.max(mx[0], h.x);
          mx[1] = Math.max(mx[1], h.y);
          mx[2] = Math.max(mx[2], h.z);
        }
        for (let da = -1; da <= 1; da++)
          for (let db = -1; db <= 1; db++)
            for (let dc = -1; dc <= 1; dc++) {
              const nk = `${a + da}|${b + db}|${c + dc}`;
              if (!seen.has(nk) && cellsOf.has(nk)) {
                seen.add(nk);
                stack.push(nk);
              }
            }
      }
      const top = [...by.entries()].sort((p, q) => q[1] - p[1]).slice(0, 3);
      const hole: ColHole = { kind, n, at: w, min: mn.map(r2), max: mx.map(r2), mesh: top.map(([m, c]) => `${names[m]} (${c})`).join(' + ') + (by.size > 3 ? ` +${by.size - 3}` : '') };
      // (miúdo: todo ponto a menos de 20 cm acima do que está embaixo dele, o chão do dado ou o alto de uma caixa: uma lasca, uma vela num nicho,
      // um livro na mesa, a borda de uma piscina)
      if (kind === 'dado') {
        hole.low = hMax < 0.2;
        hole.h = r2(hMax);
      }
      out.push(hole);
    }
    return out.sort((p, q) => q.n - p.n);
  };
  const die = cluster(dHits, 'dado');
  return {
    cells,
    states,
    feet: [r2(fMin), r2(fMax)],
    meshes,
    samples,
    skipped,
    player: cluster(pHits, 'jogador'),
    die: die.filter((h) => !h.low),
    dieLow: die.filter((h) => h.low),
    trace,
    ms: Math.round(performance.now() - t0),
  };
}
