// A CASA DE PONTOS do capítulo 4 (a mesma do Arrepio, cap. 3, e das paredes da família, s10): a laje lisa com as nove covinhas da grade 3 × 3 e o
// quadrado da moldura riscado de leve, no encaixe lavrado. Aqui para a s11 «Portas Iguais», em que ela tem ainda uma PALAVRA TALHADA (uma inscrição
// na mesma grade: a Troca a leva; o giz fica). Quem lê (os ecos) lê só os pontos: `lerCasa` devolve os do giz do jogador.
import * as THREE from 'three';
import { lambert, type Kit } from '../kit';
import type { Batch } from '../peso';
import { lerPontos } from '../gizPontos';
import { WORDS } from '../../story/lexicon';
import type { C4Mats } from './c4kit';
import type { Box, Ctx } from '../types';

export const CASA_F = 0.22; // a meia largura da moldura de uma casa (m)
export const CASA_S = 0.13; // o passo da grade dela
export const PALAVRA_SIZE = 0.455; // o tamanho da inscrição de uma palavra talhada na casa: com ele, os pontos do glifo caem nas covinhas (0,2857 × 0,455 = 0,13)
const LISTA = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[];

let tex: THREE.CanvasTexture | null = null;
function casaTexture() {
  if (tex) return tex;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d')!;
  let s = 1131;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  g.fillStyle = '#4a4c4a';
  g.fillRect(0, 0, N, N);
  for (let k = 0; k < 260; k++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
  }
  const px = (m: number) => Math.round(N / 2 + (m / (CASA_F + 0.03)) * (N / 2));
  g.fillStyle = 'rgba(20,22,24,0.55)';
  for (const t of [px(-CASA_F), px(CASA_F)]) {
    g.fillRect(px(-CASA_F), t, px(CASA_F) - px(-CASA_F) + 1, 1);
    g.fillRect(t, px(-CASA_F), 1, px(CASA_F) - px(-CASA_F) + 1);
  }
  for (let i = 0; i < 9; i++) {
    const cx = px(((i % 3) - 1) * CASA_S);
    const cy = px((Math.floor(i / 3) - 1) * CASA_S);
    g.fillStyle = '#121416';
    g.fillRect(cx - 1, cy - 1, 4, 4);
    g.fillStyle = 'rgba(160,166,170,0.45)';
    g.fillRect(cx - 1, cy + 3, 4, 1);
  }
  tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
let mat: THREE.Material | null = null;

export interface CasaPontos {
  mesh: THREE.Mesh;
  c: THREE.Vector3; // o meio, na face
  n: THREE.Vector3; // para onde ela olha
  r: THREE.Vector3; // a direita de quem lê
}
// a casa na parede: (x, y, z) = o meio, na face da parede; (nx, nz) = para onde a parede olha
export function casaPontos(kit: Kit, B: Batch, M: C4Mats, boxes: Box[], x: number, y: number, z: number, nx: number, nz: number): CasaPontos {
  const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
  const emX = Math.abs(nz) > 0.5; // (a parede corre em x)
  const lado = 2 * CASA_F + 0.06;
  mat ??= lambert(casaTexture(), 0xffffff);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(emX ? lado : 0.03, lado, emX ? 0.03 : lado), mat);
  mesh.position.set(x + nx * 0.006, y, z + nz * 0.006);
  mesh.userData.noShadow = true; // (rente à parede)
  kit.add(mesh); // (é superfície: o giz risca nela)
  const o = CASA_F + 0.06;
  for (const s of [-1, 1]) {
    B.stone(emX ? 0.05 : 0.06, 2 * o, emX ? 0.06 : 0.05, M.collar, x + nx * 0.03 + (emX ? s * o : 0), y, z + nz * 0.03 + (emX ? 0 : s * o));
    B.stone(emX ? 2 * o + 0.05 : 0.06, 0.05, emX ? 0.06 : 2 * o + 0.05, M.collar, x + nx * 0.03, y + s * o, z + nz * 0.03);
  }
  const h = o + 0.03;
  boxes.push({ min: V(emX ? x - h : Math.min(x, x + nx * 0.06), y - h, emX ? Math.min(z, z + nz * 0.06) : z - h), max: V(emX ? x + h : Math.max(x, x + nx * 0.06), y + h, emX ? Math.max(z, z + nz * 0.06) : z + h) });
  return { mesh, c: V(x + nx * 0.021, y, z + nz * 0.021), n: V(nx, 0, nz), r: V(nz, 0, -nx) };
}
// os pontos (0..8) do giz do jogador numa casa (as pontas das linhas e os toques nas covinhas)
export function lerCasa(ctx: Ctx, c: CasaPontos): number[] {
  const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
  if (!dots.length) return [];
  return lerPontos(dots.map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y] as [number, number]), CASA_S, CASA_F, LISTA).pontos;
}
// o meio da covinha i, na face (com `d` m para fora)
export const covinha = (c: CasaPontos, i: number, d = 0.004) =>
  c.c.clone().addScaledVector(c.r, ((i % 3) - 1) * CASA_S).add(new THREE.Vector3(0, (1 - Math.floor(i / 3)) * CASA_S, 0)).addScaledVector(c.n, d);

// NOVE TUFOS de pontos de luz (a escrita dos ecos: a matéria deles, branco-palha), um por covinha: `acende(pontos, k)` mostra os da lista
export function tufosEco(kit: Kit, c: CasaPontos) {
  const m = new THREE.PointsMaterial({ color: 0xdcdcc8, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false });
  const ps = Array.from({ length: 9 }, (_, i) => {
    const pos: number[] = [];
    let s = 191 + i * 13;
    const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let k = 0; k < 30; k++) {
      const a = rnd() * 6.28;
      const r = Math.sqrt(rnd()) * 0.024;
      pos.push(c.r.x * Math.cos(a) * r, Math.sin(a) * r, c.r.z * Math.cos(a) * r);
    }
    const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), m);
    p.position.copy(covinha(c, i));
    p.visible = false;
    p.userData.noPlan = true;
    p.userData.noCollide = true;
    kit.group.add(p);
    return p;
  });
  return (pts: readonly number[] | null, k = 1) => {
    m.opacity = k;
    ps.forEach((p, i) => (p.visible = !!pts && k > 0.02 && pts.includes(i)));
  };
}

// O GIZ VELHO de um morador (três rabiscos amarelados numa casa, que ficam): só o desenho; a regra os conta como pontos da placa.
// (cenógrafo, 22/12) tem de se ler como GIZ, não como cal no sulco: cada ponto é um RABISCO à mão (o vaivém do bastão, com a pedra aparecendo entre
// os riscos), num amarelo de giz velho, sem contorno escuro, com o pó que escorreu dele; o ponto talhado é um disco branco e cheio, de beira preta
export function gizVelho(kit: Kit, c: CasaPontos, pts: readonly number[]) {
  const N = 96;
  const cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const g = cv.getContext('2d')!;
  let s = 733;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const px = (m: number) => N / 2 + (m / CASA_F) * (N / 2);
  const GIZ = ['#e2d9b0', '#d2c896', '#b8ac80'];
  for (const i of pts) {
    const x = px(((i % 3) - 1) * CASA_S);
    const y = px((Math.floor(i / 3) - 1) * CASA_S);
    // o vaivém: cinco riscos inclinados, ligados nas pontas, cada um um pouco torto
    const R = 9.5;
    let lx = x - R * 0.7;
    let ly = y + R * 0.75;
    const risco = (tx: number, ty: number) => {
      const n = Math.ceil(Math.hypot(tx - lx, ty - ly));
      for (let k = 0; k <= n; k++) {
        if (rnd() < 0.1) continue; // (a pedra áspera não pega o giz)
        const qx = Math.round(lx + ((tx - lx) * k) / n + (rnd() - 0.5) * 0.8);
        const qy = Math.round(ly + ((ty - ly) * k) / n + (rnd() - 0.5) * 0.8);
        g.fillStyle = GIZ[rnd() < 0.6 ? 0 : rnd() < 0.7 ? 1 : 2];
        g.fillRect(qx, qy, 2, 2);
      }
      lx = tx;
      ly = ty;
    };
    for (let k = 0; k < 5; k++) {
      const u = -1 + (k * 2) / 4;
      const h = R * Math.sqrt(1 - u * u * 0.72);
      const e = rnd() * 2 - 1;
      risco(x + u * R * 0.85 + 2.6 + e, y - h + rnd() * 2);
      risco(x + (u + 0.24) * R * 0.85 - 2.6 + e, y + h - rnd() * 2);
    }
    // o pó que caiu e ficou na pedra, embaixo
    for (let k = 0; k < 16; k++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(184,172,128,0.85)' : 'rgba(156,146,108,0.7)';
      const d = rnd();
      g.fillRect(Math.round(x + (rnd() - 0.5) * 13), Math.round(y + 9 + d * d * 12), 1, 1 + Math.round(rnd()));
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * CASA_F, 2 * CASA_F), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.3, depthWrite: false, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.14, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 }));
  m.position.copy(c.c).addScaledVector(c.n, 0.008);
  m.rotation.y = Math.atan2(c.n.x, c.n.z);
  m.renderOrder = 2;
  m.userData.noCollide = true;
  m.userData.noPlan = true;
  kit.group.add(m);
  return m;
}
