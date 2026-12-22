// A ARTE DA s11 «PORTAS IGUAIS» (cenógrafo, docs/cap4/arte.md §s11): o que é só lugar, fora do puzzle. A sala chama `artePortas` antes do `B.flush`.
// O LUGAR: uma rua da borda da cidade dos ecos, onde as casas acabam e a rocha recomeça. É bairro da s10: a mesma pedra lavrada, os panos, as bilhas,
// as escadas de mão, os terraços. Quem morava aqui foi embora aos poucos: um tear parado no meio do pano, uma cama feita, um berço, um cavalinho no
// peitoril de uma janela, um carrinho carregado que ninguém puxou, um varal com três panos esquecidos, o tanque da rua seco. Só uma casa tem gente.
// AS PORTAS IGUAIS: as quatro têm o arco, as aduelas, a chave e a folha da porta do fim da rua (a mesma pintura, na mesma régua, menor); só a do fim
// tem a runa e a argola (é a que se pede). A PLACA é da porta: a mesma moldura de chuva passa por cima das duas e desce na ponta da placa.
// Nada aqui é casa de pontos nem fica a menos de um palmo de uma; nada escrito, nada riscado; nada entre os ecos e as portas que eles apontam; nenhuma
// luz: a casa acesa continua sendo a única luz quente da rua (e as velas de `velas.ts`). Os varais passam acima de 4 m (a verga se lê por baixo).
// DESEMPENHO: a pedra e a madeira no lote da sala; os panos, o barro e as trouxas num desenho só; as folhas de porta com um material só.
import * as THREE from 'three';
import { lambert, type Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { bilhaGeo, blocoGeo, caixaM, escadaDeMao, uvMetros, vara, type C4Mats } from './c4kit';
import { rockSheet } from '../rocha';
import { doorSlabTexture } from '../doorgate';
import { poeAltura } from '../textures';
import { Acc, matsCidade } from './c4cidadeArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const em = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};

// as tintas dos panos: as da cidade, mais carregadas (aqui a luz é a fria do cristal e do ambiente, que come o vermelho: a mesma tinta da praça saía cinza)
const PANO = { ocre: [1.25, 0.6, 0.12], ferrugem: [0.8, 0.2, 0.11], anil: [0.16, 0.26, 0.62], linho: [1.0, 0.78, 0.5], oliva: [0.5, 0.56, 0.16] };
const BARRO = [0.7, 0.32, 0.17];
const BARRO2 = [0.55, 0.3, 0.2];

// ══ A PORTA IGUAL ══ (o arco de meio ponto dentro do vão de sempre: a caixa do vão não muda)
export const ARCO_Y = (vao: { w: number; h: number }) => vao.h - vao.w / 2; // onde o arco começa
// a folha: a mesma pintura da porta do fim da rua, na mesma proporção (uma escala só: o medalhão continua redondo)
let folhaM: THREE.Material | null = null;
export function folhaIgual(vao: { w: number; h: number }, esp: number) {
  const k = vao.h / 2.65;
  if (!folhaM) {
    const base = doorSlabTexture('pedra', 'troca');
    const tex = base.clone();
    tex.repeat.set(1 / (2.06 * k), 1 / (2.7 * k));
    tex.offset.set(0.5, 0);
    tex.userData = { fundo: 3 };
    poeAltura(base, tex);
    folhaM = lambert(tex, 0xe6dcd2); // (um material só: a lateral fica dentro da parede)
  }
  const r = vao.w / 2 - 0.004;
  const y0 = ARCO_Y(vao);
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(-r, y0);
  s.absarc(0, y0, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -esp / 2);
  g.clearGroups();
  const m = new THREE.Mesh(g, folhaM);
  m.userData.noShadow = true; // (dentro da espessura da parede: a sombra dela não se vê)
  return m;
}
// o arco e as ombreiras em volta do vão, numa parede que olha para x (`sx`); `fx` = a face dela, `z` = o meio do vão, `esp` = a espessura dela
export function arcoIgual(B: Batch, M: C4Mats, boxes: Box[], rects: Rect[], o: { fx: number; sx: number; z: number; vao: { w: number; h: number }; esp: number }) {
  const { fx, sx, z } = o;
  const R = o.vao.w / 2;
  const y0 = ARCO_Y(o.vao);
  const poe = (g: THREE.BufferGeometry, mat: THREE.Material, seed: number, fora: number) => {
    const q = g.index ? g.toNonIndexed() : g;
    uvMetros(q, seed);
    q.rotateY((sx * Math.PI) / 2);
    q.translate(fx + sx * fora, 0, z);
    B.add(new THREE.Mesh(q, mat));
  };
  // o que fecha os dois cantos do vão em cima do arco (a parede que falta), rente à face
  for (const s of [-1, 1]) {
    const c = new THREE.Shape();
    c.moveTo(s * R, y0);
    c.lineTo(s * R, o.vao.h + 0.002);
    c.lineTo(0, o.vao.h + 0.002);
    for (let k = 0; k <= 8; k++) c.lineTo(s * R * Math.sin((k / 8) * (Math.PI / 2)), y0 + R * Math.cos((k / 8) * (Math.PI / 2)));
    c.closePath();
    poe(new THREE.ExtrudeGeometry(c, { depth: o.esp, bevelEnabled: false }).translate(0, 0, -o.esp), M.dressed, 3, 0);
    const [za, zb] = [z + s * R, z + s * R * 0.72].sort((a, b) => a - b);
    boxes.push({ min: V(Math.min(fx, fx - sx * o.esp), y0 + R * 0.5, za), max: V(Math.max(fx, fx - sx * o.esp), o.vao.h, zb) });
    for (const [ra, rb, h] of [[0.9, 1, 0.36], [0.5, 0.74, 0.66]]) {
      const [zc, zd] = [z + s * R * ra, z + s * R * rb].sort((a, b) => a - b);
      boxes.push({ min: V(Math.min(fx, fx - sx * o.esp), y0 + R * h, zc), max: V(Math.max(fx, fx - sx * o.esp), o.vao.h, zd) });
    }
  }
  // as ombreiras (as mesmas caixas de antes) e a imposta de onde o arco sai
  const t = 0.12;
  const caixa = (s0: number, s1: number, ya: number, yb: number, f: number) => boxes.push({ min: V(Math.min(fx, fx + sx * f), ya, z + s0), max: V(Math.max(fx, fx + sx * f), yb, z + s1) });
  for (const s of [-1, 1]) {
    B.stone(0.08, y0, t, M.collar, fx + sx * 0.04, y0 / 2, z + s * (R + t / 2));
    const m = new THREE.Mesh(blocoGeo(0.13, 0.12, 0.27, 31 + s), M.collar);
    m.position.set(fx + sx * 0.055, y0 - 0.06, z + s * (R + 0.115));
    B.add(m);
    const [s0, s1] = [s * R, s * (R + t)].sort((a, b) => a - b);
    caixa(s0, s1, 0, y0, 0.08);
    rects.push([Math.min(fx, fx + sx * 0.08), z + s0, Math.max(fx, fx + sx * 0.08), z + s1]);
    const [q0, q1] = [s * (R - 0.02), s * (R + 0.25)].sort((a, b) => a - b);
    caixa(q0, q1, y0 - 0.12, y0 + 0.52, 0.13);
  }
  // as nove aduelas (uma mais saída, uma mais funda) e a pedra da chave
  const N = 9;
  for (let k = 0; k < N; k++) {
    const chave = k === 4;
    const a0 = Math.PI - (k / N) * Math.PI - 0.008;
    const a1 = Math.PI - ((k + 1) / N) * Math.PI + 0.008;
    const r1 = R + (chave ? 0.32 : 0.23);
    const r0 = R - (chave ? 0.03 : 0);
    const c = new THREE.Shape();
    c.moveTo(Math.cos(a0) * r0, y0 + Math.sin(a0) * r0);
    c.lineTo(Math.cos(a0) * r1, y0 + Math.sin(a0) * r1);
    c.lineTo(Math.cos(a1) * r1, y0 + Math.sin(a1) * r1);
    c.lineTo(Math.cos(a1) * r0, y0 + Math.sin(a1) * r0);
    c.closePath();
    poe(new THREE.ExtrudeGeometry(c, { depth: chave ? 0.13 : 0.075 + (k % 3) * 0.012, bevelEnabled: false }), M.collar, 40 + k * 7, 0);
  }
  for (const s of [-1, 1]) {
    const [s0, s1] = [s * 0.12, s * (R + 0.2)].sort((a, b) => a - b);
    caixa(s0, s1, y0 + R * 0.93, o.vao.h + 0.24, 0.1);
    const [u0, u1] = [s * R * 0.6, s * (R + 0.02)].sort((a, b) => a - b);
    caixa(u0, u1, y0 + R * 0.45, y0 + R, 0.1);
  }
  caixa(-0.13, 0.13, o.vao.h - 0.03, o.vao.h + 0.33, 0.13);
  // a soleira gasta (rente ao chão)
  const so = new THREE.Mesh(blocoGeo(o.esp + 0.24, 0.04, o.vao.w, 57), M.dressed);
  so.position.set(fx - sx * (o.esp / 2 - 0.09), 0, z);
  B.add(so);
}

export interface CasaArte {
  id: string;
  rect: number[];
  sx: number; // para onde a fachada olha
  fx: number; // a face dela
  z: number; // o meio da porta
  zPlaca: number;
  janela: number;
  mesa: { x: number; z: number };
}
export interface ArtePortas {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  HC: number; // o alto do andar de baixo
  PW: number; // a espessura das paredes
  recuo: number; // o quanto o andar de cima recua
  jan: { w: number; y0: number; y1: number };
  casas: CasaArte[];
  marco: { x: number; z: number; largura: number; altura: number };
  pat: { x0: number; z0: number; x1: number; z1: number; y: number };
  escX: number; // o pé dos degraus
}
export const ALTO_CASA = 5.9; // (onde acaba a pedra lavrada do andar de cima e a caverna recomeça)

export function artePortas(o: ArtePortas) {
  const { kit, B, M, boxes, rects, H, HC, PW } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const pano = new Acc();
  let s = 11807;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  // uma pedra (ou tábua) com a colisão: o dado sempre; o jogador, se `rect`
  const peca = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => {
    const [xa, xb] = x0 < x1 ? [x0, x1] : [x1, x0];
    const [za, zb] = z0 < z1 ? [z0, z1] : [z1, z0];
    B.stone(xb - xa, y1 - y0, zb - za, mat, (xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2);
    boxes.push({ min: V(xa, y0, za), max: V(xb, y1, zb) });
    if (rect) rects.push([xa, za, xb, zb, y1]);
  };
  const solto = (g: THREE.BufferGeometry, cor: number[]) => pano.geo(g, cor);
  const bilha = (x: number, z: number, h: number, y = 0, cor = BARRO) => {
    solto(bilhaGeo(x, y, z, h), cor);
    const r = h * 0.34;
    boxes.push({ min: V(x - r, y, z - r), max: V(x + r, y + h, z + r) });
    if (y < 0.1) {
      rects.push([x - r, z - r, x + r, z + r, h]);
      kit.contact(x, z, h * 1.3, h * 1.3);
    }
  };
  // UM PANO EM PREGAS num plano qualquer: do alto `a`→`b` até `c`→`d` embaixo (a sob, b sob), a prega para o lado de `n`; `v` em metros
  const pregas = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, c: THREE.Vector3, n: THREE.Vector3, cor: number[], q: { prega?: number; rows?: number; bainha?: number; barriga?: number } = {}) => {
    const W = a.distanceTo(b);
    const Hh = a.distanceTo(d);
    const cols = Math.max(4, 2 * Math.round(W / 0.2));
    const rows = q.rows ?? 4;
    const G: { p: THREE.Vector3; u: number; v: number }[][] = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      G.push(
        Array.from({ length: cols + 1 }, (_, i) => {
          const u = i / cols;
          const p = a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), t);
          if (r === rows) p.y += (rnd() - 0.5) * (q.bainha ?? 0.06);
          const amp = (q.prega ?? 0.035) * (0.5 + t);
          p.addScaledVector(n, (i % 2 ? amp : 0) + 0.006 * Math.sin(i * 1.7 + r * 2.1) + (q.barriga ?? 0) * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, t)));
          return { p, u: u * W, v: ((1 - t) * Hh) / 2 };
        }),
      );
    }
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < cols; i++) {
        const [A, Bq, Cq, D] = [G[r][i], G[r][i + 1], G[r + 1][i + 1], G[r + 1][i]];
        pano.tri(A.p, Bq.p, Cq.p, n, cor, [A.u, A.v], [Bq.u, Bq.v], [Cq.u, Cq.v]);
        pano.tri(A.p, Cq.p, D.p, n, cor, [A.u, A.v], [Cq.u, Cq.v], [D.u, D.v]);
      }
  };

  // ══ 1 · AS FACHADAS: a moldura de chuva (porta e placa, uma coisa só), a mísula do terraço, o andar de cima com as portas do terraço, a cornija e a
  // rocha da caverna que recomeça em cima ══
  for (const c of o.casas) {
    const [, z0, , z1] = c.rect;
    const { sx, fx } = c;
    const P = (d: number) => fx + sx * d; // (d metros para fora da fachada)
    const nx = V(sx, 0, 0);
    // a moldura: da ombreira de fora até passar a placa, descendo na ponta dela
    const lado = Math.sign(c.zPlaca - c.z);
    const zA = c.z - lado * 0.92;
    const zB = c.zPlaca + lado * 0.46;
    peca(M.collar, fx, 2.56, zA, P(0.15), 2.72, zB);
    peca(M.dressed, fx, 2.72, zA - lado * 0.04, P(0.2), 2.79, zB + lado * 0.04);
    for (const q of [zB - lado * 0.09, zA + lado * 0.09]) peca(M.collar, fx, 2.3, q - 0.09, P(0.12), 2.56, q + 0.09);
    // as mísulas embaixo da beira do terraço
    for (let z = z0 + 0.35; z < z1 - 0.1; z += (z1 - z0 - 0.7) / Math.max(2, Math.round((z1 - z0) / 1.5))) peca(M.dressed, fx, HC - 0.26, z - 0.1, P(0.1), HC, z + 0.1);
    // o andar de cima: duas portas para o terraço (a de um lado com um pano, a do outro fechada a tábuas ou aberta no escuro)
    const xu = fx - sx * o.recuo;
    const U = (d: number) => xu + sx * d;
    const yT = HC + 0.18;
    const zm = (z0 + z1) / 2;
    const vaoAlto = (z: number, tipo: 'escuro' | 'pano' | 'tabuas', cor: number[]) => {
      const w = 0.8;
      const h = 1.62;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.dark);
      m.position.set(U(0.006), yT + h / 2, z);
      m.rotation.y = (sx * Math.PI) / 2;
      B.add(m);
      for (const q of [-1, 1]) peca(M.dressed, xu, yT, z + q * (w / 2), U(0.09), yT + h, z + q * (w / 2 + 0.13));
      peca(M.dressed, xu, yT + h, z - w / 2 - 0.2, U(0.12), yT + h + 0.2, z + w / 2 + 0.2);
      if (tipo === 'pano') {
        vara(B, M.wood, V(U(0.1), yT + h - 0.05, z - w / 2 - 0.04), V(U(0.1), yT + h - 0.05, z + w / 2 + 0.04), 0.045);
        pregas(V(U(0.06), yT + h - 0.06, z - w / 2), V(U(0.06), yT + h - 0.06, z + w / 2), V(U(0.06), yT + 0.1, z - w / 2), V(U(0.06), yT + 0.1, z + w / 2), nx, cor);
      } else if (tipo === 'tabuas') {
        for (const [y, r] of [[0.5, 0.1], [0.95, -0.14], [1.32, 0.05]] as const) {
          const b = new THREE.Mesh(caixaM(0.05, 0.17, w + 0.34, Math.round(z * 7 + y * 10)), M.wood);
          b.position.set(U(0.12), yT + y, z);
          b.rotation.x = r;
          B.add(b);
        }
      }
    };
    const altos: Record<string, [Parameters<typeof vaoAlto>[1], Parameters<typeof vaoAlto>[1], number[]]> = {
      P1: ['tabuas', 'escuro', PANO.anil],
      P2: ['escuro', 'pano', PANO.ferrugem],
      P3: ['pano', 'escuro', PANO.linho],
      P4: ['escuro', 'tabuas', PANO.ocre],
    };
    const [ta, tb, cor] = altos[c.id];
    vaoAlto(zm - 1.2, ta, cor);
    vaoAlto(zm + 1.2, tb, cor);
    // a cornija e, em cima, a rocha
    peca(M.collar, xu, ALTO_CASA - 0.16, z0, U(0.16), ALTO_CASA, z1);
    const L = z1 - z0;
    B.add(
      new THREE.Mesh(
        rockSheet({ origin: V(U(0.02), ALTO_CASA - 0.02, sx > 0 ? z1 : z0), u: V(0, 0, -sx), v: V(0, 1, 0), lu: L, lv: H - ALTO_CASA + 0.1, cell: 0.55, amp: 0.24, freq: 0.8, seed: 11811 + Math.round(c.z), bulge: (_u, t) => 0.12 + t * 0.22, pin: (u, t) => Math.min(1, u / 0.4, (L - u) / 0.4, t / 0.3 + 0.2) }),
        M.rock,
      ),
    );
    boxes.push({ min: V(Math.min(xu, U(0.4)), ALTO_CASA, z0), max: V(Math.max(xu, U(0.4)), H, z1) });
    // o cano da calha: a pedra furada que joga a água do terraço na rua, e a mancha que ela deixou
    const zc = lado > 0 ? z0 + 0.34 : z1 - 0.34;
    peca(M.dressed, fx, HC + 0.02, zc - 0.11, P(0.34), HC + 0.16, zc + 0.11);
    const d = kit.damp(P(0.005), HC - 1.0, zc, sx, 0, 1.5);
    d.userData.merge = true;
  }

  // ══ 2 · O QUE FICOU NOS TERRAÇOS E NAS FACHADAS: os panos jogados na beira, as bilhas, os toldos em cima das janelas ══
  const casa = (id: string) => o.casas.find((c) => c.id === id)!;
  const naBeira = (c: CasaArte, zc: number, w: number, desce: number, cor: number[]) => {
    const n = V(c.sx, 0, 0);
    const x = c.fx + c.sx * 0.16;
    const y = HC + 0.215;
    pregas(V(x, y, zc - w / 2), V(x, y, zc + w / 2), V(x, y - desce, zc - w / 2), V(x, y - desce, zc + w / 2), n, cor, { prega: 0.025 });
    // (a parte que fica em cima do terraço)
    const xi = c.fx - c.sx * 0.5;
    pano.quad(V(xi, y, zc - w / 2), V(x, y, zc - w / 2), V(x, y, zc + w / 2), V(xi, y, zc + w / 2), V(0, 1, 0), cor, 0, [[0, 0.3], [0, 0.6], [w, 0.6], [w, 0.3]]);
  };
  naBeira(casa('P2'), -16.0, 1.3, 1.0, PANO.anil);
  naBeira(casa('P4'), -1.2, 1.2, 0.95, PANO.ocre);
  naBeira(casa('P3'), -1.5, 1.4, 1.15, PANO.ferrugem);
  naBeira(casa('P1'), -11.15, 1.0, 0.8, PANO.oliva);
  const noTerraco = (c: CasaArte, z: number, h: number, cor = BARRO) => {
    const x = c.fx - c.sx * 0.35;
    solto(bilhaGeo(x, HC + 0.18, z, h), cor);
  };
  noTerraco(casa('P1'), -13.0, 0.5);
  noTerraco(casa('P1'), -12.55, 0.34, BARRO2);
  noTerraco(casa('P2'), -12.0, 0.46, BARRO2);
  noTerraco(casa('P3'), -4.0, 0.42);
  noTerraco(casa('P3'), -7.9, 0.52, BARRO2);
  noTerraco(casa('P3'), -7.4, 0.32);
  noTerraco(casa('P4'), -4.6, 0.44);
  // O TOLDO em cima da janela: duas varas, o pano caído para a rua; o da casa vazia rasgou (sobrou uma vara e um trapo)
  const toldo = (c: CasaArte, inteiro: boolean, cor: number[]) => {
    const z = c.janela;
    const [ya, yb] = [2.62, 2.32];
    const X = (d: number) => c.fx + c.sx * d;
    const w = 1.25;
    boxes.push({ min: V(Math.min(c.fx, X(0.78)), 2.18, z - w / 2 - 0.06), max: V(Math.max(c.fx, X(0.78)), ya + 0.05, inteiro ? z + w / 2 + 0.06 : z - w / 2 + 0.12) });
    if (!inteiro) boxes.push({ min: V(Math.min(c.fx, X(0.1)), 2.0, z - w / 2), max: V(Math.max(c.fx, X(0.1)), ya + 0.05, z + w / 2) });
    vara(B, M.wood, V(X(0.05), ya, z - w / 2), V(X(0.05), ya, z + w / 2), 0.05);
    for (const q of [-1, 1]) if (inteiro || q < 0) vara(B, M.wood, V(X(0), ya - 0.42, z + q * (w / 2 - 0.03)), V(X(0.72), yb - 0.02, z + q * (w / 2 - 0.03)), 0.045);
    if (inteiro) {
      vara(B, M.wood, V(X(0.72), yb, z - w / 2 - 0.04), V(X(0.72), yb, z + w / 2 + 0.04), 0.045);
      pregas(V(X(0.05), ya + 0.03, z - w / 2), V(X(0.05), ya + 0.03, z + w / 2), V(X(0.72), yb + 0.04, z - w / 2), V(X(0.72), yb + 0.04, z + w / 2), V(0, 1, 0), cor, { prega: 0.02, rows: 3, bainha: 0, barriga: -0.07 });
      pregas(V(X(0.74), yb + 0.03, z - w / 2), V(X(0.74), yb + 0.03, z + w / 2), V(X(0.75), yb - 0.17, z - w / 2), V(X(0.75), yb - 0.17, z + w / 2), V(c.sx, 0, 0), cor, { prega: 0.02, rows: 1 });
    } else pregas(V(X(0.07), ya, z - w / 2), V(X(0.07), ya, z - w / 2 + 0.5), V(X(0.09), ya - 0.62, z - w / 2 + 0.03), V(X(0.09), ya - 0.4, z - w / 2 + 0.4), V(c.sx, 0, 0), cor, { bainha: 0.2 });
  };
  toldo(casa('P3'), true, PANO.ocre);
  toldo(casa('P1'), false, PANO.linho);
  // o pano da janela, por dentro, puxado para um lado
  const cortina = (c: CasaArte, lado: number, cor: number[]) => {
    const x = c.fx - c.sx * (PW + 0.05);
    const zo = c.janela - lado * (o.jan.w / 2 + 0.05);
    boxes.push({ min: V(x - 0.04, o.jan.y1, c.janela - 0.56), max: V(x + 0.04, o.jan.y1 + 0.07, c.janela + 0.56) });
    vara(B, M.wood, V(x, o.jan.y1 + 0.03, c.janela - 0.55), V(x, o.jan.y1 + 0.03, c.janela + 0.55), 0.04);
    pregas(V(x, o.jan.y1 + 0.02, zo), V(x, o.jan.y1 + 0.02, zo + lado * 0.44), V(x, o.jan.y0 - 0.12, zo), V(x, o.jan.y0 - 0.12, zo + lado * 0.3), V(c.sx, 0, 0), cor, { prega: 0.045 });
  };
  cortina(casa('P1'), 1, PANO.anil);
  cortina(casa('P2'), -1, PANO.ocre);
  cortina(casa('P3'), 1, PANO.linho);
  cortina(casa('P4'), 1, PANO.ferrugem);

  // ══ 3 · OS VARAIS por cima da rua, de um andar de cima ao outro (a corda frouxa; os panos esquecidos num, a corda vazia no outro) ══
  const varal = (z: number, y: number, x0: number, x1: number, panos: [number, number, number, number[]][]) => {
    const f = (x: number) => y - 0.42 * (1 - Math.pow((2 * (x - x0)) / (x1 - x0) - 1, 2));
    const n = 8;
    for (let k = 0; k < n; k++) {
      const a = x0 + ((x1 - x0) * k) / n;
      const b = x0 + ((x1 - x0) * (k + 1)) / n;
      vara(B, M.wood, V(a, f(a), z), V(b, f(b), z), 0.03);
    }
    for (const [x, w, h, cor] of panos) pregas(V(x, f(x) + 0.01, z), V(x + w, f(x + w) + 0.01, z), V(x + 0.02, f(x) - h, z), V(x + w - 0.02, f(x + w) - h, z), V(0, 0, 1), cor, { prega: 0.05, bainha: 0.1 });
  };
  const xv = 3.4 + o.recuo;
  varal(-15.0, 5.55, -xv, xv, [[-3.1, 1.0, 1.05, PANO.linho], [-1.75, 0.7, 0.85, PANO.ferrugem], [1.3, 1.25, 0.95, PANO.anil]]);
  varal(-3.4, 5.6, -xv, xv, [[1.7, 0.8, 0.9, PANO.oliva]]);

  // ══ 4 · POR DENTRO DAS CASAS: quem saiu deixou tudo no lugar ══
  // a CAMA: o estrado de pedra, a esteira, o cobertor dobrado no pé (ou desfeito) e o rolo da cabeça; `cab` = o lado da cabeceira em z
  const cama = (x0: number, z0: number, x1: number, z1: number, cab: number, cor: number[], desfeita: boolean) => {
    peca(M.stone, x0, 0, z0, x1, 0.34, z1, true);
    const cx = (x0 + x1) / 2;
    const w = x1 - x0;
    solto(new THREE.BoxGeometry(w - 0.06, 0.08, z1 - z0 - 0.06).translate(cx, 0.38, (z0 + z1) / 2), [0.5, 0.44, 0.3]);
    const zc = cab > 0 ? z1 - 0.2 : z0 + 0.2;
    solto(new THREE.CylinderGeometry(0.1, 0.1, w - 0.16, 7).rotateZ(Math.PI / 2).translate(cx, 0.5, zc), PANO.linho);
    if (desfeita) {
      const zi = cab > 0 ? z0 + 0.04 : z1 - 0.04;
      const zf = cab > 0 ? z1 - 0.75 : z0 + 0.75;
      pregas(V(x0 + 0.02, 0.45, zi), V(x1 - 0.02, 0.45, zi), V(x0 + 0.06, 0.47, zf), V(x1 - 0.2, 0.5, zf + cab * 0.2), V(0, 1, 0), cor, { prega: 0.05, barriga: 0.06, bainha: 0.02 });
    } else {
      const zp = cab > 0 ? z0 + 0.25 : z1 - 0.25;
      for (let k = 0; k < 3; k++) solto(new THREE.BoxGeometry(w - 0.2 - k * 0.03, 0.06, 0.36 - k * 0.02).translate(cx, 0.45 + k * 0.062, zp), k === 1 ? cor.map((q) => q * 0.8) : cor);
    }
  };
  // a PRATELEIRA na parede do fundo (dentro), com as bilhas
  const prateleira = (c: CasaArte, zc: number, larg: number, y: number, hs: [number, number][]) => {
    const xf = c.sx > 0 ? X0 : X1;
    const d = xf + c.sx * 0.3;
    peca(M.wood, xf, y - 0.05, zc - larg / 2, d, y, zc + larg / 2);
    rects.push([Math.min(xf, d), zc - larg / 2, Math.max(xf, d), zc + larg / 2]);
    boxes.push({ min: V(Math.min(xf, d), y, zc - larg / 2), max: V(Math.max(xf, d), y + 0.36, zc + larg / 2) });
    for (const q of [-1, 1]) peca(M.woodV, xf, y - 0.3, zc + q * (larg / 2 - 0.12) - 0.04, xf + c.sx * 0.2, y - 0.05, zc + q * (larg / 2 - 0.12) + 0.04);
    hs.forEach(([dz, h], i) => solto(bilhaGeo(xf + c.sx * 0.15, y, zc + dz, h), i % 2 ? BARRO2 : BARRO));
  };
  const esteira = (x0: number, z0: number, x1: number, z1: number, cor: number[]) => pano.quad(V(x0, 0.02, z0), V(x1, 0.02, z0), V(x1, 0.02, z1), V(x0, 0.02, z1), V(0, 1, 0), cor, 0, [[0, 0.02], [0.95, 0.02], [0.95, 0.75], [0, 0.75]]);

  { // P1: o TEAR parado, em frente à porta; a cama feita no canto da janela
    const c = casa('P1');
    const x = X0 + 0.42;
    const [za, zb] = [-13.75, -12.35];
    for (const z of [za, zb]) {
      peca(M.woodV, x - 0.05, 0, z - 0.05, x + 0.05, 1.85, z + 0.05);
      peca(M.wood, x - 0.3, 0, z - 0.05, x + 0.3, 0.1, z + 0.05);
    }
    for (const y of [1.78, 0.42]) vara(B, M.wood, V(x, y, za - 0.08), V(x, y, zb + 0.08), 0.1);
    for (let k = 0; k < 34; k++) {
      const z = za + 0.12 + (k * (zb - za - 0.24)) / 33; // (a urdidura: fios juntos e apagados; poucos e claros liam como uma contagem de riscos)
      solto(new THREE.BoxGeometry(0.008, 0.72, 0.014).translate(x + 0.05, 1.36, z), k % 3 ? [0.2, 0.15, 0.09] : [0.26, 0.2, 0.12]);
    }
    pregas(V(x + 0.06, 1.02, za + 0.1), V(x + 0.06, 1.0, zb - 0.1), V(x + 0.06, 0.46, za + 0.1), V(x + 0.06, 0.46, zb - 0.1), V(1, 0, 0), PANO.ferrugem, { prega: 0.004, bainha: 0, rows: 2 });
    vara(B, M.wood, V(x + 0.09, 1.04, za - 0.02), V(x + 0.09, 1.02, zb + 0.02), 0.045, 0.07); // (o pente, onde o fio parou)
    rects.push([x - 0.3, za - 0.1, x + 0.3, zb + 0.1]);
    boxes.push({ min: V(x - 0.1, 0.3, za), max: V(x + 0.14, 1.85, zb) });
    solto(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 8).rotateX(1.3).translate(x + 0.5, 0.1, za - 0.1), PANO.ferrugem); // (o novelo no chão)
    cama(X0 + 0.02, Z0 + 0.08, X0 + 0.95, Z0 + 1.98, -1, PANO.anil, false);
    prateleira(c, -11.35, 1.1, 1.55, [[-0.3, 0.3], [0.05, 0.22], [0.36, 0.34]]);
    esteira(-5.7, -17.4, -4.9, -16.0, PANO.oliva);
    bilha(-4.05, -10.9, 0.6);
    bilha(-4.1, -17.6, 0.48, 0, BARRO2);
  }
  { // P2: a casa das bilhas: as prateleiras cheias, o monte de barro que secou, a cama enrolada
    const c = casa('P2');
    prateleira(c, -13.5, 1.7, 1.65, [[-0.65, 0.34], [-0.3, 0.26], [0.05, 0.36], [0.4, 0.24], [0.68, 0.3]]);
    prateleira(c, -13.5, 1.7, 1.0, [[-0.55, 0.28], [-0.1, 0.34], [0.5, 0.26]]);
    bilha(6.62, -12.3, 0.72);
    bilha(6.1, -11.9, 0.5, 0, BARRO2);
    bilha(6.65, -11.3, 0.58);
    bilha(4.0, -10.95, 0.52, 0, BARRO2);
    // a roda do oleiro, com o pote que não terminou
    const [rx, rz] = [5.55, -11.2];
    for (const [r, y, h] of [[0.34, 0.09, 0.1], [0.07, 0.3, 0.42], [0.24, 0.53, 0.06]] as const) B.add(em(new THREE.CylinderGeometry(r, r, h, 12), M.wood, rx, y, rz));
    solto(new THREE.CylinderGeometry(0.15, 0.11, 0.16, 9).translate(rx, 0.64, rz), BARRO2);
    boxes.push({ min: V(rx - 0.33, 0, rz - 0.33), max: V(rx + 0.33, 0.72, rz + 0.33) });
    rects.push([rx - 0.33, rz - 0.33, rx + 0.33, rz + 0.33]);
    cama(X1 - 0.95, Z0 + 0.08, X1 - 0.02, Z0 + 1.98, -1, PANO.ocre, false);
    esteira(4.9, -17.4, 5.7, -16.0, PANO.ferrugem);
  }
  { // P3: a casa de quem ficou: a cama desfeita, a mesa posta, a água no canto
    const c = casa('P3');
    cama(X1 - 0.95, -2.2, X1 - 0.02, -0.3, 1, PANO.ferrugem, true);
    prateleira(c, -4.6, 1.5, 1.5, [[-0.5, 0.3], [-0.12, 0.24], [0.22, 0.34], [0.55, 0.22]]);
    esteira(4.6, -5.9, 5.0, -5.0, PANO.anil);
    esteira(4.75, -2.2, 5.6, -0.5, PANO.ocre);
    bilha(4.05, -0.45, 0.66);
    bilha(4.5, -0.4, 0.44, 0, BARRO2);
    bilha(6.6, -8.05, 0.6, 0, BARRO2);
    // na mesa: a tigela e a caneca de quem comeu
    solto(new THREE.CylinderGeometry(0.11, 0.06, 0.07, 9).translate(c.mesa.x - 0.12, 0.775, c.mesa.z - 0.42), BARRO);
    solto(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 7).translate(c.mesa.x + 0.14, 0.79, c.mesa.z - 0.36), BARRO2);
  }
  { // P4: a casa pequena: o berço ao pé da cama, o cavalinho no peitoril da janela
    const c = casa('P4');
    cama(X0 + 0.02, -4.82, X0 + 0.95, -3.0, -1, PANO.oliva, false);
    const [bx, bz] = [-6.42, -0.55];
    for (const q of [-1, 1]) {
      const a = new THREE.Mesh(caixaM(0.5, 0.42, 0.05, 71), M.wood);
      a.position.set(bx, 0.33, bz + q * 0.38);
      B.add(a);
      const b = new THREE.Mesh(caixaM(0.05, 0.3, 0.76, 73), M.wood);
      b.position.set(bx + q * 0.22, 0.31, bz);
      b.rotation.z = -q * 0.18;
      B.add(b);
      const r = new THREE.Mesh(caixaM(0.62, 0.06, 0.06, 75), M.wood);
      r.position.set(bx, 0.05, bz + q * 0.38);
      B.add(r);
    }
    B.stone(0.42, 0.04, 0.72, M.wood, bx, 0.18, bz);
    solto(new THREE.BoxGeometry(0.36, 0.08, 0.66).translate(bx, 0.24, bz), PANO.linho);
    boxes.push({ min: V(bx - 0.31, 0, bz - 0.42), max: V(bx + 0.31, 0.55, bz + 0.42) });
    rects.push([bx - 0.31, bz - 0.42, bx + 0.31, bz + 0.42]);
    kit.contact(bx, bz, 0.9, 1.1);
    bilha(-4.05, -4.7, 0.5);
    prateleira(c, -2.2, 0.9, 1.5, [[-0.22, 0.26], [0.2, 0.3]]);
    // o CAVALINHO de madeira, no peitoril: o corpo, o pescoço, a cabeça, as rodas
    const hx = c.fx - 0.09;
    const hz = c.janela + 0.12;
    const y = o.jan.y0;
    for (const [w, h, d, yy, zz, r] of [[0.07, 0.08, 0.2, 0.13, 0, 0], [0.05, 0.13, 0.05, 0.2, -0.09, -0.35], [0.05, 0.05, 0.1, 0.265, -0.135, 0.2], [0.04, 0.03, 0.24, 0.045, 0, 0], [0.03, 0.06, 0.03, 0.075, -0.07, 0], [0.03, 0.06, 0.03, 0.075, 0.07, 0]] as const) {
      solto(new THREE.BoxGeometry(w, h, d).rotateX(r).translate(hx, y + yy, hz + zz), r ? PANO.ferrugem : PANO.ocre); // (a tinta gasta)
    }
    for (const dz of [-0.09, 0.09]) for (const dx of [-0.04, 0.04]) B.add(em(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 7).rotateZ(Math.PI / 2), M.wood, hx + dx, y + 0.035, hz + dz));
    boxes.push({ min: V(hx - 0.06, y, hz - 0.19), max: V(hx + 0.06, y + 0.3, hz + 0.13) });
  }

  // ══ 5 · A RUA: o rego no meio (a água da pedra do teto ia por ele até o tanque), o tanque seco no fundo sul, o carrinho carregado no beco, a escada
  // de mão do largo, as bilhas da soleira ══
  {
    const xr = -0.42;
    const [za, zb] = [Z0 + 1.2, -1.15];
    B.stone(0.2, 0.012, zb - za, M.rock, xr, 0.0, (za + zb) / 2);
    for (const q of [-1, 1]) {
      let z = za;
      while (z < zb - 0.2) {
        const L = Math.min(0.5 + rnd() * 0.5, zb - z);
        if (rnd() > 0.08) B.stone(0.1, 0.036, L - 0.02, M.dressed, xr + q * (0.15 + rnd() * 0.012), 0.014, z + L / 2);
        z += L;
      }
    }
  }
  { // o TANQUE da rua, seco, encostado na rocha do sul: a bacia, a bica, a pedra de esfregar, o pano que ficou na beira
    const [xa, xb] = [-1.05, 1.05];
    const zf = Z1 - 0.72;
    const alt = 0.6;
    peca(M.dressed, xa, 0, zf, xb, alt, zf + 0.14, true);
    peca(M.dressed, xa, 0, zf + 0.14, xa + 0.14, alt, Z1);
    peca(M.dressed, xb - 0.14, 0, zf + 0.14, xb, alt, Z1);
    B.stone(xb - xa - 0.28, 0.1, 0.58, M.rock, 0, 0.17, zf + 0.43);
    boxes.push({ min: V(xa, 0, zf), max: V(xb, 0.25, Z1) });
    rects.push([xa, zf, xb, Z1, alt]);
    for (const [x0, x1, z0, z1] of [[xa - 0.05, xb + 0.05, zf - 0.05, zf + 0.17], [xa - 0.05, xa + 0.16, zf + 0.17, Z1], [xb - 0.16, xb + 0.05, zf + 0.17, Z1]]) peca(M.collar, x0, alt, z0, x1, alt + 0.07, z1);
    kit.contact(0, zf + 0.2, 2.9, 1.5);
    // a parede da bica: o painel de cantaria com o arquinho cego e a pedra furada
    peca(M.dressed, xa - 0.2, alt - 0.02, Z1 - 0.1, xb + 0.2, 1.95, Z1);
    peca(M.collar, xa - 0.3, 1.95, Z1 - 0.18, xb + 0.3, 2.1, Z1);
    const b = new THREE.Mesh(blocoGeo(0.22, 0.2, 0.3, 91), M.collar);
    b.position.set(0, 1.28, Z1 - 0.2);
    B.add(b);
    B.stone(0.09, 0.07, 0.012, M.dark, 0, 1.28, Z1 - 0.355);
    boxes.push({ min: V(-0.11, 1.18, Z1 - 0.36), max: V(0.11, 1.38, Z1) });
    const m = kit.damp(0, 0.95, Z1 - 0.1, 0, -1, 1.1);
    m.userData.merge = true;
    // a pedra de esfregar, inclinada para dentro da bacia
    const e = new THREE.Mesh(caixaM(0.4, 0.05, 0.6, 93), M.stone);
    e.position.set(0.55, 0.52, zf + 0.36);
    e.rotation.x = 0.42;
    B.add(e);
    boxes.push({ min: V(0.33, 0.25, zf + 0.05), max: V(0.77, 0.66, Z1) });
    pregas(V(-0.85, alt + 0.085, zf - 0.06), V(-0.3, alt + 0.085, zf - 0.06), V(-0.83, 0.24, zf - 0.07), V(-0.33, 0.2, zf - 0.07), V(0, 0, -1), PANO.anil, { prega: 0.03 });
    pano.quad(V(-0.85, alt + 0.085, zf - 0.06), V(-0.3, alt + 0.085, zf - 0.06), V(-0.3, alt + 0.08, zf + 0.18), V(-0.85, alt + 0.08, zf + 0.18), V(0, 1, 0), PANO.anil, 0, [[0, 0.5], [0.55, 0.5], [0.55, 0.62], [0, 0.62]]);
    bilha(1.55, Z1 - 0.32, 0.62);
    bilha(2.02, Z1 - 0.3, 0.42, 0, BARRO2);
    // a rocha da caverna em cima do tanque (a rua acaba nela)
    B.add(
      new THREE.Mesh(
        rockSheet({ origin: V(3.4, 2.1, Z1), u: V(-1, 0, 0), v: V(0, 1, 0), lu: 6.8, lv: H - 2.0, cell: 0.7, amp: 0.3, freq: 0.6, seed: 11831, bulge: (_u, t) => 0.05 + 0.1 * Math.min(1, t / 2), pin: (u, t) => Math.min(1, u / 0.6, (6.8 - u) / 0.6, t / 0.6) }),
        M.rock,
      ),
    );
    boxes.push({ min: V(-3.4, 2.05, Z1 - 0.4), max: V(3.4, H, Z1) });
  }
  { // O CARRINHO no beco: alguém carregou tudo e não foi (ou foi sem ele)
    const [cx, cz, yaw] = [4.45, -9.45, 0.16];
    const g = new THREE.Group();
    const poe = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => {
      const m = new THREE.Mesh(caixaM(w, h, d, x * 9 + z * 5 + 3), M.wood);
      m.position.set(x, y, z);
      m.rotation.z = rz;
      g.add(m);
    };
    for (const z of [-0.24, 0, 0.24]) poe(1.0, 0.05, 0.225, 0, 0.5, z);
    for (const q of [-1, 1]) {
      poe(1.0, 0.2, 0.04, 0, 0.62, q * 0.37);
      poe(0.72, 0.05, 0.05, -0.82, 0.38, q * 0.27, 0.32); // (os varais do carrinho, no chão)
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 4, 12), M.wood);
      r.position.set(0.12, 0.3, q * 0.44);
      g.add(r);
      for (let k = 0; k < 3; k++) {
        const e = new THREE.Mesh(caixaM(0.52, 0.04, 0.035, k), M.wood);
        e.position.set(0.12, 0.3, q * 0.44);
        e.rotation.z = (k * Math.PI) / 3 + 0.3;
        g.add(e);
      }
    }
    poe(0.05, 0.06, 0.95, 0.12, 0.3, 0);
    g.position.set(cx, 0, cz);
    g.rotation.y = yaw;
    B.addGroup(g);
    // a carga: a esteira enrolada, as trouxas, uma bilha no meio delas
    const no = (x: number, y: number, z: number) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw).add(V(cx, 0, cz));
    const trouxa = (x: number, y: number, z: number, r: number, cor: number[]) => {
      const q = no(x, y, z);
      const t = new THREE.IcosahedronGeometry(r, 1);
      t.scale(1.15, 0.8, 1);
      solto(t.translate(q.x, q.y, q.z), cor);
      solto(new THREE.ConeGeometry(r * 0.3, r * 0.5, 5).rotateX(Math.PI).translate(q.x, q.y + r * 0.92, q.z), cor);
    };
    trouxa(-0.2, 0.7, 0.12, 0.23, PANO.ferrugem);
    trouxa(0.24, 0.68, -0.14, 0.2, PANO.linho);
    trouxa(0.2, 0.7, 0.2, 0.16, PANO.oliva);
    const q = no(-0.12, 0.92, -0.16);
    solto(new THREE.CylinderGeometry(0.1, 0.1, 0.95, 8).rotateZ(Math.PI / 2).rotateY(yaw + 0.25).translate(q.x, q.y - 0.12, q.z), [0.62, 0.42, 0.2]);
    boxes.push({ min: V(cx - 1.2, 0, cz - 0.62), max: V(cx + 0.62, 1.05, cz + 0.62) });
    rects.push([cx - 1.15, cz - 0.58, cx + 0.6, cz + 0.58]);
    kit.contact(cx, cz, 1.9, 1.6);
  }
  { // o LARGO do patamar: a escada de mão que sobe ao terraço da casa pequena; as bilhas encostadas
    const c = casa('P4');
    const zf = c.rect[1];
    const x = -6.35;
    escadaDeMao(B, M, V(x, 0, zf - 0.82), V(x, HC + 0.75, zf - 0.09), V(1, 0, 0), { falta: [6] });
    rects.push([x - 0.32, zf - 0.88, x + 0.32, zf]);
    for (let k = 0; k < 4; k++) boxes.push({ min: V(x - 0.3, k * 1.05, zf - 0.86 + k * 0.18), max: V(x + 0.3, (k + 1) * 1.05, zf - 0.86 + (k + 1) * 0.18 + 0.12) });
    bilha(-4.0, zf - 0.3, 0.56);
    bilha(-4.45, zf - 0.24, 0.36, 0, BARRO2);
    bilha(-3.85, casa('P1').rect[3] + 0.32, 0.6, 0, BARRO2);
    bilha(-4.38, casa('P1').rect[3] + 0.27, 0.42);
  }

  // ══ 6 · O FIM DA RUA: a parede da porta é a última fachada: a cornija e a rocha em cima (a lei e a lanterna ficam na pedra lisa) ══
  {
    const Y = 5.05;
    peca(M.collar, -3.4, Y, Z0, 3.4, Y + 0.16, Z0 + 0.2);
    peca(M.dressed, -3.4, Y - 0.14, Z0, 3.4, Y, Z0 + 0.12);
    const lu = 2 * (3.4 + o.recuo);
    B.add(
      new THREE.Mesh(
        rockSheet({ origin: V(-lu / 2, Y + 0.14, Z0), u: V(1, 0, 0), v: V(0, 1, 0), lu, lv: H - Y - 0.05, cell: 0.6, amp: 0.28, freq: 0.7, seed: 11841, bulge: (_u, t) => 0.1 + t * 0.16, pin: (u, t) => Math.min(1, u / 0.4, (lu - u) / 0.4, t / 0.3 + 0.2) }),
        M.rock,
      ),
    );
    boxes.push({ min: V(-lu / 2, Y + 0.14, Z0), max: V(lu / 2, H, Z0 + 0.4) });
  }

  // ══ 7 · O MARCO: a capa em duas águas e a base gasta (a face das duas casas não se toca) ══
  {
    const m = o.marco;
    const w = m.largura + 0.12;
    const sh = new THREE.Shape();
    sh.moveTo(-0.24, 0);
    sh.lineTo(0.24, 0);
    sh.lineTo(0.24, 0.07);
    sh.lineTo(0, 0.2);
    sh.lineTo(-0.24, 0.07);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2);
    uvMetros(g, 95);
    g.translate(m.x, m.altura, m.z);
    B.add(new THREE.Mesh(g, M.collar));
    // (as costas, viradas para o fim da rua: o painel rebaixado, liso; ninguém escreveu nada ali)
    const zb = m.z - 0.175;
    for (const [x0, y0, x1, y1] of [[-0.75, 0.3, 0.75, 0.42], [-0.75, 1.86, 0.75, 1.98], [-0.75, 0.42, -0.63, 1.86], [0.63, 0.42, 0.75, 1.86]]) peca(M.collar, m.x + x0, y0, zb - 0.045, m.x + x1, y1, zb);
    boxes.push({ min: V(m.x - w / 2, m.altura, m.z - 0.24), max: V(m.x + w / 2, m.altura + 0.2, m.z + 0.24) });
  }

  // ══ 8 · O DESGASTE: por onde se andava (a entrada → a rua; a rua inteira; de cada porta ao marco) ══
  {
    const n0 = kit.group.children.length;
    const zp = (o.pat.z0 + o.pat.z1) / 2;
    kit.wear([[X0 + 0.2, zp], [o.pat.x1 - 0.1, zp]], 1.1, o.pat.y);
    kit.wear([[o.escX + 0.1, zp], [-1.3, zp]], 1.3);
    kit.wear([[-1.4, -1.6], [-1.35, -8.0], [-1.1, -13.4], [0, Z0 + 0.8]], 1.35);
    for (const c of o.casas) kit.wear([[c.fx + c.sx * 0.15, c.z], [-1.2 + (c.sx < 0 ? 0.9 : -0.4), c.z + (c.z < -9 ? 0.5 : -0.4)]], 0.95);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }

  const m = pano.mesh(matsCidade().pano);
  m.receiveShadow = true;
  m.userData.noShadow = true; // (os panos e o barro não entram nas sombras: o que está no chão tem a sombra de contato)
  kit.group.add(m);
}
