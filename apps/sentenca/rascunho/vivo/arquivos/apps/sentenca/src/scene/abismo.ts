// O ABISMO DO CAPÍTULO 5 (docs/cap5/planta.md §§1 a 6; tools/planta/planta_cap5.py: ABISMO, TOBOGA): UMA peça só, que a beira (s4), a varanda 5→6, o
// parapeito (s12) e o tobogã (s13) dividem. Aqui só o LUGAR (a rocha, a calha, as bocas, a queda, o lago, os quatro braseiros); nenhuma regra de puzzle.
// Por ora só a sala de teste o monta (?vitrine=abismo, rooms/abismolab.ts).
//  · A FORMA: um buraco de 24 × 26 × 36 m GASTO, nem construído nem escavado. As paredes são uma ROSCA: os sulcos lisos de voltas velhas, que descem no
//    mesmo sentido da calha (a que ainda se usa é só a última volta). O que escorregou aqui foi cavando o próprio buraco.
//  · A LUZ, apagado: nenhuma luz de verdade. A água é a única coisa fria e clara (a mesma água do capítulo 4, DIRECAO_DE_ARTE.md §4.2b): a queda é uma
//    linha de luz em pé, o lago devolve um resto de baixo para cima, e a rede da água dança no pé das paredes. É conta no shader da rocha: não gasta o
//    rodízio de luzes do motor e chega às paredes a 30 m.
//  · A LUZ, aceso: quatro braseiros, em nichos na parede do oeste, no pé dos quais passam as calhas do dado (a pista da s12). O CLARÃO de cada um (o que chega longe) também é conta no shader da rocha:
//    vale de qualquer sala, tenha ou não luz de verdade sobrando. O `Emitter` comum deles, curto, só faz o perto (o nicho, a calha ao lado, quem passa).
//  · COORDENADAS: as da s13 («O Abismo»), que entra pelo meio da parede sul olhando para o norte: x -12..12, z -26..0, y 0 = a linha do lago (-128).
//    `daPlanta(x, y, altura)` converte da planta. Outra sala monta o grupo inteiro deslocado (ou, melhor, só a s13 o monta e as outras a veem).
import * as THREE from 'three';
import { pedraEmCamadas } from './pedra5';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual, borrifo, cachoeira, superficie, Sonda, vapor } from './agua';
import { type Brazier, makeBrazier } from './brazier';
import { fbm, noise3, slideTexture } from './fundo';
import { FUNDO_DO_MURO, lajeDoMuro, muroGeo, recuaNoMuro } from './abismoMuro';
import { CALHAS, NOS } from './parapeitoRegra';
import { fxClock, fxDim } from './fx';
import { type Emitter, type Kit, lightEnv } from './kit';
import type { Ctx } from './types';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ══ AS MEDIDAS DA PLANTA ══
export const daPlanta = (x: number, y: number, h: number) => V(x - 52, h + 128, y - 106);
export const AB = {
  X0: -12,
  X1: 12,
  Z0: -26,
  Z1: 0,
  TETO: 36, // -92
  BEIRA: 24, // o chão da s4 (-104), na borda norte (z -26)
  BEIRA_TETO: 31, // -97
  VARANDA: 22, // o chão da varanda 5→6 (-106), dentro da parede oeste
  PARAPEITO: 11, // o chão da s12 (-117), atrás da parede sul
  AGUA: -0.3, // a linha do lago (o chão do fundo, -128, é a pedra seca)
};
// a linha do tobogã, ponto por ponto (TOBOGA, planta_cap5.py)
const TOBOGA: [number, number, number][] = [[60, 105, -117], [62.5, 102, -117.6], [62.5, 84, -120.2], [60, 81.5, -120.7], [44, 81.5, -123], [41.5, 84, -123.5], [41.5, 91, -124.6], [45, 95, -125.6], [52, 95, -127]];
export const DESVIO = daPlanta(41.5, 91, -124.6); // onde o caminho do dado se separa do tobogã (a gema da s13): só o ponto; nada desenhado

// AS BOCAS (DA_BEIRA, PORTAO6 e BOCA6, planta_cap5.py). `c` = o meio da soleira, na face da parede; `n` = para dentro do abismo
export type BocaId = 's6' | 's8' | 's12' | 's13' | 's14' | 'portao6' | 'boca6';
export interface Boca {
  c: THREE.Vector3;
  n: [number, number];
  w: number;
  h: number;
  prof: number;
  janela?: boolean; // tem peitoril (a borda dá a volta inteira)
  fundo?: number; // o tom do fundo (0 = o escuro)
  aro?: number; // a largura da borda polida
  tom?: number; // a borda clara e saltada (1 = a das bocas, que é o que se lê de longe; 0 = nenhuma: os nichos do fogo não são portas)
  reto?: number; // 0 = arco redondo; perto de 1 = quase retangular
}
export const BOCAS: Record<BocaId, Boca> = {
  s6: { c: V(-15.04, 22, -5), n: [1, 0], w: 1.9, h: 2.3, prof: 0.8, aro: 0.28 }, // (no fundo da varanda, não na face do abismo)
  s8: { c: V(-6.5, 19.2, 0), n: [0, -1], w: 2.2, h: 2.5, prof: 2.6, janela: true },
  s12: { c: V(3.7, 11.5, 0), n: [0, -1], w: 4.6, h: 4.3, prof: 0.5, janela: true, reto: 0.55 },
  s13: { c: V(8, 11, 0), n: [0, -1], w: 2.5, h: 3.1, prof: 0.5, fundo: 0.5 }, // (FECHADA com a pedra rente à face de dentro, até a s12 se resolver)
  s14: { c: V(12, 0, -12), n: [-1, 0], w: 2.3, h: 3.1, prof: 2.6 },
  portao6: { c: V(-12, -1.2, -6), n: [1, 0], w: 4, h: 6, prof: 2.6, aro: 0.75, reto: 0.2, fundo: 3.4 }, // (o fundo claro: a luz fria da água que sai por ele; as barras se desenham contra ela, e o portão se lê lá de cima)
  boca6: { c: V(-7, 7, 0), n: [0, -1], w: 2.6, h: 3.2, prof: 2.6 },
};
// ONDE VÃO OS TÍTULOS A GIZ (planta §1 e §5; o texto é do narrador): o meio do lugar, para onde olha e o tamanho livre (largura × altura, m).
// A pedra ali é lisa, mais escura e está VAZIA de propósito. O TAMANHO sai da borda da s4: a 28 m, na tela pequena do jogo (180 linhas), um símbolo
// precisa de ~3 m para dar 14 pixels, que é quando o desenho se reconhece (docs/cap5/arte.md). Dois ficam AO LADO da boca, e não em cima: o da s14
// porque, em cima, a calha da parede leste o esconde de quase toda a borda; o da boca6 porque ali passam as calhas do dado (s12; docs/cap5/puzzles.md)
export const TITULOS: Record<BocaId, { p: THREE.Vector3; n: [number, number]; w: number; h: number }> = {
  s6: { p: V(-12, 26.9, -6.6), n: [1, 0], w: 5.4, h: 2.6 }, // (FICAR é deitado: três pontos e um traço)
  s8: { p: V(-6, 24.1, 0), n: [0, -1], w: 7.4, h: 3.7 },
  s12: { p: V(3.4, 18.2, 0), n: [0, -1], w: 3.2, h: 3.2 },
  s13: { p: V(8, 16.5, 0), n: [0, -1], w: 3.2, h: 3.2 },
  s14: { p: V(12, 2.5, -6.9), n: [-1, 0], w: 6.8, h: 3.4 },
  portao6: { p: V(-12, 7.4, -6), n: [1, 0], w: 3.4, h: 3.4 },
  boca6: { p: V(-3.6, 8.8, 0), n: [0, -1], w: 3.2, h: 3.2 },
};
// quanto a parede do sul se adianta em `x` (os cantos dela são redondos): o giz de um título largo acompanha a pedra
export const curvaDoSul = (x: number) => (Math.abs(x) > 8 ? 4 - Math.sqrt(Math.max(0, 16 - (Math.abs(x) - 8) ** 2)) : 0);
// onde a pedra dos títulos foi alisada (0 a 1): mais escura, para o giz saltar
function lousa(x: number, y: number, z: number, nx: number, nz: number) {
  let k = 0;
  for (const t of Object.values(TITULOS)) {
    if (nx * t.n[0] + nz * t.n[1] < 0.8) continue;
    const a = Math.max(0, Math.abs(t.n[0] ? z - t.p.z : x - t.p.x) - t.w / 2);
    k = Math.max(k, 1 - ss(0.1, 1.5, Math.hypot(a, Math.max(0, Math.abs(y - t.p.y) - t.h / 2))));
  }
  return k;
}
// OS QUATRO BRASEIROS (abaixo, em `NICHOS`) E AS CALHAS DO DADO: a pista da s12 (docs/cap5/puzzles.md §12, bloco CALHAS; `tools/verify_c5_pista12.mjs`). Os
// pontos são os da ficha, em coordenadas da planta [x, y, altura]: mudam lá primeiro. Nada aqui diz qual é o caminho certo, e nada pode dizer: as calhas têm
// todas a mesma pedra, a mesma largura e o mesmo desgaste
// (os pontos e as ligações moram em parapeitoRegra.js, que a sala 12 e o verificador dela também usam)
const PARTIDAS = ['Q1', 'Q2', 'Q3']; // (onde a calha acaba no ar)
const SALIENTE = 0.3; // (os pontos ficam a 30 cm do plano da rocha)
// as duas paredes desenroladas: `u` = metros andados do meio da parede do sul para o oeste, dobrando o canto. `d` = para fora da rocha
const CANTO_U = 8 + Math.PI * 2;
const noU = (p: THREE.Vector3) => (p.x > -8 ? -p.x : p.z < -4 ? CANTO_U - 4 - p.z : 8 + 4 * Math.atan2(-(p.x + 8), p.z + 4));
function doU(u: number, y: number, d: number) {
  if (u <= 8) return V(-u, y, -d);
  if (u >= CANTO_U) return V(-12 + d, y, -4 - (u - CANTO_U));
  const t = (u - 8) / 4;
  return V(-8 - (4 - d) * Math.sin(t), y, -4 + (4 - d) * Math.cos(t));
}
const PISTA = CALHAS.map(([a, b]) => {
  const [p, q] = [daPlanta(...NOS[a]), daPlanta(...NOS[b])];
  return { a, b, p, q, ua: noU(p), ub: noU(q), solta: b === 'FIM' };
});
// a que distância da calha mais perto está um lugar destas duas paredes (99 = longe, ou outra parede)
function daPista(x: number, y: number, z: number) {
  if (y < 2 || y > 20 || x > 2.5 || (x > -7.9 && z < -2) || z < -24) return 99;
  const u = noU(V(x, y, z));
  let m = 99;
  for (const t of PISTA) {
    if (t.solta) continue;
    const [du, dy] = [t.ub - t.ua, t.q.y - t.p.y];
    const k = Math.max(0, Math.min(1, ((u - t.ua) * du + (y - t.p.y) * dy) / (du * du + dy * dy)));
    m = Math.min(m, Math.hypot(u - t.ua - du * k, y - t.p.y - dy * k));
  }
  return m;
}
const NICHOS = ['A', 'B', 'C', 'D'].map((id) => daPlanta(...NOS[id]));

// ══ A CALHA ══
const R = 1.05; // o raio do meio-tubo
const TH = (72 * Math.PI) / 180;
const MEIA = R * Math.sin(TH); // a meia largura (1 m)
const LABIO = R * (1 - Math.cos(TH)); // a altura da borda (0,73 m)
export interface PontoDaCalha {
  p: THREE.Vector3; // o fundo da calha
  t: THREE.Vector3; // para onde se desce (deitado)
  lat: THREE.Vector3; // para a direita de quem desce (o lado da parede)
  s: number; // metros desde a boca
  solta: number; // 0 = colada na parede; 1 = no meio do fundo (a massa dela desce até o chão)
  abre: number; // 1 = a calha inteira; cai a 0 na ponta, onde ela se abre na pedra
}
export const LINHA: PontoDaCalha[] = (() => {
  const P = TOBOGA.map(([x, y, h]) => daPlanta(x, y, h));
  const G: THREE.Vector3[] = [P[0].clone().add(V(0, 0, 1.1)), P[0]]; // (1 m reto, da soleira da boca até o 1º ponto)
  for (let i = 0; i < P.length - 1; i++) {
    const L = P[i].distanceTo(P[i + 1]);
    const k = Math.min(1.5, L * 0.36) / L;
    G.push(P[i].clone().lerp(P[i + 1], k));
    if (L > 8) for (const f of [0.35, 0.65]) G.push(P[i].clone().lerp(P[i + 1], f));
    G.push(P[i].clone().lerp(P[i + 1], 1 - k), P[i + 1]);
  }
  const c = new THREE.CatmullRomCurve3(G, false, 'centripetal');
  c.arcLengthDivisions = 600;
  const L = c.getLength();
  const n = Math.round(L / 0.5);
  const out: PontoDaCalha[] = [];
  for (let i = 0; i <= n; i++) {
    const t = c.getTangentAt(i / n);
    t.y = 0;
    t.normalize();
    out.push({ p: c.getPointAt(i / n), t, lat: V(-t.z, 0, t.x), s: (i / n) * L, solta: 0, abre: 1 });
  }
  const fim = DESVIO;
  const s0 = out.reduce((a, b) => (b.p.distanceTo(fim) < a.p.distanceTo(fim) ? b : a)).s;
  for (const q of out) {
    q.solta = ss(s0 - 0.5, s0 + 3, q.s);
    q.abre = 1 - ss(L - 1.8, L, q.s);
  }
  return out;
})();
// o ponto da calha mais perto de (x, z): a altura do fundo dela ali, o desvio para o lado (positivo = para a parede) e se está fora das pontas
export function calhaPerto(x: number, z: number) {
  let k = 0;
  let d = 1e9;
  for (let i = 0; i < LINHA.length; i++) {
    const q = LINHA[i].p;
    const e = (q.x - x) ** 2 + (q.z - z) ** 2;
    if (e < d) [d, k] = [e, i];
  }
  const q = LINHA[k];
  const ao = (x - q.p.x) * q.t.x + (z - q.p.z) * q.t.z;
  const v = LINHA[Math.max(0, Math.min(LINHA.length - 1, k + (ao > 0 ? 1 : -1)))];
  const f = v === q ? 0 : Math.min(1, Math.abs(ao) / Math.max(0.01, Math.hypot(v.p.x - q.p.x, v.p.z - q.p.z)));
  return { y: mix(q.p.y, v.p.y, f), lat: (x - q.p.x) * q.lat.x + (z - q.p.z) * q.lat.z, fora: v === q && Math.abs(ao) > 0.3, q };
}
// a altura do perfil da calha (acima do fundo) num desvio para o lado
const perfil = (lat: number, abre = 1) => (Math.abs(lat) < MEIA ? (R - Math.sqrt(R * R - lat * lat)) * abre : LABIO * abre);

// OS ARCOS (s13): o que sobrou da pedra entre uma volta e outra da rosca, por cima da calha; `s` = metros da boca. E o BEIRAL atrás da queda. Só na parede do
// leste e na do norte: nas outras duas eles tapariam a pista da s12
const ARCOS = [10.6, 16.4, 21.4];
const BEIRAL: [number, number] = [27.4, 40.4];
// a BORDA DO LADO DO VAZIO (metros acima do fundo): gasta e baixa quase toda, para quem escorrega ver o fundo; inteira na boca e no pé dos arcos
function bordaDoVazio(s: number) {
  let k = 1 - ss(3.2, 5.4, s);
  for (const a of ARCOS) k = Math.max(k, Math.exp(-(((s - a) / 0.62) ** 2)));
  return mix(0.27 + 0.05 * noise3(s * 0.7, 2, 5, 37), LABIO, k);
}
function calhaGeo() {
  const NT = 12;
  type Pt = [number, number]; // (para o lado, acima do fundo)
  // colada na parede: do lado do vazio (esquerda), a massa se fecha por baixo até a parede; do lado da parede (direita), a beirada
  const E0: Pt[] = [[2.4, -4.2], [1.2, -3.4], [0.1, -2.5], [-0.8, -1.5], [-1.32, -0.5], [-1.42, LABIO - 0.22], [-1.24, LABIO + 0.04]];
  const D0: Pt[] = [[1.12, LABIO + 0.03], [1.3, LABIO - 0.02], [1.7, LABIO - 0.02], [2.4, LABIO], [3.4, LABIO + 0.1], [4.6, LABIO + 0.2], [5.2, LABIO + 0.2]];
  // solta: uma lombada de pedra que se abre até o fundo do lago, dos dois lados
  const E1 = (y: number): Pt[] => [[-3.2, -y - 2.6], [-2.6, -y * 0.75 - 1.4], [-2.1, -y * 0.5 - 0.6], [-1.75, -1.0], [-1.52, -0.3], [-1.38, LABIO - 0.22], [-1.2, LABIO + 0.04]];
  const D1 = (y: number): Pt[] => E1(y).map(([a, b]) => [-a, b] as Pt).reverse();
  const W = 7 + NT + 1 + 7;
  const pos: number[] = [];
  const uv: number[] = [];
  const cor: number[] = [];
  const dentro: number[] = [];
  const fora: number[] = [];
  LINHA.forEach((q) => {
    const row: [Pt, boolean][] = [];
    const [e1, d1] = [E1(q.p.y), D1(q.p.y)];
    const lerp = (a: Pt, b: Pt): Pt => [mix(a[0], b[0], q.solta), mix(a[1], b[1], q.solta)];
    const hE = bordaDoVazio(q.s);
    const tE = Math.acos(1 - hE / R);
    const dE = MEIA - R * Math.sin(tE); // (o quanto a borda recua para dentro)
    E0.forEach((a, i) => {
      const [l, h] = lerp(a, e1[i]);
      row.push([i > 3 ? [l + dE * [0.45, 0.75, 1][i - 4], h - (LABIO - hE) * [0.35, 1, 1][i - 4]] : [l, h], false]);
    });
    for (let i = 0; i <= NT; i++) {
      const th = -tE + ((TH + tE) * i) / NT;
      row.push([[R * Math.sin(th), R * (1 - Math.cos(th))], true]);
    }
    D0.forEach((a, i) => row.push([lerp(a, d1[i]), false]));
    let u = 0;
    const us = row.map(([[a, h]], j) => (j ? (u += Math.hypot(a - row[j - 1][0][0], h - row[j - 1][0][1])) : 0));
    const mid = us[7] + R * tE; // (o fundo: os dois sulcos continuam no meio)
    row.forEach(([[a, h0], ins], j) => {
      const h = h0 > 0 ? h0 * q.abre : h0;
      const n = ins ? 0 : fbm(q.p.x * 0.45 + a * 0.3, q.p.y * 0.4 + h * 0.5, q.p.z * 0.45, 91, 2) * (j < 6 ? 0.28 : 0.1);
      pos.push(q.p.x + q.lat.x * (a + n), q.p.y + h + n * 0.5, q.p.z + q.lat.z * (a + n));
      uv.push(ins ? (us[j] - mid) / 4 + 0.5 : us[j] / 4, q.s / 4);
      const borda = j === 6 || j === 7 + NT + 1; // (a borda, onde se senta e se põe a mão, é a mais clara)
      const k = ins ? 1 : borda ? 1.5 : j < 6 ? mix(mix(0.28, 1.0, j / 5), 0.9, q.solta) : 0.8;
      cor.push(k, k, k);
    });
  });
  for (let k = 0; k < LINHA.length - 1; k++)
    for (let j = 0; j < W - 1; j++) {
      const a = k * W + j;
      (j >= 7 && j < 7 + NT ? dentro : fora).push(a, a + 1, a + W, a + 1, a + W + 1, a + W);
    }
  const base = new THREE.BufferGeometry();
  base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  base.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  base.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  base.setIndex([...dentro, ...fora]);
  base.computeVertexNormals();
  const parte = (idx: number[]) => {
    const g = base.clone();
    g.setIndex(idx);
    return g;
  };
  return { dentro: parte(dentro), fora: parte(fora) };
}
// uma peça comprida de rocha: a seção (meia largura ao longo da calha, meia grossura) varrida pelo caminho `P`; `eixo` = ao longo da calha
function lombada(P: THREE.Vector3[], sec: (u: number) => [number, number], eixo: THREE.Vector3, seed: number, tom: (u: number, a: number) => number) {
  const [N, M] = [P.length - 1, 9];
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    const n = t.clone().cross(eixo).normalize();
    const [a, b] = sec(i / N);
    for (let j = 0; j <= M; j++) {
      const g = (j / M) * Math.PI * 2;
      const w = 1 + 0.22 * fbm(P[i].x * 0.9 + Math.cos(g), P[i].y * 0.9 + Math.sin(g), P[i].z * 0.9, seed, 2) * (j % M ? 1 : 1);
      const v = P[i].clone().addScaledVector(eixo, Math.cos(g) * a * w).addScaledVector(n, Math.sin(g) * b * w);
      pos.push(v.x, v.y, v.z);
      const k = tom(i / N, g);
      cor.push(k, k, k);
      uv.push(((j / M) * 2 * (a + b)) / 4, (i * 0.45) / 4);
      if (i < N && j < M) {
        const q = i * (M + 1) + j;
        idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a face certa: para fora do miolo)
  const m = Math.floor(N / 2) * (M + 1) + 2;
  if (V(0, 0, 0).fromBufferAttribute(g.attributes.normal as THREE.BufferAttribute, m).dot(V(pos[m * 3], pos[m * 3 + 1], pos[m * 3 + 2]).sub(P[Math.floor(N / 2)])) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}
const naLinha = (s: number) => LINHA.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
function arcosGeo() {
  // (de fora da parede, por cima de quem anda na beirada, até a borda do vazio, e dela para dentro da massa da calha)
  const PF: [number, number][] = [[3.6, 2.2], [2.75, 3.25], [1.9, 4.0], [0.9, 4.42], [-0.1, 4.4], [-0.95, 3.95], [-1.5, 3.15], [-1.68, 2.2], [-1.66, 1.2], [-1.6, 0.3], [-1.55, -0.7], [-1.0, -1.7]];
  return ARCOS.map((s, k) => {
    const q = naLinha(s);
    const c = new THREE.CatmullRomCurve3(PF.map(([a, h], i) => {
      const w = noise3(k * 3.1, i * 0.6, 1, 47) * 0.22 * (i > 0 && i < 9 ? 1 : 0);
      return V(q.p.x + q.lat.x * a + q.t.x * (w * 2 + (k % 2 ? 0.1 : -0.1) * (a + 1)), q.p.y + h + Math.abs(w), q.p.z + q.lat.z * a + q.t.z * (w * 2 + (k % 2 ? 0.1 : -0.1) * (a + 1)));
    }));
    // (larga na parede, fina no meio, onde passaram mais; o pé se abre na borda)
    return lombada(c.getPoints(17), (u) => [mix(0.36, 1.15, ss(0.35, 0, u)) + 0.5 * ss(0.62, 0.95, u), mix(0.24, 0.62, ss(0.3, 0, u)) + 0.12 * ss(0.7, 1, u)], q.t.clone(), 60 + k, (u, g) => 1.05 + 0.55 * ss(0.15, 0.5, u) * (0.5 + 0.5 * Math.abs(Math.cos(g))));
  });
}
// O BEIRAL: a pedra que cobre a calha atrás da queda, com a beira por onde a água pinga (a linha dela: `beiral`)
const BP: [number, number, number][] = [[3.4, 2.9, 0.7], [2.2, 3.3, 0.7], [1.1, 3.5, 0.75], [0, 3.5, 0.85], [-0.95, 3.25, 1.0], [-1.62, 2.86, 1.5], [-1.9, 2.95, 1.7], [-1.95, 3.3, 1.35], [-1.35, 4.1, 1.1], [-0.2, 5.0, 1.0], [1.6, 6.2, 0.95], [3.4, 7.0, 0.9]];
const noBeiral = (s: number, j: number) => {
  const q = LINHA[Math.max(0, Math.min(LINHA.length - 1, Math.round((s / LINHA[LINHA.length - 1].s) * (LINHA.length - 1))))];
  const u = (s - BEIRAL[0]) / (BEIRAL[1] - BEIRAL[0]);
  const e = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), 0.42); // (nas pontas, recolhe-se à parede)
  const [a, h, k] = BP[j];
  const w = fbm(s * 0.42, j * 0.5, 3, 53, 2);
  const lat = mix(3.4, a + w * 0.34, e);
  return { p: V(q.p.x + q.lat.x * lat, q.p.y + mix(4.4, h, e) + w * 0.3 + (j > 3 && j < 8 ? 0.16 * noise3(s * 1.7, 1, j * 0.2, 54) : 0), q.p.z + q.lat.z * lat), k, u };
};
// a beira do beiral, ponto a ponto (de onde a água pinga)
export const beiral = (n: number) => Array.from({ length: n + 1 }, (_, i) => noBeiral(mix(BEIRAL[0] + 1.3, BEIRAL[1] - 1.3, i / n), 5).p);
function beiralGeo() {
  const n = Math.round((BEIRAL[1] - BEIRAL[0]) / 0.5);
  const W = BP.length;
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < W; j++) {
      const s = mix(BEIRAL[0], BEIRAL[1], i / n);
      const { p, k } = noBeiral(s, j);
      pos.push(p.x, p.y, p.z);
      cor.push(k, k, k);
      uv.push(s / 4, (j * 0.9) / 4);
      if (i < n && j < W - 1) {
        const a = i * W + j;
        idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (o forro, j = 3, olha para baixo)
  if ((g.attributes.normal as THREE.BufferAttribute).getY(Math.round(n / 2) * W + 3) > 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}
// OS DEGRAUS GASTOS na beirada (planta §2: do fundo volta-se a pé): lajes baixas, rentes à parede, na parte colada da calha
function degrausGeo() {
  const gs: THREE.BufferGeometry[] = [];
  for (let s = 1.4; s < LINHA[LINHA.length - 1].s - 13; s += 1.15) {
    const q = LINHA.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
    const g = new THREE.BoxGeometry(0.86, 0.3, 1.0);
    g.rotateY(Math.atan2(q.t.x, q.t.z) + noise3(s, 1, 2, 5) * 0.08);
    const at = 1.62 + noise3(s, 4, 1, 6) * 0.05;
    g.translate(q.p.x + q.lat.x * at, q.p.y + LABIO - 0.07, q.p.z + q.lat.z * at);
    gs.push(pinta(g, 1.05 + noise3(s, 0, 0, 7) * 0.2));
  }
  return gs;
}
// a cor por vértice (o tom: multiplica a pedra) e a UV em metros, pela face
export function pinta(g: THREE.BufferGeometry, k: number | ((x: number, y: number, z: number) => number), tile = 4) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const c = new Float32Array(p.count * 3);
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    c.fill(Math.max(0, typeof k === 'number' ? k : k(x, y, z)), i * 3, i * 3 + 3);
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    uv[i * 2] = (ay >= ax && ay >= az ? x : ax >= az ? z : x) / tile;
    uv[i * 2 + 1] = (ay >= ax && ay >= az ? z : y) / tile;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// ══ O FUNDO: a altura da pedra em (x, z). A margem seca a leste (a porta da s14), o monte onde a calha acaba, a laje rasa ao longo da parede sul (se vai
// a pé, com água pelo tornozelo, até o portão) e a bacia funda debaixo da queda ══
const caixa = (x: number, z: number, cx: number, cz: number, hx: number, hz: number, r: number) => {
  const qx = Math.abs(x - cx) - hx + r;
  const qz = Math.abs(z - cz) - hz + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
};
const smax = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};
export function fundoY(x: number, z: number) {
  const nn = fbm(x * 0.22, 3, z * 0.22, 41, 2);
  let h = -2.3 + nn * 0.5 - 1.1 * Math.exp(-((x * x) / 9 + (z + 21) ** 2 / 9));
  const margem = caixa(x, z, 9.4, -10.4, 4.6, 8, 2.6) + nn * 0.9;
  h = smax(h, 0 - Math.max(0, margem) * 0.55, 0.5);
  const raso = caixa(x, z, -3, -4.4, 10, 2.5, 1.5) + nn * 0.5;
  h = smax(h, -0.52 - Math.max(0, raso) * 0.6, 0.3);
  const mx = Math.max(-0.8, Math.min(4.6, x));
  const monte = Math.hypot(x - mx, z + 11) - 1.15 + nn * 0.2;
  return smax(h, 0.98 - Math.max(0, mx - 0.1) * 0.21 - Math.max(0, monte) * 0.75, 0.25);
}

// ══ AS PAREDES ══
const CANTO = 4;
const [LX, LZ] = [AB.X1 - AB.X0 - 2 * CANTO, AB.Z1 - AB.Z0 - 2 * CANTO];
const ARCO = (Math.PI / 2) * CANTO;
const VOLTA = 2 * (LX + LZ) + 4 * ARCO;
const PASSO = 12; // quanto a rosca desce por volta (m): ~13%, quase a rampa da calha
// o contorno, andando no sentido da calha (do meio da parede sul para o leste, o norte, o oeste). `quina` = 1: os dois cantos do norte ficam retos (em
// cima, para encostar na beira)
function contorno(u: number, quina: number) {
  const segs: [number, (s: number) => [number, number, number, number, number, number]][] = [
    [LX / 2, (s) => [s, 0, 0, -1, 0, 0]],
    [ARCO, (s) => arco(8, -4, Math.PI / 2 - s / CANTO, 0)],
    [LZ, (s) => [12, -4 - s, -1, 0, 0, 0]],
    [ARCO, (s) => arco(8, -22, -s / CANTO, quina)],
    [LX, (s) => [8 - s, -26, 0, 1, 0, 0]],
    [ARCO, (s) => arco(-8, -22, -Math.PI / 2 - s / CANTO, quina)],
    [LZ, (s) => [-12, -22 + s, 1, 0, 0, 0]],
    [ARCO, (s) => arco(-8, -4, Math.PI - s / CANTO, 0)],
    [LX / 2, (s) => [-8 + s, 0, 0, -1, 0, 0]],
  ];
  const arco = (cx: number, cz: number, a: number, q: number): [number, number, number, number, number, number] => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = mix(1, 1 / Math.max(Math.abs(c), Math.abs(s)), q);
    return [cx + c * CANTO * k, cz + s * CANTO * k, -c, -s, 0, 0];
  };
  let r = ((u % VOLTA) + VOLTA) % VOLTA;
  for (const [L, f] of segs) {
    if (r <= L) return f(r);
    r -= L;
  }
  return segs[0][1](0);
}
const naBeira = (z: number, y: number) => z < -25.9 && y > AB.BEIRA && y < 31.2;
const VAR = { z0: -17.3, z1: -3.6, y0: 22.4, y1: 24.8 }; // o vão comprido da varanda na parede oeste
// quanto a rocha pode se mexer aqui (0 = lisa e no plano: em volta das bocas, dos nichos, da varanda e dos lugares dos títulos)
function solto(x: number, y: number, z: number, nx: number, nz: number) {
  let k = 1;
  const lisa = (cx: number, cz: number, n: [number, number], w: number, y0: number, y1: number, m0: number, m1: number) => {
    if (nx * n[0] + nz * n[1] < 0.8) return;
    const ao = Math.abs(n[0] ? z - cz : x - cx) - w / 2;
    const v = Math.max(y0 - y, y - y1, 0);
    k = Math.min(k, ss(m0, m1, Math.hypot(Math.max(ao, 0), v)));
  };
  for (const id of Object.keys(BOCAS) as BocaId[]) {
    const b = BOCAS[id];
    if (id !== 's6') lisa(b.c.x, b.c.z, b.n, b.w, b.c.y, b.c.y + b.h, 1.4, 2.7);
    const t = TITULOS[id];
    lisa(t.p.x, t.p.z, t.n, t.w, t.p.y - t.h / 2, t.p.y + t.h / 2, 0, 1.6);
  }
  k = Math.min(k, ss(0.7, 2, daPista(x, y, z))); // (nenhum sulco da rosca corre junto das calhas do dado: nada se parece com elas)
  lisa(0, -26, [0, 1], 2.6, 21.2, 22.8, 0.6, 2.2); // (a boca da água)
  lisa(-12, -10.5, [1, 0], 9, -1, 6.4, 0, 1.6); // (do portão ao nicho: um pano só, liso)
  lisa(-12, (VAR.z0 + VAR.z1) / 2, [1, 0], VAR.z1 - VAR.z0, 21.4, 25.6, 0.2, 1.6);
  return k;
}
// quanto a parede recua (positivo = para dentro da pedra) no ponto
function recuo(u: number, x: number, y: number, z: number, nx: number, nz: number) {
  const w = y + (PASSO / VOLTA) * u;
  // a rosca: o sulco de cada volta (6 m de alto: duas roscas), com o lábio que sobrou entre um e outro; e os sulcos menores
  const f = w / 6 - Math.floor(w / 6);
  const sulco = Math.pow(Math.sin(Math.PI * f), 0.7);
  const lab = Math.exp(-(((f < 0.5 ? f : f - 1) / 0.07) ** 2));
  const f2 = Math.sin((2 * Math.PI * w) / 1.5 + 1.1) * 0.06 + Math.sin((2 * Math.PI * w) / 2.4) * 0.08;
  const vivo = 0.65 + 0.7 * (0.5 + 0.5 * noise3(x * 0.09, y * 0.13, z * 0.09, 17));
  let D = (1.3 * sulco - 0.35 * lab + f2) * vivo + noise3(x * 0.13, y * 0.1, z * 0.13, 23) * 0.55 - 0.2;
  // a faixa da calha: a parede recua para caber quem anda na beirada
  const c = calhaPerto(x, z);
  if (c.q.solta < 0.5 && !c.fora) {
    const dy = y - (c.y + LABIO);
    const m = ss(-1.6, -0.2, dy) * (1 - ss(2.0, 4.2, dy)) * ss(4.8, 2.8, Math.abs(c.lat));
    D = mix(D, 0.62, m);
  }
  D *= solto(x, y, z, nx, nz);
  D = mix(D, FUNDO_DO_MURO, recuaNoMuro(x, y, z)); // (o muro da boca: abismoMuro.ts)
  // o alto se fecha numa abóbada
  D -= 3.4 * ss(31, 36.4, y) ** 1.6;
  return D;
}
function paredesGeo() {
  const nu = Math.round(VOLTA / 0.8);
  const nv = 49;
  const Y0 = -3.2;
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const cut: { b: Boca; plano: number }[] = (Object.keys(BOCAS) as BocaId[]).filter((k) => k !== 's6').map((k) => ({ b: BOCAS[k], plano: 0 }));
  NICHOS.forEach((_, i) => cut.push({ b: nicho(i), plano: 0 }));
  cut.push({ b: BOCA_DAGUA, plano: 0 }, { b: FRESTA, plano: 0 });
  const vazio = (x: number, y: number, z: number) => naBeira(z, y) || (x < -11.5 && z > VAR.z0 && z < VAR.z1 && y > VAR.y0 && y < VAR.y1);
  // (basta uma quina do quadro cair dentro da boca: a saia da borda polida tapa o recorte)
  const fura = (x: number, y: number, z: number, nx: number, nz: number) =>
    cut.some(({ b }) => {
      if (nx * b.n[0] + nz * b.n[1] < 0.8) return false;
      const ao = Math.abs(b.n[0] ? z - b.c.z : x - b.c.x);
      return y > b.c.y - 0.05 && y < b.c.y + b.h + 0.05 && dentroDaBoca(b, ao, y - b.c.y);
    });
  const toca = (q: Boca, a0: number, a1: number, y0: number, y1: number) => {
    const m = q.n[0] ? q.c.z : q.c.x;
    return Math.max(a0, a1) > m - q.w / 2 && Math.min(a0, a1) < m + q.w / 2 && y1 > q.c.y && y0 < q.c.y + q.h;
  };
  const base: [number, number, number, number, number][] = [];
  for (let j = 0; j <= nv; j++) {
    const y = Y0 + j * 0.8;
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * VOLTA;
      const [x, z, nx, nz] = contorno(u, ss(20, 23.6, y));
      let D = recuo(i === nu ? 0 : u, x, y, z, nx, nz);
      // (debaixo da beira a parede para um palmo antes do piso dela: recuada até ali, aparecia riscada por cima dele)
      const sob = (nz > 0.8 || z < -25.9) && Math.abs(y - AB.BEIRA) < 0.3; // (nas quinas a normal é torta: vale o lugar)
      if (nz > 0.8 && y > 21.8 && y < 24.3) D = Math.min(D, 0.1);
      base.push([x, y, z, nx, nz]);
      pos.push(x - nx * D, sob ? 23.2 : y, z - nz * D);
      // (o fundo dos sulcos mais escuro, o lábio polido mais claro)
      const k = (1.0 - 0.36 * ss(0.3, 1.5, D) + 0.4 * ss(0.1, -0.35, D)) * (1 - Math.max(0.5 * lousa(x, y, z, nx, nz), 0.42 * (1 - ss(0.6, 2, daPista(x, y, z)))));
      cor.push(k, k, k);
      uv.push(u / (VOLTA / 24), (y + (PASSO / VOLTA) * u) / 4); // (as camadas da pedra seguem a rosca)
    }
  }
  const at = (i: number, j: number) => j * (nu + 1) + i;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const [A, C] = [base[a], base[c]];
      const [nx, nz] = [(A[3] + C[3]) / 2, (A[4] + C[4]) / 2];
      if (vazio((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2)) continue;
      if ([a, b, c, d].some((v) => fura(base[v][0], base[v][1], base[v][2], nx, nz)) || fura((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2, nx, nz)) continue;
      // (os vãos menores que um quadro da malha: basta tocar)
      if (cut.some(({ b: q }) => q.w < 1.6 && nx * q.n[0] + nz * q.n[1] > 0.8 && toca(q, q.n[0] ? A[2] : A[0], q.n[0] ? C[2] : C[0], A[1], C[1]))) continue;
      idx.push(a, c, b, a, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a emenda da volta: as normais das duas pontas iguais)
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let j = 0; j <= nv; j++) {
    const v = V(n.getX(at(0, j)) + n.getX(at(nu, j)), n.getY(at(0, j)) + n.getY(at(nu, j)), n.getZ(at(0, j)) + n.getZ(at(nu, j))).normalize();
    n.setXYZ(at(0, j), v.x, v.y, v.z);
    n.setXYZ(at(nu, j), v.x, v.y, v.z);
  }
  return g;
}
// uma malha deitada (o fundo, o teto): `alt` dá a altura
function deitada(x0: number, x1: number, z0: number, z1: number, cell: number, alt: (x: number, z: number) => number, cima: boolean) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.round((x1 - x0) / cell), Math.round((z1 - z0) / cell));
  g.rotateX(cima ? -Math.PI / 2 : Math.PI / 2);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, alt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  return g;
}

// ══ UMA BOCA: a borda polida (um lábio grosso, claro, gasto por dentro), o túnel curto que escurece e o fundo ══
const CLARA = 2.6; // (a borda das calhas do dado: mais clara que qualquer pedra dali, menos que o giz)
const BOCA_DAGUA: Boca = { c: V(0, 21.3, -26), n: [0, 1], w: 2.7, h: 1.5, prof: 2.4, janela: true, aro: 0.4, reto: 0.4 };
function nicho(i: number): Boca {
  const p = NICHOS[i];
  return { c: V(-12, p.y + 0.12, p.z), n: [1, 0], w: 1.3, h: 1.05, prof: 0.9, fundo: 0.06, aro: 0.2, tom: 0.9, reto: 0.35, janela: true };
}
// (o nicho e, na boca dele, a tigela de pedra clara do braseiro: a coluna de ferro das salas, escura, sumia no vão escuro. Os quatro iguais)
const PRATO = 0.44;
function nichoGeo(i: number) {
  const b = nicho(i);
  const prato = new THREE.LatheGeometry([[0.1, -0.44], [0.2, -0.3], [0.42, -0.14], [0.54, 0.06], [0.5, 0.13], [0.3, 0.09], [0.16, 0.05], [0.02, 0.03]].map(([q, y]) => new THREE.Vector2(q, y)), 12);
  pinta(prato, (x, y, z) => (Math.hypot(x, z) < 0.1 && y > 0 ? 1 : y > 0.03 ? 9.5 : 5.5 + y * 8));
  const cp = prato.attributes.color;
  for (let k = 0; k < cp.count; k++) cp.setXYZ(k, cp.getX(k), cp.getY(k), cp.getZ(k) * 0.68); // (o mesmo tom das calhas, menos violeta que a rocha)
  prato.translate(b.c.x + 0.12, b.c.y + PRATO, b.c.z);
  const gs = [bocaGeo(b), prato];
  // (o A fica onde a parede já dobra para o sul: o nicho acompanha)
  for (const g of gs) {
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getZ(k) > -4) p.setX(k, p.getX(k) + 4 - Math.sqrt(Math.max(0, 16 - (Math.min(-0.2, p.getZ(k)) + 4) ** 2)));
  }
  return gs;
}
// A FRESTA por onde o dado sai (o começo de todas as calhas): 50 cm, com o cotovelo no escuro
const FRESTA: Boca = { c: V(-0.12, 16.68, 0), n: [0, -1], w: 0.5, h: 0.62, prof: 0.5, aro: 0.16, tom: 0.45, reto: 0.5, janela: true };
// UMA CALHA DO DADO: o rego escuro contra a parede e, por fora, a borda grossa e clara, que é o que se lê a 30 m. Todas iguais; a ponta partida acaba em dentes
function calhasDoDado() {
  // o corte: (para fora da rocha, para cima no sentido da parede, o tom). Entre +22 e -38 cm do ponto da ficha, e nunca a mais de 36 cm da rocha
  const PF: [number, number, number][] = [[-0.08, 0.03, 0.35], [0.04, -0.09, 0.3], [0.16, -0.11, 0.3], [0.2, 0.12, 1.2], [0.25, 0.22, CLARA], [0.34, 0.19, CLARA * 1.08], [0.36, 0.02, CLARA], [0.33, -0.2, CLARA * 0.9], [0.2, -0.32, 1.5], [-0.08, -0.38, 0.6]];
  const DENTES = [0.1, 0.02, 0.2, 0.34, 0.12, 0.3, 0.05, 0.26, 0.4, 0.16];
  const pos: number[] = [];
  const cor: number[] = [];
  const idx: number[] = [];
  const W = PF.length;
  const caco = (t: (typeof PISTA)[number]) => PARTIDAS.includes(t.b);
  const L0 = (t: (typeof PISTA)[number]) => Math.hypot(t.ub - t.ua, t.q.y - t.p.y);
  // (a partida são dois pedaços: a calha, que acaba em dentes meio metro antes, e o último caco dela, solto e meio caído, ainda preso na parede)
  const PEDACOS = PISTA.flatMap((t) => (caco(t) ? [{ t, a: -0.13, b: L0(t) - 0.42, cai: 0 }, { t, a: L0(t) - 0.3, b: L0(t) + 0.05, cai: 0.12 }] : [{ t, a: t.a === 'L' ? -0.15 : -0.13, b: L0(t) + 0.13, cai: 0 }]));
  const N = (s0: number, s1: number) => Math.max(2, Math.round((s1 - s0) / 0.4));
  for (const { t, a: s0, b: s1, cai } of PEDACOS) {
    const L = L0(t);
    const partida = caco(t);
    // (um palmo a mais em cada ponta: as duas calhas de uma dobra se encaixam)
    const n = N(s0, s1);
    const [cu, cy] = [(t.ub - t.ua) / L, (t.q.y - t.p.y) / L];
    const [hu, hy] = cu >= 0 ? [-cy, cu] : [cy, -cu]; // (o «para cima» do corte: de través na parede)
    const o = pos.length / 3;
    const reto = t.q.clone().sub(t.p);
    const lado = V(-reto.z, 0, reto.x).normalize();
    if (lado.x < 0) lado.negate();
    for (let i = 0; i <= n; i++)
      PF.forEach(([d, h, k], j) => {
        let m = s0 + ((s1 - s0) * i) / n;
        if (partida && i === n) m -= DENTES[j] * (cai ? 0.4 : 1);
        const g = cai * (i / n + 0.3);
        const w = noise3(t.ua + m * 0.9, t.p.y + j * 0.4, d * 3, 83) * 0.02;
        const v = t.solta
          ? t.p.clone().addScaledVector(reto, m / reto.length()).addScaledVector(lado, d - SALIENTE).add(V(0, h, 0))
          : doU(t.ua + cu * m + hu * (h + w), t.p.y + cy * m + hy * (h + w) - g, d);
        pos.push(v.x, v.y, v.z);
        const f = k * (k > 1 ? mix(1.9, 1.15, ss(12, 24, noU(v))) : 1); // (no sul e no canto a luz da queda quase não chega: a pedra clara é mais clara, por igual)
        cor.push(f, f * 0.98, f * 0.86); // (menos violeta que a rocha)
        if (i < n && j < W - 1) {
          const q = o + i * W + j;
          idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W);
        }
      });
    // as duas pontas tapadas: a pedra partida é escura por dentro
    for (const [i, vira] of [[0, false], [n, true]] as const) {
      const c = pos.length / 3;
      const b0 = o + i * W;
      for (let j = 0; j < W; j++) {
        pos.push(...pos.slice((b0 + j) * 3, (b0 + j) * 3 + 3));
        const k = partida && i === n ? 0.3 : CLARA * 0.5;
        cor.push(k, k, k * 0.9);
      }
      for (let j = 1; j < W - 1; j++) idx.push(c, vira ? c + j + 1 : c + j, vira ? c + j : c + j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a face certa, calha por calha: a que anda ao contrário na parede sai virada. A borda olha para fora da rocha)
  const nn = g.attributes.normal as THREE.BufferAttribute;
  const fora = (i: number) => (pos[i * 3] > -8 ? V(0, 0, -1) : pos[i * 3 + 2] < -4 ? V(1, 0, 0) : V(-8 - pos[i * 3], 0, -4 - pos[i * 3 + 2]).normalize());
  let o = 0;
  for (const { a: s0, b: s1 } of PEDACOS) {
    const n = N(s0, s1);
    const [v0, v1] = [o, o + (n + 1) * W + 2 * W];
    const m = o + Math.floor(n / 2) * W + 6;
    if (V(nn.getX(m), nn.getY(m), nn.getZ(m)).dot(fora(m)) < 0) for (let i = 0; i < idx.length; i += 3) if (idx[i] >= v0 && idx[i] < v1) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    o = v1;
  }
  g.setIndex(idx);
  g.computeVertexNormals();
  pinta(g, 1);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}
// o contorno de uma boca: meia largura na altura v (0..h)
function meiaLargura(b: Boca, v: number) {
  const r = b.reto ?? 0;
  const pe = b.h * mix(0.42, 0.72, r); // (até aqui, reta; dali para cima, o arco)
  if (v <= pe) return b.w / 2;
  const t = Math.min(1, (v - pe) / (b.h - pe));
  return (b.w / 2) * Math.pow(Math.max(0, 1 - Math.pow(t, 2 + 1.5 * r)), 1 / (2 + 1.5 * r));
}
const dentroDaBoca = (b: Boca, ao: number, v: number) => ao < meiaLargura(b, Math.max(0, Math.min(b.h, v))) + 0.05;
export function bocaGeo(b: Boca, aberta = false) {
  const escuro = b.fundo ?? (aberta ? 0.8 : 0);
  const N = 9;
  // o desenho, do pé esquerdo ao direito (nas janelas, o peitoril fecha a volta)
  const pts: [number, number, number, number][] = []; // (de lado, altura, e para onde é «fora» da boca)
  const pe = b.h * mix(0.42, 0.72, b.reto ?? 0);
  const meia: [number, number][] = [[b.w / 2, 0], [b.w / 2, pe * 0.5]];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * (Math.PI / 2);
    const e = 2 / (2 + 1.5 * (b.reto ?? 0));
    meia.push([(b.w / 2) * Math.pow(Math.max(0, Math.cos(a)), e), pe + (b.h - pe) * Math.pow(Math.sin(a), e)]);
  }
  for (const [x, y] of meia) pts.push([-x, y, 0, 0]);
  for (const [x, y] of meia.slice(0, -1).reverse()) pts.push([x, y, 0, 0]);
  if (b.janela) for (const f of [0.6, 0, -0.6]) pts.push([(b.w / 2) * f, 0, 0, 0]);
  const M = pts.length;
  const fecha = !!b.janela;
  for (let i = 0; i < M; i++) {
    const a = pts[fecha ? (i + M - 1) % M : Math.max(0, i - 1)];
    const c = pts[fecha ? (i + 1) % M : Math.min(M - 1, i + 1)];
    const [dx, dy] = [c[0] - a[0], c[1] - a[1]];
    const L = Math.hypot(dx, dy) || 1;
    [pts[i][2], pts[i][3]] = [-dy / L, dx / L];
  }
  const aro = b.aro ?? 0.6;
  // os anéis: (para fora do desenho, para dentro do abismo, o tom)
  const t = b.tom ?? 1;
  const an: [number, number, number][] = [[Math.max(1.4, aro + 0.9), -0.75, 0.9], [Math.max(1.25, aro + 0.75), -0.07, 1.0], [aro, 0.05, 1.05], [aro * 0.55, 0.24 * t, 1 + t], [aro * 0.12, 0.14 * t, 1 + 1.2 * t], [0, -0.12, 1.1], [0.02, -Math.min(0.5, b.prof * 0.45), Math.max(0.55, escuro)], [0.04, -b.prof * 0.72, Math.max(0.12, escuro)], [0.02, -b.prof, escuro]];
  const n = V(b.n[0], 0, b.n[1]);
  const lado = V(-n.z, 0, n.x);
  const pos: number[] = [];
  const cor: number[] = [];
  const idx: number[] = [];
  const put = (a: number, y: number, d: number, k: number) => {
    const w = noise3(a * 0.9 + b.c.x, y * 0.9 + b.c.y, d * 0.7 + b.c.z, 61) * 0.07;
    pos.push(b.c.x + lado.x * (a + w) + n.x * (d + w * 0.6), b.c.y + y, b.c.z + lado.z * (a + w) + n.z * (d + w * 0.6));
    cor.push(k, k, k);
  };
  for (const [f, d, k] of an) for (const [x, y, ox, oy] of pts) put(x + ox * f, b.janela ? y + oy * f : Math.max(0, y + oy * f), d, k);
  const seg = fecha ? M : M - 1;
  for (let r = 0; r < an.length - 1; r++)
    for (let i = 0; i < seg; i++) {
      const [a, c] = [r * M + i, r * M + ((i + 1) % M)];
      idx.push(a, c, a + M, c, c + M, a + M);
    }
  if (!fecha) {
    // a soleira: o chão do túnel
    const o = pos.length / 3;
    for (const [, d, k] of an.slice(4)) for (const s of [-1, 1]) put((s * b.w) / 2, 0.01, d, k * 0.9);
    for (let r = 0; r < an.length - 5; r++) idx.push(o + r * 2, o + r * 2 + 1, o + r * 2 + 2, o + r * 2 + 1, o + r * 2 + 3, o + r * 2 + 2);
  }
  if (!fecha) {
    // o avental: tapa o recorte da parede embaixo da soleira
    const o = pos.length / 3;
    const L = b.w / 2 + 1.25;
    for (const [a, y] of [[-L, -0.95], [L, -0.95], [L, 0.02], [-L, 0.02]]) put(a, y, -0.07, 1);
    idx.push(o, o + 2, o + 1, o, o + 3, o + 2);
  }
  if (!aberta) {
    const o = (an.length - 1) * M;
    const c = pos.length / 3;
    put(0, b.h * 0.4, -b.prof, escuro);
    for (let i = 0; i < M; i++) idx.push(c, o + i, o + ((i + 1) % M));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  // (a face certa: o anel de fora olha para o abismo)
  g.computeVertexNormals();
  const nn = g.attributes.normal as THREE.BufferAttribute;
  let s = 0;
  for (let i = M; i < 2 * M; i++) s += nn.getX(i) * n.x + nn.getZ(i) * n.z;
  if (s < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  pinta(g, 1);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}
// a parede da galeria da s12 tem só meio metro: a aba de fora da janela e a da boca do tobogã, que entram 75 cm na rocha, saíam do lado de lá, e a da boca
// ainda atravessava a janela. Aqui elas param dentro da parede, e a da boca, na ombreira da janela
function naParedeFina(k: BocaId, g: THREE.BufferGeometry) {
  if (k !== 's12' && k !== 's13') return g;
  const p = g.attributes.position;
  const lim = BOCAS.s12.c.x + BOCAS.s12.w / 2 + 0.1;
  for (let i = 0; i < p.count; i++) {
    if (k === 's13' && p.getX(i) < lim) p.setX(i, lim);
    if (k === 's13' && p.getX(i) > 9.75) continue; // (dali para o leste não há galeria: a rocha é funda)
    if (p.getZ(i) > 0.44) p.setZ(i, 0.44);
  }
  return g;
}
// uma caixa de pedra lisa, com o tom
export const bloco = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k: number | ((x: number, y: number, z: number) => number), seg = 1.2) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, Math.max(1, Math.round((x1 - x0) / seg)), Math.max(1, Math.round((y1 - y0) / seg)), Math.max(1, Math.round((z1 - z0) / seg)));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return pinta(g, k);
};
// UMA FOLHA de rocha lisa (as paredes, o chão e o teto das salas que dão para o abismo): um plano ondulado, com os furos das bocas (a borda polida
// de cada uma tapa o recorte). A face olha para u × v
export function folhaGeo(o: { o: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3; lu: number; lv: number; cell?: number; amp?: number; seed?: number; k?: number | ((x: number, y: number, z: number) => number); furos?: Boca[] }) {
  const cell = o.cell ?? 0.5;
  const [nu, nv] = [Math.max(1, Math.round(o.lu / cell)), Math.max(1, Math.round(o.lv / cell))];
  const n = o.u.clone().cross(o.v).normalize();
  const pos: number[] = [];
  const idx: number[] = [];
  const P = (i: number, j: number) => o.o.clone().addScaledVector(o.u, (i / nu) * o.lu).addScaledVector(o.v, (j / nv) * o.lv);
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const p = P(i, j);
      let solta = 1;
      for (const b of o.furos ?? []) solta = Math.min(solta, ss(0.4, 1.6, Math.hypot(Math.max(0, Math.abs(b.n[0] ? p.z - b.c.z : p.x - b.c.x) - b.w / 2), Math.max(0, p.y - b.c.y - b.h, b.c.y - p.y))));
      p.addScaledVector(n, (noise3(p.x * 0.33, p.y * 0.33, p.z * 0.33, o.seed ?? 1) - 0.2) * (o.amp ?? 0.3) * solta);
      pos.push(p.x, p.y, p.z);
      if (i < nu && j < nv) {
        const m = P(i + 0.5, j + 0.5);
        if ((o.furos ?? []).some((b) => m.y > b.c.y && m.y < b.c.y + b.h && dentroDaBoca(b, Math.abs(b.n[0] ? m.z - b.c.z : m.x - b.c.x), m.y - b.c.y))) continue;
        const a = j * (nu + 1) + i;
        idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return pinta(g, o.k ?? 1);
}
// junta as pedras de uma sala vizinha numa malha só, no material do abismo (`Abismo.pedra`)
export function juntaPedras(gs: THREE.BufferGeometry[]) {
  const g = mergeGeometries(gs.map((x) => {
    for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) x.deleteAttribute(k);
    return x;
  }))!;
  gs.forEach((x) => x.dispose());
  return g;
}
// A VARANDA 5→6: uma galeria gasta dentro da parede oeste (36,95 a 39,45 da planta), aberta para o abismo por quatro vãos entre três pilares naturais
function varandaGeo() {
  const [x0, x1] = [-15.05, -11.95];
  const [z0, z1] = [VAR.z0, VAR.z1];
  const V0 = AB.VARANDA;
  const T1 = V0 + 2.75;
  const luz = (x: number) => mix(0.45, 1.05, ss(-15, -12.2, x)); // (mais escura no fundo)
  const gs = [
    bloco(x0 - 0.2, x1, V0 - 0.5, V0, z0 - 0.4, z1 + 0.4, (x) => luz(x), 1),
    bloco(x0 - 0.2, x1 + 0.1, T1, T1 + 0.5, z0 - 0.4, z1 + 0.4, (x) => luz(x) * 0.6, 1),
    // (a parede do fundo, com os vãos das duas portas)
    ...[[z0 - 0.4, -17], [-15, -6], [-4, z1 + 0.4]].map(([a, b]) => bloco(x0 - 0.5, x0, V0, V0 + 2.44, a, b, 0.62, 1)),
    bloco(x0 - 0.5, x0, V0 + 2.44, T1, z0 - 0.4, z1 + 0.4, 0.62, 1),
    bloco(x0, x1, V0, T1, z0 - 0.5, z0, 0.4),
    bloco(x0, x1, V0, T1, z1, z1 + 0.5, 0.4),
  ];
  // o peitoril gasto (40 cm: quem passa vê o abismo inteiro) e os pilares: mais finos no meio, onde o que passava os poliu
  const lombo = (x: number, y: number, z: number, L: number, r: number, k: number) => {
    const g = new THREE.CapsuleGeometry(r, L, 3, 8);
    g.rotateX(Math.PI / 2);
    g.scale(0.7, 1, 1);
    g.translate(x, y, z);
    return pinta(g, k);
  };
  gs.push(lombo(-11.98, V0 + 0.1, (z0 + z1) / 2, z1 - z0 + 0.6, 0.42, 1.45), lombo(-11.98, T1 + 0.12, (z0 + z1) / 2, z1 - z0 + 0.6, 0.36, 1.25));
  for (const z of [-6.4, -10.3, -13.8]) {
    const pf = [0.62, 0.44, 0.33, 0.29, 0.33, 0.46, 0.66].map((r, i) => new THREE.Vector2(r, (i / 6) * (T1 - V0 + 0.1)));
    const g = new THREE.LatheGeometry(pf, 9);
    g.translate(-12.25 + noise3(z, 0, 0) * 0.1, V0 - 0.02, z);
    gs.push(pinta(g, (_x, y) => 1.05 + 0.4 * (1 - Math.abs(y - V0 - 1.35) / 1.35)));
  }
  // a porta de cá (a que vem da s5): igual à da s6, na outra ponta
  gs.push(bocaGeo({ ...BOCAS.s6, c: V(x0 + 0.01, V0, -16) }, true));
  return gs;
}
// O PORTÃO DO CAPÍTULO 6: dentro da boca, uma grade de pedra que a rocha foi engolindo; a água passa entre as barras
function gradeGeo() {
  const b = BOCAS.portao6;
  const gs: THREE.BufferGeometry[] = [];
  for (let i = -2; i <= 2; i++) {
    const z = b.c.z + i * 0.68;
    const h = b.c.y + (meiaLargura(b, b.h * (1 - 0.07 * i * i)) > 0 ? b.h : b.h - 0.3) + 0.1;
    gs.push(bloco(-12.95, -12.67, b.c.y - 0.6, h, z - 0.13, z + 0.13, 0.3, 3));
  }
  for (const y of [1.6, 3.4]) gs.push(bloco(-13.0, -12.62, y, y + 0.24, b.c.z - 1.95, b.c.z + 1.95, 0.35, 3));
  return gs;
}

// A FLOR DO LAGO (uma folha só, em cima da água da `superficie`): a espuma onde a queda bate, os anéis que saem dela e se partem, o escuro da água funda longe dela
// e, com um braseiro aceso, o risco quente dele, em pé na água, virado para quem olha. Conta no shader: vale igual da beira, da varanda e da janela da s12
function florDoLago(kit: Kit, pe: { x: number; z: number }, luzes: Emitter[]) {
  const uF = { value: luzes.map(() => new THREE.Vector4()) };
  const uT = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uF, uT, uL: U.uLamp, uDentro: U.uDentro, uDim: fxDim, uPe: { value: new THREE.Vector2(pe.x, pe.z) }, uO: { value: new THREE.Vector3() } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
    vertexShader: 'attribute float fundura; varying float vF; varying vec3 vW; uniform vec3 uO; varying vec3 vE; void main(){ vF = fundura; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz - uO; vE = cameraPosition - uO; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform vec4 uF[${luzes.length}]; uniform vec4 uL[${NL}]; uniform float uDentro; uniform float uT; uniform float uDim; uniform vec2 uPe; varying vec3 vW; varying vec3 vE; varying float vF;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
      void main(){
        vec2 q = vW.xz - uPe;
        float r = length(q);
        vec2 d = q / max(r, 0.01);
        float dist = length(vW - vE);
        // o fundo: escurece longe da queda, em manchas compridas
        float esc = smoothstep(2.2, 8.0, r) * (0.5 + 0.38 * n(vW.xz * vec2(0.22, 0.55) + vec2(uT * 0.05, 0.0))) * (0.15 + 0.85 * smoothstep(0.0, 0.45, vF));
        float margem = 1.0 - smoothstep(0.03, 0.13, abs(vF - 0.09 - 0.05 * sin(uT * 0.7 + n(vW.xz * 0.6) * 6.0)));
        margem *= smoothstep(0.3, 0.6, n(vW.xz * 1.9 + uT * 0.06));
        // a espuma: cheia no pé, depois em renda, sempre andando para fora
        float w = n(q * 1.5 - d * uT * 0.75) * 0.62 + n(q * 3.3 - d * uT * 1.1) * 0.38;
        float esp = smoothstep(0.5, 0.62, w + 0.62 - r / 4.6) * (1.0 - smoothstep(3.6, 5.6, r));
        // os anéis: tortos, cada vez mais fracos e mais partidos
        float a = r + (n(q * 0.7) - 0.5) * 1.1;
        float o = sin(a * 3.1 - uT * 2.1);
        float parte = smoothstep(0.42, 0.6, n(q * 0.9 + 7.0) + 0.24 - r * 0.018);
        float some = exp(-r / 6.5) * smoothstep(1.6, 3.0, r);
        float claro = smoothstep(0.72, 0.95, o) * parte * some;
        float fundo = smoothstep(0.35, 0.95, -o) * some * 0.75;
        vec3 cor = vec3(0.013, 0.01, 0.03); // (cor linear)
        float alfa = clamp(esc + fundo, 0.0, 0.86);
        float luz = clamp(esp * 0.92 + claro * 0.95 + margem * 0.5, 0.0, 1.0);
        // (perto de um braseiro aceso, a crista dos anéis é quente)
        float brasa = 0.0;
        for (int i = 0; i < ${luzes.length}; i++) if (uF[i].w > 0.5) brasa += exp(-length(uF[i].xz - vW.xz) / 6.5) * min(1.0, uF[i].w / 20.0);
        brasa = clamp(brasa * 1.35, 0.0, 1.0);
        cor = mix(cor, mix(vec3(0.5, 0.47, 0.66), vec3(0.8, 0.36, 0.12), brasa), luz);
        cor += vec3(0.2, 0.075, 0.02) * brasa * brasa * (0.5 + 0.5 * n(vW.xz * vec2(0.9, 2.2) + uT * 0.2)) * (1.0 - luz);
        alfa = mix(alfa, 0.9, luz);
        // o fogo na água
        vec3 v = normalize(vW - vE);
        float quente = 0.0;
        for (int i = 0; i < ${luzes.length}; i++) {
          if (uF[i].w < 0.5) continue;
          vec3 f = uF[i].xyz - vW;
          float lat = 1.0 - dot(normalize(f.xz), normalize(v.xz));
          float ver = f.y / length(f.xz) + v.y / length(v.xz);
          quente += exp(-lat * 420.0) * exp(-ver * ver * 2.5) * min(1.0, uF[i].w / 20.0);
        }
        // (na s13, também as lamparinas da margem)
        if (uDentro > 0.0) for (int i = 0; i < ${NL}; i++) {
          if (uL[i].w <= 0.0) continue;
          vec3 f = uL[i].xyz - vW;
          float lat = 1.0 - dot(normalize(f.xz), normalize(v.xz));
          float ver = f.y / length(f.xz) + v.y / length(v.xz);
          quente += exp(-lat * 900.0) * exp(-ver * ver * 7.0) * min(1.0, uL[i].w);
        }
        quente *= 0.45 + 0.55 * smoothstep(-0.2, 0.5, sin(vW.z * 7.0 + vW.x * 2.0 + uT * 1.7 + 2.0 * n(vW.xz * 1.3)));
        quente = min(1.0, quente);
        cor = mix(cor, vec3(0.86, 0.36, 0.1), quente);
        alfa = max(alfa, quente * 0.85);
        gl_FragColor = vec4(cor * uDim, alfa * (1.0 - smoothstep(30.0, 39.0, dist)));
        #include <colorspace_fragment>
      }`,
  });
  // (com a fundura de cada ponto: a margem fica rasa e clara, com uma renda que vai e vem)
  const g = new THREE.PlaneGeometry(25, 27, 36, 39).rotateX(-Math.PI / 2).translate(0, AB.AGUA + 0.02, -13);
  const p = g.attributes.position;
  g.setAttribute('fundura', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => Math.max(-0.5, Math.min(1.5, AB.AGUA - fundoY(p.getX(i), p.getZ(i))))), 1));
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 2;
  m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  kit.group.add(m);
  return (t: number) => {
    uT.value = t % 3600;
    mat.uniforms.uO.value.setFromMatrixPosition(kit.group.matrixWorld);
    luzes.forEach((e, i) => uF.value[i].set(e.pos.x, e.pos.y, e.pos.z, e.intensity));
  };
}

// ══ O MATERIAL: a rocha polida do capítulo com a luz do lugar (a queda, o lago, a rede da água, e os braseiros que o motor não está iluminando) ══
interface LuzDoAbismo {
  uFrio: { value: THREE.Color };
  uFogo: { value: THREE.Vector4[] }; // (x, y, z, força do clarão)
  uFogoR: { value: number };
  uFogoC: { value: THREE.Color };
  uT: { value: number };
  uDimA: { value: number };
  uDentro: { value: number }; // 1 = o jogador está no abismo (s13): a pedra de perto, a calha molhada, as lamparinas. 0 = visto das outras salas, como sempre foi
  uLamp: { value: THREE.Vector4[] }; // as lamparinas mais perto dele (x, y, z, força)
}
export const NL = 5; // (as lamparinas que a pedra sente de uma vez)
const CLARAO = 8; // (o clarão, em vezes a luz do braseiro)
const QUEDA0 = V(0, -0.3, -21.4); // o pé da queda
const QUEDA1 = V(0, 21, -25.4);
// a textura das camadas (pedra5.ts) e o relevo dela
const CAMADAS = `
        // (cada volta de 4 m da textura anda para o lado: a repetição não se vê; a emenda cai na junta de dois estratos)
        float altA; vec2 uvA = vMapUv + vec2(hA(vec2(floor(vMapUv.y), 3.0)), 0.0);
        { vec4 tA = textureGrad(map, uvA, dFdx(vMapUv), dFdy(vMapUv)); altA = tA.a; diffuseColor.rgb *= tA.rgb; }`;
const RELEVO = `
          // o RELEVO das camadas (a altura está no alfa da textura)
          {
            vec2 dx = dFdx(vMapUv), dy = dFdy(vMapUv);
            float hx = textureGrad(map, uvA + dx, dx, dy).a - altA, hy = textureGrad(map, uvA + dy, dx, dy).a - altA;
            vec3 sx = dFdx(vAb), sy = dFdy(vAb);
            vec3 r1 = cross(sy, nA), r2 = cross(nA, sx);
            float det = dot(sx, r1);
            nA = normalize(abs(det) * nA - sign(det) * (hx * r1 + hy * r2) * 0.16);
          }`;
const DE_PERTO = `
            // A PEDRA DE PERTO: o grão fino
            float finoA = clamp(texture2D(map, vMapUv * vec2(5.0, 3.0) + 0.37).g / 0.125, 0.45, 1.7);
            diffuseColor.rgb *= mix(1.0, finoA, 0.35 * pertoA);`;
const CALHA_MOLHADA = `
            // A CALHA MOLHADA: a película que corre para baixo quebra o reflexo dos fogos, das lamparinas e da queda; e o fio d'água nos dois sulcos
            float uA = (vMapUv.x - 0.5) * 4.0; float sA = vMapUv.y * 4.0;
            float n1 = ruA(vec2(uA * 6.0, sA * 0.7 - uT * 3.2));
            float n2 = ruA(vec2(uA * 13.0 + 3.0, sA * 1.9 - uT * 5.6));
            float filme = smoothstep(0.38, 0.72, n1 * 0.6 + n2 * 0.4);
            vec3 Rm = reflect(-olho, normalize(nA + vec3(n1 - 0.5, 0.0, n2 - 0.5) * 0.09));
            float lh = max(length(Rm.xz), 0.05);
            vec3 mo = vec3(0.0);
            for (int i = 0; i < ${4 + NL}; i++) {
              vec4 f7 = i < 4 ? uFogo[i] : uLamp[i - 4];
              if (f7.w <= 0.0) continue;
              vec3 F = f7.xyz - vAb;
              float fh = max(length(F.xz), 0.05);
              float la = 1.0 - dot(F.xz / fh, Rm.xz / lh);
              float ve = F.y / fh - Rm.y / lh;
              mo += vec3(0.95, 0.5, 0.18) * exp(-la * (i < 4 ? 260.0 : 130.0) - ve * ve * (i < 4 ? 2.2 : 1.6)) * (i < 4 ? min(0.8, f7.w * 0.008) : min(1.0, f7.w) * (1.0 - smoothstep(5.0, 11.0, fh)));
            }
            float ras = pow(1.0 - max(dot(nA, olho), 0.0), 3.0);
            // (os riscos compridos do polimento partem o reflexo em fios)
            mo *= (0.12 + 0.95 * filme) * smoothstep(0.3, 0.62, ruA(vec2(uA * 24.0, sA * 0.5)));
            mo += uFrio * (ras * (0.05 + 0.5 * filme) + 0.10 * filme * smoothstep(0.55, 0.9, n2)) * (0.35 + 0.65 * exp(-dot(vAb.xz - vec2(0.0, -23.0), vAb.xz - vec2(0.0, -23.0)) * 0.02));
            float sulA = 1.0 - smoothstep(0.02, 0.05, abs(abs(uA) - 0.4));
            mo += uFrio * sulA * smoothstep(0.55, 0.95, ruA(vec2(sA * 1.3 - uT * 7.0, floor(uA) * 5.0))) * 0.75;
            totalEmissiveRadiance += mo * uDimA * uDentro;`;
const ESCORRE = `
            // a parede que escorre, atrás da queda
            float molA = exp(-vAb.x * vAb.x * 0.05) * smoothstep(-19.0, -23.0, vAb.z) * (1.0 - smoothstep(0.5, 0.85, abs(nA.y)));
            totalEmissiveRadiance += uFrio * uDimA * molA * pertoA * 0.32 * smoothstep(0.62, 0.92, ruA(vec2(vAb.x * 7.0, vAb.y * 0.7 + uT * 2.2)));`;
function rochaDoAbismo(tex: THREE.Texture, U: LuzDoAbismo, brilho: number, o: { spec?: number; forca?: number; cinza?: number; camadas?: boolean } = {}) {
  const { q, reduce } = aguaQual();
  const polida = q !== 'baixa';
  // (qualidade baixa: a pedra sem brilho, e sem a rede da água)
  const m = polida
    ? new THREE.MeshPhongMaterial({ map: tex, shininess: brilho, specular: o.spec ?? 0x4a4260, vertexColors: true })
    : new THREE.MeshLambertMaterial({ map: tex, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAb; varying vec3 vAbN; varying vec3 vAbE;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAb = transformed; vAbN = objectNormal; vAbE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        #define POLIDA ${polida ? 1 : 0}
        varying vec3 vAb; varying vec3 vAbN; varying vec3 vAbE;
        uniform vec3 uFrio; uniform vec4 uFogo[4]; uniform float uFogoR; uniform vec3 uFogoC; uniform float uT; uniform float uDimA; uniform float uDentro; uniform vec4 uLamp[${NL}];
        // A LUZ DO FOGO CAI EM DEGRAUS: cada um com metade da luz do de dentro. A quina deles segue a pedra (o relevo e o tom dela), não um círculo
        float degrau(float i, float j){ float l = log2(max(i, 1e-5)) + j; float f = floor(l); return exp2(f + smoothstep(0.4, 0.6, l - f) - j); }
        vec3 fogoD = vec3(0.0);
        float hA(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float ruA(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hA(i), hA(i + vec2(1.0, 0.0)), f.x), mix(hA(i + vec2(0.0, 1.0)), hA(i + 1.0), f.x), f.y); }
        float redeAb(vec2 p, float t){
          vec2 i = p; float c = 0.0;
          for (int n = 1; n < 4; n++) {
            float tt = t * (1.0 - 1.6 / float(n + 1));
            i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
            c += 1.0 / length(vec2(p.x / (sin(i.x + tt) * 90.0), p.y / (cos(i.y + tt) * 90.0)));
          }
          return c / 3.0;
        }`,
      )
      .replace(
        '#include <map_fragment>',
        o.camadas ? CAMADAS : '#include <map_fragment>',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          // (a luz de verdade dos braseiros e a conta deste shader são a mesma luz: somam-se antes de virar degraus)
          float cD = max(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)), 0.004);
          reflectedLight.directDiffuse += fogoD;
          float lF = dot(reflectedLight.directDiffuse, vec3(0.3, 0.55, 0.15)) / cD;
          reflectedLight.directDiffuse *= degrau(lF, 0.3 * (ruA(vAb.zy * 2.3 + vAb.x * 2.1) - 0.5) + 0.25 * (ruA(vAb.zy * 7.0 + vAb.x * 6.0) - 0.5)) / max(lF, 1e-5);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        ${o.cinza ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))) * vec3(0.98, 0.94, 1.22), 0.8) * 1.2;` : ''}
        {
          vec3 nA = normalize(vAbN);
          ${o.camadas && polida ? RELEVO : ''}
          vec3 olho = normalize(vAbE - vAb);
          float pertoA = 0.0;
          if (uDentro > 0.0) {
            pertoA = uDentro * (1.0 - smoothstep(6.0, 20.0, length(vAbE - vAb)));
            ${o.cinza ? '' : DE_PERTO}
          }
          // A QUEDA: uma linha de luz fria em pé
          const vec3 qa = vec3(${QUEDA0.toArray().map((v) => v.toFixed(2)).join(',')});
          const vec3 qd = vec3(${QUEDA1.clone().sub(QUEDA0).toArray().map((v) => v.toFixed(2)).join(',')});
          vec3 L = qa + qd * clamp(dot(vAb - qa, qd) / dot(qd, qd), 0.0, 1.0) - vAb;
          float d2 = dot(L, L);
          float frio = max(dot(nA, L) / sqrt(d2) * 0.88 + 0.12, 0.0) / (1.0 + d2 * 0.009);
          // O LAGO devolve um resto, de baixo para cima
          float baixo = max(0.0, vAb.y + 1.0);
          float lago = (0.62 - 0.38 * nA.y) * exp(-baixo / 9.0);
          float r = 0.0;
          #if POLIDA
          if (vAb.y < 9.0 && vAb.y > -0.4) r = min(1.6, pow(redeAb(mod((abs(nA.x) > abs(nA.z) ? vAb.zy : vAb.xy) * vec2(0.8, 0.55), 6.2832) - 25.0, uT * 0.45), 1.3)) * exp(-baixo / 3.4) * (1.0 - abs(nA.y));
          #endif
          vec3 luzA = uFrio * (frio * 2.3 + lago * 1.0 + r * 0.55) * ${(o.cinza ?? 1).toFixed(2)};
          vec3 fogoA = vec3(0.0);
          // O CLARÃO DOS BRASEIROS: macio perto (ali quem manda é a luz de verdade), comprido longe
          for (int i = 0; i < 4; i++) {
            if (uFogo[i].w <= 0.0) continue;
            vec3 F = uFogo[i].xyz - vAb;
            float dd = max(length(F), 0.01);
            float jan = clamp(1.0 - pow(dd / uFogoR, 4.0), 0.0, 1.0);
            fogoA += uFogoC * uFogo[i].w * (max(dot(nA, F / dd), 0.0) * 0.85 + 0.15) * jan * jan / (dd * dd + 5.0) * RECIPROCAL_PI;
          }
          if (uDentro > 0.0) for (int i = 0; i < ${NL}; i++) {
            vec3 F = uLamp[i].xyz - vAb;
            float dd = max(length(F), 0.01);
            fogoA += uFogoC * uLamp[i].w * (max(dot(nA, F / dd), 0.0) * 0.6 + 0.4) * (1.0 - smoothstep(2.0, 5.5, dd)) / (0.7 + dd * dd);
          }
          // (o fogo na pedra violeta caía no rosa da paleta, que é cor dela: a pedra acesa perde o violeta)
          float cinza = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
          fogoD = mix(diffuseColor.rgb, vec3(cinza) * vec3(1.0, 0.98, 0.8), 0.8) * fogoA * uDimA;
          totalEmissiveRadiance += diffuseColor.rgb * luzA * uDimA;
          // A MARCA DA ÁGUA: a linha clara que o lago deixou na pedra em volta (de cima, é ela que desenha o lago)
          totalEmissiveRadiance += diffuseColor.rgb * uFrio * uDimA * 1.8 * smoothstep(0.24, 0.08, abs(vAb.y + 0.32 + 0.05 * sin(vAb.x * 1.9 + vAb.z * 1.3)));
          #if POLIDA
          // o BRILHO COMPRIDO da queda na pedra lisa: o ponto da linha que o olho veria espelhado
          vec3 R = reflect(-olho, nA);
          vec3 w0 = vAb - qa;
          float b = dot(R, qd); float dq = dot(qd, qd); float e = dot(R, w0); float f = dot(qd, w0);
          float den = dq - b * b;
          vec3 Ls = qa + qd * clamp((f - b * e) / max(den, 0.01), 0.0, 1.0) - vAb;
          float sp = pow(max(dot(R, normalize(Ls)), 0.0), 42.0) * (1.0 - step(21.5, vAb.y) * step(0.6, nA.y)); // (o chão da beira fica acima da queda: não a espelha)
          totalEmissiveRadiance += uFrio * diffuseColor.rgb * sp * ${(o.forca ?? 1).toFixed(2)} * 2.2 / (1.0 + dot(Ls, Ls) * 0.006) * uDimA;
          if (uDentro > 0.0) {
            ${o.cinza ? CALHA_MOLHADA : ESCORRE}
          }
          #endif
        }`,
      )
      // (a pedra acesa de perto passava do laranja para o rosa e o vermelho, que na paleta são só DELA: o quente fica entre a terracota e o ouro)
      .replace('#include <opaque_fragment>', `{
        float q = smoothstep(1.08, 1.4, outgoingLight.r / max(outgoingLight.b, 0.001));
        outgoingLight.g = max(outgoingLight.g, outgoingLight.r * 0.47 * q);
        outgoingLight.b = mix(outgoingLight.b, min(outgoingLight.b, outgoingLight.g * 0.55), q);
        // (o fogo na pedra clara das calhas e das bacias passava do ouro e virava uma mancha branca e amarela: ali ele chega ao ouro e para)
        {
          float lQ = max(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.0001);
          outgoingLight *= mix(1.0, 0.40 * (1.0 - exp(-lQ / 0.40)) / lQ, q);
        }
        // (quem está dentro chega a um metro dos braseiros e das calhas claras: a pedra para no ouro, ou no lavanda, em vez de estourar; e o quase preto, que
        // no quente caía no vermelho DELE, volta ao violeta)
        if (uDentro > 0.0) {
          float lD = max(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.0001);
          float teto = mix(0.23, 0.42, q);
          outgoingLight *= teto * (1.0 - exp(-lD / teto)) / lD;
          outgoingLight = mix(outgoingLight, lD * vec3(0.94, 0.88, 1.72), 0.92 * (1.0 - smoothstep(0.025, 0.085, lD)));
        }
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `abismo|${polida ? 1 : 0}|${reduce ? 1 : 0}|${o.forca ?? 1}|${o.cinza ?? 0}|${o.camadas ? 1 : 0}`;
  return m;
}

export interface AbismoOpts {
  abertas?: BocaId[]; // as bocas que a sala continua por trás (sem o fundo escuro): o corredor ou a janela de verdade é dela
  tampas?: BocaId[]; // as que são passagem de verdade: o fundo escuro delas é uma peça à parte (`tampas`), que a sala esconde quando se está nela
  semEspelho?: boolean; // (o orçamento é UM espelho por vez: quem olha de longe não precisa do de verdade)
}
export interface Abismo {
  braseiros: Brazier[]; // os quatro, na ordem da descida
  acende(i: number, on: boolean, quieto?: boolean): void;
  // o chão do abismo para quem anda com os pés em `pes`: a calha (o fundo dela e a beirada), a margem, a laje rasa; null = não se pisa
  chao(x: number, z: number, pes: number): number | null;
  molhado(x: number, z: number, pes: number): boolean; // os pés estão na água rasa?
  anel(x: number, z: number): void; // o pé que abre o anel no lago
  update(dt: number, t: number): void;
  dispose(): void;
  pedra: THREE.Material; // a rocha do abismo com a luz dele: para as paredes da sala que dá para cá (nas coordenadas do abismo)
  tampas: Partial<Record<BocaId, THREE.Mesh>>;
  partes: { rocha: THREE.Mesh; calha: THREE.Mesh; lago: THREE.Mesh };
}

// A LUZ DO ABISMO É UMA SÓ, e a rocha dele também: a sala da beira (s4), que é outra sala do mundo, usa a mesma pedra com os mesmos fogos. Quem a move é o
// `update` do abismo (a sala dele roda enquanto se olha para lá)
const U: LuzDoAbismo = {
  uFrio: { value: new THREE.Color(0xa8a4c4) },
  uFogo: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) },
  uFogoR: { value: 13 }, // (o fogo aquece o lugar dele: comprido, o abismo inteiro ficava manchado de laranja sem dono)
  uFogoC: { value: new THREE.Color(0xff8a2a) },
  uT: fxClock,
  uDimA: fxDim,
  uDentro: { value: 0 },
  uLamp: { value: Array.from({ length: NL }, () => new THREE.Vector4()) },
};
// (a s13 diz: o jogador está aqui, e as lamparinas acesas mais perto dele)
export function luzDeDentro(on: boolean, lamps: readonly THREE.Vector4[] = []) {
  U.uDentro.value = on ? 1 : 0;
  U.uLamp.value.forEach((v, i) => (on && lamps[i] ? v.copy(lamps[i]) : v.set(0, 0, 0, 0)));
}
const PEDRAS = new Map<string, THREE.Material>(); // (por qualidade: ela muda o shader)
// a rocha do abismo, para as paredes de outra sala que dão para ele: a GEOMETRIA nas coordenadas do abismo (com `pinta`), e a malha é que se desloca
export function pedraDoAbismo() {
  const k = aguaQual().q;
  let m = PEDRAS.get(k);
  if (!m) PEDRAS.set(k, (m = rochaDoAbismo(pedraEmCamadas([108, 101, 129]), U, 48, { camadas: true })));
  return m;
}

// (a borda da boca d'água passava por cima do chão da beira: um remendo liso no meio dele)
function sobOPiso(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getZ(i) < -26) p.setY(i, Math.min(p.getY(i), AB.BEIRA - 0.25));
  return g;
}

export function makeAbismo(kit: Kit, ctx: Ctx, o: AbismoOpts = {}): Abismo {
  U.uFogo.value.forEach((f) => f.set(0, 0, 0, 0));
  const texC = slideTexture(53);
  const ROCHA = pedraDoAbismo();
  const CALHA = rochaDoAbismo(texC, U, 90, { spec: 0x6a6678, forca: 1.6, cinza: 1.7 }); // (o polido é claro e quase cinza: no violeta cheio o brilho dele caía no roxo da paleta, que é só DELA)

  // ── a rocha inteira num desenho só ──
  const cal = calhaGeo();
  const abertas = new Set(o.abertas ?? []);
  // (a mesma boca, partida em duas: a borda fica na rocha, o fundo escuro vira uma peça. Os mesmos pontos: de fora, nada muda)
  const tampas: Partial<Record<BocaId, THREE.Mesh>> = {};
  const semTampa = (k: BocaId, g: THREE.BufferGeometry) => {
    if (!o.tampas?.includes(k)) return g;
    const n = bocaGeo(BOCAS[k], true).index!.count;
    const todos = Array.from(g.index!.array);
    const t = g.clone();
    t.setIndex(todos.slice(n));
    g.setIndex(todos.slice(0, n));
    const m = new THREE.Mesh(t, ROCHA);
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.receiveShadow = true;
    kit.group.add((tampas[k] = m));
    return g;
  };
  const pedras: THREE.BufferGeometry[] = [
    paredesGeo(),
    pinta(deitada(-12.6, 12.6, -26.6, 0.6, 0.7, fundoY, true), (_x, y) => mix(0.45, 1.6, ss(-1.0, -0.1, y))),
    pinta(deitada(-12.5, 12.5, -26.5, 0.5, 1.6, (x, z) => 34.6 + 1.5 * (1 - (x / 12.5) ** 2) * (1 - ((z + 13) / 13.5) ** 2) + noise3(x * 0.2, 1, z * 0.2, 29) * 0.5, false), 0.7),
    cal.fora,
    ...degrausGeo(),
    ...arcosGeo(),
    beiralGeo(),
    muroGeo(),
    ...(Object.keys(BOCAS) as BocaId[]).map((k) => semTampa(k, naParedeFina(k, bocaGeo(BOCAS[k], abertas.has(k))))),
    // (a soleira das bocas do alto: uma pedra saltada fecha os pés da borda, que se veem de baixo)
    ...(Object.keys(BOCAS) as BocaId[]).filter((k) => BOCAS[k].c.y > 0.5 && !BOCAS[k].janela).map((k) => {
      const b = BOCAS[k];
      const [L, d0, d1] = [b.w / 2 + 0.42, -0.4, 0.27];
      const [a0, a1] = b.n[0] ? [b.c.x + b.n[0] * d0, b.c.x + b.n[0] * d1] : [b.c.z + b.n[1] * d0, b.c.z + b.n[1] * d1];
      const [lo, hi] = [Math.min(a0, a1), Math.max(a0, a1)];
      return b.n[0] ? bloco(lo, hi, b.c.y - 0.34, b.c.y - 0.005, b.c.z - L, b.c.z + L, 1.7, 0.9) : bloco(b.c.x - L, b.c.x + L, b.c.y - 0.34, b.c.y - 0.005, lo, hi, 1.7, 0.9);
    }),
    ...NICHOS.flatMap((_, i) => nichoGeo(i)),
    bocaGeo(FRESTA),
    calhasDoDado(),
    sobOPiso(bocaGeo(BOCA_DAGUA)),
    ...varandaGeo(),
    ...gradeGeo(),
  ];
  // o LÁBIO DA BEIRA: a borda do chão da s4 não tem mureta, tem uma quina redonda de tanto uso (uma mureta de 90 cm esconderia o lago inteiro)
  {
    const pf: [number, number, number][] = [[-26.75, 23.97, 1.15], [-26.4, 23.99, 1.3], [-26.18, 23.93, 1.6], [-26.0, 23.74, 1.55], [-25.88, 23.45, 1.25], [-25.86, 23.0, 1.0], [-26.15, 22.6, 0.8]];
    const N = 26;
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const x = -12.3 + (24.6 * i) / N;
      const w = noise3(x * 0.35, 0, 4, 71) * 0.1;
      pf.forEach(([z, y, k], j) => {
        pos.push(x, y - (j > 1 ? Math.abs(w) * 0.6 : 0), z + (j > 1 ? w : 0));
        cor.push(k, k, k);
        if (i < N && j < pf.length - 1) {
          const a = i * pf.length + j;
          idx.push(a, a + 1, a + pf.length, a + 1, a + pf.length + 1, a + pf.length);
        }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    pinta(g, 1);
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    pedras.push(g);
  }
  // A PEDRA QUE DESCEU E PAROU (a do quadro de estilo): redonda, na margem, um pouco adiante da ponta da calha
  const BOLA = { x: 3.9, z: -8.9, r: 0.55 };
  pedras.push(pinta(new THREE.SphereGeometry(BOLA.r, 16, 11).translate(BOLA.x, fundoY(BOLA.x, BOLA.z) + BOLA.r - 0.04, BOLA.z), 1.3));
  const rocha = new THREE.Mesh(juntaPedras(pedras), ROCHA);
  const calha = new THREE.Mesh(cal.dentro, CALHA);
  const lisa = lajeDoMuro();
  const laje = new THREE.Mesh(lisa.g, rochaDoAbismo(lisa.tex, U, 30));
  for (const m of [rocha, calha, laje]) {
    // (fora de `kit.surfaces`: a mira do dado testaria 25 mil triângulos a cada quadro. A sala que precisar mirar aqui põe uma superfície simples dela)
    m.userData.noShadow = m.userData.noPlan = m.userData.noCollide = true;
    m.receiveShadow = true;
    kit.group.add(m);
  }

  // ── a água: a queda sai da pedra debaixo da beira e passa POR FORA da calha (quem desce passa por trás dela) ──
  const cores = { dark: 0x201b36, mid: 0x6c6290, foamColor: 0xd2cee6 };
  const queda = cachoeira(kit, { x: 0, y: 21.75, z: -25.95, nx: 0, nz: 1, w: 2.1, wBot: 2.6, yBot: AB.AGUA, v0: 2.25, maxOut: 4.9, seed: 5, jorros: 3, parede: false, crista: 1.2, ...cores });
  const pe = queda.pe;
  const sonda = new Sonda({ at: V(1, 4.5, -12), box: [-12, AB.AGUA, -26, 12, 35, 0], perto: 40, k: 1.15 });
  const nBraz = NICHOS.map((_, i) => nicho(i).c);
  const braseiros: Brazier[] = [];
  const luzes: Emitter[] = [];
  const brasas: THREE.MeshLambertMaterial[] = [];
  const BRASA = new THREE.Color();
  nBraz.forEach((c) => {
    const antes = kit.group.children.length;
    const b = makeBrazier(kit, ctx, c.x + 0.12, c.z, false, 0.6, c.y, 1.2, 0.6);
    const e = kit.emitters[kit.emitters.length - 1];
    e.pos.set(c.x + 0.75, c.y + 1.05, c.z); // (a luz na boca do nicho: a chama não fica presa atrás da borda dele)
    e.range = 10;
    e.shadow = false; // (a rocha não faz sombra: um mapa de 12 m aqui só gastaria)
    braseiros.push(b);
    for (const m of kit.group.children.slice(antes)) if (m instanceof THREE.Group) m.visible = false; // (a tigela é a de pedra, em `nichoGeo`)
    // (as brasas apagadas têm um resto de vermelho próprio: a 25 m, no violeta, ele caía no vermelho e no rosa DELA na paleta. Frias, não brilham)
    const brasa = kit.group.children.slice(antes).find((m) => m instanceof THREE.Mesh && m.geometry instanceof THREE.DodecahedronGeometry) as THREE.Mesh;
    brasas.push(brasa.material as THREE.MeshLambertMaterial);
    BRASA.copy(brasas[brasas.length - 1].emissive);
    luzes.push(e);
  });
  const geo = new THREE.PlaneGeometry(25, 27);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, AB.AGUA, -13);
  const lago = superficie(kit, {
    geo,
    flow: [-0.05, 0.062], // (parado; o pouco que anda vai para o portão)
    turb: 0.09,
    scale: 0.8,
    foam: 0,
    deep: 0x1f1c38,
    lit: 0x6f689a,
    env: 0x7a74a4,
    beam: { x: pe.x, z: pe.z, r: 26, k: 0.62, color: 0x9a94c0 }, // (a água em volta da queda guarda a luz dela: é assim que o lago se lê lá de cima)
    foamColor: cores.foamColor,
    f0: 0.1,
    espelha: 0.7,
    turva: 0.75,
    source: [pe.x, pe.z, 1.9, 0.95],
    agito: [0.5, 9, 0],
    flames: luzes,
    sonda,
    mirror: o.semEspelho ? undefined : { center: V(0, AB.AGUA, -11), alcance: 24 },
  });
  const flor = florDoLago(kit, pe, luzes);
  const vp = vapor(kit, { x: pe.x, y: AB.AGUA - 0.4, z: pe.z + 0.3, r: 2.2, rise: 9, n: 10, size: [2.2, 5.5], rate: 0.04, color: 0x5c527c, k: 0.5 });
  const br = borrifo(kit, { x: pe.x, y: AB.AGUA + 0.02, z: pe.z, r: 1.5, n: 54, up: 3.2, color: cores.foamColor });

  const chao = (x: number, z: number, pes: number) => {
    const c = calhaPerto(x, z);
    if (!c.fora && c.lat > -MEIA * 0.72 && c.lat < 1.62) {
      const y = c.y + perfil(c.lat, c.q.abre);
      if (y - pes < 0.45 && pes - y < 1.1) return y; // (não se sobe nela pelo lado)
    }
    if (pes > 3) return null;
    if (x < -11.5 || x > 11.75 || z > -0.35 || z < -25.4) return null;
    if (Math.abs(c.lat) < 1.75 && !c.fora && c.y > pes - 0.3 && c.y < pes + 4) return null; // (a massa da calha)
    if (Math.hypot(x - BOLA.x, z - BOLA.z) < BOLA.r + 0.28) return null;
    const y = fundoY(x, z);
    return y > -0.66 && Math.abs(pes - y) < 0.6 ? y : null; // (da calha alta não se cai no chão: a s13 decide se deixa)
  };
  return {
    braseiros,
    acende(i, on, quieto) {
      braseiros[i].light(on, quieto);
      sonda.refaz(); // (o lago espelha o lugar de agora)
    },
    chao,
    molhado: (x, z, pes) => pes < AB.AGUA + 0.05 && fundoY(x, z) < AB.AGUA,
    anel: (x, z) => lago.anel(x, z, 0.9),
    update(_dt, t) {
      braseiros.forEach((b, i) => {
        b.update(t);
        if (b.lit) brasas[i].emissive.copy(BRASA);
        else brasas[i].emissive.setScalar(0);
      });
      luzes.forEach((e, i) => U.uFogo.value[i].set(e.pos.x + e.jit.x, e.pos.y + e.jit.y, e.pos.z + e.jit.z, e.intensity * CLARAO * lightEnv.scale));
      queda.update();
      lago.update();
      flor(t);
      vp.update();
      br.update();
    },
    dispose: () => lago.dispose(),
    pedra: ROCHA,
    tampas,
    partes: { rocha, calha, lago: lago.mesh },
  };
}
