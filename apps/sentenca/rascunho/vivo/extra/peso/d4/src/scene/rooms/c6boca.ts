// A BOCA «DENTRO» DO ABISMO (capítulo 6; docs/cap6/puzzles.md §12.6; só com ?cap6=1): a da parede do sul, a 7 m do lago, que se via da beira no capítulo 5. Abre por dentro, do
// alto da s11 (rooms/c6pescoco.ts): riscada a lâmina de lá, a pedra que ela segurava desce em degraus até à laje rasa, e fica. É a descida e é a volta.
// Coordenadas do abismo: y 0 = -128 no mundo.
// A pedra que desce é a do abismo: vinte pedaços largos e tortos, uns partidos ao meio, e no pé deles as lascas (docs/cap6/arte.md).
import * as THREE from 'three';
import { BOCAS, fundoY, pedraDoAbismo, pinta, type Abismo } from '../abismo';
import { rng } from '../fundo';
import type { Kit } from '../kit';
import { corredor6, noQuadro } from './c6arte';
import type { Box, Ctx, Rect, Room } from '../types';

// (o jogador está no alto da s11: ela o diz, e o abismo se desenha pela boca)
export const ALTO_DA_S11 = { v: false };
const B = BOCAS.boca6;
const N = 20; // os degraus
const Z = { alto: -0.3, pe: -6.5 };
const MEIA = 1.05;
const pe = () => fundoY(B.c.x, Z.pe) + 0.05;

export function bocaDentro(kit: Kit, ctx: Ctx, ab: Abismo, boxes: Box[]) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const y1 = pe();
  const altura = (z: number) => B.c.y + ((y1 - B.c.y) * (z - Z.alto)) / (Z.pe - Z.alto);
  const cs = Array.from({ length: N }, (): Box => ({ min: V(0, -500, 0), max: V(0, -499, 0) }));
  boxes.push(...cs);
  const passo = (Z.alto - Z.pe) / N;
  const pedras = degrausDePedra(kit, B.c.x, passo, () => altura(Z.pe), fundoY);
  let k = -1; // (-1 = fechada)
  const poe = () => {
    for (let i = 0; i < N; i++) {
      const u = k < 0 ? 0 : Math.max(0, Math.min(1, k * 1.6 - (i / N) * 0.6));
      const s = u * u;
      const z1 = Z.alto - (i + 0.5) * passo;
      const p0 = [0.35, B.c.y + ((i + 0.5) * B.h) / N];
      const [z, y] = [p0[0] + (z1 - p0[0]) * u, p0[1] + (altura(z1) - 0.17 - p0[1]) * s];
      pedras.poe(i, y, z, u, k < 0 ? B.h / N / 0.36 : 1);
      if (k >= 1) (cs[i].min.set(B.c.x - MEIA, y - 0.18, z - passo / 2), cs[i].max.set(B.c.x + MEIA, y + 0.18, z + passo / 2));
    }
    pedras.fim(k < 0 ? 0 : Math.max(0, k * 2.5 - 1.5));
  };
  poe();
  const aberta = () => k >= 1;
  // (quem passa por baixo: a pedra tapa o caminho onde é baixa; em cima dela, anda-se)
  const muros: Rect[] = [];
  for (let z = -4.6; z > Z.pe; z -= 0.3) {
    const y = altura(z - 0.3);
    if (y > -0.1) muros.push([B.c.x - MEIA, z - 0.3, B.c.x + MEIA, z, Math.max(-0.2, y - 0.3)]); // (o último, junto do pé: dos lados não se entra na pedra)
  }
  const chao = (x: number, z: number, pes: number): number | null => {
    if (!aberta() || Math.abs(x - B.c.x) > MEIA || z < Z.pe || z > B.prof + 1.4) return null; // (com o corredor até à s11, que o motor já conta como abismo)
    if (z > Z.alto) return Math.abs(x - B.c.x) < 0.92 && Math.abs(pes - B.c.y) < 1 ? B.c.y : null;
    const y = altura(z);
    return pes > y - 0.75 ? y : null;
  };
  return {
    // (o corredor começa na face da parede: a garganta da boca fica para lá do fim da sala, e o motor daria aquele chão a outra)
    link: {
      id: 'boca6', at: { x: B.c.x, z: 0.1, dx: 0, dz: 1 }, y: B.c.y, own: true, dress: corredor6(),
      quando: () => k >= 0 && (ALTO_DA_S11.v || (ctx.here() && ctx.player.pos.z > -14 && noQuadro(ctx, [[B.c.x, 0]]))),
    } satisfies NonNullable<Room['links']>[number],
    chao,
    sobe: (x: number, z: number, pes: number) => aberta() && Math.abs(x - B.c.x) < MEIA && z < Z.alto && z > Z.pe && Math.abs(pes - altura(z)) < 0.8,
    rects: (): Rect[] => (aberta() ? muros : []),
    update(dt: number) {
      if (k < 0 && ctx.flag('boca6')) {
        // (acabada de abrir, cai; num jogo carregado, já caiu)
        k = ALTO_DA_S11.v ? 0 : 1;
        if (!k) ctx.sfx('cap6', 'bocaCai', V(B.c.x, 3, -3));
        if (ab.tampas.boca6) ab.tampas.boca6.visible = false;
        poe();
      } else if (k >= 0 && k < 1) {
        k = Math.min(1, k + dt / 1.6);
        poe();
      }
    },
    aberta,
  };
}

// OS PEDAÇOS: cada degrau é uma pedra, ou duas, de beira partida e topo gasto, um pouco torta; no pé, o entulho que veio com eles. Um desenho só, que se refaz enquanto cai
function degrausDePedra(kit: Kit, cx: number, passo: number, yPe: () => number, chao: (x: number, z: number) => number) {
  const r = rng(7790);
  const gs: { i: number; de: number; ate: number; g: number; h: number; t: number }[] = [];
  const pos: number[] = [];
  const tom: number[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, fora: THREE.Vector3, k: number) => {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    for (const p of n.dot(fora) < 0 ? [a, c, b] : [a, b, c]) (pos.push(p.x, p.y, p.z), tom.push(k));
  };
  // uma pedra: o contorno de cima quebrado em `m` pontos, e o de baixo um dedo para dentro
  const pedra = (x0: number, x1: number, meia: number, alto: number, k: number, torto: number) => {
    const c: [number, number][] = [];
    const n = Math.max(2, Math.round((x1 - x0) / 0.4));
    for (let q = 0; q <= n; q++) c.push([x0 + ((x1 - x0) * q) / n, meia - r() * torto]);
    for (let q = n; q >= 0; q--) c.push([x0 + ((x1 - x0) * q) / n, -meia + r() * torto]);
    const m = V((x0 + x1) / 2, 0, 0);
    const T = c.map(([x, z]) => V(x + (m.x - x) * 0.03, alto, z * 0.94));
    const Q = c.map(([x, z]) => V(x, alto - Math.min(0.035 + r() * 0.02, alto * 0.4), z));
    const P = c.map(([x, z]) => V(x + (m.x - x) * 0.07, -alto, z * 0.86));
    const topo = m.clone().setY(alto - Math.min(0.012, alto * 0.1)); // (gasta no meio, onde se pisa)
    const pe = m.clone().setY(-alto);
    for (let q = 0; q < c.length; q++) {
      const w = (q + 1) % c.length;
      const f = T[q].clone().add(T[w]).multiplyScalar(0.5).sub(m).setY(0);
      tri(topo, T[q], T[w], V(0, 1, 0), k * (1.5 + r() * 0.12));
      tri(T[q], T[w], Q[w], f.clone().setY(1), k * 1.8);
      tri(T[q], Q[w], Q[q], f.clone().setY(1), k * 1.8);
      tri(Q[q], Q[w], P[w], f, k * 0.74);
      tri(Q[q], P[w], P[q], f, k * 0.74);
      tri(pe, P[q], P[w], V(0, -1, 0), k * 0.5);
    }
  };
  for (let i = 0; i < N; i++) {
    const parte = r() < 0.4 ? -0.4 + r() * 0.8 : null; // (algumas partiram-se)
    const [a, b] = [-MEIA - r() * 0.1, MEIA + r() * 0.1];
    for (const [x0, x1] of parte === null ? [[a, b]] : [[a, parte - 0.012], [parte + 0.012, b]]) {
      const de = pos.length / 3;
      pedra(x0, x1, passo / 2 + 0.05, 0.18, 1.0 + r() * 0.35, 0.07);
      gs.push({ i, de, ate: pos.length / 3, g: (r() - 0.5) * 0.035, h: (r() - 0.5) * 0.06, t: (r() - 0.5) * 0.05 });
    }
  }
  const nPedras = pos.length / 3;
  for (let q = 0; q < 26; q++) {
    // (o entulho: dos dois lados do pé, fora do caminho; as miúdas, à volta)
    const s = q < 10 ? 0.14 + r() * 0.2 : 0.04 + r() * 0.07;
    const lado = q % 2 ? 1 : -1;
    const [x, z] = [lado * (MEIA + 0.1 + r() * (q < 10 ? 0.45 : 0.9)), Z.pe + 0.9 - r() * 2.4];
    const y = chao(cx + x, z);
    const de = pos.length / 3;
    pedra(-s, s, s * (0.6 + r() * 0.3), s * 0.55, 0.9 + r() * 0.4, s * 0.5);
    const [c, sn] = [Math.cos(r() * 6), Math.sin(r() * 6)];
    const l = Math.hypot(c, sn) || 1;
    for (let v = de; v < pos.length / 3; v++) {
      const [px, pz] = [pos[v * 3], pos[v * 3 + 2]];
      pos[v * 3] = x + (px * c - pz * sn) / l;
      pos[v * 3 + 1] += y + s * 0.25;
      pos[v * 3 + 2] = z + (px * sn + pz * c) / l;
    }
  }
  const P0 = new Float32Array(pos);
  const g = new THREE.BufferGeometry();
  // (o tom e o desenho das camadas saem de onde a pedra fica, já caída)
  const cai = new Float32Array(pos);
  for (const e of gs) for (let v = e.de; v < e.ate; v++) ((cai[v * 3] += cx), (cai[v * 3 + 1] += yPe() + (N - e.i) * 0.33), (cai[v * 3 + 2] += Z.alto - (e.i + 0.5) * passo));
  for (let v = nPedras; v < cai.length / 3; v++) cai[v * 3] += cx;
  g.setAttribute('position', new THREE.BufferAttribute(cai, 3));
  g.computeVertexNormals();
  let v0 = 0;
  pinta(g, () => tom[v0++], 4);
  const ap = g.attributes.position as THREE.BufferAttribute;
  const m = new THREE.Mesh(g, pedraDoAbismo());
  m.receiveShadow = true;
  m.frustumCulled = false;
  m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
  kit.group.add(m);
  return {
    // o degrau i na altura y, em z; `u` = quanto já caiu; `e` = a grossura (fechada, empilham-se na boca)
    poe(i: number, y: number, z: number, u: number, e: number) {
      for (const q of gs) {
        if (q.i !== i) continue;
        const [gx, gz] = [q.g * u, q.t * u + (u > 0 && u < 1 ? Math.sin(u * 9 + i) * 0.12 * (1 - u) : 0)];
        for (let v = q.de; v < q.ate; v++) {
          const [x, h, d] = [P0[v * 3], P0[v * 3 + 1], P0[v * 3 + 2]];
          ap.setXYZ(v, cx + x, y + h * e + x * gz + d * gx, z + d + q.h * u);
        }
      }
    },
    fim(entulho: number) {
      for (let v = nPedras; v < P0.length / 3; v++) ap.setXYZ(v, cx + P0[v * 3], entulho > 0 ? P0[v * 3 + 1] - (1 - Math.min(1, entulho)) * 0.4 : -500, P0[v * 3 + 2]);
      ap.needsUpdate = true;
      g.computeVertexNormals();
    },
  };
}
