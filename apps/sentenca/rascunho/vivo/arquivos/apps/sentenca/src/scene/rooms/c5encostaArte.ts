// A ARTE DE «SOFÁ» (cap. 5, s10, chave «Encosta»; docs/cap5/arte.md; docs/cap5/textos.md §13.1). As colisões e as medidas ficam em c5encosta.ts; a cena, em
// sofaCena.ts; aqui, só o que se vê. É o lugar mais quente do capítulo, e o único em que o fogo aquece a pedra de verdade.
//  · A LUZ: um fogo de chão, baixo, na frente da ponta sul do sofá. Perto dele a pedra é terracota; longe, volta ao violeta (conta no material, «quente»).
//    Ele ilumina o sofá inteiro, de lado: nada mais claro sobre a fila do que sobre o resto.
//  · O SOFÁ: uma folha só de pedra, cavada no corpo de quem se encostou: dez lugares, nenhum igual ao outro.
//  · A LAJE DELE: escura, sem beira talhada, com o giz velho das frases que a manga já apagou. É o fundo escuro que faz a letra dele se ler.
//  · O TETO desce em curva até quase a altura das casas: a sala é grande, mas o canto do sofá é baixo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { noise3, rng, rockGeo } from '../fundo';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { FLAME_H, FLAME_W } from '../textures';
import { chao5, pisoCom, rocha5, type Luz5, type Telas5 } from './c5arte';
import type { Box, Rect } from '../types';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const f1 = (v: number) => v.toFixed(3);
const ss = THREE.MathUtils.smoothstep;
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
type Caixa = { X0: number; X1: number; Z0: number; Z1: number };
const QUENTE = V(7.4, 0.9, -7.7); // o meio do que ele aquece: o sofá inteiro
export const FOGO10 = { x: 4.7, z: -5.0, r: 0.72 }; // o fogo de chão

// a pedra guarda o quente do fogo perto dele (o resto do capítulo o devolve ao violeta: `frio5`)
function quente<M extends THREE.Material>(m: M, chave: string): M {
  const [antes, k] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      /outgoingLight = frio5\(outgoingLight, [\d.]+\);/,
      `{
        float q10 = 1.0 - smoothstep(2.6, 7.6, length((vP5 - vec3(${f1(QUENTE.x)}, ${f1(QUENTE.y)}, ${f1(QUENTE.z)})) * vec3(1.0, 1.25, 0.95)));
        float l10 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        outgoingLight = mix(frio5(outgoingLight, 1.0), l10 * vec3(1.42, 0.88, 0.74), q10 * 0.92) * min(1.25, 0.36 / max(l10, 0.001));
      }`,
    );
  };
  m.customProgramCacheKey = () => `quente|${chave}|${k}`;
  return m;
}
export const rocha10 = (U: Luz5, o: { claro?: number; sulcos?: number; cor?: boolean } = {}) => {
  const m = quente(rocha5(U, { claro: o.claro ?? 1, sulcos: o.sulcos ?? 0.6, brilho: 0.5 }), o.cor ? 'cor' : '');
  if (o.cor) m.vertexColors = true;
  return m;
};

// ══ O CHÃO ══ pedra gasta de quem atravessa: da escada à saída, e um ramo largo que se abre até o sofá
const pinta10 = (sofa: { x0: number; z0: number; z1: number }) => ({ g, mg, px, pz, m, r }: Telas5) => {
  const traco = (G: CanvasRenderingContext2D, pts: [number, number][], larg: number, cor: string) => {
    G.strokeStyle = cor;
    G.lineWidth = larg * m;
    G.lineCap = G.lineJoin = 'round';
    G.beginPath();
    pts.forEach(([x, z], i) => (i ? G.lineTo(px(x), pz(z)) : G.moveTo(px(x), pz(z))));
    G.stroke();
  };
  const passa: [number, number][] = [[-6.2, -7], [-4.4, -7.3], [-1.5, -9], [1.6, -11.6], [4.6, -14.2], [7, -15.7], [9.5, -16]];
  const senta: [number, number][] = [[-4.4, -7.3], [-1, -7.7], [2.5, -8.3], [6.6, -8.8]];
  g.fillStyle = 'rgba(136,126,160,0.24)';
  g.fillRect(0, 0, 9999, 9999);
  for (let k = 0; k < 7; k++) {
    traco(g, passa, 2.1 - k * 0.24, 'rgba(142,130,164,0.055)');
    traco(g, senta, 2.5 - k * 0.3, 'rgba(142,130,164,0.05)');
    traco(mg, passa, 1.8 - k * 0.24, 'rgba(255,255,255,0.05)');
  }
  // os pés de quem se sentou: uma faixa funda, comprida como o sofá, e dentro dela os lugares de cada um
  const [a, b] = [sofa.z0 + 0.3, sofa.z1 - 0.3];
  for (let k = 0; k < 6; k++) traco(g, [[sofa.x0 - 0.42, a], [sofa.x0 - 0.42, b]], 0.86 - k * 0.12, 'rgba(156,142,172,0.08)');
  for (const [z, w] of LUGARES)
    for (const d of [-0.13, 0.13]) {
      g.fillStyle = 'rgba(24,20,32,0.18)';
      g.beginPath();
      g.ellipse(px(sofa.x0 - 0.4), pz(z + d * (w / 0.6)) - 1, 0.2 * m, 0.085 * m, 0, 0, 7);
      g.fill();
      g.fillStyle = 'rgba(178,164,188,0.2)';
      g.beginPath();
      g.ellipse(px(sofa.x0 - 0.39), pz(z + d * (w / 0.6)) + 1, 0.17 * m, 0.065 * m, 0, 0, 7);
      g.fill();
    }
  // a cinza em volta do fogo
  for (let k = 0; k < 420; k++) {
    const [q, d] = [r() * 6.283, FOGO10.r * (0.7 + r() * r() * 0.95)];
    g.fillStyle = r() < 0.6 ? 'rgba(16,13,20,0.4)' : 'rgba(170,158,168,0.22)';
    g.fillRect(px(FOGO10.x + Math.cos(q) * d), pz(FOGO10.z + Math.sin(q) * d), 1 + r() * 3, 1 + r() * 2);
  }
};

// ══ O SOFÁ ══ cada lugar: [o meio (z), a largura, a fundura, a altura das costas (1 = até em cima)]. Um deles é de criança
const LUGARES: [number, number, number, number][] = [
  [-11.36, 0.58, 0.8, 0.9],
  [-10.72, 0.66, 1, 1],
  [-10.05, 0.62, 0.75, 0.85],
  [-9.5, 0.4, 0.7, 0.35],
  [-8.96, 0.62, 1, 0.95],
  [-8.27, 0.74, 0.95, 1],
  [-7.6, 0.56, 0.8, 0.9],
  [-6.96, 0.68, 1, 1],
  [-6.32, 0.56, 0.7, 0.8],
  [-5.64, 0.7, 1, 1],
];
function sofaGeo(S: { x0: number; z0: number; z1: number; y: number; encosto: number }, X1: number) {
  const n = 132;
  const pos: number[] = [];
  const cor: number[] = [];
  const idx: number[] = [];
  let P = 0;
  for (let i = 0; i <= n; i++) {
    const z = S.z0 + ((S.z1 - S.z0) * i) / n;
    let [o, alto] = [0, 0];
    for (const [c, w, f, h] of LUGARES) {
      const d = Math.abs(z - c) / (w / 2);
      if (d >= 1.12) continue;
      const k = f * (1 - ss(d, 0.45, 1.12));
      if (k > o) [o, alto] = [k, h];
    }
    const t = 0.012 * noise3(z * 2.2, 0, 3, 71); // (a mão da pedra: nada é reto)
    const oa = o * alto;
    // o perfil, do chão à parede: x, y, claro
    const pf: [number, number, number][] = [
      [S.x0 + 0.1, 0, 0.42],
      [S.x0 + 0.07, 0.16, 0.6],
      [S.x0 + 0.03 + 0.03 * o, S.y - 0.14, 0.82 + 0.1 * o],
      [S.x0 + 0.015 + 0.05 * o, S.y - 0.045, 1.05 + 0.25 * o],
      [S.x0 + 0.06 + 0.05 * o, S.y - 0.006 * o, 1.2 + 0.35 * o],
      [S.x0 + 0.2, S.y - 0.02 * o, 0.92 + 0.42 * o],
      [S.x0 + 0.36, S.y - 0.022 * o, 0.8 + 0.42 * o],
      [X1 - 0.17 + 0.03 * o, S.y + 0.004, 0.45],
      [X1 - 0.165 + 0.06 * o, S.y + 0.1, 0.55 + 0.4 * o],
      [X1 - 0.16 + 0.095 * oa, S.y + 0.3, 0.6 + 0.55 * oa],
      [X1 - 0.15 + 0.095 * oa, S.encosto - 0.16 - 0.03 * oa, 0.68 + 0.42 * oa],
      [X1 - 0.12 + 0.07 * oa, S.encosto - 0.03 - 0.075 * oa, 0.95 + 0.3 * oa],
      [X1 - 0.06 + 0.02 * oa, S.encosto - 0.06 * oa, 0.95 + 0.3 * oa],
      [X1 + 0.02, S.encosto - 0.045 * oa, 0.6],
    ];
    P = pf.length;
    pf.forEach(([x, y, k], j) => {
      const q = j > 0 && j < P - 1 ? t : 0;
      pos.push(x + q, y - (j > 9 ? q : 0), z);
      cor.push(k * 1.03, k, k * 0.98);
      if (i < n && j < P - 1) {
        const a = i * P + j;
        idx.push(a, a + 1, a + P, a + 1, a + P + 1, a + P);
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a frente olha para -x: se a volta saiu ao contrário, vira)
  if (g.attributes.normal.getX(3) > 0) {
    g.setIndex(idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]]));
    g.computeVertexNormals();
  }
  return g;
}

// ══ A LAJE DELE ══ escura e lisa, de beira gasta; por baixo de tudo, o giz que a manga espalhou
function lajeTex(w: number, h: number) {
  const PX = 64;
  const c = document.createElement('canvas');
  c.width = Math.round(w * PX);
  c.height = Math.round(h * PX);
  const g = c.getContext('2d')!;
  const r = rng(1013);
  g.fillStyle = '#221d30';
  g.fillRect(0, 0, c.width, c.height);
  for (let k = 0; k < 500; k++) {
    g.fillStyle = r() < 0.6 ? 'rgba(10,8,16,0.35)' : 'rgba(120,110,150,0.08)';
    g.fillRect(r() * c.width, r() * c.height, 1 + r() * 3, 1);
  }
  // (as passadas da manga: arcos deitados, cada um de muitos fios; fracos, para não se lerem como letra)
  for (let k = 0; k < 9; k++) {
    const [x, y, R, a] = [c.width * (0.12 + 0.76 * r()), c.height * (0.25 + 0.6 * r()), 14 + r() * 26, r() * 0.8 - 0.4];
    for (let q = 0; q < 12; q++) {
      g.strokeStyle = `rgba(190,186,206,${0.02 + 0.045 * r()})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, y + q * 0.9, R, R * 0.3, a, 3.4 + r() * 0.4, 5.9 + r() * 0.4);
      g.stroke();
    }
  }
  // (a beira: comida, sem linha reta que pareça moldura)
  const im = g.getImageData(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const [a, b] = [Math.abs(x + 0.5 - c.width / 2) - c.width / 2 + 9, Math.abs(y + 0.5 - c.height / 2) - c.height / 2 + 9];
      const d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0);
      if (d > 8.8 - 1.5 * (0.5 + 0.5 * noise3(x * 0.06, y * 0.06, 5, 8))) im.data[(y * c.width + x) * 4 + 3] = 0;
    }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Medidas10 {
  caixa: Caixa;
  sofa: { x0: number; z0: number; z1: number; y: number; encosto: number };
  dele: { z0: number; z1: number; y0: number; y1: number };
}
export function arteEncosta(kit: Kit, U: Luz5, M: Medidas10, boxes: Box[], rects: Rect[]) {
  const { X1 } = M.caixa;
  const S = M.sofa;
  const poe = (g: THREE.BufferGeometry, mat: THREE.Material, sombra = false) => {
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.castShadow = sombra;
    m.userData.noShadow = !sombra;
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
    return m;
  };
  kit.add(pisoCom(M.caixa, [], quente(chao5(U, M.caixa, { paradas: [], faixas: [], larg: 1, seed: 5101, pinta: pinta10(S) }), 'chao')));

  // ── O SOFÁ ── (as caixas dele são as da sala)
  const PEDRA = rocha10(U, { claro: 1.35, sulcos: 0, cor: true });
  {
    const gs = [sofaGeo(S, X1)];
    for (const z of [S.z0 - 0.28, S.z1]) {
      const b = new RoundedBoxGeometry(X1 - S.x0 + 0.1, S.y + 0.24, 0.28, 3, 0.085).translate((S.x0 - 0.04 + X1 + 0.06) / 2, (S.y + 0.24) / 2, z + 0.14);
      const p = b.attributes.position;
      b.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => Array(3).fill(0.5 + 0.9 * ss(p.getY(i), 0, S.y + 0.24))).flat(), 3));
      b.deleteAttribute('uv');
      gs.push(b);
    }
    const g = mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q)))!;
    const m = poe(g, PEDRA, true);
    kit.surfaces.push(m); // (é pedra da sala, como antes)
  }

  // ── A LAJE DELE ──
  {
    const [w, h] = [M.dele.z1 - M.dele.z0, M.dele.y1 - M.dele.y0];
    // (fica fria mesmo ao lado do fogo: é o contraste com o giz)
    const mat = new THREE.MeshLambertMaterial({ map: lajeTex(w, h), alphaTest: 0.5 });
    mat.onBeforeCompile = (sh: Sh) => void (sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.06) * vec3(0.92, 0.88, 1.5);\n#include <opaque_fragment>'));
    mat.customProgramCacheKey = () => 'laje10';
    const m = poe(new THREE.PlaneGeometry(w, h).rotateY(-Math.PI / 2), mat);
    m.position.set(X1 - 0.03, (M.dele.y0 + M.dele.y1) / 2, (M.dele.z0 + M.dele.z1) / 2);
  }

  // ── O FOGO DE CHÃO ──
  const { x: fx, z: fz, r: fr } = FOGO10;
  const r = rng(777);
  {
    const gs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + r() * 0.12;
      const [w, h, d] = [0.3 + r() * 0.12, 0.2 + r() * 0.1, 0.24 + r() * 0.08];
      gs.push(rockGeo(w, h, d, { seed: 60 + i, amp: 0.07, freq: 3, seg: 3 }).rotateY(-a + Math.PI / 2 + r() * 0.3).translate(fx + Math.cos(a) * (fr - 0.14), h * 0.42, fz + Math.sin(a) * (fr - 0.14)));
    }
    const g = mergeGeometries(gs)!;
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
    poe(g, PEDRA, true);
    boxes.push({ min: V(fx - fr * 0.92, 0, fz - fr * 0.92), max: V(fx + fr * 0.92, 0.26, fz + fr * 0.92) });
    rects.push([fx - fr * 0.92, fz - fr * 0.92, fx + fr * 0.92, fz + fr * 0.92]);
    // a lenha, quase toda gasta
    const lenha = [[0.2, 0.62, 0.35], [1.35, 0.56, -0.3], [2.5, 0.5, 0.28]].map(([a, l, i]) => new THREE.CylinderGeometry(0.055, 0.065, l, 6).rotateZ(Math.PI / 2 + i).rotateY(a).translate(fx, 0.15, fz));
    poe(mergeGeometries(lenha)!, new THREE.MeshLambertMaterial({ color: 0x2a1d1a, emissive: 0x2a0b04 }));
  }
  const brasa = new THREE.MeshBasicMaterial({ color: 0xc8481c });
  poe(mergeGeometries(Array.from({ length: 11 }, () => new THREE.DodecahedronGeometry(0.035 + r() * 0.03).translate(fx + (r() - 0.5) * 0.56, 0.05 + r() * 0.05, fz + (r() - 0.5) * 0.56)))!, brasa);
  const chamas = [[0, 0, 0.52], [-0.17, 0.11, 0.36], [0.16, -0.09, 0.32]].map(([dx, dz, w], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[i], fog: false, alphaTest: 0.5, depthWrite: false }));
    s.center.set(0.5, 0);
    s.scale.set(w, (w * FLAME_H) / FLAME_W, 1);
    s.position.set(fx + dx, 0.1, fz + dz);
    kit.group.add(s);
    return { s, w };
  });
  const brilho = kit.flameGlow(fx, 0.5, fz, 2.2);
  const poca = kit.lightPool(fx, fz, 2.3);
  const FORCA = 84;
  const luz = kit.light(fx + 0.1, 1.05, fz - 0.1, 0xffc496, FORCA);
  luz.shadow = true;
  // as fagulhas
  const NF = 7;
  const fag = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(NF * 3), 3)), new THREE.PointsMaterial({ color: 0xffb02e, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
  fag.frustumCulled = false;
  kit.group.add(fag);

  // ── QUEM PASSOU ── duas cuias no chão, do lado do sofá, e uma manta no braço do norte
  {
    const cuia = [[5.72, -5.62], [5.66, -5.1]].map(([x, z]) => new THREE.LatheGeometry([[0.001, 0.012], [0.05, 0.015], [0.088, 0.07], [0.095, 0.12], [0.08, 0.115], [0.05, 0.04], [0.001, 0.035]].map(([a, b]) => new THREE.Vector2(a, b)), 9).translate(x, 0, z));
    poe(mergeGeometries(cuia)!, new THREE.MeshLambertMaterial({ color: 0xa87856, emissive: 0x1c0f0a, side: THREE.DoubleSide }));
    const c = document.createElement('canvas');
    [c.width, c.height] = [32, 64];
    const g = c.getContext('2d')!;
    for (let y = 0; y < 64; y++) {
      const q = y % 16;
      g.fillStyle = y < 3 || y > 60 ? '#b07a5a' : q === 5 || q === 6 ? '#d8a070' : q === 9 ? '#4a3440' : '#8a5440';
      g.fillRect(0, y, 32, 1);
      for (let x = 0; x < 32; x += 2) if ((x + y) % 4 === 0) (g.fillStyle = 'rgba(30,16,14,0.25)'), g.fillRect(x, y, 1, 1);
    }
    const tx = new THREE.CanvasTexture(c);
    tx.magFilter = tx.minFilter = THREE.NearestFilter;
    tx.generateMipmaps = false;
    tx.colorSpace = THREE.SRGBColorSpace;
    // (por cima do braço: do assento, sobe, atravessa e cai até perto do chão)
    const [zi, ze, alto] = [S.z0 + 0.02, S.z0 - 0.3, S.y + 0.255];
    const linha: [number, number][] = [[S.z0 + 0.16, S.y + 0.02], [zi + 0.03, S.y + 0.03], [zi, S.y + 0.12], [zi - 0.02, alto - 0.03], [zi - 0.09, alto], [ze + 0.09, alto], [ze + 0.01, alto - 0.03], [ze - 0.015, S.y], [ze - 0.03, 0.2]];
    const [nx, pos, uv, idx] = [8, [] as number[], [] as number[], [] as number[]];
    linha.forEach(([z, y], j) => {
      for (let i = 0; i <= nx; i++) {
        const u = i / nx;
        const solta = j > 6 ? 0.025 * Math.sin(u * 13 + 1) * (j - 6) * 0.6 : 0;
        pos.push(S.x0 + 0.05 + u * 0.44 + 0.012 * j * (u - 0.4), y - (j === linha.length - 1 ? 0.05 * Math.sin(u * 3 + 0.6) : 0), z - Math.abs(solta) - 0.004);
        uv.push(u, j / (linha.length - 1));
        if (i < nx && j < linha.length - 1) {
          const a = j * (nx + 1) + i;
          idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
        }
      }
    });
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    q.setIndex(idx);
    q.computeVertexNormals();
    poe(q, new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide, emissive: 0x140a08 }));
  }

  return {
    anda(t: number) {
      const k = 1 + 0.06 * Math.sin(t * 4.7) + 0.035 * Math.sin(t * 11.9 + 1) + 0.03 * Math.sin(t * 1.3);
      luz.intensity = FORCA * k;
      luz.jit.set(Math.sin(t * 5.3) * 0.03, Math.sin(t * 7.9) * 0.02, Math.cos(t * 4.4) * 0.03);
      chamas.forEach(({ s, w }, i) => {
        s.material.map = kit.frame(t * 8 + i * 4, true);
        s.scale.y = ((w * FLAME_H) / FLAME_W) * (0.9 + 0.12 * Math.sin(t * (6 + i * 1.7) + i * 2));
      });
      brilho.material.opacity = 0.24 * k * fxDim.value;
      poca.opacity = 0.2 * k * fxDim.value;
      brasa.color.setRGB(0.6 * k, 0.09 * k * k, 0.015);
      const a = fag.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < NF; i++) {
        const f = (t * 0.32 + i / NF) % 1;
        a.setXYZ(i, fx + Math.sin(i * 2.4 + t * 0.9) * 0.16 * (0.4 + f), 0.35 + f * 1.7, fz + Math.cos(i * 3.1 + t * 0.7) * 0.16 * (0.4 + f));
      }
      a.needsUpdate = true;
    },
  };
}
