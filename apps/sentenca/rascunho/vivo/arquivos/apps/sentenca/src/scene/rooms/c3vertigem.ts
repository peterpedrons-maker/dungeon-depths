// CAPÍTULO 3 · SALA 1 · VERTIGEM (a ponta norte da fenda; docs/cap3/planta.md; DESIGN.md §192; PUZZLES.md Sala 45; `tools/verify_c3_vertigem.mjs`).
// A 1ª introdução do ECO (a face 1, DE NOVO): o eco SEGURA o peso. Sala de espaço (sem julgamento; ninguém fica preso: a boca da fenda leva de volta
// à entrada). Fogo, Peso e Eco na mão.
// O LUGAR: a sala é a ponta norte da fenda. A borda sul é um BALCÃO sobre o vazio, com a fenda inteira à vista (93 m para o sul; no fim, o fio de
// luz do poço). A BOCA da fenda entra na sala de norte a sul e a parte em duas: o LESTE (a entrada) e o OESTE (a porta). Sobre a boca, uma PONTE
// LEVADIÇA, presa na beira oeste: ela desce enquanto a placa A (no leste) está afundada. A PORTA (na parede oeste) é uma laje com DOIS
// contrapesos: cada placa afundada, B (no balcão do leste, na beira do vazio) e C (no oeste), sobe a laje pela metade; só as duas juntas a abrem.
// Do oeste não se alcança placa nenhuma do leste, nem do leste a do oeste (o alcance do posicionar e do arremesso do Peso, conferidos no
// verificador). O dado é um só: B e C ao mesmo tempo, com o jogador no oeste, só com o eco.
// A SOLUÇÃO (PUZZLES.md): o Peso em B; o DE NOVO na mão e recolher (o eco fica em B; a laje sobe a metade); o Peso em A (a ponte desce);
// atravessar; recolher (a ponte sobe atrás: tanto faz); o Peso em C (a laje sobe a outra metade); sair. (O eco na ponte, em A, é o hábito: ele
// leva ao oeste, mas lá B fica do outro lado; volta-se pela ponte, que o eco segura, e é preciso refazer.)
// A ARTE é básica e legível (o `cenografo` faz a fina): cantaria do capítulo, a rocha da fenda, as correntes das placas no teto.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST, stoneBox, planoMetros } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { planDoors } from '../plan';
import { c3Mats, counterweightGeometry, runChain, sheave } from './c3kit';
import { propsVertigem } from './cap3Props';
import { RAROS_VERTIGEM } from '../sonsObjetos';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o OESTE do mundo), z +2 na parede da entrada (o norte) e -12 no balcão (o sul); y 0 = o chão
// (-26 no mundo). `fenda`: a boca (de xa a xb, o fundo a -18) e a fenda lá fora (de `leste` a `oeste`, até `fim`). `ponte`: o tabuleiro sobre a
// boca (de z0 a z1), preso na beira oeste. `balcao`: o parapeito sobre o vazio. Cada placa: o meio e o que ela move.
const SALA = {
  "caixa": { "X0": -14, "X1": 14, "Z0": -12, "Z1": 2, "H": 6.5, "entrada": 1.5, "porta": -5.5 },
  "fenda": { "xa": 5.2, "xb": 7.8, "fundo": -18, "teto": 7.5, "leste": -2.0, "oeste": 8.0, "fim": -46 },
  "ponte": { "z0": -6.4, "z1": -4.6 },
  "balcao": { "xa": -2.0, "xb": 8.0, "alto": 1.05, "esp": 0.4 },
  "placas": [
    { "id": "A", "x": 0.6, "z": -5.5, "move": "ponte" },
    { "id": "B", "x": -0.6, "z": -10.3, "move": "porta" },
    { "id": "C", "x": 12.4, "z": -9.6, "move": "porta" }
  ]
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const F = SALA.fenda;
const PZ0 = SALA.ponte.z0;
const PZ1 = SALA.ponte.z1;
const BAL = SALA.balcao;
const PLEN = F.xb - F.xa; // o comprimento do tabuleiro (a largura da boca)
const PL = (id: string) => SALA.placas.find((p) => p.id === id)!;
const CEIL_Y = H - 0.15; // as correntes correm rente ao teto

export function buildC3Vertigem(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Vertigem'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'R' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;

  // ══ O CHÃO (o leste e o oeste da boca) E O TETO ══
  kit.add(floorPlane(X0, F.xa, Z0, Z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(F.xb, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(planoMetros(X1 - X0, Z1 - Z0), M.wall);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  // as beiradas da boca: uma fiada de pedra lavrada (a obra acaba ali; embaixo, a rocha)
  for (const x of [F.xa - 0.15, F.xb + 0.15]) B.stone(0.3, 0.12, Z1 - Z0, M.dressed, x, -0.06, (Z0 + Z1) / 2);

  // ══ AS PAREDES ══
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  // a parede leste (a esquerda de quem entra), lisa
  B.stone(0.45, H, Z1 - Z0, M.wall, X0 - 0.225, H / 2, (Z0 + Z1) / 2);
  // a parede sul: cheia nos dois lados do balcão; sobre o balcão, só a verga alta (o vão vai até o teto da fenda)
  B.stone(BAL.xa - X0, H, 0.45, M.wall, (X0 + BAL.xa) / 2, H / 2, Z0 - 0.225);
  B.stone(X1 - BAL.xb, H, 0.45, M.wall, (BAL.xb + X1) / 2, H / 2, Z0 - 0.225);
  // o PARAPEITO do balcão (pedra lavrada; passa também por cima da boca, como uma soleira de pedra)
  B.stone(BAL.xb - BAL.xa, BAL.alto, BAL.esp, M.dressed, (BAL.xa + BAL.xb) / 2, BAL.alto / 2, Z0 + 0.02);
  B.stone(BAL.xb - BAL.xa + 0.1, 0.1, BAL.esp + 0.12, M.dressed, (BAL.xa + BAL.xb) / 2, BAL.alto + 0.05, Z0 + 0.02);
  boxes.push({ min: V(BAL.xa, 0, Z0 - BAL.esp / 2 - 0.04), max: V(BAL.xb + 0.05, BAL.alto + 0.1, Z0 + BAL.esp / 2 + 0.08) }); // (com a capa, que avança 6 cm)
  rects.push([BAL.xa, Z0 - BAL.esp / 2, BAL.xb, Z0 + BAL.esp / 2 + 0.05, BAL.alto + 0.1]);
  // os pilares que seguram a verga do balcão (o vão de 10 m), cravados na rocha de cada lado
  for (const x of [BAL.xa - 0.3, BAL.xb + 0.3]) {
    B.stone(0.7, H, 0.8, M.dressed, x, H / 2, Z0 + 0.1);
    boxes.push({ min: V(x - 0.35, 0, Z0 - 0.3), max: V(x + 0.35, H, Z0 + 0.5) });
    rects.push([x - 0.35, Z0 - 0.3, x + 0.35, Z0 + 0.5]);
  }

  // ══ A ROCHA: a boca da fenda dentro da sala e a fenda lá fora, até onde o olho chega (a câmera vê 40 m; depois, o fio de luz pintado) ══
  const rockGeos: THREE.BufferGeometry[] = [];
  // (`pin`: onde a rocha encosta na obra ela fica no plano, sem relevo: a beira da boca e o começo da fenda atrás do balcão)
  const sheet = (origin: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, lu: number, lv: number, seed: number, flip = false, cell = 0.7, amp = 0.35, pin?: (s: number, t: number) => number) =>
    rockGeos.push(rockSheet({ origin, u, v, lu, lv, cell, amp, freq: 0.5, seed, flip, pin }));
  const lipPin = (_s: number, t: number) => Math.min(1, Math.max(0, (-F.fundo - t) / 0.8));
  const startPin = (s: number) => Math.min(1, s / 2.5);
  // as paredes da boca (embaixo do chão), a ponta norte dela e o fundo
  // (as paredes da boca quase lisas: o dado cai rente a elas, preso entre xa e xb pelo `clampDie`)
  sheet(V(F.xa, F.fundo, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - Z0, -F.fundo, 951, false, 0.7, 0.1, lipPin);
  sheet(V(F.xb, F.fundo, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - Z0, -F.fundo, 952, true, 0.7, 0.1, lipPin);
  sheet(V(F.xa, F.fundo, Z1 - 0.02), V(1, 0, 0), V(0, 1, 0), PLEN, -F.fundo, 953, true, 0.7, 0.35, lipPin);
  // a fenda: as duas paredes, o fundo e o teto de rocha, do balcão até `fim`
  const FL = Z0 - F.fim;
  // (a fenda começa atrás do balcão: nada dela entra na sala)
  sheet(V(F.leste, F.fundo, Z0 - 0.25), V(0, 0, -1), V(0, 1, 0), FL, F.teto - F.fundo, 954, false, 1.1, 0.7, startPin);
  sheet(V(F.oeste, F.fundo, Z0 - 0.25), V(0, 0, -1), V(0, 1, 0), FL, F.teto - F.fundo, 955, true, 1.1, 0.7, startPin);
  sheet(V(F.leste, F.teto, Z0 - 0.25), V(1, 0, 0), V(0, 0, -1), F.oeste - F.leste, FL, 956, true, 1.2, 0.6, (_s, t) => startPin(t));
  sheet(V(F.leste, F.fundo, Z1), V(1, 0, 0), V(0, 0, -1), F.oeste - F.leste, Z1 - F.fim, 957, false, 1.2, 0.3);
  const rockMesh = mergeInto(rockGeos, M.rock);
  rockMesh.userData.noPlan = true;
  kit.group.add(rockMesh);
  // o fundo da vista (a 34 m do balcão): o escuro da fenda que continua, e o FIO DE LUZ do poço lá no fim (pintado aqui, na perspectiva de
  // quem olha do balcão: o poço fica a ~100 m, longe demais para a câmera). Sem névoa: ele atravessa o escuro, como a luz do poço de verdade
  {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(F.oeste - F.leste + 2, F.teto - F.fundo + 2), new THREE.MeshBasicMaterial({ color: 0x05070c }));
    back.position.set((F.leste + F.oeste) / 2, (F.teto + F.fundo) / 2, F.fim + 0.2);
    back.userData.noPlan = true;
    kit.group.add(back);
    const thread = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 13.5), new THREE.MeshBasicMaterial({ color: 0xb4c4dc, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
    thread.position.set(1.3, -0.2, F.fim + 0.5);
    thread.userData.noPlan = true;
    kit.group.add(thread);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 14), new THREE.MeshBasicMaterial({ color: 0x53627c, fog: false, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set(1.3, -0.2, F.fim + 0.45);
    halo.userData.noPlan = true;
    kit.group.add(halo);
  }
  // a luz fria que sobe da fenda (o azul do vazio) e um pouco de luz no fundo, para a rocha ler de cima
  kit.light(3, 3.5, Z0 - 2.5, 0x53627c, 9);
  kit.light(3, -10, Z0 - 14, 0x3c4960, 6);
  kit.light(3, 2.5, Z0 - 12, 0x3c4960, 7); // (a rocha da fenda lê mais longe)
  kit.light(3, -4, Z0 - 24, 0x2c374b, 6);
  // (cenógrafo) o frio rente às paredes da fenda, perto do balcão: é ele que tira da rocha as mísulas, as tábuas e os penedos (sem ele, a fenda
  // era um preto liso até o fio de luz)
  kit.light(F.leste + 1.4, 1.2, Z0 - 6.5, 0x76849c, 15);
  kit.light(F.oeste - 1.4, 3.6, Z0 - 13, 0x53627c, 14);

  // ══ A PONTE LEVADIÇA (presa na beira oeste; erguida, fica de pé na beira) ══
  const bridge = new THREE.Group();
  bridge.position.set(F.xb, 0, (PZ0 + PZ1) / 2);
  kit.group.add(bridge);
  {
    // (cenógrafo, 13/12) o tabuleiro de tábuas atravessadas (com fresta entre elas: de pé, contra a luz da fenda, lê como ponte e não como porta),
    // as duas cintas de ferro ao comprido, as guardas, a travessa de ferro da ponta onde a corrente pega, e o eixo na beira
    const NPK = 6;
    const pw = (PLEN + 0.1) / NPK;
    const planks: THREE.BufferGeometry[] = [];
    for (let i = 0; i < NPK; i++) {
      const g = new THREE.BoxGeometry(pw - 0.035, 0.14 - (i % 3 === 1 ? 0.02 : 0), PZ1 - PZ0 - (i % 2 ? 0.04 : 0));
      g.translate(-pw * (i + 0.5), -0.075, (i % 2 ? 0.02 : 0) - (i === 3 ? 0.03 : 0));
      planks.push(g);
    }
    // (o fundo do tabuleiro: as tábuas pregadas em duas vigas, para a ponte de pé não deixar ver o vão entre elas por trás)
    for (const s of [-1, 1]) planks.push(new THREE.BoxGeometry(PLEN + 0.06, 0.08, 0.16).translate(-(PLEN + 0.06) / 2, -0.19, s * 0.5));
    const deck = new THREE.Mesh(mergeGeometries(planks.map((g) => g.toNonIndexed()))!, M.wood);
    bridge.add(deck);
    const ironG: THREE.BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      ironG.push(new THREE.BoxGeometry(PLEN + 0.1, 0.1, 0.1).translate(-(PLEN + 0.1) / 2, 0.01, s * ((PZ1 - PZ0) / 2 - 0.08))); // a guarda
      ironG.push(new THREE.BoxGeometry(PLEN + 0.08, 0.02, 0.09).translate(-(PLEN + 0.08) / 2, 0.003, s * 0.3)); // a cinta
    }
    ironG.push(new THREE.BoxGeometry(0.12, 0.07, PZ1 - PZ0 - 0.1).translate(-PLEN + 0.02, 0.03, 0)); // a travessa da ponta
    ironG.push(new THREE.CylinderGeometry(0.06, 0.06, PZ1 - PZ0 + 0.1, 8).rotateX(Math.PI / 2).translate(0.02, -0.08, 0)); // o eixo
    ironG.push(new THREE.TorusGeometry(0.09, 0.025, 4, 8).translate(-PLEN, 0.08, 0));
    bridge.add(new THREE.Mesh(mergeGeometries(ironG.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => (g.deleteAttribute('uv'), g)))!, M.chain));
  }
  // as dobradiças na beira oeste
  for (const z of [PZ0 + 0.2, PZ1 - 0.2]) {
    B.stone(0.3, 0.25, 0.3, M.dressed, F.xb + 0.15, 0.12, z);
    boxes.push({ min: V(F.xb, 0, z - 0.15), max: V(F.xb + 0.3, 0.25, z + 0.15) });
  }
  const tipLocal = (k: number) => {
    // o ângulo: 0 = deitada (atravessa a boca), 90° = de pé
    const a = (1 - k) * (Math.PI / 2);
    return V(F.xb - PLEN * Math.cos(a), 0.06 + PLEN * Math.sin(a), (PZ0 + PZ1) / 2);
  };
  const PULLEY = V(F.xa - 0.6, CEIL_Y - 0.12, (PZ0 + PZ1) / 2);
  sheave(B, M.chain, PULLEY.x, PULLEY.y, PULLEY.z, 'z', 0.17, 0.25);
  const bridgeChain = runChain(kit, M.chain, { max: 40 });
  const bridgeBox: Box = { min: V(F.xb - 0.05, 0, PZ0), max: V(F.xb + 0.2, PLEN, PZ1) }; // (a ponte de pé, para o dado; deitada, some)
  boxes.push(bridgeBox);
  // (as guardas de ferro do tabuleiro deitado, para o dado; de pé, somem)
  const railBoxes: Box[] = [-1, 1].map((sg) => ({ min: V(F.xa, 0, (PZ0 + PZ1) / 2 + sg * ((PZ1 - PZ0) / 2 - 0.08) - 0.06), max: V(F.xb, 0, (PZ0 + PZ1) / 2 + sg * ((PZ1 - PZ0) / 2 - 0.08) + 0.06) }));
  boxes.push(...railBoxes);

  // ══ AS PLACAS ══
  let bridgeK = 0; // 0 erguida .. 1 deitada
  let doorK = 0; // a laje da porta: 0 fechada .. 1 aberta (cada placa da porta vale meia)
  let solved = false;
  let falling = false;
  let olhou = false; // (o pensamento do balcão, uma vez: narrador)
  const plates = Object.fromEntries(
    SALA.placas.map((p) => [p.id, makePlate(kit, ctx, { x: p.x, z: p.z, batch: B })]),
  ) as Record<'A' | 'B' | 'C', ReturnType<typeof makePlate>>;
  for (const p of Object.values(plates)) boxes.push(...p.boxes);
  // AS CORRENTES (o que se lê: cada placa tem uma corrente que sobe da orelha dela até o teto e corre até o que ela move)
  const EAR = 0.78; // a orelha fica na beira da placa, do lado de quem a corrente vai
  // (cenógrafo, 13/12) as correntes CORREM: a da placa entra no chão por uma guia de ferro na orelha dela e, quando a placa afunda, os elos andam
  // (para a placa: ela puxa); no teto, cada dobra tem a sua roldana. O caminho de cada corrente: a guia, a roldana em cima dela, a do destino
  const RUN = 1.6; // (quanto a corrente da placa corre, em metros, do repouso ao fundo)
  const guide = (x: number, z: number) => {
    B.stone(0.2, 0.16, 0.2, M.chain, x, 0.08, z);
    B.stone(0.28, 0.03, 0.28, M.chain, x, 0.015, z);
    boxes.push({ min: V(x - 0.1, 0, z - 0.1), max: V(x + 0.1, 0.16, z + 0.1) });
  };
  const plateChains: { id: 'A' | 'B' | 'C'; ch: ReturnType<typeof runChain>; pts: THREE.Vector3[] }[] = [];
  {
    const a = PL('A');
    const top = V(a.x + EAR, CEIL_Y - 0.12, a.z);
    guide(a.x + EAR, a.z);
    sheave(B, M.chain, top.x, top.y, top.z, 'z', 0.12, 0.2);
    plateChains.push({ id: 'A', ch: runChain(kit, M.chain), pts: [V(a.x + EAR, 0.12, a.z), top, PULLEY.clone().setY(PULLEY.y + 0.17)] });
  }
  // os dois contrapesos da porta, pendurados na parede oeste dos dois lados dela, cada um na corrente da sua placa
  const CW = [
    { id: 'B' as const, z: ex.at + 2.3 },
    { id: 'C' as const, z: ex.at - 2.3 },
  ];
  // (cenógrafo, 13/12) cada contrapeso corre num TRILHO na parede (o rasgo escuro e as duas guias de ferro, do alto ao fim do curso: o curso se
  // lê parado) e pende de uma roldana; dessa roldana a corrente da PORTA desce em diagonal até um dos dois rasgos em cima do arco: a porta tem
  // duas correntes, uma de cada lado, e cada uma vem de um contrapeso (as duas metades). A corrente da placa chega ao garfo da roldana pelo teto.
  const CWX = X1 - 0.45;
  const SHV = 4.95; // (a roldana do contrapeso)
  const cwGeo = counterweightGeometry();
  const cwMesh = CW.map((c) => {
    const m = new THREE.Mesh(cwGeo, M.iron);
    m.position.set(CWX, 3.6, c.z);
    kit.group.add(m);
    const ch = runChain(kit, M.chain, { max: 50 });
    const p = PL(c.id);
    const ex0 = p.x + (c.id === 'C' ? EAR : -EAR);
    guide(ex0, p.z);
    const top = V(ex0, CEIL_Y - 0.12, p.z);
    sheave(B, M.chain, top.x, top.y, top.z, 'x', 0.12, 0.2);
    sheave(B, M.chain, CWX, CEIL_Y - 0.12, c.z, 'z', 0.12, 0.2);
    plateChains.push({ id: c.id, ch: runChain(kit, M.chain, { max: 150 }), pts: [V(ex0, 0.12, p.z), top, V(CWX, CEIL_Y, c.z), V(CWX, SHV + 0.22, c.z)] });
    // a roldana do contrapeso, presa na parede por um braço de ferro
    sheave(B, M.chain, CWX, SHV, c.z, 'x', 0.17, 0);
    B.stone(0.45, 0.08, 0.08, M.chain, X1 - 0.225, SHV, c.z);
    // o trilho: o rasgo escuro na parede e as duas guias
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 3.6), new THREE.MeshBasicMaterial({ color: 0x07090e }));
    slot.position.set(X1 - 0.012, 0.95 + 1.8, c.z);
    slot.rotation.y = -Math.PI / 2;
    slot.userData.noPlan = true;
    kit.group.add(slot);
    for (const sg of [-1, 1]) B.stone(0.08, 3.7, 0.06, M.chain, X1 - 0.04, 0.95 + 1.85, c.z + sg * 0.34);
    B.stone(0.14, 0.12, 0.8, M.dressed, X1 - 0.07, 0.89, c.z); // (o batente do fim do curso)
    boxes.push({ min: V(X1 - 0.14, 0.83, c.z - 0.4), max: V(X1, 4.7, c.z + 0.4) }); // (o batente e as guias, para o dado)
    // o rasgo em cima do arco da porta, do lado deste contrapeso, por onde a corrente entra na parede (com a chapa de ferro em volta)
    const zd = ex.at + Math.sign(c.z - ex.at) * 0.85;
    const DOORY = 3.75;
    B.stone(0.04, 0.32, 0.26, M.chain, X1 - 0.02, DOORY, zd);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), new THREE.MeshBasicMaterial({ color: 0x030406 }));
    hole.position.set(X1 - 0.045, DOORY, zd);
    hole.rotation.y = -Math.PI / 2;
    hole.userData.noPlan = true;
    kit.group.add(hole);
    const door = runChain(kit, M.chain, { max: 60 });
    const box: Box = { min: V(X1 - 0.7, 0, c.z - 0.25), max: V(X1, 0, c.z + 0.25) }; // (o contrapeso, para o dado: acompanha a altura dele)
    boxes.push(box);
    return { m, ch, id: c.id, box, door, doorPts: [V(X1 - 0.06, DOORY, zd), V(CWX, DOORY + 0.15, zd), V(CWX, SHV + 0.17, c.z)] };
  });
  const cwY = (down: number) => 3.6 - 2.2 * down;
  // (o contrapeso fica rente à parede, longe do caminho; o jogador não passa por trás dele)
  for (const c of CW) rects.push([X1 - 0.75, c.z - 0.3, X1, c.z + 0.3]);

  // ══ A ARTE DA SALA (cenógrafo, 13/12; DESIGN.md §193) ══
  // O LUGAR: um posto de passagem construído na ponta da fenda (a ponte levadiça era a travessia; o balcão, o lugar de olhar o caminho todo). A obra
  // ainda manda dentro (cantaria, pilastras, o arco do balcão); em cima, no leste, a rocha já desce por cima dela. Lá fora, a obra que corria pela
  // parede da fenda caiu: ficaram as mísulas e umas tábuas. O OLHO: entra, vê o arco do balcão emoldurando a fenda e o fio de luz lá no fim.
  // O ARCO do balcão (segmental, de pilar a pilar) com as impostas, e a parede que fecha o alto entre ele e o teto
  {
    const SP = 4.7;
    const RISE = 1.5;
    const xa = BAL.xa - 0.3 + 0.35;
    const xb = BAL.xb + 0.3 - 0.35;
    const cx = (xa + xb) / 2;
    const half = (xb - xa) / 2;
    const R = (half * half + RISE * RISE) / (2 * RISE);
    const cy = SP + RISE - R;
    const th = Math.asin(half / R);
    const TH = 0.55;
    const NV = 15;
    const zA = Z0 + 0.1;
    for (let k = 0; k < NV; k++) {
      const am = Math.PI / 2 + th - ((k + 0.5) / NV) * 2 * th;
      const len = (R + TH / 2) * ((2 * th) / NV) - 0.035;
      const v = stoneBox(len, TH + (k === (NV - 1) / 2 ? 0.12 : 0), 0.74, M.dressed, 0, 0, 0);
      v.position.set(cx + Math.cos(am) * (R + TH / 2), cy + Math.sin(am) * (R + TH / 2), zA);
      v.rotation.z = am - Math.PI / 2;
      B.add(v);
    }
    // o tímpano (a parede de cima, em faixas que seguem o dorso do arco)
    for (let x = xa; x < xb - 0.01; x += 0.5) {
      const xm = Math.min(xb, x + 0.5);
      const ext = (u: number) => cy + Math.sqrt(Math.max(0, (R + TH) ** 2 - (u - cx) ** 2));
      const y0 = Math.min(ext(x), ext(xm)) - 0.12;
      if (y0 < H) B.stone(xm - x, H - y0, 0.45, M.wall, (x + xm) / 2, (y0 + H) / 2, Z0 - 0.225);
    }
    for (const x of [BAL.xa - 0.3, BAL.xb + 0.3]) {
      B.stone(0.9, 0.24, 1.0, M.dressed, x, SP - 0.12, Z0 + 0.1); // a imposta
      B.stone(0.8, 0.3, 0.9, M.dressed, x, 0.15, Z0 + 0.1); // a base
      boxes.push({ min: V(x - 0.4, 0, Z0 - 0.35), max: V(x + 0.4, 0.3, Z0 + 0.55) });
      rects.push([x - 0.4, Z0 - 0.35, x + 0.4, Z0 + 0.55]);
    }
  }
  // AS PILASTRAS e a CORNIJA (o ritmo da obra), e a ROCHA que desce por cima da parede leste (o capítulo: a obra cede)
  const CORN = 4.3;
  const pil = (x: number, z: number, nx: number, nz: number) => {
    const w = 0.55;
    const d = 0.16;
    B.stone(nx ? d : w, CORN - 0.2, nx ? w : d, M.dressed, x + (nx * d) / 2, (CORN - 0.2) / 2, z + (nz * d) / 2);
    B.stone(nx ? d + 0.1 : w + 0.12, 0.28, nx ? w + 0.12 : d + 0.1, M.dressed, x + (nx * (d + 0.1)) / 2, 0.14, z + (nz * (d + 0.1)) / 2);
    const a = V(x, 0, z).add(V(nz ? -(w + 0.12) / 2 : 0, 0, nx ? -(w + 0.12) / 2 : 0));
    const b = V(x + nx * (d + 0.1), 0, z + nz * (d + 0.1)).add(V(nz ? (w + 0.12) / 2 : 0, 0, nx ? (w + 0.12) / 2 : 0));
    rects.push([Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z)]);
    boxes.push({ min: V(Math.min(a.x, b.x), 0, Math.min(a.z, b.z)), max: V(Math.max(a.x, b.x), CORN, Math.max(a.z, b.z)) });
  };
  pil(X0, -1.0, 1, 0);
  pil(X0, -8.4, 1, 0);
  pil(-3.4, Z1, 0, -1);
  pil(10.6, Z1, 0, -1);
  // a cornija: na parede leste e na norte (a oeste é das máquinas da porta)
  B.stone(0.22, 0.2, Z1 - Z0, M.dressed, X0 + 0.11, CORN, (Z0 + Z1) / 2);
  B.stone(X1 - X0, 0.2, 0.22, M.dressed, (X0 + X1) / 2, CORN, Z1 - 0.11);
  {
    const over = rockSheet({
      origin: V(X0 - 0.05, CORN + 0.1, Z1),
      u: V(0, 0, -1),
      v: V(0, 1, 0),
      lu: Z1 - Z0,
      lv: H - CORN,
      cell: 0.45,
      amp: 0.3,
      freq: 0.6,
      seed: 961,
      bulge: (s, t) => 0.12 + t * 0.3 + 0.25 * Math.sin(s * 0.8) * Math.min(1, t / 0.6),
    });
    const om = mergeInto([over], M.rock);
    om.userData.noPlan = true;
    kit.group.add(om);
  }
  // LÁ FORA, NA FENDA: as MÍSULAS da obra que corria pela parede leste (umas caídas) e as duas tábuas que ainda estão nelas; mais embaixo, na
  // oeste, outra fiada. O ritmo delas fugindo é o que dá a distância. Os PENEDOS que saem das paredes e a PEDRA ENTALADA lá no meio, contra a luz
  const misula = (x: number, y: number, z: number, nx: number) => {
    for (const [d, hh, ww, yy] of [[0.95, 0.22, 0.6, 0], [0.75, 0.2, 0.46, -0.21], [0.55, 0.18, 0.32, -0.4]] as const) B.stone(d, hh, ww, M.dressed, x + nx * (d / 2 - 0.4), y + yy, z);
  };
  for (let k = 0; k < 9; k++) {
    const z = Z0 - 3 - k * 3.4;
    if (k === 4 || k === 7) continue; // (as que caíram)
    misula(F.leste, 2.0, z, 1);
  }
  for (let k = 0; k < 7; k++) misula(F.oeste, 3.9, Z0 - 5 - k * 4.1, -1);
  {
    const planks: THREE.BufferGeometry[] = [];
    // (as tábuas da passarela que ficou: duas deitadas nas primeiras mísulas, a terceira pendurada de uma ponta só)
    planks.push(new THREE.BoxGeometry(0.5, 0.06, 3.5).translate(F.leste + 0.32, 2.14, Z0 - 4.7));
    planks.push(new THREE.BoxGeometry(0.42, 0.06, 3.4).rotateZ(0.05).translate(F.leste + 0.36, 2.15, Z0 - 8.1));
    planks.push(new THREE.BoxGeometry(0.45, 0.06, 3.4).translate(0, 0, -1.7).rotateX(-0.95).rotateY(0.12).translate(F.leste + 0.34, 2.14, Z0 - 9.8));
    const pm = new THREE.Mesh(mergeGeometries(planks)!, M.wood);
    pm.userData.noPlan = true;
    kit.group.add(pm);
  }
  {
    const crags: THREE.BufferGeometry[] = [];
    const cr: [number, number, number, number, number, number][] = [
      // x, y, z, w (para dentro da fenda), h, d
      [F.leste, -5.5, Z0 - 7, 1.4, 6, 3],
      [F.oeste, -1, Z0 - 13, 1.8, 7, 3.5],
      [F.leste, 3.5, Z0 - 19, 1.4, 5, 3],
      [F.oeste, -2, Z0 - 25, 2.2, 8, 4],
      [F.leste, 1, Z0 - 29, 2, 7, 4],
    ];
    cr.forEach(([x, y, z, w, h, d], i) => crags.push(rockMass({ x: x + Math.sign(F.oeste + F.leste - 2 * x) * (w / 2 - 0.3), y, z, w: w + 0.6, h, d, seed: 970 + i, amp: 0.25, cell: 0.5 })));
    // a pedra entalada de parede a parede (abaixo da linha do olho: o fio de luz passa por cima)
    crags.push(rockMass({ x: (F.leste + F.oeste) / 2, y: -2.5, z: Z0 - 21, w: F.oeste - F.leste + 0.8, h: 2.6, d: 2.8, seed: 979, amp: 0.3, cell: 0.5, round: 0.45 }));
    boxes.push({ min: V(F.leste, -3.8, Z0 - 22.4), max: V(F.oeste, -1.2, Z0 - 19.6) });
    // o entulho no fundo
    for (let k = 0; k < 9; k++) {
      const r = (n: number) => {
        const v = Math.sin((k + 1) * n * 12.9898) * 43758.5;
        return v - Math.floor(v);
      };
      const sz = 0.8 + r(3) * 1.6;
      crags.push(rockMass({ x: F.leste + 1 + r(1) * (F.oeste - F.leste - 2), y: F.fundo + sz * 0.3, z: Z0 - 2 - r(2) * 30, w: sz * 1.3, h: sz * 0.8, d: sz, seed: 990 + k, amp: 0.12 }));
    }
    const cm = mergeInto(crags, M.rock);
    cm.userData.noPlan = true;
    kit.group.add(cm);
  }
  // O FUNDO DA VISTA: o frio que sobe do poço lá no fim e ilumina a rocha de longe (um brilho atrás de tudo, sem névoa: é contra ele que as
  // mísulas, os penedos e a pedra entalada se recortam), e a bruma que sobe do fundo, em duas camadas que andam devagar (o vento vem de baixo)
  const mist: THREE.Texture[] = [];
  {
    const far = new THREE.Mesh(
      new THREE.PlaneGeometry(F.oeste - F.leste + 1, 22),
      new THREE.MeshBasicMaterial({ map: farGlowTexture(), color: 0x3c4960, fog: false, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    far.position.set((F.leste + F.oeste) / 2, 0.5, F.fim + 0.4);
    far.userData.noPlan = true;
    kit.group.add(far);
    for (const [z, op, sd] of [[Z0 - 8, 0.2, 1], [Z0 - 17, 0.26, 2]] as const) {
      const t = mistTexture(sd);
      mist.push(t);
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(F.oeste - F.leste, F.teto - F.fundo),
        new THREE.MeshBasicMaterial({ map: t, alphaMap: mistEdge(), color: 0x53627c, fog: false, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      card.position.set((F.leste + F.oeste) / 2, (F.teto + F.fundo) / 2, z);
      card.renderOrder = 3;
      card.userData.noPlan = true;
      kit.group.add(card);
    }
    // (sem poeira no ar da fenda: emoldurada pelo arco, ela lia como céu estrelado, e aqui não há céu)
  }
  // O DESGASTE: o caminho gasto (da entrada à placa da ponte, ao balcão; da ponte à porta), a fuligem das tochas, o úmido nas beiras da boca
  kit.wear([[SALA.caixa.entrada, Z1], [1.0, -3], [0.6, -5.5], [-0.4, -8.5], [-0.6, Z0 + 0.6]], 1.2);
  kit.wear([[F.xb + 0.3, (PZ0 + PZ1) / 2], [X1 - 1.4, ex.at]], 1.1);
  kit.wear([[X1 - 2.4, ex.at - 0.6], [PL('C').x, PL('C').z + 0.8]], 0.9);
  for (const [x, z, nx, nz] of [[X0 + 0.05, -4.0, 1, 0], [-6.5, Z1 - 0.05, 0, -1], [X1 - 0.05, -1.2, -1, 0], [11.0, Z0 + 0.25, 0, 1], [-6.0, Z0 + 0.25, 0, 1]] as const) kit.soot(x, 2.65, z, nx, nz, 0.7, 1.5);
  for (const z of [Z1 - 0.5, -9.5]) {
    kit.damp(F.xa - 0.01, -0.5, z, -1, 0, 1.4);
    kit.damp(F.xb + 0.01, -0.5, z, 1, 0, 1.4);
  }
  kit.contact(BAL.xa - 0.3, Z0 + 0.4, 1.2, 1.0);
  kit.contact(BAL.xb + 0.3, Z0 + 0.4, 1.2, 1.0);

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 2.3, -4.0, 1, 0, 0.3);
  kit.torch(-6.5, 2.3, Z1 - 0.05, 0, -1, 1.2);
  kit.torch(X1 - 0.05, 2.3, -1.2, -1, 0, 2.1);
  kit.torch(11.0, 2.3, Z0 + 0.25, 0, 1, 0.8);
  kit.torch(-6.0, 2.3, Z0 + 0.25, 0, 1, 1.7);
  // (luz baixa e morna sobre as placas e o pé das correntes: o que se mexe tem de se ler de longe; o `cenografo` acerta)
  for (const p of SALA.placas) kit.light(p.x, 2.6, p.z, 0xd89a5c, 7);

  // (22/12, docs/props_salas.md) quem esperou a ponte descer: as cargas, a carroça, o abrigo; do outro lado, as sandálias. Longe das placas e da borda
  propsVertigem(kit, { X0, X1, Z0, Z1 });

  B.flush(kit);
  kit.bake();

  // ══ O CHÃO, O DADO E A QUEDA ══
  const inBoca = (x: number, z: number) => x > F.xa && x < F.xb && z < Z1 && z > Z0;
  const onDeck = (z: number) => z > PZ0 && z < PZ1;
  const bridgeDown = () => bridgeK > 0.97;
  const groundY = (x: number, z: number) => {
    if (inBoca(x, z)) return bridgeDown() && onDeck(z) ? 0 : F.fundo;
    if (z <= Z0) return F.fundo;
    return 0;
  };
  const dieFloor = (x: number, z: number) => {
    if (inBoca(x, z)) return bridgeDown() && onDeck(z) ? 0 : F.fundo;
    if (z <= Z0 - BAL.esp / 2 && x > F.leste && x < F.oeste) return F.fundo;
    return 0;
  };

  const setBridge = (k: number) => {
    bridgeK = k;
    bridge.rotation.z = -(1 - k) * (Math.PI / 2);
    bridgeBox.max.y = k < 0.5 ? PLEN : 0;
    for (const b of railBoxes) b.max.y = k > 0.97 ? 0.12 : 0;
    {
      const tip = tipLocal(k);
      const from = PULLEY.clone().setX(PULLEY.x + 0.17);
      bridgeChain.set([from, tip], from.distanceTo(tip));
    }
  };
  const setDoor = (k: number) => {
    doorK = k;
    door.setOpen(k);
  };
  // (sonoplasta, §200) de onde vêm a ponte e a laje da porta, e para que lado cada uma andava no quadro anterior
  const BPOS = V(F.xb, 0.5, (PZ0 + PZ1) / 2);
  const DPOS = V(ex.side === 'L' ? X0 : X1, 1.6, ex.at);
  let bDir = 0;
  let dDir = 0;
  const setCw = () => {
    for (const c of cwMesh) {
      const k = plates[c.id].k;
      c.m.position.y = cwY(solved ? 1 : k);
      c.box.min.y = c.m.position.y - 0.35;
      c.box.max.y = c.m.position.y + 0.35;
      // (a corrente do contrapeso presa nele: os elos descem junto; a da porta corre o mesmo tanto, para o lado dele)
      const cwTop = V(CWX, c.m.position.y + 0.47, c.m.position.z);
      const pts = [V(CWX, SHV - 0.17, c.m.position.z), cwTop];
      c.ch.set(pts, pts[0].distanceTo(cwTop));
      c.door.set(c.doorPts, 3.6 - c.m.position.y);
    }
    for (const pc of plateChains) pc.ch.set(pc.pts, -RUN * (pc.id === 'A' ? Math.max(plates.A.k, bridgeK) : solved ? 1 : plates[pc.id].k));
  };
  setBridge(0);
  setDoor(0);
  setCw();

  const poeInicio = () => {
    for (const p of Object.values(plates)) p.reset();
    solved = false;
    falling = false;
    setBridge(0);
    setDoor(0);
    setCw();
  };

  // (testes no navegador: o estado da sala)
  const estado = () => ({ ponte: +bridgeK.toFixed(2), porta: +doorK.toFixed(2), A: plates.A.down, B: plates.B.down, C: plates.C.down, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__vertigem = estado;

  return {
    chapter: 3,
    eco: true,
    ecoTut: true, // (§219) o tutorial guiado do Eco: os passos na tela até o 1º eco (frame.ts)
    name: 'Vertigem',
    subtitle: T('O vento vem de baixo.', 'The wind comes from below.', 'El viento viene de abajo.'), // (narrador, 13/12: o clima da borda; nada do que fazer)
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
    fog: { color: '#0e131d', near: 10, far: 38 }, // (cenógrafo: o longe da fenda vira o azul do vazio, não o preto)
    ambient: { color: 0x7e8eb4, intensity: 1.74 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.9, raros: RAROS_VERTIGEM, wind: (x, z) => Math.max(0, Math.min(1, 1 - (z - Z0) / 7)) * 0.6 + (inBoca(x, z) ? 0.25 : 0) },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.85)];
      r.push([X0 - 2, Z0, X0, Z1 + 0.5]);
      r.push([X0 - 1, Z0 - 2, BAL.xa, Z0], [BAL.xb, Z0 - 2, X1 + 1, Z0]);
      // a ponte de pé, na beira oeste
      if (bridgeK < 0.5) r.push([F.xb - 0.1, PZ0 - 0.05, F.xb + 0.25, PZ1 + 0.05, 2.7]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const top = p.z < Z0 ? F.teto : H;
      if (p.y > top - R) {
        p.y = top - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      const bounce = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.z < Z0 - 0.05) {
        // na fenda: entre as duas paredes de rocha, até o fundo da vista
        if (p.x < F.leste + R) bounce('x', F.leste + R, 1);
        else if (p.x > F.oeste - R) bounce('x', F.oeste - R, -1);
        if (p.z < F.fim + 1 + R) bounce('z', F.fim + 1 + R, 1);
        // (abaixo do chão da sala, a fenda não volta para dentro dela: a parede sul segue embaixo do balcão)
        if (p.y < -0.05 && p.z > Z0 - R) bounce('z', Z0 - R, -1);
        return;
      }
      if (p.y < -0.05) {
        // dentro da boca (abaixo do chão): entre as paredes dela
        if (p.x < F.xa + R) bounce('x', F.xa + R, 1);
        else if (p.x > F.xb - R) bounce('x', F.xb - R, -1);
        if (p.z > Z1 - R) bounce('z', Z1 - R, -1);
        return;
      }
      if (p.x < X0 + R) bounce('x', X0 + R, 1);
      else if (p.x > X1 - R) bounce('x', X1 - R, -1);
      if (p.z > Z1 - R) bounce('z', Z1 - R, -1);
      // a parede sul fora do balcão
      if (p.z < Z0 + R && (p.x < BAL.xa || p.x > BAL.xb)) bounce('z', Z0 + R, 1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => dieFloor(x, z),
    holdsDie: () => Object.values(plates).some((p) => p.holds()),
    update(dt, t) {
      kit.tick(dt, t);
      // (a bruma da fenda sobe devagar, cada camada no seu passo)
      mist.forEach((m, i) => {
        m.offset.set(Math.sin(t * 0.05 + i) * 0.04, -t * (0.008 + i * 0.005));
      });
      for (const p of Object.values(plates)) p.update(dt);
      // a ponte: desce em ~1,3 s enquanto A está afundada (e fica deitada depois de a sala resolvida)
      const bt = plates.A.down || solved ? 1 : 0;
      const bk0 = bridgeK;
      const dk0 = doorK;
      if (bt !== bridgeK) setBridge(bt > bridgeK ? Math.min(1, bridgeK + dt / 1.3) : Math.max(0, bridgeK - dt / 1.1));
      // a porta: meia por placa (B e C), ~1,5 s de curso inteiro
      const dtg = solved ? 1 : (plates.B.down ? 0.5 : 0) + (plates.C.down ? 0.5 : 0);
      if (Math.abs(dtg - doorK) > 1e-3) setDoor(dtg > doorK ? Math.min(dtg, doorK + dt / 1.5) : Math.max(dtg, doorK - dt / 1.2));
      // (sonoplasta, §200) o som da ponte e da laje: ao arrancar (a corrente, o arrasto) e ao parar (a madeira na pedra, o batente)
      if (ctx.here()) {
        const bd = Math.sign(bridgeK - bk0);
        if (bd && bd !== bDir) ctx.sfx('drawbridge', bd > 0 ? 'desce' : 'sobe', BPOS);
        if (bd && (bridgeK >= 1 || bridgeK <= 0)) ctx.sfx('drawbridge', bridgeK >= 1 ? 'deita' : 'ergue', BPOS);
        bDir = bd && bridgeK > 0 && bridgeK < 1 ? bd : 0;
        const dd = Math.sign(doorK - dk0);
        if (dd && dd !== dDir) ctx.sfx('slab', dd > 0 ? (dtg - dk0 > 0.6 ? 'sobe' : 'meia') : 'desce', DPOS);
        if (dd && Math.abs(doorK - dtg) <= 1e-3) ctx.sfx('slab', 'para', DPOS);
        dDir = dd && Math.abs(doorK - dtg) > 1e-3 ? dd : 0;
      }
      setCw();
      if (ctx.here()) {
        const p = ctx.player.pos;
        // a queda na boca (o escuro e a volta à entrada; a sala fica como está, o dado volta à mão)
        if (!falling && ctx.feetY() < -1.0) {
          falling = true;
          ctx.blackout(1.8, () => {
            ctx.toEntrance();
            falling = false;
          });
        }
        // O PENSAMENTO DO BALCÃO (narrador, 13/12): a 1ª vez rente ao parapeito, de frente para a fenda e o fio de luz do poço lá no fim. Rima com o
        // da abertura, embaixo do furo («Luz, lá em cima. Alto demais.»): a mesma luz, agora longe. Não diz nada do que fazer
        if (!olhou && !falling && p.z < Z0 + 1.6 && p.x > BAL.xa && p.x < BAL.xb) {
          olhou = true;
          ctx.say([{ who: 'thought', text: T('Luz, lá no fim. Longe demais.', 'Light, at the far end. Too far.', 'Luz, allá al fondo. Demasiado lejos.') }], { block: false });
        }
        // (§219) O 1º ECO DO JOGO nasceu aqui: o tutorial guiado acaba (o marco fica no salvamento; o aviso não volta) e o jogador pensa
        if (ctx.eco.here && ctx.milestone('ecoTut')) ctx.say([{ who: 'thought', text: T('Ficou uma cópia.', 'A copy stayed behind.', 'Se quedó una copia.') }], { block: false });
        // passou pela porta (no corredor dela): a sala está resolvida; a porta e a ponte ficam (a volta pelo capítulo)
        if (!solved && doorK > 0.85 && p.x > X1 + 0.3 && Math.abs(p.z - ex.at) < 1.2) {
          solved = true;
          ctx.sfx('door');
        }
      }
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
      setBridge(1);
      setDoor(1);
      setCw();
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// (cenógrafo, 13/12) o brilho do fundo da fenda: frio, mais forte embaixo do meio (onde o poço abre), sumindo para os lados e para cima; pontilhado
// à mão em vez de degradê (a paleta não tem degradê: o pontilhado é que faz a passagem)
let farTex: THREE.Texture | null = null;
function farGlowTexture() {
  if (farTex) return farTex;
  const W = 40;
  const Hh = 80;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const u = (x - W * 0.42) / (W * 0.5);
      const v = (y - Hh * 0.62) / (Hh * 0.55);
      const k = Math.max(0, 1 - Math.sqrt(u * u * 1.4 + v * v)) ** 1.6;
      const lv = Math.min(3, Math.floor(k * 4 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5 + 0.5));
      if (lv <= 0) continue;
      const a = [0, 0.3, 0.6, 1][lv];
      g.fillStyle = `rgba(255,255,255,${a})`;
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  farTex = t;
  return t;
}
// a bruma: manchas largas e ralas, mais densas embaixo (o fundo), que se repetem na vertical (a textura anda para cima)
function mistTexture(seed: number) {
  const S = 64;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  let s = 3301 + seed * 17;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i < 26; i++) {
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
  t.repeat.set(1.5, 3);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}
// (a bruma some nas beiras e em cima: a camada não pode mostrar a borda reta contra a rocha de trás; mais densa embaixo, de onde ela sobe)
let edgeTex: THREE.Texture | null = null;
function mistEdge() {
  if (edgeTex) return edgeTex;
  const W = 32;
  const Hh = 64;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const u = Math.min(x, W - 1 - x) / (W * 0.3);
      const v = 1 - y / Hh; // (1 embaixo)
      const k = Math.min(1, u) * Math.min(1, v * 1.6) * (0.35 + 0.65 * v);
      const c8 = Math.round(255 * Math.max(0, Math.min(1, k)));
      g.fillStyle = `rgb(${c8},${c8},${c8})`;
      g.fillRect(x, Hh - 1 - y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.LinearFilter;
  edgeTex = t;
  return t;
}
