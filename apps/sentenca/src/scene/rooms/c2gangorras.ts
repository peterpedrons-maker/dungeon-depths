// CAPÍTULO 2 · SALA 6 · AS GANGORRAS (docs/cap2/puzzles.md, ficha s6, 3ª rodada; nível 5; `tools/verify_c2_gangorras.mjs`; DESIGN.md §131).
// Fogo + Peso: o chão do Fio de Fogo de novo, mas cinco trechos são GANGORRAS (calhas de pedra num eixo, `pesoGangorra.ts`): o óleo corre para
// a ponta mais baixa e o fogo desce com ele; o dado de Peso numa ponta a faz descer. As IGUAL (IGUAL talhado nas bochechas do eixo) ficam como
// estão; a que PENDE (uma pedra pequena presa numa ponta) volta quando o dado sai. E o fogo precisa do dado na mão.
// A porta: «ACENDER UM» (uma ignição; o soquete conta) e FAZER grande sobre o arco, com a CÓPIA (a casa lisa) ao lado: quando o fogo para, a
// Casa lê os pontos (braseiros acesos) e as linhas (canaletas e calhas por onde o fogo correu).
// Cada calha tem uma carga de óleo: quando um braseiro pega, o fogo desce pelas calhas assentadas que descem DELE; a poça das que descem PARA
// ele queima ali (o fogo não sobe) e a calha fica gasta. Uma calha que acabou de virar só carrega fogo depois que o óleo escorre (`vira` + `oleo`).
// Certo: a cópia fica de ouro, FAZER e «ACENDER UM» acendem e a porta abre. Errado: a Casa recusa (L2/L3, DESIGN.md §159: a cópia fica vazia até
// ela aceitar, não acompanha nem pisca), e no escuro tudo volta (os braseiros apagam, as calhas voltam ao começo com óleo novo, o dado à mão).
// Solução (o verificador prova): virar a 0–4 (o dado na ponta do 0), a 2–4 (na ponta do 2) e a 5–8 (na ponta do 8), recolhendo cada vez; a
// 1–2 fica; acender o 8: o fogo desce pela que pende até o centro e o centro o manda ao 0 e ao 2.
// A ARTE (cenógrafo, DESIGN.md §131.1). O LUGAR: a casa do óleo, onde a Casa reparte o óleo dos seus fogos pelo peso. O chão do Fio de Fogo
// virou uma laje de pedra SECA e clara no meio do chão molhado (perto do fogo a pedra seca, peso.ts), e nela a rede: as canaletas talhadas e as
// cinco calhas (escuras, de borda clara, com o óleo na ponta baixa: pesoGangorra.ts). No teto, a VERGA do capítulo: vigas retas de pedra nas
// mísulas, e entre elas, em cima da grade, as nervuras que desenham as nove casas (a mesma grade, de cabeça para baixo, como na Lousa de Pedra),
// com a fuligem velha em cima de cada braseiro. O teto subiu para 5 m só na imagem: o dado continua batendo no de sempre (`REDE.sala.TETO`).
// O CAMINHO DO OLHO: da entrada, a escada do mirante; de cima do parapeito, a laje clara com as calhas; no fundo, FAZER sobre o arco.
// O mirante na frente da grade é a sacada do Fio em pequeno, para ler a rede de cima.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, corbel, perMeter, pesoMats, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeBrazier, type Brazier } from '../brazier';
import { edgeKey, FireGrid, makeFloorChannel, makeLivePanel, type GridEdge } from '../firegrid';
import { makeGangorra, type Gangorra } from '../pesoGangorra';
import { shotGate, stairs, stairsX } from './shell';
import { traces } from './dress';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A REDE e a geometria (tools/verify_c2_gangorras.mjs LÊ este bloco: JSON puro entre `const REDE =` e `// fim da REDE`) ──
// casas 0..8 linha a linha; a linha 0 é a do FUNDO (a da porta), a coluna 0 a da esquerda de quem olha para lá. `baixa` = a ponta que começa
// baixa (o fogo desce PARA ela); na que pende, a da pedra. Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z).
// prettier-ignore
const REDE = {"sala":{"RX":6,"Z1":2,"Z0":-20,"TETO":4.4},"passo":2.8,"zc":-12.6,"fixas":[[3,0],[6,3],[6,7],[7,4],[1,0]],"gang":[{"e":[0,4],"t":"IGUAL","baixa":4},{"e":[2,4],"t":"IGUAL","baixa":4},{"e":[4,8],"t":"PENDE","baixa":4},{"e":[1,2],"t":"IGUAL","baixa":2},{"e":[5,8],"t":"IGUAL","baixa":5}],"calha":{"folga":0.62,"largura":0.46,"eixo":0.34,"ponta":0.12,"morto":0.25},"mirante":{"x":2.2,"z0":-7.0,"z1":-4.6,"y":1.2,"escada":2.4,"lado":2.0,"parapeito":0.8},"parede":{"modelo":[0,3.35,0.95],"copia":[-2.3,3.35,0.8],"frase":[-2.55,2.3,0.3],"soquete":[-1.65,2.3]},"alvo":"fazer","n":1,"corre":0.8,"vira":0.5,"oleo":0.9}; // fim da REDE
const SOLUCAO = { baixa: [0, 2, 4, 2, 8], fogo: 8 }; // (a ponta baixa de cada gangorra e a ignição; só para o `skip` e os testes)
const RV = 5.0; // (a arte) o teto que se vê: as vigas ficam entre o teto do dado (REDE.sala.TETO) e ele
const GRIP = 1.2; // m/s: abaixo disto, o dado em cima de uma calha para (a pedra áspera; ver `clampDie`)

export function buildC2Gangorras(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(760);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { RX, Z1, Z0, TETO: RH } = REDE.sala;
  const MI = REDE.mirante;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('As Gangorras'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('As Gangorras: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const P = REDE.passo;
  const cell = (i: number): [number, number] => [((i % 3) - 1) * P, REDE.zc + (Math.floor(i / 3) - 1) * P];

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(-RX, RX, Z0, Z1, 0, M.floor, 2 * ST));
  // (a arte) o teto que se VÊ sobe para RV: as vigas ficam entre RH e RV, acima de onde o dado chega (ele bate no teto invisível de sempre, RH)
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RV, [], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RV);
  wallBox(RX, Z0, RX + TW, Z1, RV);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  for (const zc of [Z1 + TW / 2, Z0 - TW / 2]) B.stone(2 * (RX + TW), RV - RH, TW, M.wall, 0, (RH + RV) / 2, zc); // (o pano de parede acima das duas portas, até o teto novo)

  // ══ O MIRANTE (a sacada do Fio em pequeno): sobe-se de frente, desce-se pelos lados; o parapeito dá para a grade ══
  const frontY = (z: number) => (MI.y * (MI.z1 + MI.escada - z)) / MI.escada;
  const sideY = (x: number) => (MI.y * (MI.x + MI.lado - Math.abs(x))) / MI.lado;
  const levelY = (x: number, z: number) => {
    if (Math.abs(x) <= MI.x && z >= MI.z0 && z <= MI.z1) return MI.y;
    if (Math.abs(x) <= MI.x && z > MI.z1 && z < MI.z1 + MI.escada) return frontY(z);
    if (z >= MI.z0 && z <= MI.z1 && Math.abs(x) > MI.x && Math.abs(x) < MI.x + MI.lado) return sideY(x);
    return 0;
  };
  {
    B.stone(2 * MI.x, MI.y, MI.z1 - MI.z0, M.dressed, 0, MI.y / 2, (MI.z0 + MI.z1) / 2);
    boxes.push({ min: V(-MI.x, 0, MI.z0), max: V(MI.x, MI.y, MI.z1) });
    rects.push([-MI.x, MI.z0, MI.x, MI.z1, MI.y]);
    // (os 48 degraus das três escadas vão para o lote da sala: um desenho por material; continuam superfície, a mira e o giz pousam neles)
    const n0 = kit.group.children.length;
    boxes.push(...stairs(kit, { x0: -MI.x, x1: MI.x, zLow: MI.z1 + MI.escada, zHigh: MI.z1, yHigh: MI.y, n: 8 }));
    for (const sx of [-1, 1]) boxes.push(...stairsX(kit, { z0: MI.z0, z1: MI.z1, xLow: sx * (MI.x + MI.lado), xHigh: sx * MI.x, yHigh: MI.y, n: 8 }));
    for (const o of kit.group.children.slice(n0)) {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) continue;
      kit.group.remove(m);
      const si = kit.surfaces.indexOf(m);
      if (si >= 0) kit.surfaces.splice(si, 1);
      B.add(m);
    }
    // o parapeito da frente (para a grade), com capa de pedra lavrada
    const pz = MI.z0 + 0.11;
    B.stone(2 * MI.x, MI.parapeito, 0.22, M.wall, 0, MI.y + MI.parapeito / 2, pz);
    B.stone(2 * MI.x + 0.08, 0.08, 0.32, M.dressed, 0, MI.y + MI.parapeito + 0.04, pz);
    boxes.push({ min: V(-MI.x, MI.y, MI.z0), max: V(MI.x, MI.y + MI.parapeito, MI.z0 + 0.27) });
    boxes.push({ min: V(-MI.x - 0.04, MI.y + MI.parapeito, pz - 0.16), max: V(MI.x + 0.04, MI.y + MI.parapeito + 0.08, pz + 0.16) }); // (a capa sobra 4 a 5 cm: §124)
    rects.push([-MI.x, MI.z0, MI.x, MI.z0 + 0.22, MI.y + MI.parapeito + 0.1]);
    // as bordas de fora das escadas: em pedaços que acompanham a subida (do chão não se entra pelo lado onde já é alto)
    for (let k = 0; k < 8; k++) {
      const za = MI.z1 + (MI.escada * k) / 8;
      const zb = MI.z1 + (MI.escada * (k + 1)) / 8;
      for (const sx of [-1, 1]) rects.push([sx < 0 ? -MI.x - 0.1 : MI.x, za, sx < 0 ? -MI.x : MI.x + 0.1, zb, frontY(za)]);
      const xa = MI.x + (MI.lado * k) / 8;
      const xb = MI.x + (MI.lado * (k + 1)) / 8;
      for (const sx of [-1, 1]) {
        const x0 = sx < 0 ? -xb : xa;
        const x1 = sx < 0 ? -xa : xb;
        rects.push([x0, MI.z0 - 0.1, x1, MI.z0, sideY(xa)], [x0, MI.z1, x1, MI.z1 + 0.1, sideY(xa)]);
      }
    }
  }

  // ══ A LAJE SECA (o chão do Fio): a pedra clara e seca da grade, no meio do chão molhado, com a guia de pedra lavrada em volta ══
  // (perto do fogo a pedra SECA; e as canaletas e as calhas escuras, que se perdiam no chão molhado, leem contra ela: é ela que mostra a rede)
  {
    const g0 = REDE.zc - 1.5 * P - 0.1;
    const g1 = REDE.zc + 1.5 * P + 0.1;
    const gx = 1.5 * P + 0.1;
    const dryM = new THREE.MeshLambertMaterial({ map: M.floorT.map, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    dryM.color.setScalar(1.6);
    kit.add(floorPlane(-gx, gx, g0, g1, 0.002, dryM, 2 * ST));
    const kerbM = new THREE.MeshLambertMaterial({ color: 0x6e6a64, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const KW = 0.2;
    for (const [x0, x1, z0, z1] of [[-gx - KW, gx + KW, g0 - KW, g0], [-gx - KW, gx + KW, g1, g1 + KW], [-gx - KW, -gx, g0, g1], [gx, gx + KW, g0, g1]]) {
      const k = floorPlane(x0, x1, z0, z1, 0.003, kerbM, 1);
      k.userData.merge = true;
      kit.add(k);
    }
  }

  // ══ OS NOVE BRASEIROS E AS CANALETAS FIXAS ══
  const braz: Brazier[] = [];
  for (let i = 0; i < 9; i++) {
    const [x, z] = cell(i);
    const b = makeBrazier(kit, ctx, x, z, false);
    braz.push(b);
    boxes.push(...b.boxes);
  }
  const edges: GridEdge[] = REDE.fixas.map(([a, b]) => ({ a, b, vis: makeFloorChannel(kit, ...cell(a), ...cell(b), 0.55) }));

  // ══ AS CINCO GANGORRAS ══
  const C = REDE.calha;
  const BG = new Batch(); // (a estrutura parada das cinco: um desenho por material)
  const gangs: Gangorra[] = REDE.gang.map((s, k) =>
    makeGangorra(kit, ctx, M, { a: cell(s.e[0]), b: cell(s.e[1]), ia: s.e[0], ib: s.e[1], tipo: s.t as 'IGUAL' | 'PENDE', baixa: s.baixa, ...C, vira: REDE.vira, oleo: REDE.oleo, seed: 610 + k * 2, statics: BG }),
  );
  // (o pé, as bochechas, o eixo e os batentes ficam dentro dos `rects` de cada calha e embaixo do chão do dado dela, `top`: fora da colisão,
  // como eram antes no grupo da gangorra, §124)
  for (const m of BG.flush(kit, false)) m.userData.noCollide = true;
  edges.push(...gangs.map((gg) => gg.edge));
  const touches = (gg: Gangorra, i: number) => gg.o.ia === i || gg.o.ib === i;
  // quando um braseiro pega: as calhas encostadas nele que não vão levar o fogo (descem PARA ele, ou não estão assentadas) se gastam ali
  const onLit = (i: number) => {
    for (const gg of gangs) {
      if (!touches(gg, i)) continue;
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      if (gg.low() !== null && gg.edge.a === i) continue; // (esta leva o fogo: a FireGrid começa a corrida)
      grid.cut.add(key);
      gg.spend(i);
    }
  };
  const grid: FireGrid = new FireGrid(
    braz.map((b, i) => ({
      set: (on: boolean, q: boolean) => {
        b.light(on, q);
        if (on) onLit(i);
      },
      update: (_dt: number, t: number) => b.update(t),
    })),
    edges,
    REDE.corre,
    () => ctx.sfx('spread'),
  );

  // ══ A PAREDE DA PORTA: FAZER sobre o arco, a CÓPIA ao lado, «ACENDER UM» e o soquete ══
  const WZ = Z0 + 0.03;
  const PW = REDE.parede;
  const modelo = kit.inscribe({ words: [REDE.alvo], x: PW.modelo[0], y: PW.modelo[1], z: WZ, nx: 0, nz: 1, size: PW.modelo[2], age: 0.15, seed: 631, frame: true });
  const copia = kit.inscribe({ words: [null], x: PW.copia[0], y: PW.copia[1], z: WZ, nx: 0, nz: 1, size: PW.copia[2], age: 0.15, seed: 633, frame: true });
  const live = makeLivePanel(copia);
  live.draw([]);
  const frase = kit.inscribe({ words: ['acender', 'n1'], x: PW.frase[0], y: PW.frase[1], z: WZ, nx: 0, nz: 1, size: PW.frase[2], age: 0.2, seed: 635, lead: true });
  const [sx0, sy0] = PW.soquete;
  kit.box(0.3, 0.3, 0.14, kit.stone, sx0, sy0, Z0 + 0.07, false);
  boxes.push({ min: V(sx0 - 0.15, sy0 - 0.15, Z0), max: V(sx0 + 0.15, sy0 + 0.15, Z0 + 0.15) });
  rects.push([sx0 - 0.15, Z0 - 0.05, sx0 + 0.15, Z0 + 0.15, sy0 + 0.15]); // (o soquete sai 15 cm da parede: §124)
  const sockMat = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
  {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), sockMat);
    dot.position.set(sx0, sy0, Z0 + 0.145);
    kit.group.add(dot);
  }

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas e dos braseiros) ══
  for (const sx of [-1, 1]) {
    for (const z of [-2.6, -9.6, -16.2]) {
      kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, z + sx, 0xff9a3c, 30);
      kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.55));
    }
  }
  // ══ A VERGA E O TETO (o capítulo do Peso: viga reta, mísula, laje) ══
  // vigas de pedra lavrada de parede a parede, a cada 2,8 m (o passo da grade), com o fundo a 5 cm acima do teto do dado; a do fundo rente à
  // parede da porta, por cima do FAZER; a do meio da grade rachou e levou o estribo. Em cima da grade, entre as vigas, as nervuras desenham as
  // nove casas. As mísulas descem abaixo do teto do dado: têm caixa.
  const BEAM_Y = RH + 0.05;
  const beamsZ = [Z0 + 0.3, -16.8, -14.0, -11.2, -8.4, -5.6, -2.8];
  beamsZ.forEach((zb) => {
    stoneBeam(kit, B, M, [-RX, zb], [RX, zb], BEAM_Y, { h: RV - BEAM_Y, w: 0.5, cracks: zb === -14.0 ? [0.62] : [] });
    for (const sx of [-1, 1]) {
      corbel(B, M, sx * RX, BEAM_Y, zb, -sx, 0, 0.6);
      for (const [d, y0, y1, w] of [[0.5, -0.2, 0, 0.6], [0.32, -0.38, -0.2, 0.44], [0.16, -0.54, -0.38, 0.28]] as const) {
        const xa = sx * RX;
        const xb = sx * (RX - d);
        boxes.push({ min: V(Math.min(xa, xb), BEAM_Y + y0, zb - w / 2), max: V(Math.max(xa, xb), BEAM_Y + y1, zb + w / 2) });
      }
    }
  });
  for (let b = 0; b < 3; b++) {
    const za = -16.8 + b * 2.8 + 0.25;
    const zb = za + 2.8 - 0.5;
    for (const x of [-1.5 * P, -0.5 * P, 0.5 * P, 1.5 * P]) B.stone(0.18, 0.16, zb - za, M.dressed, x, RV - 0.08, (za + zb) / 2);
  }
  // a fuligem velha no teto, em cima de cada braseiro (a fumaça sobe e assenta ali: quem acendeu antes)
  for (let i = 0; i < 9; i++) {
    const [x, z] = cell(i);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), ceilSoot());
    sm.position.set(x, RV - 0.004, z);
    sm.rotation.set(Math.PI / 2, 0, i * 1.3);
    sm.renderOrder = 2;
    sm.userData.merge = true;
    kit.group.add(sm);
  }

  // ══ QUEM PASSOU E O ÓLEO DA CASA (no canto da entrada, longe da grade) ══
  // dois barris de óleo no canto da direita (é daqui que a Casa enche as calhas) e, no da esquerda, a vela e a contagem de alguém
  kit.barrel(5.3, 1.35);
  kit.barrel(5.38, 0.66);
  traces(kit, 1, -5.35, 1.3, { x: -RX, z: 1.0, nx: 1, nz: 0 }, 6);

  // ══ O DESGASTE (a água do capítulo) ══
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.6);
  tideLine(kit, RX, Z1, RX, Z0, 0, -1, 0, 0.5);
  seep(kit, -RX, RH - 0.05, -12.0, 1, 0, 2.4, 0.5);
  seep(kit, RX, RH - 0.05, -18.0, -1, 0, 2.2, 0.5);
  wetPatch(kit, -4.4, 0, -18.4, 0.9, 1.3, 5, 0.2);
  wetPatch(kit, 4.6, 0, -3.4, 0.8, 1.1, 8, 0);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  let used = 0; // ignições gastas («ACENDER UM»)
  let stopT = 0; // há quanto tempo o fogo parou
  let failT = -1;
  let solved = false;
  let readT = 0;
  let doorK = 0;
  let releaseDie = false;
  let holdFire = false; // (acabou de acender: o fogo espera o dado voltar à mão, o fim da cena do dado queimando)
  const gate = shotGate(ctx.die);
  const drawingLines = () => [...grid.burnt].map((k) => k.split('-').map(Number) as [number, number]);
  const resetAll = () => {
    grid.clear();
    for (const gg of gangs) gg.reset();
    used = 0;
    stopT = 0;
    failT = -1;
    readT = 0;
    holdFire = false;
  };
  // as pontas das calhas assentadas mandam no sentido da aresta (só enquanto o fogo não decidiu nada nela)
  const syncEdges = () => {
    for (const gg of gangs) {
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      const lo = gg.low();
      if (lo === null) continue;
      gg.edge.b = lo;
      gg.edge.a = lo === gg.o.ia ? gg.o.ib : gg.o.ia;
    }
  };

  const update = (dt: number, t: number) => {
    gate.tick();
    const d = ctx.die;
    if (d.state === 'hand') releaseDie = false;
    const quiet = d.face === 3 && d.thrown; // (o dado de Fogo arremessado cai nas calhas o tempo todo: «Leve demais» é para quem o PÕE nelas)
    for (const gg of gangs) gg.update(dt, t, quiet);
    syncEdges();
    // o fogo (parado durante a cena do dado queimando: o relógio começa com o dado já na mão; uma fala do dado depois não o para)
    if (holdFire && d.state === 'hand') holdFire = false;
    grid.update(holdFire ? 0 : dt, t);
    if (solved) {
      readT += dt;
    } else if (failT >= 0) {
      // (L2/L3, DESIGN.md §159) a cópia não pisca o que o fogo escreveu: o fogo fica à vista um instante, a Casa recusa e, no escuro, tudo volta
      if (!ctx.paused() && failT < 90) failT -= dt; // (99: esperando o escuro terminar)
      live.draw([], [], '#ffb048', 0.3);
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        ctx.recusa();
      }
    } else {
      // acender: uma ignição só; a segunda responde com o erro
      braz.forEach((b, i) => {
        if (!b.touched() || !gate.take()) return;
        if (used >= REDE.n) {
          ctx.sfx('error');
          return;
        }
        used++;
        holdFire = true;
        grid.ignite(i);
        ctx.sfx('ignite', `gang${i}`);
      });
      live.draw([], [], '#ffb048', 0.3); // (L2: a cópia não acompanha ao vivo; fica vazia até a Casa aceitar)
      // a leitura: 2 s depois de o fogo parar
      if (used > 0 && !grid.running()) {
        if (!ctx.paused()) stopT += dt;
        if (stopT > 2) {
          stopT = 0;
          if (grid.writes(REDE.alvo)) {
            solved = true;
            ctx.sfx('piece');
            ctx.sfx('door');
            door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
          } else {
            failT = 1.2; // (o fogo à vista um instante; depois a recusa)
          }
        }
      } else stopT = 0;
    }
    if (solved) live.draw(grid.points().length ? grid.points() : [0, 2, 4, 8], grid.burnt.size ? drawingLines() : [[0, 4], [2, 4], [4, 8]], '#ffd36b', 1.2);
    sockMat.color.setHex(solved ? 0xffd36b : used > 0 ? 0xff7a2e : 0x2a1a14);
    frase.panels.forEach((p) => {
      const on = solved ? 1 : p.id === 'acender' ? (grid.points().length ? 0.7 : 0) : p.id === 'n1' ? used : 0;
      p.fire = (p.fire ?? 0) + (on - (p.fire ?? 0)) * Math.min(1, dt * 6);
    });
    for (const p of modelo.panels) p.fire = solved && readT > 0.6 ? Math.min(1, (readT - 0.6) * 2) : 0;
    doorK += ((solved && readT > 1.0 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  // (L3) a recusa: os braseiros apagam, as calhas voltam ao começo com óleo novo, a ignição volta
  const recomecar = () => {
    resetAll();
    releaseDie = true; // (o dado que ficou na peça não pede outro julgamento: volta para a mão)
  };
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__gangorras = {
      state: () => ({
        lit: grid.points(),
        burnt: [...grid.burnt],
        cut: [...grid.cut],
        used,
        solved,
        fail: failT,
        door: +doorK.toFixed(2),
        gangs: gangs.map((gg) => ({ e: [gg.o.ia, gg.o.ib], tau: +gg.tau.toFixed(2), low: gg.low(), edge: [gg.edge.a, gg.edge.b], die: gg.dieOn() })),
      }),
      cell: (i: number) => cell(i),
      bowl: (i: number) => braz[i].bowl.toArray(),
      aim: (k: number, side: number) => gangs[k].aimPoint(side).toArray(),
      REDE,
      group: kit.group, // (testes: contar os desenhos da sala)
    };

  return {
    chapter: 2,
    name: 'As Gangorras',
    // (o chão do Fio de Fogo de novo: ele reconhece, não explica; a série «O peso...» fechou na Casa das Máquinas)
    subtitle: T('Esse chão eu conheço.', 'I know this floor.', 'Este suelo lo conozco.'),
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
    fog: { color: '#080b0b', near: 7, far: 30 },
    ambient: { color: 0x5c7c76, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    sockets: braz.map((b) => b.socket),
    ambience: { size: 0.8, drips: [{ x: -4.4, y: 0, z: -18.4 }, { x: 4.6, y: 0, z: -3.4 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...braz.map((b) => b.rect as Rect), ...gangs.flatMap((gg) => gg.rects())],
    clampDie(p, vel, e, R) {
      // a pedra da calha é áspera: o dado devagar em cima dela PARA. Sem isto o dado de Peso escorrega nas calhas curtas (8,8°: g·senθ/atrito
      // = 0,65 m/s, acima dos 0,45 m/s em que o motor o dá por parado) e desce até o eixo ou passa dele (tools/verify_c2_gangorras.mjs)
      for (const gg of gangs) {
        const top = gg.top(p.x, p.z);
        if (top === null || p.y > top + R + 0.04) continue;
        if (Math.hypot(vel.x, vel.z) < GRIP) {
          vel.x = 0;
          vel.z = 0;
        }
        break;
      }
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
    groundY: (x, z) => levelY(x, z),
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o chão do dado: o mirante e as escadas, e o alto das calhas (a calha inclinada é uma rampa para ele)
    dieFloor(x, z) {
      let y = levelY(x, z);
      for (const gg of gangs) {
        const t = gg.top(x, z);
        if (t !== null && t > y) y = t;
      }
      return y;
    },
    // o dado de Peso numa calha fica (é ele que a segura virada); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && gangs.some((gg) => gg.dieOn()),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    recomecar,
    estado: () => ({ used, acesos: grid.points().length, gangs: gangs.map((gg) => gg.low()), falha: failT >= 0 }),
    reset() {
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: as calhas como na resposta, o FAZER aceso no chão e a porta aberta, sem som
      gangs.forEach((gg, k) => gg.force(SOLUCAO.baixa[k]));
      syncEdges();
      for (const i of [8, 4, 0, 2]) braz[i].light(true, true);
      grid.lit = grid.lit.map((_, i) => [8, 4, 0, 2].includes(i));
      for (const [a, b] of [[8, 4], [4, 0], [4, 2]]) {
        grid.burnt.add(edgeKey(a, b));
        edges.find((e) => edgeKey(e.a, e.b) === edgeKey(a, b))?.vis?.set(1, true);
      }
      used = REDE.n;
      solved = true;
      readT = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// a FULIGEM do teto em cima dos braseiros: uma mancha macia e irregular, mais densa no meio, transparente (preta e recortada leria como um furo)
let sootM: THREE.MeshBasicMaterial | null = null;
export function ceilSoot() {
  if (sootM) return sootM;
  const N = 32;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N - 0.5;
      const v = (y + 0.5) / N - 0.5;
      const a = Math.atan2(v, u);
      const edge = 0.5 * (1 + 0.16 * Math.sin(a * 3 + 1.3) + 0.1 * Math.sin(a * 5 + 4.1) + 0.06 * Math.sin(a * 9 + 2.2));
      const k = Math.max(0, Math.min(1, (1 - Math.hypot(u, v) / edge) * 1.3));
      const o = (y * N + x) * 4;
      img.data[o] = 12;
      img.data[o + 1] = 10;
      img.data[o + 2] = 9;
      img.data[o + 3] = Math.round(k * k * 0.6 * 255);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (sootM = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
}
