// A ARTE DO PORTÃO «PEQUENO» (docs/cap6/arte.md): a boca do capítulo 6, no abismo. Três degraus saem da água, gastos no meio; a grade é de barras de pedra com
// ponta; no fundo da boca, uma parede de cantaria com um arco estreito, e a luz que vem por ele já é outra: branca, sem fogo. (A paleta do abismo só tem
// violeta: a pedra é a do capítulo 6, e é a paleta que a põe na família da de lá.)
import * as THREE from 'three';
import type { Kit } from '../kit';
import { Luz6, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export function arteDoPortao(kit: Kit, o: { grade: THREE.Mesh; X: { pe: number; fundo: number }; Z: number; pisos: number[] }) {
  const U = new Luz6(4);
  const { X, Z } = o;
  // a luz do capítulo, que passa pelo arco e desce os degraus
  const claro = U.linha(V(X.fundo - 0.6, 0.5, Z), V(X.fundo - 0.6, 2.2, Z), null, { forca: 2.6, alcance: 5.5 });
  const mat = pedra6(U, { geo: true, amb: 0.12, luz: 0.7, macia: true });
  const M = new Malha(6301);
  // os degraus: três ou quatro pedras em cada, a do meio mais baixa de tanto se pisar
  for (const [k, y] of o.pisos.entries()) {
    const [xa, xb] = [X.pe - 0.5 * (k + 1) - (k === 2 ? 1.4 : 0), X.pe - 0.5 * k];
    const cs = [-1.95, -1.05 + M.r() * 0.25, -0.1 + (M.r() - 0.5) * 0.3, 0.85 + M.r() * 0.3, 1.95];
    for (let i = 0; i < 4; i++) {
      const gasto = i === 1 || i === 2 ? 0.022 : 0;
      M.caixa(xa, -1.3, Z + cs[i] + 0.006, xb + (M.r() - 0.5) * 0.03, y - gasto, Z + cs[i + 1] - 0.006, { k: 1.05 + M.r() * 0.25, q: 0.035 });
    }
  }
  // a parede do fundo: cantaria, e o arco
  const em: Em = (a, h, d) => V(X.fundo + d, h, Z + a);
  M.fiadas(em, { a0: -2.3, a1: 2.3, h0: 0, h1: 5.4, fiada: 0.46, larg: 0.8, d: 0.06, tem: (a, h) => Math.abs(a) > 1.27 || h > 1.7 + Math.sqrt(Math.max(0, 1.61 - a * a)) });
  M.arco(em, 0, 1.7, 1.18, 2.0, 7, -0.2, 0.0, { k: 0.8, q: 0.01, lascas: 0 }); // (o miolo atrás dele: sem buraco entre o arco e as fiadas)
  M.arco(em, 0, 1.7, 0.95, 1.29, 9, -0.2, 0.12, { k: 1.25, chave: 0.12 });
  for (const s of [-1, 1])
    for (let h = 0, i = 0; h < 1.69; i++) {
      const t = i === 2 ? 1.7 : h + 0.57;
      const [a, b] = [0.95, i % 2 ? 1.27 : 1.42];
      M.ret(s > 0 ? a : -b, s > 0 ? b : -a, h, t, -0.2, 0.12, em, { k: 1.2 });
      h = t;
    }
  // atrás da cantaria, a pedra inteira
  for (const [a0, a1, h0, h1] of [[-2.3, -1.25, -1.3, 5.4], [1.25, 2.3, -1.3, 5.4], [-1.25, 1.25, 3.0, 5.4]]) M.caixa(X.fundo - 0.2, h0, Z + a0, X.fundo + 0.005, h1, Z + a1, { k: 0.7, q: 0.001 });
  const m = new THREE.Mesh(M.geo(), mat);
  m.userData.noPlan = true;
  m.receiveShadow = true;
  kit.group.add(m);

  // A GRADE: as mesmas cinco barras e duas travessas, em barras de quina que acabam em ponta, com um cravo em cada cruzamento
  const G = new Malha(6302);
  const xm = -12.81;
  const altos = [-2, -1, 0, 1, 2].map((i) => 4.8 - 0.42 * i * i * 0.55);
  for (let i = -2; i <= 2; i++) {
    const z = Z + i * 0.68;
    const y1 = altos[i + 2];
    G.caixa(xm - 0.085, -1.05, z - 0.085, xm + 0.085, y1, z + 0.085, { k: 0.85, q: 0.035, liso: 0.3, fundo: true });
    // (a ponta, embaixo)
    const p = [V(xm - 0.085, -1.05, z - 0.085), V(xm + 0.085, -1.05, z - 0.085), V(xm + 0.085, -1.05, z + 0.085), V(xm - 0.085, -1.05, z + 0.085)];
    const b = V(xm, -1.5, z);
    p.forEach((q, j) => G.face([q, p[(j + 1) % 4], b], q.clone().add(p[(j + 1) % 4]).multiplyScalar(0.5).sub(V(xm, -1.05, z)), 0.7, [[0, 0], [0.05, 0], [0.02, 0.1]]));
  }
  for (const y of [1.6, 3.4]) {
    G.caixa(xm - 0.13, y, Z - 1.95, xm + 0.13, y + 0.22, Z + 1.95, { k: 0.95, q: 0.03, liso: 0.3, fundo: true });
    for (let i = -2; i <= 2; i++) G.caixa(xm - 0.17, y + 0.03, Z + i * 0.68 - 0.08, xm + 0.17, y + 0.19, Z + i * 0.68 + 0.08, { k: 1.3, q: 0.045, liso: 0.6, fundo: true });
  }
  o.grade.geometry.dispose();
  o.grade.geometry = G.geo();
  o.grade.material = mat;
  return { anda: () => U.anda(kit), claro };
}
