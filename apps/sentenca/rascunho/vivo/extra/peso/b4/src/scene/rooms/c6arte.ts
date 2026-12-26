// A ARTE COMUM DO CAPÍTULO 6 (docs/cap6/arte.md; DIRECAO_DE_ARTE.md §9): a rocha que se parte em FOLHAS, em pé, e a ESCRITA QUE É A LUZ.
//  · A LUZ É CONTA (`Luz6`): cada linha de escrita é um trecho de luz (de a até b, para o lado n), somado no shader de toda a pedra da sala. Apagada a
//    frase (o NÃO nela), a luz dela apaga junto. As luzes de verdade são poucas e só para as coisas (o dado, a mão, as placas).
//  · A PEDRA (`pedra6`): lascas finas em pé, uma por cima da outra, com o relevo que a luz rasante das frases pega. Sai sempre em cinza: a paleta do
//    capítulo tem nove cinzas, e qualquer cor que sobre cai no roxo ou no dourado, que são de outras coisas.
//  · A LÂMINA QUE NÃO É (`Desfaz`): a partir de onde o dado entrou, a pedra se abre numa onda; fica o desenho dela em pontos. Na volta, a onda se fecha.
import * as THREE from 'three';
import { pxTex, rng } from '../fundo';
import { ecoWalker, makeEco, type EcoPose } from '../ecos';
import { fxClock, fxDim } from '../fx';
import type { Inscription } from '../inscription';
import type { Kit } from '../kit';
import type { CorridorDress } from '../connector';
import type { Ctx } from '../types';
import { Malha, type Em } from './c5quasesemsomArte';

export const NR = 8;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
const f1 = (v: number) => v.toFixed(4);

// A COR DE TODA PEDRA DAQUI: cinza; enquanto quem joga está no abismo (o portão e o que se vê por ele), o violeta de lá: aquela paleta não tem cinza, e o
// cinza caía no marrom do fogo
const TINTA = { value: new THREE.Vector3(0.985, 0.985, 1.05) };
export const DO_ABISMO = { aqui: false, seVe: true }; // (quem joga está nele; da s1, ele se vê agora)
export function tinge6(noAbismo: boolean) {
  DO_ABISMO.aqui = noAbismo;
  if (noAbismo) TINTA.value.set(0.93, 0.735, 1.72);
  else TINTA.value.set(0.985, 0.985, 1.05);
}

// ══ A LUZ ══
export interface Fio6 {
  liga(k: number): void; // 0 = apagada, 1 = inteira
}
export class Luz6 {
  uInv = { value: new THREE.Matrix4() }; // do mundo para a sala
  uLa: { value: THREE.Vector4[] }; // o começo, e o alcance (m)
  uLb: { value: THREE.Vector4[] }; // o fim, e a força
  uLn: { value: THREE.Vector4[] }; // para onde ela olha (0 = para todo lado), e quantas frases há no trecho
  uRego = { value: Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, 0)) }; // onde cada lâmina assenta no chão (x0, z0, x1, z1)
  uX = { value: new THREE.Vector4() }; // o que a sala quiser (o `extra` dela lê)
  extra = ''; // GLSL: a luz própria da sala, em toda pedra dela (soma em `ex6`)
  pars = ''; // GLSL: o que o `extra` precisa ter declarado; e os uniformes disso
  antes = ''; // GLSL: o que o `tapa` precisa ter declarado
  tapa = ''; // GLSL: dentro do laço das linhas de luz, antes da conta: `s6 = ` quanto desta linha (de `a`) chega ao ponto (P, N): os andares da s11
  mais: Record<string, { value: unknown }> = {};
  uDimA = fxDim as { value: number };
  uT = fxClock as { value: number };
  private n = 0;
  // (`nl` = quantas linhas de luz cabem: é o laço do shader)
  constructor(readonly nl = 16) {
    const v = () => ({ value: Array.from({ length: nl }, () => new THREE.Vector4()) });
    [this.uLa, this.uLb, this.uLn] = [v(), v(), v()];
  }
  private nr = 0;
  // uma linha de luz de `a` a `b`, a 40 cm da face de normal `n`
  linha(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3 | null, o: { forca?: number; alcance?: number; frases?: number } = {}): Fio6 {
    const i = this.n++;
    if (i >= this.nl) {
      console.error('c6arte: linhas de luz demais'); // i18n-ok
      return { liga() {} };
    }
    const f = o.forca ?? 1;
    const k = n ? 0.4 : 0;
    this.uLa.value[i].set(a.x + (n?.x ?? 0) * k, a.y, a.z + (n?.z ?? 0) * k, o.alcance ?? 5.5);
    this.uLb.value[i].set(b.x + (n?.x ?? 0) * k, b.y, b.z + (n?.z ?? 0) * k, f);
    this.uLn.value[i].set(n?.x ?? 0, n?.y ?? 0, n?.z ?? 0, o.frases ?? 0);
    return { liga: (v) => void (this.uLb.value[i].w = f * v) };
  }
  // a luz de uma frase numa parede
  daFrase(ins: Inscription, o: { forca?: number; alcance?: number } = {}): Fio6 {
    const b = new THREE.Box3();
    for (const p of ins.panels) b.expandByPoint(p.mesh.position);
    return this.linha(b.min.clone(), b.max.clone().setY(b.min.y), ins.normal, { forca: 0.9, alcance: 3.4, ...o });
  }
  rego(x0: number, z0: number, x1: number, z1: number) {
    if (this.nr < NR) this.uRego.value[this.nr++].set(x0, z0, x1, z1);
  }
  anda(kit: Kit) {
    this.uInv.value.copy(kit.group.matrixWorld).invert();
  }
  uniforms() {
    return { uInv: this.uInv, uLa: this.uLa, uLb: this.uLb, uLn: this.uLn, uRego: this.uRego, uX: this.uX, uDimA: this.uDimA, uT: this.uT, uTin: TINTA, ...this.mais };
  }
}

// ══ A TEXTURA ══ 4 m de lado e 8 de altura, 64 px por metro: r = o tom, g = a borda das lascas (o que sobra dela em pontos), alfa = a altura
let folhas: THREE.Texture | null = null;
export function texturaFolhas() {
  if (folhas) return folhas;
  const [W, H] = [256, 512];
  // (o ruído que fecha dos quatro lados)
  const hs = (x: number, y: number, s: number) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const vn = (x: number, y: number, px: number, py: number, s: number) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [x - xi, y - yi];
    const [u, v] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)];
    const c = (i: number, j: number) => hs(((xi + i) % px + px) % px, ((yi + j) % py + py) % py, s);
    return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v;
  };
  // a pedra se parte em LASCAS de quina reta (cada pedaço, a sua altura), como a ardósia: um ruído macio dava curvas de madeira
  const lasca = (x: number, y: number, px: number, py: number, s: number) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    let [perto, val] = [9, 0];
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const [a, b] = [(((xi + i) % px) + px) % px, (((yi + j) % py) + py) % py];
        const d = Math.hypot(xi + i + hs(a, b, s) - x, yi + j + hs(a, b, s + 1) - y);
        if (d < perto) [perto, val] = [d, hs(a, b, s + 2)];
      }
    return val;
  };
  const alt = new Float32Array(W * H);
  const cam = new Float32Array(W * H);
  const L = 6;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const [u, v] = [x / W, y / H];
      const torce = (vn(u * 40, v * 70, 40, 70, 9) - 0.5) * 0.012;
      let n = lasca((u + torce) * 6, (v + torce) * 9, 6, 9, 1) * 0.5 + lasca((u + torce) * 15, (v + torce) * 21, 15, 21, 12) * 0.24 + vn(u * 5, v * 8, 5, 8, 3) * 0.26;
      n = Math.min(0.999, Math.max(0, (n - 0.2) / 0.6));
      const c = Math.floor(n * L);
      cam[y * W + x] = c;
      alt[y * W + x] = c / L + (vn(u * 90, v * 30, 90, 30, 4) - 0.5) * 0.05;
    }
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W, H];
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  const im = g.createImageData(W, H);
  const at = (a: Float32Array, x: number, y: number) => a[((y + H) % H) * W + ((x + W) % W)];
  const r = rng(6011);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const c = cam[i];
      // a lasca de cima faz sombra na de baixo, à direita e embaixo dela; a quina dela é clara
      const sombra = Math.max(0, at(cam, x - 1, y) - c, (at(cam, x - 2, y) - c) * 0.6, at(cam, x, y - 1) - c, (at(cam, x, y - 2) - c) * 0.6);
      const quina = Math.max(0, c - at(cam, x + 1, y), (c - at(cam, x, y + 1)) * 0.8);
      let t = 0.66 + 0.07 * ((c * 5) % 4) + (vn((x / W) * 70, (y / H) * 70, 70, 70, 6) - 0.5) * 0.16 + (r() - 0.5) * 0.05;
      t *= 1 - Math.min(0.5, sombra * 0.34);
      t += Math.min(0.24, quina * 0.17);
      im.data[i * 4] = Math.max(0, Math.min(255, t * 230));
      im.data[i * 4 + 1] = quina > 0 ? 255 : 0;
      im.data[i * 4 + 2] = Math.max(0, Math.min(255, alt[i] * 255));
      im.data[i * 4 + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  folhas = pxTex(cv);
  folhas.colorSpace = THREE.NoColorSpace;
  folhas.magFilter = THREE.LinearFilter; // (de perto, a altura tem de ser lisa; o pixel é o da tela)
  return folhas;
}

const RUIDO = /* glsl */ `
  float h6(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float ru6(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h6(i), h6(i + vec2(1.0, 0.0)), f.x), mix(h6(i + vec2(0.0, 1.0)), h6(i + 1.0), f.x), f.y); }`;
// (`macia`: a queda larga, a do portão; nas salas ela é curta: perto da frase é claro, a dois metros já é escuro)
const LUZES = (NL: number, macia = false, tapa = '') => /* glsl */ `
  uniform vec4 uLa[${NL}]; uniform vec4 uLb[${NL}]; uniform vec4 uLn[${NL}];
  float escrita6(vec3 P, vec3 N){
    float r = 0.0;
    ${macia ? '' : 'vec2 pj = vec2(P.x + P.z, P.y); float ji = 0.66 + 0.46 * ru6(pj * vec2(0.8, 0.55)) + 0.24 * ru6(pj * vec2(2.7, 1.5) + 5.0); // (a luz escorre pela pedra: nunca um círculo)'}
    for (int i = 0; i < ${NL}; i++) {
      if (uLb[i].w < 0.002) continue;
      vec3 a = uLa[i].xyz, ab = uLb[i].xyz - a, q = P - a;
      if (dot(q, uLn[i].xyz) < -0.475) continue; // (a lâmina tapa a luz para o lado de lá)
      ${tapa ? `float s6 = 1.0; ${tapa} if (s6 < 0.01) continue;` : ''}
      float t = clamp(dot(q, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
      vec3 l = ab * t - q;
      float d = max(length(l), 0.05);
      ${macia ? '' : 'd *= d > 0.7 ? mix(1.0, ji, min(1.0, d - 0.7)) : 1.0;'}
      float s = max(0.0, 1.0 - d / uLa[i].w);
      float m = uLn[i].w > 0.5 ? 0.22 + 0.78 * smoothstep(0.1, 0.9, abs(sin(3.14159 * t * uLn[i].w))) : 1.0;
      r += ${macia ? 's * s' : 's * exp(-0.92 * d)'} * m * uLb[i].w${tapa ? ' * s6' : ''} * (0.26 + 0.74 * max(dot(N, normalize(l)), 0.0));
    }
    return r;
  }`;

export interface Pedra6 {
  geo?: boolean; // as peças da `Malha` (o tom, o liso e o desenho vêm nelas)
  tom?: number;
  liso?: number; // 1 = sem lasca nenhuma (a lâmina lisa)
  amb?: number; // a luz que há em todo lugar
  alto?: [number, number]; // onde ela some para cima (m)
  lajes?: [number, number]; // um chão de lajes
  chao?: boolean; // com os regos das lâminas
  extra?: string; // GLSL: a luz própria da sala, em P6 e N6 (soma em `ex6`)
  luz?: number; // quanto as luzes de verdade contam (0 = nem se calculam)
  lisa?: boolean; // a luz não vai em degraus (onde a sombra tem de ter a beira certa)
  teto?: number; // o mais claro que ela chega (linear)
  desfaz?: Desfaz; // a lâmina que se abre em onda
  lado?: THREE.Side;
  macia?: boolean; // a luz larga e o claro por toda parte (o portão, no abismo)
  relevo?: number; // quanto a luz pega nas lascas (0,11)
  muda?: boolean; // nenhuma frase a acende (a lâmina lisa): só a luz que a sala der em `extra`
  veios?: { v: THREE.Vector2; k: number; raro?: number }; // os ESTRATOS de luz, deitados: `v` = a faixa que fica sem nenhum (a da frase), `k` = a força
}
// OS ESTRATOS: veios claros que correm deitados pelas faces, partidos e desiguais, como linhas que ninguém chegou a escrever. Nunca na altura da frase
const VEIOS = /* glsl */ `
  uniform vec2 uVe; uniform float uVk; uniform float uVr;
  float veio6(float a, float y, out float h){
    float g = y + 0.05 * a - 0.5 * ru6(vec2(a * 0.24, 4.0)) - 0.17 * ru6(vec2(a * 0.95, 8.0)) - 0.045 * ru6(vec2(a * 3.7, 2.0));
    float i = floor(g / 0.92);
    float r = h6(vec2(i, 3.0));
    float d = g - (i + 0.5) * 0.92 - 0.42 * (r - 0.5);
    float tem = smoothstep(uVr, uVr + 0.3, ru6(vec2(a * 0.33 + i * 7.3, i * 1.7)));
    tem *= max(smoothstep(uVe.x, uVe.x - 0.15, y), smoothstep(uVe.y, uVe.y + 0.15, y)) * smoothstep(0.25, 0.45, y);
    float fw = max(length(vec2(dFdx(y), dFdy(y))), 1e-4);
    // (um veio e, rente a ele, um fio mais fraco; engrossam, afinam e se apagam aos poucos: nada de traço reto nem falhado, que é do risco do dado)
    float w = 0.004 + 0.034 * pow(ru6(vec2(a * 1.7, i + 20.0)), 2.0);
    float c = 0.25 + 0.75 * ru6(vec2(a * 2.9, i * 3.1));
    float l = (1.0 - smoothstep(w, w + fw, abs(d))) * c * min(1.0, w * 2.0 / fw + 0.3);
    float d2 = d - 0.07 - 0.1 * ru6(vec2(a * 0.7, i + 40.0));
    l = max(l, (1.0 - smoothstep(0.004, 0.004 + fw, abs(d2))) * 0.42 * smoothstep(0.35, 0.7, ru6(vec2(a * 1.3 + 9.0, i))) * min(1.0, 0.01 / fw + 0.35));
    h = exp(-abs(d) / 0.17) * tem * c;
    return l * tem;
  }`;
export function pedra6(U: Luz6, o: Pedra6 = {}) {
  const V_ = o.veios;
  const AMB = o.macia ? '(0.72 + 0.28 * N6.y)' : '(N6.y > 0.0 ? mix(0.75, 2.1, N6.y) : 0.5)';
  const VEIO_SOMA = 'if (abs(N6.y) < 0.6) { float vh; float vl = veio6(abs(vG6.x) > abs(vG6.z) ? P6.z : P6.x + 40.0, P6.y, vh); v6 += (0.34 * vl + 0.035 * vh) * uVk * uDimA; }';
  const u = { ...(V_ ? { uVe: { value: V_.v }, uVk: { value: V_.k }, uVr: { value: V_.raro ?? 0.36 } } : {}), uTx: { value: texturaFolhas() }, uTom: { value: o.tom ?? 1 }, uLis: { value: o.liso ?? 0 } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: o.lado ?? THREE.FrontSide });
  const LAJES = o.lajes
    ? /* glsl */ `{
        // as lajes: fiadas de grossura igual e comprimento desencontrado, cada uma com o tom dela e um tico torta
        float fi = floor(P6.z / ${f1(o.lajes[1])});
        vec2 lj = vec2(P6.x / ${f1(o.lajes[0])} + h6(vec2(fi, 7.0)) * 3.0, P6.z / ${f1(o.lajes[1])});
        lj += (vec2(ru6(P6.xz * 1.7), ru6(P6.xz * 1.7 + 9.0)) - 0.5) * 0.05;
        vec2 fw = max(fwidth(vec2(P6.x / ${f1(o.lajes[0])}, lj.y)), 1e-4);
        vec2 dl = 0.5 - abs(fract(lj) - 0.5);
        vec2 wl = 0.018 / vec2(${f1(o.lajes[0])}, ${f1(o.lajes[1])});
        float j = max(1.0 - smoothstep(wl.x, wl.x + fw.x, dl.x), 1.0 - smoothstep(wl.y, wl.y + fw.y, dl.y));
        float bj = max(1.0 - smoothstep(wl.x * 2.6, wl.x * 3.4 + fw.x, dl.x), 1.0 - smoothstep(wl.y * 2.6, wl.y * 3.4 + fw.y, dl.y));
        alb6 *= (0.84 + 0.3 * h6(floor(lj) + 0.5)) * (1.0 + 0.3 * bj) * (1.0 - 0.78 * j * min(1.0, 0.05 / max(fw.x, fw.y) + 0.35));
        // o pó: junta em manchas, e ninguém o varreu
        alb6 = mix(alb6, 0.26 * uTom, smoothstep(0.5, 0.72, ru6(P6.xz * 0.8 + 3.0)) * 0.45 * (1.0 - j));
      }`
    : '';
  const REGOS = o.chao
    ? /* glsl */ `for (int i = 0; i < ${NR}; i++) {
        vec4 g = uRego[i];
        if (g.z <= g.x) continue;
        vec2 q = abs(P6.xz - 0.5 * (g.xy + g.zw)) - 0.5 * (g.zw - g.xy);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        d += (ru6(P6.xz * 9.0) - 0.5) * 0.03;
        if (d < 0.0) alb6 *= 0.12;
        else alb6 *= (1.0 + 0.5 * step(d, 0.045)) * (1.0 - 0.42 * exp(-d * 5.0));
      }`
    : '';
  const [al0, al1] = o.alto ?? [5, 14];
  m.onBeforeCompile = (sh: Sh) => {
    Object.assign(sh.uniforms, U.uniforms(), u, o.desfaz?.uniforms ?? {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vP6; varying vec3 vG6; uniform mat4 uInv;${o.geo ? ' attribute vec2 tom5; varying vec2 vT6; varying vec2 vU6;' : ''}${o.desfaz ? ' attribute vec2 aQ; varying vec2 vQ;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nmat4 m6 = uInv * modelMatrix; vP6 = (m6 * vec4(transformed, 1.0)).xyz; vG6 = mat3(m6) * objectNormal;${o.geo ? ' vT6 = tom5; vU6 = uv;' : ''}${o.desfaz ? ' vQ = aQ;' : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vP6; varying vec3 vG6; ${o.geo ? 'varying vec2 vT6; varying vec2 vU6;' : ''} ${o.desfaz ? DESFAZ_PARS : ''}
        uniform mat4 uInv; uniform sampler2D uTx; uniform float uTom; uniform float uLis; uniform float uDimA; uniform float uT; uniform vec4 uRego[${NR}]; uniform vec4 uX; uniform vec3 uTin;
        ${RUIDO}
        ${U.antes}${LUZES(U.nl, o.macia, U.tapa)}${U.pars}
        ${o.veios ? VEIOS : ''}
        float degrau6(float i, float j){ float l = log2(max(i, 1e-5)) * 1.35 + j; float f = floor(l); return exp2((f + smoothstep(0.36, 0.64, l - f) - j) / 1.35); }`,
      )
      .replace(
        '#include <map_fragment>',
        `
        ${o.desfaz ? DESFAZ_CORTA : ''}
        vec3 P6 = vP6; vec3 N6 = normalize(vG6);
        if (!gl_FrontFacing) N6 = -N6;
        ${o.geo ? 'vec2 q6 = vU6 * 4.0; float tom6 = vT6.x * uTom; float lis6 = vT6.y;' : 'vec3 a6 = abs(N6); vec2 q6 = a6.y > 0.7 ? P6.xz : a6.x > a6.z ? P6.zy + vec2(1.3, 0.0) : P6.xy; float tom6 = uTom; float lis6 = uLis;'}
        vec2 u6 = q6 / vec2(4.0, 8.0);
        vec2 dx6 = dFdx(u6), dy6 = dFdy(u6);
        vec4 t6 = textureGrad(uTx, u6, dx6, dy6);
        float alb6 = 0.29 * tom6 * mix(t6.r, 0.78 + 0.05 * (ru6(q6 * 0.9) - 0.5), lis6);
        ${LAJES}
        ${REGOS}
        diffuseColor.rgb = vec3(alb6);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          // o relevo das lascas
          float hx = textureGrad(uTx, u6 + dx6, dx6, dy6).b - t6.b, hy = textureGrad(uTx, u6 + dy6, dx6, dy6).b - t6.b;
          vec3 sx = dFdx(P6), sy = dFdy(P6);
          vec3 r1 = cross(sy, N6), r2 = cross(N6, sx);
          float det = dot(sx, r1);
          N6 = normalize(abs(det) * N6 - sign(det) * (hx * r1 + hy * r2) * ${f1(o.relevo ?? 0.11)} * (1.0 - lis6));
          normal = normalize((viewMatrix * vec4(transpose(mat3(uInv)) * N6, 0.0)).xyz);
        }`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        float v6;
        {
          float ex6 = 0.0;
          ${U.extra}
          ${o.extra ?? ''}
          float amb = ${f1(o.amb ?? (o.macia ? 0.15 : 0.06))} * ${AMB} * mix(1.0, 0.3, smoothstep(${f1(al0)}, ${f1(al1)}, P6.y));
          float de = dot(reflectedLight.directDiffuse, vec3(0.3, 0.55, 0.15)) / max(alb6, 0.004) * ${f1(o.luz ?? (o.macia ? 0.4 : 0.16))};
          float e6 = amb + ${o.muda ? '0.0' : 'escrita6(P6, N6)'} + ex6 + de;
          e6 = 1.75 * (1.0 - exp(-e6 / 1.75)); // (perto demais de uma frase, a pedra ainda é pedra: o desenho dela não se queima)
          ${o.lisa ? 'e6 *= 0.93 + 0.14 * ru6(q6 * vec2(6.0, 3.2));' : 'e6 = mix(degrau6(e6, 0.5 * (ru6(q6 * vec2(6.0, 3.2)) - 0.5) + 0.3 * (ru6(q6 * 21.0) - 0.5)), e6, lis6 * 0.85);'}
          v6 = alb6 * e6 * uDimA;
          ${V_ ? VEIO_SOMA : ''}
          ${o.desfaz ? 'v6 += frente6 * uDimA;' : ''}
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{ float te = ${f1(o.teto ?? 0.43)}; v6 = min(v6, te); outgoingLight = v6 * uTin; }
        #include <opaque_fragment>`,
      );
  };
  // (sem as luzes de verdade: o laço delas e os mapas de sombra saem da conta)
  if (o.luz === 0) {
    const com = m.onBeforeCompile;
    m.onBeforeCompile = (sh: Sh, r) => {
      com.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '');
    };
  }
  m.userData.pedra6 = true;
  m.customProgramCacheKey = () => `pedra6|${JSON.stringify({ ...o, tom: 0, liso: 0, desfaz: !!o.desfaz, veios: !!o.veios })}|${U.nl}|${U.extra}${U.tapa}`;
  return m;
}

// um material qualquer do jogo (uma escrita, a laje de uma placa) sai em cinza: a borda do traço caía no dourado, que é da escrita acesa
// (`teto` = o mais claro que chega: perto de um fogo, a cal de uma escrita estourava)
export function emCinza<M extends THREE.Material>(m: M, ganho = 1, teto = 9): M {
  if (m.userData.cinza6 || m.userData.pedra6) return m;
  m.userData.cinza6 = true;
  const antes = m.onBeforeCompile.bind(m);
  const chave = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float l6 = dot(outgoingLight, vec3(0.3, 0.55, 0.15)) * ${f1(ganho)};${teto < 9 ? ` l6 = ${f1(teto)} * (1.0 - exp(-l6 / ${f1(teto)}));` : ''} outgoingLight = vec3(l6, l6, l6 * 1.03); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${chave()}|c6${ganho}|${teto}`;
  m.needsUpdate = true;
  return m;
}
// as peças do jogo inteiro (a porta, a argola, o arco da entrada) em cinza, só nesta sala: os materiais delas são de todas, por isso vão cópias
export function pecasEmCinza(os: THREE.Object3D[], ganho = 1, teto = 9) {
  const novo = new Map<THREE.Material, THREE.Material>();
  const troca = (m: THREE.Material): THREE.Material => {
    if (!((m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshBasicMaterial).isMeshBasicMaterial) || m.userData.pedra6 || m.blending !== THREE.NormalBlending) return m;
    let n = novo.get(m);
    if (!n) {
      n = m.clone();
      n.onBeforeCompile = m.onBeforeCompile;
      n.customProgramCacheKey = m.customProgramCacheKey;
      novo.set(m, emCinza(n, ganho, teto));
    }
    return n;
  };
  for (const o of os)
    o.traverse((q) => {
      const m = q as THREE.Mesh;
      if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(troca) : troca(m.material);
    });
}

// ══ O QUE DEIXA DE SER ══ a onda parte de onde o dado entrou; `r` = até onde ela já abriu (m)
const DESFAZ_PARS = /* glsl */ `varying vec2 vQ; uniform vec2 uP0; uniform float uR; float frente6;
  float hq(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float longe6(vec2 q){ vec2 c = floor(q / 0.07); return distance(q, uP0) + (hq(c) - 0.5) * 0.7 + (hq(floor(c / 4.0)) - 0.5) * 0.6; }`;
const DESFAZ_CORTA = /* glsl */ `
  frente6 = 0.0;
  if (uR > 0.0) {
    float d = longe6(vQ) - uR;
    if (d < 0.0) discard;
    frente6 = 0.9 * step(d, 0.09) + 0.12 * (1.0 - smoothstep(0.0, 0.6, d));
  }`;
export class Desfaz {
  uniforms = { uP0: { value: new THREE.Vector2() }, uR: { value: 0 }, uEsp: { value: 0 } };
  k = 0;
  private quer = 0;
  private esp = 0;
  private rMax = 1;
  constructor(readonly w: number, readonly h: number) {}
  // `p` = onde o dado entrou, no plano dela (ao longo, a altura)
  risca(on: boolean, p?: [number, number]) {
    this.quer = on ? 1 : 0;
    if (!on) this.esp = 0;
    if (p) {
      this.uniforms.uP0.value.set(Math.max(0, Math.min(this.w, p[0])), Math.max(0, Math.min(this.h, p[1])));
      const { x, y } = this.uniforms.uP0.value;
      this.rMax = Math.hypot(Math.max(x, this.w - x), Math.max(y, this.h - y)) + 0.8;
    }
  }
  espera(on: boolean) {
    this.esp = on ? 1 : 0;
  }
  get inteira() {
    return this.k <= 0;
  }
  get aberta() {
    return this.k >= 1;
  }
  // (devolve true enquanto muda)
  anda(dt: number) {
    const u = this.uniforms;
    u.uEsp.value += Math.sign(this.esp - u.uEsp.value) * Math.min(Math.abs(this.esp - u.uEsp.value), dt * 4);
    if (this.k === this.quer) return false;
    this.k = this.quer > this.k ? Math.min(1, this.k + dt / 0.95) : Math.max(0, this.k - dt / 0.5);
    u.uR.value = this.rMax * this.k * this.k;
    return true;
  }
  ja(on: boolean) {
    this.quer = this.k = on ? 1 : 0;
    this.uniforms.uR.value = on ? this.rMax : 0;
  }
}
// O DESENHO QUE FICA: a beira da folha num fio de pontos, e pontos ralos onde passava a borda das lascas. Mais denso quando ela espera para voltar
export function pontosDoQueNaoE(D: Desfaz, geo: THREE.BufferGeometry, o: { passo?: number; alto?: number } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...D.uniforms, uTx: { value: texturaFolhas() }, uDim: fxDim, uT: fxClock },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'attribute vec2 aQ; varying vec2 vQ; attribute vec2 aS; varying vec2 uS; void main(){ vQ = aQ; uS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      ${DESFAZ_PARS}
      uniform sampler2D uTx; varying vec2 uS; uniform float uDim; uniform float uEsp; uniform float uT;
      void main(){
        vec2 q = vQ;
        if (longe6(q) > uR) discard;
        float fw = max(max(length(vec2(dFdx(q.x), dFdy(q.x))), length(vec2(dFdx(q.y), dFdy(q.y)))), 1e-4);
        const float C = ${f1(o.passo ?? 0.13)};
        vec2 n = floor(uS / C); vec2 cc = uS / n; // (a grade fecha certo nas beiras)
        vec2 c = floor(q / cc);
        vec2 f = (q / cc - c - 0.5) * cc;
        float raio = max(0.014, 0.55 * fw);
        float ponto = step(max(abs(f.x), abs(f.y)), raio);
        float ve = clamp(C / (fw * 2.4) - 0.35, 0.0, 1.0); // (de longe demais para se verem um a um: um véu)
        bool beira = c.x < 0.5 || c.x > n.x - 1.5 || c.y < 0.5 || c.y > n.y - 1.5;
        float e = texture2D(uTx, (c + 0.5) * cc / vec2(4.0, 8.0)).g;
        float r = hq(c + 3.0);
        float some = 1.0 - smoothstep(${f1((o.alto ?? 7) * 0.45)}, ${f1(o.alto ?? 7)}, q.y);
        float tem = beira ? 1.0 : (e > 0.45 ? step(r, 0.34) : step(r, 0.02)) * some;
        tem = max(tem, uEsp * step(r, 0.42 + 0.12 * sin(uT * 2.2 + q.y * 1.5)) * max(some, 0.25));
        float a = beira ? mix(0.35, 1.0, some) : 0.42 + 0.2 * uEsp;
        float al = mix((beira ? 0.45 : 0.1 * tem) * a, ponto * tem * a, ve);
        if (al < 0.03) discard;
        gl_FragColor = vec4(vec3(0.86, 0.86, 0.84) * uDim, al);
      }`,
  });
  const mesh = new THREE.Mesh(geo, m);
  mesh.renderOrder = 3;
  mesh.userData.noPlan = mesh.userData.noCollide = mesh.userData.noShadow = true;
  return mesh;
}

// o desenho de cada face (`aQ` = o ponto dela, em metros a partir do canto; `aS` = o tamanho dela), para uma caixa ou uma pedra de w × h × d no meio do zero
export function medeFaces(g: THREE.BufferGeometry, w: number, h: number, d: number) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const q: number[] = [];
  const t: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    if (ay >= ax && ay >= az) q.push(p.getX(i) + w / 2, p.getZ(i) + d / 2), t.push(w, d);
    else if (ax >= az) q.push(p.getZ(i) + d / 2, p.getY(i) + h / 2), t.push(d, h);
    else q.push(p.getX(i) + w / 2, p.getY(i) + h / 2), t.push(w, h);
  }
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(t, 2));
  return g;
}
// UMA PEDRA QUE SE RISCA (o peso de uma placa, uma prateleira): `forma` = a pedra inteira; riscada, fica a caixa dela em pontos
// (`passa` = ela sai do caminho (o dado, a mira): `pedra` vai no corpo da sala, e aqui ficam a cópia que se abre e os pontos)
export function pedraQueSome(U: Luz6, forma: THREE.BufferGeometry, w: number, h: number, d: number, o: Pedra6 & { passa?: boolean } = {}) {
  const D = new Desfaz(Math.max(w, d), h);
  const g = new THREE.Group();
  const { passa, ...oP } = o;
  const pedra = new THREE.Mesh(medeFaces(forma, w, h, d), pedra6(U, { geo: true, ...oP, desfaz: D }));
  const resto = passa ? enfeite(new THREE.Mesh(pedra.geometry, pedra.material)) : null;
  if (resto) resto.visible = false;
  pedra.castShadow = pedra.receiveShadow = true;
  const pontos = pontosDoQueNaoE(D, medeFaces(new THREE.BoxGeometry(w, h, d).toNonIndexed(), w, h, d), { passo: 0.12, alto: 99 });
  pontos.visible = false;
  g.add(resto ?? pedra, pontos);
  g.userData.noPlan = true;
  pedra.userData.noPlan = true;
  return {
    grupo: g,
    pedra,
    risca(on: boolean) {
      D.risca(on, on ? [D.w / 2, h / 2] : undefined);
      pontos.visible = true;
      if (resto) resto.visible = on;
    },
    anda(dt: number) {
      if (!D.anda(dt)) return;
      if (!resto) pedra.visible = !D.aberta;
      else if (D.aberta) resto.visible = false;
      pontos.visible = !D.inteira;
    },
  };
}
// a forma de uma pedra bruta: um bloco de quinas quebradas, em `n` camadas que não fecham certo
export function blocoBruto(w: number, h: number, d: number, seed: number, o: { k?: number; camadas?: number; q?: number } = {}) {
  const M = new Malha(seed);
  const n = o.camadas ?? 1;
  let y = -h / 2;
  for (let i = 0; i < n; i++) {
    const t = i === n - 1 ? h / 2 : y + (h / n) * (0.8 + M.r() * 0.4);
    const e = () => M.r() * 0.05;
    M.caixa(-w / 2 + e(), y, -d / 2 + e(), w / 2 - e(), t, d / 2 - e(), { k: (o.k ?? 1) * (0.94 + M.r() * 0.14), q: o.q ?? 0.06, fundo: true });
    y = t;
  }
  return M.geo();
}

// ══ AS PAREDES DE FOLHAS ══ a rocha em lascas altas, encostadas, cada uma com a sua saída, a sua ponta quebrada e o seu tom
export function paredeDeFolhas(M: Malha, em: Em, a0: number, a1: number, h0: number, h1: number, o: { larg?: number; alt?: number; sai?: number; k?: number; tem?: (a0: number, a1: number, h0: number, h1: number) => boolean } = {}) {
  const r = M.r;
  const L = o.larg ?? 0.95;
  const xs = [a0];
  while (xs[xs.length - 1] < a1) {
    const w = L * (0.45 + r() * 1.1);
    const x = xs[xs.length - 1] + w;
    xs.push(a1 - x < L * 0.4 ? a1 : x);
  }
  const cai = xs.map((_, i) => (i === 0 || i === xs.length - 1 ? 0 : (r() - 0.5) * 0.05));
  const X = (i: number, h: number) => xs[i] + cai[i] * (h - h0);
  for (let i = 0; i < xs.length - 1; i++) {
    const base = 0.012 + r() * (o.sai ?? 0.05);
    const tom = 0.84 + r() * 0.3;
    let h = h0;
    while (h < h1 - 0.02) {
      let t = h + (o.alt ?? 2.6) * (0.35 + r() * 1.2);
      if (h1 - t < 0.8) t = h1;
      const q = (r() - 0.5) * 0.22; // (a ponta quebrada, em viés)
      const [ya, yb] = [h, t];
      h = t;
      const c: [number, number][] = [[X(i, ya) + 0.006, ya], [X(i + 1, ya) - 0.006, ya], [X(i + 1, yb) - 0.006, t === h1 ? yb : yb - 0.02 + q], [X(i, yb) + 0.006, t === h1 ? yb : yb - 0.02 - q]];
      if (o.tem && !o.tem(c[0][0], c[1][0], ya, yb)) continue;
      M.bloco(c, -0.02, base + (r() - 0.5) * 0.03, em, { k: (o.k ?? 1) * tom * (0.92 + r() * 0.16), q: 0.02, lascas: 0.25 });
    }
  }
}
// uma malha da arte: não conta na planta nem na colisão
export function enfeite<T extends THREE.Object3D>(o: T): T {
  o.userData.noPlan = o.userData.noCollide = o.userData.noShadow = true;
  return o;
}
export const nsala = (nx: number, nz: number) => V(nx, 0, nz);
// AS LASCAS de uma lâmina que se partiu, encostadas numa parede: finas, pontudas em cima
export function lascas(M: Malha, em: Em, a: number, n: number, seed: number, o: { alt?: number; k?: number } = {}) {
  const r = rng(seed);
  let x = a;
  for (let i = 0; i < n; i++) {
    const w = 0.26 + r() * 0.5;
    const h = (o.alt ?? 1) * (0.35 + r() * 0.75);
    const pe = 0.1 + r() * 0.14; // (o pé longe da parede, o alto encostado)
    const g = 0.05 + r() * 0.03;
    const t = (r() - 0.5) * 0.2;
    const c: [number, number][] = [[x, 0], [x + w, 0], [x + w * (0.55 + t), h], [x + w * (0.3 + t), h * (0.86 + r() * 0.1)]];
    const inc: Em = (aa, hh, d) => em(aa, hh, d + pe * (1 - hh / h) + 0.02);
    M.bloco(c, 0, g, inc, { k: (o.k ?? 1.1) * (0.9 + r() * 0.3), q: 0.02, lascas: 0.4 });
    x += w * (0.6 + r() * 0.5);
  }
}

// OS ARES: poucos grãos parados num feixe, que sobem e descem devagar (um desenho)
export function graos(ps: THREE.Vector3[], cor = 0xe8e6de, forca = 1) {
  const g = new THREE.BufferGeometry().setFromPoints(ps);
  g.setAttribute('aF', new THREE.Float32BufferAttribute(ps.map((_, i) => (i * 0.618) % 1), 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: fxClock, uDim: fxDim, uC: { value: new THREE.Color(cor) }, uK: { value: forca } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute float aF; uniform float uT; varying float vA; void main(){
      vec3 p = position + vec3(sin(uT * 0.13 + aF * 40.0) * 0.16, sin(uT * 0.09 + aF * 23.0) * 0.3, cos(uT * 0.11 + aF * 31.0) * 0.12);
      vA = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uT * (0.3 + aF * 0.4) + aF * 50.0), 2.0);
      vec4 mv = modelViewMatrix * vec4(p, 1.0); vA *= smoothstep(14.0, 6.0, -mv.z) * smoothstep(0.25, 0.8, -mv.z);
      gl_PointSize = 1.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform vec3 uC; uniform float uDim; uniform float uK; varying float vA; void main(){ gl_FragColor = vec4(uC * uDim, vA * uK); }',
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return enfeite(p);
}

// ══ OS ECOS RALOS ══ quase apagados, passam pelas lâminas como se elas não estivessem lá: para eles, não estão. Vão de uma ponta à outra de um caminho,
// param onde sempre pararam, e somem. Longe de quem joga, nem se movem
export interface Passo6 {
  p: [number, number];
  para?: number; // (s) quanto ele fica ali
  olha?: number; // para onde olha parado
}
const DE_PE: EcoPose = { lean: 0.05, head: 0.16, armR: [0.05, 0.07, 0.14], armL: [0.05, 0.07, 0.14] };
const PARADO: EcoPose = { lean: 0.02, head: 0.3, armR: [0.12, 0.05, 0.5], armL: [0.1, 0.05, 0.42] };
const FORCA = 1.9; // (quase apagados, mas num capítulo claro: menos que isto e eles somem na pedra)
export function ecoRalo(kit: Kit, o: { caminho: Passo6[]; vel?: number; espera?: number; comeca?: number; seed: number; y?: number }) {
  const vel = o.vel ?? 0.55;
  const C = o.caminho;
  // as marcas do tempo: anda, para, anda
  const tr: { t0: number; t1: number; i: number; anda: boolean }[] = [];
  let T = 0;
  C.forEach((c, i) => {
    if (i) {
      const d = Math.hypot(c.p[0] - C[i - 1].p[0], c.p[1] - C[i - 1].p[1]) / vel;
      tr.push({ t0: T, t1: T + d, i, anda: true });
      T += d;
    }
    if (c.para) {
      tr.push({ t0: T, t1: T + c.para, i, anda: false });
      T += c.para;
    }
  });
  const TODO = T + (o.espera ?? 9);
  const e = makeEco({ x: C[0].p[0], y: o.y ?? 0, z: C[0].p[1], yaw: 0, keys: [[0, DE_PE]], period: 8, n: 190, color: 0xf0f0ee, seed: o.seed, gain: FORCA });
  e.points.name = 'ecoRalo';
  kit.group.add(enfeite(e.points));
  const and = ecoWalker({ step: 0.34 });
  let t = o.comeca ?? 0;
  let yaw = 0;
  let mudo = false;
  let pe = 0; // (docs/cap6/som.md: o pé que tocou o chão por último)
  return {
    points: e.points,
    passo: null as null | ((p: THREE.Vector3, pe: number, k: number) => void), // (o som: a sala diz como soa um passo dele aqui; `k` = 0..1 aparecendo ou sumindo)
    anda(dt: number, agora: number, vivo: boolean) {
      if (!vivo) {
        if (!mudo) e.points.visible = false;
        mudo = true;
        return;
      }
      mudo = false;
      t = (t + dt) % TODO;
      const s = tr.find((q) => t >= q.t0 && t < q.t1);
      e.points.visible = !!s;
      if (!s) return;
      const b = C[s.i];
      let [x, z] = b.p;
      let quer = b.olha ?? yaw;
      if (s.anda) {
        const a = C[s.i - 1].p;
        const u = (t - s.t0) / (s.t1 - s.t0);
        [x, z] = [a[0] + (b.p[0] - a[0]) * u, a[1] + (b.p[1] - a[1]) * u];
        quer = Math.atan2(b.p[0] - a[0], b.p[1] - a[1]);
      }
      const d = Math.atan2(Math.sin(quer - yaw), Math.cos(quer - yaw));
      yaw = t < 0.2 ? quer : yaw + d * Math.min(1, dt * 2.2);
      and.update(x, z, yaw, dt);
      e.points.position.set(x, o.y ?? 0, z);
      const f = Math.floor(and.phase * 2);
      if (f !== pe && s.anda) this.passo?.(e.points.position, f, Math.min(1, t / 2.2, (T - t) / 2.2));
      pe = f;
      e.points.rotation.y = yaw;
      e.gesto([[0, and.pose(s.anda ? DE_PE : PARADO)]], 8, true);
      e.update(agora);
      // (aparece e some nas pontas do caminho)
      e.gain(FORCA * Math.min(1, t / 2.2, (T - t) / 2.2));
    },
  };
}

// (as paredes de folhas) os lugares que ficam de rocha lisa: [a0, h0, a1, h1]
export const fora6 = (r: number[][]) => (a0: number, a1: number, h0: number, h1: number) => !r.some(([x0, y0, x1, y1]) => a1 > x0 && a0 < x1 && h1 > y0 && h0 < y1);

// ══ O QUE SE VÊ POR UMA PORTA ══ (`ctx` = o da sala dona; os pontos nela) alguma das beiras está no quadro, ou quem olha está em cima dela?
export function noQuadro(ctx: Ctx, pts: [number, number][], perto = 1.6) {
  const { d } = ctx.aim();
  const L = Math.hypot(d.x, d.z);
  if (L < 0.35) return true; // (olhando para o chão ou para o teto)
  const { x, z } = ctx.player.pos;
  return pts.some(([a, b]) => {
    const [u, v] = [a - x, b - z];
    const D = Math.hypot(u, v);
    return D < perto || (u * d.x + v * d.z) / (D * L) > 0.45;
  });
}

// ══ OS CORREDORES do capítulo ══ de lâmina em lâmina: as mesmas folhas, o chão de lajes, e a luz que vem das duas pontas
export function corredor6(): (pts: [number, number][], y: number) => CorridorDress {
  return (pts, y) => ({
    plain: true,
    build(c) {
      const U = new Luz6(4); // (o grupo do corredor fica na origem do mundo)
      const geo = pedra6(U, { geo: true, amb: 0.13, macia: true });
      const chao = pedra6(U, { macia: true, lajes: [0.9, 0.95], tom: 0.95 });
      const M = new Malha(6400 + Math.round(pts[0][0]));
      const W = c.w / 2;
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.05) continue;
        const [dx, dz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const p = (u: number, h: number, lado: number) => V(a[0] + dx * u - dz * lado, y + h, a[1] + dz * u + dx * lado);
        for (const s of [-1, 1]) paredeDeFolhas(M, (u, h, d) => p(u, h, s * (W - d)), 0, L, 0, c.h, { larg: 0.7, alt: 2.2, sai: 0.035 });
        for (let u = 0; u < L - 0.01; ) {
          const t = Math.min(L, u + 0.5 + M.r() * 0.6);
          M.bloco([[u, -W], [t, -W], [t, W], [u, W]], -0.02, 0.01 + M.r() * 0.05, (q, l, d) => p(q, c.h - d, l), { k: 0.8, q: 0.02 });
          u = t;
        }
        const g = new THREE.PlaneGeometry(dx ? L : 2 * W, dx ? 2 * W : L).rotateX(-Math.PI / 2).translate((a[0] + b[0]) / 2, y + 0.006, (a[1] + b[1]) / 2);
        c.kit.group.add(enfeite(new THREE.Mesh(g, chao)));
      }
      for (const [i, s] of [[0, -1], [pts.length - 1, 1]] as const) {
        const [q, o] = [pts[i], pts[i + (i ? -1 : 1)]];
        const L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        const f = V(q[0] + ((q[0] - o[0]) / L) * 0.5, y + 0.5, q[1] + ((q[1] - o[1]) / L) * 0.5);
        U.linha(f, f.clone().setY(y + 2.3), null, { forca: s > 0 ? 1.3 : 0.8, alcance: 3.2 });
      }
      c.kit.group.add(enfeite(M.malha(geo)));
    },
  });
}
