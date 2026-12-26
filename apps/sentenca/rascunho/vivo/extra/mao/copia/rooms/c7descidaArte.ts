// A ARTE DE «SEM CORRIMÃO» (cap. 7, s1, chave «A Descida»; docs/cap7/textos.md §2; docs/cap7/arte.md). A planta, as colisões e o bloco SALA ficam em c7descida.ts.
//  · O PATAMAR: a pedra do Poço do primeiro dia, e a luz dele, que atravessa o chão. Sem mureta nenhuma.
//  · A IDA: a Casa lembra-se de si, em seis trechos, um por capítulo, cada um com menos cor: a cantaria e o braseiro; os lintéis, a balança e as correntes; as frestas azuis e um eco; a caverna,
//    os cristais e a casa; a rocha polida; as folhas de pedra em pé.
//  · A VOLTA: a galeria de cantaria solta os blocos (as contas são da placa: um desenho por textura) e, por trás, corre a escrita. OITO COISAS deixam no lugar a palavra que são.
//  · Cada parte só se desenha quando se pode ver.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm, glyphAtlas, polished, pxTex, rng, strataTexture } from '../fundo';
import { masonry, reliefMat, ST } from '../arch';
import { makeBrazier } from '../brazier';
import { fxClock, fxDim } from '../fx';
import { makeEco } from '../ecos';
import { makeInscription, type Inscription } from '../inscription';
import { C7_DESCIDA, C7_LINHAS } from '../../story/c7textos';
import { CAL7, Faixas, farol7, perto7 } from './c7escrita';
import type { Kit } from '../kit';
import type { Box, Ctx, Rect } from '../types';

const ss = THREE.MathUtils.smoothstep;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type P2 = [number, number];
type P3 = [number, number, number];
export interface Descida7 {
  patamar: number[];
  alcova: number[];
  alto: number;
  luz: { p: number[]; r: number };
  ida: { x: number[]; z0: number; z1: number; degraus: number };
  volta: { x: number[]; z0: number; z1: number; degraus: number };
  meia: number[];
  desce: number;
  teto: number;
  sai: number; // o z onde acaba o corredor do pé da volta
  piso(x: number, z: number): number;
}

// ══ O MONTE ══ junta geometrias por material, um grupo de cada vez
class Monte {
  private m = new Map<THREE.Material, THREE.BufferGeometry[]>();
  poe(mat: THREE.Material, g: THREE.BufferGeometry) {
    let n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    if (!n.attributes.normal) n.computeVertexNormals();
    if (!n.attributes.uv) n = metros(n);
    (this.m.get(mat) ?? this.m.set(mat, []).get(mat)!).push(n);
    return n;
  }
  caixa(mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    this.poe(mat, metros(g));
  }
  larga(em: THREE.Object3D, marca?: (m: THREE.Mesh) => void) {
    for (const [mat, gs] of this.m) {
      const g = mergeGeometries(gs);
      gs.forEach((q) => q.dispose());
      if (!g) continue;
      const o = new THREE.Mesh(g, mat);
      marca?.(o);
      em.add(o);
    }
    this.m.clear();
  }
}
// a UV em metros (um ladrilho = ST), pela face
function metros(g: THREE.BufferGeometry, k = 1 / ST) {
  const p = g.attributes.position as THREE.BufferAttribute;
  if (!g.attributes.normal) g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const [u, v] = ay > ax && ay > az ? [p.getX(i), -p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv.set([u * k, v * k], i * 2);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
// menos cor: a mesma pedra, com a cor a ir-se
function menosCor<M extends THREE.Material>(m: M, sat: number, tom: P3 = [1, 1, 1]): M {
  const antes = m.onBeforeCompile.bind(m);
  const chave = m.customProgramCacheKey.bind(m);
  const uMc = { value: new THREE.Vector4(...tom, sat) }; // (num uniform: um programa só para todas as pedras)
  m.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.uniforms.uMc = uMc;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uMc;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(vec3(dot(outgoingLight, vec3(0.3, 0.55, 0.15))), outgoingLight, uMc.w) * uMc.xyz;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `${chave()}|mc`;
  return m;
}
const lam = (cor: number, em = 0) => new THREE.MeshLambertMaterial({ color: cor, emissive: em });

// a pedra do Poço do primeiro dia (a do patamar e a da porta por onde se entra)
let poco: THREE.Material | null = null;
export const pedra7 = () => (poco ??= reliefMat(masonry({ rows: [22, 32], blocks: [44, 84], seed: 7301, theme: 'ruin', cracks: 0.2 }), 4));
export function arteDescida7(kit: Kit, ctx: Ctx, S: Descida7, boxes: Box[], rects: Rect[]) {
  const [PX0, PZ0, PX1, PZ1] = S.patamar;
  const [, , AX1, AZ1] = S.alcova;
  const { ida: I, volta: W } = S;
  const LI = I.z0 - I.z1;
  const LW = W.z1 - W.z0;
  const FUNDO = -S.desce;
  const MEIO = S.piso(0, I.z1 - 1);
  const SI = -MEIO / LI; // (a inclinação da ida)
  const SW = (MEIO - FUNDO) / LW;
  const yI = (z: number) => (z > I.z0 ? 0 : z < I.z1 ? MEIO : -SI * (I.z0 - z));
  const yW = (z: number) => (z < W.z0 ? MEIO : z > W.z1 ? FUNDO : MEIO - SW * (z - W.z0));
  const CX = (I.x[0] + I.x[1]) / 2;
  const CW = (W.x[0] + W.x[1]) / 2;
  const HW = (I.x[1] - I.x[0]) / 2;
  const [lx, lz, lr] = [S.luz.p[0], S.luz.p[1], S.luz.r];
  const g = kit.group;
  const grupo = (nome: string) => {
    const o = new THREE.Group();
    o.name = nome;
    g.add(o);
    return o;
  };
  const enfeite = (m: THREE.Mesh) => void (m.userData.noCollide = true);

  // ══ AS PEDRAS ══
  const cant = (theme: string, seed: number, o: { rows?: P2; blocks?: P2; tint?: number; cracks?: number } = {}) => masonry({ rows: o.rows ?? [18, 28], blocks: o.blocks ?? [34, 72], seed, theme, tint: o.tint, cracks: o.cracks ?? 0.2 });
  const POCO = pedra7();
  const POCO_L = reliefMat(cant('ruin', 7302, { rows: [30, 40], blocks: [60, 100], tint: 1.16, cracks: 0.08 }), 2.4);
  const lajes = (theme: string, seed: number, tint = 1) => reliefMat(masonry({ rows: [40, 56], blocks: [44, 80], seed, theme, tint, cracks: 0.3 }), 2.6);
  const CHAO0 = lajes('ruin', 7303, 0.95);

  // ══════════════════════════════ O PATAMAR ══════════════════════════════
  const gP = grupo('patamar');
  {
    const M = new Monte();
    const H = S.alto;
    // uma parede com vãos, no plano x = c ou z = c, virada para `n`
    const parede = (mat: THREE.Material, eixo: 'x' | 'z', c: number, a0: number, a1: number, y0: number, y1: number, n: 1 | -1, vaos: THREE.Path[] = []) => {
      const s = new THREE.Shape([[a0, y0], [a1, y0], [a1, y1], [a0, y1]].map(([a, y]) => new THREE.Vector2(a, y)));
      s.holes.push(...vaos);
      const q = new THREE.ShapeGeometry(s, 14);
      const p = q.attributes.position as THREE.BufferAttribute;
      const idx = q.index!;
      // (a forma olha para +z no plano (a, y); em x = c o `a` é o z)
      const vira = eixo === 'x' ? n > 0 : n < 0;
      if (vira) for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i); idx.setX(i, idx.getX(i + 1)); idx.setX(i + 1, t); }
      for (let i = 0; i < p.count; i++) p.setXYZ(i, eixo === 'x' ? c : p.getX(i), p.getY(i), eixo === 'x' ? p.getX(i) : c);
      q.deleteAttribute('normal');
      q.deleteAttribute('uv');
      const w = q.toNonIndexed();
      w.computeVertexNormals();
      M.poe(mat, metros(w));
    };
    const arco = (x: number, y: number, w: number, sp: number) => {
      const p = new THREE.Path();
      p.moveTo(x - w, y);
      p.lineTo(x + w, y);
      p.lineTo(x + w, y + sp);
      p.absarc(x, y + sp, w, 0, Math.PI, false);
      p.closePath();
      return p;
    };
    parede(POCO, 'x', PX0, PZ0, AZ1, 0, H, 1);
    parede(POCO, 'z', AZ1, PX0, AX1, 0, H, -1);
    parede(POCO, 'x', AX1, PZ1, AZ1, 0, H, -1);
    parede(POCO, 'x', PX1, PZ0, PZ1, 0, H, -1);
    parede(POCO, 'z', PZ0, PX0, I.x[0] - 0.1, 0, H, 1);
    parede(POCO, 'z', PZ0, I.x[0] - 0.1, PX1, -0.4, H, 1, [arco(CX, -0.39, HW - 0.12, 3.09)]);
    // o sul: por cima da porta, a mureta
    parede(POCO, 'z', PZ1, AX1, -1.45, 0, 6, -1);
    parede(POCO, 'z', PZ1, AX1, PX1, 6, H, -1, [arco(CX, 6.2, 1.35, 1.9)]);
    // as lajes, com o furo; o aro raso, sem mureta
    const s = new THREE.Shape([[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [AX1, PZ1], [AX1, AZ1], [PX0, AZ1]].map(([x, z]) => new THREE.Vector2(x, -z)));
    s.holes.push(new THREE.Path().absarc(lx, -lz, lr, 0, Math.PI * 2, true));
    M.poe(CHAO0, metros(new THREE.ShapeGeometry(s, 32).rotateX(-Math.PI / 2)));
    const teto = new THREE.Shape([[PX0, PZ0], [PX1, PZ0], [PX1, AZ1], [PX0, AZ1]].map(([x, z]) => new THREE.Vector2(x, z)));
    teto.holes.push(new THREE.Path().absarc(lx, lz, lr, 0, Math.PI * 2, true));
    M.poe(POCO, metros(new THREE.ShapeGeometry(teto, 32).rotateX(Math.PI / 2).translate(0, H, 0)));
    // o aro do teto e o do chão: aduelas em roda
    const NA = 22;
    for (let i = 0; i < NA; i++)
      for (const [r0, r1, y0, y1] of [[lr - 0.05, lr + 0.34, -0.55, 0.055], [lr - 0.05, lr + 0.4, H - 0.12, H + 0.5]]) {
        const [a, b] = [(i / NA) * Math.PI * 2 + 0.006, ((i + 1) / NA) * Math.PI * 2 - 0.006];
        const f = new THREE.Shape([[r0, a], [r1, a], [r1, b], [r0, b]].map(([r, t]) => new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r)));
        const e = new THREE.ExtrudeGeometry(f, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(lx, y0 + (i % 3 === 1 ? -0.012 : 0), lz);
        M.poe(POCO_L, metros(e));
      }
    // pilastras, cornija e três arcos cegos na parede do poente
    const bay = [-10.55, -7.1, -3.65];
    for (const z of bay) M.caixa(POCO_L, PX0, 0, z - 0.24, PX0 + 0.16, 8.2, z + 0.24);
    for (const x of [-4.2, -0.62]) M.caixa(POCO_L, x - 0.24, 0, PZ0, x + 0.24, 8.2, PZ0 + 0.16);
    for (const [x0, z0, x1, z1] of [[PX0, PZ0, PX0 + 0.24, AZ1], [PX0, PZ0, PX1, PZ0 + 0.24], [PX1 - 0.24, PZ0, PX1, PZ1], [AX1, PZ1 - 0.24, CX - 1.72, PZ1], [CX + 1.72, PZ1 - 0.24, PX1, PZ1]]) {
      M.caixa(POCO_L, x0, 8.2, z0, x1, 8.5, z1);
      M.caixa(POCO_L, x0, H - 0.35, z0, x1, H, z1);
    }
    const aduelas = (cx: number, y: number, r: number, eixo: 'x' | 'z', c: number, d0: number, d1: number, n: number, t = 0.42) => {
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * (i + 0.5)) / n;
        const b = new THREE.BoxGeometry(t, (Math.PI * (r + t / 2)) / n - 0.02, d1 - d0).rotateZ(a).translate(cx + Math.cos(a) * (r + t / 2), y + Math.sin(a) * (r + t / 2), 0);
        if (eixo === 'z') b.translate(0, 0, c + (d0 + d1) / 2);
        else b.rotateY(-Math.PI / 2).translate(c + (d0 + d1) / 2, 0, 0);
        M.poe(POCO_L, metros(b));
      }
    };
    aduelas((bay[0] + bay[1]) / 2, 6.1, 1.42, 'x', PX0, 0, 0.12, 9);
    aduelas((bay[1] + bay[2]) / 2, 6.1, 1.42, 'x', PX0, 0, 0.12, 9);
    aduelas(-2.4, 6.1, 1.45, 'z', PZ0, 0, 0.12, 9);
    // a boca da ida: o arco grande
    aduelas(CX, 2.7, HW - 0.12, 'z', PZ0, -0.55, 0.12, 13, 0.5);
    for (const s of [-1, 1]) M.caixa(POCO_L, s < 0 ? I.x[0] - 0.36 : I.x[1] - 0.12, 0, PZ0 - 0.55, s < 0 ? I.x[0] + 0.12 : I.x[1] + 0.1, 2.72, PZ0 + (s < 0 ? 0.12 : 0.0));
    // a mureta: o arco, o peitoril, a mísula
    aduelas(CX, 8.1, 1.35, 'z', PZ1, -0.12, 0.3, 9, 0.36);
    for (const s of [-1, 1]) M.caixa(POCO_L, CX + s * 1.53 - 0.18, 6.0, PZ1 - 0.12, CX + s * 1.53 + 0.18, 8.1, PZ1 + 0.3);
    M.caixa(POCO_L, CX - 1.9, 5.72, PZ1 - 0.42, CX + 1.9, 6.02, PZ1 + 0.3);
    M.caixa(POCO, CX - 1.6, 5.72, PZ1 + 0.3, CX + 1.6, 6.02, PZ1 + 1.6);
    M.caixa(POCO_L, CX - 1.6, 5.42, PZ1 - 0.24, CX + 1.6, 5.72, PZ1);
    M.caixa(POCO, CX - 1.72, 6.02, PZ1 - 0.36, CX + 1.72, 6.72, PZ1 - 0.1);
    M.caixa(POCO_L, CX - 1.8, 6.72, PZ1 - 0.42, CX + 1.8, 6.84, PZ1 - 0.04);
    M.larga(gP);
    boxes.push({ min: V(CX - 1.9, 5.42, PZ1 - 0.42), max: V(CX + 1.9, 6.84, PZ1) });

    // a luz: por cima, o poço; por baixo, o tubo claro por onde ela segue
    const tubo = (y0: number, y1: number, c0: number, c1: number) => {
      const q = new THREE.CylinderGeometry(lr, lr, y1 - y0, 28, 4, true).translate(lx, (y0 + y1) / 2, lz);
      const p = q.attributes.position as THREE.BufferAttribute;
      const cor: number[] = [];
      for (let i = 0; i < p.count; i++) {
        const k = c0 + (c1 - c0) * ss(p.getY(i), y0, y1);
        cor.push(k, k, k * 1.01);
      }
      q.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
      const m = new THREE.Mesh(metros(q, 1 / 2.4), new THREE.MeshBasicMaterial({ map: TUBO, vertexColors: true, side: THREE.BackSide, fog: false }));
      m.userData.noPlan = true;
      enfeite(m);
      gP.add(m);
    };
    const TUBO = cant('ruin', 7304, { rows: [28, 36], tint: 1.6 }).map;
    tubo(-14, -0.5, 1.9, 0.95);
    tubo(H + 0.4, H + 7, 1.0, 1.9);
    const claro = new THREE.MeshBasicMaterial({ color: 0xf6f3ea, fog: false });
    for (const [y, r] of [[-14, -1], [H + 7, 1]]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(lr, 28).rotateX((r * Math.PI) / 2), claro);
      d.position.set(lx, y, lz);
      d.userData.noPlan = true;
      enfeite(d);
      gP.add(d);
    }
  }
  {
    // os dois feixes: a luz que cai e a que segue para baixo
    const n0 = g.children.length;
    kit.beamDust(lx, lz, lr * 0.94, -13, S.alto + 6, 80, 0xf4f0e4, 0.1);
    for (const o of g.children.slice(n0)) gP.add(o);
    const e = kit.light(lx + 1.6, 2.6, lz - 2.2, 0xf4f1e6, 62);
    e.range = 13;
    const e2 = kit.light(lx + 1.2, 8.2, lz - 2.4, 0xeceae2, 44);
    e2.range = 12;
    const e3 = kit.light(1.6, 3.2, -6.4, 0xd8d4ca, 16); // (o muro do nascente, onde ele se risca)
    e3.range = 8;
    for (const q of [e, e2, e3]) q.shadow = false;
  }
  {
    const n0 = g.children.length;
    kit.wear([[0, -0.4], [0.5, -4], [CX, PZ0 - 0.6]], 1.5);
    for (const o of g.children.slice(n0)) gP.add(o);
  }

  // ══════════════════════════════ A IDA ══════════════════════════════
  const NT = 6;
  const LT = LI / NT;
  const zT = (k: number) => I.z0 - LT * k;
  const trechos = Array.from({ length: NT }, (_, k) => grupo(`trecho${k + 1}`));
  // um perfil (x, altura acima do degrau) varrido pela descida; a face olha para o meio da galeria
  type Ov = { amp?: number; seed?: number; liso?: boolean; direito?: boolean; fora?: number };
  const varre = (perfil: P2[], z0: number, z1: number, passo: number, o: Ov = {}): THREE.BufferGeometry => {
    // (parte-se onde o chão deixa de ser de nível)
    if (z0 > I.z0 + 0.01 && z1 < I.z0 - 0.01) return mergeGeometries([varre(perfil, z0, I.z0, passo, o), varre(perfil, I.z0, z1, passo, o)].map((q) => (q.index ? q.toNonIndexed() : q)))!;
    const n = Math.max(1, Math.round(Math.abs(z1 - z0) / passo));
    const [pos, uv, idx]: number[][] = [[], [], []];
    const ac = [0];
    for (let j = 1; j < perfil.length; j++) ac.push(ac[j - 1] + Math.hypot(perfil[j][0] - perfil[j - 1][0], perfil[j][1] - perfil[j - 1][1]));
    const [mx, my] = [CX, 2.2];
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      const y0 = yI(z);
      perfil.forEach(([x, h], j) => {
        let [px, py, pz] = [x, h, z];
        if (o.amp) {
          // (a rocha só sai para fora: ninguém bate no que não vê)
          const k = (fbm(x * 0.55 + 3, (h + y0) * 0.55, z * 0.55, o.seed ?? 1, 3) - (o.fora ?? 0.25)) * o.amp;
          const d = Math.hypot(x - mx, h - my) || 1;
          px += ((x - mx) / d) * k;
          py += ((h - my) / d) * k;
          if (i > 0 && i < n) pz += (fbm(z, h, x, (o.seed ?? 1) + 9, 2) - 0.5) * o.amp * 0.7;
        }
        pos.push(px, py + y0, pz);
        uv.push(z / ST, (o.direito ? h + y0 : ac[j]) / ST);
      });
    }
    const w = perfil.length;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < w - 1; j++) {
        const p = i * w + j;
        idx.push(p, p + w, p + 1, p + 1, p + w, p + w + 1);
      }
    // (para que lado olha: o do meio da galeria)
    const A = V(pos[0], pos[1], pos[2]);
    const at = (i: number) => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const nn = at(w).sub(A).cross(at(1).sub(A));
    if (nn.dot(V(mx, yI(z0) + my, z0).sub(A)) < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    let q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    q.setIndex(idx);
    if (!o.liso) q = q.toNonIndexed();
    q.computeVertexNormals();
    return q;
  };
  const arcoP = (r: number, y: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => [CX - Math.cos((Math.PI * i) / n) * r, y + Math.sin((Math.PI * i) / n) * r]);
  const M = new Monte();
  // os degraus: três ou quatro lajes cada um, nenhuma igual à do lado
  const degraus = (mat: THREE.Material, k: number, seed: number) => {
    const r = rng(seed);
    const [n0, n1] = [Math.round((I.degraus * k) / NT), Math.round((I.degraus * (k + 1)) / NT)];
    for (let i = n0; i < n1; i++) {
      const [zb, za] = [I.z0 - (LI * (i + 1)) / I.degraus, I.z0 - (LI * i) / I.degraus];
      const y = (MEIO * (i + 1)) / I.degraus;
      const nl = 3 + Math.floor(r() * 2);
      let x = I.x[0] - 0.3;
      for (let q = 0; q < nl; q++) {
        const x1 = q === nl - 1 ? I.x[1] + 0.3 : x + ((I.x[1] - I.x[0] + 0.6) / nl) * (0.8 + r() * 0.4);
        const b = r() * 0.014;
        M.caixa(mat, x + 0.006, y - 0.5, zb - 0.03, x1 - 0.006, y - b, za);
        x = x1;
      }
    }
  };
  // a moldura entre um trecho e o seguinte: um arco de aduelas; `semLeste` = o muro dele passa por trás, inteiro
  const moldura = (mat: THREE.Material, claro: THREE.Material, z: number, o: { semLeste?: boolean; ogiva?: number; sozinho?: boolean } = {}) => {
    const y = yI(z);
    const r = HW - 0.12;
    const sp = 2.7;
    if (!o.sozinho) {
      const s = new THREE.Shape([[I.x[0] - 0.9, -0.9], [I.x[1] + 0.9, -0.9], [I.x[1] + 0.9, 6.4], [I.x[0] - 0.9, 6.4]].map(([a, b]) => new THREE.Vector2(a, b)));
      const p = new THREE.Path();
      const xl = o.semLeste ? I.x[1] + 0.02 : CX + r;
      p.moveTo(CX - r, -0.7);
      p.lineTo(xl, -0.7);
      p.lineTo(xl, sp - (o.semLeste ? 0.25 : 0));
      p.lineTo(CX + r, sp);
      p.absarc(CX, sp, r, 0, Math.PI, false);
      p.closePath();
      s.holes.push(p);
      M.poe(mat, metros(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 14 }).translate(0, y, z - 0.25)));
    }
    const n = 13;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * (i + 0.5)) / n;
      const t = i === 6 ? 0.56 : 0.42;
      M.poe(claro, metros(new THREE.BoxGeometry(t, (Math.PI * (r + 0.2)) / n - 0.025, 0.6).rotateZ(a).translate(CX + Math.cos(a) * (r + t / 2 - 0.03), y + sp + Math.sin(a) * (r + t / 2 - 0.03), z)));
    }
    for (const s of o.semLeste ? [-1] : [-1, 1]) {
      const x = s < 0 ? CX - r - 0.42 : CX + r - 0.03;
      M.caixa(claro, x, y + sp - 0.28, z - 0.33, x + 0.45, y + sp, z + 0.33); // (a imposta)
      if (o.sozinho) for (let h = -0.6; h < sp - 0.3; h += 0.55) M.caixa(claro, x + 0.02, y + h, z - 0.28, x + 0.43, y + Math.min(sp - 0.28, h + 0.53), z + 0.28);
    }
  };
  const muros = (mat: THREE.Material, z0: number, z1: number, h: number, lados = [-1, 1]) => {
    for (const s of lados) M.poe(mat, varre([[s < 0 ? I.x[0] : I.x[1], -0.6], [s < 0 ? I.x[0] : I.x[1], h]], z0, z1, 40, { direito: true, liso: true }));
  };
  const corrente = (mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, elo = 0.17, grosso = 1) => {
    const d = b.clone().sub(a);
    const n = Math.max(2, Math.round(d.length() / elo));
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    for (let i = 0; i < n; i++) {
      const e = new THREE.BoxGeometry(0.095 * grosso, elo * 1.25, 0.032 * grosso).rotateY(i % 2 ? Math.PI / 2 : 0.2).applyQuaternion(q);
      const p = a.clone().addScaledVector(d, (i + 0.5) / n);
      M.poe(mat, e.translate(p.x, p.y, p.z));
    }
  };
  const luzT = (k: number, u: number, x: number, h: number, cor: number, f: number, alc = 8) => {
    const z = zT(k + u);
    const e = kit.light(x, yI(z) + h, z, cor, f);
    e.range = alc;
    e.shadow = false;
    return e;
  };

  // ── 1 · O FOGO: a cantaria, a abóbada de berço, a porta de madeira, o braseiro sobre as lajes dele ──
  {
    const M1: P3 = [1.08, 1, 0.84]; // (a pedra morna do primeiro capítulo)
    const PAR = menosCor(reliefMat(cant('crypt', 7311, { cracks: 0.25 }), 4.2), 1, M1);
    const ABO = menosCor(reliefMat(cant('crypt', 7312, { rows: [14, 20], blocks: [22, 42], tint: 0.86 }), 2.6), 1, M1);
    const LAV = menosCor(reliefMat(cant('crypt', 7313, { rows: [24, 32], blocks: [48, 84], tint: 1.14, cracks: 0.1 }), 2.4), 1, M1);
    const MAD = menosCor(lam(0x54443a), 0.7);
    const MAD2 = menosCor(lam(0x443830), 0.7);
    const FER = lam(0x2c2c32);
    // (o último muro inteiro: a parede do nascente é uma só, do patamar até onde ele deixa de contar)
    // (no do poente, um nicho raso para o braseiro: vê-se logo da porta, e quem desce a direito desvia-se dele sem parar)
    const zb = zT(0.26);
    const yb = yI(zb - 0.42) + 0.42;
    muros(PAR, PZ0 - 0.3, zb + 0.8, 2.9, [-1]);
    muros(PAR, zb - 0.8, zT(1), 2.9, [-1]);
    M.poe(PAR, varre([[I.x[0], 2.4], [I.x[0], 2.95]], zb + 0.8, zb - 0.8, 40, { direito: true, liso: true }));
    M.poe(ABO, varre(arcoP(HW, 2.9, 12), PZ0 - 0.4, zT(1), 1.4, { liso: true }));
    moldura(PAR, LAV, zT(1), { semLeste: true });
    // uma costela a meio
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * (i + 0.5)) / 11;
      const z = zT(0.52);
      M.poe(LAV, metros(new THREE.BoxGeometry(0.2, (Math.PI * HW) / 11 - 0.03, 0.5).rotateZ(a).translate(CX + Math.cos(a) * (HW - 0.06), yI(z) + 2.9 + Math.sin(a) * (HW - 0.06), z)));
    }
    // a porta de madeira, fechada, no muro do poente
    const zp = zT(0.74);
    const yp = yI(zp - 0.62);
    const X = I.x[0];
    M.caixa(LAV, X - 0.1, yp - 0.9, zp - 0.95, X + 0.12, yp + 0.02, zp + 0.95);
    for (const s of [-1, 1]) M.caixa(LAV, X - 0.1, yp, zp + s * 0.8 - 0.15, X + 0.12, yp + 1.75, zp + s * 0.8 + 0.15);
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * (i + 0.5)) / 7;
      M.poe(LAV, metros(new THREE.BoxGeometry(0.22, 0.32, 0.3).rotateX(Math.PI / 2 - a).translate(X + 0.01, yp + 1.75 + Math.sin(a) * 0.8, zp + Math.cos(a) * 0.8)));
    }
    for (let i = 0; i < 5; i++) {
      const z = zp - 0.52 + i * 0.26;
      M.caixa(i % 2 ? MAD : MAD2, X - 0.05, yp + 0.02, z - 0.125, X + 0.04 + (i % 2) * 0.012, yp + 1.72 + Math.sqrt(Math.max(0, 0.42 - (z - zp) ** 2)) * 0.98, z + 0.125);
    }
    for (const h of [0.45, 1.45]) M.caixa(FER, X, yp + h, zp - 0.62, X + 0.07, yp + h + 0.1, zp + 0.4);
    M.poe(FER, new THREE.TorusGeometry(0.09, 0.022, 5, 10).rotateY(Math.PI / 2).translate(X + 0.1, yp + 0.95, zp + 0.42));
    degraus(menosCor(lajes('crypt', 7314), 1, M1), 0, 7315);
    M.caixa(CHAO0, I.x[0] - 0.3, -0.5, I.z0, I.x[1] + 0.3, 0, PZ0 + 0.01);
    M.caixa(LAV, X - 0.9, yb - 1.4, zb - 0.44, X + 0.56, yb - 0.12, zb + 0.44); // (a mísula, que desce até o degrau)
    M.caixa(LAV, X - 0.9, yb - 0.6, zb - 0.82, X + 0.02, yb - 0.12, zb + 0.82);
    M.caixa(LAV, X - 0.9, yb - 0.12, zb - 0.94, X + 0.1, yb, zb + 0.94); // (o peitoril)
    M.caixa(LAV, X + 0.1, yb - 0.12, zb - 0.52, X + 0.66, yb, zb + 0.52);
    for (const q of [-1, 1]) for (let h = 0; h < 4; h++) M.caixa(LAV, X - 0.8, yb + h * 0.49, zb + q * 0.89 - 0.11 - (h % 2) * 0.03, X + 0.07, yb + h * 0.49 + 0.48, zb + q * 0.89 + 0.11 + (h % 2) * 0.03);
    M.caixa(LAV, X - 0.8, yb + 1.96, zb - 1.06, X + 0.09, yb + 2.46, zb + 1.06); // (a verga)
    M.caixa(PAR, X - 0.92, yb, zb - 0.9, X - 0.76, yb + 2, zb + 0.9);
    // (em cunha: quem vem encostado escorrega para o meio da escada)
    for (const [x, d] of [[-0.12, 1.0], [0, 0.88], [0.12, 0.76], [0.24, 0.64], [0.36, 0.52], [0.46, 0.4]]) rects.push([X - 0.5, zb - d, x, zb + d, yb + 1.2, yb - 2.4]);
    boxes.push({ min: V(X, yb - 1.4, zb - 0.52), max: V(X + 0.66, yb, zb + 0.52) }, { min: V(X, yb, zb - 0.3), max: V(X + 0.58, yb + 0.95, zb + 0.3) });
    const n0 = g.children.length;
    const n1 = kit.rects.length;
    braseiro = makeBrazier(kit, ctx, X + 0.28, zb, true, 0.92, yb, 0.5, 1.3);
    kit.rects.splice(n1);
    kit.soot(X + 0.1, yb + 2.5, zb, 1, 0, 1.1, 1.5);
    for (const o of g.children.slice(n0)) trechos[0].add(o);
    luzT(0, 0.2, CX + 0.6, 2.9, 0xffb27a, 10);
    luzT(0, 0.72, CX, 3.2, 0xffb27a, 12);
    M.larga(trechos[0]);
    // o muro dele
    const n = new Monte();
    n.poe(POCO, varre([[I.x[1], -0.6], [I.x[1], 2.95]], PZ0 + 0.02, zT(1.42), 40, { direito: true, liso: true }));
    // a cinta de pedra no arranque da abóbada, que desce com a escada (e, do lado do muro dele, segue até onde ele acaba)
    const cinta = (x: number, s: number, z1: number) => n.poe(LAV, varre([[x, 2.98], [x - s * 0.13, 2.94], [x - s * 0.13, 2.8], [x - s * 0.02, 2.7]], PZ0 - 0.3, z1, 1.6));
    cinta(I.x[0], -1, zT(1) + 0.3);
    cinta(I.x[1], 1, zT(1.42) + 0.2);
    n.larga(trechos[0]);
  }
  var braseiro!: ReturnType<typeof makeBrazier>; // eslint-disable-line no-var

  // ── 2 · O PESO: a pedra molhada, os lintéis grossos que descem em degraus, a balança pendurada, as correntes ──
  {
    const sat = 0.8;
    const PAR = menosCor(reliefMat(cant('umida', 7321, { rows: [30, 44], blocks: [60, 110] }), 4.2), sat);
    const LAV = menosCor(reliefMat(cant('umida', 7322, { rows: [40, 56], blocks: [80, 128], tint: 1.14 }), 2.4), sat);
    const FER = lam(0x46525a, 0x05070a);
    const RUG = menosCor(lam(0x84482a, 0x0a0402), sat);
    muros(PAR, zT(1), zT(2), 4.9, [-1]);
    muros(PAR, zT(1.42), zT(2), 4.9, [1]);
    M.poe(PAR, varre([[I.x[1], 2.6], [I.x[1], 4.9]], zT(1), zT(1.42), 40, { direito: true, liso: true }));
    M.caixa(LAV, I.x[1] - 0.1, yI(zT(1.42)) - 0.6, zT(1.42) - 0.22, I.x[1] + 0.1, yI(zT(1.42)) + 3.0, zT(1.42) + 0.22);
    // os lintéis
    for (let i = 0; i < 9; i++) {
      const z = zT(1 + (i + 0.5) / 9);
      const y = yI(z) + (i % 2 ? 4.55 : 4.25);
      M.caixa(LAV, I.x[0] - 0.4, y, z - LT / 18 + 0.01, I.x[1] + 0.4, y + 0.95, z + LT / 18 - 0.01);
    }
    for (const u of [1.3, 1.75]) {
      const z = zT(u);
      M.caixa(LAV, I.x[0] - 0.1, yI(z) - 0.8, z - 0.42, I.x[0] + 0.13, yI(z) + 4.3, z + 0.42);
      M.caixa(RUG, I.x[0] - 0.1, yI(z) + 1.5, z - 0.45, I.x[0] + 0.16, yI(z) + 1.68, z + 0.45); // (a cinta de ferro)
    }
    // a balança, no meio, pendente para um lado
    const zb = zT(1.55);
    const y = yI(zb) + 4.0;
    const [q, t] = [1.42, 0.17];
    corrente(FER, V(CX, y, zb), V(CX, y + 0.7, zb), 0.17, 1.3);
    M.poe(FER, new THREE.BoxGeometry(2 * q, 0.13, 0.1).rotateZ(t).translate(CX, y, zb));
    M.poe(RUG, new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10).rotateX(Math.PI / 2).translate(CX, y, zb));
    for (const s of [-1, 1]) {
      const p = V(CX + s * q * Math.cos(t), y + s * q * Math.sin(t), zb);
      const b = p.y - 1.0;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        corrente(FER, p, V(p.x + Math.cos(a) * 0.4, b, p.z + Math.sin(a) * 0.4), 0.13, 0.7);
      }
      M.poe(FER, new THREE.CylinderGeometry(0.47, 0.36, 0.09, 14).translate(p.x, b, p.z));
      if (s < 0) M.poe(LAV, metros(new THREE.DodecahedronGeometry(0.27).scale(1.2, 0.85, 1).translate(p.x, b + 0.24, p.z)));
    }
    // o contrapeso, na parede do poente
    const zc = zT(1.84);
    corrente(FER, V(I.x[0] + 0.42, yI(zc) + 4.4, zc), V(I.x[0] + 0.42, yI(zc) + 3.2, zc), 0.2, 1.7);
    M.poe(LAV, metros(new THREE.CylinderGeometry(0.34, 0.4, 0.62, 10).translate(I.x[0] + 0.42, yI(zc) + 2.85, zc)));
    M.poe(RUG, new THREE.CylinderGeometry(0.39, 0.41, 0.1, 10).translate(I.x[0] + 0.42, yI(zc) + 2.85, zc));
    moldura(PAR, LAV, zT(2));
    degraus(menosCor(lajes('umida', 7324), sat), 1, 7325);
    luzT(1, 0.3, 1.0, 2.9, 0xe6d8b8, 9);
    luzT(1, 0.78, 3.0, 2.8, 0xb8c8c0, 9);
    M.larga(trechos[1]);
  }

  // ── 3 · O ECO: meia parede lavrada, meia rocha; as frestas com o azul do vazio; alguém que escuta ──
  const ecoZ = zT(2.62);
  const eco = makeEco({ x: 0, z: 0, yaw: -Math.PI / 2, period: 10, n: 300, seed: 7331, gain: 1.7, limbs: 2.4, color: 0xa8c0ee, keys: [[0, { head: 0.1, headYaw: 0.2, armR: [2.1, 0.5, 2.0], armL: [0.1, 0.06, 0.2] }], [0.5, { head: 0.26, headYaw: -0.1, lean: 0.12, armR: [2.15, 0.5, 2.0], armL: [0.12, 0.06, 0.3] }]] });
  {
    const sat = 0.6;
    const M3: P3 = [0.74, 0.98, 1.1]; // (o azul do vazio, sem roxo)
    const PAR = menosCor(reliefMat(cant('frost', 7332, { cracks: 0.4 }), 4.2), sat, M3);
    const LAV = menosCor(reliefMat(cant('frost', 7333, { rows: [24, 32], blocks: [48, 84], tint: 1.2 }), 2.4), sat, M3);
    const ROC = menosCor(new THREE.MeshLambertMaterial({ map: strataTexture(7334, [74, 86, 118], { bands: 3, speck: 0.03 }) }), sat, M3);
    const x0 = I.x[0];
    const x1 = I.x[1];
    muros(PAR, zT(2), zT(3), 1.75);
    for (const s of [0, 1]) for (let i = 0; i < 12; i++) {
      // (a fiada de cima, quebrada: aqui acabou a cantaria)
      const z = zT(2 + (i + 0.5) / 12);
      const h = 1.72 + 0.34 * ((i * 7 + s * 3) % 5) / 4;
      M.caixa(PAR, s ? x1 - 0.08 : x0 - 0.3, yI(z) + 1.2, z - LT / 24, s ? x1 + 0.3 : x0 + 0.08, yI(z) + h, z + LT / 24);
    }
    M.poe(ROC, varre([[x0, 1.5], [x0 - 0.15, 2.4], [x0 - 0.05, 3.2], [x0 + 0.55, 4.2], [CX - 0.6, 5.0], [CX, 5.35], [CX + 0.6, 5.0], [x1 - 0.55, 4.2], [x1 + 0.05, 3.2], [x1 + 0.15, 2.4], [x1, 1.5]], zT(2), zT(3), 0.8, { amp: 0.55, seed: 33 }));
    // as frestas: altas, estreitas, o vazio lá fora
    const AZUL = new THREE.MeshBasicMaterial({ map: grade((v) => [0.07 + 0.36 * v * v, 0.17 + 0.42 * v * v, 0.3 + 0.44 * v]), side: THREE.DoubleSide });
    for (const [s, u] of [[-1, 2.2], [-1, 2.52], [-1, 2.84], [1, 2.3], [1, 2.78]] as P2[]) {
      const z = zT(u);
      const y = yI(z) + 0.95;
      const x = s < 0 ? x0 + 0.1 : x1 - 0.1;
      const f = new THREE.Shape();
      f.moveTo(-0.27, 0);
      f.lineTo(0.27, 0);
      f.lineTo(0.27, 1.75);
      f.quadraticCurveTo(0.25, 2.2, 0, 2.5);
      f.quadraticCurveTo(-0.25, 2.2, -0.27, 1.75);
      const v = new THREE.ShapeGeometry(f, 6);
      const uv = v.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, Math.min(0.99, uv.getY(i) / 2.5));
      M.poe(AZUL, v.rotateY((-s * Math.PI) / 2).translate(x - s * 0.012, y, z));
      const a = new THREE.Shape();
      a.moveTo(-0.5, -0.2);
      a.lineTo(0.5, -0.2);
      a.lineTo(0.5, 1.8);
      a.quadraticCurveTo(0.46, 2.45, 0, 2.95);
      a.quadraticCurveTo(-0.46, 2.45, -0.5, 1.8);
      a.holes.push(new THREE.Path(f.getPoints(6)));
      M.poe(LAV, metros(new THREE.ExtrudeGeometry(a, { depth: 0.26, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.13).rotateY((-s * Math.PI) / 2).translate(x + s * 0.05, y, z)));
    }
    eco.points.position.set(x1 - 0.62, S.piso(x1 - 0.6, ecoZ), ecoZ);
    trechos[2].add(eco.points);
    moldura(ROC, LAV, zT(3));
    degraus(menosCor(lajes('frost', 7335), sat, M3), 2, 7336);
    luzT(2, 0.36, 1.2, 2.6, 0x94a8d4, 11);
    luzT(2, 0.8, 2.8, 2.6, 0x94a8d4, 10);
    M.larga(trechos[2]);
  }

  // ── 4 · A TROCA: a caverna, os cristais verde-cobre, um arco de cantaria no meio do nada, a casa de alguém ──
  {
    const sat = 0.55;
    const ROC = menosCor(new THREE.MeshLambertMaterial({ map: strataTexture(7341, [84, 88, 88], { bands: 2, veins: 2, speck: 0.04 }) }), sat);
    const LAV = menosCor(reliefMat(cant('crypt', 7342, { rows: [24, 32], blocks: [48, 84], tint: 1.2 }), 2.4), 0.5);
    const CASA = menosCor(reliefMat(cant('ruin', 7343, { rows: [16, 22], blocks: [26, 50], tint: 1.15 }), 3), 0.6);
    const CRI = menosCor(lam(0x3e8c78, 0x184a3e), sat);
    const CRI2 = menosCor(lam(0x6cc0a6, 0x2c6a58), sat);
    const [x0, x1] = I.x;
    M.poe(ROC, varre([[x0 + 0.05, -0.6], [x0 - 0.1, 0.3], [x0 - 0.45, 1.6], [x0 - 0.4, 2.9], [x0 + 0.5, 4.3], [CX - 0.8, 5.1], [CX + 0.4, 5.2], [x1 - 0.5, 4.4], [x1 + 0.4, 3.0], [x1 + 0.45, 1.6], [x1 + 0.1, 0.3], [x1 - 0.05, -0.6]], zT(3), zT(4), 0.75, { amp: 1.0, seed: 41 }));
    const cacho = (x: number, h: number, u: number, dx: number, dy: number, e: number, seed: number) => {
      const r = rng(seed);
      const z = zT(u);
      for (let i = 0; i < 7; i++) {
        const L = (0.5 + r() * 0.85) * e;
        const d = V(dx + (r() - 0.5) * 0.7, dy + (r() - 0.3) * 0.8, (r() - 0.5) * 1.1).normalize();
        const c = new THREE.CylinderGeometry(0.0, 0.062 * e, L * 0.22, 5).translate(0, L * 0.86, 0);
        const b = new THREE.CylinderGeometry(0.062 * e, 0.045 * e, L * 0.95, 5).translate(0, L * 0.275, 0);
        const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
        const [px, py, pz] = [x + (r() - 0.5) * 0.35 * e, yI(z) + h + (r() - 0.5) * 0.3 * e, z + (r() - 0.5) * 0.5 * e];
      for (const w of [b, c]) M.poe(i % 3 ? CRI : CRI2, w.toNonIndexed().applyQuaternion(q).translate(px, py, pz));
      }
    };
    cacho(x0 - 0.35, 0.9, 3.16, 0.35, 1, 1.1, 1);
    cacho(x1 + 0.3, 2.4, 3.3, -1, 0.1, 1.2, 2);
    cacho(x0 - 0.2, 3.0, 3.52, 1, -0.3, 0.9, 3);
    cacho(x1 + 0.35, 0.6, 3.78, -0.35, 1, 1.2, 4);
    cacho(CX - 0.5, 5.0, 3.86, 0.1, -1, 1.1, 5);
    // o arco sozinho
    moldura(LAV, LAV, zT(3.42), { sozinho: true });
    // a casa: a fachada baixa, a porta escura, a janela com luz
    const zc = zT(3.72);
    const yc = yI(zc - 1.1);
    const X = x0;
    M.caixa(CASA, X - 0.5, yc - 0.8, zc - 1.15, X + 0.06, yc + 2.55, zc + 1.15);
    M.caixa(LAV, X - 0.5, yc + 2.55, zc - 1.27, X + 0.16, yc + 2.72, zc + 1.27);
    const ESC = new THREE.MeshBasicMaterial({ color: 0x070808 });
    M.caixa(ESC, X, yc, zc - 0.85, X + 0.075, yc + 1.75, zc - 0.13);
    for (const z of [zc - 0.93, zc - 0.05]) M.caixa(LAV, X, yc - 0.1, z - 0.08, X + 0.12, yc + 1.83, z + 0.08);
    M.caixa(LAV, X, yc + 1.75, zc - 1.05, X + 0.13, yc + 1.93, zc + 0.07);
    const JAN = new THREE.MeshBasicMaterial({ color: 0xb09468 });
    M.caixa(JAN, X, yc + 1.05, zc + 0.36, X + 0.07, yc + 1.65, zc + 0.86);
    M.caixa(LAV, X, yc + 0.93, zc + 0.28, X + 0.14, yc + 1.05, zc + 0.94);
    M.caixa(LAV, X, yc + 1.05, zc + 0.58, X + 0.1, yc + 1.65, zc + 0.64);
    moldura(ROC, LAV, zT(4));
    degraus(menosCor(new THREE.MeshLambertMaterial({ map: strataTexture(7344, [96, 100, 98], { bands: 2, speck: 0.05 }) }), sat), 3, 7345);
    luzT(3, 0.2, 1.2, 2.2, 0x7ed0b4, 9);
    luzT(3, 0.6, 2.8, 2.4, 0x9cbcae, 9);
    M.larga(trechos[3]);
  }

  // ── 5 · O DESLIZAR: a rocha escura e polida, sem quina; o frio que corre nela em riscos compridos ──
  {
    const sat = 0.42;
    const POL = menosCor(polished(strataTexture(7351, [64, 58, 84], { bands: 4, speck: 0 }), 0xffffff, 60, 0x8a80a8), sat);
    const FRIO = menosCor(new THREE.MeshBasicMaterial({ color: 0xa8a0cc }), sat);
    const FRIO2 = menosCor(new THREE.MeshBasicMaterial({ color: 0x5c527c }), sat);
    const [x0, x1] = I.x;
    const tubo: P2[] = [[x0 + 0.05, -0.5], [x0 - 0.02, 0.15], [x0 - 0.35, 0.8], [x0 - 0.58, 1.7], [x0 - 0.5, 2.7], [x0 - 0.05, 3.7], [x0 + 0.85, 4.6], [CX, 5.0], [x1 - 0.85, 4.6], [x1 + 0.05, 3.7], [x1 + 0.5, 2.7], [x1 + 0.58, 1.7], [x1 + 0.35, 0.8], [x1 + 0.02, 0.15], [x1 - 0.05, -0.5]];
    M.poe(POL, varre(tubo, zT(4), zT(5), 0.8, { liso: true, amp: 0.35, seed: 51, fora: 0.4 }));
    // o reflexo: riscos que se afinam nas pontas, na altura em que a luz pega
    const risco = (mat: THREE.Material, x: number, h: number, u0: number, u1: number, e: number, s: number) => {
      const n = 14;
      const [p, ix]: number[][] = [[], []];
      for (let i = 0; i <= n; i++) {
        const z = zT(u0 + ((u1 - u0) * i) / n);
        const w = e * Math.sin((Math.PI * i) / n);
        const y = yI(z) + h + 0.1 * Math.sin(i * 0.8 + u0 * 9);
        p.push(x, y - w, z, x + s * w * 0.5, y + w, z);
        if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      q.setIndex([...ix, ...ix.map((_, i) => ix[i - (i % 3) + (2 - (i % 3))])]);
      M.poe(mat, q);
    };
    for (const [m, s, h, u0, u1, e] of [[FRIO, -1, 1.55, 4.08, 4.6, 0.035], [FRIO2, -1, 2.0, 4.2, 4.95, 0.06], [FRIO, 1, 1.75, 4.3, 4.92, 0.035], [FRIO2, 1, 1.2, 4.05, 4.7, 0.06], [FRIO2, -1, 0.95, 4.55, 4.98, 0.04], [FRIO2, 1, 2.6, 4.1, 4.5, 0.045]] as [THREE.Material, number, number, number, number, number][])
      risco(m, s < 0 ? x0 - 0.36 : x1 + 0.36, h, u0, u1, e, -s);
    // uma pedra pendurada, gota sem quina
    const zg = zT(4.46);
    const gota = new THREE.LatheGeometry([[0, -0.62], [0.24, -0.52], [0.42, -0.22], [0.44, 0.05], [0.3, 0.4], [0.1, 0.72], [0.03, 0.95], [0.03, 2.2]].map(([a, b]) => new THREE.Vector2(a, b)), 14).translate(CX + 0.9, yI(zg) + 3.25, zg);
    M.poe(POL, gota);
    moldura(POL, POL, zT(5));
    degraus(menosCor(polished(strataTexture(7352, [92, 86, 108], { bands: 2, speck: 0 }), 0xffffff, 50, 0x6a6280), sat), 4, 7353);
    luzT(4, 0.3, 1.4, 2.6, 0xa49cc8, 11);
    luzT(4, 0.75, 2.6, 2.6, 0x9a96b0, 11);
    M.larga(trechos[4]);
  }

  // ── 6 · O ATRAVESSAR: as folhas de pedra em pé, o branco entre elas, e uma que deixou de ser; e a meia volta, nas mesmas folhas, já sem luz entre elas ──
  const FOL = menosCor(new THREE.MeshLambertMaterial({ map: strataTexture(7361, [150, 150, 154], { bands: 2, veins: 1, vertical: true, speck: 0.01 }) }), 0.12);
  const FOL2 = menosCor(new THREE.MeshLambertMaterial({ map: strataTexture(7362, [118, 118, 123], { bands: 2, veins: 1, vertical: true, speck: 0.01 }) }), 0.1);
  {
    const BR = new THREE.MeshBasicMaterial({ color: 0xe8e5da });
    const NEG = new THREE.MeshBasicMaterial({ color: 0x08080a });
    const r = rng(7363);
    const [x0, x1] = I.x;
    const folha = (s: number, z0: number, z1: number, h: number, d: number, luz: boolean) => {
      const y = yI((z0 + z1) / 2);
      const [a, b] = s < 0 ? [x0 - 0.3 + d, x0 - 0.2 + d] : [x1 + 0.2 - d, x1 + 0.3 - d];
      M.caixa(r() < 0.5 ? FOL : FOL2, a, y - 1.1, z1 + 0.02, b, y + h, z0 - 0.02);
      if (luz) M.caixa(BR, s < 0 ? x0 - 0.33 : x1 + 0.3, y - 0.6, z1 - 0.035, s < 0 ? x0 - 0.3 : x1 + 0.33, y + h * (0.6 + 0.4 * r()), z1 + 0.035);
    };
    const [fa, fb] = [zT(5.5), zT(5.62)]; // (a que deixou de ser)
    for (const s of [-1, 1]) {
      for (let z = zT(5); z > zT(6) + 0.05; ) {
        let z1 = Math.max(zT(6), z - 0.42 - r() * 0.5);
        if (s > 0 && z > fa && z1 < fa) z1 = fa;
        if (s > 0 && z <= fa + 0.01 && z > fb) {
          z = fb;
          continue;
        }
        folha(s, z, z1, 4.6 + r() * 0.8, r() * 0.24, r() < 0.55);
        z = z1;
      }
      M.poe(NEG, varre([[s < 0 ? x0 - 0.34 : x1 + 0.34, -0.8], [s < 0 ? x0 - 0.34 : x1 + 0.34, 5.6]], zT(5), zT(6), 40, { liso: true }));
    }
    for (let z = zT(5); z > zT(6) + 0.05; ) {
      const z1 = Math.max(zT(6), z - 0.4 - r() * 0.6);
      const y = yI((z + z1) / 2) + 4.7 + r() * 0.4;
      M.caixa(r() < 0.5 ? FOL2 : FOL, x0 - 0.4, y, z1 + 0.02, x1 + 0.4, y + 0.8, z - 0.02);
      z = z1;
    }
    // (o contorno dela, em pontos)
    const pts: number[] = [];
    const ya = yI((fa + fb) / 2);
    const xp = x1 - 0.02;
    for (let h = 0; h < 4.7; h += 0.11) pts.push(xp, ya + h - 0.4, fa - 0.03, xp, ya + h - 0.4, fb + 0.03);
    for (let z = fb; z < fa; z += 0.11) pts.push(xp, ya + 4.25, z);
    const po = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: 0xd6d6da, size: 1.5, sizeAttenuation: false }));
    po.userData.noCollide = po.userData.noPlan = true;
    trechos[5].add(po);
    moldura(FOL2, FOL, zT(6) + 0.24);
    degraus(FOL, 5, 7364);
    luzT(5, 0.25, 1.2, 2.8, 0xeceae4, 11);
    luzT(5, 0.75, 2.8, 2.8, 0xdedee2, 11);
    // a MEIA VOLTA
    const [mx0, mz0, mx1, mz1] = S.meia;
    const muroF = (eixo: 'x' | 'z', c: number, a0: number, a1: number, n: number) => {
      for (let a = a0; a < a1 - 0.02; ) {
        const b = Math.min(a1, a + 0.7 + r() * 0.9);
        const d = r() * 0.16 - 0.3;
        const h = MEIO + S.teto - r() * 0.5;
        const [p, q] = n > 0 ? [c + d, c + d + 0.12] : [c - d - 0.12, c - d];
        if (eixo === 'x') M.caixa(r() < 0.5 ? FOL2 : FOL, p, MEIO - 0.4, a + 0.02, q, h, b - 0.02);
        else M.caixa(r() < 0.5 ? FOL2 : FOL, a + 0.02, MEIO - 0.4, p, b - 0.02, h, q);
        a = b;
      }
    };
    muroF('z', mz0, mx0, mx1, 1);
    muroF('x', mx0, mz0, mz1, 1);
    muroF('x', mx1, mz0, mz1, -1);
    muroF('z', mz1, W.x[1], I.x[0], -1);
    M.caixa(NEG, mx0 - 0.4, MEIO - 0.5, mz0 - 0.4, mx1 + 0.4, MEIO + 5.6, mz0 - 0.32);
    for (const x of [mx0 - 0.4, mx1 + 0.32]) M.caixa(NEG, x, MEIO - 0.5, mz0 - 0.4, x + 0.08, MEIO + 5.6, mz1);
    M.caixa(NEG, W.x[1], MEIO - 0.5, mz1 + 0.32, I.x[0], MEIO + 5.6, mz1 + 0.4);
    for (let x = mx0 - 0.4; x < mx1; x += 1.18) M.caixa(r() < 0.5 ? FOL2 : FOL, x + 0.015, MEIO + S.teto - 0.25 + r() * 0.2, mz0 - 0.4, x + 1.165, MEIO + S.teto + 0.4, mz1 + 0.5);
    for (let x = mx0 - 0.3; x < mx1 + 0.2; x += 1.17) for (let z = mz0 - 0.3 - (Math.round(x * 3) % 2) * 0.5; z < mz1; z += 1.25) M.caixa(r() < 0.4 ? FOL2 : FOL, x + 0.008, MEIO - 0.5, z + 0.008, x + 1.162, MEIO - r() * 0.008, Math.min(mz1, z + 1.242));
    // o arco por onde se volta
    for (let i = 0; i < 13; i++) {
      const a = (Math.PI * (i + 0.5)) / 13;
      M.poe(FOL, metros(new THREE.BoxGeometry(0.44, 0.5, 0.55).rotateZ(a).translate(CW + Math.cos(a) * (HW + 0.1), MEIO + 2.8 + Math.sin(a) * (HW + 0.1), mz1 + 0.1)));
    }
    for (const s of [-1, 1]) M.caixa(FOL, CW + s * (HW + 0.1) - 0.22, MEIO - 0.4, mz1 - 0.18, CW + s * (HW + 0.1) + 0.22, MEIO + 2.8, mz1 + 0.38);
    const em = kit.light(-1.2, MEIO + 3.2, (mz0 + mz1) / 2, 0xcfcfd4, 10);
    em.range = 9;
    em.shadow = false;
    M.larga(trechos[5]);
  }

  // ══ O QUE SAI DA PAREDE ══ (molduras, cintas, cristais, a rocha) barra o jogador e o dado pelo que sai: mede-se na própria pedra, em faixas ao longo da descida
  {
    const DZ = 0.4;
    const DH = 0.8;
    const NZ = Math.ceil(LI / DZ);
    const NH = 5;
    const sai = [0, 1].map(() => new Float32Array(NZ * NH)); // (quanto sai, em cada faixa e altura)
    const rente = [0, 1].map(() => new Float32Array(NZ)); // (o que mal sai do chão só pára o dado)
    const [a, b, c, q, ab, ac] = Array.from({ length: 6 }, () => new THREE.Vector3());
    const conta = (x: number, y: number, z: number) => {
      if (z > I.z0 || z < I.z1 || x < I.x[0] || x > I.x[1]) return;
      const h = y - yI(z);
      if (h < 0.09 || h >= NH * DH) return;
      const lado = x < CX ? 0 : 1;
      const w = lado ? I.x[1] - x : x - I.x[0];
      if (w > 1.7 || w < 0.03) return;
      const n = Math.min(NZ - 1, Math.floor((I.z0 - z) / DZ));
      if (h < 0.18) return void (w < 0.7 && (rente[lado][n] = Math.max(rente[lado][n], w)));
      const k = n * NH + Math.floor(h / DH);
      if (w > sai[lado][k]) sai[lado][k] = w;
    };
    for (const o of trechos)
      for (const m of o.children as THREE.Mesh[]) {
        if (!m.isMesh || m.userData.noCollide || !m.geometry?.attributes.position || !m.geometry.attributes.uv) continue;
        const p = m.geometry.attributes.position as THREE.BufferAttribute;
        const ix = m.geometry.index;
        const n = ix ? ix.count : p.count;
        for (let i = 0; i < n; i += 3) {
          const [i0, i1, i2] = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2];
          a.fromBufferAttribute(p, i0);
          b.fromBufferAttribute(p, i1);
          c.fromBufferAttribute(p, i2);
          if (Math.max(a.x, b.x, c.x) < I.x[0] + 0.03 || Math.min(a.x, b.x, c.x) > I.x[1] - 0.03) continue;
          const u = Math.min(40, Math.ceil(ab.subVectors(b, a).length() / 0.12));
          const v = Math.min(40, Math.ceil(ac.subVectors(c, a).length() / 0.12));
          for (let j = 0; j <= u; j++)
            for (let k = 0; k <= v; k++) {
              if (j / u + k / v > 1.0001) break;
              q.copy(a).addScaledVector(ab, j / u).addScaledVector(ac, k / v);
              conta(q.x, q.y, q.z);
            }
        }
      }
    // (faixas seguidas que saem quase o mesmo, numa caixa só, até 2,4 m de comprimento: a escada desce)
    const junta = (v: (k: number) => number, faz: (k0: number, k1: number, w: number) => void) => {
      let k0 = 0;
      let w = 0;
      for (let k = 0; k <= NZ; k++) {
        const x = k < NZ ? (v(k) > 0 ? Math.ceil(v(k) / 0.06 + 0.6) * 0.06 : 0) : -1;
        if (x === w && k - k0 < 6) continue;
        if (w > 0) faz(k0, k, w);
        k0 = k;
        w = x;
      }
    };
    for (const l of [0, 1]) {
      const S = sai[l];
      const X = (w: number) => (l ? [I.x[1] - w, I.x[1] + 0.3] : [I.x[0] - 0.3, I.x[0] + w]);
      const fogo = (k: number) => !l && Math.abs(I.z0 - (k + 0.5) * DZ - zT(0.26)) < 1.2; // (o braseiro já tem a cunha dele)
      junta((k) => fogo(k) ? 0 : Math.max(S[k * NH], S[k * NH + 1], S[k * NH + 2] > 0 ? Math.min(0.5, S[k * NH + 2]) : 0), (k0, k1, w) => {
        const [x0, x1] = X(Math.min(w, 0.75));
        const [z0, z1] = [I.z0 - k1 * DZ, I.z0 - k0 * DZ];
        rects.push([x0, z0, x1, z1, yI(z1) + 2.4, yI(z0) - 2.4]);
      });
      for (let h = 0; h < NH; h++)
        junta((k) => (h ? S[k * NH + h] : Math.max(S[k * NH], rente[l][k])), (k0, k1, w) => {
          const [x0, x1] = X(w);
          const [z0, z1] = [I.z0 - k1 * DZ, I.z0 - k0 * DZ];
          boxes.push({ min: V(x0, yI(z0) + h * DH, z0), max: V(x1, yI(z1) + (h + 1) * DH, z1) });
        });
    }
    // o patamar: as pilastras, a boca da ida, o muro da porta; e o arco da volta
    const poe = (x0: number, z0: number, x1: number, z1: number, y0 = 0, h = 3) => {
      rects.push([x0, z0, x1, z1, y0 + h, y0 - 3]);
      boxes.push({ min: V(x0, y0 - 0.5, z0), max: V(x1, y0 + 8.4, z1) });
    };
    for (const z of [-10.55, -7.1, -3.65]) poe(PX0 - 0.3, z - 0.24, PX0 + 0.16, z + 0.24);
    for (const x of [-4.2, -0.62]) poe(x - 0.24, PZ0 - 0.3, x + 0.24, PZ0 + 0.16);
    poe(I.x[0] - 0.36, PZ0 - 0.55, I.x[0] + 0.12, PZ0 + 0.12);
    poe(I.x[1] - 0.12, PZ0 - 0.56, I.x[1] + 0.3, PZ0);
    boxes.push({ min: V(1, 0, PZ1), max: V(PX1, S.alto, PZ1 + 0.5) }, { min: V(AX1, 0, PZ1), max: V(-1, S.alto, PZ1 + 0.5) }, { min: V(-1, 2.7, PZ1), max: V(1, 6, PZ1 + 0.5) }, { min: V(0.5, 0, PZ1 + 0.05), max: V(1, 2.7, PZ1 + 0.5) }, { min: V(-1, 0, PZ1 + 0.05), max: V(-0.5, 2.7, PZ1 + 0.5) });
    for (const s of [-1, 1]) {
      const x = CW + s * (HW + 0.1);
      rects.push([x - 0.22, S.meia[3] - 0.18, x + 0.22, S.meia[3] + 0.38, MEIO + 3, MEIO - 3]);
      boxes.push({ min: V(x - 0.22, MEIO - 0.4, S.meia[3] - 0.18), max: V(x + 0.22, MEIO + 3, S.meia[3] + 0.38) });
    }
  }

  // ══════════════════════════════ A VOLTA ══════════════════════════════
  const gV = grupo('volta');
  const GAL = galeria7(gV, { CW, HW, z0: W.z0, z1: W.z1, sai: S.sai, yW, SW, degraus: W.degraus, piso: S.piso, MEIO, FUNDO });
  const nas = GAL.nichos.map((n, i) => coisa7(kit, gV, n, C7_DESCIDA.coisas[i], i));
  for (const [u, f] of [[3, 11], [12, 13], [21, 12], [30, 11]]) {
    const z = W.z0 + u;
    const e = kit.light(CW, yW(z) + 3.3, z, 0xdfdfe4, f);
    e.range = 9;
    e.shadow = false;
  }
  const FAROL = V(CW, FUNDO + 2.7, lz);
  const farol = farol7();
  g.add(farol);

  // onde se pode pousar o dado (a mira testa isto, e não a pedra toda): o chão, simples e invisível
  {
    const N = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
    const tampa = (x0: number, x1: number, z0: number, y0: number, z1: number, y1: number) => {
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z0, x1, y1, z1, x0, y1, z1], 3));
      q.setIndex([0, 1, 2, 0, 2, 3]);
      q.computeVertexNormals();
      const m = new THREE.Mesh(q, N);
      m.userData.noCollide = m.userData.noPlan = true;
      g.add(m);
      kit.surfaces.push(m);
    };
    tampa(I.x[0], I.x[1], I.z0, 0.01, I.z1, MEIO + 0.01);
    tampa(W.x[0], W.x[1], W.z0, MEIO + 0.01, W.z1, FUNDO + 0.01);
    tampa(W.x[0], W.x[1], W.z1, FUNDO + 0.01, S.sai, FUNDO + 0.01);
    tampa(S.meia[0], S.meia[2], S.meia[1], MEIO + 0.01, S.meia[3], MEIO + 0.01);
    tampa(lx + lr, PX1, PZ0, 0.01, PZ1, 0.01);
    tampa(PX0, lx + lr, PZ0, 0.01, lz - lr, 0.01);
    tampa(I.x[0], I.x[1], I.z0, 0.01, PZ0, 0.01);
  }

  // quanto da volta já se desfez: até onde ele já andou (só cresce), devagar atrás dos pés
  let foi = 0;
  let G = ctx.flag('juiz7') ? 99 : 0;
  // ══ O QUE SE DESENHA ══ cada parte, só de onde se pode ver
  const onde = (x: number, z: number) => (z > I.z0 + 0.5 ? 'patamar' : z < I.z1 + 0.05 ? 'meia' : x > -1.6 ? 'ida' : 'volta');
  const mostra = () => {
    const p = ctx.player.pos;
    const q = ctx.here() ? onde(p.x, p.z) : p.z > -20 ? (ctx.feetY() < -30 ? 'volta' : 'patamar') : 'nada';
    const u = (I.z0 - p.z) / LT; // (em que trecho está)
    gP.visible = q === 'patamar' || (q === 'ida' && u < 3.6);
    trechos.forEach((o, k) => (o.visible = q === 'patamar' ? k < 4 : q === 'ida' ? Math.abs(k + 0.5 - u) < 4.6 : q === 'meia' ? k > 2 : q === 'volta' ? k === 5 && p.z < W.z0 + 26 : false));
    gV.visible = q === 'volta' || q === 'meia' || (q === 'ida' && u > 5.4);
    farol.visible = gV.visible && ctx.here();
    return q;
  };

  return {
    gP,
    BRASEIRO: braseiro,
    onde,
    yI,
    G: () => G,
    coisas: GAL.nichos.map((n, i) => ({ id: C7_DESCIDA.coisas[i], u: n.u, x: n.x, y: n.y, z: n.z })), // (o som: c7som.ts)
    soltaTudo: () => void ((foi = G = 99), nas.forEach((c) => c.ja())),
    update(dt: number, t: number) {
      const p = ctx.player.pos;
      braseiro.update(t);
      const q = mostra();
      if (trechos[2].visible) eco.update(t);
      if (ctx.here() && q === 'volta' && G < 98) foi = Math.max(foi, p.z - W.z0);
      if (G < 98) G += (foi - G) * Math.min(1, dt * 1.6);
      GAL.uG.value = G;
      if (gV.visible) for (const c of nas) c.update(dt, G);
      if (farol.visible) {
        perto7(farol, FAROL, p);
        farol.rotation.y = Math.PI;
      }
    },
  };
}
// uma textura de degradê vertical (o vazio nas frestas)
function grade(f: (v: number) => number[]) {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 32;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 32; y++) {
    g.fillStyle = `rgb(${f(1 - y / 31).map((v) => Math.round(255 * Math.min(1, v))).join(',')})`;
    g.fillRect(0, y, 2, 1);
  }
  return pxTex(c, false);
}

// ══ A GALERIA QUE SE DESFAZ ══ (docs/casa_frase.md, em escada e feita na placa) cada bloco: inteiro; a junta acorda, com um símbolo na face; solta-se, gira e escurece; fica só o símbolo, que
// voa para a luz. Por trás, as seis linhas dele. `uG` = até onde ele já andou (m); a frente do que se desfaz vem do fundo ao encontro dele
interface Gal {
  CW: number;
  HW: number;
  z0: number;
  z1: number;
  sai: number;
  yW(z: number): number;
  SW: number;
  degraus: number;
  piso(x: number, z: number): number;
  MEIO: number;
  FUNDO: number;
}
export interface Nicho7 {
  u: number; // a que distância do começo da volta
  lado: 1 | -1;
  x: number; // a face da parede
  y: number; // o chão dele
  z: number;
}
const NICHO = { w: 0.78, h: 2.25, d: 0.72 };
const LUGARES = [5, 9.2, 13.4, 17.6, 21.8, 26, 30.2, 34.4];
function texBloco(seed: number, base: number) {
  const [w, h] = [40, 20];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const im = g.createImageData(w, h);
  const r = rng(seed);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let k = 0.9 + r() * 0.1 + fbm(x * 0.16, y * 0.26, seed, 5, 2) * 0.12;
      if (y === 0 || x === 0) k *= 0.5;
      else if (y === h - 1 || x === w - 1) k *= 0.6;
      else if (y === 1 || x === 1) k *= 1.14;
      if (r() < 0.03) k *= 0.78;
      im.data.set([base * k, base * k, base * k * 1.02, 255], (y * w + x) * 4);
    }
  g.putImageData(im, 0, 0);
  return pxTex(c, false);
}
function galeria7(gV: THREE.Group, o: Gal) {
  const { CW, HW, yW } = o;
  const r = rng(7371);
  const L = o.z1 - o.z0;
  const SPR = 2.8;
  interface B {
    p: THREE.Vector3;
    n: THREE.Vector3; // para onde a face olha
    q: THREE.Quaternion;
    s: THREE.Vector3;
    ini: number; // a que `uG` começa a soltar-se
    tipo: 0 | 1 | 2; // parede, lavrada, degrau
  }
  const bs: B[] = [];
  const Q = (x: THREE.Vector3, y: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
  const inicio = (u: number, h: number, seg = 0) => 25 - u + (fbm(u * 0.5, h * 0.9, 3, 71, 2) - 0.5) * 9 - h * 0.7 + r() * 2.5 + seg;
  const nichos: Nicho7[] = LUGARES.map((u, i) => {
    const lado = (i % 2 ? 1 : -1) as 1 | -1;
    const z = o.z0 + u;
    return { u, lado, x: CW + lado * HW, y: o.piso(CW, z - NICHO.w * 0.4), z };
  });
  // as paredes: fiadas de nível, como quem constrói numa ladeira
  for (const s of [-1, 1] as const) {
    const n = V(-s, 0, 0);
    let y = o.FUNDO - 0.3;
    let fila = 0;
    while (y < o.MEIO + SPR) {
      const h = 0.38 + r() * 0.12;
      const ym = y + h / 2;
      // (onde esta fiada está entre o chão e o arranque da abóbada)
      const za = Math.max(o.z0, o.z0 + (o.MEIO - ym - 0.35) / o.SW);
      const zb = Math.min(o.z1, o.z0 + (o.MEIO + SPR + 0.25 - ym) / o.SW);
      let z = za - (fila % 2) * 0.35;
      while (z < zb) {
        const c = Math.min(zb - z, 0.62 + r() * 0.5);
        const zm = z + c / 2;
        if (c > 0.15 && !nichos.some((k) => k.lado === s && zm + c / 2 > k.z - NICHO.w && zm - c / 2 < k.z + NICHO.w && ym + h / 2 > k.y - 0.05 && ym - h / 2 < k.y + NICHO.h))
          bs.push({ p: V(CW + s * (HW + 0.2), ym, zm), n, q: Q(V(0, 0, s), V(0, 1, 0)), s: V(c - 0.02, h - 0.02, 0.4), ini: inicio(zm - o.z0, ym - yW(zm)), tipo: 0 });
        z += c;
      }
      y += h;
      fila++;
    }
  }
  // os nichos: o fundo, as ombreiras, a soleira e a verga, que ficam de pé até a coisa se dizer
  for (const k of nichos) {
    const s = k.lado;
    const n = V(-s, 0, 0);
    const X = (d: number) => k.x + s * d;
    const i0 = () => Math.min(k.u - 3, inicio(k.u, 1.2, 0.5));
    const i1 = () => k.u - 1.4 + r() * 0.8;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) bs.push({ p: V(X(NICHO.d + 0.06), k.y + (b + 0.5) * (NICHO.h / 4), k.z + (a - 0.5) * NICHO.w), n, q: Q(V(0, 0, s), V(0, 1, 0)), s: V(NICHO.w - 0.015, NICHO.h / 4 - 0.015, 0.12), ini: i0(), tipo: 0 });
    for (const a of [-1, 1]) for (let b = 0; b < 4; b++) bs.push({ p: V(X(NICHO.d / 2 - 0.03), k.y + (b + 0.5) * (NICHO.h / 4), k.z + a * (NICHO.w + 0.1)), n, q: Q(V(0, 0, s), V(0, 1, 0)), s: V(0.24, NICHO.h / 4 - 0.015, NICHO.d + 0.1), ini: i0(), tipo: 1 });
    for (const [h, e] of [[-0.12, 0.24], [NICHO.h + 0.14, 0.28]]) bs.push({ p: V(X(NICHO.d / 2 - 0.05), k.y + h, k.z), n, q: Q(V(0, 0, s), V(0, 1, 0)), s: V(2 * NICHO.w + 0.44, e, NICHO.d + 0.14), ini: h < 0 ? i1() : i0(), tipo: 1 });
  }
  // a abóbada: anéis de aduelas, cada um um degrau abaixo do anterior
  const NV = 9;
  const PA = 0.82;
  for (let z = o.z0 + 0.35, i = 0; z < o.z1; z += PA, i++) {
    const cost = i % 5 === 2;
    for (let j = 0; j < NV; j++) {
      const a = (Math.PI * (j + 0.5)) / NV;
      const R = HW + (cost ? 0.1 : 0.2);
      const n = V(Math.cos(a), -Math.sin(a), 0);
      bs.push({ p: V(CW - Math.cos(a) * R, yW(z) + SPR + Math.sin(a) * R, z + PA / 2), n, q: Q(V(Math.sin(a), Math.cos(a), 0), V(0, 0, -1)), s: V((Math.PI * (HW + 0.05)) / NV + (cost ? 0.02 : 0.05), PA - 0.025, 0.42), ini: inicio(z - o.z0, 3 + Math.sin(a) * 2, cost ? 2 : 0), tipo: cost ? 1 : 0 });
    }
  }
  // os degraus
  const pd = L / o.degraus;
  for (let i = 0; i < o.degraus; i++) {
    const z = o.z0 + pd * i;
    const y = o.MEIO + ((o.FUNDO - o.MEIO) * (i + 1)) / o.degraus;
    let x = CW - HW - 0.1;
    const nl = 3;
    for (let k = 0; k < nl; k++) {
      const x1 = k === nl - 1 ? CW + HW + 0.1 : x + ((2 * HW + 0.2) / nl) * (0.82 + r() * 0.36);
      bs.push({ p: V((x + x1) / 2, y - 0.2, z + pd / 2), n: V(0, 1, 0), q: Q(V(1, 0, 0), V(0, 0, -1)), s: V(x1 - x - 0.014, pd + 0.02, 0.4), ini: inicio(z - o.z0, 0, 2.4), tipo: 2 });
      x = x1;
    }
  }
  const uG = { value: 0 };
  // as contas do bloco que se solta (as mesmas para a pedra e para o símbolo)
  const CONTA = `
    attribute vec4 aB; attribute vec3 aN; uniform float uG;
    vec3 gira7(vec3 v, vec3 e, float a){ float c = cos(a), s = sin(a); return v * c + cross(e, v) * s + e * dot(e, v) * (1.0 - c); }
    float solto7(float k){ return smoothstep(0.25, 0.78, k); }`;
  const unit = new THREE.BoxGeometry(1, 1, 1);
  [texBloco(7372, 128), texBloco(7373, 152), texBloco(7374, 138)].forEach((tex, tipo) => {
    const l = bs.filter((b) => b.tipo === tipo);
    const geo = unit.clone();
    const [aB, aN] = [new Float32Array(l.length * 4), new Float32Array(l.length * 3)];
    const mat = new THREE.MeshLambertMaterial({ map: tex });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uG = uG;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\n${CONTA}\nvarying float vK7;`)
        .replace(
          '#include <project_vertex>',
          `float k7 = (uG - aB.x) / 4.0; float s7 = solto7(k7);
          vec4 p7 = instanceMatrix * vec4(transformed, 1.0);
          vec3 c7 = instanceMatrix[3].xyz;
          vec3 e7 = normalize(vec3(sin(aB.z * 40.0), cos(aB.z * 23.0), sin(aB.z * 71.0) + 0.01));
          p7.xyz = c7 + gira7(p7.xyz - c7, e7, s7 * aB.w) * (1.0 - 0.25 * s7) * (1.0 - smoothstep(0.74, 0.8, k7)) + aN * s7 * aB.y;
          p7.z += s7 * 0.5 * aB.z;
          vK7 = 1.0 - 0.35 * s7;
          vec4 mvPosition = modelViewMatrix * p7;
          gl_Position = projectionMatrix * mvPosition;`,
        );
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK7;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vK7;');
    };
    mat.customProgramCacheKey = () => 'galeria7';
    const im = new THREE.InstancedMesh(geo, mat, l.length);
    const M = new THREE.Matrix4();
    const c = new THREE.Color();
    l.forEach((b, i) => {
      im.setMatrixAt(i, M.compose(b.p, b.q, b.s));
      const k = 0.86 + r() * 0.24;
      im.setColorAt(i, c.setRGB(k, k, k));
      aB.set([b.ini, b.n.y > 0.5 ? -0.5 - r() * 0.5 : 0.25 + r() * 0.8, r(), (r() - 0.5) * 1.1], i * 4);
      aN.set([b.n.x, b.n.y, b.n.z], i * 3);
    });
    geo.setAttribute('aB', new THREE.InstancedBufferAttribute(aB, 4));
    geo.setAttribute('aN', new THREE.InstancedBufferAttribute(aN, 3));
    im.frustumCulled = false;
    im.userData.noCollide = im.userData.noPlan = im.userData.noShadow = true; // (quem barra são as caixas da sala, que ficam)
    gV.add(im);
  });
  // os símbolos: um por bloco, e nem todos
  {
    const at = glyphAtlas([...new Set(C7_LINHAS.slice(0, 6).flat())], { ink: CAL7, thick: 4 });
    const l = bs.filter((b) => (b.tipo === 2 ? r() < 0.35 : r() < 0.72));
    const q = new THREE.PlaneGeometry(1, 1);
    const N = l.length;
    const [aC, aB, aN, aU, aS] = [3, 4, 3, 4, 2].map((k) => new Float32Array(N * k));
    l.forEach((b, i) => {
      aC.set(b.p.toArray(), i * 3);
      // (a mesma saída do bloco não se sabe daqui; o símbolo tem a dele, sempre um pouco à frente da pedra)
      aB.set([b.ini, b.n.y > 0.5 ? 0.35 : 1.15 + r() * 0.3, r(), b.s.z / 2], i * 4);
      aN.set(b.n.toArray(), i * 3);
      aU.set(at.uv(Math.floor(r() * 999)), i * 4);
      aS.set([Math.min(0.42, Math.min(b.s.x, b.s.y) * 0.95), r()], i * 2);
    });
    for (const [n, a, k] of [['aC', aC, 3], ['aB', aB, 4], ['aN', aN, 3], ['aU', aU, 4], ['aS', aS, 2]] as [string, Float32Array, number][]) q.setAttribute(n, new THREE.InstancedBufferAttribute(a, k));
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTx: { value: at.tex }, uG, uT: fxClock, uDim: fxDim, uX: { value: CW }, uY: { value: new THREE.Vector4(o.z0, o.MEIO, o.SW, o.z1) } },
      vertexShader: `
        ${CONTA}
        attribute vec3 aC; attribute vec4 aU; attribute vec2 aS; uniform float uT; uniform float uX; uniform vec4 uY;
        varying vec2 vU; varying float vA; varying float vD;
        void main(){
          float k = (uG - aB.x) / 4.0;
          float s = solto7(k);
          float ar = max(0.0, k - 0.78);
          vec3 n = normalize(mix(aN, vec3(0.0, 0.25, -1.0), 0.75 * smoothstep(0.0, 0.5, ar)));
          vec3 up = abs(n.y) > 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
          vec3 rt = normalize(cross(up, n)); up = cross(n, rt);
          float ro = (aS.y - 0.5) * 0.7 * min(1.0, ar) + 0.0;
          vec2 q = vec2(position.x * cos(ro) - position.y * sin(ro), position.x * sin(ro) + position.y * cos(ro));
          vec3 c = aC + aN * (aB.w + 0.02 + s * aB.y);
          // para o meio da galeria, e pela escada abaixo, para a luz
          float z = c.z + ar * ar * 5.0;
          float chao = uY.y - uY.z * clamp(z - uY.x, 0.0, uY.w - uY.x);
          float e = min(0.62, ar * 0.45) * (0.6 + 0.6 * aB.z);
          c = vec3(mix(c.x, uX, e), mix(c.y - (uY.y - uY.z * clamp(c.z - uY.x, 0.0, uY.w - uY.x)), 1.9, e) + chao, z);
          c.y += sin(uT * 0.6 + aB.z * 30.0) * 0.05 * min(1.0, ar * 2.0);
          float vivo = smoothstep(0.02, 0.14, k) * (1.0 - smoothstep(1.7, 2.5, k + aB.z * 0.5));
          vec4 mv = modelViewMatrix * vec4(c, 1.0);
          vivo *= step(1.3, length(mv.xyz));
          mv = modelViewMatrix * vec4(c + (rt * q.x + up * q.y) * aS.x * vivo * (1.0 - 0.25 * s), 1.0);
          gl_Position = projectionMatrix * mv;
          vU = mix(aU.xy, aU.zw, uv);
          vA = 0.5 + 0.5 * smoothstep(0.6, 0.9, k);
          vD = -mv.z;
        }`,
      fragmentShader: `
        uniform sampler2D uTx; uniform float uDim; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
        varying vec2 vU; varying float vA; varying float vD;
        void main(){
          vec4 t = texture2D(uTx, vU);
          if (t.a < 0.35) discard;
          gl_FragColor = vec4(mix(t.rgb * vA * uDim, fogColor, smoothstep(fogNear, fogFar, vD)), 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide,
      fog: true,
    });
    const m = new THREE.InstancedMesh(q, mat, N);
    const I = new THREE.Matrix4();
    for (let i = 0; i < N; i++) m.setMatrixAt(i, I);
    m.frustumCulled = false;
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    gV.add(m);
  }
  // as linhas dele, por trás de tudo, da meia volta até a sala do Juiz
  {
    const F = new Faixas();
    const inc = V(0, -o.SW, 1).normalize();
    const len = Math.hypot(L, o.SW * L);
    const tras = 0.95; // (para lá dos nichos)
    const alto = SPR + HW + 0.5;
    const flat = o.sai + 0.02 - o.z1;
    for (let h = 0.1, i = 0; h < SPR + 0.7; h += 0.42, i++) {
      const x = HW + tras;
      F.poe(V(CW + x, o.MEIO + h, o.z0), inc, V(-1, 0, 0), len, 0.3, [1, 1], i * 0.37);
      F.poe(V(CW - x, o.FUNDO + h, o.z1), inc.clone().negate(), V(1, 0, 0), len, 0.3, [1, 1], i * 0.29);
    }
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * (i + 0.5)) / 10;
      const R = HW + 0.5;
      F.poe(V(CW - Math.cos(a) * R * 1.12, o.MEIO + SPR + 0.1 + Math.sin(a) * (alto - SPR), o.z0), inc, V(Math.cos(a), -Math.sin(a), 0), len, 0.3, [1, 1], i * 0.43);
    }
    // os degraus de escrita: ficam, e pisam-se
    for (let i = 0; i < o.degraus; i++) {
      const y = o.MEIO + ((o.FUNDO - o.MEIO) * (i + 1)) / o.degraus;
      F.poe(V(CW + HW, y - 0.02, o.z0 + pd * (i + 0.5)), V(-1, 0, 0), V(0, 1, 0), 2 * HW, 0.27, [1, 1], i * 0.17);
    }
    // o pé da escada, de nível
    for (let h = 0.22, i = 0; h < 5.4; h += 0.42, i++) {
      F.poe(V(CW + HW + 0.03, o.FUNDO + h, o.z1), V(0, 0, 1), V(-1, 0, 0), flat, 0.3, [1, 1], i * 0.37);
      F.poe(V(CW - HW - 0.03, o.FUNDO + h, o.z1 + flat), V(0, 0, -1), V(1, 0, 0), flat, 0.3, [1, 1], i * 0.29);
    }
    for (let x = -1.95; x < 2; x += 0.44) {
      F.poe(V(CW + x, o.FUNDO + 0.012, o.z1), V(0, 0, 1), V(0, 1, 0), flat, 0.3, [1, 1], x);
      F.poe(V(CW + x, o.FUNDO + 5.4, o.z1), V(0, 0, 1), V(0, -1, 0), flat, 0.3, [1, 1], x + 0.4);
    }
    gV.add(F.malha());
  }
  return { uG, nichos };
}

// ══ AS OITO COISAS ══ cada uma no nicho dela, à espera; quando ele chega perto, desfaz-se em pó de pedra, e no lugar fica a palavra que ela é, do mesmo tamanho, virada para quem desce
function coisa7(kit: Kit, gV: THREE.Group, n: Nicho7, id: string, i: number) {
  const o = new THREE.Group();
  o.position.set(n.x, n.y, n.z);
  o.rotation.y = (n.lado > 0 ? -Math.PI / 2 : Math.PI / 2) - n.lado * 0.32; // (z local: para dentro da galeria)
  const gs: THREE.BufferGeometry[] = [];
  const poe = (g0: THREE.BufferGeometry, cor: number, liso = false) => {
    let q = g0.index && !liso ? g0.toNonIndexed() : g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!liso) q.computeVertexNormals();
    const c = new THREE.Color(cor);
    const a = new Float32Array(q.attributes.position.count * 3);
    for (let k = 0; k < a.length; k += 3) a.set([c.r, c.g, c.b], k);
    q.setAttribute('color', new THREE.BufferAttribute(a, 3));
    gs.push(q);
  };
  const cx = (w: number, h: number, d: number, x: number, y: number, z: number, cor: number, rx = 0, rz = 0) => poe(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z), cor);
  const [PED, PED2, MAD, MAD2, FER] = [0xc2c2c8, 0x94949a, 0xa09488, 0x84796f, 0x6c6d76];
  const Z = -0.36; // (o meio do nicho)
  let yc = 1.15; // a altura da palavra
  let tam = 0.95;
  if (id === 'porta') {
    for (const s of [-1, 1]) cx(0.17, 1.95, 0.24, s * 0.6, 0.97, Z, PED);
    cx(1.4, 0.2, 0.28, 0, 2.03, Z, PED);
    for (let k = 0; k < 4; k++) cx(0.25, 1.9, 0.08, -0.39 + k * 0.26, 0.96, Z + 0.01 * (k % 2), k % 2 ? MAD : MAD2);
    for (const h of [0.45, 1.5]) cx(0.86, 0.1, 0.05, -0.08, h, Z + 0.07, FER);
    poe(new THREE.TorusGeometry(0.09, 0.022, 5, 12).translate(0.36, 0.95, Z + 0.09), FER);
  } else if (id === 'mesa') {
    yc = 1.05;
    cx(1.4, 0.09, 0.62, 0, 0.84, Z + 0.02, MAD);
    cx(1.2, 0.1, 0.5, 0, 0.75, Z + 0.02, MAD2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cx(0.1, 0.8, 0.1, a * 0.58, 0.4, Z + 0.02 + b * 0.22, MAD2);
    poe(new THREE.CylinderGeometry(0.17, 0.09, 0.1, 10).translate(0.3, 0.94, Z), PED);
    poe(new THREE.CylinderGeometry(0.065, 0.055, 0.17, 8).translate(-0.28, 0.97, Z + 0.06), PED2);
  } else if (id === 'livro') {
    yc = 1.3;
    cx(0.62, 0.14, 0.5, 0, 0.07, Z, PED2);
    poe(new THREE.CylinderGeometry(0.11, 0.17, 0.9, 8).translate(0, 0.55, Z), PED);
    cx(0.86, 0.07, 0.6, 0, 1.06, Z, PED, 0.5);
    for (const s of [-1, 1]) {
      poe(new THREE.BoxGeometry(0.4, 0.045, 0.5).rotateZ(s * 0.12).translate(s * 0.2, 0.05, 0).rotateX(0.5).translate(0, 1.1, Z), 0x8a7462);
      poe(new THREE.BoxGeometry(0.36, 0.05, 0.45).rotateZ(s * 0.16).translate(s * 0.185, 0.1, 0).rotateX(0.5).translate(0, 1.1, Z), 0xe2ddcf);
      for (let k = 0; k < 4; k++) poe(new THREE.BoxGeometry(0.25, 0.01, 0.022).rotateZ(s * 0.16).translate(s * 0.19, 0.13, -0.14 + k * 0.09).rotateX(0.5).translate(0, 1.1, Z), 0x5a5550);
    }
  } else if (id === 'sino') {
    yc = 1.35;
    cx(1.5, 0.15, 0.17, 0, 2.08, Z, MAD);
    cx(0.07, 0.22, 0.07, 0, 1.92, Z, FER);
    poe(new THREE.LatheGeometry([[0, 0.72], [0.12, 0.7], [0.19, 0.6], [0.23, 0.34], [0.29, 0.12], [0.39, 0], [0.36, -0.03], [0.3, 0.02], [0.2, 0.3], [0, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 14).translate(0, 1.12, Z), 0x8c8674, true);
    poe(new THREE.TorusGeometry(0.31, 0.022, 5, 14).rotateX(Math.PI / 2).translate(0, 1.27, Z), 0x6a6456);
    poe(new THREE.SphereGeometry(0.075, 8, 6).translate(0, 1.04, Z), FER);
    cx(0.03, 0.3, 0.03, 0, 1.2, Z, FER);
  } else if (id === 'placa') {
    // (a placa do chão, encostada, para se ver por cima)
    yc = 0.95;
    cx(1.3, 0.16, 0.6, 0, 0.08, Z, PED2);
    cx(1.16, 0.16, 1.1, 0, 0.68, Z - 0.04, PED2, 1.12);
    cx(0.92, 0.1, 0.86, 0, 0.74, Z + 0.08, PED, 1.12);
  } else if (id === 'pedra') {
    yc = 0.95;
    tam = 0.9;
    cx(1.2, 0.18, 0.62, 0, 0.09, Z, PED2);
    poe(new THREE.DodecahedronGeometry(0.5).rotateZ(0.35).rotateY(0.5).scale(1.12, 0.86, 0.72).translate(0, 0.6, Z), PED);
    poe(new THREE.IcosahedronGeometry(0.17, 0).scale(1.2, 0.8, 1).translate(0.46, 0.28, Z + 0.16), PED2);
  } else if (id === 'prender') {
    // (a corrente com a argola: chumbada no alto, caída, e a argola aberta no fim)
    yc = 1.2;
    tam = 1.35;
    cx(0.34, 0.34, 0.09, 0, 1.92, Z - 0.26, FER);
    poe(new THREE.TorusGeometry(0.12, 0.032, 6, 12).translate(0, 1.82, Z - 0.17), 0x74757e);
    for (let k = 0; k < 7; k++) poe(new THREE.TorusGeometry(0.085, 0.028, 5, 10).scale(0.72, 1.2, 1).rotateY(k % 2 ? 0.25 : Math.PI / 2 + 0.25).translate(Math.sin(k * 0.5) * 0.03, 1.62 - k * 0.155, Z - 0.14 + k * 0.01), k % 2 ? 0x74757e : 0x62636b);
    poe(new THREE.TorusGeometry(0.23, 0.045, 7, 18, Math.PI * 1.72).rotateZ(-Math.PI * 0.36).translate(0.02, 0.42, Z - 0.05), 0x80818a);
    cx(0.1, 0.14, 0.12, 0.1, 0.22, Z - 0.05, FER, 0, 0.5);
  } else {
    // (a lei: a pedra de topo redondo da Balança, com linhas gastas que não se leem)
    yc = 1.1;
    tam = 1.05;
    const s = new THREE.Shape();
    s.moveTo(-0.46, 0);
    s.lineTo(0.46, 0);
    s.lineTo(0.46, 1.32);
    s.absarc(0, 1.32, 0.46, 0, Math.PI, false);
    s.closePath();
    cx(1.24, 0.2, 0.6, 0, 0.1, Z, PED2);
    poe(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 12 }).translate(0, 0.2, Z - 0.08), PED);
    for (let k = 0; k < 6; k++) cx(0.62 - (k % 3) * 0.09, 0.035, 0.02, (k % 2) * 0.03, 1.5 - k * 0.19, Z + 0.115, 0x5c5c62);
  }
  const geo = mergeGeometries(gs)!;
  const uK = { value: 0 };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x36363a });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uK = uK;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vC7;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC7 = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vC7; uniform float uK;\nfloat hh7(vec3 p){ return fract(sin(dot(p, vec3(41.3, 289.1, 97.7))) * 43758.5); }')
      .replace(
        '#include <map_fragment>',
        `float g7 = hh7(floor(vC7 * 34.0) + 0.5);
        float d7 = 0.55 * hh7(floor(vC7 * 15.0) + 0.5) + 0.45 * clamp(1.0 - vC7.y / 2.2, 0.0, 1.0);
        if (d7 < uK * 1.05 - 0.02) discard;
        diffuseColor.rgb *= 0.86 + 0.22 * g7;`,
      )
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(0.9, 0.88, 0.8), step(0.001, uK) * (1.0 - smoothstep(0.0, 0.12, d7 - uK * 1.05 + 0.02)));\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'coisa7';
  const m = new THREE.Mesh(geo, mat);
  m.userData.noCollide = m.userData.noPlan = true; // (dentro do nicho, para lá da parede: ninguém lhe toca)
  o.add(m);
  gV.add(o);
  // a palavra: no mesmo lugar, virada um pouco para quem vem de cima
  const nn = V(-n.lado, 0, -0.62).normalize();
  const ins: Inscription = makeInscription(gV, { words: [id], x: n.x + n.lado * 0.3, y: n.y + yc, z: n.z, nx: nn.x, nz: nn.z, size: tam, age: 0.08, seed: 7380 + i, hidden: true, chalk: true, longe: 3 }, []);
  ins.chalk = true;
  kit.inscriptions.push(ins);
  for (const p of ins.panels) {
    p.mesh.userData.noCollide = p.mesh.userData.noPlan = true;
    p.mat.color.setScalar(1.25); // (a palavra dele, no meio das outras: a mais clara do lugar)
    p.mat.emissive.setHex(0xb8b4a8);
  }
  let k = 0;
  const poeK = () => {
    uK.value = k;
    m.visible = k < 0.999;
    ins.setReveal(0, ss(k, 0.35, 0.9));
    ins.hidden = k < 0.9;
  };
  poeK();
  return {
    id,
    ja: () => void ((k = 1), poeK()),
    update(dt: number, G: number) {
      if (k >= 1 || G < n.u - 2.3) return;
      k = Math.min(1, k + dt / 1.2);
      poeK();
    },
  };
}
