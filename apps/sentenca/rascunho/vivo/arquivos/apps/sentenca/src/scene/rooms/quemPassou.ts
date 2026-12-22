// AS COISAS DE QUEM PASSOU, nas salas do capítulo 1 (cenógrafo, 22/12, docs/props_salas.md; pedido do Pedro: «mais objetos espalhados e mais vida»). As
// peças da `Vida` (c4vida.ts: o balde, a bilha, o cesto, a esteira, o pano que balança...) e as que faltavam: o banco gasto, a trouxa, a capa no prego, a
// corda da fila, a marca de quem se encostou, a tarimba de corrente, a toalha, a tina virada, a linha d'água.
// O CUSTO, por sala: UMA malha com tudo o que tem cor ou balança, a madeira em duas (o veio deitado e o em pé), as marcas de parede numa por desenho, e uma
// malha INVISÍVEL com as caixas do que é sólido (a mira do dado para nela, em vez de atravessar o objeto; nada a desenhar).
// AS REGRAS (o jogador está aprendendo o que importa): tudo fosco e cru (barro, linho, madeira velha), abaixo da altura das escritas; nenhuma palavra, ponto,
// tracinho de contagem nem moldura; nada redondo sobre um pé (é braseiro), nada tecido de cor viva (é pano que queima), nenhum papel (é folha dela).
import * as THREE from 'three';
import { lambert, type Kit } from '../kit';
import { Batch } from '../peso';
import { coisa } from '../textures';
import { pintaObra } from '../coisas';
import type { C4Mats } from './c4kit';
import { TOM, Vida } from './c4vida';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Cor = readonly number[];
const vezes = (c: Cor, k: number) => c.map((v) => v * k);
// os panos daqui são crus e desbotados (a cor viva é dos estandartes que queimam)
// (e puxados para o cinza-oliva: à luz da tocha a paleta leva um marrom avermelhado direto ao vermelho dos estandartes)
export const PANO = { cru: [0.42, 0.37, 0.27], terra: [0.23, 0.2, 0.125], cinza: [0.25, 0.245, 0.235], verde: [0.16, 0.19, 0.12], azul: [0.12, 0.17, 0.22], palha: [0.4, 0.34, 0.17] } as const satisfies Record<string, Cor>;
export const BARRO = { a: [0.29, 0.255, 0.2], b: [0.24, 0.205, 0.16] } as const satisfies Record<string, Cor>;
const PAU = [0.29, 0.235, 0.165];
const PAU2 = [0.22, 0.18, 0.125];
const CORDA = [0.33, 0.28, 0.185];

let madeira: { wood: THREE.MeshLambertMaterial; woodV: THREE.MeshLambertMaterial } | null = null;
// (a mesma madeira da obra do capítulo 4, mais clara e menos ruiva: ela foi pintada para a luz fria de lá; aqui sumia na sombra, ou virava brasa na tocha)
const madeiras = () => {
  if (madeira) return madeira;
  const wood = lambert(coisa('obrafalse', () => pintaObra(false), 2.4, true));
  wood.color.setRGB(1.34, 1.74, 2.05); // (mais vermelho que isto, a tábua embaixo da tocha ficava da cor dos panos que queimam)
  return (madeira = { wood, woodV: wood });
};

// UMA PAREDE: `eixo` = por onde ela corre; `w` = a coordenada da face; `n` = para que lado ela olha. As peças se põem por (a ao longo, y, d para fora)
export interface Muro {
  eixo: 'x' | 'z';
  w: number;
  n: 1 | -1;
}
const em = (P: Muro, a: number, y: number, d: number) => (P.eixo === 'z' ? V(P.w + P.n * d, y, a) : V(a, y, P.w + P.n * d));
const normal = (P: Muro) => (P.eixo === 'z' ? V(P.n, 0, 0) : V(0, 0, P.n));

export class Passou extends Vida {
  private solidos: THREE.BufferGeometry[] = [];
  constructor(kit: Kit, seed: number, y0 = 0) {
    super(kit, new Batch(), madeiras() as unknown as C4Mats, kit.boxes, kit.rects, seed, y0);
  }
  override solido(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) {
    super.solido(x0, y0, z0, x1, y1, z1, rect);
    this.solidos.push(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2 + this.y0, (z0 + z1) / 2));
  }
  // (o barro daqui é mais cinza que o da cidade: à luz da tocha o de lá vira brasa)
  override pote(x: number, z: number, h: number, o: Parameters<Vida['pote']>[3] & { ry?: number } = {}) {
    const sorte = this.rnd;
    if (o.ry !== undefined) this.rnd = () => o.ry! / 6; // (o deitado: para que lado a boca aponta)
    super.pote(x, z, h, { ...o, cor: o.cor ?? BARRO.b });
    this.rnd = sorte;
  }
  // as SANDÁLIAS num couro cinzento (o da cidade ficava vermelho): a sola, a tira do peito e a do calcanhar
  override sandalias(x: number, y: number, z: number, ry: number, s = 1) {
    for (const q of [-1, 1])
      for (const [w, h, l, dy, dz, c] of [[0.09, 0.025, 0.24, 0.013, 0, 0.17], [0.1, 0.045, 0.05, 0.04, 0.045, 0.27], [0.095, 0.05, 0.022, 0.045, -0.085, 0.24]]) this.geo(new THREE.BoxGeometry(w * s, h * s, l * s).translate(q * 0.075 * s, dy * s, dz * s + q * 0.018).rotateY(ry + q * 0.07).translate(x, y, z), [c, c * 0.83, c * 0.62]);
  }
  solidoEm(P: Muro, a0: number, a1: number, y0: number, y1: number, d0: number, d1: number, rect = true) {
    const p = em(P, a0, y0, d0);
    const q = em(P, a1, y1, d1);
    this.solido(Math.min(p.x, q.x), y0, Math.min(p.z, q.z), Math.max(p.x, q.x), y1, Math.max(p.z, q.z), rect);
  }
  // uma tábua reta encostada numa parede (La ao longo, h de altura, Ld para fora); `sobe` = inclinada ao longo; `emPe` = o veio na vertical. O veio corre
  // sempre no comprimento, nas seis faces, e cada peça cai dentro de UMA tábua do desenho (0,3 m), sem emenda no meio
  tabua(P: Muro, a: number, y: number, d: number, La: number, h: number, Ld: number, o: { emPe?: boolean; sobe?: number } = {}) {
    const p = em(P, a, y, d);
    const z = P.eixo === 'z';
    const g = z ? new THREE.BoxGeometry(Ld, h, La) : new THREE.BoxGeometry(La, h, Ld);
    const ps = g.attributes.position as THREE.BufferAttribute;
    const nr = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const fio = o.emPe ? 1 : z ? 2 : 0;
    const [ou, ov] = [this.rnd() * 2.4, Math.floor(this.rnd() * 8) * 0.3 + 0.15];
    const c = [0, 0, 0];
    for (let i = 0; i < ps.count; i++) {
      c[0] = ps.getX(i);
      c[1] = ps.getY(i);
      c[2] = ps.getZ(i);
      const n = Math.abs(nr.getX(i)) > 0.5 ? 0 : Math.abs(nr.getY(i)) > 0.5 ? 1 : 2;
      const [e0, e1] = [0, 1, 2].filter((k) => k !== n);
      const [u, v] = n === fio ? [c[e0], c[e1]] : [c[fio], c[e0 === fio ? e1 : e0]];
      uv.setXY(i, (u + ou) / 2.4, (v + ov) / 2.4);
    }
    const m = new THREE.Mesh(g, this.M.wood);
    m.position.set(p.x, p.y + this.y0, p.z);
    if (z) m.rotation.x = o.sobe ?? 0;
    else m.rotation.z = -(o.sobe ?? 0);
    this.B.add(m);
  }

  // O BANCO de tábua, gasto: o assento em duas tábuas, os pés inteiros, a travessa. `calco` = o pé daquele lado (-1 ou 1) se foi, e uma pedra o segura
  banco(P: Muro, a0: number, a1: number, o: { h?: number; prof?: number; d?: number; calco?: -1 | 1 } = {}) {
    const h = o.h ?? 0.45;
    const pf = o.prof ?? 0.36;
    const d = (o.d ?? 0.05) + pf / 2;
    const L = a1 - a0;
    const c = (a0 + a1) / 2;
    const cai = o.calco ? 0.018 * o.calco : 0;
    this.tabua(P, c, h - 0.03, d - pf / 4 - 0.005, L, 0.06, pf / 2 - 0.02, { sobe: cai });
    this.tabua(P, c + 0.03, h - 0.034, d + pf / 4 + 0.005, L - 0.09, 0.055, pf / 2 - 0.02, { sobe: cai });
    for (const s of [-1, 1]) {
      const a = c + s * (L / 2 - 0.22);
      if (o.calco === s) {
        const p = em(P, a, 0, d);
        this.kit.box(0.3, h - 0.13, 0.26, this.kit.stone, p.x, this.y0 + (h - 0.13) / 2, p.z, false);
        this.kit.box(0.22, 0.07, 0.24, this.kit.slab, p.x, this.y0 + h - 0.1, p.z, false);
      } else this.tabua(P, a, (h - 0.06) / 2, d, 0.07, h - 0.06, pf - 0.06, { emPe: true });
    }
    this.tabua(P, c, h * 0.42, d, L - 0.5, 0.07, 0.05);
    this.solidoEm(P, a0, a1, 0, h, 0, d + pf / 2);
    const p = em(P, c, 0, d);
    this.kit.contact(p.x, p.z, P.eixo === 'z' ? pf * 2.6 : L * 1.12, P.eixo === 'z' ? L * 1.12 : pf * 2.6, this.y0);
    return this.y0 + h;
  }
  // (o balde e o cesto da `Vida` com a caixa um pouco mais alta: rente a 30 cm, o jogador subia neles)
  override balde(x: number, z: number, o: Parameters<Vida['balde']>[2] = {}) {
    if (!o.tomba && !o.y) this.solido(x - (o.r ?? 0.17), 0, z - (o.r ?? 0.17), x + (o.r ?? 0.17), Math.max(0.36, o.h ?? 0.29), z + (o.r ?? 0.17));
    return super.balde(x, z, o);
  }
  override cesto(x: number, z: number, o: Parameters<Vida['cesto']>[2] = {}) {
    const q = (o.r ?? 0.24) * 1.04;
    this.solido(x - q, 0, z - q, x + q, (o.h ?? 0.3) + 0.09, z + q);
    super.cesto(x, z, o);
  }
  // A MARCA DE QUEM SE ENCOSTOU: tanta gente sentou ali que as costas alisaram a pedra (um claro gasto) e a cabeça a encardiu (o escuro em cima)
  encosto(P: Muro, a: number, y = 0.98, s = 1) {
    const p = em(P, a, y + this.y0, 0.013);
    const m = this.kit.decal(0.62 * s, 0.86 * s, 'encosto', encostoTexture, p.x, p.y, p.z, 0, Math.atan2(normal(P).x, normal(P).z));
    m.userData.merge = true;
  }
  // A TROUXA: um pano amarrado pelas quatro pontas, com a vida de alguém dentro
  trouxa(x: number, y: number, z: number, s: number, cor: Cor, solta = true) {
    const T = this.em(x, y, z, { ry: this.rnd() * 6, tomba: (this.rnd() - 0.5) * 0.22 });
    const N = 10;
    const torto = Array.from({ length: N }, () => 0.72 + this.rnd() * 0.42);
    // (as pregas correm do bojo para o nó: gomos claros e escuros)
    this.roda([[0.7 * s, 0], [1.02 * s, 0.2 * s], [1.08 * s, 0.48 * s], [0.92 * s, 0.78 * s], [0.5 * s, 0.98 * s], [0.17 * s, 1.06 * s]], N, (k, i) => vezes(cor, torto[i] * (k > 2 ? (i % 2 ? 0.55 : 1) : k ? 0.95 : 0.6)), T);
    this.geo(new THREE.IcosahedronGeometry(0.2 * s, 0).translate(0, 1.12 * s, 0).applyMatrix4(T), vezes(cor, 0.72));
    // (as duas pontas do nó, uma para cada lado)
    for (const [q, h] of [[1, 0.3], [-1, 0.16]] as const) {
      const [a, b, c] = [V(0, 1.12 * s, 0.17 * s), V(0, 1.12 * s, -0.17 * s), V(q * 0.68 * s, (1.22 + h) * s, 0.04 * s)].map((v) => v.applyMatrix4(T));
      this.tri(a, b, c, vezes(cor, 1.1), V(0, 1, 0));
      this.tri(a, b, c.clone().setY(c.y - 0.2 * s), vezes(cor, 0.6), V(0, -1, 0));
    }
    if (solta) {
      const r = 1.0 * s;
      if (y === 0) this.kit.contact(x, z, r * 3, r * 3, this.y0);
      this.solido(x - r * 0.95, y, z - r * 0.95, x + r * 0.95, y + 1.42 * s, z + r * 0.95);
    }
  }
  // A CAPA pendurada num prego: estreita em cima, com o capuz caído, larga embaixo; a barra balança um dedo
  capa(P: Muro, a: number, y: number, cor: Cor, o: { alto?: number; larg?: number; solta?: number } = {}) {
    const n = normal(P);
    const w = (o.larg ?? 0.46) / 2;
    const h = o.alto ?? 0.95;
    const f = (da: number, dy: number, d: number) => em(P, a + da, y + dy, d);
    this.pano(f(-0.05, 0.02, 0.085), f(0.05, 0.02, 0.085), f(-w * 0.8, -h * 0.3, 0.07), f(w * 0.8, -h * 0.3, 0.07), n, vezes(cor, 1.05), { pregas: 6, fundo: 0.022, fiadas: 1 });
    this.pano(f(-w * 0.8, -h * 0.3, 0.07), f(w * 0.8, -h * 0.3, 0.07), f(-w, -h, 0.075), f(w * 0.9, -h * 0.97, 0.075), n, cor, { pregas: 6, fundo: 0.03, solta: o.solta ?? 0.016, fiadas: 2 });
    // o capuz, um saco vazio dobrado para a frente
    this.quad(f(-0.12, -0.04, 0.12), f(0.12, -0.04, 0.12), f(0.09, -0.26, 0.115), f(-0.08, -0.27, 0.115), vezes(cor, 0.72), n);
    this.tri(f(-0.12, -0.04, 0.12), f(0.12, -0.04, 0.12), f(0, 0.05, 0.08), vezes(cor, 1.15), n);
  }
  // A RÉGUA DE PREGOS: uma tábua na parede com os tornos de madeira (`falta` = o que caiu)
  cabide(P: Muro, a0: number, a1: number, y: number, n: number, falta = -1) {
    this.tabua(P, (a0 + a1) / 2, y, 0.02, a1 - a0, 0.11, 0.04);
    return Array.from({ length: n }, (_, k) => {
      const a = a0 + ((k + 0.5) / n) * (a1 - a0);
      if (k !== falta) this.fita(em(P, a, y - 0.01, 0.03), em(P, a, y + 0.045, 0.115), 0.036, vezes(PAU, 1.1));
      return a;
    });
  }
  // (o que pende longe das paredes de fora da sala: a caixa do dado, rente)
  pendurado(P: Muro, a0: number, a1: number, y0: number, y1: number, d = 0.14) {
    this.solidoEm(P, a0, a1, y0, y1, 0, d, false);
  }
  // A CORDA DA FILA: postes de pau num pé de pedra e a corda frouxa entre eles. `pts` = os postes (x, z); `solta` = onde a ponta caída acaba no chão
  fila(pts: [number, number][], solta?: [number, number]) {
    const alto = (k: number) => 0.98 + ((k * 7) % 3) * 0.03;
    const no = (k: number) => V(pts[k][0], alto(k) - 0.13, pts[k][1]);
    pts.forEach(([x, z], k) => {
      const T = this.em(x, 0, z, { ry: k * 1.3, tomba: (k % 2 ? 1 : -1) * 0.02 });
      const pedra = [0.23, 0.2, 0.165];
      this.roda([[0.2, 0], [0.19, 0.08], [0.12, 0.115], [0.05, 0.12]], 8, (q, i) => vezes(pedra, [0.7, 1.25, 1.1][q] * (0.88 + ((i * 5 + k) % 4) * 0.07)), T);
      this.roda([[0.048, 0.1], [0.04, alto(k) - 0.08], [0.058, alto(k) - 0.05], [0.05, alto(k)], [0.001, alto(k) + 0.012]], 7, (q, i) => vezes(i % 3 ? PAU : PAU2, q > 0 ? 1.35 : 1.05), T);
      // (as voltas da corda no poste)
      this.roda([[0.07, alto(k) - 0.18], [0.075, alto(k) - 0.09]], 7, (_q, i) => vezes(CORDA, i % 2 ? 0.75 : 1), T);
      this.solido(x - 0.18, 0, z - 0.18, x + 0.18, alto(k), z + 0.18);
      this.kit.contact(x, z, 0.7, 0.7, this.y0);
    });
    const barriga = (a: THREE.Vector3, b: THREE.Vector3, sag: number) => Array.from({ length: 9 }, (_, i) => a.clone().lerp(b, i / 8).add(V(0, -4 * sag * (i / 8) * (1 - i / 8), 0)));
    for (let k = 0; k + 1 < pts.length; k++) {
      const [a, b] = [no(k), no(k + 1)];
      const sag = 0.2 + ((k * 5) % 3) * 0.05;
      this.corda(barriga(a, b, sag), 0.048, 0.012, CORDA);
      // (a corda segura quem anda; o dado rola por baixo)
      this.solido(Math.min(a.x, b.x) - 0.03, 0.56, Math.min(a.z, b.z) - 0.03, Math.max(a.x, b.x) + 0.03, 0.9, Math.max(a.z, b.z) + 0.03);
    }
    if (solta) {
      const a = no(pts.length - 1);
      const [x, z] = solta;
      const m = V((a.x * 2 + x) / 3, 0.03, (a.z * 2 + z) / 3);
      this.solido(Math.min(a.x, m.x) - 0.04, 0, a.z, Math.max(a.x, m.x) + 0.04, 0.55, a.z + (m.z - a.z) * 0.85); // (o pedaço que ainda pende do poste)
      this.corda([a, V(a.x + (m.x - a.x) * 0.25, a.y * 0.5, a.z + (m.z - a.z) * 0.25), m.clone().setY(0.05), m.clone().lerp(V(x, 0.03, z), 0.4).add(V(0.1, 0, 0.04)), m.clone().lerp(V(x, 0.03, z), 0.75).add(V(-0.07, 0, 0)), V(x, 0.03, z)], 0.048, 0, CORDA);
    }
  }
  // A ESTEIRA ENROLADA, em pé no canto ou deitada ao longo da parede, com as duas amarras
  esteiraRolo(x: number, y: number, z: number, L: number, r: number, o: { ry?: number; deitada?: boolean } = {}) {
    const T = o.deitada ? this.em(x, y + r, z, { ry: o.ry ?? 0, tomba: -Math.PI / 2 }).multiply(new THREE.Matrix4().makeTranslation(0, -L / 2, 0)) : this.em(x, y, z, { ry: o.ry ?? 0, tomba: 0.09 });
    const N = 9;
    this.roda([[r, 0], [r * 0.97, L * 0.33], [r * 1.02, L * 0.66], [r, L]], N, (k, i) => vezes(PANO.palha, 0.62 + ((i * 3 + k) % 4) * 0.13), T);
    for (const [r0, r1, k] of [[1, 0.7, 0.9], [0.7, 0.42, 0.35], [0.42, 0.001, 0.75]]) for (const y1 of [0, L]) this.roda([[r * r0, y1], [r * r1, y1 + (y1 ? 0.004 : -0.004)]], N, () => vezes(PANO.palha, k), T);
    for (const t of [0.2, 0.78]) this.roda([[r * 1.06, L * t - 0.018], [r * 1.06, L * t + 0.018]], N, () => vezes(CORDA, 0.5), T);
  }
  // uns elos de corrente de `a` até `b` (duas tiras em cruz por elo, como a corrente da `Vida`); `amp` = quanto a ponta balança
  elos(a: THREE.Vector3, b: THREE.Vector3, amp = 0) {
    const L = a.distanceTo(b);
    const n = Math.max(2, Math.round(L / 0.11));
    const f = this.rnd() * 6;
    const h = b.clone().sub(a).normalize();
    const u = V(0, 0, 0).crossVectors(h, Math.abs(h.x) > 0.9 ? V(0, 0, 1) : V(1, 0, 0)).normalize();
    const v = V(0, 0, 0).crossVectors(h, u).normalize();
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, (i - 0.07) / n);
      const q = a.clone().lerp(b, (i + 1.07) / n);
      for (const [e, w] of [[u, i % 2 ? 0.034 : 0.012], [v, i % 2 ? 0.012 : 0.034]] as const)
        this.quad(p.clone().addScaledVector(e, w), q.clone().addScaledVector(e, w), q.clone().addScaledVector(e, -w), p.clone().addScaledVector(e, -w), vezes(TOM.ferro, i % 2 ? 0.85 : 0.45), undefined, (r) => {
          const t = Math.max(0, (a.y - r.y) / Math.max(0.1, a.y - b.y)) ** 1.3 * amp;
          return [t, t * 0.7, f];
        });
    }
  }
  // A TARIMBA: a cama de tábua presa à parede por duas correntes. Deitada, levantada contra a parede (dobrada) ou com uma corrente que cedeu (caída)
  tarimba(P: Muro, a0: number, a1: number, estado: 'baixa' | 'dobrada' | 'caida') {
    const L = a1 - a0;
    const c = (a0 + a1) / 2;
    const pf = 0.68;
    const y = 0.48;
    const chapa = (a: number, yy: number) => this.quad(em(P, a - 0.06, yy - 0.07, 0.02), em(P, a + 0.06, yy - 0.07, 0.02), em(P, a + 0.06, yy + 0.07, 0.02), em(P, a - 0.06, yy + 0.07, 0.02), vezes(TOM.ferro, 0.9), normal(P));
    for (const s of [-1, 1]) chapa(c + s * (L / 2 - 0.12), 1.34);
    if (estado === 'dobrada') {
      for (const [k, w] of [[0, 0.2], [1, 0.23], [2, 0.2]] as const) this.tabua(P, c + (k - 1) * 0.015, y + 0.11 + k * 0.225, 0.055, L, w, 0.045);
      for (const s of [-1, 1]) {
        this.tabua(P, c + s * L * 0.32, y + 0.33, 0.095, 0.08, 0.64, 0.035, { emPe: true });
        // (a corrente, sobrando, faz uma barriga ao lado da tábua)
        const a = c + s * (L / 2 - 0.12);
        this.elos(em(P, a, 1.33, 0.05), em(P, a + s * 0.05, 1.02, 0.13));
      }
      this.solidoEm(P, a0, a1, y, y + 0.68, 0, 0.13);
      return y;
    }
    const cai = estado === 'caida' ? Math.atan((y - 0.05) / L) : 0;
    const yc = estado === 'caida' ? y / 2 + 0.02 : y - 0.035;
    for (const k of [-1, 0, 1]) this.tabua(P, c + k * 0.02, yc, 0.03 + pf / 2 + k * (pf / 3), L * (k === 1 && cai ? 0.93 : 1), 0.055, pf / 3 - 0.02, { sobe: P.eixo === 'z' ? -cai : cai });
    if (!cai) for (const s of [-1, 1]) this.tabua(P, c + s * L * 0.34, y - 0.085, 0.03 + pf / 2, 0.09, 0.05, pf - 0.05);
    for (const s of [-1, 1]) {
      const a = c + s * (L / 2 - 0.12);
      if (cai && s < 0) this.elos(em(P, a, 1.33, 0.05), em(P, a, 0.78, 0.06), 0.02); // (a que cedeu, pendendo)
      else this.elos(em(P, a, 1.33, 0.04), em(P, a, y + (cai ? -0.03 : 0), pf - 0.02));
    }
    if (cai) for (let k = 0; k < 4; k++) this.solidoEm(P, a0 + (k * L) / 4, a0 + ((k + 1) * L) / 4, 0, 0.12 + ((k + 1) * (y - 0.06)) / 4, 0, 0.03 + pf);
    else this.solidoEm(P, a0, a1, 0, y, 0, 0.03 + pf);
    const p = em(P, c, 0, pf / 2);
    this.kit.contact(p.x, p.z, P.eixo === 'z' ? 1.5 : L * 1.15, P.eixo === 'z' ? L * 1.15 : 1.5, this.y0);
    return y;
  }
  // O COLCHÃO de palha (chato, com as costuras) e a MANTA que escorrega dele pela beirada
  colchao(P: Muro, a0: number, a1: number, y: number, d: number, pf: number, cor: Cor = PANO.palha) {
    const n = 5;
    for (let k = 0; k < n; k++) {
      const a = a0 + ((k + 0.5) / n) * (a1 - a0);
      const p = em(P, a, y + 0.045 + (k % 2) * 0.012, d);
      const [l, w] = [(a1 - a0) / n + 0.004, pf * (0.94 + (k % 3) * 0.03)];
      this.geo(new THREE.BoxGeometry(P.eixo === 'z' ? w : l, 0.1 + (k % 2) * 0.02, P.eixo === 'z' ? l : w).translate(p.x, p.y, p.z), vezes(cor, 0.85 + (k % 2) * 0.2));
    }
  }
  manta(P: Muro, a0: number, a1: number, y: number, d0: number, d1: number, desce: number, cor: Cor, solta = 0.012) {
    const n = normal(P);
    const [p, q] = [em(P, a0, y, d1 + 0.028), em(P, a1, y, d1 + 0.028)];
    this.pano(p, q, em(P, a0 + 0.05, y - desce, d1 + 0.045), em(P, a1 + 0.03, y - desce * 0.8, d1 + 0.045), n, cor, { pregas: Math.max(3, Math.round((a1 - a0) / 0.17)), fundo: 0.013, solta, fiadas: 2 });
    const m = 4;
    for (let k = 0; k < m; k++) {
      const [e0, e1] = [a0 + ((a1 - a0) * k) / m, a0 + ((a1 - a0) * (k + 1)) / m];
      const h = (i: number) => y + 0.012 + (i % 2) * 0.03;
      this.quad(em(P, e0, h(k), d0 + (k % 2) * 0.05), em(P, e1, h(k + 1), d0 + ((k + 1) % 2) * 0.05), em(P, e1, h(k + 1) - 0.008, d1 + 0.036), em(P, e0, h(k) - 0.008, d1 + 0.036), vezes(cor, k % 2 ? 0.82 : 1.05), V(0, 1, 0));
    }
  }
  // A TOALHA jogada num torno ou numa vara: cai reta, em pregas
  toalha(P: Muro, a: number, y: number, larg: number, alto: number, cor: Cor, d = 0.09, solta = 0.014) {
    this.pano(em(P, a - larg / 2, y, d), em(P, a + larg / 2, y, d), em(P, a - larg / 2 - 0.02, y - alto, d + 0.01), em(P, a + larg / 2, y - alto * 0.93, d + 0.01), normal(P), cor, { pregas: 5, fundo: 0.018, solta, fiadas: 2 });
  }
  // A TINA grande posta de lado contra a parede, a secar: a boca olha para a sala, um pouco para cima
  tinaVirada(x: number, z: number, r: number, h: number, ry: number) {
    const sobe = 0.32; // (quanto a boca olha para cima)
    const T = this.em(x, r * Math.cos(sobe) + 0.01, z, { ry, tomba: -Math.PI / 2 + sobe });
    const N = 14;
    const ad = (i: number, k: number) => vezes(i % 3 ? PAU : PAU2, k * (0.84 + ((i * 7) % 5) * 0.07));
    this.roda([[r * 0.88, 0], [r * 0.95, h * 0.5], [r, h]], N, (_k, i) => ad(i, 1), T);
    this.roda([[r * 0.8, 0.05], [r * 0.93, h]], N, (_k, i) => ad(i, 0.72), T, true);
    this.roda([[0.001, 0.05], [r * 0.8, 0.05]], N, (_k, i) => ad(Math.floor(i / 2), 0.58), T);
    this.roda([[r * 0.93, h], [r, h]], N, (_k, i) => ad(i, 0.95), T);
    // (a caixa em volta dela, de lado)
    const [cx, cz] = [x + (Math.cos(ry) * Math.cos(sobe) * h) / 2, z - (Math.sin(ry) * Math.cos(sobe) * h) / 2];
    const b = Math.hypot(h / 2, 0) + 0.1;
    const [hx, hz] = [Math.abs(Math.cos(ry)) * b + Math.abs(Math.sin(ry)) * r, Math.abs(Math.sin(ry)) * b + Math.abs(Math.cos(ry)) * r];
    this.solido(cx - hx, 0, cz - hz, cx + hx, 2 * r + 0.12, cz + hz);
    this.kit.contact(cx, cz, hx * 2.7, hz * 2.7, this.y0);
    for (const t of [0.16, 0.8]) this.roda([[r * (0.88 + 0.12 * t) + 0.008, h * t - 0.025], [r * (0.88 + 0.12 * t) + 0.011, h * t + 0.025]], N, () => TOM.aro, T);
  }
  // A ESCOVA de esfregar: o cabo de pau e as cerdas gastas para um lado
  escova(x: number, y: number, z: number, ry: number) {
    this.geo(new THREE.BoxGeometry(0.21, 0.035, 0.075).translate(0, 0.065, 0).rotateY(ry).translate(x, y, z), vezes(PAU, 1.05));
    this.geo(new THREE.BoxGeometry(0.18, 0.05, 0.06).translate(0.005, 0.025, 0).rotateY(ry).translate(x, y, z), vezes(PAU2, 0.55));
  }
  // OS TAMANCOS de banho: a sola grossa de pau e a tira
  tamancos(x: number, y: number, z: number, ry: number, solto = 0) {
    for (const q of [-1, 1]) {
      const g = (w: number, h: number, l: number, dy: number, dz: number) => new THREE.BoxGeometry(w, h, l).translate(0, dy, dz).rotateY(q > 0 ? solto : 0).translate(q * (0.075 + (q > 0 ? solto * 0.08 : 0)), 0, q > 0 ? solto * 0.1 : 0).rotateY(ry).translate(x, y, z);
      this.geo(g(0.1, 0.045, 0.25, 0.035, 0), vezes(PAU, 1.0));
      this.geo(g(0.09, 0.03, 0.05, 0.012, 0.07), vezes(PAU2, 0.7));
      this.geo(g(0.112, 0.045, 0.06, 0.075, 0.045), [0.13, 0.1, 0.075]);
    }
  }
  // um TRAPO atado numa barra em pé: o nó e as duas pontas (para o portão, que sobe: a peça vai no grupo dele)
  trapo(x: number, y: number, z: number, h: number, cor: Cor, nz: 1 | -1) {
    const k = 0.03 * nz;
    this.geo(new THREE.BoxGeometry(0.1, 0.075, 0.1).rotateZ(this.rnd() * 0.6 - 0.3).translate(x, y, z), vezes(cor, 0.8));
    // (tiras estreitas: abertas em leque, de longe liam como uma fileira de sinos)
    for (const [q, m] of [[-1, 1], [1, 0.68]] as const) {
      const a = V(x + q * 0.03, y - 0.02, z + k * 1.6);
      this.pano(a.clone().add(V(-0.03, 0, 0)), a.clone().add(V(0.03, 0, 0)), a.clone().add(V(-0.045 + q * 0.03, -h * m, k * 0.6)), a.clone().add(V(0.04 + q * 0.03, -h * m * 0.9, k * 0.6)), V(0, 0, nz), vezes(cor, q > 0 ? 1.05 : 0.82), { pregas: 2, fundo: 0.01, solta: 0.03, fiadas: 2 });
    }
  }

  // AS SOMBRAS DE CONTATO de quem está encostado passavam da parede: ninguém via, mas cresciam a planta da sala (o `footprint` do motor, que diz em que sala o
  // jogador está). Aqui elas são cortadas no limite dela, com o desenho no lugar. `lim` = [x0, z0, x1, z1]
  private apara(lim: readonly [number, number, number, number]) {
    for (const o of this.kit.group.children) {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.userData.merge || m.renderOrder !== 3 || !(m.geometry instanceof THREE.PlaneGeometry) || Math.abs(m.rotation.x + Math.PI / 2) > 1e-3) continue;
      const { width: w, height: d } = m.geometry.parameters;
      const [cx, cz] = [m.position.x, m.position.z];
      if (cx - w / 2 >= lim[0] && cx + w / 2 <= lim[2] && cz - d / 2 >= lim[1] && cz + d / 2 <= lim[3]) continue;
      const ps = m.geometry.attributes.position as THREE.BufferAttribute;
      const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < ps.count; i++) {
        const x = Math.min(lim[2], Math.max(lim[0], cx + ps.getX(i))) - cx; // (deitada: o y da folha é o -z da sala)
        const y = cz - Math.min(lim[3], Math.max(lim[1], cz - ps.getY(i)));
        ps.setXY(i, x, y);
        uv.setXY(i, x / w + 0.5, y / d + 0.5);
      }
    }
  }

  // a sala chama no fim (antes do `kit.bake`): a madeira, as cores e a mira invisível; `lim` = a planta da sala, para as sombras de contato
  acaba(lim?: readonly [number, number, number, number]) {
    if (lim) this.apara(lim);
    this.B.flush(this.kit, false).forEach((m) => ((m.userData.noPlan = true), (m.name = 'props')));
    const cores = this.fim();
    cores.name = 'props';
    if (this.solidos.length) {
      const g = new THREE.BufferGeometry();
      const pos: number[] = [];
      const nor: number[] = [];
      for (const s of this.solidos) {
        const q = s.toNonIndexed();
        pos.push(...(q.attributes.position.array as Float32Array));
        nor.push(...(q.attributes.normal.array as Float32Array));
        s.dispose();
        q.dispose();
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      const alvo = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false }));
      alvo.userData.aimOnly = alvo.userData.noPlan = alvo.userData.noCollide = alvo.userData.noShadow = true; // (o dado posicionado pousa no objeto; o giz não risca o ar)
      this.kit.add(alvo);
    }
    return cores;
  }
}

// ── AS MARCAS ──
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const limiar = (x: number, y: number) => (BAYER[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)] + 0.5) / 16;
function desenho(w: number, h: number, ponto: (x: number, y: number) => string | null, repete = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = ponto(x, y);
      if (!k) continue;
      g.fillStyle = k;
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  if (repete) t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let encT: THREE.CanvasTexture | null = null;
// (só o encardido, um véu chapado em dois tons: o claro da pedra polida virava mancha de cal, e o pontilhado virava ramagem de longe e rabisco de perto)
function encostoTexture() {
  return (encT ??= desenho(40, 56, (x, y) => {
    const cabeca = 1 - Math.hypot((x - 20) / 9, (y - 11) / 8.5);
    const costas = 1 - Math.hypot((x - 20 + Math.sin(y * 0.31) * 1.4) / 17, (y - 36) / 19);
    const k = Math.max(cabeca * 1.5, costas * 0.95);
    if (k < 0.1 + 0.1 * Math.sin(x * 1.3) * Math.sin(y * 0.9)) return null;
    return cabeca > 0.22 || costas > 0.55 ? 'rgba(18,14,11,0.56)' : 'rgba(24,19,15,0.46)';
  }));
}

// A LINHA D'ÁGUA de uma piscina que secou: em cima, a crosta de calcário onde a água ficou parada; embaixo, a pedra encardida e uma segunda linha, de quando
// ela já baixava. Um desenho só para todas as paredes: [xa, za, xb, zb, nx, nz, y do pé, altura até a linha]
let aguaT: THREE.CanvasTexture | null = null;
function aguaTexture() {
  return (aguaT ??= desenho(128, 48, (x, y) => {
    const u = (x / 128) * Math.PI * 2;
    const topo = 5 + Math.round(1.2 * Math.sin(u * 2 + 1) + 0.9 * Math.sin(u * 5 + 2));
    const d = y - topo;
    const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    if (d < 0) return d > -3 && r < 0.1 ? '#6f6a60' : null;
    if (d < 2) return r < 0.7 ? (r < 0.35 ? '#6a675f' : '#55524b') : null;
    if (d < 4) return 'rgba(70,65,57,0.6)';
    const topo2 = topo + 17 + Math.round(1.4 * Math.sin(u * 3 + 4));
    if (Math.abs(y - topo2) < 1) return r < 0.45 ? '#4a4842' : null;
    return y > topo2 ? 'rgba(16,17,17,0.56)' : 'rgba(20,20,19,0.46)'; // (um véu, não um pontilhado: de longe o pontilhado chiava)
  }, true));
}
export function linhaDagua(kit: Kit, segs: [number, number, number, number, number, number, number, number][]) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  for (const [xa, za, xb, zb, nx, nz, y, h] of segs) {
    const L = Math.hypot(xb - xa, zb - za) / 2.4;
    const o = Math.abs(xa * 0.37 + za * 0.61) % 1;
    const p = (x: number, z: number, yy: number) => [x + nx * 0.012, yy, z + nz * 0.012];
    // (a ordem que deixa a frente do lado de `n`)
    const cruz = (xb - xa) * nz - (zb - za) * nx > 0;
    const [A, B2] = cruz ? [[xa, za], [xb, zb]] : [[xb, zb], [xa, za]];
    const quatro = [p(A[0], A[1], y), p(B2[0], B2[1], y), p(B2[0], B2[1], y + h), p(A[0], A[1], y + h)];
    const uvs = [[o, 0], [o + L, 0], [o + L, 1], [o, 1]];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(...quatro[i]);
      nor.push(nx, 0, nz);
      uv.push(...uvs[i]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: aguaTexture(), transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  m.renderOrder = 2;
  m.name = 'props';
  kit.group.add(m);
  return m;
}
// O ESCORRIDO SECO embaixo de uma bica: a crosta clara e a ferrugem que a água deixou, afinando até o fundo
let bicaT: THREE.CanvasTexture | null = null;
export function escorridoSeco(kit: Kit, x: number, yTop: number, z: number, nx: number, nz: number, w: number, h: number) {
  const m = kit.decal(w, h, 'escorridoSeco', () => (bicaT ??= desenho(20, 48, (px, y) => {
    const v = y / 48;
    const meio = 10 + Math.sin(y * 0.23) * 1.3;
    const d = Math.abs(px - meio) / (4 + v * 5);
    if (d > 1) return null;
    const r = Math.abs(Math.sin(px * 91.7 + y * 47.3) * 43758.5453) % 1;
    if (limiar(px, y) > (1 - d * d) * (1.15 - v * 0.55)) return null;
    return d < 0.5 ? (r < 0.5 ? '#6c675d' : '#5b574f') : r < 0.3 ? '#3c342c' : '#2a2622';
  })), x + nx * 0.014, yTop - h / 2, z + nz * 0.014, 0, Math.atan2(nx, nz));
  m.userData.merge = true;
}
// O RALO de uma piscina: uma laje redonda de fendas, e o encardido que a última água deixou em volta (sem ponto nem marca: ponto é número)
let raloT: THREE.CanvasTexture | null = null;
export function raloSeco(kit: Kit, x: number, y: number, z: number, s: number) {
  const m = kit.decal(s, s, 'raloSeco', () => (raloT ??= desenho(64, 64, (px, py) => {
    const [dx, dy] = [px - 31.5, py - 31.5];
    const d = Math.hypot(dx, dy);
    if (d < 8.5) return ((px + 1) % 4 < 2 && Math.abs(dy) < 5.5) ? '#060606' : dx + dy < -5 ? '#3e3b37' : '#302d2a';
    if (d < 10) return '#0c0a0a';
    const a = Math.atan2(dy, dx);
    const R = 25 + 4 * Math.sin(a * 2 + 1) + 2.4 * Math.sin(a * 5);
    if (d > R) return null;
    if (d > R - 1.6) return 'rgba(78,75,68,0.55)';
    return 'rgba(18,17,16,0.46)';
  })), x, y + 0.006, z, -Math.PI / 2);
  m.userData.merge = true;
}
