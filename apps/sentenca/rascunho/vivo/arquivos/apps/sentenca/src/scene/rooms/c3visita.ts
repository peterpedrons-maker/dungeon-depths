// CAPÍTULO 3 · SALA 2 · TEMOS VISITA (docs/cap3/planta.md; DESIGN.md §192; PUZZLES.md Sala 46; `tools/verify_c3_visita.mjs`). A 2ª introdução do ECO:
// o eco MANTÉM O FOGO, e UM ECO POR VEZ (o novo desfaz o velho) é a suposição a largar. Fogo, Peso e Eco na mão.
// O LUGAR: um salão de bancos de pedra (os primeiros ECOS MUDOS sentados neles, como visitas, de mãos para os braseiros) e, atrás de um muro com
// uma PORTA DE PEDRA e uma SETEIRA, a sala de dentro com três braseiros. Todos os braseiros desta sala são de VIGÍLIA (rooms/c3kit.ts: ardem
// enquanto o dado de Fogo, ou o eco dele, está na cesta; sem ninguém, a chama encolhe e apaga).
//  - a porta de pedra (H) sobe enquanto a placa PH (no salão, longe dela) está afundada. Se ela fecha com o jogador DENTRO, a Casa recusa (ele se
//    trancou: o escuro, a sala volta ao começo, ele volta à entrada);
//  - o braseiro FE, dentro, fica na linha da seteira: aceso, a luz dele atravessa o salão e bate na verga da porta de saída (E), onde a escrita só
//    aparece nessa luz (a lei do capítulo 1: a escrita só aparece à luz). Os outros quatro braseiros não chegam lá;
//  - O JULGAMENTO: o dado de Peso na placa J, diante da porta de saída. A Casa lê a porta: se a escrita dela está acesa (FE ardendo), a porta abre;
//    se não, recusa (o escuro, a sala volta ao começo).
// O dado é um só e tem de estar em J no julgamento; FE só arde com o eco. E o eco é um só: enquanto ele segura a porta de pedra, não segura o fogo.
// A SOLUÇÃO (PUZZLES.md): o Peso em PH (a porta de pedra sobe); o DE NOVO na mão e recolher (o eco fica em PH); entrar; o Fogo em FE (a luz pela
// seteira acende a escrita da porta); sair; DE FORA, o DE NOVO na mão e recolher: o eco novo fica em FE (ele mantém o fogo) e o velho, em PH, se
// desfaz (a porta de pedra fecha atrás, e tanto faz); o Peso em J: a porta abre. (Fazer o eco novo DE DENTRO tranca o jogador; recolher sem o
// DE NOVO apaga FE, e o julgamento recusa.)
// A ARTE é básica e legível (o `cenografo` faz a fina). A FOLHA EM SEGREDO: o lugar fica embaixo do banco do fundo (FOLHA); o texto é do `narrador`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox, planoMetros } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { fineDust, lightShaft } from '../fx';
import { makeEco, type EcoOpts } from '../ecos';
import { planDoors } from '../plan';
import { c3Mats, counterweightGeometry, runChain, sheave, vigilBrazier, type Vigil } from './c3kit';
import { propsVisita } from './cap3Props';
import { RAROS_VISITA } from '../sonsObjetos';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o NORTE do mundo), z +2 na parede da entrada (o leste) e -16 no fundo (o oeste); y 0 = o
// chão (-26 no mundo). `muro`: o muro entre o salão (x < xa) e a sala de dentro (x > xb), com a porta de pedra (de z0 a z1, alta `alto`) e a
// seteira (de z0 a z1, de y0 a y1). Os braseiros: `dentro` (FE na linha da seteira, F2, F3) e `salao` (B1, B2). As placas: PH (a porta de pedra) e
// J (o julgamento, diante da porta de saída).
const SALA = {
  "caixa": { "X0": -8, "X1": 8, "Z0": -16, "Z1": 2, "H": 6, "entrada": 0, "porta": -9 },
  "muro": { "xa": 2.0, "xb": 2.4, "porta": { "z0": -2.45, "z1": -0.55, "alto": 2.6 }, "seteira": { "z0": -9.12, "z1": -8.88, "y0": 0.9, "y1": 3.3 }, "biombo": { "z": -3.3, "x1": 5.4 } },
  "braseiros": [
    { "id": "FE", "x": 6.0, "z": -9.0, "lado": "dentro", "seteira": true },
    { "id": "F2", "x": 6.0, "z": -14.0, "lado": "dentro" },
    { "id": "F3", "x": 3.8, "z": -6.2, "lado": "dentro" },
    { "id": "B1", "x": -4.6, "z": -4.2, "lado": "salao" },
    { "id": "B2", "x": -4.6, "z": -13.4, "lado": "salao" }
  ],
  "placas": [
    { "id": "PH", "x": -1.0, "z": -12.6, "lado": "salao" },
    { "id": "J", "x": -6.3, "z": -9.0, "lado": "salao" }
  ]
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const MU = SALA.muro;
const DP = MU.porta;
const SE = MU.seteira;
const PL = (id: string) => SALA.placas.find((p) => p.id === id)!;
const FOLHA = { x: -7.45, y: 0.12, z: -15.1 }; // (o lugar da folha em segredo: embaixo do banco do fundo, no canto; o texto é do narrador)
const CEIL_Y = H - 0.15;
const BENCHES: [number, number][] = [
  [-1.8, -6.6],
  [-11.6, -15.6],
]; // (os bancos: de z a z, o de cima e o de baixo)

export function buildC3Visita(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Temos Visita'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const wallBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(planoMetros(X1 - X0, Z1 - Z0), M.wall);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  wallBox(X1, 0, Z0, X1 + 0.45, H, Z1); // o norte (a direita de quem entra)
  wallBox(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o oeste)

  // ══ O MURO (o salão | a sala de dentro): a porta de pedra perto da entrada, a seteira no meio ══
  wallBox(MU.xa, 0, Z0, MU.xb, H, SE.z0);
  wallBox(MU.xa, 0, SE.z0, MU.xb, SE.y0, SE.z1);
  wallBox(MU.xa, SE.y1, SE.z0, MU.xb, H, SE.z1, M.wall, false);
  wallBox(MU.xa, 0, SE.z1, MU.xb, H, DP.z0);
  wallBox(MU.xa, DP.alto, DP.z0, MU.xb, H, DP.z1, M.wall, false);
  wallBox(MU.xa, 0, DP.z1, MU.xb, H, Z1);
  // o BIOMBO dentro da sala de dentro, logo depois da porta de pedra: entra-se num vestíbulo e se contorna o muro baixo (da porta não se vê FE, e o
  // dado de Fogo arremessado do salão pela porta aberta não chega lá: `verify_c3_visita`)
  wallBox(MU.xb, 0, MU.biombo.z - 0.2, MU.biombo.x1, 3.2, MU.biombo.z + 0.2, M.dressed);
  // (cenógrafo, 13/12) o biombo com cara de peça feita: o rodapé, a capa que sai um dedo, e a ponta de pedra lavrada onde se contorna
  B.stone(MU.biombo.x1 - MU.xb, 0.22, 0.52, M.dressed, (MU.xb + MU.biombo.x1) / 2, 0.11, MU.biombo.z);
  B.stone(MU.biombo.x1 - MU.xb + 0.08, 0.14, 0.54, M.dressed, (MU.xb + MU.biombo.x1 + 0.08) / 2, 3.27, MU.biombo.z);
  B.stone(0.24, 3.2, 0.5, M.dressed, MU.biombo.x1 - 0.08, 1.6, MU.biombo.z);
  boxes.push({ min: V(MU.xb, 0, MU.biombo.z - 0.27), max: V(MU.biombo.x1 + 0.04, 3.34, MU.biombo.z + 0.27) });
  // a moldura da seteira e da porta de pedra (pedra lavrada)
  // (cada peça da moldura entra na colisão: o jogador e o dado batem nela)
  const frame = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    B.stone(w, h, d, M.dressed, x, y, z);
    boxes.push({ min: V(x - w / 2, y - h / 2, z - d / 2), max: V(x + w / 2, y + h / 2, z + d / 2) });
    if (y - h / 2 < 1.8) rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h / 2]);
  };
  for (const s of [-1, 1]) frame(0.16, DP.alto, 0.2, MU.xa - 0.06, DP.alto / 2, s < 0 ? DP.z0 - 0.08 : DP.z1 + 0.08);
  frame(0.16, 0.22, DP.z1 - DP.z0 + 0.36, MU.xa - 0.06, DP.alto + 0.11, (DP.z0 + DP.z1) / 2);
  frame(0.12, SE.y1 - SE.y0 + 0.3, 0.12, MU.xa - 0.04, (SE.y0 + SE.y1) / 2, SE.z0 - 0.06);
  frame(0.12, SE.y1 - SE.y0 + 0.3, 0.12, MU.xa - 0.04, (SE.y0 + SE.y1) / 2, SE.z1 + 0.06);
  // (cenógrafo) a verga e o peitoril da seteira, rentes (o peitoril é chanfrado para baixo: o dado não para nele), e a fuligem velha que a
  // luz de tantas vigílias deixou em cima da fresta, do lado de dentro (a fumaça passava por ela)
  B.stone(0.1, 0.16, 0.52, M.dressed, MU.xa - 0.03, SE.y1 + 0.23, (SE.z0 + SE.z1) / 2);
  {
    const sill = stoneBox(0.1, 0.12, 0.52, M.dressed, 0, 0, 0);
    sill.rotation.z = 0.5;
    sill.position.set(MU.xa - 0.02, SE.y0 - 0.1, (SE.z0 + SE.z1) / 2);
    B.add(sill);
    boxes.push({ min: V(MU.xa - 0.1, SE.y0 - 0.2, SE.z0 - 0.15), max: V(MU.xa, SE.y0, SE.z1 + 0.15) });
  }
  kit.soot(MU.xb, SE.y1 - 0.2, (SE.z0 + SE.z1) / 2, 1, 0, 0.7, 1.6);
  // a luz DENTRO da seteira (quando FE arde, a fresta brilha dos dois lados)
  const slitGlow = new THREE.Mesh(new THREE.PlaneGeometry(SE.z1 - SE.z0, SE.y1 - SE.y0), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  slitGlow.rotation.y = Math.PI / 2;
  slitGlow.position.set((MU.xa + MU.xb) / 2, (SE.y0 + SE.y1) / 2, (SE.z0 + SE.z1) / 2);
  slitGlow.userData.noPlan = true;
  kit.group.add(slitGlow);
  // A PORTA DE PEDRA (H): uma laje que sobe para dentro do muro
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.24, DP.alto + 0.1, DP.z1 - DP.z0 + 0.1), M.dressed);
  slab.position.set((MU.xa + MU.xb) / 2, (DP.alto + 0.1) / 2, (DP.z0 + DP.z1) / 2);
  kit.group.add(slab);
  const slabBox: Box = { min: V(MU.xa, 0, DP.z0), max: V(MU.xb, DP.alto, DP.z1) };
  // o contrapeso dela, no salão, ao lado (desce quando a porta sobe), na corrente da placa PH
  // (cenógrafo, 13/12) o mesmo contrapeso da Vertigem, no trilho dele (o rasgo e as guias), e as correntes que correm (`c3kit.runChain`)
  const cw = new THREE.Mesh(counterweightGeometry(), M.iron);
  cw.position.set(MU.xa - 0.4, 3.6, DP.z1 + 1.0);
  kit.group.add(cw);
  rects.push([MU.xa - 0.7, DP.z1 + 0.7, MU.xa, DP.z1 + 1.3]);
  const cwChain = runChain(kit, M.chain, { max: 50 });
  {
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 3.6), new THREE.MeshBasicMaterial({ color: 0x07090e }));
    slot.position.set(MU.xa - 0.012, 0.95 + 1.8, DP.z1 + 1.0);
    slot.rotation.y = -Math.PI / 2;
    slot.userData.noPlan = true;
    kit.group.add(slot);
    for (const sg of [-1, 1]) B.stone(0.08, 3.7, 0.06, M.chain, MU.xa - 0.04, 0.95 + 1.85, DP.z1 + 1.0 + sg * 0.34);
    B.stone(0.14, 0.12, 0.8, M.dressed, MU.xa - 0.07, 0.89, DP.z1 + 1.0);
    boxes.push({ min: V(MU.xa - 0.14, 0.83, DP.z1 + 0.6), max: V(MU.xa, 4.7, DP.z1 + 1.4) }); // (o batente e as guias, para o dado)
  }
  const CWS = V(MU.xa - 0.4, CEIL_Y - 0.12, DP.z1 + 1.0); // (a roldana do contrapeso)
  sheave(B, M.chain, CWS.x, CWS.y, CWS.z, 'x', 0.17, 0.2);
  const guide = (x: number, z: number) => {
    B.stone(0.2, 0.16, 0.2, M.chain, x, 0.08, z);
    B.stone(0.28, 0.03, 0.28, M.chain, x, 0.015, z);
    boxes.push({ min: V(x - 0.1, 0, z - 0.1), max: V(x + 0.1, 0.16, z + 0.1) });
  };
  const runs: { ch: ReturnType<typeof runChain>; pts: THREE.Vector3[]; k: () => number }[] = [];
  {
    const p = PL('PH');
    guide(p.x + 0.78, p.z);
    const top = V(p.x + 0.78, CEIL_Y - 0.12, p.z);
    sheave(B, M.chain, top.x, top.y, top.z, 'z', 0.12, 0.2);
    runs.push({ ch: runChain(kit, M.chain, { max: 140 }), pts: [V(p.x + 0.78, 0.12, p.z), top.clone().setY(top.y + 0.12), CWS.clone().setY(CWS.y + 0.17).setX(CWS.x + 0.02)], k: () => plates.PH.k });
    const j = PL('J');
    // a corrente de J sobe à trava da porta de saída
    guide(j.x, j.z + 0.78);
    // (cenógrafo) como as outras: sobe ao teto, corre por ele e desce pela parede até a trava (a 3,6 m, rente à parede, ela desenhava uma forca
    // em cima da porta)
    sheave(B, M.chain, j.x, CEIL_Y - 0.12, j.z + 0.78, 'x', 0.12, 0.2);
    sheave(B, M.chain, X0 + 0.2, CEIL_Y - 0.12, ex.at + 1.0, 'z', 0.12, 0.2);
    B.stone(0.06, 0.24, 0.3, M.chain, X0 + 0.03, 3.6, ex.at + 1.0); // (a trava, na parede)
    B.stone(0.2, 0.05, 0.05, M.chain, X0 + 0.1, 3.6, ex.at + 1.0);
    runs.push({ ch: runChain(kit, M.chain, { max: 110 }), pts: [V(j.x, 0.12, j.z + 0.78), V(j.x, CEIL_Y, j.z + 0.78), V(X0 + 0.2, CEIL_Y, ex.at + 1.0), V(X0 + 0.2, 3.62, ex.at + 1.0)], k: () => plates.J.k });
  }

  // ══ OS BANCOS DAS VISITAS (encostados na parede sul do salão) e os ECOS MUDOS sentados neles ══
  // (cenógrafo, 13/12) bancos de verdade: o assento de pedra lavrada em três pés, com o vão escuro embaixo (é lá que fica a folha, no do fundo),
  // e a beirada gasta. A colisão continua a caixa inteira (o dado não entra embaixo e não fica preso lá)
  for (const [za, zb] of BENCHES) {
    const cxB = X0 + 0.75;
    B.stone(0.64, 0.1, za - zb, M.dressed, cxB, 0.37, (za + zb) / 2);
    B.stone(0.1, 0.05, za - zb - 0.06, M.dressed, cxB + 0.3, 0.335, (za + zb) / 2); // (a beirada de baixo do assento)
    for (const zl of [za - 0.22, (za + zb) / 2 + 0.3, zb + 0.18]) B.stone(0.46, 0.32, 0.18, M.dressed, cxB - 0.02, 0.16, zl);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(za - zb, 0.32), new THREE.MeshBasicMaterial({ color: 0x07090e }));
    under.rotation.y = Math.PI / 2;
    under.position.set(cxB - 0.24, 0.16, (za + zb) / 2);
    under.userData.noPlan = true;
    kit.group.add(under);
    kit.contact(cxB, (za + zb) / 2, 1.0, za - zb + 0.3);
    rects.push([X0, zb, X0 + 1.05, za, 0.42]);
    boxes.push({ min: V(X0, 0, zb), max: V(X0 + 1.05, 0.42, za) });
  }
  const sit = (o: Partial<EcoOpts> & { x: number; z: number; seed: number; delay: number }) =>
    makeEco({
      yaw: Math.PI / 2, // (de frente para o braseiro, para o norte do salão)
      period: 9,
      n: 210,
      keys: [
        [0.0, { sit: 1, seat: 0.45, head: 0.35, lean: 0.25, armR: [0.75, 0.05, 0.55], armL: [0.75, 0.05, 0.55] }],
        [0.4, { sit: 1, seat: 0.45, head: 0.1, lean: 0.35, armR: [1.05, 0.1, 0.25], armL: [1.05, 0.1, 0.25] }], // (as mãos para o fogo)
        [0.75, { sit: 1, seat: 0.45, head: 0.1, lean: 0.35, armR: [1.05, 0.1, 0.25], armL: [1.05, 0.1, 0.25] }],
      ],
      ...o,
    });
  const figs = [sit({ x: X0 + 0.78, z: -3.0, seed: 31, delay: 0 }), sit({ x: X0 + 0.78, z: -5.4, seed: 37, delay: 3.1 }), sit({ x: X0 + 0.78, z: -13.0, seed: 41, delay: 1.7 })];
  for (const f of figs) kit.group.add(f.points);
  upd.push((_dt, t) => {
    for (const f of figs) f.update(t);
  });
  // A FOLHA p28 (o texto é do narrador, story/herpages.ts): no chão, embaixo do banco do fundo, na ponta do canto, entre os dois pés de lá. Sem
  // brilho nenhum: um papel pálido na sombra do assento, que só se vê agachando o olhar perto do banco (cenógrafo, 13/12; longe de J e de PH)
  const interactables: Interactable[] = [];
  {
    const P28 = HER_PAGES.find((pg) => pg.id === 'p28');
    let taken = (diaryStore.get().pages ?? []).includes('p28');
    if (P28 && P28.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x + 0.12, 0.006, FOLHA.z + 0.12);
      leaf.rotation.set(0, 0.42, 0.015);
      leaf.userData.noCollide = true;
      kit.group.add(leaf);
      leaf.visible = !taken;
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.5,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage('p28');
          ctx.sfx('gem');
        },
      });
    }
  }

  // ══ OS BRASEIROS (todos de vigília) ══
  const vig: Record<string, Vigil> = {};
  for (const b of SALA.braseiros) {
    const v = vigilBrazier(kit, ctx, b.x, b.z, { poolR: 1.5 });
    vig[b.id] = v;
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
  }
  const FE = vig.FE;

  // ══ AS PLACAS ══
  const plates = { PH: makePlate(kit, ctx, { x: PL('PH').x, z: PL('PH').z, batch: B }), J: makePlate(kit, ctx, { x: PL('J').x, z: PL('J').z, batch: B }) };
  for (const p of Object.values(plates)) boxes.push(...p.boxes);

  // ══ A LUZ DE FE PELA SETEIRA, a escrita da porta de saída (só aparece nessa luz) ══
  const EIN = V(X0 + 0.06, 3.4, ex.at); // a verga da porta de saída, por dentro do salão (acima da pedra de fecho do arco)
  const shaft = lightShaft(kit.group, V(MU.xa - 0.05, 1.75, (SE.z0 + SE.z1) / 2), EIN.clone().setX(EIN.x + 0.1), 0.1, 0.42, 0xffc070, 0);
  const shaftMat = shaft.material as THREE.ShaderMaterial;
  // (cenógrafo) a poeira que se vê só dentro do feixe, quando ele existe
  const beamDust = fineDust(kit.group, V(MU.xa - 0.1, 1.75, (SE.z0 + SE.z1) / 2), EIN.clone().setX(EIN.x + 0.3), 0.08, 0.36, 110, 0xf0d8a8, 0.8);
  beamDust.visible = false;
  const doorLight = kit.light(X0 + 0.7, 3.0, ex.at, 0xffa040, 0);
  // (a frase: conferida pelo `narrador`, 13/12, fica. Uma ordem, verbo primeiro; o DE NOVO no fim vale para a frase inteira (LINGUA.md, «um verbo
  // no lugar da marca»): a linha 3 do altar, «VOCÊ ACENDER DE NOVO BOATO», sem o VOCÊ e sem a marca. Não é exigida; DESIGN.md §192)
  const ins = kit.inscribe({ words: ['acender', 'denovo'], x: EIN.x, y: EIN.y, z: EIN.z, nx: 1, nz: 0, size: 0.42, hidden: true, plaque: true });
  let readK = 0; // 0 = a porta escura .. 1 = a escrita acesa (FE ardendo, alimentado)
  const setRead = (k: number) => {
    readK = k;
    ins.panels.forEach((_, i) => ins.setReveal(i, k));
    ins.hidden = k < 0.5;
    shaftMat.uniforms.uK.value = 0.11 * k;
    shaft.visible = k > 0.01;
    beamDust.visible = k > 0.3;
    doorLight.intensity = 9 * k;
    (slitGlow.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(k, FE.k * 0.4);
  };

  // ══ O DESGASTE E O DIA A DIA (cenógrafo, 13/12): o caminho gasto da entrada ao fundo e à porta de pedra, o chão mais gasto diante dos bancos (os
  // pés de quem esperou), a fuligem das tochas e, na ponta do banco da frente, a tigela e o toco de vela de quem esperou ══
  kit.wear([[SALA.caixa.entrada, Z1], [-0.4, -5], [-1.0, -11.4]], 1.2);
  kit.wear([[0.2, -0.4], [MU.xa - 0.4, (DP.z0 + DP.z1) / 2]], 0.9);
  kit.wear([[-1.6, -5.6], [PL('J').x + 0.9, PL('J').z]], 0.9);
  for (const [za, zb] of BENCHES) kit.wear([[X0 + 1.45, za - 0.2], [X0 + 1.45, zb + 0.2]], 0.7);
  for (const [x, z, nx, nz] of [[-3.0, Z1 - 0.05, 0, -1], [-3.0, Z0 + 0.25, 0, 1], [X0 + 0.05, -4.2, 1, 0], [X1 - 0.05, -12.0, -1, 0]] as const) kit.soot(x, 2.65, z, nx, nz, 0.7, 1.5);
  {
    const clay = new THREE.MeshLambertMaterial({ color: 0x6a5a4a });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.08, 8, 1, true), clay);
    bowl.position.set(X0 + 0.7, 0.46, -6.25);
    bowl.userData.noCollide = true;
    kit.add(bowl, false);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.07, 6), new THREE.MeshLambertMaterial({ color: 0xb8b09a }));
    wax.position.set(X0 + 0.62, 0.455, -2.15);
    wax.userData.noCollide = true;
    kit.add(wax, false);
  }

  // ══ A LUZ DO SALÃO ══
  kit.torch(-3.0, 2.3, Z1 - 0.05, 0, -1, 0.4);
  kit.torch(-3.0, 2.3, Z0 + 0.25, 0, 1, 1.3);
  kit.torch(X0 + 0.05, 2.3, -4.2, 1, 0, 2.2); // (longe da porta de saída: a escrita dela só aparece na luz de FE)
  kit.torch(X1 - 0.05, 2.3, -12.0, -1, 0, 0.9);

  // (22/12, docs/props_salas.md) as coisas das visitas de um lado do muro, a mesa posta e as camas do outro; e a cornija
  propsVisita(kit, { X0, X1, Z0, Z1, xa: MU.xa, xb: MU.xb }, (w, h, d, x, y, z) => B.stone(w, h, d, M.dressed, x, y, z));

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let hK = 0; // a porta de pedra: 0 fechada .. 1 aberta
  // (sonoplasta, §200) de onde vem a laje, para que lado ela andava e se a descida começou lá em cima (então o som é o 'doorClose', inteiro)
  const HPOS = V(MU.xa, 1.3, (MU.porta.z0 + MU.porta.z1) / 2);
  let hDir = 0;
  let hTop = false;
  let eK = 0; // a porta de saída
  let solved = false;
  let judged = false; // (o dado em J: a Casa já leu este pouso)
  let locked = false; // (o jogador trancado dentro: a recusa já foi pedida)
  let viuEcos = false; // (o pensamento diante dos ecos sentados, uma vez: narrador)
  const setH = (k: number) => {
    hK = k;
    slab.position.y = (DP.alto + 0.1) / 2 + k * (DP.alto + 0.2);
    slab.visible = k < 0.98;
    slabBox.max.y = k > 0.6 ? 0 : DP.alto;
    cw.position.y = 3.6 - 2.2 * k;
    {
      const a = CWS.clone().setY(CWS.y - 0.17);
      const b = V(cw.position.x, cw.position.y + 0.47, cw.position.z);
      cwChain.set([a, b], a.distanceTo(b));
    }
  };
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  const inside = (x: number) => x > MU.xb - 0.05;
  const poeInicio = () => {
    for (const p of Object.values(plates)) p.reset();
    for (const v of Object.values(vig)) v.reset();
    solved = false;
    judged = false;
    locked = false;
    setH(0);
    setE(0);
    setRead(0);
  };
  poeInicio();

  const estado = () => ({
    pedra: +hK.toFixed(2),
    saida: +eK.toFixed(2),
    PH: plates.PH.down,
    J: plates.J.down,
    fogos: Object.fromEntries(Object.entries(vig).map(([k, v]) => [k, v.fed])),
    escrita: +readK.toFixed(2),
    resolvida: solved,
  });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__visita = estado;

  return {
    chapter: 3,
    eco: true,
    name: 'Temos Visita',
    subtitle: T('Uma sala de espera.', 'A waiting room.', 'Una sala de espera.'), // (narrador, 13/12: o lugar; o nome dela, «Temos Visita», vem da folha p28)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 8, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 1.8 }, // (§268)
    boxes: [...boxes, slabBox, ...kit.boxes],
    sockets: Object.values(vig).map((v) => v.b.socket),
    interactables,
    ambience: { size: 0.75, raros: RAROS_VISITA },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(eK > 0.85)];
      if (hK < 0.6) r.push([MU.xa, DP.z0, MU.xb, DP.z1]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) {
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => Object.values(plates).some((p) => p.holds()) || Object.values(vig).some((v) => v.holds()),
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      for (const p of Object.values(plates)) p.update(dt);
      for (const r of runs) r.ch.set(r.pts, -1.4 * r.k());
      for (const v of Object.values(vig)) v.update(dt, t);
      // a porta de pedra: sobe enquanto PH está afundada (~1,1 s), desce em ~1 s
      const ht = plates.PH.down ? 1 : 0;
      if (ht !== hK) {
        const k0 = hK;
        setH(ht > hK ? Math.min(1, hK + dt / 1.1) : Math.max(0, hK - dt / 1.0));
        if (k0 >= 1 && hK < 1) ctx.sfx('doorClose');
        // (sonoplasta, §200) subindo: o arrasto da laje na guia (~1,1 s) e o batente lá em cima; descendo do meio do curso (o 'doorClose' é o da
        // porta toda aberta, com o baque dele): o arrasto e o toque no chão
        const hd = Math.sign(hK - k0);
        if (hd > 0 && hDir <= 0) ctx.sfx('slab', 'sobe', HPOS);
        if (hd > 0 && hK >= 1) ctx.sfx('slab', 'para', HPOS);
        if (hd < 0 && hDir >= 0) hTop = k0 >= 1;
        if (hd < 0 && hDir >= 0 && !hTop) ctx.sfx('slab', 'desce', HPOS);
        if (hd < 0 && hK <= 0 && !hTop) ctx.sfx('slab', 'para', HPOS);
        hDir = hd && hK > 0 && hK < 1 ? hd : 0;
      }
      // a escrita da porta de saída: só na luz de FE inteiro (alimentado); a chama que encolhe já não a acende
      const rt = FE.fed ? 1 : 0;
      if (rt !== readK) setRead(rt > readK ? Math.min(1, readK + dt / 0.5) : Math.max(0, readK - dt / 0.35));
      else (slitGlow.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(readK, FE.k * 0.4);
      // a porta de saída (aceita): sobe e fica
      if (solved && eK < 1) setE(Math.min(1, eK + dt / 1.4));
      if (!ctx.here()) return;
      const p = ctx.player.pos;
      // O PENSAMENTO DIANTE DOS ECOS (narrador, 13/12): de perto dos bancos, a 1ª vez. Os primeiros ecos mudos do jogo; testemunhas que não olham
      // (o tema do capítulo). A folha p28, embaixo do banco do fundo, acha que «vieram ver»: o caderno não corrige, eles corrigem. Nada do puzzle
      if (!viuEcos && p.x < X0 + 2.6 && BENCHES.some(([za, zb]) => p.z < za + 0.5 && p.z > zb - 0.5)) {
        viuEcos = true;
        ctx.say([{ who: 'thought', text: T('Nem me olham.', "They don't even look at me.", 'Ni me miran.') }], { block: false });
      }
      // TRANCADO: a porta de pedra fechou com o jogador dentro (ele mesmo a fechou: o eco que a segurava se desfez, ou o dado saiu de PH)
      if (!locked && !solved && hK < 0.05 && inside(p.x)) {
        locked = true;
        ctx.recusa({ entrada: true });
      }
      // O JULGAMENTO: o dado de Peso pousou em J. A Casa lê a porta de saída
      if (!solved && !judged && plates.J.down && ctx.die.state === 'rest' && ctx.die.face === 2) {
        judged = true;
        if (readK > 0.95 && FE.fed) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      }
      if (!plates.J.down) judged = false;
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
      solved = true;
      setE(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
