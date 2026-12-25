// (só em desenvolvimento) ONDE A TERRA PODE FICAR (DESIGN.md §267): acha, numa sala ou num corredor já montados, os trechos de parede de pedra que
// encontram um chão de pedra sem nada na frente. A ferramenta `tools/bake_pe.mjs` roda isto em todas e grava `pe.json`; o jogo só lê (`pe.ts`).
// Regras: a parede é de pedra e sobe pelo menos 0,8 m; o chão na frente é de pedra e plano até 0,42 m; e NADA (placa, trilha de fogo, escrita,
// caixote, degrau, porta) toca a faixa de 0,45 m na frente dela. Na dúvida, não põe. Coordenadas do grupo (a sala, ou o mundo nos corredores).
import * as THREE from 'three';

const pedra = (m: THREE.Material | undefined) => !!m && !m.polygonOffset && !!(m.userData.patina || m.userData.rocha);
// o que não conta como obstáculo: sombra de contato, poça de luz, mancha, chama
const ar = (m: THREE.Material) => !m.visible || (m.transparent && (m as THREE.MeshBasicMaterial).isMeshBasicMaterial) || (m.transparent && !(m as THREE.MeshLambertMaterial).emissiveMap && m.polygonOffset && (m as THREE.MeshLambertMaterial).isMeshLambertMaterial);

export function assaPe(grupo: THREE.Object3D): number[][] {
  grupo.updateWorldMatrix(true, true);
  const inv = grupo.matrixWorld.clone().invert();
  const T: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; k: 0 | 1 | 2; duplo: boolean; rod: boolean }[] = []; // k: 0 obstáculo, 1 parede, 2 chão; rod = o rodapé (kit.ts `skirting`): a terra encosta nele
  const m4 = new THREE.Matrix4();
  const n = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const visita = (o: THREE.Object3D) => {
    if (!o.visible) return;
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && !(o as THREE.SkinnedMesh).isSkinnedMesh && !o.userData.pe) {
      const g = mesh.geometry;
      const p = g.attributes.position;
      const ms = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (p && !ms.every(ar)) {
        const ix = g.index;
        const cont = ix ? ix.count : p.count;
        const inst = o as THREE.InstancedMesh;
        const N = inst.isInstancedMesh ? inst.count : 1;
        const direto = o.parent === grupo; // (o que se mexe mora num grupo dele: nunca vira parede)
        for (let q = 0; q < N; q++) {
          m4.multiplyMatrices(inv, o.matrixWorld);
          if (inst.isInstancedMesh) {
            const im = new THREE.Matrix4();
            inst.getMatrixAt(q, im);
            m4.multiply(im);
          }
          const vira = m4.determinant() < 0;
          for (let i = 0; i + 2 < cont; i += 3) {
            const at = (k: number) => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m4);
            const a = at(0);
            const b = at(vira ? 2 : 1);
            const c = at(vira ? 1 : 2);
            n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a));
            if (n.lengthSq() < 1e-12) continue;
            n.normalize();
            let mat = ms[0];
            if (ms.length > 1) for (const gr of g.groups) if (i >= gr.start && i < gr.start + gr.count) mat = ms[gr.materialIndex ?? 0];
            if (!mat || ar(mat)) continue;
            const st = direto && pedra(mat);
            const rod = direto && !!mat.userData.rodape;
            T.push({ a, b, c, k: (st || rod) && Math.abs(n.y) < 0.2 ? 1 : st && Math.abs(n.y) > 0.985 ? 2 : 0, duplo: mat.side === THREE.DoubleSide, rod });
          }
        }
      }
    }
    for (const f of o.children) visita(f);
  };
  for (const f of grupo.children) visita(f);
  // os andares: as alturas com pelo menos 1,5 m² de chão de pedra
  const area = new Map<number, number>();
  for (const t of T) {
    if (t.k !== 2) continue;
    const y = Math.round(((t.a.y + t.b.y + t.c.y) / 3) * 50) / 50;
    area.set(y, (area.get(y) ?? 0) + new THREE.Triangle(t.a, t.b, t.c).getArea());
  }
  // a grade de triângulos (0,5 m)
  const G = 0.5;
  const grade = new Map<string, number[]>();
  T.forEach((t, i) => {
    const x0 = Math.floor(Math.min(t.a.x, t.b.x, t.c.x) / G);
    const x1 = Math.floor(Math.max(t.a.x, t.b.x, t.c.x) / G);
    const z0 = Math.floor(Math.min(t.a.z, t.b.z, t.c.z) / G);
    const z1 = Math.floor(Math.max(t.a.z, t.b.z, t.c.z) / G);
    if ((x1 - x0) * (z1 - z0) > 40000) return;
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const k = `${x},${z}`;
        const l = grade.get(k);
        if (l) l.push(i);
        else grade.set(k, [i]);
      }
  });
  const tri = new THREE.Triangle();
  const bar = new THREE.Vector3();
  const chaoEm = (x: number, z: number, L: number) => {
    for (const i of grade.get(`${Math.floor(x / G)},${Math.floor(z / G)}`) ?? []) {
      const t = T[i];
      if (t.k !== 2 || Math.abs(t.a.y - L) > 0.02) continue;
      tri.set(new THREE.Vector3(t.a.x, 0, t.a.z), new THREE.Vector3(t.b.x, 0, t.b.z), new THREE.Vector3(t.c.x, 0, t.c.z));
      if (tri.getBarycoord(new THREE.Vector3(x, 0, z), bar) && bar.x >= -1e-4 && bar.y >= -1e-4 && bar.z >= -1e-4) return true;
    }
    return false;
  };
  const caixa = new THREE.Box3();
  const livre = (x: number, z: number, nx: number, nz: number, L: number, rod: boolean) => {
    const tx = -nz * 0.13;
    const tz = nx * 0.13;
    caixa.makeEmpty();
    for (const [d, s] of [[0.035, 1], [0.035, -1], [0.45, 1], [0.45, -1]]) {
      caixa.expandByPoint(new THREE.Vector3(x + nx * d + tx * s, L + 0.001, z + nz * d + tz * s));
      caixa.expandByPoint(new THREE.Vector3(x + nx * d + tx * s, L + 0.5, z + nz * d + tz * s));
    }
    for (let gx = Math.floor(caixa.min.x / G); gx <= Math.floor(caixa.max.x / G); gx++)
      for (let gz = Math.floor(caixa.min.z / G); gz <= Math.floor(caixa.max.z / G); gz++)
        for (const i of grade.get(`${gx},${gz}`) ?? []) {
          const t = T[i];
          if (rod && t.rod) continue; // (o rodapé da parede vizinha, no canto)
          if (t.k === 2 && Math.abs(t.a.y - L) < 0.02) continue; // o próprio chão
          if (t.k === 1 && Math.max(t.a.y, t.b.y, t.c.y) > L + 0.7 && Math.min(t.a.y, t.b.y, t.c.y) < L + 0.1) continue; // a parede (e a vizinha, no canto)
          tri.set(t.a, t.b, t.c);
          if (caixa.intersectsTriangle(tri)) return false;
        }
    return true;
  };
  const out: number[][] = [];
  const PASSO = 0.2;
  for (const [L, ar2] of area) {
    if (ar2 < 1.5 || [...area].some(([y, a]) => y !== L && Math.abs(y - L) < 0.035 && (a > ar2 || (a === ar2 && y > L)))) continue; // (dois chãos quase juntos: vale o maior)
    // os cortes das paredes a 6 cm do chão (e a confirmação de que ela sobe)
    const seg: { x0: number; z0: number; x1: number; z1: number; nx: number; nz: number; rod: boolean }[] = [];
    const corta = (t: (typeof T)[number], y: number) => {
      const pts: THREE.Vector3[] = [];
      for (const [p, q] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) if (p.y < y !== q.y < y) pts.push(p.clone().lerp(q, (y - p.y) / (q.y - p.y)));
      return pts.length === 2 ? pts : null;
    };
    const altos: { x0: number; z0: number; x1: number; z1: number }[] = [];
    for (const t of T) {
      if (t.k !== 1) continue;
      const hi = corta(t, L + 0.8);
      if (hi) altos.push({ x0: hi[0].x, z0: hi[0].z, x1: hi[1].x, z1: hi[1].z });
      const lo = corta(t, L + 0.06);
      if (!lo || lo[0].distanceTo(lo[1]) < 0.02) continue;
      n.crossVectors(e1.subVectors(t.b, t.a), e2.subVectors(t.c, t.a)).setY(0).normalize();
      const s = { x0: lo[0].x, z0: lo[0].z, x1: lo[1].x, z1: lo[1].z };
      seg.push({ ...s, nx: n.x, nz: n.z, rod: t.rod });
      if (t.duplo) seg.push({ ...s, nx: -n.x, nz: -n.z, rod: t.rod });
    }
    const sobe = (x: number, z: number, rod: boolean) =>
      altos.some((s) => {
        const dx = s.x1 - s.x0;
        const dz = s.z1 - s.z0;
        const u = Math.max(0, Math.min(1, ((x - s.x0) * dx + (z - s.z0) * dz) / Math.max(1e-9, dx * dx + dz * dz)));
        return Math.hypot(s.x0 + dx * u - x, s.z0 + dz * u - z) < (rod ? 0.14 : 0.04);
      });
    // junta os pedaços da mesma linha (a parede partida em triângulos) por reta e amostra a cada 20 cm
    const retas = new Map<string, { nx: number; nz: number; d: number; rod: boolean; iv: [number, number][] }>();
    for (const s of seg) {
      const d = s.x0 * s.nx + s.z0 * s.nz;
      const k = `${s.nx.toFixed(2)},${s.nz.toFixed(2)},${(Math.round(d * 50) / 50).toFixed(2)},${s.rod}`;
      const r = retas.get(k) ?? { nx: s.nx, nz: s.nz, d, rod: s.rod, iv: [] };
      const u0 = -s.x0 * s.nz + s.z0 * s.nx;
      const u1 = -s.x1 * s.nz + s.z1 * s.nx;
      r.iv.push([Math.min(u0, u1), Math.max(u0, u1)]);
      retas.set(k, r);
    }
    for (const r of retas.values()) {
      r.iv.sort((p, q) => p[0] - q[0]);
      const un: [number, number][] = [];
      for (const v of r.iv) {
        const l = un[un.length - 1];
        if (l && v[0] <= l[1] + 0.02) l[1] = Math.max(l[1], v[1]);
        else un.push([v[0], v[1]]);
      }
      for (const [u0, u1] of un) {
        if (u1 - u0 < 0.12) continue;
        const q = Math.max(1, Math.round((u1 - u0) / PASSO));
        let ini = -1;
        for (let i = 0; i <= q; i++) {
          let ok = false;
          if (i < q) {
            const u = u0 + ((i + 0.5) / q) * (u1 - u0);
            const x = r.nx * r.d - r.nz * u;
            const z = r.nz * r.d + r.nx * u;
            ok = sobe(x, z, r.rod) && chaoEm(x + r.nx * 0.07, z + r.nz * 0.07, L) && chaoEm(x + r.nx * 0.42, z + r.nz * 0.42, L) && livre(x, z, r.nx, r.nz, L, r.rod);
          }
          if (ok && ini < 0) ini = i;
          else if (!ok && ini >= 0) {
            const a = u0 + (ini / q) * (u1 - u0);
            const b = u0 + (i / q) * (u1 - u0);
            // (`p0`, `p1`: a ponta morre no canto ou no meio da parede? no meio, a terra afina até o chão)
            if (b - a >= 0.12) out.push([L, r.nx * r.d - r.nz * a, r.nz * r.d + r.nx * a, r.nx * r.d - r.nz * b, r.nz * r.d + r.nx * b, ini === 0 ? 1 : 0, i === q ? 1 : 0]);
            ini = -1;
          }
        }
      }
    }
  }
  return out.map((l) => l.map((v) => Math.round(v * 100) / 100));
}
