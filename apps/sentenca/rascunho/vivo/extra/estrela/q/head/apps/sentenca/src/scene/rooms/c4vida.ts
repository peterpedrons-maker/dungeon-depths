// AS COISAS E A ÁGUA MIÚDA (cenógrafo, 22/12, docs/cap4/arte.md §s15 a §s17; pedido do Pedro: «dê mais vida, coloque até mesmo mais props»). O kit de
// objetos das salas 15, 16 e 17 (e a base do quemPassou.ts, capítulos 1 e 2): o balde, o barril, o cesto, a bilha, o saco, a planta no pote, a corda, a
// corrente em laço, as tábuas, o cavalete, a hera, o carrinho, o banquinho, o pano em pregas; e a água pequena, a que não é rio nem poça.
// O CUSTO, por sala: UMA malha com tudo o que tem cor ou balança (`Vida.fim`), UMA com a água miúda (`aguaMiuda().fim`); a madeira, o ferro e a pedra
// entram no lote da sala. O balanço e a água andam no shader, com o relógio comum.
// AS REGRAS: tudo fosco; nada aqui acende, pisca nem brilha; nenhum ponto, palavra ou contagem; o que é grande segura o jogador e o dado (`solido`).
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { FOG_PARS, fogFade, fxClock, fxDim, withFog } from '../fx';
import { matsCidade } from './c4cidadeArte';
import { caixaM, uvMetros, vara, type C4Mats } from './c4kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Cor = readonly number[];
// as TINTAS (lineares; a textura do pano escurece por cima)
export const TOM = {
  ocre: [0.95, 0.5, 0.14], ferrugem: [0.62, 0.18, 0.1], anil: [0.1, 0.23, 0.29], linho: [0.9, 0.72, 0.48], oliva: [0.42, 0.47, 0.15],
  barro: [0.62, 0.3, 0.17], barro2: [0.48, 0.27, 0.18], vime: [0.62, 0.42, 0.2], vime2: [0.4, 0.26, 0.12], corda: [0.55, 0.38, 0.18], cera: [0.92, 0.82, 0.6],
  tabua: [0.42, 0.3, 0.2], tabua2: [0.32, 0.23, 0.15], aro: [0.1, 0.09, 0.08], ferro: [0.17, 0.155, 0.14], couro: [0.22, 0.13, 0.07], graxa: [0.035, 0.03, 0.026],
  folha: [0.3, 0.46, 0.12], folha2: [0.2, 0.34, 0.1], seca: [0.36, 0.26, 0.13], raiz: [0.26, 0.2, 0.14], terra: [0.12, 0.085, 0.055], osso: [0.8, 0.74, 0.6],
} as const satisfies Record<string, Cor>;
const vezes = (c: Cor, k: number) => c.map((v) => v * k);

// o quanto um ponto balança (m) em x e em z, e o tempo dele
type Bal = (p: THREE.Vector3) => readonly [number, number, number];
const PARADO: Bal = () => [0, 0, 0];

let mat: THREE.MeshLambertMaterial | null = null;
function material() {
  if (mat) return mat;
  mat = matsCidade().pano.clone();
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = fxClock;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aBal;\nuniform float uT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.x += aBal.x * (sin(uT * 0.83 + aBal.z) + 0.35 * sin(uT * 1.9 + aBal.z * 1.7));\n  transformed.z += aBal.y * (cos(uT * 0.71 + aBal.z * 1.3) + 0.35 * sin(uT * 2.3 + aBal.z));');
  };
  mat.customProgramCacheKey = () => 'c4vida';
  return mat;
}

export class Vida {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private bal: number[] = [];
  private s: number;
  // `y0` = o chão em que as coisas ficam (o salão da s17 fica a -8)
  constructor(public kit: Kit, public B: Batch, public M: C4Mats, public boxes: Box[], public rects: Rect[], seed: number, public y0 = 0) {
    this.s = seed;
  }
  rnd = () => ((this.s = (this.s * 16807) % 2147483647) & 0xffff) / 0x10000;

  // ── o que segura o jogador e o dado ──
  solido(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) {
    this.boxes.push({ min: V(x0, y0 + this.y0, z0), max: V(x1, y1 + this.y0, z1) });
    if (rect) this.rects.push([x0, z0, x1, z1, y1 + this.y0]);
  }
  // ── uma peça reta no lote (a madeira, o ferro, a pedra) ──
  peca(m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) {
    const q = new THREE.Mesh(caixaM(w, h, d, Math.abs(Math.round(x * 13 + z * 7 + y * 5))), m);
    q.position.set(x, y + this.y0, z);
    q.rotation.set(rx, ry, rz, 'YXZ');
    this.B.add(q);
  }
  vara(m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, w: number, d = w) {
    vara(this.B, m, a.clone().setY(a.y + this.y0), b.clone().setY(b.y + this.y0), w, d);
  }

  // ── a malha das cores ──
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, cor: Cor, n?: THREE.Vector3, bal: Bal = PARADO, uvs?: number[][]) {
    const fn = V(0, 0, 0).subVectors(b, a).cross(V(0, 0, 0).subVectors(c, a)).normalize();
    const vira = n ? fn.dot(n) < 0 : false;
    if (vira) fn.negate();
    const pts = vira ? [a, c, b] : [a, b, c];
    const us = uvs ? (vira ? [uvs[0], uvs[2], uvs[1]] : uvs) : null;
    pts.forEach((p, i) => {
      this.pos.push(p.x, p.y + this.y0, p.z);
      this.nor.push(fn.x, fn.y, fn.z);
      this.uv.push(us ? us[i][0] : 0.15, us ? us[i][1] : 0.75);
      this.col.push(cor[0], cor[1], cor[2]);
      this.bal.push(...bal(p));
    });
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, cor: Cor, n?: THREE.Vector3, bal: Bal = PARADO, uvs?: number[][]) {
    this.tri(a, b, c, cor, n, bal, uvs && [uvs[0], uvs[1], uvs[2]]);
    this.tri(a, c, d, cor, n, bal, uvs && [uvs[0], uvs[2], uvs[3]]);
  }
  geo(g0: THREE.BufferGeometry, cor: Cor, bal: Bal = PARADO) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    const p = g.attributes.position as THREE.BufferAttribute;
    const q = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
    for (let i = 0; i + 2 < p.count; i += 3) {
      for (let k = 0; k < 3; k++) q[k].fromBufferAttribute(p, i + k);
      this.tri(q[0], q[1], q[2], cor, undefined, bal);
    }
    g.dispose();
    if (g !== g0) g0.dispose();
  }
  // UM CORPO DE REVOLUÇÃO em fiadas (o perfil: [raio, altura]); `cor(k, i)` dá a cor de cada face (a aduela, a trama do cesto). `T` põe no lugar
  roda(pf: readonly (readonly [number, number])[], N: number, cor: (k: number, i: number) => Cor, T: THREE.Matrix4, dentro = false) {
    const p = (k: number, i: number) => {
      const a = (i / N) * Math.PI * 2;
      return V(Math.cos(a) * pf[k][0], pf[k][1], Math.sin(a) * pf[k][0]).applyMatrix4(T);
    };
    const eixo = (k: number) => V(0, (pf[k][1] + pf[k + 1][1]) / 2, 0).applyMatrix4(T);
    for (let k = 0; k + 1 < pf.length; k++) {
      const c = eixo(k);
      for (let i = 0; i < N; i++) {
        const a = p(k, i);
        const b = p(k, i + 1);
        const d = p(k + 1, i + 1);
        const e = p(k + 1, i);
        const fora = a.clone().add(d).multiplyScalar(0.5).sub(c);
        if (fora.lengthSq() < 1e-8) fora.set(0, 1, 0).transformDirection(T);
        if (dentro) fora.negate();
        if (Math.abs(pf[k][1] - pf[k + 1][1]) < 1e-4) fora.set(0, 1, 0).transformDirection(T); // (o fundo, o tampo: olham para cima)
        this.quad(a, b, d, e, cor(k, i), fora);
      }
    }
  }
  em(x: number, y: number, z: number, o: { ry?: number; tomba?: number; s?: number } = {}) {
    return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.ry ?? 0, o.tomba ?? 0, 'YXZ')), V(o.s ?? 1, o.s ?? 1, o.s ?? 1));
  }

  // O BALDE de aduelas: dois aros, a alça caída de lado; `tomba` = deitado (a boca para onde `ry` manda)
  balde(x: number, z: number, o: { r?: number; h?: number; y?: number; ry?: number; tomba?: boolean; solido?: boolean } = {}) {
    const r = o.r ?? 0.17;
    const h = o.h ?? 0.29;
    const y = o.y ?? 0;
    const T = o.tomba ? this.em(x, y + r * 0.98, z, { ry: o.ry ?? 0, tomba: -Math.PI / 2 - 0.06 }).multiply(new THREE.Matrix4().makeTranslation(0, -h / 2, 0)) : this.em(x, y, z, { ry: o.ry ?? this.rnd() * 6 });
    const N = 9;
    const f = Math.floor(this.rnd() * 9);
    const ad = (i: number, k = 1) => vezes((i + f) % 3 ? TOM.tabua : TOM.tabua2, k * (0.88 + (((i + f) * 7) % 5) * 0.06));
    this.roda([[r * 0.8, 0], [r * 0.86, h * 0.3], [r, h]], N, (_k, i) => ad(i), T);
    this.roda([[r * 0.72, 0.03], [r * 0.92, h]], N, (_k, i) => ad(i, 0.45), T, true);
    this.roda([[0.001, 0.03], [r * 0.72, 0.03]], N, () => vezes(TOM.tabua2, 0.35), T);
    this.roda([[r * 0.92, h], [r, h]], N, (_k, i) => ad(i, 1.25), T);
    for (const t of [0.2, 0.74]) this.roda([[r * (0.8 + 0.2 * t) + 0.007, h * t - 0.016], [r * (0.8 + 0.2 * t) + 0.009, h * t + 0.016]], N, () => TOM.aro, T);
    // a alça: um arco de ferro, caída para um lado
    const cai = 1.25;
    let ant: THREE.Vector3 | null = null;
    for (let k = 0; k <= 7; k++) {
      const a = (k / 7) * Math.PI;
      const q = V(Math.cos(a) * r * 1.02, h * 0.94 + Math.sin(a) * r * Math.cos(cai), Math.sin(a) * r * Math.sin(cai) * 1.05);
      if (ant) this.fita(ant.clone().applyMatrix4(T), q.clone().applyMatrix4(T), 0.013, TOM.aro);
      ant = q;
    }
    if (y === 0 && o.solido !== false) {
      const b = o.tomba ? Math.max(r, h / 2) * 1.05 : r;
      this.solido(x - b, 0, z - b, x + b, o.tomba ? r * 2 : h, z + b);
      this.kit.contact(x, z, b * 3.4, b * 3.4, this.y0);
    }
    return y + this.y0 + h * 0.86; // (onde fica a água)
  }
  // A TINA ou o BARRIL: o mesmo de pé, barrigudo; `tampo` = fechado
  tina(x: number, z: number, o: { r?: number; h?: number; barriga?: number; tampo?: boolean; suja?: boolean; nivel?: number; y?: number; solido?: boolean } = {}) {
    const nv = o.nivel ?? 0.3; // (até onde se vê lá dentro)
    const r = o.r ?? 0.4;
    const h = o.h ?? 0.5;
    const y = o.y ?? 0;
    const b = o.barriga ?? 1;
    const T = this.em(x, y, z, { ry: this.rnd() * 6 });
    const N = 12;
    const ad = (k: number, i: number, q = 1) => (o.suja && ((i * 5 + k * 3) % 7 < 2 || (k === 3 && i % 3 === 0)) ? TOM.graxa : vezes(i % 3 ? TOM.tabua : TOM.tabua2, q * (0.86 + ((i * 7) % 5) * 0.06)));
    this.roda([[r * 0.88, 0], [r * b, h * 0.36], [r * b, h * 0.66], [r * 0.92, h]], N, ad, T);
    const raio = (t: number) => (t < 0.36 ? r * (0.88 + ((b - 0.88) * t) / 0.36) : t < 0.66 ? r * b : r * (b + ((0.92 - b) * (t - 0.66)) / 0.34));
    for (const t of [0.12, 0.42, 0.62, 0.9]) this.roda([[raio(t) + 0.009, h * t - 0.022], [raio(t) + 0.011, h * t + 0.022]], N, () => TOM.aro, T);
    if (o.tampo) this.roda([[0.001, h - 0.035], [r * 0.86, h - 0.035]], N, (_k, i) => vezes(i % 6 < 3 ? TOM.tabua : TOM.tabua2, 0.95), T);
    else {
      this.roda([[r * 0.84, h * nv], [r * 0.85, h]], N, (_k, i) => ad(0, i, 0.42), T, true);
      this.roda([[0.001, h * nv], [r * 0.84, h * nv]], N, () => (o.suja ? TOM.graxa : vezes(TOM.tabua2, 0.3)), T);
    }
    this.roda([[r * 0.85, h], [r * 0.92, h]], N, (_k, i) => ad(0, i, 1.25), T);
    if (y === 0 && o.solido !== false) {
      this.solido(x - r * b, 0, z - r * b, x + r * b, h, z + r * b);
      this.kit.contact(x, z, r * 3.1, r * 3.1, this.y0);
    }
  }
  // O CESTO de vime: a trama em xadrez (duas cores), a beira trançada; `cheio` = o que tem dentro
  cesto(x: number, z: number, o: { r?: number; h?: number; y?: number; cheio?: Cor; solido?: boolean } = {}) {
    const r = o.r ?? 0.24;
    const h = o.h ?? 0.3;
    const y = o.y ?? 0;
    const T = this.em(x, y, z, { ry: this.rnd() * 6 });
    const N = 11;
    const pf = [0, 0.25, 0.5, 0.75, 1].map((t) => [r * (0.72 + 0.28 * Math.sin(t * 1.9)), h * t] as const);
    this.roda(pf, N, (k, i) => vezes((k + i) % 2 ? TOM.vime : TOM.vime2, 0.9 + ((i * 3 + k) % 4) * 0.06), T);
    this.roda([[r * 0.98, h - 0.01], [r * 1.05, h + 0.02], [r * 0.88, h + 0.02]], N, (_k, i) => vezes(TOM.vime, i % 2 ? 1.15 : 0.8), T);
    this.roda([[0.001, h * 0.72], [r * 0.9, h * 0.72]], N, () => vezes(o.cheio ?? TOM.vime2, o.cheio ? 0.7 : 0.4), T);
    if (o.cheio)
      for (let k = 0; k < 6; k++) {
        const a = this.rnd() * 6.28;
        const q = this.rnd() * r * 0.55;
        this.geo(new THREE.BoxGeometry(0.09 + this.rnd() * 0.09, 0.05 + this.rnd() * 0.05, 0.09 + this.rnd() * 0.06).rotateY(a).rotateX(0.4 * this.rnd()).translate(x + Math.cos(a) * q, y + h * 0.78 + this.rnd() * 0.05, z + Math.sin(a) * q), vezes(o.cheio, 0.75 + this.rnd() * 0.5));
      }
    if (y === 0 && o.solido !== false) {
      this.solido(x - r, 0, z - r, x + r, h, z + r);
      this.kit.contact(x, z, r * 3.2, r * 3.2, this.y0);
    }
  }
  // A BILHA, o POTE e a TIGELA de barro, por `tipo`
  pote(x: number, z: number, h: number, o: { tipo?: 'bilha' | 'pote' | 'tigela'; cor?: Cor; y?: number; tomba?: number; solido?: boolean } = {}) {
    const y = o.y ?? 0;
    const c = o.cor ?? (this.rnd() < 0.5 ? TOM.barro : TOM.barro2);
    const t = o.tipo ?? 'bilha';
    const pf = t === 'bilha' ? ([[0.22, 0], [0.36, 0.34], [0.33, 0.54], [0.16, 0.82], [0.13, 0.9], [0.18, 1]] as const) : t === 'pote' ? ([[0.3, 0], [0.42, 0.4], [0.4, 0.78], [0.44, 0.92], [0.47, 1]] as const) : ([[0.5, 0], [1.05, 0.62], [1.2, 1]] as const);
    const T = this.em(x, y + (o.tomba ? h * 0.33 : 0), z, { ry: this.rnd() * 6, tomba: o.tomba ? -1.5 : 0 });
    const N = h > 0.6 ? 11 : 8;
    const p2 = pf.map(([r, q]) => [r * h, q * h] as const);
    this.roda(p2, N, (k) => vezes(c, k === (t === 'bilha' ? 2 : 1) ? 0.78 : 1), T); // (a cinta mais escura: o barro queimou desigual)
    const [rb, hb] = p2[p2.length - 1];
    this.roda([[rb * 0.55, hb * 0.45], [rb * 0.86, hb]], N, () => vezes(c, 0.3), T, true);
    this.roda([[0.001, hb * 0.45], [rb * 0.55, hb * 0.45]], N, () => vezes(c, 0.18), T);
    if (y === 0 && o.solido !== false && h > 0.16) {
      const b = o.tomba ? h * 0.55 : (t === 'bilha' ? 0.36 : t === 'pote' ? 0.47 : 1.2) * h;
      this.solido(x - b, 0, z - b, x + b, o.tomba ? h * 0.72 : h, z + b);
      this.kit.contact(x, z, b * 3.2, b * 3.2, this.y0);
    }
  }
  // O SACO de areia ou de grão, caído como caiu
  saco(x: number, y: number, z: number, ry: number, cor: Cor = TOM.linho, s = 1) {
    const g = new THREE.IcosahedronGeometry(0.24 * s, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.max(-0.12 * s, p.getY(i) * 0.72));
    this.geo(g.scale(1.25, 1, 0.86).rotateY(ry).translate(x, y + 0.12 * s, z), vezes(cor, 0.42 + this.rnd() * 0.16));
  }
  // UMA PLANTA num pote: `viva` = 0 (um graveto seco) a 1 (folhas novas, viradas para a luz em `para`)
  planta(x: number, y: number, z: number, h: number, viva: number, para: THREE.Vector3) {
    const n = viva > 0.3 ? 5 + Math.floor(this.rnd() * 4) : 3;
    for (let k = 0; k < n; k++) {
      const a = this.rnd() * 6.28;
      const L = h * (0.55 + this.rnd() * 0.5);
      const d = V(Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45).addScaledVector(V(para.x - x, 0, para.z - z).normalize(), viva * 0.55).normalize();
      const p0 = V(x + Math.cos(a) * 0.02, y, z + Math.sin(a) * 0.02);
      const p1 = p0.clone().addScaledVector(d, L);
      const f = this.rnd() * 6;
      const b: Bal = (p) => [Math.max(0, p.y - y) * 0.035, Math.max(0, p.y - y) * 0.035, f];
      this.fita(p0, p1, 0.014, viva > 0.3 ? TOM.folha2 : TOM.seca, b);
      if (viva < 0.3) continue;
      for (let q = 0; q < 3; q++) {
        const c = p0.clone().lerp(p1, 0.45 + q * 0.27);
        const s = V(-d.z + this.rnd() - 0.5, 0.25 + this.rnd() * 0.3, d.x + this.rnd() - 0.5).normalize().multiplyScalar((q % 2 ? -1 : 1) * (0.07 + this.rnd() * 0.05));
        s.y = Math.abs(s.y);
        const w = V(s.z, 0, -s.x).multiplyScalar(0.42);
        const cor = vezes(this.rnd() < 0.5 ? TOM.folha : TOM.folha2, 0.35 + this.rnd() * 0.35); // (escura: à luz do furo, um verde vivo virava cristal na paleta)
        this.quad(c, c.clone().addScaledVector(s, 0.55).add(w), c.clone().add(s), c.clone().addScaledVector(s, 0.55).sub(w), cor, V(0, 1, 0), b);
      }
    }
  }
  // uma tira fina de a até b (corda, arame, talo), em cruz: lê de qualquer lado
  fita(a: THREE.Vector3, b: THREE.Vector3, w: number, cor: Cor, bal: Bal = PARADO) {
    const d = b.clone().sub(a).normalize();
    const u = V(0, 0, 0).crossVectors(d, Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize().multiplyScalar(w / 2);
    const v = V(0, 0, 0).crossVectors(d, u).normalize().multiplyScalar(w / 2);
    for (const q of [u, v]) this.quad(a.clone().add(q), b.clone().add(q), b.clone().sub(q), a.clone().sub(q), cor, undefined, bal);
  }
  // A CORDA que pende por uma lista de pontos (o balanço cresce para baixo do ponto mais alto)
  corda(pts: THREE.Vector3[], w = 0.035, amp = 0, cor: Cor = TOM.corda) {
    const y1 = Math.max(...pts.map((p) => p.y));
    const L = Math.max(0.1, y1 - Math.min(...pts.map((p) => p.y)));
    const f = this.rnd() * 6;
    const b: Bal = (p) => [((y1 - p.y) / L) ** 1.4 * amp, ((y1 - p.y) / L) ** 1.4 * amp * 0.6, f];
    for (let i = 0; i + 1 < pts.length; i++) this.fita(pts[i], pts[i + 1], w, i % 2 ? cor : vezes(cor, 0.78), b);
  }
  // A CORRENTE EM LAÇO de uma talha: desce de um lado e sobe do outro (nada na ponta: não é gancho, não é casa); balança devagar
  corrente(x: number, y1: number, y0: number, z: number, o: { abre?: number; amp?: number; emX?: boolean } = {}) {
    const ab = o.abre ?? 0.16;
    const L = y1 - y0;
    const f = this.rnd() * 6;
    const amp = o.amp ?? 0.1;
    const b: Bal = (p) => [((y1 - p.y) / L) ** 1.3 * amp, ((y1 - p.y) / L) ** 1.3 * amp * 0.7, f];
    const pts: THREE.Vector3[] = [];
    const passo = 0.15;
    const at = (d: number, y: number) => (o.emX === false ? V(x, y, z + d) : V(x + d, y, z));
    for (let y = y1; y > y0 + ab; y -= passo) pts.push(at(-ab, y));
    for (let k = 1; k < 4; k++) pts.push(at(-ab * Math.cos((k / 4) * Math.PI), y0 + ab - ab * Math.sin((k / 4) * Math.PI)));
    for (let y = y0 + ab; y < y1; y += passo) pts.push(at(ab, y));
    // (cada elo são duas tiras em cruz, uma larga e uma fina, trocadas de elo em elo: no pixel lê como corrente, por um terço dos triângulos)
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const d = q.clone().sub(p).multiplyScalar(0.07);
      const [a, c] = [p.clone().sub(d), q.clone().add(d)];
      const h = c.clone().sub(a).normalize();
      const u = V(0, 0, 0).crossVectors(h, V(0, 0, 1)).normalize();
      const v = V(0, 0, 0).crossVectors(h, u).normalize();
      for (const [e, w] of [[u, i % 2 ? 0.038 : 0.013], [v, i % 2 ? 0.013 : 0.038]] as const) this.quad(a.clone().addScaledVector(e, w), c.clone().addScaledVector(e, w), c.clone().addScaledVector(e, -w), a.clone().addScaledVector(e, -w), vezes(TOM.ferro, i % 2 ? 1.5 : 0.75), undefined, b);
    }
  }
  // O ROLO DE CORDA no chão
  rolo(x: number, z: number, r = 0.24, n = 3, y = 0) {
    for (let k = 0; k < n; k++) this.geo(new THREE.TorusGeometry(r - k * 0.02 * (k % 2 ? -1 : 1), 0.036, 4, 12).rotateX(Math.PI / 2).translate(x + (this.rnd() - 0.5) * 0.03, y + 0.036 + k * 0.066, z + (this.rnd() - 0.5) * 0.03), vezes(TOM.corda, k % 2 ? 0.8 : 1));
    const a = this.rnd() * 6;
    this.corda([V(x + Math.cos(a) * r, y + 0.05, z + Math.sin(a) * r), V(x + Math.cos(a + 0.5) * r * 1.5, y + 0.025, z + Math.sin(a + 0.5) * r * 1.5), V(x + Math.cos(a + 0.4) * r * 2.0, y + 0.02, z + Math.sin(a + 0.4) * r * 2.0)], 0.04);
    if (y === 0) {
      const h = n * 0.066 + 0.02;
      if (h > 0.17) this.solido(x - r, 0, z - r, x + r, h, z + r);
      this.kit.contact(x, z, r * 3.2, r * 3.2, this.y0);
    }
  }
  // A PILHA DE TÁBUAS (ao longo de z, ou girada): cada uma um pouco fora do lugar
  tabuas(x: number, z: number, o: { n?: number; L?: number; larg?: number; ry?: number; y?: number; cols?: number; solido?: boolean } = {}) {
    const n = o.n ?? 5;
    const L = o.L ?? 1.8;
    const w = o.larg ?? 0.24;
    const cols = o.cols ?? 2;
    const ry = o.ry ?? 0;
    const y = o.y ?? 0;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    if (y === 0) for (const q of [-0.33, 0.33]) this.peca(this.M.wood, w * cols + 0.14, 0.07, 0.1, x + s * q * L, 0.035, z + c * q * L, ry);
    for (let k = 0; k < n; k++)
      for (let q = 0; q < cols; q++) {
        if (k === n - 1 && q === cols - 1 && cols > 1) continue; // (a que já levaram)
        const l = L * (0.86 + this.rnd() * 0.14);
        const dx = (q - (cols - 1) / 2) * (w + 0.02) + (this.rnd() - 0.5) * 0.03;
        const dz = (this.rnd() - 0.5) * 0.12;
        this.peca(this.M.woodV, w, 0.05, l, x + c * dx + s * dz, y + 0.097 + k * 0.057, z - s * dx + c * dz, ry + (this.rnd() - 0.5) * 0.05);
      }
    if (o.solido !== false) {
      const hx = (Math.abs(c) * (w * cols + 0.1) + Math.abs(s) * L) / 2;
      const hz = (Math.abs(s) * (w * cols + 0.1) + Math.abs(c) * L) / 2;
      this.solido(x - hx, y, z - hz, x + hx, y + 0.08 + n * 0.057, z + hz);
      if (y === 0) this.kit.contact(x, z, hx * 2.6, hz * 2.5, this.y0);
    }
  }
  // O CAVALETE (a travessa ao longo de `ry`, quatro pernas abertas)
  cavalete(x: number, z: number, o: { L?: number; h?: number; ry?: number } = {}) {
    const L = o.L ?? 0.9;
    const h = o.h ?? 0.62;
    const ry = o.ry ?? 0;
    const at = (a: number, y: number, b: number) => V(x + Math.sin(ry) * a + Math.cos(ry) * b, y, z + Math.cos(ry) * a - Math.sin(ry) * b);
    this.vara(this.M.wood, at(-L / 2, h - 0.05, 0), at(L / 2, h - 0.05, 0), 0.1);
    for (const p of [-1, 1]) {
      for (const q of [-1, 1]) this.vara(this.M.woodV, at(p * (L / 2 + 0.03), 0, q * 0.22), at(p * (L / 2 - 0.1), h - 0.06, q * 0.03), 0.06);
      this.vara(this.M.wood, at(p * (L / 2 - 0.03), h * 0.42, -0.13), at(p * (L / 2 - 0.03), h * 0.42, 0.13), 0.045);
    }
  }
  // A HERA na parede (a face olha para `n`; `lado` = ao longo dela): os talos sobem de um pé e as folhas se viram para a luz
  hera(x: number, y: number, z: number, n: THREE.Vector3, lado: THREE.Vector3, o: { talos?: number; alto?: number; abre?: number } = {}) {
    for (let k = 0; k < (o.talos ?? 6); k++) {
      const p = V(x, y, z).addScaledVector(lado, (this.rnd() - 0.5) * (o.abre ?? 0.8)).addScaledVector(n, 0.05);
      const H = (o.alto ?? 2.4) * (0.45 + this.rnd() * 0.55);
      let a = p;
      for (let h = 0; h < H; h += 0.2) {
        const b = a.clone().add(V(0, 0.2, 0)).addScaledVector(lado, (this.rnd() - 0.5) * 0.17);
        this.fita(a, b, 0.02, TOM.raiz);
        for (let q = 0; q < 2; q++) {
          if (this.rnd() < 0.12 + (h / H) * 0.3) continue;
          const t = 0.05 + this.rnd() * 0.055;
          const c = a.clone().lerp(b, this.rnd()).addScaledVector(n, 0.02 + this.rnd() * 0.05).addScaledVector(lado, (q ? 1 : -1) * t);
          const u = lado.clone().multiplyScalar(t).add(V(0, t * 0.4, 0));
          const v = V(0, t, 0).addScaledVector(n, t * 0.5);
          this.quad(c.clone().sub(u), c.clone().sub(v), c.clone().add(u), c.clone().add(v), vezes(this.rnd() < 0.6 ? TOM.folha : TOM.seca, 0.16 + this.rnd() * 0.26), n); // (escura e com folhas secas: clara, à luz fria, virava cristal)
        }
        a = b;
      }
    }
  }
  // O MUSGO de verdade (planta, não cristal): remendos baixos e escuros no chão
  musgo(x: number, z: number, r: number) {
    const N = 11;
    const T = this.em(x, 0, z, { ry: this.rnd() * 6 });
    const q = Array.from({ length: N }, () => 0.6 + this.rnd() * 0.5);
    const p = (i: number, k: number, h: number) => V(Math.cos((i / N) * 6.2832) * r * q[i % N] * k, h, Math.sin((i / N) * 6.2832) * r * q[i % N] * k).applyMatrix4(T);
    for (let i = 0; i < N; i++) {
      this.quad(p(i, 1, 0.018), p(i + 1, 1, 0.018), p(i + 1, 0.62, 0.04), p(i, 0.62, 0.04), vezes(TOM.folha2, 0.26 + (i % 3) * 0.05), V(0, 1, 0));
      this.tri(p(i, 0.62, 0.04), p(i + 1, 0.62, 0.04), V(x, 0.05, z), vezes(TOM.folha, 0.24 + ((i * 2) % 3) * 0.06), V(0, 1, 0));
    }
  }
  // O CARRINHO DE MÃO (o estrado ao longo de z, as duas rodas de raio, os varais no chão para `lado` = ±1 em z)
  carrinho(x: number, z: number, lado: 1 | -1 = 1) {
    const { M } = this;
    for (const q of [-0.26, 0, 0.26]) this.peca(M.woodV, 0.24, 0.05, 1.25, x + q, 0.52, z);
    for (const q of [-1, 1]) {
      this.peca(M.woodV, 0.04, 0.2, 1.25, x + q * 0.4, 0.64, z);
      this.vara(M.woodV, V(x + q * 0.3, 0.5, z + lado * 0.55), V(x + q * 0.27, 0.04, z + lado * 1.35), 0.055);
      const N = 10;
      const p = (k: number, r: number) => V(x + q * 0.49, 0.32 + Math.sin((k / N) * 6.2832) * r, z - lado * 0.12 + Math.cos((k / N) * 6.2832) * r);
      for (let k = 0; k < N; k++) this.vara(M.wood, p(k - 0.05, 0.29), p(k + 1.05, 0.29), 0.06);
      for (let k = 0; k < 3; k++) this.vara(M.wood, p((k * N) / 6, 0.28), p((k * N) / 6 + N / 2, 0.28), 0.045);
    }
    this.peca(M.wood, 1.06, 0.06, 0.06, x, 0.32, z - lado * 0.12);
    this.solido(x - 0.54, 0, z - 0.68 - (lado < 0 ? 0.7 : 0), x + 0.54, 0.75, z + 0.68 + (lado > 0 ? 0.7 : 0));
    this.kit.contact(x, z, 1.6, 2.3, this.y0);
  }
  // O BANQUINHO de três pernas
  banquinho(x: number, z: number, o: { r?: number; h?: number; tomba?: boolean; y?: number } = {}) {
    const r = o.r ?? 0.17;
    const h = o.h ?? 0.36;
    const y = o.y ?? 0;
    const T = o.tomba ? this.em(x, y + r * 0.95, z, { ry: this.rnd() * 6, tomba: 1.45 }) : this.em(x, y, z, { ry: this.rnd() * 6 });
    this.roda([[r * 0.96, h - 0.05], [r, h], [0.001, h]], 9, (k, i) => vezes(i % 3 ? TOM.tabua : TOM.tabua2, k ? 1.2 : 0.8), T);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * 6.28;
      this.fita(V(Math.cos(a) * r * 0.55, h - 0.04, Math.sin(a) * r * 0.55).applyMatrix4(T), V(Math.cos(a) * r * 0.98, 0, Math.sin(a) * r * 0.98).applyMatrix4(T), 0.045, TOM.tabua2);
    }
    if (y === 0) {
      const b = o.tomba ? h * 0.6 : r + 0.02;
      this.solido(x - b, 0, z - b, x + b, o.tomba ? r * 2 : h, z + b);
      this.kit.contact(x, z, b * 3, b * 3, this.y0);
    }
  }
  // UM PANO em pregas entre a (alto esq.), b (alto dir.) e as bainhas c (esq.), d (dir.); `solta` = o quanto a bainha balança (m)
  pano(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3, cor: Cor, o: { pregas?: number; fundo?: number; solta?: number; fiadas?: number } = {}) {
    const N = o.pregas ?? 6;
    const R = o.fiadas ?? 2;
    const f = this.rnd() * 6;
    const du = Math.min(1, a.distanceTo(b));
    const dv = Math.min(1, a.distanceTo(c) / 2);
    const dob = (i: number) => (i % 2 ? 1 : -1) * (o.fundo ?? 0.025);
    const P = (i: number, j: number) => {
      const u = i / N;
      const v = j / R;
      return a.clone().lerp(b, u).lerp(c.clone().lerp(d, u), v).addScaledVector(n, dob(i) * (0.4 + 0.6 * v));
    };
    const bal: Bal = (p) => {
      const t = Math.min(1, Math.max(0, (Math.max(a.y, b.y) - p.y) / Math.max(0.1, a.y - c.y)));
      return [t * t * (o.solta ?? 0), t * t * (o.solta ?? 0), f + p.x * 0.9 + p.z * 0.9];
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < R; j++) {
        const uv = (ii: number, jj: number) => [(ii / N) * du, 1 - (jj / R) * dv];
        this.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), vezes(cor, i % 2 ? 1 : 0.86), n, bal, [uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1)]);
      }
  }
  // A ESTEIRA (ou o cobertor) estendida no chão, com a ponta virada
  esteira(x: number, z: number, w: number, l: number, ry: number, cor: Cor, y = 0) {
    const at = (a: number, b: number, h: number) => V(x + Math.cos(ry) * a + Math.sin(ry) * b, y + h, z - Math.sin(ry) * a + Math.cos(ry) * b);
    const n = 5;
    for (let k = 0; k < n; k++) {
      const [z0, z1] = [-l / 2 + (l * k) / n, -l / 2 + (l * (k + 1)) / n];
      const h = (q: number) => 0.022 + (q === n ? 0.05 : 0) + (q % 2) * 0.006;
      this.quad(at(-w / 2, z0, h(k)), at(w / 2, z0, h(k)), at(w / 2, z1, h(k + 1)), at(-w / 2, z1, h(k + 1)), vezes(cor, k % 2 ? 0.9 : 1.05), V(0, 1, 0), PARADO, [[0, k / n], [Math.min(1, w), k / n], [Math.min(1, w), (k + 1) / n], [0, (k + 1) / n]]);
    }
  }
  // O PANO DOBRADO (umas camadas), as SANDÁLIAS, a VELA gasta até o fim (só a cera: aqui nada acende)
  dobrado(x: number, y: number, z: number, cor: Cor, w = 0.34, d = 0.26, ry = 0) {
    for (let k = 0; k < 3; k++) this.geo(new THREE.BoxGeometry(w - k * 0.015, 0.032, d - k * 0.01).rotateY(ry + (this.rnd() - 0.5) * 0.12).translate(x, y + 0.017 + k * 0.034, z), vezes(cor, k % 2 ? 0.72 : 1));
  }
  sandalias(x: number, y: number, z: number, ry: number, s = 1) {
    for (const q of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.085 * s, 0.022, 0.23 * s).translate(q * 0.07 * s, 0.011, q * 0.02);
      const t = new THREE.BoxGeometry(0.095 * s, 0.035, 0.05 * s).translate(q * 0.07 * s, 0.035, q * 0.02 + 0.045 * s);
      for (const [k, c] of [[g, TOM.couro], [t, vezes(TOM.couro, 1.7)]] as const) this.geo(k.rotateY(ry + q * 0.06).translate(x, y, z), c);
    }
  }
  toco(x: number, y: number, z: number, h = 0.05) {
    const T = this.em(x, y, z);
    this.roda([[0.075, 0], [0.05, 0.012], [0.028, 0.016], [0.024, h], [0.001, h * 0.9]], 6, (k, i) => vezes(TOM.cera, k < 2 ? 0.55 + (i % 2) * 0.12 : 0.85), T);
  }

  // junta tudo: UMA malha (a cor, o balanço); sem sombra e sem colisão (o sólido foi posto por `solido`)
  fim() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aBal', new THREE.Float32BufferAttribute(this.bal, 3));
    const m = new THREE.Mesh(g, material());
    m.receiveShadow = true;
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    this.kit.group.add(m);
    return m;
  }
}

// UM ECO que não anda, fora da tela, não custa um desenho (a nuvem dele muda a cada quadro, e por isso o motor não sabia o tamanho dela)
export function ecoParado(p: THREE.Points) {
  p.geometry.boundingSphere = new THREE.Sphere(V(0, 0.85, 0.1), 1.25);
  p.frustumCulled = true;
}

// ══ A RODA QUEBRADA (só sucata): um pedaço de anel dentado de `a0` a `a1` (rad), com a quebra em dente nas duas pontas, a meia-lua de um raio. Bem maior
// que as do quadro da s16 (raio 0,5), nunca inteira: não encaixa em eixo nenhum. Deitada no plano xy, o meio na origem ══
export function rodaPartida(r: number, dentes: number, a0: number, a1: number, esp: number, dente = 0.11, miolo = 0.5) {
  const s = new THREE.Shape();
  const w = (Math.PI * 2) / dentes;
  const p = (q: number, a: number) => [Math.cos(a) * q, Math.sin(a) * q] as const;
  let primeiro = true;
  for (let a = a0; a < a1 - w * 0.3; a += w) {
    // (o dente: sobe, corre no alto, desce; um em cada cinco já caiu)
    const q = r - dente / 2 + (Math.round(a / w) % 5 === 2 ? 0 : dente);
    const l = [p(r - dente / 2, a), p(q, a + w * 0.18), p(q, a + w * 0.46), p(r - dente / 2, a + w * 0.62)] as const;
    for (const [x, y] of l) {
      if (primeiro) s.moveTo(x, y);
      else s.lineTo(x, y);
      primeiro = false;
    }
  }
  const ri = r * miolo;
  // a quebra do fim: em dente, da coroa até o miolo
  s.lineTo(...p(r * 0.86, a1 + 0.05));
  s.lineTo(...p(r * (0.5 + miolo / 2), a1 - 0.09));
  s.lineTo(...p(ri * 1.12, a1 + 0.03));
  // por dentro, de volta: a beira do vão, com a meia-lua do furo de um raio
  const N = Math.max(3, Math.round((a1 - a0) / 0.22));
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const lua = Math.abs(t - 0.5) < 0.2 ? Math.cos(((t - 0.5) / 0.2) * (Math.PI / 2)) * r * 0.16 : 0;
    s.lineTo(...p(ri + lua, a1 - 0.04 + (a0 + 0.06 - a1 + 0.04) * t));
  }
  s.lineTo(...p(r * (0.52 + miolo / 2), a0 - 0.08));
  s.lineTo(...p(r * 0.84, a0 + 0.05));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).translate(0, 0, -esp / 2);
  uvMetros(g, Math.round(r * 100 + a0 * 10));
  return g;
}

// ══ A ÁGUA MIÚDA: a que desce pela pedra, cai da calha, corre na tábua, mexe no balde; e o peixe do rego. Um desenho só, opaco (a beirada em pontilhado), a
// grade de 64 px por metro. Água de verdade, fria e cinzenta: não brilha (o verde é o outro líquido, luzfria.ts) ══
const AG_VS = /* glsl */ `
  ${FOG_PARS}
  attribute vec4 aL; // (de través, ao longo, a largura, o tipo: 0 veio, 1 bica, 2 calha, 3 flor, 4 peixe)
  attribute vec4 aO; // (a fase; o período ou o comprimento; peixe: za, zb)
  uniform float uT;
  varying vec4 vL; varying vec4 vO; varying float vFog;
  void main(){
    vL = aL; vO = aO;
    vec3 p = position;
    if (aL.w > 3.5) {
      // o PEIXE: vai, vira devagar na ponta, volta; no caminho para e segue
      float T = abs(aO.w - aO.z) * 3.1 + 5.0;
      float c = fract(uT / T + aO.x);
      float ida = c < 0.5 ? c / 0.44 : 1.0 - (c - 0.5) / 0.44;
      ida = clamp(ida, 0.0, 1.0);
      float an = c < 0.5 ? smoothstep(0.44, 0.5, c) * 3.1416 : 3.1416 + smoothstep(0.94, 1.0, c) * 3.1416;
      ida += sin(ida * 18.85) * 0.035;
      vec2 q = vec2(aL.x, aL.y);
      q.x += sin(uT * 5.0 + aO.x * 40.0 + q.y * 14.0) * 0.022 * smoothstep(0.1, -0.5, q.y / aO.y);
      q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q;
      p.x += q.x; p.z += mix(aO.z, aO.w, ida) + q.y;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFog = ${fogFade('-mv.z')};
    gl_Position = projectionMatrix * mv;
  }`;
const AG_FS = /* glsl */ `
  uniform vec3 uFundo; uniform vec3 uCorpo; uniform vec3 uClaro; uniform float uT; uniform float uDim;
  varying vec4 vL; varying vec4 vO; varying float vFog;
  float h1(float n){ return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
  float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec3 c = uFundo;
    vec2 q = floor(vL.xy * 64.0);
    if (vL.w < 0.5) {
      // o VEIO: a pedra molhada, escura; a película que desce em fios finos, uns mais grossos
      float hw = 0.5 * vL.z * 64.0;
      float cx = q.x + 0.5;
      float beira = hw * (0.62 + 0.38 * h1(floor(q.y / 5.0) + vO.x * 7.0)) - abs(cx);
      if (beira < 0.0 || (beira < 2.0 && h2(q + vO.x) > 0.5)) discard;
      float fio = h1(floor(cx / 2.0) + vO.x * 13.0);
      float d = fract(q.y / 64.0 * (0.7 + fio * 0.5) - uT * (0.55 + fio * 0.5) + fio * 9.0);
      c = mix(uFundo, uCorpo, 0.16);
      if (fio > 0.45 && d < 0.4) c = mix(uFundo, uCorpo, 0.65);
      if (fio > 0.6 && d < 0.1) c = mix(uCorpo, uClaro, 0.35);
    } else if (vL.w < 1.5) {
      // a BICA: cai acelerando (o desenho anda pelo tempo de queda), rasga embaixo
      float t = sqrt(max(vL.y, 0.0) / 4.9);
      float hw = 0.5 * vL.z * 64.0;
      float cx = q.x + 0.5;
      float k = floor((t - uT) * 22.0);
      if (abs(cx) > hw * (0.55 + 0.45 * h1(k + vO.x))) discard;
      if (vL.y > vO.y * 0.55 && h2(vec2(q.x, k)) > 1.15 - 0.5 * vL.y / vO.y) discard;
      float f = h2(vec2(floor(cx / 2.0), k));
      c = f > 0.62 ? uClaro : f > 0.25 ? mix(uCorpo, uClaro, 0.4) : uCorpo;
      c *= 0.8;
    } else if (vL.w < 2.5) {
      // a CALHA: a lâmina rasa que corre
      float n = h2(vec2(q.x, floor((vL.y - uT * 1.1) * 9.0)));
      c = mix(uFundo, uCorpo, n > 0.5 ? 0.9 : 0.5);
      if (n > 0.86) c = mix(uCorpo, uClaro, 0.6);
    } else if (vL.w < 3.5) {
      // a FLOR da água no balde, no barril, na bacia: o anel que abre de cada gota (o período dela) ou a que ferve embaixo de uma bica
      float r = length(vL.xy) / vL.z;
      c = mix(uFundo, uCorpo, 0.35 + 0.15 * h2(floor(q / 3.0)));
      if (vO.y > 0.0) {
        float t = fract(uT / vO.y + vO.x) * vO.y;
        if (abs(r - t * 1.5) < 0.1 && t < 0.75) c = mix(uCorpo, uClaro, 0.7 - t * 0.7);
      } else {
        float n = h2(floor(q / 2.0) + floor(uT * 9.0) * 3.7);
        if (n > 0.35 + r * 0.6) c = mix(uCorpo, uClaro, 0.5);
        if (n > 0.8 && r < 0.6) c = uClaro * 0.8;
      }
      if (r > 0.92) c = uFundo;
    } else {
      // o PEIXE cego: claro e sem cor, o dorso mais escuro
      c = mix(uCorpo, uClaro, abs(vL.x) < 0.012 ? 0.12 : 0.5) * 0.75;
    }
    gl_FragColor = vec4(c * uDim * vFog, 1.0);
  }`;

export interface AguaMiuda {
  veio(pts: { p: THREE.Vector3; n: THREE.Vector3 }[], w: number): void; // a lâmina que desce pela pedra (cada ponto e para onde a pedra olha ali)
  bica(de: THREE.Vector3, y: number, o?: { w?: number; sai?: THREE.Vector3 }): THREE.Vector3; // cai de `de` até a altura y; `sai` = o quanto vai para a frente. Volta: onde bate
  corre(a: THREE.Vector3, b: THREE.Vector3, w: number): void; // a lâmina numa calha, de a para b
  flor(x: number, y: number, z: number, r: number, o?: { ferve?: boolean; periodo?: number; fase?: number }): void; // a água de um balde, de um barril
  peixe(x: number, y: number, za: number, zb: number, L: number): void; // vai e vem ao longo de z
  fim(): THREE.Mesh | null;
}
export function aguaMiuda(kit: Kit, cores: { fundo: number; corpo: number; claro: number } = { fundo: 0x0b1c20, corpo: 0x35626a, claro: 0xb2d2cc }): AguaMiuda {
  const P: number[] = [];
  const L: number[] = [];
  const O: number[] = [];
  const I: number[] = [];
  let peixes = false;
  let sd = 4801;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;
  const v = (p: THREE.Vector3, l: readonly number[], o: readonly number[]) => {
    P.push(p.x, p.y, p.z);
    L.push(l[0], l[1], l[2], l[3]);
    O.push(o[0], o[1], o[2], o[3]);
    return P.length / 3 - 1;
  };
  // uma FITA por uma lista de pontos; `lado(i)` = a meia largura, para um lado; `s` = o comprimento andado
  const fita = (pts: THREE.Vector3[], lado: (i: number) => THREE.Vector3, w: number, tipo: number, o: readonly number[]) => {
    let s = 0;
    pts.forEach((p, i) => {
      if (i) s += p.distanceTo(pts[i - 1]);
      const u = lado(i);
      const a = v(p.clone().sub(u), [-w / 2, s, w, tipo], o);
      v(p.clone().add(u), [w / 2, s, w, tipo], o);
      if (i) I.push(a - 2, a - 1, a + 1, a - 2, a + 1, a);
    });
  };
  return {
    veio(pts, w) {
      const l = pts.map((q) => q.p.clone().addScaledVector(q.n, 0.02));
      fita(l, (i) => V(0, 0, 0).crossVectors(pts[i].n, l[Math.min(i + 1, l.length - 1)].clone().sub(l[Math.max(i - 1, 0)])).normalize().multiplyScalar(w / 2), w, 0, [rnd(), 0, 0, 0]);
    },
    bica(de, y, o = {}) {
      const D = de.y - y;
      const w = o.w ?? 0.08;
      const sai = o.sai ?? V(0, 0, 0);
      const pts = Array.from({ length: 9 }, (_, k) => {
        const t = k / 8; // (o tempo da queda)
        return de.clone().addScaledVector(sai, t).add(V(0, -D * t * t, 0));
      });
      const f = rnd() * 9;
      for (const u of [V(1, 0, 0), V(0, 0, 1)]) fita(pts, () => u.clone().multiplyScalar(w / 2), w, 1, [f, D, 0, 0]);
      return pts[8];
    },
    corre(a, b, w) {
      const d = b.clone().sub(a);
      const u = V(-d.z, 0, d.x).normalize().multiplyScalar(w / 2);
      fita([a, b], () => u, w, 2, [rnd(), 0, 0, 0]);
    },
    flor(x, y, z, r, o = {}) {
      const N = 14;
      const q = [o.fase ?? 0, o.ferve ? 0 : (o.periodo ?? 4), 0, 0];
      const m = v(V(x, y, z), [0, 0, r, 3], q);
      for (let i = 0; i < N; i++) {
        const [a, b] = [Math.cos((i / N) * 6.28319) * r, Math.sin((i / N) * 6.28319) * r];
        v(V(x + a, y, z + b), [a, b, r, 3], q);
      }
      for (let i = 0; i < N; i++) I.push(m, m + 1 + ((i + 1) % N), m + 1 + i);
    },
    peixe(x, y, za, zb, C) {
      peixes = true;
      const q = [rnd(), C, za, zb];
      const f = [[0, 0.5], [0.09, 0.3], [0.12, 0.08], [0.05, -0.24], [0.13, -0.5], [0, -0.42], [-0.13, -0.5], [-0.05, -0.24], [-0.12, 0.08], [-0.09, 0.3]];
      const m = v(V(x, y, 0), [0, 0, C, 4], q);
      for (const [a, b] of f) v(V(x, y, 0), [a * C, b * C, C, 4], q);
      for (let i = 0; i < f.length; i++) I.push(m, m + 1 + ((i + 1) % f.length), m + 1 + i);
    },
    fim() {
      if (!I.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('aL', new THREE.Float32BufferAttribute(L, 4));
      g.setAttribute('aO', new THREE.Float32BufferAttribute(O, 4));
      g.setIndex(I);
      const C = (h: number) => ({ value: new THREE.Color(h) });
      const mat = new THREE.ShaderMaterial({
        uniforms: withFog({ uFundo: C(cores.fundo), uCorpo: C(cores.corpo), uClaro: C(cores.claro) }),
        fog: true,
        vertexShader: AG_VS,
        fragmentShader: AG_FS,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      mat.uniforms.uT = fxClock;
      mat.uniforms.uDim = fxDim;
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = !peixes; // (os peixes andam no shader)
      m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
      kit.group.add(m);
      return m;
    },
  };
}
