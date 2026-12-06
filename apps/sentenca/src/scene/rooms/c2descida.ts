// O POÇO DE CARGA (a passagem entre o Tribunal e A Placa; DESIGN.md §122 e §123.1; docs/cap2/cena_entre_capitulos.md, opção B, §3, §4 e §8
// «Ao cenógrafo»). Sala sem puzzle, só com `?cap2=1`. É o cenário da cena entre os capítulos; fora dela, é só descer (e subir de volta).
// O LUGAR: o poço por onde a Casa descia a carga do capítulo 1 para o 2. Quadrado (7,2 m por dentro), 6,4 m do patamar ao fundo e mais 7 m de
// poço por cima dele. Entra-se por cima, num PATAMAR na beira; dali uma galeria corre pela parede da direita e pela do fundo até a cabeça da
// escada. A escada desce rente às paredes em TRÊS LANCES (esquerda, frente, direita), cada um com degraus e, do lado da parede, a RAMPA DE CARGA
// lisa por onde os trenós escorregavam (o ferro da borda gasto, a parede riscada na altura da carga). O último lance desce para o fundo, de frente
// para a porta de A Placa (a grade do corredor dela à vista do último degrau). No meio, a cisterna do fundo, com a água parada; de um ARCO lá em
// cima pende uma roda de ferro, e quatro correntes descem dela e do arco até a água.
// A ARQUITETURA MUDA DESCENDO (docs/cap2/arte.md §1): até a cinta de pedra a 3,4 m, é o capítulo 2 (pedra molhada e escorrida, pilar quadrado,
// viga reta, a porta com verga); acima, o capítulo 1 (cantaria seca, a entrada em arco, a mísula de arquinhos sob as galerias, o arco da roda).
// O lance de cima (o da esquerda) mostra a troca numa peça só: ele assenta numa VIGA sobre dois PILARES, e a alvenaria dele, por cima da viga,
// já é a do capítulo 1.
// A LUZ: uma fonte quente só, a tocha do patamar (com sombra: a do jogador desce pela parede com ele). Embaixo, frio (a luz que vem do corredor
// de A Placa é verde-cinza) e o brilho da água. LÁ NO ALTO, acima do patamar: aberturas estreitas e irregulares nas quatro paredes (seteiras,
// frestas, bocas de canaleta, buracos de pedra caída), cada uma com o fogo das salas do capítulo 1 tremendo atrás. Nenhuma redonda, nenhuma
// luz fria, e muitas e tortas demais para contar (nunca 21, 24 nem 6; não formam figura).
// A PALETA: a sala é do capítulo 1 em cima e do 2 embaixo (`chapter` muda com a altura dos pés, no patamar do meio de baixo, com folga para não
// piscar); a cena pode forçar um dos dois (`__c2descida().capitulo(n)`).
// AS CORRENTES têm corpo (DESIGN.md §124, chains.ts): nós ligados, presos no alto, batendo na pedra, na roda, no arco e umas nas outras.
// O que a cena usa (só em desenvolvimento): `__c2descida()` devolve os pontos (patamar, caminho, meio, fim), as correntes (os nós; `empurrar`
// dá o tranco; `conferir` mede se alguma entra em alguma coisa), a roda, a tocha e os pontos de pó solto nas bordas.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { drip, floorPlane, masonry, reliefMat, ST } from '../arch';
import { wedge } from './shell';
import { Batch, chainGeometry, perMeter, pesoMats, ringBolt, seep, tideLine, wetPatch } from '../peso';
import { makeHangingChains } from '../chains';
import { cargoCorridor } from '../corredorCarga';
import { fxClock, fxDim } from '../fx';
import type { PassageRig, Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const X0 = -3.6;
const X1 = 3.6;
const Z1 = 2; // a parede da entrada
const Z0 = -5.2; // a parede da porta
const TW = 0.45; // espessura das paredes
const TOP = 6.4; // o patamar e as galerias (a entrada)
const R = TOP / 3; // a queda de cada lance
const HT = 13.6; // o teto do poço
const MID = 3.4; // a cinta de pedra: abaixo, o capítulo 2; acima, o 1
const SW = 1.9; // a largura de cada faixa (lance, galeria, patamar)
const XI = X0 + SW; // a borda de dentro do lance da esquerda (-1,7)
const XJ = X1 - SW; // a borda de dentro do lance e da galeria da direita (1,7)
const ZF = Z1 - SW; // a borda de dentro do lance da frente (0,1)
const ZB = Z0 + SW; // a borda de dentro da galeria do fundo (-3,3)
const ZC = -3.2; // o pé do último lance (a 2 m da parede da porta)
const PX = 0.6; // a borda do patamar (de x = PX até a parede da direita)
const EX = 2.1; // a entrada (no patamar)
const DX = 2.3; // a porta do fundo (de frente para o último lance)
const PT = 0.18; // a espessura das muretas
const RAMP = 0.7; // a largura da rampa de carga (do lado da parede)
const NSTEP = 11;
const BEAM_X = -2.2; // a viga e os pilares do lance de cima
const PIERS_Z = [-2.3, 0.4];
const SUMP = { x0: -1.45, x1: 1.5, z0: -3.1, z1: -0.1, curb: 0.2, h: 0.55, water: -0.25, floor: -1.2 };
const ARCH = { z: -1.6, spring: 9.2, r: 3.6, thick: 0.45, depth: 0.55 };
const WHEEL = { y: 11.3, r: 0.9 };
const CHAIN_R = 0.1; // o raio de colisão das correntes (meia largura do elo)
// as alturas dos lances (contínuas: o passo segue a rampa; os degraus são o desenho)
const hA = (z: number) => TOP - R * clamp01((z - ZB) / (ZF - ZB)); // da cabeça (fundo) ao meio da frente
const hB = (x: number) => TOP - R - R * clamp01((x - XI) / (XJ - XI)); // da frente esquerda à frente direita
const hC = (z: number) => TOP - 2 * R - (TOP - 2 * R) * clamp01((ZF - z) / (ZF - ZC)); // da frente direita ao pé, no fundo
function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}
const inA = (x: number, z: number) => x < XI && z >= ZB && z < ZF;
const inL1 = (x: number, z: number) => x < XI && z >= ZF;
const inB = (x: number, z: number) => x >= XI && x < XJ && z >= ZF;
const inL2 = (x: number, z: number) => x >= XJ && z >= ZF;
const inC = (x: number, z: number) => x >= XJ && z >= ZC && z < ZF;
const inSump = (x: number, z: number) => x > SUMP.x0 && x < SUMP.x1 && z > SUMP.z0 && z < SUMP.z1;
// os chãos possíveis num ponto; o jogador fica no mais alto que estiver até 0,6 m acima dos pés
function floors(x: number, z: number): number[] {
  const out: number[] = [];
  const upper = (x >= XJ && z < Z1) || (x >= PX && z >= ZF) || z < ZB; // o patamar, a galeria da direita e a do fundo
  if (upper) out.push(TOP);
  if (inA(x, z)) out.push(hA(z), 0);
  else if (inL1(x, z)) out.push(TOP - R, 0);
  else if (inB(x, z)) out.push(hB(x));
  else if (inL2(x, z)) out.push(TOP - 2 * R);
  else if (inC(x, z)) out.push(hC(z));
  else out.push(0);
  return out;
}
function groundY(x: number, z: number, feet = 0) {
  const f = floors(x, z);
  let best = -Infinity;
  for (const h of f) if (h <= feet + 0.6 && h > best) best = h;
  return best === -Infinity ? Math.min(...f) : best;
}
// o dado: o chão de baixo e os lances maciços (o de cima é uma laje sobre a viga: as caixas seguram o dado nele)
function dieFloor(x: number, z: number) {
  if (inSump(x, z)) return SUMP.floor;
  if (inB(x, z)) return hB(x);
  if (inL2(x, z)) return TOP - 2 * R;
  if (inC(x, z)) return hC(z);
  return 0;
}
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const box3 = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function buildC2Descida(ctx: Ctx): Room {
  const kit = new Kit('crypt'); // (a pedra do capítulo 1: a entrada, as galerias, o arco)
  kit.lively = true;
  const M = pesoMats(680); // (a pedra do capítulo 2: o fundo)
  // a cantaria SECA do capítulo 1, no mesmo pixel e relevo das peças do capítulo 2 (a parede de cima, as capas, os degraus de cima)
  const M1 = {
    wall: reliefMat(masonry({ rows: [18, 28], blocks: [34, 72], seed: 691, theme: 'crypt', cracks: 0.16 }), 4.2),
    dressed: reliefMat(masonry({ rows: [24, 32], blocks: [48, 84], seed: 692, theme: 'crypt', tint: 1.1, cracks: 0.1 }), 2.4),
  };
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  // (toda pedra posta com `st` vira também uma caixa de verdade para as CORRENTES: o que se vê é o que elas não atravessam, DESIGN.md §124)
  const solids: Box[] = [];
  const st = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => {
    solids.push(box3(x0, y0, z0, x1, y1, z1));
    return B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  };
  const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    return m;
  };

  // ══ AS PAREDES: o capítulo 2 até a cinta (MID), o 1 por cima ══
  // os lados (inteiros, com espessura)
  for (const [x, s] of [[X0, -1], [X1, 1]] as const) {
    st(x + (s < 0 ? -TW : 0), 0, Z0 - TW, x + (s < 0 ? 0 : TW), MID, Z1 + TW, M.wall);
    st(x + (s < 0 ? -TW : 0), MID, Z0 - TW, x + (s < 0 ? 0 : TW), HT, Z1 + TW, M1.wall);
  }
  // a frente: embaixo, cheia (pedra molhada até a cinta, seca até o patamar); em cima, a entrada em arco (do patamar ao teto)
  st(X0, 0, Z1, X1, MID, Z1 + TW, M.wall);
  st(X0, MID, Z1, X1, TOP, Z1 + TW, M1.wall);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: TOP, h: HT - TOP, wallMat: M1.wall, uvScale: ST, thick: TW, frame: entryFrame('F', EX, X0, X1, Z0, Z1) });
  // o fundo: embaixo, a porta para A Placa (pedra molhada até a cinta), por cima a cantaria seca
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: MID, lamps: 1, connected: true, theme: 'umida', wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', DX, X0, X1, Z0, Z1) });
  const doorLight = kit.emitters[kit.emitters.length - 1]; // (a luz do corredor da porta: aqui ela é fria, a de A Placa que chega pelo corredor)
  door.setOpen(1);
  doorLight.color = 0x9ab8ae;
  doorLight.intensity = 20;
  st(X0, MID, Z0 - TW, X1, HT, Z0, M1.wall);
  boxes.push(box3(DX - 1.25, 0, Z0, DX - 0.95, MID, Z0 + 0.3), box3(DX + 0.95, 0, Z0, DX + 1.25, MID, Z0 + 0.3), box3(DX - 1.25, 2.65, Z0, DX + 1.25, MID, Z0 + 0.3));
  // A PORTA COM VERGA (capítulo 2): ombreiras de pedra lavrada molhada e uma verga reta e grossa por cima do arco (o arco de sempre fica dentro)
  for (const s of [-1, 1]) st(DX + s * 1.25 - 0.17, 0, Z0, DX + s * 1.25 + 0.17, 2.95, Z0 + 0.22, M.dressed);
  st(DX - 1.6, 2.95, Z0, DX + 1.6, 3.35, Z0 + 0.26, M.dressed);
  // (as ombreiras e a verga seguram o jogador e o dado: §124)
  for (const s of [-1, 1]) boxes.push(box3(DX + s * 1.25 - 0.17, 0, Z0, DX + s * 1.25 + 0.17, 2.95, Z0 + 0.22));
  boxes.push(box3(DX - 1.6, 2.95, Z0, DX + 1.6, 3.35, Z0 + 0.26));
  rects.push([DX - 1.42, Z0, DX - 1.08, Z0 + 0.22], [DX + 1.08, Z0, DX + 1.42, Z0 + 0.22]);
  // A CINTA DE PEDRA a 3,4 m, em volta das quatro paredes: onde a Casa de baixo encontra a de cima
  st(X0, MID - 0.06, Z0, X0 + 0.12, MID + 0.16, Z1, M.dressed);
  st(X1 - 0.12, MID - 0.06, Z0, X1, MID + 0.16, Z1, M.dressed);
  st(X0, MID - 0.06, Z0, X1, MID + 0.16, Z0 + 0.12, M.dressed);
  st(X0, MID - 0.06, Z1 - 0.12, X1, MID + 0.16, Z1, M.dressed);
  boxes.push(box3(X0, MID - 0.06, Z0, X0 + 0.12, MID + 0.16, Z1), box3(X1 - 0.12, MID - 0.06, Z0, X1, MID + 0.16, Z1), box3(X0, MID - 0.06, Z0, X1, MID + 0.16, Z0 + 0.12), box3(X0, MID - 0.06, Z1 - 0.12, X1, MID + 0.16, Z1));
  // o teto, no escuro (lajes da cantaria)
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), perMeter(M1.wall));
    c.rotation.x = Math.PI / 2;
    c.position.set(0, HT, (Z0 + Z1) / 2);
    kit.add(c);
  }

  // ══ O FUNDO: o chão molhado em volta da cisterna; a cisterna, com o meio-fio de pedra lavrada e a água parada ══
  {
    const ox0 = SUMP.x0 - SUMP.curb;
    const ox1 = SUMP.x1 + SUMP.curb;
    const oz0 = SUMP.z0 - SUMP.curb;
    const oz1 = SUMP.z1 + SUMP.curb;
    for (const [a, b, c, d] of [[X0, X1, Z0, oz0], [X0, X1, oz1, Z1], [X0, ox0, oz0, oz1], [ox1, X1, oz0, oz1]] as const) kit.add(floorPlane(a, b, c, d, 0, M.floor, 2 * ST));
    // o meio-fio (a capa avança um dedo para dentro) e as paredes de dentro, até o fundo
    for (const [a, b, c, d] of [[ox0, ox1, oz0, SUMP.z0], [ox0, ox1, SUMP.z1, oz1], [ox0, SUMP.x0, SUMP.z0, SUMP.z1], [SUMP.x1, ox1, SUMP.z0, SUMP.z1]] as const) {
      st(a, 0, c, b, SUMP.h - 0.1, d, M.dressed);
      st(a - 0.04, SUMP.h - 0.1, c - 0.04, b + 0.04, SUMP.h, d + 0.04, M.dressed);
      boxes.push(box3(a, SUMP.floor, c, b, SUMP.h, d));
    }
    for (const [a, b, c, d] of [[SUMP.x0, SUMP.x1, SUMP.z0, SUMP.z0 + 0.05], [SUMP.x0, SUMP.x1, SUMP.z1 - 0.05, SUMP.z1], [SUMP.x0, SUMP.x0 + 0.05, SUMP.z0, SUMP.z1], [SUMP.x1 - 0.05, SUMP.x1, SUMP.z0, SUMP.z1]] as const) st(a, SUMP.floor, c, b, 0, d, M.wall);
    rects.push([ox0, oz0, ox1, oz1, SUMP.h + 0.2]);
    kit.contact((ox0 + ox1) / 2, (oz0 + oz1) / 2, ox1 - ox0 + 0.9, oz1 - oz0 + 0.9);
    // a água: escura e lisa, pega o reflexo da tocha lá de cima (o brilho anda com o jogador)
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(SUMP.x1 - SUMP.x0 - 0.1, SUMP.z1 - SUMP.z0 - 0.1),
      new THREE.MeshPhongMaterial({ color: 0x121c1b, specular: 0x3a4c5c, shininess: 60 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set((SUMP.x0 + SUMP.x1) / 2, SUMP.water, (SUMP.z0 + SUMP.z1) / 2);
    water.userData.noShadow = true;
    kit.group.add(water);
    // a linha da água velha por dentro do meio-fio (a cisterna já esteve cheia até a boca)
    for (const [ax, az, bx, bz, nx, nz] of [[SUMP.x0, SUMP.z0, SUMP.x1, SUMP.z0, 0, 1], [SUMP.x0, SUMP.z1, SUMP.x1, SUMP.z1, 0, -1], [SUMP.x0, SUMP.z0, SUMP.x0, SUMP.z1, 1, 0], [SUMP.x1, SUMP.z0, SUMP.x1, SUMP.z1, -1, 0]] as const)
      tideLine(kit, ax + nx * 0.05, az + nz * 0.05, bx + nx * 0.05, bz + nz * 0.05, SUMP.water, nx, nz, 0.4);
  }

  // ══ OS LANCES: degraus + a rampa de carga do lado da parede + a mureta do lado do poço ══
  // `run`: o eixo em que o lance anda ('x' ou 'z'), de s0 (a ponta alta, y0) a s1 (a ponta baixa, y1); `a`..`b` = a faixa atravessada (da parede,
  // `wall`, até a borda de dentro); `base` = de onde a alvenaria do lance sobe; `body`/`tread` = os materiais (o lance de cima é do capítulo 1)
  const flight = (o: { run: 'x' | 'z'; s0: number; s1: number; y0: number; y1: number; wall: number; inner: number; base: number; body: THREE.Material; tread: THREE.Material }) => {
    const dirIn = Math.sign(o.inner - o.wall); // da parede para dentro
    const rampEnd = o.wall + dirIn * RAMP;
    const parA = o.inner - dirIn * PT;
    const L = o.s1 - o.s0;
    const yAt = (s: number) => o.y0 + (o.y1 - o.y0) * clamp01((s - o.s0) / L);
    // monta uma caixa no espaço do lance: s (ao longo), c (atravessado), y
    const bx = (sa: number, sb: number, ca: number, cb: number, ya: number, yb: number, mat: THREE.Material) => {
      const [s0, s1] = [Math.min(sa, sb), Math.max(sa, sb)];
      const [c0, c1] = [Math.min(ca, cb), Math.max(ca, cb)];
      if (o.run === 'z') st(c0, ya, s0, c1, yb, s1, mat);
      else st(s0, ya, c0, s1, yb, c1, mat);
      return o.run === 'z' ? box3(c0, ya, s0, c1, yb, s1) : box3(s0, ya, c0, s1, yb, c1);
    };
    // os degraus: o mais alto rente ao patamar de cima, o mais baixo um degrau acima do de baixo (como `stairs`)
    const rise = (o.y0 - o.y1) / NSTEP;
    const dir = Math.sign(L);
    for (let k = 0; k < NSTEP; k++) {
      const sa = o.s1 - (L * k) / NSTEP; // da ponta baixa para a alta
      const sb = o.s1 - (L * (k + 1)) / NSTEP;
      const top = o.y1 + rise * (k + 1);
      const sb0 = bx(sa, sb, rampEnd, parA, o.base, top - 0.07, o.body);
      sb0.max.y = top; // (a caixa do degrau vai até o piso de pedra lavrada, que fica por cima: §124)
      boxes.push(sb0);
      // o piso de pedra lavrada, saliente na frente (o focinho, virado para a ponta baixa)
      bx(sa + dir * 0.05, sb, rampEnd, parA, top - 0.07, top, o.tread);
    }
    // a rampa de carga: uma laje lisa, inclinada, do lado da parede, com o ferro na borda de dentro (onde o trenó corria)
    const ca = Math.min(o.wall, rampEnd);
    const cb = Math.max(o.wall, rampEnd);
    const rampTop = perMeter(o.tread as THREE.MeshLambertMaterial, 2);
    const rampSide = perMeter(o.body as THREE.MeshLambertMaterial, 2);
    const sMin = Math.min(o.s0, o.s1);
    const sMax = Math.max(o.s0, o.s1);
    kit.add(o.run === 'z' ? wedge(ca, sMin, cb, sMax, (_x, z) => yAt(z), rampSide, rampTop, o.base) : wedge(sMin, ca, sMax, cb, (x) => yAt(x), rampSide, rampTop, o.base));
    for (let k = 0; k < 6; k++) {
      const s0 = o.s0 + (L * k) / 6;
      const s1 = o.s0 + (L * (k + 1)) / 6;
      const y = Math.max(yAt(s0), yAt(s1));
      boxes.push(o.run === 'z' ? box3(ca, o.base, Math.min(s0, s1), cb, y, Math.max(s0, s1)) : box3(Math.min(s0, s1), o.base, ca, Math.max(s0, s1), y, cb));
    }
    // o ferro da borda: uma chapa fina que acompanha a rampa (o brilho dela é o do uso)
    {
      const p0 = o.run === 'z' ? V(rampEnd - dirIn * 0.03, o.y0 + 0.02, o.s0) : V(o.s0, o.y0 + 0.02, rampEnd - dirIn * 0.03);
      const p1 = o.run === 'z' ? V(rampEnd - dirIn * 0.03, o.y1 + 0.02, o.s1) : V(o.s1, o.y1 + 0.02, rampEnd - dirIn * 0.03);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, p0.distanceTo(p1)), M.iron);
      m.position.copy(p0).lerp(p1, 0.5);
      m.lookAt(p1);
      B.add(m);
    }
    // a mureta do lado do poço (com a capa um pouco mais larga), da base até 0,95 m acima do lance
    const pa = Math.min(parA, o.inner);
    const pb = Math.max(parA, o.inner);
    const cap = rampTop;
    const side = rampSide;
    const ext = 0.08;
    if (o.run === 'z') {
      kit.add(wedge(pa, sMin, pb, sMax, (_x, z) => yAt(z) + 0.87, side, cap, o.base));
      kit.add(wedge(pa - 0.04, sMin, pb + 0.04, sMax + (dir > 0 ? ext : 0), (_x, z) => yAt(Math.min(sMax, z)) + 0.95, cap, cap, (_x, z) => yAt(Math.min(sMax, z)) + 0.86));
    } else {
      kit.add(wedge(sMin, pa, sMax, pb, (x) => yAt(x) + 0.87, side, cap, o.base));
      kit.add(wedge(sMin, pa - 0.04, sMax + (dir > 0 ? ext : 0), pb + 0.04, (x) => yAt(Math.min(sMax, x)) + 0.95, cap, cap, (x) => yAt(Math.min(sMax, x)) + 0.86));
    }
    for (let k = 0; k < 6; k++) {
      const s0 = o.s0 + (L * k) / 6;
      const s1 = o.s0 + (L * (k + 1)) / 6;
      const y = Math.max(yAt(s0), yAt(s1)) + 0.95;
      boxes.push(o.run === 'z' ? box3(pa, o.base, Math.min(s0, s1), pb, y, Math.max(s0, s1)) : box3(Math.min(s0, s1), o.base, pa, Math.max(s0, s1), y, pb));
    }
    // a parede riscada pela carga: na altura de um fardo, ao longo da rampa, inclinada com ela
    const slope = Math.atan2(Math.abs(o.y1 - o.y0), Math.abs(L));
    for (let k = 0; k < 3; k++) {
      const s = o.s0 + L * (0.2 + k * 0.3);
      const y = yAt(s) + 0.42;
      if (o.run === 'z') kit.decal(1.3, 0.34, 'c2scrape', scrapeTexture, o.wall + dirIn * 0.013, y, s, 0, dirIn > 0 ? Math.PI / 2 : -Math.PI / 2, slope);
      else kit.decal(1.3, 0.34, 'c2scrape', scrapeTexture, s, y, o.wall + dirIn * 0.013, 0, dirIn < 0 ? Math.PI : 0, slope);
    }
    return { yAt, parA };
  };
  // A: o lance de cima, na parede da esquerda, do fundo (cabeça, em TOP) para a frente; assenta na viga (MID): capítulo 1
  flight({ run: 'z', s0: ZB, s1: ZF, y0: TOP, y1: TOP - R, wall: X0, inner: XI, base: MID, body: M1.wall, tread: M1.dressed });
  // B: o do meio, na parede da frente, da esquerda para a direita; maciço até o chão
  flight({ run: 'x', s0: XI, s1: XJ, y0: TOP - R, y1: TOP - 2 * R, wall: Z1, inner: ZF, base: 0, body: M.wall, tread: M.dressed });
  // C: o último, na parede da direita, da frente para o fundo, de frente para a porta; maciço
  flight({ run: 'z', s0: ZF, s1: ZC, y0: TOP - 2 * R, y1: 0, wall: X1, inner: XJ, base: 0, body: M.wall, tread: M.dressed });
  // os patamares dos cantos: L1 (frente esquerda, sobre a viga) e L2 (frente direita, maciço)
  st(X0, MID, ZF, XI, TOP - R - 0.07, Z1, M1.wall);
  st(X0, TOP - R - 0.07, ZF, XI, TOP - R, Z1, M1.dressed);
  boxes.push(box3(X0, MID, ZF, XI, TOP - R, Z1));
  st(XJ, 0, ZF, X1, TOP - 2 * R - 0.07, Z1, M.wall);
  st(XJ, TOP - 2 * R - 0.07, ZF, X1, TOP - 2 * R, Z1, M.dressed);
  boxes.push(box3(XJ, 0, ZF, X1, TOP - 2 * R, Z1));
  // as muretas dos cantos, do lado do poço (fecham a quina entre um lance e o outro)
  st(XI - PT, MID, ZF, XI, TOP - R + 0.95, ZF + PT, M1.wall);
  st(XJ, 0, ZF, XJ + PT, TOP - 2 * R + 0.95, ZF + PT, M.wall);
  boxes.push(box3(XI - PT, MID, ZF, XI, TOP - R + 0.95, ZF + PT), box3(XJ, 0, ZF, XJ + PT, TOP - 2 * R + 0.95, ZF + PT));
  // O QUE SEGURA O LANCE DE CIMA (capítulo 2, embaixo): uma viga reta de pedra lavrada de parede a parede, sobre dois pilares quadrados; por
  // cima dela, a alvenaria do lance já é a do capítulo 1
  {
    const bw = 0.6;
    const bh = 0.55;
    st(BEAM_X - bw / 2, MID - bh, Z0, BEAM_X + bw / 2, MID, Z1, M.dressed);
    boxes.push(box3(BEAM_X - bw / 2, MID - bh, Z0, BEAM_X + bw / 2, MID, Z1));
    for (const z of [Z0, Z1]) {
      const s = z === Z0 ? 1 : -1;
      for (const [d, h, w, y] of [[0.4, 0.18, 0.86, MID - bh - 0.09], [0.24, 0.16, 0.7, MID - bh - 0.26]] as const) {
        st(BEAM_X - w / 2, y - h / 2, z + (s > 0 ? 0 : -d), BEAM_X + w / 2, y + h / 2, z + (s > 0 ? d : 0), M.dressed);
        boxes.push(box3(BEAM_X - w / 2, y - h / 2, z + (s > 0 ? 0 : -d), BEAM_X + w / 2, y + h / 2, z + (s > 0 ? d : 0))); // (as mísulas da viga, §124)
      }
    }
    // a rachadura que a viga levou no vão do meio, e o estribo de ferro que a Casa pôs nela
    const cz = -1.0;
    for (const sx of [-1, 1]) {
      B.add(placed(new THREE.BoxGeometry(0.04, bh * 0.62, 0.2), M.iron, BEAM_X + sx * (bw / 2 + 0.02), MID - bh * 0.69, cz));
      for (const t of [0.12, 0.44]) B.add(placed(new THREE.BoxGeometry(0.06, 0.06, 0.06), M.iron, BEAM_X + sx * (bw / 2 + 0.04), MID - bh + bh * t, cz));
    }
    B.add(placed(new THREE.BoxGeometry(bw + 0.06, 0.04, 0.2), M.iron, BEAM_X, MID - bh - 0.02, cz));
    boxes.push(box3(BEAM_X - bw / 2 - 0.07, MID - bh - 0.04, cz - 0.1, BEAM_X + bw / 2 + 0.07, MID, cz + 0.1)); // (o estribo)
    for (const pz of PIERS_Z) {
      const w = 0.7;
      const top = MID - bh;
      st(BEAM_X - w / 2 - 0.1, 0, pz - w / 2 - 0.1, BEAM_X + w / 2 + 0.1, 0.24, pz + w / 2 + 0.1, M.dressed);
      st(BEAM_X - w / 2 - 0.04, 0.24, pz - w / 2 - 0.04, BEAM_X + w / 2 + 0.04, 0.38, pz + w / 2 + 0.04, M.dressed);
      st(BEAM_X - w / 2, 0.38, pz - w / 2, BEAM_X + w / 2, top - 0.34, pz + w / 2, M.drum);
      st(BEAM_X - w / 2 - 0.06, top - 0.34, pz - w / 2 - 0.06, BEAM_X + w / 2 + 0.06, top - 0.2, pz + w / 2 + 0.06, M.dressed);
      st(BEAM_X - w / 2 - 0.14, top - 0.2, pz - w / 2 - 0.14, BEAM_X + w / 2 + 0.14, top, pz + w / 2 + 0.14, M.dressed);
      boxes.push(box3(BEAM_X - w / 2 - 0.1, 0, pz - w / 2 - 0.1, BEAM_X + w / 2 + 0.1, top, pz + w / 2 + 0.1));
      rects.push([BEAM_X - w / 2 - 0.1, pz - w / 2 - 0.1, BEAM_X + w / 2 + 0.1, pz + w / 2 + 0.1, top]);
      kit.contact(BEAM_X, pz, w + 1.2, w + 1.2);
    }
  }

  // ══ AS GALERIAS DE CIMA (capítulo 1): o patamar, a galeria da direita e a do fundo, lajes sobre a mísula de arquinhos ══
  {
    const sl = 0.35;
    st(XJ, TOP - sl, Z0, X1, TOP, Z1, M1.dressed); // a galeria da direita (e o patamar, na frente)
    st(PX, TOP - sl, ZF, XJ, TOP, Z1, M1.dressed); // o resto do patamar
    st(X0, TOP - sl, Z0, XJ, TOP, ZB, M1.dressed); // a galeria do fundo
    boxes.push(box3(XJ, TOP - sl, Z0, X1, TOP, Z1), box3(PX, TOP - sl, ZF, XJ, TOP, Z1), box3(X0, TOP - sl, Z0, XJ, TOP, ZB));
    // a beira: um meio-fio de pedra lavrada e, por cima, o GUARDA-CORPO de ferro (o poço é estreito, 3,4 m de vão: uma mureta cheia escondia o
    // fundo de quem está na beira; entre as barras se vê a água, os lances e as correntes, como no patamar da sala de estilo)
    const par = (x0: number, z0: number, x1: number, z1: number) => {
      st(x0, TOP, z0, x1, TOP + 0.24, z1, M1.dressed);
      const alongX = x1 - x0 > z1 - z0;
      const L = alongX ? x1 - x0 : z1 - z0;
      const n = Math.max(1, Math.round(L / 0.85));
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      for (let k = 0; k <= n; k++) {
        const t = (alongX ? x0 : z0) + 0.06 + ((L - 0.12) * k) / n;
        const px = alongX ? t : cx;
        const pz = alongX ? cz : t;
        B.add(placed(new THREE.BoxGeometry(0.07, 0.72, 0.07), M.iron, px, TOP + 0.24 + 0.36, pz)); // o pilarete
        B.add(placed(new THREE.BoxGeometry(0.12, 0.05, 0.12), M.ironDark, px, TOP + 0.26, pz)); // a sapata chumbada
      }
      B.add(placed(new THREE.BoxGeometry(alongX ? L : 0.09, 0.06, alongX ? 0.09 : L), M.iron, cx, TOP + 0.95, cz)); // o corrimão
      B.add(placed(new THREE.BoxGeometry(alongX ? L : 0.035, 0.035, alongX ? 0.035 : L), M.ironDark, cx, TOP + 0.6, cz)); // a travessa
      boxes.push(box3(x0, TOP, z0, x1, TOP + 0.95, z1));
      rects.push([x0, z0, x1, z1, TOP + 0.95, TOP]);
    };
    par(PX, ZF, PX + PT, Z1); // a beira do patamar (sobre o lance da frente)
    par(PX, ZF, XJ + PT, ZF + PT); // a beira do patamar (sobre o poço)
    par(XJ, ZB - PT, XJ + PT, ZF + PT); // a galeria da direita
    par(XI - PT, ZB - PT, XJ + PT, ZB); // a galeria do fundo
    // A MÍSULA DE ARQUINHOS: a faixa sob a borda de cada laje, com arquinhos entre dentes de pedra (o capítulo 1 segurando as galerias)
    const arcade = (len: number) => {
      const H = 0.6;
      const bay = 0.95;
      const n = Math.max(1, Math.round(len / bay));
      const bw = len / n;
      const tooth = 0.2;
      const r = (bw - tooth) / 2;
      const sh = new THREE.Shape();
      sh.moveTo(0, H);
      sh.lineTo(len, H);
      sh.lineTo(len, 0);
      for (let k = n - 1; k >= 0; k--) {
        const x1 = (k + 1) * bw - tooth / 2;
        const x0 = k * bw + tooth / 2;
        sh.lineTo(x1, 0);
        sh.lineTo(x1, 0.12);
        sh.absarc((x0 + x1) / 2, 0.12, r, 0, Math.PI, false);
        sh.lineTo(x0, 0);
      }
      sh.lineTo(0, 0);
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 8 });
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / ST, uv.getY(i) / ST);
      return g;
    };
    const arcMat = perMeter(M1.dressed);
    const y = TOP - sl - 0.6;
    // (a faixa sai no plano xy, extrudada em +z: gira para cada borda)
    const put = (g: THREE.BufferGeometry, x: number, z: number, ry: number) => {
      const m = new THREE.Mesh(g, arcMat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      B.add(m);
    };
    put(arcade(ZF - ZB), XJ, ZF, Math.PI / 2); // sob a galeria da direita (de frente para o poço)
    put(arcade(XJ - X0), X0, ZB - 0.3, 0); // sob a galeria do fundo
    put(arcade(XJ - PX), PX, ZF, 0); // sob as duas beiras do patamar
    put(arcade(Z1 - ZF), PX, Z1, Math.PI / 2);
    // (a mísula de arquinhos segura o dado e as correntes: a faixa de 60 cm sob a borda de cada laje, §124)
    for (const b of [box3(XJ, y, ZB, XJ + 0.3, y + 0.6, ZF), box3(X0, y, ZB - 0.3, XJ, y + 0.6, ZB), box3(PX, y, ZF, XJ, y + 0.6, ZF + 0.3), box3(PX, y, ZF, PX + 0.3, y + 0.6, Z1)]) {
      boxes.push(b);
      solids.push(b);
    }
  }

  // ══ O ARCO LÁ EM CIMA (capítulo 1) e a RODA de ferro que pende dele, com as quatro correntes até a água ══
  // (as correntes que pendem: onde cada uma se prende e o comprimento até a ponta, dentro da água; a física vem depois do bake, com as caixas)
  const hangs: { pivot: THREE.Vector3; length: number }[] = [];
  const wheel = new THREE.Group();
  {
    // as aduelas: pedras de verdade, uma a uma, com a junta entre elas (de longe lê como arco de pedra, não como um tubo)
    const N = 17;
    const rm = ARCH.r + ARCH.thick / 2;
    const seg = (Math.PI * rm) / N;
    for (let k = 0; k < N; k++) {
      const a = Math.PI - ((k + 0.5) / N) * Math.PI;
      const m = new THREE.Mesh(new THREE.BoxGeometry(seg * 0.93, ARCH.thick, ARCH.depth), M1.dressed);
      m.position.set(Math.cos(a) * rm, ARCH.spring + Math.sin(a) * rm, ARCH.z);
      m.rotation.z = a - Math.PI / 2;
      B.add(m);
    }
    // as impostas nas paredes, onde o arco nasce
    for (const s of [-1, 1]) {
      st(s < 0 ? X0 : X1 - 0.3, ARCH.spring - 0.3, ARCH.z - 0.42, s < 0 ? X0 + 0.3 : X1, ARCH.spring, ARCH.z + 0.42, M1.dressed);
      boxes.push(box3(s < 0 ? X0 : X1 - 0.3, ARCH.spring - 0.3, ARCH.z - 0.42, s < 0 ? X0 + 0.3 : X1, ARCH.spring, ARCH.z + 0.42));
    }
    // a roda: aro com o canal da corrente, seis raios, cubo e eixo; gira no plano yz (o eixo corre em x), pendurada da chave do arco por duas
    // chapas de ferro
    wheel.position.set(0, WHEEL.y, ARCH.z);
    const parts: THREE.BufferGeometry[] = [];
    const add = (g: THREE.BufferGeometry, rz = 0, px = 0) => {
      const gg = (g.index ? g.toNonIndexed() : g).applyMatrix4(new THREE.Matrix4().compose(V(px, 0, 0), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rz), V(1, 1, 1)));
      gg.deleteAttribute('uv');
      parts.push(gg);
    };
    add(new THREE.TorusGeometry(WHEEL.r, 0.07, 6, 28));
    add(new THREE.TorusGeometry(WHEEL.r - 0.03, 0.05, 4, 28), 0, 0);
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.07, WHEEL.r * 2 - 0.1, 0.06), (i * Math.PI) / 3);
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 8).rotateX(Math.PI / 2));
    const wm = new THREE.Mesh(mergeAll(parts), M.iron);
    wm.rotation.y = Math.PI / 2;
    wheel.add(wm);
    kit.group.add(wheel);
    const crown = ARCH.spring + ARCH.r; // o intradorso na chave
    B.add(placed(new THREE.CylinderGeometry(0.05, 0.05, 0.56, 6).rotateZ(Math.PI / 2), M.ironDark, 0, WHEEL.y, ARCH.z));
    solids.push(box3(-0.28, WHEEL.y - 0.05, ARCH.z - 0.05, 0.28, WHEEL.y + 0.05, ARCH.z + 0.05)); // (o eixo)
    for (const s of [-1, 1]) {
      const h = crown - WHEEL.y + 0.1;
      B.add(placed(new THREE.BoxGeometry(0.05, h, 0.24), M.ironDark, s * 0.22, WHEEL.y + h / 2 - 0.1, ARCH.z));
      B.add(placed(new THREE.BoxGeometry(0.14, 0.05, 0.5), M.iron, s * 0.22, crown - 0.02, ARCH.z));
      solids.push(box3(s * 0.22 - 0.025, WHEEL.y - 0.1, ARCH.z - 0.12, s * 0.22 + 0.025, crown, ARCH.z + 0.12)); // (as chapas que seguram a roda)
    }
    // a corrente por cima da roda (parada) e as duas pontas que descem; e mais duas, de argolas no intradorso do arco
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI;
      arc.push(V(0, WHEEL.y + Math.sin(a) * (WHEEL.r + 0.05), ARCH.z + Math.cos(a) * (WHEEL.r + 0.05)));
    }
    const ca = new THREE.Mesh(chainGeometry(arc, 0.22, 0.042), M.iron);
    ca.userData.merge = true;
    kit.group.add(ca);
    const bottom = SUMP.water - 0.7; // (a ponta some dentro da água)
    const hang = (x: number, y: number, z: number) => hangs.push({ pivot: V(x, y, z), length: y - bottom });
    hang(0, WHEEL.y, ARCH.z - WHEEL.r - 0.05);
    hang(0, WHEEL.y, ARCH.z + WHEEL.r + 0.05);
    for (const s of [-1, 1]) {
      const x = s * 0.85;
      const y = ARCH.spring + Math.sqrt(ARCH.r * ARCH.r - x * x) - 0.05;
      const ring = placed(new THREE.TorusGeometry(0.1, 0.025, 5, 10), M.iron, x, y - 0.05, ARCH.z);
      ring.rotation.y = Math.PI / 2;
      B.add(ring);
      hang(x, y - 0.14, ARCH.z);
    }
  }

  // ══ LÁ NO ALTO: o fogo das salas acesas do capítulo 1, por aberturas tortas nas quatro paredes ══
  const glow = fireOpenings(kit);

  // ══ A LUZ: a tocha do patamar (a única fonte quente; com sombra) ══
  const nBefore = kit.group.children.length;
  kit.torch(X1 - 0.05, TOP + 1.85, 0.85, -1, 0, 0.6, 0xff9a3c, 34);
  const torchLight = kit.emitters[kit.emitters.length - 1];
  torchLight.range = 16; // (ela ilumina o poço inteiro, até a porta lá embaixo)
  const torchFlame = kit.group.children.slice(nBefore).find((o) => (o as THREE.Sprite).isSprite) as THREE.Sprite | undefined;
  kit.soot(X1, TOP + 2.35, 0.85, -1, 0, 0.75, 1.5);

  // ══ O DESGASTE (com o porquê) ══
  // embaixo: a linha da água velha nas paredes (a cisterna já transbordou), mais alta no canto do fundo, que é o mais baixo
  tideLine(kit, X0, Z0, X1, Z0, 0, 0, 1, 0.95);
  tideLine(kit, X0, Z0, X0, Z1, 0, 1, 0, 0.8);
  tideLine(kit, X1, Z0, X1, ZC - 0.1, 0, -1, 0, 0.9);
  // os escorridos: a água desce das juntas das galerias pela pedra de baixo (a de cima é seca: o fogo lá em cima seca o ar)
  seep(kit, X0, MID - 0.05, -4.3, 1, 0, 2.6, 0.55);
  seep(kit, -0.6, MID - 0.05, Z0, 0, 1, 2.8, 0.6);
  seep(kit, X1, MID - 0.05, -4.1, -1, 0, 2.4, 0.5);
  seep(kit, X0, MID - 0.05, 1.1, 1, 0, 2.2, 0.5);
  wetPatch(kit, -2.4, 0, -4.4, 1.6, 1.0, 4, 0.2);
  wetPatch(kit, 2.6, 0, -4.0, 1.2, 1.0, 6, -0.3);
  wetPatch(kit, -2.9, 0, 1.2, 1.1, 1.3, 8, 0.5);
  // as gotas: da galeria do fundo para a cisterna e da galeria da direita para o pé da escada
  const d1 = drip(kit.group, 0.9, TOP - 0.37, -3.0, 3.1, SUMP.water);
  const d2 = drip(kit.group, 3.0, TOP - 0.37, -4.4, 4.3, 0);
  upd.push((_dt, t) => {
    d1(t);
    d2(t);
  });
  // a fuligem velha das tochas de antes, no alto (as argolas vazias): a casa já desceu carga com mais luz
  for (const [x, y, z, nx] of [[X0, TOP - R + 1.4, 1.2, 1], [X1, TOP - 2 * R + 1.4, 1.3, -1], [X1, 1.4, -4.6, -1]] as const) {
    ringBolt(B, M, x, y, z, nx, 0);
    // (a argola sai 16 cm da parede: segura o jogador e o dado, §124)
    const b = box3(Math.min(x, x + nx * 0.17), y - 0.14, z - 0.13, Math.max(x, x + nx * 0.17), y + 0.23, z + 0.13);
    boxes.push(b);
    rects.push([b.min.x, b.min.z, b.max.x, b.max.z, b.max.y, b.min.y > 2.5 ? b.min.y - 1.3 : undefined]);
  }
  // O PÓ SOLTO nas bordas (para o tremor ter o que derrubar): grãos e lascas nas capas das muretas, nas bordas das galerias e nas impostas do arco
  const dust: THREE.Vector3[] = [V(1.1, TOP + 0.96, ZF + 0.09), V(PX + 0.09, TOP + 0.96, 1.2), V(XJ + 0.09, TOP + 0.96, -1.6), V(-0.8, TOP + 0.96, ZB - 0.09), V(1.2, TOP + 0.96, ZB - 0.09), V(-3.3, ARCH.spring + 0.02, ARCH.z), V(3.3, ARCH.spring + 0.02, ARCH.z), V(0, MID + 0.17, Z0 + 0.06), V(XJ - 0.25, TOP - 0.36, -2.4), V(-2.6, TOP - 0.36, ZB - 0.3)];
  grit(kit, [
    [1.1, TOP + 0.951, ZF + 0.09, 1.3, 0.16],
    [PX + 0.09, TOP + 0.951, 1.1, 0.16, 1.4],
    [XJ + 0.09, TOP + 0.951, -1.4, 0.16, 2.6],
    [0.0, TOP + 0.951, ZB - 0.09, 3.0, 0.16],
    [0.2, TOP + 0.005, ZF + 0.32, 0.9, 0.35],
    [XJ + 0.33, TOP + 0.005, -1.8, 0.4, 2.4],
    [-1.0, TOP + 0.005, ZB - 0.33, 2.6, 0.4],
    [-3.15, ARCH.spring + 0.005, ARCH.z, 0.5, 0.7],
    [3.15, ARCH.spring + 0.005, ARCH.z, 0.5, 0.7],
  ]);

  // ══ OS OBJETOS (poucos; no vão debaixo do lance de cima, onde a carga chegava) ══
  {
    const wood = lambert(null, 0x4a3a28);
    const woodDark = lambert(null, 0x2e241a);
    // o TRENÓ DE CARGA, quebrado: duas sapatas com ferro e as tábuas, uma partida e caída de lado
    const g = new THREE.Group();
    g.position.set(-2.95, 0, -3.9);
    g.rotation.y = 0.3;
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.2), woodDark);
      r.position.set(s * 0.32, 0.06, 0);
      g.add(r);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 1.18), M.iron);
      f.position.set(s * 0.32, 0.012, 0);
      g.add(f);
    }
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.22), wood);
      p.position.set(0, 0.14, -0.42 + k * 0.28);
      if (k === 2) {
        p.position.set(0.48, 0.1, -0.02);
        p.rotation.set(0.1, 0.5, 1.2);
      }
      g.add(p);
    }
    B.addGroup(g);
    kit.contact(-2.95, -3.9, 1.3, 1.6);
    // (a tábua partida sobe até ~0,5 m: o trenó segura o jogador e o dado até ali, §124)
    boxes.push(box3(-3.4, 0, -4.55, -2.5, 0.2, -3.25), box3(-2.62, 0, -4.25, -2.25, 0.52, -3.75));
    rects.push([-3.4, -4.55, -2.5, -3.25, 0.2], [-2.62, -4.25, -2.25, -3.75, 0.52]);
    // a ADUELA que desceu e quebrou: uma pedra do capítulo 1 (do arco que se vê lá em cima), em cunha, deitada no fundo, partida em duas
    for (const [x, z, ry, sx] of [[-2.9, -0.9, 0.4, 1], [-2.75, -0.35, -0.2, 0.55]] as const) {
      const sh = new THREE.Shape();
      sh.moveTo(-0.34 * sx, 0);
      sh.lineTo(0.34 * sx, 0);
      sh.lineTo(0.26 * sx, 0.42);
      sh.lineTo(-0.26 * sx, 0.42);
      sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false });
      geo.translate(0, 0, -0.25);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / ST + 0.3, uv.getY(i) / ST + 0.2);
      const m = new THREE.Mesh(geo, M1.dressed);
      m.position.set(x, 0, z);
      m.rotation.set(0, ry, sx < 1 ? 0.25 : 0);
      B.add(m);
    }
    kit.contact(-2.85, -0.65, 1.1, 1.3);
    boxes.push(box3(-3.3, 0, -1.3, -2.4, 0.45, 0.0));
    rects.push([-3.3, -1.3, -2.4, 0.0, 0.45]);
    // as lascas
    const chip = lambert(null, 0x5a544e);
    for (const [cx, cz, s] of [[-2.45, -0.6, 0.07], [-2.6, -1.25, 0.05], [-3.25, -0.05, 0.06]] as const) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), chip);
      m.position.set(cx, s * 0.35, cz);
      m.scale.y = 0.6;
      m.userData.merge = true;
      kit.group.add(m);
    }
    // a corrente de carga largada no chão, que ainda desce do lance de cima (pendurada da argola no alto do pilar)
    const loose: THREE.Vector3[] = [];
    for (let i = 0; i <= 26; i++) {
      const a = i * 0.45;
      const rr = 0.1 + i * 0.008;
      loose.push(V(-3.0 + Math.cos(a) * rr, 0.03, 0.9 + Math.sin(a) * rr));
    }
    const cm = new THREE.Mesh(chainGeometry(loose, 0.1, 0.019), M.ironDark);
    cm.userData.merge = true;
    kit.group.add(cm);
    kit.contact(-3.0, 0.9, 0.8, 0.8);
  }

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O MOVIMENTO: as correntes pendem e balançam de verdade (DESIGN.md §124, chains.ts): pesadas, presas no alto, com corpo; batem na pedra, no
  // ferro, na roda, no arco e umas nas outras, e não atravessam nada; na água da cisterna elas param depressa. A roda acompanha as duas dela ══
  const chainMat = M.iron;
  const chains = makeHangingChains({
    chains: hangs,
    link: 0.22,
    thick: 0.042,
    mat: chainMat,
    colliders: [...solids, ...boxes],
    radius: CHAIN_R,
    floor: (x, z) => (inSump(x, z) ? SUMP.floor : 0),
    water: { y: SUMP.water, inside: inSump, drag: 5 },
    air: 0.3,
    breeze: 0.05,
    bounce: 0.2,
    push: (p, r) => {
      // o jogador (um cilindro de 30 cm, dos pés à cabeça): a corrente que passa por cima da mureta não entra nele
      const eye = ctx.player.pos;
      const feet = ctx.feetY();
      if (p.y > feet - r && p.y < eye.y + 0.25 + r) {
        const dx = p.x - eye.x;
        const dz = p.z - eye.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3 + r && d > 1e-6) {
          p.x = eye.x + (dx / d) * (0.3 + r);
          p.z = eye.z + (dz / d) * (0.3 + r);
        }
      }
      // as paredes do poço e o teto
      p.x = Math.max(X0 + r, Math.min(X1 - r, p.x));
      p.z = Math.max(Z0 + r, Math.min(Z1 - r, p.z));
      if (p.y > HT - r) p.y = HT - r;
      // a roda: um disco de ferro no plano yz (o canal da corrente fica a 0,95 m do eixo)
      if (Math.abs(p.x) < 0.12 + r) {
        const dy = p.y - WHEEL.y;
        const dz = p.z - ARCH.z;
        const d = Math.hypot(dy, dz);
        const R0 = WHEEL.r + 0.03;
        if (d < R0 && d > 1e-6) {
          p.y = WHEEL.y + (dy / d) * R0;
          p.z = ARCH.z + (dz / d) * R0;
        }
      }
      // o arco: a pedra começa no intradorso (raio ARCH.r, na faixa do arco); a corrente fica embaixo dele
      if (Math.abs(p.z - ARCH.z) < ARCH.depth / 2 + r && p.y > ARCH.spring) {
        const dy = p.y - ARCH.spring;
        const d = Math.hypot(p.x, dy);
        if (d > ARCH.r - r) {
          p.x *= (ARCH.r - r) / d;
          p.y = ARCH.spring + (dy * (ARCH.r - r)) / d;
        }
      }
    },
  });
  kit.group.add(chains.mesh);
  upd.push((dt, t) => {
    chains.update(dt, t);
    wheel.rotation.x = (chains.tilt(0).z - chains.tilt(1).z) * 2.5;
  });
  // (conferência) a corrente que mais entra em alguma coisa: as pedras, as caixas, as paredes, a roda e o arco
  const chainCheck = (rr: number) =>
    chains.check([...solids, ...boxes], rr, (p) => {
      let w = Math.max(X0 + rr - p.x, p.x - (X1 - rr), Z0 + rr - p.z, p.z - (Z1 - rr), 0);
      if (Math.abs(p.x) < 0.12) w = Math.max(w, WHEEL.r - 0.02 - Math.hypot(p.y - WHEEL.y, p.z - ARCH.z));
      if (Math.abs(p.z - ARCH.z) < ARCH.depth / 2 && p.y > ARCH.spring) w = Math.max(w, Math.hypot(p.x, p.y - ARCH.spring) - ARCH.r + rr);
      return w;
    });

  // a PALETA: em cima, o capítulo 1; embaixo, o 2 (troca no patamar de baixo, com folga para não piscar); a cena pode forçar
  let chap = 1;
  let forced: number | null = null;
  const chapterNow = () => {
    if (forced) return forced;
    const f = ctx.feetY();
    if (chap === 1 && f < TOP - 2 * R + 0.45) chap = 2;
    else if (chap === 2 && f > TOP - 2 * R + 1.0) chap = 1;
    return chap;
  };

  // ══ OS PONTOS DA CENA (DESIGN.md §123.1) ══ (locais da sala: x, z, a altura dos pés e o olhar; yaw 0 olha para -z, positivo vira à esquerda)
  const yawTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tx - x), -(tz - z));
  const pitchTo = (x: number, y: number, z: number, t: THREE.Vector3) => Math.atan2(t.y - y, Math.hypot(t.x - x, t.z - z));
  // (a beira: o meio da galeria da direita, de frente para o poço, com a tocha atrás e à direita: a sombra dele cai lá dentro)
  const PAT = { x: 2.2, z: -1.15, feet: TOP };
  const PAT_LOOK = V(-2.6, 1.0, -1.9); // o fundo: a cisterna com as correntes entrando na água, o lance de cima na parede da frente dele
  const MEIO = { x: -2.55, z: 1.0, feet: TOP - R }; // o patamar do meio (L1), entre o lance de cima e o do meio
  const MEIO_LOOK = V(1.2, 12.0, -3.4); // lá em cima: o canto do fundo à direita, onde as aberturas acesas mais se veem
  const FIM = { x: 2.39, z: ZC - 0.25, feet: 0 };
  const FIM_LOOK = V(DX, 1.4, Z0 - 6.5); // pela porta, a grade do corredor de A Placa
  const path = [
    { x: EX, z: 1.2, feet: TOP },
    { x: 2.45, z: 0.2, feet: TOP },
    { x: PAT.x, z: PAT.z, feet: TOP },
    { x: 2.65, z: -4.25, feet: TOP },
    { x: -2.4, z: -4.25, feet: TOP },
    { x: -2.4, z: ZB, feet: TOP },
    { x: -2.4, z: ZF, feet: TOP - R },
    { x: -2.55, z: 1.0, feet: TOP - R },
    { x: XI, z: 0.8, feet: TOP - R },
    { x: XJ, z: 0.8, feet: TOP - 2 * R },
    { x: 2.39, z: 0.95, feet: TOP - 2 * R },
    { x: 2.39, z: ZF, feet: TOP - 2 * R },
    { x: 2.39, z: ZC, feet: 0 },
    { x: FIM.x, z: FIM.z, feet: 0 },
  ];
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2descida = () => {
      kit.group.updateMatrixWorld(true);
      const w = (p: THREE.Vector3) => kit.group.localToWorld(p.clone());
      const pt = (p: { x: number; z: number; feet: number }, look: THREE.Vector3) => ({ ...p, yaw: +yawTo(p.x, p.z, look.x, look.z).toFixed(3), pitch: +pitchTo(p.x, p.feet + 1.6, p.z, look).toFixed(3), olhar: look.clone() });
      return {
        nome: 'O Poço de Carga',
        // o patamar: onde o jogador para, na beira, olhando para baixo
        patamar: pt(PAT, PAT_LOOK),
        // o caminho da descida (o meio da faixa de andar), do patamar ao pé da escada
        caminho: path.map((p) => ({ ...p })),
        // o meio da escada: o patamar do meio, de onde se olha para cima; `olhar` = para onde
        meio: pt(MEIO, MEIO_LOOK),
        // o pé da escada, de frente para a porta e a grade de A Placa
        fim: pt(FIM, FIM_LOOK),
        // as correntes: cada uma é um grupo pendurado pelo alto (`obj.position` = o pivô). Para balançar: `empurrar(vx, vz)` dá um tranco em
        // todas (rad/s; x = para os lados, z = para a frente), ou some um ângulo fixo em `user.x`/`user.z` (rad). Pêndulo amortecido, ~7 s
        correntes: hangs.map((c, i) => ({ pivo: c.pivot.clone(), comprimento: +c.length.toFixed(2), nos: () => chains.nodes[i].map((p) => p.toArray().map((v) => +v.toFixed(3))), estado: () => chains.tilt(i) })),
        empurrar: (vx: number, vz: number) => chains.push(vx, vz),
        // (DESIGN.md §124) a conferência: quanto a corrente entra na pedra (m) com um raio de elo `r`, quantos pontos e a menor distância entre duas
        conferir: (r = 0.08) => chainCheck(r),
        // (desempenho) quanto custa um quadro das correntes (ms), em média, balançando
        custo: (n = 200) => {
          chains.push(0.6, 0.22);
          const t0 = performance.now();
          for (let k = 0; k < n; k++) chains.update(1 / 60, k / 60);
          return +((performance.now() - t0) / n).toFixed(3);
        },
        roda: wheel,
        tocha: { pos: torchLight.pos.clone(), luz: torchLight, chama: torchFlame },
        // o pó solto: onde o tremor derruba (locais; `poMundo` dá os do mundo, para `puffs.fall`)
        po: dust.map((p) => p.clone()),
        poMundo: () => dust.map(w),
        // as aberturas acesas lá no alto: a força do fogo (1 = normal; a cena pode avivar quando ele olha)
        aberturas: glow.heat,
        // a paleta: null = pela altura (1 em cima, 2 embaixo); 1 ou 2 = forçado
        capitulo: (n: number | null) => {
          forced = n;
        },
        mundo: w,
      };
    };

  // o que a CENA da passagem usa (DESIGN.md §122): os pontos, as correntes, o pó e a paleta
  const rig: PassageRig = {
    patamar: { ...PAT, olhar: PAT_LOOK.clone() },
    caminho: path.map((p) => ({ ...p })),
    meio: { ...MEIO, olhar: MEIO_LOOK.clone() },
    fim: { ...FIM, olhar: FIM_LOOK.clone() },
    push: (vx, vz) => chains.push(vx, vz),
    dust: () => {
      kit.group.updateMatrixWorld(true);
      return dust.map((p) => kit.group.localToWorld(p.clone()));
    },
    chapter: (n) => {
      forced = n;
    },
  };

  // O CORREDOR DE CARGA (DESIGN.md §126.1): o corredor de ligação até A Placa é vestido por esta sala (o motor chama `dressCorridor` com o
  // caminho); as luzes e as caixas do dado dele ficam aqui
  const roomBoxes: Box[] = [...boxes, ...kit.boxes, ...chains.boxes]; // (as das correntes andam com elas: o dado bate nelas, §124)
  const carga = cargoCorridor(ctx, { emitters: kit.emitters, boxes: roomBoxes });
  upd.push((dt, t) => carga.update(dt, t));

  return {
    passage: rig,
    dressCorridor: carga.dress,
    get chapter() {
      return chapterNow();
    },
    name: 'O Poço de Carga',
    subtitle: T('Agora a carga sou eu.', "Now I'm the cargo.", 'Ahora la carga soy yo.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entry: entrance.entry,
    exit: door.exit,
    entranceY: TOP,
    start: new THREE.Vector3(EX, TOP, 1.2),
    startYaw: 0,
    fog: { color: '#07090a', near: 7, far: 26 },
    ambient: { color: 0x56706c, intensity: 0.86 },
    boxes: roomBoxes,
    ambience: { quiet: true, size: (_x, _z, f) => 0.62 + 0.25 * Math.min(1, f / TOP), drips: [{ x: 0.9, y: SUMP.water, z: -3.0 }, { x: 3.0, y: 0, z: -4.4 }] },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects];
      // a entrada lá em cima só barra quem está no patamar; embaixo, a parede da frente é cheia
      for (const e of entrance.rects()) r.push([e[0], e[1], e[2], e[3], undefined, TOP]);
      r.push([X0 - 1, Z1, X1 + 1, Z1 + 1, TOP - 0.3]);
      r.push(...door.rects(true));
      r.push([X0 - 2, Z0 - 1, X0, Z1 + 1], [X1, Z0 - 1, X1 + 2, Z1 + 1]);
      r.push([X0 - 1, Z0 - 2, X1 + 1, Z0, undefined, MID]); // (o fundo, acima da porta: quem está nas galerias)
      // os lances maciços (o do meio e o último, e o canto entre eles): em pedaços que sobem; a altura de cada pedaço é a da ponta baixa (+10 cm)
      const N = 10;
      for (let k = 0; k < N; k++) {
        const xa = XI + ((XJ - XI) * k) / N;
        const xb = XI + ((XJ - XI) * (k + 1)) / N;
        r.push([xa, ZF, xb, Z1, hB(xb) + 0.1]);
        const za = ZF - ((ZF - ZC) * k) / N;
        const zb = ZF - ((ZF - ZC) * (k + 1)) / N;
        r.push([XJ + PT, zb, X1, za, hC(zb) + 0.1]);
        // as muretas dos lances (a do lance de cima só barra quem está nele)
        r.push([XI - PT, ZB + ((ZF - ZB) * k) / N, XI, ZB + ((ZF - ZB) * (k + 1)) / N, hA(ZB + ((ZF - ZB) * (k + 1)) / N) + 0.95, hA(ZB + ((ZF - ZB) * (k + 1)) / N) - 0.3]);
        r.push([xa, ZF, xb, ZF + PT, hB(xb) + 0.95]);
        r.push([XJ, zb, XJ + PT, za, hC(zb) + 0.95]);
      }
      r.push([XJ, ZF, X1, Z1, TOP - 2 * R + 0.1]); // o canto de baixo (L2)
      r.push([XI - PT, ZF, XI, ZF + PT, TOP - R + 0.95, MID]);
      r.push([XJ, ZF, XJ + PT, ZF + PT, TOP - 2 * R + 0.95]);
      return r;
    },
    clampDie(p, vel, e, Rr) {
      if (p.y > HT - Rr) {
        p.y = HT - Rr;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + Rr) {
        p.x = X0 + Rr;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - Rr) {
        p.x = X1 - Rr;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + Rr + 0.03) {
        p.z = Z0 + Rr + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - Rr) {
        p.z = Z1 - Rr;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    // em cima, pedra seca; embaixo (abaixo do patamar do meio de baixo), pedra molhada
    surfaceAt: (x, z) => {
      const s = kit.surfaceAt(x, z);
      return s !== 'stone' ? s : ctx.feetY() < TOP - 2 * R + 0.3 ? 'wet' : 'stone';
    },
    dieFloor,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      glow.tick();
      for (const f of upd) f(dt, t);
    },
    skip() {},
    isSolved: () => true,
    reset() {},
    dispose() {},
  };
}

function mergeAll(parts: THREE.BufferGeometry[]) {
  // (uma malha só para a roda)
  let n = 0;
  for (const p of parts) n += p.attributes.position.count;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array as Float32Array, o * 3);
    nor.set(p.attributes.normal.array as Float32Array, o * 3);
    o += p.attributes.position.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}

// os riscos da carga na parede: traços claros quase horizontais, gastos, onde o fardo raspava (decalque)
let scrapeT: THREE.CanvasTexture | null = null;
function scrapeTexture() {
  if (scrapeT) return scrapeT;
  const r = rng(977);
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 16;
  const g = c.getContext('2d')!;
  for (let k = 0; k < 9; k++) {
    let y = 2 + Math.floor(r() * 12);
    const x0 = Math.floor(r() * 18);
    const len = 22 + Math.floor(r() * 40);
    for (let x = x0; x < Math.min(64, x0 + len); x++) {
      if (r() < 0.12) y += r() < 0.5 ? -1 : 1;
      if (r() < 0.2) continue;
      g.fillStyle = r() < 0.5 ? '#8a8a80' : '#6a6c64';
      g.fillRect(x, Math.max(0, Math.min(15, y)), 1, 1);
    }
  }
  scrapeT = new THREE.CanvasTexture(c);
  scrapeT.magFilter = THREE.NearestFilter;
  scrapeT.minFilter = THREE.NearestFilter;
  scrapeT.colorSpace = THREE.SRGBColorSpace;
  return scrapeT;
}

// O PÓ SOLTO: grãos claros e algumas lascas em faixas (x, y, z, largura em x, em z), deitadas na pedra; uma malha só
function grit(kit: Kit, strips: [number, number, number, number, number][]) {
  const r = rng(733);
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  for (const [x, y, z, w, d] of strips) {
    const n = Math.round(w * d * 200) + 8;
    for (let i = 0; i < n; i++) {
      // (mais denso perto do meio da faixa, ralo nas pontas)
      const u = (r() - 0.5) * w * (0.4 + 0.6 * r());
      const v = (r() - 0.5) * d * (0.4 + 0.6 * r());
      const s = 0.006 + r() * 0.01;
      const px = x + u;
      const pz = z + v;
      for (const [a, b] of [[-s, -s], [s, -s], [s, s], [-s, -s], [s, s], [-s, s]]) pos.push(px + a, y, pz + b);
      c.setHex(r() < 0.55 ? 0x6e6860 : r() < 0.85 ? 0x4e4a44 : 0x8a8478); // (um pouco mais clara que a pedra: pó, não mancha)
      for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  m.userData.noShadow = true;
  kit.group.add(m);
}

// ── AS ABERTURAS ACESAS LÁ NO ALTO ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// Cada uma é um vão na parede (a borda de pedra no escuro e, dentro, a luz do fogo de uma sala do capítulo 1, tremendo). Tortas e de tamanhos
// diferentes: seteiras, frestas, bocas de canaleta, buracos onde a pedra caiu (estes com a borda roída). Nenhuma redonda; nenhuma fria; em
// andares tortos, sem ritmo e sem figura. Umas mais vivas, outras quase apagadas (o fogo lá dentro está longe). Uma malha só, com um sombreador
// (o tremor no relógio do jogo; o escuro da Casa também apaga estas); e um brilho fraco, somado, em volta das maiores.
function fireOpenings(kit: Kit) {
  const r = rng(2417);
  const heat = { value: 1 };
  type Op = { wall: 0 | 1 | 2 | 3; u: number; y: number; w: number; h: number; kind: number; heat: number; seed: number };
  const ops: Op[] = [];
  // as paredes: 0 frente (z = Z1), 1 direita (x = X1), 2 fundo (z = Z0), 3 esquerda (x = X0); `u` corre ao longo dela, da esquerda para a
  // direita de quem olha para ela de dentro
  const span: [number, number][] = [[X0, X1], [Z0, Z1], [X0, X1], [Z0, Z1]];
  const blocked = (o: Op) => {
    // a entrada e a tocha (a fuligem dela), e onde o arco nasce nas paredes dos lados
    if (o.wall === 0 && o.u - o.w / 2 < 3.6 && o.u + o.w / 2 > 0.5 && o.y - o.h / 2 < 9.7) return true;
    if (o.wall === 1 && Math.abs(o.u - 0.85) < 1.0 + o.w / 2 && o.y - o.h / 2 < 10.4) return true;
    if ((o.wall === 1 || o.wall === 3) && Math.abs(o.u - ARCH.z) < 0.75 + o.w / 2 && o.y + o.h / 2 > ARCH.spring - 0.5) return true;
    return false;
  };
  const LEVELS = [9.45, 10.4, 11.35, 12.2, 12.95]; // (a 3 m ou mais acima do patamar: de lá elas ficam no alto)
  let guard = 0;
  while (ops.length < 53 && guard++ < 4000) {
    const wall = Math.floor(r() * 4) as 0 | 1 | 2 | 3;
    const [a, b] = span[wall];
    const roll = r();
    const kind = roll < 0.4 ? 0 : roll < 0.62 ? 1 : roll < 0.8 ? 2 : 3; // seteira, janelinha, boca de canaleta, buraco
    const w = kind === 0 ? 0.08 + r() * 0.08 : kind === 1 ? 0.2 + r() * 0.2 : kind === 2 ? 0.34 + r() * 0.36 : 0.26 + r() * 0.34;
    const h = kind === 0 ? 0.34 + r() * 0.46 : kind === 1 ? 0.24 + r() * 0.26 : kind === 2 ? 0.1 + r() * 0.1 : 0.24 + r() * 0.34;
    const lv = LEVELS[Math.floor(r() * LEVELS.length)];
    const y = lv + (r() - 0.5) * 0.7;
    const u = a + 0.35 + w / 2 + r() * (b - a - 0.7 - w);
    const o: Op = { wall, u, y, w, h, kind, heat: r() < 0.25 ? 0.25 + r() * 0.25 : 0.6 + r() * 0.4, seed: r() * 100 };
    if (y + h / 2 > HT - 0.35 || blocked(o)) continue;
    if (ops.some((q) => q.wall === o.wall && Math.abs(q.u - o.u) < (q.w + o.w) / 2 + 0.28 && Math.abs(q.y - o.y) < (q.h + o.h) / 2 + 0.3)) continue;
    ops.push(o);
  }
  // a geometria: um quadro por abertura, colado na parede (para dentro do poço, 1,5 cm); o brilho somado, maior, só nas maiores
  const pos: number[] = [];
  const uv: number[] = [];
  const at: number[] = [];
  const ah: number[] = [];
  const gpos: number[] = [];
  const guv: number[] = [];
  const gat: number[] = [];
  const gah: number[] = [];
  const corner = (o: Op, du: number, dv: number, out: number[], push: number) => {
    const u = o.u + du;
    const y = o.y + dv;
    if (o.wall === 0) out.push(u, y, Z1 - push);
    else if (o.wall === 2) out.push(u, y, Z0 + push);
    else if (o.wall === 1) out.push(X1 - push, y, u);
    else out.push(X0 + push, y, u);
  };
  const quad = (o: Op, sw: number, sh: number, P: number[], U: number[], A: number[], H: number[], push: number) => {
    for (const [cu, cv] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      corner(o, (cu * sw) / 2, (cv * sh) / 2, P, push);
      U.push((cu + 1) / 2, (cv + 1) / 2);
      A.push(o.kind, o.heat, o.seed, sw);
      H.push(sh);
    }
  };
  const RIM = 0.06; // a borda de pedra em volta do vão
  for (const o of ops) {
    quad(o, o.w + 2 * RIM, o.h + 2 * RIM, pos, uv, at, ah, 0.015);
    // (o brilho sobe pela parede, como a luz de uma chama, e só nas maiores e mais vivas: um halo em volta de todas lia como lâmpada)
    if (o.heat > 0.7 && o.w * o.h > 0.06) quad({ ...o, y: o.y + o.h * 0.6 }, o.w * 2.2 + 0.3, o.h * 2.4 + 0.5, gpos, guv, gat, gah, 0.02);
  }
  const mk = (P: number[], U: number[], A: number[], H: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('aOp', new THREE.Float32BufferAttribute(A, 4));
    g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1));
    return g;
  };
  const vs = /* glsl */ `
    attribute vec4 aOp; attribute float aH; varying vec2 vUv; varying vec4 vOp; varying float vH;
    void main() { vUv = uv; vOp = aOp; vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const common = /* glsl */ `
    uniform float uTime; uniform float uDim; uniform float uHeat; varying vec2 vUv; varying vec4 vOp; varying float vH;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    // o tremor do fogo: três ritmos, cada abertura no seu (uma sala de cada vez, longe)
    float flick(float s) {
      float t = uTime;
      return 0.72 + 0.16 * sin(t * 6.1 + s * 7.0) + 0.09 * sin(t * 13.7 + s * 3.1) + 0.07 * sin(t * 2.3 + s * 11.0);
    }`;
  const fsOpen = /* glsl */ `${common}
    void main() {
      // em metros dentro do quadro: a borda de pedra (escura) em volta e o vão; o buraco (kind 3) tem a borda roída, em degraus de pixel
      vec2 m = vec2(vUv.x * vOp.w, vUv.y * vH);
      float rim = ${RIM.toFixed(3)};
      float kind = vOp.x;
      vec2 lo = vec2(rim);
      vec2 hi = vec2(vOp.w, vH) - rim;
      if (kind > 2.5) {
        vec2 cell = floor(m / 0.05);
        float n = hash(cell + vOp.z);
        lo += n * 0.07;
        hi -= hash(cell.yx + vOp.z * 1.7) * 0.07;
        if (n > 0.8 && (m.x < rim * 0.5 || m.y < rim * 0.5 || m.x > vOp.w - rim * 0.5 || m.y > vH - rim * 0.5)) discard;
      }
      if (m.x < lo.x || m.y < lo.y || m.x > hi.x || m.y > hi.y) { gl_FragColor = vec4(0.03, 0.026, 0.024, 1.0); return; }
      vec2 q = (m - lo) / max(hi - lo, vec2(0.001)); // 0..1 dentro do vão
      float f = flick(vOp.z) * vOp.y * uHeat * uDim;
      // o fogo de longe: mais claro embaixo (a chama fica abaixo do peitoril) e no meio; a verga faz sombra em cima
      float g = clamp(1.05 - q.y * 0.95, 0.0, 1.0) * (0.7 + 0.3 * (1.0 - abs(q.x * 2.0 - 1.0)));
      g *= 1.0 - smoothstep(0.62, 1.0, q.y + 0.06 * sin(uTime * 3.3 + vOp.z));
      float k = g * f;
      vec3 col = mix(vec3(0.05, 0.02, 0.01), vec3(0.34, 0.08, 0.02), smoothstep(0.0, 0.35, k));
      col = mix(col, vec3(1.0, 0.56, 0.17), smoothstep(0.42, 1.0, k));
      gl_FragColor = vec4(col, 1.0);
    }`;
  const fsGlow = /* glsl */ `${common}
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float a = clamp(1.0 - length(vec2(p.x, p.y * 0.8 + 0.25)), 0.0, 1.0);
      a = a * a * 0.11 * flick(vOp.z) * vOp.y * uHeat * uDim;
      gl_FragColor = vec4(vec3(1.0, 0.5, 0.18) * a, 1.0);
    }`;
  const uni = { uTime: fxClock, uDim: fxDim, uHeat: heat };
  const mOpen = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: fsOpen, side: THREE.DoubleSide });
  const mGlow = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs, fragmentShader: fsGlow, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const open = new THREE.Mesh(mk(pos, uv, at, ah), mOpen);
  const halo = new THREE.Mesh(mk(gpos, guv, gat, gah), mGlow);
  halo.renderOrder = 3;
  for (const m of [open, halo]) {
    m.frustumCulled = false;
    m.userData.noShadow = true;
    m.userData.noPlan = true;
    kit.group.add(m);
  }
  return { heat, count: ops.length, tick() {} };
}
