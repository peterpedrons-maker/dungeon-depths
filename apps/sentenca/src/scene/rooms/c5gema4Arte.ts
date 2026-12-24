// A ARTE DA VOLTA A «O FOGO QUE CORRE» (cap. 5, a gema 4; docs/cap5/puzzles.md §17; docs/cap5/arte.md). Só existe para quem tem a face 5: sem ela, a sala do
// capítulo 1 não chama nada daqui (rooms/chapter1b.ts, `SEG`).
//  · AS CANALETAS: calhas de pedra, com beira. A luz do rastro acende as duas beiras (vê-se de baixo, onde o sulco não se vê), e o fogo também.
//    As doze são um desenho só: eram trezentos e tantos.
//  · OS BRASEIROS REABASTECIDOS: lenha nova na cesta; o que já queimou fica sem. Ao lado da entrada, a lenha e o óleo de quem abasteceu.
//  · A FRISO: duas lajes lavradas, com moldura. No meio delas a parede velha ficou à mostra, com o giz de antes. A Casa não tocou nele.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { worldBoxUV, type Kit } from '../kit';
import type { Box, Rect } from '../types';
import { torno } from './c5quemvemlaArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const quieta = (m: THREE.Mesh) => {
  m.userData.noCollide = m.userData.noPlan = true;
  return m;
};

// ══ AS CANALETAS ══
export function calhasDePedra(kit: Kit, chans: { a: number; b: number; pts: THREE.Vector3[] }[]) {
  const gs: THREE.BufferGeometry[] = [];
  const m4 = new THREE.Matrix4();
  chans.forEach((ch, c) => {
    const l = ch.pts.slice(1).map((p, k) => p.distanceTo(ch.pts[k]));
    const tot = l.reduce((a, b) => a + b, 0);
    let ja = 0;
    l.forEach((L, k) => {
      const [p, q] = [ch.pts[k], ch.pts[k + 1]];
      const dir = q.clone().sub(p).normalize();
      const lado = V(dir.z, 0, -dir.x).normalize();
      m4.makeBasis(dir, V(0, 0, 0).crossVectors(lado, dir), lado).setPosition(p);
      // [de, até] ao longo, a altura, o lado, o tom, é o rego?
      const poe = (s0: number, s1: number, y0: number, y1: number, w0: number, w1: number, tom: number, rego = 0) => {
        const g = caixa(s0, y0, w0, s1, y1, w1).toNonIndexed();
        const n = g.attributes.position.count;
        const info = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) info.set([c, (ja + THREE.MathUtils.clamp(g.attributes.position.getX(i), 0, L)) / tot, g.attributes.normal.getY(i) > 0.9 ? (rego ? 1 : 0.4) : 0, tom], i * 4);
        g.setAttribute('aCh', new THREE.BufferAttribute(info, 4));
        gs.push(g.applyMatrix4(m4));
      };
      const n = Math.max(1, Math.round(L / 0.62));
      poe(-0.06, L + 0.06, -0.09, 0.0, -0.16, 0.16, 0.8, 1);
      for (let j = 0; j < n; j++) {
        const [s0, s1] = [(L * j) / n + (j ? 0.008 : -0.1), (L * (j + 1)) / n - (j < n - 1 ? 0.008 : -0.1)];
        for (const s of [-1, 1]) poe(s0, s1, -0.11, 0.062 + 0.008 * ((j + k + c) % 2), Math.min(s * 0.15, s * 0.225), Math.max(s * 0.15, s * 0.225), 1.05 + 0.22 * (((j * 7 + k * 3 + c * 5 + (s > 0 ? 2 : 0)) % 5) / 4));
      }
      ja += L;
    });
  });
  const g = mergeGeometries(gs)!;
  worldBoxUV(g, 0, 0, 0);
  const uF = { value: new Array(chans.length).fill(-1) as number[] }; // o fogo: -1 = nada; 0 a 1 = até onde chegou; 2 = já queimou
  const uR = { value: new Array(chans.length).fill(0) as number[] }; // a luz do rastro em cada uma
  const uTc = { value: 0 };
  const mat = (kit.slab as THREE.MeshLambertMaterial).clone();
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uF, uR, uTc });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCh; varying vec4 vCh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCh = aCh;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vCh; uniform float uF[${chans.length}]; uniform float uR[${chans.length}]; uniform float uTc;`)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        int ch5 = int(vCh.x + 0.5);
        float fo5 = uF[ch5], ra5 = uR[ch5], rego5 = step(0.5, vCh.z);
        diffuseColor.rgb *= vCh.w * mix(0.78, 0.2, rego5);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          // o fogo: o rego arde até onde ele chegou, e as beiras acendem atrás da frente; queimada, fica a marca
          float passou = step(vCh.y, fo5);
          float arde = passou * step(fo5, 1.0);
          totalEmissiveRadiance += rego5 * (arde * vec3(1.0, 0.36, 0.05) + passou * (1.0 - arde) * vec3(0.145, 0.03, 0.009));
          float perto = arde * max(0.0, 1.0 - (fo5 - vCh.y) * 2.2);
          totalEmissiveRadiance += (1.0 - rego5) * diffuseColor.rgb * vec3(4.0, 1.7, 0.5) * floor(perto * 4.0 + 0.5) / 4.0;
          // o rastro: a pedra em volta dele, violeta como ele
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.4, 1.1, 3.2) * ra5 * (rego5 > 0.5 ? 1.0 : vCh.z > 0.2 ? 1.15 : 0.95) * (0.92 + 0.08 * sin(uTc * 2.2 + vCh.y * 9.0));
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'calhasDePedra';
  const m = quieta(new THREE.Mesh(g, mat));
  m.receiveShadow = true;
  m.userData.semMateria = true;
  kit.group.add(m);
  return {
    // `fogo`: por canaleta; `rastros`: as paradas por onde a luz passa, em ordem
    anda(dt: number, t: number, fogo: (c: number) => number, rastros: (readonly string[] | null)[]) {
      uTc.value = t;
      chans.forEach((ch, c) => {
        uF.value[c] = fogo(c);
        const tem = rastros.some((r) => r?.some((id, k) => k > 0 && ((+r[k - 1] === ch.a && +id === ch.b) || (+r[k - 1] === ch.b && +id === ch.a))));
        uR.value[c] += ((tem ? 1 : 0) - uR.value[c]) * Math.min(1, dt * 5);
      });
    },
  };
}

// ══ A LENHA ══
function acha(L: number, r: number, cor: THREE.Color, m4: THREE.Matrix4) {
  // uma acha rachada: a casca por fora, o miolo claro nas pontas e na face rachada
  const g = new THREE.CylinderGeometry(r, r * 0.92, L, 5, 1).toNonIndexed();
  g.deleteAttribute('uv');
  const n = g.attributes.normal;
  const c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const claro = Math.abs(n.getY(i)) > 0.8 || n.getX(i) > 0.55;
    c.set(claro ? [cor.r * 2.3, cor.g * 2.4, cor.b * 2.3] : [cor.r, cor.g, cor.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g.applyMatrix4(m4);
}
const PAU = new THREE.Color(0x6a4a30);
const lenhaMat = () => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0a0705 });
export function lenhaNova(kit: Kit, x: number, y: number, z: number, s: number, seed: number) {
  const gs = [0, 1, 2, 3, 4].map((i) => {
    const a = seed * 1.9 + i * 1.257;
    const m4 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.42 + 0.1 * (i % 2), a, 0, 'YXZ'));
    m4.setPosition(Math.sin(a) * 0.055, 0.1 + 0.02 * (i % 3), Math.cos(a) * 0.055);
    return acha(0.36 + 0.05 * ((i * 3 + seed) % 3), 0.036, PAU, m4);
  });
  const m = quieta(new THREE.Mesh(mergeGeometries(gs)!, lenhaMat()));
  m.scale.setScalar(s);
  m.position.set(x, y + 1.06 * s, z);
  m.userData.noShadow = true;
  kit.group.add(m);
  return m;
}

// ══ A PAREDE DA ENTRADA ══ (z = 2, por dentro) a lei em volta do giz, o nicho, e o que ficou de quem abasteceu
export const FRISO = { y: 3.25, meia: 0.3, giz: 0.33, esq: 1.66, dir: -3.08, face: 1.925 };
export function paredeDaEntrada(kit: Kit, Z: number, boxes: Box[], rects: Rect[], nicho: { x: number; y: number }) {
  const clara = (kit.slab as THREE.MeshLambertMaterial).clone(); // (pedra nova: um tom acima da parede velha)
  clara.color.multiplyScalar(1.3);
  const gs: THREE.BufferGeometry[] = [];
  const poe = (x0: number, y0: number, x1: number, y1: number, d: number, d0 = 0) => void gs.push(caixa(x0, y0, Z - d, x1, y1, Z - d0));
  const { y, meia, giz, esq, dir } = FRISO;
  const D = Z - FRISO.face;
  for (const [a, b] of [[giz + 0.04, esq], [dir, -giz - 0.04]]) {
    poe(a, y - meia, b, y + meia, D);
    // a moldura talhada
    poe(a, y + meia - 0.045, b, y + meia, D + 0.03, D - 0.01);
    poe(a, y - meia, b, y - meia + 0.045, D + 0.03, D - 0.01);
    poe(a, y - meia, a + 0.045, y + meia, D + 0.03, D - 0.01);
    poe(b - 0.045, y - meia, b, y + meia, D + 0.03, D - 0.01);
  }
  // a cornija por cima de tudo: é uma lei só, e o giz está dentro dela
  const n = 6;
  for (let i = 0; i < n; i++) {
    const [a, b] = [dir - 0.1 + ((esq - dir + 0.2) * i) / n, dir - 0.1 + ((esq - dir + 0.2) * (i + 1)) / n - 0.008];
    poe(a, y + meia, b, y + meia + 0.1, D + 0.075);
  }
  boxes.push({ min: V(dir - 0.1, y - meia, Z - D - 0.075), max: V(esq + 0.1, y + meia + 0.1, Z) });
  // o nicho, da mesma mão: a soleira, a verga e as ombreiras de pedras alternadas
  const [nx, ny] = [nicho.x, nicho.y];
  poe(nx - 0.68, ny + 0.56, nx + 0.68, ny + 0.74, 0.2);
  poe(nx - 0.6, ny - 0.7, nx + 0.6, ny - 0.56, 0.24);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const w = i % 2 ? 0.1 : 0.19;
    poe(Math.min(nx + s * 0.5, nx + s * (0.5 + w)), ny - 0.555 + i * 0.279, Math.max(nx + s * 0.5, nx + s * (0.5 + w)), ny - 0.555 + (i + 1) * 0.279 - 0.008, 0.08);
  }
  boxes.push({ min: V(nx - 0.68, ny + 0.56, Z - 0.2), max: V(nx + 0.68, ny + 0.74, Z) }, { min: V(nx - 0.6, ny - 0.7, Z - 0.24), max: V(nx + 0.6, ny - 0.56, Z) });
  const g = mergeGeometries(gs.map((q) => q.toNonIndexed()))!;
  worldBoxUV(g, 0, 0, 0);
  const m = quieta(new THREE.Mesh(g, clara));
  m.receiveShadow = true;
  kit.group.add(m);
  // a parede velha, na sombra da moldura: escurece só o tijolo, e o giz antigo se lê
  const som = quieta(new THREE.Mesh(new THREE.PlaneGeometry(2 * giz + 0.08, 2 * meia).rotateY(Math.PI).translate(0, y, Z - 0.012), new THREE.MeshBasicMaterial({ color: 0x07060a, transparent: true, opacity: 0.78, depthWrite: false, fog: false })));
  som.renderOrder = -1;
  kit.group.add(som);

  // a lenha empilhada e os potes de óleo, encostados na parede, longe do caminho
  const X = -5.3;
  const pau: THREE.BufferGeometry[] = [];
  let k = 0;
  for (let f = 0; f < 4; f++) for (let i = 0; i < 6 - f; i++, k++) {
    const m4 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2, k * 1.3, 0.03 * ((k % 3) - 1), 'XYZ'));
    m4.setPosition(X + (i - (5 - f) / 2) * 0.145, 0.07 + f * 0.125, Z - 0.32 + 0.03 * ((k * 5) % 3));
    pau.push(acha(0.46, 0.075, PAU, m4));
  }
  kit.group.add(quieta(new THREE.Mesh(mergeGeometries(pau)!, lenhaMat())));
  const pote = (R: number, h: number) => torno([[0.001, 0], [R * 0.6, 0], [R * 0.95, h * 0.3], [R, h * 0.55], [R * 0.7, h * 0.8], [R * 0.4, h * 0.88], [R * 0.5, h], [R * 0.36, h * 0.99], [0.001, h * 0.84]], 10);
  const potes = new THREE.Mesh(mergeGeometries([pote(0.17, 0.5).translate(X + 0.72, 0, Z - 0.26), pote(0.14, 0.4).translate(X + 1.04, 0, Z - 0.22)])!, new THREE.MeshLambertMaterial({ color: 0x8a5a3c, emissive: 0x0a0604 }));
  kit.group.add(quieta(potes));
  for (const [a, b, h, d] of [[X - 0.46, X + 0.46, 0.52, 0.6], [X + 0.54, X + 1.2, 0.45, 0.44]]) {
    boxes.push({ min: V(a, 0, Z - d), max: V(b, h, Z) });
    rects.push([a, Z - d, b, Z, h]);
  }
  kit.contact(X, Z - 0.3, 1.5, 0.9);
  kit.contact(X + 0.86, Z - 0.24, 1.0, 0.7);
}
