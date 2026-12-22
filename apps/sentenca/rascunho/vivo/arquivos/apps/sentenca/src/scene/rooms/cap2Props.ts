// OS OBJETOS DAS SALAS DO CAPÍTULO 2, leva 2 (cenógrafo, 22/12, docs/props_salas.md): O Contrapeso («O Moinho»), A Casa das Máquinas («Onde Dormi») e
// A Lacuna («O Caracol»). As peças comuns são de quemPassou.ts; as de OFÍCIO (o moinho, o saco, o varal, o catre, o andaime, a zorra) ficam aqui.
// A REGRA DESTAS TRÊS (nelas o puzzle é PESO, corrente, balança e giz): nada parece peso nem peça. O que pesa no capítulo é pedra aferida, clara e lisa, em
// sapata de ferro; aqui tudo é madeira, juta, palha e barro, escuro e torto, a 5 m ou mais das peças que andam. Nenhuma corrente, nenhuma pedra solta;
// no Caracol, nenhuma CORDA (lá ela é o que se queima); nenhum pó branco com traço (é giz). Coordenadas da sala; `a` = ao longo da parede.
import * as THREE from 'three';
import { lambert, type Kit } from '../kit';
import { pintaObra } from '../coisas';
import { coisa } from '../textures';
import type { C4Mats } from './c4kit';
import { TOM } from './c4vida';
import { BARRO, PANO, Passou, type Muro } from './quemPassou';

type Cor = readonly number[];
// uma pedra parada da sala (o lote dela, no material da alvenaria lavrada): o moinho e os relevos assentam na mesma cantaria, sem desenho a mais
export type Pedra = (w: number, h: number, d: number, x: number, y: number, z: number, fuste?: boolean) => void;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vezes = (c: Cor, k: number) => c.map((v) => v * k);
const em = (P: Muro, a: number, y: number, d: number) => (P.eixo === 'z' ? V(P.w + P.n * d, y, a) : V(a, y, P.w + P.n * d));
const PAU = [0.29, 0.235, 0.165];
const PAU2 = [0.22, 0.18, 0.125];
const CORDA = [0.33, 0.28, 0.185];
const JUTA = { a: [0.35, 0.29, 0.185], b: [0.28, 0.235, 0.155], velha: [0.15, 0.14, 0.1] } as const satisfies Record<string, Cor>;
const FARINHA = [0.4, 0.45, 0.5]; // (fria: à luz da tocha a paleta leva um creme direto ao laranja)
const MO = [0.235, 0.225, 0.205]; // (a pedra do moinho: granito escuro e áspero, nunca a clara dos pesos)

// a madeira destas salas: a do kit, mais fria (as tochas daqui são mais laranjas, e o marrom de lá virava vermelho nas sombras)
let pinho: THREE.MeshLambertMaterial | null = null;
const madeira = () => {
  if (pinho) return pinho;
  pinho = lambert(coisa('obrafalse', () => pintaObra(false), 2.4, true));
  pinho.color.setRGB(1.26, 1.9, 2.45);
  return pinho;
};

class Oficio extends Passou {
  constructor(kit: Kit, seed: number) {
    super(kit, seed);
    this.M = { wood: madeira(), woodV: madeira() } as unknown as C4Mats;
  }
  // (o veio corre sempre no comprimento da peça: atravessado, um poste virava uma pilha de moedas)
  private fio(w: number, h: number, d: number, seed: number) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = [w, h, d];
    const L = m.indexOf(Math.max(w, h, d));
    const ps = g.attributes.position as THREE.BufferAttribute;
    const nr = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const [ou, ov] = [((Math.abs(seed) * 0.618) % 1) * 2.4, Math.floor(((Math.abs(seed) * 0.414) % 1) * 8) * 0.3 + 0.15];
    for (let i = 0; i < ps.count; i++) {
      const c = [ps.getX(i), ps.getY(i), ps.getZ(i)];
      const n = Math.abs(nr.getX(i)) > 0.5 ? 0 : Math.abs(nr.getY(i)) > 0.5 ? 1 : 2;
      const [e0, e1] = [0, 1, 2].filter((k) => k !== n);
      const [a, b] = n === L ? [c[e0], c[e1]] : [c[L], c[e0 === L ? e1 : e0]];
      uv.setXY(i, (a + ou) / 2.4, (b + ov) / 2.4);
    }
    return g;
  }
  override peca(m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) {
    const q = new THREE.Mesh(this.fio(w, h, d, x * 13.7 + z * 7.3 + y * 5.1), m);
    q.position.set(x, y + this.y0, z);
    q.rotation.set(rx, ry, rz, 'YXZ');
    this.B.add(q);
  }
  override vara(m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, w: number, d = w) {
    const v = b.clone().sub(a);
    const q = new THREE.Mesh(this.fio(w, v.length(), d, a.x * 3.1 + a.z * 5.7 + a.y), m);
    q.position.copy(a).add(b).multiplyScalar(0.5);
    q.position.y += this.y0;
    q.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
    this.B.add(q);
  }
  // UM CORPO DE PANO CHEIO: como a `roda`, mas torto, com as rugas correndo do fundo para a boca, e a trama do pano na malha
  private fofo(pf: readonly (readonly [number, number])[], cor: (k: number, i: number) => Cor, T: THREE.Matrix4, f: number) {
    const N = 14;
    const p = (k: number, i: number) => {
      const a = ((i % N) / N) * Math.PI * 2;
      const t = pf[k][1];
      const canto = 1 + 0.035 * Math.cos(4 * a + Math.PI) + 0.05 * Math.sin(a + f);
      const ruga = 1 + (i % 2 ? -0.03 : 0.03) + 0.04 * Math.sin(a * 3 + f + t * 5);
      return V(Math.cos(a) * pf[k][0] * canto * ruga, t + 0.022 * Math.sin(a * 2 + f) * (k ? 1 : 0), Math.sin(a) * pf[k][0] * canto * ruga).applyMatrix4(T);
    };
    for (let k = 0; k + 1 < pf.length; k++) {
      const c = V(0, (pf[k][1] + pf[k + 1][1]) / 2, 0).applyMatrix4(T);
      for (let i = 0; i < N; i++) {
        const [a, b, d, e] = [p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i)];
        const fora = a.clone().add(d).multiplyScalar(0.5).sub(c);
        const u = (q: number) => (q / N) * 0.95;
        this.quad(a, b, d, e, cor(k, i), fora, undefined, [[u(i), pf[k][1]], [u(i + 1), pf[k][1]], [u(i + 1), pf[k + 1][1]], [u(i), pf[k + 1][1]]]);
      }
    }
  }
  // O SACO DE JUTA de pé: atado na boca (o topete franzido), aberto (a boca enrolada para fora, a farinha dentro) ou murcho, pela metade
  saco2(x: number, z: number, o: { s?: number; cor?: Cor; ry?: number; tomba?: number; boca?: 'atada' | 'aberta' | 'murcha'; y?: number } = {}) {
    const s = o.s ?? 1;
    const c = o.cor ?? JUTA.a;
    const y = o.y ?? 0;
    const f = Math.floor(this.rnd() * 9);
    const T = this.em(x, y, z, { ry: o.ry ?? 0, tomba: o.tomba ?? 0, s }).multiply(new THREE.Matrix4().makeScale(1.12, 1, 0.8));
    const cor = (k: number, i: number) => vezes(c, (i % 7 === 0 ? 0.74 : i % 2 ? 0.88 : 1.02) * (k === 0 ? 0.7 : k > 5 ? (i % 2 ? 0.55 : 1.15) : k > 3 ? (i % 2 ? 0.7 : 1.1) : 1));
    const b = o.boca ?? 'atada';
    let h = 0.72;
    if (b === 'atada') {
      this.fofo([[0.25, 0], [0.31, 0.045], [0.33, 0.17], [0.315, 0.33], [0.265, 0.46], [0.16, 0.55], [0.06, 0.6], [0.14, 0.7]], cor, T, f);
      this.roda([[0.085, 0.585], [0.085, 0.62]], 7, (_k, i) => vezes(CORDA, i % 2 ? 0.6 : 0.95), T);
      this.roda([[0.001, 0.63], [0.13, 0.7]], 7, () => vezes(c, 0.4), T);
    } else if (b === 'aberta') {
      h = 0.54;
      this.fofo([[0.25, 0], [0.31, 0.045], [0.33, 0.2], [0.315, 0.45]], cor, T, f);
      this.fofo([[0.315, 0.42], [0.34, 0.47], [0.325, 0.525], [0.275, 0.53]], (k, i) => vezes(c, (k > 1 ? 1.2 : 0.85 + k * 0.15) * (i % 2 ? 0.85 : 1.05)), T, f); // (a boca enrolada)
      this.roda([[0.001, 0.55], [0.14, 0.53], [0.28, 0.48]], 11, (_k, i) => vezes(FARINHA, 0.82 + (i % 3) * 0.08), T);
    } else {
      h = 0.37;
      this.fofo([[0.33, 0], [0.35, 0.06], [0.28, 0.16], [0.15, 0.24], [0.07, 0.27], [0.15, 0.37]], (k, i) => vezes(c, (i % 2 ? 0.74 : 1.04) * (k > 3 ? 1.15 : 1)), T, f);
      this.roda([[0.001, 0.28], [0.15, 0.36]], 9, () => vezes(c, 0.4), T);
    }
    const r = 0.35 * s;
    const dx = -Math.sin(o.tomba ?? 0) * h * s * 0.5;
    const [ex, ez] = [Math.cos(o.ry ?? 0) * dx, -Math.sin(o.ry ?? 0) * dx];
    this.solido(Math.min(x, x + ex) - r, y, Math.min(z, z + ez) - r, Math.max(x, x + ex) + r, y + h * s, Math.max(z, z + ez) + r);
    if (y < 0.05) this.kit.contact(x, z, r * 3, r * 3, this.y0 + y);
  }
  // O SACO DEITADO (o de uma pilha): `ry` = para onde aponta a boca atada
  sacoDeitado(x: number, y: number, z: number, ry: number, s = 1, cor: Cor = JUTA.a) {
    const f = Math.floor(this.rnd() * 9);
    const T = new THREE.Matrix4().makeTranslation(x, y + 0.165 * s, z).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeScale(s, s * 0.6, s)).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, -0.4, 0));
    this.fofo([[0.16, 0], [0.25, 0.05], [0.29, 0.2], [0.285, 0.38], [0.23, 0.53], [0.13, 0.61], [0.055, 0.65], [0.12, 0.76]], (k, i) => vezes(cor, (i % 7 === 3 ? 0.76 : i % 2 ? 0.88 : 1.02) * (k > 5 ? 0.8 : 1)), T, f);
    this.roda([[0.001, 0], [0.16, 0]], 9, () => vezes(cor, 0.55), T);
    this.roda([[0.075, 0.635], [0.075, 0.67]], 7, () => vezes(CORDA, 0.7), T);
  }
  // O ESTRADO: as tábuas em cima de dois calços, a carga longe do chão molhado
  estrado(x: number, z: number, w: number, d: number) {
    const aoX = w > d;
    const L = aoX ? w : d;
    const l = aoX ? d : w;
    for (const q of [-0.38, 0.38]) this.peca(this.M.wood, aoX ? 0.1 : l, 0.07, aoX ? l : 0.1, x + (aoX ? q * L : 0), 0.035, z + (aoX ? 0 : q * L));
    const n = Math.max(3, Math.round(l / 0.26));
    for (let k = 0; k < n; k++) {
      const q = ((k + 0.5) / n - 0.5) * l;
      const e = (this.rnd() - 0.5) * 0.06;
      this.peca(this.M.wood, aoX ? L : l / n - 0.03, 0.045, aoX ? l / n - 0.03 : L, x + (aoX ? e : q), 0.092, z + (aoX ? q : e));
    }
    this.solido(x - w / 2, 0, z - d / 2, x + w / 2, 0.12, z + d / 2);
    this.kit.contact(x, z, w * 1.25, d * 1.35, this.y0);
  }
  // O MOINHO de empurrar, parado: o pé de cantaria, as duas mós (a de baixo presa, a de cima solta), a calha de madeira em volta com a farinha que
  // sobrou, a moega em cima. A barra em que se empurrava partiu: fica o toco, e o resto no chão
  moinho(x: number, z: number, pedra: Pedra) {
    const { M } = this;
    pedra(1.62, 0.36, 1.16, x, this.y0 + 0.18, z);
    pedra(1.16, 0.355, 1.62, x, this.y0 + 0.178, z);
    const T = this.em(x, 0, z);
    const N = 22;
    const ad = (i: number, k = 1) => vezes(i % 3 ? PAU : PAU2, k * (0.82 + ((i * 5) % 4) * 0.08));
    // a calha (aduelas em pé) e a farinha no fundo dela
    this.roda([[1.0, 0.33], [1.04, 0.53]], N, (_k, i) => ad(i), T);
    this.roda([[0.97, 0.53], [1.04, 0.53]], N, (_k, i) => ad(i, 1.3), T);
    this.roda([[0.97, 0.4], [0.97, 0.53]], N, (_k, i) => ad(i, 0.6), T, true);
    this.roda([[0.76, 0.44], [0.97, 0.4]], N, (_k, i) => vezes(FARINHA, 0.5 + ((i * 5) % 7) * 0.05), T);
    for (const t of [0.37, 0.48]) this.roda([[1.022 + (t - 0.37) * 0.2, t], [1.026 + (t - 0.37) * 0.2, t + 0.035]], N, () => TOM.aro, T);
    // a mó de baixo, a fresta (encardida de farinha), a de cima, com os sulcos da picareta no alto dela
    this.roda([[0.78, 0.36], [0.79, 0.6], [0.75, 0.625]], N, (k, i) => vezes(MO, k ? 1.15 : 0.72 + (i % 2) * 0.16), T);
    this.roda([[0.72, 0.62], [0.72, 0.655]], N, () => vezes(FARINHA, 0.42), T);
    const C = this.em(x + 0.02, 0, z - 0.015);
    this.roda([[0.71, 0.65], [0.755, 0.675], [0.76, 0.87], [0.72, 0.905]], N, (k, i) => vezes(MO, k === 2 ? 1.4 : k ? 0.95 + (i % 2) * 0.2 : 0.7), C);
    this.roda([[0.72, 0.905], [0.45, 0.92], [0.15, 0.93]], N, (k, i) => vezes(MO, (i + k) % 3 ? 1.18 : 0.62), C);
    this.roda([[0.15, 0.7], [0.15, 0.93]], 10, () => vezes(MO, 0.2), C, true);
    this.roda([[0.767, 0.75], [0.767, 0.81]], N, () => vezes(TOM.ferro, 0.8), C);
    // a MOEGA: o cavalete de quatro pés em cima da mó, o funil de tábua
    const q = 0.4;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.vara(M.wood, V(x + sx * (q + 0.04), 0.9, z + sz * (q + 0.04)), V(x + sx * q, 1.5, z + sz * q), 0.075);
    for (const s of [-1, 1]) {
      this.vara(M.wood, V(x - q - 0.1, 1.32, z + s * q), V(x + q + 0.1, 1.32, z + s * q), 0.07);
      this.vara(M.wood, V(x + s * q, 1.25, z - q - 0.1), V(x + s * q, 1.25, z + q + 0.1), 0.07);
    }
    const [r0, y0, r1, y1] = [0.09, 1.1, 0.5, 1.72];
    const p = (k: number, r: number, y: number) => V(x + ([-1, 1, 1, -1][k % 4] * r), y, z + [-1, -1, 1, 1][k % 4] * r);
    for (let k = 0; k < 4; k++) {
      const n = p(k, 1, 0).add(p(k + 1, 1, 0)).multiplyScalar(0.5).sub(V(x, 0, z)).normalize();
      for (let j = 0; j < 3; j++) {
        const [t0, t1] = [j / 3, (j + 1) / 3];
        const R = (t: number) => r0 + (r1 - r0) * t;
        const Y = (t: number) => y0 + (y1 - y0) * t;
        this.quad(p(k, R(t0), Y(t0)), p(k + 1, R(t0), Y(t0)), p(k + 1, R(t1) - 0.006, Y(t1)), p(k, R(t1) - 0.006, Y(t1)), vezes(j % 2 ? PAU2 : PAU, 0.95 + ((k + j) % 3) * 0.1), n);
        this.quad(p(k, R(t0) - 0.03, Y(t0)), p(k + 1, R(t0) - 0.03, Y(t0)), p(k + 1, R(t1) - 0.03, Y(t1)), p(k, R(t1) - 0.03, Y(t1)), vezes(PAU2, 0.55), n.clone().negate());
      }
      this.vara(M.wood, p(k, r1 - 0.01, y1), p(k + 1, r1 - 0.01, y1), 0.055);
    }
    this.geo(new THREE.BoxGeometry(0.62, 0.02, 0.62).translate(x, 1.5, z), vezes(PAU2, 0.3)); // (o fundo escuro: vazia)
    // a BARRA partida: o toco preso na mó, com as farpas; o resto caiu ali mesmo
    this.vara(M.wood, V(x - 0.25, 0.985, z), V(x - 1.12, 0.985, z), 0.1);
    this.geo(new THREE.BoxGeometry(0.12, 0.13, 0.17).translate(x - 0.6, 0.96, z), vezes(TOM.ferro, 0.8));
    for (const [dy, dz, l] of [[0.025, 0.02, 0.16], [-0.02, -0.025, 0.1], [0.01, -0.03, 0.2]]) this.fita(V(x - 1.1, 0.985 + dy, z + dz), V(x - 1.12 - l, 0.985 + dy * 1.6, z + dz * 1.3), 0.03, vezes(PAU, 1.35));
    this.vara(M.wood, V(x - 0.35, 0.05, z + 1.38), V(x - 1.42, 0.05, z + 1.05), 0.1);
    for (const s of [-1, 1]) this.solido(s < 0 ? x - 1.04 : x - 0.72, 0, s < 0 ? z - 0.72 : z - 1.04, s < 0 ? x + 1.04 : x + 0.72, 0.53, s < 0 ? z + 0.72 : z + 1.04);
    this.solido(x - 0.7, 0.5, z - 0.7, x + 0.7, 0.93, z + 0.7);
    this.solido(x - 0.53, 0.9, z - 0.53, x + 0.53, 1.76, z + 0.53);
    this.solido(x - 1.32, 0.5, z - 0.08, x - 0.6, 1.05, z + 0.08);
    // o chão em volta: a trilha funda de quem empurrava, dando voltas, e a farinha pisada
    const m = this.kit.decal(4.0, 4.0, 'voltaMo', voltaTexture, x, this.y0 + 0.012, z, -Math.PI / 2);
    m.userData.merge = true;
  }
  // O COCHO DE PENEIRAR (de pé, encostado): a caixa comprida em quatro pernas, a farinha empedrada num canto, a peneira, a pá
  cochoFarinha(P: Muro, a0: number, a1: number) {
    const c = (a0 + a1) / 2;
    const L = a1 - a0;
    for (const s of [-1, 1]) {
      this.tabua(P, c, 0.75, 0.32 + s * 0.25, L, 0.22, 0.04);
      this.tabua(P, c + s * (L / 2 - 0.02), 0.74, 0.32, 0.04, 0.2, 0.46);
      for (const e of [-1, 1]) this.tabua(P, c + s * (L / 2 - 0.12), 0.33, 0.32 + e * 0.2, 0.08, 0.66, 0.08, { emPe: true });
      this.tabua(P, c + s * (L / 2 - 0.12), 0.22, 0.32, 0.06, 0.07, 0.38);
    }
    this.tabua(P, c, 0.645, 0.32, L, 0.035, 0.46);
    this.tabua(P, c, 0.22, 0.32, L - 0.26, 0.06, 0.06);
    // a farinha: rala num lado, um monte seco no outro
    const n = 8;
    const h = (k: number) => 0.675 + 0.13 * Math.exp(-(((k - 1.6) / 1.7) ** 2)) + (k % 2) * 0.008;
    for (let k = 0; k < n; k++) {
      const [e0, e1] = [a0 + 0.05 + ((L - 0.1) * k) / n, a0 + 0.05 + ((L - 0.1) * (k + 1)) / n];
      for (const [d0, d1, u0, u1] of [[0.1, 0.32, 0.03, 0], [0.32, 0.54, 0, 0.03]]) this.quad(em(P, e0, h(k) - u0, d0), em(P, e1, h(k + 1) - u0, d0), em(P, e1, h(k + 1) - u1, d1), em(P, e0, h(k) - u1, d1), vezes(FARINHA, 0.7 + (k % 3) * 0.08), V(0, 1, 0));
    }
    // a peneira, atravessada na borda, e o cabo da pá
    const q = em(P, a1 - 0.42, 0.865, 0.32);
    this.peneira(q.x, q.y, q.z, 0.26);
    this.fita(em(P, a0 + 0.3, 0.8, 0.3), em(P, a0 + 0.62, 0.98, 0.52), 0.035, vezes(PAU, 1.2));
    this.solidoEm(P, a0, a1, 0, 0.93, 0, 0.6);
    const r = em(P, c, 0, 0.32);
    this.kit.contact(r.x, r.z, P.eixo === 'z' ? 1.2 : L * 1.15, P.eixo === 'z' ? L * 1.15 : 1.2, this.y0);
  }
  peneira(x: number, y: number, z: number, r: number) {
    const T = this.em(x, y, z, { ry: this.rnd() * 6 });
    this.roda([[r, 0], [r, 0.085]], 13, (_k, i) => vezes(i % 4 ? PAU : PAU2, 1.15), T);
    this.roda([[r - 0.012, 0.02], [r - 0.012, 0.085]], 13, () => vezes(PAU2, 0.7), T, true);
    this.roda([[r - 0.012, 0.085], [r, 0.085]], 13, () => vezes(PAU, 1.4), T);
    this.roda([[0.001, 0.025], [r * 0.5, 0.025], [r - 0.01, 0.025]], 13, (k, i) => vezes(FARINHA, (i + k) % 2 ? 0.42 : 0.6), T);
  }
  // A VASSOURA de palha, encostada
  vassoura(P: Muro, a: number, h = 1.35) {
    const [pe, alto] = [em(P, a, 0.26, 0.24), em(P, a + 0.12, h, 0.05)];
    this.fita(pe, alto, 0.036, vezes(PAU, 1.15));
    const T = new THREE.Matrix4().compose(em(P, a - 0.028, 0, 0.29), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), alto.clone().sub(pe).normalize()), V(1, 1, 0.8));
    this.roda([[0.115, 0], [0.09, 0.14], [0.035, 0.32]], 8, (_k, i) => vezes(PANO.palha, i % 2 ? 0.55 : 0.85), T);
    this.solidoEm(P, a - 0.13, a + 0.15, 0, 1.0, 0, 0.3);
  }
  // O VARAL: dois braços de pau na parede, a corda frouxa e os sacos lavados, que ninguém recolheu (balançam pouco)
  varal(P: Muro, a0: number, a1: number, y: number, sacos: [number, number, number, Cor][]) {
    const D = 0.34;
    for (const a of [a0, a1]) {
      this.fita(em(P, a, y + 0.02, 0), em(P, a, y + 0.05, D + 0.05), 0.07, vezes(PAU, 0.95));
      this.fita(em(P, a, y - 0.24, 0.01), em(P, a, y + 0.02, D - 0.08), 0.05, vezes(PAU2, 0.9));
    }
    const at = (a: number) => {
      const t = (a - a0) / (a1 - a0);
      return y + 0.05 - 4 * 0.12 * t * (1 - t);
    };
    this.corda(Array.from({ length: 11 }, (_, i) => em(P, a0 + ((a1 - a0) * i) / 10, at(a0 + ((a1 - a0) * i) / 10), D)), 0.035, 0, CORDA);
    const n = P.eixo === 'z' ? V(P.n, 0, 0) : V(0, 0, P.n);
    for (const [a, w, h, c] of sacos) {
      // (a boca do saco dobrada por cima da corda, e a barra costurada)
      for (const [d, hh, k] of [[D + 0.022, h, 1], [D - 0.022, h * 0.94, 0.6]] as const) this.pano(em(P, a - w / 2, at(a - w / 2) + 0.012, d), em(P, a + w / 2, at(a + w / 2) + 0.012, d), em(P, a - w / 2 + 0.02, at(a) - hh, d), em(P, a + w / 2 - 0.01, at(a) - hh + 0.02, d), n, vezes(c, k), { pregas: 5, fundo: 0.014, solta: 0.022, fiadas: 2 });
      this.quad(em(P, a - w / 2 + 0.02, at(a) - h + 0.09, D + 0.05), em(P, a + w / 2 - 0.01, at(a) - h + 0.11, D + 0.05), em(P, a + w / 2 - 0.01, at(a) - h + 0.075, D + 0.05), em(P, a - w / 2 + 0.02, at(a) - h + 0.055, D + 0.05), vezes(c, 0.5), n);
    }
    this.solidoEm(P, a0 - 0.05, a1 + 0.05, y - 0.8, y + 0.08, 0, D + 0.08);
  }
  // A PILHA DE SACOS VAZIOS, dobrados
  vazios(x: number, y: number, z: number, n: number, ry = 0, w = 0.5, d = 0.4) {
    for (let k = 0; k < n; k++) {
      const c = [JUTA.a, JUTA.b, JUTA.a, JUTA.velha][(k * 3 + 1) % 4];
      this.geo(new THREE.BoxGeometry(w - this.rnd() * 0.12, 0.034, d - this.rnd() * 0.1).rotateX((this.rnd() - 0.5) * 0.05).rotateY(ry + (this.rnd() - 0.5) * 0.5).translate(x + (this.rnd() - 0.5) * 0.07, y + 0.02 + k * 0.038, z + (this.rnd() - 0.5) * 0.07), vezes(c, 0.7 + (k % 3) * 0.22));
    }
  }
  // O ENGRADADO de ripas (vazio, a palha da embalagem ainda dentro)
  engradado(x: number, z: number, w: number, h: number, d: number, o: { palha?: boolean; falta?: boolean } = {}) {
    const { M } = this;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.peca(M.wood, 0.07, h, 0.07, x + sx * (w / 2 - 0.035), h / 2, z + sz * (d / 2 - 0.035));
    const n = Math.max(2, Math.round(h / 0.2));
    for (let k = 0; k < n; k++) {
      const y = 0.09 + (k * (h - 0.14)) / (n - 1);
      for (const s of [-1, 1]) {
        if (!(o.falta && s > 0 && k === n - 1)) this.peca(M.wood, w + 0.02, 0.1, 0.025, x, y, z + s * (d / 2 + 0.005), 0, 0, o.falta && k === 1 ? 0.06 : 0);
        this.peca(M.wood, 0.025, 0.1, d - 0.02, x + s * (w / 2 + 0.005), y, z);
      }
    }
    this.geo(new THREE.BoxGeometry(w - 0.06, 0.03, d - 0.06).translate(x, 0.05, z), vezes(PAU2, 0.4));
    if (o.palha) {
      this.geo(new THREE.BoxGeometry(w - 0.09, 0.05, d - 0.09).translate(x, h * 0.62, z), vezes(PANO.palha, 0.5));
      this.fiapos(x, h * 0.64, z, Math.min(w, d) * 0.42, 16);
    }
    this.solido(x - w / 2 - 0.02, 0, z - d / 2 - 0.02, x + w / 2 + 0.02, h, z + d / 2 + 0.02);
    this.kit.contact(x, z, w * 1.6, d * 1.6, this.y0);
  }
  // fiapos de palha em volta de um ponto
  fiapos(x: number, y: number, z: number, r: number, n: number, monte = 0) {
    for (let k = 0; k < n; k++) {
      const a = this.rnd() * 6.28;
      const q = Math.sqrt(this.rnd()) * r;
      const b = this.rnd() * 6.28;
      const l = 0.09 + this.rnd() * 0.12;
      const p = V(x + Math.cos(a) * q, y + monte * (1 - (q / r) ** 2) + 0.015 + this.rnd() * 0.03, z + Math.sin(a) * q); // (`monte`: por cima do monte, seguindo a curva dele)
      this.fita(p, p.clone().add(V(Math.cos(b) * l, (this.rnd() - 0.4) * 0.05, Math.sin(b) * l)), 0.024, vezes(PANO.palha, 0.6 + this.rnd() * 0.5));
    }
  }
  // O MONTE DE PALHA, pisado: três ondas baixas e tortas e os fiapos por cima de tudo (liso, ele lia como uma moeda no chão)
  palha(x: number, z: number, r: number, h: number) {
    for (const [dx, dz, q] of [[0, 0, 1], [0.55, 0.3, 0.6], [-0.35, 0.5, 0.55]]) {
      const T = this.em(x + dx * r, 0, z + dz * r, { ry: this.rnd() * 6 });
      this.fofo([[r * q, 0.004], [r * q * 0.74, h * q * 0.6], [r * q * 0.4, h * q * 0.95], [0.001, h * q]], () => vezes(PANO.palha, 0.3 + this.rnd() * 0.42), T, dx * 9);
      this.fiapos(x + dx * r, h * q * 0.12, z + dz * r, r * q, q === 1 ? 46 : 20, h * q);
    }
    this.fiapos(x, 0, z, r * 1.7, 34);
  }
  // A COBERTA largada no chão por quem se levantou: um pano amarrotado, as dobras em ondas tortas, a beirada irregular
  coberta(x: number, y: number, z: number, w: number, l: number, ry: number, cor: Cor) {
    const [nu, nv] = [9, 11];
    const f = this.rnd() * 6;
    const h = (u: number, v: number) => {
      const borda = Math.min(1, 5 * Math.min(u, 1 - u, v, 1 - v));
      return 0.008 + borda * (0.03 + 0.05 * Math.abs(Math.sin(u * 5.2 + v * 3.1 + f)) + 0.045 * Math.abs(Math.sin(v * 7.3 - u * 2.4 + f)));
    };
    const p = (i: number, j: number) => {
      const [u, v] = [i / nu, j / nv];
      const a = (u - 0.5) * w * (0.86 + 0.16 * Math.sin(v * 5 + f)) + 0.05 * Math.sin(v * 9 + f);
      const b = (v - 0.5) * l * (0.92 + 0.1 * Math.sin(u * 6 + f));
      return V(x + Math.cos(ry) * a + Math.sin(ry) * b, y + h(u, v), z - Math.sin(ry) * a + Math.cos(ry) * b);
    };
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const k = h((i + 0.5) / nu, (j + 0.5) / nv) - h((i + 1.5) / nu, (j + 0.5) / nv);
        this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), vezes(cor, Math.max(0.45, Math.min(1.7, 1 - k * 22))), V(0, 1, 0), undefined, [[i / nu, j / nv], [(i + 1) / nu, j / nv], [(i + 1) / nu, (j + 1) / nv], [i / nu, (j + 1) / nv]].map(([u, v]) => [u * w, v * l]));
      }
  }
  // O CATRE: o estrado baixo em quatro pés, a cabeceira de duas tábuas, o colchão afundado, a coberta jogada para o lado de quem se levantou
  catre(P: Muro, a0: number, a1: number, o: { cor?: Cor; pf?: number } = {}) {
    const pf = o.pf ?? 0.8;
    const L = a1 - a0;
    const c = (a0 + a1) / 2;
    const d = 0.06 + pf / 2;
    for (const e of [-1, 1]) {
      this.tabua(P, c, 0.33, d + e * (pf / 2 - 0.03), L, 0.13, 0.05);
      this.tabua(P, a0 + 0.05, 0.2, d + e * (pf / 2 - 0.04), 0.08, 0.4, 0.08, { emPe: true });
      this.tabua(P, a1 - 0.05, 0.42, d + e * (pf / 2 - 0.04), 0.08, 0.84, 0.08, { emPe: true });
    }
    // (deitadas de lado a lado: a cabeceira e o pé)
    for (const [a, y, h] of [[a1 - 0.05, 0.5, 0.16], [a1 - 0.05, 0.72, 0.15], [a0 + 0.05, 0.33, 0.13]]) {
      const p = em(P, a, y, d);
      this.peca(this.M.wood, P.eixo === 'z' ? pf - 0.1 : 0.045, h, P.eixo === 'z' ? 0.045 : pf - 0.1, p.x, p.y, p.z);
    }
    this.colchao(P, a0 + 0.1, a1 - 0.1, 0.36, d, pf - 0.12);
    const t = em(P, a1 - 0.32, 0.47, d);
    this.dobrado(t.x, t.y, t.z, PANO.cru, P.eixo === 'z' ? 0.5 : 0.3, P.eixo === 'z' ? 0.3 : 0.5, 0.06);
    this.manta(P, a0 + 0.14, a0 + L * 0.6, 0.475, d - 0.25, d + pf / 2, 0.3, o.cor ?? PANO.azul);
    this.solidoEm(P, a0, a1, 0, 0.52, 0, d + pf / 2 + 0.03);
    this.solidoEm(P, a1 - 0.1, a1, 0, 0.84, 0, d + pf / 2);
    const p = em(P, c, 0, d);
    this.kit.contact(p.x, p.z, P.eixo === 'z' ? 1.7 : L * 1.2, P.eixo === 'z' ? L * 1.2 : 1.7, this.y0);
  }
  // A CORTINA de lona crua: um poste solto num pé de pedra, a vara dele até a parede, o pano meio corrido (balança devagar)
  cortina(P: Muro, a: number, d1: number, y: number, d0: number, dp: number, cor: Cor) {
    const [pe, topo] = [em(P, a, 0.05, d1), em(P, a, y + 0.12, d1)];
    this.vara(this.M.wood, pe, topo, 0.1);
    this.roda([[0.2, 0], [0.19, 0.09], [0.1, 0.13]], 8, (k, i) => vezes([0.22, 0.2, 0.17], k ? 1.2 : 0.75 + (i % 3) * 0.12), this.em(pe.x, 0, pe.z));
    this.vara(this.M.wood, em(P, a, y, 0), em(P, a, y + 0.02, d1 + 0.14), 0.055);
    const n = P.eixo === 'z' ? V(0, 0, 1) : V(1, 0, 0);
    this.pano(em(P, a, y - 0.03, d0), em(P, a, y - 0.03, dp), em(P, a, 0.08, d0 + 0.03), em(P, a, 0.13, dp - 0.1), n, cor, { pregas: 9, fundo: 0.045, solta: 0.035, fiadas: 3 });
    for (let k = 0; k < 6; k++) this.geo(new THREE.BoxGeometry(0.05, 0.1, 0.09).translate(...(em(P, a, y - 0.01, d0 + 0.05 + ((dp - d0 - 0.1) * k) / 5).toArray() as [number, number, number])), vezes(cor, 0.7)); // (os laços)
    this.solidoEm(P, a - 0.07, a + 0.07, 0, y, d0, dp);
    this.solidoEm(P, a - 0.18, a + 0.18, 0, 0.14, d1 - 0.18, d1 + 0.18);
    this.solidoEm(P, a - 0.06, a + 0.06, 0, y + 0.1, d1 - 0.06, d1 + 0.06);
    this.solidoEm(P, a - 0.04, a + 0.04, y - 0.05, y + 0.06, 0, d1 + 0.16, false); // (o varão: o dado bate nele; quem anda passa por baixo)
    this.kit.contact(pe.x, pe.z, 0.7, 0.7, this.y0);
  }
  // A ESCORA: o pau grosso do chão até uma parede, com a sapata e a cunha
  escora(P: Muro, a: number, y: number, longe: number) {
    const [pe, alto] = [em(P, a, 0.09, longe), em(P, a, y, 0.1)];
    this.vara(this.M.wood, pe, alto, 0.15);
    const s = em(P, a, 0.04, longe + 0.03);
    this.peca(this.M.wood, P.eixo === 'x' ? 0.42 : 0.5, 0.08, P.eixo === 'x' ? 0.5 : 0.42, s.x, s.y, s.z);
    const n = 6;
    for (let k = 0; k < n; k++) this.solidoEm(P, a - 0.1, a + 0.1, 0, 0.1 + ((n - k) / n) * y, (k * longe) / n, ((k + 1) * longe) / n + 0.05);
    this.solidoEm(P, a - 0.21, a + 0.21, 0, 0.14, longe - 0.22, longe + 0.28);
    this.kit.contact(s.x, s.z, 0.8, 0.9, this.y0);
  }
  // A ZORRA: o trenó de arrastar carga, vazio, em cima de três rolos
  zorra(x: number, z: number, L = 2.2, w = 0.95) {
    const { M } = this;
    for (const q of [-0.36, 0.04, 0.4]) this.geo(new THREE.CylinderGeometry(0.075, 0.075, w + 0.35, 8).rotateZ(Math.PI / 2).translate(x + q * 0.12, 0.075, z + q * L), vezes(PAU2, 0.9 + q * 0.3));
    for (const s of [-1, 1]) {
      this.vara(M.wood, V(x + s * (w / 2 - 0.09), 0.235, z - L / 2 + 0.2), V(x + s * (w / 2 - 0.09), 0.235, z + L / 2), 0.17);
      this.vara(M.wood, V(x + s * (w / 2 - 0.09), 0.23, z - L / 2 + 0.26), V(x + s * (w / 2 - 0.09), 0.4, z - L / 2 - 0.05), 0.15); // (a ponta virada para cima)
    }
    this.vara(M.wood, V(x - w / 2 + 0.03, 0.4, z - L / 2 - 0.02), V(x + w / 2 - 0.03, 0.4, z - L / 2 - 0.02), 0.09);
    const n = 6;
    for (let k = 0; k < n; k++) if (k !== 3) this.peca(M.wood, w, 0.05, (L - 0.5) / n - 0.05, x + (this.rnd() - 0.5) * 0.05, 0.345, z - L / 2 + 0.5 + ((k + 0.5) * (L - 0.5)) / n, (this.rnd() - 0.5) * 0.05);
    this.solido(x - w / 2 - 0.17, 0, z - L / 2 - 0.1, x + w / 2 + 0.17, 0.46, z + L / 2);
    this.kit.contact(x, z, w * 1.7, L * 1.25, this.y0);
  }
  // A ESCADA DE MÃO, de `a` até `b`
  escada(a: THREE.Vector3, b: THREE.Vector3, lado: THREE.Vector3, L = 0.22) {
    for (const s of [-L, L]) this.vara(this.M.wood, a.clone().addScaledVector(lado, s), b.clone().addScaledVector(lado, s), 0.08);
    const n = Math.floor((a.distanceTo(b) - 0.3) / 0.34);
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, (0.28 + i * 0.34) / a.distanceTo(b));
      this.vara(this.M.wood, p.clone().addScaledVector(lado, -L - 0.03), p.clone().addScaledVector(lado, L + 0.03), 0.055);
    }
  }
  // O COCHO DE CAL dos pedreiros: a masseira baixa, a massa que secou rachada dentro, a enxada
  cochoCal(x: number, z: number, w: number, d: number) {
    const { M } = this;
    for (const s of [-1, 1]) {
      this.peca(M.wood, w, 0.24, 0.045, x, 0.13, z + s * (d / 2), 0, s * 0.18);
      this.peca(M.wood, 0.045, 0.24, d, x + s * (w / 2), 0.13, z, 0, 0, -s * 0.18);
    }
    const n = 5;
    for (let k = 0; k < n; k++) this.geo(new THREE.BoxGeometry(w / n - 0.012, 0.05, d - 0.05).translate(x - w / 2 + ((k + 0.5) * w) / n, 0.13 + (k % 2) * 0.012, z), vezes([0.27, 0.3, 0.33], 0.8 + ((k * 3) % 4) * 0.08));
    this.fita(V(x + 0.1, 0.16, z), V(x + w / 2 + 0.75, 0.42, z - 0.12), 0.04, vezes(PAU, 1.1));
    this.solido(x - w / 2 - 0.05, 0, z - d / 2 - 0.05, x + w / 2 + 0.05, 0.34, z + d / 2 + 0.05);
    this.kit.contact(x, z, w * 1.5, d * 1.7, this.y0);
  }
}

// a volta de quem empurrava o moinho: a pedra alisada num anel largo e, por dentro, a farinha pisada (dois véus chapados; sem traço: traço é giz)
let voltaT: THREE.CanvasTexture | null = null;
function voltaTexture() {
  return (voltaT ??= tela(96, (x, y) => {
    const [dx, dy] = [(x - 47.5) / 24, (y - 47.5) / 24]; // (em metros)
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const m = 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7) + 0.03 * Math.sin(a * 11 + 2);
    if (r < 1.06) return r < 0.6 ? null : 'rgba(12,10,8,0.62)'; // (a sombra embaixo da calha: chapada, que a mancha de contato, esticada, virava xadrez)
    if (r < 1.3 + m * 2.4) return 'rgba(116,130,146,0.5)';
    if (r > 1.42 + m && r < 1.84 + m) return Math.sin(a * 2 + 0.6) > -0.8 ? 'rgba(80,73,62,0.46)' : null;
    return null;
  }));
}
// a FARINHA derramada: um véu torto e, no meio, onde ela ficou grossa
let farT: THREE.CanvasTexture | null = null;
function farinhaTexture() {
  return (farT ??= tela(48, (x, y) => {
    const [dx, dy] = [(x - 23.5) / 23.5, (y - 23.5) / 23.5];
    const a = Math.atan2(dy, dx);
    const R = 0.74 + 0.13 * Math.sin(a * 2 + 0.4) + 0.08 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9);
    const r = Math.hypot(dx, dy) / R;
    if (r > 1) return null;
    return r < 0.45 + 0.08 * Math.sin(a * 4) ? 'rgba(146,164,184,0.74)' : 'rgba(112,125,140,0.47)';
  }));
}
function tela(n: number, ponto: (x: number, y: number) => string | null) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = ponto(x, y);
      if (!k) continue;
      g.fillStyle = k;
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const noChao = (kit: Kit, key: string, tex: () => THREE.Texture, w: number, d: number, x: number, y: number, z: number, rz: number) => {
  const m = kit.decal(w, d, key, tex, x, y + 0.013, z, -Math.PI / 2, 0, rz);
  m.userData.merge = true;
};

// ══ SALA 28 · O CONTRAPESO («O MOINHO»): antes de a Casa pesar aqui, moía-se. O grão chegava em saco, dava-se volta à mó no braço, e a farinha descia pelo
// elevador. Tudo fica na metade de trás da entrada (x menor que 3), no canto do fundo do patamar e na ponta sem saída lá embaixo: a borda dos poços, o
// píer, o cesto, a mureta, o banco da placa e a escadinha ficam limpos ══
export function propsContrapeso(kit: Kit, pedra: Pedra) {
  const p = new Oficio(kit, 28222);
  const F: Muro = { eixo: 'x', w: 2, n: -1 };
  const N: Muro = { eixo: 'x', w: -9, n: 1 };

  // 1 · O MOINHO, bem na frente de quem entra, longe da borda. Parou porque a barra partiu, e já não havia quem a trocasse
  p.moinho(-1.55, -5.35, pedra);

  // 2 · O GRÃO POR MOER (a parede do oeste, embaixo da tocha): os sacos num estrado, um aberto, um que murchou
  p.estrado(-3.48, -1.95, 0.96, 2.3);
  for (const [x, z, ry, t, s, c] of [[-3.62, -2.74, 1.45, 0.05, 1, JUTA.a], [-3.6, -2.02, 1.7, -0.07, 1.06, JUTA.b], [-3.62, -1.3, 1.5, 0.1, 0.98, JUTA.a]] as const) p.saco2(x, z, { ry, tomba: t, s, cor: c, y: 0.115 });
  p.sacoDeitado(-2.78, 0, -1.32, 1.15, 1, JUTA.b); // (o que escorregou para fora do estrado)
  p.solido(-3.12, 0, -1.72, -2.42, 0.37, -0.88);
  kit.contact(-2.78, -1.3, 1.1, 1.2);
  p.saco2(-2.92, -2.5, { ry: 0.35, s: 0.96, boca: 'aberta', cor: JUTA.a });
  p.saco2(-3.48, -0.34, { ry: 2, tomba: 0.12, boca: 'murcha', cor: JUTA.b });
  noChao(kit, 'farinha', farinhaTexture, 1.3, 1.15, -2.62, 0, -2.75, 0.5);

  // 3 · O COCHO DE PENEIRAR (à esquerda de quem entra): a farinha empedrou no canto; os aventais ainda nos pregos, a vassoura
  p.cochoFarinha(F, -3.75, -2.05);
  const t = p.cabide(F, -3.7, -2.1, 1.66, 4, 1);
  p.capa(F, t[0], 1.68, PANO.cru, { alto: 0.74, larg: 0.44 });
  p.toalha(F, t[2], 1.68, 0.36, 0.66, JUTA.b);
  p.solidoEm(F, -3.75, -2.05, 0.93, 1.78, 0, 0.14, false);
  p.vassoura(F, -1.72);
  noChao(kit, 'farinha', farinhaTexture, 1.7, 0.9, -2.75, 0, 1.02, 0.1);

  // 4 · OS SACOS LAVADOS (a parede do fundo): o varal que ninguém recolheu; embaixo, os dobrados e o cesto
  p.varal(N, -1.35, 2.35, 1.82, [[-0.92, 0.52, 0.74, JUTA.a], [-0.44, 0.5, 0.62, JUTA.b], [0.98, 0.54, 0.78, JUTA.a], [1.98, 0.24, 0.8, JUTA.b]]);
  p.vazios(0.4, 0, -8.55, 8, 0.06, 0.66, 0.48);
  p.solido(0.06, 0, -8.82, 0.74, 0.37, -8.28);
  kit.contact(0.4, -8.55, 1.1, 0.9);
  p.cesto(1.28, -8.52, { r: 0.27, h: 0.36, cheio: JUTA.b });

  // 5 · A FARINHA PRONTA (o canto do fundo do patamar): a pilha que esperava descer, e o carrinho de quem a trazia
  p.estrado(20.55, -8.42, 1.55, 0.95);
  for (const [x, y, z, ry, s] of [[20.15, 0.115, -8.42, Math.PI / 2, 1], [20.62, 0.115, -8.4, Math.PI / 2 + 0.06, 1.02], [21.08, 0.115, -8.44, Math.PI / 2 - 0.05, 0.98], [20.38, 0.42, -8.42, Math.PI / 2 - 0.08, 1], [20.86, 0.42, -8.4, Math.PI / 2 + 0.05, 1]] as const) p.sacoDeitado(x, y, z, ry + Math.PI, s, x > 20.6 && y < 0.3 ? JUTA.b : JUTA.a);
  p.solido(19.85, 0.1, -8.87, 21.33, 0.46, -7.98);
  p.solido(20.1, 0.4, -8.85, 21.14, 0.76, -8.0);
  p.carrinho(18.75, -8.2, 1);
  p.vazios(18.72, 0.55, -8.35, 3, 0.3);
  noChao(kit, 'farinha', farinhaTexture, 1.5, 1.0, 19.6, 0, -7.55, 1.2);

  // 6 · A PONTA SEM SAÍDA, lá embaixo: o que a água estragou, e ninguém subiu de volta
  p.y0 = -2.4;
  p.tina(21.06, -1.06, { r: 0.35, h: 0.86, barriga: 1.1, tampo: true });
  p.tina(20.98, -0.2, { r: 0.33, h: 0.8, barriga: 1.1, nivel: 0.45 });
  p.saco2(20.28, -1.1, { ry: 0.8, tomba: 0.12, cor: JUTA.velha, s: 0.95, boca: 'murcha' });
  p.engradado(20.95, 1.52, 0.8, 0.52, 0.62, { falta: true });
  p.cesto(20.1, 1.62, { r: 0.24, h: 0.3 });
  p.y0 = 0;
  p.acaba([-4, -9, 21.5, 2]); // (as paredes da sala, `G` em c2contrapeso.ts: as sombras de contato não passam delas)
}

// ══ SALA 29 · A CASA DAS MÁQUINAS («ONDE DORMI»): a máquina não podia ficar sozinha, e quem cuidava dela dormia ao pé da porta de carga, no canto mais seco.
// No meio da descida, a cama de quem veio depois (a folha p20): essa ganha só o que ela usava. A grade dos postes, os cestos, as três tochas da parede, as
// rachaduras, o nicho e o relevo do E ficam limpos ══
export function propsMaquinas(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; YL: number; LOW: number; PX1: number; PZ0: number }) {
  const { X0, X1, Z0, Z1, YL, LOW, PX1, PZ0 } = o;
  const p = new Oficio(kit, 29222);

  // 1 · NO DESCANSO, a cama dela: a coberta aberta no pano, a cabeça onde a parede encardiu, a água e a tigela no canto
  p.y0 = YL;
  const W: Muro = { eixo: 'z', w: X0, n: 1 };
  p.coberta(X0 + 0.66, 0.026, -18.2, 0.62, 0.95, 0.16, PANO.azul);
  p.dobrado(X0 + 0.68, 0.026, -19.0, PANO.cru, 0.4, 0.26, 0.2);
  p.encosto(W, -18.75, 0.86, 0.86);
  p.pote(X0 + 0.26, -19.66, 0.32, { cor: BARRO.b });
  p.pote(X0 + 0.24, -19.36, 0.07, { tipo: 'tigela', cor: BARRO.a });

  // 2 · NO PATAMAR, encostado na parede da entrada: a trouxa e a esteira de quem chegava para o turno
  p.y0 = 0;
  p.trouxa(4.95, 0, Z1 - 0.38, 0.3, PANO.cinza);
  p.esteiraRolo(5.5, 0, Z1 - 0.3, 0.86, 0.13, { ry: -Math.PI / 2 });
  p.solido(5.33, 0, Z1 - 0.47, 5.67, 0.9, Z1);

  // 3 · O CANTO DE QUEM CUIDAVA DA RODA (o fundo do salão, junto da porta de carga): o catre, a cortina de lona, os pregos, a bilha no banquinho
  p.y0 = LOW;
  const L: Muro = { eixo: 'z', w: X1, n: -1 };
  const N: Muro = { eixo: 'x', w: Z0, n: 1 };
  p.catre(L, -19.45, -17.5, { cor: PANO.azul });
  p.cortina(L, -16.95, 1.85, 2.12, 0.06, 1.12, PANO.cru);
  p.encosto(L, -18.2, 0.98, 1);
  p.sandalias(X1 - 1.18, 0, -18.35, 1.2, 1.2);
  const t = p.cabide(N, 13.55, 14.95, 1.66, 4, 3);
  p.capa(N, t[1], 1.68, PANO.verde, { alto: 1.0, larg: 0.52 });
  p.trouxa(t[2] + 0.03, 1.36, Z0 + 0.13, 0.1, PANO.cinza, false);
  p.solidoEm(N, 13.55, 14.95, 1.3, 1.76, 0, 0.24, false);
  p.banquinho(X1 - 1.25, Z0 + 0.42, { r: 0.2, h: 0.4 });
  p.pote(X1 - 1.3, Z0 + 0.42, 0.28, { y: 0.4, cor: BARRO.a });
  p.pote(X1 - 1.14, Z0 + 0.4, 0.06, { tipo: 'tigela', y: 0.4, cor: BARRO.b });
  p.solido(X1 - 1.42, 0.4, Z0 + 0.3, X1 - 1.05, 0.68, Z0 + 0.54, false);
  p.engradado(X1 - 0.42, Z0 + 0.36 - 0.02, 0.62, 0.42, 0.5);
  p.dobrado(X1 - 0.42, 0.42, Z0 + 0.34, PANO.terra, 0.42, 0.32, 0.1);

  // 4 · O BANCO DE OLHAR A LUZ (a face do patamar, de frente para o facho e a chuva): o único céu que eles tinham
  const E: Muro = { eixo: 'z', w: PX1, n: 1 };
  const b = p.banco(E, -2.3, -0.35, { prof: 0.38 }) - LOW;
  p.encosto(E, -1.75, 1.0, 1);
  p.encosto(E, -0.95, 0.94, 0.92);
  p.pote(PX1 + 0.24, -0.62, 0.075, { tipo: 'tigela', y: b, cor: BARRO.a });
  p.manta(E, -2.15, -1.6, b + 0.004, 0.06, 0.44, 0.24, PANO.terra);
  p.solidoEm(E, -2.2, -1.55, 0.2, b + 0.06, 0, 0.5, false);

  // 5 · A GRAXA DA RODA (a face do patamar, embaixo da tocha): a tina, os trapos no banco, o balde; o carrinho vazio ficou junto da porta de carga
  const S: Muro = { eixo: 'x', w: PZ0, n: -1 };
  const s = p.banco(S, -2.35, -0.75, { h: 0.5, prof: 0.4 }) - LOW;
  p.dobrado(-1.95, s, PZ0 - 0.25, JUTA.velha, 0.36, 0.28, 0.2);
  p.manta(S, -1.45, -1.02, s + 0.004, 0.06, 0.46, 0.2, JUTA.velha, 0.006);
  p.solidoEm(S, -2.2, -0.95, 0.25, s + 0.12, 0, 0.52, false);
  p.tina(0.02, PZ0 - 0.5, { r: 0.34, h: 0.46, nivel: 0.55 });
  p.balde(0.72, PZ0 - 0.36, { ry: 1.1 });
  p.carrinho(X1 - 0.62, -7.2, 1);
  p.y0 = 0;
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 37 · A LACUNA («O CARACOL»): a pedra chegava arrastada, embrulhada em palha, e a Casa ainda se levantava em volta. A parede do fundo ganha a ordem
// das outras (o friso na altura da galeria, as lesenas embaixo das vigas) e, por cima da porta, o ANDAIME de quem a rejuntava e não acabou. O chão entre o pé
// da escada, a balança, a estela e a porta fica limpo; em volta das cordas e dos pratos, nada; NENHUMA corda nem pedra solta na sala inteira ══
export function propsLacuna(kit: Kit, pedra: Pedra, o: { X0: number; X1: number; Z0: number; Z1: number; GAL: number; GZ: number; estelaZ: number }) {
  const { X0, X1, Z0, Z1, GAL, GZ, estelaZ } = o;
  const p = new Oficio(kit, 37222);
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => p.solido(x0, y0, z0, x1, y1, z1, rect);

  // 1 · A PAREDE: o FRISO continua a cornija da galeria pela sala (no oeste e no fundo) e as LESENAS descem das mísulas das vigas até o chão
  const FY = GAL - 0.08;
  pedra(0.15, 0.17, GZ - Z0, X0 + 0.075, FY, (GZ + Z0) / 2);
  pedra(X1 - X0 - 0.3, 0.17, 0.15, 0, FY, Z0 + 0.075);
  caixa(X0, FY - 0.085, Z0, X0 + 0.15, FY + 0.085, GZ);
  caixa(X0, FY - 0.085, Z0, X1, FY + 0.085, Z0 + 0.15);
  const lesena = (x: number, z: number, nx: number, nz: number, topo: number) => {
    const w = 0.52;
    const d = 0.1;
    const bloco = (l: number, h: number, e: number, y: number, fuste = false) => pedra(nx ? e : l, h, nz ? e : l, x + (nx * e) / 2, y, z + (nz * e) / 2, fuste);
    bloco(w, FY - 0.085 - 0.26, d, 0.26 + (FY - 0.085 - 0.26) / 2, true);
    bloco(w, topo - FY - 0.085, d, (topo + FY + 0.085) / 2, true);
    bloco(w + 0.14, 0.26, d + 0.05, 0.13);
    bloco(w + 0.1, 0.14, d + 0.04, topo - 0.07);
    const q = (w + 0.14) / 2;
    if (nx) caixa(Math.min(x, x + nx * 0.15), 0, z - q, Math.max(x, x + nx * 0.15), topo, z + q, true);
    else caixa(x - q, 0, Math.min(z, z + nz * 0.15), x + q, topo, Math.max(z, z + nz * 0.15), true);
  };
  for (const z of [-4.6, -10.0, -15.6]) lesena(X0, z, 1, 0, 8.41);
  lesena(X1, -15.6, -1, 0, 8.41);
  for (const x of [-4.75, 4.75]) lesena(x, Z0, 0, 1, 9.5);

  // 2 · O ANDAIME, por cima da porta e à esquerda dela: os braços de pau escorados na parede, o estrado, o segundo lanço, a escada de mão, a lona
  const F: Muro = { eixo: 'x', w: Z0, n: 1 };
  const D = 1.0; // (o fundo do estrado)
  const y1 = GAL + 0.12;
  const y2 = GAL + 2.15;
  const pos = [-4.2, -2.3, -0.4, 1.5];
  // (madeira NOVA, clara, na malha das cores: a do kit, escura, se perdia na parede a 17 m; daqui de baixo ninguém chega a menos de 4 m dela)
  const nova = [0.5, 0.45, 0.35];
  const pau = (a: THREE.Vector3, b2: THREE.Vector3, w: number, k = 1, d = w) => {
    const v = b2.clone().sub(a);
    p.geo(new THREE.BoxGeometry(w, v.length(), d).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())).translate((a.x + b2.x) / 2, (a.y + b2.y) / 2, (a.z + b2.z) / 2), vezes(nova, k));
  };
  const prancha = (a0: number, a1: number, y: number, d: number, h: number, Ld: number, k = 1) => p.geo(new THREE.BoxGeometry(a1 - a0, h, Ld).translate((a0 + a1) / 2, y, Z0 + d), vezes(nova, k));
  for (const [k, x] of pos.entries()) {
    pau(em(F, x, y1 - 0.08, 0), em(F, x, y1 - 0.08, D + 0.18), 0.13, 0.9);
    pau(em(F, x, y1 - 1.05, 0.03), em(F, x, y1 - 0.14, D - 0.12), 0.12, 0.8);
    pau(em(F, x, y1 - 0.2, D), em(F, x, k < 2 ? y2 + 0.95 : y1 + 1.12, D), 0.13, 1.05);
    if (k < 2) pau(em(F, x, y2 - 0.07, 0), em(F, x, y2 - 0.07, D + 0.15), 0.12, 0.9);
  }
  for (let k = 0; k < 4; k++) prancha(-4.4 + (k % 2) * 0.05, 1.7 - (k === 2 ? 0.45 : 0), y1 + 0.02, 0.17 + k * 0.245, 0.06, 0.225, 0.85 + (k % 3) * 0.12);
  for (let k = 0; k < 4; k++) prancha(-4.42 + (k % 2) * 0.06, -2.08, y2 + 0.02, 0.17 + k * 0.245, 0.06, 0.225, 0.85 + ((k + 1) % 3) * 0.12);
  prancha(-4.35, 1.65, y1 + 1.0, D + 0.08, 0.14, 0.045, 1.1);
  prancha(-4.3, 1.62, y1 + 0.13, D + 0.08, 0.19, 0.04, 0.95); // (o rodapé: nada cai na cabeça de quem passa)
  prancha(-4.35, -2.15, y2 + 0.82, D + 0.08, 0.12, 0.045, 1.1);
  pau(em(F, 1.45, y1 + 0.15, D + 0.1), em(F, -0.35, y1 + 0.95, D + 0.1), 0.09, 0.95);
  for (const q of [0.24, 0.68]) pau(em(F, -0.95, y1 + 0.05, q), em(F, -1.72, y2 + 0.72, q), 0.085, 1.1);
  for (let k = 0; k < 8; k++) {
    const u = 0.1 + k * 0.105;
    pau(em(F, -0.95 - 0.77 * u, y1 + 0.05 + (y2 - y1 + 0.67) * u, 0.22), em(F, -0.95 - 0.77 * u, y1 + 0.05 + (y2 - y1 + 0.67) * u, 0.7), 0.055, 0.9);
  }
  caixa(-4.4, y1 - 0.2, Z0, 1.7, y1 + 0.05, Z0 + D + 0.2);
  caixa(-4.4, y2 - 0.15, Z0, -2.1, y2 + 0.05, Z0 + D + 0.2);
  // a lona do pó: a grande fechando o lanço de cima, a outra jogada por cima do guarda-corpo (balançam devagar)
  const n = V(0, 0, 1);
  const lona = (a0: number, a1: number, y: number, h: number, c: Cor) => {
    p.pano(em(F, a0, y, D + 0.13), em(F, a1, y, D + 0.13), em(F, a0 + 0.06, y - h, D + 0.18), em(F, a1 + 0.02, y - h * 0.86, D + 0.18), n, c, { pregas: Math.round((a1 - a0) / 0.2), fundo: 0.045, solta: 0.05, fiadas: 3 });
    p.quad(em(F, a0, y, D + 0.13), em(F, a1, y, D + 0.13), em(F, a1, y, D - 0.02), em(F, a0, y, D - 0.02), vezes(c, 1.1), V(0, 1, 0));
    p.quad(em(F, a0, y, D - 0.02), em(F, a1, y, D - 0.02), em(F, a1, y - 0.35, D - 0.03), em(F, a0, y - 0.3, D - 0.03), vezes(c, 0.6), V(0, 0, -1));
  };
  lona(-4.12, -2.42, y2 + 0.9, 1.95, vezes(PANO.cru, 1.15));
  lona(-0.3, 0.75, y1 + 1.08, 1.5, PANO.cru);
  // (a tocha do alto, do lado que falta rejuntar, irmã das duas da galeria: sem ela a parede do fundo é um breu de cima, e o andaime não se lê)
  kit.torch(2.45, GAL + 1.75, Z0 + 0.05, 0, 1, 1.7);
  kit.soot(2.45, GAL + 2.1, Z0, 0, 1, 0.7, 1.0);
  p.y0 = y1 + 0.05;
  p.balde(-2.0, Z0 + 0.4, { solido: false });
  p.tina(1.1, Z0 + 0.45, { r: 0.3, h: 0.34, nivel: 0.7, solido: false });
  p.y0 = 0;

  // 3 · A OBRA NO CHÃO (o canto do fundo, à esquerda): as tábuas que ainda iam subir, o cocho com a cal que secou, o balde
  p.tabuas(X0 + 0.5, -16.75, { n: 4, L: 2.1, cols: 3, larg: 0.23 });
  p.cochoCal(-4.65, Z0 + 0.62, 1.05, 0.55);
  p.balde(-3.72, Z0 + 0.42, { ry: 2 });

  // 4 · AS COSTAS DA ESTELA: as escoras de quando a levantaram, o banco de quem esperava a vez de escrever, a bacia e os panos de limpar a mão
  const C: Muro = { eixo: 'x', w: estelaZ, n: -1 };
  p.tabua(C, -1.25, 2.02, 0.08, 5.7, 0.2, 0.08);
  for (const x of [-3.75, 1.35]) p.escora(C, x, 2.0, 1.45);
  const b = p.banco(C, -3.2, -1.15, { d: 0.19 });
  p.encosto(C, -2.72, 1.02, 1);
  p.encosto(C, -1.75, 0.96, 0.95);
  p.dobrado(-2.25, b, estelaZ - 0.36, PANO.terra, 0.34, 0.27, 0.15);
  const t = p.cabide(C, -0.85, 0.55, 1.56, 4, 2);
  p.toalha(C, t[0], 1.58, 0.36, 0.72, PANO.cru);
  p.toalha(C, t[1], 1.58, 0.3, 0.54, PANO.cinza);
  p.toalha(C, t[3], 1.58, 0.34, 0.66, vezes(PANO.cru, 0.8));
  p.solidoEm(C, -0.9, 0.6, 0.86, 1.66, 0, 0.16, false);
  p.banquinho(-0.1, estelaZ - 0.46, { r: 0.22, h: 0.44 });
  p.pote(-0.1, estelaZ - 0.46, 0.13, { tipo: 'tigela', y: 0.44, cor: BARRO.a });
  p.solido(-0.28, 0.44, estelaZ - 0.64, 0.08, 0.58, estelaZ - 0.28, false);
  p.balde(0.55, estelaZ - 0.42, { ry: 0.6 });

  // 5 · ONDE A CARGA CHEGAVA (embaixo da galeria): a zorra vazia no recanto da escada; do outro lado, os engradados e a palha em que a pedra vinha
  p.zorra(3.55, GZ - 1.45, 2.1, 0.9);
  p.engradado(X0 + 0.62, GZ - 0.5, 0.95, 0.72, 0.72, { palha: true });
  p.engradado(X0 + 1.72, GZ - 0.46, 0.8, 0.5, 0.62, { palha: true, falta: true });
  p.palha(X0 + 0.75, GZ - 1.55, 0.55, 0.2);

  // 6 · NA GALERIA, quem assistia: a almofada no banco de pedra, a capa no prego, os dois banquinhos puxados para a beira
  p.y0 = GAL;
  const G: Muro = { eixo: 'x', w: Z1, n: -1 };
  p.dobrado(-5.65, 0.47, Z1 - 0.45, PANO.verde, 0.42, 0.34, 0.08);
  p.pote(-4.62, Z1 - 0.44, 0.075, { tipo: 'tigela', y: 0.47, cor: BARRO.a });
  const g = p.cabide(G, -6.2, -5.1, 1.7, 3, 1);
  p.capa(G, g[0], 1.72, PANO.terra, { alto: 0.95, larg: 0.46 });
  p.solidoEm(G, -6.2, -5.1, 0.75, 1.8, 0, 0.16, false);
  p.banquinho(-5.75, -0.72, { r: 0.19, h: 0.4 });
  p.banquinho(-5.05, -0.62, { r: 0.18, h: 0.38 });
  p.y0 = 0;
  p.acaba([X0, Z0, X1, Z1]);
}
