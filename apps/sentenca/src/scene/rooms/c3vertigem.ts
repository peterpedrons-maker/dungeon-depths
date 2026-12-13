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
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { mergeInto, rockSheet } from '../rocha';
import { planDoors } from '../plan';
import { c3Mats, fixedChain, stretchChain } from './c3kit';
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
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.wall);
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

  // ══ A PONTE LEVADIÇA (presa na beira oeste; erguida, fica de pé na beira) ══
  const bridge = new THREE.Group();
  bridge.position.set(F.xb, 0, (PZ0 + PZ1) / 2);
  kit.group.add(bridge);
  {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(PLEN + 0.1, 0.16, PZ1 - PZ0), M.wood);
    deck.position.set(-(PLEN + 0.1) / 2, -0.08, 0);
    bridge.add(deck);
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(PLEN + 0.1, 0.1, 0.1), M.iron);
      rail.position.set(-(PLEN + 0.1) / 2, 0.01, s * ((PZ1 - PZ0) / 2 - 0.08));
      bridge.add(rail);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 4, 8), M.iron);
    ring.position.set(-PLEN, 0.06, 0);
    bridge.add(ring);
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
  const PULLEY = V(F.xa - 0.6, CEIL_Y, (PZ0 + PZ1) / 2);
  B.stone(0.3, 0.2, 0.3, M.iron, PULLEY.x, CEIL_Y + 0.05, PULLEY.z);
  const bridgeChain = stretchChain(kit, M.iron);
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
  const plates = Object.fromEntries(
    SALA.placas.map((p) => [p.id, makePlate(kit, ctx, { x: p.x, z: p.z, batch: B })]),
  ) as Record<'A' | 'B' | 'C', ReturnType<typeof makePlate>>;
  for (const p of Object.values(plates)) boxes.push(...p.boxes);
  // AS CORRENTES (o que se lê: cada placa tem uma corrente que sobe da orelha dela até o teto e corre até o que ela move)
  const EAR = 0.78; // a orelha fica na beira da placa, do lado de quem a corrente vai
  {
    const a = PL('A');
    fixedChain(kit, M.iron, [V(a.x + EAR, 0.1, a.z), V(a.x + EAR, CEIL_Y, a.z), PULLEY]);
  }
  // os dois contrapesos da porta, pendurados na parede oeste dos dois lados dela, cada um na corrente da sua placa
  const CW = [
    { id: 'B' as const, z: ex.at + 2.3 },
    { id: 'C' as const, z: ex.at - 2.3 },
  ];
  const cwMesh = CW.map((c) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), M.iron);
    m.position.set(X1 - 0.45, 3.6, c.z);
    kit.group.add(m);
    const ch = stretchChain(kit, M.iron);
    const p = PL(c.id);
    fixedChain(kit, M.iron, [V(p.x + (c.id === 'C' ? EAR : -EAR), 0.1, p.z), V(p.x + (c.id === 'C' ? EAR : -EAR), CEIL_Y, p.z), V(X1 - 0.45, CEIL_Y, c.z)]);
    B.stone(0.3, 0.2, 0.3, M.iron, X1 - 0.45, CEIL_Y + 0.05, c.z);
    const box: Box = { min: V(X1 - 0.7, 0, c.z - 0.25), max: V(X1, 0, c.z + 0.25) }; // (o contrapeso, para o dado: acompanha a altura dele)
    boxes.push(box);
    return { m, ch, id: c.id, box };
  });
  const cwY = (down: number) => 3.6 - 2.2 * down;
  // (o contrapeso fica rente à parede, longe do caminho; o jogador não passa por trás dele)
  for (const c of CW) rects.push([X1 - 0.75, c.z - 0.3, X1, c.z + 0.3]);

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 2.3, -4.0, 1, 0, 0.3);
  kit.torch(-6.5, 2.3, Z1 - 0.05, 0, -1, 1.2);
  kit.torch(X1 - 0.05, 2.3, -1.2, -1, 0, 2.1);
  kit.torch(11.0, 2.3, Z0 + 0.25, 0, 1, 0.8);
  kit.torch(-6.0, 2.3, Z0 + 0.25, 0, 1, 1.7);
  // (luz baixa e morna sobre as placas e o pé das correntes: o que se mexe tem de se ler de longe; o `cenografo` acerta)
  for (const p of SALA.placas) kit.light(p.x, 2.6, p.z, 0xd89a5c, 7);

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
    bridgeChain.set(PULLEY, tipLocal(k));
  };
  const setDoor = (k: number) => {
    doorK = k;
    door.setOpen(k);
  };
  const setCw = () => {
    for (const c of cwMesh) {
      const k = plates[c.id].k;
      c.m.position.y = cwY(solved ? 1 : k);
      c.box.min.y = c.m.position.y - 0.35;
      c.box.max.y = c.m.position.y + 0.35;
      c.ch.set(V(X1 - 0.45, c.m.position.y + 0.35, c.m.position.z), V(X1 - 0.45, CEIL_Y, c.m.position.z));
    }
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
    name: 'Vertigem',
    subtitle: T('A borda.', 'The edge.', 'El borde.'),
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
    fog: { color: '#05070c', near: 10, far: 38 },
    ambient: { color: 0x44587e, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.9, wind: (x, z) => Math.max(0, Math.min(1, 1 - (z - Z0) / 7)) * 0.6 + (inBoca(x, z) ? 0.25 : 0) },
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
      for (const p of Object.values(plates)) p.update(dt);
      // a ponte: desce em ~1,3 s enquanto A está afundada (e fica deitada depois de a sala resolvida)
      const bt = plates.A.down || solved ? 1 : 0;
      if (bt !== bridgeK) setBridge(bt > bridgeK ? Math.min(1, bridgeK + dt / 1.3) : Math.max(0, bridgeK - dt / 1.1));
      // a porta: meia por placa (B e C), ~1,5 s de curso inteiro
      const dtg = solved ? 1 : (plates.B.down ? 0.5 : 0) + (plates.C.down ? 0.5 : 0);
      if (Math.abs(dtg - doorK) > 1e-3) setDoor(dtg > doorK ? Math.min(dtg, doorK + dt / 1.5) : Math.max(dtg, doorK - dt / 1.2));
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
