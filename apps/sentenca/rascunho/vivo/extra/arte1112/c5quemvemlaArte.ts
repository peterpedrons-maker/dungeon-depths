// A ARTE DE «CASA CHEIA» (cap. 5, s11; docs/cap5/arte.md). O puzzle, a gente, os caminhos e o bloco SALA ficam em c5quemvemla.ts; aqui, só o que se vê.
//  · O LUGAR: um salão de morar. Três arcos de pedra partem o teto em quatro tramos; numa ponta a mesa posta, na outra a porta por onde todos saem.
//  · CINCO LUGARES, cinco coisas de casa: quem lê (a estante), quem põe a mesa, quem se calça (a sapateira), quem tece (o tear), quem dobra as mantas (a arca).
//    Os móveis ficam fora dos trinta caminhos que a gente pode fazer (tools/verify_c5_quemvemla.mjs mede).
//  · O CHÃO: pedra bruta, miúda e fosca, e as faixas polidas, que são a única coisa lisa dele.
//  · AS PEDRAS DOS LUGARES: escuras e chatas, de ombro redondo, com o nome num disco à parte. A chama do «já se leu» nasce do alto do disco.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import { chainGeometry, type Batch } from '../peso';
import { FLAME_H, FLAME_W } from '../textures';
import { materia, type Materia } from '../materia';
import type { Box, Rect } from '../types';
import type { Telas5 } from './c5arte';
import { segura } from './c5bemenceradoArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Caixa = { X0: number; X1: number; Z0: number; Z1: number };
type Pt3 = readonly [number, number, number];

// ══ O CHÃO ══ calçada de pedra bruta, em fiadas tortas: nenhuma peça passa de 60 cm, nenhuma brilha. As faixas polidas vêm por cima (`chao5`)
export const pintaCasa = (C: Caixa) => ({ g, px, pz, m, r }: Telas5) => {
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
export function pedraDoLugar(B: Batch, mat: THREE.Material, x: number, z: number, nz: number, larg: number) {
  const b = 0.025;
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
  B.add(new THREE.Mesh(g.translate(x, 0, z), mat));
  const [a, c] = nz ? [larg + 0.12, 0.42] : [0.42, larg + 0.12];
  B.stone(a, 0.1, c, mat, x, 0.05, z); // (o pé)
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
const cx = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const torno = (p: number[][], n = 9) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
const tigela = (r: number, h: number) => torno([[0.001, 0], [r * 0.45, 0], [r * 0.9, h * 0.55], [r, h], [r * 0.88, h * 0.98], [r * 0.7, h * 0.5], [0.001, h * 0.25]]);
const jarro = (r: number, h: number) => torno([[0.001, 0], [r * 0.7, 0], [r, h * 0.35], [r * 0.85, h * 0.62], [r * 0.45, h * 0.8], [r * 0.55, h], [r * 0.4, h * 0.97], [0.001, h * 0.7]]);
// uma manta dobrada: três voltas de pano, com a dobra redonda para a frente
export const dobrada = (w: number, h: number, d: number) => {
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1).rotateZ(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * w, Math.sign(p.getY(i)) * Math.min(0.5, Math.abs(p.getY(i)) * 1.35) * h + h / 2, p.getZ(i) * d);
  g.computeVertexNormals();
  return g;
};
const COR = { barro: 0x9a6a4c, barro2: 0x7a5544, osso: 0xb4aba6, la: 0x9c94b2, la2: 0x6b6486, ocre: 0x84685a, couro: 0x5e4234, couro2: 0x45322c, tinta: 0x46415c, papel: 0xa89f98, breu: 0x14111c };

export interface MedidasCasa {
  caixa: Caixa;
  H: number;
  bancos: Pt3[]; // onde se senta quem está sentado: x, altura, z
  biombo: { x: number; z0: number; z1: number; h: number };
  muro: number[];
  porta: number; // o z da porta
}
export function arteCasaCheia(kit: Kit, B: Batch, M: MedidasCasa, R: { rocha: THREE.Material; clara: THREE.Material; escura: THREE.Material }, boxes: Box[], rects: Rect[]) {
  const { X0, X1, Z0, Z1 } = M.caixa;
  const MADEIRA = noEscuro(new THREE.MeshLambertMaterial({ color: 0x664638, emissive: 0x0c0807 }));
  const COISAS = noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x07060b }), 'claro');
  const mad: THREE.BufferGeometry[] = [];
  const coi: THREE.BufferGeometry[] = [];
  const limpa = (g: THREE.BufferGeometry, fica: string[]) => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!fica.includes(k)) q.deleteAttribute(k);
    return q;
  };
  const M_ = (g: THREE.BufferGeometry) => void mad.push(limpa(g, ['position', 'normal', 'uv']));
  const c0 = new THREE.Color();
  const C_ = (g: THREE.BufferGeometry, cor: number, k = 1) => {
    const q = limpa(g, ['position', 'normal']);
    c0.set(cor).multiplyScalar(k * 1.45);
    q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => [c0.r, c0.g, c0.b]).flat(), 3));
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
  const [tx, tz] = [5.1, -2.55];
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
    const [z0, z1, h, x] = [-14.5, -11.7, 2.55, X1 - 0.36];
    B.stone(0.12, h, z1 - z0, R.escura, X1 - 0.06, h / 2, (z0 + z1) / 2);
    for (const z of [z0 + 0.08, (z0 + z1) / 2, z1 - 0.08]) B.stone(0.36, h, 0.16, R.clara, X1 - 0.18, h / 2, z);
    B.stone(0.44, 0.13, z1 - z0 + 0.12, R.clara, X1 - 0.22, h + 0.06, (z0 + z1) / 2);
    const pr = [0.12, 0.75, 1.35, 1.95];
    for (const y of pr) B.stone(0.33, 0.07, z1 - z0 - 0.02, R.clara, X1 - 0.165, y, (z0 + z1) / 2);
    caixa(x, 0, z0 - 0.02, X1, h + 0.13, z1 + 0.02);
    const cores = [COR.couro, COR.tinta, COR.ocre, COR.couro2, COR.la2, COR.barro2, COR.papel];
    for (const y of pr)
      for (const [a, b] of [[z0 + 0.18, (z0 + z1) / 2 - 0.1], [(z0 + z1) / 2 + 0.1, z1 - 0.18]]) {
        let z = a;
        const cheio = b - (r() < 0.45 ? 0.35 + r() * 0.4 : 0.02);
        while (z < cheio - 0.05) {
          const [w, hb] = [0.05 + r() * 0.055, 0.3 + r() * 0.16];
          C_(cx(0.2 + r() * 0.05, hb, w - 0.008, X1 - 0.17, y + 0.035 + hb / 2, z + w / 2), cores[Math.floor(r() * 7)], 0.7 + r() * 0.5);
          z += w;
        }
        // (onde faltam livros, os que sobraram estão deitados)
        if (b - cheio > 0.3) for (let i = 0; i < 2 + (r() < 0.5 ? 1 : 0); i++) C_(cx(0.24, 0.06, 0.28, X1 - 0.17, y + 0.065 + i * 0.062, b - 0.17), cores[Math.floor(r() * 7)], 0.9);
      }
  }
  // (o monte ao pé de quem lê: o que já leu)
  for (const [i, a] of [0.2, -0.15, 0.35, 0].entries()) C_(new THREE.BoxGeometry(0.2, 0.055, 0.26).rotateY(a).translate(7.3, 0.03 + i * 0.057, -12.12), [COR.couro, COR.tinta, COR.papel, COR.ocre][i]);

  // ── A SAPATEIRA ── (o lugar 3, quem se calça) na parede do norte
  const pe = (x: number, y: number, z: number, a: number, cor: number, cano: number) => {
    const g = mergeGeometries([cx(0.1, 0.075, 0.26, 0, 0.038, 0.03), cx(0.095, 0.075 + cano, 0.12, 0, 0.04 + cano / 2, -0.045)].map((q) => q.toNonIndexed()))!;
    C_(g.rotateY(a).translate(x, y, z), cor);
  };
  {
    const [x0, x1] = [-4.4, -1.5];
    for (const y of [0.16, 0.62]) M_(cx(x1 - x0, 0.055, 0.36, (x0 + x1) / 2, y, Z0 + 0.2));
    for (const x of [x0 + 0.06, (x0 + x1) / 2, x1 - 0.06]) M_(cx(0.08, 0.66, 0.36, x, 0.33, Z0 + 0.2));
    caixa(x0, 0, Z0, x1, 0.65, Z0 + 0.38);
    const cs = [COR.couro, COR.couro2, COR.ocre, COR.tinta, COR.barro2];
    for (const [y, xs] of [[0.19, [0.32, 0.75, 1.15, 1.8, 2.55]], [0.65, [0.4, 1.0, 1.72, 2.2, 2.58]]] as const)
      xs.forEach((d, i) => {
        const cano = y > 0.5 && i % 2 === 0 ? 0.2 : 0.05 * (i % 3);
        for (const s of [-1, 1]) pe(x0 + d + s * 0.075, y, Z0 + 0.2, Math.PI + s * 0.06 + (r() - 0.5) * 0.2, cs[(i * 2 + (y > 0.5 ? 1 : 0)) % 5], cano);
      });
    for (const s of [-1, 1]) pe(-0.86 + s * 0.09, 0, -19.55, 0.4 + s * 0.12, COR.couro, 0.2); // (o par de quem se calça)
  }

  // ── O TEAR ── (o lugar 4, quem tece) aberto, com o pano pela metade; o cesto da lã
  {
    const [x, z, a] = [-0.32, -3.98, Math.atan2(-0.66, -0.75)]; // (a face do pano olha para o banco)
    const em = (g: THREE.BufferGeometry) => g.rotateY(a).translate(x, 0, z);
    for (const s of [-1, 1]) {
      M_(em(cx(0.09, 1.62, 0.09, s * 0.56, 0.81, 0)));
      M_(em(cx(0.1, 0.07, 0.6, s * 0.56, 0.035, 0)));
      M_(em(cx(0.05, 0.62, 0.05, 0, 0, 0).rotateX(0.62).translate(s * 0.56, 0.32, -0.17)));
    }
    for (const [y, q] of [[1.5, 0.1], [0.42, 0.1], [0.98, 0.045]]) M_(em(new THREE.CylinderGeometry(q / 2, q / 2, 1.24, 7).rotateZ(Math.PI / 2).translate(0, y, q < 0.05 ? 0.05 : 0)));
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
    const pano = new THREE.Mesh(em(new THREE.PlaneGeometry(1.02, 1.04).translate(0, 0.96, 0)), new THREE.MeshLambertMaterial({ map: tx2, side: THREE.DoubleSide }));
    pano.userData.noCollide = pano.userData.noPlan = true;
    pano.castShadow = pano.receiveShadow = true;
    kit.group.add(pano);
    // (o que segura: a volta dele, em cinco pedaços)
    for (let i = -2; i <= 2; i++) {
      const [px, pz] = [x + Math.cos(a) * i * 0.25, z - Math.sin(a) * i * 0.25];
      caixa(px - 0.17, 0, pz - 0.17, px + 0.17, 1.62, pz + 0.17);
    }
    const [bx, bz] = [-1.62, -4.52];
    C_(torno([[0.001, 0.01], [0.17, 0.01], [0.23, 0.2], [0.22, 0.24], [0.18, 0.2], [0.001, 0.12]], 10).translate(bx, 0, bz), COR.ocre, 0.85);
    for (const [dx, dy, dz, k] of [[-0.07, 0.2, 0.03, 0], [0.08, 0.2, -0.05, 1], [0.02, 0.25, 0.09, 2]]) C_(new THREE.IcosahedronGeometry(0.095, 1).translate(bx + dx, dy, bz + dz), [COR.la, COR.ocre, COR.osso][k]);
    caixa(bx - 0.2, 0, bz - 0.2, bx + 0.2, 0.26, bz + 0.2);
  }

  // ── A ARCA ── (o lugar 5, quem dobra) com as mantas de todos
  {
    const [x0, x1, z0, z1, h] = [3.15, 4.68, -19.2, -18.55, 0.72];
    M_(cx(x1 - x0, h - 0.12, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2));
    M_(cx(x1 - x0 + 0.08, 0.07, z1 - z0 + 0.08, (x0 + x1) / 2, h - 0.035, (z0 + z1) / 2));
    for (const x of [x0 + 0.1, x1 - 0.1]) M_(cx(0.1, h - 0.1, z1 - z0 + 0.05, x, (h - 0.1) / 2, (z0 + z1) / 2));
    caixa(x0 - 0.04, 0, z0 - 0.04, x1 + 0.04, h, z1 + 0.04);
    const pilha = (x: number, z: number, y0: number, cs: number[], w: number, d: number) => cs.forEach((k, i) => C_(dobrada(w - (i % 2) * 0.03, 0.105, d - (i % 3) * 0.03).translate(x + (r() - 0.5) * 0.03, y0 + i * 0.1, z), k));
    pilha(3.52, -18.86, h, [COR.la2, COR.la, COR.ocre, COR.la], 0.5, 0.44);
    pilha(4.2, -18.88, h, [COR.couro, COR.la2], 0.52, 0.46);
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
      // (o corte de um casaco pendurado pela gola: estreito em cima, pregueado embaixo)
      const n = 8;
      const g = new THREE.PlaneGeometry(1, 1, n, 5);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [u, v] = [p.getX(i), 0.5 - p.getY(i)];
        const larg = w * (v < 0.02 ? 0.24 : v < 0.25 ? 0.74 : 0.8 + 0.2 * v); // (a gola, os ombros, a barra)
        p.setXYZ(i, x + 0.11 + 0.022 * Math.cos(u * 5 * Math.PI) * v - 0.16 * u * u, 1.96 - v * h, z + u * larg);
      }
      g.computeVertexNormals();
      C_(g, cor);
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
  const lustre = lustreDeFerro(kit, tx, 3.15, tz, M.H, 4, 62);

  // ── junta tudo ──
  for (const [gs, m] of [[mad, MADEIRA], [coi, COISAS]] as const) {
    const q = new THREE.Mesh(mergeGeometries(gs)!, m);
    q.castShadow = q.receiveShadow = true;
    q.userData.noCollide = q.userData.noPlan = true; // (as caixas acima seguram o jogador e o dado)
    kit.group.add(q);
  }
  return lustre;
}
