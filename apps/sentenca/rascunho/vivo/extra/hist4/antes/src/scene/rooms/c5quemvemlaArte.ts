// A ARTE DE «CASA CHEIA» (cap. 5, s11; docs/cap5/arte.md). O puzzle, a gente, os caminhos e o bloco SALA ficam em c5quemvemla.ts; aqui, só o que se vê.
//  · O LUGAR: um salão de morar. Três arcos de pedra partem o teto em quatro tramos; numa ponta a mesa posta, na outra a porta por onde todos saem.
//  · CINCO LUGARES, cinco coisas de casa: quem lê (a estante), quem põe a mesa, quem se calça (a sapateira), quem tece (o tear), quem dobra as mantas (a arca).
//    Os móveis ficam fora dos trinta caminhos que a gente pode fazer (tools/verify_c5_quemvemla.mjs mede).
//  · O CORAÇÃO: a lareira do leste, com a mesa na frente. E uma luz baixa de casa em cada lugar (`LAMPADAS`): perto delas a pedra é terracota, longe volta ao
//    violeta. Estão sempre acesas e nunca em cima de uma pedra: nenhuma se parece com a chama do «já se leu».
//  · O CHÃO: pedra bruta, miúda e fosca, com tapetes gastos; as faixas polidas são a única coisa lisa dele.
//  · AS PEDRAS DOS LUGARES: escuras e chatas, de ombro redondo, com o nome num disco à parte. A chama do «já se leu» nasce do alto do disco.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { chainGeometry, type Batch } from '../peso';
import { FLAME_H, FLAME_W } from '../textures';
import { aguaQual } from '../agua';
import { materia, type Materia } from '../materia';
import type { Box, Rect } from '../types';
import type { Luz5, Telas5 } from './c5arte';
import { segura } from './c5bemenceradoArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Caixa = { X0: number; X1: number; Z0: number; Z1: number };
type Pt3 = readonly [number, number, number];

// ══ O QUENTE ══ onde há fogo de casa: [x, y, z, o alcance]. A 1ª é a lareira (tem luz de verdade; aqui, só o tom que ela dá à pedra: alcance negativo).
// As outras são conta no material: nenhuma luz a mais para o motor, e veem-se acesas de qualquer distância
export const LAMPADAS: [number, number, number, number][] = [
  [8.3, 1.2, -2.9, -9],
  [8.66, 1.66, -12.35, 3.4], // o lugar 1: na estante
  [8.56, 1.86, -8.3, 3.2], // o 2: pendurada na parede
  [-1.86, 1.36, -21.72, 3.4], // o 3: em cima da sapateira
  [0.92, 1.42, -3.5, 3.1], // o 4: no pé de ferro, ao lado do tear
  [3.78, 1.06, -18.84, 3.2], // o 5: em cima da arca
  [-8.16, 2.02, -12.72, 3.2], // as camas
  [-8.72, 2.86, -3.12, 1.5], // quem chega: na guarda do patamar
];
type Lampadas = [number, number, number, number][];
const uLampDe = (ls: Lampadas) => ({ value: ls.map((l) => new THREE.Vector4(...l)) });
const glLamp = (NL: number) => /* glsl */ `
  uniform vec4 uLamp[${NL}]; uniform float uLt; uniform float uLdim;
  // (x = quanto a pedra dali é de casa; y = a luz que chega)
  vec2 daCasa(vec3 p, vec3 n) {
    vec2 o = vec2(0.0);
    for (int i = 0; i < ${NL}; i++) {
      vec3 d = uLamp[i].xyz - p;
      float L = length(d);
      float s = 1.0 - smoothstep(0.08, 1.0, L / abs(uLamp[i].w));
      o.x = max(o.x, s);
      if (uLamp[i].w > 0.0) o.y += s * s * (0.3 + 0.7 * max(0.0, dot(n, d / max(L, 0.01)))) * (1.0 + 0.05 * sin(uLt * (4.0 + float(i)) + float(i) * 2.1));
    }
    return o;
  }`;
const FORCA_LAMP = '3.4';
// a pedra (rocha5, chao5)
export function casaQuente<M extends THREE.Material>(m: M, U: Luz5, ls: Lampadas = LAMPADAS): M {
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uLamp: uLampDe(ls), uLt: U.uT, uLdim: U.uDimA });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${glLamp(ls.length)}`).replace(
      /outgoingLight = frio5\(outgoingLight, [\d.]+\);/,
      `{
        vec2 h = daCasa(vP5, normalize(vG5));
        h.x = max(h.x, smoothstep(0.06, 0.2, (diffuseColor.r - diffuseColor.b) / (diffuseColor.r + diffuseColor.b + 0.001))); // (a lã dos tapetes é quente em qualquer luz; a pedra é violeta)
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.66, 0.42) * h.y * ${FORCA_LAMP} * uLdim;
        float l11 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        outgoingLight = mix(frio5(outgoingLight, 1.0), l11 * vec3(1.42, 0.88, 0.74), min(1.0, h.x * 1.7) * 0.92);
        outgoingLight *= min(1.0, mix(4.0, 0.33, smoothstep(0.1, 0.4, h.x)) / max(l11, 0.001)); // (na beira do fogo, nada estoura)
      }`,
    );
  };
  m.customProgramCacheKey = () => `casaQuente|${ls.length}|${chave}`;
  return m;
}
// a madeira, o pano, o barro
export function naCasa(m: THREE.MeshLambertMaterial, U: Luz5, ls: Lampadas = LAMPADAS) {
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uLamp: uLampDe(ls), uLt: U.uT, uLdim: U.uDimA, uLorig: U.uOrig });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLp; varying vec3 vLn; uniform vec3 uLorig;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvLp = (modelMatrix * vec4(transformed, 1.0)).xyz - uLorig; vLn = mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLp; varying vec3 vLn;\n${glLamp(ls.length)}`)
      .replace('#include <opaque_fragment>', `{ vec2 h = daCasa(vLp, normalize(vLn) * (gl_FrontFacing ? 1.0 : -1.0)); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.7, 0.46) * h.y * 2.2 * uLdim; float lq = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight = mix(outgoingLight, lq * vec3(1.42, 0.88, 0.74), 0.3 * smoothstep(0.1, 0.3, lq)) * min(1.0, 0.25 / max(lq, 0.001)); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `naCasa|${ls.length}|${chave}`;
  return m;
}

// ══ OS TAPETES ══ pintados no chão (não têm altura): [o meio, a largura, o fundo, as cores: o campo, a barra, o fio; os rasgos]
type Tapete = [number, number, number, number, [string, string, string]];
const TAPETES: Tapete[] = [
  [5.0, -2.75, 6.0, 3.9, ['#805f4d', '#b08061', '#e3c4aa']], // embaixo da mesa, até a lareira
  [-2.05, -11.0, 2.3, 3.5, ['#6c5e8b', '#ad8063', '#cabbe9']], // o das crianças
  [2.05, -11.45, 2.1, 3.3, ['#976f58', '#62557d', '#d6b79c']],
  [6.15, -10.9, 2.0, 3.1, ['#635780', '#99725b', '#b3a5d2']],
  [-7.35, -12.72, 1.4, 3.9, ['#9c745b', '#695c88', '#dbbea5']], // o das camas
  [-0.35, -3.75, 2.3, 1.8, ['#695c88', '#a57a61', '#c4b6e3']], // o do tear
  [-2.9, -20.7, 3.0, 1.2, ['#856350', '#62557d', '#caad97']], // o da sapateira
  [3.7, -17.75, 1.5, 0.95, ['#6c5e8b', '#99725b', '#bdaddb']], // o da arca
];
export function pintaTapete({ g, px, pz, m, r }: Telas5, [cx, cz, w, d, [campo, barra, fio]]: Tapete) {
  const emX = w > d;
  const [L, A] = [Math.round(Math.max(w, d) * m), Math.round(Math.min(w, d) * m)];
  g.save();
  g.translate(px(cx), pz(cz));
  if (!emX) g.rotate(Math.PI / 2);
  g.rotate((r() - 0.5) * 0.05);
  g.translate(-L / 2, -A / 2);
  g.fillStyle = 'rgba(8,6,12,0.55)';
  g.fillRect(-4, -3, L + 9, A + 9); // (a sombra: é pano em cima de pedra)
  // a franja das duas pontas
  for (let y = 1; y < A - 2; y += 4) for (const x of [-6 - r() * 4, L - 1]) { g.fillStyle = fio; g.globalAlpha = 0.7; g.fillRect(x, y, 9 + r() * 3, 2); }
  g.globalAlpha = 1;
  g.fillStyle = campo;
  g.fillRect(0, 0, L, A);
  // as listras, de través, juntas nas pontas; e a barra em volta
  for (const [a, b, c] of [[0.03, 0.05, barra], [0.09, 0.02, fio], [0.13, 0.07, barra], [0.22, 0.015, fio]] as const) for (const x of [a * L, L - (a + b) * L]) { g.fillStyle = c; g.fillRect(x, 0, b * L, A); }
  g.fillStyle = barra;
  for (const y of [0, A - 7]) g.fillRect(0, y, L, 7);
  for (let x = L * 0.3; x < L * 0.69; x += L * 0.1) { g.fillStyle = barra; g.fillRect(x, A * 0.16, L * 0.045, A * 0.68); }
  // a trama, o desbotado de onde se pisa, e os fios puxados
  for (let y = 0; y < A; y += 2) { g.fillStyle = y % 4 ? 'rgba(10,8,14,0.24)' : 'rgba(190,176,186,0.07)'; g.fillRect(0, y, L, 1); }
  for (let k = 0; k < 40; k++) {
    g.fillStyle = r() < 0.6 ? 'rgba(20,16,26,0.13)' : 'rgba(170,156,172,0.06)';
    g.beginPath();
    g.ellipse(L * (0.2 + r() * 0.6), A * (0.2 + r() * 0.6), 8 + r() * 26, 5 + r() * 14, r() * 3, 0, 7);
    g.fill();
  }
  for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(46,41,58,0.95)'; const [x, y] = [r() < 0.5 ? r() * L * 0.12 : L - r() * L * 0.12, r() < 0.5 ? 0 : A - 5]; g.fillRect(x, y, 5 + r() * 12, 5); }
  g.restore();
}

// ══ O CHÃO ══ calçada de pedra bruta, em fiadas tortas: nenhuma peça passa de 60 cm, nenhuma brilha. As faixas polidas vêm por cima (`chao5`)
export const pintaCasa = (C: Caixa) => (T5: Telas5) => {
  const { g, px, pz, m, r } = T5;
  for (let z = C.Z0; z < C.Z1; ) {
    const h = 0.34 + r() * 0.2;
    for (let x = C.X0 - r() * 0.4; x < C.X1; ) {
      const w = 0.34 + r() * 0.36;
      const k = 0.62 + r() * 0.42;
      const [X, Z, Wd, Hd] = [px(x) + 1, pz(z) + 1, w * m - 3, h * m - 3];
      g.fillStyle = `rgba(${Math.round(58 * k)},${Math.round(51 * k)},${Math.round(66 * k)},0.72)`;
      g.beginPath();
      g.roundRect(X, Z, Wd, Hd, 5);
      g.fill();
      g.fillStyle = 'rgba(128,116,150,0.16)'; // (a quina de cima pega a luz)
      g.fillRect(X + 4, Z, Wd - 8, 1);
      g.fillStyle = 'rgba(12,10,18,0.8)';
      g.fillRect(X + 3, Z + Hd, Wd - 5, 2);
      g.fillRect(X + Wd, Z + 3, 2, Hd - 5);
      for (let q = 0; q < 5; q++) {
        g.fillStyle = r() < 0.6 ? 'rgba(14,11,20,0.4)' : 'rgba(140,128,164,0.14)';
        g.fillRect(X + 3 + r() * (Wd - 7), Z + 3 + r() * (Hd - 6), 2, 1 + r() * 2);
      }
      x += w;
    }
    z += h;
  }
  for (const q of TAPETES) pintaTapete(T5, q);
};

// ══ OS ARCOS ══ uma parede fina que atravessa a sala, com o vão em arco: os pés ficam no alto, em mísulas, e embaixo não há nada. `emX` = ela corre em x
export function arcoDoTeto(B: Batch, boxes: Box[], mat: THREE.Material, pedra: THREE.Material, o: { a0: number; a1: number; em: number; pe: number; alto: number; teto: number; esp?: number; emX: boolean }) {
  const e = o.esp ?? 0.5;
  const [c, R] = [(o.a0 + o.a1) / 2, (o.a1 - o.a0) / 2 - 0.42];
  const y = (a: number) => o.pe + (o.alto - o.pe) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(a - c) / R), 2.4)), 1 / 2.4);
  const s = new THREE.Shape();
  s.moveTo(o.a0 - 0.1, o.teto + 0.1);
  s.lineTo(o.a0 - 0.1, o.pe);
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const a = c - R * Math.cos((i / N) * Math.PI);
    s.lineTo(a, y(a));
  }
  s.lineTo(o.a1 + 0.1, o.pe);
  s.lineTo(o.a1 + 0.1, o.teto + 0.1);
  const g = new THREE.ExtrudeGeometry(s, { depth: e - 0.12, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -e / 2 + 0.06);
  if (!o.emX) g.rotateY(-Math.PI / 2);
  B.add(new THREE.Mesh(g.translate(o.emX ? 0 : o.em, 0, o.emX ? o.em : 0), mat));
  const cx = (a: number, b: number, y0: number, y1: number, k: number) => {
    boxes.push(o.emX ? { min: V(a, y0, o.em - k / 2), max: V(b, y1, o.em + k / 2) } : { min: V(o.em - k / 2, y0, a), max: V(o.em + k / 2, y1, b) });
  };
  const M = 22;
  for (let i = 0; i < M; i++) {
    const [a, b] = [o.a0 + ((o.a1 - o.a0) * i) / M, o.a0 + ((o.a1 - o.a0) * (i + 1)) / M];
    cx(a, b, Math.min(y(a), y(b)) - 0.07, o.teto, e);
  }
  for (const [p, d] of [[o.a0, 1], [o.a1, -1]] as const) {
    for (const [L, h, y0, k] of [[0.56, 0.24, o.pe - 0.24, e + 0.16], [0.36, 0.3, o.pe - 0.54, e + 0.02], [0.18, 0.26, o.pe - 0.8, e - 0.14]] as const) {
      const m = p + (d * L) / 2;
      B.stone(o.emX ? L : k, h, o.emX ? k : L, pedra, o.emX ? m : o.em, y0 + h / 2, o.emX ? o.em : m);
      cx(Math.min(p, p + d * L), Math.max(p, p + d * L), y0, y0 + h, k);
    }
  }
}

// ══ UMA PEDRA DE LUGAR ══ o corpo com as duas palavras, o pescoço, e o disco do nome. O plano da frente é liso: a escrita fica 6 mm na frente dele
// A volta inteira (os lados e a quina lascada) é da pedra clara: é o contorno dela que se destaca da parede, igual em todas
export function pedraDoLugar(B: Batch, mat: THREE.Material, beira: THREE.Material, x: number, z: number, nz: number, larg: number) {
  const b = 0.055;
  const [w, o] = [larg / 2 - b, 0.2];
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.lineTo(-w, 1.48 - b - o);
  s.absarc(-w + o, 1.48 - b - o, o, Math.PI, Math.PI / 2, true);
  s.lineTo(-0.2, 1.48 - b);
  s.absarc(0, 1.93, 0.42, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5, true);
  s.lineTo(w - o, 1.48 - b);
  s.absarc(w - o, 1.48 - b - o, o, Math.PI / 2, 0, true);
  s.lineTo(w, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3 - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 9 }).translate(0, 0, -0.15 + b);
  if (!nz) g.rotateY(Math.PI / 2);
  g.translate(x, 0, z);
  for (const q of g.groups) {
    const h = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) {
      const at = g.attributes[k];
      h.setAttribute(k, new THREE.BufferAttribute((at.array as Float32Array).slice(q.start * at.itemSize, (q.start + q.count) * at.itemSize), at.itemSize));
    }
    B.add(new THREE.Mesh(h, q.materialIndex ? beira : mat));
  }
  g.dispose();
  const [a, c] = nz ? [larg + 0.12, 0.42] : [0.42, larg + 0.12];
  B.stone(a, 0.1, c, beira, x, 0.05, z); // (o pé)
}
// AS CHAMAS DO «JÁ SE LEU»: nascem do alto do disco; cada uma tem a sua luz, que só existe com ela acesa
export function chamasDosLugares(kit: Kit, onde: Record<string, Pt3>) {
  const mat = new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false });
  const L = 0.34;
  const cs = Object.fromEntries(
    Object.entries(onde).map(([id, [x, y, z]]) => {
      const s = new THREE.Sprite(mat);
      s.scale.set(L, (L * FLAME_H) / FLAME_W, 1);
      s.center.set(0.5, 0);
      s.position.set(x, y - 0.03, z);
      s.userData.noCollide = s.userData.noPlan = true;
      const g = kit.flameGlow(x, y + 0.24, z, 1.5);
      const e = kit.light(x, y + 0.45, z, 0xffb468, 0);
      e.range = 5.5;
      e.ouve = 0.15;
      s.visible = g.visible = false;
      kit.group.add(s);
      return [id, { s, g, e, k: 0 }];
    }),
  );
  return {
    poe(id: string, on: boolean) {
      const c = cs[id];
      c.s.visible = c.g.visible = on;
      c.k = on ? c.k : 0;
      if (!on) c.e.intensity = 0;
    },
    anda(dt: number, t: number) {
      mat.map = kit.frame(t * 9, true);
      Object.values(cs).forEach((c, i) => {
        if (!c.s.visible) return;
        c.k = Math.min(1, c.k + dt / 0.35); // (pega depressa, e se vê pegar)
        const f = c.k * (0.94 + 0.08 * Math.sin(t * (8 + i * 0.7) + i * 2.1));
        c.s.scale.y = ((L * FLAME_H) / FLAME_W) * f;
        c.g.material.opacity = 0.34 * f * fxDim.value;
        c.e.intensity = 11 * f;
      });
    },
  };
}

// ══ O BIOMBO ══ duas casas fundas, uma em cima da outra, na mesma pedra: em cada uma, só a palavra e a figura. (o fundo de cada casa fica a `fundo` m da beira)
export function biombo(B: Batch, boxes: Box[], clara: THREE.Material, escura: THREE.Material, b: { x: number; z0: number; z1: number; h: number }, chaos: number[]) {
  const [E, F] = [0.4, 0.26];
  const [z0, z1] = [b.z0, b.z1];
  const m = 0.13; // (a beira dos lados)
  const po = (x0: number, x1: number, y0: number, y1: number, a: number, c: number, mat: THREE.Material) => {
    B.stone(x1 - x0, y1 - y0, c - a, mat, (x0 + x1) / 2, (y0 + y1) / 2, (a + c) / 2);
    boxes.push({ min: V(x0, y0, a), max: V(x1, y1, c) });
  };
  po(b.x + F, b.x + E, 0, b.h - 0.1, z0 + 0.02, z1 - 0.02, escura); // (o fundo)
  po(b.x, b.x + E - 0.02, 0, b.h - 0.1, z0, z0 + m, clara);
  po(b.x, b.x + E - 0.02, 0, b.h - 0.1, z1 - m, z1, clara);
  po(b.x - 0.04, b.x + E + 0.03, b.h - 0.12, b.h, z0 - 0.04, z1 + 0.04, clara); // (a cimalha)
  for (const y of chaos) po(b.x - 0.05, b.x + F, y - 0.05, y + 0.045, z0 + m, z1 - m, clara);
  po(b.x + 0.03, b.x + F, 0, chaos[chaos.length - 1] - 0.05, z0 + m, z1 - m, clara); // (o pé, cheio)
  return b.x + F; // (a face onde a palavra se talha)
}

// (madeira, couro e pano: no escuro eles caíam no vermelho da paleta, que é só DELA; com pouca luz, voltam ao violeta da sala)
export function noEscuro(m: THREE.MeshLambertMaterial, tipo?: Materia) {
  materia(m, tipo); // (a matéria primeiro: a sala não a veste num material que já tem conta própria)
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '{ float le = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight = mix(outgoingLight, le * vec3(1.04, 0.9, 1.34), 0.92 * (1.0 - smoothstep(0.03, 0.14, le))); }\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `noEscuro|${chave}`;
  return m;
}
// O LUSTRE: um aro de ferro pendurado, com velas em volta. A luz é uma só, no meio delas
export function lustreDeFerro(kit: Kit, x: number, y: number, z: number, teto: number, velas: number, forca: number, alcance?: number) {
  const FERRO = segura(new THREE.MeshLambertMaterial({ color: 0x3a3444, emissive: 0x08070c }), 0.07); // (o aro fica colado na luz dele: sem o limite, estourava)
  const CERA = segura(new THREE.MeshLambertMaterial({ color: 0xb4aba6, emissive: 0x2a2018 }), 0.3);
  const fogo = new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false });
  const fe: THREE.BufferGeometry[] = [new THREE.TorusGeometry(0.62, 0.035, 5, 18).rotateX(Math.PI / 2).translate(x, y, z)];
  const ce: THREE.BufferGeometry[] = [];
  const ss: THREE.Sprite[] = [];
  for (let i = 0; i < velas; i++) {
    const a = 0.4 + (i * Math.PI * 2) / velas;
    const [px, pz] = [x + Math.cos(a) * 0.62, z + Math.sin(a) * 0.62];
    fe.push(new THREE.CylinderGeometry(0.095, 0.04, 0.09, 8).translate(px, y + 0.05, pz), chainGeometry([V(px, y, pz), V(x, y + 1.1, z)], 0.17, 0.02));
    ce.push(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 6).translate(px, y + 0.13, pz));
    const s = new THREE.Sprite(fogo);
    s.scale.set(0.2, (0.2 * FLAME_H) / FLAME_W, 1);
    s.center.set(0.5, 0);
    s.position.set(px, y + 0.17, pz);
    kit.group.add(s);
    ss.push(s);
  }
  fe.push(chainGeometry([V(x, y + 1.1, z), V(x, teto, z)], 0.17, 0.028));
  for (const [gs, mat] of [[fe, FERRO], [ce, CERA]] as const) {
    for (const g of gs) for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    const m = new THREE.Mesh(mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)))!, mat);
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    kit.group.add(m);
  }
  const brilho = kit.flameGlow(x, y + 0.25, z, 2.4);
  const luz = kit.light(x, y - 0.2, z, 0xffc080, forca);
  luz.shadow = true;
  luz.ouve = 0.2;
  if (alcance) luz.range = alcance;
  return {
    anda(t: number) {
      const k = 1 + 0.04 * Math.sin(t * 3.7) + 0.03 * Math.sin(t * 9.1 + 1);
      luz.intensity = forca * k;
      fogo.map = kit.frame(t * 9 + 3, true);
      ss.forEach((s, i) => (s.scale.y = ((0.2 * FLAME_H) / FLAME_W) * (0.95 + 0.07 * Math.sin(t * (7 + i) + i * 2))));
      brilho.material.opacity = 0.2 * k * fxDim.value;
    },
  };
}
// ══ OS MÓVEIS ══
export const cx = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const torno = (p: number[][], n = 9) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
export const tigela = (r: number, h: number) => torno([[0.001, 0], [r * 0.45, 0], [r * 0.9, h * 0.55], [r, h], [r * 0.88, h * 0.98], [r * 0.7, h * 0.5], [0.001, h * 0.25]]);
export const jarro = (r: number, h: number) => torno([[0.001, 0], [r * 0.7, 0], [r, h * 0.35], [r * 0.85, h * 0.62], [r * 0.45, h * 0.8], [r * 0.55, h], [r * 0.4, h * 0.97], [0.001, h * 0.7]]);
// uma manta dobrada: três voltas de pano, com a dobra redonda para a frente
export const dobrada = (w: number, h: number, d: number) => {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1).rotateZ(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * w, Math.sign(p.getY(i)) * Math.min(0.5, Math.abs(p.getY(i)) * 1.35) * h + h / 2, p.getZ(i) * d);
  g.computeVertexNormals();
  return g;
};
export const COR = { barro: 0x9a6a4c, barro2: 0x7a5544, osso: 0xb4aba6, la: 0x9c94b2, la2: 0x6b6486, ocre: 0x84685a, couro: 0x5e4234, couro2: 0x45322c, tinta: 0x46415c, papel: 0xa89f98, breu: 0x14111c };

export interface MedidasCasa {
  caixa: Caixa;
  H: number;
  bancos: Pt3[]; // onde se senta quem está sentado: x, altura, z
  biombo: { x: number; z0: number; z1: number; h: number };
  muro: number[];
  porta: number; // o z da porta
  guarda: { x0: number; x1: number; y: number; z: number }; // a do patamar: de x0 a x1, em cima de y, no meio de z
}
const GATO = [1.4, -13.2]; // o cesto (o canto do quadro que nenhum caminho cruza)
export function arteCasaCheia(kit: Kit, U: Luz5, B: Batch, M: MedidasCasa, R: { rocha: THREE.Material; clara: THREE.Material; escura: THREE.Material }, boxes: Box[], rects: Rect[]) {
  const { X0, X1, Z0, Z1 } = M.caixa;
  const FULIGEM = segura(new THREE.MeshLambertMaterial({ color: 0x1c161a, emissive: 0x060405 }), 0.045);
  const baixa = aguaQual().q === 'baixa'; // (no celular em qualidade baixa, os enfeites pequenos somem)
  const MADEIRA = naCasa(noEscuro(new THREE.MeshLambertMaterial({ color: 0x70503f, emissive: 0x140e10 })), U);
  const COISAS = naCasa(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro'), U);
  const mad: THREE.BufferGeometry[] = [];
  const coi: THREE.BufferGeometry[] = [];
  const limpa = (g: THREE.BufferGeometry, fica: string[]) => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!fica.includes(k)) q.deleteAttribute(k);
    return q;
  };
  const M_ = (g: THREE.BufferGeometry) => void mad.push(limpa(g, ['position', 'normal', 'uv']));
  const c0 = new THREE.Color();
  const c1 = new THREE.Color();
  const C_ = (g: THREE.BufferGeometry, cor: number, k = 1, tinge?: (x: number, y: number, z: number) => number | null) => {
    const q = limpa(g, ['position', 'normal']);
    c0.set(cor).multiplyScalar(k * 1.45);
    const cs = Array.from({ length: q.attributes.position.count }, () => [c0.r, c0.g, c0.b]);
    if (tinge) for (let i = 0; i < cs.length; i += 3) {
      const p = q.attributes.position;
      const o = tinge((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3);
      if (o !== null) for (const w of [0, 1, 2]) cs[i + w] = c1.set(o).multiplyScalar(k * 1.45).toArray();
    }
    q.setAttribute('color', new THREE.Float32BufferAttribute(cs.flat(), 3));
    coi.push(q);
  };
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, anda = true) => {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (anda) rects.push([x0, z0, x1, z1, y1]);
  };
  let sm = 7;
  const r = () => ((sm = (sm * 16807) % 2147483647) & 0xffffff) / 0x1000000;

  // ── OS ARCOS ── e a cinta de pedra onde eles se apoiam
  for (const z of [-5.3, -10.25, -15.2]) arcoDoTeto(B, boxes, R.rocha, R.clara, { a0: X0, a1: X1, em: z, pe: 4.75, alto: 8.2, teto: M.H, emX: true });

  // ── OS BANCOS ── três pés e um assento gasto
  for (const [x, h, z] of M.bancos) {
    M_(new THREE.CylinderGeometry(0.2, 0.185, 0.06, 10).translate(x, h - 0.03, z));
    for (let i = 0; i < 3; i++) M_(new THREE.CylinderGeometry(0.026, 0.03, h - 0.05, 5).rotateX(0.12).rotateY((i * Math.PI * 2) / 3 + 0.4).translate(x + Math.sin((i * Math.PI * 2) / 3 + 0.4) * 0.12, h / 2 - 0.02, z + Math.cos((i * Math.PI * 2) / 3 + 0.4) * 0.12));
    caixa(x - 0.19, 0, z - 0.19, x + 0.19, h, z + 0.19);
  }

  // ── A MESA ── posta, sem ninguém: o tampo comprido, dois bancos, as cuias, o jarro e o pão
  const [tx, tz] = [4.55, -2.75];
  {
    M_(cx(4.1, 0.08, 1.0, tx, 0.74, tz));
    for (const s of [-1, 1]) {
      M_(cx(0.12, 0.66, 0.74, tx + s * 1.5, 0.37, tz));
      M_(cx(0.2, 0.07, 0.96, tx + s * 1.5, 0.035, tz));
      M_(cx(3.7, 0.07, 0.3, tx, 0.42, tz + s * 0.88));
      for (const q of [-1, 1]) M_(cx(0.09, 0.4, 0.24, tx + q * 1.45, 0.2, tz + s * 0.88));
    }
    M_(cx(3.0, 0.08, 0.09, tx, 0.3, tz));
    caixa(tx - 2.05, 0, tz - 0.5, tx + 2.05, 0.78, tz + 0.5);
    for (const s of [-1, 1]) caixa(tx - 1.85, 0, tz + s * 0.88 - 0.15, tx + 1.85, 0.455, tz + s * 0.88 + 0.15);
    for (const [dx, dz, q] of [[-1.35, -0.3, 0], [0.1, -0.32, 1], [1.35, -0.28, 0], [-0.62, 0.31, 1], [0.86, 0.29, 0]]) {
      C_(tigela(0.13, 0.085).translate(tx + dx, 0.78, tz + dz), q ? COR.barro2 : COR.barro);
      M_(new THREE.CylinderGeometry(0.012, 0.016, 0.2, 5).rotateZ(Math.PI / 2 - 0.2).rotateY(0.5 + dx).translate(tx + dx + 0.12, 0.85, tz + dz));
    }
    C_(jarro(0.13, 0.34).translate(tx - 0.12, 0.78, tz + 0.02), COR.barro);
    C_(new THREE.SphereGeometry(0.17, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.35, 0.72, 0.9).translate(tx + 0.5, 0.78, tz - 0.02), COR.ocre, 1.1);
    M_(cx(0.6, 0.025, 0.36, tx + 0.5, 0.782, tz - 0.02));
  }
  // a prateleira da louça, na parede do sul
  {
    const y = 1.82;
    M_(cx(3.3, 0.055, 0.27, tx, y, Z1 - 0.135));
    for (const s of [-1, 0, 1]) M_(cx(0.07, 0.24, 0.2, tx + s * 1.4, y - 0.14, Z1 - 0.1));
    for (const [dx, q, h] of [[-1.4, 0, 0.3], [-1.08, 1, 0], [-0.55, 0, 0.36], [0.42, 2, 0], [0.86, 0, 0.27], [1.34, 1, 0]]) {
      if (q === 0) C_(jarro(h * 0.4, h).translate(tx + dx, y + 0.027, Z1 - 0.15), dx < 0 ? COR.barro : COR.la2);
      else for (let i = 0; i < 1 + q; i++) C_(tigela(0.12, 0.075).translate(tx + dx, y + 0.027 + i * 0.05, Z1 - 0.15), i % 2 ? COR.barro2 : COR.osso, 0.9);
    }
    caixa(tx - 1.65, y - 0.26, Z1 - 0.27, tx + 1.65, y + 0.06, Z1, false);
    rects.push([tx - 1.65, Z1 - 0.27, tx + 1.65, Z1]);
  }

  // ── A ESTANTE ── (o lugar 1, quem lê) no leste, atrás da faixa polida
  {
    const [z0, z1, h, x] = [-14.9, -11.5, 3.3, X1 - 0.42];
    B.stone(0.12, h, z1 - z0, R.escura, X1 - 0.06, h / 2, (z0 + z1) / 2);
    for (const z of [z0 + 0.08, (z0 + z1) / 2, z1 - 0.08]) B.stone(0.42, h, 0.18, R.clara, X1 - 0.21, h / 2, z);
    B.stone(0.5, 0.15, z1 - z0 + 0.14, R.clara, X1 - 0.25, h + 0.06, (z0 + z1) / 2);
    const pr = [0.12, 0.76, 1.4, 2.04, 2.68];
    for (const y of pr) B.stone(0.39, 0.07, z1 - z0 - 0.02, R.clara, X1 - 0.195, y, (z0 + z1) / 2);
    caixa(x, 0, z0 - 0.02, X1, h + 0.13, z1 + 0.02);
    const cores = [COR.couro, COR.tinta, COR.ocre, COR.couro2, COR.la2, COR.barro2, COR.papel];
    for (const y of pr)
      for (const [a, b] of [[z0 + 0.18, (z0 + z1) / 2 - 0.1], [(z0 + z1) / 2 + 0.1, z1 - 0.18]]) {
        let z = a;
        const cheio = b - (r() < 0.45 ? 0.35 + r() * 0.4 : 0.02);
        while (z < cheio - 0.05) {
          if (y === pr[2] && Math.abs(z - LAMPADAS[1][2]) < 0.34) { z = LAMPADAS[1][2] + 0.35; continue; } // (o vão da lamparina)
          const [w, hb] = [0.065 + r() * 0.07, 0.32 + r() * 0.17];
          C_(cx(0.24 + r() * 0.06, hb, w - 0.01, X1 - 0.2, y + 0.035 + hb / 2, z + w / 2), cores[Math.floor(r() * 7)], 0.7 + r() * 0.5);
          z += w;
        }
        // (onde faltam livros, os que sobraram estão deitados)
        if (b - cheio > 0.3) for (let i = 0; i < 2 + (r() < 0.5 ? 1 : 0); i++) C_(cx(0.24, 0.06, 0.28, X1 - 0.17, y + 0.065 + i * 0.062, b - 0.17), cores[Math.floor(r() * 7)], 0.9);
      }
  }

  // um pano pendurado pela gola: estreito em cima, pregueado embaixo (`eixo` = para onde ele se abre)
  const pendura = (x: number, y: number, z: number, w: number, h: number, cor: number, eixo: 'x' | 'z', lado = 1) => {
    const g = new THREE.PlaneGeometry(1, 1, 8, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), 0.5 - p.getY(i)];
      const l = u * w * (v < 0.02 ? 0.24 : v < 0.25 ? 0.74 : 0.8 + 0.2 * v);
      const f = lado * (0.022 * Math.cos(u * 5 * Math.PI) * v - 0.16 * u * u);
      p.setXYZ(i, eixo === 'x' ? x + l : x + f, y - v * h, eixo === 'x' ? z + f : z + l);
    }
    g.computeVertexNormals();
    C_(g, cor);
  };

  // ── A SAPATEIRA ── (o lugar 3, quem se calça) na parede do norte
  const pe = (x: number, y: number, z: number, a: number, cor: number, cano: number, k = 1) => {
    const g = mergeGeometries([cx(0.1, 0.075, 0.26, 0, 0.038, 0.03), cx(0.095, 0.075 + cano, 0.12, 0, 0.04 + cano / 2, -0.045)].map((q) => q.toNonIndexed()))!;
    C_(g.scale(k, k, k).rotateY(a).translate(x, y, z), cor);
  };
  {
    const [x0, x1, D] = [-4.7, -1.5, 0.44];
    const ys = [0.16, 0.66, 1.16];
    for (const y of ys) M_(cx(x1 - x0, 0.06, D, (x0 + x1) / 2, y, Z0 + D / 2));
    for (const x of [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05]) M_(cx(0.1, 1.2, D, x, 0.6, Z0 + D / 2));
    caixa(x0, 0, Z0, x1, 1.19, Z0 + D);
    const cs = [COR.couro, COR.ocre, COR.tinta, COR.barro2, COR.la2];
    for (const [j, xs] of [[0.36, 0.84, 1.3, 2.0, 2.76], [0.44, 1.12, 1.95, 2.42, 2.84], [0.42, 0.98, 1.5]].entries())
      xs.forEach((d, i) => {
        const cano = i % 2 === j % 2 ? 0.2 : 0.06 * (i % 3);
        for (const s of [-1, 1]) pe(x0 + d + s * 0.09, ys[j] + 0.03, Z0 + 0.25, Math.PI + s * 0.06 + (r() - 0.5) * 0.2, cs[(i * 2 + j) % 5], cano, 1.22);
      });
    // em cima dela, os ganchos: um chapéu, dois xales, uma bolsa
    M_(cx(x1 - x0, 0.12, 0.05, (x0 + x1) / 2, 2.26, Z0 + 0.03));
    for (const [d, w, h, cor] of [[0.45, 0.5, 0.8, COR.la2], [1.22, 0.42, 0.62, COR.ocre], [1.86, 0.52, 0.86, COR.tinta]]) pendura(x0 + d, 2.24, Z0 + 0.12, w, h, cor, 'x');
    for (const s of [-1, 1]) pe(-1.12 + s * 0.1, 0, -19.3, 0.4 + s * 0.12, COR.couro, 0.2, 1.15); // (o par de quem se calça)
  }

  // ── O TEAR ── (o lugar 4, quem tece) aberto, com o pano pela metade; o cesto da lã
  {
    const [x, z, a] = [-0.32, -3.98, Math.atan2(-0.66, -0.75)]; // (a face do pano olha para o banco)
    const em = (g: THREE.BufferGeometry) => g.rotateY(a).translate(x, 0, z);
    for (const s of [-1, 1]) {
      M_(em(cx(0.11, 2.1, 0.11, s * 0.72, 1.05, 0)));
      M_(em(cx(0.12, 0.08, 0.66, s * 0.72, 0.04, 0)));
      M_(em(cx(0.05, 0.62, 0.05, 0, 0, 0).rotateX(0.62).translate(s * 0.72, 0.32, -0.17)));
    }
    for (const [y, q] of [[1.96, 0.12], [0.42, 0.12], [1.22, 0.05]]) M_(em(new THREE.CylinderGeometry(q / 2, q / 2, 1.6, 7).rotateZ(Math.PI / 2).translate(0, y, q < 0.05 ? 0.05 : 0)));
    const c = document.createElement('canvas');
    [c.width, c.height] = [52, 54];
    const g = c.getContext('2d')!;
    g.fillStyle = '#231e30';
    g.fillRect(0, 0, 52, 54);
    for (let X = 1; X < 52; X += 3) {
      g.fillStyle = '#7d7594';
      g.fillRect(X, 0, 1, 54);
    }
    for (let y = 28; y < 54; y++)
      for (let X = 0; X < 52; X++) {
        const b = y > 47 || (y > 38 && y < 42) || y === 34;
        g.fillStyle = b ? ((X + y) % 2 ? '#8a6a4a' : '#7a5c42') : (X + y) % 2 ? '#a098b4' : '#8d86a2';
        g.fillRect(X, y, 1, 1);
      }
    const tx2 = new THREE.CanvasTexture(c);
    tx2.magFilter = THREE.NearestFilter;
    tx2.minFilter = THREE.LinearMipmapLinearFilter;
    tx2.colorSpace = THREE.SRGBColorSpace;
    const pano = new THREE.Mesh(em(new THREE.PlaneGeometry(1.32, 1.5).translate(0, 1.2, 0)), naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx2, side: THREE.DoubleSide })), U));
    pano.userData.noCollide = pano.userData.noPlan = true;
    pano.castShadow = pano.receiveShadow = true;
    kit.group.add(pano);
    // (o que segura: a volta dele, em cinco pedaços)
    for (let i = -2; i <= 2; i++) {
      const [px, pz] = [x + Math.cos(a) * i * 0.33, z - Math.sin(a) * i * 0.33];
      caixa(px - 0.18, 0, pz - 0.18, px + 0.18, 2.1, pz + 0.18);
    }
    const [bx, bz] = [-1.62, -4.52];
    C_(torno([[0.001, 0.01], [0.17, 0.01], [0.23, 0.2], [0.22, 0.24], [0.18, 0.2], [0.001, 0.12]], 10).translate(bx, 0, bz), COR.ocre, 0.85);
    for (const [dx, dy, dz, k] of [[-0.07, 0.2, 0.03, 0], [0.08, 0.2, -0.05, 1], [0.02, 0.25, 0.09, 2]]) C_(new THREE.IcosahedronGeometry(0.095, 1).translate(bx + dx, dy, bz + dz), [COR.la, COR.ocre, COR.osso][k]);
    caixa(bx - 0.2, 0, bz - 0.2, bx + 0.2, 0.26, bz + 0.2);
  }

  // ── A ARCA ── (o lugar 5, quem dobra) com as mantas de todos
  {
    const [x0, x1, z0, z1, h] = [2.72, 4.68, -19.35, -18.55, 0.86];
    M_(cx(x1 - x0, h - 0.12, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2));
    M_(cx(x1 - x0 + 0.08, 0.07, z1 - z0 + 0.08, (x0 + x1) / 2, h - 0.035, (z0 + z1) / 2));
    for (const x of [x0 + 0.1, x1 - 0.1]) M_(cx(0.1, h - 0.1, z1 - z0 + 0.05, x, (h - 0.1) / 2, (z0 + z1) / 2));
    caixa(x0 - 0.04, 0, z0 - 0.04, x1 + 0.04, h, z1 + 0.04);
    const pilha = (x: number, z: number, y0: number, cs: number[], w: number, d: number) => cs.forEach((k, i) => C_(dobrada(w - (i % 2) * 0.03, 0.105, d - (i % 3) * 0.03).translate(x + (r() - 0.5) * 0.03, y0 + i * 0.1, z), k));
    pilha(3.14, -18.94, h, [COR.la2, COR.la, COR.ocre, COR.la, COR.la2], 0.62, 0.54);
    pilha(4.33, -18.94, h, [COR.ocre, COR.la, COR.la2], 0.58, 0.54);
  }

  // ── AS CAMAS ── cavadas num bloco só, na parede do oeste: duas em cima, duas embaixo
  {
    const [z0, z1, x1] = [-14.75, -10.7, X0 + 0.62];
    const zm = (z0 + z1) / 2;
    const po = (y0: number, y1: number, a: number, b: number, xx = x1, mat = R.clara) => {
      B.stone(xx - X0, y1 - y0, b - a, mat, (X0 + xx) / 2, (y0 + y1) / 2, (a + b) / 2);
      boxes.push({ min: V(X0, y0, a), max: V(xx, y1, b) });
    };
    for (const [a, b] of [[z0, z0 + 0.16], [zm - 0.09, zm + 0.09], [z1 - 0.16, z1]]) po(0, 2.72, a, b);
    po(2.6, 2.78, z0 - 0.05, z1 + 0.05, x1 + 0.05);
    for (const y of [0.3, 1.55]) for (const [a, b] of [[z0 + 0.16, zm - 0.09], [zm + 0.09, z1 - 0.16]]) po(y - 0.3, y, a, b, x1 - 0.02);
    for (const [a, b] of [[z0 + 0.16, zm - 0.09], [zm + 0.09, z1 - 0.16]]) B.stone(0.04, 2.3, b - a, R.escura, X0 + 0.02, 1.45, (a + b) / 2);
    rects.push([X0, z0 - 0.05, x1 + 0.05, z1 + 0.05]);
    for (const [y, a, b, cor, sobra] of [[0.3, z0 + 0.16, zm - 0.09, COR.la2, 0.55], [0.3, zm + 0.09, z1 - 0.16, COR.ocre, 0.25], [1.55, z0 + 0.16, zm - 0.09, COR.la, 0.3], [1.55, zm + 0.09, z1 - 0.16, COR.tinta, 0.8]]) {
      const L = b - a;
      const q = L * (1 - sobra * 0.6);
      C_(cx(0.54, 0.13, L - 0.04, X0 + 0.31, y + 0.065, (a + b) / 2), COR.papel, 0.6); // (o colchão)
      C_(dobrada(0.36, 0.17, 0.34).translate(X0 + 0.32, y + 0.12, b - 0.22), COR.osso, 0.85);
      // (a manta: jogada, ainda com o monte de quem se levantou, e a ponta caída para fora)
      const g = new THREE.PlaneGeometry(1, 1, 7, 9);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [u, v] = [p.getX(i) + 0.5, p.getY(i) + 0.5];
        const cai = Math.max(0, u - 0.82) / 0.18;
        const monte = 0.13 * Math.exp(-((v - 0.62) ** 2) / 0.03) * Math.sin(Math.min(1, u / 0.82) * Math.PI);
        p.setXYZ(i, X0 + 0.05 + Math.min(u, 0.82) * 0.69 + 0.012 * cai, y + 0.15 + monte + 0.02 * Math.sin(v * 19 + u * 3) - cai * (0.2 + 0.05 * Math.sin(v * 7)), a + 0.04 + v * q);
      }
      g.computeVertexNormals();
      C_(g, cor, 1.05);
    }
  }

  // ── OS CASACOS ── nas costas do biombo, para o lado de dentro
  {
    const x = M.biombo.x + 0.4;
    M_(cx(0.05, 0.1, 2.5, x + 0.025, 1.95, (M.biombo.z0 + M.biombo.z1) / 2));
    for (const [dz, w, h, cor] of [[-1.0, 0.44, 1.0, COR.couro], [-0.42, 0.36, 0.78, COR.la2], [0.62, 0.46, 1.08, COR.tinta], [1.08, 0.3, 0.62, COR.ocre]]) {
      const z = (M.biombo.z0 + M.biombo.z1) / 2 + dz;
      M_(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 5).rotateZ(-Math.PI / 2 + 0.35).translate(x + 0.1, 1.97, z));
      pendura(x + 0.11, 1.96, z, w, h, cor, 'z');
    }
  }

  // ── A PORTA ── duas colunas gastas e uma verga em cima da frase: é o maior vão da sala, e o chão dela é o mais pisado
  {
    const zp = M.porta;
    for (const s of [-1, 1]) {
      const z = zp + s * 2.12;
      B.add(new THREE.Mesh(torno([[0.4, 0], [0.4, 0.16], [0.33, 0.24], [0.29, 0.5], [0.25, 1.9], [0.27, 3.6], [0.32, 3.86], [0.42, 3.98], [0.42, 4.18], [0.001, 4.18]], 12).translate(X0 + 0.22, 0, z), R.clara));
      boxes.push({ min: V(X0, 0, z - 0.3), max: V(X0 + 0.54, 3.7, z + 0.3) }, { min: V(X0, 0, z - 0.4), max: V(X0 + 0.62, 0.22, z + 0.4) }, { min: V(X0, 3.7, z - 0.42), max: V(X0 + 0.64, 4.18, z + 0.42) });
      rects.push([X0, z - 0.38, X0 + 0.6, z + 0.38]);
    }
    B.stone(0.62, 0.42, 5.2, R.clara, X0 + 0.31, 4.39, zp);
    boxes.push({ min: V(X0, 4.18, zp - 2.6), max: V(X0 + 0.62, 4.6, zp + 2.6) });
    B.stone(0.72, 0.12, 5.4, R.clara, X0 + 0.36, 4.66, zp);
    boxes.push({ min: V(X0, 4.6, zp - 2.7), max: V(X0 + 0.72, 4.72, zp + 2.7) });
  }
  // o muro baixo do canto: a capa
  {
    const [a, z0, b, z1] = M.muro;
    B.stone(b - a + 0.06, 0.09, z1 - z0 + 0.12, R.clara, (a + b) / 2 - 0.03, 0.95, (z0 + z1) / 2);
    boxes.push({ min: V(a - 0.06, 0.9, z0 - 0.06), max: V(b, 1.0, z1 + 0.06) });
  }

  // ── O LUSTRE ── em cima da mesa: é a luz de quem está em casa
  const lustre = lustreDeFerro(kit, tx, 3.15, tz, M.H, 4, 30);

  // ── A LAREIRA ── no leste, de frente para quem chega: a base alta, a boca, a prateleira de madeira e o peito que sobe até o teto
  const fogo = { x: 8.5, y: 0.62, z: -2.9 }; // (numa grelha alta: da entrada, vê-se por cima do biombo)
  {
    const [z0, z1, xf] = [-4.55, -1.25, 8.02];
    const zm = (z0 + z1) / 2;
    const po = (xa: number, xb: number, ya: number, yb: number, a: number, b: number, mat: THREE.Material, anda = false) => {
      B.stone(xb - xa, yb - ya, b - a, mat, (xa + xb) / 2, (ya + yb) / 2, (a + b) / 2);
      boxes.push({ min: V(xa, ya, a), max: V(xb, yb, b) });
      if (anda) rects.push([xa, a, xb, b, yb]);
    };
    po(7.5, X1, 0, 0.4, z0 - 0.12, z1 + 0.12, R.clara, true); // (a base, onde se senta)
    for (const [a, b] of [[z0, z0 + 0.62], [z1 - 0.62, z1]]) po(xf, X1, 0.4, 1.78, a, b, R.clara, true);
    rects.push([xf, z0, X1, z1, 9]);
    // a verga em arco, de três aduelas
    for (const [a, b, y] of [[z0 + 0.62, zm - 0.36, 1.56], [zm - 0.36, zm + 0.36, 1.62], [zm + 0.36, z1 - 0.62, 1.56]]) po(xf, X1, y, 1.78, a, b, R.clara);
    B.stone(0.06, 1.4, 2.3, FULIGEM, X1 - 0.03, 1.0, zm);
    for (const [a, s] of [[z0 + 0.62, 1], [z1 - 0.62, -1]]) B.stone(X1 - xf - 0.12, 1.2, 0.04, FULIGEM, (xf + X1) / 2 + 0.06, 1.0, a + s * 0.02);
    B.stone(X1 - xf - 0.06, 0.03, 2.0, FULIGEM, (xf + X1) / 2 + 0.03, 0.415, zm);
    // a prateleira: uma viga só, e o que se deixa nela
    M_(cx(0.42 + X1 - xf - 0.2, 0.14, z1 - z0 + 0.5, (xf - 0.24 + X1) / 2, 1.85, zm));
    boxes.push({ min: V(xf - 0.26, 1.78, z0 - 0.25), max: V(X1, 1.92, z1 + 0.25) });
    for (const [dz, q, h] of [[-1.5, 0, 0.34], [-1.12, 1, 0], [-0.66, 2, 0.24], [0.72, 0, 0.27], [1.1, 1, 0], [1.52, 2, 0.3]]) {
      const [x, z] = [xf - 0.06, zm + dz];
      if (q === 0) C_(jarro(h * 0.42, h).translate(x, 1.92, z), COR.barro);
      else if (q === 1) for (let i = 0; i < 3; i++) C_(tigela(0.13, 0.08).translate(x, 1.92 + i * 0.055, z), i % 2 ? COR.barro2 : COR.osso, 0.9);
      else C_(new THREE.CylinderGeometry(0.075, 0.085, h, 9).translate(x, 1.92 + h / 2, z), COR.couro);
    }
    // o peito: estreita até o teto
    const [N, yt] = [7, M.H + 0.1];
    const g = new THREE.BoxGeometry(1, 1, 1, 1, N, 1);
    const p = g.attributes.position;
    const meia = (v: number) => 0.78 + 0.86 * Math.pow(1 - v, 2.2);
    const frente = (v: number) => 8.42 - 0.36 * Math.pow(1 - v, 2);
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) + 0.5;
      p.setXYZ(i, p.getX(i) > 0 ? X1 + 0.05 : frente(v), 1.92 + v * (yt - 1.92), zm + Math.sign(p.getZ(i)) * meia(v));
    }
    g.computeVertexNormals();
    B.add(new THREE.Mesh(g, R.rocha));
    for (let i = 0; i < 9; i++) boxes.push({ min: V(frente(i / 9), 1.92 + (i / 9) * (yt - 1.92), zm - meia(i / 9)), max: V(X1, 1.92 + ((i + 1) / 9) * (yt - 1.92), zm + meia(i / 9)) });
    // as panelas e a concha, penduradas na viga; a panela no gancho, em cima do fogo
    if (!baixa) for (const [dz, q] of [[-1.42, 0.13], [1.44, 0.11]]) {
      C_(new THREE.CylinderGeometry(q, q * 0.92, 0.05, 10).rotateZ(Math.PI / 2).translate(xf - 0.05, 1.36, zm + dz), COR.barro2, 1.2);
      C_(cx(0.02, 0.26, 0.03, xf - 0.05, 1.62, zm + dz), COR.couro);
    }
    C_(torno([[0.001, 0], [0.16, 0.02], [0.24, 0.13], [0.23, 0.26], [0.26, 0.29], [0.2, 0.28], [0.001, 0.2]], 10).translate(fogo.x - 0.05, 1.02, fogo.z + 0.42), COR.breu, 1.6);
    C_(cx(0.025, 0.34, 0.025, fogo.x - 0.05, 1.42, fogo.z + 0.42), COR.breu, 1.6);
    for (const dz of [-0.42, 0.42]) { C_(cx(0.5, 0.05, 0.05, fogo.x, 0.6, fogo.z + dz), COR.breu, 2); for (const dx of [-0.2, 0.2]) C_(cx(0.05, 0.2, 0.05, fogo.x + dx, 0.5, fogo.z + dz), COR.breu, 2); }
    // a lenha no fogo, e a pilha dela ao lado
    for (const [a, l, i, dy] of [[0.15, 1.05, 0.04, 0.09], [-0.25, 0.95, -0.05, 0.12], [0.5, 0.8, 0.22, 0.2]]) C_(new THREE.CylinderGeometry(0.075, 0.085, l, 7).rotateX(Math.PI / 2 + i).rotateY(a).translate(fogo.x + a * 0.2, fogo.y + dy, fogo.z), COR.couro2, 0.6);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4 - (j >> 1); i++) {
        const [z, y, q] = [-0.98 + i * 0.235 + (j % 2) * 0.115, 0.115 + j * 0.2, 0.1 + r() * 0.02];
        const l = 0.62 + r() * 0.1;
        M_(new THREE.CylinderGeometry(q, q, l, 7).rotateZ(Math.PI / 2).rotateX(r() * 3).translate(X1 - 0.36, y, z));
        C_(new THREE.CircleGeometry(q * 0.93, 7).rotateY(-Math.PI / 2).translate(X1 - 0.37 - l / 2, y, z), COR.ocre, 1.15);
      }
    caixa(X1 - 0.75, 0, -1.1, X1, 0.85, 0);
  }
  const brasa = new THREE.MeshBasicMaterial({ color: 0xc8481c });
  {
    const g = mergeGeometries(Array.from({ length: 16 }, () => new THREE.DodecahedronGeometry(0.04 + r() * 0.035).translate(fogo.x + (r() - 0.5) * 0.5, fogo.y + 0.05 + r() * 0.05, fogo.z + (r() - 0.5) * 1.05)))!;
    const q = new THREE.Mesh(g, brasa);
    q.userData.noCollide = q.userData.noPlan = q.userData.noShadow = true;
    kit.group.add(q);
  }
  const chama = (x: number, y: number, z: number, w: number, fase: number) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    sp.center.set(0.5, 0);
    sp.scale.set(w, (w * FLAME_H) / FLAME_W, 1);
    sp.position.set(x, y, z);
    sp.userData.noCollide = sp.userData.noPlan = true;
    kit.group.add(sp);
    return { sp, w, fase };
  };
  const chamas = [chama(fogo.x, fogo.y + 0.1, fogo.z - 0.02, 0.68, 0), chama(fogo.x + 0.12, fogo.y + 0.08, fogo.z - 0.36, 0.46, 2), chama(fogo.x + 0.1, fogo.y + 0.08, fogo.z + 0.34, 0.42, 4)];
  const brilho = kit.flameGlow(fogo.x - 0.2, fogo.y + 0.5, fogo.z, 2.8);
  const FORCA = 95;
  const luz = kit.light(7.75, 1.15, fogo.z, 0xffb47c, FORCA);
  luz.shadow = true;
  luz.ouve = 0.6;
  luz.range = 13;

  // ── AS LUZES DE CASA ── uma lamparina de barro, com a chama do tamanho de um dedo. O que a segura muda de lugar para lugar
  const lamparina = (x: number, y: number, z: number) => {
    C_(torno([[0.001, 0], [0.07, 0], [0.11, 0.05], [0.1, 0.085], [0.05, 0.07], [0.001, 0.06]], 9).translate(x, y - 0.12, z), COR.barro);
    chamas.push(chama(x, y - 0.06, z, 0.13, chamas.length * 1.7));
    if (!baixa) kit.flameGlow(x, y + 0.04, z, 0.8).material.opacity = 0.16;
  };
  for (const [x, y, z] of LAMPADAS.slice(1)) lamparina(x, y, z);
  {
    // a da parede (o lugar 2) e a das camas: um braço de ferro
    for (const i of [2, 6]) {
      const [x, y, z] = LAMPADAS[i];
      const p = i === 2 ? X1 : X0 + 0.62;
      C_(cx(Math.abs(x - p) + 0.12, 0.03, 0.03, (x + p) / 2, y - 0.14, z), COR.breu, 2);
      C_(new THREE.TorusGeometry(0.1, 0.014, 4, 9, 3.1).translate(0, 0, 0).rotateY(0).translate((x + p) / 2, y - 0.24, z), COR.breu, 2);
      C_(cx(0.03, 0.34, 0.07, p + (i === 2 ? -0.015 : 0.015), y - 0.2, z), COR.breu, 2);
    }
    // o pé de ferro (o lugar 4)
    const [x, y, z] = LAMPADAS[4];
    C_(new THREE.CylinderGeometry(0.018, 0.022, y - 0.14, 6).translate(x, (y - 0.14) / 2, z), COR.breu, 2);
    for (let i = 0; i < 3; i++) C_(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 5).rotateX(1.0).rotateY((i * Math.PI * 2) / 3).translate(x + Math.sin((i * Math.PI * 2) / 3) * 0.14, 0.1, z + Math.cos((i * Math.PI * 2) / 3) * 0.14), COR.breu, 2);
    caixa(x - 0.12, 0, z - 0.12, x + 0.12, y, z + 0.12);
  }

  // ── AS COISAS DO CHÃO ── baixas, fora dos caminhos e das faixas
  const solta = (g: THREE.BufferGeometry, k: number, a: number, x: number, z: number, cor: number, tom = 1) => C_(g.scale(k, k, k).rotateY(a).translate(x, 0, z), cor, tom);
  {
    // o cavalo de rodas, e os três cubos que ele ia puxando
    const [x, z, a, k] = [-2.45, -12.15, 0.7, 1.25];
    for (const [g, c] of [
      [cx(0.44, 0.03, 0.17, 0, 0.09, 0), COR.couro],
      [cx(0.3, 0.13, 0.12, 0, 0.3, 0), COR.ocre],
      [cx(0.1, 0.22, 0.09, 0, 0, 0).rotateZ(-0.5).translate(0.17, 0.42, 0), COR.ocre],
      [cx(0.17, 0.085, 0.085, 0, 0, 0).rotateZ(-0.35).translate(0.25, 0.52, 0), COR.ocre],
      [cx(0.04, 0.2, 0.03, 0, 0, 0).rotateZ(-0.5).translate(0.115, 0.46, 0), COR.osso],
      [cx(0.03, 0.17, 0.05, 0, 0, 0).rotateZ(-0.4).translate(-0.18, 0.29, 0), COR.osso],
      ...[[-0.11, -0.045], [-0.11, 0.045], [0.11, -0.045], [0.11, 0.045]].map(([u, v]) => [cx(0.045, 0.16, 0.04, u, 0.18, v), COR.ocre] as [THREE.BufferGeometry, number]),
      ...[[-0.15, -0.1], [-0.15, 0.1], [0.15, -0.1], [0.15, 0.1]].map(([u, v]) => [new THREE.CylinderGeometry(0.065, 0.065, 0.03, 9).rotateX(Math.PI / 2).translate(u, 0.065, v), COR.barro] as [THREE.BufferGeometry, number]),
    ] as [THREE.BufferGeometry, number][]) solta(g, k, a, x, z, c, 1.1);
    caixa(x - 0.26, 0, z - 0.26, x + 0.26, 0.66, z + 0.26);
    if (!baixa) for (const [dx, dz, q, c, b] of [[0.62, 0.42, 0.14, COR.la2, 0.4], [0.82, 0.3, 0.14, COR.barro, 1.1], [0.72, 0.36, 0.13, COR.la, 0.2]]) {
      const y = c === COR.la ? 0.14 : 0;
      C_(cx(q, q, q, 0, q / 2, 0).rotateY(b).translate(x + dx, y, z + dz), c);
    }
  }
  {
    // o cesto, com o gato de pano dormindo em cima da roupa
    const [x, z] = GATO;
    const k = 0.84;
    C_(torno([[0.001, 0.01], [0.3, 0.01], [0.38, 0.27], [0.36, 0.31], [0.31, 0.25], [0.001, 0.2]], 12).scale(k, k, k).translate(x, 0, z), COR.ocre, 0.9);
    C_(new THREE.SphereGeometry(0.27, 10, 5).scale(1.05, 0.42, 0.95).scale(k, k, k).translate(x, 0.27 * k, z), COR.la2);
    const gato = (g: THREE.BufferGeometry, c: number) => C_(g.scale(k, k, k).rotateY(0.6).translate(x, 0.36 * k, z), c, 1.1);
    gato(new THREE.SphereGeometry(0.16, 9, 6).scale(1.25, 0.72, 0.95).translate(-0.03, 0.05, 0), COR.osso);
    gato(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 0.92, 1).translate(0.18, 0.09, 0.05), COR.osso);
    for (const q of [-0.05, 0.05]) gato(new THREE.ConeGeometry(0.036, 0.085, 4).translate(0.18, 0.2, 0.05 + q), COR.la2);
    gato(new THREE.TorusGeometry(0.17, 0.034, 5, 9, 2.6).rotateX(Math.PI / 2).rotateY(1.2).translate(0, 0.03, 0.02), COR.la2);
    gato(new THREE.SphereGeometry(0.085, 7, 5).scale(1.2, 0.5, 1).translate(-0.08, 0.15, 0.02), COR.ocre);
    caixa(x - 0.24, 0, z - 0.24, x + 0.24, 0.42, z + 0.24);
  }
  {
    // o berço, perto das camas
    const [x, z] = [-7.45, -9.25];
    for (const s of [-1, 1]) {
      M_(new THREE.TorusGeometry(0.42, 0.03, 5, 12, 1.7).rotateZ(-Math.PI / 2 - 0.85).translate(x, 0.45, z + s * 0.42));
      M_(cx(0.56, 0.5, 0.05, x, 0.42, z + s * 0.5));
      M_(cx(0.05, 0.3, 1.0, x + s * 0.27, 0.38, z));
    }
    M_(cx(0.5, 0.05, 1.0, x, 0.24, z));
    M_(cx(0.56, 0.22, 0.05, x, 0.76, z - 0.5));
    C_(dobrada(0.44, 0.2, 0.62).translate(x, 0.27, z + 0.14), COR.la);
    C_(dobrada(0.4, 0.13, 0.24).translate(x, 0.29, z - 0.32), COR.osso);
    caixa(x - 0.32, 0, z - 0.54, x + 0.32, 0.86, z + 0.54);
  }
  {
    // na parede do sul: o barril, o saco e a vassoura
    const [x, z] = [1.35, -0.42];
    M_(torno([[0.001, 0], [0.27, 0], [0.33, 0.28], [0.34, 0.45], [0.33, 0.62], [0.28, 0.88], [0.25, 0.88], [0.24, 0.82], [0.001, 0.82]], 12).translate(x, 0, z));
    for (const y of [0.17, 0.7]) C_(new THREE.CylinderGeometry(0.318, 0.312, 0.05, 12, 1, true).translate(x, y, z), COR.breu, 2);
    caixa(x - 0.33, 0, z - 0.33, x + 0.33, 0.88, z + 0.33);
    C_(torno([[0.001, 0], [0.26, 0.01], [0.31, 0.16], [0.27, 0.42], [0.13, 0.55], [0.17, 0.64], [0.001, 0.58]], 10).scale(1, 1, 0.85).translate(x - 0.72, 0, z + 0.06), COR.papel, 0.8);
    caixa(x - 1.0, 0, z - 0.2, x - 0.45, 0.6, z + 0.32);
  }

  // ── AS PAREDES ──
  {
    // o varal, de um arco ao outro, na parede do oeste
    const [x, z0, z1, y] = [X0 + 0.42, -5.62, -9.94, 3.7];
    const yy = (z: number) => y - 0.2 * (1 - (((z - (z0 + z1) / 2) * 2) / (z1 - z0)) ** 2);
    const N = 8;
    for (let i = 0; i < N; i++) {
      const [a, b] = [z0 + ((z1 - z0) * i) / N, z0 + ((z1 - z0) * (i + 1)) / N];
      const L = Math.hypot(b - a, yy(b) - yy(a));
      C_(new THREE.BoxGeometry(0.025, 0.025, L + 0.02).rotateX(-Math.atan2(yy(b) - yy(a), b - a)).translate(x, (yy(a) + yy(b)) / 2, (a + b) / 2), COR.papel);
    }
    const pano = (z: number, pts: [number, number][], cor: number) => {
      // (o corte, de frente: x = de lado, y = para baixo; depois as pregas)
      const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, -b)));
      const g = new THREE.ShapeGeometry(sh);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, x + 0.03 + 0.05 * Math.sin(p.getX(i) * 9 + z) * -p.getY(i), yy(z) + p.getY(i), z + p.getX(i));
      g.computeVertexNormals();
      C_(g, cor, 1.1);
    };
    pano(-6.35, [[-0.5, 0], [0.5, 0], [0.5, 1.3], [0.2, 1.36], [-0.12, 1.3], [-0.5, 1.38]], COR.osso);
    pano(-7.4, [[-0.2, 0], [0.2, 0], [0.52, 0.24], [0.42, 0.44], [0.25, 0.34], [0.27, 0.96], [-0.27, 0.92], [-0.25, 0.34], [-0.42, 0.44], [-0.52, 0.24]], COR.la);
    pano(-8.18, [[-0.09, 0], [0.09, 0], [0.09, 0.3], [0.2, 0.42], [0.14, 0.5], [-0.09, 0.4]], COR.ocre);
    pano(-8.5, [[-0.12, 0], [0.12, 0], [0.3, 0.16], [0.24, 0.28], [0.15, 0.22], [0.17, 0.56], [-0.17, 0.56], [-0.15, 0.22], [-0.24, 0.28], [-0.3, 0.16]], COR.la2);
    pano(-9.3, [[-0.38, 0], [0.38, 0], [0.4, 0.98], [0, 1.04], [-0.4, 0.96]], COR.ocre);
  }
  // os dois panos de parede: listras largas e barrado (nada que lembre escrita)
  {
    const c = document.createElement('canvas');
    [c.width, c.height] = [56, 80];
    const g = c.getContext('2d')!;
    const faixas: [number, string][] = [[6, '#5c4458'], [3, '#a08a78'], [12, '#7a5340'], [3, '#4a4160'], [4, '#a08a78'], [18, '#4a4160'], [3, '#a08a78'], [12, '#84583f'], [4, '#4a4160'], [9, '#6a4c40']];
    let y = 0;
    for (const [h, cor] of faixas) {
      for (let j = 0; j < h; j++, y++) for (let x = 0; x < 56; x++) {
        g.fillStyle = h >= 12 && Math.floor(x / 7) % 2 && j > 2 && j < h - 3 ? '#97765c' : cor;
        g.fillRect(x, y, 1, 1);
        g.fillStyle = (x + y) % 2 ? 'rgba(10,8,14,0.22)' : 'rgba(220,206,216,0.05)';
        g.fillRect(x, y, 1, 1);
      }
    }
    for (let x = 0; x < 56; x += 3) { g.fillStyle = '#a08a78'; g.fillRect(x, 74, 1, 6); g.clearRect(x + 1, 74, 2, 6); }
    const tx3 = new THREE.CanvasTexture(c);
    tx3.magFilter = tx3.minFilter = THREE.NearestFilter;
    tx3.generateMipmaps = false;
    tx3.colorSpace = THREE.SRGBColorSpace;
    const gs = [[2.05, 2.9, 3.0, 2.2], [1.9, 2.6, 2.9, 1.9]].map(([w, h], i) => {
      const q = new THREE.PlaneGeometry(w, h, 12, 4);
      const p = q.attributes.position;
      for (let k = 0; k < p.count; k++) p.setZ(k, 0.05 + 0.03 * Math.sin(p.getX(k) * 6.5) * (0.5 - p.getY(k) / h));
      q.computeVertexNormals();
      if (i) return q.rotateY(-Math.PI / 2).translate(X1 - 0.02, 2.55, -10.12);
      return q.translate(3.15, 2.95, Z0 + 0.02);
    });
    const q = new THREE.Mesh(mergeGeometries(gs)!, naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx3, color: new THREE.Color(1.7, 1.65, 1.7), alphaTest: 0.5, side: THREE.DoubleSide })), U));
    q.userData.noCollide = q.userData.noPlan = true;
    q.receiveShadow = true;
    kit.group.add(q);
    M_(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 7).rotateZ(Math.PI / 2).translate(3.15, 4.42, Z0 + 0.07));
    M_(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 7).rotateX(Math.PI / 2).translate(X1 - 0.07, 3.87, -10.12));
  }
  // na parede do sul: uma prateleira comprida, com o que se guarda, e as réstias penduradas embaixo
  {
    const [x0, x1, y] = [-2.2, 1.7, 1.98];
    M_(cx(x1 - x0, 0.06, 0.32, (x0 + x1) / 2, y, Z1 - 0.16));
    for (const x of [x0 + 0.3, (x0 + x1) / 2, x1 - 0.3]) M_(cx(0.08, 0.28, 0.24, x, y - 0.16, Z1 - 0.12));
    caixa(x0, y - 0.3, Z1 - 0.32, x1, y + 0.05, Z1, false);
    rects.push([x0, Z1 - 0.32, x1, Z1]);
    for (const [d, q, h] of [[0.3, 0, 0.42], [0.78, 1, 0.3], [1.3, 2, 0.24], [1.95, 0, 0.34], [2.45, 1, 0.36], [3.0, 2, 0.2], [3.5, 0, 0.46]]) {
      const g = q === 0 ? jarro(h * 0.4, h) : q === 1 ? new THREE.CylinderGeometry(0.13, 0.15, h, 10).translate(0, h / 2, 0) : cx(0.4, h, 0.24, 0, h / 2, 0);
      C_(g.translate(x0 + d, y + 0.03, Z1 - 0.17), [COR.barro, COR.la2, COR.couro][q]);
    }
    if (!baixa) for (const d of [0.95, 1.4, 2.7]) for (let i = 0; i < 5; i++) C_(new THREE.IcosahedronGeometry(0.055, 0).translate(x0 + d + (i % 2 ? 0.035 : -0.035), y - 0.14 - i * 0.085, Z1 - 0.2), i % 2 ? COR.ocre : COR.osso);
  }
  // os riscos de altura, na quina das camas: talhados a faca, cada ano um pouco acima
  for (const [y, w, s] of [[0.62, 0.1, 0], [0.74, 0.13, 1], [0.83, 0.09, 0], [0.95, 0.12, 1], [1.02, 0.08, 0], [1.13, 0.13, 1], [1.24, 0.1, 0]]) C_(cx(0.012, 0.022, w, X0 + 0.625, y, -10.78 + (s ? 0.02 : -0.02)), COR.breu, 0.8);

  // ── A GUARDA DO PATAMAR ── a beira comida por quem se apoiou, um xale largado em cima e a caneca que alguém esqueceu
  {
    const { x0, x1, y, z } = M.guarda;
    const g = new THREE.BoxGeometry(x1 - x0, 0.6, 0.16, 26, 3, 2).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
      const come = 0.012 + 0.03 * Math.exp(-(((a - 0.35) / 0.3) ** 2)) + 0.014 * (1 + Math.sin(a * 9 + c * 11));
      if (b > 0.29) p.setXYZ(i, a, b - come, c * (0.82 + 0.1 * Math.sin(a * 13)));
    }
    g.computeVertexNormals();
    B.add(new THREE.Mesh(g.translate((x0 + x1) / 2, y + 0.3, z), R.rocha));
    // o xale: cai dos dois lados
    const xale = new THREE.PlaneGeometry(1, 1, 7, 12);
    const q = xale.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const [u, v] = [q.getX(i), q.getY(i)];
      const s = v * 0.98 + 0.12; // (ao longo do pano; 0 = em cima da guarda)
      const cima = Math.min(1, Math.max(-1, s / 0.1));
      q.setXYZ(i, x0 + 1.12 + u * 0.62 + 0.03 * Math.sin(v * 7), y + 0.615 - Math.max(0, Math.abs(s) - 0.09), z + cima * 0.105 + 0.018 * Math.sin(u * 17) * Math.min(1, Math.abs(s) * 3) * Math.sign(s || 1));
    }
    xale.computeVertexNormals();
    C_(xale, COR.la2, 1, (x) => (Math.abs(((x - x0) * 9) % 2) < 0.55 ? COR.osso : null));
    C_(new THREE.LatheGeometry([[0.001, 0], [0.05, 0], [0.055, 0.1], [0.045, 0.1], [0.04, 0.02], [0.001, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 9).translate(x1 - 0.22, y + 0.575, z), COR.barro);
    boxes.push({ min: V(x1 - 0.28, y + 0.57, z - 0.06), max: V(x1 - 0.16, y + 0.68, z + 0.06) }, { min: V(-8.82, y + 0.6, z - 0.1), max: V(-8.62, y + 0.85, z + 0.1) });
  }

  // ── junta tudo ──
  for (const [gs, m] of [[mad, MADEIRA], [coi, COISAS]] as const) {
    const q = new THREE.Mesh(mergeGeometries(gs)!, m);
    q.castShadow = q.receiveShadow = true;
    q.userData.noCollide = q.userData.noPlan = true; // (as caixas acima seguram o jogador e o dado)
    kit.group.add(q);
  }
  return {
    anda(t: number) {
      lustre.anda(t);
      const k = 1 + 0.06 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 11.7 + 1) + 0.03 * Math.sin(t * 19);
      luz.intensity = FORCA * k;
      brilho.material.opacity = 0.32 * k * fxDim.value;
      brasa.color.setRGB(0.58 + 0.1 * Math.sin(t * 2.1), 0.07, 0.015).multiplyScalar(0.5 + 0.5 * fxDim.value);
      for (const c of chamas) {
        c.sp.material.map = kit.frame(t * 9 + c.fase, true);
        c.sp.scale.y = ((c.w * FLAME_H) / FLAME_W) * (0.94 + 0.09 * Math.sin(t * (6 + (c.fase % 3)) + c.fase));
      }
    },
  };
}
