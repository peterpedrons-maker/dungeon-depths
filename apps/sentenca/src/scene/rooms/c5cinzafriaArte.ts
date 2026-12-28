// A ARTE DE «TERRA FIRME» (cap. 5, s14, chave «Cinza Fria»; docs/cap5/arte.md). O puzzle, as colisões das fogueiras e o bloco SALA ficam em c5cinzafria.ts.
//  · UM FORNO VELHO: um lugar baixo, de lajes compridas empilhadas, com uma abóbada pesada por cima e quatro costelas onde se prendem as vigas.
//  · O FOGO DEIXA RASTRO, E O RASTRO NÃO MENTE: fuligem na abóbada e cinza no chão só por cima e em volta das fogueiras que arderam, maiores quanto mais tempo
//    arderam. DOIS nunca ardeu: a pedra dele está limpa.
//  · AS TRÊS MARCAS têm cada uma a sua massa: um monte claro; tocos pretos partidos ao meio; toras castanhas inteiras.
//  · QUEM SE AQUECEU: esteiras, mantas, tigelas, a pá e o balde de quem varria.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { noise3, rng } from '../fundo';
import { aguaQual } from '../agua';
import type { Kit } from '../kit';
import type { Box, Rect } from '../types';
import type { Luz5, Telas5 } from './c5arte';
import { COR, dobrada, jarro, tigela, torno } from './c5quemvemlaArte';
import { Malha, pedraFunda, type Em, type Fogos, type PecaOpts, type PedraOpts } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const f1 = (v: number) => v.toFixed(4);
const ss = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);

// ══ A ABÓBADA ══ baixa, de lado a lado: nasce a `PE` nas paredes do oeste e do leste e fecha a `TOPO`
export const PE = 3.98;
export const TOPO = 6.3;
const MEIA = 8;
export const altoDaAbobada = (x: number) => PE + (TOPO - PE) * Math.sqrt(Math.max(0, 1 - Math.abs(x / MEIA) ** 2.6));
const COSTELAS = [-2.9, -7.3, -11.25, -16.85]; // (a 3ª fica fora da frase da porta: §325)

// ══ A PEDRA ══ a mesma da sala seguinte, mas seca; o frio só desce da fresta da fumaça. `FULIGEM`: x, z, o raio, a força
const NS = 9;
const FRESTA = { x: 0.2, z: -9.75, l: 0.34, c: 1.5 };
const FRIO14 = `(0.17 + 0.07 * N5.y + 0.36 * exp(-length(vec2(P5.x - ${f1(FRESTA.x)}, (P5.z + ${f1(-FRESTA.z)}) * 0.75)) / 4.2) * (0.55 + 0.45 * N5.y))`;
export function pedra14(U: Luz5, F: Fogos, fuligem: number[][], o: Partial<PedraOpts> = {}) {
  const m = pedraFunda(U, F, { frio: FRIO14, ...o });
  const uSuja = { value: Array.from({ length: NS }, (_, i) => new THREE.Vector4(...((fuligem[i] ?? [0, 0, 0.01, 0]) as [number, number, number, number]))) };
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    sh.uniforms.uSuja = uSuja;
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uOrig;', `uniform vec4 uSuja[${NS}]; uniform vec3 uOrig;`).replace(
      '#include <normal_fragment_maps>',
      `{ // a fumaça sobe e abre: a mancha é maior quanto mais alto, e a beira dela segue a pedra
        float su = 0.0;
        for (int i = 0; i < ${NS}; i++) {
          float R = uSuja[i].z * (0.42 + 0.145 * P5.y);
          float d = length(P5.xz - uSuja[i].xy) / max(R, 0.01) + 0.34 * (ru5(q5 * 7.0 + 3.0) - 0.5) + 0.26 * (ru5(q5 * 26.0) - 0.5);
          su = max(su, uSuja[i].w * smoothstep(2.6, 4.6, P5.y) * (0.62 * (1.0 - smoothstep(0.78, 0.92, d)) + 0.38 * (1.0 - smoothstep(0.4, 0.52, d))));
        }
        diffuseColor.rgb *= 1.0 - 0.86 * su;
      }
      #include <normal_fragment_maps>`,
    );
  };
  m.customProgramCacheKey = () => `forno|${chave}`;
  return m;
}

// ══ AS COISAS ══ um material só para o que não é pedra: a cor vem na malha. `some` = a altura (na sala) acima da qual não se desenha (a corrente que entra na roldana)
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
export function coisas14(U: Luz5, some?: number) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh: Sh) => {
    sh.uniforms.uOrig = U.uOrig;
    sh.uniforms.uDimA = U.uDimA;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY5; uniform vec3 uOrig;').replace('#include <project_vertex>', '#include <project_vertex>\nvY5 = (modelMatrix * vec4(transformed, 1.0)).y - uOrig.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vY5; uniform float uDimA;')
      .replace('#include <map_fragment>', some === undefined ? '' : `if (vY5 > ${f1(some)}) discard;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.2, 0.19, 0.23) * uDimA;')
      .replace('#include <opaque_fragment>', '{ float lc = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight *= min(1.0, 0.62 / max(lc, 0.001)); }\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `coisas14|${some ?? ''}`;
  return m;
}
export type Tinta = number | ((x: number, y: number, z: number) => number | [number, number]); // a cor; ou a cor e o quanto dela
export function pinta(g: THREE.BufferGeometry, cor: Tinta, k = 1) {
  const q = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color();
  const p = q.attributes.position;
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 3) { // (uma cor por triângulo: em pixel, a mancha é chapada)
    const [x, y, z] = [0, 1, 2].map((e) => (p.array[i * 3 + e] + p.array[i * 3 + 3 + e] + p.array[i * 3 + 6 + e]) / 3);
    const v = typeof cor === 'number' ? cor : cor(x, y, z);
    c.set(typeof v === 'number' ? v : v[0]).multiplyScalar(k * (typeof v === 'number' ? 1 : v[1]));
    for (let j = 0; j < 3; j++) a.set([c.r, c.g, c.b], (i + j) * 3);
  }
  q.setAttribute('color', new THREE.BufferAttribute(a, 3));
  for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(n)) q.deleteAttribute(n);
  return q;
}
export const junta = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs)!;
const bx = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

const C14 = { ferro: 0x6a6480, ferro2: 0x857fa0, corda: 0xb08a58, corda2: 0x70502e, casca: 0x94683e, casca2: 0x6e4a2c, cerne: 0xd0a068, carvao: 0x100d12, carvao2: 0x2a252e, po: 0xf4f0f4, po2: 0xb8b2c0 };

// ── a corda: três fios torcidos, de y0 a y1 (na vertical, em 0,0) ──
export function corda(y0: number, y1: number, queimada = false) {
  const n = Math.max(3, Math.round((y1 - y0) / 0.13));
  const R = 0.042;
  const g = pinta(new THREE.CylinderGeometry(R, R, y1 - y0, 6, n).translate(0, (y0 + y1) / 2, 0), (x, y, z) => ((Math.floor((Math.atan2(z, x) / 6.2832) * 3 + y * 4.2) & 1) === 0 ? C14.corda : C14.corda2));
  if (!queimada) return g;
  // (a ponta que o fogo comeu: preta, desfiada)
  return junta([g, pinta(new THREE.CylinderGeometry(0.062, 0.05, 0.16, 6).translate(0, y0 + 0.04, 0), C14.carvao), ...[-1, 0, 1].map((k) => pinta(new THREE.ConeGeometry(0.02, 0.17, 4).rotateX(Math.PI).rotateZ(k * 0.4).translate(k * 0.035, y0 - 0.1, k * 0.012), C14.carvao))]);
}
// ── a corrente, da argola da pedra (y 0) para cima: o que passa da roldana não se desenha ──
export function corrente(alto: number) {
  const gs: THREE.BufferGeometry[] = [];
  const [L, W, E] = [0.17, 0.085, 0.026];
  for (let k = 0, y = 0; y < alto; k++, y += L - E * 1.6) {
    const q = [bx(E, L, E, -W / 2, L / 2, 0), bx(E, L, E, W / 2, L / 2, 0), bx(W, E, E, 0, E / 2, 0), bx(W, E, E, 0, L - E / 2, 0)].map((g) => pinta(g, k % 2 ? C14.ferro : C14.ferro2));
    gs.push(junta(q).rotateY(k % 2 ? 0.3 : 1.85).translate(0, y, 0));
  }
  return junta(gs);
}
// ── a viga de ferro entre duas roldanas, com o que a prende à abóbada ──
export function viga(a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const L = d.length();
  const ang = Math.atan2(d.x, d.z);
  const meio = a.clone().add(b).multiplyScalar(0.5);
  const gs = [pinta(bx(0.13, 0.035, L + 0.34, 0, 0.065, 0), C14.ferro2), pinta(bx(0.13, 0.035, L + 0.34, 0, -0.065, 0), C14.ferro2), pinta(bx(0.045, 0.12, L + 0.34), C14.ferro)];
  for (let k = 0; k <= Math.floor(L / 0.9); k++) gs.push(pinta(bx(0.16, 0.17, 0.05, 0, 0, -L / 2 + 0.3 + k * 0.9), C14.ferro));
  const out = gs.map((g) => g.rotateY(ang).translate(meio.x, meio.y, meio.z));
  for (const p of [a, b]) {
    const teto = altoDaAbobada(p.x) + 0.1;
    const roda = junta([pinta(new THREE.CylinderGeometry(0.19, 0.19, 0.035, 10).translate(0, 0.045, 0), C14.ferro2), pinta(new THREE.CylinderGeometry(0.19, 0.19, 0.035, 10).translate(0, -0.045, 0), C14.ferro2), pinta(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 8), 0x2c2838)]);
    out.push(roda.rotateZ(Math.PI / 2).rotateY(ang).translate(p.x, p.y - 0.16, p.z));
    out.push(pinta(bx(0.06, teto - p.y, 0.06, p.x, (teto + p.y) / 2, p.z), C14.ferro));
  }
  return out;
}

// ══ AS TRÊS MARCAS ══ (na mesa de meia largura `m`, com `n` achas; o chão delas é y 0)
const lugares = (n: number) => Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 0.36);
// a lenha crua: toras castanhas inteiras, com a casca e as pontas claras
export function lenhaCrua(m: number, n: number, seed: number) {
  const L = 2 * m * 0.9;
  const r = rng(seed);
  const tora = (c: number, R: number) => {
    const g = new THREE.CylinderGeometry(R * 0.93, R, c, 8, 4);
    const pts = g.attributes.position;
    for (let i = 0; i < pts.count; i++) if (Math.abs(pts.getY(i)) < c / 2 - 0.01) pts.setXYZ(i, pts.getX(i) * (0.94 + r() * 0.12), pts.getY(i), pts.getZ(i) * (0.94 + r() * 0.12));
    return pinta(g, (x, y, z) => (Math.abs(y) > c / 2 - 0.004 ? (Math.hypot(x, z) < R * 0.5 ? 0xb07e48 : C14.cerne) : r() < 0.36 ? C14.casca2 : C14.casca)).rotateZ(Math.PI / 2);
  };
  const gs = lugares(n).map((z) => tora(L * (0.96 + r() * 0.08), 0.125).rotateX(r() * 3).translate(0, 0.155, z));
  const cima = 2 * m * 0.84;
  gs.push(tora(cima, 0.105).rotateY(Math.PI / 2 + 0.12).translate(-m * 0.35, 0.375, 0));
  if (n > 2) gs.push(tora(cima, 0.1).rotateY(Math.PI / 2 - 0.16).translate(m * 0.32, 0.37, 0));
  return junta(gs);
}
// as achas que o fogo não acabou de comer: pretas, partidas ao meio, as pontas ainda nos cavaletes; pouca cinza
export function achasPretas(m: number, n: number, seed: number) {
  const r = rng(seed);
  const L = 2 * m * 0.9;
  const gs = [pinta(monte(m * 0.66, 0.07, seed, 0.3), () => (r() < 0.4 ? C14.po2 : 0x8a8492), 0.9)];
  lugares(n).forEach((z, k) => {
    for (const s of [-1, 1]) {
      const c = L * (0.33 + r() * 0.08);
      const g = new THREE.CylinderGeometry(0.05, 0.122, c, 7, 3);
      const q = pinta(g, (_x, y) => (y > c / 2 - 0.004 ? 0x8a8492 : r() < 0.3 ? C14.carvao2 : C14.carvao));
      gs.push(q.rotateZ((s * Math.PI) / 2).rotateY(s * (r() - 0.5) * 0.3).rotateZ(s * 0.16).translate(s * (L / 2 - c / 2), 0.125, z + (r() - 0.5) * 0.03 * k));
    }
  });
  gs.push(pinta(new THREE.CylinderGeometry(0.05, 0.1, m * 0.9, 6), () => (r() < 0.3 ? C14.carvao2 : C14.carvao)).rotateX(Math.PI / 2 - 0.12).rotateY(0.4).translate(m * 0.2, 0.25, 0));
  for (let k = 0; k < 7; k++) {
    const [a, d] = [r() * 6.3, m * (0.2 + r() * 0.45)];
    gs.push(pinta(new THREE.DodecahedronGeometry(0.045 + r() * 0.03), C14.carvao).translate(Math.cos(a) * d, 0.07, Math.sin(a) * d));
  }
  return junta(gs);
}
function monte(R: number, h: number, seed: number, plano = 0) {
  const [nu, nv] = [14, 5];
  const p: number[] = [];
  const at = (i: number, j: number) => {
    const a = (i / nu) * Math.PI * 2;
    const t = j / nv;
    const q = R * t * (1 + 0.13 * noise3(Math.cos(a) * 1.4, Math.sin(a) * 1.4, seed, 3));
    const y = h * Math.max(0, plano ? 1 - t ** 3 : (1 - t * t) ** 1.15 * (1 + 0.24 * noise3(Math.cos(a) * t * 2.4, Math.sin(a) * t * 2.4, seed, 5)));
    return [Math.cos(a) * q, y, Math.sin(a) * q];
  };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    p.push(...a, ...c, ...d);
    if (j) p.push(...a, ...b, ...c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const N = p.flatMap((_, i) => (i % 3 ? [] : V(p[i] * h, R * 0.9 * (plano ? 3 : 1), p[i + 2] * h).normalize().toArray())); // (macia: sem faceta)
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return g;
}
// a cinza inteira: um monte cheio e claro; nada de preto nele
export function cinzaInteira(m: number, seed: number) {
  const g = monte(m * 0.84, 0.3, seed);
  return pinta(g, (_x, y) => (y < 0.045 ? C14.po2 : C14.po));
}
// o cavalete: um pé e dois dentes, um por acha
const cavalete = (x: number, y: number, z: number) => [bx(0.075, 0.1, 0.27, x, y + 0.05, z), bx(0.075, 0.13, 0.055, x, y + 0.16, z - 0.108), bx(0.075, 0.13, 0.055, x, y + 0.16, z + 0.108)].map((g, i) => pinta(g, i ? C14.ferro2 : C14.ferro));

// ══ UMA PEDRA PENDURADA ══ um bloco bruto de quinas quebradas, cintado de ferro, com a argola; as quatro faces lisas são do nome
export function pedraPendurada(L: number, seed: number) {
  const m = new Malha(seed);
  const [h, a] = [L / 2, (L * 0.86) / 2];
  m.caixa(-h, -a, -h, h, a, h, { k: 2.6, q: 0.035, liso: 0.35, fundo: true });
  const f = h + 0.004;
  for (const y of [-a + 0.012, a - 0.05]) m.caixa(-f, y, -f, f, y + 0.038, f, { k: 0.5, q: 0.004, liso: 1, fundo: true });
  m.caixa(-0.05, a, -0.05, 0.05, a + 0.06, 0.05, { k: 0.7, q: 0.01, liso: 1 });
  return m.geo();
}

// ══ O CHÃO ══ terra batida e lajes gastas, com a cinza por cima. Onde se pisa, some; onde o fogo ardeu, há mais
export interface Fogueira14 { nome: string; achas: number; x: number; z: number; m: number; ardeu: number } // `ardeu`: quantos tempos (0 = nunca)
export const pinta14 = (M: Medidas14) => ({ g, mg, px, pz, m, r }: Telas5) => {
  const C = M.caixa;
  const P = 3; // (o grão da cinza: 3 px da tela, 6 cm)
  g.fillStyle = 'rgba(120,108,124,0.34)';
  g.fillRect(0, 0, px(C.X1), pz(C.Z1));
  // as lajes: grandes, tortas, quase enterradas
  for (let z = C.Z0, j = 0; z < C.Z1; j++) {
    const h = 1.15 + r() * 0.75;
    for (let x = C.X0 - r() * 1.4; x < C.X1; ) {
      const w = 1.3 + r() * 1.5;
      const p = [[x, z], [x + w, z], [x + w, z + h], [x, z + h]].map(([a, b]) => [px(a) + (r() - 0.5) * 6, pz(b) + (r() - 0.5) * 6]);
      const via = (e: number) => { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a + (i === 0 || i === 3 ? e : -e), b + (i < 2 ? e : -e))); g.closePath(); };
      const [cx, cz] = [x + w / 2, z + h / 2];
      const cidade = cx > 4.6 && cz < -11.4; // (perto da porta do leste as lajes são inteiras: ali começa a cidade)
      x += w;
      if (!cidade && noise3(cx * 0.5, cz * 0.5, 23) + (r() - 0.5) * 0.7 < 0.12) continue;
      via(1);
      g.fillStyle = r() < 0.5 ? `rgba(20,16,28,${0.06 + r() * 0.2})` : `rgba(168,154,172,${0.05 + r() * 0.13})`;
      g.fill();
      g.strokeStyle = 'rgba(15,12,21,0.62)';
      g.lineWidth = 3;
      g.stroke();
      via(3.5);
      g.strokeStyle = 'rgba(176,164,190,0.2)';
      g.lineWidth = 1;
      g.stroke();
    }
    z += h;
  }
  // os caminhos de quem anda ali (a cinza some deles) e as fogueiras
  const cam = M.caminhos;
  const aoCaminho = (x: number, z: number) => {
    let d = 9;
    for (const c of cam) for (let i = 1; i < c.length; i++) {
      const [ax, az, bx2, bz] = [...c[i - 1], ...c[i]];
      const [ux, uz] = [bx2 - ax, bz - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
      d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t));
    }
    return d;
  };
  for (let y = 0; y < pz(C.Z1); y += P) for (let q = 0; q < px(C.X1); q += P) {
    const [x, z] = [C.X0 + q / m, C.Z0 + y / m];
    const n = noise3(x * 0.55, z * 0.55, 14) * 0.6 + noise3(x * 2.1, z * 2.1, 14, 3) * 0.3 + (r() - 0.5) * 0.34;
    const parede = Math.min(x - C.X0, C.X1 - x, z - C.Z0, C.Z1 - z);
    let a = 0.16 + 0.3 * (1 - ss(0.1, 1.5, parede)) + n * 0.42; // (a poeira que ninguém varre, nos cantos)
    a -= 0.5 * (1 - ss(0.25, 0.8, aoCaminho(x, z)));
    let preto = 0;
    for (const f of M.fogueiras) {
      const d = Math.max(Math.abs(x - f.x), Math.abs(z - f.z)) * 0.55 + Math.hypot(x - f.x, z - f.z) * 0.45 - f.m;
      if (d < 0 || d > 2) continue;
      if (!f.ardeu) { a -= 0.6 * (1 - ss(0.5, 1.1, d)); continue; } // (em volta de quem nunca ardeu, a laje limpa)
      const R = 0.35 + 0.24 * f.ardeu;
      a += 0.75 * (1 - ss(R * 0.35, R, d + n * 0.5));
      preto = Math.max(preto, 1 - ss(0.04, 0.2, d + n * 0.16));
    }
    if (preto > 0.45) { g.fillStyle = `rgba(16,13,18,${0.75 * preto})`; g.fillRect(q, y, P, P); }
    else if (a > 0.3) { g.fillStyle = a > 0.55 && r() < 0.05 ? 'rgba(24,20,28,0.7)' : a > 0.72 ? 'rgba(196,186,192,0.46)' : a > 0.48 ? 'rgba(178,168,176,0.3)' : 'rgba(166,156,170,0.15)'; g.fillRect(q, y, P, P); }
  }
  // as pegadas: descem a escada e vão de fogo em fogo; param onde alguém se sentou
  for (const c of M.pegadas) for (let i = 1, pe = 1; i < c.length; i++) {
    const [ax, az, bx2, bz] = [...c[i - 1], ...c[i]];
    const L = Math.hypot(bx2 - ax, bz - az);
    const [ux, uz] = [(bx2 - ax) / L, (bz - az) / L];
    for (let s = 0.2; s < L; s += 0.42, pe = -pe) {
      const [x, z] = [ax + ux * s - uz * 0.1 * pe, az + uz * s + ux * 0.1 * pe];
      g.save();
      g.translate(px(x), pz(z));
      g.rotate(Math.atan2(uz, ux));
      g.fillStyle = 'rgba(30,25,36,0.72)';
      g.fillRect(-7, -3, 7, 5);
      g.fillRect(1, -3, 7, 6);
      g.fillStyle = 'rgba(214,206,216,0.35)';
      g.fillRect(-7, 3, 15, 1);
      g.restore();
    }
  }
  // a sombra do que está de pé
  const sombra = (x0: number, z0: number, x1: number, z1: number) => { for (let k = 5; k > 0; k--) { const e = k * 2.4; g.fillStyle = 'rgba(10,8,15,0.14)'; g.fillRect(px(x0) - e, pz(z0) - e, (x1 - x0) * m + 2 * e, (z1 - z0) * m + 2 * e); } };
  for (const f of M.fogueiras) sombra(f.x - f.m, f.z - f.m, f.x + f.m, f.z + f.m);
  sombra(C.X0, C.Z0, C.X0 + 0.02, C.Z1); sombra(C.X1 - 0.02, C.Z0, C.X1, C.Z1); sombra(C.X0, C.Z0, C.X1, C.Z0 + 0.02); sombra(C.X0, C.Z1 - 0.02, C.X1, C.Z1);
  void mg;
};

// ══ A SALA ══
export interface Medidas14 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  pat: { x0: number; z0: number; x1: number; z1: number; y: number };
  esc: { x0: number; x1: number; zLow: number; n: number };
  entrada: number;
  porta: number;
  verga: { y: number; meia: number };
  frase: { x0: number; x1: number; y0: number; y1: number };
  vao: { x0: number; x1: number; y0: number; y1: number };
  alto: number; // a mesa de uma fogueira
  fogueiras: Fogueira14[];
  caminhos: number[][][];
  pegadas: number[][][];
}
export function arteCinzaFria(kit: Kit, P: THREE.Material, COISA: THREE.Material, M: Medidas14, boxes: Box[], rects: Rect[]) {
  const baixa = aguaQual().q === 'baixa';
  const { X0, X1, Z0, Z1 } = M.caixa;
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const vao = (a: number, h: number, c: number, y: number, w = 1.27) => Math.abs(a - c) < w && (h < y + 1.7 || Math.hypot(a - c, h - y - 1.7) < w);
  const coisa: THREE.BufferGeometry[] = [];

  // A ROCHA VIVA, cavada em degraus deitados e gasta pela fumaça: sem junta nenhuma. `reta(a, h)` = 1 onde ela é lisa e não sai (a palavra, a porta, a tocha)
  const rocha = (m: Malha, em: Em, s: number, a0: number, a1: number, topo: (a: number) => number, alto: number, reta: (a: number, h: number) => number, fora: (a: number, h: number) => boolean) => {
    const cols = Math.round((a1 - a0) / (baixa ? 0.8 : 0.5));
    const A = Array.from({ length: cols + 1 }, (_, i) => a0 + ((a1 - a0) * (i + (i && i < cols ? (m.r() - 0.5) * 0.5 : 0))) / cols);
    const Y = [0];
    while (Y[Y.length - 1] < alto + 0.2) Y.push(Y[Y.length - 1] + 0.24 + m.r() * 0.46);
    // (a altura de cada degrau ondula; perto do que é liso, não)
    const yDe = (i: number, j: number) => (j === 0 ? 0 : Math.min(topo(A[i]) + 0.3, Y[j] + 0.3 * noise3(A[i] * 0.33, j * 0.7, s, 3) + (m.r() - 0.5) * 0.03));
    const g = Y.map((_, j) => A.map((_a, i) => yDe(i, j)));
    const sai = Y.map((_, j) => (j % 2 ? 0.55 : 0) + m.r() * 0.45); // (um sai, o de cima recua: os degraus se leem de longe)
    const dDe = (i: number, j: number) => {
      const [x, h] = [A[i], (g[j][i] + g[j + 1][i]) / 2];
      const n = noise3(x * 0.45, j * 2.7, s, 7);
      const canto = 1 - ss(0.1, 1.5, Math.min(x - a0, a1 - x));
      const pe = 1 - ss(0.15, 0.75, h);
      const d = 0.02 + 0.13 * sai[j] + 0.06 * n + 0.05 * pe + (0.1 + 0.1 * n) * canto + ss(1.9, 3.9, h) * (0.24 + 0.2 * noise3(x * 0.4, j * 1.9, s, 9));
      return Math.max(0.006, d) * (1 - reta(x, h)) + 0.006;
    };
    const D = Y.slice(1).map((_, j) => A.map((_a, i) => dDe(i, j)));
    const [ou, ov] = [m.r() * 3, m.r() * 3];
    const pt = (i: number, h: number, d: number) => em(A[i], h, d);
    const uv = (i: number, h: number, d = 0): [number, number] => [A[i] / 4 + ou, (h + d) / 4 + ov];
    const n = em(0, 0, 1).sub(em(0, 0, 0));
    for (let j = 0; j < Y.length - 1; j++) {
      const k0 = 0.8 + m.r() * 0.6;
      for (let i = 0; i < cols; i++) {
        const [h0, h1, h2, h3] = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
        const [am, hm] = [(A[i] + A[i + 1]) / 2, (h0 + h1 + h2 + h3) / 4];
        if (h3 - h0 < 0.02 && h2 - h1 < 0.02) continue;
        if (fora(am, hm)) continue;
        const k = k0 * (0.93 + m.r() * 0.14);
        const q = Math.min(0.06, (h3 - h0) * 0.3);
        const [d0, d1] = [D[j][i], D[j][i + 1]];
        m.face([pt(i, h0, d0), pt(i + 1, h1, d1), pt(i + 1, h2 - q, d1), pt(i, h3 - q, d0)], n, k, [uv(i, h0), uv(i + 1, h1), uv(i + 1, h2 - q), uv(i, h3 - q)], 0.88);
        if (j >= D.length - 1) continue;
        const [e0, e1] = [D[j + 1][i], D[j + 1][i + 1]];
        const sobe = e0 + e1 < d0 + d1; // (o de cima recua: um degrau, que pega a luz; senão, a barriga dele, na sombra)
        m.face([pt(i, h3 - q, d0), pt(i + 1, h2 - q, d1), pt(i + 1, h2, sobe ? (d1 + e1) / 2 : d1), pt(i, h3, sobe ? (d0 + e0) / 2 : d0)], n.clone().add(V(0, 0.5, 0)), k * (sobe ? 1.9 : 0.75), [uv(i, h3), uv(i + 1, h2), uv(i + 1, h2, q), uv(i, h3, q)], 0.9);
        m.face([pt(i, h3, sobe ? (d0 + e0) / 2 : d0), pt(i + 1, h2, sobe ? (d1 + e1) / 2 : d1), pt(i + 1, h2, e1), pt(i, h3, e0)], V(0, sobe ? 1 : -1, 0), k * (sobe ? 2.7 : 0.4), [uv(i, h3), uv(i + 1, h2), uv(i + 1, h2, 0.1), uv(i, h3, 0.1)], 0.9);
      }
    }
  };
  // (quanto um ponto está dentro de um retângulo, com uma beira de `e` m)
  const quadro = (a: number, h: number, x0: number, x1: number, y0: number, y1: number, e = 0.5) => 1 - ss(0, e, Math.max(x0 - a, a - x1, y0 - h, h - y1));
  const tocha = (a: number, h: number, c: number, y: number) => quadro(a, h, c - 0.22, c + 0.22, y - 0.45, y + 0.6, 0.55);
  const porta = (a: number, h: number, c: number, y: number) => quadro(a, h, c - 1.3, c + 1.3, y, y + 3.0, 0.7);
  const reto = () => PE + 0.15;

  // ── AS PAREDES ── (onde se escreve, a pedra é lisa e não sai: nada tapa a palavra)
  {
    const m = new Malha(1401);
    const nada = () => false;
    rocha(m, norte, 1, X0, X1, altoDaAbobada, TOPO, (a, h) => tocha(a, h, -4.6, 3.6), nada);
    const F = M.frase;
    const O = M.vao;
    rocha(m, sul, 2, X0, X1, altoDaAbobada, TOPO, (a, h) => Math.max(tocha(a, h, 5.2, 3.4), quadro(a, h, F.x0, F.x1, F.y0, F.y1), quadro(a, h, O.x0 - 0.5, O.x1 + 0.5, 0, O.y1 + 0.5)), (a, h) => (a > F.x0 && a < F.x1 && h > F.y0 && h < F.y1) || (a > O.x0 - 0.5 && a < O.x1 + 0.5 && h < O.y1 + 0.52));
    // a laje lisa em que a frase foi talhada, e a do vão
    for (let i = 0; i < 3; i++) m.ret(F.x0 - 0.3 + (i * (F.x1 - F.x0 + 0.6)) / 3, F.x0 - 0.3 + ((i + 1) * (F.x1 - F.x0 + 0.6)) / 3, F.y0 - 0.25, F.y1 + 0.25, -0.05, 0.007, sul, { k: 1.0 + 0.1 * m.r(), q: 0.012, liso: 0.75, lascas: 0 });
    for (const [a0, a1, h0, h1] of [[O.x0 - 0.75, O.x0, 0, O.y1], [O.x1, O.x1 + 0.75, 0, O.y1], [O.x0 - 0.75, O.x1 + 0.75, O.y1, O.y1 + 0.62], [O.x0, O.x1, 0, O.y0]]) m.ret(a0, a1, h0, h1, -0.02, 0.007, sul, { k: 1.1, q: 0.01, liso: 0.7, lascas: 0 });
    rocha(m, oeste, 3, Z0, Z1, reto, PE, (a, h) => Math.max(tocha(a, h, -4.2, 3.4), porta(a, h, M.entrada, M.pat.y), quadro(a, h, -0.5, 0, 0, 0)), (a, h) => vao(a, h, M.entrada, M.pat.y));
    const v = M.verga;
    // o leste já é da cidade: a cantaria da sala seguinte nasce em volta da porta e se perde na rocha
    const obra = (a: number, h: number) => Math.abs(a - M.porta) + 0.45 * noise3(a, h * 1.3, 4) < 2.25 && h < v.y - 0.42;
    rocha(m, leste, 4, Z0, Z1, reto, PE, (a, h) => Math.max(porta(a, h, M.porta, 0), quadro(a, h, M.porta - v.meia - 0.3, M.porta + v.meia + 0.3, v.y - 0.42, v.y + 0.5, 0.4)), (a, h) => vao(a, h, M.porta, 0));
    m.fiadas(leste, { a0: M.porta - 3, a1: M.porta + 3, h0: 0, h1: v.y - 0.42, tem: (a, h) => obra(a, h) && !vao(a, h, M.porta, 0) && a > Z0 && a < Z1, k: 1.35, d: 0.07, larg: 0.9 });
    m.ret(M.porta - v.meia - 0.3, M.porta + v.meia + 0.3, v.y - 0.42, v.y + 0.42, -0.05, 0.008, leste, { k: 0.75, q: 0.02, liso: 0.6 });
    kit.group.add(m.malha(P));
  }

  // ── A ABÓBADA ── de fora a fora em lajes, e as costelas
  {
    const N = 160;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const t = Math.PI * (i / N);
      const c = Math.cos(t);
      return V(-Math.sign(c) * MEIA * Math.abs(c) ** (2 / 2.6), PE + (TOPO - PE) * Math.sin(t), 0);
    });
    const S = [0];
    for (let i = 1; i <= N; i++) S.push(S[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = S[N];
    const em: Em = (a, s, d) => {
      let i = 1;
      while (i < N && S[i] < s) i++;
      const u = Math.max(0, Math.min(1, (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1])));
      const [p, q] = [pts[i - 1], pts[i]];
      const [tx, ty] = [q.x - p.x, q.y - p.y];
      const l = Math.hypot(tx, ty);
      return V(p.x + tx * u + (ty / l) * d, p.y + ty * u - (tx / l) * d, a);
    };
    const m = new Malha(1402);
    const aneis = 21;
    for (let j = 0; j < aneis; j++) {
      const [s0, s1] = [(total * j) / aneis, (total * (j + 1)) / aneis];
      const x = em(0, (s0 + s1) / 2, 0).x;
      m.fiadas(em, { a0: Z0 - 0.1, a1: Z1 + 0.1, h0: s0, h1: s1, fiada: s1 - s0, larg: 1.9 + m.r() * 0.7, d: 0.02 + (j % 2) * 0.07 + m.r() * 0.05, k: 1.25 + m.r() * 0.3, liso: 0.62, raso: true, tem: (a) => !(Math.abs(x - FRESTA.x) < 0.45 && Math.abs(a - FRESTA.z) < FRESTA.c) });
    }
    for (const z of COSTELAS) {
      const n = baixa ? 17 : 23;
      for (let i = 0; i < n; i++) {
        const [s0, s1] = [(total * i) / n, (total * (i + 1)) / n];
        const w = 0.27 + (i % 2) * 0.035;
        m.bloco([[z - w, s0 + 0.008], [z + w, s0 + 0.008], [z + w, s1 - 0.008], [z - w, s1 - 0.008]], -0.05, 0.3 + (i % 2) * 0.03 + (i === (n - 1) / 2 ? 0.06 : 0), em, { k: 1.7 + m.r() * 0.35, q: 0.045, lascas: 0.25 });
      }
      // (as mísulas: a costela assenta em duas pedras que saem da parede)
      for (const lado of [oeste, leste]) {
        m.ret(z - 0.3, z + 0.3, PE - 0.62, PE - 0.32, -0.05, 0.26, lado, { k: 1.5, q: 0.06 });
        m.ret(z - 0.37, z + 0.37, PE - 0.32, PE, -0.05, 0.42, lado, { k: 1.75, q: 0.05 });
        const [p, q] = [lado(z - 0.37, PE - 0.62, 0), lado(z + 0.37, PE + 0.35, 0.42)];
        boxes.push({ min: V(Math.min(p.x, q.x), p.y, p.z), max: V(Math.max(p.x, q.x), q.y, q.z) });
      }
    }
    kit.group.add(m.malha(P));
    // (o dado bate nela em fatias)
    for (let x = -MEIA; x < MEIA; x += 1) boxes.push({ min: V(x, Math.min(altoDaAbobada(x), altoDaAbobada(x + 1)) + 0.05, Z0), max: V(x + 1, 9, Z1) });
    // A FRESTA DA FUMAÇA: comprida, no fecho; por ela entra o único frio da sala
    const ceu = new THREE.Mesh(new THREE.PlaneGeometry(FRESTA.l * 2, FRESTA.c * 2).rotateX(Math.PI / 2).translate(FRESTA.x, TOPO + 0.5, FRESTA.z), new THREE.MeshBasicMaterial({ color: 0x9a94bc, fog: false }));
    ceu.userData.noCollide = ceu.userData.noPlan = true;
    kit.group.add(ceu);
    const f = new Malha(1403);
    for (const s of [-1, 1]) {
      f.caixa(FRESTA.x + s * (FRESTA.l + 0.11) - 0.11, TOPO - 0.16, FRESTA.z - FRESTA.c - 0.1, FRESTA.x + s * (FRESTA.l + 0.11) + 0.11, TOPO + 0.55, FRESTA.z + FRESTA.c + 0.1, { k: 1.9, q: 0.03, fundo: true });
      f.caixa(FRESTA.x - FRESTA.l, TOPO - 0.14, FRESTA.z + s * (FRESTA.c + 0.02) - 0.1, FRESTA.x + FRESTA.l, TOPO + 0.55, FRESTA.z + s * (FRESTA.c + 0.02) + 0.1, { k: 1.8, q: 0.03, fundo: true });
    }
    for (const z of [-0.75, 0, 0.75]) coisa.push(pinta(bx(FRESTA.l * 2, 0.05, 0.05, FRESTA.x, TOPO + 0.12, FRESTA.z + z), 0x4a455a));
    kit.group.add(f.malha(P));
    if (!baixa) kit.beamDust(FRESTA.x, FRESTA.z, 0.75, 0.1, TOPO, 22, 0xc4bee0, 0.05);
  }

  // ── O PATAMAR, a guarda e a escada ──
  {
    const m = new Malha(1404);
    const { x0, z0, x1, z1, y } = M.pat;
    m.fiadas((a, h, d) => V(x1 + d, h, a), { a0: z0, a1: z1, h0: 0, h1: y - 0.1, fiada: 0.45, larg: 1.3, d: 0, k: 1.05 });
    m.fiadas((a, h, d) => V(a, h, z0 - d), { a0: x0, a1: x1, h0: 0, h1: y - 0.1, fiada: 0.45, larg: 1.3, d: 0, k: 1.05 });
    m.fiadas((a, h, d) => V(a, h, z1 + d), { a0: x0, a1: x1, h0: 0, h1: y - 0.1, fiada: 0.45, larg: 1.3, d: 0, k: 1.0 });
    const cima: Em = (a, h, d) => V(a, y + d, h);
    const XS = [x0, x0 + 0.85, x0 + 1.55, x1];
    const ZS = [z0, z0 + 1.15, z0 + 2.6, z1];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.ret(XS[i], XS[i + 1], ZS[j], ZS[j + 1], -0.1, -0.004 - (i < 2 && j > 0 ? 0.008 : 0), cima, { k: (i < 2 && j > 0 ? 1.5 : 1.15) * (0.92 + 0.16 * m.r()), q: 0.022, liso: 0.25 });
    const dp = (M.esc.zLow - z1) / M.esc.n;
    for (let k = 0; k < M.esc.n; k++) {
      const zb = M.esc.zLow - k * dp;
      const topo = ((k + 1) * y) / M.esc.n;
      m.caixa(M.esc.x0, Math.max(0, topo - y / M.esc.n - 0.05), z1, M.esc.x1, topo - 0.06, zb, { k: 0.95, q: 0.01 });
      m.caixa(M.esc.x0 - 0.02, topo - 0.075, zb - dp - 0.02, M.esc.x1 + 0.02, topo, zb + 0.05, { k: 1.45, q: 0.022, liso: 0.2, fundo: true });
    }
    for (const [a0, b0, a1, b1] of [[x1 - 0.14, z0, x1, z1], [x0, z0, x1, z0 + 0.14]]) {
      const emX = a1 - a0 > b1 - b0;
      const n = emX ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const t = (q: number) => (emX ? a0 + ((a1 - a0) * q) / n : b0 + ((b1 - b0) * q) / n);
        const c = (h0: number, h1: number, e: number, o: PecaOpts & { fundo?: boolean }) => (emX ? m.caixa(t(i), y + h0, b0 - e, t(i + 1) - 0.006, y + h1, b1 + e, o) : m.caixa(a0 - e, y + h0, t(i), a1 + e, y + h1, t(i + 1) - 0.006, o));
        c(0, 0.48, 0, { k: 1.05, q: 0.015 });
        c(0.48, 0.6, 0.035, { k: 1.5, q: 0.03, fundo: true });
      }
    }
    kit.group.add(m.malha(P));
  }

  // ── AS FOGUEIRAS ── um anel de pedra cada; a face do nome é uma lajota escura e lisa; a borda, gasta; a cama, preta onde ardeu
  {
    const m = new Malha(1405);
    const A = M.alto;
    for (const f of M.fogueiras) {
      const q = f.ardeu ? 1 - 0.1 * f.ardeu : 1.25;
      for (let k = 0; k < 4; k++) {
        const [c, s] = [Math.round(Math.cos((k * Math.PI) / 2)), Math.round(Math.sin((k * Math.PI) / 2))];
        const em: Em = (a, h, d) => V(f.x + c * a + s * (f.m + d), h, f.z - s * a + c * (f.m + d));
        for (const l of [-1, 1]) {
          const [u, v] = l < 0 ? [-f.m, -0.24] : [0.24, f.m];
          const h = 0.24 + m.r() * 0.06;
          m.ret(u, v, 0, h, -0.1, 0.015 + m.r() * 0.02, em, { k: 1.35 + m.r() * 0.3, q: 0.035, lascas: 0.3 });
          m.ret(u, v, h, A - 0.07, -0.1, m.r() * 0.02, em, { k: 1.25 + m.r() * 0.3, q: 0.035, lascas: 0.3 });
        }
        m.ret(-0.24, 0.24, 0.05, A - 0.06, -0.1, 0.0, em, { k: 0.62, q: 0.012, liso: 0.7, lascas: 0 });
        m.ret(-0.26, 0.26, 0, 0.05, -0.1, 0.02, em, { k: 1.2, q: 0.012 });
        // (a borda: duas pedras por lado, com a volta para dentro)
        const cima: Em = (a, h, d) => V(f.x + c * a + s * (f.m - h), A - 0.07 + d, f.z - s * a + c * (f.m - h));
        const meio = (m.r() - 0.5) * 0.4;
        for (const [u, v] of [[-f.m - 0.02, meio], [meio, f.m - 0.15]]) m.ret(u, v, -0.035, 0.15, -0.02, 0.075 + m.r() * 0.015, cima, { k: 1.75 * q, q: 0.03, lascas: 0.35 });
      }
      const w = f.m - 0.14;
      m.caixa(f.x - w, A - 0.2, f.z - w, f.x + w, A - 0.005, f.z + w, { k: f.ardeu ? 0.2 : 1.3, q: 0.001, liso: f.ardeu ? 0.6 : 0.1 });
      for (const z of lugares(f.achas)) for (const s of [-1, 1]) coisa.push(...cavalete(f.x + s * (f.m - 0.1), A - 0.005, f.z + z));
    }
    kit.group.add(m.malha(P));
  }

  // ── QUEM SE AQUECEU ALI ── bancos de pedra no canto do sudoeste e na parede do norte
  {
    const m = new Malha(1406);
    const banco = (x0: number, z0: number, x1: number, z1: number) => {
      const emX = x1 - x0 > z1 - z0;
      const L = emX ? x1 - x0 : z1 - z0;
      const n = Math.max(1, Math.round(L / 1.35));
      const seg = (u: number, v: number, h0: number, h1: number, e: number, o: PecaOpts & { fundo?: boolean }) => (emX ? m.caixa(x0 + u, h0, z0 - (z0 > -9 ? e : 0), x0 + v, h1, z1 + (z0 > -9 ? 0 : e), o) : m.caixa(x0, h0, z0 + u, x1 + e, h1, z0 + v, o));
      for (let i = 0; i < n; i++) seg((L * i) / n, (L * (i + 1)) / n - 0.01, 0.33, 0.46, 0.03, { k: 1.75 + m.r() * 0.2, q: 0.03, liso: 0.25, fundo: true });
      for (let i = 0; i <= n; i++) { const u = Math.max(0.06, Math.min(L - 0.36, (L * i) / n - 0.15)); seg(u, u + 0.3, 0, 0.33, -0.08, { k: 1.1, q: 0.03 }); }
      boxes.push({ min: V(x0, 0, z0), max: V(x1, 0.46, z1) });
      rects.push([x0, z0, x1, z1, 0.46]);
    };
    banco(X0, -4.7, X0 + 0.5, -0.5);
    banco(X0 + 0.5, Z1 - 0.5, -3.5, Z1);
    banco(3.3, Z0, 6.4, Z0 + 0.5);
    kit.group.add(m.malha(P));
    const r = rng(1407);
    const S = 0.46;
    const poe = (g: THREE.BufferGeometry, cor: Tinta, k = 1) => coisa.push(pinta(g, cor, k));
    // esteiras de palha no chão, do lado das fogueiras onde se sentou (sem altura: não atrapalham o passo)
    const esteira = (x: number, z: number, w: number, d: number, a: number) => {
      const n = 11;
      for (let i = 0; i < n; i++) poe(bx(w * (0.96 + r() * 0.06), 0.014, d / n - 0.006, 0, 0, -d / 2 + ((i + 0.5) * d) / n).rotateY(a).translate(x, 0.012, z), i % 4 === 1 ? 0x745038 : i % 2 ? 0xa67c50 : 0x8c6440);
    };
    esteira(-4.65, -13.7, 0.8, 1.5, 0.12);
    esteira(1.0, -4.05, 1.5, 0.8, 0.07);
    if (!baixa) esteira(6.55, -12.5, 0.8, 1.4, -0.1);
    // o canto: mantas dobradas, um capuz no gancho, tigelas viradas, o jarro
    poe(dobrada(0.4, 0.13, 0.62).translate(X0 + 0.27, S, -3.9), COR.la);
    poe(dobrada(0.36, 0.1, 0.54).translate(X0 + 0.27, S + 0.13, -3.92), 0xa67c50);
    poe(tigela(0.13, 0.09).translate(X0 + 0.28, S, -2.6), COR.barro);
    poe(tigela(0.115, 0.08).rotateX(Math.PI).translate(X0 + 0.24, S + 0.08, -2.28), COR.barro2);
    poe(jarro(0.15, 0.38).translate(X0 + 0.27, S, -1.3), COR.barro);
    poe(dobrada(0.62, 0.09, 0.4).translate(-6.0, S, Z1 - 0.27), COR.ocre);
    poe(dobrada(0.42, 0.2, 0.3).translate(-7.15, S, Z1 - 0.3), 0xa67c50); // (a almofada de palha, no canto)
    poe(dobrada(0.3, 0.26, 0.44).translate(X0 + 0.24, S, -0.32 - 0.3), COR.la2);
    poe(tigela(0.13, 0.09).translate(-4.6, S, Z1 - 0.28), COR.osso);
    poe(bx(0.24, 0.012, 0.03).rotateZ(0.5).translate(-4.52, S + 0.1, Z1 - 0.28), 0x8c6440);
    // o banco do norte
    poe(dobrada(0.6, 0.12, 0.4).translate(4.0, S, Z0 + 0.27), COR.la2);
    poe(tigela(0.12, 0.085).translate(5.3, S, Z0 + 0.28), COR.barro);
    poe(tigela(0.12, 0.085).translate(5.3, S + 0.04, Z0 + 0.28), COR.barro2);
    // a manta pendurada no gancho: pregas até embaixo
    {
      const g = new THREE.PlaneGeometry(0.95, 1.3, 12, 6);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [u, v] = [p.getX(i) / 0.475, 0.5 - p.getY(i) / 1.3];
        p.setXYZ(i, p.getX(i) * (0.22 + 0.78 * Math.min(1, v * 1.5) ** 0.7), p.getY(i) + 0.06 * Math.cos(u * 3) * v, 0.16 + 0.055 * Math.sin(u * 9) * (0.3 + v));
      }
      g.computeVertexNormals();
      poe(g.rotateY(Math.PI / 2).translate(X0 + 0.02, 1.72, -1.95), (_x, y) => (y < 1.24 ? 0xc89a68 : 0x9a7048));
      poe(bx(0.24, 0.05, 0.05, X0 + 0.14, 2.36, -1.95), 0x4a455a);
    }
    // a pá e o balde de quem varria a cinza, no canto do nordeste
    {
      const [bxx, bz] = [7.35, -17.25];
      poe(torno([[0.001, 0.02], [0.17, 0], [0.22, 0.36], [0.2, 0.36], [0.17, 0.27]], 10).translate(bxx, 0, bz), 0x5e586e);
      poe(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 10).translate(bxx, 0.29, bz), C14.po2);
      poe(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 5).translate(0, 0.62, 0).rotateX(-0.2).translate(6.8, 0.22, Z0 + 0.42), 0x8c6440);
      poe(bx(0.3, 0.34, 0.03).rotateX(-0.2).translate(6.8, 0.16, Z0 + 0.45), C14.ferro2);
      boxes.push({ min: V(bxx - 0.2, 0, bz - 0.2), max: V(bxx + 0.2, 0.36, bz + 0.2) });
      rects.push([bxx - 0.22, bz - 0.22, bxx + 0.22, bz + 0.22, 0.36]);
    }
  }
  const c = new THREE.Mesh(junta(coisa), COISA);
  c.userData.noCollide = c.userData.noPlan = c.userData.noShadow = true;
  kit.group.add(c);
}
