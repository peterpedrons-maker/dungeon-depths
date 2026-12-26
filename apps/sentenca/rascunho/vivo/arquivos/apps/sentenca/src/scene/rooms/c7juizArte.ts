// A ARTE DE «CADEIRA CATIVA» (cap. 7, s2, chave «O Juiz»; docs/cap7/textos.md §3; docs/cap7/arte.md). A planta, as passagens e o bloco SALA ficam em c7juiz.ts.
//  · A CONCHA: a pedra lisa da sala aprovada (juizsala.ts, DESIGN.md §210), fechada, com duas bocas: a garganta por onde se chega e, no lado do poente, a que só se abre no fim. As curvas são as mesmas.
//  · A CÁTEDRA, as duas marcas (as duas apagadas, iguais) e a respiração são as de `makeJuizSet` (juiz.ts), com a luz do Poço no meio da sala.
//  · A CHEGADA: na garganta tudo clareia até o branco; de repente, o escuro; e a luz volta devagar, já na concha.
//  · AS SETE LINHAS passam, a giz, por diante da cadeira, e entram na parede do lado. A última abre-a. O Juiz não faz nada, e ninguém levanta a cabeça.
// Para os finais: `concha7`, `bocaLisa7` e `mudos7` montam-se sozinhos em qualquer grupo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { worldUV } from '../fundo';
import { makeEco, type Eco, type EcoPose } from '../ecos';
import { makeInscription } from '../inscription';
import { C7_JUIZ, C7_LINHAS } from '../../story/c7textos';
import { COVE, ZW, smoothTexture } from './cap7estilo';
import { exhaleAt, makeJuizSet } from './juiz';
import { brancoEm, Faixas, farol7, LinhaQuePassa } from './c7escrita';
import { somDasLinhas } from './c7som';
import type { Kit } from '../kit';
import type { Box, Ctx, Rect } from '../types';

const ss = THREE.MathUtils.smoothstep;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ══ A CONCHA ══ (as medidas da sala aprovada: juizsala.ts)
const LW = 11; // a meia largura da parede das marcas
const RA = 12; // o raio das curvas dos lados
const BACK = ZW + 2 * RA; // a parede de trás: z = 10
const ALTO = 46;
const CENTRO = ZW + RA; // o z do centro das curvas
export const BOCA7 = { x: LW + RA, z: 0, w: 1.25, h: COVE - COVE * Math.cos((9 / 10) * (Math.PI / 2)), y: 1.6 }; // a do lado (a altura é a de um anel da concha); `y` = onde as linhas entram
export const GARGANTA7 = { w: 2.2, h: 5.4, z1: 26.15 };

const PERFIL: [number, number][] = (() => {
  const p: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    p.push([COVE - Math.sin(a) * COVE, COVE - Math.cos(a) * COVE]);
  }
  p.push([0, GARGANTA7.h]);
  for (let y = 9; y < ALTO; y += 6) p.push([0, y]);
  p.push([0, ALTO]);
  return p;
})();
const J_BOCA = 9; // (até este anel, a boca do lado)
const J_GARG = 11; // (até este, a garganta)

type Pe = [number, number, number, number]; // o pé da parede (x, z) e a normal para dentro
const ladoDireito = (): Pe[] => {
  const r: Pe[] = [];
  for (let i = 0; i <= 8; i++) r.push([(LW * i) / 8, ZW, 0, 1]);
  const angs: number[] = [];
  for (let i = 1; i <= 40; i++) angs.push((Math.PI * i) / 40);
  for (const z of [-BOCA7.w, BOCA7.w]) angs.push(Math.acos(-(z - CENTRO) / RA));
  angs.sort((a, b) => a - b);
  for (const a of angs) r.push([LW + Math.sin(a) * RA, CENTRO - Math.cos(a) * RA, -Math.sin(a), Math.cos(a)]);
  for (const x of [8, 5, GARGANTA7.w, 0]) r.push([x, BACK, 0, -1]);
  return r;
};
// (junto da boca do lado a curva do chão vira-se toda para o poente, para as duas ombreiras serem planas)
const endireita = (lado: number) => ([x, z, nx, nz]: Pe): Pe => {
  if (lado < 0 || x < LW + 4) return [x, z, nx, nz];
  const k = 1 - ss(Math.abs(z), BOCA7.w + 0.01, BOCA7.w + 4.5);
  const n = new THREE.Vector2(nx, nz).lerp(new THREE.Vector2(-1, 0), k).normalize();
  return [x, z, n.x, n.y];
};
const casca = (pes: Pe[], celula: (i: number, j: number, mz: number, mx: number) => boolean) => {
  const [pos, uv, idx]: number[][] = [[], [], []];
  const ud = [0];
  for (let j = 1; j < PERFIL.length; j++) ud.push(ud[j - 1] + Math.hypot(PERFIL[j][0] - PERFIL[j - 1][0], PERFIL[j][1] - PERFIL[j - 1][1]));
  let ac = 0;
  pes.forEach(([x, z, nx, nz], i) => {
    if (i) ac += Math.hypot(x - pes[i - 1][0], z - pes[i - 1][1]);
    PERFIL.forEach(([d, h], j) => {
      pos.push(x + nx * d, h, z + nz * d);
      uv.push(ac / 3, ud[j] / 3);
    });
  });
  const W = PERFIL.length;
  for (let i = 0; i < pes.length - 1; i++)
    for (let j = 0; j < W - 1; j++) {
      if (!celula(i, j, (pes[i][1] + pes[i + 1][1]) / 2, (pes[i][0] + pes[i + 1][0]) / 2)) continue;
      const p = i * W + j;
      idx.push(p, p + W, p + 1, p + 1, p + W, p + W + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // (a normal sai do pé e do perfil, e não das faces: a boca recortada não deixa costura)
  const nor: number[] = [];
  pes.forEach(([, , nx, nz]) => PERFIL.forEach((_, j) => {
    const a = Math.min(1, j / 10) * (Math.PI / 2);
    nor.push(nx * Math.sin(a), Math.cos(a), nz * Math.sin(a));
  }));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
};
const naBoca = (j: number, mz: number, mx: number) => mx > LW + 6 && Math.abs(mz) < BOCA7.w && j < J_BOCA;
const pesDaVolta = () => {
  const d = ladoDireito();
  return [...d.slice(1).reverse().map(([x, z, nx, nz]) => endireita(-1)([-x, z, -nx, nz])), ...d.map(endireita(1))];
};
// a ombreira de uma boca: a pedra que sobra entre a curva do chão e o vão, até `fora` m para lá da parede
const ombreira = (alto: number, fora: number) => {
  const s = new THREE.Shape();
  s.moveTo(COVE, 0);
  for (const [d, h] of PERFIL) if (h > 0 && h <= alto + 1e-6) s.lineTo(d, h);
  s.lineTo(-fora, alto);
  s.lineTo(-fora, 0);
  s.closePath();
  return new THREE.ShapeGeometry(s, 1);
};
export function pedraLisa7(claro = 150, seed = 701) {
  return new THREE.MeshLambertMaterial({ map: smoothTexture(seed, claro), side: THREE.DoubleSide });
}
export function concha7(g: THREE.Object3D, STONE: THREE.Material, saida = 3.2) {
  const poe = (geo: THREE.BufferGeometry, uv = true) => {
    if (uv) {
      geo.computeVertexNormals(); // (as ombreiras são espelhadas: a normal segue a face, e não a matriz)
      worldUV(geo, 3);
    }
    const m = new THREE.Mesh(geo, STONE);
    g.add(m);
    return m;
  };
  const chao = new THREE.PlaneGeometry(2 * BOCA7.x + 2 * saida, BACK - ZW + 1).rotateX(-Math.PI / 2).translate(0, 0, (BACK + ZW - 1) / 2);
  const pes = pesDaVolta();
  const meio = (x: number) => Math.abs(x) < GARGANTA7.w;
  const lista = [
    poe(chao),
    poe(casca(pes, (_i, j, mz, mx) => !naBoca(j, mz, mx) && !(mz > BACK - 0.1 && meio(mx) && j < J_GARG)), false),
    // a garganta: as ombreiras, e os primeiros metros dela na mesma pedra
    ...[-1, 1].map((s) => poe(ombreira(GARGANTA7.h, 2.6).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, s * GARGANTA7.w, 0, 1, 0, 0, -1, 0, 0, BACK, 0, 0, 0, 1)))),
    poe(new THREE.PlaneGeometry(2 * GARGANTA7.w, 2.6).rotateX(Math.PI / 2).translate(0, GARGANTA7.h, BACK + 1.3)),
    poe(new THREE.PlaneGeometry(2 * GARGANTA7.w, 2.6).rotateX(-Math.PI / 2).translate(0, 0, BACK + 1.3)),
    // a boca do lado e o corredor dela
    // (o pé da curva em z = ±1,25 não é o mesmo dos dois lados: a concha é redonda)
    ...[-1, 1].map((s) => poe(ombreira(BOCA7.h, saida + 0.6).applyMatrix4(new THREE.Matrix4().set(-1, 0, 0, LW + Math.sqrt(RA * RA - (s * BOCA7.w - CENTRO) ** 2), 0, 1, 0, 0, 0, 0, 1, s * BOCA7.w, 0, 0, 0, 1)))),
    poe(new THREE.PlaneGeometry(saida + 1, 2 * BOCA7.w).rotateX(Math.PI / 2).translate(BOCA7.x + saida / 2 - 0.1, BOCA7.h, 0)),
  ];
  return lista;
}
// ══ A BOCA DO LADO, FECHADA: o pedaço da concha que falta, na mesma pedra. `abre(k)`: a pedra afasta-se da altura em que a linha entrou, para cima e para baixo ══
export function bocaLisa7(g: THREE.Object3D, claro = 150) {
  const mat = pedraLisa7(claro);
  const uK = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uK7 = uK;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB7;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB7 = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vB7; uniform float uK7;')
      .replace(
        '#include <opaque_fragment>',
        `float ab7 = abs(vB7.y - ${BOCA7.y.toFixed(2)});
        float an7 = 1.75 * uK7 - 0.06 * step(uK7, 0.001) + 0.05 * sin(vB7.z * 9.0) * uK7 * (1.0 - uK7);
        if (ab7 < an7) discard;
        outgoingLight = mix(outgoingLight, vec3(0.95, 0.93, 0.86), (1.0 - smoothstep(0.02, 0.1, ab7 - an7)) * step(0.001, uK7));
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'bocaLisa7';
  const m = new THREE.Mesh(casca(pesDaVolta(), (_i, j, mz, mx) => naBoca(j, mz, mx)), mat);
  m.userData.noCollide = true; // (quem barra é a sala, enquanto está fechada)
  g.add(m);
  return {
    mesh: m,
    abre(k: number) {
      uK.value = k;
      m.visible = k < 0.999;
    },
  };
}

// ══ OS TRÊS MUDOS ══ sentados num banco que é a mesma pedra, de cabeça baixa (docs/cap6/historia5.md): o que se punha na ponta dos pés, o altíssimo dobrado, a pequena de pés no ar
export { PE_DADO as PE_DADO7 };
export const BANCO7 = { x: -8.3, z: -4.6, yaw: Math.atan2(8.3, 5.4), larg: 4.4, prof: 0.62, alto: 0.46 };
const MUDOS: { a: number; esc: [number, number]; seat: number; pose: EcoPose; mexe: EcoPose; n: number; seed: number; period: number }[] = [
  // (o da manta: os calcanhares fora do chão, as mãos juntas, com frio)
  { a: -1.45, esc: [1, 1], seat: 0.46, pose: { sit: 1, lean: 0.3, head: 0.62, armR: [0.75, -0.16, 0.95], armL: [0.75, -0.16, 0.95], legR: [0.06, 0.34], legL: [0.06, 0.34] }, mexe: { sit: 1, lean: 0.34, head: 0.66, armR: [0.8, -0.18, 1.0], armL: [0.8, -0.18, 1.0], legR: [0.06, 0.34], legL: [0.06, 0.34] }, n: 280, seed: 7201, period: 9 },
  // (o altíssimo: dobrado, os braços compridos pendurados entre os joelhos, os joelhos altos)
  { a: 0.05, esc: [1.13, 1.27], seat: 0.4, pose: { sit: 0.92, lean: 0.88, head: 0.5, armR: [0.95, -0.08, 0.1], armL: [0.95, -0.08, 0.1], legR: [0.2, 0.2], legL: [0.1, 0.02] }, mexe: { sit: 0.92, lean: 0.92, head: 0.54, armR: [0.98, -0.08, 0.1], armL: [0.98, -0.08, 0.1], legR: [0.2, 0.2], legL: [0.1, 0.02] }, n: 330, seed: 7202, period: 11 },
  // (a pequena: as mãos no colo, os pés no ar)
  { a: 1.5, esc: [0.76, 0.72], seat: 0.66, pose: { sit: 1, lean: 0.1, head: 0.7, armR: [0.55, -0.12, 0.85], armL: [0.55, -0.12, 0.85], legR: [0.02, -0.18], legL: [0.0, -0.3] }, mexe: { sit: 1, lean: 0.12, head: 0.72, armR: [0.55, -0.12, 0.85], armL: [0.55, -0.12, 0.85], legR: [0.02, -0.34], legL: [0.0, -0.14] }, n: 240, seed: 7203, period: 7 },
];
export function mudos7(g: THREE.Object3D, STONE: THREE.Material) {
  const B = BANCO7;
  const o = new THREE.Group();
  o.position.set(B.x, 0, B.z);
  o.rotation.y = B.yaw;
  const geo = new RoundedBoxGeometry(B.larg, B.alto + 0.5, B.prof, 3, 0.12).translate(0, (B.alto - 0.5) / 2, 0);
  worldUV(geo, 3);
  o.add(new THREE.Mesh(geo, STONE));
  const ecos: Eco[] = MUDOS.map((m) => {
    const pose = { ...m.pose, seat: m.seat };
    const e = makeEco({ x: 0, z: 0, yaw: 0, period: m.period, seed: m.seed, n: m.n, gain: 1.7, limbs: 1.8, keys: [[0, pose], [0.5, { ...m.mexe, seat: m.seat }]] });
    e.points.position.set(m.a, 0, 0.1);
    e.points.scale.set(m.esc[0], m.esc[1], m.esc[1]);
    o.add(e.points);
    return e;
  });
  g.add(o);
  let on = -1;
  return {
    grupo: o,
    // `k` = 0..1 (a luz do lugar)
    update(t: number, k: number) {
      if (Math.abs(k - on) > 0.01) {
        on = k;
        for (const e of ecos) {
          e.gain(1.7 * k);
          e.points.visible = k > 0.02;
        }
      }
      if (k > 0.02) for (const e of ecos) e.update(t);
    },
  };
}
// o banco, para quem anda e para o dado (é oblíquo: três retângulos)
const PE = 1.9; // (a esta distância da parede a curva do chão já tem 30 cm; e, para o dado, 10)
const PE_DADO = 2.4;
export function sentado7(rects: Rect[], boxes: Box[]) {
  const B = BANCO7;
  const em = (a: number, b: number): [number, number] => [B.x + Math.cos(B.yaw) * a + Math.sin(B.yaw) * b, B.z - Math.sin(B.yaw) * a + Math.cos(B.yaw) * b];
  for (let i = 0; i < 9; i++) {
    const [cx, cz] = em(((i - 4) / 4) * (B.larg / 2 - 0.3), 0);
    rects.push([cx - 0.36, cz - 0.36, cx + 0.36, cz + 0.36, 1.2]);
  }
  for (let i = 0; i < 15; i++)
    for (const b of [-0.17, 0.17]) {
      const [cx, cz] = em(((i - 7) / 7) * (B.larg / 2 - 0.14), b);
      boxes.push({ min: V(cx - 0.19, 0, cz - 0.19), max: V(cx + 0.19, B.alto, cz + 0.19) });
    }
}

// ══ O CAMINHO DAS LINHAS ══ da boca por onde ele veio, pela esquerda dele, por diante da cadeira, até a parede do lado. Quem está na luz lê-as sempre da esquerda para a direita
const CURVA = new THREE.CatmullRomCurve3([V(0, 3.4, BACK + 2.4), V(-1.2, 3.2, 8.2), V(-6.2, 2.5, 4.2), V(-7.4, 2.2, -1.2), V(-4.8, 2.15, -5.2), V(0, 2.15, -6.2), V(4.8, 2.15, -5.6), V(10, 2.0, -3.4), V(16.5, 1.75, -0.8), V(20.5, BOCA7.y, 0), V(23.1, BOCA7.y, 0)], false, 'centripetal');
CURVA.arcLengthDivisions = 400;
const L_CAMINHO = CURVA.getLength();
const S_FRENTE = (() => {
  // (o ponto do caminho que passa pelo meio da cadeira)
  let [m, s] = [1e9, 0];
  for (let i = 0; i <= 200; i++) {
    const p = CURVA.getPointAt(i / 200);
    if (p.z < -5 && Math.abs(p.x) < m) [m, s] = [Math.abs(p.x), (i / 200) * L_CAMINHO];
  }
  return s;
})();
// OS TEMPOS (s): cada linha chega em `vem`, para `para` diante da cadeira e segue em `vai`; a seguinte sai da boca `passo` s depois
export const TEMPO7 = { nada: 2, passo: 4, vem: 4.2, para: 0.5, vai: 3.6, abre: 2.4, pensa: 1.5, volta: 2.6, branco: 0.9 };
const ondeVai = (t: number, len: number) => {
  // (o começo da linha: chega a abrandar, para com o meio dela no meio da cadeira, e parte a acelerar)
  const T = TEMPO7;
  const s0 = -len;
  const s1 = S_FRENTE - len / 2;
  if (t < T.vem) return s0 + (s1 - s0) * (1 - Math.pow(1 - t / T.vem, 2.2));
  if (t < T.vem + T.para) return s1;
  return s1 + (L_CAMINHO - s1) * Math.pow(Math.min(1, (t - T.vem - T.para) / T.vai), 1.9);
};

type Fase = 'branco' | 'cheio' | 'escuro' | 'concha';
export function arteJuiz7(kit: Kit, ctx: Ctx, boxes: Box[], rects: Rect[]) {
  const T = TEMPO7;
  const g = kit.group;
  const STONE = pedraLisa7();
  const raiz = new THREE.Group();
  g.add(raiz);
  const casa = concha7(raiz, STONE);
  kit.surfaces.push(...casa);
  const boca = bocaLisa7(raiz);
  const set = makeJuizSet(kit, { ela: false, revelar: true, ecos: false, poco: { x: 0, z: 0, r: 2.5, top: 40 }, luzes: g });
  boxes.push(...kit.boxes.splice(0));
  rects.push(...set.rects);
  const mudos = mudos7(raiz, STONE);
  sentado7(rects, boxes);
  // o pé das curvas ao lado das duas bocas: onde a pedra já sobe mais do que um degrau
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-LW, -GARGANTA7.w] : [GARGANTA7.w, LW];
    rects.push([a, BACK - PE, b, BACK]);
    boxes.push({ min: V(a, 0, BACK - PE_DADO), max: V(b, 6, BACK) });
    const [c, d] = s < 0 ? [-BOCA7.w - 1.6, -BOCA7.w] : [BOCA7.w, BOCA7.w + 1.6];
    rects.push([BOCA7.x - PE, c, BOCA7.x, d]);
    boxes.push({ min: V(BOCA7.x - PE_DADO, 0, c), max: V(BOCA7.x, 6, d) });
  }
  // a luz que o disco devolve à sala inteira: a concha lê-se até o fundo, sem mais nenhuma lâmpada
  const larga = kit.light(0, 6.5, 1.5, 0xdedee4, 0);
  larga.range = 30;
  const banco = kit.light(-4.6, 2.4, -1.4, 0xd8d8de, 0);
  banco.range = 8;

  const saida = kit.light(BOCA7.x + 1.6, 2.1, 0, 0xe6e6ea, 0); // (o corredor do poente, depois de aberto)
  saida.range = 7;

  const ESC = new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide }); // (a cor do ar de onde se olha)
  // ══ A GARGANTA ══ as linhas da descida ainda correm nas paredes, no teto e no chão, cada vez mais apagadas, até a pedra lisa
  {
    const F = new Faixas();
    const [zA, zB] = [GARGANTA7.z1, BACK + 2.4];
    const dir = V(0, 0, -1);
    const len = zA - zB;
    const luz: [number, number] = [1, 0.05];
    for (let y = 0.22; y < GARGANTA7.h; y += 0.42) {
      F.poe(V(-GARGANTA7.w - 0.03, y, zA), dir, V(1, 0, 0), len, 0.3, luz, y * 0.37);
      F.poe(V(GARGANTA7.w + 0.03, y, zB), V(0, 0, 1), V(-1, 0, 0), len, 0.3, [luz[1], luz[0]], y * 0.37 + 0.5);
    }
    for (let x = -1.95; x < 2; x += 0.44) {
      F.poe(V(x, GARGANTA7.h, zA), dir, V(0, -1, 0), len, 0.3, luz, x * 0.7);
      F.poe(V(x, 0.012, zA), dir, V(0, 1, 0), len, 0.3, luz, x * 0.9 + 0.3);
    }
    raiz.add(F.malha());
    // (o escuro atrás delas: um tubo, para não se ver a concha por fora)
    const N = ESC;
    const L = zA - BACK - 2.6;
    const tubo = new THREE.Mesh(new THREE.BoxGeometry(2 * GARGANTA7.w + 0.16, GARGANTA7.h + 0.1, L).translate(0, GARGANTA7.h / 2, BACK + 2.6 + L / 2), [N, N, N, N, new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshBasicMaterial({ visible: false })]);
    tubo.userData.noCollide = tubo.userData.noPlan = true;
    raiz.add(tubo);
  }
  const farol = farol7(); // (a luz do fundo, até tudo ficar branco)
  farol.position.set(0, 2.7, 0);
  raiz.add(farol);

  // ══ O TÍTULO DOS AUTOS ══ `juiz`, a giz, por cima da boca por onde se entra (lê-se da concha, olhando para trás)
  const titulo = makeInscription(g, { words: ['juiz'], x: 0, y: GARGANTA7.h + 1.45, z: BACK - 0.03, nx: 0, nz: -1, size: 1.9, age: 0.15, seed: 7210, chalk: true, longe: 3 }, []);
  titulo.chalk = titulo.autos = true;
  for (const p of titulo.panels) p.mat.emissive.setHex(0x8a8a88);
  kit.inscriptions.push(titulo);
  const luzTitulo = kit.light(0, GARGANTA7.h + 1.2, BACK - 2.6, 0xd8d8de, 0);
  luzTitulo.range = 6;

  // ══ AS SETE LINHAS ══
  const linhas = C7_LINHAS.map((l) => new LinhaQuePassa(l, 0.96));
  for (const l of linhas) raiz.add(l.mesh);
  const caminho = (s: number, p: THREE.Vector3) => void CURVA.getPointAt(Math.max(0, Math.min(1, s / L_CAMINHO)), p);
  // o pó que cada uma larga ao entrar na parede
  const NP = 90;
  const pPos = new Float32Array(NP * 3);
  const pVel: number[] = [];
  const pVida = new Float32Array(NP).fill(9);
  const po = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pPos, 3)), new THREE.PointsMaterial({ color: 0xd8d5ca, size: 1.5, sizeAttenuation: false }));
  po.frustumCulled = po.visible = false;
  po.userData.noCollide = po.userData.noPlan = true;
  raiz.add(po);
  let pi = 0;
  const solta = (n: number) => {
    for (let i = 0; i < n; i++, pi = (pi + 1) % NP) {
      pPos.set([22.55 - Math.random() * 0.1, BOCA7.y + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3], pi * 3);
      pVel.splice(pi * 3, 3, -Math.random() * 0.7, (Math.random() - 0.3) * 0.6, (Math.random() - 0.5) * 0.7);
      pVida[pi] = 0;
    }
    po.visible = true;
  };
  for (let i = 0; i < NP; i++) (pVel.push(0, 0, 0), (pPos[i * 3 + 1] = -50));

  // ══ O TEMPO ══
  let feito = ctx.flag('juiz7');
  let fase: Fase = feito ? 'concha' : 'branco';
  let tf = 0; // (na fase)
  let luz = feito ? 1 : 0;
  let aqui = 0; // (dentro da concha)
  let chegou = -1; // (s desde que ele chegou à luz)
  let tl = 0; // o relógio das linhas (para com ele fora)
  let abre = feito ? 1 : 0;
  let calou = feito ? 99 : -1; // (s desde que a parede acabou de se abrir)
  let pensou = feito;
  const FIM = 6 * T.passo + T.vem + T.para + T.vai;
  const meio = V(0, 0, 0);
  const VEU: [number, number, number, number] = [1, 1, 1, 0];
  let veu = 0;
  boca.abre(abre);
  const som = somDasLinhas(ctx, T);
  const PAREDE7 = V(BOCA7.x, BOCA7.y, 0);
  const dentro = (z: number) => z < BACK + 1.2;

  return {
    set,
    aberta: () => abre > 0.93,
    fase: () => ({ fase, luz: +luz.toFixed(2), chegou: +chegou.toFixed(1), linhas: +tl.toFixed(1), abre: +abre.toFixed(2) }),
    ritmo: () => (feito || fase === 'concha' ? 1 : fase === 'escuro' ? 0.5 : 0.7),
    fechado: () => fase === 'escuro',
    veu: () => (veu > 0.002 ? ((VEU[3] = veu), VEU) : null),
    // (os testes) as linhas, aos `s` segundos
    linhasEm: (s: number) => void ((fase = 'concha'), (luz = 1), (veu = 0), (chegou = 99), (tl = s)),
    // (os testes e a volta de um jogo salvo) tudo feito
    pronto() {
      feito = pensou = true;
      fase = 'concha';
      luz = abre = 1;
      calou = 99;
      veu = 0;
      for (const l of linhas) l.mesh.visible = false;
      boca.abre(1);
    },
    update(dt: number, t: number) {
      const p = ctx.player.pos;
      const eu = ctx.here();
      const anda = eu && !ctx.paused();
      if (!feito && ctx.flag('juiz7')) this.pronto();
      tf += dt;
      const muda = (f: Fase) => ((fase = f), (tf = 0), f === 'escuro' && som.corta());
      // ── a chegada ──
      if (fase === 'branco') {
        veu = eu ? brancoEm(p.z) : 0;
        VEU[0] = VEU[1] = VEU[2] = 1;
        if (eu && p.z < 21.2) muda('cheio');
        else if (eu && dentro(p.z)) muda('escuro');
      } else if (fase === 'cheio') {
        veu = 1;
        if (tf >= T.branco) muda('escuro'); // (de repente, tudo apaga)
      } else if (fase === 'escuro') {
        VEU[0] = VEU[1] = VEU[2] = 0;
        veu = 1;
        if (dentro(p.z) && tf > 1.2) muda('concha'), som.luz();
      } else {
        luz = Math.min(1, luz + dt / T.volta);
        veu = Math.max(0, veu - dt / 1.6);
      }
      const L = ss(luz, 0, 1);
      farol.visible = eu && (fase === 'branco' || fase === 'cheio');

      // ── as linhas ──
      if (!feito && fase === 'concha') {
        if (anda && p.z < BACK) {
          aqui += dt;
          if (chegou < 0 && luz >= 1 && (Math.hypot(p.x, p.z) < 4.6 || aqui > 24)) chegou = 0;
          if (chegou >= 0) {
            chegou += dt;
            if (chegou > T.nada) tl += dt;
          }
        }
        linhas.forEach((l, i) => {
          const u = tl - i * T.passo;
          const on = u > 0 && u < T.vem + T.para + T.vai;
          l.mesh.visible = on;
          if (!on) return;
          const s = ondeVai(u, l.len);
          l.poe(s, L_CAMINHO, caminho, t);
          som.linha(i, u, s + l.len > L_CAMINHO, PAREDE7);
          if (s + l.len > L_CAMINHO && Math.random() < dt * 40) solta(1);
        });
        // o dado segue com os olhos a que vai à frente da cadeira, sem parar em marca nenhuma
        if (tl > 0 && tl < FIM && anda) {
          const i = Math.max(0, Math.min(6, Math.floor((tl - 1.2) / T.passo)));
          const u = tl - i * T.passo;
          caminho(ondeVai(Math.max(0, u), linhas[i].len) + linhas[i].len / 2, meio);
          ctx.dieLook(meio, 0.4);
        }
        // ── a última entra, e a parede abre-se por onde ela entrou ──
        if (tl > FIM - 0.35 && abre < 1) {
          if (abre === 0) solta(NP), som.abre(PAREDE7);
          abre = Math.min(1, abre + dt / T.abre);
          boca.abre(ss(abre, 0, 1));
        }
        if (abre >= 1) {
          calou = Math.max(0, calou) + dt;
          if (!pensou && calou > T.pensa) {
            pensou = feito = true;
            if (ctx.milestone('juiz7')) ctx.say([{ who: 'thought', text: C7_JUIZ }], { block: false });
          }
        }
      }
      if (po.visible) {
        let vivo = false;
        for (let i = 0; i < NP; i++) {
          pVida[i] += dt;
          if (pVida[i] > 1.8) {
            pPos[i * 3 + 1] = -50;
            continue;
          }
          vivo = true;
          pVel[i * 3 + 1] -= 1.6 * dt;
          for (let k = 0; k < 3; k++) pPos[i * 3 + k] += pVel[i * 3 + k] * dt;
        }
        po.geometry.attributes.position.needsUpdate = true;
        po.visible = vivo;
      }
      // ── a cadeira: a linha de luz sobe pelas quinas quando a luz volta (o desenho aprovado no §210) e, só depois de tudo, ela respira ──
      const rise = luz <= 0 || luz >= 1 ? -50 : -0.4 + 30 * luz * luz;
      const resp = feito && calou > 3 ? undefined : 0;
      if (resp === undefined && calou < 99) som.respira(exhaleAt(t));
      set.update(dt, t, { E: -1, breath: resp ?? null, bt: t, puff: resp === undefined ? undefined : 0, luz: L, rise, edge: 0.5 * (luz > 0 && luz < 1 ? 1 - L : 0) });
      if (feito && calou < 99) calou += dt;
      mudos.update(t, L);
      larga.intensity = 44 * L;
      saida.intensity = 9 * ss(abre, 0, 1);
      // (de quem ainda desce, só se vê a garganta e a luz ao fundo: a concha é uma surpresa)
      const fora = !eu && p.z > GARGANTA7.z1 - 0.5;
      for (const o of casa) o.visible = !fora && fase !== 'branco' && fase !== 'cheio';
      banco.intensity = 5 * L;
      luzTitulo.intensity = 7 * L;
      ESC.color.set(eu ? 0x020203 : 0x0a0a0c);
    },
    ar(room: { fog: { near: number; far: number }; ambient: { intensity: number } }) {
      room.ambient.intensity = fase === 'concha' ? 0.34 * ss(luz, 0, 1) + 0.02 : 0.3;
    },
    // ══ O QUE BARRA ══ a curva do chão dos lados e de trás (ninguém sobe pela parede), com as duas bocas
    prende(x: number, z: number, r: number, pe = PE): [number, number, number, number] | null {
      // devolve [x, z, nx, nz] já dentro, ou null se está bem
      const naGarg = Math.abs(x) < GARGANTA7.w + 0.01;
      const naSaida = x > 0 && Math.abs(z - BOCA7.z) < BOCA7.w + 0.01 && abre > 0.93;
      if (z > BACK - pe - r && !naGarg && Math.abs(x) <= LW) return [x, BACK - pe - r, 0, -1];
      if (Math.abs(x) > LW && !naSaida) {
        const s = Math.sign(x);
        const [dx, dz] = [Math.abs(x) - LW, z - CENTRO];
        const d = Math.hypot(dx, dz);
        const max = RA - pe - r;
        if (d > max) return [s * (LW + (dx / d) * max), CENTRO + (dz / d) * max, (-s * dx) / d, -dz / d];
      }
      if (z < ZW + pe + r && Math.abs(x) <= LW) return [x, ZW + pe + r, 0, 1];
      return null;
    },
  };
}
