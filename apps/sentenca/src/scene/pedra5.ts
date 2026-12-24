// A PEDRA DO ABISMO EM CAMADAS (cap. 5; docs/cap5/arte.md): uma textura só, de 4 × 4 m, com a rocha como ela se parte: estratos de grossura desigual, cada um
// com o seu degrau (o beiço claro em cima, a sombra embaixo de quem sobra), fendas que os cortam em blocos, lascas nas quinas, grão. A ALTURA vai no alfa: o
// shader do abismo (abismo.ts) tira dela o relevo que a luz da queda e a dos fogos pegam. O pé e o topo da textura caem na junta de dois estratos: assim o
// shader desloca cada volta dela para o lado e a repetição não se vê.
import * as THREE from 'three';
import { noise3, rng } from './fundo';

const N = 256;
// (o ruído que fecha de lado: nos últimos pontos ele passa para o do começo)
const rui = (x: number, kx: number, y: number, z: number, s: number) => {
  const t = Math.max(0, (x - N + 28) / 28);
  return noise3(x * kx, y, z, s) * (1 - t) + (t ? noise3((x - N) * kx, y, z, s) * t : 0);
};
// (de cima para baixo: grossura em pontos, quanto sobressai, tom)
const ESTRATOS: [number, number, number][] = [
  [30, 0.62, 1.0], [11, 0.2, 0.8], [41, 0.85, 1.06], [20, 0.45, 0.9], [9, 0.12, 0.76], [34, 0.7, 1.02], [15, 0.36, 0.88], [46, 0.95, 1.08], [22, 0.5, 0.94], [28, 0.74, 0.98],
];
export function pedraEmCamadas(base: [number, number, number], seed = 57) {
  const r = rng(seed);
  const h = new Float32Array(N * N);
  const tom = new Float32Array(N * N);
  // a borda de cima de cada estrato, com a onda dela (fecha de lado); a 1ª e a última são retas (a emenda)
  const topo: Float32Array[] = [];
  let y0 = 0;
  for (let e = 0; e <= ESTRATOS.length; e++) {
    const [a, b, f, g] = [1 + r() * 2.4, 0.6 + r() * 1.4, r() * 6.28, r() * 6.28];
    const liso = e === 0 || e === ESTRATOS.length ? 0 : 1;
    topo.push(Float32Array.from({ length: N }, (_, x) => {
      const u = (x / N) * Math.PI * 2;
      return y0 + liso * (a * Math.sin(u + f) + b * Math.sin(u * 3 + g) + 0.9 * Math.sin(u * 7 + f * 2));
    }));
    if (e < ESTRATOS.length) y0 += ESTRATOS[e][0];
  }
  for (let e = 0; e < ESTRATOS.length; e++) {
    const [G, sai, t] = ESTRATOS[e];
    // as fendas deste estrato: descem tortas, de junta a junta; entre duas, um bloco com o tom e a inclinação dele
    const n = Math.max(2, Math.round((N / (G * 2.1 + 12)) * (0.8 + r() * 0.5)));
    const fendas = Array.from({ length: n }, (_, i) => ({ x: ((i + 0.15 + r() * 0.7) * N) / n, k: (r() - 0.5) * 0.5, fina: r() < 0.45 }));
    const blocos = fendas.map(() => ({ t: 0.9 + r() * 0.2, cai: (r() - 0.5) * 0.16, sobe: (r() - 0.5) * 0.2 }));
    for (let x = 0; x < N; x++) {
      const [a, b] = [topo[e][x], topo[e + 1][x]];
      for (let y = Math.floor(a); y < Math.ceil(b); y++) {
        if (y < 0 || y >= N) continue;
        const v = (y - a) / Math.max(1, b - a);
        const px = y - a;
        const pb = b - y;
        let perto = 99;
        let qual = 0;
        let atras = 999;
        let fina = false;
        fendas.forEach((f, k) => {
          let d = x - (f.x + f.k * px + Math.sin(y * 0.45 + k * 2.1) * 0.8);
          d -= Math.floor(d / N) * N; // (0..N: a que distância ficou para trás)
          if (d < atras) [atras, qual] = [d, k];
          d = Math.min(d, N - d);
          if (d < perto) [perto, fina] = [d, f.fina];
        });
        const B = blocos[qual];
        const i = y * N + x;
        const grao = rui(x, 0.35, y * 0.5, seed, 1);
        // o perfil: a quina de cima arredonda, a barriga sobra, o pé some debaixo do vizinho
        let H = sai * 0.72 + B.sobe + B.cai * (v - 0.5) + (rui(x, 0.09, y * 0.16, e * 3.1, 7) - 0.5) * 0.16 + (grao - 0.5) * 0.05;
        H -= 0.3 * Math.max(0, 1 - px / 2.2) ** 2 + 0.55 * Math.max(0, 1 - pb / 2.6) ** 1.5;
        let T = t * B.t * (0.95 + 0.1 * grao);
        const larga = fina ? 0.9 : 1.7;
        if (perto < larga) {
          H -= fina ? 0.22 : 0.5;
          T *= fina ? 0.72 : 0.5;
        } else if (perto < larga + 1.2) T *= 1.05;
        // (o beiço claro, onde a água e a mão poliram; e a sombra de quem está em cima)
        if (px < 1.6 && sai > 0.3) T *= 1.16;
        if (pb < 1.7) T *= 0.52;
        else if (pb < 3.2) T *= 0.8;
        // (lascas: a quina falta)
        const lasca = rui(x, 0.11, e * 9.7, seed, 11);
        if (lasca > 0.68 && px < (lasca - 0.68) * 34) (H -= 0.3), (T *= 0.8);
        h[i] = H;
        tom[i] = T;
      }
    }
  }
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const q = ((N - 1 - y) * N + x) * 4; // (o v da textura sobe)
      const k = tom[i] * (r() < 0.015 ? 0.85 : 1);
      for (let c = 0; c < 3; c++) data[q + c] = Math.min(255, base[c] * k);
      data[q + 3] = Math.max(0, Math.min(255, h[i] * 200 + 30));
    }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
