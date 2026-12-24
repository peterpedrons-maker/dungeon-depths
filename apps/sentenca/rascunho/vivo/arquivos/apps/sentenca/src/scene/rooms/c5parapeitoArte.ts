// A ARTE DE «LUGAR NA JANELA» (cap. 5, s12; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5parapeito.ts; aqui, só o que se vê.
//  · A GALERIA é o escuro de onde se olha: a mesma rocha do abismo, mais funda e sem brilho (`pedraDaGaleria`). A moldura da janela fica em silhueta, e o claro é lá fora.
//  · O LUGAR: alguém se sentou no peitoril, na ponta do leste, de lado, com as costas na ombreira. É de lá que a parede do oeste se vê inteira.
//  · A CALHA PEQUENA tem o corte, a pedra e as pontas partidas das do abismo (../abismo.ts, `calhasDoDado`): quem a viu daqui a reconhece lá fora.
//  · A LOUSA: uma laje escura só, e embaixo dela a prateleira do giz, de ponta a ponta. Nada nela conta as casas nem as separa.
//  · O DADO NA DESCIDA: na parede que daqui se vê, ele leva a luz dele e deixa brasas na calha, que se apagam em poucos segundos.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bloco, bocaGeo, pedraDoAbismo, pinta, type Boca } from '../abismo';
import { noise3 } from '../fundo';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { ENSAIO, NOS_ENSAIO } from '../parapeitoRegra';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { rocha5, type Luz5, type Telas5 } from './c5arte';
import { FLAME_H, FLAME_W } from '../textures';
import { arcoDoTeto, dobrada, lustreDeFerro, noEscuro } from './c5quemvemlaArte';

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
  return g;
}

// ══ O CHÃO DA SALA ══ a pedra de sempre, gasta por onde se anda: da escada ao arco, com um ramo para a lousa e outro para o banco
export const pintaParapeito = (trilhos: number[][]) => ({ g, px, pz, m, r }: Telas5) => {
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
            pos.set([p.x - 0.06 + 0.16 * Math.random(), p.y - 0.12 + 0.06 * Math.random(), p.z + (Math.random() - 0.5) * 0.16], i * 3);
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
  // ── QUEM SE SENTOU NA JANELA ── a manta dobrada, na ponta do leste do peitoril, e outra por baixo, amassada
  {
    const J = M.janela;
    const LA = noEscuro(new THREE.MeshLambertMaterial({ color: 0x9088a6, emissive: 0x0a0910 }), 'claro');
    const [x, z] = [J.x1 - 0.62, J.z - 0.27];
    const gs = [dobrada(0.92, 0.075, 0.42).translate(0, 0, 0), dobrada(0.52, 0.12, 0.36).rotateY(0.12).translate(0.17, 0.07, 0)];
    const g = mergeGeometries(gs)!;
    const m = new THREE.Mesh(g, LA);
    m.position.copy(M.G(x, J.y, z));
    m.castShadow = m.receiveShadow = true;
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
    boxes.push({ min: M.G(x - 0.46, J.y, z - 0.21), max: M.G(x + 0.46, J.y + 0.17, z + 0.21) });
  }
  // ── O LUSTRE ── no meio da sala; o alcance acaba na parede do norte (a luz não faz sombra em toda qualidade, e passaria para a galeria)
  return lustreDeFerro(kit, -0.8, 4.1, -7.4, M.H, 3, 46, 7.4);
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
  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  fogo.scale.set(0.42, (0.42 * FLAME_H) / FLAME_W, 1);
  fogo.position.copy(G(-6, 27.7, -27.2));
  for (const o of [m, fogo]) {
    o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true;
    o.visible = false;
    kit.group.add(o);
  }
  return (t: number, perto: boolean) => {
    m.visible = fogo.visible = perto;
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
