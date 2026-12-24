// A ARTE DE «QUARTO DE HÓSPEDES» (cap. 6, s4, chave «A Mais Nova»; docs/cap6/arte.md). A cena, as colisões e o bloco SALA ficam em c6amaisnova.ts.
// Tudo o que há aqui é uma tábua. A câmara é de pedra polida, em placas grandes de junta fechada, sem lasca, sem estrato, sem pó: o contrário das salas cheias de
// escrita. A luz é só a que a tábua dá: cai no chão liso (que a devolve, borrada), sobe um pouco pelas paredes e acaba. Atrás dela é sombra, e a pedra ficou bruta, como
// saiu da rocha; dali se vê a saída, aberta, com um claro frio no chão.
import * as THREE from 'three';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { enfeite, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);
// O GIZ, em cinza, sem passar pelo marfim (que é das frases acendíveis): `teto` = para no cinza claro; sem ele, o que passa do meio salta para o branco
export function gizCinza<M extends THREE.Material>(m: M, ganho: number, teto = false): M {
  const [antes, chave] = [m.onBeforeCompile.bind(m), m.customProgramCacheKey.bind(m)];
  m.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float l6 = dot(outgoingLight, vec3(0.3, 0.55, 0.15)) * ${ganho.toFixed(3)}; l6 = ${teto ? 'min(l6, 0.42)' : 'l6 > 0.52 ? max(l6, 0.88) : min(l6, 0.42)'}; outgoingLight = vec3(l6, l6, l6 * 1.03); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${chave()}|giz6${ganho}${teto}`;
  m.needsUpdate = true;
  return m;
}

export interface SalaS4 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { z: number }; saida: { z: number } };
  tabua: { caixa: number[] };
}

export function comecaS4(S: SalaS4) {
  const U = new Luz6(8);
  const { X1 } = S.caixa;
  const [tx0, , tz0, tx1, ty1, tz1] = S.tabua.caixa;
  const ZS = S.mundo.saida.z;
  const tz = (tz0 + tz1) / 2;
  // a luz da tábua inteira, como de uma janela, e o claro da saída
  U.extra = /* glsl */ `{
    float dx = ${n3(tx0)} - P6.x;
    if (dx > 0.01) {
      vec3 l = vec3(${n3(tx0)}, 2.75, clamp(P6.z, ${n3(tz - 1)}, ${n3(tz + 1)})) - P6;
      float d2 = dot(l, l); l /= sqrt(d2);
      ex6 += 3.6 * l.x * max(dot(N6, l), 0.0) / (d2 + 1.6) * (0.86 + 0.28 * ru6(P6.xz * 0.6 + P6.y * 0.7));
    }
    float sx = ${n3(X1)} - P6.x;
    if (sx > 0.0 && P6.x > ${n3(tx1)}) {
      float q = abs(P6.z - (${n3(ZS)})) - (0.75 + sx * 0.22);
      ex6 += 0.6 * (1.0 - smoothstep(-0.5, 0.35, q)) * exp(-sx * 0.42) * (N6.y > 0.5 ? 1.0 : 0.35 * max(N6.x, 0.0) * smoothstep(3.0, 1.4, P6.y));
    }
  }`;
  // as placas das paredes, de 3 × 2,33 m: só um fio de junta
  const PLACAS = /* glsl */ `{
    if (abs(vG6.y) < 0.5) {
      vec2 g = vec2(abs(vG6.x) > 0.5 ? P6.z : P6.x, P6.y) / vec2(3.0, ${n3(S.planta.teto / 3)});
      vec2 w = max(fwidth(g), 1e-4);
      vec2 d = 0.5 - abs(fract(g) - 0.5);
      float j = max(1.0 - smoothstep(0.002, 0.002 + w.x, d.x), 1.0 - smoothstep(0.002, 0.002 + w.y, d.y));
      ex6 = max(0.0, ex6 * (1.0 - 0.6 * j) - 0.02 * j);
      ex6 *= 0.94 + 0.12 * h6(floor(g) + 3.0);
      ex6 -= 0.05 * (1.0 - smoothstep(0.05, 0.07, P6.y)); // (a sombra no pé da parede: ela não encosta no chão)
    }
  }`;
  // o chão polido: placas de 2 m, e a tábua refletida nele, borrada, mais viva quanto mais de raspão se olha
  const ESPELHO = /* glsl */ `{
    vec2 g = (P6.xz - vec2(${n3(tx0)}, ${n3(tz)})) / 2.0 + 0.5;
    vec2 w = max(fwidth(g), 1e-4);
    vec2 d = 0.5 - abs(fract(g) - 0.5);
    float j = max(1.0 - smoothstep(0.003, 0.003 + w.x, d.x), 1.0 - smoothstep(0.003, 0.003 + w.y, d.y));
    if (P6.x < ${n3(tx0)}) {
      vec3 cam = (uInv * vec4(cameraPosition, 1.0)).xyz;
      vec3 v = normalize(P6 - cam);
      vec3 r = vec3(v.x, -v.y, v.z);
      if (r.x > 0.02) {
        float t = (${n3(tx0)} - P6.x) / r.x;
        vec3 q = P6 + r * t;
        q.z += (ru6(P6.xz * vec2(6.0, 14.0)) - 0.5) * 0.3 * min(t, 2.0);
        float m = smoothstep(2.1, 0.35, abs(q.z - (${n3(tz)}))) * smoothstep(0.5, 2.6, q.y) * smoothstep(${n3(ty1 + 0.5)}, ${n3(ty1 - 1.6)}, q.y);
        ex6 += m * (0.3 + 2.6 * pow(1.0 - abs(v.y), 2.5)) * exp(-t * 0.14);
      }
    }
    ex6 *= 1.0 - 0.7 * j; ex6 -= 0.03 * j;
    vec2 b = max(abs(P6.xz - vec2(${n3((tx0 + tx1) / 2)}, ${n3(tz)})) - vec2(${n3((tx1 - tx0) / 2)}, ${n3((tz1 - tz0) / 2)}), 0.0);
    ex6 *= smoothstep(0.02, 0.12, length(b)); // (o encaixe dela no chão)
  }`;
  // a frente da tábua: polida, com veios fundos que mal se veem, e um fio de luz nas quinas
  const FRENTE = /* glsl */ `{
    vec2 p = P6.zy;
    float t = p.x * 0.5 + p.y * 0.22 + 1.1 * ru6(p * vec2(0.5, 0.35)) + 0.3 * ru6(p * vec2(1.6, 1.0) + 5.0);
    float v = ru6(vec2(t * 2.4, 2.0)) * 0.6 + ru6(vec2(t * 7.0, 9.0)) * 0.4;
    ex6 += 0.07 + 0.06 * v * v;
    vec2 b = vec2(${n3((tz1 - tz0) / 2)} - abs(p.x - (${n3(tz)})), ${n3(ty1)} - p.y);
    if (abs(vG6.x) > 0.5) ex6 += 0.55 * exp(-min(b.x, b.y) / 0.014) * step(P6.x, ${n3((tx0 + tx1) / 2)});
    else ex6 += 0.12 + (N6.y > 0.5 ? 0.3 : 0.0);
  }`;
  return {
    U,
    parede: pedra6(U, { liso: 1, tom: 0.85, amb: 0.045, alto: [4, 9], extra: PLACAS }),
    chao: pedra6(U, { liso: 1, tom: 0.8, amb: 0.03, extra: ESPELHO }),
    tabua: pedra6(U, { liso: 1, tom: 0.8, amb: 0.03, extra: FRENTE }),
    bruta: pedra6(U, { geo: true, tom: 0.9, amb: 0.06 }),
    forro: pedra6(U, { geo: true, amb: 0.18, luz: 0.01 }), // (sem a luz do corredor: ela fazia um disco na folha do fim)
    degrau: pedra6(U, { liso: 1, tom: 0.9, amb: 0.06 }),
  };
}
// a s3, pela porta de trás: enquanto a tábua a esconde inteira de quem olha, ela não se desenha (c6bocafechada.ts lê isto)
export const DA_TABUA = { tapa: () => false };
export function tapaS4(S: SalaS4, aqui: () => boolean, quem: { pos: { x: number; z: number } }) {
  const [tx0, , tz0, , , tz1] = S.tabua.caixa;
  DA_TABUA.tapa = () => {
    const { x, z } = quem.pos;
    if (!aqui() || x < tx0 + 0.4) return false;
    const pela = (e: number) => z + ((e - z) * (x - tx0)) / (x - S.caixa.X0); // (onde a vista até a porta cruza a tábua)
    return [-1, 1].every((s) => pela(S.mundo.entrada.z + s) > tz0 + 0.05 && pela(S.mundo.entrada.z + s) < tz1 - 0.05);
  };
}
export type ArteS4 = ReturnType<typeof comecaS4>;

// ══ ATRÁS DA TÁBUA ══ a pedra como saiu da rocha, em lascas grandes; e o corredor da saída, em placas lisas, com o fecho enquanto não houver sala depois
export function costasS4(kit: Kit, A: ArteS4, S: SalaS4) {
  const [, , tz0, tx1, ty1, tz1] = S.tabua.caixa;
  const M = new Malha(6620);
  paredeDeFolhas(M, (a, h, d) => V(tx1 + d, h, a), tz0 + 0.03, tz1 - 0.03, 0, ty1 - 0.04, { larg: 0.9, alt: 2.2, sai: 0.05 });
  kit.group.add(M.malha(A.bruta));
}
export function saidaS4(kit: Kit, A: ArteS4, S: SalaS4, fecha: boolean) {
  const { X1 } = S.caixa;
  const z = S.mundo.saida.z;
  const M = new Malha(6621);
  for (const s of [-1, 1]) for (const [a, b] of [[0.5, 1.84], [1.84, 3.2]]) for (const [h0, h1] of [[0, 1.6], [1.6, 2.65]]) M.ret(a, b, h0, h1, -0.02, 0.02, (u, h, d) => V(X1 + u, h, z + s * (0.95 - d)), { k: 1, q: 0.008, liso: 1, lascas: 0 });
  M.ret(0.5, 3.2, -0.95, 0.95, -0.02, 0.02, (u, l, d) => V(X1 + u, 2.65 - d, z + l), { k: 0.8, q: 0.008, liso: 1, lascas: 0 });
  if (fecha) {
    // uma folha lisa, encostada no fim do corredor, com um claro frio por trás dela, dos lados: adiante há luz, e ainda não há passagem
    M.ret(-0.72, 0.72, 0, 2.36, 0.05, 0.16, (u, h, d) => V(X1 + 3.2 - d, h, z + u), { k: 0.9, q: 0.02, liso: 1, lascas: 0 });
    const m = new THREE.ShaderMaterial({
      uniforms: { uDim: fxDim },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform float uDim; void main(){ float v = mix(0.4, 0.16, smoothstep(0.1, 0.95, vU.y)); gl_FragColor = vec4(vec3(v, v, v * 1.04) * uDim, 1.0); }',
    });
    const luz = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.65).rotateY(-Math.PI / 2), m));
    luz.position.set(X1 + 3.2 - 0.02, 1.325, z);
    kit.group.add(luz);
  }
  kit.group.add(enfeite(M.malha(A.forro)));
}

// ══ A LINHA GASTA ══ a pedra raspada onde havia escrita: uma cova rasa e corrida, mais clara e mais áspera que o polido em volta. A luz das linhas de cima deixa a beira de
// cima dela na sombra e pega na de baixo. Sem falha, sem ritmo e sem traço: nada que pareça um símbolo, nem diga quantos eram
export function mancha(): THREE.Texture {
  const [w, h] = [200, 44];
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, h);
  const acaso = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7 + 17.3) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = (y - h / 2 + 0.5) / (h / 2); // -1 em cima, 1 embaixo
      // (as pontas se desfazem devagar: não se vê onde a linha começava, nem onde acabava)
      const foge = 26 * acaso(700, y >> 1) + 12 * v * v; // (cada passada da raspa acaba num ponto: as pontas são desfiadas, não um corte)
      const ponta = Math.max(0, Math.min(1, (x - foge) / 52)) * Math.max(0, Math.min(1, (w - 1 - x - foge * 0.6) / 34));
      const borda = 0.8 + 0.1 * Math.sin(x * 0.043 + (v > 0 ? 1.3 : 4.1)) + 0.05 * Math.sin(x * 0.117 + (v > 0 ? 0.4 : 2.2)); // (a mão não raspa reto)
      const funda = Math.max(0, 1 - Math.pow(Math.abs(v) / borda, 4)) * ponta;
      if (funda <= 0.02) continue;
      const grao = (acaso(x, y) - 0.5) * 34 + (acaso(Math.floor(x / 5) + 900, y) - 0.5) * 20; // (o grão da pedra, e os arranhões deitados de quem raspou, um por fileira)
      const luz = 128 + 28 * ponta + (v < -0.45 ? 130 * (v + 0.45) : 12 * v) + grao; // (raspada, a pedra fica mais clara que a polida; em cima, um fio de sombra)
      img.data.set([luz, luz, luz * 1.02, 255 * Math.min(1, funda * 1.1)], (y * w + x) * 4);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  return t;
}
