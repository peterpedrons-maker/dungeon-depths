// CAPÍTULO 2 · SALA 5 · A LOUSA DE PEDRA (docs/cap2/puzzles.md, ficha s5, 3ª rodada; nível 4; `tools/verify_c2_lousa_pedra.mjs`; DESIGN.md §130).
// Fogo + Peso: ESCREVER COM PESO. A 1ª sala que mistura as duas ferramentas (a camada nova é a mistura; a lógica fica no nível da s3).
// Três lousas em fila, cada uma uma grade 3×3 de PLACAS no chão (placa afundada = ponto; a linha 0 é a do fundo, a da parede; a coluna 0 é a da
// esquerda de quem olha para lá: como o mapa do salão da Casa Escreve). Em cima, penduradas no teto, PEDRAS (com PEDRA talhado: o achado da
// palavra): uma corda segura uma pedra SOZINHA ou uma BARRA de ferro com uma pedra em cada ponta. O dado de Fogo queima a corda e o que ela segura
// cai e fica (a placa afunda). O dado de Peso afunda UMA placa e é só ele que faz a Casa ler: ele é o último ponto, e entra por último (para acender,
// o dado tem de estar na mão). Na parede do fundo de cada lousa: à esquerda o MODELO (o glifo a copiar) e «ACENDER N» (N cordas); à direita a
// CÓPIA (a casa lisa, que mostra ao vivo o que está escrito no chão) e os N soquetes, que acendem a cada corda gasta (a última esfria as outras).
// Certo: a cópia fica de ouro e a grade sobe (na porta, a porta abre). Errado: a Casa recusa (L2/L3, DESIGN.md §159: a cópia não mostra nem pisca
// o que se escreveu; ela fica vazia até a Casa aceitar), e no escuro a sala inteira volta ao começo (as três lousas, as grades; ele, à entrada).
// Solução (o verificador prova): lousa 1 (DOIS, «ACENDER UM»): queimar a pedra sozinha do canto do fundo à esquerda; o dado no canto da frente à
// direita. Lousa 2 (TRÊS, «ACENDER UM»): queimar a barra do centro com o canto da frente à direita; o dado no canto do fundo à esquerda, EMBAIXO da
// pedra sozinha. Porta (CINCO, «ACENDER DOIS»): queimar a barra longa do fundo (os dois cantos) e a barra do centro com o canto da frente à
// esquerda; o dado no canto da frente à direita, embaixo da pedra sozinha.
// (As pedras e as barras penduradas ficam fora da colisão: estão acima da cabeça, e o arremesso de Fogo até as cordas passa por ali, como os
// pesos da Balança do capítulo 1. Caídas, são sólidas.)
// A ARTE (cenógrafo, DESIGN.md §130.1). O LUGAR: a sala de ditado da Casa. Três QUADROS de ardósia em fila, e no teto a mesma grade 3×3 do chão,
// em nervuras de pedra: a Casa pendura as pedras ali e, no escuro, puxa as cordas de volta pelos furos de ferro do teto (em volta de cada furo, a
// fuligem velha de quem queimou cordas antes). O que PESA é pedra aferida, lisa e clara (a dos pesos da balança); o resto é estrutura escura.
// Cada pedra tem um estribo de ferro; a pedra sozinha tem o olhal dela em cima; a barra é um ferro grosso com o olhal no meio: UMA corda, um olhal.
// O CAMINHO DO OLHO, em cada seção: da grade se vê o quadro (o modelo à esquerda, a cópia à direita, na ardósia escura) e as pedras claras no ar;
// à direita da lousa 2, pela grade da parede sul, o corredor frio que vai ao fundo do salão.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, corbel, perMeter, pesoMats, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeGate, makePlate, type Gate, type Plate } from '../pesoFisica';
import { makeLivePanel } from '../firegrid';
import { shotGate } from './shell';
import { traces } from './dress';
import { achadoRelief } from '../achados';
import { PLANTA_ON, planDoors } from '../plan';
import { glyphsOf } from '../../story/lexicon';
import type { Box, Ctx, Rect, Room } from '../types';
import type { Inscription } from '../inscription';
import { T } from '../../i18n';

// ── as lousas e a geometria do verificador (tools/verify_c2_lousa_pedra.mjs, `LOUSAS` e `GEO`): NÃO mude um sem mudar o outro ──
const LOUSAS: { alvo: string; n: number; frase: string; grupos: number[][] }[] = [
  { alvo: 'n2', n: 1, frase: 'n1', grupos: [[0], [4], [6, 7]] },
  { alvo: 'n3', n: 1, frase: 'n1', grupos: [[4, 8], [0], [2]] },
  { alvo: 'n5', n: 2, frase: 'n2', grupos: [[0, 2], [4, 6], [8], [5, 7], [3]] },
];
const SOLUCAO = [
  { queima: [0], dado: 8 },
  { queima: [0], dado: 0 },
  { queima: [0, 1], dado: 8 },
]; // (índices em `grupos`; só para o `skip` e os testes)
const G = {
  RX: 5.0, Z1: 2.0, Z0: -22.0, TETO: 4.4,
  passo: 1.8,
  placa: 0.7,
  secoes: [
    { zc: -2.0, parede: -6.0 },
    { zc: -10.0, parede: -14.0 },
    { zc: -18.0, parede: -22.0 },
  ],
  pedra: { w: 0.44, h: 0.3 },
  barra: 0.08,
  pendura: 2.1,
  modelo: { x: -3.85, y: 1.35, tam: 0.6 },
  copia: { x: -2.55, y: 1.35, tam: 0.6 },
  frase: { y: 1.85 },
};
const TW = 0.4; // as paredes de fora
const HW = 1.0; // a meia largura do arco das grades
const ARCH = 2.9; // o alto do arco
const HIT = 0.24; // o dado de Fogo a menos disto de uma corda a queima
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const GRADE_Z = -10.0; // (a grade para o fundo do salão, na parede da direita, na lousa 2: o atalho que só abre depois da s18; planta_cap2.py)
const PEDRA_X = -3.6; // a pedra de amostra no pedestal, com PEDRA talhado (o achado da palavra), logo depois da entrada
const PEDRA_Z = 0.9;
// (a arte)
const SLATE = 0.035; // a espessura do quadro de ardósia (as escritas ficam 5 mm na frente dele)
const COPY_GLOW = 0.55; // o brilho próprio da cópia enquanto ela espera (o makeLivePanel do capítulo 1 usa 0,25)
const RIB_H = 0.07; // as nervuras do teto
const RIBS_X = [-1.5, -0.5, 0.5, 1.5].map((k) => k * G.passo); // (as linhas entre as casas, e a borda da grade)
const RIBS_Z = RIBS_X;

type GState = 'hang' | 'burn' | 'fall' | 'down';
interface Grupo {
  L: number;
  k: number; // índice em LOUSAS[L].grupos
  cells: number[];
  g: THREE.Group; // as pedras e a barra (anda inteiro)
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  rx: number;
  rz: number; // onde a corda desce
  yTop: number; // de onde a corda sai (o alto da pedra, ou o olhal da barra)
  state: GState;
  t: number;
  y: number; // o quanto o grupo já desceu (≤ 0)
  vy: number;
  boxes: Box[]; // (caídas: as do dado)
  off: [number, number][]; // (de cada caixa: de que altura a que altura, acima do pé do grupo: as pedras, a barra, o olhal)
  rects: Rect[]; // (caídas: as do jogador)
}
const EYE_H = 0.25; // o olhal (a chapa e a argola) acima do alto da pedra ou da barra

export function buildC2LousaPedra(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(740);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { RX, Z1, Z0, TETO: RH } = G;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number, y0 = 0, rect = true) => {
    B.stone(x1 - x0, h - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + h) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, h, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1]);
  };
  // (a sala foi feita para a porta no fundo e a entrada na frente, as duas no meio: a planta tem de dizer o mesmo)
  const PD = planDoors('A Lousa de Pedra'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('A Lousa de Pedra: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const cell = (s: number, i: number) => ({ x: ((i % 3) - 1) * G.passo, z: G.secoes[s].zc + (Math.floor(i / 3) - 1) * G.passo });

  // ══ O CHÃO, O TETO E AS PAREDES DE FORA ══
  kit.add(floorPlane(-RX, RX, Z0, Z1, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RH); // esquerda
  // a direita, com o vão da grade para o fundo do salão (na lousa 2)
  const GR0 = GRADE_Z - 1.0;
  const GR1 = GRADE_Z + 1.0;
  const GRH = 2.6;
  wallBox(RX, Z0, RX + TW, GR0, RH);
  wallBox(RX, GR1, RX + TW, Z1, RH);
  wallBox(RX, GR0, RX + TW, GR1, RH, GRH, false);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });

  // ══ A GRADE PARA O FUNDO DO SALÃO (fechada: abre por dentro, depois da s18) ══
  // Atrás dela, o começo do ATALHO da planta (planta_cap2.py: 11 m para o sul até o salão, no plano x 74): um corredor de pedra que vai embora, com
  // o ar frio do salão lá no fim (uma luz fria e fraca, e a boca do corredor clara de névoa). VISTA PROVISÓRIA: quando a s18 existir, o corredor
  // segue até ela e o pano do fundo (`vista`) sai, para se ver o salão e a Balança Grande por aqui (a planta: «o objetivo, 30 m antes»).
  {
    const CL = 6.0; // o comprimento do corredor que se desenha (atrás da parede)
    const CH = 2.9; // o teto do corredor (a verga da grade fica a GRH)
    const x0 = RX + TW;
    const x1 = RX + TW + CL;
    const cz = GRADE_Z;
    const hw = (GR1 - GR0) / 2;
    // (tudo o que fica atrás da parede vai num lote à parte e marcado `noPlan`: não entra na caixa da sala, que o motor usa para o mapa do
    // caderno e para saber em que sala o jogador está)
    const BC = new Batch();
    const fl = floorPlane(RX, x1 + 0.6, GR0, GR1, 0, M.floor, 2 * ST);
    fl.traverse((o) => (o.userData.noPlan = true));
    kit.add(fl, false);
    for (const s of [-1, 1]) BC.stone(x1 - RX + 0.6, CH, 0.3, M.wall, (RX + x1 + 0.6) / 2, CH / 2, cz + s * (hw + 0.15)); // as paredes
    BC.stone(x1 - x0 + 0.6, 0.3, 2 * hw + 0.6, M.ceil, (x0 + x1 + 0.6) / 2, CH + 0.15, cz); // o teto
    BC.stone(TW, CH - GRH, 2 * hw, M.ceil, RX + TW / 2, GRH + (CH - GRH) / 2, cz); // (o avesso da verga, visto de dentro do corredor)
    // as vigotas do teto do corredor, de 1,5 em 1,5 m (o ritmo que diz «isto vai longe»)
    for (let x = x0 + 0.9; x < x1 - 0.3; x += 1.5) BC.stone(0.26, 0.22, 2 * hw, M.dressed, x, CH - 0.11, cz);
    // a boca do fim: dois cunhais de pedra lavrada e a verga, e atrás o pano claro de névoa (o salão, de longe)
    for (const s of [-1, 1]) BC.stone(0.4, CH, 0.34, M.dressed, x1, CH / 2, cz + s * (hw - 0.17));
    BC.stone(0.4, 0.4, 2 * hw, M.dressed, x1, CH - 0.2, cz);
    for (const m of BC.flush(kit, false)) m.userData.noPlan = true;
    const vista = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw + 0.4, CH + 0.4), new THREE.MeshBasicMaterial({ map: mistTexture(), fog: false }));
    vista.position.set(x1 + 0.55, CH / 2, cz);
    vista.rotation.y = -Math.PI / 2;
    vista.userData.noCollide = true; // (o pano do fundo, atrás da grade: nem o jogador nem o dado chegam lá)
    vista.userData.noPlan = true;
    kit.group.add(vista);
    // a luz fria do salão: entra pela boca, lava o chão molhado do corredor e chega fraca até a grade (é a única luz fria da sala)
    kit.light(x1 - 0.5, 2.2, cz, 0x8ea8c4, 9);
    kit.lightPool(RX - 0.55, cz, 1.0, 0, 0x5c7488);
    // a grade: barras grossas num caixilho, com as travessas
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, GRH, 0.045), M.iron);
      b.position.set(RX + 0.12, GRH / 2, GR0 + 0.08 + ((GR1 - GR0 - 0.16) * i) / n);
      B.add(b);
    }
    for (const y of [0.3, 1.4, GRH - 0.08]) B.add(placed(new THREE.BoxGeometry(0.07, 0.07, GR1 - GR0), M.ironDark, RX + 0.12, y, GRADE_Z));
    for (const z of [GR0 + 0.03, GR1 - 0.03]) B.add(placed(new THREE.BoxGeometry(0.1, GRH, 0.06), M.ironDark, RX + 0.12, GRH / 2, z)); // o caixilho
    // a água que o ar frio traz: o pé da grade molhado (dos dois lados) e a linha da umidade no corredor
    wetPatch(kit, RX - 0.2, 0, cz, 0.6, 1.2, 11, 0);
    tideLine(kit, RX, GR0, x1, GR0, 0, 0, 1, 0.55).userData.noPlan = true;
    tideLine(kit, x1, GR1, RX, GR1, 0, 0, -1, 0.55).userData.noPlan = true;
    boxes.push({ min: V(RX, 0, GR0), max: V(RX + 0.2, GRH, GR1) });
    rects.push([RX, GR0, RX + 0.2, GR1]);
  }

  // ══ AS PAREDES DAS GRADES (G1, G2): o arco no meio, o nicho do contrapeso à direita dele, o resto cheio até o teto ══
  // (o nicho fica à DIREITA do arco: à esquerda estão o modelo e a cópia)
  const gateWall = (z: number) => {
    const nA = HW;
    const nB = HW + 1.1;
    wallBox(-RX, z - 0.2, -HW, z + 0.2, RH);
    wallBox(nB, z - 0.2, RX, z + 0.2, RH);
    wallBox(nA, z - 0.2, nB, z - 0.06, RH, 0, false); // (o fundo do nicho: o contrapeso pendurado na frente)
    rects.push([nA, z - 0.2, nB, z + 0.62]);
    B.stone(2 * HW, RH - ARCH, 0.4, M.wall, 0, (ARCH + RH) / 2, z);
    boxes.push({ min: V(-HW, ARCH, z - 0.2), max: V(HW, RH, z + 0.2) });
    for (const s of [-1, 1]) {
      B.stone(0.16, ARCH, 0.5, M.dressed, s * (HW + 0.08), ARCH / 2, z);
      boxes.push({ min: V(s < 0 ? -HW - 0.16 : HW, 0, z - 0.25), max: V(s < 0 ? -HW : HW + 0.16, ARCH, z + 0.25) });
    }
    B.stone(2 * HW + 0.32, 0.24, 0.52, M.dressed, 0, ARCH + 0.12, z);
    boxes.push({ min: V(-HW - 0.16, ARCH, z - 0.26), max: V(HW + 0.16, ARCH + 0.24, z + 0.26) });
  };
  const gates: Gate[] = [];
  // O NICHO DO CONTRAPESO lia como uma 2ª porta: um rasgo preto de 1,1 × 4,4 m ao lado do arco. Agora é um nicho de verdade: o fundo de pedra
  // (na frente do fundo preto do `makeGate`), a verga de pedra lavrada em cima, a parede cheia acima dela, e a corrente que desce da verga até a
  // orelha do contrapeso (ela encurta quando a grade sobe e o contrapeso desce). Nada disso toca o arco nem a grade.
  const NICHE_TOP = 3.55; // (o contrapeso da grade fechada vai até 3,40 m, com a orelha)
  const cwChains: { m: THREE.Mesh; g: number }[] = [];
  const chainM = lambert(null, 0x3a4250);
  for (const s of [0, 1]) {
    const z = G.secoes[s].parede;
    gateWall(z);
    gates.push(makeGate(kit, ctx, B, M, { z, hw: HW, top: 2.2, rise: 2.05, cwSide: 1, postigo: false }));
    const nA = HW;
    const nB = HW + 1.1;
    const cx = (nA + nB) / 2;
    B.stone(0.7, NICHE_TOP, 0.02, M.wall, cx, NICHE_TOP / 2, z + 0.075); // o fundo (o contrapeso pendurado na frente dele)
    B.stone(nB - nA, RH - NICHE_TOP, 0.26, M.wall, cx, (NICHE_TOP + RH) / 2, z + 0.07); // a parede cheia em cima
    B.stone(nB - nA + 0.12, 0.18, 0.3, M.dressed, cx, NICHE_TOP + 0.09, z + 0.07); // a verga
    boxes.push({ min: V(nA, NICHE_TOP, z - 0.06), max: V(nB, RH, z + 0.22) });
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), chainM);
    ch.userData.noCollide = true; // (a corrente do contrapeso, dentro do nicho, onde ninguém entra: o retângulo do nicho)
    kit.group.add(ch);
    cwChains.push({ m: ch, g: s });
  }
  const syncChains = () => {
    for (const c of cwChains) {
      const p = gates[c.g].cwTop();
      const len = Math.max(0.02, NICHE_TOP - p.y);
      c.m.scale.y = len;
      c.m.position.set(p.x, p.y + len / 2, p.z);
    }
  };
  syncChains();

  // ══ A PEDRA DE AMOSTRA (o achado de PEDRA: um objeto rotulado, a mesma pedra que pende das cordas, num pedestal com o nome talhado) ══
  const PALE = paleStone();
  // a PEDRA com o ferro dela (a pendurada, a caída e a da amostra): a pedra aferida, um ESTRIBO de ferro escuro que passa por cima e desce pelas
  // faces de leste e oeste (de frente não corta a pedra em duas), e, na pedra sozinha, a chapa com o OLHAL onde a corda amarra. (x, y, z) = o pé.
  const stoneWithIron = (P: Parts, x: number, y: number, z: number, eye: boolean) => {
    const W = G.pedra.w;
    const Hs = G.pedra.h;
    P.box(W, Hs, W, PALE, x, y + Hs / 2, z);
    P.box(W + 0.03, 0.016, 0.07, M.ironDark, x, y + Hs + 0.008, z);
    for (const s of [-1, 1]) {
      P.box(0.016, Hs * 0.72, 0.07, M.ironDark, x + s * (W / 2 + 0.008), y + Hs - (Hs * 0.72) / 2, z);
      P.box(0.03, 0.03, 0.09, M.ironDark, x + s * (W / 2 + 0.012), y + Hs * 0.28, z); // (a ponta dobrada do estribo)
    }
    if (eye) {
      P.box(0.16, 0.1, 0.035, barIron(), x, y + Hs + 0.05, z);
      P.add(placed(new THREE.TorusGeometry(0.06, 0.02, 5, 10), barIron(), x, y + Hs + 0.13, z));
    }
  };
  {
    const PH = 0.95;
    B.stone(0.56, PH, 0.56, M.dressed, PEDRA_X, PH / 2, PEDRA_Z);
    B.stone(0.66, 0.06, 0.66, M.dressed, PEDRA_X, PH + 0.03, PEDRA_Z);
    // (a amostra deitada no pedestal, um pouco torta, como quem a pôs ali; o olhal com um toco de corda queimada)
    const am = new THREE.Group();
    const P = new Parts();
    stoneWithIron(P, 0, 0, 0, true);
    P.box(0.04, 0.07, 0.04, ropeMat0(), 0, G.pedra.h + 0.2, 0);
    P.bake(am, null);
    am.position.set(PEDRA_X, PH + 0.06, PEDRA_Z);
    am.rotation.y = 0.18;
    B.addGroup(am);
    kit.contact(PEDRA_X, PEDRA_Z, 1.0, 1.0, 0);
    kit.solid(new THREE.Box3(V(PEDRA_X - 0.33, 0, PEDRA_Z - 0.33), V(PEDRA_X + 0.33, PH + 0.06 + G.pedra.h + EYE_H, PEDRA_Z + 0.33)));
    kit.inscribe({ words: ['pedra'], x: PEDRA_X, y: 0.55, z: PEDRA_Z + 0.285, nx: 0, nz: 1, size: 0.26, age: 0.2, seed: 501, frame: true });
  }

  // ══ O 2º RELEVO DO E (narrador, DESIGN.md §169.2): a mesma tábua da s4, menor, na parede da esquerda da lousa 1 ══
  // (o E é exigido na s7 e o único achado forte dele era o relevo da s4: a Casa repete o sinal, como o JULGAR da s13 volta na s18. Fica entre as
  // duas tochas da esquerda (1,75 m de cada uma), longe da ardósia, das placas e das cordas: não é parte de puzzle nenhum. Sem frase embaixo: o
  // E vai entre os dois braseiros acesos de cima, como na s4, e vai ao caderno quando o jogador olha)
  {
    const RE = { z: -2.35, y: 1.6, w: 1.1 };
    const r = achadoRelief(kit, B, M, 'e', { x: -RX, y: RE.y, z: RE.z, nx: 1, nz: 0, w: RE.w, tone: 0.55 });
    boxes.push(r.box);
    rects.push(r.rect);
    const h = (RE.w * 100) / 160;
    kit.inscribe({ words: ['e'], x: -RX + 0.125, y: RE.y + h / 2 - (26 / 100) * h, z: RE.z, nx: 1, nz: 0, size: 0.19, age: 0.3, seed: 503 });
  }

  // ══ AS TRÊS LOUSAS ══
  const plates: Plate[][] = [];
  const grupos: Grupo[] = [];
  const stoneOn: boolean[][] = LOUSAS.map(() => Array(9).fill(false));
  const ropeGeo = new THREE.BoxGeometry(0.055, 1, 0.055);
  interface Wall {
    modelo: Inscription;
    frase: Inscription;
    live: ReturnType<typeof makeLivePanel>;
    socks: THREE.MeshBasicMaterial[];
  }
  const walls: Wall[] = [];
  LOUSAS.forEach((L, li) => {
    const sec = G.secoes[li];
    // as placas (o jogador anda em cima delas: gente não afunda placa)
    plates.push(
      Array.from({ length: 9 }, (_, i) => {
        const c = cell(li, i);
        const p = makePlate(kit, ctx, { x: c.x, z: c.z, half: G.placa, load: () => stoneOn[li][i], quiet: () => ctx.die.face === 3 && ctx.die.thrown, batch: B });
        boxes.push(...p.boxes);
        return p;
      }),
    );
    // os grupos pendurados
    L.grupos.forEach((cells, k) => {
      const g = new THREE.Group();
      kit.group.add(g);
      const y0 = G.pendura;
      // (o grupo inteiro é uma malha por material: a pedra, o ferro claro, o ferro escuro. Pendurado, fica acima da cabeça e fora da colisão,
      // como os pesos da Balança; caído, as caixas dele são as do grupo, `gr.boxes`: §124)
      const P = new Parts();
      for (const i of cells) {
        const c = cell(li, i);
        stoneWithIron(P, c.x, y0, c.z, cells.length === 1);
      }
      let rx = cell(li, cells[0]).x;
      let rz = cell(li, cells[0]).z;
      let yTop = y0 + G.pedra.h;
      if (cells.length === 2) {
        // A BARRA: um ferro GROSSO, liso e azulado (o do ferrolho da balança: a textura do ferro velho a fazia ler como viga de pedra) deitado nas duas pedras (as pontas numa sela escura aparafusada no estribo), e no meio, em pé, a
        // ORELHA com a argola grande onde a corda amarra. De baixo e de longe: uma corda, um olhal, um ferro, duas pedras.
        const a = cell(li, cells[0]);
        const b = cell(li, cells[1]);
        const len = Math.hypot(b.x - a.x, b.z - a.z) + G.pedra.w * 0.6;
        const yaw = Math.atan2(b.x - a.x, b.z - a.z);
        rx = (a.x + b.x) / 2;
        rz = (a.z + b.z) / 2;
        yTop = y0 + G.pedra.h + G.barra;
        const yb = y0 + G.pedra.h + G.barra / 2;
        P.add(turned(new THREE.BoxGeometry(0.15, G.barra, len), barIron(), rx, yb, rz, yaw));
        for (const c of [a, b]) {
          P.add(turned(new THREE.BoxGeometry(0.2, G.barra + 0.03, 0.2), M.ironDark, c.x, yb + 0.005, c.z, yaw)); // a sela
          P.add(turned(new THREE.BoxGeometry(0.06, 0.03, 0.06), barIron(), c.x, yTop + 0.03, c.z, yaw)); // a cabeça do parafuso
        }
        P.add(turned(new THREE.BoxGeometry(0.045, 0.13, 0.24), barIron(), rx, yTop + 0.065, rz, yaw)); // a orelha
        P.add(turned(new THREE.BoxGeometry(0.22, 0.03, 0.3), M.ironDark, rx, yTop + 0.012, rz, yaw)); // (a chapa da orelha, rebitada na barra)
        P.add(turned(new THREE.TorusGeometry(0.085, 0.026, 5, 10), barIron(), rx, yTop + 0.13, rz, yaw + Math.PI / 2)); // a argola
      }
      P.bake(g, null, true);
      // a corda (até o furo de ferro no teto)
      const ropeMat = ropeMat0().clone();
      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.userData.noCollide = true; // (fina, acima da cabeça)
      kit.group.add(rope);
      // o FURO do teto por onde a corda sobe (a Casa a puxa de lá, no escuro): a chapa, a bucha de ferro e o escuro do furo. Na nervura, ele fica
      // embaixo dela; entre as nervuras, rente à laje. Em volta, a fuligem velha das cordas queimadas antes (a fumaça sobe 2 m e assenta ali).
      const onRib = RIBS_X.some((x) => Math.abs(rx - x) < 0.05) || RIBS_Z.some((dz) => Math.abs(rz - sec.zc - dz) < 0.05);
      const cy = onRib ? RH - RIB_H : RH;
      B.add(placed(new THREE.BoxGeometry(0.24, 0.025, 0.24), M.ironDark, rx, cy - 0.0125, rz));
      B.add(placed(new THREE.TorusGeometry(0.055, 0.018, 4, 10).rotateX(Math.PI / 2), M.iron, rx, cy - 0.03, rz));
      B.add(placed(new THREE.CircleGeometry(0.05, 8).rotateX(Math.PI / 2), holeMat(), rx, cy - 0.027, rz));
      const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), sootMat());
      soot.position.set(rx, RH - 0.004, rz);
      soot.rotation.set(Math.PI / 2, 0, (k * 1.7 + li) % 6.28);
      soot.renderOrder = 2;
      soot.userData.merge = true; // (todas as manchas num desenho só, no kit.bake)
      kit.group.add(soot);
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
      flame.center.set(0.5, 0);
      flame.scale.set(0.22, 0.34, 1);
      flame.visible = false;
      kit.group.add(flame);
      const gr: Grupo = { L: li, k, cells, g, rope, ropeMat, flame, rx, rz, yTop, state: 'hang', t: 0, y: 0, vy: 0, boxes: [], off: [], rects: [] };
      // as caixas e os retângulos de quando ele estiver no chão (pedras, barra e olhal; a barra diagonal, em pedaços ao longo dela)
      const top = G.pedra.h;
      for (const i of cells) {
        const c = cell(li, i);
        const h = G.pedra.w / 2;
        gr.boxes.push({ min: V(c.x - h - 0.02, -50, c.z - h), max: V(c.x + h + 0.02, -50, c.z + h) }); // (+ o estribo, de leste e oeste)
        gr.off.push([0, top]);
        gr.rects.push([c.x - h, c.z - h, c.x + h, c.z + h]);
      }
      if (cells.length === 2) {
        const a = cell(li, cells[0]);
        const b = cell(li, cells[1]);
        const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
        for (let s = 1; s < n; s++) {
          const x = a.x + ((b.x - a.x) * s) / n;
          const z = a.z + ((b.z - a.z) * s) / n;
          gr.boxes.push({ min: V(x - 0.09, -50, z - 0.09), max: V(x + 0.09, -50, z + 0.09) });
          gr.off.push([top, top + G.barra]);
          gr.rects.push([x - 0.06, z - 0.06, x + 0.06, z + 0.06, top + G.barra]);
        }
      }
      // o olhal (a orelha da barra; a chapa da pedra sozinha)
      const eyeTop = top + (cells.length === 2 ? G.barra : 0);
      gr.boxes.push({ min: V(rx - 0.11, -50, rz - 0.11), max: V(rx + 0.11, -50, rz + 0.11) });
      gr.off.push([eyeTop, eyeTop + EYE_H]);
      gr.rects.push([rx - 0.06, rz - 0.06, rx + 0.06, rz + 0.06, eyeTop + EYE_H]);
      grupos.push(gr);
    });
    // a parede do fundo: o modelo, «ACENDER N», a cópia e os soquetes (na face de quem olha da grade), num QUADRO de ardósia (a laje escura
    // afastada da parede, com as cantoneiras de ferro): a cal do modelo e a casa lisa da cópia saltam do escuro, e os dois se leem como um par
    const face = li < 2 ? sec.parede + 0.2 : Z0 + 0.005;
    const wz = face + SLATE + 0.005;
    const modelo = kit.inscribe({ words: [L.alvo], x: G.modelo.x, y: G.modelo.y, z: wz, nx: 0, nz: 1, size: G.modelo.tam, age: 0.15, seed: 520 + li, frame: true });
    const frase = kit.inscribe({ words: ['acender', L.frase], x: G.modelo.x, y: G.frase.y, z: wz, nx: 0, nz: 1, size: 0.26, age: 0.2, seed: 530 + li, lead: true });
    const copia = kit.inscribe({ words: [null], x: G.copia.x, y: G.copia.y, z: wz, nx: 0, nz: 1, size: G.copia.tam, age: 0.15, seed: 540 + li, frame: true });
    const live = makeLivePanel(copia);
    live.draw([], [], '#ffb048', COPY_GLOW);
    const socks: THREE.MeshBasicMaterial[] = [];
    for (let j = 0; j < L.n; j++) {
      const sx = G.copia.x + (j - (L.n - 1) / 2) * 0.42;
      kit.box(0.3, 0.3, 0.14, kit.stone, sx, G.frase.y, wz + 0.07, false);
      boxes.push({ min: V(sx - 0.15, G.frase.y - 0.15, wz), max: V(sx + 0.15, G.frase.y + 0.15, wz + 0.15) });
      rects.push([sx - 0.15, wz - 0.05, sx + 0.15, wz + 0.15, G.frase.y + 0.15]); // (o soquete sai 15 cm da parede: §124)
      const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
      socks.push(m);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), m);
      dot.position.set(sx, G.frase.y, wz + 0.145);
      kit.group.add(dot);
    }
    // o quadro: da borda das escritas e dos soquetes para fora, 14 cm de margem
    {
      const bb = new THREE.Box3();
      for (const ins of [modelo, frase, copia]) for (const p of ins.panels) bb.expandByObject(p.mesh);
      bb.expandByPoint(V(G.copia.x + ((L.n - 1) / 2) * 0.42 + 0.15, G.frase.y + 0.15, wz));
      const f0 = frase.panels[0].mesh;
      bb.expandByPoint(V(f0.position.x - (f0.geometry as THREE.PlaneGeometry).parameters.width / 2 - 0.26 * 1.4, G.frase.y, wz)); // (o losango de abertura da frase, que não é painel)
      const x0 = bb.min.x - 0.14;
      const x1 = bb.max.x + 0.14;
      const y0 = bb.min.y - 0.12;
      const y1 = bb.max.y + 0.12;
      const slate = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, SLATE), slateMat());
      slate.position.set((x0 + x1) / 2, (y0 + y1) / 2, face + SLATE / 2);
      B.add(slate);
      boxes.push({ min: V(x0, y0, face - 0.01), max: V(x1, y1, face + SLATE) });
      // as quatro cantoneiras (ferro escuro, dobradas na quina) e os chumbadores
      for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]] as const) {
        B.add(placed(new THREE.BoxGeometry(0.16, 0.035, 0.014), M.ironDark, cx + sx * 0.07, cy + sy * 0.0125, face + SLATE + 0.007));
        B.add(placed(new THREE.BoxGeometry(0.035, 0.16, 0.014), M.ironDark, cx + sx * 0.0125, cy + sy * 0.07, face + SLATE + 0.007));
        B.add(placed(new THREE.BoxGeometry(0.035, 0.035, 0.03), M.iron, cx + sx * 0.05, cy + sy * 0.05, face + SLATE + 0.012));
      }
      // o chão gasto na frente do quadro (onde se para para ler) e embaixo do arco (onde se passa)
      kit.wear([[(x0 + x1) / 2, face + 0.45], [(x0 + x1) / 2, face + 1.25]], 1.3);
    }
    walls.push({ modelo, frase, live, socks });
  });

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas; cada lousa com duas de cada lado) ══
  const TL = 30;
  G.secoes.forEach((s, i) => {
    for (const sx of [-1, 1]) {
      for (const z of [s.parede + 1.9, s.zc + 1.4]) {
        if (sx > 0 && Math.abs(z - GRADE_Z) < 1.6) continue; // (a grade sul fica sem tocha do lado: emoldurada pelo fogo, ela lia como a saída; a luz dela é a fria do corredor)
        kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, i * 1.3 + z, 0xff9a3c, TL);
        kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.55));
      }
    }
  });
  // ══ A VERGA E O TETO ══
  // Em cada parede de fundo, a VIGA de pedra lavrada que atravessa a sala nas duas mísulas (o teto pesa: o capítulo do Peso), rente à parede e
  // acima de 4 m (as cordas mais perto dela estão a 2 m; o arremesso até elas vai para longe da viga). A do meio rachou e levou o estribo.
  G.secoes.forEach((s, i) => {
    const zb = s.parede + (s.parede === Z0 ? 0.3 : 0.2) + 0.25;
    for (const sx of [-1, 1]) corbel(B, M, sx * RX, RH - 0.35, zb, -sx, 0, 0.6);
    const by = RH - 0.35;
    boxes.push(stoneBeam(kit, B, M, [-RX, zb], [RX, zb], by, { h: 0.35, w: 0.5, cracks: i === 1 ? [0.3] : [] }));
  });
  // O TETO EM GRADE: em cima de cada lousa, as nervuras de pedra lavrada desenham as nove casas do chão (a mesma grade, de cabeça para baixo):
  // de baixo se vê em que casa cada pedra está. Rentes à laje (7 cm), longe de onde o dado chega (o teto dele é RH - o raio).
  for (const s of G.secoes) {
    for (const x of RIBS_X) B.stone(0.12, RIB_H, 3 * G.passo + 0.12, M.dressed, x, RH - RIB_H / 2, s.zc);
    for (const dz of RIBS_Z) B.stone(3 * G.passo - 0.12, RIB_H, 0.12, M.dressed, 0, RH - RIB_H / 2, s.zc + dz);
  }

  // ══ O DESGASTE ══
  // A ÁGUA: a linha da umidade no pé das paredes; a junta do teto que escorre só onde não há tocha perto (no canto da porta, na esquerda, e entre
  // a grade sul e a parede da G1, onde o ar frio do corredor junta água), com o chão encharcado no pé de cada escorrido
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.6);
  tideLine(kit, RX, Z1, RX, GR1, 0, -1, 0, 0.5);
  tideLine(kit, RX, GR0, RX, Z0, 0, -1, 0, 0.45);
  seep(kit, -RX, RH - 0.05, -14.7, 1, 0, 2.6, 0.5);
  seep(kit, RX, RH - 0.05, -7.4, -1, 0, 2.4, 0.5);
  wetPatch(kit, -4.55, 0, -14.75, 0.7, 1.0, 5, 0);
  wetPatch(kit, 4.55, 0, -7.4, 0.7, 1.1, 8, 0);
  // O PASSO: o chão polido embaixo dos arcos (todo mundo passa ali) e na entrada
  for (const s of G.secoes.slice(0, 2)) kit.wear([[0, s.parede + 0.9], [0, s.parede - 0.9]], 1.2);
  kit.wear([[0, Z1 - 0.1], [0, Z1 - 1.1]], 1.3);
  // QUEM PASSOU: no canto da entrada à direita, a vela de alguém e a contagem dele riscada na parede (longe das lousas e das escritas)
  traces(kit, 1, 4.4, 1.35, { x: RX, z: 0.95, nx: -1, nz: 0 }, 5);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  const st = LOUSAS.map(() => ({ used: 0, solved: false, readT: 0, failT: -1, glow: 0 }));
  let doorK = 0;
  let solved = false;
  let releaseDie = false; // (depois do erro, o dado volta sozinho para a mão)
  let aimIdx = -1; // a corda sob a mira (o motor pergunta com fireAim)
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1; // o arremesso mirou esta corda: só ela queima neste voo
  let prevState = ctx.die.state;
  let clock = 0;
  const gate = shotGate(ctx.die);
  const lousaAt = (z: number) => (z > G.secoes[0].parede ? 0 : z > G.secoes[1].parede ? 1 : 2);
  // a lousa em que se pode queimar agora: a da seção do jogador, não resolvida, não errando, com cordas
  const armed = (li: number) => !st[li].solved && st[li].failT < 0 && st[li].used < LOUSAS[li].n && li === lousaAt(ctx.player.pos.z);
  const ropeBottom = (gr: Grupo) => gr.yTop + gr.y;
  const setRope = (gr: Grupo, len: number) => {
    gr.rope.visible = len > 0.01;
    gr.rope.scale.y = Math.max(0.01, len);
    gr.rope.position.set(gr.rx, RH - len / 2, gr.rz);
  };
  const hang = (gr: Grupo) => {
    gr.state = 'hang';
    gr.y = 0;
    gr.vy = 0;
    gr.t = 0;
    gr.g.position.y = 0;
    gr.flame.visible = false;
    gr.ropeMat.color.setHex(0x8a7550);
    setRope(gr, RH - gr.yTop);
    for (const b of gr.boxes) b.min.y = b.max.y = -50;
    for (const i of gr.cells) stoneOn[gr.L][i] = false;
  };
  const land = (gr: Grupo) => {
    gr.state = 'down';
    for (const i of gr.cells) stoneOn[gr.L][i] = true;
  };
  for (const gr of grupos) hang(gr);
  const burn = (gr: Grupo) => {
    gr.state = 'burn';
    gr.t = 0;
    st[gr.L].used++;
    ctx.sfx('ignite', `lpedra${gr.L}-${gr.k}`);
  };
  const resetLousa = (li: number) => {
    for (const gr of grupos) if (gr.L === li) hang(gr);
    for (const p of plates[li]) p.reset();
    st[li].used = 0;
    st[li].readT = 0;
    st[li].failT = -1;
  };
  // o desenho do chão agora (as placas afundadas)
  const drawing = (li: number) => plates[li].map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0);
  const target = (li: number) => [...(glyphsOf(LOUSAS[li].alvo)[0]?.p ?? [])].sort((a, b) => a - b);
  const settled = (li: number) => grupos.every((gr) => gr.L !== li || gr.state === 'hang' || gr.state === 'down');
  // o dado de Peso parado numa placa LIVRE desta lousa (não em cima de pedra)
  const dieOnFree = (li: number) => ctx.die.face === 2 && ctx.die.state === 'rest' && plates[li].some((p, i) => !stoneOn[li][i] && p.holds() && p.down);

  const ropeHit = (gr: Grupo, p: THREE.Vector3) => gr.state === 'hang' && Math.hypot(p.x - gr.rx, p.z - gr.rz) < HIT && p.y > ropeBottom(gr) - 0.3 && p.y < RH;

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    // o voo começou: se a mira estava numa corda, só ela queima neste arremesso
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      releaseDie = false;
    }
    prevState = d.state;
    // ── o dado de Fogo nas cordas ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      for (const gr of grupos) {
        if (!ropeHit(gr, d.pos)) continue;
        if (lock >= 0 && grupos[lock] !== gr) continue;
        const li = gr.L;
        if (!gate.take()) break;
        if (armed(li)) burn(gr);
        else ctx.sfx('error'); // (a corda está fria: as cordas desta lousa acabaram, ou ela já foi lida)
        break;
      }
    }
    // ── as cordas queimando e as pedras caindo ──
    for (const gr of grupos) {
      if (gr.state === 'burn') {
        if (!ctx.paused()) gr.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, gr.t / BURN);
        gr.flame.visible = true;
        gr.flame.material.map = kit.frame(t * 9 + gr.k * 2 + gr.L);
        gr.flame.position.set(gr.rx, gr.yTop + 0.02, gr.rz + 0.03);
        gr.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          gr.state = 'fall';
          gr.vy = 0;
          gr.flame.visible = false;
          setRope(gr, (RH - gr.yTop) * 0.45); // (o pedaço de cima fica preso no argolão, queimado)
        }
      } else if (gr.state === 'fall') {
        gr.vy -= 14 * dt;
        gr.y += gr.vy * dt;
        const floor = -G.pendura + 0.07;
        if (gr.y <= floor) {
          gr.y = floor;
          land(gr);
          ctx.sfx('plate');
        }
      }
      if (gr.state === 'down') {
        // a pedra acompanha a placa que ela afundou
        const p = plates[gr.L][gr.cells[0]];
        gr.y = -G.pendura + 0.07 - 0.07 * p.k;
      }
      gr.g.position.y = gr.y;
      const on = gr.state === 'down' || (gr.state === 'fall' && gr.y < -G.pendura + 0.5);
      for (let j = 0; j < gr.boxes.length; j++) {
        const b = gr.boxes[j];
        const y0 = G.pendura + gr.y;
        b.min.y = on ? y0 + gr.off[j][0] : -50;
        b.max.y = on ? y0 + gr.off[j][1] : -50;
      }
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const [i, gr] of grupos.entries()) if (gr.state === 'hang') gr.ropeMat.color.setHex(aimed === i ? 0xe0b878 : 0x8a7550);
    // ── as placas ──
    for (const row of plates) for (const p of row) p.update(dt);
    // ── cada lousa: a cópia ao vivo, os soquetes, a leitura ──
    LOUSAS.forEach((L, li) => {
      const s = st[li];
      const w = walls[li];
      for (let j = 0; j < w.socks.length; j++) w.socks[j].color.setHex(s.solved ? 0xffd36b : j < s.used ? 0xff7a2e : 0x2a1a14);
      if (s.solved) {
        w.live.draw(target(li), [], '#ffd36b', 1.2);
      } else if (s.failT >= 0) {
        // (L2/L3, DESIGN.md §159) a cópia não pisca o que ele escreveu: a Casa recusa e, no escuro, a sala inteira volta ao começo
        w.live.draw([], [], '#ffb048', COPY_GLOW);
        if (s.failT < 90) {
          s.failT = 99; // (o escuro: espera a Casa repor)
          ctx.recusa({ entrada: true });
        }
      } else {
        // (L2) a casa lisa da cópia fica VAZIA até a Casa aceitar (sem a cópia ao vivo do chão: o que está escrito se lê nas placas)
        w.live.draw([], [], '#ffb048', COPY_GLOW); // (cenógrafo: com 0,3, a casa lisa vazia sumia na parede no celular)
        // a leitura: as N cordas caíram e o dado de Peso descansa numa placa livre
        if (s.used === L.n && settled(li) && dieOnFree(li)) {
          if (!ctx.paused()) s.readT += dt;
          if (s.readT > 0.6) {
            s.readT = 0;
            const ok = drawing(li).join() === target(li).join();
            if (ok) {
              s.solved = true;
              ctx.sfx('piece');
              if (li < 2) ctx.sfx('door');
            } else {
              s.failT = 1; // (L3: a recusa, no próximo quadro)
            }
          }
        } else s.readT = 0;
      }
      // o modelo e a frase acendem quando a lousa foi lida certa
      s.glow += ((s.solved ? 1 : 0) - s.glow) * Math.min(1, dt * 4);
      // (cenógrafo) apagadas, as escritas do quadro refletem só parte da luz, como as da balança (§127.1): a cal, a 2 m das tochas, pegava o
      // laranja e lia como acesa; acesas, voltam à cor cheia e a luz dourada corre por cima
      for (const p of [...w.modelo.panels, ...w.frase.panels]) {
        p.fire = s.glow;
        p.mat.color.setScalar(0.62 + 0.38 * s.glow);
      }
    });
    // ── as grades e a porta ──
    gates[0].open = st[0].solved ? 1 : 0;
    gates[1].open = st[1].solved ? 1 : 0;
    for (const g of gates) g.update(dt);
    syncChains();
    if (st[2].solved && !solved) {
      solved = true;
      ctx.sfx('door');
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    }
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__lousaPedra = {
      state: () => ({
        lousas: st.map((s, li) => ({ ...s, drawing: drawing(li), target: target(li), stones: stoneOn[li].map((v, i) => (v ? i : -1)).filter((i) => i >= 0) })),
        grupos: grupos.map((g) => `${g.L}:${g.cells.join('-')}:${g.state}`),
        solved,
        door: +doorK.toFixed(2),
        gates: gates.map((g) => +g.k.toFixed(2)),
        lock,
      }),
      // onde ficam as coisas (para os testes mirarem de verdade): a corda de cada grupo, a placa de cada casa
      rope: (li: number, k: number) => {
        const gr = grupos.find((g) => g.L === li && g.k === k)!;
        return [gr.rx, gr.yTop + 0.25, gr.rz];
      },
      cell: (li: number, i: number) => {
        const c = cell(li, i);
        return [c.x, c.z];
      },
      burn: (li: number, k: number) => {
        const gr = grupos.find((g) => g.L === li && g.k === k)!;
        if (gr.state === 'hang' && armed(li)) burn(gr);
      },
      G,
      LOUSAS,
    };

  // (L3, DESIGN.md §159) a recusa: as três lousas voltam ao começo (as pedras penduradas, as placas em cima, as cordas frias), as grades descem
  // (por isso o jogador volta à entrada)
  const recomecar = () => {
    LOUSAS.forEach((_, li) => {
      resetLousa(li);
      st[li].solved = false;
    });
    for (const g of gates) {
      g.open = 0;
      g.set(0);
    }
    releaseDie = true; // (o dado que ficou na peça não pede outro julgamento: volta para a mão)
  };

  return {
    chapter: 2,
    name: 'A Lousa de Pedra',
    recomecar,
    estado: () => ({ lousas: st.map((q) => [q.used, q.solved, q.failT >= 0]), grupos: grupos.map((g) => g.state) }),
    subtitle: T('Cheira a ferrugem.', 'It smells of rust.', 'Huele a óxido.'), // (§164: «por um fio» dizia que as pedras vão cair)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 7, far: 28 },
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...gates.flatMap((g) => g.boxes), ...grupos.flatMap((g) => g.boxes)],
    ambience: { size: 0.75, drips: [{ x: -4.55, y: 0, z: -14.75 }, { x: 4.55, y: 0, z: -7.4 }] }, // (as gotas onde a água escorre: §130.1)
    // a mira de Fogo: sobre uma corda ainda presa, da lousa onde o jogador está, se ainda há cordas
    fireAim(o, d) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = d.x * d.x + d.z * d.z;
      if (hh > 1e-6)
        grupos.forEach((gr, i) => {
          if (gr.state !== 'hang' || !armed(gr.L)) return;
          const tt = ((gr.rx - o.x) * d.x + (gr.rz - o.z) * d.z) / hh;
          if (!(tt > 0.3 && tt < 12)) return;
          const lat = Math.hypot(o.x + d.x * tt - gr.rx, o.z + d.z * tt - gr.rz);
          const py = o.y + d.y * tt;
          if (lat > 0.2 || py < ropeBottom(gr) - 0.25 || py > RH) return;
          if (tt < bt) {
            bt = tt;
            bi = i;
            best = V(gr.rx, Math.max(ropeBottom(gr) + 0.06, Math.min(RH - 0.1, py)), gr.rz);
          }
        });
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      grupos.forEach((gr, i) => {
        if (gr.state !== 'hang' || !armed(gr.L)) return;
        if (lock >= 0 && lock !== i) return;
        const q = V(gr.rx, Math.max(ropeBottom(gr) + 0.06, Math.min(RH - 0.1, p.y)), gr.rz);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      });
      return best;
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...(gates.map((g) => g.rect()).filter(Boolean) as Rect[]), ...grupos.filter((g) => g.state === 'down').flatMap((g) => g.rects)],
    clampDie(p, vel, e, R) {
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -RX + R) {
        p.x = -RX + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > RX - R) {
        p.x = RX - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor: () => 0,
    // o dado de Peso numa placa fica (é ele que faz a Casa ler); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && plates.some((row) => row.some((p) => p.holds())),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      LOUSAS.forEach((_, li) => {
        resetLousa(li);
        st[li].solved = false;
        st[li].glow = 0;
      });
      for (const g of gates) {
        g.open = 0;
        g.set(0);
      }
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: as três lousas escritas (as pedras da resposta no chão), as grades em cima e a porta aberta, sem som
      LOUSAS.forEach((_, li) => {
        for (const k of SOLUCAO[li].queima) {
          const gr = grupos.find((g) => g.L === li && g.k === k)!;
          gr.state = 'down';
          gr.y = -G.pendura;
          setRope(gr, (RH - gr.yTop) * 0.45);
          gr.ropeMat.color.setHex(0x2a2018);
          land(gr);
        }
        st[li].solved = true;
        st[li].used = LOUSAS[li].n;
        st[li].glow = 1;
        for (const p of plates[li]) p.force(false);
        for (const k of SOLUCAO[li].queima) for (const i of LOUSAS[li].grupos[k]) plates[li][i].force(true);
      });
      for (const g of gates) {
        g.open = 1;
        g.set(1);
      }
      solved = true;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}

function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
const turned = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, yaw: number) => {
  const m = placed(g, mat, x, y, z);
  m.rotation.y = yaw;
  return m;
};
// as partes de uma peça que anda, juntadas numa malha por material dentro do grupo dela (um desenho por material; o mesmo do Contrapeso)
export class Parts {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Mesh) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const list = this.by.get(m.material as THREE.Material) ?? [];
    list.push(g);
    this.by.set(m.material as THREE.Material, list);
    m.geometry.dispose();
  }
  box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    this.add(placed(new THREE.BoxGeometry(w, h, d), mat, x, y, z));
  }
  // `noCollide` (o motivo vai no comentário de quem chama)
  bake(parent: THREE.Object3D, surfaces: THREE.Object3D[] | null, noCollide = false) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((g) => g.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      if (noCollide) m.userData.noCollide = true;
      parent.add(m);
      surfaces?.push(m);
    });
    this.by.clear();
  }
}

// ── os materiais da sala (uma vez só para o jogo inteiro) ──
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
function rngOf(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 4294967296;
  };
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = repeat ? THREE.NearestMipmapNearestFilter : THREE.NearestFilter;
  t.generateMipmaps = repeat;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// A PEDRA (a pendurada, a caída e a da amostra): a pedra AFERIDA dos pesos da balança (0xaab4ac), lisa e clara, sem junta e sem marca (com o
// PEDRA nas faces, uma pedra cúbica lia como um DADO mostrando três, numa sala em que os pontos são números: o nome fica no pedestal da amostra).
// Só o grão miúdo, uns poros e a quina um tom abaixo (sem ela, duas faces da mesma cor viravam uma mancha no pixel). 32 px por face de 44 cm.
let paleM: THREE.MeshLambertMaterial | null = null;
export function paleStone() {
  if (paleM) return paleM;
  const r = rngOf(5303);
  const N = 32;
  const t = canvasTex(N, N, (g) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const v = r();
        const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1;
        g.fillStyle = edge ? (v < 0.5 ? '#8e9890' : '#96a098') : v < 0.02 ? '#8c968e' : v < 0.2 ? '#a0aaa2' : v < 0.86 ? '#aab4ac' : v < 0.985 ? '#b4beb6' : '#c2ccc4';
        g.fillRect(x, y, 1, 1);
      }
  });
  paleM = lambert(t);
  paleM.color.setScalar(0.76); // (debaixo da luz que anda com a câmera, a pedra clara logo acima da cabeça estourava em laranja)
  return paleM;
}
// o FERRO LISO da barra e do olhal: claro e azulado, sem a textura do ferro velho (o mesmo do ferrolho da balança, §127.1)
let barM: THREE.MeshLambertMaterial | null = null;
export const barIron = () => (barM ??= lambert(null, 0x6e7b8e));
export const ropeMat0 = (() => {
  let m: THREE.MeshLambertMaterial | null = null;
  return () => (m ??= lambert(null, 0x8a7550));
})();
let holeM: THREE.MeshBasicMaterial | null = null;
export const holeMat = () => (holeM ??= new THREE.MeshBasicMaterial({ color: 0x030303 }));
// A ARDÓSIA do quadro: escura, verde-azulada, em lâminas (as linhas finas na horizontal, falhadas) e o grão; sem risco nenhum (risco é giz, e o
// giz não é daqui). 48 px por metro, repetida.
let slateM: THREE.MeshLambertMaterial | null = null;
export function slateMat() {
  if (slateM) return slateM;
  const r = rngOf(7717);
  const N = 64;
  const t = canvasTex(
    N,
    N,
    (g) => {
      for (let y = 0; y < N; y++) {
        const lam = y % 11 === 0 || y % 23 === 7;
        for (let x = 0; x < N; x++) {
          const v = r();
          g.fillStyle = lam && v < 0.7 ? '#121718' : v < 0.08 ? '#151b1c' : v < 0.7 ? '#192021' : v < 0.95 ? '#1d2526' : '#252e30';
          g.fillRect(x, y, 1, 1);
        }
      }
    },
    true,
  );
  t.repeat.set(1.3, 1.3);
  return (slateM = lambert(t));
}
// a FULIGEM no teto em volta do furo de cada corda: uma mancha macia e irregular (o pontilhado do pós-processo faz a borda), mais densa no meio
// e mais rala para fora; transparente, nunca preta (preta e recortada, ela lia como um buraco no teto)
let sootM: THREE.MeshBasicMaterial | null = null;
export function sootMat() {
  if (sootM) return sootM;
  const r = rngOf(919);
  const N = 32;
  const ph = [r() * 6, r() * 6, r() * 6];
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N - 0.5;
      const v = (y + 0.5) / N - 0.5;
      const a = Math.atan2(v, u);
      const edge = 0.5 * (1 + 0.18 * Math.sin(a * 3 + ph[0]) + 0.1 * Math.sin(a * 5 + ph[1]) + 0.06 * Math.sin(a * 9 + ph[2]));
      const d = Math.hypot(u, v) / edge;
      const k = Math.max(0, Math.min(1, (1 - d) * 1.3));
      const o = (y * N + x) * 4;
      img.data[o] = 12;
      img.data[o + 1] = 10;
      img.data[o + 2] = 9;
      img.data[o + 3] = Math.round(k * k * 0.55 * 255);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (sootM = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
}
// O PANO DO FUNDO do corredor da grade sul (vista provisória do salão): a névoa fria do salão, clara no meio e no chão, escurecendo para cima e
// para os lados, em faixas pontilhadas (o pixel do jogo faz o degradê). Sem forma nenhuma dentro: a Balança Grande vem com a s18.
let mistT: THREE.CanvasTexture | null = null;
function mistTexture() {
  if (mistT) return mistT;
  const W = 32;
  const H = 48;
  mistT = canvasTex(W, H, (g) => {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = Math.abs(x + 0.5 - W / 2) / (W / 2);
        const v = 1 - (y + 0.5) / H; // 0 embaixo
        const k = Math.max(0, 1 - 0.9 * u * u) * (0.35 + 0.65 * Math.exp(-((v - 0.32) * (v - 0.32)) / 0.08));
        const lv = k + (dith(x, y) - 0.5) * 0.18;
        g.fillStyle = lv > 0.72 ? '#7c8e9a' : lv > 0.5 ? '#56666f' : lv > 0.3 ? '#34414a' : lv > 0.14 ? '#1c252b' : '#0b1014';
        g.fillRect(x, y, 1, 1);
      }
  });
  return mistT;
}
