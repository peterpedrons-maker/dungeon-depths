// CAPÍTULO 3 · SALA 5 · A VARANDA (o 1º respiro do capítulo, SEM PUZZLE; docs/cap3/planta.md §4, §5, §6 e §8; HISTORIA.md E3; DESIGN.md §194).
// Só com ?cap3=1. Link de teste: ?cap3=1&ir=avaranda.
// O LUGAR: a galeria longa construída na margem oeste da fenda, de onde se OLHAVA o vazio: uma nave de 12 m de pé-direito, com arcos de reforço de
// pedra lavrada segurando uma abóbada de rocha, aberta para a fenda numa arcada de sete pilares com parapeito. Bancos de pedra virados para o vão
// (quem vinha aqui sentava e olhava: «a varanda»). A obra ainda manda dentro (cantaria, pilastras, os arcos); em cima, a rocha. Um trecho do
// parapeito partiu e a Casa o remendou com barras de ferro.
// O QUE ACONTECE (HISTORIA.md E3, força 1; ninguém fala com ninguém): do OUTRO LADO da fenda, num nicho de pedra na margem leste, o ESCRIVÃO
// escreve na parede à luz de um lampião, de costas, longe e pequeno (sem close). Ele risca dois grupos de cinco; a cada risco dele, um instante
// depois, o MESMO risco aparece na face do pilar do lado de cá (o pilar à direita de quem olha para ele do banco), em pontos de luz branco-palha,
// a matéria dos ecos: a parede repete o último traço dele. Depois ele pega o lampião e sai pela porta do fundo do nicho; os riscos de cá ficam.
// Nada disso pede nada do jogador (não é dica de mecânica: o Eco do capítulo é o do dado; aqui é a Casa repetindo). Uma vez por visita ao jogo.
// O CAMINHO DO OLHO: da entrada (o vestíbulo baixo), os arcos da nave fugindo; à esquerda, a arcada se abre para o vazio e, do outro lado, o
// ponto quente do lampião dele. Lá no fim, a moeda de céu do furo (a face 5, noroeste) caindo junto do parapeito, e além da arcada, ao sul, a
// coluna fria da luz do poço. Os pés: a entrada, o banco diante dele (o ponto de parar e olhar), a galeria, o furo, a porta da ponte.
// O QUE É PROVISÓRIO (some sozinho quando as salas vizinhas existirem, pela planta, `planPlace`):
//  · a ENTRADA tampada por entulho enquanto a s4 («Domingo») não está na planta (e a sala fica sem o corredor da fila: `linkedEntry`);
//  · a PONTE 5→6 (rooms/c3ponte.ts, DESIGN.md §198): sai da porta do fundo e é vestida por esta sala (`dressCorridor`, `bare`). Sem a s6 ela se anda
//    inteira e o fim do túnel de lá fica tampado por entulho (`seguinte`); com a s6, o corredor do motor cai em cima dela e o entulho sai;
//  · as janelas da margem leste (s7 «Arrepio» e s6 «Do Lado de Lá»), a rocha de baixo da fenda e as luzes do fundo (s12, s13) e o POÇO com a
//    luz (s14 «Sempre Embaixo da Luz»). O nicho dele fica (é desta sala: fica no vão entre a s7 e a s6, fora das duas).
// COORDENADAS (locais; a planta: origem (71; 80) no plano, a sala anda para o SUL): x para a direita de quem entra (o OESTE do mundo), z +2 na
// parede da entrada (o norte) e -45,5 no fundo (o sul); y 0 = o chão (-28 no mundo). A fenda fica em x < -7 (do lábio, -7, à parede leste, -17).
import * as THREE from 'three';
import { buildDoor, buildEntrance, DH, DW, entryFrame, Kit, lambert, type Frame } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch, narrowHole } from '../peso';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FOG_PARS, fogFade, share, withFog, fxClock, fxDim } from '../fx';
import { stainTexture } from '../textures';
import { makeScribeRig } from '../scribeRig';
import { contraPedra, pulsoDe } from '../scribeMao';
import { adoptLayers } from '../models';
import { CAP6, planDoors, planPlace } from '../plan';
import { c3Mats } from './c3kit';
import { buildPonte, PONTE } from './c3ponte';
import { palavraDoPortao } from './c3portoes';
import { DESVIO, noPatamar } from '../escadaRegra';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── as medidas ──
const X0 = -7; // o lábio da fenda (o leste)
const X1 = 7; // a face da parede oeste
const Z1 = 2; // a parede da entrada
const Z0 = -45.5; // a parede do fundo
const PIERS = [-2, -8, -14, -20, -26, -32, -38]; // os pilares da arcada e os arcos de reforço (z)
const PX0 = -7.1; // os pilares: de fora...
const PX1 = -6.0; // ...a dentro
const PAR = { x0: -7.0, x1: -6.6, h: 1.05 }; // o parapeito
const SP = 7.0; // onde nascem os arcos de reforço
const ARC = { sp: 4.4, r: 2.5, th: 0.5 }; // os arcos da arcada (o vão de 5 m entre pilares)
const VEST = { z: -1.5, top: 5.2 }; // o vestíbulo: a parede leste fechada até z = -1,5; a laje do teto a 5,2 m
const SPAND = 8.6; // o alto da parede da arcada (a abóbada encosta nele)
const FEN = { e: -17, bottom: -16, roof: 8, n: -3.2, s: -41 }; // a fenda (a parede leste, o fundo, o teto de rocha, a costela ao norte, o fim)
const HOLE = { x: -4.5, z: -35 }; // o furo (a face 5, noroeste: (75,5; 115) no plano)
const EXIT_Z = -43; // a porta da ponte (5→6), na parede leste, no trecho fechado do fundo
const ESC = { x: -18.58, z: -12.62 }; // o Escrivão, no nicho do outro lado (de frente para o sul: escreve na ilharga sul, de perfil para cá)
const NICHO = { x0: -17, x1: -19, zN: -9.9, zS: -13.7, h: 3.3, door: -10.75 }; // o nicho dele (a porta do fundo, por onde ele sai)
const BANCOS = [
  { x: -1.8, z: -11 }, // (o ponto de parar e olhar: de frente para ele, entre os pilares -8 e -14)
  { x: -1.8, z: -23 },
];
const BROKEN = { z0: -28.3, z1: -29.9 }; // o trecho do parapeito remendado com ferro (no vão -26..-32)
// a COSTELA ao norte: o quanto a rocha avança para o sul em cada ponto (as paredes se apertam; no meio, quase nada)
const ribBulge = (x: number) => 2.2 * Math.pow(Math.abs(-7.1 - x - 5.4) / 5.4, 1.4);

// os arcos de reforço: segmentais, da pilastra oeste (6,55) à face de dentro do pilar leste (-6,0), nascendo em SP e subindo 4,3 m
const A_X0 = PX1;
const A_X1 = 6.55;
const A_CX = (A_X0 + A_X1) / 2;
const A_HALF = (A_X1 - A_X0) / 2;
const A_RISE = 4.3;
const A_R = (A_HALF * A_HALF + A_RISE * A_RISE) / (2 * A_RISE);
const A_CY = SP + A_RISE - A_R;
const A_TH = 0.6;
const intrados = (x: number) => A_CY + Math.sqrt(Math.max(0, A_R * A_R - (x - A_CX) ** 2));
const extrados = (x: number) => A_CY + Math.sqrt(Math.max(0, (A_R + A_TH) ** 2 - (x - A_CX) ** 2));
// a abóbada de rocha: corre por cima dos arcos (0,25 m acima das costas deles), nunca abaixo do alto das paredes
const vaultY = (x: number) => Math.min(12.2, Math.max(SPAND - 0.2, extrados(x) + 0.25));
const HOLE_Y = vaultY(HOLE.x) - 0.02;
// o arco da arcada no vão que contém z (o intradorso); fora de um vão (num pilar), 0
const bayOf = (z: number) => {
  for (let i = 0; i + 1 < PIERS.length; i++) if (z < PIERS[i] - 0.5 && z > PIERS[i + 1] + 0.5) return (PIERS[i] + PIERS[i + 1]) / 2;
  return null;
};
const arcadeY = (z: number) => {
  const c = bayOf(z);
  return c === null ? 0 : ARC.sp + Math.sqrt(Math.max(0, ARC.r * ARC.r - (z - c) ** 2));
};

// ── OS RISCOS: dois grupos de cinco, desenhados por ele e repetidos pela parede ──
// (u para a direita de quem olha a parede, v para cima; as duas paredes olham para o oeste: a direita é o -z)
interface Risco {
  a: [number, number];
  b: [number, number];
}
function riscos(s: number, seed: number): Risco[] {
  let r = seed;
  const rnd = () => ((r = (r * 16807) % 2147483647) & 0xffff) / 0x10000;
  const gw = 0.2 * s;
  const gh = 0.26 * s;
  const gap = 0.08 * s;
  const out: Risco[] = [];
  for (let g = 0; g < 2; g++) {
    const x0 = g * (gw + gap);
    for (let i = 0; i < 4; i++) {
      const u = x0 + 0.02 * s + i * (gw / 4.2) + (rnd() - 0.5) * 0.012 * s;
      const tilt = (rnd() - 0.3) * 0.03 * s;
      out.push({ a: [u, gh - rnd() * 0.02 * s], b: [u + tilt, rnd() * 0.02 * s] });
    }
    // o quinto corta os quatro, de baixo para cima
    out.push({ a: [x0 - 0.015 * s, gh * (0.18 + rnd() * 0.06)], b: [x0 + gw + 0.01 * s, gh * (0.72 + rnd() * 0.08)] });
  }
  return out;
}
// o tempo de cada risco dele (s, desde que ele começa): os quatro em pé, curtos; o que corta, mais longo; uma pausa entre os grupos
const TL = (() => {
  const out: { t0: number; dur: number }[] = [];
  let t = 0.9;
  for (let k = 0; k < 10; k++) {
    const diag = k % 5 === 4;
    const dur = diag ? 0.55 : 0.4;
    out.push({ t0: t, dur });
    t += dur + (diag ? 1.5 : 0.62 + ((k * 37) % 5) * 0.06);
  }
  return out;
})();
const T_END = TL[TL.length - 1].t0 + TL[TL.length - 1].dur;
const ECO_ATRASO = 1.7; // (o risco volta na parede de cá um instante depois)

// os pontos de um conjunto de riscos (cada ponto nasce quando o risco passa por ele: `aBorn`), num desenho só
// (`face`: o ponto do começo do 1º risco embaixo, à esquerda, e para onde é a direita de quem olha a parede, em x e z)
function pontosDosRiscos(rs: Risco[], face: { x: number; y0: number; z0: number; rx: number; rz: number }, atraso: number, o: { color: number; base: number; tw: number; seed: number; passo: number }) {
  let r = o.seed;
  const rnd = () => ((r = (r * 16807) % 2147483647) & 0xffff) / 0x10000;
  const pos: number[] = [];
  const born: number[] = [];
  const seed: number[] = [];
  rs.forEach((rk, k) => {
    const [ax, ay] = rk.a;
    const [bx, by] = rk.b;
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(6, Math.round(len / o.passo));
    const px = -(by - ay) / len;
    const py = (bx - ax) / len;
    for (let col = 0; col < 2; col++)
      for (let j = 0; j < n; j++) {
        if (col === 1 && rnd() < 0.45) continue; // (a segunda passada, falhada: o traço tem corpo sem virar faixa)
        const t = (j + rnd() * 0.6) / n;
        const off = (col ? 0.006 : 0) + (rnd() - 0.5) * 0.004;
        const u = ax + (bx - ax) * t + px * off;
        const v = ay + (by - ay) * t + py * off;
        pos.push(face.x + face.rx * u, face.y0 + v, face.z0 + face.rz * u);
        born.push(atraso + TL[k].t0 + t * TL[k].dur);
        seed.push(rnd(), rnd() * 10);
      }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aBorn', new THREE.Float32BufferAttribute(born, 1));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 2));
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: fxClock, uDim: fxDim, uNow: { value: -1 }, uColor: { value: new THREE.Color(o.color) }, uBase: { value: o.base }, uTw: { value: o.tw } }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform float uNow; uniform float uBase; uniform float uTw;
        attribute float aBorn; attribute vec2 aSeed;
        varying float vA;
        void main(){
          float k = aSeed.y;
          vec3 p = position + vec3(0.0, sin(uT * 2.3 + k * 5.0), cos(uT * 2.7 + k * 3.0)) * 0.002 * uTw;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 1.0;
          float age = uNow - aBorn;
          float on = step(0.0, age);
          float tw = 0.5 + 0.5 * sin(uT * (0.7 + fract(k * 2.1) * 1.6) + k * 20.0);
          float fresh = clamp(1.0 - age / 0.9, 0.0, 1.0); // (o ponto nasce aceso e assenta)
          vA = on * (uBase + uTw * 0.5 * tw * tw + fresh * 0.7) * ${fogFade('-mv.z')};
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uDim;
        varying float vA;
        void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(uColor * min(vA, 1.0) * uDim, 1.0); }`,
      depthWrite: false,
      fog: true,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.userData.noPlan = true;
  pts.userData.noCollide = true;
  return { pts, set: (now: number) => (mat.uniforms.uNow.value = now) };
}

export function buildC3Varanda(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch(); // a galeria (entra na planta da sala)
  const BF = new Batch(); // a fenda e a margem de lá (fora da planta)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  const PD = planDoors('A Varanda'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: EXIT_Z } : PD.exit;
  const en = PD.entry;
  // (as salas vizinhas já existem? Pela planta: quem entra no jogo entra na planta junto)
  const tem = (n: string) => !!planPlace(n);
  const comDomingo = tem('Domingo'); // i18n-ok (chave da planta)
  const comS6 = tem('Do Lado de Lá'); // i18n-ok
  const comS7 = tem('Arrepio'); // i18n-ok
  const comPoco = tem('Sempre Embaixo da Luz'); // i18n-ok
  const fundoLivre = !tem('Cinzas') && !tem('No Fundo'); // i18n-ok

  // ══ O CHÃO, AS PAREDES E O VESTÍBULO ══
  kit.add(floorPlane(PAR.x0 - 0.15, X1, Z0, Z1, 0, M.floor, 2 * ST));
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: VEST.top + 0.3, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  // a parede oeste (cantaria, até onde a rocha desce sobre ela) e as pilastras dos arcos, com base e imposta
  B.stone(0.45, SP + 0.3, Z1 - Z0 + 0.45, M.wall, X1 + 0.225, (SP + 0.3) / 2, (Z0 + Z1) / 2);
  for (const z of PIERS) {
    B.stone(0.45, SP, 0.9, M.dressed, X1 - 0.225, SP / 2, z);
    B.stone(0.6, 0.3, 1.05, M.dressed, X1 - 0.3, 0.15, z);
    B.stone(0.62, 0.25, 1.1, M.dressed, X1 - 0.31, SP - 0.125, z);
    rects.push([X1 - 0.6, z - 0.53, X1, z + 0.53]);
    boxes.push(box(X1 - 0.6, 0, z - 0.53, X1, SP, z + 0.53));
  }
  // a cornija da parede oeste, entre as pilastras, na altura em que a obra acaba
  for (let i = 0; i + 1 < PIERS.length; i++) B.stone(0.2, 0.2, 5.0, M.dressed, X1 - 0.1, SP - 0.45, (PIERS[i] + PIERS[i + 1]) / 2);
  // a parede do fundo (sul), até a abóbada, em faixas
  for (let x = PAR.x0 - 0.15; x < X1 + 0.44; x += 0.5) {
    const xm = Math.min(X1 + 0.45, x + 0.5);
    const top = Math.max(vaultY(x), vaultY(xm)) + 0.35;
    B.stone(xm - x, top, 0.45, M.wall, (x + xm) / 2, top / 2, Z0 - 0.225);
  }
  // O VESTÍBULO: baixo (a laje a 5,2 m), fechado dos dois lados; ele se abre na nave por baixo do 1º arco, que é tapado por cima da verga
  B.stone(0.45, VEST.top + 0.3, Z1 - VEST.z, M.wall, PAR.x1 - 0.225, (VEST.top + 0.3) / 2, (Z1 + VEST.z) / 2);
  B.stone(X1 - PAR.x1 + 0.4, 0.3, Z1 - (PIERS[0] + 0.35), M.wall, (PAR.x1 + X1) / 2, VEST.top + 0.15, (Z1 + PIERS[0] + 0.35) / 2);
  B.stone(X1 - PX1, 0.5, 0.5, M.dressed, (PX1 + X1) / 2, VEST.top - 0.2, PIERS[0] + 0.6); // (a verga do vestíbulo)
  for (let x = PX1; x < A_X1 - 0.01; x += 0.5) {
    const xm = Math.min(A_X1, x + 0.5);
    const y1 = Math.min(intrados(x), intrados(xm)) + 0.05;
    if (y1 > VEST.top + 0.3) B.stone(xm - x, y1 - VEST.top - 0.3, 0.36, M.wall, (x + xm) / 2, (VEST.top + 0.3 + y1) / 2, PIERS[0] + 0.12);
  }
  rects.push([X1, Z0 - 1, X1 + 1, Z1 + 1], [X0 - 1, Z0 - 1, X1 + 1, Z0]);
  // (o leste: o vestíbulo, o parapeito e a arcada; o trecho do fundo, com a porta, é da porta)
  rects.push([X0 - 2, PIERS[PIERS.length - 1] - 0.5, PAR.x1, Z1 + 1]);

  // ══ A ARCADA (o leste, aberta para a fenda): os pilares, o parapeito, os arcos e o pano de parede em cima ══
  for (const z of PIERS) {
    B.stone(PX1 - PX0, SP, 1.0, M.dressed, (PX0 + PX1) / 2, SP / 2, z);
    B.stone(PX1 - PX0 + 0.15, 0.3, 1.15, M.dressed, (PX0 + PX1) / 2 + 0.07, 0.15, z);
    B.stone(PX1 - PX0 + 0.2, 0.25, 1.2, M.dressed, (PX0 + PX1) / 2 + 0.05, SP - 0.125, z);
    B.stone(PX1 - PX0, SPAND - SP, 1.0, M.wall, (PX0 + PX1) / 2, (SP + SPAND) / 2, z);
    rects.push([PX0 - 0.05, z - 0.58, PX1 + 0.1, z + 0.58]);
    boxes.push(box(PX0 - 0.05, 0, z - 0.58, PX1 + 0.1, SPAND, z + 0.58));
  }
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const za = PIERS[i] - 0.5;
    const zb = PIERS[i + 1] + 0.5;
    const zc = (za + zb) / 2;
    // o PARAPEITO VAZADO (uma balaustrada: o plinto, os balaústres e o corrimão de pedra lavrada). Entre os balaústres se vê o vão embaixo:
    // é ele que faz a fenda ler como fundo de longe, de onde o parapeito cheio só deixava ver a parede de lá. No vão do remendo, partido:
    // ficam as pontas e as barras de ferro
    const parts: [number, number][] = zc === -29 ? [[za, BROKEN.z0], [BROKEN.z1, zb]] : [[za, zb]];
    const PXc = (PAR.x0 + PAR.x1) / 2;
    for (const [p0, p1] of parts) {
      B.stone(PAR.x1 - PAR.x0 + 0.04, 0.18, p0 - p1, M.dressed, PXc, 0.09, (p0 + p1) / 2);
      B.stone(PAR.x1 - PAR.x0 + 0.12, 0.12, p0 - p1, M.dressed, PXc, PAR.h - 0.06, (p0 + p1) / 2);
      // (nas pontas, junto do pilar ou da quebra, um pedestal cheio)
      for (const [zz, s] of [[p0, -1], [p1, 1]] as const) B.stone(PAR.x1 - PAR.x0, PAR.h - 0.3, 0.28, M.dressed, PXc, 0.18 + (PAR.h - 0.3) / 2, zz + s * 0.14);
      const n = Math.max(1, Math.round((p0 - p1 - 0.56) / 0.3));
      for (let k = 0; k < n; k++) {
        const z = p0 - 0.28 - ((k + 0.5) * (p0 - p1 - 0.56)) / n;
        B.stone(0.12, PAR.h - 0.3, 0.12, M.dressed, PXc, 0.18 + (PAR.h - 0.3) / 2, z);
        B.stone(0.17, 0.06, 0.17, M.dressed, PXc, 0.52, z); // (o colar no meio do balaústre)
      }
    }
    boxes.push(box(PAR.x0 - 0.05, 0, zb, PAR.x1 + 0.05, PAR.h, za));
    // o arco da arcada (aduelas) e o pano de parede em cima dele, em faixas que seguem as costas do arco
    const NV = 11;
    for (let k = 0; k < NV; k++) {
      const am = Math.PI - ((k + 0.5) / NV) * Math.PI;
      const len = (ARC.r + ARC.th / 2) * (Math.PI / NV) - 0.03;
      const v = stoneBox(0.55, ARC.th, len, M.dressed, 0, 0, 0);
      v.position.set(-6.83, ARC.sp + Math.sin(am) * (ARC.r + ARC.th / 2), zc + Math.cos(am) * (ARC.r + ARC.th / 2));
      v.rotation.x = Math.PI / 2 - am;
      B.add(v);
    }
    const ext = (z: number) => ARC.sp + Math.sqrt(Math.max(0, (ARC.r + ARC.th) ** 2 - (z - zc) ** 2));
    for (let z = zb; z < za - 0.01; z += 0.5) {
      const zm = Math.min(za, z + 0.5);
      const y0 = Math.min(ext(z), ext(zm)) - 0.1;
      B.stone(0.5, SPAND - y0, zm - z, M.wall, -6.83, (y0 + SPAND) / 2, (z + zm) / 2);
    }
  }
  // O REMENDO: duas barras de ferro chumbadas nas pontas do parapeito partido, e as pedras dele caídas no chão, encostadas
  {
    const zc = (BROKEN.z0 + BROKEN.z1) / 2;
    const L = BROKEN.z0 - BROKEN.z1 + 0.2;
    for (const y of [0.5, 0.98]) B.stone(0.06, 0.06, L, M.chain, -6.8, y, zc);
    B.stone(0.07, 1.0, 0.07, M.chain, -6.8, 0.5, zc);
    for (const [x, z, ry, rz] of [[-5.7, -28.7, 0.35, 0.08], [-5.85, -30.35, -0.5, -0.12]] as const) {
      const s = stoneBox(0.42, 0.42, 0.9, M.wall, 0, 0, 0);
      s.position.set(x, 0.2, z);
      s.rotation.set(0, ry, rz);
      B.add(s);
      kit.contact(x, z, 1.1, 1.3);
      rects.push([x - 0.45, z - 0.55, x + 0.45, z + 0.55, 0.44]);
      boxes.push(box(x - 0.45, 0, z - 0.55, x + 0.45, 0.44, z + 0.55));
    }
  }

  // ══ OS ARCOS DE REFORÇO e A ABÓBADA DE ROCHA ══
  for (const z of PIERS) {
    const th = Math.asin(A_HALF / A_R);
    const NV = 17;
    for (let k = 0; k < NV; k++) {
      const am = Math.PI / 2 + th - ((k + 0.5) / NV) * 2 * th;
      const len = (A_R + A_TH / 2) * ((2 * th) / NV) - 0.035;
      const v = stoneBox(len, A_TH + (k === (NV - 1) / 2 ? 0.14 : 0), 0.72, M.dressed, 0, 0, 0);
      v.position.set(A_CX + Math.cos(am) * (A_R + A_TH / 2), A_CY + Math.sin(am) * (A_R + A_TH / 2), z);
      v.rotation.z = am - Math.PI / 2;
      B.add(v);
    }
  }
  {
    // (a rocha desce até o colar do furo, plana em volta dele; sem relevo ali, para o aro assentar)
    const vx0 = PX0 - 0.3;
    const vz0 = PIERS[0] - 0.2;
    const vaultAt = (x: number, z: number) => {
      const d = Math.hypot(x - HOLE.x, z - HOLE.z);
      const v = vaultY(x);
      if (d > 2.0) return v;
      const k = Math.min(1, (2.0 - d) / 0.9);
      return v + (HOLE_Y - v) * k * k * (3 - 2 * k);
    };
    const vault = rockSheet({
      origin: V(vx0, 12.4, vz0),
      u: V(1, 0, 0),
      v: V(0, 0, -1),
      lu: X1 + 0.5 - vx0,
      lv: vz0 - Z0 + 0.3,
      cell: 0.85,
      amp: 0.35,
      freq: 0.45,
      seed: 5101,
      flip: true,
      pin: (s, t) => Math.min(1, Math.max(0, Math.hypot(vx0 + s - HOLE.x, vz0 - t - HOLE.z) - 0.9) / 1.2),
      bulge: (s, t) => 12.4 - vaultAt(vx0 + s, vz0 - t),
      skip: (p) => Math.hypot(p.x - HOLE.x, p.z - HOLE.z) < 0.52,
    });
    // a rocha que se debruça sobre a parede oeste, onde a obra acaba
    const over = rockSheet({ origin: V(X1 - 0.05, SP - 0.2, Z1), u: V(0, 0, -1), v: V(0, 1, 0), lu: Z1 - Z0, lv: 2.4, cell: 0.5, amp: 0.3, freq: 0.6, seed: 5102, flip: true, bulge: (s, t) => 0.08 + t * 0.22 + 0.15 * Math.sin(s * 0.7) });
    const vm = mergeInto([vault, over], M.rockDark);
    vm.userData.noPlan = true;
    kit.add(vm);
  }

  // ══ O FURO (a face 5, noroeste): a moeda de céu lá no alto de um poço comprido, caindo junto do parapeito ══
  narrowHole(kit, HOLE.x, HOLE.z, HOLE_Y, { r: 0.5, tube: 20, floorY: 0, light: 22 });
  kit.lightPool(HOLE.x, HOLE.z, 1.25, 0, 0x8fa4d0);
  // (o que a água fez embaixo: a pedra molhada, o musgo e a poça)
  kit.puddle(HOLE.x + 0.15, HOLE.z + 0.1, 1.3, 0.6);
  for (const [mx, mz, s] of [[-0.9, 0.5, 0.8], [0.8, -0.7, 0.65], [0.35, 0.95, 0.5]] as const) kit.decal(s, s, 'c3moss', () => stainTexture('moss'), HOLE.x + mx, 0.012, HOLE.z + mz, -Math.PI / 2, 0, mx * 2);

  // ══ OS BANCOS (virados para o vão: quem vinha aqui sentava e olhava) ══
  for (const b of BANCOS) {
    const L = 2.2;
    B.stone(0.5, 0.1, L, M.dressed, b.x, 0.42, b.z);
    B.stone(0.1, 0.05, L - 0.06, M.dressed, b.x - 0.22, 0.385, b.z); // (a beirada da frente)
    for (const zl of [b.z + L / 2 - 0.2, b.z - L / 2 + 0.2]) B.stone(0.38, 0.37, 0.2, M.dressed, b.x + 0.02, 0.185, zl);
    kit.contact(b.x, b.z, 0.95, L + 0.35);
    rects.push([b.x - 0.27, b.z - L / 2 - 0.02, b.x + 0.27, b.z + L / 2 + 0.02, 0.47]);
    boxes.push(box(b.x - 0.27, 0, b.z - L / 2, b.x + 0.27, 0.47, b.z + L / 2));
  }
  {
    // no banco de trás, um pano dobrado de quem passava a noite olhando (o dia a dia; nada de brilho)
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.44), lambert(null, 0x4a4652));
    cloth.position.set(BANCOS[1].x + 0.04, 0.505, BANCOS[1].z - 0.62);
    cloth.rotation.y = 0.18;
    cloth.userData.noCollide = true;
    kit.add(cloth, false);
  }

  // ══ A PORTA DA PONTE (a saída para a s6; aberta: é um respiro) ══
  const DOOR_FR: Frame = { q: 1, x: X0, z: ex.at, a: ex.at - PIERS[PIERS.length - 1] + 0.5, b: ex.at - Z0 };
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: SPAND, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: DOOR_FR });
  door.setOpen(1);
  // (a parede da porta, para o dado que vem da fenda: dos dois lados do vão e em cima dele)
  boxes.push(box(X0 - 0.45, -0.5, Z0, X0, SPAND, EXIT_Z - DW), box(X0 - 0.45, -0.5, EXIT_Z + DW, X0, SPAND, PIERS[PIERS.length - 1] - 0.5), box(X0 - 0.45, DH + DW, EXIT_Z - DW, X0, SPAND, EXIT_Z + DW));

  // ══ A LUZ DE CÁ ══
  // as tochas na obra (o lado oeste): poucas; a da pilastra -26 foi-se (só o suporte e a fuligem velha)
  kit.torch(X1 - 0.45, 2.3, -8, -1, 0, 0.4);
  kit.torch(X1 - 0.45, 2.3, -20, -1, 0, 1.6);
  kit.torch(X1 - 0.45, 2.3, -32, -1, 0, 2.5);
  kit.torch(4.2, 2.3, Z1 - 0.05, 0, -1, 1.1);
  B.stone(0.16, 0.08, 0.08, M.iron, X1 - 0.52, 2.25, -26);
  B.stone(0.06, 0.2, 0.06, M.iron, X1 - 0.565, 2.33, -26);
  for (const z of [-8, -20, -26, -32]) kit.soot(X1 - 0.45, 2.75, z, -1, 0, 0.55, 1.6);
  kit.soot(4.2, 2.75, Z1 - 0.05, 0, -1, 0.6, 1.6);
  // o frio que sobe da fenda (é ele que desenha os pilares contra o vão): rente à parede de lá, embaixo da linha do chão, para a rocha de lá
  // clarear de baixo para cima (o vão se lê como fundo, não como uma parede em frente) e sem lavar o parapeito de cá
  kit.light(-15.0, -6.5, -9, 0x76849c, 13);
  kit.light(-15.0, -6.5, -24, 0x76849c, 13);
  kit.light(-15.0, -6.5, -36, 0x53627c, 10);

  // ══ O DESGASTE (cada um com o seu porquê) ══
  kit.wear([[0, Z1], [0.2, -6], [-0.4, -16], [0.3, -27], [-1.2, -37], [-5.4, EXIT_Z]], 1.3); // (o caminho da galeria, da entrada à porta)
  kit.wear([[-0.5, -8.5], [BANCOS[0].x - 0.6, BANCOS[0].z], [-5.4, -11.5]], 1.0); // (do caminho ao banco e do banco ao parapeito, diante dele)
  kit.wear([[-5.6, -10.4], [-5.6, -12.6]], 0.9);
  kit.wear([[0.1, -21], [BANCOS[1].x - 0.6, BANCOS[1].z]], 0.9);
  for (const z of PIERS) kit.contact((PX0 + PX1) / 2 + 0.3, z, 1.6, 1.4);
  for (const [x, z] of [[X1 - 0.02, -3.2], [X1 - 0.02, -43.6]] as const) kit.damp(x, 0.5, z, -1, 0, 1.7);

  // ══ A FENDA (de cá ela é só vista: tudo daqui para baixo fica fora da planta da sala) ══
  const farStart = kit.group.children.length;
  const rockGeos: THREE.BufferGeometry[] = [];
  const sheet = (o: Parameters<typeof rockSheet>[0]) => rockGeos.push(rockSheet(o));
  const FZ0 = FEN.n + 0.5; // (as paredes começam atrás da costela)
  const FL = FZ0 - FEN.s;
  // a parede de CÁ, embaixo da galeria (o lábio fica no plano: a cornija da galeria assenta nela)
  const lip = (_s: number, t: number, top: number) => Math.min(1, Math.max(0, (top - t) / 1.2));
  sheet({ origin: V(-7.2, -7.5, FZ0), u: V(0, 0, -1), v: V(0, 1, 0), lu: FL, lv: 7.1, cell: 0.9, amp: 0.22, freq: 0.5, seed: 5111, flip: true, pin: (s, t) => lip(s, t, 7.1) });
  if (fundoLivre) sheet({ origin: V(-7.2, FEN.bottom, FZ0), u: V(0, 0, -1), v: V(0, 1, 0), lu: FL, lv: 8.6, cell: 1.1, amp: 0.5, freq: 0.4, seed: 5112, flip: true, bulge: (s) => 0.3 + 0.5 * Math.sin(s * 0.21) });
  // a parede de LÁ: embaixo do andar das galerias, sempre; em cima, só onde as salas de lá ainda não existem (e sempre no trecho do nicho dele)
  sheet({ origin: V(FEN.e, -7.5, FZ0), u: V(0, 0, -1), v: V(0, 1, 0), lu: FL, lv: 7.2, cell: 0.9, amp: 0.4, freq: 0.45, seed: 5113 });
  if (fundoLivre) sheet({ origin: V(FEN.e, FEN.bottom, FZ0), u: V(0, 0, -1), v: V(0, 1, 0), lu: FL, lv: 8.6, cell: 1.1, amp: 0.5, freq: 0.4, seed: 5114, bulge: (s) => 0.4 + 0.5 * Math.sin(s * 0.17 + 1) });
  const JANELAS = [...(comS7 ? [] : [-6.5]), ...(comS6 ? [] : [-18.5, -24.5, -30.5, -36.5])];
  const inJanela = (p: THREE.Vector3) => JANELAS.some((z) => Math.abs(p.z - z) < 1.0) && p.y > 0.95 && p.y < 3.35;
  const inNicho = (p: THREE.Vector3) => p.z < NICHO.zN + 0.05 && p.z > NICHO.zS - 0.05 && p.y > -0.1 && p.y < NICHO.h + 0.05;
  const upper = (z0: number, z1: number, seed: number) =>
    sheet({ origin: V(FEN.e, -0.3, z0), u: V(0, 0, -1), v: V(0, 1, 0), lu: z0 - z1, lv: FEN.roof - -0.3 + 0.2, cell: 0.7, amp: 0.4, freq: 0.45, seed, skip: (p) => inJanela(p) || inNicho(p) });
  if (!comS7) upper(FZ0, NICHO.zN + 0.6, 5115);
  upper(NICHO.zN + 0.6, NICHO.zS - 0.6, 5116);
  if (!comS6) upper(NICHO.zS - 0.6, FEN.s, 5117);
  // o TETO de rocha da fenda e a COSTELA ao norte (as duas paredes se apertam até quase se tocar; no meio, uma fresta preta)
  sheet({ origin: V(-7.1, FEN.roof, FZ0 + 0.3), u: V(-1, 0, 0), v: V(0, 0, -1), lu: 10.2, lv: FZ0 + 0.3 - FEN.s + 2.5, cell: 1.0, amp: 0.45, freq: 0.4, seed: 5118, bulge: (s, t) => 0.35 * Math.sin(s * 0.6 + t * 0.2) });
  sheet({
    origin: V(-7.4, FEN.bottom, FEN.n),
    u: V(-1, 0, 0),
    v: V(0, 1, 0),
    lu: 9.9,
    lv: FEN.roof - FEN.bottom + 0.4,
    cell: 0.6,
    amp: 0.4,
    freq: 0.5,
    seed: 5119,
    bulge: (s) => ribBulge(-7.4 - s),
    pin: (s) => Math.min(1, s / 0.8), // (junto da arcada, sem relevo: a costela não entra na espessura dela)
    skip: (p) => Math.abs(p.x + 12.4) < 0.32 && p.y > -11,
  });
  {
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 20), new THREE.MeshBasicMaterial({ color: 0x020305 }));
    slit.position.set(-12.4, -1, FEN.n + 0.6);
    kit.group.add(slit);
  }
  // o fim da fenda ao sul: a rocha do lado de cá; do lado de lá ela se abre no poço
  sheet({ origin: V(-12.4, FEN.bottom, FEN.s), u: V(1, 0, 0), v: V(0, 1, 0), lu: 5.3, lv: FEN.roof - FEN.bottom + 0.4, cell: 0.8, amp: 0.4, freq: 0.5, seed: 5120 });
  // o fundo (com entulho), se as salas do fundo ainda não existem
  if (fundoLivre) {
    sheet({ origin: V(-7.2, FEN.bottom, FZ0), u: V(-1, 0, 0), v: V(0, 0, -1), lu: 10, lv: FL, cell: 1.2, amp: 0.4, freq: 0.35, seed: 5121, flip: true });
    for (let k = 0; k < 8; k++) {
      const r = (n: number) => {
        const v = Math.sin((k + 1) * n * 12.9898) * 43758.5;
        return v - Math.floor(v);
      };
      const s = 0.9 + r(3) * 1.6;
      rockGeos.push(rockMass({ x: -8.5 - r(1) * 7, y: FEN.bottom + s * 0.3, z: FZ0 - 2 - r(2) * (FL - 4), w: s * 1.3, h: s * 0.8, d: s, seed: 5130 + k, amp: 0.12 }));
    }
  }
  // os PENEDOS que saem das paredes (o ritmo deles dá a profundidade) e a cornija da galeria vista de fora, com as mísulas embaixo
  for (const [x, y, z, w, h, d, sd] of [
    [-7.6, -5.2, -11, 1.4, 4.5, 3, 5140],
    [-16.4, -3.4, -21.5, 1.6, 4.8, 3.4, 5141],
    [-7.7, -9.5, -31, 1.8, 6, 3.6, 5142],
    [-16.2, -10.5, -6.5, 1.6, 5, 3, 5143],
  ] as const)
    rockGeos.push(rockMass({ x, y, z, w, h, d, seed: sd, amp: 0.25, cell: 0.5 }));
  // (na faixa da parede de lá que se vê por cima do parapeito, de -6 a 0: dois penedos e, abaixo da soleira dele, a fiada de mísulas da
  // passarela que corria pela parede, umas caídas, com duas tábuas que ficaram)
  for (const [x, y, z, w, h, d, sd] of [
    [-16.5, -3.6, -17.2, 1.5, 3.4, 2.6, 5144],
    [-16.4, -4.4, -33.5, 1.7, 3.8, 3.0, 5145],
  ] as const)
    rockGeos.push(rockMass({ x, y, z, w, h, d, seed: sd, amp: 0.22, cell: 0.45 }));
  const fendaRock = mergeInto(rockGeos, M.rock);
  kit.group.add(fendaRock);
  BF.stone(0.3, 0.32, Z1 - PIERS[PIERS.length - 1] - 0.5, M.dressed, -7.2, -0.16, (Z1 + PIERS[PIERS.length - 1] + 0.5) / 2);
  for (let z = FZ0 - 0.6; z > PIERS[PIERS.length - 1] - 0.5; z -= 1.2) BF.stone(0.36, 0.22, 0.26, M.dressed, -7.33, -0.43, z);
  for (let k = 0; k < 12; k++) {
    const z = FZ0 - 1.2 - k * 3.1;
    if (k === 3 || k === 7 || k === 8) continue; // (as que caíram)
    for (const [d, hh, ww, yy] of [[0.95, 0.22, 0.55, 0], [0.72, 0.2, 0.42, -0.21], [0.5, 0.18, 0.3, -0.4]] as const) BF.stone(d, hh, ww, M.dressed, FEN.e + d / 2 - 0.35, -2.2 + yy, z);
  }
  {
    const pl: THREE.BufferGeometry[] = [];
    pl.push(new THREE.BoxGeometry(0.46, 0.06, 3.3).translate(FEN.e + 0.3, -2.06, FZ0 - 2.75));
    pl.push(new THREE.BoxGeometry(0.42, 0.06, 3.2).rotateZ(-0.05).translate(FEN.e + 0.32, -2.05, FZ0 - 15.15));
    pl.push(new THREE.BoxGeometry(0.44, 0.06, 3.2).translate(0, 0, -1.6).rotateX(0.9).rotateY(-0.1).translate(FEN.e + 0.3, -2.06, FZ0 - 18.3));
    const pm = new THREE.Mesh(mergeGeometries(pl)!, M.wood);
    kit.group.add(pm);
  }

  // O NICHO DELE, na margem de lá (a pedra feita: a soleira, as ilhargas, o teto, a moldura; a parede do fundo com a porta por onde ele sai)
  {
    const N = NICHO;
    const mid = (N.zN + N.zS) / 2;
    BF.stone(N.x0 - N.x1 + 0.4, 0.3, N.zN - N.zS + 0.2, M.dressed, (N.x0 + N.x1) / 2 + 0.2, -0.15, mid); // a soleira (sai 40 cm sobre o vão)
    for (const z of [N.zN - 0.15, N.zS + 0.15]) BF.stone(N.x0 - N.x1, N.h, 0.3, M.wall, (N.x0 + N.x1) / 2, N.h / 2, z);
    BF.stone(N.x0 - N.x1 + 0.2, 0.35, N.zN - N.zS, M.wall, (N.x0 + N.x1) / 2, N.h + 0.175, mid);
    // o fundo: a parede onde ele escreve (ao sul da porta) e o resto em volta da porta
    BF.stone(0.35, N.h, N.door - 0.55 - N.zS, M.wall, N.x1 - 0.175, N.h / 2, (N.door - 0.55 + N.zS) / 2);
    BF.stone(0.35, N.h, N.zN - (N.door + 0.55), M.wall, N.x1 - 0.175, N.h / 2, (N.zN + N.door + 0.55) / 2);
    BF.stone(0.35, N.h - 2.35, 1.1, M.wall, N.x1 - 0.175, (N.h + 2.35) / 2, N.door);
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.35), new THREE.MeshBasicMaterial({ color: 0x010203 }));
    dark.position.set(N.x1 - 0.4, 1.175, N.door);
    dark.rotation.y = Math.PI / 2;
    kit.group.add(dark);
    // a moldura da boca do nicho, de pedra lavrada (a mão humana que diz «aqui se ficava»)
    for (const z of [N.zN + 0.12, N.zS - 0.12]) BF.stone(0.32, N.h + 0.1, 0.32, M.dressed, N.x0 + 0.08, (N.h + 0.1) / 2, z);
    BF.stone(0.36, 0.42, N.zN - N.zS + 0.55, M.dressed, N.x0 + 0.08, N.h + 0.25, mid);
    // a contagem velha dele, ao lado de onde ele escreve agora (giz velho, meio apagado)
    kit.decal(0.82, 0.62, 'c3oldtally', () => oldTallyTexture(), N.x1 + 0.025, 1.38, -11.95, 0, Math.PI / 2);
  }
  // AS JANELAS DE LÁ (provisórias: as galerias da margem leste, s7 e s6, que se abrem para a fenda; dentro, escuro; numa, uma luz velha)
  for (const z of JANELAS) {
    for (const s of [-1, 1]) BF.stone(0.32, 2.75, 0.3, M.dressed, FEN.e - 0.05, 2.15, z + s * 1.15);
    BF.stone(0.5, 0.16, 2.6, M.dressed, FEN.e, 0.86, z);
    BF.stone(0.5, 0.36, 2.7, M.dressed, FEN.e - 0.05, 3.5, z);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.4), lambert(null, 0x1a1c22));
    back.position.set(FEN.e - 1.6, 2.15, z);
    back.rotation.y = Math.PI / 2;
    kit.group.add(back);
  }
  if (!comS6) kit.light(FEN.e - 1.2, 1.6, -30.5, 0xff9a3c, 3);
  // A LUZ DO FUNDO: de cá não se vê o fundo (o parapeito tapa), mas um morno fraco sobe pela parede de lá, de alguém lá embaixo (enquanto as
  // salas do fundo não existem; com elas, a luz delas)
  if (fundoLivre) kit.light(-15.6, -11.5, -19, 0xff9a3c, 6);
  // A PONTE 5→6 e A BOCA DO POÇO (rooms/c3ponte.ts, DESIGN.md §200): esta sala veste o corredor da porta dela, que atravessa a boca do poço até a
  // s6. A ponte, o túnel de lá e as faces da boca ficam sempre; o poço redondo, a luz e o fundo (s14) saem sozinhos quando a s14 entrar na planta
  const ponte = buildPonte(kit, M, { comPoco, x0: X0, ctx });
  const fecharDaPonte = CAP6 ? palavraDoPortao(ctx, 'varanda', 'alto') : null; // (docs/cap6/puzzles.md §20)
  upd.push((dt, t) => ponte.update(dt, t));
  // A BRUMA que sobe do fundo, em duas camadas que andam devagar (vistas de frente, de quem olha o outro lado)
  const mist: THREE.Texture[] = [];
  for (const [x, op, sd] of [[-10.2, 0.85, 1], [-13.9, 1.0, 2]] as const) {
    const t = mistTexture(sd);
    mist.push(t);
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(FL, 13),
      new THREE.MeshBasicMaterial({ map: t, alphaMap: mistEdge(), color: 0x76849c, fog: false, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    card.position.set(x, -2.6, (FZ0 + FEN.s) / 2); // (o que se vê do vão por cima do parapeito, de -9 a +4: a bruma subindo do fundo)
    card.rotation.y = Math.PI / 2;
    card.renderOrder = 3;
    kit.group.add(card);
  }

  // ══ O ESCRIVÃO, do outro lado (HISTORIA.md E3, força 1): escreve, a parede de cá repete, ele vai ══
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => {
    if (!ok) return;
    adoptLayers(kit.group, scribe.group);
    scribe.group.traverse((o) => (o.userData.noPlan = true));
  });
  scribe.group.position.set(ESC.x, 0, ESC.z);
  scribe.group.rotation.y = Math.PI; // (de frente para a ilharga sul do nicho: de perfil para quem olha daqui, o braço que escreve do lado de cá)
  kit.group.add(scribe.group);
  // o LAMPIÃO dele: no chão do nicho, à esquerda; quando ele vai, vai na mão
  const lantern = new THREE.Group();
  {
    const iron = M.iron;
    const parts: [number, number, number, number, number, number][] = [
      [0.17, 0.03, 0.17, 0, 0.015, 0],
      [0.15, 0.025, 0.15, 0, 0.215, 0],
      [0.06, 0.04, 0.06, 0, 0.25, 0],
    ];
    for (const [w, h, d, x, y, z] of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), iron);
      m.position.set(x, y, z);
      lantern.add(m);
    }
    for (const [x, z] of [[-0.065, -0.065], [0.065, -0.065], [-0.065, 0.065], [0.065, 0.065]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.19, 0.018), iron);
      m.position.set(x, 0.12, z);
      lantern.add(m);
    }
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.11), new THREE.MeshBasicMaterial({ color: 0xffb050 }));
    pane.position.set(0, 0.115, 0);
    lantern.add(pane);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 4, 8), iron);
    ring.position.set(0, 0.29, 0);
    lantern.add(ring);
    const glow = kit.flameGlow(0, 0.12, 0, 0.75, 0xffa848);
    lantern.add(glow); // (o brilho no ar vai junto)
    lantern.traverse((o) => {
      o.userData.noPlan = true;
      o.userData.noCollide = true; // (do outro lado do vão: ninguém chega)
    });
  }
  const LANT_FLOOR = V(ESC.x - 0.22, 0, ESC.z - 0.42); // (à esquerda dele, à frente, junto da parede onde ele escreve: ela acende, ele fica em contraluz)
  lantern.position.copy(LANT_FLOOR);
  kit.group.add(lantern);
  const lantLight = kit.light(LANT_FLOOR.x, 0.35, LANT_FLOOR.z, 0xffa850, 13);
  // os riscos: os dele (giz fresco, branco, na ilharga sul do nicho, que olha para o norte: a direita de quem a olha é o oeste) e os da parede de
  // cá (pontos branco-palha, a matéria dos ecos, na face do pilar -14, que olha para o oeste; maiores: o pilar à direita de quem o olha do banco)
  const HER = { x: ESC.x - 0.04, y0: 1.42, z0: NICHO.zS + 0.325, rx: 1, rz: 0 };
  const ECO = { x: PX1 + 0.012, y0: 2.25, z0: -13.67, rx: 0, rz: -1 }; // (acima da cabeça: mais baixo, o dado e o giz da mão o tapavam, de quem olha do banco)
  const giz = pontosDosRiscos(riscos(1, 77), HER, 0, { color: 0xe8eef4, base: 0.62, tw: 0, seed: 91, passo: 0.012 });
  const eco = pontosDosRiscos(riscos(1.35, 77), ECO, ECO_ATRASO, { color: 0xdcdcc8, base: 0.46, tw: 1, seed: 93, passo: 0.009 });
  kit.group.add(giz.pts, eco.pts);
  const HER_RS = riscos(1, 77);
  // (sonoplasta, §200) de onde vem o som de cada risco: a parede dele e o pilar de cá; quantos riscos já soaram de cada lado
  const GIZ_LA = new THREE.Vector3(HER.x, HER.y0 + 0.3, HER.z0);
  const GIZ_CA = new THREE.Vector3(ECO.x, ECO.y0 + 0.2, ECO.z0);
  let gizK = 0;
  let gizE = 0;
  const farEnd = kit.group.children.length;
  // (tudo o que entrou no grupo entre `farStart` e `farEnd` é da fenda e da margem de lá: fora da planta, para o mapa ver só a galeria)
  for (const o of kit.group.children.slice(farStart, farEnd)) o.traverse((c) => (c.userData.noPlan = true));

  // ══ AS TAMPAS PROVISÓRIAS: a entrada (sem a s4) e a saída (sem a s6) ══
  const entulho = (x: number, z: number, dx: number, dz: number, seed: number) => {
    const g: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const a = k / 6 - 0.5;
      g.push(rockMass({ x: x + dz * a * 1.6 + dx * (k % 2) * 0.2, y: 0.35 + (k % 3) * 0.6, z: z + dx * a * 1.6 + dz * (k % 2) * 0.2, w: 0.8, h: 0.8, d: 0.75, seed: seed + k, amp: 0.1, round: 0.3 }));
    }
    g.push(rockMass({ x: x + dx * 0.2, y: 1.6, z: z + dz * 0.2, w: dx ? 0.7 : 2.1, h: 2.6, d: dz ? 0.7 : 2.1, seed: seed + 9, amp: 0.12, round: 0.15 }));
    const m = mergeInto(g, M.rock);
    m.traverse((c) => (c.userData.noPlan = true));
    kit.group.add(m);
    return m;
  };
  const plugIn = comDomingo ? null : entulho(0, Z1 + 0.85, 0, 1, 5170);
  // (a saída: sem a s6, a ponte se anda inteira e o fim do túnel de lá fica tampado por entulho; com ela, o túnel chega à entrada dela)
  let fechada = !comS6;
  ponte.plug.visible = fechada;

  // a sala anda a partir daqui (as batidas juntas)
  for (const m of BF.flush(kit, false)) m.userData.noPlan = true;
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO DELE ══
  type Fase = 'espera' | 'escreve' | 'olha' | 'pega' | 'vira' | 'anda' | 'entra' | 'foi';
  let fase: Fase = 'espera';
  let T0 = 0; // o tempo desde que ele começou os riscos (os riscos e o eco andam por ele)
  let ft = 0; // o tempo na fase
  let carrying = false;
  let falling = false;
  // (os dois pensamentos da sala, narrador 13/12: um quando ele já escreve do outro lado; um no banco da frente. Uma vez cada, sem se cobrirem)
  let pensouEle = false;
  let pensouBanco = false;
  let pensouPonte = false; // (narrador, §203: o meio da ponte sobre o poço)
  let tPensou = -99;
  const hand = new THREE.Vector3();
  const inHer = (u: number, v: number) => {
    // (de um ponto da parede dele para as coordenadas do corpo dele, de frente para o sul: x = a esquerda dele, z = a frente)
    const rx = scribe.group.position.x - (HER.x + HER.rx * u);
    const rz = scribe.group.position.z - HER.z0;
    return [rx, HER.y0 + v, rz - 0.04] as [number, number, number];
  };
  const handAt = (T: number): [number, number, number] => {
    for (let k = 0; k < TL.length; k++) {
      const { t0, dur } = TL[k];
      const rk = HER_RS[k];
      if (T < t0) {
        // indo para o começo deste risco (do fim do anterior), a mão um pouco afastada da parede
        const prev = k > 0 ? HER_RS[k - 1].b : rk.a;
        const p0 = k > 0 ? TL[k - 1].t0 + TL[k - 1].dur : 0;
        const s = Math.min(1, Math.max(0, (T - p0) / Math.max(0.01, t0 - p0)));
        const w = inHer(prev[0] + (rk.a[0] - prev[0]) * s, prev[1] + (rk.a[1] - prev[1]) * s);
        w[2] -= 0.06 * Math.sin(s * Math.PI);
        return w;
      }
      if (T <= t0 + dur) {
        const s = (T - t0) / dur;
        return inHer(rk.a[0] + (rk.b[0] - rk.a[0]) * s, rk.a[1] + (rk.b[1] - rk.a[1]) * s);
      }
    }
    const last = HER_RS[HER_RS.length - 1].b;
    return inHer(last[0], last[1]);
  };
  const setLantern = () => {
    if (carrying) {
      hand.set(0.34, 0.6, 0.1).applyEuler(scribe.group.rotation).add(scribe.group.position);
      lantern.position.copy(hand);
    }
    lantLight.pos.set(lantern.position.x, lantern.position.y + 0.32, lantern.position.z);
  };
  const foi = () => {
    fase = 'foi';
    T0 = 1e4;
    scribe.setAlpha(0);
    lantern.visible = false;
    lantLight.intensity = 0;
    giz.set(T0);
    eco.set(T0);
  };
  const poeInicio = () => {
    fase = 'espera';
    T0 = 0;
    ft = 0;
    carrying = false;
    scribe.group.position.set(ESC.x, 0, ESC.z);
    scribe.group.rotation.y = Math.PI;
    scribe.setAlpha(1);
    lantern.visible = true;
    lantern.position.copy(LANT_FLOOR);
    lantLight.intensity = 13;
    giz.set(-1);
    eco.set(-1);
    setLantern();
  };
  poeInicio();

  const estado = () => ({ escrivao: fase, riscos: Math.max(0, TL.filter((r) => T0 - ECO_ATRASO > r.t0 + r.dur).length) });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__varanda = estado;

  return {
    chapter: 3,
    eco: true,
    name: 'A Varanda', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Vista para o escuro.', 'A view of the dark.', 'Vista a la oscuridad.'), // (narrador, 13/12: o lugar e o clima, com o humor seco de quem anuncia uma varanda; nada dele)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    // (sem a s4 na planta, a entrada não vem da sala anterior da fila: sem corredor, e tampada)
    linkedEntry: !comDomingo,
    // (docs/cap6/puzzles.md §20, só com ?cap6=1) o portão da escada de serviço na ponte, com FECHAR, e o patamar dele, que é desta sala
    ...(fecharDaPonte
      ? {
          nao: true,
          riscaveis: () => [fecharDaPonte()],
          interactables: [ponte.portao!.trinco],
          minha: (x: number, z: number, pes: number) => noPatamar(x + DESVIO.x, z + DESVIO.z, pes + DESVIO.y),
          links: [{ id: 'escada3', at: { x: -21.6, z: -44.8, dx: 0, dz: 0 }, y: 0, vertical: true }],
        }
      : {}),
    skyHoles: [[HOLE.x, HOLE.z]],
    // (as salas que se veem daqui, quando existirem: a margem de lá pela arcada, o poço lá no fim; o motor só as desenha se a abertura estiver à vista)
    views: [
      { room: 'Do Lado de Lá', box: [-7.3, -1, -38, -6.5, 8.5, -2] }, // i18n-ok
      { room: 'Arrepio', box: [-7.3, -1, -14, -6.5, 8.5, -2] }, // i18n-ok
      { room: 'Sempre Embaixo da Luz', box: [-7.3, -1, -38, -6.5, 8.5, -20] }, // i18n-ok
      { room: 'Sempre Embaixo da Luz', box: [PONTE.xb, PONTE.bottom, PONTE.sZ, PONTE.xa, PONTE.roof, PONTE.nE] }, // i18n-ok (da ponte: o poço embaixo)
    ],
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#0e131d', near: 5, far: 33 }, // (o outro lado já fica no azul do vazio: é longe; o fundo da nave some nele)
    ambient: { color: 0x7e8eb4, intensity: 1.92 }, // (§268)
    boxes: [...boxes, ...kit.boxes, ...ponte.boxes],
    ambience: {
      size: 1,
      quiet: true,
      wind: (x) => Math.max(0, Math.min(1, (-x - 2.5) / 4)) * 0.45,
      // (e, enquanto o poço é daqui, a gota que cai do teto da boca no tabuleiro, do lado da luz)
      drips: [{ x: HOLE.x, y: 0, z: HOLE.z }, ...(comPoco ? [] : [{ x: -16.9, y: 0, z: PONTE.z - 0.62 }])],
      // (a galeria comprida devolve os passos: o eco do teto alto, um pouco mais longo que o da descida; o sonoplasta acerta)
      quarto: { shaft: 0.6, shaftT: 0.3 },
    },
    seguinte(t) {
      fechada = !t;
      ponte.plug.visible = fechada;
    },
    // A PONTE é o corredor da porta desta sala até a s6 (o motor só deixa a sala da porta vestir o corredor dela, §126.1). Ela é montada aqui, nas
    // coordenadas da sala (a mesma em jogo e sem a s6, quando não há corredor); o motor guarda só o caminho (`bare`: nem chão, nem parede, nem teto)
    dressCorridor(pts, _y, toRoom) {
      if (import.meta.env.DEV) {
        // (o caminho do motor tem de ser o da planta, que a ponte desenha: da ponta do corredor da porta para o leste, e para o norte até a s6)
        const q = pts.map(([x, z]) => toRoom(new THREE.Vector3(x, 0, z)));
        const want = [[PONTE.xa, PONTE.z], [PONTE.xt, PONTE.z], [PONTE.xt, PONTE.ze]];
        const ok = q.length === want.length && q.every((v, i) => Math.hypot(v.x - want[i][0], v.z - want[i][1]) < 0.05);
        if (!ok) console.warn('[A Varanda] o corredor até a s6 não é o da ponte (planta):', q.map((v) => [+v.x.toFixed(2), +v.z.toFixed(2)])); // i18n-ok
      }
      return { bare: true, plain: true, build() {} };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true)];
      if (plugIn) r.push([-1.4, Z1 - 0.1, 1.4, Z1 + 2]);
      r.push(...ponte.rects, ...(ponte.portao?.rects() ?? []));
      if (fechada) r.push(ponte.plugRect);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      const last = PIERS[PIERS.length - 1] - 0.5; // (daqui para o sul, a parede leste é fechada: a da porta)
      const XO = PX0 - 0.05; // (a face de fora da arcada)
      // 1. A PONTE: o corredor da porta, a boca do poço (o tabuleiro, o vazio) e o túnel de lá (rooms/c3ponte.ts)
      if (ponte.owns(p.x, p.z)) {
        ponte.clampDie(p, vel, R, b, fechada);
        return;
      }
      // 2. DENTRO DA GALERIA
      if (p.x >= (p.z < last ? X0 : PAR.x1)) {
        const top = p.z > PIERS[0] + 0.35 ? VEST.top : vaultY(p.x);
        if (p.y > top - R) b('y', top - R, -1);
        if (p.x > X1 - R) b('x', X1 - R, -1);
        if (p.z > Z1 - R) b('z', Z1 - R, -1);
        if (p.z < Z0 + R) b('z', Z0 + R, 1);
        // a parede leste fechada: o vestíbulo; e o trecho do fundo (a face da parede da porta fica em -7), menos o vão da porta
        if (p.z > VEST.z && p.x < PAR.x1 + R) b('x', PAR.x1 + R, 1);
        if (p.z < last && p.x < X0 + R && !(Math.abs(p.z - EXIT_Z) < DW - R && p.y < 2.6 - R)) b('x', X0 + R, 1);
        // a arcada: em cima do arco, parede
        if (p.z <= VEST.z && p.z >= last && p.x < PAR.x1 + R && p.y > arcadeY(p.z) - R) b('x', PAR.x1 + R, 1);
        return;
      }
      // 3. NA ESPESSURA DA ARCADA (entre o parapeito e a fenda): passa por baixo do arco e acima do parapeito (o parapeito é caixa); o resto é
      // parede, e o dado volta para o lado de onde veio
      if (p.z >= last && p.x > XO) {
        if (p.z > VEST.z || p.y > arcadeY(p.z) - R) {
          const voltaDentro = vel.x < 0 || (vel.x === 0 && p.x > (PAR.x1 + XO) / 2);
          if (voltaDentro) b('x', PAR.x1 + R, 1);
          else b('x', XO - R, -1);
        }
        return;
      }
      // 4. NA FENDA (o dado jogado por cima do parapeito: cai até o fundo e volta para a mão)
      if (p.y > FEN.roof - R) b('y', FEN.roof - R, -1);
      if (p.x < FEN.e + 0.4 + R) b('x', FEN.e + 0.4 + R, 1);
      if (p.y < -0.4 && p.x > -7.45 - R) b('x', -7.45 - R, -1);
      if (p.y >= -0.4 && p.z > VEST.z && p.x > XO - R) b('x', XO - R, -1);
      if (p.y >= -0.4 && p.z < last && p.x > X0 - 0.45 - R) b('x', X0 - 0.45 - R, -1);
      const zRib = FEN.n - ribBulge(p.x) - 0.45;
      if (p.z > zRib - R) b('z', zRib - R, -1);
      if (p.z < FEN.s + 0.4 + R && (p.x > PONTE.opW - 0.3 || p.x < PONTE.opE)) b('z', FEN.s + 0.4 + R, 1); // (no fim da fenda, a abertura para a boca do poço; a quina de rocha fica de fora)
    },
    // (a fenda: o fundo dela; o corredor da porta e a espessura da arcada são chão)
    groundY: (x, z) => ponte.floor(x, z) ?? (x < PX0 - 0.05 && z >= FEN.s - 0.5 ? FEN.bottom : 0),
    dieFloor: (x, z) => ponte.floor(x, z) ?? (x < PX0 - 0.05 && z >= FEN.s - 0.5 ? FEN.bottom : 0),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      mist.forEach((m, i) => m.offset.set(Math.sin(t * 0.05 + i) * 0.04, -t * (0.007 + i * 0.004)));
      // a chama do lampião respira
      if (lantern.visible) lantLight.intensity = (carrying ? 9 : 13) * (0.9 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1)); // (na mão, mais baixo: perto da parede ele acendia tudo)
      const here = ctx.here();
      // (por segurança: o parapeito e a arcada seguram o jogador; se um dia ele passar, o escuro e a volta à entrada, como na Vertigem)
      if (here && !falling && ctx.feetY() < -1.0) {
        falling = true;
        ctx.blackout(1.8, () => {
          ctx.toEntrance();
          falling = false;
        });
      }
      // OS PENSAMENTOS (narrador, 13/12; um respiro: nada explica nada). A fala não faz fila (a nova apaga a velha): 6 s entre um e outro
      if (here && t - tPensou > 6) {
        const p = ctx.player.pos;
        const bn = BANCOS[0];
        if (!pensouEle && fase === 'escreve' && T0 > 3) {
          // ele já risca há uns segundos do outro lado (e o 1º risco já voltou na parede de cá). O jogador o viu antes (o Poço, a Biblioteca):
          // força 0, não acrescenta nada à E3 (HISTORIA.md); "de novo" é a palavra do capítulo, e só isso
          pensouEle = true;
          tPensou = t;
          ctx.say([{ who: 'thought', text: T('Ele de novo.', 'Him again.', 'Otra vez él.') }], { block: false });
        } else if (!pensouBanco && p.x < -1.2 && p.x > -4.2 && Math.abs(p.z - bn.z) < 1.5) {
          // no banco da frente, entre ele e o parapeito, diante do vão: a vontade de ficar (os que ficaram na Casa, B4; o jogo nunca diz)
          pensouBanco = true;
          tPensou = t;
          ctx.say([{ who: 'thought', text: T('Daria para ficar aqui.', 'I could stay here.', 'Podría quedarme aquí.') }], { block: false });
        } else if (!pensouPonte && Math.abs(p.x - (PONTE.xa + PONTE.xb) / 2) < 1.6 && Math.abs(p.z - PONTE.z) < 1.2) {
          // (narrador, §203) no meio da ponte, a coluna do furo ao lado e 18 m de escuro embaixo. Responde à da s1 («Luz, lá no fim. Longe demais.»)
          pensouPonte = true;
          tPensou = t;
          ctx.say([{ who: 'thought', text: T('Agora a luz está perto. O chão, não.', "The light is close now. The ground isn't.", 'Ahora la luz está cerca. El suelo, no.') }], { block: false });
        }
      }
      if (fase === 'foi') return;
      // ele começa quando o jogador sai do vestíbulo (dali em diante ele está à vista pela arcada)
      if (fase === 'espera' && here && ctx.player.pos.z < -1.0) {
        fase = 'escreve';
        ft = 0;
      }
      if (fase !== 'espera') T0 += dt;
      ft += dt;
      giz.set(fase === 'espera' ? -1 : T0);
      eco.set(fase === 'espera' ? -1 : T0); // (os pontos do eco já nascem com o atraso)
      // (sonoplasta, §200) o giz dele riscando lá longe e o MESMO risco voltando na parede de cá, 1,7 s depois (fora da sala, só anda calado)
      if (fase !== 'espera') {
        for (; gizK < TL.length && T0 >= TL[gizK].t0; gizK++) if (here) ctx.sfx('giz', 'l' + gizK, GIZ_LA);
        for (; gizE < TL.length && T0 >= TL[gizE].t0 + ECO_ATRASO; gizE++) if (here) ctx.sfx('giz', 'p' + gizE, GIZ_CA);
      }
      const g = scribe.group;
      if (fase === 'espera' || fase === 'escreve') {
        scribe.animate(dt, t, { walk: 0, lean: 0.08, write: 1, writeAt: pulsoDe(fase === 'espera' ? handAt(0) : handAt(T0), contraPedra([0, 0, 1], 'giz'), 'giz'), headPitch: 0.12 });
        if (fase === 'escreve' && T0 > T_END + 0.2) {
          fase = 'olha';
          ft = 0;
        }
      } else if (fase === 'olha') {
        // (ele baixa a mão e fica um instante olhando o que escreveu)
        scribe.animate(dt, t, { walk: 0, lean: 0, write: 0, headPitch: 0.05 });
        if (ft > 2.4) {
          fase = 'pega';
          ft = 0;
        }
      } else if (fase === 'pega') {
        // vira um pouco para a esquerda (o leste: de costas para cá) e se abaixa até o lampião
        g.rotation.y = Math.PI + Math.min(1, ft / 0.7) * 0.45;
        scribe.animate(dt, t, { walk: 0, lean: ft < 1.0 ? 0.75 : 0, write: 0, headPitch: 0.3 });
        if (ft > 0.95 && !carrying) carrying = true;
        if (ft > 1.7) {
          fase = 'vira';
          ft = 0;
        }
      } else if (fase === 'vira') {
        // para o norte, para a porta do fundo do nicho, girando pelo leste (de costas para cá: ele não olha para quem olha)
        g.rotation.y = Math.PI + 0.45 + Math.min(1, ft / 1.0) * (Math.PI - 0.45);
        scribe.animate(dt, t, { walk: 0.3, lean: 0, write: 0, headPitch: 0 });
        if (ft > 1.0) {
          fase = 'anda';
          ft = 0;
        }
      } else if (fase === 'anda') {
        g.position.z = Math.min(NICHO.door, g.position.z + 0.85 * dt);
        scribe.animate(dt, t, { walk: 0.85, lean: 0, write: 0, headPitch: 0 });
        if (g.position.z >= NICHO.door - 0.001) {
          fase = 'entra';
          ft = 0;
        }
      } else if (fase === 'entra') {
        // vira para o leste e entra no escuro da porta; some nele (e a luz vai junto)
        g.rotation.y = 2 * Math.PI - Math.min(1, ft / 0.5) * (Math.PI / 2);
        if (ft > 0.4) g.position.x -= 0.8 * dt;
        scribe.animate(dt, t, { walk: 0.8, lean: 0, write: 0, headPitch: 0 });
        const k = Math.max(0, Math.min(1, (NICHO.x1 + 0.1 - g.position.x) / 1.1));
        scribe.setAlpha(1 - k);
        lantLight.intensity *= 1 - k;
        if (k > 0.6) lantern.visible = false;
        if (k >= 1) {
          fase = 'foi';
          scribe.setAlpha(0);
          lantLight.intensity = 0;
        }
      }
      // (o tema dele, docs/som_escrivao.md: do outro lado da fenda, enquanto se vê; baixo, que o giz e o risco repetido na parede de cá são o que a sala diz)
      if (fase !== 'espera' && (fase as string) !== 'foi' && ctx.player.pos.z < -1.0 && (fase !== 'entra' || ft < 1.0)) ctx.temaEscrivao?.('longe');
      setLantern();
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {},
    estado,
    // (num jogo carregado com esta sala para trás, ele já foi: os riscos de cá ficam)
    skip() {
      foi();
    },
    isSolved: () => true,
    dispose() {},
  };
}

// A CONTAGEM VELHA dele na parede do nicho (giz velho, cinza-amarelado, meio apagado): grupos de cinco em duas linhas, tortos, à mão. Nunca
// parecido com glifo: só riscos.
let oldTally: THREE.Texture | null = null;
function oldTallyTexture() {
  if (oldTally) return oldTally;
  const W = 48;
  const H = 36;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = 4123;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const dot = (x: number, y: number, keep: number) => {
    if (rnd() > keep) return;
    // (giz velho e fosco: claro demais, na luz do lampião de perto, virava dourado, que é a escrita acesa)
    g.fillStyle = rnd() < 0.35 ? '#6c695f' : '#8a867a';
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const group = (x0: number, y0: number, keep: number) => {
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * 2.6 + (rnd() - 0.5);
      for (let y = 0; y < 10; y++) dot(x + (rnd() - 0.5) * 0.6, y0 + y, keep);
    }
    for (let i = 0; i <= 11; i++) dot(x0 - 1 + i, y0 + 8 - i * 0.6, keep);
  };
  // (a linha de cima, mais nova; a de baixo, mais apagada)
  for (let k = 0; k < 3; k++) group(3 + k * 14, 3, 0.72 - k * 0.04);
  for (let k = 0; k < 3; k++) group(3 + k * 14, 21, 0.45 - k * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  oldTally = t;
  return t;
}
// a bruma: manchas largas e ralas que se repetem na vertical (a textura anda para cima)
function mistTexture(seed: number) {
  const S = 64;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  let s = 5301 + seed * 17;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i < 24; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 6 + rnd() * 14;
    for (const dy of [-S, 0, S])
      for (const dx of [-S, 0, S]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gr.addColorStop(0, `rgba(255,255,255,${0.1 + rnd() * 0.12})`);
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
      }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 1.5);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}
// (a bruma some nas pontas e em cima; mais densa embaixo, de onde ela sobe)
let edgeTex: THREE.Texture | null = null;
function mistEdge() {
  if (edgeTex) return edgeTex;
  const W = 64;
  const Hh = 32;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const u = Math.min(x, W - 1 - x) / (W * 0.12);
      const v = 1 - y / Hh;
      const k = Math.min(1, u) * Math.min(1, v * 1.8) * (0.3 + 0.7 * v);
      const c8 = Math.round(255 * Math.max(0, Math.min(1, k)));
      g.fillStyle = `rgb(${c8},${c8},${c8})`;
      g.fillRect(x, Hh - 1 - y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.LinearFilter;
  edgeTex = t;
  return t;
}
