// CAPÍTULO 3 · SALA 4 · DOMINGO (docs/cap3/planta.md §4; DESIGN.md §195; PUZZLES.md Sala 48; `tools/verify_c3_domingo.mjs`). MÁQUINA (docs/
// IDEIAS_PUZZLES.md, ideia 3, os sinos): a partitura em glifos; a sala devolve as notas atrasadas, e a ordem tem de contar com a repetição. Peso e Eco
// (o Fogo não serve aqui).
// O LUGAR: uma torre de sinos por dentro. Uma galeria na entrada, 1 m acima; uma viga atravessa a sala e dela pendem QUATRO SINOS, de tamanhos
// diferentes, fora de ordem (da esquerda para a direita: TRÊS, UM, QUATRO, DOIS; o número talhado na viga em cima de cada um e no marco de pedra
// ao lado da placa dele). Cada sino tem a sua PLACA no chão, presa por uma corda ao braço do sino. Na parede do fundo, a PARTITURA: dez números.
//  - TOCAR: o dado de Peso afunda a placa: a corda puxa o braço, o sino bate UMA vez (balança, a lanterna dele acende quente). Enquanto a placa está
//    afundada (pelo dado ou pelo eco dele), o sino fica PRESO (inclinado, parado);
//  - A SALA DEVOLVE: logo depois de cada nota que o jogador toca, o sino da nota ANTERIOR do jogador bate de novo, sozinho (a lanterna acende fria,
//    o pó de luz dos ecos sai da boca dele): a nota atrasada. Se esse sino está PRESO (o eco do dado na placa dele, ou o próprio dado: tocar o
//    mesmo sino duas vezes seguidas), ele só estremece: a sala não o devolve;
//  - O JULGAMENTO: o dado de Peso na placa J, diante da porta de saída. A Casa compara as últimas dez notas que soaram (as do jogador e as
//    devolvidas, na ordem) com a partitura: iguais, a porta abre; se não, recusa (o escuro; a sala volta ao começo). Nada mostra o que já soou.
// SEM SOM o jogo se joga igual: cada nota é um sino que BALANÇA e uma lanterna que acende (quente = o jogador, fria = a sala); o sino preso só
// estremece, sem balançar.
// A SOLUÇÃO (PUZZLES.md Sala 48; a partitura 2 3 1 3 2 3 2 3 4 1): tocar 2 e prendê-lo (DE NOVO); 3; 1 e prendê-lo; 2; 3; 3 de novo e prendê-lo;
// 4 e prendê-lo; 1; o Peso em J. O verificador prova que é o único plano mais curto (fora o jeito de recolher do último toque).
// A ARTE é básica e legível (o `cenografo` faz a fina). A FOLHA EM SEGREDO: dentro do quinto sino, o rachado, caído no canto do fundo à direita
// (`FOLHA`); o texto é do `narrador` (a folha só aparece quando ele a escrever em story/herpages.ts, com o id de `PAGE`).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST, planoMetros } from '../arch';
import { tallyTexture } from '../textures';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { planDoors } from '../plan';
import { stairs } from './shell';
import { c3Mats, stretchChain } from './c3kit';
import { boardMat, bronzeTexture, sallyTexture, timberMat, towerCorridor } from './c3torre';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o OESTE do mundo), z +2 na parede da entrada (o norte) e -18 no fundo (o sul); y 0 = o chão
// (-28 no mundo); a galeria da entrada em y = 1 (-27). A porta de saída fica na parede da ESQUERDA (o leste), em z = -14.
// `sinos`: o número de cada um, o x, o raio da boca; todos pendem em z = `viga.z`, com o eixo em y = `viga.y`; a placa de cada um fica em
// z = `viga.z + viga.braco` (a ponta do braço de onde desce a corda). `partitura`: os números, da esquerda para a direita de quem lê. `notas` = quantas
// das últimas notas a Casa compara (o tamanho da partitura).
const SALA = {
  "caixa": { "X0": -9, "X1": 9, "Z0": -18, "Z1": 2, "H": 8, "entrada": -2, "porta": -14 },
  "galeria": { "y": 1, "z": -1.4, "escada": { "x0": -3.3, "x1": -0.7, "zPe": -3.4, "n": 6 } },
  "viga": { "z": -9.6, "y": 6.0, "braco": 1.15 },
  "sinos": [
    { "n": 3, "x": -4.5, "r": 0.5 },
    { "n": 1, "x": -1.5, "r": 0.72 },
    { "n": 4, "x": 1.5, "r": 0.42 },
    { "n": 2, "x": 4.5, "r": 0.6 }
  ],
  "placa": { "meia": 0.55 },
  "partitura": { "notas": [2, 3, 1, 3, 2, 3, 2, 3, 4, 1], "y": 2.45, "size": 0.62 },
  "J": { "x": -7.2, "z": -14.0 },
  "devolve": 0.45
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const GAL = SALA.galeria.y;
const GZ = SALA.galeria.z;
const ES = SALA.galeria.escada;
const VG = SALA.viga;
const PZ = VG.z + VG.braco; // o z das placas (embaixo da ponta do braço)
const S = SALA.partitura.notas;
const NUM = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];
const PAGE = 'p29'; // (a folha em segredo: o texto está em story/herpages.ts, narrador, 13/12)
const FOLHA = { x: 7.55, z: -16.55 }; // (dentro do sino rachado, caído no canto do fundo à direita)

// o perfil de um sino (do topo à boca), para o torno
const bellProfile = (r: number, h: number) =>
  [
    [0.001, 0],
    [0.5, -0.02],
    [0.56, -0.12],
    [0.6, -0.42],
    [0.66, -0.66],
    [0.8, -0.84],
    [0.96, -0.95],
    [1.0, -1.0],
    [0.9, -0.99],
  ].map(([a, b]) => new THREE.Vector2(a * r, b * h));

export function buildC3Domingo(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Domingo'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, A GALERIA, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, GZ, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0, X1, GZ, Z1, GAL, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(planoMetros(X1 - X0, Z1 - Z0), M.wall);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: H - GAL, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a direita (o oeste)
  solid(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o sul)
  B.stone(X1 - X0, GAL, Z1 - GZ, M.dressed, (X0 + X1) / 2, GAL / 2, (GZ + Z1) / 2);
  boxes.push({ min: V(X0, 0, GZ), max: V(X1, GAL, Z1) });
  B.stone(X1 - X0, 0.12, 0.22, M.dressed, (X0 + X1) / 2, GAL - 0.06, GZ - 0.06);
  boxes.push({ min: V(X0, GAL - 0.12, GZ - 0.17), max: V(X1, GAL, GZ) }); // (a cornija da borda)
  // (o jogador de baixo não entra no corpo da galeria: menos no vão da escada, que sobe até ela)
  rects.push([X0, GZ - 0.17, ES.x0, Z1, GAL], [ES.x1, GZ - 0.17, X1, Z1, GAL]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: GZ, yLow: 0, yHigh: GAL, n: ES.n }));
  for (const [a, b] of [[X0, ES.x0], [ES.x1, X1]] as const) {
    B.stone(b - a, 0.85, 0.24, M.dressed, (a + b) / 2, GAL + 0.425, GZ + 0.12);
    boxes.push({ min: V(a, GAL, GZ), max: V(b, GAL + 0.85, GZ + 0.24) });
    rects.push([a, GZ, b, GZ + 0.24, GAL + 0.85]);
  }
  const groundY = (x: number, z: number, feetY?: number) => {
    if (z > GZ) return GAL;
    if (x > ES.x0 && x < ES.x1 && z > ES.zPe) {
      const y = ((z - ES.zPe) / (GZ - ES.zPe)) * GAL;
      const step = Math.ceil((y / GAL) * ES.n - 1e-6) * (GAL / ES.n);
      return feetY !== undefined && feetY < y - 1.2 ? 0 : step;
    }
    return 0;
  };

  // ══ A VIGA DOS SINOS: atravessa a sala de parede a parede, nos dois pilares de pedra ══
  const xs = SALA.sinos.map((s) => s.x);
  const vx0 = Math.min(...xs) - 2.1;
  const vx1 = Math.max(...xs) + 2.1;
  const woodM = timberMat(); // (cenógrafo, 13/12: a madeira velha com veio, em vez da cor lisa)
  B.stone(vx1 - vx0, 0.36, 0.42, woodM, (vx0 + vx1) / 2, VG.y + 0.42, VG.z);
  for (const px of [vx0 + 0.25, vx1 - 0.25]) solid(px - 0.3, 0, VG.z - 0.3, px + 0.3, VG.y + 0.6, VG.z + 0.3, M.dressed);
  // (cenógrafo, 13/12) a viga de verdade: o pé e o capitel dos dois pilares, as duas mãos-francesas de cada lado (de madeira, do pilar para
  // debaixo da viga, longe dos sinos), as cintas de ferro nas pontas e a fuligem de séculos de lanterna na madeira
  for (const [px, sg] of [[vx0 + 0.25, 1], [vx1 - 0.25, -1]] as const) {
    B.stone(0.78, 0.22, 0.78, M.dressed, px, 0.11, VG.z);
    boxes.push({ min: V(px - 0.39, 0, VG.z - 0.39), max: V(px + 0.39, 0.22, VG.z + 0.39) });
    B.stone(0.74, 0.16, 0.74, M.dressed, px, VG.y + 0.14, VG.z);
    kit.contact(px, VG.z, 1.1, 1.1);
    for (const dz of [-0.12, 0.12]) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.12), woodM);
      br.position.set(px + sg * 0.62, VG.y - 0.2, VG.z + dz);
      br.rotation.z = sg * 0.72;
      B.add(br);
    }
    for (const o of [0.5, 1.4]) B.stone(0.06, 0.4, 0.46, M.iron, px + sg * o, VG.y + 0.42, VG.z);
  }
  // o número de cada sino na viga, virado para a entrada
  for (const s of SALA.sinos) kit.inscribe({ words: [NUM[s.n]], x: s.x, y: VG.y + 0.42, z: VG.z + 0.215, nx: 0, nz: 1, size: 0.26, frame: true, age: 0.3, seed: 520 + s.n });

  // ══ OS SINOS: o eixo, o sino, o braço, a corda, a placa, a lanterna ══
  const ropeM = new THREE.MeshLambertMaterial({ color: 0x8a7656 });
  // (cenógrafo, 13/12) o bronze com pátina: o verde-cinza escorrido da coroa e os frisos claros da boca, onde o badalo bate
  const bronze = new THREE.MeshLambertMaterial({ map: bronzeTexture(), side: THREE.DoubleSide });
  interface Sino {
    n: number;
    x: number;
    pivot: THREE.Group;
    rope: ReturnType<typeof stretchChain>;
    plate: ReturnType<typeof makePlate>;
    lamp: Emitter;
    r: number;
    lantern: THREE.MeshBasicMaterial;
    ring: THREE.Mesh;
    swing: { t0: number; a: number; cold: boolean } | null;
    shudder: number; // (o tremor do sino preso que a sala tentou devolver)
    glow: { t0: number; cold: boolean; k: number } | null;
  }
  const sinos: Sino[] = [];
  const sallyM = new THREE.MeshLambertMaterial({ map: sallyTexture() });
  const sallies: THREE.Mesh[] = [];
  for (const s of SALA.sinos) {
    const h = s.r * 1.55;
    const pivot = new THREE.Group();
    pivot.position.set(s.x, VG.y, VG.z);
    kit.group.add(pivot);
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(s.r, h), 14), bronze);
    bell.position.y = -0.14;
    pivot.add(bell);
    // (cenógrafo, 13/12) o CABEÇOTE de madeira em que o sino está preso, com as duas cintas de ferro por cima; o EIXO atravessa e gira em dois
    // mancais pendurados da viga (os mancais e o eixo ficam parados: só o cabeçote e o sino giram)
    const hsw = 0.5 * s.r + 0.34;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(hsw, 0.2, 0.26), woodM);
    crown.position.y = 0.02;
    pivot.add(crown);
    for (const o of [-0.22, 0.22]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.28), M.iron);
      strap.position.set(o * s.r, 0.02, 0);
      pivot.add(strap);
    }
    {
      const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, hsw + 0.26, 6), M.iron);
      ax.rotation.z = Math.PI / 2;
      ax.position.set(s.x, VG.y, VG.z);
      B.add(ax);
      for (const sg of [-1, 1]) B.stone(0.07, 0.34, 0.12, M.iron, s.x + sg * (hsw / 2 + 0.08), VG.y + 0.09, VG.z);
    }
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.07 + s.r * 0.06, 6, 5), M.iron);
    clapper.position.y = -h * 0.9;
    pivot.add(clapper);
    // o braço (a alavanca), para a frente; a corda desce da ponta dele
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, VG.braco + 0.1), M.wood);
    arm.position.set(0, 0.02, (VG.braco + 0.1) / 2);
    pivot.add(arm);
    const rope = stretchChain(kit, ropeM);
    // (cenógrafo, 13/12) a PEGA de lã listrada na corda, na altura da mão (anda com a corda: ver o `update`)
    {
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.6, 6), sallyM);
      sl.userData.noCollide = true;
      sl.userData.noPlan = true;
      kit.group.add(sl);
      sallies.push(sl);
    }
    const plate = makePlate(kit, ctx, { x: s.x, z: PZ, half: SALA.placa.meia, batch: B, onChange: (down) => down && tocar(s.n) });
    boxes.push(...plate.boxes);
    // o marco de pedra ao lado da placa, com o número
    solid(s.x + 0.72, 0, PZ - 0.16, s.x + 1.02, 0.95, PZ + 0.16, M.dressed);
    kit.inscribe({ words: [NUM[s.n]], x: s.x + 0.87, y: 0.75, z: PZ + 0.165, nx: 0, nz: 1, size: 0.2, frame: true, age: 0.3, seed: 540 + s.n });
    // a lanterna em cima do sino (acende quente quando o jogador toca, fria quando a sala devolve)
    // (cenógrafo, 13/12) uma lanterna de verdade, pendurada num braço de ferro na frente da viga, ao lado do número do sino (não na frente dele):
    // a gaiola escura, o chapéu, a argola; o vidro é o que acende. A luz sai dela
    const lantern = new THREE.MeshBasicMaterial({ color: 0x1a1612 });
    const LX = s.x + 0.48;
    const LZ = VG.z + 0.42;
    const LY = VG.y + 0.3;
    const lt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.12), lantern);
    lt.position.set(LX, LY, LZ);
    kit.group.add(lt);
    B.stone(0.17, 0.025, 0.17, M.iron, LX, LY - 0.09, LZ);
    B.stone(0.17, 0.02, 0.17, M.iron, LX, LY + 0.085, LZ);
    for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) B.stone(0.018, 0.17, 0.018, M.iron, LX + cx, LY, LZ + cz);
    {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 4), M.iron);
      hat.rotation.y = Math.PI / 4;
      hat.position.set(LX, LY + 0.13, LZ);
      B.add(hat);
    }
    B.stone(0.03, 0.1, 0.03, M.iron, LX, LY + 0.2, LZ);
    B.stone(0.03, 0.03, 0.22, M.iron, LX, LY + 0.26, LZ - 0.1); // (o braço, preso na face da viga)
    const lamp = kit.light(LX, LY - 0.05, LZ + 0.12, 0xffb050, 0);
    lamp.range = 7;
    // o anel do som: sai da boca do sino e se abre (quente ou frio)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.9, 0.025, 4, 20), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = Math.PI / 2;
    ring.userData.noPlan = true;
    ring.userData.noCollide = true;
    kit.group.add(ring);
    sinos.push({ n: s.n, x: s.x, r: s.r, pivot, rope, plate, lamp, lantern, ring, swing: null, shudder: 0, glow: null });
  }
  const sino = (n: number) => sinos.find((s) => s.n === n)!;

  // ══ A PARTITURA, na parede do fundo (o losango marca onde começa) ══
  const nPart = kit.group.children.length;
  kit.inscribe({ words: S.map((n) => NUM[n]), x: 0, y: SALA.partitura.y, z: Z0 + 0.03, nx: 0, nz: 1, size: SALA.partitura.size, frame: true, lead: true, age: 0.25, seed: 561 });
  // (cenógrafo, 13/12) O QUADRO DO TOQUE: a partitura talhada numa tábua larga de madeira escura pregada na parede (o toque de domingo, para quem
  // vinha tocar), com as duas cantoneiras de ferro e a fuligem das tochas por cima. A tábua é rente (2,5 cm) e fica atrás dos números: eles não
  // mudam de lugar, e o fundo escuro os destaca
  {
    const bb = new THREE.Box3();
    for (const o of kit.group.children.slice(nPart)) bb.expandByObject(o);
    if (!bb.isEmpty()) {
      const x0 = bb.min.x - 0.3;
      const x1 = bb.max.x + 0.3;
      const y0 = bb.min.y - 0.3;
      const y1 = bb.max.y + 0.3;
      B.stone(x1 - x0, y1 - y0, 0.02, boardMat(), (x0 + x1) / 2, (y0 + y1) / 2, Z0 + 0.01);
      // (as duas travessas de trás, que a seguram afastada da parede, aparecem em cima e embaixo; e as cantoneiras)
      for (const y of [y0 - 0.05, y1 + 0.05]) B.stone(x1 - x0 + 0.2, 0.1, 0.05, woodM, (x0 + x1) / 2, y, Z0 + 0.025);
      for (const x of [x0 + 0.08, x1 - 0.08])
        for (const y of [y0 + 0.08, y1 - 0.08]) B.stone(0.1, 0.1, 0.012, M.iron, x, y, Z0 + 0.026);
      kit.soot(0, y1 + 0.9, Z0 + 0.02, 0, 1, 2.6, 1.6);
    }
  }

  // ══ O SINO RACHADO (o quinto, caído no canto) e a FOLHA dentro dele ══
  {
    const r = 0.55;
    const h = r * 1.55;
    const g = new THREE.Group();
    g.position.set(FOLHA.x - 0.35, r * 0.92, FOLHA.z + 0.35);
    // (cenógrafo, 13/12: com 0,75π a boca olhava para a parede do fundo, à esquerda; com π/4 ela olha para o CANTO, como diz o comentário, e a
    // folha fica na boca dele, caída para fora. A folha e a caixa de colisão não mudaram)
    g.rotation.set(0, Math.PI / 4, Math.PI / 2 - 0.08); // (deitado, a boca para o canto)
    // (cenógrafo, 13/12) o quinto tem a pátina grossa de anos no chão, a racha da boca à cintura e o pó; o cabeçote dele, partido, ficou
    // encostado, e uma lasca do bordo no chão. Sem luz em cima: a tocha do fundo à direita passou para mais perto da porta, e ele fica na meia-luz
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(r, h), 14), new THREE.MeshLambertMaterial({ map: bronzeTexture(true), side: THREE.DoubleSide }));
    bell.position.y = h * 0.5;
    g.add(bell);
    kit.group.add(g);
    {
      const hs = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.26), woodM);
      hs.add(beam);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.28), M.iron);
      strap.position.x = 0.12;
      hs.add(strap);
      hs.position.set(FOLHA.x - 0.75, 0.1, FOLHA.z + 0.95);
      hs.rotation.set(0, 0.5, 0.08);
      hs.updateMatrixWorld(true);
      B.addGroup(hs);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.08), bell.material as THREE.Material);
      lip.position.set(FOLHA.x - 0.95, 0.018, FOLHA.z + 0.2);
      lip.rotation.y = 0.9;
      B.add(lip);
      kit.contact(FOLHA.x - 0.35, FOLHA.z + 0.35, 1.5, 1.5);
    }
    boxes.push({ min: V(FOLHA.x - 1.05, 0, FOLHA.z - 0.35), max: V(FOLHA.x + 0.35, 1.0, FOLHA.z + 1.05) });
    rects.push([FOLHA.x - 1.05, FOLHA.z - 0.35, FOLHA.x + 0.35, FOLHA.z + 1.05, 1.0]);
  }
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x + 0.1, 0.03, FOLHA.z - 0.1);
      leaf.rotation.set(0, 0.6, 0.02);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  // ══ A PLACA DO JULGAMENTO (J), diante da porta de saída ══
  const J = makePlate(kit, ctx, { x: SALA.J.x, z: SALA.J.z, batch: B });
  boxes.push(...J.boxes);

  // ══ A LUZ E O DESGASTE ══
  kit.torch(X0 + 0.05, 2.5, -16.4, 1, 0, 0.3);
  kit.torch(X1 - 0.05, 2.5, -13.2, -1, 0, 1.4); // (cenógrafo, 13/12: de -16,4 para -13,2, para o sino rachado do canto ficar na meia-luz)
  kit.torch(X1 - 0.05, GAL + 1.9, 0.4, -1, 0, 2.1);
  kit.torch(X0 + 0.05, 2.4, -5.0, 1, 0, 0.9);
  // ══ A TORRE POR DENTRO (cenógrafo, 13/12): o que faz desta sala o andar de baixo de uma torre ══
  {
    for (const [x, z, nx] of [[X0 + 0.05, -16.4, 1], [X1 - 0.05, -13.2, -1], [X1 - 0.05, 0.4, -1], [X0 + 0.05, -5.0, 1]] as const) kit.soot(x, (z > 0 ? GAL + 1.9 : 2.5) + 0.65, z, nx, 0, 0.7, 1.5);
    // o TETO é o soalho do andar de cima: as traves de madeira de parede a parede e, entre duas, o ALÇAPÃO fechado (as dobradiças, a argola e
    // um toco de corda velha pendendo dela): a torre continua lá em cima
    const CY = H - 0.13;
    for (const z of [-0.6, -4.2, -7.4, -12.6, -15.8]) B.stone(X1 - X0, 0.26, 0.24, woodM, 0, CY, z);
    {
      const hx = 5.6;
      const hz = -14.2;
      B.stone(1.3, 0.05, 1.1, woodM, hx, H - 0.025, hz);
      for (const o of [-0.4, 0, 0.4]) B.stone(0.02, 0.052, 1.1, M.iron, hx + o, H - 0.03, hz); // (as frestas das tábuas)
      for (const o of [-0.3, 0.3]) B.stone(0.34, 0.03, 0.06, M.iron, hx - 0.5, H - 0.06, hz + o);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 4, 10), M.iron);
      ring.position.set(hx + 0.45, H - 0.12, hz);
      B.add(ring);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.9, 4), ropeM);
      cord.position.set(hx + 0.45, H - 0.62, hz);
      cord.rotation.z = 0.05;
      B.add(cord);
    }
    // a parede da direita, embaixo da galeria: a régua de quem tocava, com uma corda de reserva enrolada num pino, e a contagem a giz de alguém
    // que contou os domingos pelos sinos
    B.stone(0.06, 0.1, 1.1, woodM, X1 - 0.03, 1.95, -5.6);
    for (const o of [-0.35, 0.35]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 5), woodM);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(X1 - 0.1, 1.95, -5.6 + o);
      B.add(pin);
    }
    {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 5, 12), ropeM);
      coil.rotation.y = Math.PI / 2;
      coil.scale.set(1, 1.3, 0.55);
      coil.position.set(X1 - 0.12, 1.68, -5.95);
      B.add(coil);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 6), sallyM);
      grip.position.set(X1 - 0.12, 1.2, -5.85);
      B.add(grip);
    }
    rects.push([X1 - 0.24, -6.25, X1, -4.95, 2.05]);
    boxes.push({ min: V(X1 - 0.24, 0.95, -6.25), max: V(X1, 2.05, -4.95) });
    kit.decal(1.3, 0.65, 'c3tally-dom', () => tallyTexture(52), X1 - 0.02, 1.45, -3.4, 0, -Math.PI / 2);
  }
  kit.wear([[en.at, Z1], [(ES.x0 + ES.x1) / 2, GZ], [(ES.x0 + ES.x1) / 2, ES.zPe - 1]], 1.1, GAL);
  kit.wear([[-4.5, PZ + 0.8], [4.5, PZ + 0.8]], 1.3);
  kit.wear([[SALA.J.x + 0.8, SALA.J.z], [X0, ex.at]], 1.0);

  B.flush(kit);
  kit.bake();
  const corredor = towerCorridor({ emitters: kit.emitters });

  // ══ O ESTADO ══
  let heard: number[] = []; // (as notas que soaram desde o começo, na ordem: as do jogador e as que a sala devolveu)
  let q = 0; // (a última nota do jogador)
  let tNow = 0;
  let solved = false;
  let judged = false;
  let eK = 0;
  const pend: { n: number; t: number; muted: boolean }[] = [];
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  // O JOGADOR TOCOU o sino n (a placa dele afundou com o dado). Logo depois, a sala devolve a nota anterior dele, se aquele sino estiver solto
  function tocar(n: number) {
    heard.push(n);
    bater(n, false);
    if (q) {
      const preso = q === n || sino(q).plate.down;
      if (!preso) heard.push(q);
      pend.push({ n: q, t: tNow + SALA.devolve, muted: preso });
    }
    q = n;
    if (heard.length > 40) heard = heard.slice(-40);
  }
  // (sonoplasta, §200) o som sai do sino (do lado dele); e o quinto, o rachado, responde baixinho quando o jogador está perto dele
  const bellAt = (n: number) => V(sino(n).x, VG.y - 1, VG.z);
  const CR = V(FOLHA.x - 0.35, 0.5, FOLHA.z + 0.35);
  let crHit = -9;
  let crV = 0; // (a velocidade do dado no quadro anterior: o tranco da batida é a queda dela)
  function bater(n: number, cold: boolean) {
    const s = sino(n);
    s.swing = { t0: tNow, a: cold ? 0.42 : 0.6, cold };
    s.glow = { t0: tNow, cold, k: 1 };
    ctx.sfx('sino', (cold ? 'e' : 'b') + n, bellAt(n));
    if (ctx.here() && ctx.player.pos.distanceTo(CR) < 3.8) ctx.sfx('sino', 's', CR);
  }
  const poeInicio = () => {
    for (const s of sinos) {
      s.plate.reset();
      s.swing = null;
      s.glow = null;
      s.shudder = 0;
    }
    J.reset();
    heard = [];
    q = 0;
    pend.length = 0;
    solved = false;
    judged = false;
    setE(0);
  };
  poeInicio();

  const estado = () => ({
    soou: heard.slice(-S.length).join(''),
    ultima: q,
    presos: sinos.filter((s) => s.plate.down).map((s) => s.n),
    J: J.down,
    resolvida: solved,
  });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__domingo = estado;
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpC = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);

  return {
    chapter: 3,
    eco: true,
    name: 'Domingo',
    subtitle: T('Sinos sem igreja.', 'Bells with no church.', 'Campanas sin iglesia.'), // (narrador, 13/12: o lugar; conversa com o nome dela, «Domingo», que vem da folha p29)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: GAL,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(en.at, GAL, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 9, far: 32 },
    ambient: { color: 0x7e8eb4, intensity: 1.62 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    interactables,
    dressCorridor: corredor.dress, // (cenógrafo, 13/12: o corredor de 20 m até A Varanda é vestido por esta sala; rooms/c3torre.ts)
    ambience: { size: 0.9 },
    rects: (feetY?: number) => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(eK > 0.85)];
      if (feetY === undefined || feetY > GAL - 0.6) r.push(...entrance.rects());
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
    groundY,
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      const g = groundY(x, z);
      return y > g - 0.6 ? g : 0;
    },
    holdsDie: () => sinos.some((s) => s.plate.holds()) || J.holds(),
    update(dt, t) {
      tNow = t;
      kit.tick(dt, t);
      for (const s of sinos) s.plate.update(dt);
      J.update(dt);
      // as notas devolvidas (ou o tremor do sino preso), na hora delas
      for (let i = pend.length - 1; i >= 0; i--) {
        const p = pend[i];
        if (t < p.t) continue;
        pend.splice(i, 1);
        if (p.muted) {
          const s = sino(p.n);
          s.shudder = 1;
          s.glow = { t0: t, cold: true, k: 0.28 };
          ctx.sfx('sino', 'h' + p.n, bellAt(p.n));
        } else bater(p.n, true);
      }
      // o desenho: o sino preso fica inclinado (a placa afundada puxa o braço); a batida balança e se acalma; o tremor do preso
      for (const s of sinos) {
        let th = 0.34 * s.plate.k; // (a corda puxa a ponta do braço para baixo)
        if (s.swing) {
          const u = t - s.swing.t0;
          if (u > 4.5) s.swing = null;
          else th += s.swing.a * Math.exp(-u / 1.3) * Math.sin((u * Math.PI * 2) / 1.7) * (1 - s.plate.k * 0.85);
        }
        if (s.shudder > 0) {
          th += 0.035 * s.shudder * Math.sin(t * 60);
          s.shudder = Math.max(0, s.shudder - dt / 0.6);
        }
        s.pivot.rotation.x = th;
        // a corda: da ponta do braço (girada com o sino em volta do eixo) à guia da placa
        tmpA.set(s.x, VG.y + 0.02 * Math.cos(th) - VG.braco * Math.sin(th), VG.z + 0.02 * Math.sin(th) + VG.braco * Math.cos(th));
        tmpB.set(s.x, 0.12 - 0.07 * s.plate.k, PZ);
        s.rope.set(tmpB, tmpA);
        {
          // (a pega de lã, na altura da mão, anda com a corda)
          const sl = sallies[sinos.indexOf(s)];
          const f = (1.45 - tmpB.y) / Math.max(0.1, tmpA.y - tmpB.y);
          sl.position.lerpVectors(tmpB, tmpA, f);
          sl.quaternion.setFromUnitVectors(UP, tmpC.subVectors(tmpA, tmpB).normalize());
        }
        // a lanterna e o anel do som
        let k = 0;
        let cold = false;
        let u = 99;
        if (s.glow) {
          u = t - s.glow.t0;
          k = s.glow.k * Math.max(0, 1 - u / 1.6);
          cold = s.glow.cold;
          if (k <= 0) s.glow = null;
        }
        s.lamp.color = cold ? 0xcfd8e8 : 0xffb050;
        s.lamp.intensity = 8 * k;
        s.lantern.color.setHex(k > 0.05 ? (cold ? 0xdcdcc8 : 0xffc070) : 0x1a1612);
        const rm = s.ring.material as THREE.MeshBasicMaterial;
        if (k > 0 && s.glow && s.glow.k > 0.5) {
          rm.color.setHex(cold ? 0xdcdcc8 : 0xffc070);
          rm.opacity = 0.8 * Math.max(0, 1 - u / 1.1);
          s.ring.position.set(s.x, VG.y - 0.14 - 1.55 * s.r - u * 0.6, VG.z);
          s.ring.scale.setScalar(1 + u * 1.6);
        } else rm.opacity = 0;
      }
      if (solved && eK < 1) setE(Math.min(1, eK + dt / 1.4));
      // (sonoplasta, §200) o dado batendo no sino rachado: um som quebrado (só som; o dado quica na caixa dele como antes)
      {
        const d = ctx.die;
        const m = d.R + 0.06;
        const v = d.state === 'flying' || d.state === 'rest' ? d.vel.length() : 0;
        if (Math.max(v, crV) > 1.6 && v < crV - 0.8 && t - crHit > 0.45 && d.pos.x > FOLHA.x - 1.05 - m && d.pos.x < FOLHA.x + 0.35 + m && d.pos.z > FOLHA.z - 0.35 - m && d.pos.z < FOLHA.z + 1.05 + m && d.pos.y < 1.0 + m) {
          crHit = t;
          ctx.sfx('sino', 'r', CR);
        }
        crV = v;
      }
      if (!ctx.here()) return;
      // O JULGAMENTO: o dado de Peso pousou em J. A Casa compara as últimas notas com a partitura
      if (!solved && !judged && J.down && ctx.die.state === 'rest' && ctx.die.face === 2) {
        judged = true;
        if (pend.length === 0 && heard.length >= S.length && heard.slice(-S.length).join() === S.join()) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      }
      if (!J.down) judged = false;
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
