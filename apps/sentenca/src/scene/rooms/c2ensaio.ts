// CAPÍTULO 2 · SALA 17 · O ENSAIO (docs/cap2/puzzles.md, ficha s17, 2ª rodada; nível 9; `tools/verify_c2_cestos.mjs`; DESIGN.md §157).
// Fogo + Peso + giz. A MÁQUINA DA s15 (`pesoCestos.ts`: a balança grande, o CRIME fechado no prato da esquerda, quatro cestos fechados sobre o
// prato da PENA, «ACENDER DOIS», o dado de Peso manda pesar, o erro pende e então o escuro), agora com BOATOS e a lei da contagem.
// O que se lê: na tábua da porta (no FUNDO, alta, por cima do eixo; a porta é na parede da direita), «PENA IGUAL CRIME CONFIRMADO» e «ACENDER
// DOIS» com dois soquetes; no CRIME, «CRIME IGUAL DOIS GRANDE
// CONFIRMADO»; na moldura da parede da esquerda, em cima, a lei «UM BOATO IGUAL VERDADE CONFIRMADO»; na coluna da esquerda as duas confirmadas,
// «UM E DOIS IGUAL UM» e «TRÊS E QUATRO IGUAL UM»; na da direita os três boatos, «UM E TRÊS IGUAL TRÊS PEQUENO», «TRÊS IGUAL PEQUENO» e «DOIS E
// TRÊS IGUAL PEQUENO». Dentro: UM 3, DOIS vazio, TRÊS vazio, QUATRO 3; o CRIME 4.
// A IDEIA NOVA (DESIGN.md §142.2, «A escada dos cestos»): SUPOR E CONFERIR. As confirmadas sozinhas deixam várias contas; cada boato é uma
// hipótese e a lei decide. Com o DOIS vazio («UM E DOIS IGUAL UM»), dois boatos dizem a mesma coisa (o TRÊS pesa um pequeno): a lei, um só, derruba
// os dois; o verdadeiro é «UM E TRÊS IGUAL TRÊS PEQUENO». Como «TRÊS E QUATRO IGUAL UM», o UM pesa pelo menos o TRÊS; somando 3, o TRÊS é vazio
// ou um pequeno, e o pequeno a lei já derrubou: o TRÊS está vazio, UM = 3, QUATRO = 3. Duas cordas: UM e QUATRO pesam 6, o crime 4: o dado vai no
// prato do CRIME (6 = 4 + 2). O hábito da s15 (o vazio como 2ª ignição, o dado na PENA) não nivela com nenhum dos dois vazios.
// A SALA (a planta, `planta_cap2.py`: 12 × 22 m, girada para o NORTE com a origem em (49, -1); o chão a -12): entra-se no ALTO (a galeria a -8, o
// corredor plano da porta da s16) e desce-se 4 m pela escada da parede da esquerda; a porta sai pela parede da DIREITA, a do salão de pesos, no chão.
// No canto do fundo à direita, atrás de um muro, um DESVIO: a GRADE na parede da direita, de onde se verá a Balança Grande da s18 lá embaixo
// (`views`: o motor desenha o salão por ela quando a s18 existir), e o segredo da folha p27 (ficha 3.5): a tábua lisa com o soquete frio.
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo, sobre o desenho da s15.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, pesoMats, perMeter, stoneBeam, tideLine, wetPatch } from '../peso';
import { traces } from './dress';
import { makeCestos, makeLisa } from '../pesoCestos';
import { makeBurnLine } from '../burnline';
import { lisaMat } from './c2cestos';
import { shotGate, slopedWall, stairs } from './shell';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

// ── A SALA (tools/verify_c2_cestos.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO (-12 no mundo); a galeria da entrada fica em
// `GAL` (de `GZ` a Z1, a sala inteira de largura). `porta`: na parede da direita, em `z`; a tábua dela na parede do FUNDO, em `tx`, ALTA (a frase em
// `fy`, «ACENDER DOIS» e os soquetes em `ay`): por cima dos cestos e por baixo da trave, à vista de quem põe o dado em qualquer um dos pratos. `balanca`, `crime`, `cestos`, `cesto`, `trave`: como na s15. `frases`: a moldura da parede da esquerda
// (`col` 0 = a coluna das confirmadas, a primeira na leitura; 1 = a dos boatos; `row` = a linha, de cima para baixo); `lei`: em cima das duas. `desvio`:
// o muro do canto do fundo à direita (de `x0` à parede da direita, em `z`, `esp` de espessura e `h` de alto). `grade`: o vão em arco na parede da
// direita, dentro do desvio. `p27`: o segredo (a lisa e o soquete na parede do fundo, dentro do desvio; o nicho ao lado, com a tábua talhada em cima).
// prettier-ignore
const SALA = {"sala":{"X0":-6,"X1":6,"Z1":2,"Z0":-20,"TETO":7.5,"GAL":4,"GZ":0.4},"escada":{"x0":-6,"x1":-4.3,"zTop":0.4,"zPe":-6.6,"n":23},"porta":{"lado":"R","z":-11,"frase":["pena","igual","crime","conf"],"acender":["acender","n2"],"tx":0.0,"fy":3.85,"ay":3.2,"size":0.3},"balanca":{"x":0.4,"z":-11,"hook":4.6,"desce":0.6,"braco":1.9,"thmax":0.1,"panY":0.95,"pan":{"w":2,"d":1.1},"dado_dz":0.27},"crime":{"peso":4,"w":0.95,"h":0.62,"d":0.46,"dz":-0.27,"frase":[["crime","igual"],["n2","grande","conf"]],"size":0.15},"cestos":[{"nome":"n3","dx":-0.69},{"nome":"n1","dx":-0.23},{"nome":"n4","dx":0.23},{"nome":"n2","dx":0.69}],"pesos":{"n1":3,"n2":0,"n3":0,"n4":3},"cesto":{"w":0.34,"h":0.3,"d":0.32,"dz":-0.25,"folga":0.5},"trave":{"y":3,"dz":-0.95},"dado":2,"acender":2,"frases":[{"w":["n1","e","n2","igual","n1","conf"],"col":0,"row":0},{"w":["n3","e","n4","igual","n1","conf"],"col":0,"row":1},{"w":["n1","e","n3","igual","n3","pequeno","boato"],"col":1,"row":0},{"w":["n3","igual","pequeno","boato"],"col":1,"row":1},{"w":["n2","e","n3","igual","pequeno","boato"],"col":1,"row":2}],"lei":{"k":1,"w":["n1","boato","igual","verdade","conf"],"y":2.42,"size":0.26},"moldura":{"x":-6,"zs":[-9.3,-12.25],"zLei":-10.8,"ys":[1.92,1.5,1.08],"size":0.21,"z0":-7.9,"z1":-13.75,"y0":0.78,"y1":2.78},"rotulos":{"crime":[-3.15,-10.85],"pena":[3.95,-10.85],"y":0.72,"size":0.24},"solucao":{"queima":["n1","n4"],"lado":"crime"},"leitura":[0.4,-7.8],"desvio":{"x0":2.8,"z":-16.6,"esp":0.3,"h":3.6},"grade":{"z":-18.3,"w":2.0,"y":0.8,"h":2.0},"p27":{"lisa":{"x":3.85,"y":1.55,"w":1.3,"h":0.42,"size":0.2,"w_":["abrir","pedra","conf"]},"soquete":{"x":3.85,"y":0.98,"r":0.45},"nicho":{"x":5.15,"y":1.0,"w":0.46,"h":0.4,"d":0.3},"tabua":{"x":5.15,"y":2.05,"size":0.17,"w_":["condenado","crime","perg"]},"espera":0.9},"tempo":{"corda":0.8,"leitura":0.6,"pesa":1.6,"erro":2.4,"escuro":2.5},"queima":{"hit":0.2,"folga":0.1}}; // fim da SALA

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};

export function buildC2Ensaio(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1710);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z1, Z0, TETO, GAL, GZ } = S;
  const ES = SALA.escada;
  const BA = SALA.balanca;
  const PO = SALA.porta;
  const TQ = SALA.tempo;
  const DV = SALA.desvio;
  const GR = SALA.grade;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const PD = planDoors('O Ensaio'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'R' || Math.abs(PD.exit.at - PO.z) > 0.05 || PD.entry.side !== 'F')) console.warn('O Ensaio: a planta não põe a porta na parede da direita e a entrada na frente', PD); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(GAL, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * GAL));
  const stairStep = (z: number) => Math.ceil((stairY(z) / GAL) * ES.n - 1e-6) * (GAL / ES.n);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };

  // ══ O CHÃO, O TETO, AS PAREDES ══
  const floorM = lambert(M.floorT.map, 0xa8aca4);
  kit.add(floorPlane(ES.x1, X1, Z0, GZ, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, ES.x1, Z0, ES.zPe, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, X1, GZ, Z1, GAL, floorM, 2 * ST)); // a galeria
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, TETO, [], ceilM, 0.5));
  wallBox(X0 - TW, Z0, X0, Z1, 0, TETO);
  rects.push([X0 - TW, Z0 - 1, X0, Z1 + 1]);
  wallBox(X0, Z0 - TW, X1, Z0, 0, TETO);
  rects.push([X0 - 1, Z0 - TW, X1 + 1, Z0]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: TETO - GAL, wallMat: M.wall, uvScale: ST, thick: TW });
  // a PORTA na parede da direita (a do salão de pesos), no chão; a GRADE é um vão em arco na mesma parede, dentro do desvio
  const door = buildDoor(kit, {
    x0: 0,
    x1: 0,
    z0: 0,
    y0: 0,
    h: TETO,
    lamps: 1,
    connected: true,
    wallMat: M.wall,
    uvScale: ST,
    thick: TW,
    frame: doorFrame('R', PO.z, X0, X1, Z0, Z1),
    holes: [{ x: GR.z - PO.z, y: GR.y, w: GR.w, h: GR.h }],
  });
  // (as paredes da porta seguram o jogador até 3,5 m acima do chão dela; a parede da direita sobe até a galeria, a 4 m: fora do vão da porta, ela
  // segura em qualquer altura)
  rects.push([X1, PO.z + 1.6, X1 + TW + 1, Z1 + 1], [X1, Z0 - 1, X1 + TW + 1, PO.z - 1.6]);

  // ══ A GALERIA DA ENTRADA (o bloco embaixo dela, a capa, a guarda de ferro) E A ESCADA (rente à parede da esquerda, desce 4 m) ══
  wallBox(X0, GZ, X1, Z1, 0, GAL - 0.005);
  rects.push([X0, GZ, X1, Z1, GAL]);
  B.stone(X1 - X0, 0.16, 0.24, M.dressed, (X0 + X1) / 2, GAL - 0.08, GZ - 0.05);
  boxes.push({ min: V(X0, GAL - 0.16, GZ - 0.17), max: V(X1, GAL, GZ + 0.12) });
  {
    // a guarda de ferro (a da s15), na frente da galeria, da escada até a parede da direita
    const RH = 1.01;
    const ax = ES.x1;
    const bx = X1 - 0.05;
    const z = GZ + 0.13;
    const L = bx - ax;
    B.stone(L, 0.1, 0.26, M.dressed, (ax + bx) / 2, GAL + 0.05, z);
    const nP = Math.max(2, Math.round(L / 1.4));
    for (let k = 0; k <= nP; k++) B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, ax + (L * (0.02 + (0.96 * k) / nP)), GAL + 0.1 + (RH - 0.1) / 2, z));
    for (let s = 0.3; s < L - 0.15; s += 0.32) B.add(placed(new THREE.BoxGeometry(0.035, RH - 0.14, 0.035), M.ironDark, ax + s, GAL + 0.1 + (RH - 0.14) / 2, z));
    B.add(placed(new THREE.BoxGeometry(L, 0.06, 0.09), M.iron, (ax + bx) / 2, GAL + RH - 0.03, z));
    boxes.push({ min: V(ax, GAL, z - 0.13), max: V(bx + 0.05, GAL + RH + 0.03, z + 0.13) });
    rects.push([ax - 0.02, GZ - 0.02, X1, GZ + 0.3]);
  }
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: GAL, n: ES.n }));
  const SX1 = ES.x1 + 0.26;
  boxes.push(...slopedWall(kit, { x0: ES.x1, z0: ES.zPe + 0.9, x1: SX1, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 12 }));
  rects.push([ES.x1 - 0.02, ES.zPe + 0.9, SX1 + 0.02, GZ + 0.3]);
  rects.push([ES.x1 - 0.02, ES.zPe + 0.3, ES.x1 + 0.1, ES.zPe + 0.9]); // (o lado dos degraus baixos: sobe-se pela frente)

  // ══ A VIGA DE PEDRA DO TETO, de onde a balança pende pela corrente ══
  boxes.push(stoneBeam(kit, B, M, [X0, BA.z], [X1, BA.z], TETO - 0.6, { h: 0.6, w: 0.5, cracks: [0.55] }));
  corbel(B, M, X0, TETO - 0.6, BA.z, 1, 0, 0.62);
  corbel(B, M, X1, TETO - 0.6, BA.z, -1, 0, 0.62);
  boxes.push({ min: V(X0, TETO - 1.14, BA.z - 0.31), max: V(X0 + 0.5, TETO - 0.6, BA.z + 0.31) }, { min: V(X1 - 0.5, TETO - 1.14, BA.z - 0.31), max: V(X1, TETO - 0.6, BA.z + 0.31) });
  {
    const ch = new THREE.Mesh(chainGeometry([V(BA.x, TETO - 0.6, BA.z), V(BA.x, BA.hook + 0.1, BA.z)], 0.1, 0.016), M.ironDark);
    ch.castShadow = true;
    ch.userData.noCollide = true; // (a corrente do teto, fina e alta)
    kit.group.add(ch);
  }

  // ══ A BALANÇA (pesoCestos.ts, a máquina da s15) ══
  let solvedAt = -1;
  const cestos = makeCestos(kit, ctx, B, M, {
    x: BA.x,
    z: BA.z,
    hook: BA.hook,
    desce: BA.desce,
    braco: BA.braco,
    thmax: BA.thmax,
    panY: BA.panY,
    pan: BA.pan,
    dadoDz: BA.dado_dz,
    crime: { mass: SALA.crime.peso, w: SALA.crime.w, h: SALA.crime.h, d: SALA.crime.d, dz: SALA.crime.dz, frase: SALA.crime.frase, size: SALA.crime.size },
    cestos: SALA.cestos.map((c) => ({ nome: c.nome, mass: (SALA.pesos as Record<string, number>)[c.nome], dx: c.dx })),
    cesto: SALA.cesto,
    trave: SALA.trave,
    acender: SALA.acender,
    tempo: TQ,
    queima: SALA.queima,
    seed: 1720,
    onSolved: () => {
      solvedAt = 0;
      ctx.sfx('door');
      portaLine.set(true);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
  });
  // os RÓTULOS: CRIME à esquerda do prato da esquerda, PENA à direita do da direita (as pedrinhas da s15)
  const RO = SALA.rotulos;
  for (const [w, [x, z]] of [['crime', RO.crime], ['pena', RO.pena]] as const) {
    B.stone(0.5, 0.95, 0.3, M.dressed, x, 0.475, z);
    B.stone(0.58, 0.08, 0.38, M.dressed, x, 0.99, z);
    kit.solid(new THREE.Box3(V(x - 0.29, 0, z - 0.19), V(x + 0.29, 1.03, z + 0.19)));
    kit.inscribe({ words: [w], x, y: RO.y, z: z + 0.155, nx: 0, nz: 1, size: RO.size, age: 0.12, seed: 1731 + w.length, frame: true });
  }

  // ══ A MOLDURA (parede da esquerda, depois da escada): a lei em cima; as confirmadas à esquerda, os boatos à direita ══
  const MO = SALA.moldura;
  {
    const zc = (MO.z0 + MO.z1) / 2;
    const w = MO.z0 - MO.z1;
    B.stone(0.08, MO.y1 - MO.y0, w, M.dressed, X0 + 0.04, (MO.y0 + MO.y1) / 2, zc);
    B.stone(0.16, 0.1, w + 0.1, M.dressed, X0 + 0.08, MO.y1 + 0.05, zc);
    B.stone(0.16, 0.1, w + 0.1, M.dressed, X0 + 0.08, MO.y0 - 0.05, zc);
    // (o filete entre a lei e as frases, e o que separa as duas colunas: as confirmadas e os boatos não se misturam)
    B.stone(0.1, 0.05, w - 0.3, M.dressed, X0 + 0.09, (MO.ys[0] + SALA.lei.y) / 2 + 0.02, zc);
    const zMid = (MO.zs[0] + MO.zs[1]) / 2 + 0.12;
    B.stone(0.1, MO.ys[0] - MO.ys[2] + 0.4, 0.05, M.dressed, X0 + 0.09, (MO.ys[0] + MO.ys[2]) / 2, zMid);
    boxes.push({ min: V(X0, MO.y0 - 0.1, MO.z1 - 0.05), max: V(X0 + 0.16, MO.y1 + 0.1, MO.z0 + 0.05) });
    rects.push([X0, MO.z1 - 0.05, X0 + 0.2, MO.z0 + 0.05]);
  }
  kit.inscribe({ words: SALA.lei.w, x: X0 + 0.085, y: SALA.lei.y, z: MO.zLei, nx: 1, nz: 0, size: SALA.lei.size, age: 0.12, seed: 1741 });
  SALA.frases.forEach((f, i) => kit.inscribe({ words: f.w, x: X0 + 0.085, y: MO.ys[f.row], z: MO.zs[f.col], nx: 1, nz: 0, size: MO.size, age: 0.12, seed: 1743 + i * 7 }));

  // ══ A TÁBUA DA PORTA, na parede do fundo: «PENA IGUAL CRIME CONFIRMADO» (acende quando a balança assenta) e «ACENDER DOIS» com os soquetes ══
  // (a porta fica na parede da direita; a tábua, no fundo, ALTA e no meio (por cima do eixo, entre os pilares da trave vista de cada prato): dos dois pratos e do lugar de leitura ela fica na frente, por
  // cima dos cestos e por baixo da trave, e os soquetes que piscam se veem de onde se põe o dado. Na parede da direita ela ficava a 56° de quem
  // põe o dado no prato do CRIME, fora da tela do PC: verify_c2_cestos)
  const PS = PO.size;
  const tyc = (PO.fy + PO.ay) / 2;
  B.stone(2.6, 1.15, 0.04, M.dressed, PO.tx + 0.1, tyc, Z0 + 0.012);
  B.stone(2.8, 0.08, 0.13, M.dressed, PO.tx + 0.1, tyc + 0.615, Z0 + 0.065);
  B.stone(2.7, 0.06, 0.1, M.dressed, PO.tx + 0.1, tyc - 0.605, Z0 + 0.05);
  boxes.push({ min: V(PO.tx - 1.3, tyc + 0.575, Z0), max: V(PO.tx + 1.5, tyc + 0.655, Z0 + 0.13) }, { min: V(PO.tx - 1.25, tyc - 0.635, Z0), max: V(PO.tx + 1.45, tyc - 0.575, Z0 + 0.1) });
  const portaIns = kit.inscribe({ words: PO.frase, x: PO.tx, y: PO.fy, z: Z0 + 0.045, nx: 0, nz: 1, size: PS, age: 0.12, seed: 1751, frame: true });
  const portaLine = makeBurnLine(kit, portaIns, { size: PS, hold: () => ctx.dark() > 0.3, seed: 1753, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });
  kit.inscribe({ words: PO.acender, x: PO.tx - 0.4, y: PO.ay, z: Z0 + 0.045, nx: 0, nz: 1, size: PS, age: 0.12, seed: 1757, frame: true });
  const socks: THREE.MeshBasicMaterial[] = [];
  const sockGlow: ReturnType<Kit['light']>[] = [];
  for (let j = 0; j < SALA.acender; j++) {
    const sx = PO.tx - 0.4 + 0.81 + j * 0.45;
    kit.box(0.28, 0.28, 0.12, kit.stone, sx, PO.ay, Z0 + 0.06, false);
    boxes.push({ min: V(sx - 0.14, PO.ay - 0.14, Z0), max: V(sx + 0.14, PO.ay + 0.14, Z0 + 0.12) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.1, 6), m);
    dot.position.set(sx, PO.ay, Z0 + 0.125);
    dot.userData.noCollide = true;
    kit.group.add(dot);
    socks.push(m);
    sockGlow.push(kit.light(sx, PO.ay, Z0 + 0.35, 0xff7a2e, 0)); // (o soquete aceso ou piscando acende a pedra em volta: de longe, o ponto vira brilho)
  }

  // ══ O DESVIO do canto do fundo à direita: o muro, a GRADE na parede da direita (dá para o salão de pesos: lá embaixo, a Balança Grande) ══
  wallBox(DV.x0, DV.z, X1, DV.z + DV.esp, 0, DV.h, M.dressed);
  B.stone(X1 - DV.x0 + 0.08, 0.1, DV.esp + 0.1, M.dressed, (DV.x0 + X1) / 2, DV.h + 0.05, DV.z + DV.esp / 2);
  boxes.push({ min: V(DV.x0 - 0.04, DV.h, DV.z - 0.05), max: V(X1, DV.h + 0.1, DV.z + DV.esp + 0.05) });
  rects.push([DV.x0, DV.z, X1, DV.z + DV.esp]);
  {
    // as barras de ferro, no meio da espessura da parede, até o arco; duas travessas
    const gs: THREE.BufferGeometry[] = [];
    const r = GR.w / 2;
    const xb = X1 + TW / 2;
    const yTop = (u: number) => GR.y + GR.h - r + Math.sqrt(Math.max(0, r * r - u * u));
    for (let u = -r + 0.14; u < r - 0.1; u += 0.16) {
      const h = yTop(u) - GR.y;
      gs.push(new THREE.BoxGeometry(0.035, h, 0.035).toNonIndexed().translate(xb, GR.y + h / 2, GR.z + u));
    }
    for (const yy of [GR.y + 0.45, GR.y + 1.25]) gs.push(new THREE.BoxGeometry(0.03, 0.05, GR.w).toNonIndexed().translate(xb, yy, GR.z));
    for (const g of gs) if (g.attributes.uv) g.deleteAttribute('uv');
    const bars = new THREE.Mesh(mergeGeometries(gs)!, M.ironDark);
    bars.castShadow = true;
    bars.userData.noCollide = true; // (a parede: o dado não passa de x = X1, `clampDie`; o jogador, pelas paredes da porta)
    kit.group.add(bars);
    B.stone(0.42, 0.08, GR.w + 0.3, M.dressed, X1 - 0.02, GR.y - 0.04, GR.z); // (o peitoril)
    boxes.push({ min: V(X1 - 0.23, GR.y - 0.08, GR.z - GR.w / 2 - 0.15), max: V(X1, GR.y, GR.z + GR.w / 2 + 0.15) });
    rects.push([X1 - 0.25, GR.z - GR.w / 2 - 0.17, X1, GR.z + GR.w / 2 + 0.17, GR.y]);
  }

  // ══ O SEGREDO DA FOLHA p27 (docs/cap2/puzzles.md §3.5): dentro do desvio, na parede do fundo ══
  // Uma tábua LISA (a pedra polida da s10 e da s15: o giz LÊ) com um SOQUETE FRIO embaixo (a gramática do cap. 1: soquete frio = acendível). Esfregada,
  // mostra «ABRIR PEDRA CONFIRMADO»; acesa com o Fogo DEPOIS de lida, a frase acende e a pedra que fecha o nicho ao lado corre (a lição da Antecâmara
  // Fria: a moldura mostra a frase, a Casa obedece). Sem esfregar, a pedra polida não pega: o soquete fica frio (o som do «frio»). Em cima do nicho,
  // talhada, a tábua «CONDENADO CRIME ?» da Ala das Pedras (cap. 1): a folha fala dela. Não trava nada, não tem furo, fica fora do puzzle (a 6 m
  // da balança, atrás do muro); nenhuma frase de peso. Aberto, fica aberto; com a folha no caderno, começa aberto.
  const P27 = SALA.p27;
  const interactables: Interactable[] = [];
  const p27 = (() => {
    const L = P27.lisa;
    const lisa = makeLisa(kit, ctx, { x: L.x, y: L.y, z: Z0, nx: 0, nz: 1, w: L.w, h: L.h, words: L.w_, size: L.size, seed: 1771, mat: lisaMat() });
    boxes.push({ min: V(L.x - L.w / 2, L.y - L.h / 2, Z0), max: V(L.x + L.w / 2, L.y + L.h / 2, Z0 + 0.06) });
    const base = lisa.ins.panels.map((p) => ({ c: p.mat.color.getHex(), e: p.mat.emissive.getHex(), k: p.mat.emissiveIntensity }));
    // o soquete frio: a tigela de bronze rachada da Antecâmara, num suporte de pedra chumbado na parede, embaixo da lisa
    const SQ = P27.soquete;
    const sockPos = V(SQ.x, SQ.y + 0.12, Z0 + 0.32);
    kit.box(0.34, 0.12, 0.34, kit.stone, SQ.x, SQ.y - 0.06, Z0 + 0.2, false);
    boxes.push({ min: V(SQ.x - 0.17, SQ.y - 0.12, Z0), max: V(SQ.x + 0.17, SQ.y, Z0 + 0.37) });
    rects.push([SQ.x - 0.19, Z0, SQ.x + 0.19, Z0 + 0.39, SQ.y + 0.13]);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.13, 10, 1, true), lambert(null, 0x6a5234));
    bowl.position.set(SQ.x, SQ.y + 0.065, Z0 + 0.32);
    bowl.userData.noCollide = true;
    kit.add(bowl, false);
    const bowlIn = new THREE.Mesh(new THREE.CircleGeometry(0.17, 10), new THREE.MeshBasicMaterial({ color: 0x1a1412 }));
    bowlIn.rotation.x = -Math.PI / 2;
    bowlIn.position.set(SQ.x, SQ.y + 0.11, Z0 + 0.32);
    bowlIn.userData.noCollide = true;
    kit.add(bowlIn, false);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 4, 16, Math.PI * 1.7), new THREE.MeshBasicMaterial({ color: 0x9a7a4a }));
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(SQ.x, SQ.y + 0.13, Z0 + 0.32);
    rim.userData.noCollide = true;
    kit.add(rim, false);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.32, 0.28, 1);
    flame.position.set(SQ.x, SQ.y + 0.3, Z0 + 0.32);
    flame.visible = false;
    kit.group.add(flame);
    const sockLight = kit.light(SQ.x, SQ.y + 0.6, Z0 + 0.7, 0xff9a40, 0);
    // o nicho (o desenho do da p21 e da p26: pedra lavrada saliente, a boca fechada por uma laje), na parede do fundo, ao lado da lisa
    const NI = P27.nicho;
    const { x: NX, y, w, h, d } = NI;
    const zi = Z0 + d; // (a boca do nicho)
    B.stone(w + 0.36, 0.14, d, M.dressed, NX, y - 0.07, Z0 + d / 2); // o peitoril
    B.stone(w + 0.44, 0.06, d + 0.06, M.dressed, NX, y - 0.17, Z0 + (d + 0.06) / 2);
    B.stone(w + 0.36, 0.2, d + 0.04, M.dressed, NX, y + h + 0.1, Z0 + (d + 0.04) / 2); // a verga
    for (const s of [-1, 1]) B.stone(0.18, h, d, M.dressed, NX + s * (w / 2 + 0.09), y + h / 2, Z0 + d / 2);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lambert(null, 0x1a1c1c));
    back.position.set(NX, y + h / 2, Z0 + 0.01);
    kit.group.add(back);
    boxes.push({ min: V(NX - w / 2 - 0.22, y - 0.2, Z0), max: V(NX + w / 2 + 0.22, y + h + 0.2, zi + 0.06) });
    rects.push([NX - w / 2 - 0.22, Z0, NX + w / 2 + 0.22, zi + 0.06, y + h + 0.2]);
    const TB = P27.tabua;
    kit.inscribe({ words: TB.w_, x: TB.x, y: TB.y, z: Z0 + 0.025, nx: 0, nz: 1, size: TB.size, age: 0.15, seed: 1781, plaque: true });
    let taken = (diaryStore.get().pages ?? []).includes('p27');
    const lidG = new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.06).translate(0, (h + 0.02) / 2, 0);
    const lid = new THREE.Mesh(lidG, M.dressed);
    lid.position.set(NX, y - 0.01, zi - 0.04);
    lid.userData.noCollide = true; // (dentro do vão do nicho, que tem a caixa inteira)
    kit.group.add(lid);
    const PG = HER_PAGES.find((pg) => pg.id === 'p27');
    let leaf: THREE.Mesh | null = null;
    if (PG && PG.body.length > 0) {
      leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.006), lambert(null, 0xc9c2ae));
      leaf.position.set(NX - 0.04, y + 0.135, Z0 + 0.07);
      leaf.rotation.set(-0.08, 0.04, 0.28);
      leaf.userData.noCollide = true;
      kit.group.add(leaf);
      leaf.visible = !taken;
    }
    let open = taken;
    let lit = taken;
    let litT = 0;
    let lidK = open ? 1 : 0;
    const gate = shotGate(ctx.die);
    const setLid = () => {
      lid.scale.y = Math.max(0.001, 1 - lidK);
      lid.visible = lidK < 0.999;
    };
    setLid();
    const setLit = (on: boolean) => {
      flame.visible = on;
      sockLight.intensity = on ? 9 : 0;
      lisa.ins.panels.forEach((p, k) => {
        if (on) {
          p.mat.color.setHex(0xffd27a);
          p.mat.emissive.setHex(0xff9a30);
          p.mat.emissiveIntensity = 1.3;
        } else {
          p.mat.color.setHex(base[k].c);
          p.mat.emissive.setHex(base[k].e);
          p.mat.emissiveIntensity = base[k].k;
        }
      });
    };
    if (lit) setLit(true);
    if (leaf)
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && lidK > 0.9,
        use: () => {
          taken = true;
          leaf!.visible = false;
          diary.addPage('p27');
          ctx.sfx('gem');
        },
      });
    return {
      socket: { x: sockPos.x, y: sockPos.y - 0.12, z: sockPos.z, r: 0.35 },
      get open() {
        return open;
      },
      dbg: () => ({ lida: lisa.done(), lit, open, taken, lid: +lidK.toFixed(2), sock: sockPos.toArray(), lisa: [L.x, L.y, Z0 + 0.05], leaf: leaf ? leaf.position.toArray() : null }),
      update(dt: number, t: number) {
        lisa.update();
        gate.tick();
        const dd = ctx.die;
        // o Fogo no soquete: com a frase lida, ela acende e a pedra do nicho corre; sem ler, a pedra polida não pega (o som do frio)
        if (!lit && dd.face === 3 && (dd.state === 'flying' || dd.state === 'rest') && dd.pos.distanceTo(sockPos) < SQ.r && gate.take()) {
          if (lisa.done()) {
            lit = true;
            litT = 0;
            setLit(true);
            ctx.sfx('ignite', 'p27');
          } else ctx.sfx('error');
        }
        if (lit && !open) {
          if (!ctx.paused()) litT += dt;
          if (litT > P27.espera) {
            open = true;
            ctx.sfx('secret');
          }
        }
        if (open && lidK < 1) {
          lidK = Math.min(1, lidK + dt / 0.7);
          setLid();
        }
        if (flame.visible) flame.material.map = kit.frame(t * 8);
      },
    };
  })();

  // ══ QUEM PASSOU, A ÁGUA, A LUZ (o funcional: o cenógrafo faz a arte) ══
  traces(kit, 1, -4.4, GZ - 0.45, { x: -4.2, z: GZ, nx: 0, nz: -1 }, 17); // (embaixo da galeria, à esquerda, longe do puzzle)
  tideLine(kit, ES.x1 + 0.3, GZ, X1, GZ, 0, 0, -1, 0.6);
  tideLine(kit, X0, Z0, DV.x0 - 0.3, Z0, 0, 0, 1, 0.55);
  wetPatch(kit, -4.4, 0, Z0 + 0.8, 0.9, 0.6, 43, 0);
  kit.torch(X0 + 0.05, 2.4, -16.4, 1, 0, 0.6);
  kit.torch(X1 - 0.05, 2.4, -5.8, -1, 0, 1.3);
  kit.torch(-2.6, 2.4, Z0 + 0.05, 0, 1, 2.1);
  kit.torch(-3.0, GAL + 1.9, Z1 - 0.05, 0, -1, 1.1);
  kit.torch(3.0, GAL + 1.9, Z1 - 0.05, 0, -1, 2.0);
  kit.torch(4.4, 2.6, DV.z - 0.05, 0, -1, 0.9, 0xff9a3c, 24); // (dentro do desvio, na face de dentro do muro: a lisa, o soquete e o nicho; fraca: a lisa clara sob a chama forte puxava para o dourado, que é escrita acesa)
  for (const [x, y, z, nx, nz] of [[X0, 2.9, -16.4, 1, 0], [X1, 2.9, -5.8, -1, 0], [-2.6, 2.9, Z0, 0, 1], [4.4, 3.1, DV.z, 0, -1]] as const) kit.soot(x, y, z, nx, nz, 0.6, 1.1);
  const fill = kit.light(BA.x, 5.6, BA.z + 2.6, 0xcfd8e0, 7);
  fill.range = 11;
  kit.light(X0 + 1.6, 3.6, (MO.z0 + MO.z1) / 2, 0xffe2c4, 9).range = 6; // (a moldura)
  kit.light(PO.tx + 0.1, 4.7, Z0 + 1.4, 0xffe2c4, 18).range = 5; // (a tábua da porta, alta: o marfim tem de ler de longe)
  kit.wear([[0, 1.2], [-4.0, 0.9], [-5.1, -0.6]], 1.1, GAL);
  kit.wear([[-5.1, -7.4], [-2.0, -8.6], [0.4, -9.6], [2.3, -9.8], [5.2, -11.0]], 1.2);
  kit.contact(BA.x, BA.z, 6.4, 1.8);
  kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  const solved = () => cestos.solved;
  let doorK = 0;
  const update = (dt: number, t: number) => {
    cestos.update(dt, t);
    // os soquetes da porta: acesos a cada ignição; os que faltam piscam quando o dado de Peso espera num prato (a Casa diz «ACENDER DOIS»)
    socks.forEach((m, j) => {
      let k = 0;
      if (solved()) (m.color.setHex(0xffd36b), (k = 3));
      else if (j < cestos.used) (m.color.setHex(0xff7a2e), (k = 3));
      else if (cestos.pede) {
        const on = Math.sin(t * 9) > 0;
        m.color.setHex(on ? 0x8a3a18 : 0x2a1a14);
        k = on ? 2.5 : 0;
      } else m.color.setHex(0x2a1a14);
      sockGlow[j].intensity = k;
    });
    portaLine.update(ctx.paused() ? 0 : dt, t);
    if (solvedAt >= 0) solvedAt += dt;
    doorK += ((solved() && solvedAt > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    p27.update(dt, t);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__ensaio = {
      state: () => ({ ...cestos.state(), door: +doorK.toFixed(2), p27: p27.dbg() }),
      corda: (nome: string) => cestos.ropeAim(nome)?.toArray() ?? null,
      pan: (lado: 'crime' | 'pena') => cestos.panAt(lado),
      p27: () => p27.dbg(),
      SALA,
    };

  return {
    chapter: 2,
    name: 'O Ensaio',
    // (PLACEHOLDER do enigmista: o que se vê da galeria, sem conta nem pista. O narrador escreve o de verdade, docs/cap2/textos.md)
    subtitle: T('Quatro cestos fechados.', 'Four closed baskets.', 'Cuatro cestos cerrados.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: GAL,
    exitDy: 0,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, GAL, 1.2),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 12, far: 40 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...cestos.boxes],
    sockets: [...cestos.sockets, p27.socket],
    interactables,
    // a GRADE do desvio dá para o salão de pesos: quando a s18 existir, o motor a desenha por aqui (DESIGN.md §136.1, `views`)
    views: [{ room: 'A Balança Grande', box: [X1 - 0.05, GR.y, GR.z - GR.w / 2, X1 + TW + 0.05, GR.y + GR.h, GR.z + GR.w / 2] }],
    ambience: { size: 0.9, drips: [{ x: -4.4, y: 0, z: Z0 + 0.8 }] },
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      out.push(...cestos.rects());
      return out;
    },
    fireAim: (o, dir) => cestos.fireAim(o, dir),
    fireNear: (p, r) => cestos.fireNear(p, r),
    clampDie(p, vel, e, r) {
      if (p.y > TETO - r) {
        p.y = TETO - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + r) {
        p.x = X0 + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - r) {
        p.x = X1 - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + r + 0.03) {
        p.z = Z0 + r + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
      // o toque do Fogo nas cordas (ou no olhal e no cesto delas), a cada passo da física (DESIGN.md §133.2)
      cestos.touch(p, r);
    },
    groundY: (x, z, feetY) => {
      const f = feetY ?? 0;
      if (z > GZ) return GAL;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return f < stairY(z) - 1.2 ? 0 : stairStep(z);
      return 0;
    },
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      if (z > GZ) return y > GAL - 0.6 ? GAL : 0;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return y > stairY(z) - 0.6 ? stairStep(z) : 0;
      return 0;
    },
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso num prato (o julgamento) fica até ser recolhido
    holdsDie: () => cestos.holdsDie(),
    bonus: () => p27.open,
    exitReached: () => solved() && ctx.player.pos.x > X1 + 1.2 && Math.abs(ctx.player.pos.z - PO.z) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      cestos.reset();
      doorK = 0;
      solvedAt = -1;
      door.setOpen(0);
      portaLine.set(false, true);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
    },
    skip() {
      // resolvida: as cordas do UM e do QUATRO queimadas (os cestos no prato da PENA), o dado pesou no CRIME, o travessão no meio, o IGUAL e a
      // frase da porta acesos, a porta aberta
      cestos.skip(SALA.solucao.queima, SALA.solucao.lado as 'crime');
      portaLine.set(true, true);
      solvedAt = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved(),
    dispose() {},
  };
}
