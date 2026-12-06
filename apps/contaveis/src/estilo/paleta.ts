// A PALETA FIXA: toda cor da imagem final é uma destas (~80). É a do mockup isométrico, que partiu da do capítulo 1 de Sentença
// (src/scene/engine/post.ts) e ganhou os tons da superfície ao sol: os arenitos (#d6bc9c…#fff4e0), os ocres de pedra (#a08668…#b09088),
// os rosados do poente (#8c5a6a, #c48478, #e8a890), mais verdes de oliva e a pele (#4a3a44…#c4a6a0). Perdeu os neons de Sentença (#6ff0ff,
// #ff4d6d, #7fffb0) que não cabem num mundo ao ar livre.
// Para mexer: acrescente uma cor só se ela faltar de verdade (uma faixa lisa que vira degrau feio); cada cor nova muda a imagem inteira.
import * as THREE from 'three';

export const PALETA = [
  // os escuros e os violetas frios (sombra, noite)
  '#000000', '#0b0912', '#1c1b26', '#2c2a3e', '#403e56', '#55536e', '#6e6c8a', '#8e8ca8',
  // terras escuras e a pedra na sombra
  '#1d1816', '#3a2a28', '#5a4540', '#7a5e54', '#9c7d6c', '#b89a84', '#c2a48e',
  // a sombra quente rosada (o céu de fim de tarde dentro da sombra)
  '#4a3a44', '#6a5462', '#8a6e78', '#a88a8c', '#c4a6a0',
  // os castanhos, ocres e laranjas do sol
  '#2a180e', '#4a2c1c', '#6a4028', '#8c5a38', '#a05030', '#b07a4c', '#c88a4c', '#d8a070', '#e8b878', '#f0c890', '#ffe0b0',
  // o arenito ao sol
  '#d6bc9c', '#e4ceac', '#f0dcbc', '#fae9cc', '#fff4e0',
  // a pedra ocre
  '#a08668', '#ae9474', '#bca282', '#c8b08c', '#9a7a70', '#b09088',
  // o fogo
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
  // a água
  '#123a4a', '#1f7a90', '#2ab8d6', '#d8ffff',
  // o ouro da verdade
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  // o vermelho escuro (tecido, a estola do Escrivão)
  '#4a1020', '#a02840',
  // as folhas
  '#2c3a24', '#4a5a30', '#6a7a40', '#8e9a58', '#a08a50',
  // o roxo do Escrivão
  '#4a3a7a', '#7a5ab0', '#b18cff',
  // a noite (azuis frios)
  '#1c2438', '#2c3a58', '#3e4e76', '#5a6e98', '#8098c0', '#aabcdc',
  // o poente
  '#8c5a6a', '#c48478', '#e8a890',
  // a oliveira, o branco do giz
  '#5e7068', '#7f958c', '#e9f0e6', '#ffffff',
];

// a TABELA 3D (48³): para cada cor, a da paleta mais perto (o verde pesa mais, o azul menos, como o olho). Troca ~80 comparações por pixel
// por uma leitura de textura. Montada uma vez, ao abrir (~110 mil células × 80 cores: uns 100 ms).
export function montarLut(pal: string[] = PALETA): THREE.Data3DTexture {
  const pv = pal.map((h) => {
    const n = parseInt(h.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  });
  const L = 48;
  const d = new Uint8Array(L * L * L * 4);
  for (let bz = 0; bz < L; bz++)
    for (let gy = 0; gy < L; gy++)
      for (let rx = 0; rx < L; rx++) {
        const cr = (rx + 0.5) / L;
        const cg = (gy + 0.5) / L;
        const cb = (bz + 0.5) / L;
        let best = 0;
        let bd = 1e9;
        for (let i = 0; i < pv.length; i++) {
          const p = pv[i];
          const dd = (cr - p[0]) ** 2 * 0.6 + (cg - p[1]) ** 2 + (cb - p[2]) ** 2 * 0.45;
          if (dd < bd) {
            bd = dd;
            best = i;
          }
        }
        const o = ((bz * L + gy) * L + rx) * 4;
        d[o] = Math.round(pv[best][0] * 255);
        d[o + 1] = Math.round(pv[best][1] * 255);
        d[o + 2] = Math.round(pv[best][2] * 255);
        d[o + 3] = 255;
      }
  const t = new THREE.Data3DTexture(d, L, L, L);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
