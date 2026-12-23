// A ARTE DE «FERRO-VELHO» (capítulo 5, s5, chave «Ferrugem»; docs/cap5/arte.md): a matéria (ferro gasto, chapa enferrujada, madeira velha), as peças da máquina,
// as correntes que correm e a sucata em volta. A sala (o puzzle, as posições, as colisões, o que cada peça faz) é c5ferrovelho.ts; aqui só há formas.
//  · A MATÉRIA (`ferroVelho`): UM material para tudo; cada peça diz em `aM` do que é feita, e em `aQ` onde cada ponto está na face dela, em metros. Dali saem a
//    QUINA lustrada, a ferrugem que ESCORRE do alto para baixo, o veio da madeira. Em pixel (48 por metro).
//  · AS CORES: o que se mexe e leva bola é ferrugem (quente); o que segura é ferro frio; o que a mão, a corrente e a bola gastam brilha claro e frio. No fim da
//    conta a cor volta para a rampa da ferrugem ou a do ferro: solta, ela caía no laranja do fogo e no dourado da escrita, que na paleta querem dizer outra coisa.
//  · AS CORRENTES (`Corrente`) correm elo por elo por um caminho; nenhuma estica.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual } from '../agua';
import { rng } from '../fundo';
import { BAYER4 } from '../fx';
import { catenary } from '../peso';
import type { Box, Rect } from '../types';
import type { Luz5 } from './c5arte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const FERRO = 0;
export const FERRUGEM = 1;
export const POLIDO = 2;
export const MADEIRA = 3;
export const PRETO = 4; // o fundo dos vãos e das placas
export const PANO = 5;

// ══ A MATÉRIA ══
const VERT = /* glsl */ `#include <common>
attribute vec3 aM; attribute vec4 aQ; varying vec3 vM; varying vec4 vQ; varying vec3 vO; varying vec3 vN5;`;
const VERT2 = /* glsl */ `#include <project_vertex>
  vM = aM; vQ = aQ; vO = position;
  vN5 = mat3(modelMatrix) * objectNormal;
  #ifdef USE_INSTANCING
    vO += instanceMatrix[3].xyz * vec3(1.0, 0.0, 1.0);
  #endif`;
const RUIDO = /* glsl */ `
  varying vec3 vM; varying vec4 vQ; varying vec3 vO; varying vec3 vN5; uniform vec3 uFrio; uniform float uDimA;
  float fvR(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float fvN(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(fvR(i), fvR(i + vec3(1,0,0)), f.x), mix(fvR(i + vec3(0,1,0)), fvR(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(fvR(i + vec3(0,0,1)), fvR(i + vec3(1,0,1)), f.x), mix(fvR(i + vec3(0,1,1)), fvR(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // a rampa da ferrugem (e da madeira) e a do ferro frio, pela luz que chega: só tons que são da paleta do capítulo
  vec3 fvCor(vec3 c, float quente){
    float l = dot(c, vec3(0.3, 0.55, 0.15));
    vec3 fe = l * mix(vec3(0.96, 0.87, 1.5), vec3(1.02, 0.96, 1.2), smoothstep(0.16, 0.4, l)); // (claro, ele perde o violeta: aquele e so dela)
    vec3 ru = l * mix(vec3(1.72, 0.7, 0.52), vec3(1.6, 0.85, 0.4), smoothstep(0.05, 0.36, l));
    float teto = l > 0.42 ? (0.42 + (l - 0.42) * 0.3) / l : 1.0;
    return mix(c, mix(fe, ru, quente), 0.88) * teto;
  }`;
const COR = /* glsl */ `
  float fvQuente = 0.0; float fvLustro = 0.1;
  {
    float tipo = floor(vM.x + 0.5);
    vec3 P = floor(vO * 48.0 + 0.01) / 48.0 + vM.z * vec3(7.3, 3.1, 5.7);
    #ifdef LEVE
    float n = fvN(P * 4.6);
    #else
    float n = fvN(P * 3.2) * 0.6 + fvN(P * 9.0) * 0.4;
    #endif
    float esc = fvN(vec3(P.x * 15.0, P.y * 1.5, P.z * 15.0)); // (o que escorreu)
    float grao = fvR(P * 48.0);
    // a quina: a distância (em metros) à borda da face
    vec2 q = floor(vQ.xy * 48.0) / 48.0;
    float borda = min(vQ.z - abs(vQ.x), vQ.w - abs(vQ.y));
    float px5 = max(fwidth(vQ.x), fwidth(vQ.y)); // (de longe, um pixel da tela cobre mais que a quina: ela some aos poucos, senao a maquina inteira cintila)
    float perto = 1.0 - smoothstep(0.018, 0.05, px5);
    
    #ifdef LEVE
    float larg = 0.02;
    #else
    float larg = 0.012 + 0.016 * fvN(P * 11.0);
    #endif
    float quina = vQ.z > 8.0 ? 0.0 : (1.0 - step(larg, borda)) * perto;
    grao = mix(0.5, grao, perto);
    vec3 c;
    vec3 ferro = vec3(0.125, 0.118, 0.17) * (0.72 + 0.5 * n + 0.14 * (grao - 0.5));
    vec3 escura = vec3(0.115, 0.045, 0.032); vec3 media = vec3(0.27, 0.108, 0.058); vec3 clara = vec3(0.46, 0.225, 0.11);
    // (as calhas, vM.y acima de 1,1: menos cavas e quase nada escorrido, senao a chapa deitada parecia uma fila de tabuas)
    float calha = step(1.1, vM.y);
    float viva = calha * 0.12 + step(1.4, vM.y) * 0.22; // (e as grades, finas, de um tom so: manchadas, os dentes se perdiam)
    float nr = n + (esc - 0.5) * mix(0.52, 0.14, calha) + viva;
    vec3 rust = nr > 0.6 ? clara : nr > 0.4 ? media : escura;
    rust *= 0.88 + 0.24 * grao;
    vec3 claro = vec3(0.42, 0.39, 0.5) * (0.85 + 0.3 * grao);
    if (tipo < 0.5) {
      // FERRO: frio, com ferrugem onde juntou água e onde ela correu
      float r = step(0.62 + 0.05 * (1.0 - perto), n * 0.62 + esc * 0.38) * step(0.66, vM.y); // (o tom baixo e ferro limpo: atras de uma palavra, uma mancha clara se lia como traco)
      c = mix(ferro, rust * 0.8, r); fvQuente = r;
      if (quina > 0.5 && n < 0.66) { c = claro * 0.62; fvQuente = 0.0; fvLustro = 0.7; }
    } else if (tipo < 1.5) {
      // CHAPA ENFERRUJADA: três tons, com cavas escuras e a borda viva onde se pegou nela
      c = rust; fvQuente = 1.0;
      if (n + viva < 0.27) c = escura * 0.6;
      if (quina > 0.5) c = mix(clara, claro, 0.35) * 1.25;
    } else if (tipo < 2.5) {
      c = claro; fvLustro = 1.0; fvQuente = step(0.74, n);
      c = mix(c, media, fvQuente);
    } else if (tipo < 3.5) {
      // MADEIRA: o veio corre no comprimento da peça
      vec2 v = vQ.z > vQ.w ? q : q.yx;
      float veio = fvN(vec3(v.x * 2.2, v.y * 38.0, vM.z * 9.0)) * 0.65 + fvN(vec3(v.x * 6.0, v.y * 90.0, vM.z * 3.0)) * 0.35;
      c = mix(vec3(0.05, 0.03, 0.03), vec3(0.2, 0.115, 0.085), smoothstep(0.25, 0.75, veio)) * (0.8 + 0.4 * n);
      c = mix(c, vec3(0.03, 0.02, 0.025), step(0.62, esc) * 0.55);
      if (quina > 0.5) c = vec3(0.3, 0.2, 0.15);
      fvQuente = 0.7; fvLustro = 0.0;
    } else if (tipo < 4.5) { c = vec3(0.012, 0.01, 0.017); fvLustro = 0.0; }
    else { c = mix(vec3(0.13, 0.085, 0.12), vec3(0.24, 0.19, 0.22), step(0.72, fract(vQ.x * 7.0))) * (0.75 + 0.5 * n); if (quina > 0.5) c *= 0.55; fvQuente = 0.4; fvLustro = 0.0; }
    diffuseColor.rgb = c * vM.y;
  }`;
let tudo: THREE.Material | null = null;
let tudoU: Luz5 | null = null;
export function ferroVelho(U: Luz5) {
  if (tudo && tudoU === U) return tudo;
  const { q, coarse } = aguaQual();
  const baixa = q === 'baixa';
  const leve = baixa || coarse ? '#define LEVE\n' : '';
  const m = baixa ? new THREE.MeshLambertMaterial() : new THREE.MeshPhongMaterial({ shininess: 26, specular: 0x3e3b48 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uFrio: U.uFrio, uDimA: U.uDimA });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT).replace('#include <project_vertex>', VERT2);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `${leve}#include <common>\n${RUIDO}`)
      .replace('#include <map_fragment>', COR)
      .replace('#include <specularmap_fragment>', 'float specularStrength = fvLustro;')
      // (o frio que vem de lugar nenhum, o mesmo da rocha: mais no que olha para cima, quase nada no que olha para baixo)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uFrio * (0.17 + 0.17 * normalize(vN5).y) * uDimA;')
      .replace('#include <opaque_fragment>', 'outgoingLight = fvCor(outgoingLight, fvQuente);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `sucata5|${baixa ? 0 : 1}|${leve ? 1 : 0}`;
  tudo = m;
  tudoU = U;
  return m;
}

// AS MANCHAS no chão e na rocha: 0 = a ferrugem que escorreu de um chumbador; 1 = a que juntou no chão; 2 = a pedra que os pés lustraram; 3 = a sombra embaixo de um monte
export function manchas(U: Luz5) {
  const m = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uFrio: U.uFrio, uDimA: U.uDimA });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT).replace('#include <project_vertex>', VERT2);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${RUIDO}\n${BAYER4}`)
      .replace(
        '#include <map_fragment>',
        `
        float quente5;
        {
          vec2 t = floor(vQ.xy * 48.0); vec2 p = (t + 0.5) / 48.0; vec2 k = p / vQ.zw; // (k: -1 a 1 na mancha)
          float s = vM.z * 11.0; float a; vec3 c;
          float n = fvN(vec3(p * 4.0, s)) * 0.6 + fvN(vec3(p * 13.0, s)) * 0.4;
          if (vM.x < 0.5) {
            float fio = fvN(vec3(p.x * 17.0, p.y * 0.8, s)) * 0.7 + fvN(vec3(p.x * 40.0, p.y * 1.5, s)) * 0.3;
            float desce = 0.5 - 0.5 * k.y; // (0 no alto)
            a = (fio - 0.28 - desce * 0.42) * 2.6 * (1.0 - pow(abs(k.x), 3.0)) * smoothstep(0.0, 0.05, desce);
            c = mix(vec3(0.2, 0.08, 0.045), vec3(0.09, 0.036, 0.028), desce); quente5 = 1.0;
          } else if (vM.x < 1.5) {
            a = (1.0 - length(k)) * 1.5 + (n - 0.62) * 1.3; c = n > 0.55 ? vec3(0.17, 0.07, 0.042) : vec3(0.085, 0.036, 0.028); quente5 = 1.0;
          } else if (vM.x < 2.5) {
            a = (1.0 - abs(k.y)) * (1.0 - pow(abs(k.x), 6.0)) * 0.95 + (n - 0.75) * 0.9; c = vec3(0.082, 0.075, 0.108); quente5 = 0.0;
          } else { a = (1.0 - pow(pow(abs(k.x), 3.5) + pow(abs(k.y), 3.5), 0.2857)) * 2.2; a = min(a, 0.86) + (n - 0.5) * 0.15; c = vec3(0.016, 0.013, 0.022); quente5 = 0.0; }
          if (a * vM.y <= bayer4(t) * 0.92 + 0.06) discard;
          diffuseColor.rgb = c;
        }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uFrio * 0.42 * uDimA;')
      .replace('#include <opaque_fragment>', 'outgoingLight = fvCor(outgoingLight, quente5);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'manchas5';
  return m;
}

// ══ O MONTE: junta peças numa malha só ══ `t` = o tom (1 = o da matéria)
export type Mao = { m?: number; t?: number };
export class Monte {
  gs: THREE.BufferGeometry[] = [];
  private n = 0;
  constructor(private seed = 1) {}
  // qualquer geometria, com a matéria `m`; `q` = o quadro da face, quando ela tem um (senão, sem quina)
  geo(g0: THREE.BufferGeometry, m = FERRO, t = 1, q?: Float32Array) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (g !== g0) g0.dispose();
    const N = g.attributes.position.count;
    if (!q) {
      q = new Float32Array(N * 4);
      const p = g.attributes.position;
      for (let i = 0; i < N; i++) q.set([p.getX(i), p.getY(i), 99, 9], i * 4);
    }
    const a = new Float32Array(N * 3);
    const s = (this.seed * 3.7 + this.n++ * 1.31) % 10;
    for (let i = 0; i < N; i++) a.set([m, t, s], i * 3);
    if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('aM', new THREE.BufferAttribute(a, 3));
    g.setAttribute('aQ', new THREE.BufferAttribute(q, 4));
    this.gs.push(g);
    return this;
  }
  // uma caixa (com as quinas gastas); `f` = o que se faz com ela antes de entrar (girar, mudar de lugar)
  caixa(w: number, h: number, d: number, x: number, y: number, z: number, m = FERRO, t = 1, f?: (g: THREE.BufferGeometry) => void) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    const uv = g.attributes.uv;
    const q = new Float32Array(36 * 4);
    for (let i = 0; i < 36; i++) {
      const [W, H] = i < 12 ? [d, h] : i < 24 ? [w, d] : [w, h];
      q.set([(uv.getX(i) - 0.5) * W, (uv.getY(i) - 0.5) * H, W / 2, H / 2], i * 4);
    }
    f?.(g);
    return this.geo(g.translate(x, y, z), m, t, q);
  }
  // a caixa com as quinas quebradas em `c`, lustradas
  bisel(w: number, h: number, d: number, c: number, x: number, y: number, z: number, m = FERRO, t = 1, mq = POLIDO, tq = 0.75, f?: (g: THREE.BufferGeometry) => void) {
    const H = [w / 2, h / 2, d / 2];
    const pos: number[] = [];
    const q: number[] = [];
    const pq: number[] = [];
    const P = (e: number, u: number, v: number, a: number, b: number, n: number) => {
      const p = [0, 0, 0];
      p[e] = n;
      p[u] = a;
      p[v] = b;
      return p;
    };
    const tri = (alvo: number[], a: number[], b: number[], c0: number[]) => {
      // (virada para fora: o meio dela contra a normal)
      const n = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c0[0] - a[0], c0[1] - a[1], c0[2] - a[2]));
      const fora = n.x * (a[0] + b[0] + c0[0]) + n.y * (a[1] + b[1] + c0[1]) + n.z * (a[2] + b[2] + c0[2]) > 0;
      alvo.push(...a, ...(fora ? b : c0), ...(fora ? c0 : b));
      return fora;
    };
    for (let e = 0; e < 3; e++) {
      const [u, v] = [(e + 1) % 3, (e + 2) % 3];
      const [U, W] = [H[u] - c, H[v] - c];
      for (const s of [-1, 1]) {
        const k = [[-U, -W], [U, -W], [U, W], [-U, W]].map(([a, b]) => P(e, u, v, a, b, s * H[e]));
        for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) {
          const antes = pos.length / 3;
          tri(pos, k[i], k[j], k[l]);
          for (let z0 = antes; z0 < antes + 3; z0++) q.push(pos[z0 * 3 + u], pos[z0 * 3 + v], 99, 9);
        }
        for (const r of [-1, 1]) {
          // a quina entre a face e e a face v
          const A = [P(e, u, v, -U, r * W, s * H[e]), P(e, u, v, U, r * W, s * H[e]), P(e, u, v, U, r * H[v], s * (H[e] - c)), P(e, u, v, -U, r * H[v], s * (H[e] - c))];
          tri(pq, A[0], A[1], A[2]);
          tri(pq, A[0], A[2], A[3]);
          if (e === 0) for (const r2 of [-1, 1]) tri(pq, [s * H[0], r2 * (H[1] - c), r * (H[2] - c)], [s * (H[0] - c), r2 * H[1], r * (H[2] - c)], [s * (H[0] - c), r2 * (H[1] - c), r * H[2]]);
        }
      }
    }
    const mk = (p: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      f?.(g);
      return g.translate(x, y, z);
    };
    this.geo(mk(pos), m, t, new Float32Array(q));
    return this.geo(mk(pq), mq, tq);
  }
  // uma barra chata de a até b
  barra(a: THREE.Vector3, b: THREE.Vector3, w: number, d: number, m = FERRO, t = 1) {
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return this.caixa(w, a.distanceTo(b), d, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, m, t, (g) => g.applyQuaternion(q));
  }
  // um cilindro de a até b
  vara(a: THREE.Vector3, b: THREE.Vector3, r: number, lados = 6, m = FERRO, t = 1) {
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return this.geo(new THREE.CylinderGeometry(r, r, a.distanceTo(b), lados).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), m, t);
  }
  // um perfil no plano (z, y), estendido em x: a chapa dobrada, o dente da grade
  perfil(pts: [number, number][], L: number, x: number, m: number, t = 1) {
    const s = new THREE.Shape();
    pts.forEach(([z, y], i) => s[i ? 'lineTo' : 'moveTo'](-z, y));
    return this.geo(new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - L / 2, 0, 0), m, t);
  }
  // as peças juntas de outro monte, levadas por `f`
  poe(o: Monte, f: (g: THREE.BufferGeometry) => void) {
    for (const g of o.gs) {
      f(g);
      this.gs.push(g);
    }
    o.gs = [];
    return this;
  }
  junta() {
    const g = mergeGeometries(this.gs)!;
    this.gs.forEach((q) => q.dispose());
    this.gs = [];
    return g;
  }
  malha(mat: THREE.Material, sombra = true) {
    const m = new THREE.Mesh(this.junta(), mat);
    m.castShadow = sombra;
    m.receiveShadow = true;
    m.userData.noCollide = m.userData.semMateria = true;
    return m;
  }
}
// uma mancha na face virada para `n`: 'S' a parede do sul (olha para -z), 'O' a do oeste (olha para +x), 'N' a do norte, 'L' a do leste, 'C' o chão (`ry` gira)
export function mancha(M: Monte, tipo: number, w: number, h: number, x: number, y: number, z: number, n: 'S' | 'O' | 'N' | 'L' | 'C', forca = 1, ry = 0) {
  const g = new THREE.PlaneGeometry(w, h).toNonIndexed();
  const q = new Float32Array(24);
  const p = g.attributes.position;
  for (let i = 0; i < 6; i++) q.set([p.getX(i), p.getY(i), w / 2, h / 2], i * 4);
  if (n === 'C') g.rotateX(-Math.PI / 2).rotateY(ry);
  else g.rotateY({ S: Math.PI, O: Math.PI / 2, N: 0, L: -Math.PI / 2 }[n]);
  M.geo(g.translate(x, y, z), tipo, forca, q);
}

// ══ A CORRENTE QUE CORRE ══ elos (instâncias) num caminho. Fechada: dá a volta. Aberta: o que passa das pontas não se vê (sumiu no tambor, na peça)
export class Corrente {
  m: THREE.InstancedMesh;
  private e: number;
  private N: number;
  constructor(mat: THREE.Material, private caminho: (s: number, p: THREE.Vector3, d: THREE.Vector3) => void, private L: number, private volta: boolean, elo = 0.13, fio = 0.016) {
    this.N = 2 * Math.round(L / elo / 2);
    this.e = L / this.N;
    const M = new Monte(3).geo(new THREE.TorusGeometry(this.e * 0.36, fio * 1.15, 3, 5).rotateZ(Math.PI / 2).scale(0.85, 1.62, 1), FERRO, 1.25);
    this.m = new THREE.InstancedMesh(M.junta(), mat, this.N);
    this.m.frustumCulled = false;
    this.m.userData.noCollide = this.m.userData.semMateria = this.m.userData.noPlan = this.m.userData.noShadow = true;
    this.anda(0);
  }
  private static q = new THREE.Quaternion();
  private static vira = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2);
  // `s` = quanto correu; de `a` a `b`, o trecho do caminho que se vê
  anda(s: number, a = 0, b = this.L) {
    const [p, d, m, um, zero, cima] = [V(0, 0, 0), V(0, 0, 0), new THREE.Matrix4(), V(1, 1, 1), V(0, 0, 0), V(0, 1, 0)];
    const q = Corrente.q;
    for (let k = 0; k < this.N; k++) {
      let u = (k + 0.5) * this.e + s;
      if (this.volta) u = ((u % this.L) + this.L) % this.L;
      const ve = this.volta || (u > a && u < b);
      if (ve) {
        this.caminho(u, p, d);
        q.setFromUnitVectors(cima, d);
        if (k % 2) q.multiply(Corrente.vira);
      }
      this.m.setMatrixAt(k, m.compose(p, q, ve ? um : zero));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
// uma corrente parada, por estes pontos (o elo leve das que correm: muitas passam pela vista ao mesmo tempo)
function elos(pts: THREE.Vector3[], elo: number, fio: number) {
  const gs: THREE.BufferGeometry[] = [];
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const d = pts[i + 1].clone().sub(pts[i]);
    const n = Math.max(1, Math.round(d.length() / (elo * 0.8)));
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    for (let j = 0; j < n; j++, k++) {
      const g = new THREE.TorusGeometry(elo * 0.32, fio * 1.1, 3, 5).rotateZ(Math.PI / 2).scale(0.9, 1.6, 1);
      if (k % 2) g.rotateY(Math.PI / 2);
      gs.push(g.applyQuaternion(q).translate(...pts[i].clone().addScaledVector(d, (j + 0.5) / n).toArray()));
    }
  }
  const g = mergeGeometries(gs)!;
  gs.forEach((x) => x.dispose());
  return g;
}
// o caminho da volta em duas rodas (no plano yz): sobe pela frente (z0 - r), passa por cima, desce por trás
export function voltaEntreRodas(x: number, z0: number, y0: number, y1: number, r: number) {
  const H = y1 - y0;
  const A = Math.PI * r;
  const f = (s: number, p: THREE.Vector3, d: THREE.Vector3) => {
    if (s < H) return void (p.set(x, y0 + s, z0 - r), d.set(0, 1, 0));
    if (s < H + A) {
      const a = (s - H) / r;
      return void (p.set(x, y1 + r * Math.sin(a), z0 - r * Math.cos(a)), d.set(0, Math.cos(a), Math.sin(a)));
    }
    if (s < 2 * H + A) return void (p.set(x, y1 - (s - H - A), z0 + r), d.set(0, -1, 0));
    const a = (s - 2 * H - A) / r;
    p.set(x, y0 - r * Math.sin(a), z0 + r * Math.cos(a));
    d.set(0, -Math.cos(a), -Math.sin(a));
  };
  return { f, L: 2 * H + 2 * A };
}

// ══ AS PEÇAS ══
// uma roda dentada (o eixo é x; a origem, o meio): o aro com dentes, quatro raios, o cubo
export function roda(M: Monte, r: number, esp: number, dentes: number, x: number, y: number, z: number, m = FERRO, t = 1, quebra = 0) {
  const s = new THREE.Shape();
  const N = dentes * 4;
  const falta = Math.round(quebra * dentes);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const alto = i % 4 < 2 && Math.floor(i / 4) >= falta;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * (alto ? 1.08 : 0.94), Math.sin(a) * r * (alto ? 1.08 : 0.94));
  }
  for (let k = 0; k < 4; k++) {
    const h = new THREE.Path();
    const [a0, a1] = [(k * Math.PI) / 2 + 0.2, ((k + 1) * Math.PI) / 2 - 0.2];
    h.absarc(0, 0, r * 0.76, a0, a1, false);
    h.absarc(0, 0, r * 0.32, a1 - 0.22, a0 + 0.22, true);
    s.holes.push(h);
  }
  M.geo(new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 5 }).rotateY(Math.PI / 2).translate(x - esp / 2, y, z), m, t);
  M.geo(new THREE.CylinderGeometry(r * 0.2, r * 0.2, esp * 2.2, 8).rotateZ(Math.PI / 2).translate(x, y, z), POLIDO, 0.6);
}

// UMA CALHA do ferro-velho, deitada ao longo de x (a origem é o meio do fundo dela, em cima): `tipo` 0 chapa, 1 grade estreita, 2 grade larga. O corpo cabe em
// L × 0,5; o fundo está em y = 0 (é onde a bola rola), e as beiradas sobem o mesmo nas três
const DENTE: [number, number][] = [[-0.262, -0.115], [-0.262, 0.085], [-0.222, 0.085], [-0.2, 0.022], [-0.11, 0], [0.11, 0], [0.2, 0.022], [0.222, 0.085], [0.262, 0.085], [0.262, -0.115], [0.2, -0.115], [0.16, -0.05], [-0.16, -0.05], [-0.2, -0.115]];
export function corpoDaCalha(M: Monte, L: number, tipo: number, vao: number, tom: number, seed: number) {
  const r = rng(seed);
  if (!tipo) {
    // a CHAPA dobrada: o fundo, as duas abas, a borda virada (que a mão lustrou), o fundo que a bola poliu, as cintas e um remendo
    M.perfil([[-0.265, 0.085], [-0.235, 0.085], [-0.215, 0.02], [-0.13, 0], [0.13, 0], [0.215, 0.02], [0.235, 0.06], [0.265, 0.06], [0.25, -0.02], [0.15, -0.05], [-0.15, -0.05], [-0.262, -0.075]], L, 0, FERRUGEM, tom);
    M.caixa(L, 0.03, 0.05, 0, 0.09, -0.252, POLIDO, 0.8);
    M.caixa(L, 0.024, 0.04, 0, 0.064, 0.252, FERRUGEM, tom * 1.2);
    M.caixa(L - 0.08, 0.004, 0.15, 0, 0.001, 0, POLIDO, 0.55);
    const n = Math.max(2, Math.round(L / 1.1));
    for (let k = 0; k <= n; k++) {
      const x = -L / 2 + 0.09 + ((L - 0.18) * k) / n;
      M.caixa(0.05, 0.14, 0.02, x, -0.002, -0.265, FERRUGEM, 1.05);
      M.caixa(0.065, 0.02, 0.44, x, -0.055, 0, FERRO, 1);
      
    }
    if (L > 1.2) M.caixa(0.3 + 0.2 * r(), 0.105, 0.012, (r() - 0.5) * (L - 1.2) + 0.24, -0.012, -0.266, FERRUGEM, 1.05, (g) => g.rotateZ((r() - 0.5) * 0.12));
    return;
  }
  // a GRADE: travessas dobradas em U, presas em duas longarinas; o vão entre elas é o que decide que bola passa
  const w = tipo === 1 ? 0.045 : 0.1;
  const n = Math.round((L - w) / (vao + w));
  const pf = tipo === 1 ? DENTE : DENTE.map(([z, y]) => [z, y > 0.05 ? 0.115 : y < -0.1 ? -0.135 : y] as [number, number]);
  for (let k = 0; k <= n; k++) {
    const x = -L / 2 + w / 2 + ((L - w) * k) / n;
    M.perfil(pf, w, x, FERRUGEM, tom * 1.3);
    M.caixa(w * 0.9, 0.004, 0.17, x, 0.001, 0, POLIDO, 0.6);
    M.caixa(w * 0.86, 0.022, 0.046, x, tipo === 1 ? 0.088 : 0.118, -0.242, POLIDO, 0.9);
  }
  for (const s of [-1, 1]) M.caixa(L, 0.034, 0.03, 0, tipo === 1 ? -0.1 : -0.12, s * 0.232, s < 0 ? FERRUGEM : FERRO, s < 0 ? 1.15 : 1);
}
// a cabeceira: a chapa que fecha a ponta alta
export function cabeceira(M: Monte, x: number, tom: number) {
  M.caixa(0.05, 0.34, 0.54, x, 0.1, 0, FERRUGEM, tom);
  M.caixa(0.06, 0.03, 0.55, x, 0.27, 0, POLIDO, 0.75);
  for (const z of [-0.2, 0.2]) for (const y of [0.0, 0.19]) M.caixa(0.075, 0.035, 0.035, x, y, z, FERRO, 1.5);
}

// A PLACA COMIDA: a ferrugem abriu buracos e mordeu as beiradas; do nome não sobrou nada (não é um nome apagado: não há onde ele estivesse)
export function placaComida(w: number, h: number) {
  const s = new THREE.Shape();
  const [a, b] = [w / 2, h / 2];
  const P: [number, number][] = [[-a, -b + 0.16], [-a + 0.08, -b + 0.13], [-a + 0.1, -b + 0.04], [-a + 0.2, -b], [0.02, -b], [0.07, -b + 0.1], [0.15, -b + 0.12], [0.18, -b + 0.02], [a, -b], [a, -0.09], [a - 0.07, -0.05], [a - 0.05, 0.05], [a, 0.08], [a, b], [0.12, b], [0.08, b - 0.07], [-0.02, b - 0.05], [-0.05, b], [-a, b], [-a, 0.12], [-a + 0.06, 0.07], [-a + 0.03, -0.02]];
  P.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
  const furo = (cx: number, cy: number, r: number, k: number) => {
    const f = new THREE.Path();
    for (let i = 9; i >= 0; i--) {
      const an = (i / 10) * Math.PI * 2;
      const q = r * (0.72 + 0.4 * Math.abs(Math.sin(i * 2.3 + k)));
      f[i === 9 ? 'moveTo' : 'lineTo'](cx + Math.cos(an) * q, cy + Math.sin(an) * q * 0.9);
    }
    f.closePath();
    s.holes.push(f);
  };
  furo(-0.03, 0.03, 0.17, 1);
  furo(0.2, 0.17, 0.055, 2);
  furo(-0.2, -0.13, 0.06, 4);
  furo(-0.2, 0.22, 0.04, 5);
  return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false });
}

// A SUCATA: um pedaço qualquer do que já foi peça (sempre partido, torto ou furado), do tamanho `k`; a origem é o meio
export function caco(r: () => number, k: number, seed: number) {
  const M = new Monte(seed);
  const q = r();
  const t = 0.55 + 0.45 * r();
  if (q < 0.3) M.caixa(k * (0.9 + r()), 0.035, k * (0.5 + 0.4 * r()), 0, 0, 0, r() < 0.7 ? FERRUGEM : FERRO, t);
  else if (q < 0.5) M.caixa(k * (1.4 + r()), 0.07, 0.07, 0, 0, 0, FERRO, t * 1.2);
  else if (q < 0.64) roda(M, k * 0.5, 0.06, 9, 0, 0, 0, FERRO, t, 0.35);
  else if (q < 0.8) M.perfil([[-0.2, 0.09], [-0.17, 0.09], [-0.1, 0], [0.1, 0], [0.17, 0.09], [0.2, 0.09], [0.13, -0.04], [-0.13, -0.04]], k * (1 + r()), 0, FERRUGEM, t);
  else if (q < 0.9) M.geo(new THREE.TorusGeometry(k * 0.36, 0.03, 5, 10, 4.4 + r()).rotateX(Math.PI / 2), FERRO, t * 1.2);
  else M.bisel(k * 0.7, k * 0.45, k * 0.5, 0.03, 0, 0, 0, FERRO, t, FERRO, 1.4);
  return M;
}

// O PÓ DE FERRUGEM que salta quando uma peça de peso assenta: um punhado de grãos que cai e some. Um desenho; quem o chama diz de onde até onde
export function po(U: Luz5) {
  const N = 34;
  const r = rng(77);
  const g = new THREE.BufferGeometry();
  const a = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) a.set([r(), r(), r(), r()], i * 4);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute('aS', new THREE.BufferAttribute(a, 4));
  const u = { uA: { value: V(0, 0, 0) }, uB: { value: V(0, 0, 0) }, uK: { value: 9 }, uDim: U.uDimA };
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: u,
      depthWrite: false,
      vertexShader: `attribute vec4 aS; uniform vec3 uA; uniform vec3 uB; uniform float uK; varying float vC;
        void main(){
          float t = max(uK - aS.w * 0.12, 0.0);
          float ponta = aS.x < 0.5 ? aS.x * 0.3 : 1.0 - (1.0 - aS.x) * 0.3; // (mais nas duas pontas, onde a peça encaixa)
          vec3 p = mix(uA, uB, aS.w < 0.3 ? aS.x : ponta);
          p += vec3(aS.y - 0.5, 0.35 * aS.z, aS.z - 0.6) * 0.5 * (1.0 - exp(-3.0 * t)) - vec3(0.0, 1.7 * t * t * (0.35 + 0.65 * aS.y), 0.0);
          vC = aS.y;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = t <= 0.0 || t > 0.55 + 0.4 * aS.z ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
          gl_PointSize = clamp(9.0 / -mv.z, 1.0, 2.0);
        }`,
      fragmentShader: `uniform float uDim; varying float vC; void main(){ gl_FragColor = vec4((vC < 0.5 ? vec3(0.25, 0.09, 0.05) : vec3(0.42, 0.19, 0.1)) * uDim, 1.0); }`,
    }),
  );
  m.frustumCulled = false;
  m.visible = false;
  m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
  return {
    m,
    solta(a0: THREE.Vector3, b0: THREE.Vector3) {
      u.uA.value.copy(a0);
      u.uB.value.copy(b0);
      u.uK.value = 0;
      m.visible = true;
    },
    anda(dt: number) {
      if (!m.visible) return;
      u.uK.value += dt;
      m.visible = u.uK.value < 1.2;
    },
  };
}

// ══ EM VOLTA DA MÁQUINA ══ o que veio parar aqui: as calhas gastas da Casa, as engrenagens, as correntes. Tudo partido ou guardado, nada no caminho, e nada mais
// claro que a máquina. Devolve as malhas e o balanço da talha
export function arredores(S: Monte, FV: THREE.Material, C: { X0: number; X1: number; Z0: number; Z1: number; H: number }, boxes: Box[], rects: Rect[]) {
  const { X0, X1, Z0, H } = C;
  const [oeste, norte, resto] = [new Monte(131), new Monte(132), new Monte(133)]; // (três malhas, por lugar: quem olha para a máquina não desenha o norte)
  let M = oeste;
  const r = rng(5531);
  const segura = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) => {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1]);
  };
  // chapas encostadas na parede do oeste (`b` = quanto o pé dela sai da parede)
  const encosta = (z: number, w: number, h: number, b: number, m: number, t: number, torta = 0) => {
    const a = Math.atan2(b, h);
    M.caixa(0.035, h, w, X0 + b / 2 + 0.05, (h / 2) * Math.cos(a) + 0.02, z, m, t, (g) => g.rotateX(torta).rotateZ(a));
  };
  encosta(-1.75, 0.95, 1.0, 0.3, FERRUGEM, 0.6);
  encosta(-2.45, 0.7, 0.78, 0.22, FERRO, 0.8, 0.05);
  segura(X0, 0, -2.85, X0 + 0.42, 0.95, -1.25);
  encosta(-6.5, 1.3, 2.05, 0.5, FERRUGEM, 0.72);
  encosta(-7.45, 1.0, 1.55, 0.72, FERRO, 0.9, 0.07);
  encosta(-6.1, 0.8, 1.1, 0.86, FERRUGEM, 0.9, -0.06);
  segura(X0, 0, -8.0, X0 + 0.95, 1.3, -5.65);
  // a roda grande, partida, encostada: já moveu alguma coisa muito maior que isto
  {
    const G = new Monte(141);
    roda(G, 1.4, 0.15, 18, 0, 0, 0, FERRUGEM, 0.8, 0.28);
    M.poe(G, (g) => g.rotateX(0.9).rotateZ(0.2).translate(X0 + 0.52, 1.3, -10.4));
    segura(X0, 0, -11.6, X0 + 0.85, 1.5, -9.2);
    for (const [z, k] of [[-9.3, 0.4], [-11.5, 0.5]]) M.poe(caco(r, k, 143 + k * 10), (g) => g.rotateY(z).translate(X0 + 0.55, 0.12, z));
  }
  M = norte;
  // o monte do canto: calhas velhas em pé, tortas, e cacos até meia altura
  {
    const [cx, cz] = [X0 + 1.25, Z0 + 1.3];
    for (const [dx, dz, L, tipo, a, b] of [[-0.7, 0.2, 3.4, 0, 1.3, 0.5], [0.1, -0.85, 2.9, 1, 1.36, 1.9], [0.75, -0.75, 2.3, 0, 1.2, 2.3], [-0.75, 1.1, 2.2, 1, 1.25, 0.1]] as const) {
      const K = new Monte(150 + L * 3);
      corpoDaCalha(K, L, tipo, 0.2, 0.62, Math.round(L * 100));
      M.poe(K, (g) => g.rotateZ(a).rotateY(b).translate(cx + dx, (L / 2) * Math.sin(a) * 0.96, cz + dz));
    }
    for (let i = 0; i < 40; i++) {
      const [a, q] = [r() * 7, Math.sqrt(r())];
      const y = 0.08 + 0.72 * (1 - q) + 0.1 * r();
      M.poe(caco(r, 0.34 + 0.22 * r(), 160 + i), (g) => g.rotateZ((r() - 0.5) * 0.9).rotateX((r() - 0.5) * 0.6).rotateY(a).translate(Math.max(X0 + 0.35, cx + Math.cos(a) * q * 1.45), y, Math.max(Z0 + 0.35, cz + Math.sin(a) * q * 1.45)));
    }
    segura(X0, 0, Z0, X0 + 2.75, 0.5, Z0 + 2.75);
    segura(X0, 0, Z0, X0 + 1.7, 1.1, Z0 + 1.7, false);
    mancha(S, 3, 4.6, 4.6, cx, 0.011, cz, 'C', 0.95);
    mancha(S, 1, 3.4, 2.4, cx + 1.5, 0.013, cz + 1.2, 'C', 1, 0.6);
  }
  // o cavalete da parede do norte: calhas inteiras, guardadas deitadas, e uma que ficou encostada nele, com o pé no chão
  {
    const [xa, xb] = [-3.4, 0.9];
    for (const x of [xa, xb]) {
      M.caixa(0.09, 2.5, 0.06, x, 2.05, Z0 + 0.03, FERRO, 1);
      for (const y of [1.25, 2.05, 2.85]) {
        M.caixa(0.07, 0.07, 0.62, x, y, Z0 + 0.33, FERRO, 1.1);
        M.caixa(0.07, 0.14, 0.05, x, y + 0.06, Z0 + 0.62, FERRO, 1.1);
      }
      mancha(S, 0, 0.5, 1.2, x, 0.6, Z0 + 0.012, 'N');
    }
    for (const [x, y, L, tipo, a, z] of [[-1.3, 1.36, 5.6, 0, 0, 0.33], [-0.9, 2.18, 5.1, 1, 0, 0.33], [-0.55, 1.62, 4.7, 0, 0.7, 0.95]] as const) {
      const K = new Monte(210 + y * 10);
      corpoDaCalha(K, L, tipo, 0.2, 0.7, 77 + Math.round(y * 10));
      M.poe(K, (g) => g.rotateZ(a).translate(x, y, Z0 + z));
    }
    segura(-4.2, 1.1, Z0, 2.0, 3.1, Z0 + 0.66, false);
    segura(-2.6, 0, Z0 + 0.66, 1.4, 1.2, Z0 + 1.24, false);
    rects.push([-4.2, Z0, 2.0, Z0 + 1.24]);
    for (const [x, k] of [[-3.6, 0.55], [0.7, 0.5], [1.5, 0.6]]) M.poe(caco(r, k, 230 + k * 9), (g) => g.rotateY(x * 2).translate(x, 0.1, Z0 + 0.42));
  }
  M = resto;
  // os lingotes que sobraram do contrapeso, empilhados no leste
  {
    const z0 = -8.25;
    for (const [i, [dz, y]] of [[0, 0], [0.56, 0], [1.12, 0], [0.3, 1], [0.84, 1], [0.6, 2]].entries()) M.bisel(0.78, 0.21, 0.5, 0.035, X1 - 0.5 - 0.03 * (i % 2), 0.107 + y * 0.214, z0 + dz, FERRO, 0.8 + 0.07 * (i % 3), FERRUGEM, 1, (g) => g.rotateY((r() - 0.5) * 0.16));
    segura(X1 - 0.98, 0, z0 - 0.3, X1, 0.65, z0 + 1.42);
    mancha(S, 3, 1.7, 2.6, X1 - 0.5, 0.012, z0 + 0.55, 'C', 0.9);
    mancha(S, 1, 1.0, 1.3, X1 - 1.2, 0.013, z0 + 0.5, 'C', 0.9);
  }
  // a corrente a secar em três ganchos, no oeste
  M = oeste;
  for (const [za, zb, b] of [[-5.9, -7.6, 0.9], [-7.6, -8.7, 0.6]]) M.geo(elos(catenary(V(X0 + 0.1, 3.5, za), V(X0 + 0.1, 3.5, zb), b, 9), 0.17, 0.022), FERRO, 1.3);
  for (const z of [-5.9, -7.6, -8.7]) {
    M.caixa(0.16, 0.05, 0.05, X0 + 0.08, 3.54, z, FERRO, 1.3);
    mancha(S, 0, 0.36, 1.5, X0 + 0.012, 2.75, z, 'O');
  }
  // QUEM PASSOU: alguém sentou num lingote virado, de frente para a máquina, tempo bastante para gastar o chão diante dele. A manta ficou dobrada; a vela acabou
  {
    const [x, z] = [-3.1, -8.7];
    M.bisel(0.62, 0.2, 0.46, 0.03, x, 0.1, z, FERRO, 0.8, POLIDO, 0.6).bisel(0.56, 0.2, 0.42, 0.03, x + 0.02, 0.3, z, FERRO, 0.9, POLIDO, 0.7, (g) => g.rotateY(0.1));
    for (const [k, [w, h, d]] of [[0.7, 0.05, 0.5], [0.66, 0.05, 0.46], [0.6, 0.045, 0.4]].entries()) M.bisel(w, h, d, 0.018, x + 0.02 * k, 0.427 + 0.05 * k, z + 0.012 * k, PANO, 1.15 - 0.1 * k, PANO, 0.8, (g) => g.rotateY(0.08 + 0.06 * k));
    M.caixa(0.62, 0.24, 0.028, x + 0.0, 0.325, z + 0.262, PANO, 1.05, (g) => g.rotateX(-0.06).rotateY(0.08)); // (a ponta que caiu para a frente)
    segura(x - 0.33, 0, z - 0.27, x + 0.33, 0.55, z + 0.27);
    M.geo(new THREE.LatheGeometry([[0.05, 0], [0.1, 0.01], [0.13, 0.06], [0.115, 0.06], [0.07, 0.02], [0, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 9).translate(x - 0.56, 0, z + 0.2), FERRUGEM, 1.1);
    M.geo(new THREE.CylinderGeometry(0.03, 0.045, 0.05, 6).translate(x - 0.56, 0.04, z + 0.2), PANO, 2.2);
    mancha(S, 3, 1.2, 1.0, x, 0.012, z, 'C', 0.75);
    mancha(S, 2, 0.9, 0.7, x, 0.013, z + 0.62, 'C', 1.1);
  }
  // O CAMINHO que os pés gastaram: do pé da escada à bancada, dela à alavanca e à porta
  const passa = (a: [number, number], b: [number, number], w: number, k = 0.85) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    mancha(S, 2, Math.hypot(dx, dz) + 0.7, w, (a[0] + b[0]) / 2, 0.0125, (a[1] + b[1]) / 2, 'C', k, Math.atan2(-dz, dx));
  };
  passa([7.0, -11.3], [4.6, -8.6], 1.2);
  passa([4.6, -8.6], [1.9, -6.1], 1.3);
  passa([3.6, -5.75], [6.2, -5.4], 1.0);
  passa([5.9, -5.5], [7.7, -4.1], 1.1);
  M = resto;
  // A TALHA: o trilho que atravessa o teto, o carrinho parado nele, e o que ficou pendurado
  const [tz, ty, tx] = [Z0 + 5.4, H - 0.85, -4.7];
  M.caixa(X1 - X0, 0.05, 0.2, 0, ty - 0.12, tz, FERRO, 1.1).caixa(X1 - X0, 0.22, 0.05, 0, ty, tz, FERRO, 0.9).caixa(X1 - X0, 0.05, 0.2, 0, ty + 0.12, tz, FERRO, 1);
  for (const x of [-6.4, -2.2, 2.0, 6.2]) M.caixa(0.08, 0.8, 0.08, x, ty + 0.5, tz, FERRO, 1);
  for (const s of [-1, 1]) {
    M.caixa(0.34, 0.34, 0.03, tx, ty - 0.12, tz + s * 0.13, FERRUGEM, 0.9);
    for (const q of [-0.1, 0.1]) M.geo(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 9).rotateX(Math.PI / 2).translate(tx + q, ty - 0.06, tz + s * 0.09), POLIDO, 0.6);
  }
  M.caixa(0.05, 0.05, 0.3, tx, ty - 0.25, tz, FERRO, 1.3);
  const T = new Monte(250);
  const desce = 2.9;
  T.geo(elos([V(0, -0.02, 0), V(0, -desce, 0)], 0.17, 0.022), FERRO, 1.25);
  T.geo(new THREE.TorusGeometry(0.09, 0.025, 5, 9).translate(0, -desce - 0.07, 0), POLIDO, 0.7);
  for (const s of [-1, 1]) T.geo(elos([V(s * 0.05, -desce - 0.14, 0), V(s * 0.78, -desce - 0.68, 0)], 0.13, 0.017), FERRO, 1.2);
  {
    const K = new Monte(251);
    corpoDaCalha(K, 2.1, 0, 0.2, 0.75, 911);
    for (const s of [-1, 1]) {
      K.caixa(0.05, 0.03, 0.58, s * 0.78, -0.075, 0, FERRO, 1.3);
      for (const z of [-0.285, 0.285]) K.barra(V(s * 0.78, -0.08, z), V(s * 0.78, 0.3, 0), 0.04, 0.022, FERRO, 1.3);
    }
    T.poe(K, (g) => g.translate(0, -desce - 1.0, 0));
  }
  const talha = T.malha(FV, false);
  talha.position.set(tx, ty - 0.27, tz);
  talha.rotation.y = 0.35;
  boxes.push({ min: V(tx - 1, ty - 4.35, tz - 0.6), max: V(tx + 1, ty - 4.0, tz + 0.6) });
  const malhas = [oeste, norte, resto].map((q) => {
    const m = q.malha(FV, false);
    m.userData.noPlan = m.userData.noShadow = true;
    return m;
  });
  return {
    malhas: [...malhas, talha],
    // (o ar que sobe do abismo mal a mexe)
    anda(t: number) {
      talha.rotation.x = 0.018 * Math.sin(t * 0.93) + 0.006 * Math.sin(t * 2.1);
      talha.rotation.z = 0.012 * Math.sin(t * 0.71 + 1);
    },
  };
}
