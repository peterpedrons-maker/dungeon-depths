// A ARTE DE «PÉ ANTE PÉ» (cap. 5, s15, chave «Quase Sem Som»; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5quasesemsom.ts.
//  · O CÍRCULO: um arco enorme nasce da água na parede do leste e guarda a linha e as lanternas. Com o reflexo, fecha-se. Os arcos menores fazem o mesmo.
//  · A LUZ tem dono: as lanternas (cada uma acende, em degraus, a pedra atrás dela, na altura dela; as do reflexo, na altura das do reflexo), as três tochas,
//    e o frio que sobe da água.
//  · A ÁGUA: um dedo, parada, em cima de lajes. Aos pés vê-se a laje; de longe, só o espelho. Um fio de brilho anda devagar; uma gota, de vez em quando.
//  · O REFLEXO É O MESMO MATERIAL: a pedra (`pedraFunda`) faz a conta da luz com a altura sem sinal, e por isso a cópia de baixo sai igual à de cima.
// Daqui saem também a pedra e as peças da s16 (c5cincolinhasArte.ts).
import * as THREE from 'three';
import { noise3, rng } from '../fundo';
import { pedraEmCamadas } from '../pedra5';
import { aguaQual } from '../agua';
import type { Kit } from '../kit';
import type { Box, Rect } from '../types';
import type { Luz5 } from './c5arte';
import { COR, dobrada, noEscuro, torno } from './c5quemvemlaArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type P2 = [number, number];
export type Em = (a: number, h: number, d: number) => THREE.Vector3; // ao longo da parede, a altura, para fora dela

// ══ A PEDRA ══ as camadas do abismo (../pedra5.ts), com o relevo; o fogo cai em degraus; o frio vem de onde a sala disser
export const NFG = 8;
export interface Fogos {
  uFg: { value: THREE.Vector4[] }; // x, y, z (na sala), o alcance
  uFgB: { value: THREE.Vector4[] }; // os do reflexo (só na s15)
  uFk: { value: number[] }; // a força de cada um agora
}
export function fogos(a: number[][], b: number[][] = a): Fogos {
  const cheia = (l: number[][]) => Array.from({ length: NFG }, (_, i) => new THREE.Vector4(...((l[i] ?? [0, 0, 0, 0]) as [number, number, number, number])));
  return { uFg: { value: cheia(a) }, uFgB: { value: cheia(b) }, uFk: { value: Array.from({ length: NFG }, (_, i) => (a[i] ? 1 : 0)) } };
}
let camadas: THREE.Texture | null = null;
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
export interface PedraOpts {
  geo?: boolean; // as peças da `Malha` (o tom e o liso vêm nelas); senão, o desenho sai da posição
  tom?: number;
  liso?: number; // (só sem `geo`)
  frio: string; // GLSL: a luz fria em P5 (a posição na sala), N5 (para onde a face olha)
  espelha?: boolean; // y < 0 é o reflexo
  agua?: number; // a altura da água: a pedra molhada e o fio claro onde ela encosta
  lajes?: [number, number]; // as juntas de um chão (m)
  quente?: number; // até onde o fogo clareia a pedra
  fria?: number; // até onde o frio clareia
}
const f1 = (v: number) => v.toFixed(4);
export function pedraFunda(U: Luz5, F: Fogos, o: PedraOpts) {
  const baixa = aguaQual().q === 'baixa';
  camadas ??= pedraEmCamadas([108, 101, 129], 58);
  const JUNTAS = o.lajes ? `{
          float fi = floor(P5.z / ${f1(o.lajes[1])});
          vec2 lj = vec2(P5.x / ${f1(o.lajes[0])} + h5(vec2(fi, 7.0)), P5.z / ${f1(o.lajes[1])});
          vec2 fw = max(fwidth(vec2(P5.x / ${f1(o.lajes[0])}, lj.y)), 1e-4);
          vec2 d = 0.5 - abs(fract(lj) - 0.5);
          vec2 w = 0.016 / vec2(${f1(o.lajes[0])}, ${f1(o.lajes[1])});
          ju5 = max(1.0 - smoothstep(w.x, w.x + fw.x, d.x), 1.0 - smoothstep(w.y, w.y + fw.y, d.y)) * min(1.0, 0.05 / max(fw.x, fw.y) + 0.3);
          tom5 *= 0.82 + 0.34 * h5(floor(lj) + 0.5);
        }` : '';
  const MOLHADA = o.agua !== undefined ? `float al5 = P5.y - ${f1(o.agua)};
        float mo5 = 1.0 - smoothstep(0.05, 0.24, al5 + 0.12 * (ru5(q5 * vec2(9.0, 3.0)) - 0.5));
        diffuseColor.rgb *= 1.0 - 0.5 * mo5;` : '';
  const MENISCO = o.agua !== undefined ? `{
            float w = 0.012 + 0.45 * fwidth(P5.y);
            float li = (1.0 - smoothstep(w, w * 1.7, al5)) * step(abs(N5.y), 0.6);
            totalEmissiveRadiance += uFrio * li * (0.1 + 0.22 * ru5(vec2(P5.x + P5.z, P5.x - P5.z) * 1.3 + uT * 0.06)) * uDimA;
          }` : '';
  const RELEVO = baixa ? '' : `{
          float hx = textureGrad(uTx, u5 + dx5, dx5, dy5).a - t5.a, hy = textureGrad(uTx, u5 + dy5, dx5, dy5).a - t5.a;
          vec3 sx = dFdx(P5), sy = dFdy(P5);
          vec3 r1 = cross(sy, N5), r2 = cross(N5, sx);
          float det = dot(sx, r1);
          N5 = normalize(abs(det) * N5 - sign(det) * (hx * r1 + hy * r2) * 0.15 * (1.0 - lis5));
        }`;
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const u = { uTx: { value: camadas }, uTom: { value: o.tom ?? 1 }, uLis: { value: o.liso ?? 0 } };
  m.onBeforeCompile = (sh: Sh) => {
    Object.assign(sh.uniforms, { uOrig: U.uOrig, uFrio: U.uFrio, uT: U.uT, uDimA: U.uDimA }, F, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vP5; varying vec3 vG5; uniform vec3 uOrig;${o.geo ? ' attribute vec2 tom5; varying vec2 vT5; varying vec2 vU5;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvP5 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig; vG5 = mat3(modelMatrix) * objectNormal;${o.geo ? ' vT5 = tom5; vU5 = uv;' : ''}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>${o.espelha ? '\n#ifdef USE_SHADOWMAP\nworldPosition.y = uOrig.y + abs(worldPosition.y - uOrig.y);\n#endif' : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vP5; varying vec3 vG5; ${o.geo ? 'varying vec2 vT5; varying vec2 vU5;' : ''}
        uniform vec3 uOrig; uniform vec3 uFrio; uniform float uT; uniform float uDimA; uniform sampler2D uTx; uniform float uTom; uniform float uLis;
        uniform vec4 uFg[${NFG}]; uniform vec4 uFgB[${NFG}]; uniform float uFk[${NFG}];
        float h5(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float ru5(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h5(i), h5(i + vec2(1.0, 0.0)), f.x), mix(h5(i + vec2(0.0, 1.0)), h5(i + 1.0), f.x), f.y); }
        float lu5(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }
        // A LUZ CAI EM DEGRAUS: cada um com metade da de dentro; a quina deles segue a pedra
        float degrau5(float i, float j){ float l = log2(max(i, 1e-5)) + j; float f = floor(l); return exp2(f + smoothstep(0.42, 0.58, l - f) - j); }`,
      )
      .replace(
        '#include <map_fragment>',
        `
        vec3 P5 = vP5; vec3 N5 = normalize(vG5); float em5 = 0.0;
        ${o.espelha ? 'if (P5.y < 0.0) { P5.y = -P5.y; N5.y = -N5.y; em5 = 1.0; }' : ''}
        ${o.geo ? 'vec2 q5 = vU5; float tom5 = vT5.x * uTom; float lis5 = vT5.y;' : 'vec3 a5 = abs(N5); vec2 q5 = (a5.y > 0.7 ? P5.xz : a5.x > a5.z ? P5.zy : P5.xy) / 4.0; float tom5 = uTom; float lis5 = uLis;'}
        vec2 dx5 = dFdx(q5), dy5 = dFdy(q5);
        vec2 u5 = q5 + vec2(h5(vec2(floor(q5.y), 3.0)), 0.0);
        vec4 t5 = textureGrad(uTx, u5, dx5, dy5);
        float ju5 = 0.0;
        ${JUNTAS}
        diffuseColor.rgb = diffuse * mix(t5.rgb, vec3(0.128, 0.111, 0.186), lis5 * 0.8) * tom5 * (1.0 - 0.72 * ju5);
        ${MOLHADA}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        ${RELEVO}
        normal = normalize((viewMatrix * vec4(N5, 0.0)).xyz);`,
      )
      .replace(
        '#include <lights_fragment_begin>',
        o.espelha ? THREE.ShaderChunk.lights_fragment_begin.replace('vec3 geometryPosition = - vViewPosition;', 'vec3 geometryPosition = (viewMatrix * vec4(P5 + uOrig, 1.0)).xyz;') : '#include <lights_fragment_begin>',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          float s5 = 0.0;
          for (int i = 0; i < ${NFG}; i++) {
            vec4 f = mix(uFg[i], uFgB[i], em5);
            if (f.w <= 0.0) continue;
            vec3 L = f.xyz - P5;
            float d = max(length(L), 0.01);
            float s = max(0.0, 1.0 - d / f.w);
            s5 += s * s * (0.35 + 0.65 * max(dot(N5, L / d), 0.0)) * uFk[i];
          }
          float cz = max(lu5(diffuseColor.rgb), 0.003);
          reflectedLight.directDiffuse += mix(diffuseColor.rgb, vec3(cz), 0.8) * vec3(1.0, 0.6, 0.32) * s5 * 4.6 * uDimA;
          float lF = lu5(reflectedLight.directDiffuse) / cz;
          reflectedLight.directDiffuse *= degrau5(lF, 0.34 * (ru5(q5 * 9.0) - 0.5) + 0.3 * (ru5(q5 * 27.0) - 0.5)) / max(lF, 1e-5);
          float c5 = ${o.frio};
          totalEmissiveRadiance += diffuseColor.rgb * uFrio * c5 * uDimA;
          ${MENISCO}
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{
          float l = max(lu5(outgoingLight), 1e-4);
          float q = smoothstep(1.0, 1.5, outgoingLight.r / max(outgoingLight.b, 1e-4)) * smoothstep(0.012, 0.05, l);
          // (a pedra fria é violeta; a acesa, terracota e ouro: nada pelo rosa nem pelo vermelho, que são dela)
          vec3 c = mix(vec3(0.94, 0.88, 1.72), mix(vec3(1.44, 0.86, 0.66), vec3(1.42, 0.92, 0.42), smoothstep(0.12, 0.3, l)), q);
          float teto = mix(${f1(o.fria ?? 0.13)}, ${f1(o.quente ?? 0.3)}, q);
          outgoingLight = c * teto * (1.0 - exp(-l / teto));
        }
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `funda|${baixa ? 1 : 0}|${JSON.stringify({ ...o, tom: 0, liso: 0 })}`;
  return m;
}

// ══ AS PEÇAS ══ pedra a pedra, num desenho só por parede: cada face com o tom dela, as quinas quebradas, a textura deslocada
export interface PecaOpts {
  k?: number; // o tom
  q?: number; // a quina
  liso?: number;
  lascas?: number;
  raso?: boolean; // encostada nas vizinhas: sem os lados
  costas?: boolean; // vista também por trás
}
export class Malha {
  pos: number[] = [];
  tom: number[] = [];
  uv: number[] = [];
  r: () => number;
  constructor(seed: number) {
    this.r = rng(seed);
  }
  // uma face: 3 ou 4 cantos; `fora` = para onde ela olha
  face(p: THREE.Vector3[], fora: THREE.Vector3, k: number, uv: P2[], liso = 0) {
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));
    const o = n.dot(fora) < 0 ? (p.length > 3 ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]) : p.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of o) {
      this.pos.push(p[i].x, p[i].y, p[i].z);
      this.tom.push(k, liso);
      this.uv.push(uv[i][0], uv[i][1]);
    }
  }
  // UM BLOCO de contorno `c` (4 cantos na parede, em volta), de `d0` a `d1`
  bloco(c: P2[], d0: number, d1: number, em: Em, o: PecaOpts = {}) {
    const { k = 1, q = 0.035, liso = 0, lascas = 0.12 } = o;
    const r = this.r;
    const [ou, ov] = [r() * 3, r() * 3];
    const [ca, ch] = [c.reduce((s, p) => s + p[0], 0) / 4, c.reduce((s, p) => s + p[1], 0) / 4];
    const Q = c.map(() => q * (0.7 + r() * 0.7) + (r() < lascas ? 0.04 + r() * 0.05 : 0));
    const f = c.map(([a, h], i) => {
      const L = Math.hypot(a - ca, h - ch);
      return [a + ((ca - a) / L) * Q[i] * 1.4, h + ((ch - h) / L) * Q[i] * 1.4] as P2;
    });
    const inc = (r() - 0.5) * Math.min(0.025, q * 0.7);
    const pt = (p: P2, d: number) => em(p[0], p[1], d);
    const U = (p: P2, d = 0): P2 => [(p[0] + d) / 4 + ou, (p[1] + d * 0.6) / 4 + ov];
    const fora = pt([ca, ch], d1 + 1).sub(pt([ca, ch], d1));
    const dF = (i: number) => d1 + (i === 1 || i === 2 ? inc : -inc);
    this.face(f.map((p, i) => pt(p, dF(i))), fora, k, f.map((p) => U(p)), liso);
    const m = c.map((_, i) => Math.max(d0, d1 - q * 1.1 - Q[i] * 0.25));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const [ma, mh] = [(c[i][0] + c[j][0]) / 2 - ca, (c[i][1] + c[j][1]) / 2 - ch];
      const cima = mh / Math.max(0.01, Math.hypot(ma, mh)); // (a quina de cima pega a luz; a de baixo é sombra)
      const lado = pt([ca + ma, ch + mh], d1).sub(pt([ca, ch], d1));
      this.face([pt(c[i], m[i]), pt(c[j], m[j]), pt(f[j], dF(j)), pt(f[i], dF(i))], fora.clone().add(lado), k * (1.02 + 0.42 * cima), [U(c[i]), U(c[j]), U(f[j]), U(f[i])], liso);
      if (!o.raso) this.face([pt(c[i], d0), pt(c[j], d0), pt(c[j], m[j]), pt(c[i], m[i])], lado, k * 0.8, [U(c[i], d0), U(c[j], d0), U(c[j], m[j]), U(c[i], m[i])], liso);
    }
    if (o.costas) this.face(c.map((p) => pt(p, d0)), fora.clone().negate(), k, c.map((p) => U(p)), liso);
  }
  ret(a0: number, a1: number, h0: number, h1: number, d0: number, d1: number, em: Em, o: PecaOpts = {}) {
    const J = 0.005;
    this.bloco([[a0 + J, h0 + J], [a1 - J, h0 + J], [a1 - J, h1 - J], [a0 + J, h1 - J]], d0, d1, em, o);
  }
  // UMA CAIXA solta no espaço, de quinas quebradas (sem o fundo)
  caixa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: PecaOpts & { fundo?: boolean } = {}) {
    const { k = 1, q = 0.03, liso = 0 } = o;
    const r = this.r;
    const [ou, ov] = [r() * 3, r() * 3];
    const lo = [x0, y0, z0];
    const hi = [x1, y1, z1];
    const c = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    // o canto (sx, sy, sz) visto pela face do eixo e: na face, recuado q nos outros dois
    const P = (s: number[], e: number) => V(...([0, 1, 2].map((i) => (s[i] > 0 ? hi[i] - (i === e ? 0 : q) : lo[i] + (i === e ? 0 : q))) as [number, number, number]));
    const U = (p: THREE.Vector3, e: number): P2 => (e === 1 ? [p.x / 4 + ou, p.z / 4 + ov] : e === 0 ? [p.z / 4 + ou, p.y / 4 + ov] : [p.x / 4 + ou, p.y / 4 + ov]);
    for (const e of [0, 1, 2]) for (const s of [-1, 1]) {
      if (e === 1 && s < 0 && !o.fundo) continue;
      const [a, b] = [(e + 1) % 3, (e + 2) % 3];
      const ps = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const t = [0, 0, 0]; t[e] = s; t[a] = u; t[b] = v; return P(t, e); });
      const n = V(0, 0, 0).setComponent(e, s);
      this.face(ps, n, k * (e === 1 ? (s > 0 ? 1.12 : 0.6) : 1), ps.map((p) => U(p, e)), liso);
    }
    if (q <= 0.001) return;
    for (const e of [0, 1, 2]) { // as doze quinas
      const [a, b] = [(e + 1) % 3, (e + 2) % 3];
      for (const u of [-1, 1]) for (const v of [-1, 1]) {
        const t = (w: number) => { const x = [0, 0, 0]; x[e] = w; x[a] = u; x[b] = v; return x; };
        const ps = [P(t(-1), a), P(t(1), a), P(t(1), b), P(t(-1), b)];
        const m = ps[0].clone().add(ps[2]).multiplyScalar(0.5).sub(c);
        const cima = a === 1 ? u : b === 1 ? v : 0;
        this.face(ps, m, k * (cima > 0 ? 1.42 : cima < 0 ? 0.7 : 1.16), ps.map((p) => U(p, a)), liso);
      }
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) {
      const ps = [0, 1, 2].map((e) => P([u, v, w], e));
      this.face(ps, ps[0].clone().sub(c), k * (v > 0 ? 1.45 : 0.8), ps.map((p) => U(p, 2)), liso);
    }
  }
  // AS ADUELAS de um arco de centro (ca, ch): de r0 a r1, do ângulo t0 ao t1, em `n` pedras
  arco(em: Em, ca: number, ch: number, r0: number, r1: number, n: number, d0: number, d1: number, o: PecaOpts & { t0?: number; t1?: number; alterna?: number; chave?: number } = {}) {
    const [t0, t1] = [o.t0 ?? 0, o.t1 ?? Math.PI];
    const J = 0.006 / ((r0 + r1) / 2);
    for (let i = 0; i < n; i++) {
      const [u, v] = [t0 + ((t1 - t0) * i) / n + J, t0 + ((t1 - t0) * (i + 1)) / n - J];
      const fecho = i === (n - 1) / 2 && o.chave;
      const R = r1 + (fecho ? (o.chave as number) : i % 2 ? 0 : (o.alterna ?? 0));
      const p = (r: number, t: number): P2 => [ca + r * Math.cos(t), ch + r * Math.sin(t)];
      this.bloco([p(r0, u), p(R, u), p(R, v), p(r0, v)], d0, d1 + (fecho ? 0.05 : i % 2 ? 0 : 0.012), em, { ...o, k: (o.k ?? 1) * (0.9 + this.r() * 0.22) });
    }
  }
  // FIADAS de cantaria onde `tem` deixa; `engole` (0 a 1) = quanto a rocha já comeu dali
  fiadas(em: Em, o: { a0: number; a1: number; h0: number; h1: number; fiada?: number; larg?: number; d?: number; k?: number; liso?: number; tem?: (a: number, h: number) => boolean; engole?: (a: number, h: number) => number; raso?: boolean }) {
    const r = this.r;
    const F0 = o.fiada ?? 0.44;
    const nl = Math.max(1, Math.round((o.h1 - o.h0) / F0));
    const F = (o.h1 - o.h0) / nl;
    const L = o.larg ?? 0.8;
    for (let j = 0; j < nl; j++) {
      const h0 = o.h0 + j * F;
      const vale = (a: number) => !o.tem || [0.03, 0.5, 0.97].every((v) => o.tem!(a, h0 + v * F));
      // os trechos livres desta fiada
      const N = Math.ceil((o.a1 - o.a0) / 0.06);
      let ini: number | null = null;
      for (let i = 0; i <= N + 1; i++) {
        const a = o.a0 + ((o.a1 - o.a0) * Math.min(i, N)) / N;
        const ok = i <= N && vale(a);
        if (ok && ini === null) ini = a;
        if (!ok && ini !== null) {
          let x = ini;
          const fim = a;
          ini = null;
          if (fim - x < 0.1) continue;
          let primeiro = true;
          while (x < fim - 0.02) {
            let w = L * (0.62 + r() * 0.76) * (primeiro ? 0.4 + r() * 0.6 : 1);
            primeiro = false;
            if (fim - x - w < L * 0.32) w = fim - x;
            const e = o.engole?.(x + w / 2, h0 + F / 2) ?? 0;
            if (e < 1 && r() > e * 1.15 - 0.1) this.ret(x, x + w, h0, h0 + F, -0.12, (o.d ?? 0.035) * (1 - e) + (r() - 0.5) * 0.022, em, { k: (o.k ?? 1) * (0.84 + r() * 0.3) * (1 - 0.2 * e), liso: o.liso, raso: o.raso, q: 0.03 });
            x += w;
          }
        }
      }
    }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('tom5', new THREE.Float32BufferAttribute(this.tom, 2));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    return g;
  }
  malha(mat: THREE.Material, sombra = false) {
    const m = new THREE.Mesh(this.geo(), mat);
    m.receiveShadow = true;
    m.castShadow = sombra;
    if (!sombra) m.userData.noShadow = true;
    m.userData.noCollide = m.userData.noPlan = true; // (o que sai mais de um dedo da parede tem a caixa dele, posta à parte)
    return m;
  }
}
// as caixas de um arco saliente: uma por aduela (o dado), e o pé dele (o jogador)
export function caixasDoArco(boxes: Box[], rects: Rect[], em: Em, ca: number, ch: number, r0: number, r1: number, d0: number, d1: number, o: { n?: number; pe?: number } = {}) {
  const n = o.n ?? 14;
  for (let i = 0; i < n; i++) {
    const [u, v] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI];
    const ps = [[r0, u], [r1, u], [r1, v], [r0, v], [r1, (u + v) / 2]].flatMap(([r, t]) => [d0, d1].map((d) => em(ca + r * Math.cos(t), ch + r * Math.sin(t), d)));
    const b = new THREE.Box3().setFromPoints(ps);
    boxes.push({ min: b.min.clone(), max: b.max.clone() });
    if (b.min.y < (o.pe ?? 0) + 1.75) rects.push([b.min.x, b.min.z, b.max.x, b.max.z, b.max.y, b.min.y - 1.75]);
  }
}

// ══ A ÁGUA ══ um dedo d'água parada em cima de lajes. A cópia da sala está embaixo dela, de verdade: aqui só o véu, a laje, o fio de brilho e a gota.
// O véu nunca passa de 0,36: o que o puzzle pede para ler no reflexo se lê de qualquer lugar
export interface Gota {
  x: number;
  z: number;
  de: number; // de que altura cai
  cada: number;
}
export function aguaParada(U: Luz5, F: Fogos, C: { X0: number; X1: number; Z0: number; Z1: number }, gotas: Gota[], tochas: number[]) {
  const baixa = aguaQual().q === 'baixa';
  const uGota = { value: gotas.map((g) => new THREE.Vector3(g.x, g.z, 99)) };
  const FIO = baixa ? '' : `{
          float n = ru5(vP.xz * vec2(0.55, 0.4) + vec2(uT * 0.017, -uT * 0.011)) + 0.35 * ru5(vP.xz * 1.7 - uT * 0.02);
          float fio = 1.0 - smoothstep(0.35, 0.8, abs(n - 0.66) / max(fwidth(n), 1e-4));
          float onde = smoothstep(0.6, 0.78, ru5(vP.xz * 0.33 + vec2(-uT * 0.02, uT * 0.013)));
          // (nunca onde o reflexo da linha aparece: nada passa em cima das palavras)
          float longe = max(smoothstep(1.4, 0.2, vP.x), max(smoothstep(-17.2, -18.4, vP.z), smoothstep(-6.8, -5.6, vP.z)));
          cor += uFrio * fio * onde * longe * 0.2 * (1.0 - smoothstep(0.5, 0.9, ci));
        }`;
  const RISCOS = tochas.map((i) => `{ vec3 L = uFg[${i}].xyz - vP; float dh = length(L.xz);
            float de = abs(Rh.x * L.z - Rh.y * L.x) / (0.1 + dh * 0.022); float dv = (ci * dh / rh - L.y) / (0.8 + dh * 0.16);
            cor += vec3(0.62, 0.33, 0.12) * uFk[${i}] * step(0.0, dot(Rh, L.xz)) * exp(-de * de - dv * dv) * 0.5 * (0.35 + 0.65 * step(0.45, ru5(vec2(vP.x * 0.6 + vP.z * 0.6, dh * 5.0) + uT * 0.08))); }`).join('\n');
  const mat = new THREE.ShaderMaterial({
    uniforms: { uOrig: U.uOrig, uFrio: U.uFrio, uT: U.uT, uDimA: U.uDimA, uFg: F.uFg, uFk: F.uFk, uGota, uTx: { value: (camadas ??= pedraEmCamadas([108, 101, 129], 58)) } },
    vertexShader: 'varying vec3 vP; uniform vec3 uOrig; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz - uOrig; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vP; uniform vec3 uOrig; uniform vec3 uFrio; uniform float uT; uniform float uDimA; uniform sampler2D uTx;
      uniform vec4 uFg[${NFG}]; uniform float uFk[${NFG}]; uniform vec3 uGota[${gotas.length}];
      float h5(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float ru5(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h5(i), h5(i + vec2(1.0, 0.0)), f.x), mix(h5(i + vec2(0.0, 1.0)), h5(i + 1.0), f.x), f.y); }
      void main(){
        vec3 E = cameraPosition - uOrig;
        vec3 R = normalize(vP - E);
        float ci = -R.y;
        float veu = mix(0.13, 0.36, smoothstep(0.12, 0.85, ci));
        // a laje, um dedo embaixo
        vec2 lj = vec2(vP.x / 2.4 + 0.5 * mod(floor(vP.z / 1.9), 2.0), vP.z / 1.9);
        vec2 fw = fwidth(vec2(vP.x / 2.4, lj.y));
        vec2 d = 0.5 - abs(fract(lj) - 0.5);
        float ju = max(1.0 - smoothstep(0.006, 0.006 + fw.x * 1.5, d.x), 1.0 - smoothstep(0.008, 0.008 + fw.y * 1.5, d.y));
        ju *= 1.0 - smoothstep(0.05, 0.2, max(fw.x, fw.y));
        vec3 pe = mix(vec3(0.12, 0.104, 0.175), texture2D(uTx, vP.xz / 4.0 + h5(floor(lj)) * 3.0).rgb, 0.55 * smoothstep(0.3, 0.75, ci));
        vec3 laje = pe * (0.75 + 0.5 * h5(floor(lj) + 0.5)) * (1.0 - 0.75 * ju);
        float luz = 0.0;
        for (int i = 0; i < ${NFG}; i++) { if (uFg[i].w <= 0.0) continue; float q = length(uFg[i].xyz - vP) / (uFg[i].w * 1.7); luz += max(0.0, 1.0 - q) * uFk[i]; }
        vec3 cor = laje * (uFrio * 0.55 + vec3(0.9, 0.5, 0.26) * min(luz, 1.0) * 0.8);
        // O FIO DE BRILHO: poucos, compridos, andam devagar; a superfície se vê por eles
        ${FIO}
        // o risco comprido das tochas (não das lanternas: o reflexo delas tem de se ler limpo)
        {
          float rh = max(length(R.xz), 0.05); vec2 Rh = R.xz / rh;
          ${RISCOS}
        }
        // A GOTA: os anéis abrem e se perdem antes de dois metros
        for (int i = 0; i < ${gotas.length}; i++) {
          float tg = uGota[i].z;
          if (tg > 4.5) continue;
          float r = length(vP.xz - uGota[i].xy);
          for (int k = 0; k < 3; k++) {
            float R0 = tg * 0.42 - float(k) * 0.17;
            if (R0 <= 0.0) continue;
            float w = max(fwidth(r) * 0.8, 0.012);
            cor += uFrio * (1.0 - smoothstep(w, w * 2.0, abs(r - R0))) * 0.5 * (1.0 - float(k) * 0.28) * pow(max(0.0, 1.0 - R0 / 1.9), 1.5);
          }
        }
        gl_FragColor = vec4(cor * veu * mix(2.4, 1.35, smoothstep(0.35, 0.9, ci)) * uDimA, veu);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(C.X1 - C.X0, C.Z1 - C.Z0).rotateX(-Math.PI / 2).translate((C.X0 + C.X1) / 2, 0, (C.Z0 + C.Z1) / 2), mat);
  chao.renderOrder = -1; // (o que é transparente no reflexo, antes dele; o que é transparente em cima, depois)
  return { chao, uGota };
}

// ══ A SALA ══
export interface Medidas15 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  pat: { x0: number; z0: number; x1: number; z1: number; y: number };
  esc: { x0: number; x1: number; zLow: number; n: number };
  porta: number; // o x da porta do norte
  entrada: number; // o z da entrada
  verga: { y: number; meia: number };
  nicho: [number, number];
  linha: { z0: number; z1: number; y: number }; // de nicho a nicho
  alturas: number[]; // as fiadas em que as alturas se comparam
}
export const CIRCULO = { z: -11.9, r: 7.0 };
const FRIO15 = '0.34 * exp(-P5.y / 2.1) * (0.8 - 0.3 * N5.y) + 0.12 * (0.7 + 0.3 * N5.y)';
export const pedra15 = (U: Luz5, F: Fogos, o: Partial<PedraOpts> = {}) => pedraFunda(U, F, { frio: FRIO15, espelha: true, agua: 0, ...o });

export function arteQuaseSemSom(kit: Kit, U: Luz5, F: Fogos, M: Medidas15, boxes: Box[], rects: Rect[]) {
  const { X0, X1, Z0, Z1 } = M.caixa;
  const P = pedra15(U, F, { geo: true });
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const dentroDoArco = (a: number, h: number, c: number, r: number) => Math.hypot(a - c, h) < r;
  const vao = (a: number, h: number, c: number, y: number, w = 1.27) => Math.abs(a - c) < w && (h < y + 1.7 || Math.hypot(a - c, h - y - 1.7) < w); // (o arco de uma porta, com o aro)
  // a rocha engole a cantaria de cima para baixo, em ondas
  const engole = (topo: number, s: number) => (a: number, h: number) => THREE.MathUtils.smoothstep(h + 1.3 * noise3(a * 0.4, s, 2, 31) - 0.6, topo - 1.3, topo + 0.2);
  const arcoCego = (m: Malha, em: Em, c: number, r: number) => {
    m.arco(em, c, 0, r, r + 0.34, 9, 0, 0.3, { k: 1.5, q: 0.04, chave: 0.1 });
    m.arco(em, c, 0, r - 0.13, r, 9, 0, 0.14, { k: 0.8, q: 0.02 });
    // (o fundo: uma laje lisa e escura)
    const N = 12;
    for (let i = 0; i < N; i++) {
      const [u, v] = [(i / N) * Math.PI, ((i + 1) / N) * Math.PI];
      const p = [[c, 0], [c + (r - 0.1) * Math.cos(u), (r - 0.1) * Math.sin(u)], [c + (r - 0.1) * Math.cos(v), (r - 0.1) * Math.sin(v)]] as P2[];
      m.face(p.map((q) => em(q[0], q[1], 0.012)), em(c, 0, 1).sub(em(c, 0, 0)), 0.5, p.map((q) => [q[0] / 4, q[1] / 4] as P2), 0.35);
    }
    caixasDoArco(boxes, rects, em, c, 0, r - 0.13, r + 0.36, 0, 0.31);
  };

  // ── O LESTE: o círculo ──
  {
    const { z: C, r: R } = CIRCULO;
    const m = new Malha(1501);
    m.arco(leste, C, 0, R, R + 0.55, 25, 0, 0.25, { k: 2.0, q: 0.05, alterna: 0.1, chave: 0.2 });
    m.arco(leste, C, 0, R - 0.26, R, 25, 0, 0.11, { k: 1.25, q: 0.025, liso: 0.5 });
    caixasDoArco(boxes, rects, leste, C, 0, R - 0.26, R + 0.66, 0, 0.27, { n: 26 });
    const corda = (h: number) => Math.sqrt(Math.max(0, (R - 0.2) ** 2 - h * h));
    // a laje da linha, uma só, de nicho a nicho; o resto do disco em cantaria grande e lisa
    const Y = [0, M.linha.y - 0.56, M.linha.y + 0.56, ...M.alturas, 6.1, 6.6];
    for (let j = 0; j < Y.length - 1; j++) {
      const [h0, h1] = [Y[j], Y[j + 1]];
      const L = Math.min(corda(h0), corda(h1) + 0.35);
      const cortes = j === 1 ? [C - L, M.linha.z0, M.linha.z1, C + L] : (() => {
        const n = Math.max(2, Math.round((2 * L) / 2.3));
        return Array.from({ length: n + 1 }, (_, i) => C - L + (2 * L * (i + (i > 0 && i < n ? (j % 2 ? 0.22 : -0.2) : 0))) / n);
      })();
      for (let i = 0; i < cortes.length - 1; i++) m.ret(cortes[i], cortes[i + 1], h0, h1, -0.05, 0.006, leste, { k: (j === 1 && i === 1 ? 0.62 : 0.7) + 0.1 * m.r(), q: 0.014, liso: 0.72, lascas: 0 });
    }
    for (const h of M.alturas) m.ret(C - corda(h), C + corda(h), h - 0.03, h + 0.025, 0, 0.055, leste, { k: 1.25, q: 0.012, liso: 0.4, lascas: 0 });
    // fora do círculo, a cantaria que a rocha engole
    m.fiadas(leste, { a0: Z0, a1: Z1, h0: 0, h1: 6.2, tem: (a, h) => !dentroDoArco(a, h, C, R + 0.5), engole: engole(4.9, 1), k: 0.92 });
    kit.group.add(m.malha(P));
  }
  // ── O NORTE: a porta entre dois arcos ──
  {
    const m = new Malha(1502);
    for (const [c, r] of [[-4.55, 1.5], [4.2, 1.5]]) arcoCego(m, norte, c, r);
    m.ret(M.porta - M.verga.meia - 0.3, M.porta + M.verga.meia + 0.3, M.verga.y - 0.4, M.verga.y + 0.4, -0.05, 0.008, norte, { k: 0.7, q: 0.02, liso: 0.6 });
    m.ret(M.porta - M.verga.meia - 0.5, M.porta + M.verga.meia + 0.5, M.verga.y + 0.4, M.verga.y + 0.56, 0, 0.13, norte, { k: 1.2, q: 0.03 });
    boxes.push({ min: V(M.porta - M.verga.meia - 0.5, M.verga.y + 0.4, Z0), max: V(M.porta + M.verga.meia + 0.5, M.verga.y + 0.56, Z0 + 0.14) });
    m.fiadas(norte, {
      a0: X0, a1: X1, h0: 0, h1: 6.2, engole: engole(5.0, 2), k: 0.94,
      tem: (a, h) => !vao(a, h, M.porta, 0) && !dentroDoArco(a, h, -4.55, 1.82) && !dentroDoArco(a, h, 4.2, 1.82) && !(Math.abs(a - M.porta) < M.verga.meia + (h > M.verga.y + 0.4 ? 0.5 : 0.3) && h > M.verga.y - 0.4 && h < M.verga.y + 0.56),
    });
    kit.group.add(m.malha(P));
  }
  // ── O OESTE: a entrada no alto, um arco de cada lado, longe ──
  {
    const m = new Malha(1503);
    for (const [c, r] of [[-19.1, 1.5], [-3.6, 1.7]]) arcoCego(m, oeste, c, r);
    m.fiadas(oeste, {
      a0: Z0, a1: Z1, h0: 0, h1: 6.2, engole: engole(5.0, 3), k: 0.94,
      tem: (a, h) => !vao(a, h, M.entrada, M.pat.y) && !dentroDoArco(a, h, -19.1, 1.82) && !dentroDoArco(a, h, -3.6, 2.02) && !(Math.abs(a - M.entrada) < 0.75 && h > 3.9 && h < 4.6),
    });
    kit.group.add(m.malha(P));
  }
  // ── O SUL ──
  {
    const m = new Malha(1504);
    arcoCego(m, sul, 3.6, 1.5);
    const [nx, ny] = M.nicho;
    m.fiadas(sul, { a0: X0, a1: X1, h0: 0, h1: 5.8, engole: engole(4.4, 4), k: 0.94, tem: (a, h) => !dentroDoArco(a, h, 3.6, 1.82) && !(Math.abs(a - nx) < 1.05 && h > ny - 0.55 && h < ny + 1.12) });
    kit.group.add(m.malha(P));
  }
  // ── O PATAMAR, a escada, o parapeito e o PÓRTICO por onde se vê a sala ao chegar ──
  {
    const m = new Malha(1505);
    const { x0, z0, x1, z1, y } = M.pat;
    const frente: Em = (a, h, d) => V(x1 - 0.0 + d, h, a);
    m.fiadas(frente, { a0: z0, a1: z1, h0: 0, h1: y - 0.1, fiada: 0.45, larg: 0.9, d: 0, k: 0.95 });
    m.fiadas((a, h, d) => V(a, h, z0 - d), { a0: x0, a1: x1, h0: 0, h1: y - 0.1, fiada: 0.45, larg: 0.9, d: 0, k: 0.95 });
    // o piso, gasto da porta à escada
    const cima: Em = (a, h, d) => V(a, y + d, h);
    const XS = [x0, x0 + 0.78, x0 + 1.5, x1];
    const ZS = [z0, z0 + 1.0, z0 + 2.15, z1];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.ret(XS[i], XS[i + 1], ZS[j], ZS[j + 1], -0.1, -0.004 - (i < 2 && j > 0 ? 0.008 : 0), cima, { k: (i < 2 && j > 0 ? 1.3 : 1.0) * (0.92 + 0.16 * m.r()), q: 0.022, liso: 0.25 });
    // os degraus
    const dp = (M.esc.zLow - z1) / M.esc.n;
    for (let k = 0; k < M.esc.n; k++) {
      const zb = M.esc.zLow - k * dp;
      const topo = ((k + 1) * y) / M.esc.n;
      m.caixa(M.esc.x0, Math.max(0, topo - y / M.esc.n - 0.05), z1, M.esc.x1, topo - 0.06, zb, { k: 0.85, q: 0.01 });
      m.caixa(M.esc.x0 - 0.02, topo - 0.075, zb - dp - 0.02, M.esc.x1 + 0.02, topo, zb + 0.05, { k: 1.22, q: 0.022, liso: 0.2, fundo: true });
    }
    // a guarda: o corpo e a capa
    for (const [a0, b0, a1, b1] of [[x1 - 0.14, z0, x1, z1], [x0, z0, x1, z0 + 0.14]]) {
      const emX = a1 - a0 > b1 - b0;
      const n = 3;
      for (let i = 0; i < n; i++) {
        const t = (q: number) => (emX ? a0 + ((a1 - a0) * q) / n : b0 + ((b1 - b0) * q) / n);
        if (emX) m.caixa(t(i), y, b0, t(i + 1) - 0.006, y + 0.34, b1, { k: 0.95, q: 0.015 });
        else m.caixa(a0, y, t(i), a1, y + 0.34, t(i + 1) - 0.006, { k: 0.95, q: 0.015 });
        if (emX) m.caixa(t(i), y + 0.34, b0 - 0.03, t(i + 1) - 0.006, y + 0.45, b1 + 0.03, { k: 1.25, q: 0.028, fundo: true });
        else m.caixa(a0 - 0.03, y + 0.34, t(i), a1 + 0.03, y + 0.45, t(i + 1) - 0.006, { k: 1.25, q: 0.028, fundo: true });
      }
    }
    // as duas colunas nascem da água, do lado de fora da guarda
    const cx = x1 + 0.22;
    const meio = (z0 + z1) / 2;
    const S = 3.4;
    for (const cz of [z0 + 0.1, z1 - 0.1]) {
      const b = (h0: number, h1: number, w: number, o: PecaOpts) => m.caixa(cx - w, h0, cz - w, cx + w, h1, cz + w, { ...o, fundo: h0 > 0.5 });
      b(0, 0.26, 0.21, { k: 1.0, q: 0.03 });
      b(0.26, 0.38, 0.17, { k: 1.25, q: 0.035 });
      let h = 0.38;
      for (const g of [0.92, 0.74, 1.02]) { b(h, h + g - 0.008, 0.128, { k: 0.92 + 0.2 * m.r(), q: 0.042 }); h += g; }
      b(3.06, 3.16, 0.165, { k: 1.2, q: 0.03 });
      b(3.16, S, 0.21, { k: 1.05, q: 0.05 });
      boxes.push({ min: V(cx - 0.21, 0, cz - 0.21), max: V(cx + 0.21, S, cz + 0.21) });
      rects.push([cx - 0.21, cz - 0.21, cx + 0.21, cz + 0.21]);
    }
    const r0 = (z1 - z0) / 2 - 0.1 - 0.16;
    const emP: Em = (a, h, d) => V(cx + d, h, a);
    const emO: Em = (a, h, d) => V(cx - d, h, a);
    m.arco(emP, meio, S, r0, r0 + 0.33, 11, 0, 0.15, { k: 1.05, q: 0.035, chave: 0.09 });
    m.arco(emO, meio, S, r0, r0 + 0.33, 11, 0, 0.15, { k: 1.05, q: 0.035, chave: 0.09 });
    caixasDoArco(boxes, [], (a, h, d) => V(cx + d, h, a), meio, S, r0, r0 + 0.35, -0.16, 0.16, { n: 8 });
    kit.group.add(m.malha(P));
  }
  // ── QUEM PASSOU ── tirou os sapatos antes de descer
  {
    const g: THREE.BufferGeometry[] = [];
    const y = M.pat.y;
    const poe = (q: THREE.BufferGeometry, cor: number, k = 1) => {
      const n = q.index ? q.toNonIndexed() : q;
      n.deleteAttribute('uv');
      const c = new THREE.Color(cor).multiplyScalar(k);
      n.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3));
      g.push(n);
    };
    for (const [x, z, a] of [[-5.52, -13.62, -0.12], [-5.5, -13.42, 0.2]]) {
      const S = (q: THREE.BufferGeometry) => q.rotateY(a).translate(x, y, z);
      poe(S(dobrada(0.3, 0.028, 0.115)), COR.breu, 2.4);
      poe(S(dobrada(0.17, 0.062, 0.1).translate(0.055, 0.022, 0)), COR.couro, 1.5); // a gáspea, para o leste
      poe(S(dobrada(0.15, 0.115, 0.098).translate(-0.075, 0.022, 0)), COR.couro, 1.7);
      poe(S(new THREE.BoxGeometry(0.095, 0.004, 0.056).translate(-0.072, 0.139, 0)), COR.breu);
    }
    poe(dobrada(0.2, 0.05, 0.42).translate(M.pat.x1 - 0.07, y + 0.45, -13.0), COR.la, 0.9); // o pano dos pés, dobrado em cima da guarda
    poe(dobrada(0.17, 0.03, 0.34).translate(M.pat.x1 - 0.07, y + 0.5, -13.0), COR.osso, 0.9);
    poe(torno([[0.001, 0], [0.075, 0.001], [0.06, 0.014], [0.034, 0.026], [0.032, 0.075], [0.02, 0.066], [0.001, 0.062]], 9).translate(M.pat.x1 - 0.07, y + 0.45, -14.75), COR.papel);
    const pos: number[] = [];
    const nor: number[] = [];
    const cor: number[] = [];
    for (const q of g) {
      pos.push(...(q.attributes.position.array as Float32Array));
      nor.push(...(q.attributes.normal.array as Float32Array));
      cor.push(...(q.attributes.color.array as Float32Array));
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    const m = new THREE.Mesh(G, noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true })));
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    kit.group.add(m);
  }
  // ── A GOTA QUE CAI ── (o anel dela é da água)
  const pingo = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.014, 0.16, 5), new THREE.MeshBasicMaterial({ color: 0xb4aed0 }));
  pingo.userData.noCollide = pingo.userData.noPlan = pingo.userData.noShadow = true;
  pingo.visible = false;
  kit.group.add(pingo);
  return { pingo };
}

// uma lanterna de chapa furada: o número são furos, e a luz passa por eles. `ferro` = a chapa e as varas; `luz` = as frestas; o número é da sala
export function lanternaGeo(x: number, y: number, z: number, teto: number) {
  const c = (w: number, h: number, d: number, px: number, py: number, pz: number) => new THREE.BoxGeometry(w, h, d).translate(x + px, y + py, z + pz).toNonIndexed();
  const cone = (r0: number, r1: number, h: number, py: number) => new THREE.CylinderGeometry(r1, r0, h, 4, 1).rotateY(Math.PI / 4).translate(x, y + py, z).toNonIndexed();
  const ferro = [c(0.58, 0.58, 0.58, 0, 0, 0), cone(0.5, 0.5, 0.05, 0.315), cone(0.45, 0.19, 0.11, 0.395), cone(0.19, 0.23, 0.05, 0.475), cone(0.5, 0.5, 0.05, -0.315), cone(0.13, 0.42, 0.12, -0.4), cone(0.02, 0.09, 0.1, -0.51)];
  for (const a of [-1, 1]) for (const b of [-1, 1]) ferro.push(c(0.05, 0.6, 0.05, a * 0.3, 0, b * 0.3), c(0.018, 0.5, 0.018, a * 0.13, 0.72, b * 0.13));
  ferro.push(c(0.3, 0.03, 0.03, 0, 0.97, 0), c(0.03, 0.03, 0.3, 0, 0.97, 0));
  const L = teto - y - 0.97;
  ferro.push(new THREE.CylinderGeometry(0.016, 0.016, L, 5).translate(x, y + 0.97 + L / 2, z).toNonIndexed());
  for (let h = y + 1.4; h < teto - 0.3; h += 0.9) ferro.push(new THREE.OctahedronGeometry(0.045).translate(x, h, z).toNonIndexed());
  // as frestas: um filete em volta, em cima e embaixo da chapa
  const luz = [-1, 1].flatMap((s) => [c(0.594, 0.02, 0.5, 0, s * 0.275, 0), c(0.5, 0.02, 0.594, 0, s * 0.275, 0)]);
  return { ferro, luz };
}
// uma estrela: três losangos compridos cruzados (de qualquer lado se vê uma estrela)
export function estrelaGeo(r: number) {
  const g = [0, 1, 2].map((e) => {
    const q = new THREE.OctahedronGeometry(1).toNonIndexed();
    const s = [0.2, 0.2, 0.2];
    s[e] = 1;
    return q.scale(s[0] * r, s[1] * r, s[2] * r);
  });
  const p = g.flatMap((q) => Array.from(q.attributes.position.array as Float32Array));
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  G.computeVertexNormals();
  return G;
}
