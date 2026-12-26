// AS MÃOS DO ESCRIVÃO (26/12, pedido do Pedro: «ele não tem dedos individuais», «vira de um jeito meio estranho»; DIRECAO_DE_ARTE.md §10.1, DESIGN.md §307). No arquivo, os quatro dedos iam
// num osso só, o polegar flutuava ao lado da palma, e estava do lado ERRADO dela: uma mão esquerda no braço direito, que fechava os dedos para fora. Aqui as duas mãos são refeitas ao carregar, no
// mesmo corpo e na mesma malha (nenhum desenho a mais por quadro):
// · a FORMA: palma com volume, a carne do polegar, quatro dedos com três juntas e o polegar com três, a afinar para a ponta. Do punho à ponta do médio, 23 cm (as de antes: 26);
// · o TOM vai em cada ponto (`_mao`): o dorso claro, os lados de cada dedo escuros. De longe é isso que separa um dedo do outro;
// · o PULSO de gente (`Pulso`): dobra até 65°, 25° para os lados, e a palma vira pelo ANTEBRAÇO, repartida ao longo dele, até 82° para cada lado. O que passa disso pede-se ao cotovelo, que roda à
//   volta da linha do ombro ao pulso; a mão nunca se parte;
// · os DEDOS (`FORMAS`, `Dedos.fecha`): cada gesto tem os seus ângulos, desiguais; o que se segura ou em que se pousa trava cada junta quando lhe toca.
import * as THREE from 'three';
import { giraMundo, giroMundo, Mola, poeGiro, ruido, Vira as Memoria } from './scribeMotion';

const G = Math.PI / 180;
const lim = THREE.MathUtils.clamp;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ══ AS MEDIDAS ══ (m; `a` ao longo do braço a partir do ombro, `e` para a palma, `g` para o polegar)
export const PULSO_A = 0.535;
interface DedoM {
  a: number;
  g: number;
  l: [number, number, number]; // as três falanges
  r: [number, number, number, number]; // o raio em cada junta e perto da ponta
}
const E_DEDO = -0.003;
export const DEDOS: DedoM[] = [
  { a: 0.646, g: 0.041, l: [0.045, 0.028, 0.022], r: [0.0132, 0.0121, 0.011, 0.0092] }, // o indicador
  { a: 0.654, g: 0.0135, l: [0.05, 0.032, 0.024], r: [0.0137, 0.0124, 0.0113, 0.0095] },
  { a: 0.649, g: -0.014, l: [0.046, 0.03, 0.023], r: [0.013, 0.0118, 0.0107, 0.009] },
  { a: 0.637, g: -0.04, l: [0.036, 0.022, 0.02], r: [0.0118, 0.0104, 0.0095, 0.008] }, // o mindinho
];
const POLEGAR = { a: 0.565, e: 0.008, g: 0.029, dir: V(0.7, 0.26, 0.66).normalize(), l: [0.044, 0.035, 0.029], r: [0.0188, 0.0156, 0.0143, 0.0115] };
// (a unha do polegar olha para `-W`; ele fecha para `W`, por cima da palma)
const POL_W = V(-0.3, 0.42, -0.85).addScaledVector(POLEGAR.dir, -V(-0.3, 0.42, -0.85).dot(POLEGAR.dir)).normalize();

// ══ AS FORMAS ══ (graus) cada dedo: a base, o meio, a ponta e o quanto abre para o lado do polegar; o polegar: vem à frente da palma, abre para o lado, e as duas dobras
export type Forma = 'solta' | 'pousada' | 'palma' | 'giz' | 'aponta' | 'papel' | 'dado' | 'esfrega' | 'larga' | 'abraca' | 'gizGrosso' | 'punho' | 'plana';
export interface Angulos {
  d: [number, number, number, number][];
  p: [number, number, number, number];
}
export const FORMAS: Record<Forma, Angulos> = {
  solta: { d: [[5, 15, 8, 13], [17, 25, 13, 3], [31, 38, 18, -8], [19, 28, 14, -22]], p: [10, 14, 8, 14] },
  pousada: { d: [[-6, 14, 8, 8], [-4, 16, 8, 1], [-4, 17, 9, -5], [-2, 16, 9, -14]], p: [-6, 14, 8, 6] },
  palma: { d: [[0, 9, 5, 9], [6, 13, 7, 2], [13, 18, 9, -5], [17, 20, 10, -15]], p: [4, 18, 4, 8] },
  giz: { d: [[52, 40, 6, 1], [68, 26, 15, 2], [78, 64, 30, -3], [80, 74, 38, -8]], p: [65, 14, 0, 0] },
  gizGrosso: { d: [[51, 24, 14, 1], [51, 70, 18, 3], [72, 70, 32, -3], [78, 78, 40, -8]], p: [60, 14, 0, 0] }, // (o giz dos finais, com 3 cm)
  aponta: { d: [[3, 5, 3, 2], [66, 84, 44, 0], [74, 90, 48, -2], [76, 88, 48, -6]], p: [50, -6, 30, 34] },
  papel: { d: [[34, 44, 14, 3], [44, 52, 20, 0], [52, 58, 26, -4], [56, 60, 28, -9]], p: [36, -2, 14, 10] },
  dado: { d: [[24, 26, 16, 12], [24, 30, 18, 2], [26, 30, 18, -8], [28, 28, 16, -19]], p: [26, 26, 10, 14] },
  esfrega: { d: [[4, 12, 7, 5], [6, 14, 8, 0], [8, 15, 8, -5], [10, 16, 9, -12]], p: [10, 6, 8, 10] },
  punho: { d: [[62, 78, 40, 1], [68, 84, 42, 0], [72, 86, 44, -2], [74, 86, 44, -5]], p: [52, 0, 28, 32] },
  larga: { d: [[-10, 10, 6, 14], [-5, 13, 7, 4], [-2, 16, 9, -7], [2, 18, 10, -20]], p: [0, 26, 2, 4] },
  abraca: { d: [[-8, 6, 4, 9], [-6, 6, 4, 1], [-6, 6, 4, -7], [-6, 6, 4, -17]], p: [-34, 24, 0, 0] },
  plana: { d: [[-24, 0, 0, 8], [-24, 0, 0, 1], [-24, 0, 0, -5], [-24, 0, 0, -13]], p: [-42, 18, 0, 0] }, // (de onde ela desce sobre uma laje)
 // (de onde ela fecha em volta do dado: o polegar por cima da aresta, para descer pelo lado)
};
// a pinça da forma `giz`: por onde ele passa entre as polpas dos três dedos (a, e, g, a contar do pulso) e para onde o bico aponta
export const PINCA_G = { em: V(0.1183, 0.0702, 0.0411), bico: V(0.321, 0.894, -0.314).normalize() };
export const PINCA = { em: V(0.113, 0.071, 0.041), bico: V(0.248, 0.915, -0.319).normalize() };
const FECHADA: Angulos = { d: [[82, 98, 56, 0], [84, 100, 58, 0], [86, 100, 58, -1], [88, 98, 56, -3]], p: [58, -4, 46, 52] };

// ══ O QUE A MÃO TOCA ══ (no mundo) uma caixa (o dado: a matriz dela e a metade do lado), um plano (a mureta, a mesa, a parede: a normal para fora e um ponto) ou uma haste (o giz)
// (`beira` e `fora`: a laje acaba ali, e os dedos dobram por cima da beira)
export type Toque = { caixa: THREE.Matrix4; meio: number } | { normal: THREE.Vector3; ponto: THREE.Vector3; beira?: THREE.Vector3; fora?: THREE.Vector3 } | { haste: [THREE.Vector3, THREE.Vector3]; raio: number };
const _a = V();
const _b = V();
const _c = V();
const _mi = new THREE.Matrix4();
export function distancia(o: Toque, p: THREE.Vector3) {
  if ('caixa' in o) {
    const s = Math.hypot(o.caixa.elements[0], o.caixa.elements[1], o.caixa.elements[2]);
    _a.copy(p).applyMatrix4(_mi.copy(o.caixa).invert());
    const [x, y, z] = [Math.abs(_a.x) - o.meio / s, Math.abs(_a.y) - o.meio / s, Math.abs(_a.z) - o.meio / s];
    return (Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z))) * s;
  }
  if ('normal' in o) {
    const d = _a.copy(p).sub(o.ponto).dot(o.normal);
    if (!o.beira || !o.fora) return d;
    const f = _a.copy(p).sub(o.beira).dot(o.fora);
    return d > 0 && f > 0 ? Math.hypot(d, f) : Math.max(d, f);
  }
  _b.subVectors(o.haste[1], o.haste[0]);
  _a.copy(p).sub(o.haste[0]);
  const u = lim(_a.dot(_b) / _b.lengthSq(), 0, 1);
  return _a.addScaledVector(_b, -u).length() - o.raio;
}

// PARA ONDE A MÃO OLHA diante de uma pedra em pé: `n` = para que lado ela fica (nas coordenadas dele). `giz`: a pinça chega o bico à pedra, os dedos sobem para o meio; `palma`: a mão aberta, deitada
// nela, os dedos para cima. `mesa` 0..1: a pedra deitada (escreve-se para baixo)
type Tres = [number, number, number];
export function contraPedra(n: Tres, como: 'giz' | 'palma', mesa = 0): Vira {
  const l = Math.hypot(n[0], n[2]) || 1;
  const [x, z] = [n[0] / l, n[2] / l];
  // (`s` = o lado da mão esquerda dele, de frente para a pedra)
  const v = (frente: number, cima: number, s: number): Tres => [x * frente + z * s, cima, z * frente - x * s];
  if (como === 'palma') return { dedos: v(0.12, 0.92, 0.36), palma: v(1, -0.12, 0), peso: 1 };
  const m = (a: number, b: number) => a + (b - a) * mesa;
  return { dedos: v(m(0.55, 0.93), m(0.72, 0.08), 0.38), palma: v(m(0.8, 0.08), m(-0.6, -1), m(0.12, 0.1)), peso: 1 };
}

// OUTRAS MANEIRAS DE TER A MÃO (nas coordenadas dele; a direita. A esquerda é o espelho: `espelho`)
export interface Vira {
  dedos: Tres;
  palma: Tres;
  peso: number;
}
export const VIRA = {
  porCima: { dedos: [0.12, -0.06, 1], palma: [0, -1, -0.06], peso: 1 }, // a palma para baixo, sobre o que segura
  joelho: { dedos: [0.12, -0.3, 1], palma: [0.1, -1, -0.3], peso: 1 },
  giz: { dedos: [0.3, -0.05, 0.95], palma: [0.93, -0.3, -0.25], peso: 1 }, // o giz deitado, à frente do peito
  papel: { dedos: [0.06, 0.62, 0.78], palma: [0.16, 0.72, -0.62], peso: 1 }, // a folha de pé, para ele a ler
  risca: { dedos: [0.12, -0.78, 0.62], palma: [0.05, -0.62, -0.78], peso: 1 }, // o dedo para o chão
} satisfies Record<string, Vira>;
// UMA CAIXA EM CIMA DA PALMA (metade do lado = `m`), e a mão a inclinar-se até ela escorregar pelos dedos (`tomba`, 0..1; o giro da caixa é `tomba * TOMBA`, no eixo x dele)
export const TOMBA = 0.9;
export function naPalma(m: number, tomba = 0): { p: Tres; vira: Vira } {
  const a = tomba * TOMBA;
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const h = 0.084 + m;
  const d = 0.01 + 0.09 * tomba;
  return { p: [0, h * c - d * s - 0.055, h * s + d * c], vira: { dedos: [0.12, -s, c], palma: [0, c, s], peso: 1 } };
}
export const COTOVELO_FORA: Tres = [-1.2, 1.3, -0.3]; // sentado, do colo à parede: o cotovelo sai por fora, à altura do ombro (por baixo, a meio caminho, ele chicoteava)
export const espelho = (v: Vira): Vira => ({ dedos: [-v.dedos[0], v.dedos[1], v.dedos[2]], palma: [-v.palma[0], v.palma[1], v.palma[2]], peso: v.peso });
export const comPeso = (v: Vira, k: number): Vira => ({ ...v, peso: v.peso * k });
// ONDE FICA O PULSO para o bico do giz, a palma ou a ponta do indicador chegarem a `p` (nas coordenadas dele, a mão virada como em `v`)
const PONTA = { giz: V(PINCA.em.x, PINCA.em.y, PINCA.em.z).addScaledVector(PINCA.bico, 0.034), palma: V(0.115, 0.032, 0), dedo: V(0.206, 0.012, 0.043) };
export function pulsoDe(p: Tres, v: Vira, qual: keyof typeof PONTA, esquerda = false): Tres {
  const d = V(...v.dedos).normalize();
  const e = V(...v.palma);
  e.addScaledVector(d, -e.dot(d)).normalize();
  const g = esquerda ? V().crossVectors(e, d) : V().crossVectors(d, e);
  const o = PONTA[qual];
  return [p[0] - d.x * o.x - e.x * o.y - g.x * o.z, p[1] - d.y * o.x - e.y * o.y - g.y * o.z, p[2] - d.z * o.x - e.z * o.y - g.z * o.z];
}

// A MÃO NUMA PEDRA EM PÉ: `p` = o ponto dela a que o giz (ou a palma) chega, `n` = para que lado a pedra fica; os dois nas coordenadas dele. Dá o pulso e o gesto
export function naPedra(p: Tres, n: Tres, como: 'giz' | 'palma'): { pulso: Tres; D: { forma: Forma; vira: Vira } } {
  const vira = contraPedra(n, como);
  return { pulso: pulsoDe(p, vira, como), D: { forma: como === 'giz' ? 'giz' : 'esfrega', vira } };
}
// (uma direção da sala, no chão, nas coordenadas de quem está virado para `yaw`)
export const doLado = (x: number, z: number, yaw: number): Tres => [x * Math.cos(yaw) - z * Math.sin(yaw), 0, x * Math.sin(yaw) + z * Math.cos(yaw)];

// ══ A MALHA ══
interface Ponto {
  a: number;
  e: number;
  g: number;
  n: [number, number, number];
  k: number; // o tom
  b: [number, number, number]; // osso, osso, quanto do segundo
}
type Anel = { p: [number, number, number][]; n: [number, number, number][]; k: number[]; b: [number, number, number] };
// (os ossos de uma mão, por ordem) 0 o giro do antebraço, 1 o pulso, 2.. três por dedo, 14.. o polegar
const OSSO_DEDO = 2;
const OSSO_POL = 14;
export const OSSOS = 17;
function forma() {
  const pontos: Ponto[] = [];
  const tris: number[] = [];
  // entre anéis, cada lado com os seus pontos: a faceta aparece, como no resto do corpo
  const cose = (aneis: Anel[], tampa?: [number, number, number, number]) => {
    const m = aneis[0].p.length;
    // (a face para fora, seja qual for o lado para que os anéis correm: medida no primeiro triângulo)
    const [P, Q, U0] = [V(...aneis[1].p[0]), V(...aneis[1].p[1]), V(...aneis[2].p[0])];
    const certo = Q.sub(P).cross(U0.sub(P)).dot(V(...aneis[1].n[0]).add(V(...aneis[1].n[1]))) > 0;
    const tri = (x: number, y: number, z: number) => (certo ? tris.push(x, y, z) : tris.push(x, z, y));
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      const b0 = pontos.length;
      for (const A of aneis)
        for (const q of [i, j]) {
          const n: [number, number, number] = [(A.n[i][0] + A.n[j][0]) / 2, (A.n[i][1] + A.n[j][1]) / 2, (A.n[i][2] + A.n[j][2]) / 2];
          pontos.push({ a: A.p[q][0], e: A.p[q][1], g: A.p[q][2], n, k: A.k[i], b: A.b });
        }
      for (let r = 0; r < aneis.length - 1; r++) {
        const v = b0 + r * 2;
        tri(v, v + 1, v + 2);
        tri(v + 1, v + 3, v + 2);
      }
      if (tampa) {
        const U = aneis[aneis.length - 1];
        const v = b0 + (aneis.length - 1) * 2;
        pontos.push({ a: tampa[0], e: tampa[1], g: tampa[2], n: [U.n[i][0], U.n[i][1], U.n[i][2]], k: tampa[3], b: U.b });
        tri(v, v + 1, pontos.length - 1);
      }
    }
  };
  // o tom de um lado: `d` = quanto olha para o dorso (1) ou para a palma (−1)
  const tomDedo = (d: number) => (d > 0.85 ? 1.28 : d > 0.45 ? 1.0 : d > -0.45 ? 0.2 : d > -0.85 ? 0.5 : 0.66);
  const SEG = 8;
  // um dedo: o eixo `dir`, o dorso `up`, o lado `s`
  const dedo = (o: THREE.Vector3, dir: THREE.Vector3, up: THREE.Vector3, l: number[], r: number[], osso: number, raiz: number, entra: number) => {
    const s = V().crossVectors(dir, up);
    const A: Anel[] = [];
    const anel = (x: number, raio: number, b: [number, number, number], brilho: number, achata = 0.92) => {
      const p: Anel['p'] = [];
      const n: Anel['n'] = [];
      const k: number[] = [];
      for (let i = 0; i < SEG; i++) {
        const t = ((i + 0.5) / SEG) * Math.PI * 2; // (uma face inteira no dorso)
        const c = Math.cos(t);
        const z = Math.sin(t);
        const q = V().copy(o).addScaledVector(dir, x).addScaledVector(up, c * raio * achata).addScaledVector(s, z * raio);
        p.push([q.x, q.y, q.z]);
        const nn = V().addScaledVector(up, c).addScaledVector(s, z);
        n.push([nn.x, nn.y, nn.z]);
        k.push(tomDedo(Math.cos(((i + 1) / SEG) * Math.PI * 2)) * brilho);
      }
      A.push({ p, n, k, b });
    };
    const L = [l[0], l[0] + l[1], l[0] + l[1] + l[2]];
    anel(-entra, r[0] * 0.96, [raiz, osso, 0.35], 0.8);
    anel(0.002, r[0] * 1.04, [raiz, osso, 0.6], 1.12);
    anel(0.012, r[0] * 0.95, [osso, osso, 0], 0.92);
    anel(L[0] - 0.007, r[1] * 0.98, [osso, osso, 0], 0.98);
    anel(L[0], r[1] * 1.07, [osso, osso + 1, 0.5], 1.14);
    anel(L[0] + 0.007, r[1] * 0.96, [osso + 1, osso + 1, 0], 0.95);
    anel(L[1] - 0.006, r[2] * 0.98, [osso + 1, osso + 1, 0], 1);
    anel(L[1], r[2] * 1.05, [osso + 1, osso + 2, 0.5], 1.12);
    anel(L[1] + 0.006, r[2] * 0.96, [osso + 2, osso + 2, 0], 1.02);
    anel(L[2] - 0.006, r[3], [osso + 2, osso + 2, 0], 1.1);
    anel(L[2] - 0.001, r[3] * 0.62, [osso + 2, osso + 2, 0], 1.16);
    const f = V().copy(o).addScaledVector(dir, L[2] + 0.0015);
    cose(A, [f.x, f.y, f.z, 0.95]);
  };
  DEDOS.forEach((d, i) => dedo(V(d.a, E_DEDO, d.g), V(1, 0, 0), V(0, -1, 0), d.l, d.r, OSSO_DEDO + i * 3, 1, 0.016));
  dedo(V(POLEGAR.a, POLEGAR.e, POLEGAR.g), POLEGAR.dir, V().copy(POL_W).negate(), POLEGAR.l, POLEGAR.r, OSSO_POL, 1, 0.014);

  // a palma: do antebraço (dentro da manga) aos nós: [a, para o polegar, para o mindinho, o dorso, a palma, tom, osso, osso, quanto]
  const PALMA: [number, number, number, number, number, number, [number, number, number]][] = [
    [0.41, 0.041, 0.041, 0.04, 0.04, 0.5, [0, 0, 0]],
    [0.47, 0.0395, 0.0395, 0.035, 0.035, 0.62, [0, 0, 0]],
    [0.505, 0.038, 0.038, 0.029, 0.029, 0.74, [0, 1, 0.35]],
    [0.535, 0.0385, 0.0385, 0.025, 0.025, 0.84, [0, 1, 0.75]],
    [0.562, 0.0455, 0.043, 0.0225, 0.0255, 0.92, [1, 1, 0]],
    [0.592, 0.0515, 0.049, 0.0213, 0.025, 0.96, [1, 1, 0]],
    [0.618, 0.0545, 0.0515, 0.0198, 0.021, 1, [1, 1, 0]],
    [0.636, 0.0548, 0.0515, 0.0174, 0.0174, 1.02, [1, 1, 0]],
    [0.65, 0.0532, 0.049, 0.0144, 0.0137, 0.98, [1, 1, 0]],
    [0.66, 0.0455, 0.042, 0.0092, 0.0098, 0.6, [1, 1, 0]],
  ];
  const NP = 14;
  cose(
    PALMA.map(([a, gp, gm, dor, pal, tom, b]) => {
      const A: Anel = { p: [], n: [], k: [], b };
      for (let i = 0; i < NP; i++) {
        const t = ((i + 0.5) / NP) * Math.PI * 2;
        // (mais quadrada do que uma elipse)
        const q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
        const c = q(Math.cos(t));
        const z = q(Math.sin(t));
        const g = z * (z > 0 ? gp : gm);
        // (os dedos do meio nascem um pouco mais altos: o dorso é uma abóbada)
        A.p.push([a, -c * (c > 0 ? dor * (1 - 0.1 * z * z) : pal), g]);
        const n = V(0, -c / Math.max(dor, 0.01), z / gp).normalize();
        A.n.push([0, n.y, n.z]);
        const d = Math.cos(((i + 1) / NP) * Math.PI * 2);
        A.k.push((d > 0.55 ? 1.06 : d > 0.1 ? 0.78 : d > -0.3 ? 0.3 : d > -0.8 ? 0.56 : 0.64) * tom);
      }
      return A;
    }),
    [0.6615, -0.002, 0, 0.4],
  );
  // a carne do polegar: um monte na palma, meio da mão, meio dele
  {
    const c = V(0.584, 0.0145, 0.029);
    const d = V(0.86, 0.1, 0.42).normalize();
    const u = V(0.0, 1, -0.05).addScaledVector(d, -V(0.0, 1, -0.05).dot(d)).normalize();
    const s = V().crossVectors(d, u);
    const A: Anel[] = [];
    for (const [x, r] of [[-0.95, 0.3], [-0.6, 0.78], [0, 1], [0.6, 0.8], [0.95, 0.34]]) {
      const R: Anel = { p: [], n: [], k: [], b: [1, OSSO_POL, 0.2 + 0.4 * (x * 0.5 + 0.5)] };
      for (let i = 0; i < SEG; i++) {
        const t = ((i + 0.5) / SEG) * Math.PI * 2;
        const n = V().addScaledVector(u, Math.cos(t)).addScaledVector(s, Math.sin(t));
        const p = V().copy(c).addScaledVector(d, x * 0.033).addScaledVector(u, Math.cos(t) * r * 0.0202).addScaledVector(s, Math.sin(t) * r * 0.0226);
        R.p.push([p.x, p.y, p.z]);
        R.n.push([n.x, n.y, n.z]);
        R.k.push(0.5 + 0.22 * Math.max(0, n.y));
      }
      A.push(R);
    }
    cose(A);
  }
  return { pontos, tris };
}

// ══ POR AS DUAS MÃOS NO CORPO ══ tira as de antes (os triângulos), junta estas à mesma malha e dá-lhes os ossos. A geometria faz-se uma vez, e é de todos
export interface OssosDaMao {
  giro: THREE.Bone;
  pulso: THREE.Bone;
  dedos: THREE.Bone[][]; // indicador, médio, anelar, mindinho
  polegar: THREE.Bone[];
  sinal: 1 | -1; // direita, esquerda
  D: THREE.Vector3; // os eixos na pose de ligação, no corpo
  E: THREE.Vector3;
  G: THREE.Vector3;
}
let feita: { de: THREE.BufferGeometry; geo: THREE.BufferGeometry } | null = null;
export function poeMaos(m: THREE.SkinnedMesh, b: Record<string, THREE.Bone>, braco: Record<'L' | 'R', number[][]>): [OssosDaMao, OssosDaMao] {
  const ossos = m.skeleton.bones.slice();
  const inversas = m.skeleton.boneInverses.slice();
  const velha = b.RightHand;
  // (os pontos do arquivo não estão em metros: o que os leva à pose de ligação, por um osso qualquer)
  const liga = velha.matrixWorld.clone().multiply(inversas[ossos.indexOf(velha)]);
  const inicio = ossos.length;
  const maos = (['L', 'R'] as const).map((l) => {
    const [O, D, E, E2] = braco[l].map((q) => V(q[0], q[1], q[2]));
    const lado = l === 'L' ? 'Left' : 'Right';
    const sinal: 1 | -1 = l === 'R' ? 1 : -1;
    const Gv = E2.clone().multiplyScalar(sinal); // (o polegar do lado certo: na pose de ligação, com a palma para a frente, ele fica para fora)
    const em = (a: number, e: number, g: number) => V().copy(O).addScaledVector(D, a).addScaledVector(E, e).addScaledVector(Gv, g);
    const novo = (nome: string, pai: THREE.Object3D, p: THREE.Vector3) => {
      const n = new THREE.Bone();
      n.name = nome;
      pai.updateWorldMatrix(true, false);
      n.position.copy(p).applyMatrix4(new THREE.Matrix4().copy(pai.matrixWorld).invert());
      pai.add(n);
      n.updateMatrixWorld(true);
      ossos.push(n);
      inversas.push(n.matrixWorld.clone().invert().multiply(liga));
      return n;
    };
    const ante = b[`${lado}ForeArm`];
    const giro = novo(`mao_${l}_giro`, ante, em(0.47, 0, 0));
    const pulso = novo(`mixamorig${lado}Hand`, ante, em(PULSO_A, 0, 0));
    const antiga = b[`${lado}Hand`];
    antiga.name = `antes_${lado}Hand`; // (fica na árvore, sem malha: as contagens do arquivo não mudam)
    b[`${lado}Hand`] = pulso;
    const dedos = DEDOS.map((d, i) => {
      const s = [0, d.l[0], d.l[0] + d.l[1]];
      let pai: THREE.Bone = pulso;
      return s.map((x, j) => (pai = novo(`mao_${l}_${i}${j}`, pai, em(d.a + x, E_DEDO, d.g))));
    });
    let pai: THREE.Bone = pulso;
    const P = POLEGAR;
    const polegar = [0, P.l[0], P.l[0] + P.l[1]].map((x, j) => (pai = novo(`mao_${l}_p${j}`, pai, em(P.a + P.dir.x * x, P.e + P.dir.y * x, P.g + P.dir.z * x))));
    return { giro, pulso, dedos, polegar, sinal, D, E, G: Gv, em };
  });
  if (feita?.de !== m.geometry) feita = { de: m.geometry, geo: junta(m, liga, maos, inicio) };
  m.geometry = feita.geo;
  m.bind(new THREE.Skeleton(ossos, inversas), m.bindMatrix);
  m.updateMatrixWorld(true); // (o `bind` desfaz a inversa que a pele usa)
  return maos as unknown as [OssosDaMao, OssosDaMao];
}
function junta(m: THREE.SkinnedMesh, liga: THREE.Matrix4, maos: { em(a: number, e: number, g: number): THREE.Vector3; sinal: number; D: THREE.Vector3; E: THREE.Vector3; G: THREE.Vector3 }[], inicio: number) {
  const de = m.geometry;
  const F = forma();
  const N = de.attributes.position.count;
  const M = F.pontos.length;
  const cam = (de.attributes._camada ?? de.attributes._CAMADA) as THREE.BufferAttribute;
  const geo = new THREE.BufferGeometry();
  // (o tom mais claro da luva, na folha dos moldes)
  let claro = 0;
  const uv = de.attributes.uv;
  for (let i = 0; i < N; i++) if (cam.getX(i) < -3.5 && uv.getX(i) > uv.getX(claro) * (cam.getX(claro) < -3.5 ? 1 : 0)) claro = i;
  const volta = new THREE.Matrix4().multiplyMatrices(liga, m.bindMatrix).invert();
  const Q = new THREE.Matrix3().setFromMatrix4(volta);
  for (const [nome, at] of Object.entries(de.attributes) as [string, THREE.BufferAttribute][]) {
    const s = at.itemSize;
    const v = nome === 'skinIndex' ? new Uint16Array((N + 2 * M) * s) : new Float32Array((N + 2 * M) * s);
    for (let i = 0; i < N; i++) for (let c = 0; c < s; c++) v[i * s + c] = at.getComponent(i, c);
    maos.forEach((h, l) =>
      F.pontos.forEach((p, i) => {
        const k = N + l * M + i;
        if (nome === 'position') h.em(p.a, p.e, p.g).applyMatrix4(volta).toArray(v, k * 3);
        else if (nome === 'normal') V().addScaledVector(h.D, p.n[0]).addScaledVector(h.E, p.n[1]).addScaledVector(h.G, p.n[2]).applyMatrix3(Q).normalize().toArray(v, k * 3);
        else if (nome === 'uv') v.set([uv.getX(claro), uv.getY(claro)], k * 2);
        else if (nome === 'skinIndex') v.set([inicio + l * OSSOS + p.b[0], inicio + l * OSSOS + p.b[1], 0, 0], k * 4);
        else if (nome === 'skinWeight') v.set([1 - p.b[2], p.b[2], 0, 0], k * 4);
        else if (cam === at) v[k] = -4;
      }),
    );
    geo.setAttribute(nome, new THREE.BufferAttribute(v, s));
  }
  const tom = new Float32Array(N + 2 * M);
  for (let l = 0; l < 2; l++) F.pontos.forEach((p, i) => (tom[N + l * M + i] = p.k - 1));
  geo.setAttribute('_mao', new THREE.BufferAttribute(tom, 1));
  const ix: number[] = [];
  const x0 = de.index!;
  for (let t = 0; t < x0.count; t += 3) {
    const q = [x0.getX(t), x0.getX(t + 1), x0.getX(t + 2)];
    if (!q.every((i) => cam.getX(i) < -3.5)) ix.push(...q);
  }
  // (`em` da esquerda é o espelho da direita: a volta dos triângulos também)
  const fora = (h: (typeof maos)[number]) => V().crossVectors(h.D, h.E).dot(h.G) > 0;
  maos.forEach((h, l) => {
    const k = N + l * M;
    for (let t = 0; t < F.tris.length; t += 3) {
      const [a, b, c] = F.tris.slice(t, t + 3).map((i) => i + k);
      ix.push(...(fora(h) ? [a, b, c] : [a, c, b]));
    }
  });
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(ix), 1));
  return geo;
}

// ══ OS DEDOS ══
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _d = V();
const _p = V();
export class Dedos {
  // (em radianos) onde cada junta está
  ang: Angulos = { d: DEDOS.map(() => [0, 0, 0, 0]), p: [0, 0, 0, 0] };
  private m = Array.from({ length: 20 }, () => new Mola());
  private flexo: THREE.Vector3;
  private abre: THREE.Vector3;
  private pol: THREE.Vector3[]; // à frente da palma, para o lado, e a dobra
  // (a mão no mundo, para os dedos saberem o que tocam)
  private o = V();
  private D = V();
  private E = V();
  private G = V();
  constructor(readonly h: OssosDaMao, private sem: number) {
    // (todos os ossos da mão nascem com o giro do pulso: um eixo vale para todos)
    const inv = giroMundo(h.pulso, new THREE.Quaternion()).invert();
    const eixo = (de: THREE.Vector3, para: THREE.Vector3) => V().crossVectors(de, para).normalize().applyQuaternion(inv);
    const no = (v: THREE.Vector3) => V().addScaledVector(h.D, v.x).addScaledVector(h.E, v.y).addScaledVector(h.G, v.z);
    this.flexo = eixo(h.D, h.E);
    this.abre = eixo(h.D, h.G);
    this.pol = [eixo(h.G, h.E), eixo(h.D, h.G), eixo(no(POLEGAR.dir), no(POL_W))];
  }
  // a mão no mundo, agora: `esc` = o tamanho do corpo
  private quadro(R: THREE.Quaternion, esc: number) {
    this.D.copy(this.h.D).applyQuaternion(R).multiplyScalar(esc);
    this.E.copy(this.h.E).applyQuaternion(R).multiplyScalar(esc);
    this.G.copy(this.h.G).applyQuaternion(R).multiplyScalar(esc);
    this.o.setFromMatrixPosition(this.h.pulso.matrixWorld);
  }
  private em(a: number, e: number, g: number, out: THREE.Vector3) {
    return out.copy(this.o).addScaledVector(this.D, a).addScaledVector(this.E, e).addScaledVector(this.G, g);
  }
  // quanto falta (m) a cada falange de um dedo para tocar (negativo: já entrou)
  private folga(i: number, j0: number, q: number[], tocam: Toque[], esc: number) {
    const d = DEDOS[i];
    let [a, e, g] = [d.a - PULSO_A, E_DEDO, d.g];
    let t = 0;
    let m = 9;
    const [cs, ss] = [Math.cos(q[3]), Math.sin(q[3])];
    for (let j = 0; j < 3; j++) {
      t += q[j];
      const c = Math.cos(t);
      const s = Math.sin(t);
      for (const u of j === 0 ? [0.55, 1] : [0.5, 1]) {
        if (j < j0) break;
        this.em(a + c * cs * d.l[j] * u, e + s * d.l[j] * u, g + c * ss * d.l[j] * u, _p);
        const r = (d.r[j] + (d.r[j + 1] - d.r[j]) * u) * esc * 0.98;
        for (const o of tocam) m = Math.min(m, distancia(o, _p) - r);
      }
      a += c * cs * d.l[j];
      e += s * d.l[j];
      g += c * ss * d.l[j];
    }
    return m;
  }
  private ponta = [V(), V(), V()];
  private folgaPol(j0: number, q: number[], tocam: Toque[], esc: number) {
    const P = POLEGAR;
    // (em coordenadas da mão: a, e, g)
    const gira = (v: THREE.Vector3) => v.applyAxisAngle(_b.set(-1, 0, 0), q[0]).applyAxisAngle(_b.set(0, -1, 0), q[1]);
    _d.copy(P.dir);
    const w = _c.copy(POL_W);
    let m = 9;
    const p = this.ponta[0].set(P.a - PULSO_A, P.e, P.g);
    let t = 0;
    for (let j = 0; j < 3; j++) {
      t += j === 0 ? 0 : q[1 + j];
      const v = this.ponta[1].copy(_d).multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t));
      gira(v);
      for (const u of [0.5, 1]) {
        if (j < j0) break;
        const x = this.ponta[2].copy(p).addScaledVector(v, P.l[j] * u);
        this.em(x.x, x.y, x.z, _p);
        const r = (P.r[j] + (P.r[j + 1] - P.r[j]) * u) * esc * 0.98;
        for (const o of tocam) m = Math.min(m, distancia(o, _p) - r);
      }
      p.addScaledVector(v, P.l[j]);
    }
    return m;
  }
  // FECHAR ATÉ TOCAR: da mão aberta à fechada, e cada junta pára quando a parte dela encosta; as de diante seguem
  private ateTocar(i: number, de: number[], ate: number[], tocam: Toque[], esc: number) {
    const q = de.slice();
    const pol = i === 4;
    const mede = (j: number) => (pol ? this.folgaPol(j, q, tocam, esc) : this.folga(i, j, q, tocam, esc));
    const N = 26;
    for (let j = 0; j < 3; j++) {
      // (no polegar: vem à frente e fecha, depois as duas dobras)
      const anda = pol ? (j === 0 ? [0, 1, 2, 3] : j === 1 ? [2, 3] : [3]) : [0, 1, 2].slice(j);
      const q0 = q.slice();
      let bom = 0;
      for (let s = 1; s <= N; s++) {
        for (const c of anda) q[c] = q0[c] + ((ate[c] - q0[c]) * s) / N;
        if (mede(0) < 0) break;
        bom = s;
      }
      // (o passo certo, ao meio)
      let [lo, hi] = [bom / N, Math.min(1, (bom + 1) / N)];
      if (bom < N)
        for (let k = 0; k < 5; k++) {
          const u = (lo + hi) / 2;
          for (const c of anda) q[c] = q0[c] + (ate[c] - q0[c]) * u;
          if (mede(0) < 0) hi = u;
          else lo = u;
        }
      for (const c of anda) q[c] = q0[c] + (ate[c] - q0[c]) * lo;
    }
    return q;
  }
  // `alvo` = a forma pedida (graus); `aberta` = de onde fecha, quando há o que tocar
  passo(dt: number, t: number, alvo: Angulos, o: { tocam?: Toque[]; aberta?: Angulos; fecha?: number[]; R: THREE.Quaternion; esc: number; ja: boolean; vivo: number; w?: number }) {
    const w = o.w ?? 13;
    if (o.tocam?.length) this.quadro(o.R, o.esc);
    for (let i = 0; i < 5; i++) {
      const pol = i === 4;
      const q = (pol ? alvo.p : alvo.d[i]).map((v) => v * G);
      let teto: number[] | null = null;
      if (o.tocam?.length) {
        // (de onde fecham: em volta de uma haste, da mão larga; sobre um cubo ou uma laje, com o polegar para trás, fora dele)
        const ab = o.aberta ?? ('caixa' in o.tocam[0] ? FORMAS.abraca : 'normal' in o.tocam[0] ? FORMAS.plana : FORMAS.larga);
        const de = (pol ? ab.p : ab.d[i]).map((v) => v * G);
        const ate = (pol ? FECHADA.p : FECHADA.d[i]).map((v) => v * G);
        if (!pol) ate[3] = de[3];
        teto = this.ateTocar(i, de, ate, o.tocam, o.esc);
        for (let c = 0; c < 4; c++) q[c] = teto[c];
      } else {
        // (parada, a mão não é de pedra: cada dedo respira por sua conta)
        const v = o.vivo * (0.6 + 0.4 * Math.sin(i * 2.1));
        const n = ruido(t * (0.31 + 0.05 * i), this.sem + i * 7) * v;
        if (pol) (q[0] += n * 4 * G), (q[2] += n * 5 * G);
        else (q[0] += n * 5 * G), (q[1] += n * 7 * G), (q[2] += n * 3 * G);
      }
      // (cada dedo por sua vez: 0 = largou, 1 = a forma pedida)
      if (o.fecha) {
        const l = (pol ? FORMAS.larga.p : FORMAS.larga.d[i]).map((v) => v * G);
        const k = lim(o.fecha[i], 0, 1);
        for (let c = 0; c < 4; c++) q[c] = l[c] + (q[c] - l[c]) * k;
      }
      const onde = pol ? this.ang.p : this.ang.d[i];
      for (let c = 0; c < 4; c++) onde[c] = o.ja ? this.m[i * 4 + c].poe(q[c]) : this.m[i * 4 + c].passo(q[c], w, dt);
      // (a mola chega depois; o que se segura é de pedra: o dedo não lhe entra)
      if (teto && (pol ? this.folgaPol(0, onde, o.tocam!, o.esc) : this.folga(i, 0, onde, o.tocam!, o.esc)) < -0.0008) for (let c = 0; c < 4; c++) onde[c] = this.m[i * 4 + c].poe(teto[c]);
      const os = pol ? this.h.polegar : this.h.dedos[i];
      if (pol) {
        os[0].quaternion.setFromAxisAngle(this.pol[1], onde[1]).multiply(_q.setFromAxisAngle(this.pol[0], onde[0]));
        os[1].quaternion.setFromAxisAngle(this.pol[2], onde[2]);
        os[2].quaternion.setFromAxisAngle(this.pol[2], onde[3]);
      } else {
        os[0].quaternion.setFromAxisAngle(this.abre, onde[3]).multiply(_q.setFromAxisAngle(this.flexo, onde[0]));
        os[1].quaternion.setFromAxisAngle(this.flexo, onde[1]);
        os[2].quaternion.setFromAxisAngle(this.flexo, onde[2]);
      }
    }
    this.h.pulso.updateMatrixWorld(true);
  }
}

// ══ O PULSO ══
export const PODE = { dobra: 65 * G, lado: 25 * G, giro: 82 * G };
const _S = V();
const _E = V();
const _W = V();
const _F = V();
const _t = V();
const _p0 = V();
const _x = V();
const _y = V();
const _z = V();
const _sw = new THREE.Quaternion();
const _R = new THREE.Quaternion();
const _b0 = new THREE.Matrix4();
const _b1 = new THREE.Matrix4();
export interface Pede {
  dedos: THREE.Vector3; // para onde apontam (mundo)
  palma: THREE.Vector3; // para onde ela olha
  peso: number;
}
const VIRA_MAX = [10, 18]; // rad/s: num gesto, e a arrancar (`direto`)
const _cima = new THREE.Vector3(0, 1, 0);
export class Pulso {
  private yaw0 = 0;
  dobra = new Mola();
  lado = new Mola();
  giro = new Mola();
  cotovelo = new Mola(); // (o quanto o cotovelo rodou, para a mão não ter de se partir)
  // (a referência da palma sai do plano do cotovelo; com o braço quase direito, ela girava mais depressa do que uma mão)
  readonly memo = new Memoria(4, 0.38);
  readonly R = new THREE.Quaternion(); // o giro da mão no mundo, a contar da pose de ligação
  private liga: THREE.Matrix4;
  private q0: THREE.Quaternion;
  private g0: THREE.Quaternion;
  constructor(readonly h: OssosDaMao, private braco: THREE.Bone, private ante: THREE.Bone) {
    this.liga = new THREE.Matrix4().makeBasis(h.D, h.E, h.G).invert();
    this.q0 = giroMundo(h.pulso, new THREE.Quaternion());
    this.g0 = giroMundo(h.giro, new THREE.Quaternion());
  }
  // o antebraço com o cotovelo em `E`: para onde vai (`F`), para que lado fica o polegar com o giro a zero (`t`) e a palma (`p0`)
  private eixos(E: THREE.Vector3) {
    _F.subVectors(_W, E).normalize();
    _t.subVectors(_S, E);
    _t.addScaledVector(_F, -_t.dot(_F)).normalize();
    if (this.h.sinal > 0) _p0.crossVectors(_t, _F);
    else _p0.crossVectors(_F, _t);
  }
  // os três ângulos de quem quer os dedos em `d` e a palma em `p`, com os eixos de agora
  private angulos(d: THREE.Vector3, p: THREE.Vector3, out: number[]) {
    _sw.setFromUnitVectors(_F, d);
    _x.copy(p).addScaledVector(d, -p.dot(d)).normalize().applyQuaternion(_q2.copy(_sw).invert()); // a palma, com a dobra desfeita
    const giro = Math.atan2(_F.dot(_y.crossVectors(_p0, _x)), _p0.dot(_x)) * this.h.sinal;
    _y.crossVectors(_F, d);
    const th = Math.atan2(_y.length(), _F.dot(d));
    if (th > 1e-5) _y.normalize();
    const T = this.h.sinal > 0 ? _z.crossVectors(_F, _x) : _z.crossVectors(_x, _F); // o lado do polegar
    out[0] = th * _y.dot(_a.crossVectors(_F, _x));
    out[1] = th * _y.dot(_a.crossVectors(_F, T));
    out[2] = giro;
    return out;
  }
  readonly A = [0, 0, 0]; // (o que se pediu, antes dos limites)
  passo(dt: number, natural: [number, number, number], pede: Pede | null, o: { ja: boolean; direto?: boolean; tronco: THREE.Vector3; escala: number; yaw: number }) {
    (this.memo.dt = dt), (this.memo.yaw = o.yaw), (this.memo.novo = this.memo.novo || o.ja);
    _S.setFromMatrixPosition(this.braco.matrixWorld);
    _E.setFromMatrixPosition(this.ante.matrixWorld);
    _W.setFromMatrixPosition(this.h.pulso.matrixWorld);
    const k = pede ? lim(pede.peso, 0, 1) : 0;
    const eixo = _d.subVectors(_W, _S).normalize();
    // ── o cotovelo ── procura, à volta da linha do ombro ao pulso, o sítio em que a mão chega sem passar do que um pulso faz
    let fi = 0;
    if (pede && k > 0.02) {
      const perto = Math.min(Math.hypot(_E.x - o.tronco.x, _E.z - o.tronco.z), 0.3 * o.escala);
      const x = (v: number, m: number) => Math.max(0, Math.abs(v) - m * 0.88) ** 2;
      const custo = (f: number) => {
        _p.subVectors(_E, _S).applyAxisAngle(eixo, f).add(_S);
        this.eixos(_p);
        const [db, ld, gr] = this.angulos(pede.dedos, pede.palma, this.A);
        // (nem para dentro do corpo, nem acima do ombro; e sem trocar de ideia a cada quadro)
        const d = Math.hypot(_p.x - o.tronco.x, _p.z - o.tronco.z);
        const fica = o.ja ? 0 : 0.35 * (f - this.cotovelo.x) ** 2;
        return k * (6 * x(db, PODE.dobra) + 9 * x(ld, PODE.lado) + 4 * x(gr, PODE.giro)) + 0.16 * f * f + fica + 30 * Math.max(0, perto - d) ** 2 + 3 * Math.max(0, _p.y - Math.max(_S.y, _E.y) - 0.02) ** 2;
      };
      let melhor = 1e9;
      let passo = 9 * G;
      for (let i = -9; i <= 9; i++) {
        const c = custo(i * passo);
        if (c < melhor) (melhor = c), (fi = i * passo);
      }
      // (afinado: de nove em nove graus, o cotovelo saltava de um para o outro, e a manga tremia)
      for (let n = 0; n < 5; n++) {
        passo /= 2;
        for (const f of [fi - passo, fi + passo]) {
          const c = custo(f);
          if (c < melhor) (melhor = c), (fi = f);
        }
      }
    }
    const f = o.ja ? this.cotovelo.poe(fi) : this.cotovelo.passo(fi, o.direto ? 14 : 7, dt);
    if (Math.abs(f) > 1e-4) {
      giraMundo(this.braco, eixo.clone(), f);
      _E.setFromMatrixPosition(this.ante.matrixWorld);
      _W.setFromMatrixPosition(this.h.pulso.matrixWorld);
    }
    this.eixos(_E);
    this.memo.passo(_t, _F);
    if (this.h.sinal > 0) _p0.crossVectors(_t, _F);
    else _p0.crossVectors(_F, _t);
    // ── os três ângulos ──
    const A = this.A;
    if (pede && k > 0) {
      this.angulos(pede.dedos, pede.palma, A);
      // (do outro lado do círculo: o caminho curto, a partir de onde está)
      if (A[2] > PODE.giro && A[2] - this.giro.x > Math.PI) A[2] -= 2 * Math.PI;
      if (A[2] < -PODE.giro && A[2] - this.giro.x < -Math.PI) A[2] += 2 * Math.PI;
    } else A[0] = A[1] = A[2] = 0;
    const alvo = (i: number, m: number) => lim(natural[i] + (lim(A[i], -m, m) - natural[i]) * k, -m, m);
    const anda = (m: Mola, x: number, w: number, max: number) => {
      if (o.ja) return m.poe(x);
      const de = m.x;
      m.passo(x, w, dt);
      const d = max * dt;
      if (Math.abs(m.x - de) > d) (m.x = de + Math.sign(m.x - de) * d), (m.v = Math.sign(m.v) * max);
      return m.x;
    };
    const w = o.direto ? 34 : 13;
    const db = anda(this.dobra, alvo(0, PODE.dobra), w, 5.2);
    const ld = anda(this.lado, alvo(1, PODE.lado), w, 3.6);
    const gr = anda(this.giro, alvo(2, PODE.giro), w, 6);
    // ── a mão ── gira com o antebraço, e só depois dobra
    const base = (g: number, q: THREE.Quaternion) => {
      _x.copy(_p0).applyAxisAngle(_F, g * this.h.sinal);
      if (this.h.sinal > 0) _z.crossVectors(_F, _x);
      else _z.crossVectors(_x, _F);
      return q.setFromRotationMatrix(_b1.multiplyMatrices(_b0.makeBasis(_F, _x, _z), this.liga));
    };
    // (no meio do antebraço, metade do giro: a pele torce ao longo dele)
    base(gr * 0.5, _R);
    poeGiro(this.h.giro, _q2.copy(_R).multiply(this.g0), 1);
    base(gr, _R);
    _y.crossVectors(_F, _x).multiplyScalar(db).addScaledVector(_a.crossVectors(_F, _z), ld);
    const th = _y.length();
    if (th > 1e-6) _R.premultiply(_q2.setFromAxisAngle(_y.multiplyScalar(1 / th), th));
    // (e nunca mais depressa do que uma mão, contada a partir do corpo: quando ele se atira para a pedra, o antebraço vira de repente e levava-a consigo)
    _q2.setFromAxisAngle(_cima, o.yaw - this.yaw0);
    this.yaw0 = o.yaw;
    if (!o.ja && dt > 1e-6) {
      const de = this.R.premultiply(_q2);
      const anda = de.angleTo(_R);
      const pode = VIRA_MAX[o.direto ? 1 : 0] * dt;
      if (anda > pode) _R.copy(de.slerp(_R, pode / anda));
    }
    this.R.copy(_R);
    poeGiro(this.h.pulso, _q2.copy(_R).multiply(this.q0), 1);
  }
}
