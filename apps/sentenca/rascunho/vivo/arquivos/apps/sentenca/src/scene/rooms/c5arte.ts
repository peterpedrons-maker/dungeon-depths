// A ARTE DAS PRIMEIRAS SALAS DO CAPÍTULO 5 (docs/cap5/arte.md; DESIGN.md §283): o começo do MESMO lugar do abismo (../abismo.ts). A rocha violeta e fria que
// não foi construída nem escavada: foi GASTA. Aqui ela ainda vai do LAVRADO (perto da cidade) ao LISO.
//  · A ROCHA (`rocha5`): o desenho sai da posição na sala, não do UV: qualquer caixa vira a mesma parede contínua, com os sulcos compridos no sentido de quem
//    escorrega. `lavra` = [z em que ainda há blocos, z em que já não há]: os blocos somem primeiro embaixo, onde mais se passou.
//  · O CHÃO (`chao5`): pintado inteiro numa tela (48 px por metro): a pedra áspera fosca, as FAIXAS como sulco gasto e claro, um risco por metro, o ENCAIXE
//    gasto de cada parada. Uma 2ª tela diz o que é liso: só ali o fogo e a luz fria deixam o brilho comprido. As posições vêm do bloco SALA.
//  · A LUZ FRIA é conta no shader (como no abismo): a água e a pedra lisa; nenhuma luz de verdade a mais.
//  · OS ECOS QUE ESCORREGAM (`calhaDosEcos`): uma calha alta na parede do sul, com três vultos que passam sentados, sempre os mesmos e na mesma ordem.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual } from '../agua';
import { masonry, ST } from '../arch';
import { makeEco, type EcoPose } from '../ecos';
import { fbm, noise3, polished, pxTex, rng, slideTexture, strataTexture, usePalette } from '../fundo';
import { fxDim } from '../fx';
import { FINO, FINO_GLSL } from '../pixelfino';
import type { Kit } from '../kit';
import { chainGeometry } from '../peso';
import { THEMES } from '../textures';
import type { Box, Rect } from '../types';
import type { ParadaSala } from './c5kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = THREE.MathUtils.smoothstep;
export const AGUA5 = { deep: 0x0d0b1a, lit: 0x4a4478, env: 0x3a3458, foamColor: 0xd2cee6 };

// a pedra do capítulo para o que o `Kit` faz sozinho (os arcos das portas, os degraus, os corredores que saem da sala): chamar ANTES do `new Kit(TEMA5)`
export const TEMA5 = 'polida';
export function comeca5() {
  usePalette(5);
  const cor = (h: string) => new THREE.Color(h).convertLinearToSRGB().toArray().map((v) => Math.round(v * 255)) as [number, number, number];
  THEMES[TEMA5] ??= {
    stone: [cor('#5c5478'), cor('#666084'), cor('#504a6a'), cor('#605a7c')],
    mortar: '#14111f',
    floor: [cor('#48425e'), cor('#524c6a'), cor('#3e3852')],
    floorGap: '#100e19',
  };
}

export interface Luz5 {
  uOrig: { value: THREE.Vector3 };
  uFrio: { value: THREE.Color };
  uAgua: { value: THREE.Vector4[] }; // os trechos de água (x0, z0, x1, z1), a luz que sobe deles
  uT: { value: number };
  uDimA: { value: number };
  uFogo: { value: THREE.Vector4[] }; // as chamas acesas (x, y, z, força): o brilho comprido no chão liso
}
const NF = 8;
export function luz5(o: { frio?: number; agua?: number[][] } = {}): Luz5 {
  const a = (o.agua ?? []).slice(0, 2).map((q) => new THREE.Vector4(q[0], q[1], q[2], q[3]));
  while (a.length < 2) a.push(new THREE.Vector4(0, 0, 0, -999));
  return {
    uOrig: { value: V(0, 0, 0) },
    uFrio: { value: new THREE.Color(0xa8a4c8).multiplyScalar(o.frio ?? 1) },
    uAgua: { value: a },
    uT: { value: 0 },
    uDimA: fxDim as { value: number },
    uFogo: { value: Array.from({ length: NF }, () => new THREE.Vector4()) },
  };
}
// (a cada quadro) onde a sala está no mundo, o relógio e as chamas acesas mais fortes
export function andaLuz5(U: Luz5, kit: Kit, t: number) {
  U.uOrig.value.setFromMatrixPosition(kit.group.matrixWorld);
  U.uT.value = t;
  let n = 0;
  for (const e of kit.emitters) {
    if (e.intensity < 1 || n >= NF) continue;
    U.uFogo.value[n++].set(e.pos.x, e.pos.y, e.pos.z, Math.min(1.3, e.intensity / 32));
  }
  for (; n < NF; n++) U.uFogo.value[n].w = 0;
}

const VS5 = (m: { vertexShader: string }) => {
  m.vertexShader = m.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vP5; varying vec3 vG5; varying vec3 vE5; uniform vec3 uOrig;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvP5 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig; vG5 = mat3(modelMatrix) * objectNormal; vE5 = cameraPosition - uOrig;');
};
const FRIO = /* glsl */ `
  uniform vec3 uFrio; uniform vec4 uAgua[2]; uniform float uT; uniform float uDimA; varying vec3 vP5; varying vec3 vG5; varying vec3 vE5;
  float rede5(vec2 p, float t){
    vec2 i = p; float c = 0.0;
    for (int n = 1; n < 4; n++) {
      float tt = t * (1.0 - 1.6 / float(n + 1));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + tt) * 90.0), p.y / (cos(i.y + tt) * 90.0)));
    }
    return c / 3.0;
  }
  // a luz que sobe da água: perto dela, e a rede que dança no pé da parede
  float daAgua(vec3 p, vec3 n){
    float f = 0.0;
    for (int i = 0; i < 2; i++) {
      vec4 a = uAgua[i];
      if (a.w < -900.0) continue;
      vec3 q = vec3(clamp(p.x, a.x, a.z), 0.0, clamp(p.z, a.y, a.w)) - p;
      float d2 = dot(q, q);
      f = max(f, (0.45 + 0.55 * max(dot(n, q) / sqrt(d2 + 0.01), 0.0)) / (1.0 + d2 * 0.45));
    }
    return f;
  }
  // a luz do fogo só esquenta a pedra PERTO dele: mais longe, o que sobra dela volta ao violeta (senão a paleta leva a sala inteira para o marrom)
  vec3 frio5(vec3 c, float k){
    float l = dot(c, vec3(0.3, 0.55, 0.15));
    return mix(c, l * vec3(0.94, 0.88, 1.72), k * (1.0 - smoothstep(0.06, 0.4, l)));
  }`;

let strata: THREE.Texture | null = null;
let corte: THREE.Texture | null = null;
let riscos: THREE.Texture | null = null;
// A ROCHA. `claro` = o tom; `brilho` = quanto é polida (0 = fosca); `sulcos` = o relevo comprido (0 numa peça lisa)
export function rocha5(U: Luz5, o: { lavra?: [number, number]; claro?: number; brilho?: number; sulcos?: number; neutra?: boolean } = {}) {
  const baixa = aguaQual().q === 'baixa';
  strata ??= strataTexture(57, [104, 97, 124], { px: 128, bands: 5, veins: 0, speck: 0.012 }) /* (sem veio: um risco claro na parede se confunde com a escrita) */;
  corte ??= masonry({ rows: [20, 30], blocks: [34, 66], seed: 5103, theme: TEMA5, tint: 1, cracks: 0.3 }).map;
  const cor = new THREE.Color().setScalar(o.claro ?? 1);
  const m = baixa
    ? new THREE.MeshLambertMaterial({ color: cor })
    : new THREE.MeshPhongMaterial({ color: cor, shininess: 46, specular: new THREE.Color(0x2c2740).multiplyScalar(o.brilho ?? 1) });
  const [a, b] = o.lavra ?? [-9999, -9998];
  const u = { uStrata: { value: strata }, uCorte: { value: corte }, uLavra: { value: new THREE.Vector2(a, b) }, uSulcos: { value: o.sulcos ?? 1 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, u);
    VS5(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRIO}\nuniform sampler2D uStrata; uniform sampler2D uCorte; uniform vec2 uLavra; uniform float uSulcos;`)
      .replace(
        '#include <map_fragment>',
        `
        vec3 g5 = abs(normalize(vG5));
        vec2 q5 = g5.y > 0.7 ? vP5.xz : g5.x > g5.z ? vP5.zy : vP5.xy;
        // as camadas correm deitadas, meio tortas
        float onda = sin(q5.x * 0.42 + vP5.y * 0.2) * 0.22 + sin(q5.x * 1.1 + 2.0) * 0.06;
        vec3 liso = texture2D(uStrata, vec2(q5.x, q5.y + onda) / 4.0).rgb;
        float w5 = (q5.y + onda) / 1.35;
        float suco = 0.5 + 0.5 * sin(w5 * 6.2832);
        suco = g5.y > 0.7 ? 0.7 : suco;
        liso = mix(liso, vec3(dot(liso, vec3(0.34))) * vec3(1.08, 1.0, 0.98), ${o.neutra ? '0.85' : '0.0'});
        liso *= mix(1.0, 0.8 + 0.32 * suco, uSulcos);
        vec3 lav = texture2D(uCorte, q5 / ${ST.toFixed(2)}).rgb;
        // onde ainda é lavrada: some para o sul, e antes embaixo do que em cima
        float l5 = 1.0 - smoothstep(uLavra.x, uLavra.y, vP5.z + (1.0 - smoothstep(0.0, 3.4, vP5.y)) * 3.0 + sin(vP5.y * 2.1 + q5.x * 1.3) * 0.5);
        l5 = smoothstep(0.35, 0.6, l5 + (liso.g - 0.13) * 1.2);
        diffuseColor.rgb *= mix(liso, lav, l5);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = normalize(normal + (viewMatrix * vec4(0.0, cos(w5 * 6.2832) * 0.34 * (1.0 - l5) * uSulcos * step(g5.y, 0.7), 0.0, 0.0)).xyz);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 n = normalize(vG5);
          float f = daAgua(vP5, n);
          float r = ${baixa ? '0.0' : 'f > 0.12 && vP5.y < 3.0 ? min(1.5, pow(rede5(mod(q5 * vec2(0.9, 0.6), 6.2832) - 25.0, uT * 0.4), 1.3)) * f * 1.3 : 0.0'};
          // e o frio que vem de lugar nenhum: de cima para baixo, mais no liso
          float c = (0.24 + 0.14 * n.y) * exp(-max(vP5.y - 1.0, 0.0) / 5.5);
          totalEmissiveRadiance += diffuseColor.rgb * uFrio * (c + f * 1.1 + r) * uDimA;
        }`,
      )
      .replace('#include <opaque_fragment>', `outgoingLight = frio5(outgoingLight, ${(o.neutra ? 0.35 : 1).toFixed(2)});\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `rocha5|${baixa ? 0 : 1}|${o.neutra ? 1 : 0}`;
  return m;
}

// ══ O CHÃO QUE ESCORREGA ══ a tela inteira da sala: X0..X1 × Z0..Z1. `lajeado` = [z com lajes lavradas, z sem]; `placas` = os lugares das palavras
// O ESPELHO (a s3): o chão liso devolve o que está de pé num plano só (z = `z`): até 9 coisas, cada uma x, meia largura, y de baixo, y de cima; `passo` > 0 = uma
// fiada de pedras de `passo` em `passo` m. A sala escreve em `coisas` a cada quadro. É conta: nenhum desenho a mais. (Alfa da cor = a força)
export interface Espelho5 {
  z: number;
  coisas: { value: THREE.Vector4[] };
  cores: { value: THREE.Vector4[] }; // r, g, b, passo
  aspero: number; // quanto a pedra áspera também devolve (0 a 1)
}
export const NESPELHO = 9;
const PXM = 48;
// (para a sala que pinta o próprio chão: a cor, o LISO (0 = áspero; as duas telas nas mesmas medidas), metros → pixels e o acaso dela)
export interface Telas5 {
  g: CanvasRenderingContext2D;
  mg: CanvasRenderingContext2D;
  px: (x: number) => number;
  pz: (z: number) => number;
  m: number;
  r: () => number;
}
const hexa = (r: number, g: number, b: number, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
export function chao5(
  U: Luz5,
  C: { X0: number; X1: number; Z0: number; Z1: number },
  o: { paradas: ParadaSala[]; faixas: string[][]; larg: number; lajeado?: [number, number]; placas?: [number, number][]; molhado?: number[][]; seed: number; espelho?: Espelho5; pinta?: (t: Telas5) => void },
) {
  const W = Math.round((C.X1 - C.X0) * PXM);
  const H = Math.round((C.Z1 - C.Z0) * PXM);
  const tela = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')!] as const;
  };
  const r = rng(o.seed);
  const px = (x: number) => (x - C.X0) * PXM;
  const pz = (z: number) => (z - C.Z0) * PXM;
  // a pedra ÁSPERA: escura, fosca, picada
  const N = 128;
  const [tc, tg] = tela(N, N);
  {
    const im = tg.createImageData(N, N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        // (o ruído fecha no ladrilho: dois tempos misturados na borda)
        const f = (u: number, v: number) => noise3(u * 0.09, v * 0.09, o.seed) * 0.22 + noise3(u * 0.3, v * 0.3, o.seed, 2) * 0.16;
        const [a, b] = [x / N, y / N];
        const n = f(x, y) * (1 - a) * (1 - b) + f(x - N, y) * a * (1 - b) + f(x, y - N) * (1 - a) * b + f(x - N, y - N) * a * b;
        let k = 0.92 + n;
        const p = r();
        if (p < 0.035) k *= 0.62;
        else if (p < 0.07) k *= 1.25;
        const i = (y * N + x) * 4;
        im.data[i] = 62 * k;
        im.data[i + 1] = 56 * k;
        im.data[i + 2] = 78 * k;
        im.data[i + 3] = 255;
      }
    tg.putImageData(im, 0, 0);
  }
  const [c, g] = tela(W, H);
  g.fillStyle = g.createPattern(tc, 'repeat')!;
  g.fillRect(0, 0, W, H);
  // as manchas grandes e as rachaduras (curtas, escuras, com a beira clara)
  for (let i = 0; i < 26; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(20,17,30,0.16)' : 'rgba(130,122,160,0.07)';
    g.beginPath();
    g.ellipse(r() * W, r() * H, 40 + r() * 90, 24 + r() * 50, r() * 3, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 34; i++) {
    let [x, y, a] = [r() * W, r() * H, r() * 7];
    for (let k = 0; k < 34 + r() * 50; k++) { // (traço cheio: pontilhada, a rachadura se confundiria com um rastro)
      g.fillStyle = '#17131f';
      g.fillRect(Math.round(x), Math.round(y), 2, 2);
      g.fillStyle = 'rgba(140,130,170,0.35)';
      g.fillRect(Math.round(x) + 1, Math.round(y) + 2, 2, 1);
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * 1.4;
      y += Math.sin(a) * 1.4;
    }
  }
  // as LAJES da cidade, que se perdem na rocha
  if (o.lajeado) {
    const [z0, z1] = o.lajeado;
    for (let z = C.Z0, j = 0; z < z1; z += 0.95 + (j % 3) * 0.16, j++) {
      const a = 1 - ss(z, z0, z1);
      if (a <= 0) break;
      g.fillStyle = hexa(16, 13, 24, 0.85 * a);
      g.fillRect(0, pz(z), W, 3);
      g.fillStyle = hexa(150, 140, 182, 0.3 * a);
      g.fillRect(0, pz(z) + 3, W, 1);
      for (let x = C.X0 + r() * 1.4; x < C.X1; x += 1 + r() * 1.1) {
        g.fillStyle = hexa(16, 13, 24, 0.85 * a);
        g.fillRect(px(x), pz(z), 3, (0.95 + (j % 3) * 0.16) * PXM);
      }
    }
  }
  // O LISO: a 2ª tela (24 px por metro): 0 = áspero
  const [mc, mg] = tela(W / 2, H / 2);
  mg.scale(0.5, 0.5);
  mg.fillStyle = '#000';
  mg.fillRect(0, 0, W, H);
  o.pinta?.({ g, mg, px, pz, m: PXM, r }); // (o que só esta sala tem no chão: por cima das lajes, por baixo das faixas)
  // a beira molhada do sulco d'água
  for (const [x0, z0, x1, z1] of o.molhado ?? [])
    for (let k = 6; k > 0; k--) {
      const d = k * 0.07 * PXM;
      g.fillStyle = 'rgba(14,12,24,0.1)';
      g.fillRect(px(x0) - d, pz(z0) - d, (x1 - x0) * PXM + 2 * d, (z1 - z0) * PXM + 2 * d);
      mg.fillStyle = `rgba(90,90,90,0.12)`;
      mg.fillRect(px(x0) - d, pz(z0) - d, (x1 - x0) * PXM + 2 * d, (z1 - z0) * PXM + 2 * d);
    }
  // AS FAIXAS: um sulco gasto. Primeiro a beirada inteira (a quina clara, a sombra de dentro), depois o fundo claro, depois os riscos
  const P = new Map(o.paradas.map((p) => [p.id, p.p]));
  const F = o.faixas.map(([a, b]) => {
    const [p, q] = [P.get(a)!, P.get(b)!];
    return { x0: Math.min(p[0], q[0]), z0: Math.min(p[1], q[1]), x1: Math.max(p[0], q[0]), z1: Math.max(p[1], q[1]), emX: p[1] === q[1], p, q };
  });
  const h = o.larg / 2;
  const reto = (G: CanvasRenderingContext2D, f: (typeof F)[number], e: number, dy = 0) => {
    const R = (h + e) * PXM;
    G.beginPath();
    G.roundRect(px(f.x0) - R, pz(f.z0) - R + dy, (f.x1 - f.x0) * PXM + 2 * R, (f.z1 - f.z0) * PXM + 2 * R, Math.max(4, R * 0.55));
    G.fill();
  };
  g.fillStyle = 'rgba(18,15,28,0.55)';
  for (const f of F) reto(g, f, 0.07);
  g.fillStyle = '#c0b8dc';
  for (const f of F) reto(g, f, 0.015, 2);
  g.fillStyle = '#1c1828';
  for (const f of F) reto(g, f, 0, -1);
  g.fillStyle = '#5c5479';
  for (const f of F) reto(g, f, -0.05);
  g.fillStyle = '#6d6590';
  for (const f of F) reto(g, f, -0.11);
  g.fillStyle = '#7a719c';
  for (const f of F) reto(g, f, -0.2);
  // (o miolo, mais fundo e mais escuro: é por ele que o rastro violeta corre, e tem de saltar)
  g.fillStyle = '#4a4366';
  for (const f of F) reto(g, f, -(h - 0.17));
  // (riscos compridos de quem escorregou, ao longo de cada faixa)
  for (const f of F) {
    const L = (f.emX ? f.x1 - f.x0 : f.z1 - f.z0) * PXM;
    for (let k = 0; k < 16; k++) {
      const u = (r() - 0.5) * 2 * (h - 0.1) * PXM;
      const s = r() * L * 0.7;
      const l = (0.2 + r() * 0.5) * L;
      g.fillStyle = r() < 0.55 ? 'rgba(178,168,212,0.4)' : 'rgba(52,46,74,0.4)';
      if (f.emX) g.fillRect(px(f.x0) + s, pz(f.z0) + u, Math.min(l, L - s), 1);
      else g.fillRect(px(f.x0) + u, pz(f.z0) + s, 1, Math.min(l, L - s));
    }
  }
  mg.fillStyle = '#b0b0b0';
  for (const f of F) reto(mg, f, -0.03);
  // UM RISCO POR METRO (entre as paradas): talhado, escuro, com a quina clara
  for (const f of F) {
    const m = Math.round(Math.hypot(f.q[0] - f.p[0], f.q[1] - f.p[1]));
    for (let k = 1; k < m; k++) {
      const [x, z] = [px(f.p[0] + ((f.q[0] - f.p[0]) * k) / m), pz(f.p[1] + ((f.q[1] - f.p[1]) * k) / m)];
      const R = (h - 0.05) * PXM;
      for (const [cor, d, e] of [['#171322', -1, 3], ['#c8c0e2', 2, 1]] as const) {
        g.fillStyle = cor;
        if (f.emX) g.fillRect(x + d, z - R, e, 2 * R);
        else g.fillRect(x - R, z + d, 2 * R, e);
      }
    }
  }
  // OS ENCAIXES: o lugar redondo e fundo onde o dado descansa
  const roda = (G: CanvasRenderingContext2D, x: number, z: number, R: number, cor: string, dx = 0, dz = 0) => {
    G.fillStyle = cor;
    G.beginPath();
    G.arc(px(x) + dx, pz(z) + dz, R * PXM, 0, 7);
    G.fill();
  };
  for (const { p: [x, z] } of o.paradas) {
    roda(g, x, z, 0.31, '#d2cbe8', 0, 1);
    roda(g, x, z, 0.3, '#17131f', 0, -1);
    roda(g, x, z, 0.255, '#5a527a', 0, 1);
    roda(g, x, z, 0.21, '#a39ac4', 0, 2);
    roda(g, x, z, 0.12, '#bdb4da', 0, 2);
    roda(mg, x, z, 0.3, '#ffffff');
  }
  // AS PLACAS das palavras (s2): uma laje escura embutida, com a quina clara: a cal se lê nela
  for (const [x, z] of o.placas ?? []) {
    const R = 0.34 * PXM;
    for (const [cor, e, d] of [['#0f0c17', 3, 0], ['#9a90bc', 1, 1], ['#2b2539', 0, 0], ['#332d44', -3, 0]] as const) {
      g.fillStyle = cor;
      g.fillRect(px(x) - R - e, pz(z) - R - e + d, 2 * (R + e), 2 * (R + e));
    }
    mg.fillStyle = '#000';
    mg.fillRect(px(x) - R, pz(z) - R, 2 * R, 2 * R);
  }
  const map = pxTex(c, false);
  const liso = pxTex(mc, false);
  liso.colorSpace = THREE.NoColorSpace;
  liso.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  const baixa = aguaQual().q === 'baixa';
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const esp = o.espelho && !baixa ? o.espelho : null;
  const u = { ...(esp ? { uEspZ: { value: esp.z }, uEsp: esp.coisas, uEspC: esp.cores } : {}), uMapa: { value: map }, uLiso: { value: liso }, uCaixa: { value: new THREE.Vector4(C.X0, C.Z0, C.X1 - C.X0, C.Z1 - C.Z0) } };
  // (o espelho, fora do texto do shader: as salas que não o têm não pagam por ele)
  const espU = esp ? `uniform float uEspZ; uniform vec4 uEsp[${NESPELHO}]; uniform vec4 uEspC[${NESPELHO}];` : '';
  const aspero = esp ? esp.aspero.toFixed(2) : '';
  const espGL = !esp ? '' : `
          // O ESPELHO: o raio devolvido até o plano da balança; a pedra gasta não é plana, e o que está longe treme mais
          if (R.z > 0.02 && vP5.z < uEspZ) {
            float L5 = (uEspZ - vP5.z) / R.z;
            float tr = sin(vP5.x * 5.0 + vP5.z * 2.0) + sin(vP5.z * 7.0 - vP5.x * 3.0);
            vec2 h5 = vec2(vP5.x + R.x * L5 + tr * 0.012 * min(L5, 6.0), R.y * L5 + tr * 0.01 * min(L5, 6.0));
            vec3 e5 = vec3(0.0);
            for (int i = 0; i < ${NESPELHO}; i++) {
              vec4 q = uEsp[i];
              if (abs(h5.x - q.x) > q.y || h5.y < q.z || h5.y > q.w) continue;
              float p5 = uEspC[i].w;
              e5 = p5 > 0.0 && mod(h5.y - q.z, p5) > 0.37 ? e5 : uEspC[i].rgb;
            }
            float fr = 0.2 + 0.8 * pow(1.0 - max(R.y, 0.0), 2.0);
            totalEmissiveRadiance += e5 * fr * mix(${aspero}, 0.7, liso5) * uDimA;
          }`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, u);
    VS5(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRIO}\nuniform sampler2D uMapa; uniform sampler2D uLiso; uniform vec4 uCaixa; uniform vec4 uFogo[${NF}];${espU}${FINO_GLSL}`)
      .replace('#include <map_fragment>', `vec2 q5 = vec2((vP5.x - uCaixa.x) / uCaixa.z, 1.0 - (vP5.z - uCaixa.y) / uCaixa.w);\n diffuseColor.rgb *= ${FINO ? 'pixelFino(uMapa, q5)' : 'texture2D(uMapa, q5).rgb'}; float liso5 = texture2D(uLiso, q5).r;`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float f = daAgua(vP5, vec3(0.0, 1.0, 0.0));
          totalEmissiveRadiance += diffuseColor.rgb * uFrio * (0.36 + f * 0.8 + liso5 * 0.36) * uDimA;
          // O BRILHO COMPRIDO: cada chama espelhada na pedra lisa, esticada na direção do olho
          vec3 R = normalize(vP5 - vE5); R.y = -R.y;
          vec2 Rh = normalize(R.xz);
          vec3 s5 = vec3(0.0);
          for (int i = 0; i < ${baixa ? 4 : NF}; i++) {
            if (uFogo[i].w <= 0.0) continue;
            vec3 F = uFogo[i].xyz - vP5;
            float dh = length(F.xz);
            float ao = dot(Rh, F.xz);
            if (ao <= 0.0) continue;
            float de = abs(Rh.x * F.z - Rh.y * F.x) / (0.16 + dh * 0.05);
            float dv = (R.y * dh / max(length(R.xz), 0.05) - F.y) / (0.7 + dh * 0.3);
            s5 += vec3(1.0, 0.62, 0.3) * uFogo[i].w * exp(-de * de - dv * dv) / (1.0 + dh * 0.12);
          }
          totalEmissiveRadiance += s5 * liso5 * liso5 * 0.75 * uDimA;
          // e o frio de cima, no raso
          totalEmissiveRadiance += uFrio * liso5 * pow(1.0 - max(R.y, 0.0), 4.0) * 0.16 * uDimA;${espGL}
        }`,
      )
      .replace('#include <opaque_fragment>', 'outgoingLight = frio5(outgoingLight, 0.9);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `chao5|${baixa ? 0 : 1}|${aspero}`;
  return m;
}

// ══ O QUE TIRA A CARA DE CAIXA ══ os cantos de cima a baixo e a curva do alto das paredes: a rocha gasta não tem quina. Os cantos seguram o jogador e o dado,
// em degraus que seguem a curva.
export function curvas(X0: number, X1: number, Z0: number, Z1: number, H: number, boxes: Box[], rects: Rect[], o: { r?: number; alto?: number; altoS?: number; cantos?: [number, number][] } = {}) { // (`altoS`: a curva da parede do sul, quando o alto dela não é das outras)
  const gs: THREE.BufferGeometry[] = [];
  const R = o.r ?? 0.85;
  const folha = (P: (u: number, v: number) => THREE.Vector3, nu: number, nv: number, dentro: THREE.Vector3) => {
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        pos.push(...P(i / nu, j / nv).toArray());
        if (i < nu && j < nv) {
          const a = j * (nu + 1) + i;
          idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal as THREE.BufferAttribute, Math.floor(pos.length / 6));
    if (n.dot(dentro.clone().sub(P(0.5, 0.5))) < 0) {
      g.setIndex(idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]]));
      g.computeVertexNormals();
    }
    gs.push(g);
  };
  const meio = V((X0 + X1) / 2, H / 2, (Z0 + Z1) / 2);
  for (const [sx, sz] of o.cantos ?? [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const [cx, cz] = [(sx < 0 ? X0 : X1) - sx * R, (sz < 0 ? Z0 : Z1) - sz * R];
    const N = 6;
    for (let i = 0; i < N; i++) {
      // (a fatia i, contada da parede: até onde a curva come o canto nela)
      const [d0, d1] = [(i / N) * R * 0.8, ((i + 1) / N) * R * 0.8];
      const f = R - Math.sqrt(R * R - (R - d0) ** 2);
      if (f < 0.02) continue;
      const [xa, xb] = [cx + sx * (R - d0), cx + sx * (R - d1)];
      const [za, zb] = [cz + sz * R, cz + sz * (R - f)];
      boxes.push({ min: V(Math.min(xa, xb), -0.4, Math.min(za, zb)), max: V(Math.max(xa, xb), H, Math.max(za, zb)) });
      rects.push([Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb)]);
    }
    folha((u, v) => {
      const a = (u * Math.PI) / 2;
      const k = R * (1 + 0.05 * fbm(cx, v * H * 0.5, cz + u, 5, 2)) + 0.01;
      return V(cx + sx * Math.cos(a) * k, v * H, cz + sz * Math.sin(a) * k);
    }, 5, 8, V(meio.x, H / 2, meio.z));
  }
  // o alto: a parede vira teto numa curva, com a borda meio torta
  const alto = (a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, A = o.alto ?? 1.7) => {
    const L = a.distanceTo(b);
    folha((u, v) => {
      const p = a.clone().lerp(b, u);
      const k = A * (1 + 0.28 * noise3(p.x * 0.35, 3, p.z * 0.35, 9));
      const t = (v * Math.PI) / 2;
      return p.addScaledVector(n, k * (1 - Math.cos(t)) - 0.01).setY(H + 0.01 - k * (1 - Math.sin(t)));
    }, Math.round(L / 0.9), 5, meio);
  };
  alto(V(X0, 0, Z0), V(X1, 0, Z0), V(0, 0, 1));
  alto(V(X0, 0, Z1), V(X1, 0, Z1), V(0, 0, -1), o.altoS);
  alto(V(X0, 0, Z0), V(X0, 0, Z1), V(1, 0, 0));
  alto(V(X1, 0, Z0), V(X1, 0, Z1), V(-1, 0, 0));
  return mergeGeometries(gs)!;
}

// ══ A CALHA DOS ECOS ══ na parede do sul, alta: entra pela parede oeste e sai pela leste. A mesma calha atravessa as duas salas e vai dar no abismo.
// Quem passa por ela não sabe que alguém olha: três vultos sentados, sempre os mesmos três, na mesma ordem e com as mesmas esperas
const SENTADO: EcoPose = { sit: 0.94, seat: 0.14, lean: -0.5, head: 0.35, armR: [-0.35, 0.3, 0.1], armL: [-0.35, 0.3, 0.1], legR: [0.05, -1.32], legL: [0.12, -1.18] };
const PASSAM: { t: number; esc: number; pose: EcoPose }[] = [
  { t: 0, esc: 1, pose: SENTADO },
  { t: 2.3, esc: 0.7, pose: { ...SENTADO, lean: -0.3, armR: [2.7, 0.25, 0.2], armL: [2.6, 0.3, 0.25] } }, // (uma criança, de braços para cima)
  { t: 5.4, esc: 0.94, pose: { ...SENTADO, lean: -0.68, head: 0.6 } },
];
const LACO = 15;
export function calhaDosEcos(kit: Kit, U: Luz5, boxes: Box[], o: { x0: number; x1: number; z: number; y0: number; y1: number; passo?: number }) {
  const L = o.x1 - o.x0;
  const fundo = (x: number) => {
    const u = (x - o.x0) / L;
    return o.y0 + (o.y1 - o.y0) * (u * 0.75 + 0.25 * u * u) + Math.sin(u * 9) * 0.03;
  };
  // o perfil: (para fora da parede, altura): por dentro da parede à beirada, e por baixo de volta
  const dentro: [number, number][] = [[0, 0.62], [0.03, 0.34], [0.12, 0.13], [0.28, 0.02], [0.48, 0], [0.68, 0.05], [0.84, 0.12], [0.93, 0.2]];
  const fora: [number, number][] = [[0.93, 0.2], [1.0, 0.24], [1.08, 0.2], [1.1, 0.08], [1.02, -0.06], [0.8, -0.26], [0.45, -0.42], [0, -0.62]];
  const varre = (pf: [number, number][]) => {
    const n = Math.round(L / 0.6);
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    let ac = 0;
    const s = pf.map((p, i) => (ac += i ? Math.hypot(p[0] - pf[i - 1][0], p[1] - pf[i - 1][1]) : 0));
    for (let i = 0; i <= n; i++) {
      const x = o.x0 + (L * i) / n;
      pf.forEach(([a, h], j) => {
        const w = pf === fora && j > 1 ? noise3(x * 0.5, j * 0.7, 3, 41) * 0.09 : 0;
        pos.push(x, fundo(x) + h + w, o.z - a - w);
        uv.push((s[j] - ac / 2) / 4 + 0.5, x / 4);
        if (i < n && j < pf.length - 1) {
          const k = i * pf.length + j;
          idx.push(k, k + 1, k + pf.length, k + 1, k + pf.length + 1, k + pf.length);
        }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  riscos ??= slideTexture(53);
  const poli = polished(riscos, 0x9c94d4, 90, 0x4a4470);
  poli.side = THREE.DoubleSide;
  const tudo = [new THREE.Mesh(varre(dentro), poli), new THREE.Mesh(varre(fora), rocha5(U, { claro: 1.15, brilho: 1.4 }))];
  for (const m of tudo) {
    m.userData.noShadow = true;
    m.userData.noCollide = true; // (as caixas embaixo seguram o dado)
    m.receiveShadow = true;
    kit.group.add(m);
  }
  // as duas bocas: o buraco redondo por onde ela entra e por onde some
  const boca = new THREE.MeshBasicMaterial({ color: 0x05040a });
  const aro = rocha5(U, { claro: 1.6, brilho: 1.6, sulcos: 0 });
  for (const [x, d] of [[o.x0, 1], [o.x1, -1]] as const) {
    const y = fundo(x) + 0.55;
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.82, 16).rotateY((d * Math.PI) / 2), boca);
    e.position.set(x + d * 0.03, y, o.z - 0.56);
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.13, 6, 18).rotateY(Math.PI / 2), aro);
    a.position.set(x + d * 0.02, y, o.z - 0.56);
    for (const m of [e, a]) {
      m.userData.noShadow = m.userData.noCollide = m.userData.noPlan = true;
      kit.group.add(m);
    }
  }
  for (let i = 0; i < 7; i++) {
    const [a, b] = [o.x0 + (L * i) / 7, o.x0 + (L * (i + 1)) / 7];
    boxes.push({ min: V(a, fundo(b) - 0.5, o.z - 1.08), max: V(b, fundo(a) + 0.3, o.z) });
  }
  const ecos = PASSAM.map((p, i) => {
    const e = makeEco({ x: 0, z: o.z - 0.48, yaw: Math.PI / 2, keys: [[0, p.pose]], period: 9, n: 330, seed: 5301 + i, gain: 2.6 });
    e.points.scale.setScalar(p.esc * 1.12);
    e.points.visible = false;
    kit.group.add(e.points);
    return e;
  });
  return {
    mats: [poli],
    // `t` = o relógio da sala; `perto` = a sala está sendo vista (longe, nada se mexe)
    anda(t: number, perto: boolean) {
      ecos.forEach((e, i) => {
        const f = ((((t - PASSAM[i].t) % LACO) + LACO) % LACO) - 0;
        const x = o.x0 - 0.9 + 1.55 * f + 0.09 * f * f; // (ganha velocidade descendo)
        const on = perto && x < o.x1 + 0.9;
        e.points.visible = on;
        if (!on) return;
        e.points.position.set(x, fundo(THREE.MathUtils.clamp(x, o.x0, o.x1)) + 0.1, o.z - 0.56);
        e.points.rotation.z = Math.sin(f * 2.1 + i) * 0.03;
        e.update(t);
      });
    },
  };
}

// ══ A PEDRA PENDURADA (s2) ══ um pedregulho bruto (o contrário do liso: nada nele foi gasto), com duas cintas de ferro, a argola e a corrente grossa até o teto.
// Cabe na caixa w × h × d, com o pé no chão; a corrente é dele: sobe junto e some no teto
export function pedraPendurada(U: Luz5, ferro: THREE.Material, w: number, h: number, d: number, teto: number) {
  const G = new THREE.Group();
  // um ponto da casca, pela direção (de -1 a 1 nos três eixos): da caixa para o ovo, com as quinas comidas; o ruído, sempre para dentro
  const casca = (x: number, y: number, z: number, fora = 0) => {
    const e = Math.pow(Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4 + Math.abs(z) ** 3.4, 1 / 3.4) || 1;
    const [a, b, c] = [x / e, y / e, z / e];
    const k = 0.985 - 0.2 * Math.max(0, Math.min(1, 0.5 + 0.9 * fbm(a * 1.5, b * 1.5, c * 1.5, 77, 2)));
    return V(a * k * (w / 2) + Math.sign(a) * fora * Math.abs(a), Math.max(0, b * k * (h / 2) + h / 2) + (b > 0 ? fora * b : 0), c * k * (d / 2) + Math.sign(c) * fora * Math.abs(c));
  };
  const geo = new THREE.BoxGeometry(2, 2, 2, 5, 6, 6);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...casca(p.getX(i), p.getY(i), p.getZ(i)).toArray());
  const g = geo.toNonIndexed(); // (facetas: a pedra lascada)
  g.computeVertexNormals();
  const corpo = new THREE.Mesh(g, rocha5(U, { claro: 1.9, brilho: 0, sulcos: 0, neutra: true }));
  corpo.castShadow = corpo.receiveShadow = true;
  const F: THREE.BufferGeometry[] = [];
  const barra = (a: number, b: number, c: number, x: number, y: number, z: number) => F.push(new THREE.BoxGeometry(a, b, c).translate(x, y, z).toNonIndexed());
  // as duas cintas em cruz, coladas na casca, do chão ao alto e de volta
  for (const emX of [true, false]) {
    const q: THREE.Vector3[] = [];
    const L = 0.075;
    for (let i = 0; i <= 22; i++) {
      const a = -0.5 + (i / 22) * (Math.PI + 1); // (de um pé ao outro, por cima)
      const [u, y] = [Math.cos(a), Math.sin(a)];
      const c = casca(emX ? u : 0, y, emX ? 0 : u, 0.035);
      for (const s of [-L, L]) q.push(emX ? V(c.x, c.y, s) : V(s, c.y, c.z));
    }
    const pos: number[] = [];
    for (let i = 0; i < 22; i++) for (const k of [0, 1, 2, 1, 3, 2, 0, 2, 1, 1, 2, 3]) pos.push(...q[i * 2 + k].toArray());
    const f = new THREE.BufferGeometry();
    f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    f.computeVertexNormals();
    F.push(f);
  }
  const alto = casca(0, 1, 0).y;
  barra(0.34, 0.12, 0.34, 0, alto + 0.03, 0);
  F.push(new THREE.TorusGeometry(0.19, 0.05, 6, 14).translate(0, alto + 0.24, 0).toNonIndexed());
  F.push(chainGeometry([V(0, alto + 0.36, 0), V(0, teto + 0.3, 0)], 0.17, 0.032).toNonIndexed());
  for (const x of F) for (const k of Object.keys(x.attributes)) if (!['position', 'normal'].includes(k)) x.deleteAttribute(k);
  const fe = new THREE.Mesh(mergeGeometries(F)!, ferro);
  fe.userData.noCollide = true;
  G.add(corpo, fe);
  return { grupo: G, corpo };
}

// O PISO de uma sala com buracos (o sulco d'água, o poço): os retângulos que sobram, numa malha só (o desenho sai da posição: `chao5`)
export function pisoCom(C: { X0: number; X1: number; Z0: number; Z1: number }, buracos: number[][], mat: THREE.Material) {
  const xs = [...new Set([C.X0, C.X1, ...buracos.flatMap((b) => [b[0], b[2]])])].sort((a, b) => a - b);
  const zs = [...new Set([C.Z0, C.Z1, ...buracos.flatMap((b) => [b[1], b[3]])])].sort((a, b) => a - b);
  const gs: THREE.BufferGeometry[] = [];
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      const [x, z] = [(xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2];
      if (buracos.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3])) continue;
      gs.push(new THREE.PlaneGeometry(xs[i + 1] - xs[i], zs[j + 1] - zs[j]).rotateX(-Math.PI / 2).translate(x, 0, z));
    }
  const m = new THREE.Mesh(mergeGeometries(gs)!, mat);
  m.receiveShadow = true;
  return m;
}
