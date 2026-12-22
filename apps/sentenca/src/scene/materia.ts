// A MATÉRIA DAS COISAS LISAS (DESIGN.md §266; pedido do Pedro, 22/12: «melhore realmente tudo, todos os tipos de textura»). Metade dos objetos do
// jogo (vigas, traves, argolas, prateleiras, pés de mesa, cepos, guias) era uma caixa de UMA cor só: perto de uma parede esculpida, parecia plástico.
// Aqui cada um ganha a sua matéria, no shader, sem textura nenhuma e sem mudar a cor dele:
//  · MADEIRA: o veio corre no sentido do comprimento da peça (calculado da malha: `aFio`), ondula, tem fibras finas;
//  · FERRO: o martelado, as covinhas e a ferrugem em manchas;
//  · PEDRA: o grão e os poros;
//  · CLARO (osso, papel, corda, cal): só um grão leve (o que se lê continua igual);
//  · PINTADA (o que já tem textura desenhada, mas sem altura: portas, lousas, placas, estantes, bronze): o relevo sai da própria pintura (o traço
//    escuro afunda, o claro sobe), pixel a pixel, e um grão fino quebra os pixels grandes das texturas pequenas;
//  · e a QUINA GASTA das caixas, mais clara, por onde a mão passou.
// Em pixel: tudo no quadradinho de 107 por metro, a mesma régua das paredes; de longe some (não cintila). A matéria sai da cor
// (`materiaDe`), ou do que a sala disser em `material.userData.materia`.
import * as THREE from 'three';
import { poeLustro, relevo, type Sombreado } from './patina';

export type Materia = 'madeira' | 'ferro' | 'pedra' | 'claro' | 'pintada' | 'nada';
const TOQUE = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
const TIPO: Record<Materia, number> = { madeira: 0, ferro: 1, pedra: 2, claro: 3, pintada: 4, nada: -1 };

// (§267) o brilho de cada matéria: força, dureza, quanto da cor da peça (só o ferro: a conta é por luz)
const LUSTRE: Record<Materia, [number, number, number]> = { madeira: [0, 1, 0], ferro: [0.42, 18, 0.55], pedra: [0, 1, 0], claro: [0, 1, 0], pintada: [0, 1, 0], nada: [0, 1, 0] };
export function materiaDe(c: THREE.Color): Materia {
  const h = c.getHex(THREE.SRGBColorSpace);
  const r = ((h >> 16) & 255) / 255;
  const g = ((h >> 8) & 255) / 255;
  const b = (h & 255) / 255;
  const mx = Math.max(r, g, b);
  const sat = mx > 0 ? (mx - Math.min(r, g, b)) / mx : 0;
  if (mx < 0.075) return 'nada'; // (o preto dos vãos)
  if (mx > 0.68) return 'claro';
  if (r === mx && g >= b && sat > 0.27) return 'madeira';
  if (mx < 0.44 && sat < 0.36) return 'ferro';
  if (sat > 0.5) return 'claro'; // (pano, tinta, cor viva)
  return 'pedra';
}

const VERT = /* glsl */ `
#include <common>
attribute vec4 aFio;
varying vec3 vMatP;
varying vec4 vMatF;
varying vec2 vMatUv;
`;
const VERT2 = /* glsl */ `
#include <project_vertex>
{
  vec3 esc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
  #ifdef USE_INSTANCING
    esc *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  #endif
  vMatP = position * esc;
  vMatF = vec4(aFio.xyz * esc, aFio.w);
  vMatUv = uv;
}
`;
const PARS = /* glsl */ `
varying vec3 vMatP;
varying vec4 vMatF;
varying vec2 vMatUv;
float maR(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float maN(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(maR(i), maR(i + vec2(1.0, 0.0)), f.x), mix(maR(i + vec2(0.0, 1.0)), maR(i + vec2(1.0, 1.0)), f.x), f.y);
}
// (altura, tom, ferrugem)
vec3 maTom(vec2 c) {
#if MATERIA == 0
  float y = c.y + (maN(vec2(c.x * 1.6, c.y * 7.0)) - 0.5) * 0.05;
  float veio = maN(vec2(c.x * 1.1, y * 58.0));
  float fibra = maN(vec2(c.x * 11.0, y * 107.0));
  float larga = maN(vec2(c.x * 0.7, y * 9.0));
  float risco = smoothstep(0.62, 0.74, veio);
  return vec3(veio * -0.6 - fibra * 0.4 + 1.0, 1.02 + (larga - 0.5) * 0.3 - risco * 0.2 + (fibra - 0.5) * 0.18, 0.0);
#elif MATERIA == 1
  float malho = maN(c * 30.0);
  float cova = smoothstep(0.72, 0.84, maN(c * 64.0 + 9.0));
  float fe = smoothstep(0.55, 0.72, maN(c * 6.5 + 3.0) * 0.72 + maN(c * 41.0) * 0.3);
  return vec3(malho * 0.75 - cova * 0.45 - fe * 0.2, 1.0 + (malho - 0.5) * 0.34 - cova * 0.22, fe);
#elif MATERIA == 2
  float g1 = maN(c * 13.0);
  float g2 = maN(c * 47.0 + 5.0);
  float poro = smoothstep(0.76, 0.86, maN(c * 80.0 + 1.7));
  return vec3(g1 * 0.5 + g2 * 0.35 - poro * 0.5, 1.0 + (g1 - 0.5) * 0.2 + (g2 - 0.5) * 0.14 - poro * 0.16, 0.0);
#else
  return vec3(0.5, 1.0 + (maN(c * 14.0) - 0.5) * 0.1 + (maN(c * 60.0) - 0.5) * 0.08, 0.0);
#endif
}
#if MATERIA == 4
float maL(vec2 uv, vec2 dx, vec2 dy, float fora) {
  vec4 c = textureGrad(map, uv, dx, dy);
  return c.a < 0.5 && fora > 0.0 ? fora : sqrt(dot(c.rgb, vec3(0.3, 0.55, 0.15)));
}
#endif
vec2 maC;
float maF;
vec3 maT;
vec3 maB;
`;
const COR = /* glsl */ `
#include <color_fragment>
{
  vec3 dx = dFdx(vMatP);
  vec3 dy = dFdy(vMatP);
  vec3 n = cross(dx, dy);
  float l = length(n);
  maF = 0.0;
  if (l > 1e-12) {
    n /= l;
    vec3 f = vMatF.xyz;
    if (dot(f, f) < 1e-8) f = vec3(0.0, 1.0, 0.0);
    f = normalize(f);
    if (abs(dot(f, n)) > 0.92) f = abs(n.x) > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    f = normalize(f - n * dot(f, n));
    vec3 w = cross(n, f);
    float pl = floor(dot(vMatP, n) * 9.0 + 0.5) * 1.37;
    vec2 q = vec2(dot(vMatP, f), dot(vMatP, w)) + vec2(pl, pl * 1.7) + 20.0;
    vec2 qx = vec2(dot(dx, f), dot(dx, w));
    vec2 qy = vec2(dot(dy, f), dot(dy, w));
    float px = max(length(qx), length(qy)) * 107.0;
    maF = 1.0 - smoothstep(1.1, 3.4, px);
    maC = (floor(q * 107.0) + 0.5) / 107.0;
    if (maF > 0.0) {
      vec3 m = maTom(maC);
      vec3 cor = diffuseColor.rgb * m.y;
#if MATERIA == 1
      cor = mix(cor, diffuseColor.rgb * vec3(1.75, 1.02, 0.62) * (0.8 + 0.4 * m.y), m.z * 0.62);
#endif
      // a quina gasta das caixas
      if (vMatF.w > 0.5) {
        vec2 gu = vec2(dFdx(vMatUv.x), dFdy(vMatUv.x));
        vec2 gv = vec2(dFdx(vMatUv.y), dFdy(vMatUv.y));
        float det = qx.x * qy.y - qx.y * qy.x;
        if (abs(det) > 1e-14) {
          float tu = length(vec2(gu.x * qy.y - gu.y * qx.y, gu.y * qx.x - gu.x * qy.x) / det); // (quanto de uv por metro)
          float tv = length(vec2(gv.x * qy.y - gv.y * qx.y, gv.y * qx.x - gv.x * qy.x) / det);
          vec2 e = min(vMatUv, 1.0 - vMatUv) / max(vec2(tu, tv), 1e-4);
          vec2 lado = 1.0 / max(vec2(tu, tv), 1e-4);
          float fino = min(1.0, min(lado.x, lado.y) / 0.09); // (a peça fina gasta menos)
          float d = min(e.x, e.y) + (maN(maC * 26.0) - 0.62) * 0.03;
          cor *= 1.0 + (1.0 - smoothstep(0.004, 0.014, d)) * QUINA * fino;
        }
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, cor, maF);
    }
#if FUNDURA == 1 && MATERIA != 4
    // a base (metros do veio e de través) no quadro da câmera, para a luz
    vec3 vx = dFdx(-vViewPosition);
    vec3 vy = dFdy(-vViewPosition);
    vec3 ng = cross(vx, vy);
    float lg = length(ng);
    maT = vec3(0.0);
    maB = vec3(0.0);
    if (lg > 1e-12) {
      ng /= lg;
      vec3 a = cross(vy, ng);
      vec3 b = cross(ng, vx);
      float dt = dot(vx, a);
      maT = (a * qx.x + b * qy.x) / dt;
      maB = (a * qx.y + b * qy.y) / dt;
    }
#endif
  }
}
`;
const NORMAL = /* glsl */ `
#include <normal_fragment_maps>
#if FUNDURA == 1 && MATERIA == 4
{
  vec2 tam = vec2(textureSize(map, 0));
  vec2 dx = dFdx(vMapUv);
  vec2 dy = dFdy(vMapUv);
  float f = 1.0 - smoothstep(0.8, 2.2, max(length(dx * tam), length(dy * tam)));
  if (f > 0.0) {
    vec3 vx = dFdx(-vViewPosition);
    vec3 vy = dFdy(-vViewPosition);
    vec3 ng = normalize(cross(vx, vy));
    vec3 a = cross(vy, ng);
    vec3 b = cross(ng, vx);
    float dt = dot(vx, a);
    vec3 T = (a * dx.x + b * dy.x) / dt;
    vec3 B = (a * dx.y + b * dy.y) / dt;
    vec2 t = 1.0 / tam;
    vec2 c = (floor(vMapUv * tam) + 0.5) * t;
    float h0 = maL(c, dx, dy, 0.0);
    float gx = maL(c + vec2(t.x, 0.0), dx, dy, h0) - maL(c - vec2(t.x, 0.0), dx, dy, h0);
    float gy = maL(c + vec2(0.0, t.y), dx, dy, h0) - maL(c - vec2(0.0, t.y), dx, dy, h0);
    vec3 g = (gx * T / max(length(T), 1e-6) + gy * B / max(length(B), 1e-6)) * f * 0.85 / (0.3 + h0);
    float m = length(g);
    if (m > 0.8) g *= 0.8 / m;
    normal = normalize(normal - g);
  }
}
#elif FUNDURA == 1
if (maF > 0.0) {
  float t = 1.0 / 107.0;
  float h0 = maTom(maC).x;
  vec3 g = ((maTom(maC + vec2(t, 0.0)).x - h0) * maT + (maTom(maC + vec2(0.0, t)).x - h0) * maB) * maF * 0.55;
  normal = normalize(normal - g);
}
#endif
`;

const feita = Symbol('materia');
type ComMateria = THREE.MeshLambertMaterial & { [feita]?: boolean };
const SEM = THREE.Material.prototype.onBeforeCompile;
export function materia(m: THREE.MeshLambertMaterial, tipo: Materia = (m.userData.materia as Materia) ?? materiaDe(m.color)) {
  const mm = m as ComMateria;
  if (mm[feita]) return tipo;
  mm[feita] = true;
  if (m.map) tipo = 'pintada';
  if (tipo === 'nada') return tipo;
  const quina = tipo === 'ferro' ? 0.5 : tipo === 'madeira' ? 0.26 : tipo === 'pedra' ? 0.2 : 0.05;
  const cab = `#define MATERIA ${TIPO[tipo]}\n#define FUNDURA ${TOQUE || tipo === 'claro' ? 0 : 1}\n#define QUINA ${quina.toFixed(2)}\n`;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT).replace('#include <project_vertex>', VERT2);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', cab + '#include <common>')
      .replace('void main() {', PARS + '\nvoid main() {')
      .replace('#include <color_fragment>', COR)
      .replace('#include <normal_fragment_maps>', NORMAL);
    const l = LUSTRE[tipo];
    poeLustro(sh as unknown as Sombreado, l[0], l[1], l[2]);
  };
  m.customProgramCacheKey = () => `materia:${tipo}`;
  m.needsUpdate = true;
  return tipo;
}

// o FIO de cada face: a perna maior do triângulo (numa viga, o comprimento), e se ela é a face de uma caixa (w = 1: a uv vai de 0 a 1 e a face
// é chata: a quina gasta sabe onde fica a borda)
const a = new THREE.Vector3();
const b = new THREE.Vector3();
const c = new THREE.Vector3();
const e = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function fio(g: THREE.BufferGeometry) {
  if (g.attributes.aFio) return;
  const p = g.attributes.position;
  if (!p || p.count > 60000) return;
  const uv = g.attributes.uv;
  const nn = g.attributes.normal;
  const out = new Float32Array(p.count * 4);
  const ix = g.index;
  const n = ix ? ix.count : p.count;
  const borda = (v: number) => v < 1e-4 || v > 1 - 1e-4;
  for (let k = 0; k + 2 < n; k += 3) {
    const i = ix ? ix.getX(k) : k;
    const j = ix ? ix.getX(k + 1) : k + 1;
    const l = ix ? ix.getX(k + 2) : k + 2;
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, j);
    c.fromBufferAttribute(p, l);
    e[0].subVectors(b, a);
    e[1].subVectors(c, b);
    e[2].subVectors(a, c);
    const s = [e[0].lengthSq(), e[1].lengthSq(), e[2].lengthSq()];
    const mx = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2;
    const o1 = (mx + 1) % 3;
    const o2 = (mx + 2) % 3;
    const perna = e[s[o1] >= s[o2] ? o1 : o2];
    const chata =
      !!uv &&
      !!nn &&
      [i, j, l].every((v) => borda(uv.getX(v)) && borda(uv.getY(v))) &&
      Math.abs(nn.getX(i) - nn.getX(l)) + Math.abs(nn.getY(i) - nn.getY(l)) + Math.abs(nn.getZ(i) - nn.getZ(l)) < 1e-3 &&
      Math.abs(nn.getX(i) - nn.getX(j)) + Math.abs(nn.getY(i) - nn.getY(j)) + Math.abs(nn.getZ(i) - nn.getZ(j)) < 1e-3;
    // (o sentido não importa: a direção sempre com o maior componente positivo, para as duas metades de uma face casarem)
    const d = Math.abs(perna.x) > Math.abs(perna.y) ? (Math.abs(perna.x) > Math.abs(perna.z) ? perna.x : perna.z) : Math.abs(perna.y) > Math.abs(perna.z) ? perna.y : perna.z;
    const q = (d < 0 ? -1 : 1) / Math.max(1e-6, perna.length());
    for (const v of [i, j, l]) {
      out[v * 4] = perna.x * q;
      out[v * 4 + 1] = perna.y * q;
      out[v * 4 + 2] = perna.z * q;
      out[v * 4 + 3] = chata ? 1 : 0;
    }
  }
  g.setAttribute('aFio', new THREE.BufferAttribute(out, 4));
}

// veste tudo o que é liso numa sala (ou num corredor) já montada
const Q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('materia');
export function vesteMateria(grupo: THREE.Object3D) {
  if (Q === '0') return;
  grupo.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (o as THREE.SkinnedMesh).isSkinnedMesh || !mesh.material || mesh.userData.semMateria) return;
    let usa = false;
    for (const x of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const m = x as ComMateria;
      if (!m.isMeshLambertMaterial) continue;
      if (m[feita]) {
        usa ||= m.onBeforeCompile !== SEM;
        continue;
      }
      if (m.map && m.bumpMap && !m.transparent && m.onBeforeCompile === SEM) {
        relevo(m); // (um clone perde o relevo: aqui ele volta)
        m.needsUpdate = true;
        continue;
      }
      if ((m.transparent && !(m.map && m.alphaTest > 0)) || m.alphaMap || m.bumpMap || m.normalMap || m.onBeforeCompile !== SEM || m.wireframe) continue;
      if (!m.map && Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * m.emissiveIntensity > 0.05) continue; // (o que brilha é sinal de puzzle ou luz)
      usa = materia(m) !== 'nada' || usa;
    }
    if (usa) fio(mesh.geometry);
  });
}
