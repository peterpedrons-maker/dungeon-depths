// CORRENTES PENDURADAS COM CORPO (DESIGN.md §124). Pedido do Pedro: no tremor da passagem, as correntes do Poço de Carga atravessavam as
// paredes, as galerias e a escada. Agora cada corrente é uma fileira de nós (a cada ~25 cm) ligados por distância fixa (Verlet, como o pano do
// Escrivão em scribeCloth.ts, mas inextensível), com o alto preso; a gravidade a deixa pesada e de volta ao prumo, o ar e a água a amortecem.
//  · COLISÃO: cada nó e o meio de cada elo são uma bolinha do raio da corrente contra as CAIXAS da sala (as mesmas pedras que se veem, num balde
//    de 0,5 m para achar as de perto), contra os limites dados pela sala (`push`: paredes, a roda, o arco) e contra as OUTRAS correntes (nó com
//    nó). Ao bater, a velocidade contra a superfície troca de sentido e perde quase tudo (o ferro é pesado: quica pouco) e a de raspão perde metade.
//  · DESENHO: os elos são instâncias de um elo só (um desenho para todas as correntes), postos ao longo dos nós a cada passo, um deitado e o outro
//    em pé, como em `chainGeometry` (peso.ts).
//  · CUSTO: passos fixos de 1/60 s (no máximo 3 por quadro), 12 voltas de restrição (as batidas a cada duas); parada, ela DORME (nenhuma
//    conta até o próximo tranco); só roda enquanto a sala está ativa.
import * as THREE from 'three';
import type { Box } from './types';

export interface HangingChains {
  mesh: THREE.InstancedMesh;
  // as caixas do DADO, que andam com a corrente (uma a cada meio metro dela): o dado bate na corrente e ela não o atravessa
  boxes: Box[];
  // dá um tranco: velocidade angular (rad/s) em torno do pivô, como um pêndulo (x = para os lados, z = para a frente; cada corrente um pouco
  // diferente, para não andarem como uma peça só)
  push(vx: number, vz: number): void;
  update(dt: number, t: number): void;
  nodes: THREE.Vector3[][];
  // (conferência) a maior entrada de um elo numa caixa (m), quantos pontos entraram e a menor distância entre duas correntes
  check(boxes: Box[], r: number, extra?: (p: THREE.Vector3) => number): { pen: number; n: number; between: number; points: number };
  // a inclinação (rad) da corrente i em torno de x e de z, medida a ~2 m do alto (para a roda e para o gancho de teste)
  tilt(i: number): { x: number; z: number };
}

export function makeHangingChains(o: {
  chains: { pivot: THREE.Vector3; length: number }[];
  link: number;
  thick: number;
  mat: THREE.Material;
  colliders: Box[];
  radius: number; // o raio de colisão da corrente (meia largura do elo)
  push?: (p: THREE.Vector3, r: number) => void; // limites que não são caixa (paredes, roda, arco): empurram `p` para fora
  floor?: (x: number, z: number) => number;
  water?: { y: number; inside: (x: number, z: number) => boolean; drag: number };
  air?: number; // amortecimento no ar (1/s)
  breeze?: number; // o respiro de ar (m/s², bem pouco)
  bounce?: number;
}): HangingChains {
  const SEG = 0.25;
  const r = o.radius;
  const air = o.air ?? 0.3;
  const e = o.bounce ?? 0.2;
  const nodes: THREE.Vector3[][] = [];
  const prev: THREE.Vector3[][] = [];
  const segL: number[] = [];
  for (const c of o.chains) {
    const n = Math.max(2, Math.ceil(c.length / SEG));
    const s = c.length / n;
    segL.push(s);
    const a: THREE.Vector3[] = [];
    for (let k = 0; k <= n; k++) a.push(c.pivot.clone().add(new THREE.Vector3(0, -s * k, 0)));
    nodes.push(a);
    prev.push(a.map((p) => p.clone()));
  }
  // o balde das caixas (xz, 0,5 m), com a caixa já engordada pelo raio
  const CELL = 0.5;
  const grid = new Map<number, number[]>();
  const key = (i: number, k: number) => (i + 4096) * 8192 + (k + 4096);
  o.colliders.forEach((b, idx) => {
    for (let i = Math.floor((b.min.x - r) / CELL); i <= Math.floor((b.max.x + r) / CELL); i++)
      for (let k = Math.floor((b.min.z - r) / CELL); k <= Math.floor((b.max.z + r) / CELL); k++) {
        const kk = key(i, k);
        const l = grid.get(kk);
        if (l) l.push(idx);
        else grid.set(kk, [idx]);
      }
  });
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const before = new THREE.Vector3();
  // tira o ponto `p` de dentro das caixas (e dos limites da sala); devolve true se mexeu. `q` = o ponto anterior (velocidade do Verlet)
  const solve = (p: THREE.Vector3, q: THREE.Vector3 | null) => {
    before.copy(p);
    const l = grid.get(key(Math.floor(p.x / CELL), Math.floor(p.z / CELL)));
    if (l)
      for (const idx of l) {
        const b = o.colliders[idx];
        if (p.x <= b.min.x - r || p.x >= b.max.x + r || p.y <= b.min.y - r || p.y >= b.max.y + r || p.z <= b.min.z - r || p.z >= b.max.z + r) continue;
        // sai pela face mais perto
        const d = [p.x - (b.min.x - r), b.max.x + r - p.x, p.y - (b.min.y - r), b.max.y + r - p.y, p.z - (b.min.z - r), b.max.z + r - p.z];
        let m = 0;
        for (let j = 1; j < 6; j++) if (d[j] < d[m]) m = j;
        if (m === 0) p.x = b.min.x - r;
        else if (m === 1) p.x = b.max.x + r;
        else if (m === 2) p.y = b.min.y - r;
        else if (m === 3) p.y = b.max.y + r;
        else if (m === 4) p.z = b.min.z - r;
        else p.z = b.max.z + r;
      }
    o.push?.(p, r);
    if (o.floor) {
      const f = o.floor(p.x, p.z) + r;
      if (p.y < f) p.y = f;
    }
    const moved = before.distanceToSquared(p) > 1e-12;
    if (moved && q) {
      // a batida: a velocidade para dentro da superfície volta pequena (quica pouco) e a de raspão perde metade
      n.subVectors(p, before).normalize();
      v.subVectors(before, q);
      const vn = v.dot(n);
      if (vn < 0) v.addScaledVector(n, -vn * (1 + e));
      v.multiplyScalar(0.5).addScaledVector(n, Math.max(0, v.dot(n)) * 0.5);
      q.copy(p).sub(v);
    }
    return moved;
  };
  // os elos (instâncias de um elo só)
  const STEP = o.link * 0.78;
  const cap = o.chains.reduce((a, c) => a + Math.ceil((c.length * 1.08) / STEP) + 2, 0);
  const geo = new THREE.TorusGeometry(o.link * 0.32, o.thick, 4, 8).scale(1, 1.55, 1);
  const mesh = new THREE.InstancedMesh(geo, o.mat, cap);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  const UP = new THREE.Vector3(0, 1, 0);
  const qTurn = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2);
  const q = new THREE.Quaternion();
  const m4 = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const tan = new THREE.Vector3();
  const at = new THREE.Vector3();
  const dieBoxes: Box[] = nodes.flatMap((a) => Array.from({ length: Math.ceil((a.length - 1) / 2) }, () => ({ min: new THREE.Vector3(), max: new THREE.Vector3() })));
  const draw = () => {
    let bi = 0;
    for (const a of nodes)
      for (let k = 0; k < a.length - 1; k += 2) {
        const b = dieBoxes[bi++];
        b.min.copy(a[k]).min(a[k + 1]);
        b.max.copy(a[k]).max(a[k + 1]);
        if (k + 2 < a.length) {
          b.min.min(a[k + 2]);
          b.max.max(a[k + 2]);
        }
        b.min.subScalar(r * 0.8);
        b.max.addScalar(r * 0.8);
      }
    let c = 0;
    for (const a of nodes) {
      // anda pelos nós, um elo a cada STEP
      let k = 0;
      let into = STEP * 0.5;
      let segLen = a[1].distanceTo(a[0]);
      while (k < a.length - 1 && c < cap) {
        if (into > segLen) {
          into -= segLen;
          k++;
          if (k >= a.length - 1) break;
          segLen = a[k + 1].distanceTo(a[k]);
          continue;
        }
        at.lerpVectors(a[k], a[k + 1], segLen > 1e-6 ? into / segLen : 0);
        tan.subVectors(a[k + 1], a[k]);
        if (tan.lengthSq() < 1e-10) tan.set(0, -1, 0);
        q.setFromUnitVectors(UP, tan.normalize());
        if (c % 2) q.multiply(qTurn);
        m4.compose(at, q, one);
        mesh.setMatrixAt(c++, m4);
        into += STEP;
      }
    }
    mesh.count = c;
    mesh.instanceMatrix.needsUpdate = true;
  };
  draw();
  const lo = new THREE.Vector3();
  const hi = new THREE.Vector3();
  const near = (A: THREE.Vector3[], Bn: THREE.Vector3[]) => {
    lo.set(Infinity, Infinity, Infinity);
    hi.set(-Infinity, -Infinity, -Infinity);
    for (const p of A) {
      lo.min(p);
      hi.max(p);
    }
    for (const p of Bn) if (p.x > lo.x - 2 * r && p.x < hi.x + 2 * r && p.y > lo.y - 2 * r && p.y < hi.y + 2 * r && p.z > lo.z - 2 * r && p.z < hi.z + 2 * r) return true;
    return false;
  };
  // os parâmetros (s, t em [0, 1]) dos pontos mais perto entre os segmentos p1-q1 e p2-q2
  const d1 = new THREE.Vector3();
  const d2v = new THREE.Vector3();
  const rr0 = new THREE.Vector3();
  const ca = new THREE.Vector3();
  const cb = new THREE.Vector3();
  const closest = (p1: THREE.Vector3, q1: THREE.Vector3, p2: THREE.Vector3, q2: THREE.Vector3): [number, number] => {
    d1.subVectors(q1, p1);
    d2v.subVectors(q2, p2);
    rr0.subVectors(p1, p2);
    const a = d1.dot(d1);
    const ee = d2v.dot(d2v);
    const f = d2v.dot(rr0);
    const c = d1.dot(rr0);
    const b = d1.dot(d2v);
    const den = a * ee - b * b;
    let ss = den > 1e-9 ? Math.max(0, Math.min(1, (b * f - c * ee) / den)) : 0;
    let tt = (b * ss + f) / ee;
    if (tt < 0) {
      tt = 0;
      ss = Math.max(0, Math.min(1, -c / a));
    } else if (tt > 1) {
      tt = 1;
      ss = Math.max(0, Math.min(1, (b - c) / a));
    }
    return [ss, tt];
  };
  const H = 1 / 60;
  let acc = 0;
  // DORMIR: parada (nenhum nó anda mais que 0,2 mm por passo) por 1,5 s, a corrente deixa de fazer conta; o tranco a acorda
  let calm = 0;
  let asleep = false;
  // (o passo encolhe quando a corrente anda depressa: nenhum nó anda mais que meio raio por passo, e não "pula" uma mureta fina)
  let lastH = H;
  const step = (t: number, h = H) => {
    const g = 9.8 * h * h;
    const sc = h / lastH;
    lastH = h;
    nodes.forEach((a, ci) => {
      const pa = prev[ci];
      for (let k = 1; k < a.length; k++) {
        const p = a[k];
        v.subVectors(p, pa[k]).multiplyScalar(sc);
        let damp = Math.exp(-air * h);
        if (o.water && p.y < o.water.y && o.water.inside(p.x, p.z)) damp = Math.exp(-o.water.drag * h);
        v.multiplyScalar(damp);
        pa[k].copy(p);
        p.add(v);
        p.y -= g;
        // o respiro de ar: um sopro lento e diferente em cada corrente, mais forte embaixo (quase nada: 1 a 3 cm de balanço)
        if (o.breeze) {
          const w = (o.breeze * k) / a.length;
          p.x += w * Math.sin(t * 0.37 + ci * 1.7) * h * h;
          p.z += w * Math.sin(t * 0.29 + ci * 2.9) * h * h;
        }
      }
    });
    let moving = 0;
    for (let it = 0; it < 12; it++) {
      // a distância entre nós (o alto não sai do lugar)
      nodes.forEach((a, ci) => {
        const s = segL[ci];
        for (let k = 0; k < a.length - 1; k++) {
          const p0 = a[k];
          const p1 = a[k + 1];
          v.subVectors(p1, p0);
          const d = v.length() || 1e-6;
          const diff = (d - s) / d;
          if (k === 0) p1.addScaledVector(v, -diff);
          else {
            p0.addScaledVector(v, diff * 0.5);
            p1.addScaledVector(v, -diff * 0.5);
          }
        }
      });
      // as batidas: cada nó e o meio de cada elo (a cada duas voltas; a última volta, depois do empurrão entre correntes, de novo)
      if (it % 2 === 0) continue;
      const last = it === 11 || it % 4 === 3;
      nodes.forEach((a, ci) => {
        const pa = prev[ci];
        for (let k = 1; k < a.length; k++) solve(a[k], last ? pa[k] : null);
        for (let k = 0; k < a.length - 1; k++) {
          at.lerpVectors(a[k], a[k + 1], 0.5);
          tan.copy(at);
          if (solve(at, null)) {
            tan.subVectors(at, tan);
            if (k > 0) a[k].add(tan);
            a[k + 1].add(tan);
          }
        }
      });
    }
    // uma corrente não atravessa a outra (nó com nó, só entre as que estão perto: as caixas delas se tocam). Duas voltas por passo
    for (let it = 0; it < 2; it++)
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const A = nodes[i];
          const Bn = nodes[j];
          if (!near(A, Bn)) continue;
          // elo com elo: o ponto mais perto entre os dois segmentos; se estão a menos de dois raios, cada um recua metade (repartido entre as
          // duas pontas do elo pela posição do ponto). Nó com nó não basta: dois elos que se cruzam passam entre os nós
          for (let k = 0; k < A.length - 1; k++)
            for (let l = 0; l < Bn.length - 1; l++) {
              const ax = (A[k].x + A[k + 1].x) / 2 - (Bn[l].x + Bn[l + 1].x) / 2;
              const ay = (A[k].y + A[k + 1].y) / 2 - (Bn[l].y + Bn[l + 1].y) / 2;
              const az = (A[k].z + A[k + 1].z) / 2 - (Bn[l].z + Bn[l + 1].z) / 2;
              const reach = segL[i] / 2 + segL[j] / 2 + 2 * r;
              if (ax * ax + ay * ay + az * az > reach * reach) continue;
              const [s1, t1] = closest(A[k], A[k + 1], Bn[l], Bn[l + 1]);
              ca.lerpVectors(A[k], A[k + 1], s1);
              cb.lerpVectors(Bn[l], Bn[l + 1], t1);
              v.subVectors(ca, cb);
              const d = v.length();
              if (d >= 2 * r || d < 1e-9) continue;
              v.multiplyScalar((2 * r - d) / (2 * d));
              if (k > 0) A[k].addScaledVector(v, 1 - s1);
              A[k + 1].addScaledVector(v, s1);
              if (l > 0) Bn[l].addScaledVector(v, -(1 - t1));
              Bn[l + 1].addScaledVector(v, -t1);
            }
        }
    // (o empurrão entre correntes não pode deixar ninguém dentro da pedra: a última volta é só de batidas, nos nós e em três pontos de cada elo)
    nodes.forEach((a, ci) => {
      for (let k = 1; k < a.length; k++) {
        solve(a[k], prev[ci][k]);
        moving = Math.max(moving, a[k].distanceToSquared(prev[ci][k]));
      }
      for (let k = 0; k < a.length - 1; k++)
        for (const f of [0.25, 0.5, 0.75]) {
          at.lerpVectors(a[k], a[k + 1], f);
          tan.copy(at);
          if (solve(at, null)) {
            tan.subVectors(at, tan);
            if (k > 0) a[k].add(tan);
            a[k + 1].add(tan);
          }
        }
    });
    return moving;
  };
  // (a 1ª volta da conta: a corrente assenta onde a sala a deixa, sem nascer dentro de nada)
  for (let k = 0; k < 120; k++) step(0);
  nodes.forEach((a, ci) => a.forEach((p, k) => prev[ci][k].copy(p)));
  draw();
  const sample = (a: THREE.Vector3[], out: THREE.Vector3[], every: number) => {
    out.length = 0;
    for (let k = 0; k < a.length - 1; k++) {
      const d = a[k].distanceTo(a[k + 1]);
      const m = Math.max(1, Math.ceil(d / every));
      for (let j = 0; j < m; j++) out.push(new THREE.Vector3().lerpVectors(a[k], a[k + 1], j / m));
    }
    out.push(a[a.length - 1].clone());
    return out;
  };
  return {
    mesh,
    nodes,
    boxes: dieBoxes,
    push(vx, vz) {
      asleep = false;
      calm = 0;
      nodes.forEach((a, ci) => {
        const top = a[0];
        for (let k = 1; k < a.length; k++) {
          const d = top.y - a[k].y;
          // (Verlet: a velocidade é a diferença com o ponto anterior, no passo de agora)
          prev[ci][k].x -= vx * (1 + 0.06 * ci) * d * lastH;
          prev[ci][k].z += vz * (1 - 0.05 * ci) * d * lastH;
        }
      });
    },
    update(dt, t) {
      if (asleep) return;
      acc = Math.min(acc + dt, 3 * H);
      let moving = 0;
      while (acc >= H) {
        let fast = 0;
        nodes.forEach((a, ci) => a.forEach((p, k) => (fast = Math.max(fast, p.distanceToSquared(prev[ci][k])))));
        const nsub = Math.min(8, Math.max(1, Math.ceil((Math.sqrt(fast) * (H / lastH)) / (0.5 * r))));
        for (let k = 0; k < nsub; k++) moving = Math.max(moving, step(t, H / nsub) * nsub * nsub);
        acc -= H;
      }
      calm = moving < 4e-8 ? calm + dt : 0;
      if (calm > 1.5) asleep = true;
      draw();
    },
    tilt(i) {
      const a = nodes[i];
      const k = Math.min(a.length - 1, 8);
      const dy = a[0].y - a[k].y;
      return { x: Math.atan2(a[k].x - a[0].x, dy), z: Math.atan2(-(a[k].z - a[0].z), dy) };
    },
    check(boxes, rr, extra) {
      let pen = 0;
      let cnt = 0;
      let points = 0;
      const pts: THREE.Vector3[][] = nodes.map(() => []);
      nodes.forEach((a, ci) => sample(a, pts[ci], 0.05));
      for (const list of pts)
        for (const p of list.slice(1)) {
          points++;
          let worst = 0;
          for (const b of boxes) {
            if (p.x <= b.min.x - rr || p.x >= b.max.x + rr || p.y <= b.min.y - rr || p.y >= b.max.y + rr || p.z <= b.min.z - rr || p.z >= b.max.z + rr) continue;
            const d = Math.min(p.x - (b.min.x - rr), b.max.x + rr - p.x, p.y - (b.min.y - rr), b.max.y + rr - p.y, p.z - (b.min.z - rr), b.max.z + rr - p.z);
            worst = Math.max(worst, d);
          }
          if (extra) worst = Math.max(worst, extra(p));
          if (worst > 0.005) {
            cnt++;
            pen = Math.max(pen, worst);
          }
        }
      let between = Infinity;
      for (let i = 0; i < pts.length; i++)
        for (let j = i + 1; j < pts.length; j++) for (const p of pts[i].slice(4)) for (const q2 of pts[j].slice(4)) between = Math.min(between, p.distanceTo(q2));
      return { pen, n: cnt, between, points };
    },
  };
}
