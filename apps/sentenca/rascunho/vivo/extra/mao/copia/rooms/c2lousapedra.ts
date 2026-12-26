// CAPÍTULO 2 · SALA 5 · A LOUSA DE PEDRA (refeita em 07/12 pela régua nova: docs/DIFICULDADE.md §11.2, item 8; DESIGN.md §173;
// `tools/verify_c2_lousa_pedra.mjs`). Fogo + Peso: O DITADO.
// As três lousas viraram UMA, maior: dezesseis PLACAS no chão do salão, numa grade 4×4 (placa afundada = ponto; o glifo, que é 3×3, cabe em
// qualquer uma das quatro janelas dela). Em cima, penduradas no teto, PEDRAS (o achado da palavra fica no pedestal da entrada): uma corda segura
// uma pedra SOZINHA ou uma BARRA de ferro com uma pedra em cada ponta; e duas barras ENCADEADAS, em X: a de baixo pende da de cima por uma corda
// curta no cruzamento (o ELO). O dado de Fogo queima uma corda e o que ela segura cai e FICA: a corda de cima leva as duas barras, o elo só a de
// baixo. O dado de Peso afunda UMA placa livre (pode ser embaixo de uma pedra ainda pendurada) e é ele que faz a Casa ler.
// O DITADO: três quadros, um em cada parede do salão (TRÊS na esquerda, CINCO no fundo, TODOS na direita). Cada vez que o dado de Peso descansa
// numa placa livre, a Casa lê o chão INTEIRO: se ele é uma das palavras ainda não lidas, vista DE QUEM OLHA PARA A PAREDE DELA (o alto do glifo
// do lado da parede, a esquerda dele à esquerda de quem olha), o quadro acende. Senão, a Casa recusa (L2/L3, DESIGN.md §159: sem dizer por quê,
// sem cópia, sem «ACENDER N») e no escuro a sala inteira volta ao começo. As pedras caídas FICAM de uma palavra para a outra: o ditado se planeja
// de trás para a frente. As três aceitas, a porta abre.
// Solução (o verificador prova): TRÊS: queimar o ELO do X (cai só a barra de baixo, 9-12) e o dado na casa 6, embaixo da pedra sozinha. CINCO:
// queimar as pedras sozinhas das casas 4 e 6; o dado na casa 14 (a única sem nada em cima). TODOS: queimar a corda de cima do X (8-13) e a barra
// 5-10; o dado na 14.
// (As pedras e as barras penduradas ficam fora da colisão: estão acima da cabeça, e o arremesso de Fogo até as cordas passa por ali, como os
// pesos da Balança do capítulo 1. Caídas, são sólidas.)
// A ARTE (cenógrafo, DESIGN.md §130.1 e §173.1, a da lousa única): a sala de ditado da Casa. No teto, a mesma
// grade do chão em nervuras de pedra: a Casa pendura as pedras ali e, no escuro, puxa as cordas de volta pelos furos de ferro (em volta de cada
// furo, a fuligem velha de quem queimou cordas antes). O que PESA é pedra aferida, lisa e clara; o resto é estrutura escura. Os quadros são de
// ardósia, com cantoneiras de ferro. À direita da lousa, pela grade da parede sul, o corredor frio que vai ao fundo do salão.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, corbel, perMeter, pesoMats, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeGate, makePlate, type Gate, type Plate } from '../pesoFisica';
import { shotGate } from './shell';
import { traces } from './dress';
import { achadoRelief } from '../achados';
import { PLANTA_ON, planDoors } from '../plan';
import { glyphsOf } from '../../story/lexicon';
import type { Box, Ctx, Rect, Room } from '../types';
import type { Inscription } from '../inscription';
import { T } from '../../i18n';

// ── A LOUSA E A GEOMETRIA (tools/verify_c2_lousa_pedra.mjs, `LOUSA` e `GEO`): NÃO mude um sem mudar o outro ──
// As casas da lousa: 0..15, linha a linha; a linha 0 é a do FUNDO (a da porta), a coluna 0 é a da ESQUERDA de quem entra. `itens`: o que pende
// do teto; `c` = as casas que ele derruba (uma = pedra sozinha; duas = barra); `elo` (só nas peças de CIMA) = a peça de baixo, pendurada nela
// pela corda curta do cruzamento (queimar a corda de cima derruba as duas; queimar o elo, só a de baixo). `palavras`: o ditado, cada palavra
// no quadro de uma parede (B fundo, L esquerda, R direita, F o muro da G1, do lado do salão), lida no chão DE QUEM OLHA PARA AQUELA PAREDE.
// `solucao`: o que caiu e onde estava o dado em cada palavra aceita (só para o `skip` e os testes).
type Parede = 'B' | 'L' | 'R' | 'F';
const LOUSA: { itens: { c: number[]; elo?: number }[]; palavras: { w: string; parede: Parede }[]; solucao: { palavra: number; cai: number[]; dado: number }[] } = {
  itens: [
    { c: [9, 12] }, // 0: a barra de baixo do X (pende da 1 pelo elo)
    { c: [8, 13], elo: 0 }, // 1: a barra de cima do X
    { c: [4] },
    { c: [6] },
    { c: [5, 10] },
    { c: [3] },
    { c: [1] },
    { c: [11] },
    { c: [0] },
    { c: [15] },
  ],
  palavras: [
    { w: 'n3', parede: 'L' },
    { w: 'n5', parede: 'B' },
    { w: 'todos', parede: 'R' },
  ],
  solucao: [
    { palavra: 0, cai: [0], dado: 6 },
    { palavra: 1, cai: [0, 2, 3], dado: 14 },
    { palavra: 2, cai: [0, 1, 2, 3, 4], dado: 14 },
  ],
};
const G = {
  RX: 5.0, Z1: 2.0, Z0: -22.0, TETO: 4.4,
  G1: -6.0, // o muro da grade que fica (aberta): a antessala para trás, o salão da lousa para a frente
  ZC: -14.0, // o centro da lousa
  passo: 1.8,
  placa: 0.7,
  pedra: { w: 0.44, h: 0.3 },
  barra: 0.08,
  baixo: 2.1, // o pé das pedras de baixo (o jogador passa por baixo: o olho a 1,6 m)
  alto: 2.65, // o pé das pedras de cima (as peças que seguram outra pelo elo)
  ergue: 0.22, // a sela alta da barra de cima: caída, ela passa por cima da de baixo
  quadro: { y: 1.4, tam: 0.9 },
  // o centro de cada quadro (x, z) na face da parede
  paredes: { B: [-3.2, -22.0], L: [-5.0, -14.0], R: [5.0, -14.0], F: [-3.0, -6.2] } as Record<Parede, [number, number]>,
};
const TW = 0.4; // as paredes de fora
const HW = 1.0; // a meia largura do arco da grade
const ARCH = 2.9; // o alto do arco
const HIT = 0.24; // o dado de Fogo a menos disto de uma corda a queima
// (enigmista, §173) o arremesso de Fogo do motor (PHYS[3] em scene.ts: 8,5 m/s, g 16) e a mão (handWorld em engine/die.ts: 0,6 m à frente do olho,
// 0,3 m à direita, 26 cm abaixo dele): a mira manda o dado ao ponto mais alto da corda que o arco ALCANÇA (o verificador confere os números)
const FOGO_V = 8.5;
const FOGO_G = 16;
const MAO = { frente: 0.6, lado: 0.3, baixo: 0.26 };
const FOLGA = 0.03; // (o arco termina 3 cm abaixo do teto do alcance: o passo da física não perde o alvo)
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const READ = 0.6; // o dado parado na placa até a Casa ler
const GRADE_Z = -10.0; // (a grade para o fundo do salão, na parede da direita: o atalho que só abre depois da s18; planta_cap2.py)
const PEDRA_X = -3.6; // a pedra de amostra no pedestal, com PEDRA talhado (o achado da palavra), logo depois da entrada
const PEDRA_Z = 0.9;
// (a arte)
const SLATE = 0.035; // a espessura do quadro de ardósia (as escritas ficam 5 mm na frente dele)
const RIB_H = 0.07; // as nervuras do teto
const RIBS = [-2, -1, 0, 1, 2].map((k) => k * G.passo); // (as linhas entre as casas, e a borda da grade)

type GState = 'hang' | 'burn' | 'fall' | 'down';
interface Peca {
  i: number;
  cells: number[];
  alto: boolean; // pende no nível de cima (segura outra pelo elo)
  pai: number; // a peça de cima que a segura pelo elo (-1: pende do teto)
  y0: number; // o pé das pedras, pendurada
  lift: number; // a sela da barra (0 nas de baixo)
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  rx: number;
  rz: number; // onde a corda (ou o elo) desce
  yTop: number; // de onde a corda sai (o alto da pedra, ou o da barra)
  state: GState;
  t: number;
  y: number; // o quanto a peça já desceu (≤ 0)
  vy: number;
  boxes: Box[];
  off: [number, number][];
  rects: Rect[];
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
  const cell = (i: number) => ({ x: ((i & 3) - 1.5) * G.passo, z: G.ZC + ((i >> 2) - 1.5) * G.passo });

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

  // ══ O MURO DA G1: o arco no meio, o nicho do contrapeso à direita dele, o resto cheio até o teto ══
  // (a lousa é uma só agora, no salão: a grade fica ERGUIDA, a passagem da antessala para o salão; o muro da G2 saiu)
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
  // O NICHO DO CONTRAPESO: o fundo de pedra, a verga de pedra lavrada em cima, a parede cheia acima dela, e a corrente que desce da verga até a
  // orelha do contrapeso (ela encurta quando a grade sobe e o contrapeso desce).
  const NICHE_TOP = 3.55; // (o contrapeso da grade fechada vai até 3,40 m, com a orelha)
  const cwChains: { m: THREE.Mesh; g: number }[] = [];
  const chainM = lambert(null, 0x3a4250);
  {
    const z = G.G1;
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
    cwChains.push({ m: ch, g: 0 });
  }
  const syncChains = () => {
    for (const c of cwChains) {
      const p = gates[c.g].cwTop();
      const len = Math.max(0.02, NICHE_TOP - p.y);
      c.m.scale.y = len;
      c.m.position.set(p.x, p.y + len / 2, p.z);
    }
  };
  const ergueG1 = () => {
    gates[0].open = 1;
    gates[0].set(1);
    syncChains();
  };
  ergueG1();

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

  // ══ A LOUSA: dezesseis placas no chão, o que pende do teto e os quadros do ditado nas paredes ══
  const plates: Plate[] = [];
  const stoneOn: boolean[] = Array(16).fill(false);
  for (let i = 0; i < 16; i++) {
    const c = cell(i);
    const p = makePlate(kit, ctx, { autoAim: false, x: c.x, z: c.z, half: G.placa, load: () => stoneOn[i], quiet: () => ctx.die.face === 3 && ctx.die.thrown, batch: B });
    boxes.push(...p.boxes);
    plates.push(p);
  }
  // o pai de cada peça de baixo (a de cima que a segura pelo elo)
  const paiDe = LOUSA.itens.map((_, i) => LOUSA.itens.findIndex((o) => o.elo === i));
  const ropeGeo = new THREE.BoxGeometry(0.055, 1, 0.055);
  // (cenógrafo, §173.1) a corda de cada peça (um material por corda: a mira clareia só ela, o fogo escurece só ela). Os NÓS também são dela:
  // o nó em cima do olhal anda com a pedra (caída, ela leva o nó queimado); o nó de cima do ELO fica no olhal de baixo da barra de cima. Mirar o
  // elo clareia os dois nós dele, de barra a barra; mirar a corda de cima, a corda até o teto. As duas são da mesma corda, na mesma cor.
  const ropeMats = LOUSA.itens.map(() => ropeMat0().clone());
  const knot = (P: Parts, mat: THREE.Material, x: number, y: number, z: number) => {
    P.box(0.1, 0.07, 0.1, mat, x, y, z);
    P.box(0.035, 0.1, 0.035, mat, x + 0.05, y - 0.07, z + 0.02); // (a ponta que sobra do nó)
  };
  const pecas: Peca[] = LOUSA.itens.map((it, i) => {
    const alto = it.elo != null;
    const y0 = alto ? G.alto : G.baixo;
    const lift = alto ? G.ergue : 0;
    const g = new THREE.Group();
    kit.group.add(g);
    // (a peça inteira é uma malha por material: a pedra, o ferro claro, o ferro escuro. Pendurada, fica acima da cabeça e fora da colisão, como os
    // pesos da Balança; caída, as caixas dela são as da peça, `pc.boxes`: §124)
    const P = new Parts();
    for (const k of it.c) {
      const c = cell(k);
      stoneWithIron(P, c.x, y0, c.z, it.c.length === 1);
    }
    let rx = cell(it.c[0]).x;
    let rz = cell(it.c[0]).z;
    let yTop = y0 + G.pedra.h;
    if (it.c.length === 2) {
      // A BARRA: o ferro grosso e liso deitado nas duas pedras (as pontas numa sela escura; na de CIMA a sela é alta, um poste: caída, ela passa por
      // cima da de baixo), e no meio, em pé, a ORELHA com a argola grande onde a corda amarra
      const a = cell(it.c[0]);
      const b = cell(it.c[1]);
      const len = Math.hypot(b.x - a.x, b.z - a.z) + G.pedra.w * 0.6;
      const yaw = Math.atan2(b.x - a.x, b.z - a.z);
      rx = (a.x + b.x) / 2;
      rz = (a.z + b.z) / 2;
      yTop = y0 + G.pedra.h + lift + G.barra;
      const yb = y0 + G.pedra.h + lift + G.barra / 2;
      P.add(turned(new THREE.BoxGeometry(0.15, G.barra, len), barIron(), rx, yb, rz, yaw));
      const base = y0 + G.pedra.h; // (o alto do estribo da pedra)
      for (const c of [a, b]) {
        if (lift > 0) {
          // (cenógrafo, §173.1) A SELA ALTA da barra de cima é um CAVALETE: a chapa no estribo, duas pernas em A e o berço de duas bochechas em
          // que a barra deita. Entre a pedra e a barra fica AR (de baixo e de lado se vê o vão): pendurada, ela lê «mais alta que a outra»; caída,
          // a barra passa por cima da de baixo nas pernas dela. (O poste cheio de antes lia como uma pedra mais alta.)
          P.add(turned(new THREE.BoxGeometry(0.4, 0.025, 0.12), M.ironDark, c.x, base + 0.0125, c.z, yaw));
          const legA = Math.atan2(0.13, lift);
          const legL = Math.hypot(0.13, lift);
          for (const s of [-1, 1]) {
            P.add(turned(new THREE.BoxGeometry(0.045, legL, 0.07).rotateZ(s * legA).translate(s * 0.105, lift / 2, 0), M.ironDark, c.x, base, c.z, yaw));
            P.add(turned(new THREE.BoxGeometry(0.03, 0.12, 0.15).translate(s * 0.09, lift + G.barra / 2, 0), M.ironDark, c.x, base, c.z, yaw)); // a bochecha
          }
          P.add(turned(new THREE.BoxGeometry(0.21, 0.02, 0.15).translate(0, lift - 0.01, 0), M.ironDark, c.x, base, c.z, yaw)); // o berço
        } else {
          const sh = G.barra + 0.03;
          P.add(turned(new THREE.BoxGeometry(0.2, sh, 0.2), M.ironDark, c.x, base + sh / 2 - 0.0125, c.z, yaw)); // a sela baixa
        }
        P.add(turned(new THREE.BoxGeometry(0.06, 0.03, 0.06), barIron(), c.x, yTop + 0.03, c.z, yaw)); // a cabeça do parafuso
      }
      P.add(turned(new THREE.BoxGeometry(0.045, 0.13, 0.24), barIron(), rx, yTop + 0.065, rz, yaw)); // a orelha
      P.add(turned(new THREE.BoxGeometry(0.22, 0.03, 0.3), M.ironDark, rx, yTop + 0.012, rz, yaw)); // (a chapa da orelha, rebitada na barra)
      P.add(turned(new THREE.TorusGeometry(0.085, 0.026, 5, 10), barIron(), rx, yTop + 0.13, rz, yaw + Math.PI / 2)); // a argola
      knot(P, ropeMats[i], rx, yTop + 0.27, rz);
      if (it.elo != null) {
        // (cenógrafo, §173.1) o OLHAL DE BAIXO da barra de cima, no cruzamento: o elo amarra AQUI (não atravessa a barra). A chapa por baixo da
        // barra, a argola pendurada e o nó do elo, da corda do elo
        const y1 = base + lift;
        P.add(turned(new THREE.BoxGeometry(0.2, 0.025, 0.2), M.ironDark, rx, y1 - 0.0125, rz, yaw));
        P.add(turned(new THREE.TorusGeometry(0.06, 0.022, 5, 10), barIron(), rx, y1 - 0.085, rz, yaw + Math.PI / 2));
        knot(P, ropeMats[it.elo], rx, y1 - 0.19, rz);
      }
    } else knot(P, ropeMats[i], rx, yTop + 0.24, rz); // (o nó em cima do olhal da pedra sozinha)
    P.bake(g, null, true);
    const ropeMat = ropeMats[i];
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true; // (fina, acima da cabeça)
    kit.group.add(rope);
    // o FURO do teto por onde a corda sobe (só nas que pendem do teto; a de baixo de um elo pende da de cima): a chapa, a bucha de ferro e o
    // escuro do furo; em volta, a fuligem velha das cordas queimadas antes
    if (paiDe[i] < 0) {
      const onRib = RIBS.some((x) => Math.abs(rx - x) < 0.05) || RIBS.some((dz) => Math.abs(rz - G.ZC - dz) < 0.05);
      const cy = onRib ? RH - RIB_H : RH;
      B.add(placed(new THREE.BoxGeometry(0.24, 0.025, 0.24), M.ironDark, rx, cy - 0.0125, rz));
      B.add(placed(new THREE.TorusGeometry(0.055, 0.018, 4, 10).rotateX(Math.PI / 2), M.iron, rx, cy - 0.03, rz));
      B.add(placed(new THREE.CircleGeometry(0.05, 8).rotateX(Math.PI / 2), holeMat(), rx, cy - 0.027, rz));
      const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), sootMat());
      soot.position.set(rx, RH - 0.004, rz);
      soot.rotation.set(Math.PI / 2, 0, (i * 1.7) % 6.28);
      soot.renderOrder = 2;
      soot.userData.merge = true; // (todas as manchas num desenho só, no kit.bake)
      kit.group.add(soot);
    }
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.22, 0.34, 1);
    flame.visible = false;
    kit.group.add(flame);
    const pc: Peca = { i, cells: it.c, alto, pai: paiDe[i], y0, lift, g, rope, ropeMat, flame, rx, rz, yTop, state: 'hang', t: 0, y: 0, vy: 0, boxes: [], off: [], rects: [] };
    // as caixas e os retângulos de quando ela estiver no chão (pedras com a sela, barra e olhal; a barra em pedaços ao longo dela)
    const top = G.pedra.h;
    const hs = top + (it.c.length === 2 ? lift + G.barra : 0);
    for (const k of it.c) {
      const c = cell(k);
      const h = G.pedra.w / 2;
      pc.boxes.push({ min: V(c.x - h - 0.02, -50, c.z - h), max: V(c.x + h + 0.02, -50, c.z + h) }); // (+ o estribo, de leste e oeste)
      pc.off.push([0, it.c.length === 2 ? hs : top]);
      pc.rects.push([c.x - h, c.z - h, c.x + h, c.z + h]);
    }
    if (it.c.length === 2) {
      const a = cell(it.c[0]);
      const b = cell(it.c[1]);
      const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
      for (let s = 1; s < n; s++) {
        const x = a.x + ((b.x - a.x) * s) / n;
        const z = a.z + ((b.z - a.z) * s) / n;
        pc.boxes.push({ min: V(x - 0.09, -50, z - 0.09), max: V(x + 0.09, -50, z + 0.09) });
        pc.off.push([top + lift, hs]);
        pc.rects.push([x - 0.06, z - 0.06, x + 0.06, z + 0.06, hs]);
      }
    }
    pc.boxes.push({ min: V(rx - 0.11, -50, rz - 0.11), max: V(rx + 0.11, -50, rz + 0.11) });
    pc.off.push([hs, hs + EYE_H]);
    pc.rects.push([rx - 0.06, rz - 0.06, rx + 0.06, rz + 0.06, hs + EYE_H]);
    return pc;
  });

  // OS QUADROS DO DITADO: um em cada parede, a palavra com a moldura na ardósia (a laje escura com as cantoneiras de ferro). Quando a Casa aceita
  // a palavra, ela acende (o fogo corre nos sulcos, como as frases do capítulo 1); no erro, apagam todos.
  const quadros: Inscription[] = LOUSA.palavras.map((pw, k) => {
    const [cx, cz] = G.paredes[pw.parede];
    const nx = pw.parede === 'L' ? 1 : pw.parede === 'R' ? -1 : 0;
    const nz = pw.parede === 'B' ? 1 : pw.parede === 'F' ? -1 : 0;
    const ux = nz; // (a direita de quem olha a parede)
    const uz = -nx;
    const at = (u: number, y: number, d: number) => V(cx + ux * u + nx * d, y, cz + uz * u + nz * d);
    const boxAt = (lu: number, ly: number, ln: number, u: number, y: number, d: number, mat: THREE.Material) => {
      const p = at(u, y, d);
      B.add(placed(new THREE.BoxGeometry(nx ? ln : lu, ly, nx ? lu : ln), mat, p.x, p.y, p.z));
    };
    const wp = at(0, G.quadro.y, SLATE + 0.005);
    const ins = kit.inscribe({ words: [pw.w], x: wp.x, y: wp.y, z: wp.z, nx, nz, size: G.quadro.tam, age: 0.15, seed: 520 + k, frame: true });
    const bb = new THREE.Box3();
    for (const p of ins.panels) bb.expandByObject(p.mesh);
    const wU = (nx ? bb.max.z - bb.min.z : bb.max.x - bb.min.x) + 0.28;
    const hY = bb.max.y - bb.min.y + 0.24;
    const yc = (bb.min.y + bb.max.y) / 2;
    const sl = at(0, yc, SLATE / 2);
    const slate = new THREE.Mesh(new THREE.BoxGeometry(nx ? SLATE : wU, hY, nx ? wU : SLATE), slateMat());
    slate.position.copy(sl);
    B.add(slate);
    // (cenógrafo, §173.1) A MOLDURA DE PEDRA LAVRADA em volta da ardósia: o quadro é parte da parede (como uma estela), não uma tábua pendurada.
    // Saliente 6 cm (2 cm à frente da escrita: não tapa nada de lado); a verga de cima um pouco mais larga e funda. Sem peitoril (nada de prateleira).
    const FW = 0.1;
    const FD = 0.06;
    const stoneAt = (lu: number, ly: number, ln: number, u: number, y: number, d: number) => {
      const p = at(u, y, d);
      B.stone(nx ? ln : lu, ly, nx ? lu : ln, M.dressed, p.x, p.y, p.z);
    };
    stoneAt(wU + 2 * FW + 0.1, FW + 0.02, FD + 0.025, 0, yc + hY / 2 + (FW + 0.02) / 2, (FD + 0.025) / 2);
    stoneAt(wU + 2 * FW, FW, FD, 0, yc - hY / 2 - FW / 2, FD / 2);
    for (const su of [-1, 1]) stoneAt(FW, hY, FD, su * (wU / 2 + FW / 2), yc, FD / 2);
    const s0 = at(-wU / 2 - FW - 0.05, yc - hY / 2 - FW, -0.01);
    const s1 = at(wU / 2 + FW + 0.05, yc + hY / 2 + FW + 0.02, FD + 0.025);
    boxes.push({ min: V(Math.min(s0.x, s1.x), s0.y, Math.min(s0.z, s1.z)), max: V(Math.max(s0.x, s1.x), s1.y, Math.max(s0.z, s1.z)) });
    // as quatro cantoneiras (ferro escuro, dobradas na quina) e os chumbadores
    for (const su of [-1, 1])
      for (const sy of [-1, 1]) {
        const u = su * (wU / 2);
        const y = yc + sy * (hY / 2);
        boxAt(0.16, 0.035, 0.014, u - su * 0.07, y - sy * 0.0125, SLATE + 0.007, M.ironDark);
        boxAt(0.035, 0.16, 0.014, u - su * 0.0125, y - sy * 0.07, SLATE + 0.007, M.ironDark);
        boxAt(0.035, 0.035, 0.03, u - su * 0.05, y - sy * 0.05, SLATE + 0.012, M.iron);
      }
    // o chão gasto na frente do quadro (onde se para para ler)
    const w0 = at(0, 0, 0.6);
    const w1 = at(0, 0, 1.4);
    kit.wear([[w0.x, w0.z], [w1.x, w1.z]], 1.2);
    return ins;
  });
  // as palavras no chão: de cada parede, o glifo deitado na lousa como quem olha para ela o vê (o alto do glifo do lado da parede, a esquerda dele
  // à esquerda de quem olha), em qualquer uma das quatro janelas 3×3 da lousa 4×4
  const ORIENTA: Record<Parede, (r: number, c: number) => [number, number]> = {
    B: (r, c) => [r, c],
    L: (r, c) => [2 - c, r],
    R: (r, c) => [c, 2 - r],
    F: (r, c) => [2 - r, 2 - c],
  };
  const masks = LOUSA.palavras.map((pw) => {
    const pts = glyphsOf(pw.w)[0]?.p ?? [];
    const out: number[] = [];
    for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
      const m = pts.reduce((s, g) => {
        const [r, c] = ORIENTA[pw.parede](Math.floor(g / 3), g % 3);
        return s | (1 << ((a + r) * 4 + b + c));
      }, 0);
      if (!out.includes(m)) out.push(m);
    }
    return out;
  });

  // ══ A LUZ (cenógrafo, §173.1: tochas nas paredes dos lados, longe das escritas e dos quadros; oito, onde havia onze por igual) ══
  // - a antessala: as duas da esquerda emolduram o relevo do E (1,75 m de cada uma); na direita, UMA, em cima do banco de quem espera;
  // - o salão: um PAR em volta de cada quadro dos lados (±2,2 m do meio dele: a escrita fica a 1,75 m da chama, e a chama acima dela); as da
  //   esquerda são as que pegam no X (a 3,2 m dele), e a da frente da direita fica a 1,8 m da grade sul, de um lado só (a grade não ganha moldura
  //   de fogo: emoldurada, lia como a saída);
  // - o fundo: uma na esquerda, a do quadro CINCO; o canto da direita fica com as lâmpadas da porta e com a água;
  // - entre a G1 e a lousa, nenhuma: o umbral fica na penumbra, e de lá a lousa acesa puxa o olho.
  const TL = 30;
  const TOCHAS: [number, number][] = [
    [-1, -0.6], [-1, -4.1], [1, -2.35],
    [-1, -11.8], [-1, -16.2], [1, -11.8], [1, -16.2],
    [-1, -20.1],
  ];
  for (const [sx, z] of TOCHAS) {
    kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, z * 1.3, 0xff9a3c, TL);
    kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.55));
  }
  // ══ AS VERGAS E O TETO ══
  // A VIGA de pedra lavrada que atravessa a sala nas duas mísulas, rente ao muro da G1 (do lado da antessala) e à parede do fundo (o teto pesa:
  // o capítulo do Peso), acima de 4 m
  for (const zb of [G.G1 + 0.45, Z0 + 0.55]) {
    for (const sx of [-1, 1]) corbel(B, M, sx * RX, RH - 0.35, zb, -sx, 0, 0.6);
    boxes.push(stoneBeam(kit, B, M, [-RX, zb], [RX, zb], RH - 0.35, { h: 0.35, w: 0.5, cracks: [] }));
  }
  // O TETO EM GRADE: em cima da lousa, as nervuras de pedra lavrada desenham as dezesseis casas do chão (a mesma grade, de cabeça para baixo): de
  // baixo se vê em que casa cada pedra está. Rentes à laje (7 cm), longe de onde o dado chega (o teto dele é RH - o raio).
  for (const x of RIBS) B.stone(0.12, RIB_H, 4 * G.passo + 0.12, M.dressed, x, RH - RIB_H / 2, G.ZC);
  for (const dz of RIBS) B.stone(4 * G.passo - 0.12, RIB_H, 0.12, M.dressed, 0, RH - RIB_H / 2, G.ZC + dz);

  // ══ O DESGASTE ══
  // A ÁGUA (cenógrafo, §173.1): o lado da DIREITA é o frio (o ar do salão vem pela grade sul e a água condensa nele): a linha da umidade mais alta
  // ali; as juntas do teto escorrem só nos trechos sem tocha da direita (entre a G1 e a grade, e no canto do fundo, ao lado da porta), com o chão
  // encharcado no pé. A esquerda, a das tochas, fica seca.
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.45);
  tideLine(kit, RX, Z1, RX, GR1, 0, -1, 0, 0.6);
  tideLine(kit, RX, GR0, RX, Z0, 0, -1, 0, 0.7);
  seep(kit, RX, RH - 0.05, -7.4, -1, 0, 2.4, 0.5);
  seep(kit, RX, RH - 0.05, -19.4, -1, 0, 2.7, 0.55);
  wetPatch(kit, 4.55, 0, -7.4, 0.7, 1.1, 8, 0);
  wetPatch(kit, 4.5, 0, -19.4, 0.75, 1.2, 5, 0);
  kit.damp(RX, 0.7, -19.6, -1, 0, 1.5);
  // O PASSO: o caminho polido da entrada até o arco (todo mundo passa ali), e do arco até a frente da lousa
  kit.wear([[0, Z1 - 0.1], [0, G.G1 + 0.4]], 1.2);
  kit.wear([[0, G.G1 + 0.4], [0, G.G1 - 3.6]], 1.1);
  // A G1 ERGUIDA PARA SEMPRE: as teias nos cantos de cima do arco, da ombreira até o pé das barras (ninguém desce essa grade há muito tempo)
  kit.web(-HW, 2.35, G.G1, 1, 0, false, 0.62);
  kit.web(HW, 2.45, G.G1 - 0.05, -1, 0, true, 0.48);

  // ══ A ANTESSALA (cenógrafo, §173.1): a espera antes do ditado ══
  // Do lado direito, o BANCO de pedra de quem espera ser chamado, embaixo da tocha; no muro da G1, à esquerda do arco, o CABIDE das cordas
  // novas (a Casa refaz as que se queimam e puxa de volta pelo teto): três rolos em pinos de madeira. Longe do arco (1,3 m) e do relevo do E.
  {
    const bz0 = -1.25;
    const bz1 = -3.45;
    const bx0 = RX - 0.46;
    const SEAT = 0.46;
    for (const z of [bz0 - 0.3, bz1 + 0.3]) B.stone(0.36, SEAT - 0.08, 0.22, M.dressed, RX - 0.22, (SEAT - 0.08) / 2, z); // os dois pés
    B.stone(0.46, 0.08, bz0 - bz1, M.dressed, RX - 0.23, SEAT - 0.04, (bz0 + bz1) / 2);
    kit.contact(RX - 0.25, (bz0 + bz1) / 2, 0.7, bz0 - bz1 + 0.3, 0);
    kit.wear([[bx0 - 0.35, bz0 - 0.3], [bx0 - 0.35, bz1 + 0.3]], 0.6); // (o chão gasto onde os pés ficam)
    kit.solid(new THREE.Box3(V(bx0, 0, bz1), V(RX, SEAT, bz0)));
  }
  {
    const wz = G.G1 + 0.2; // a face do muro da G1, do lado da antessala
    const cx = -3.2;
    const wood = woodMat();
    B.add(placed(new THREE.BoxGeometry(1.5, 0.14, 0.05), wood, cx, 1.78, wz + 0.025)); // a tábua chumbada
    for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.05, 0.05, 0.03), M.ironDark, cx + s * 0.66, 1.78, wz + 0.06)); // os chumbadores
    // (cada rolo: três voltas de raios um pouco diferentes, compridas para baixo, como corda enrolada pendurada; uma volta só lia como argola)
    const ROLOS: [number, number][] = [[-0.5, 0.2], [0.02, 0.24], [0.52, 0.18]];
    ROLOS.forEach(([du, r], k) => {
      B.add(placed(new THREE.BoxGeometry(0.05, 0.05, 0.26), wood, cx + du, 1.8, wz + 0.17)); // o pino
      for (let v = 0; v < 3; v++) {
        const rr = r + (v - 1) * 0.028;
        const ring = placed(new THREE.TorusGeometry(rr, 0.034, 5, 12), ropeMat0(), cx + du + (v - 1) * 0.012, 1.82 - rr * 1.45, wz + 0.1 + v * 0.045);
        ring.scale.set(1, 1.45, 1);
        ring.rotation.z = ((k + v) % 3 - 1) * 0.05;
        B.add(ring);
      }
    });
    kit.solid(new THREE.Box3(V(cx - 0.8, 0.95, wz), V(cx + 0.8, 1.86, wz + 0.3)));
  }
  // QUEM PASSOU: no canto da entrada à direita, a vela de alguém e a contagem dele riscada na parede (longe da lousa e das escritas)
  traces(kit, 1, 4.4, 1.35, { x: RX, z: 0.95, nx: -1, nz: 0 }, 5);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  const lidas = LOUSA.palavras.map(() => false);
  const glow = LOUSA.palavras.map(() => 0);
  let aceitos: number[] = []; // (o chão de cada palavra aceita: pôr o dado de novo no mesmo lugar não pede outro julgamento)
  let readT = 0;
  let julgado = false; // (este pouso do dado já foi lido)
  let falhou = false; // (a recusa pedida: espera a Casa repor)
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
  const armed = () => !solved && !falhou;
  // a corda de cada peça, pendurada: [de, até] (a de baixo de um elo: do alto dela ao pé da barra de cima)
  const corda = (pc: Peca): [number, number] | null => {
    if (pc.state !== 'hang') return null;
    if (pc.pai >= 0) {
      const p = pecas[pc.pai];
      if (p.state !== 'hang') return null;
      return [pc.yTop, p.y0 + G.pedra.h + p.lift];
    }
    return [pc.yTop, RH];
  };
  // onde o dado de Fogo queima a corda: o elo e a corda de cima ficam no mesmo prumo, separados pela barra de cima
  const zona = (pc: Peca): [number, number] | null => {
    const s = corda(pc);
    if (!s) return null;
    if (pc.pai >= 0) return [s[0] - 0.25, s[1] - 0.05];
    if (pc.alto) return [s[0] - 0.12, s[1]];
    return [s[0] - 0.3, s[1]];
  };
  const setRope = (pc: Peca) => {
    const s = corda(pc);
    if (s && pc.state === 'hang') {
      pc.rope.visible = true;
      pc.rope.scale.y = s[1] - s[0];
      pc.rope.position.set(pc.rx, (s[0] + s[1]) / 2, pc.rz);
    }
  };
  // o toco queimado que fica: da corda do teto, preso no furo; do elo, pendurado da barra de cima (some quando ela cai)
  const stub = (pc: Peca) => {
    if (pc.pai >= 0) {
      const p = pecas[pc.pai];
      const yb = p.y0 + G.pedra.h + p.lift;
      const len = (yb - pc.yTop) * 0.45;
      pc.rope.visible = p.state === 'hang';
      pc.rope.scale.y = len;
      pc.rope.position.set(pc.rx, yb - len / 2, pc.rz);
    } else {
      const len = (RH - pc.yTop) * 0.45;
      pc.rope.visible = true;
      pc.rope.scale.y = len;
      pc.rope.position.set(pc.rx, RH - len / 2, pc.rz);
    }
  };
  const hang = (pc: Peca) => {
    pc.state = 'hang';
    pc.y = 0;
    pc.vy = 0;
    pc.t = 0;
    pc.g.position.y = 0;
    pc.flame.visible = false;
    pc.ropeMat.color.setHex(0x8a7550);
    for (const b of pc.boxes) b.min.y = b.max.y = -50;
    for (const k of pc.cells) stoneOn[k] = false;
  };
  const floorY = (pc: Peca) => -pc.y0 + 0.07;
  const land = (pc: Peca) => {
    pc.state = 'down';
    for (const k of pc.cells) stoneOn[k] = true;
  };
  const cai = (pc: Peca) => {
    pc.state = 'fall';
    pc.vy = 0;
    pc.flame.visible = false;
  };
  const burn = (pc: Peca) => {
    pc.state = 'burn';
    pc.t = 0;
    ctx.sfx('ignite', `lpedra-${pc.i}`);
  };
  const penduraTudo = () => {
    for (const pc of pecas) hang(pc);
    for (const pc of pecas) setRope(pc);
  };
  penduraTudo();
  const settled = () => pecas.every((pc) => pc.state === 'hang' || pc.state === 'down');
  // o chão agora (as placas afundadas) e a placa livre em que o dado de Peso descansa
  const chao = () => plates.reduce((s, p, i) => (p.down ? s | (1 << i) : s), 0);
  const dieOnFree = () => ctx.die.face === 2 && ctx.die.state === 'rest' && plates.some((p, i) => !stoneOn[i] && p.holds() && p.down);
  const ropeHit = (pc: Peca, p: THREE.Vector3) => {
    const z = zona(pc);
    return !!z && Math.hypot(p.x - pc.rx, p.z - pc.rz) < HIT && p.y > z[0] && p.y < z[1];
  };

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
      for (const pc of pecas) {
        if (!ropeHit(pc, d.pos)) continue;
        if (lock >= 0 && lock !== pc.i) continue;
        if (!gate.take()) break;
        if (armed()) burn(pc);
        else ctx.sfx('error'); // (a corda está fria: a lousa já foi lida inteira, ou a Casa está repondo)
        break;
      }
    }
    // ── as cordas queimando e as pedras caindo ──
    for (const pc of pecas) {
      if (pc.state === 'burn') {
        if (!ctx.paused()) pc.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, pc.t / BURN);
        const s = corda(pc);
        pc.flame.visible = true;
        pc.flame.material.map = kit.frame(t * 9 + pc.i * 2);
        pc.flame.position.set(pc.rx, (s ? s[0] : pc.yTop) + 0.02, pc.rz + 0.03);
        pc.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          ctx.sfx('ropeSnap'); // (a corda arrebenta; DESIGN.md §180)
          cai(pc);
          stub(pc);
          // a corda de cima leva a peça de baixo junto (o elo segura)
          for (const o of pecas) if (o.pai === pc.i && (o.state === 'hang' || o.state === 'burn')) cai(o);
        }
      } else if (pc.state === 'fall') {
        pc.vy -= 14 * dt;
        pc.y += pc.vy * dt;
        if (pc.y <= floorY(pc)) {
          pc.y = floorY(pc);
          land(pc);
          ctx.sfx('plate', 'pedra'); // (o baque é o da pedra caindo na placa, §180; o dado reage como à placa)
        }
      }
      if (pc.state === 'down') {
        // a pedra acompanha a placa que ela afundou
        const p = plates[pc.cells[0]];
        pc.y = floorY(pc) - 0.07 * p.k;
      }
      if (pc.state === 'fall' || pc.state === 'down') {
        // (o elo que ia da de baixo até esta: some quando ela cai; o toco da corda de cima continua preso no furo)
        for (const o of pecas) if (o.pai === pc.i && o.state !== 'hang' && o.state !== 'burn') o.rope.visible = false;
        if (pc.pai >= 0 && pecas[pc.pai].state === 'hang') stub(pc);
        else if (pc.pai >= 0) pc.rope.visible = false;
      }
      pc.g.position.y = pc.y;
      const on = pc.state === 'down' || (pc.state === 'fall' && pc.y < floorY(pc) + 0.45);
      for (let j = 0; j < pc.boxes.length; j++) {
        const b = pc.boxes[j];
        const y0 = pc.y0 + pc.y;
        b.min.y = on ? y0 + pc.off[j][0] : -50;
        b.max.y = on ? y0 + pc.off[j][1] : -50;
      }
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const pc of pecas) if (pc.state === 'hang') pc.ropeMat.color.setHex(aimed === pc.i && armed() ? 0xe0b878 : 0x8a7550);
    // ── as placas ──
    for (const p of plates) p.update(dt);
    // ── a leitura: tudo parado e o dado de Peso descansando numa placa livre ──
    if (!solved && !falhou && settled() && dieOnFree()) {
      if (!julgado) {
        if (!ctx.paused()) readT += dt;
        if (readT > READ) {
          readT = 0;
          julgado = true;
          const m = chao();
          if (!aceitos.includes(m)) {
            const k = LOUSA.palavras.findIndex((_, j) => !lidas[j] && masks[j].includes(m));
            if (k >= 0) {
              lidas[k] = true;
              aceitos.push(m);
              ctx.sfx('piece');
              if (lidas.every(Boolean)) {
                solved = true;
                ctx.sfx('door');
                door.lampMats.forEach((mm) => mm.color.setHex(0xff7a2e));
              }
            } else {
              // (L2/L3, DESIGN.md §159) a Casa recusa: nada diz por quê; no escuro a sala inteira volta ao começo
              falhou = true;
              ctx.recusa({ entrada: true });
            }
          }
        }
      }
    } else {
      readT = 0;
      if (!dieOnFree()) julgado = false;
    }
    // ── os quadros: a palavra aceita acende ──
    LOUSA.palavras.forEach((_, k) => {
      glow[k] += ((lidas[k] ? 1 : 0) - glow[k]) * Math.min(1, dt * 4);
      // (cenógrafo) apagadas, as escritas do quadro refletem só parte da luz, como as da balança (§127.1); acesas, voltam à cor cheia
      for (const p of quadros[k].panels) {
        p.fire = glow[k];
        p.mat.color.setScalar(0.62 + 0.38 * glow[k]);
      }
    });
    // ── a grade (erguida) e a porta ──
    for (const g of gates) g.update(dt);
    syncChains();
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__lousaPedra = {
      state: () => ({
        lidas: [...lidas],
        chao: plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0),
        pedras: stoneOn.map((v, i) => (v ? i : -1)).filter((i) => i >= 0),
        pecas: pecas.map((p) => `${p.cells.join('-')}:${p.state}`),
        solved,
        falhou,
        door: +doorK.toFixed(2),
        lock,
      }),
      // onde ficam as coisas (para os testes mirarem de verdade): o meio da corda (ou do elo) de cada peça, a placa de cada casa
      rope: (i: number) => {
        const pc = pecas[i];
        const z = zona(pc) ?? [pc.yTop, RH];
        return [pc.rx, Math.min((z[0] + z[1]) / 2, z[0] + 0.35), pc.rz];
      },
      cell: (i: number) => {
        const c = cell(i);
        return [c.x, c.z];
      },
      burn: (i: number) => {
        const pc = pecas[i];
        if (corda(pc) && armed()) burn(pc);
      },
      masks,
      G,
      LOUSA,
    };

  // (L3, DESIGN.md §159) a recusa: tudo pendurado de novo (as cordas refeitas, os elos também), as placas em cima, os quadros apagados; o jogador
  // volta à entrada da sala
  const recomecar = () => {
    penduraTudo();
    for (const p of plates) p.reset();
    lidas.fill(false);
    aceitos = [];
    readT = 0;
    julgado = false;
    falhou = false;
    releaseDie = true; // (o dado que ficou na placa não pede outro julgamento: volta para a mão)
    ergueG1();
  };

  return {
    chapter: 2,
    name: 'A Lousa de Pedra',
    recomecar,
    estado: () => ({ lidas: [...lidas], pecas: pecas.map((p) => p.state), chao: chao() }),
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
    boxes: [...boxes, ...kit.boxes, ...gates.flatMap((g) => g.boxes), ...pecas.flatMap((p) => p.boxes)],
    ambience: { size: 0.75, drips: [{ x: 4.5, y: 0, z: -19.4 }, { x: 4.55, y: 0, z: -7.4 }] }, // (as gotas onde a água escorre: §130.1, §173.1)
    // a mira de Fogo: sobre uma corda (ou um elo) ainda presa, se a lousa ainda não foi lida inteira
    fireAim(o, d) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = d.x * d.x + d.z * d.z;
      if (hh > 1e-6 && armed())
        for (const pc of pecas) {
          const z = zona(pc);
          if (!z) continue;
          const tt = ((pc.rx - o.x) * d.x + (pc.rz - o.z) * d.z) / hh;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + d.x * tt - pc.rx, o.z + d.z * tt - pc.rz);
          const py = o.y + d.y * tt;
          const lo = Math.max(z[0] + 0.05, pc.yTop + 0.06);
          if (lat > 0.2 || py < lo - 0.05 || py > z[1]) continue;
          if (tt < bt) {
            bt = tt;
            bi = pc.i;
            // (enigmista, §173) o arco vai até onde a mira cruza a corda, mas nunca acima do que o Fogo alcança da mão: mirando na corda que se vê
            // (acima do nó), o ponto ficava alto demais, o motor desistia do arco e o dado passava por baixo dela (a corda de cima do X só pegava a
            // menos de 1 m). Fora de alcance (nem o pé da corda), a corda não clareia: o arremesso segue o olhar, preso a ela (não queima outra)
            const hn = Math.sqrt(hh);
            const hx = o.x + d.x * MAO.frente - (d.z / hn) * MAO.lado;
            const hz = o.z + d.z * MAO.frente + (d.x / hn) * MAO.lado;
            const X = Math.hypot(pc.rx - hx, pc.rz - hz);
            const teto = o.y - MAO.baixo + (FOGO_V * FOGO_V) / (2 * FOGO_G) - (FOGO_G * X * X) / (2 * FOGO_V * FOGO_V) - FOLGA;
            best = teto >= lo ? V(pc.rx, Math.max(lo, Math.min(z[1] - 0.1, py, teto)), pc.rz) : null;
          }
        }
      aimIdx = best ? bi : -1;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready() || !armed()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const pc of pecas) {
        const z = zona(pc);
        if (!z) continue;
        if (lock >= 0 && lock !== pc.i) continue;
        const lo = Math.max(z[0] + 0.05, pc.yTop + 0.06);
        const q = V(pc.rx, Math.max(lo, Math.min(z[1] - 0.1, p.y)), pc.rz);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      }
      return best;
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...(gates.map((g) => g.rect()).filter(Boolean) as Rect[]), ...pecas.filter((p) => p.state === 'down').flatMap((p) => p.rects)],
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
    holdsDie: () => !releaseDie && ctx.die.face === 2 && plates.some((p) => p.holds()),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      recomecar();
      glow.fill(0);
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: o que a solução derruba no chão, as palavras acesas e a porta aberta, sem som
      const fim = LOUSA.solucao[LOUSA.solucao.length - 1];
      for (const i of fim.cai) {
        const pc = pecas[i];
        pc.state = 'down';
        pc.y = floorY(pc);
        pc.g.position.y = pc.y;
        pc.ropeMat.color.setHex(0x2a2018);
        stub(pc);
        land(pc);
      }
      for (const pc of pecas) if (pc.pai >= 0 && pc.state === 'down' && pecas[pc.pai].state !== 'hang') pc.rope.visible = false;
      for (const p of plates) p.force(false);
      for (const i of fim.cai) for (const k of LOUSA.itens[i].c) plates[k].force(true);
      lidas.fill(true);
      glow.fill(1);
      aceitos = [];
      solved = true;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      ergueG1();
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
// (cenógrafo, §173.1) a madeira do cabide das cordas: a mesma cor do cabo das tochas, lisa (as peças são pequenas demais para o veio)
let woodM: THREE.MeshLambertMaterial | null = null;
const woodMat = () => (woodM ??= lambert(null, 0x5a3a24));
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
