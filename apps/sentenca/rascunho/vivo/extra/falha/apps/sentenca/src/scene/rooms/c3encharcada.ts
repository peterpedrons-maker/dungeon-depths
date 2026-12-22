// CAPÍTULO 3 · SALA 16 · ENCHARCADA (o fundo, a volta no poço, sudoeste; docs/cap3/planta.md §4; DESIGN.md §215; PUZZLES.md Sala 60;
// `tools/verify_c3_encharcada.mjs`). Só com ?cap3=1. Link de teste: ?cap3=1&ir=encharcada.
// O LUGAR: uma CISTERNA. Três bacias iguais (A, B, C, de oeste para leste), cavadas 2,5 m abaixo do passadiço, com a água em marcas de 0,5 m; o
// passadiço norte leva à porta (na parede norte) e à placa J; o sul, à escada que desce para dentro da água; o patamar da entrada fica embaixo do
// furo da face 5 (sudoeste), longe das comportas.
// A MÁQUINA (a água anda pelo encharcadaAgua.js, o mesmo arquivo do verificador):
//  - X (parede A|B) e Y (parede B|C): comportas com IGUAL talhado na verga. A verga só se lê à luz do braseiro de vigília dela, no fundo da bacia
//    de baixo (o de X no fundo de B, o de Y no de C), com a cesta na marca UM. Lida, a Casa obedece: a comporta abre e a água passa da bacia mais
//    cheia para a mais vazia até ficarem iguais (a lei do cap. 1: a escrita só aparece à luz; a frase acesa se cumpre).
//  - Z: o ralo de C, uma tampa no fundo (MENOS ao lado) que abre com Peso em cima (o dado ou o eco dele). Aberta, a água a segura aberta até C secar.
// AS REGRAS (nenhuma escrita): o fogo do DADO se afoga (a água na cesta apaga a chama, a palavra some, a comporta fecha); o fogo do ECO não (o eco
// não sente o mundo: não cai, não é sólido, não se molha); a água não vem de lugar nenhum: o que o ralo leva, não volta.
// O JULGAMENTO: o dado de Peso na placa J (o gesto do capítulo), com a água parada. Os três ponteiros das boias nos entalhes dos marcos (A 2, B 2,
// C 1): a porta abre; senão, a recusa (o escuro; as bacias voltam a 4, 0, 2, o eco se desfaz, o dado volta à mão).
// A SOLUÇÃO (PUZZLES.md): Fogo em Y (debaixo da água: nada) e recolher com o DE NOVO (o eco arde: B e C, 1 e 1); Fogo em X (B já cobre a cesta) e
// recolher com o DE NOVO (o eco passa para X: A e B, 2,5 e 2,5); Peso na tampa Z (C seca); recolher; Fogo em Y (C seca, a cesta na marca UM: a água
// passa até afogá-la, com o eco segurando X, e A e B descem juntas: 2, 2, 1); recolher; Peso em J.
// O SEGREDO (HISTORIA.md F3 e G4): embaixo do passadiço sul, a escada desce para uma gruta que se abre para A por um arco no fundo; com A na marca UM
// ou abaixo, dá pé. Lá, o eco de um Contável de antes da pergunta lança um dado num pocinho, e LANÇAR (IR + DADO), talhado na borda, acende quando o
// dado cai na água (a demonstração). A folha dela (a p34 de story/herpages.ts, do narrador) num nicho alto, seco.
// A ARTE (cenógrafo, 14/12; DESIGN.md §215): a cornija e a rocha por cima, os dois arcos, a marca da água de antes, a pedra molhada que seca, o halo
// do fogo debaixo da água e o vapor do afogado, os marcos para o celular, a gruta de rocha com o reflexo no teto. Nada disso muda o puzzle.
// COORDENADAS (locais; a planta: origem (77,5; 140), a sala anda para o OESTE): x para a direita de quem entra (o NORTE do mundo), z +2 na parede da
// entrada (o leste) e -17,5 na parede do fundo (o oeste); y 0 = o passadiço (-44 no mundo); o fundo das bacias, -2,5.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, transverseArch } from '../arch';
import { Batch, chainGeometry, narrowHole, perMeter, seep, wetPatch } from '../peso';
import { mergeInto, rockSheet } from '../rocha';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ceilingWithHoles } from '../skyhole';
import { makeBrazier, type Brazier } from '../brazier';
import { Sonda, superficie, type Superficie } from '../agua';
import { makePlate } from '../pesoFisica';
import { ecoJoints, makeEco, type EcoPose } from '../ecos';
import { planDoors } from '../plan';
import { c3Mats } from './c3kit';
import { gotas, gotasBatem, lanterna, pixTex, smokeWisp } from './c3miudos';
import { U, MARCA, PASSO_S, passo, afogada, type Comporta } from '../encharcadaAgua';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Ctx, Interactable, Rect, Room, Surface } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// `fundo`: o y do fundo das bacias. `largura`: o x das bacias (as três do mesmo tamanho: uma marca de uma é uma marca da outra). `bacias`: o z de
// cada uma, o nível do começo e o que a porta pede (em marcas de 0,5 m) e o marco da boia (x, z). `comportas`: X e Y (IGUAL, entre as bacias a e b,
// na parede `parede`; o braseiro no fundo da bacia `fogo.bacia`, a cesta na marca `fogo.marca`), Z (o ralo de C: a tampa de Peso). `J`: a placa
// do julgamento. `escada` e `gruta`: o segredo (o arco para A, o pocinho, o Contável, a folha; `vau`: até que marca de A dá pé lá embaixo).
const SALA = {
  "caixa": { "X0": -5.5, "X1": 5.5, "Z0": -17.5, "Z1": 2, "H": 8 },
  "fundo": -2.5,
  "largura": [-3.5, 3.0],
  "bacias": [
    { "id": "A", "z": [-17.5, -13.5], "nivel": 4, "alvo": 2, "boia": [3.15, -15.5] },
    { "id": "B", "z": [-13.0, -9.0], "nivel": 0, "alvo": 2, "boia": [3.15, -10.0] },
    { "id": "C", "z": [-8.5, -4.5], "nivel": 2, "alvo": 1, "boia": [3.15, -6.5] }
  ],
  "comportas": [
    { "id": "X", "tipo": "igual", "a": 0, "b": 1, "parede": [-13.5, -13.0], "fogo": { "bacia": 1, "marca": 1, "x": 0.4, "z": -12.25 } },
    { "id": "Y", "tipo": "igual", "a": 1, "b": 2, "parede": [-9.0, -8.5], "fogo": { "bacia": 2, "marca": 1, "x": 0.4, "z": -7.75 } },
    { "id": "Z", "tipo": "menos", "a": 2, "peso": { "x": -4.65, "z": -6.3, "meia": 0.45, "tampa": [-2.4, -6.3] } }
  ],
  "J": { "x": 4.35, "z": -12.85, "meia": 0.55 },
  "porta": -11.5,
  "furo": [0, -2],
  "escada": { "x": [-5.5, -3.8], "z": [-14.6, -11.6], "laje": -14.3 },
  "gruta": { "z": [-17.5, -14.6], "arco": [-17.2, -15.2], "pocinho": [-4.65, -16.35], "contavel": [-4.95, -17.05], "folha": [-5.2, -17.38, -0.55], "vau": 1 }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const FUNDO = SALA.fundo;
const [BX0, BX1] = SALA.largura;
const BAC = SALA.bacias;
const CP = SALA.comportas;
const COMP: Comporta[] = CP.map((c) => (c.tipo === 'igual' ? { tipo: 'igual', a: c.a, b: (c as { b: number }).b } : { tipo: 'menos', a: c.a }));
const L_INICIO = BAC.map((b) => b.nivel * U);
const L_ALVO = BAC.map((b) => b.alvo * U);
const UM = MARCA / U; // m por unidade
const nivelY = (u: number) => FUNDO + u * UM;
const ESC = SALA.escada;
const GR = SALA.gruta;
const PAR = 0.55; // a altura do parapeito
const MURO = 0.7; // a altura das paredes entre as bacias
const PAGE = 'p34'; // (a folha em segredo, do narrador, §215: story/herpages.ts, «Fui ver de perto. Saí encharcada.»)
const ECO_COR = 0xdcdcc8;

// a rampa da escada (o chão do jogador e do dado): do passadiço (z = ESC.z[1]) ao fundo da gruta (z = ESC.z[0])
const rampa = (z: number) => FUNDO * Math.max(0, Math.min(1, (ESC.z[1] - z) / (ESC.z[1] - ESC.z[0])));
const naEscada = (x: number, z: number) => x < ESC.x[1] && z < ESC.z[1];
const baciaEm = (x: number, z: number) => (x > BX0 && x < BX1 ? BAC.findIndex((b) => z > b.z[0] && z < b.z[1]) : -1);

// O BRASEIRO DA COMPORTA (o de vigília do capítulo, c3kit.ts, com a água): arde enquanto o dado de Fogo ou o eco dele está na cesta; o fogo do
// DADO se afoga (com a água na cesta a chama some na hora), o do ECO não. Recolhido o dado com a cesta seca, a chama encolhe em ~1,6 s.
interface Cuba {
  b: Brazier;
  readonly aceso: boolean; // a palavra lida: a comporta aberta
  readonly afogada: boolean;
  dado(): boolean;
  eco(): boolean;
  update(dt: number, t: number, L: readonly number[]): void;
  reset(): void;
}
function cuba(kit: Kit, ctx: Ctx, x: number, z: number, bacia: number, marca: number): Cuba {
  const s = 0.7;
  const yBowl = nivelY(marca * U);
  const y0 = yBowl - 1.1 * s; // (o pé afunda no fundo: a cesta fica na marca)
  const b = makeBrazier(kit, ctx, x, z, false, s, y0, 1.0, 0.8);
  {
    const M = c3Mats();
    // o pé de pedra lavrada que segura a cesta na marca (a parte de cima do fuste fica à vista)
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.12, 10), M.dressed);
    p.position.set(x, FUNDO + 0.06, z);
    kit.add(p, false);
  }
  const inBowl = (p: THREE.Vector3) => Math.hypot(p.x - x, p.z - z) < 0.42 && Math.abs(p.y - b.bowl.y) < 0.55;
  const dadoIn = () => ctx.die.state === 'rest' && ctx.die.face === 3 && inBowl(ctx.die.pos);
  const ecoIn = () => ctx.eco.here && ctx.eco.face === 3 && inBowl(ctx.eco.pos);
  let k = 0;
  let afog = false;
  let aceso = false;
  // (cenógrafo) o VAPOR: um fio branco que sobe da cesta quando a água chega no fogo do DADO e o afoga (a água está na altura da cesta, e o fio
  // nasce na superfície). O fogo do eco não solta vapor: o eco não se molha.
  const vapor = smokeWisp(kit, x, b.bowl.y + 0.12, z, { n: 16, color: 0xb4bec6, life: 2.6 });
  let ecoAntes = false;
  return {
    b,
    get aceso() {
      return aceso;
    },
    get afogada() {
      return afog;
    },
    dado: dadoIn,
    eco: ecoIn,
    update(dt, t, L) {
      afog = afogada(L, bacia, marca);
      const e = ecoIn();
      const d = dadoIn();
      const antes = aceso;
      if (e || (d && !afog)) k = 1;
      else if (afog) k = 0;
      else k = Math.max(0, k - dt / 1.6);
      aceso = e || (k > 0.02 && !afog);
      if (aceso && !antes) ctx.sfx('spread');
      // (sonoplasta, §215) a água afoga o fogo do DADO: o chiado e o vapor; o fogo do eco não se molha (ele some com o eco, sem som de afogar);
      // seco, a chama encolhe como a de vigília
      if (!aceso && antes) {
        if (!afog) ctx.sfx('burnout', 'vigilia', b.bowl);
        else if (!ecoAntes) ctx.sfx('cisterna', 'afoga', b.bowl);
      }
      if (afog && !e && !aceso && antes && !ecoAntes) vapor.start(t);
      ecoAntes = e;
      vapor.update(t);
      if (aceso !== b.lit) b.light(aceso, true);
      b.flameK = e ? 1 : Math.max(0.05, k);
      b.update(t);
    },
    reset() {
      vapor.stop();
      ecoAntes = false;
      k = 0;
      aceso = false;
      if (b.lit) b.light(false, true);
    },
  };
}

export function buildC3Encharcada(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Encharcada'); // i18n-ok (a chave da planta)
  const ex = PD.exit;
  const en = PD.entry;
  // um bloco de pedra: desenho, caixa do dado e (se chega na altura do jogador) o retângulo
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  const dieBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });

  // ══ O CHÃO (o passadiço e o patamar), O TETO COM O FURO, AS PAREDES ══
  const ZL = BAC[2].z[1]; // (a borda leste de C: o patamar da entrada começa aqui)
  kit.add(floorPlane(X0, X1, ZL, Z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(BX1, X1, Z0, ZL, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0, BX0, ESC.z[1], ZL, 0, M.floor, 2 * ST));
  for (const b of BAC) kit.add(floorPlane(BX0, BX1, b.z[0], b.z[1], FUNDO, M.floor, 2 * ST));
  kit.add(floorPlane(X0 - 0.4, ESC.x[1], Z0 - 0.4, ESC.z[0], FUNDO, M.floor, 2 * ST)); // (o chão da gruta; por baixo da rocha das paredes, sem fresta no pé)
  {
    const ceil = perMeter(M.wall.clone());
    ceil.side = THREE.DoubleSide;
    kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, H, [SALA.furo as [number, number]], ceil, 0.5));
  }
  narrowHole(kit, SALA.furo[0], SALA.furo[1], H, { r: 0.5, tube: 20, floorY: 0, light: 18 });
  kit.lightPool(SALA.furo[0], SALA.furo[1], 1.2, 0, 0x8fa4d0);
  kit.puddle(SALA.furo[0] + 0.1, SALA.furo[1] - 0.1, 1.2, 0.4);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  // a parede sul (a esquerda de quem entra) e a do fundo descem até o fundo da cisterna. (cenógrafo, 14/12) Embaixo da laje do passadiço sul, no
  // canto da gruta, a alvenaria acaba: a cisterna foi construída em volta de um lugar mais velho, e ali a parede é a ROCHA (mais abaixo). A colisão
  // é a mesma de antes (as duas caixas inteiras); só o desenho se divide (com 1 mm entre as peças: nada de faces no mesmo plano).
  {
    const GZ = ESC.laje; // (até onde vai a laje sobre a gruta)
    const GT = -0.3; // (a face de baixo da laje)
    B.stone(0.45, H - FUNDO, Z1 - GZ, M.wall, X0 - 0.225, (FUNDO + H) / 2, (GZ + Z1) / 2);
    B.stone(0.45, H - GT, GZ - 0.001 - Z0, M.wall, X0 - 0.225, (GT + H) / 2, (Z0 + GZ - 0.001) / 2);
    B.stone(X1 + 0.45 - ESC.x[1], H - FUNDO, 0.45, M.wall, (ESC.x[1] + X1 + 0.45) / 2, (FUNDO + H) / 2, Z0 - 0.225);
    B.stone(ESC.x[1] - 0.001 - (X0 - 0.45), H - GT, 0.45, M.wall, (X0 - 0.45 + ESC.x[1] - 0.001) / 2, (GT + H) / 2, Z0 - 0.225);
    boxes.push({ min: V(X0 - 0.45, FUNDO, Z0), max: V(X0, H, Z1) }, { min: V(X0 - 0.45, FUNDO, Z0 - 0.45), max: V(X1 + 0.45, H, Z0) });
    rects.push([X0 - 0.45, Z0, X0, Z1, H], [X0 - 0.45, Z0 - 0.45, X1 + 0.45, Z0, H]);
  }
  // as massas do passadiço, por baixo dele (as paredes das bacias): o norte, o sul (até a escada) e o patamar da entrada
  dieBox(BX1, FUNDO - 0.5, Z0, X1, 0, ZL);
  B.stone(0.5, -FUNDO, ZL - Z0, M.dressed, BX1 + 0.25, FUNDO / 2, (Z0 + ZL) / 2);
  dieBox(X0, FUNDO - 0.5, ESC.z[1], BX0, 0, ZL);
  B.stone(0.5, -FUNDO, ZL - ESC.z[1], M.dressed, BX0 - 0.25, FUNDO / 2, (ESC.z[1] + ZL) / 2);
  dieBox(X0, FUNDO - 0.5, ZL, X1, 0, Z1);
  B.stone(BX1 - BX0 + 1, -FUNDO, 0.5, M.dressed, (BX0 + BX1) / 2, FUNDO / 2, ZL + 0.25);
  // os parapeitos (o dado passa por cima; o jogador não entra na cisterna: um retângulo só, do parapeito sul ao norte)
  const PX0 = BX0 - 0.3;
  const PX1 = BX1 + 0.3;
  solid(BX1, 0, Z0, PX1, PAR, ZL + 0.3, M.dressed, false);
  solid(PX0, 0, ESC.z[1], BX0, PAR, ZL + 0.3, M.dressed, false);
  solid(PX0, 0, ZL, PX1, PAR, ZL + 0.3, M.dressed, false);
  rects.push([PX0, Z0, PX1, ZL + 0.3]);

  // ══ (cenógrafo, 14/12; DESIGN.md §215) A OBRA E A ROCHA. A cisterna é cantaria até a CORNIJA (4,4 m); dali para cima, a rocha em que ela foi
  // cavada, que se inclina um pouco para dentro conforme sobe (o teto pesa: a obra que cede para a rocha, o quadro do capítulo). Dois ARCOS de pedra
  // lavrada atravessam a cisterna por cima das paredes entre as bacias (cada bacia vira um vão, e o olho conta três), nascem de mísulas na cornija e
  // seguram o teto de lajes. Tudo acima de 3,9 m: longe de quem anda e do voo do dado; nada disso tem colisão. ══
  const CORN = 4.4;
  {
    const cd = 0.24; // (o quanto a cornija sai da parede)
    const ch = 0.22;
    const fd = 0.1; // (o filete embaixo dela)
    const fh = 0.09;
    for (const [d, h, y, e] of [[cd, ch, CORN - ch / 2, 0.01], [fd, fh, CORN - ch - fh / 2 + 0.005, 0.015]] as const) {
      // (os lados correm inteiros e entram `e` nas paredes, cada peça um tanto; os das pontas param 2 mm antes deles: nenhuma face no mesmo plano)
      B.stone(d + e, h, Z1 - Z0 + 2 * e, M.dressed, X0 + (d - e) / 2, y, (Z0 + Z1) / 2);
      B.stone(d + e, h, Z1 - Z0 + 2 * e, M.dressed, X1 - (d - e) / 2, y, (Z0 + Z1) / 2);
      for (const [z, s] of [[Z0, 1], [Z1, -1]] as const) B.stone(X1 - X0 - 2 * d - 0.004, h, d + e, M.dressed, (X0 + X1) / 2, y, z + (s * (d - e)) / 2);
    }
    // a rocha, da cornija até acima do teto (o pé preso atrás da borda da cornija; o alto inclinado para dentro)
    const A = 0.16;
    const lv = H - CORN + 0.5;
    const y0 = CORN - 0.06;
    const pinFoot = (_s: number, t: number) => Math.min(1, 0.4 + t / 0.9);
    const lean = (ph: number) => (s: number, t: number) => 0.3 * Math.min(1, t / 2.6) * (0.7 + 0.3 * Math.sin(s * 0.55 + ph));
    const gs: THREE.BufferGeometry[] = [];
    const LZ = Z1 - Z0 + 0.8;
    const LX = X1 - X0 + 0.8;
    gs.push(rockSheet({ origin: V(X0 + A + 0.02, y0, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: LZ, lv, amp: A, freq: 0.6, seed: 1621, cell: 0.6, flip: true, pin: pinFoot, bulge: lean(0) }));
    gs.push(rockSheet({ origin: V(X1 - A - 0.02, y0, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: LZ, lv, amp: A, freq: 0.6, seed: 1622, cell: 0.6, pin: pinFoot, bulge: lean(2) }));
    gs.push(rockSheet({ origin: V(X0 - 0.4, y0, Z0 + A + 0.02), u: V(1, 0, 0), v: V(0, 1, 0), lu: LX, lv, amp: A, freq: 0.6, seed: 1623, cell: 0.6, pin: pinFoot, bulge: lean(4) }));
    gs.push(rockSheet({ origin: V(X0 - 0.4, y0, Z1 - A - 0.02), u: V(1, 0, 0), v: V(0, 1, 0), lu: LX, lv, amp: A, freq: 0.6, seed: 1624, cell: 0.6, flip: true, pin: pinFoot, bulge: lean(1) }));
    const rocha = mergeInto(gs, M.rock);
    rocha.userData.noCollide = true; // (acima de 4,3 m: ninguém alcança)
    kit.add(rocha, false);
    // os arcos (em cima das paredes X e Y) e as mísulas de onde nascem
    for (const c of CP.filter((c) => c.tipo === 'igual')) {
      const [z0, z1] = c.parede as number[];
      const zc = (z0 + z1) / 2;
      // (o nascimento 1 cm dentro da cornija e o tímpano 2 cm acima do teto: sem faces no mesmo plano que elas)
      const arch = transverseArch({ zc, depth: 0.46, xs: X1 - 0.3, spring: CORN - 0.01, rise: H - CORN + 0.01, thick: 0.34, wallX: X1, top: () => H + 0.02, ring: M.dressed, fill: M.wall });
      for (const o of [...arch.children]) {
        const m = o as THREE.Mesh;
        if (m.geometry?.index) m.geometry = m.geometry.toNonIndexed();
        m.userData.merge = true;
        m.userData.noCollide = true;
        kit.group.add(m);
      }
      // as mísulas: a de cima (3,85 a 4,19, 1 cm dentro da cornija) e a menor embaixo dela, cada uma entrando na parede um tanto
      for (const sx of [-1, 1]) {
        B.stone(0.39, 0.34, 0.6, M.dressed, sx * (X1 - 0.175), 4.02, zc);
        B.stone(0.235, 0.28, 0.42, M.dressed, sx * (X1 - 0.0925), 3.72, zc);
      }
    }
  }

  // ══ (cenógrafo) A MARCA DA ÁGUA DE ANTES: a cisterna já esteve cheia até a borda. Uma crosta clara de calcário, falhada, logo abaixo do
  // passadiço, nas paredes de dentro das três bacias e da escada, e a pedra mais escura embaixo dela, sumindo em pontilhado em 30 cm. Fica bem acima
  // da marca mais alta (a 4, 0,46 m abaixo): não se confunde com as marcas talhadas, que são as que contam. (A água que se perdeu não volta.) ══
  {
    const anelTex = pixTex(64, 16, 1631, (g, rnd) => {
      for (let x = 0; x < 64; x++) {
        const u = (x / 64) * Math.PI * 2;
        const top = Math.round(2 + 0.9 * Math.sin(u * 2 + 0.7) + 0.6 * Math.sin(u * 5 + 2.1));
        // (a crosta: um fio claro quase inteiro, um segundo pixel aqui e ali; embaixo, a pedra só um pouco mais escura, rala, em 6 px: uma franja
        // densa lia como capim)
        for (let y = top; y < 16; y++) {
          const k = y - top;
          if (k === 0) {
            if (rnd() < 0.7) {
              g.fillStyle = rnd() < 0.5 ? '#949b90' : '#7f877d';
              g.fillRect(x, y, 1, 1);
            }
            continue;
          }
          if (k === 1) {
            if (rnd() < 0.3) {
              g.fillStyle = '#7d857c';
              g.fillRect(x, y, 1, 1);
            }
            continue;
          }
          const a = 0.42 * (1 - k / 8);
          if (a > 0 && ((x * 7 + y * 13) % 16) / 16 < a && rnd() < 0.8) {
            g.fillStyle = '#1a1f24';
            g.fillRect(x, y, 1, 1);
          }
        }
      }
    });
    anelTex.wrapS = THREE.RepeatWrapping;
    const anelMat = new THREE.MeshLambertMaterial({ map: anelTex, transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const AH = 0.32;
    const anel = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
      const len = Math.hypot(bx - ax, bz - az);
      const geo = new THREE.PlaneGeometry(len, AH);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 1.6));
      const p = new THREE.Mesh(geo, anelMat);
      p.position.set((ax + bx) / 2 + nx * 0.014, -0.04 - AH / 2, (az + bz) / 2 + nz * 0.014);
      p.rotation.y = Math.atan2(nx, nz);
      p.renderOrder = 2;
      p.userData.merge = true;
      p.userData.noCollide = true;
      p.userData.noShadow = true;
      kit.group.add(p);
    };
    for (const b of BAC) {
      anel(BX1, b.z[0] + 0.02, BX1, b.z[1] - 0.02, -1, 0);
      anel(BX0, b.z[0] + 0.02, BX0, b.z[1] - 0.02, 1, 0);
      anel(BX0 + 0.02, b.z[0], BX1 - 0.02, b.z[0], 0, 1);
      anel(BX0 + 0.02, b.z[1], BX1 - 0.02, b.z[1], 0, -1);
    }
    // a escada (a água de A subia por ela)
    anel(X0, ESC.laje + 0.02, X0, ESC.z[1] - 0.02, 1, 0);
    anel(PX0, ESC.laje + 0.02, PX0, ESC.z[1] - 0.02, -1, 0);
  }

  // ══ AS PAREDES ENTRE AS BACIAS, COM A COMPORTA NO PÉ E A VERGA COM «IGUAL» EM CIMA ══
  const GX0 = -0.3;
  const GX1 = 1.1;
  const GH = 1.15; // (a altura do vão da comporta)
  const lajes: { m: THREE.Mesh; y: number }[] = [];
  const vergas: ReturnType<Kit['inscribe']>[] = [];
  for (const c of CP.filter((c) => c.tipo === 'igual')) {
    const [z0, z1] = c.parede as number[];
    solid(BX0, FUNDO, z0, GX0, MURO, z1, M.dressed, false);
    solid(GX1, FUNDO, z0, BX1, MURO, z1, M.dressed, false);
    solid(GX0, FUNDO + GH, z0, GX1, MURO, z1, M.dressed, false);
    dieBox(GX0, FUNDO, z0, GX1, FUNDO + GH, z1); // (a laje sobe; o dado não passa pelo vão)
    // a laje da comporta (de pedra com cintas de ferro), nas ranhuras
    const laje = new THREE.Mesh(new THREE.BoxGeometry(GX1 - GX0 + 0.1, GH, 0.18), M.wood);
    laje.position.set((GX0 + GX1) / 2, FUNDO + GH / 2, (z0 + z1) / 2);
    laje.userData.noCollide = true; // (a caixa do vão, acima, segura o dado)
    kit.group.add(laje);
    // (cenógrafo) as cintas de ferro da laje (abraçam a madeira, 1 cm para fora de cada lado) e a argola de içar em cima: sobem com ela (uma
    // malha só por laje)
    {
      const ferro = mergeGeometries([
        new THREE.BoxGeometry(GX1 - GX0 + 0.12, 0.07, 0.2).translate(0, -0.3, 0),
        new THREE.BoxGeometry(GX1 - GX0 + 0.12, 0.07, 0.2).translate(0, 0.3, 0),
        new THREE.TorusGeometry(0.07, 0.018, 4, 8).toNonIndexed().translate(0, GH / 2 + 0.06, 0),
      ].map((g) => (g.index ? g.toNonIndexed() : g)));
      if (ferro) laje.add(new THREE.Mesh(ferro, M.iron));
    }
    lajes.push({ m: laje, y: FUNDO + GH / 2 });
    for (const sx of [GX0 - 0.04, GX1 + 0.04]) B.stone(0.08, GH + 0.2, z1 - z0 + 0.04, M.iron, sx, FUNDO + (GH + 0.2) / 2, (z0 + z1) / 2);
    // a verga em cima da parede: uma pedra lavrada com a palavra no lado leste (o lado do braseiro dela, que a lê)
    solid(-0.7, MURO, z0 - 0.02, 1.5, MURO + 0.78, z1 + 0.02, M.dressed, false);
    vergas.push(kit.inscribe({ words: ['igual'], x: 0.4, y: MURO + 0.4, z: z1 + 0.03, nx: 0, nz: 1, size: 0.44, hidden: true, frame: true, seed: z0 < -10 ? 1611 : 1612 }));
  }
  // O RALO DE C: a placa de Peso (a de sempre) no passadiço sul, com MENOS talhado na parede atrás dela; a corrente desce pelo parapeito até a tampa
  // de ferro no fundo de C e a levanta. Uma vez aberta, a boia da tampa a segura aberta até C secar (aí ela cai e fecha sozinha)
  const zp = CP[2].peso!;
  const tampa = makePlate(kit, ctx, { x: zp.x, z: zp.z, half: zp.meia, batch: B });
  boxes.push(...tampa.boxes);
  kit.inscribe({ words: ['menos'], x: X0 + 0.01, y: 1.05, z: zp.z, nx: 1, nz: 0, size: 0.3, frame: true, age: 0.3, seed: 1613 });
  const [tx, tz] = zp.tampa;
  const tampaRalo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), M.iron);
  tampaRalo.position.set(tx, FUNDO + 0.04, tz);
  tampaRalo.userData.noCollide = true; // (fica rente ao fundo: o dado passa por cima)
  kit.group.add(tampaRalo);
  {
    const boca = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 12), lambert(null, 0x0b0d12));
    boca.rotation.x = -Math.PI / 2;
    boca.position.set(tx, FUNDO + 0.006, tz);
    boca.userData.noCollide = true;
    kit.group.add(boca);
    const ch = new THREE.Mesh(chainGeometry([V(zp.x + zp.meia + 0.05, 0.05, zp.z), V(PX0 - 0.05, 0.05, zp.z), V(PX0 - 0.05, PAR + 0.1, zp.z), V(BX0 + 0.1, PAR + 0.1, zp.z), V(BX0 + 0.1, FUNDO + 0.4, zp.z), V(tx - 0.3, FUNDO + 0.12, tz)], 0.12, 0.022), M.chain);
    ch.userData.noCollide = true;
    ch.userData.noPlan = true;
    kit.group.add(ch);
  }

  // ══ OS BRASEIROS DAS COMPORTAS (no fundo das bacias, a cesta na marca UM) ══
  const cubas: (Cuba | null)[] = CP.map((c) => (c.fogo ? cuba(kit, ctx, c.fogo.x, c.fogo.z, c.fogo.bacia, c.fogo.marca) : null));
  for (const cb of cubas) if (cb) boxes.push(...cb.b.boxes);

  // ══ A PLACA J (o julgamento), diante da porta, e a corrente dela até a tranca da porta ══
  const J = makePlate(kit, ctx, { x: SALA.J.x, z: SALA.J.z, half: SALA.J.meia, batch: B });
  boxes.push(...J.boxes);
  {
    const ty = 2.15; // (a tranca: uma barra de ferro atravessada na porta, por fora do aro)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.6), M.iron);
    bar.position.set(X1 - 0.12, ty, ex.at);
    bar.userData.noCollide = true;
    kit.group.add(bar);
    const ch = new THREE.Mesh(chainGeometry([V(SALA.J.x + 0.4, 0.1, SALA.J.z), V(SALA.J.x + 0.4, 0.4, SALA.J.z), V(X1 - 0.15, 0.4, SALA.J.z), V(X1 - 0.15, ty, ex.at - 1.2)], 0.12, 0.022), M.chain);
    ch.userData.noCollide = true;
    ch.userData.noPlan = true;
    kit.group.add(ch);
  }

  // ══ AS BOIAS E OS MARCOS: cada bacia tem uma boia de madeira junto da parede norte; a haste dela sobe por uma ranhura no parapeito até um ponteiro
  // de ferro que corre num marco de pedra com as cinco marcas; o ENTALHE no marco é o que a porta pede ══
  const MK0 = PAR + 0.12; // (o zero do marco)
  const MKS = 0.2; // (m por marca, no marco)
  const marcos: { ptr: THREE.Mesh; boia: THREE.Mesh; haste: THREE.Mesh; x: number; z: number }[] = [];
  // (cenógrafo, 14/12) O MARCO PARA LER DE LONGE, no celular: o ENTALHE agora é um rasgo que dá a VOLTA na pedra (a pedra se estreita ali, com o
  // fundo escuro: lê de frente, de lado e em silhueta, contra a parede acesa), com o fio claro do cinzel embaixo; a RANHURA escura corre no meio
  // da face, onde o ponteiro desliza; as marcas são riscos mais grossos (as pares mais largas, como nas paredes das bacias). O ponteiro é um dente
  // de ferro claro, mais alto, que sai pelos lados da pedra. A boia tem um braço até a HASTE, que corre na parede da bacia e some no parapeito: a
  // boia, a haste e o ponteiro leem como uma peça só. A colisão do marco é a de antes (a caixa inteira).
  {
    const boiaM = lambert(null, 0x5a4634);
    const sulco = lambert(null, 0x101216);
    const fundoEnt = lambert(null, 0x08090c);
    const fioM = lambert(null, 0x9ea4aa);
    const ptrM = new THREE.MeshLambertMaterial({ color: 0xc4ccd8, emissive: 0x1a1e24 }); // (claro e um nada aceso: lê no escuro, contra a pedra e o entalhe)
    const peca = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      r.position.set(x, y, z);
      r.userData.noCollide = true;
      r.userData.merge = true;
      kit.group.add(r);
    };
    for (const b of BAC) {
      const [mx, mz] = b.boia;
      const TOPO = MK0 + 5 * MKS + 0.18;
      const yE = MK0 + b.alvo * MKS;
      const EH = 0.055; // (a meia altura do entalhe)
      dieBox(mx - 0.12, PAR, mz - 0.16, mx + 0.12, TOPO, mz + 0.16);
      B.stone(0.24, yE - EH - PAR, 0.32, M.dressed, mx, (PAR + yE - EH) / 2, mz);
      B.stone(0.24, TOPO - yE - EH, 0.32, M.dressed, mx, (yE + EH + TOPO) / 2, mz);
      peca(0.155, 2 * EH + 0.004, 0.2, fundoEnt, mx - 0.0375, yE, mz); // (a alma da pedra no fundo do entalhe: 8 cm para dentro da face, 6 dos lados)
      peca(0.01, 0.012, 0.3, fioM, mx + 0.124, yE - EH - 0.008, mz); // (o fio do cinzel, a quina viva embaixo do rasgo)
      // a ranhura (embaixo e em cima do entalhe) e as marcas
      peca(0.014, yE - EH - 0.003 - (PAR + 0.04), 0.036, sulco, mx + 0.1265, (PAR + 0.04 + yE - EH - 0.003) / 2, mz);
      peca(0.014, TOPO - 0.04 - (yE + EH + 0.003), 0.036, sulco, mx + 0.1265, (yE + EH + 0.003 + TOPO - 0.04) / 2, mz);
      for (let k = 0; k <= 5; k++) if (k !== b.alvo) peca(0.012, 0.028, k % 2 === 0 ? 0.26 : 0.17, sulco, mx + 0.125, MK0 + k * MKS, mz);
      // o ponteiro (um dente de ferro na ponta da haste, que corre na ranhura)
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.44), ptrM);
      ptr.userData.noCollide = true;
      kit.group.add(ptr);
      // a boia (um bloco de madeira), o braço dela e a haste
      const boia = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.7), boiaM);
      boia.userData.noCollide = true;
      kit.group.add(boia);
      const braco = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.05), M.iron);
      braco.position.x = 0.325;
      boia.add(braco);
      const haste = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.04), M.iron);
      haste.userData.noCollide = true;
      kit.group.add(haste);
      marcos.push({ ptr, boia, haste, x: mx, z: mz });
    }
  }

  // ══ A ÁGUA: um espelho por bacia (e o da escada e da gruta, no nível de A), a LINHA D'ÁGUA nas quatro paredes de cada bacia e as MARCAS talhadas
  // nas paredes (uma a cada 0,5 m: o nível se conta de qualquer lado) ══
  // (§260) a água das bacias é a de agua.ts: clara (as marcas, as cestas e o fogo do eco se veem por baixo), espelha o lugar e as chamas, e se agita
  // enquanto o nível anda
  const lugar = new Sonda({ at: new THREE.Vector3((BX0 + BX1) / 2, 1.4, (BAC[0].z[0] + BAC[2].z[1]) / 2), box: [BX0 - 1.5, FUNDO, Math.min(...BAC.map((b) => b.z[0])), BX1 + 1.5, 5, Math.max(...BAC.map((b) => b.z[1]))], perto: 16, k: 1.4 });
  const aguas: Superficie[] = [];
  const linhaMat = new THREE.MeshBasicMaterial({ color: 0x9fc2d0, transparent: true, opacity: 0.55, depthWrite: false, fog: true });
  const marcaMat = lambert(null, 0x101318);
  const plano = (w: number, d: number, x: number, z: number) => {
    const s = superficie(kit, {
      geo: new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0, z),
      turb: 0.16,
      scale: 1.1,
      deep: 0x15323d,
      lit: 0x3d6c7a,
      env: 0x2c4048,
      f0: 0.12,
      espelha: 1,
      opacidade: 0.52,
      fundo: [0.6, 0.2, 1.3],
      sonda: lugar,
      flamesPerto: { de: () => kit.emitters, x, z, r: 9 },
    });
    aguas.push(s);
    kit.fxUpd.push(() => s.update());
    const m = s.mesh;
    m.renderOrder = 3;
    m.userData.noCollide = true;
    m.userData.noShadow = true;
    return m;
  };
  const espelhos = BAC.map((b) => plano(BX1 - BX0, b.z[1] - b.z[0], (BX0 + BX1) / 2, (b.z[0] + b.z[1]) / 2));
  const espelhoGruta = plano(ESC.x[1] - X0, ESC.z[1] - Z0, (X0 + ESC.x[1]) / 2, (Z0 + ESC.z[1]) / 2);
  const linhas = BAC.map((b) => {
    const g = new THREE.Group();
    const w = BX1 - BX0 - 0.02;
    const d = b.z[1] - b.z[0] - 0.02;
    for (const [lw, ld, x, z] of [[w, 0.05, (BX0 + BX1) / 2, b.z[0] + 0.035], [w, 0.05, (BX0 + BX1) / 2, b.z[1] - 0.035], [0.05, d, BX0 + 0.035, (b.z[0] + b.z[1]) / 2], [0.05, d, BX1 - 0.035, (b.z[0] + b.z[1]) / 2]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), linhaMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.004, z);
      m.renderOrder = 4;
      m.userData.noCollide = true;
      m.userData.noShadow = true;
      g.add(m);
    }
    kit.group.add(g);
    // as marcas: um sulco curto e fundo a cada marca, nas paredes norte e sul da bacia, a cada 1,3 m
    for (let k = 1; k <= 4; k++)
      for (let zz = b.z[0] + 0.7; zz < b.z[1] - 0.3; zz += 1.3)
        for (const [x, nx] of [[BX0 + 0.006, 1], [BX1 - 0.006, -1]] as const) {
          const r = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.035, k === 2 || k === 4 ? 0.42 : 0.24), marcaMat);
          r.position.set(x + nx * 0.0, FUNDO + k * MARCA, zz);
          r.userData.noCollide = true;
          r.userData.noShadow = true;
          kit.group.add(r);
        }
    return g;
  });
  // (cenógrafo, 14/12) A PEDRA MOLHADA: quando a água baixa, a parede de cima continua escura e molhada e vai secando devagar, de cima para baixo
  // (~1,8 cm/s); a bacia que secou fica com o chão brilhando de molhado por uns 40 s. Só nas paredes compridas (as das marcas; nas das comportas a
  // faixa passaria por cima do vão). Ninguém precisa disso para ler o nível (as marcas e os ponteiros dizem): é a água que passou por ali.
  const faixaTex = pixTex(16, 32, 1633, (g, rnd) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 16; x++) {
        const a = 0.25 + 0.75 * (y / 31) + (rnd() - 0.5) * 0.2; // (mais seca em cima)
        g.fillStyle = `rgba(255,255,255,${Math.max(0, Math.min(1, a)).toFixed(2)})`;
        g.fillRect(x, y, 1, 1);
      }
  });
  faixaTex.wrapS = THREE.RepeatWrapping;
  const faixaMat = new THREE.MeshBasicMaterial({ map: faixaTex, color: 0x06080b, transparent: true, opacity: 0.42, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  type Faixa = { m: THREE.Mesh; base: number }; // (`base`: abaixo disto a faixa não desce: o vão do arco da gruta, na parede sul de A)
  const faixas: Faixa[][] = BAC.map((b, i) => {
    const out: Faixa[] = [];
    const add = (x: number, za: number, zb: number, nx: number, base: number) => {
      const geo = new THREE.PlaneGeometry(zb - za, 1).translate(0, 0.5, 0);
      const m = new THREE.Mesh(geo, faixaMat);
      m.position.set(x + nx * 0.018, FUNDO, (za + zb) / 2);
      m.rotation.y = Math.atan2(nx, 0);
      m.renderOrder = 2;
      m.visible = false;
      m.userData.noCollide = true;
      m.userData.noShadow = true;
      kit.group.add(m);
      out.push({ m, base });
    };
    add(BX1, b.z[0] + 0.02, b.z[1] - 0.02, -1, FUNDO);
    if (i === 0) {
      add(BX0, b.z[0] + 0.02, GR.arco[1], 1, FUNDO + 1.25);
      add(BX0, GR.arco[1], b.z[1] - 0.02, 1, FUNDO);
    } else add(BX0, b.z[0] + 0.02, b.z[1] - 0.02, 1, FUNDO);
    return out;
  });
  const chaoMolhado = BAC.map((b) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x0a1214, transparent: true, opacity: 0, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0 - 0.04, b.z[1] - b.z[0] - 0.04), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((BX0 + BX1) / 2, FUNDO + 0.012, (b.z[0] + b.z[1]) / 2);
    m.renderOrder = 1;
    m.visible = false;
    m.userData.noCollide = true;
    m.userData.noShadow = true;
    kit.group.add(m);
    return { m, mat };
  });
  const molhado = BAC.map((b) => nivelY(b.nivel * U)); // (até onde a parede ainda está molhada)
  const umido: number[] = BAC.map((b) => (b.nivel > 0 ? 1 : 0)); // (o chão da bacia, depois que a água sai)
  // (cenógrafo) O FOGO DEBAIXO DA ÁGUA: com a cesta coberta e a chama acesa (só o eco arde ali), a luz dela sobe pela água e acende a superfície
  // por cima da cesta, num halo quente que respira devagar. A chama em si se vê por baixo do espelho.
  const haloTex = pixTex(32, 32, 1634, (g) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const r = Math.hypot(x - 15.5, y - 15.5) / 15.5;
        const a = Math.max(0, 1 - r) ** 1.6;
        if (a > 0.02) {
          g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          g.fillRect(x, y, 1, 1);
        }
      }
  });
  const halos = CP.map((c) => {
    if (!c.fogo) return null;
    const mat = new THREE.MeshBasicMaterial({ map: haloTex, color: 0xffa250, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(c.fogo.x, FUNDO, c.fogo.z);
    m.renderOrder = 5;
    m.visible = false;
    m.userData.noCollide = true;
    m.userData.noShadow = true;
    kit.group.add(m);
    return { m, mat, bacia: c.fogo.bacia, marca: c.fogo.marca };
  });
  // uma luz fria e fraca no alto, por cima das bacias (a água pega o brilho dela; não chega aos marcos nem às vergas mais que as lanternas)
  for (const z of [-15.5, -6.5]) {
    const l = kit.light(-0.5, H - 1.2, z, 0x6f88b8, 7);
    l.range = 11;
  }

  // ══ A ESCADA E A GRUTA (o segredo) ══
  // a parede entre a escada e a cisterna (até o parapeito), com o ARCO no pé, do lado de A: a água de A entra na gruta
  {
    const [ra0, ra1] = GR.arco;
    const AH = 1.25; // (a altura do arco)
    solid(PX0, FUNDO, Z0, BX0, PAR, ra0, M.dressed, false);
    solid(PX0, FUNDO, ra1, BX0, PAR, ESC.z[1], M.dressed, false);
    solid(PX0, FUNDO + AH, ra0, BX0, PAR, ra1, M.dressed, false);
    // os degraus (o chão do jogador é a rampa; os degraus são o desenho dela)
    const N = 10;
    const run = (ESC.z[1] - ESC.z[0]) / N;
    for (let i = 0; i < N; i++) {
      const zt = ESC.z[1] - (i + 1) * run;
      const yTop = rampa(zt + run / 2) + 0.06;
      B.stone(ESC.x[1] - X0, yTop - FUNDO, run, M.dressed, (X0 + ESC.x[1]) / 2, (FUNDO + yTop) / 2, zt + run / 2);
    }
    // a laje do passadiço por cima da gruta
    // (cenógrafo) a laje com a borda REBAIXADA: um bocel de 18 cm na frente, mais fino (quem desce a escada passa a cabeça com folga, e a quina lê
    // como pedra lavrada); o dado bate na laje inteira, como antes. (1 mm das paredes: nenhuma face no mesmo plano que elas)
    dieBox(X0, -0.3, Z0, ESC.x[1], 0, ESC.laje);
    {
      const lx0 = X0 + 0.001;
      const lx1 = ESC.x[1] - 0.001;
      const zf = ESC.laje - 0.18;
      B.stone(lx1 - lx0, 0.3, zf - (Z0 + 0.001), M.dressed, (lx0 + lx1) / 2, -0.15, (Z0 + 0.001 + zf) / 2);
      B.stone(lx1 - lx0, 0.17, ESC.laje - (zf + 0.001), M.dressed, (lx0 + lx1) / 2, -0.085, (zf + 0.001 + ESC.laje) / 2);
    }
    // o POCINHO: um bocal de pedra redondo, com a água escura lá dentro, e LANÇAR numa pedra do bocal, virada para a escada
    const [px, pz] = GR.pocinho;
    const bocM = M.dressed.clone();
    bocM.side = THREE.DoubleSide;
    const boc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.55, 12, 1, true), bocM);
    boc.position.set(px, FUNDO + 0.275, pz);
    kit.add(boc, false);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.05, 4, 14), M.dressed);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(px, FUNDO + 0.56, pz);
    kit.add(aro, false);
    const fundoPoco = new THREE.Mesh(new THREE.CircleGeometry(0.44, 14), new THREE.MeshPhongMaterial({ color: 0x0a1418, specular: 0x30485a, shininess: 70 }));
    fundoPoco.rotation.x = -Math.PI / 2;
    fundoPoco.position.set(px, FUNDO + 0.3, pz);
    fundoPoco.userData.noCollide = true;
    kit.group.add(fundoPoco);
    boxes.push({ min: V(px - 0.52, FUNDO, pz - 0.52), max: V(px + 0.52, FUNDO + 0.6, pz + 0.52) });
    rects.push([px - 0.52, pz - 0.52, px + 0.52, pz + 0.52, FUNDO + 0.6]);
    solid(px - 0.3, FUNDO, pz + 0.48, px + 0.3, FUNDO + 0.72, pz + 0.62, M.dressed, true); // (cenógrafo: com o retângulo; sem ele, quem desce entrava 10 cm na pedra)
  }
  const lancar = kit.inscribe({ words: ['lancar'], x: GR.pocinho[0], y: FUNDO + 0.44, z: GR.pocinho[1] + 0.625, nx: 0, nz: 1, size: 0.2, frame: true, age: 0.2, seed: 1616 });
  // o nicho alto da folha (seco: acima de onde a água chega)
  const [fx, fz, fy] = GR.folha;
  solid(fx - 0.35, fy - 0.12, Z0, fx + 0.35, fy - 0.04, Z0 + 0.3, M.dressed, false);
  // (cenógrafo, 14/12; DESIGN.md §215) A GRUTA É MAIS VELHA QUE A CISTERNA: a alvenaria acaba onde a laje começa, e dali para dentro as paredes são a
  // ROCHA (escura, um pouco cavada no meio: um bolsão), com o pocinho de pedra lavrada no meio dela, de quem lançava ali antes da cisterna existir.
  // O nicho da folha é um vão seco entre a prateleira e a laje, com o fundo escuro e uma ombreira de pedra do lado de fora. A colisão das paredes é a
  // mesma (as caixas inteiras): a rocha fica atrás do plano delas, no máximo 2 cm à frente.
  {
    const GT = -0.3;
    const lv = GT + 0.12 - (FUNDO - 0.1);
    const cava = (lu: number) => (s: number, t: number) => -0.1 * Math.sin(Math.PI * Math.min(1, t / lv)) * Math.sin(Math.PI * Math.min(1, s / lu));
    const luX = ESC.laje + 0.05 - (Z0 - 0.4);
    const luZ = ESC.x[1] + 0.05 - (X0 - 0.4);
    const gs = [
      rockSheet({ origin: V(X0 - 0.12, FUNDO - 0.1, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: luX, lv, amp: 0.14, freq: 0.9, seed: 1641, cell: 0.4, flip: true, pin: (s) => Math.min(1, (luX - s) / 0.4), bulge: cava(luX) }),
      rockSheet({ origin: V(X0 - 0.4, FUNDO - 0.1, Z0 - 0.12), u: V(1, 0, 0), v: V(0, 1, 0), lu: luZ, lv, amp: 0.14, freq: 0.9, seed: 1642, cell: 0.4, pin: (s) => Math.min(1, (luZ - s) / 0.3), bulge: cava(luZ) }),
    ];
    kit.add(mergeInto(gs, M.rockDark), false);
    // o nicho: o fundo na sombra e a ombreira (a prateleira é a de cima)
    const fundoN = new THREE.Mesh(new THREE.PlaneGeometry(0.54, GT - (fy - 0.04) - 0.004), lambert(null, 0x0b0d12));
    fundoN.position.set(fx, (GT + fy - 0.04) / 2, Z0 + 0.035);
    fundoN.userData.noCollide = true; // (encostado na rocha, atrás da prateleira e da ombreira)
    kit.add(fundoN, false);
    B.stone(0.08, GT + 0.01 - (fy - 0.06), 0.28, M.dressed, fx + 0.31, (GT + 0.01 + fy - 0.06) / 2, Z0 + 0.14);
    dieBox(fx + 0.27, fy - 0.06, Z0, fx + 0.35, GT, Z0 + 0.28);
  }
  // a luz da gruta: uma réstia fria pelo arco (de A), baixa, rente à água, e nada mais (o fundo da gruta fica escuro: o Contável lê contra ele)
  const luzGruta = kit.light(-4.3, -1.15, -15.85, 0x5f7898, 1.3); // (a meio metro de qualquer pedra: encostada, a luz fazia um ponto aceso)
  luzGruta.range = 3.8;
  // (cenógrafo) O REFLEXO DA ÁGUA no teto da gruta: a luz que entra pelo arco bate na água e sobe tremendo para a laje (duas redes de luz que
  // correm devagar uma contra a outra), forte junto do arco e sumindo para o fundo. Só com água na gruta.
  const causTex = pixTex(64, 64, 1645, (g) => {
    const T2 = Math.PI * 2;
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const a = Math.sin((x / 64) * T2 * 3 + 1.4 * Math.sin((y / 64) * T2 * 2));
        const b = Math.sin((y / 64) * T2 * 3 + 1.4 * Math.sin((x / 64) * T2 * 2 + 1));
        const v = 1 - Math.min(1, Math.abs(a + b) * 1.6);
        if (v > 0.35) {
          g.fillStyle = `rgba(255,255,255,${(0.35 + 0.65 * v).toFixed(2)})`;
          g.fillRect(x, y, 1, 1);
        }
      }
  });
  causTex.wrapS = causTex.wrapT = THREE.RepeatWrapping;
  const reflexos = [0, 1].map((k) => {
    const tex = k ? causTex.clone() : causTex;
    tex.needsUpdate = true;
    tex.repeat.set(k ? 1.3 : 1, k ? 2.2 : 2);
    const w = ESC.x[1] - 0.03 - (X0 + 0.03);
    const d = ESC.laje - 0.2 - (Z0 + 0.05);
    const geo = new THREE.PlaneGeometry(w, d, 6, 6);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col: number[] = [];
    const cx = (X0 + 0.03 + ESC.x[1] - 0.03) / 2;
    const cz = (Z0 + 0.05 + ESC.laje - 0.2) / 2;
    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wz = cz + pos.getY(i); // (o plano gira de frente para baixo: o y dele vira o z da sala)
      const f = Math.max(0.12, 1 - (ESC.x[1] - wx) / 1.7) * Math.max(0.25, 1 - Math.abs(wz - (GR.arco[0] + GR.arco[1]) / 2) / 2.4);
      col.push(f, f, f);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0x86a4d0, vertexColors: true, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = Math.PI / 2;
    m.position.set(cx, -0.3 - 0.012 - k * 0.006, cz);
    m.renderOrder = 4;
    m.userData.noCollide = true;
    m.userData.noShadow = true;
    kit.group.add(m);
    return { m, tex };
  });

  // O CONTÁVEL (o eco de antes da pergunta): em pontos, mais ralo que os ecos mudos (é o mais antigo), lança um dado no pocinho, num laço
  const CT = { x: GR.contavel[0], z: GR.contavel[1] };
  const yawC = Math.atan2(GR.pocinho[0] - CT.x, GR.pocinho[1] - CT.z);
  const P_PE: EcoPose = { armR: [0.35, 0.05, 1.2], armL: [0.05, 0.08, 0.1], head: 0.25 };
  const P_ARMA: EcoPose = { armR: [1.5, 0.1, 1.4], armL: [0.2, 0.1, 0.3], lean: -0.05, head: 0.0 };
  const P_SOLTA: EcoPose = { armR: [1.25, 0.05, 0.15], armL: [0.15, 0.1, 0.2], lean: 0.1, head: 0.35 };
  const P_OLHA: EcoPose = { armR: [0.5, 0.05, 0.2], armL: [0.05, 0.08, 0.1], lean: 0.18, head: 0.6 };
  const LACO = 8.5;
  const contavel = makeEco({
    x: CT.x,
    y: FUNDO,
    z: CT.z,
    yaw: yawC,
    period: LACO,
    n: 380,
    seed: 1660,
    limbs: 2,
    gain: 1.3,
    fade: [0.06, 0.92],
    keys: [
      [0, P_PE],
      [0.2, P_PE],
      [0.34, P_ARMA],
      [0.42, P_SOLTA],
      [0.62, P_OLHA],
      [0.86, P_OLHA],
      [1, P_PE],
    ],
  });
  kit.group.add(contavel.points);
  const dadoC = (() => {
    const N = 48;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const mat = new THREE.PointsMaterial({ color: ECO_COR, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
    const p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    p.renderOrder = 6;
    p.userData.noCollide = true;
    kit.group.add(p);
    // (cenógrafo) os pontos correm nas DOZE ARESTAS de um cubo de 14 cm, quatro por aresta: de perto, na mão dele, lê como um dado (um cubo de
    // luz), e não como uma nuvem
    const base: number[] = [];
    const h = 0.07;
    for (let ax = 0; ax < 3; ax++)
      for (const a of [-h, h])
        for (const b of [-h, h])
          for (const q of [0.125, 0.375, 0.625, 0.875]) {
            const v = -h + 2 * h * q;
            base.push(...(ax === 0 ? [v, a, b] : ax === 1 ? [a, v, b] : [a, b, v]));
          }
    return { p, pos: geo.attributes.position as THREE.BufferAttribute, mat, base, N };
  })();
  // (a mão dele nas três poses do arremesso: ele não sai do lugar, então se conta uma vez só)
  const maoDe = (pose: EcoPose) => {
    const J0 = ecoJoints(pose)[6].clone().applyAxisAngle(V(0, 1, 0), yawC);
    return J0.set(J0.x + CT.x, J0.y + FUNDO, J0.z + CT.z);
  };
  const MAO = new Map<EcoPose, THREE.Vector3>([P_PE, P_ARMA, P_SOLTA].map((p) => [p, maoDe(p)]));
  const maoC = (pose: EcoPose) => MAO.get(pose)!;
  const voo = new THREE.Vector3();
  const POCO = V(GR.pocinho[0], FUNDO + 0.3, GR.pocinho[1]);
  let brilhoL = 0.4; // (o brilho de LANÇAR quando o dado cai na água; começa aceso um instante, escondido na gruta, para o brilho da palavra nascer
  // no carregamento e não no meio do jogo)
  let caiu = -1;
  let gruta = false; // (o segredo: o jogador chegou lá embaixo)

  // a folha em segredo (o texto é do narrador)
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      // (cenógrafo) encostada de pé no fundo do nicho, inclinada: de baixo, da gruta, a borda clara do papel aparece no escuro do vão (deitada na
      // prateleira, a 1,95 m do chão, ninguém a via)
      leaf.position.set(fx, fy - 0.04 + 0.125, fz - 0.03);
      leaf.rotation.set(1.22, 0, 0.07);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 2.1, // (cenógrafo, 14/12: o pocinho fecha a gruta, e de lá embaixo a câmera não chega a menos de ~1,9 m do nicho; com 1,6 a folha não se pegava)
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && ctx.feetY() < -1.5,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  // ══ A LUZ: uma lanterna junto da porta e uma sobre cada marco das pontas (o quente da sala); o furo é a coluna fria da entrada ══
  for (const [z, k] of [[-10.6, 8], [-15.5, 6], [-6.5, 6]] as const) {
    const l = lanterna(kit, B, M.iron, X1 - 0.45, 2.5, z, { arm: { nx: -1, nz: 0, len: 0.4 }, k, range: 6, soot: true });
    boxes.push(l.box);
  }

  // (cenógrafo, 14/12) O QUE A UMIDADE FAZ: a rocha sua por cima da cornija e a água escorre pela cantaria em dois lugares (o passadiço sul, entre a
  // placa do ralo e a escada, e o fim do passadiço norte, depois da porta), pinga da borda da cornija e junta no chão; o pé das paredes é úmido.
  // Musgo só onde bate a luz de fora (a face do parapeito de C virada para o furo). E o passadiço gasto no caminho de quem anda: da entrada à placa J
  // e à porta, e da entrada à placa do ralo.
  const PINGOS: [number, number, number][] = [
    [X0 + 0.2, CORN - 0.24, -9.7],
    [X1 - 0.2, CORN - 0.24, -16.75],
  ];
  gotas(kit, PINGOS, 0, { period: 4.6, perFonte: 2 });
  const pingosSom = gotasBatem(PINGOS, 0, { period: 4.6, perFonte: 2 }); // (sonoplasta, §215: cada gota que se vê cair da cornija bate no passadiço)
  const n0 = kit.group.children.length; // (os decalques daqui em diante se juntam no `bake`, os do mesmo material num desenho só)
  for (const [x, , z] of PINGOS) {
    const nx = x < 0 ? 1 : -1;
    const xw = x < 0 ? X0 : X1;
    seep(kit, xw, CORN - 0.32, z, nx, 0, 3.3, 0.55);
    kit.damp(xw, 0.55, z + 0.15, nx, 0, 1.4);
    wetPatch(kit, xw + nx * 0.34, 0, z, 0.42, 0.62, x < 0 ? 7 : 8);
  }
  kit.damp(X0, 0.5, -4.2, 1, 0, 1.2);
  kit.damp(X1, 0.45, -8.4, -1, 0, 1.1);
  kit.moss(0.55, 0.27, ZL + 0.3, 0, 1, 0.5);
  kit.wear([[en.at, 1.3], [3.9, -3.3], [4.35, -11.7]], 0.95);
  kit.wear([[en.at - 0.6, 1.3], [-3.9, -3.5], [-4.55, -5.6]], 0.75);
  for (const o of kit.group.children.slice(n0)) if ((o as THREE.Mesh).isMesh) o.userData.merge = true;

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let L = L_INICIO.slice();
  let acc = 0;
  let latch = false; // (o ralo aberto: a água segura a tampa até C secar)
  let solved = false;
  let fechada = false;
  let doorK = 0;
  let judged = false;
  let parada = 0; // (há quanto tempo a água não anda)
  let rectsCache: Rect[] | null = null;
  let rectsL0 = -1;
  let rectsPorta = false;
  const lajeK = CP.map(() => 0);
  // (sonoplasta, §215) a água que anda: quando cada comporta moveu água pela última vez, e se cada bacia estava andando (a boia range ao começar)
  const fluxo = CP.map(() => -9);
  const andava = BAC.map(() => false);
  const mudou = BAC.map(() => -9);
  let latchSom = false;
  const aberta = (i: number, Lx: readonly number[]) => {
    const c = CP[i];
    if (c.fogo) {
      const cb = cubas[i]!;
      if (cb.eco()) return true;
      const af = afogada(Lx, c.fogo.bacia, c.fogo.marca);
      return !af && (cb.dado() || cb.aceso);
    }
    if (tampa.down) return true;
    return latch && Lx[c.a] > 0;
  };
  const poeInicio = () => {
    L = L_INICIO.slice();
    BAC.forEach((b, i) => {
      molhado[i] = nivelY(b.nivel * U);
      umido[i] = b.nivel > 0 ? 1 : 0;
    });
    acc = 0;
    latch = false;
    solved = false;
    judged = false;
    doorK = 0;
    door.setOpen(0);
    for (const cb of cubas) cb?.reset();
    tampa.reset();
    J.reset();
    lajeK.fill(0);
  };
  poeInicio();

  const estado = () => ({ niveis: L.slice(), ralo: latch, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__encharcada = {
      estado,
      niveis: () => L.map((u) => u / U),
      alvo: () => L_ALVO.map((u) => u / U),
      braseiro: (id: string) => {
        const i = CP.findIndex((c) => c.id === id);
        const cb = cubas[i];
        return cb ? [cb.b.bowl.x, cb.b.bowl.y, cb.b.bowl.z] : CP[i]?.peso ? [CP[i].peso!.x, 0, CP[i].peso!.z] : null;
      },
      J: () => [SALA.J.x, 0, SALA.J.z],
      // (testes) põe a água num estado: os níveis em marcas
      poe: (n: number[]) => {
        L = n.map((m) => Math.round(m * U));
      },
      gruta: () => gruta,
    };

  const perto = (x: number, z: number, r: number) => Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) < r;
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  return {
    chapter: 3,
    eco: true,
    name: 'Encharcada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Úmido até os ossos.', 'Damp to the bone.', 'Humedad hasta los huesos.'), // (narrador, §215: o clima no corpo, como o nome dela, «Encharcada», que vem da folha p34; nada da água contada, das comportas nem do nível)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [SALA.furo as [number, number]],
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#06080d', near: 9, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 2.34 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: cubas.filter((c): c is Cuba => !!c).map((c) => c.b.socket),
    interactables,
    // (sonoplasta, §215) o quarto: pedra molhada (o eco abafado, mais reflexão de perto, a água escorrendo baixinho na pedra e gotas por toda parte,
    // às vezes grandes, em água funda); o furo pinga no patamar; as gotas da cornija batem no passadiço pela conta delas (`gotasBatem`, no update)
    ambience: {
      size: 0.8,
      drips: [{ x: SALA.furo[0], y: 0, z: SALA.furo[1] }],
      wind: (x, z) => 0.04 + 0.22 * Math.max(0, 1 - Math.hypot(x - SALA.furo[0], z - SALA.furo[1]) / 3),
      quarto: { verbLP: 4200, sizeK: 0.95, nearK: 1.2, windTone: 0.9, air: 0.05, trickle: 0.014, trickleNear: 0.06, dripBase: 0.22, dripEvery: [2.2, 6.5], dripFar: 0.55, bigDrips: 0.3 },
    },
    rects: () => {
      // (a lista só se refaz quando muda: a porta abriu, ou a água de A mudou o ponto da escada onde ela tampa o caminho, a ~0,9 m de fundo)
      const aberta = doorK > 0.85;
      if (rectsCache && rectsL0 === L[0] && rectsPorta === aberta) return rectsCache;
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(aberta)];
      const yA = nivelY(L[0]);
      if (yA - 0.9 > FUNDO) {
        const zb = ESC.z[1] - ((ESC.z[1] - ESC.z[0]) * (0.9 - yA)) / -FUNDO;
        r.push([X0, Z0, ESC.x[1], Math.min(ESC.z[1], zb)]);
      }
      rectsCache = r;
      rectsL0 = L[0];
      rectsPorta = aberta;
      return r;
    },
    surfaceAt(x, z): Surface {
      if (naEscada(x, z)) {
        const g = z < ESC.z[0] ? FUNDO : rampa(z);
        if (nivelY(L[0]) > g + 0.02) return 'water';
      }
      return 'stone';
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) b('y', H - R, -1);
      for (const cb of cubas)
        if (cb && vel.y <= 0 && Math.hypot(p.x - cb.b.bowl.x, p.z - cb.b.bowl.z) < 0.3 && p.y < cb.b.socket.y + R + 0.12 && p.y > cb.b.socket.y) {
          p.set(cb.b.bowl.x, cb.b.socket.y + R, cb.b.bowl.z);
          vel.set(0, 0, 0);
        }
      if (p.x < X0 + R) b('x', X0 + R, 1);
      if (p.z > Z1 - R) b('z', Z1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      // (a porta aberta: o dado passa pelo vão, e só por ele)
      const dz = Math.abs(p.z - ex.at);
      const porta = doorK > 0.85 && dz < 0.95 - R && p.y > -0.01 && p.y < 2.5;
      if (p.x > X1 - R && !porta) b('x', X1 - R, -1);
    },
    groundY: (x, z) => (naEscada(x, z) ? (z < ESC.z[0] ? FUNDO : rampa(z)) : 0),
    dieFloor: (x, z) => {
      if (naEscada(x, z)) return z < ESC.z[0] ? FUNDO : rampa(z);
      return baciaEm(x, z) >= 0 || (x > BX0 && x < BX1 && z > Z0 && z < BAC[2].z[1]) ? FUNDO : 0;
    },
    holdsDie: () => tampa.holds() || J.holds() || cubas.some((c) => !!c && c.dado()),
    // A MIRA DE FOGO (a ajuda de execução do motor, como nas frases acendíveis): a mira que passa perto de uma cesta no fundo de uma bacia leva o
    // arremesso de Fogo até ela (o dado não se posiciona lá: fica a mais de 3,2 m do olho)
    fireAim(o, d) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      for (const cb of cubas) {
        if (!cb) continue;
        const tb = tmpA.copy(cb.b.bowl).sub(o).dot(d);
        if (tb < 0.5 || tb > 9 || tb > bt) continue;
        if (tmpA.copy(o).addScaledVector(d, tb).distanceTo(cb.b.bowl) > 0.55) continue;
        bt = tb;
        best = cb.b.bowl;
      }
      return best ? tmpB.copy(best) : null;
    },
    fireNear(p, r) {
      for (const cb of cubas) if (cb && p.distanceTo(cb.b.bowl) < r + 0.25 && p.y > cb.b.bowl.y) return cb.b.bowl;
      return null;
    },
    update(dt, t) {
      kit.tick(dt, t);
      tampa.update(dt);
      J.update(dt);
      for (const cb of cubas) cb?.update(dt, t, L);
      if (tampa.down) latch = true;
      tampaRalo.position.y += ((latch ? FUNDO + 0.3 : FUNDO + 0.04) - tampaRalo.position.y) * Math.min(1, dt * 6);
      // a água anda um passo a cada PASSO_S (o mesmo passo do verificador)
      acc += dt;
      let andou = false;
      while (acc >= PASSO_S) {
        acc -= PASSO_S;
        const L0 = L.slice();
        // (sonoplasta, §215) a mesma conta do passo, só para saber POR ONDE a água andou (a comporta aberta com diferença, o ralo com água)
        const abertaSom = (i: number, Lx: readonly number[]) => {
          const r = aberta(i, Lx);
          const c = COMP[i];
          if (r && (c.tipo === 'igual' ? Math.abs(Lx[c.a] - Lx[c.b]) >= 2 : Lx[c.a] > 0)) fluxo[i] = t;
          return r;
        };
        if (passo(L, COMP, abertaSom)) andou = true;
        L.forEach((u, i) => {
          if (u !== L0[i]) mudou[i] = t;
        });
        if (!tampa.down && latch && L[CP[2].a] <= 0) latch = false;
      }
      parada = andou ? 0 : parada + dt;
      if (ctx.here()) {
        // a água correndo (o laço), do lado da comporta ou do ralo; o mesmo som em qualquer nível
        CP.forEach((c, i) => {
          if (t - fluxo[i] > 0.2) return;
          if (c.fogo) ctx.agua?.('comporta', V(0.4, FUNDO + 0.5, (c.parede as number[])[0]));
          else ctx.agua?.('ralo', V(SALA.comportas[2].peso!.tampa[0], FUNDO, SALA.comportas[2].peso!.tampa[1]));
        });
        // a boia range quando a bacia COMEÇA a andar (nunca a cada marca: o som não conta o nível)
        BAC.forEach((_b, i) => {
          const anda = t - mudou[i] < 0.35;
          if (anda && !andava[i]) ctx.sfx('cisterna', 'boia', V(marcos[i].x, 0.2, marcos[i].z));
          andava[i] = anda;
        });
        // a tampa do ralo: a corrente a arranca; e ela cai de volta quando C seca (no recomeço, no escuro da recusa, calada)
        if (latch !== latchSom && ctx.dark() === 0) ctx.sfx('cisterna', latch ? 'ralo' : 'raloFecha', V(SALA.comportas[2].peso!.tampa[0], FUNDO, SALA.comportas[2].peso!.tampa[1]));
        // as gotas da cornija batendo no passadiço
        pingosSom(t, (x, z) => {
          const k = Math.max(0, 1 - Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) / 10);
          if (k > 0.05) ctx.sfx('gota', 'poca', V(x, 0.05, z), 0.25 + 0.6 * k);
        });
      }
      latchSom = latch;
      // os espelhos, as boias e os ponteiros
      BAC.forEach((_b, i) => {
        const y = nivelY(L[i]);
        const m = espelhos[i];
        m.visible = L[i] > 0;
        aguas[i].mexe(0.16 + Math.min(0.55, Math.abs(y + 0.003 - m.position.y) * 9));
        m.position.y += (y + 0.003 - m.position.y) * Math.min(1, dt * 12);
        linhas[i].visible = m.visible;
        linhas[i].position.y = m.position.y;
        const mk = marcos[i];
        const yb = Math.max(FUNDO + 0.13, m.position.y - 0.05);
        mk.boia.position.set(BX1 - 0.4, yb, mk.z);
        const top = MK0 + ((m.position.y - FUNDO) / MARCA) * MKS;
        // a pedra molhada acima da água que baixou, secando, e o chão da bacia que secou
        const yw = m.position.y;
        molhado[i] = Math.max(yw, molhado[i] - dt * 0.018);
        for (const f of faixas[i]) {
          const y0 = Math.max(yw, f.base);
          const h = molhado[i] - y0;
          f.m.visible = h > 0.02;
          if (f.m.visible) {
            f.m.position.y = y0;
            f.m.scale.y = h;
          }
        }
        umido[i] = L[i] > 0 ? 1 : Math.max(0, umido[i] - dt / 40);
        chaoMolhado[i].m.visible = L[i] === 0 && umido[i] > 0.01;
        chaoMolhado[i].mat.opacity = 0.5 * umido[i];
        mk.ptr.position.set(mk.x + 0.13, top, mk.z);
        // (a haste sobe do braço da boia, rente à parede da bacia, e entra no parapeito; lá dentro ela segue até o ponteiro)
        mk.haste.position.set(BX1 - 0.03, (yb + 0.5) / 2, mk.z);
        mk.haste.scale.y = Math.max(0.05, 0.5 - yb);
      });
      // o halo do fogo que arde debaixo da água (mais fundo, mais largo e mais fraco)
      halos.forEach((h, ci) => {
        if (!h) return;
        const cb = cubas[ci]!;
        const on = cb.aceso && L[h.bacia] > h.marca * U;
        h.m.visible = on;
        if (!on) return;
        const ys = espelhos[h.bacia].position.y;
        const fundo = Math.max(0, ys - cb.b.bowl.y);
        h.m.position.y = ys + 0.006;
        h.m.scale.setScalar(0.8 + fundo * 0.7);
        h.mat.opacity = (0.34 + 0.07 * Math.sin(t * 2.1 + ci * 1.7) + 0.04 * Math.sin(t * 5.3 + ci)) * Math.max(0.35, 1 - fundo * 0.45);
      });
      {
        const y = nivelY(L[0]);
        espelhoGruta.visible = L[0] > 0;
        espelhoGruta.position.y += (y + 0.003 - espelhoGruta.position.y) * Math.min(1, dt * 12);
        // o reflexo da água no teto da gruta (as duas redes correndo uma contra a outra)
        reflexos[0].m.visible = reflexos[1].m.visible = espelhoGruta.visible;
        reflexos[0].tex.offset.set((t * 0.021) % 1, (t * 0.013) % 1);
        reflexos[1].tex.offset.set((-t * 0.017) % 1, (t * 0.019) % 1);
      }
      // as lajes das comportas e as vergas (a palavra só à luz do braseiro dela)
      let v = 0;
      CP.forEach((c, i) => {
        if (!c.fogo) return;
        const cb = cubas[i]!;
        const on = cb.aceso;
        const k0 = lajeK[i];
        lajeK[i] += ((on ? 1 : 0) - lajeK[i]) * Math.min(1, dt * 5);
        if ((k0 < 0.5) !== (lajeK[i] < 0.5) && ctx.here()) ctx.sfx('cisterna', lajeK[i] >= 0.5 ? 'comportaSobe' : 'comportaDesce', V(0.4, FUNDO + 0.5, (c.parede as number[])[0]));
        lajes[v].m.position.y = lajes[v].y + lajeK[i] * (GH - 0.05);
        const ins = vergas[v];
        ins.panels.forEach((_, j) => ins.setReveal(j, lajeK[i]));
        ins.hidden = lajeK[i] < 0.5;
        for (const p of ins.panels) p.fire = 0.55 * lajeK[i];
        v++;
      });
      // O JULGAMENTO: o dado de Peso em J, com a água parada
      if (!solved && !judged && J.down && ctx.die.state === 'rest' && ctx.die.face === 2 && J.holds() && parada > 0.35) {
        judged = true;
        if (L.every((u, i) => u === L_ALVO[i])) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa({ entrada: ctx.feetY() < -0.4 });
      }
      if (!J.down) judged = false;
      doorK += ((solved && !fechada ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
      door.setOpen(doorK);
      // a escada: com a água acima do peito, a Casa devolve o jogador à entrada (a sala fica como está)
      if (ctx.here() && naEscada(ctx.player.pos.x, ctx.player.pos.z)) {
        const f = ctx.feetY();
        if (nivelY(L[0]) - f > 1.25) ctx.toEntrance();
        if (f < FUNDO + 0.3 && ctx.player.pos.z < ESC.z[0] + 0.2 && !gruta) gruta = true;
      }
      // O CONTÁVEL: o laço, o dado de pontos voando da mão para o pocinho, e LANÇAR acendendo quando ele cai na água
      // (só se anima com o jogador perto da escada: lá de cima, a laje e a parede o escondem)
      const pertoGruta = ctx.here() && ctx.player.pos.x < -2.5 && ctx.player.pos.z < -10;
      if (pertoGruta) contavel.update(t);
      {
        const u = (t % LACO) / LACO;
        const dm = dadoC.mat;
        const [px, pz] = GR.pocinho;
        let c: THREE.Vector3 | null = null;
        if (u > 0.06 && u < 0.38) c = maoC(u < 0.2 ? P_PE : P_ARMA);
        else if (u >= 0.38 && u < 0.52) {
          const k = (u - 0.38) / 0.14;
          const h = maoC(P_SOLTA);
          c = voo.set(h.x + (px - h.x) * k, h.y + (FUNDO + 0.3 - h.y) * k + Math.sin(k * Math.PI) * 0.55, h.z + (pz - h.z) * k);
        }
        if (c && pertoGruta) {
          // (o dado gira: devagar na mão, rolando no voo)
          const th = u < 0.38 ? t * 0.7 : t * 0.7 + ((u - 0.38) / 0.14) * Math.PI * 2.5;
          const cy = Math.cos(th);
          const sy = Math.sin(th);
          const cx = Math.cos(th * 0.6);
          const sx = Math.sin(th * 0.6);
          for (let i = 0; i < dadoC.N; i++) {
            const bx = dadoC.base[i * 3];
            const by = dadoC.base[i * 3 + 1];
            const bz = dadoC.base[i * 3 + 2];
            const x1 = bx * cy + bz * sy;
            const z1 = -bx * sy + bz * cy;
            dadoC.pos.setXYZ(i, c.x + x1, c.y + by * cx - z1 * sx, c.z + by * sx + z1 * cx);
          }
          dadoC.pos.needsUpdate = true;
          dm.opacity = 0.85;
        } else dm.opacity = 0;
        const n = Math.floor(t / LACO);
        if (u >= 0.52 && caiu !== n) {
          caiu = n;
          if (pertoGruta) brilhoL = 1;
          if (ctx.here() && perto(px, pz, 4) && ctx.feetY() < -1.2) {
            ctx.seen('lancar');
            ctx.sfx('cisterna', 'pocinho', POCO, 0.8); // (sonoplasta, §215: o dado na água e LANÇAR acendendo)
          }
        }
        brilhoL = Math.max(0, brilhoL - dt / 2.6);
        for (const p of lancar.panels) p.fire = brilhoL;
      }
    },
    seguinte(tem) {
      fechada = !tem;
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      poeInicio();
      L = L_ALVO.slice();
      solved = true;
      doorK = fechada ? 0 : 1;
      door.setOpen(doorK);
    },
    isSolved: () => solved,
    bonus: () => gruta,
    dispose() {},
  };
}
