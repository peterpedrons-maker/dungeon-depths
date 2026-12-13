// MIUDEZAS DE ARTE das salas 6, 7 e 8 do capítulo 3 (cenógrafo, 13/12; DESIGN.md §202): uma textura de pixel feita à mão num canvas pequeno
// (na régua de pixel das peças do jogo, sem filtro) e o FIO DE FUMAÇA de uma chama que acabou de apagar. Nada aqui é puzzle.
import * as THREE from 'three';
import type { Kit } from '../kit';

// o pontilhado 4 × 4 (o mesmo degrau das texturas do jogo)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// uma textura de pixel: `draw(g, rnd)` pinta num canvas de w × h; sai sem filtro e em sRGB
export function pixTex(w: number, h: number, seed: number, draw: (g: CanvasRenderingContext2D, rnd: () => number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  let s = seed >>> 0 || 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  draw(g, rnd);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// O FIO DE FUMAÇA (a lamparina que apagou): uns poucos pontos cinzentos que sobem ondulando do pavio e somem em ~3 s. Um desenho só, e só enquanto
// sobe (fora disso, invisível: não custa nada). `start(t)` acende o fio; `update(t)` anda com ele.
export function smokeWisp(kit: Kit, x: number, y: number, z: number, o: { n?: number; color?: number; life?: number } = {}) {
  const N = o.n ?? 12;
  const LIFE = o.life ?? 3.2;
  const pos = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: o.color ?? 0x7c7f8a, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.visible = false;
  pts.userData.noCollide = true;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  let t0 = -99;
  return {
    start(t: number) {
      t0 = t;
      pts.visible = true;
    },
    stop() {
      t0 = -99;
      pts.visible = false;
    },
    update(t: number) {
      const a = t - t0;
      if (a < 0 || a > LIFE) {
        if (pts.visible) pts.visible = false;
        return;
      }
      for (let i = 0; i < N; i++) {
        const born = (i / N) * LIFE * 0.45; // (os pontos saem um a um do pavio)
        const ai = Math.max(0, a - born);
        const up = ai * 0.24;
        const sway = Math.sin(ai * 2.6 + i * 1.7) * 0.018 * (1 + ai * 1.4);
        pos[i * 3] = x + sway;
        pos[i * 3 + 1] = a < born ? -99 : y + up;
        pos[i * 3 + 2] = z + Math.cos(ai * 2.1 + i) * 0.01 * (1 + ai);
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.6 * Math.min(1, a / 0.25) * (1 - a / LIFE);
    },
  };
}
