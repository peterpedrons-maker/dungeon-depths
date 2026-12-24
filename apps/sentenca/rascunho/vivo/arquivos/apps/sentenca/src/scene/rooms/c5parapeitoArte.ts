// A ARTE DE «LUGAR NA JANELA» (cap. 5, s12; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5parapeito.ts; aqui, só o que se vê.
//  · A GALERIA é o escuro de onde se olha: a mesma rocha do abismo, mais funda e sem brilho (`pedraDaGaleria`). A moldura da janela fica em silhueta, e o claro é lá fora.
//  · O LUGAR: alguém se sentou no peitoril, na ponta do leste, de lado, com as costas na ombreira. É de lá que a parede do oeste se vê inteira.
//  · O CANTO DE QUEM FICOU: a cama, o baú com a luz, o tapete. Quem morou aqui veio pela vista: o resto da sala é da pedra e do frio.
//  · A CALHA PEQUENA tem o corte, a pedra e as pontas partidas das do abismo (../abismo.ts, `calhasDoDado`): quem a viu daqui a reconhece lá fora.
//  · A LOUSA: uma laje escura só, e embaixo dela a prateleira do giz, de ponta a ponta. Nada nela conta as casas nem as separa.
//  · O DADO NA DESCIDA: na parede que daqui se vê, ele leva a luz dele e deixa brasas na calha, que se apagam em poucos segundos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bloco, bocaGeo, juntaPedras, pedraDoAbismo, pinta, type Boca } from '../abismo';
import { aguaQual } from '../agua';
import { noise3 } from '../fundo';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { ENSAIO, NOS_ENSAIO } from '../parapeitoRegra';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { rocha5, type Luz5, type Telas5 } from './c5arte';
import { segura } from './c5bemenceradoArte';
import { FLAME_H, FLAME_W } from '../textures';
import { arcoDoTeto, COR, cx, dobrada, jarro, lustreDeFerro, naCasa, noEscuro, pintaTapete, tigela, torno } from './c5quemvemlaArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];

// ══ A PEDRA DA GALERIA ══ a do abismo, com a luz dele, mas de dentro: o fogo só esquenta o que está perto, e nada passa de meia luz
export function pedraDaGaleria() {
  const base = pedraDoAbismo();
  const m = base.clone();
  const chave = `galeria12|${base.customProgramCacheKey()}`;
  m.onBeforeCompile = (sh: Sh, r) => {
    base.onBeforeCompile.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{
        float l = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        outgoingLight = mix(outgoingLight, l * vec3(0.94, 0.88, 1.72), 1.0 - smoothstep(0.05, 0.22, l));
        outgoingLight *= 0.125 * (1.0 - exp(-l / 0.125)) / max(l, 0.001); // (chega à meia luz devagar, sem virar uma mancha chapada)
        outgoingLight *= mix(0.42, 1.14, smoothstep(0.12, 0.62, altA)); // (a meia luz apagava as juntas e os degraus da pedra: a parede ficava lisa)
      }
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => chave;
  return m;
}

// a volta de uma boca, vista de dentro: em silhueta. Um dedo mais estreita que a do abismo, para o fim escuro do túnel de lá não aparecer pela emenda
// `limite`: até que x vão as abas de fora dela (as da boca do tobogã atravessavam a janela, e as da janela, a boca: uma folha de pedra solta no vão)
export function voltaDeDentro(b: Boca, [x0, x1]: [number, number]) {
  const g = bocaGeo({ ...b, w: b.w - 0.07, h: b.h - (b.janela ? 0.06 : 0.035), c: b.janela ? b.c.clone().setY(b.c.y + 0.025) : b.c }, true);
  // (os dois anéis de fora, mais para dentro da parede: rentes a ela, furavam-na em lasca nos cantos do peitoril)
  const p = g.attributes.position;
  const M = b.janela ? 26 : 23;
  for (let i = 0; i < 2 * M; i++) p.setXYZ(i, p.getX(i) - b.n[0] * 0.25, p.getY(i), p.getZ(i) - b.n[1] * 0.25);
  // (o avental, os quatro últimos pontos, também)
  for (let i = 0; i < p.count; i++) if (i < 2 * M || (!b.janela && i >= p.count - 4)) p.setX(i, Math.min(x1, Math.max(x0, p.getX(i))));
  const c = g.attributes.color;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.42, c.getY(i) * 0.42, c.getZ(i) * 0.42);
  return b.janela ? juntas(g, M) : g;
}
// AS JUNTAS DA OMBREIRA: a volta da janela é de pedras assentadas, e não um rolo liso: um fio escuro que acompanha o corte dela, com a quina clara embaixo
function juntas(g: THREE.BufferGeometry, M: number) {
  const [p, n, c, uv] = [g.attributes.position, g.attributes.normal, g.attributes.color, g.attributes.uv];
  const [pos, nor, cor, tex] = [p, n, c, uv].map((a) => Array.from(a.array as Float32Array));
  const idx = Array.from(g.index!.array);
  const aneis = Math.floor(p.count / M);
  const [A, B, N] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  // (os lados retos: do peitoril à altura em que o arco começa; os dois lados desencontrados)
  for (const [i0, i1, ys] of [[0, 2, [0.52, 1.02, 1.6, 2.06]], [22, 20, [0.3, 0.86, 1.34, 1.92]]] as [number, number, number[]][])
    for (const y of ys)
      for (const [h, k] of [[0.034, 0.1], [0.022, 0.95]]) {
        const o = pos.length / 3;
        const y0 = k < 0.5 ? y : y - 0.022;
        for (let r = 1; r < aneis; r++)
          for (const yy of [y0, y0 + h]) {
            A.fromBufferAttribute(p, r * M + i0);
            B.fromBufferAttribute(p, r * M + i1);
            N.fromBufferAttribute(n, r * M + i1);
            const t = (yy - 0) / Math.max(0.1, B.y - A.y);
            A.lerp(B, t).addScaledVector(N, 0.008);
            pos.push(A.x, A.y, A.z);
            nor.push(N.x, N.y, N.z);
            const f = k * c.getX(r * M + i1) * (k < 0.5 ? 1 : 1.5);
            cor.push(f, f, f);
            tex.push(A.z / 4 + 0.3, 0.42);
          }
        for (let r = 0; r < aneis - 2; r++) {
          const q = o + r * 2;
          idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      }
  const j = new THREE.BufferGeometry();
  j.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  j.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  j.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  j.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2));
  j.setIndex(idx);
  return j;
}

// ══ O CHÃO DA SALA ══ a pedra de sempre, gasta por onde se anda: da escada ao arco, com um ramo para a lousa e outro para o banco
// (as luzes de casa daqui, como as da s11: [x, y, z, o alcance])
export const LAMPADAS12: [number, number, number, number][] = [
  [7.72, 0.8, -1.2, 3.1], // em cima do baú, ao pé da cama
  [4.66, 0.62, -5.3, 2.7], // na ponta do banco
  [-8.12, 1.06, -4.0, 3.7], // nas tábuas do oeste
  [-7.45, 0.98, -10.95, 3.0], // no barril, na quina do arco
];
export const pintaParapeito = (trilhos: number[][]) => (T5: Telas5) => {
  const { g, px, pz, m, r } = T5;
  for (const [ax, az, bx, bz, w, k] of trilhos) {
    const n = Math.round(Math.hypot(bx - ax, bz - az) * 16);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const [x, z] = [ax + (bx - ax) * u + Math.sin(u * 5 + ax) * 0.16, az + (bz - az) * u + Math.sin(u * 4 + bz) * 0.14];
      for (let q = 0; q < 5; q++) {
        g.fillStyle = `rgba(150,140,182,${0.028 * k * (0.6 + r() * 0.8)})`;
        g.beginPath();
        g.ellipse(px(x + (r() - 0.5) * w * 0.7), pz(z + (r() - 0.5) * w * 0.7), (0.16 + r() * 0.3) * w * m, (0.12 + r() * 0.2) * w * m, r() * 3, 0, 7);
        g.fill();
      }
    }
  }
  pintaTapete(T5, [6.35, -2.95, 1.45, 2.6, ['#6f5a4c', '#8c6a55', '#b4a496']]); // o da cama
  pintaTapete(T5, [3.2, -6.35, 3.3, 1.15, ['#5f5476', '#8c6a55', '#a79cba']]); // diante do banco
};

// ══ A CALHA PEQUENA ══ um corte varrido de nó a nó, com a borda clara por fora; `z0` = a face da parede. As pontas partidas acabam em dentes, com o caco solto
export function calhaPequena(U: Luz5, z0: number) {
  const PF: [number, number, number][] = [[-0.02, 0.1, 0.5], [0.05, -0.07, 0.42], [0.2, -0.1, 0.42], [0.32, -0.02, 0.6], [0.36, 0.1, 1.5], [0.42, 0.12, 1.6], [0.46, 0.06, 1.5], [0.45, -0.1, 1.2], [0.3, -0.2, 0.8], [-0.02, -0.26, 0.55]];
  const DENTES = [0.03, 0.0, 0.07, 0.14, 0.04, 0.12, 0.0, 0.1, 0.16, 0.05];
  const gs: THREE.BufferGeometry[] = [];
  const pedaco = (p: THREE.Vector3, q: THREE.Vector3, s0: number, s1: number, dente: number, cai: number) => {
    const L = p.distanceTo(q);
    const [cu, cy] = [(q.x - p.x) / L, (q.y - p.y) / L]; // (desce sempre para o oeste)
    const n = Math.max(2, Math.round((s1 - s0) / 0.3));
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    const W = PF.length;
    const poe = (i: number, j: number, k?: number) => {
      const [d, h, t] = PF[j];
      const m = s0 + ((s1 - s0) * i) / n - (i === n ? DENTES[j] * dente : 0) + (i === 0 && cai ? DENTES[j] * 0.6 : 0);
      const w = noise3(p.x + m * 1.6, j * 0.5, p.y, 83) * 0.012;
      pos.push(p.x + cu * m + cy * (h + w), p.y + cy * m - cu * (h + w) - cai * (0.35 + i / n), z0 + d); // (o corte, de través no caminho)
      const f = k ?? t;
      cor.push(f, f * 0.98, f * 0.92);
    };
    for (let i = 0; i <= n; i++)
      for (let j = 0; j < W; j++) {
        poe(i, j);
        if (i < n && j < W - 1) {
          const a = i * W + j;
          idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
        }
      }
    for (const i of [0, n]) {
      const c = pos.length / 3;
      for (let j = 0; j < W; j++) poe(i, j, 0.4);
      for (let j = 1; j < W - 1; j++) idx.push(c, i ? c + j + 1 : c + j, i ? c + j : c + j + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    gs.push(g.toNonIndexed());
  };
  for (const [a, b] of ENSAIO.calhas) {
    const [p, q] = [V(...NOS_ENSAIO[a]), V(...NOS_ENSAIO[b])];
    const L = p.distanceTo(q);
    if (ENSAIO.partidas.includes(b)) {
      pedaco(p, q, -0.05, L - 0.24, 1, 0);
      pedaco(p, q, L - 0.17, L + 0.03, 0.4, 0.07);
    } else pedaco(p, q, a === ENSAIO.comeco ? -0.1 : -0.05, L + 0.05, 0, 0);
  }
  const mat = rocha5(U, { claro: 1.35, brilho: 0.6, sulcos: 0 });
  mat.vertexColors = true;
  (mat as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
  const m = new THREE.Mesh(mergeGeometries(gs)!, mat);
  m.castShadow = m.receiveShadow = true;
  m.userData.noCollide = m.userData.noPlan = true; // (as caixas da sala seguram o dado)
  return m;
}

// ══ O DADO NA DESCIDA ══ as brasas que ele deixa na calha e a luz que ele leva, só na parede do oeste (a que da janela se vê) e só com o Fogo
export function rastroDeBrasa(kit: Kit) {
  const N = 220;
  const VIDA = 5.5;
  const pos = new Float32Array(N * 3).fill(-99);
  const cor = new Float32Array(N * 3);
  const nasceu = new Float32Array(N).fill(-99);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ vertexColors: true, size: 2, sizeAttenuation: false, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  pts.frustumCulled = false;
  pts.userData.noCollide = pts.userData.noPlan = true;
  pts.visible = false;
  kit.group.add(pts);
  const luz = kit.light(0, 0, 0, 0xff9a3c, 0);
  luz.range = 11;
  luz.ouve = 0;
  const ult = V(0, -99, 0);
  let i = 0;
  let T = 0;
  let vivo = -99;
  const FORCA = 60;
  return {
    // `p` = onde ele está (na sala), ou null: só se apaga o que ficou
    anda(p: THREE.Vector3 | null, dt: number) {
      T += dt;
      const alvo = p ? FORCA * (0.9 + 0.12 * Math.sin(T * 11) + 0.06 * Math.sin(T * 23)) : 0;
      luz.intensity += (alvo - luz.intensity) * Math.min(1, dt * 6);
      if (!p && luz.intensity < 0.6) luz.intensity = 0;
      if (p) {
        luz.pos.set(p.x + 0.95, p.y + 0.45, p.z); // (à frente da rocha: ela se acende em volta dele)
        if (ult.distanceTo(p) > 0.14) {
          ult.copy(p);
          vivo = T;
          for (let k = 0; k < 2; k++) {
            i = (i + 1) % N;
            pos.set([p.x - 0.06 + 0.16 * Math.random(), p.y - 0.03 + 0.07 * Math.random(), p.z + (Math.random() - 0.5) * 0.16], i * 3);
            nasceu[i] = T - Math.random() * 0.8;
          }
          geo.attributes.position.needsUpdate = true;
        }
      }
      pts.visible = T - vivo < VIDA + 0.2;
      if (!pts.visible) return;
      for (let k = 0; k < N; k++) {
        const u = Math.min(1, Math.max(0, (T - nasceu[k]) / VIDA));
        const f = nasceu[k] < 0 ? 0 : (1 - u) ** 1.4 * (0.75 + 0.25 * Math.sin(T * 7 + k * 2.3)) * fxDim.value;
        cor.set([f, f * (0.62 - 0.34 * u), f * (0.2 - 0.16 * u)], k * 3);
      }
      geo.attributes.color.needsUpdate = true;
    },
  };
}

// ══ O RESTO ══
export interface Medidas12 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  arco: { x: number; w: number; h: number };
  lousas: { x: number; y: number; w: number; z: number; nz: 1 | -1 }[]; // a laje que a sala já põe: meio, largura, a face da parede
  calha: { x0: number; x1: number; y0: number; y1: number };
  G: (x: number, y: number, z: number) => THREE.Vector3; // do abismo para a sala
  janela: { x0: number; x1: number; y: number; z: number }; // o peitoril, nas coordenadas do abismo; `z` = a face de dentro
}
export function arteParapeito(kit: Kit, U: Luz5, B: Batch, M: Medidas12, R: { rocha: THREE.Material; clara: THREE.Material; escura: THREE.Material }, boxes: Box[], rects: Rect[]) {
  const { Z0, Z1 } = M.caixa;
  // ── DOIS ARCOS ── correm do norte ao sul: um pelo meio do vão do arco, o outro do outro lado da lousa
  for (const x of [M.arco.x, 3.5]) arcoDoTeto(B, boxes, R.rocha, R.clara, { a0: Z0, a1: Z1, em: x, pe: 4.75, alto: 7.35, teto: M.H, emX: false });
  // ── O PORTAL ── duas ombreiras e a verga, por fora do vão
  {
    const [a0, a1, h] = [M.arco.x - M.arco.w / 2, M.arco.x + M.arco.w / 2, M.arco.h];
    const po = (x0: number, x1: number, y0: number, y1: number, d: number, anda = false) => {
      B.stone(x1 - x0, y1 - y0, d, R.clara, (x0 + x1) / 2, (y0 + y1) / 2, Z0 + d / 2);
      boxes.push({ min: V(x0, y0, Z0), max: V(x1, y1, Z0 + d) });
      if (anda) rects.push([x0, Z0, x1, Z0 + d]);
    };
    for (const [x0, x1] of [[a0 - 0.42, a0 - 0.02], [a1 + 0.02, a1 + 0.42]]) {
      po(x0, x1, 0, h + 0.02, 0.2, true);
      po(x0 - 0.06, x1 + 0.06, 0, 0.26, 0.28, true);
    }
    po(a0 - 0.5, a1 + 0.5, h, h + 0.3, 0.26);
  }
  // ── ATRÁS DA CALHA PEQUENA ── a pedra alisada e escura, para a borda dela saltar
  {
    const { x0, x1, y0, y1 } = M.calha;
    const s = new THREE.Shape();
    const r = 0.5;
    s.moveTo(x0 + r, y0);
    s.lineTo(x1 - r, y0);
    s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x1, y1 - r);
    s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
    s.lineTo(x0 + r, y1);
    s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x0, y0 + r);
    s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ShapeGeometry(s, 6).translate(0, 0, Z0 + 0.016);
    const m = new THREE.Mesh(g, R.escura);
    m.userData.noCollide = true;
    B.add(m);
    kit.group.add(calhaPequena(U, Z0));
    // (os cacos das duas pontas, no chão embaixo delas)
    for (const id of ENSAIO.partidas) for (const [dx, dz, w, a] of [[0.06, 0.24, 0.2, 0.5], [-0.16, 0.38, 0.12, 1.3], [0.24, 0.42, 0.09, 0.2]]) {
      const q = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.5, w * 0.7), R.clara);
      q.position.set(NOS_ENSAIO[id][0] + dx, w * 0.22, Z0 + dz);
      q.rotation.set(0.15, a, 0.1);
      B.add(q);
      boxes.push({ min: V(q.position.x - w * 0.65, 0, q.position.z - w * 0.65), max: V(q.position.x + w * 0.65, w * 0.62, q.position.z + w * 0.65) });
    }
  }
  // ── AS LOUSAS ── a prateleira do giz embaixo de cada uma, de ponta a ponta, com o pó por igual
  const GIZ = new THREE.MeshLambertMaterial({ color: 0x9a94aa, emissive: 0x17151f });
  for (const l of M.lousas) {
    const [y, d] = [l.y - 0.5, 0.21];
    const zc = l.z + (l.nz * d) / 2;
    B.stone(l.w + 0.1, 0.07, d, R.clara, l.x, y, zc);
    boxes.push({ min: V(l.x - l.w / 2 - 0.05, y - 0.035, Math.min(l.z, l.z + l.nz * d)), max: V(l.x + l.w / 2 + 0.05, y + 0.035, Math.max(l.z, l.z + l.nz * d)) });
    rects.push([l.x - l.w / 2 - 0.05, Math.min(l.z, l.z + l.nz * d), l.x + l.w / 2 + 0.05, Math.max(l.z, l.z + l.nz * d)]);
    B.stone(l.w + 0.1, 0.09, 0.17, R.clara, l.x, l.y + 0.475, l.z + l.nz * 0.085);
    boxes.push({ min: V(l.x - l.w / 2 - 0.05, l.y + 0.43, Math.min(l.z, l.z + l.nz * 0.17)), max: V(l.x + l.w / 2 + 0.05, l.y + 0.52, Math.max(l.z, l.z + l.nz * 0.17)) });
    const po = new THREE.Mesh(new THREE.PlaneGeometry(l.w - 0.1, 0.05).rotateX(-Math.PI / 2), GIZ);
    po.position.set(l.x, y + 0.037, l.z + l.nz * 0.145);
    B.add(po);
    for (const [dx, c, a] of l.w > 3 ? [[-l.w / 2 + 0.35, 0.09, 0.3], [l.w / 2 - 0.5, 0.06, -0.6]] : [[l.w / 2 - 0.22, 0.07, 0.4]]) {
      const q = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, c, 6).rotateZ(Math.PI / 2).rotateY(a), GIZ);
      q.position.set(l.x + dx, y + 0.053, l.z + l.nz * 0.17);
      B.add(q);
    }
  }
  // ── O BANCO ── de frente para a parede da calha: três lugares gastos
  {
    const [x0, x1, z, h] = [1.5, 4.9, -5.3, 0.45];
    const g = new THREE.BoxGeometry(x1 - x0, 0.17, 0.5, 40, 1, 5).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i), p.getY(i)];
      const o = Math.max(...[-1.12, 0.05, 1.08].map((c, k) => Math.exp(-(((x - c) / (0.27 + 0.03 * k)) ** 4))));
      if (y > 0) p.setY(i, y - 0.045 * o - 0.012 * (1 - Math.abs(noise3(x * 2, 0, p.getZ(i) * 3, 8))) - (Math.abs(p.getZ(i)) > 0.24 ? 0.018 : 0));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g.translate((x0 + x1) / 2, h - 0.085, z), R.clara);
    B.add(m);
    for (const x of [x0 + 0.35, (x0 + x1) / 2, x1 - 0.35]) B.stone(0.3, h - 0.17, 0.4, R.escura, x, (h - 0.17) / 2, z);
    boxes.push({ min: V(x0, 0, z - 0.25), max: V(x1, h, z + 0.25) });
    rects.push([x0, z - 0.25, x1, z + 0.25, h]);
  }
  // ── O CANTO DE QUEM FICOU ──
  const casa = canto(kit, U, M, boxes, rects);
  // ── O LUSTRE ── no meio da sala; o alcance acaba na parede do norte (a luz não faz sombra em toda qualidade, e passaria para a galeria)
  const lustre = lustreDeFerro(kit, -0.8, 4.1, -7.4, M.H, 3, 46, 7.4);
  return { anda(t: number) { lustre.anda(t); casa(t); } };
}

function canto(kit: Kit, U: Luz5, M: Medidas12, boxes: Box[], rects: Rect[]) {
  const baixa = aguaQual().q === 'baixa'; // (no celular em qualidade baixa, a louça miúda some)
  let gs: THREE.BufferGeometry[] = [];
  const c0 = new THREE.Color();
  const p_ = (g: THREE.BufferGeometry, cor: number, k = 1, tinge?: (tri: number, y: number) => number | null) => {
    const q = g.index ? g.toNonIndexed() : g;
    q.deleteAttribute('uv');
    const p = q.attributes.position;
    const cs: number[] = [];
    for (let i = 0; i < p.count; i += 3) {
      const o = tinge?.(i / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3);
      c0.set(o ?? cor).multiplyScalar(k * 1.45);
      for (let w = 0; w < 3; w++) cs.push(c0.r, c0.g, c0.b);
    }
    q.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    gs.push(q);
  };
  const solta = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, anda = true) => {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (anda) rects.push([x0, z0, x1, z1, y1]);
  };
  // um pano jogado em cima de alguma coisa: amassado, e a beira que cai
  const jogado = (w: number, d: number, alto: number, cai: number, semente: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 14, 14);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), -p.getY(i)]; // (v = 0,5: a beira que cai)
      const s = (v + 0.5) * (d + cai);
      const [z, y] = s < d ? [s - d / 2, 0] : [d / 2 + 0.02 + 0.012 * Math.sin(u * 21), d - s];
      const am = alto * Math.max(0, 0.45 + noise3(u * 3.4, v * 3.4, semente, 41)) * Math.min(1, (0.5 - Math.abs(u)) * 7) * Math.min(1, Math.max(0, d - s) * 9) * Math.min(1, s * 9);
      p.setXYZ(i, u * w * (1 - 0.07 * Math.abs(noise3(v * 4, semente, 0, 42))) + 0.03 * noise3(v * 3, semente, 5, 43), y + am + 0.008, z);
    }
    g.computeVertexNormals();
    return g;
  };
  const listra = (tri: number) => [COR.osso, null, COR.la2, COR.la2, null, COR.osso, null, null, COR.osso, null, COR.la2, COR.la2, null, COR.osso][(tri >> 1) % 14]; // (uma cor por coluna da malha: a listra segue o pano)
  // A CAMA, na quina do leste: um estrado baixo, o colchão de palha, a manta como ela ficou
  {
    const [x0, x1, z0, z1] = [7.25, 8.42, -4.05, -1.85];
    p_(cx(x1 - x0, 0.2, z1 - z0, (x0 + x1) / 2, 0.2, (z0 + z1) / 2), COR.couro);
    for (const x of [x0 + 0.07, x1 - 0.07]) for (const z of [z0 + 0.07, z1 - 0.07]) p_(cx(0.13, 0.42, 0.13, x, 0.21, z), COR.couro, 1.15);
    p_(cx(x1 - x0, 0.42, 0.07, (x0 + x1) / 2, 0.52, z1 - 0.02), COR.couro, 1.1);
    p_(dobrada(x1 - x0 - 0.1, 0.16, z1 - z0 - 0.14).translate((x0 + x1) / 2, 0.29, (z0 + z1) / 2), COR.papel, 0.8);
    p_(dobrada(0.74, 0.15, 0.36).rotateY(0.1).translate(7.86, 0.43, z1 - 0.34), COR.osso);
    p_(jogado(1.5, 1.06, 0.15, 0.3, 3).rotateY(-Math.PI / 2).translate(7.79, 0.45, -3.2), COR.ocre, 1.1, listra);
    solta(x0 - 0.04, 0, z0, x1 + 0.1, 0.62, z1 + 0.02);
  }
  // O BAÚ, com a luz, o jarro e a tigela
  {
    const [x0, x1, z0, z1, h] = [7.2, 7.98, -1.44, -0.92, 0.6];
    p_(cx(x1 - x0, h - 0.06, z1 - z0, (x0 + x1) / 2, h / 2 - 0.03, (z0 + z1) / 2), COR.couro);
    p_(cx(x1 - x0 + 0.06, 0.07, z1 - z0 + 0.06, (x0 + x1) / 2, h - 0.035, (z0 + z1) / 2), COR.couro, 1.3);
    for (const x of [x0 + 0.14, x1 - 0.14]) p_(cx(0.06, h - 0.07, 0.02, x, h / 2 - 0.03, z0 - 0.006), COR.breu, 2);
    p_(jarro(0.1, 0.27).translate(7.36, h, -1.1), COR.barro);
    if (!baixa) p_(tigela(0.1, 0.07).translate(7.44, h, -1.32), COR.osso);
    solta(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, h + 0.1, z1 + 0.03);
  }
  // AS TÁBUAS DO OESTE: três prateleiras no chão, o que se guarda, e o pano grande em cima
  {
    const [z0, z1, h] = [-5.1, -3.1, 0.9];
    const x = M.caixa.X0;
    for (const y of [0.06, 0.46, h - 0.03]) p_(cx(0.46, 0.06, z1 - z0, x + 0.23, y, (z0 + z1) / 2), COR.couro, 1.15);
    for (const z of [z0 + 0.04, (z0 + z1) / 2, z1 - 0.04]) p_(cx(0.46, h, 0.08, x + 0.23, h / 2, z), COR.couro);
    if (!baixa) for (const [z, y, q, k] of [[-4.75, 0.09, 0, 0.27], [-4.4, 0.09, 1, 0.2], [-3.75, 0.09, 2, 0.3], [-3.4, 0.09, 0, 0.24], [-4.7, 0.49, 1, 0.12], [-4.35, 0.49, 0, 0.29], [-3.62, 0.49, 2, 0.22], [-4.82, h, 0, 0.36], [-4.5, h, 1, 0.1], [-3.42, h, 2, 0.24]])
      p_((q === 0 ? jarro(k * 0.4, k) : q === 1 ? tigela(0.13, Math.min(k, 0.11)) : dobrada(0.36, k * 0.9, 0.34)).translate(x + 0.25, y, z), [COR.barro, COR.papel, COR.couro][q]);
    solta(x, 0, z0, x + 0.47, h + 0.3, z1);
    const [w, a] = [2.5, 2.5];
    const g = new THREE.PlaneGeometry(w, a, 12, 25);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.09 + 0.07 * Math.sin(p.getX(i) * 5.7) * (0.55 - p.getY(i) / a));
    g.computeVertexNormals();
    const cores: (number | null)[] = [null, null, COR.osso, COR.tinta, COR.tinta, COR.tinta, COR.tinta, COR.osso, null, null, null, null, null, COR.osso, COR.barro2, COR.barro2, COR.barro2, COR.osso, null, null, COR.tinta, COR.tinta, COR.tinta, COR.osso, null];
    p_(g.rotateY(Math.PI / 2).translate(x, 2.95, -4.1), COR.barro, 1, (_t, y) => cores[Math.floor((4.2 - y) / 0.1) % cores.length]);
    p_(new THREE.CylinderGeometry(0.035, 0.035, w + 0.3, 7).rotateX(Math.PI / 2).translate(x + 0.08, 4.22, -4.1), COR.couro);
  }
  for (const [x, y, z] of LAMPADAS12) p_(torno([[0.001, 0], [0.07, 0], [0.11, 0.05], [0.1, 0.085], [0.05, 0.07], [0.001, 0.06]]).translate(x, y - 0.16, z), COR.barro);
  // NA QUINA DO ARCO: o barril da água e o pote
  {
    const [x, z] = [-7.45, -10.95];
    p_(torno([[0.001, 0], [0.26, 0], [0.32, 0.27], [0.33, 0.43], [0.32, 0.58], [0.27, 0.82], [0.001, 0.82]], 12).translate(x, 0, z), COR.couro, 1.2);
    for (const y of [0.17, 0.65]) p_(new THREE.CylinderGeometry(0.308, 0.302, 0.05, 12, 1, true).translate(x, y, z), COR.breu, 2);
    p_(jarro(0.24, 0.62).translate(x - 0.42, 0, z + 0.72), COR.barro);
    p_(tigela(0.17, 0.11).translate(x + 0.2, 0, z + 0.62), COR.osso);
    solta(x - 0.33, 0, z - 0.33, x + 0.33, 0.95, z + 0.33);
    solta(x - 0.67, 0, z + 0.33, x + 0.38, 0.62, z + 0.98);
  }
  // NO BANCO: as velas que se gastaram, uma ao lado da outra, na ponta do oeste
  const vela = (x: number, y: number, z: number, h: number, k = 1) => {
    p_(torno([[0.001, 0], [0.085 * k, 0.001], [0.07 * k, 0.016], [0.036, 0.03], [0.034, h], [0.022, h - 0.008], [0.001, h - 0.012]], 9).translate(x, y, z), COR.papel);
    p_(cx(0.008, 0.022, 0.008, x + 0.004, y + h, z), COR.breu);
  };
  for (const [x, z, h] of [[1.7, -5.22, 0.05], [1.86, -5.38, 0.11], [2.0, -5.2, 0.035]]) vela(x, 0.444, z, h);
  const daSala = gs;
  gs = [];
  // NA JANELA: o lugar. A manta do jeito que ficou, a caneca, a vela que acabou, e o peitoril riscado por quem não tinha pressa
  {
    const J = M.janela;
    const O = M.G(0, J.y, J.z);
    const x1 = O.x + J.x1;
    p_(dobrada(0.86, 0.06, 0.38).translate(x1 - 0.62, O.y, O.z - 0.25), COR.la2);
    // (a manta: do fundo do peitoril, por cima da quina gasta, até pender para dentro)
    const perfil = [[-0.38, 0.075], [-0.02, 0.085], [0.15, 0.045], [0.29, -0.12], [0.3, -0.2], [0.27, -0.44]];
    const g = new THREE.PlaneGeometry(1, 1, 14, 20);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), (0.5 - p.getY(i)) * (perfil.length - 1)];
      const k = Math.min(perfil.length - 2, Math.floor(v));
      const [a, b] = [perfil[k], perfil[k + 1]];
      const am = 0.05 * Math.max(0, 0.3 + noise3(u * 3.6, v * 1.1, 9, 41)) * Math.min(1, (0.5 - Math.abs(u)) * 8);
      p.setXYZ(i, u * 0.74 + 0.04 * noise3(v * 0.9, 2, 5, 43), a[1] + (b[1] - a[1]) * (v - k) + am, a[0] + (b[0] - a[0]) * (v - k) + (v > 2.5 ? 0.014 * Math.sin(u * 23) + 0.012 : 0));
    }
    g.computeVertexNormals();
    p_(g.translate(x1 - 0.6, O.y, O.z), 0x94583c, 0.95, listra);
    vela(x1 - 1.3, O.y, O.z - 0.12, 0.045, 1.2);
    p_(new THREE.CylinderGeometry(0.045, 0.036, 0.085, 9).translate(x1 - 1.55, O.y + 0.043, O.z - 0.2), COR.barro, 1.2);
    for (const [dx, dz, l, a] of [[2.0, 0.1, 0.16, 0.1], [2.07, 0.12, 0.12, -0.15], [2.18, 0.09, 0.19, 0.05], [2.24, 0.13, 0.1, 0.3], [2.4, 0.1, 0.14, -0.1], [2.62, 0.12, 0.17, 0.18], [2.68, 0.1, 0.11, 0]]) p_(cx(0.016, 0.02, l, 0, 0, 0).rotateY(a).rotateX(0.93).translate(x1 - dx, O.y - 0.09, O.z + 0.2 + dz * 0.1), COR.breu);
    boxes.push({ min: V(x1 - 1.05, O.y, O.z - 0.46), max: V(x1 - 0.16, O.y + 0.17, O.z + 0.3) }, { min: V(x1 - 1.6, O.y, O.z - 0.25), max: V(x1 - 1.22, O.y + 0.085, O.z - 0.04) });
  }
  // (o que está na janela não volta ao violeta no escuro: é a única coisa quente daquele lugar, e fala baixo)
  for (const [q, mat] of [
    [daSala, naCasa(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro'), U, LAMPADAS12)],
    [gs, segura(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x0b0705 }), 0.13)],
  ] as [THREE.BufferGeometry[], THREE.Material][]) {
    const m = new THREE.Mesh(mergeGeometries(q)!, mat);
    m.castShadow = m.receiveShadow = true;
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
  }
  const chamas = LAMPADAS12.map(([x, y, z], i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    sp.center.set(0.5, 0);
    sp.scale.set(0.13, (0.13 * FLAME_H) / FLAME_W, 1);
    sp.position.set(x, y - 0.06, z);
    sp.userData.noCollide = sp.userData.noPlan = true;
    kit.group.add(sp);
    return { sp, i };
  });
  return (t: number) => {
    for (const { sp, i } of chamas) {
      sp.material.map = kit.frame(t * 9 + i * 2.3, true);
      sp.scale.y = ((0.13 * FLAME_H) / FLAME_W) * (0.94 + 0.09 * Math.sin(t * (6 + i) + i));
    }
  };
}

// ══ A BEIRA, DE LONGE ══ o vão da sala 4, que dali não se monta: visto da janela era um retângulo preto em cima da queda. Um fundo só, pintado: a rocha dela
// no escuro e o fogo que arde em cima do atalho. Só existe para quem está na galeria
export function beiraDeLonge(kit: Kit, G: Medidas12['G']) {
  const [W, H] = [150, 46]; // (6 pixels por metro: o que se vê a 30 m)
  const c = document.createElement('canvas');
  [c.width, c.height] = [W, H];
  const g = c.getContext('2d')!;
  const im = g.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const [X, Y] = [-12.5 + (x / W) * 25, 31.5 - (y / H) * 7.7];
      const d = Math.hypot(X + 6, (Y - 27.6) * 1.15);
      const n = 0.8 + 0.4 * noise3(X * 0.35, Y * 1.1, 3, 12);
      const f = Math.exp(-d * d * 0.09);
      const q = Math.exp(-d * d * 0.5);
      const pe = Math.max(0, 1 - Math.max(0, Y - 24) / 1.6) * 16; // (o chão dela, que pega o frio do abismo)
      im.data.set([(17 + pe + 34 * f + 78 * q) * n, (15 + pe + 26 * f + 34 * q) * n, (26 + pe * 1.5 + 36 * f + 4 * q) * n, 255], (y * W + x) * 4);
    }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(25, 7.7), mat);
  m.position.copy(G(0, 27.65, -27.4));
  // a boca da gruta: três voltas de rocha, uma atrás da outra, cada uma mais funda e mais escura; nenhuma beira reta
  const gs = [0, 1, 2].map((k) => {
    const fora = new THREE.Shape([[-12.6, 23.7], [12.6, 23.7], [12.6, 33.5], [-12.6, 33.5]].map(([a, b]) => new THREE.Vector2(a, b)));
    const furo: THREE.Vector2[] = [];
    const N = 44;
    const n = (u: number) => noise3(u * 9, k * 3.7, 0, 21) + 0.5 * noise3(u * 27, k * 3.7, 1, 22);
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = Math.PI * u;
      // (alta em cima do fogo, no oeste, e baixa no leste)
      const [L, A] = [11.3 - k * 1.15, 6.9 - k * 0.75 - 1.7 * (1 - u)];
      const c = Math.cos(a);
      furo.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** 0.62 * L + n(u) * 0.55, 24.05 + Math.sin(a) ** 0.6 * A + n(u + 3) * 0.8 * Math.sin(a) ** 0.5));
    }
    // (o chão: pedras rolando na beira, com o vão da água no meio)
    for (let i = 1; i < 26; i++) {
      const x = -(11.3 - k * 1.15) * (1 - (2 * i) / 26);
      furo.push(new THREE.Vector2(x, 24.02 + (0.25 + k * 0.25 + 1.5 * Math.max(0, noise3(x * 0.45, k * 5, 2, 23) + 0.25) + 0.5 * noise3(x * 1.7, k * 5, 4, 24)) * Math.min(1, Math.max(0, Math.abs(x - 1) - 1.2) / 2.4)));
    }
    fora.holes.push(new THREE.Path(furo));
    return pinta(new THREE.ShapeGeometry(fora).translate(0, 0, -25.93 - k * 0.42), [1.0, 0.5, 0.22][k]);
  });
  // (e as pedras que rolaram para os cantos da soleira)
  for (const [x, y, r, k] of [[-12.1, 23.9, 1.0, 0.8], [-10.9, 23.75, 0.62, 1.0], [-9.6, 24.0, 0.4, 0.9], [12.0, 23.8, 1.15, 0.8], [10.7, 23.7, 0.6, 0.95], [7.9, 24.0, 0.42, 0.85]]) {
    const g = new THREE.IcosahedronGeometry(r, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = 1 + 0.32 * noise3(p.getX(i) / r + x, p.getY(i) / r, p.getZ(i) / r, 31);
      p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * 0.8, p.getZ(i) * s * 0.7);
    }
    gs.push(pinta(g.translate(x, y, -26.0), k));
  }
  const gruta = new THREE.Mesh(juntaPedras(gs.map((q) => (q.index ? q.toNonIndexed() : q))), pedraDoAbismo());
  gruta.position.copy(G(0, 0, 0));
  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  fogo.scale.set(0.42, (0.42 * FLAME_H) / FLAME_W, 1);
  fogo.position.copy(G(-6, 27.7, -27.2));
  for (const o of [m, fogo, gruta]) {
    o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true;
    o.visible = false;
    kit.group.add(o);
  }
  return (t: number, perto: boolean) => {
    m.visible = fogo.visible = gruta.visible = perto;
    if (!perto) return;
    fogo.material.map = kit.frame(t * 9 + 5, true);
    mat.color.setScalar(fxDim.value);
  };
}

// ══ AS GOTAS DA JANELA ══ caem da beira de cima, por fora, e se perdem no fundo: é por elas que se mede a queda
export function gotasDaJanela(kit: Kit, onde: { x: number; y: number; z: number; ate: number }[]) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x8d88a8 });
  const ms = onde.map((o, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1, 0.014), mat);
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.visible = false;
    kit.group.add(m);
    return { m, o, per: 3.1 + i * 1.37, t: i * 1.1 };
  });
  return (dt: number, perto: boolean) => {
    for (const g of ms) {
      g.t = (g.t + dt) % g.per;
      const y = g.o.y - 4.9 * g.t * g.t;
      g.m.visible = perto && y > g.o.ate;
      if (!g.m.visible) continue;
      const L = Math.min(0.5, 0.03 + g.t * 0.3);
      g.m.scale.y = L;
      g.m.position.set(g.o.x, y - L / 2, g.o.z);
    }
  };
}

// ══ A GALERIA ══ as peças que a sala junta na malha dela (nas coordenadas do abismo)
export interface MedidasGal {
  xBaixo: number;
  xAlto: number;
  n: number;
  z0: number;
  z1: number;
  chao: number;
  alto: number;
}
// o tom do chão: gasto da porta para a janela e para o pé da escada
export const chaoDaGaleria = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, janela: number, porta: number, pe: number) =>
  bloco(x0, x1, y0, y1, z0, z1, (x, _y, z) => {
    const f = (ax: number, az: number, bx: number, bz: number) => {
      const [dx, dz] = [bx - ax, bz - az];
      const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.exp(-((Math.hypot(x - ax - dx * k, z - az - dz * k) / 0.42) ** 2));
    };
    return 0.5 + 0.6 * Math.max(f(porta, 3.7, janela, 1.05), f(janela, 1.05, janela - 1.6, 1.0) * 0.8, f(janela + 0.6, 1.7, pe, 2.9) * 0.7);
  }, 0.3);
export function escadaDaGaleria(M: MedidasGal) {
  const gs: THREE.BufferGeometry[] = [];
  const d = (M.xBaixo - M.xAlto) / M.n;
  const x = (k: number) => M.xBaixo - k * d;
  const y = (k: number) => M.chao + (M.alto * k) / M.n;
  const zm = (M.z0 + M.z1) / 2 + 0.06;
  // os degraus, gastos no meio
  const [zz, D] = [(M.z0 + M.z1) / 2, M.z1 - M.z0];
  for (let k = 1; k < M.n; k++) {
    const g = new THREE.BoxGeometry(d, y(k) - M.chao, D, 1, 1, 6).translate((x(k) + x(k - 1)) / 2, (y(k) + M.chao) / 2, zz);
    gs.push(pinta(g, (_x, yy, z) => (yy > y(k) - 0.01 ? 0.72 + 0.65 * Math.exp(-(((z - zm) / 0.26) ** 2)) : 0.62)));
  }
  // o corrimão: uma pedra só, inclinada, em cima de balaústres curtos
  const [a, b] = [V(x(0) + 0.05, y(0) + 0.46, 0), V(x(M.n) + 0.02, y(M.n) + 0.46, 0)];
  const L = a.distanceTo(b);
  const zc = M.z0 + 0.05;
  const r = pinta(new THREE.CylinderGeometry(0.075, 0.075, L, 8, 12).rotateZ(Math.PI / 2).scale(1, 1, 1.15), 1.35);
  r.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.atan2(b.y - a.y, b.x - a.x) + Math.PI)).translate((a.x + b.x) / 2, (a.y + b.y) / 2, zc);
  gs.push(r);
  for (let k = 1; k < M.n; k += 2) gs.push(pinta(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 6).translate((x(k) + x(k - 1)) / 2, y(k) + 0.21, zc), 0.9));
  gs.push(pinta(new THREE.CylinderGeometry(0.1, 0.13, 0.62, 8).translate(x(0) - 0.12, y(0) + 0.31, zc), 1.1));
  return gs;
}
// o púlpito: a capa redonda da guarda, a cinta embaixo dela, a bacia de onde o dado parte e o aro da fresta
export function pulpitoDaGaleria(o: { x0: number; x1: number; xAlto: number; y: number; z0: number; z1: number; fresta: [number, number] }) {
  const gs: THREE.BufferGeometry[] = [];
  const capa = (a: THREE.Vector3, b: THREE.Vector3) => {
    const L = a.distanceTo(b);
    const g = pinta(new THREE.CapsuleGeometry(0.1, L, 2, 8), 1.4);
    if (Math.abs(b.x - a.x) > Math.abs(b.z - a.z)) g.rotateZ(Math.PI / 2);
    else g.rotateX(Math.PI / 2);
    gs.push(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
  };
  capa(V(o.x1 - 0.07, o.y + 0.55, o.z0 + 0.1), V(o.x1 - 0.07, o.y + 0.55, o.z1 + 0.04));
  capa(V(o.xAlto + 0.1, o.y + 0.55, o.z1 + 0.05), V(o.x1 - 0.07, o.y + 0.55, o.z1 + 0.05));
  gs.push(bloco(o.x1 - 0.1, o.x1 + 0.07, o.y - 0.24, o.y - 0.06, o.z0, o.z1 + 0.14, 1.15, 0.6), bloco(o.x1 - 0.1, o.x1 + 0.035, o.y - 0.4, o.y - 0.24, o.z0, o.z1 + 0.1, 0.95, 0.6));
  // (a bacia: o fundo onde ele pousa e duas beiras gastas que o levam à fresta)
  const [fx, fy] = o.fresta;
  gs.push(bloco(fx - 0.4, fx + 0.4, o.y, fy - 0.14, o.z0, o.z0 + 0.42, (x) => 0.7 + 0.7 * Math.exp(-(((x - fx) / 0.16) ** 2)), 0.1));
  for (const s of [-1, 1]) gs.push(pinta(new THREE.CapsuleGeometry(0.06, 0.34, 3, 6).rotateX(Math.PI / 2).translate(fx + s * 0.33, fy - 0.13, o.z0 + 0.22), 1.35));
  gs.push(bocaGeo({ c: V(fx, fy - 0.16, o.z0), n: [0, 1], w: 0.56, h: 0.6, prof: 0.12, aro: 0.17, tom: 0.4, reto: 0.5, janela: true }, true));
  return gs;
}
// a pedra que fecha a boca do tobogã: rente à face de dentro, com os dois sulcos de quem desceu
export function tampaDaBoca(x: number, y: number) {
  const gs = [bloco(x - 1.4, x + 1.4, y, y + 3.25, 0.12, 0.44, (px, py) => 0.75 + 0.25 * Math.cos((px - x) * 1.6) + 0.12 * noise3(px * 1.7, py * 0.7, 0, 5), 0.8)];
  for (const [a, b, k] of [[-1.4, -0.52, 0.95], [-0.3, 0.3, 1.05], [0.52, 1.4, 0.95]]) gs.push(bloco(x + a, x + b, y, y + 3.25, 0.43, 0.48, (_px, py) => k * (0.75 + 0.35 * noise3(a, py * 0.8, 1, 6) + 0.25), 0.8));
  return gs;
}
