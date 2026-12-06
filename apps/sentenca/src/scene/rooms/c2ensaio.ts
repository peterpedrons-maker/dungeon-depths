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
// A ARTE (cenógrafo, DESIGN.md §157.5): a ANTESSALA do salão de pesos, comprida, alta e fria; a luz só no que se lê (a lanterna no nicho da lei, o
// lampião da roldana em cima da tábua da porta); as vigas e os barrotes; o banco do fundo; o dreno da galeria; o desvio com o vão escuro atrás da grade.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, catenary, chainGeometry, corbel, pesoMats, perMeter, seep, stoneBeam, tideLine, wetPatch } from '../peso';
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

// (a arte, §157.5) a pedra polida da p27: a MESMA da s15 (o giz lê; o jogador já a conhece), um tom mais fria: no desvio a única luz é a tocha, e o
// claro dela sob a chama caía no dourado da paleta, que é a cor da escrita acesa
let lisaF: THREE.MeshLambertMaterial | null = null;
const lisaFria = () => {
  if (lisaF) return lisaF;
  lisaF = lisaMat().clone();
  lisaF.color.setHex(0xb8bfb4);
  return lisaF;
};

// (a arte, §157.5) a corrente LEVE do lampião da roldana: a mesma regra da `chainGeometry` (elos alternados, um deitado e o outro em pé), com elos de
// 36 triângulos em vez de 64; são ~13 m de corrente a 6 ou 7 m de altura, onde o elo é um tracejado de dois pixels
function lightChain(pts: THREE.Vector3[], link: number, thick: number) {
  const base = new THREE.TorusGeometry(link * 0.32, thick, 3, 6).scale(1, 1.55, 1).toNonIndexed();
  base.deleteAttribute('uv');
  const up = new THREE.Vector3(0, 1, 0);
  const geos: THREE.BufferGeometry[] = [];
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const d = pts[i + 1].clone().sub(pts[i]);
    const len = d.length();
    if (len < 1e-4) continue;
    d.normalize();
    const n = Math.max(1, Math.round(len / (link * 0.78)));
    for (let j = 0; j < n; j++, k++) {
      const q = new THREE.Quaternion().setFromUnitVectors(up, d);
      if (k % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2));
      geos.push(base.clone().applyMatrix4(new THREE.Matrix4().compose(pts[i].clone().addScaledVector(d, (len * (j + 0.5)) / n), q, new THREE.Vector3(1, 1, 1))));
    }
  }
  const g = mergeGeometries(geos)!;
  geos.forEach((x) => x.dispose());
  base.dispose();
  return g;
}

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
    const lisa = makeLisa(kit, ctx, { x: L.x, y: L.y, z: Z0, nx: 0, nz: 1, w: L.w, h: L.h, words: L.w_, size: L.size, seed: 1771, mat: lisaFria() });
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

  // ══ A ARTE (cenógrafo, DESIGN.md §157.5): a ANTESSALA do salão de pesos ══
  // Para que servia: era aqui que se ensaiava a pesagem antes de descer à Balança Grande. A Casa repetia, numa balança menor, o que lá embaixo
  // seria para valer; quem vinha a julgamento descia a escada, lia a parede, pesava, e esperava no banco do fundo. Por isso a sala é COMPRIDA e
  // ALTA (uma nave: entra-se pelo alto e desce-se), mais fria e mais molhada que a s15 (está mais perto do salão e mais fundo), e a luz só cai
  // no que se lê: a lei na parede da esquerda (uma lanterna num nicho) e a tábua da porta lá no fundo (o LAMPIÃO DA ROLDANA: pende de uma
  // roldana no teto, e a corrente dele corre pelo teto até a parede da esquerda, onde se amarra num cunho; quem acendia, baixava-o). O resto,
  // pedra no escuro. No canto do fundo, atrás do muro, o desvio de onde os pesadores olhavam o salão pela grade.
  const lamps: { pivot: THREE.Group; flame: THREE.Sprite; ph: number; amp: number }[] = [];
  // (desempenho) o desgaste e a fuligem da sala juntam-se num desenho cada, no fim (antes do `kit.bake`)
  const flat: THREE.Mesh[][] = [[], []];
  const wear = (pts: [number, number][], w: number, y = 0) => {
    const n0 = kit.group.children.length;
    kit.wear(pts, w, y);
    flat[0].push(...(kit.group.children.slice(n0) as THREE.Mesh[]));
  };
  const soot = (x: number, y: number, z: number, nx: number, nz: number, w: number, h: number) => flat[1].push(kit.soot(x, y, z, nx, nz, w, h));
  const lampMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const keep = (g: THREE.BufferGeometry) => {
    const gg = g.index ? g.toNonIndexed() : g;
    if (gg.attributes.uv) gg.deleteAttribute('uv');
    return gg;
  };
  // A LANTERNA (a gaiola de ferro, o vidro quente e a chama), em `s` vezes o tamanho da dos lampiões da s15; (0, 0, 0) é o alto do chapéu e ela
  // pende para baixo. Devolve a altura dela e a chama
  const lantern = (parent: THREE.Object3D, s: number) => {
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => parts.push(keep(g).translate(px * s, py * s, pz * s));
    put(new THREE.TorusGeometry(0.035 * s, 0.01 * s, 4, 8), 0, 0.03, 0);
    put(new THREE.ConeGeometry(0.13 * s, 0.08 * s, 4).rotateY(Math.PI / 4), 0, -0.04, 0); // o chapéu
    put(new THREE.BoxGeometry(0.2 * s, 0.02 * s, 0.2 * s), 0, -0.08, 0);
    for (const [cx, cz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) put(new THREE.BoxGeometry(0.02 * s, 0.2 * s, 0.02 * s), cx, -0.19, cz);
    put(new THREE.BoxGeometry(0.2 * s, 0.03 * s, 0.2 * s), 0, -0.3, 0); // a base
    put(new THREE.ConeGeometry(0.06 * s, 0.07 * s, 4).rotateY(Math.PI / 4).rotateX(Math.PI), 0, -0.35, 0); // o pingo de baixo
    const cage = new THREE.Mesh(mergeGeometries(parts)!, lampMat);
    cage.userData.noShadow = true; // (a luz está dentro dela)
    cage.userData.noCollide = true; // (a caixa é a da sala, abaixo)
    parent.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.17 * s, 0.18 * s, 0.17 * s), glassMat);
    glass.position.y = -0.19 * s;
    glass.userData.noShadow = true;
    glass.userData.noCollide = true;
    parent.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.12 * s, 0.11 * s, 1);
    flame.position.set(0, -0.21 * s, 0);
    parent.add(flame);
    return { h: 0.39 * s, flame };
  };

  // ── A ARQUITETURA: as vigas de pedra (verga, o capítulo do Peso) e os barrotes; a tábua da porta em duas mísulas ──
  {
    // duas vigas a mais, como a da balança, e os barrotes de uma viga à outra (correm em z); nada pendurado em cima do puzzle
    const BY = TETO - 0.6;
    const VZ = [-4.6, BA.z, -17.4];
    for (const z of [VZ[0], VZ[2]]) {
      boxes.push(stoneBeam(kit, B, M, [X0, z], [X1, z], BY, { h: 0.6, w: 0.5, cracks: z < -15 ? [0.3] : [] }));
      corbel(B, M, X0, BY, z, 1, 0, 0.62);
      corbel(B, M, X1, BY, z, -1, 0, 0.62);
      boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    }
    const bays: [number, number][] = [[GZ, VZ[0]], [VZ[0], VZ[1]], [VZ[1], VZ[2]], [VZ[2], Z0]];
    for (const [za, zb] of bays) {
      const L = za - zb - 0.5;
      for (let x = X0 + 0.9; x < X1 - 0.5; x += 1.55) B.stone(0.28, 0.24, L, M.dressed, x, TETO - 0.12, (za + zb) / 2);
    }
    boxes.push({ min: V(X0, TETO - 0.24, Z0), max: V(X1, TETO, Z1) });
    // a tábua da porta assenta em DUAS MÍSULAS (uma placa alta presa na parede, não uma porta falsa: a porta é na parede da direita)
    const tBot = (PO.fy + PO.ay) / 2 - 0.635;
    for (const s of [-1, 1]) {
      const x = PO.tx + 0.1 + s * 1.0;
      corbel(B, M, x, tBot, Z0, 0, 1, 0.34);
      boxes.push({ min: V(x - 0.17, tBot - 0.54, Z0), max: V(x + 0.17, tBot, Z0 + 0.5) });
    }
  }

  // ── O LAMPIÃO DA ROLDANA (a causa da luz da tábua da porta) ──
  // A roldana pende do teto, por cima da tábua, 1,15 m à frente da parede; o lampião, 1,4 vez o da s15, fica com a chama a 5,6 m (2 m acima da
  // frase, acima e longe dela), por cima de toda linha do olho até a tábua (da galeria, a linha passa a 3,9 m ali; do chão, mais baixo). A
  // corrente sobe, passa pela roldana, corre rente ao teto até a parede da esquerda, desce por outra roldana e se amarra num CUNHO de ferro a
  // 1,35 m; a sobra pende em barriga e se enrola no chão. É o peso à vista: o lampião vale o que a corrente segura.
  {
    const LX = PO.tx + 0.1;
    const LZ = Z0 + 1.15;
    const R = 0.11;
    const PY = TETO - 0.42; // (o centro da roldana)
    const LTOP = 5.95; // (o alto do lampião)
    const S = 1.4;
    const wheelGeo = (x: number) => keep(new THREE.TorusGeometry(R, 0.025, 4, 12)).translate(x, PY, LZ);
    const iron: THREE.BufferGeometry[] = [wheelGeo(LX - R), wheelGeo(X0 + 0.32)];
    // o garfo da roldana do meio (duas chapas que descem do teto) e o braço da roldana da parede
    for (const s of [-1, 1]) iron.push(keep(new THREE.BoxGeometry(0.2, TETO - PY + 0.08, 0.02)).translate(LX - R, (TETO + PY - 0.08) / 2, LZ + s * 0.045));
    iron.push(keep(new THREE.BoxGeometry(0.08, 0.08, 0.14)).translate(LX - R, TETO - 0.04, LZ));
    for (const s of [-1, 1]) iron.push(keep(new THREE.BoxGeometry(0.42, 0.04, 0.02)).translate(X0 + 0.21, PY, LZ + s * 0.045));
    iron.push(keep(new THREE.BoxGeometry(0.04, 0.3, 0.16)).translate(X0 + 0.02, PY, LZ)); // (a chapa chumbada)
    // a corrente: da roldana do meio pelo teto até a da parede, e daí até o cunho; a sobra em barriga, e o rolo no chão
    const CLY = 1.35;
    const CX = X0 + 0.32 - R; // (a descida, rente à parede)
    const chainPts = [V(LX - R, PY + R, LZ), V(X0 + 0.32, PY + R, LZ)];
    iron.push(lightChain(chainPts, 0.16, 0.018));
    iron.push(lightChain([V(CX, PY, LZ), V(CX, CLY + 0.3, LZ), V(X0 + 0.1, CLY + 0.07, LZ - 0.12)], 0.15, 0.017));
    iron.push(lightChain(catenary(V(CX, CLY - 0.06, LZ + 0.12), V(X0 + 0.36, 0.06, LZ + 0.55), 0.28, 8), 0.12, 0.015));
    // o rolo da sobra no chão: duas voltas achatadas
    for (let k = 0; k < 2; k++) {
      const rr = 0.2 - k * 0.05;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI * 2 + k;
        pts.push(V(X0 + 0.42 + Math.cos(a) * rr, 0.025 + k * 0.03, LZ + 0.72 + Math.sin(a) * rr));
      }
      iron.push(lightChain(pts, 0.12, 0.015));
    }
    // o cunho (a barra com os dois chifres) e as voltas da corrente nele
    iron.push(keep(new THREE.BoxGeometry(0.05, 0.05, 0.32)).translate(X0 + 0.07, CLY, LZ));
    for (const s of [-1, 1]) iron.push(keep(new THREE.BoxGeometry(0.04, 0.09, 0.04)).translate(X0 + 0.04, CLY, LZ + s * 0.1));
    iron.push(lightChain([V(X0 + 0.1, CLY + 0.06, LZ - 0.14), V(X0 + 0.1, CLY - 0.05, LZ + 0.14)], 0.1, 0.015));
    iron.push(lightChain([V(X0 + 0.1, CLY - 0.05, LZ - 0.14), V(X0 + 0.1, CLY + 0.06, LZ + 0.14)], 0.1, 0.015));
    const ironMesh = new THREE.Mesh(mergeGeometries(iron)!, M.ironDark);
    ironMesh.userData.noCollide = true; // (as correntes e as roldanas, finas e altas; o cunho tem caixa abaixo)
    ironMesh.userData.noShadow = true; // (corrente fina não faz sombra que se leia no pixel; e são milhares de triângulos a desenhar seis vezes)
    kit.group.add(ironMesh);
    boxes.push({ min: V(X0, CLY - 0.08, LZ - 0.18), max: V(X0 + 0.12, CLY + 0.08, LZ + 0.18) });
    rects.push([X0, LZ - 0.2, X0 + 0.14, LZ + 0.2]);
    kit.contact(X0 + 0.42, LZ + 0.72, 0.7, 0.7);
    // o lampião (balança dois dedos da roldana)
    const pivot = new THREE.Group();
    pivot.position.set(LX, PY, LZ);
    const ch = new THREE.Mesh(lightChain([V(0, 0, 0), V(0, LTOP - PY + 0.03, 0)], 0.12, 0.015), lampMat);
    ch.userData.noCollide = true;
    ch.userData.noShadow = true;
    pivot.add(ch);
    const body = new THREE.Group();
    body.position.y = LTOP - PY;
    pivot.add(body);
    const L = lantern(body, S);
    kit.group.add(pivot);
    lamps.push({ pivot, flame: L.flame, ph: 0.4, amp: 0.006 });
    const fy = LTOP - 0.21 * S;
    kit.flameGlow(LX, fy, LZ, 0.55);
    // (a luz sai por baixo do chapéu: o ponto fica meio metro abaixo da chama e um palmo à frente; acende a tábua, não o teto)
    const le = kit.light(LX, 4.3, Z0 + 1.8, 0xffe2c4, 18);
    le.range = 5.5;
    boxes.push({ min: V(LX - 0.16, LTOP - L.h, LZ - 0.16), max: V(LX + 0.16, LTOP, LZ + 0.16) });
    soot(LX, TETO - 0.5, Z0, 0, 1, 1.0, 1.0); // (a fumaça do lampião sobe e pega o teto junto da parede)
  }

  // ── A LANTERNA DA LEI: num nicho de pedra lavrada na parede da esquerda, em cima da moldura (a chama a 2 m da lei, acima dela) ──
  {
    const NZ = MO.zLei;
    const NY = 4.25;
    // (o nicho de pedra lavrada, no lote da sala: o `kit.niche` faz seis malhas soltas, e cada uma é um desenho a mais e mais seis na sombra)
    const NW = 0.62;
    const NH = 0.72;
    const ND = 0.3;
    B.stone(ND, 0.12, NW + 0.3, M.dressed, X0 + ND / 2, NY - 0.06, NZ); // o peitoril
    for (const s of [-1, 1]) B.stone(ND, NH, 0.15, M.dressed, X0 + ND / 2, NY + NH / 2, NZ + s * (NW / 2 + 0.075));
    B.stone(ND, 0.16, NW + 0.3, M.dressed, X0 + ND / 2, NY + NH + 0.08, NZ); // a verga
    const back = new THREE.Mesh(new THREE.PlaneGeometry(NW, NH), new THREE.MeshBasicMaterial({ color: 0x0c0a0c }));
    back.position.set(X0 + 0.012, NY + NH / 2, NZ);
    back.rotation.y = Math.PI / 2;
    back.userData.noCollide = true;
    kit.group.add(back);
    boxes.push({ min: V(X0, NY - 0.12, NZ - NW / 2 - 0.15), max: V(X0 + ND, NY, NZ + NW / 2 + 0.15) }, { min: V(X0, NY + NH, NZ - NW / 2 - 0.15), max: V(X0 + ND, NY + NH + 0.16, NZ + NW / 2 + 0.15) });
    for (const s of [-1, 1]) boxes.push({ min: V(X0, NY, NZ + (s < 0 ? -NW / 2 - 0.15 : NW / 2)), max: V(X0 + ND, NY + NH, NZ + (s < 0 ? -NW / 2 : NW / 2 + 0.15)) });
    rects.push([X0, NZ - NW / 2 - 0.15, X0 + ND, NZ + NW / 2 + 0.15, NY + NH + 0.3]);
    const g = new THREE.Group();
    g.position.set(X0 + 0.17, NY + 0.41, NZ); // (a base assenta no peitoril do nicho)
    const L = lantern(g, 1.2);
    kit.group.add(g);
    lamps.push({ pivot: g, flame: L.flame, ph: 2.1, amp: 0 });
    kit.flameGlow(X0 + 0.17, NY + 0.16, NZ, 0.42);
    const le = kit.light(X0 + 0.7, NY + 0.25, NZ, 0xffe2c4, 9);
    le.range = 6;
    soot(X0, NY + 1.25, NZ, 1, 0, 0.7, 0.9);
  }

  // ── A ÁGUA (vem do corredor de cima: a boca de um dreno na frente da galeria, à direita) ──
  {
    const DX = 3.6;
    const DY = 2.9;
    B.stone(0.3, 0.2, 0.34, M.dressed, DX, DY, GZ - 0.17);
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), new THREE.MeshBasicMaterial({ color: 0x050607 }));
    mouth.position.set(DX, DY, GZ - 0.345);
    mouth.rotation.y = Math.PI;
    mouth.userData.noCollide = true;
    kit.group.add(mouth);
    boxes.push({ min: V(DX - 0.15, DY - 0.1, GZ - 0.34), max: V(DX + 0.15, DY + 0.1, GZ) });
    seep(kit, DX, DY - 0.08, GZ, 0, -1, 2.8, 0.55);
    kit.damp(DX + 0.5, 0.7, GZ, 0, -1, 1.4);
    wetPatch(kit, DX, 0, GZ - 0.85, 1.0, 0.7, 43, 0.3);
  }
  tideLine(kit, ES.x1 + 0.3, GZ, X1, GZ, 0, 0, -1, 0.6);
  tideLine(kit, X0, Z0, DV.x0 - 0.3, Z0, 0, 0, 1, 0.5);
  tideLine(kit, DV.x0 + 0.05, Z0, X1, Z0, 0, 0, 1, 0.75); // (no desvio, mais alta: o ar frio do salão entra pela grade)
  seep(kit, -5.1, TETO - 0.3, Z0, 0, 1, 2.6, 0.5); // (uma junta do teto, no canto do fundo)

  // ── QUEM PASSOU: o banco do fundo (onde se esperava), a contagem de quem esperou, a vela embaixo da galeria ──
  // (narrador, 05/12: a contagem é DELA, a mania de contar do relato, e a giz, que ela tem desde a p25; nenhum texto diz. São nove riscos, um grupo
  // fechado e quatro: para antes do quinto, como as frases dela. Tem de continuar VELHA: o risco fresco é o do Escrivão na Galeria, força 1, E3)
  {
    const bx0 = X0 + 0.5;
    const bx1 = -3.1;
    const bw = bx1 - bx0;
    B.stone(bw, 0.09, 0.48, M.dressed, (bx0 + bx1) / 2, 0.425, Z0 + 0.24);
    for (const x of [bx0 + 0.25, bx1 - 0.25]) B.stone(0.3, 0.38, 0.42, M.dressed, x, 0.19, Z0 + 0.21);
    boxes.push({ min: V(bx0, 0, Z0), max: V(bx1, 0.47, Z0 + 0.48) });
    rects.push([bx0, Z0, bx1, Z0 + 0.5, 0.47]);
    kit.contact((bx0 + bx1) / 2, Z0 + 0.3, bw + 0.4, 0.8);
    traces(kit, 3, (bx0 + bx1) / 2, Z0 + 0.3, { x: (bx0 + bx1) / 2 + 0.3, z: Z0, nx: 0, nz: 1 }, 23);
  }
  traces(kit, 1, -4.4, GZ - 0.45, { x: -4.2, z: GZ, nx: 0, nz: -1 }, 17); // (embaixo da galeria, à esquerda, longe do puzzle)

  // ── O DESVIO: o cunhal na ponta do muro, o vão fundo atrás da grade, a teia que o ar do salão balança ──
  B.stone(0.42, DV.h, DV.esp + 0.14, M.dressed, DV.x0 + 0.17, DV.h / 2, DV.z + DV.esp / 2);
  boxes.push({ min: V(DV.x0 - 0.04, 0, DV.z - 0.07), max: V(DV.x0 + 0.38, DV.h, DV.z + DV.esp + 0.07) });
  rects.push([DV.x0 - 0.06, DV.z - 0.09, DV.x0 + 0.4, DV.z + DV.esp + 0.09]);
  let gradeWeb: THREE.Mesh | null = null;
  {
    // atrás das barras: o vão na parede grossa (3 m até o salão), de pedra. O pano preto do fim (`fundo`) saiu com a s18 (DESIGN.md §160): o vão
    // acaba na boca do salão, no vão em arco da parede oeste dele (a 4,8 m do chão de lá), e por ele se vê a Balança Grande (`views`)
    // (cenógrafo, §160 «A arte») o vão abre em DERRAME para o lado da balança: a parede da direita (+z, o sul) corre em diagonal até a boca do salão,
    // 1,6 m mais para a direita, e o chão desce 0,8 m até o nível do patamar de lá. Reto, o vão de 2,6 m só mostrava a parede da esquerda do
    // salão (a balança fica a ~30° para a direita de quem olha pela grade); aberto assim, ela entra no quadro, inteira, do meio da grade
    const BC = new Batch();
    const D = 2.6;
    const xa = X1 + TW;
    const hw = GR.w / 2 + 0.1;
    const top = GR.y + GR.h;
    const xb = xa + D - 0.2; // (a face de fora da parede do salão: dali em diante, o vão é a boca dele)
    const zR0 = GR.z + hw;
    const zR1 = zR0 + 1.6;
    const yEnd = GR.y - 0.78; // (a soleira da boca do salão, 2 cm acima do patamar de lá)
    const zL = GR.z - hw;
    BC.stone(D, top - yEnd + 0.6, 0.3, M.wall, xa + D / 2, (yEnd - 0.3 + top + 0.3) / 2, zL - 0.15); // a parede da esquerda (reta)
    {
      const L = Math.hypot(xb - xa, zR1 - zR0);
      const th = Math.atan2(zR1 - zR0, xb - xa);
      const w = placedBox(L, top - yEnd + 0.9, 0.3, M.wall, (xa + xb) / 2 - Math.sin(th) * 0.15, (yEnd - 0.3 + top + 0.6) / 2, (zR0 + zR1) / 2 + Math.cos(th) * 0.15);
      w.rotation.y = -th;
      BC.add(w);
      BC.stone(0.42, top - yEnd + 0.9, 0.3, M.wall, xb + 0.2, (yEnd - 0.3 + top + 0.6) / 2, zR1 + 0.15); // (o trecho reto, dentro da parede do salão)
    }
    // o chão (desce até a boca) e o teto (sobe até o arco dela), na planta em trapézio; dos dois lados (de lá se vê o avesso)
    const quad = (pts: [number, number, number][], mat: THREE.MeshLambertMaterial) => {
      const g = new THREE.BufferGeometry();
      const [a, b, c, d] = pts;
      const pos = [...a, ...b, ...c, ...a, ...c, ...d];
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((_, i) => (i % 3 === 1 ? [] : [pos[i] / 1.2])), 2));
      g.computeVertexNormals();
      const m2 = mat.clone();
      m2.side = THREE.DoubleSide;
      return new THREE.Mesh(g, m2);
    };
    BC.add(quad([[xa, GR.y, zL], [xa, GR.y, zR0], [xb, yEnd, zR1], [xb, yEnd, zL]], M.dressed));
    BC.add(quad([[xb, yEnd, zL], [xb, yEnd, zR1], [xb + 0.42, yEnd, zR1], [xb + 0.42, yEnd, zL]], M.dressed));
    BC.add(quad([[xa, top, zL], [xb + 0.42, top + 0.3, zL], [xb + 0.42, top + 0.3, zR1], [xa, top, zR0]], M.ceil));
    for (const m of BC.flush(kit, false)) (m.userData.noPlan = true), (m.userData.noCollide = true), (m.userData.noShadow = true), (m.castShadow = false);
    // a teia no canto de cima da grade, do lado de dentro: o ar frio do salão a balança (a única coisa que se mexe ali; diz «tem um lugar grande lá»)
    gradeWeb = kit.web(X1 - 0.03, GR.y + GR.h - 0.5, GR.z - GR.w / 2 + 0.2, -1, 0, false, 0.42);
    gradeWeb.userData.noCollide = true;
  }
  // a tocha do desvio vai para a parede da DIREITA, junto do muro: acende a grade de lado e chega rasante na lisa (na face do muro, de frente, a
  // lisa clara puxava para o dourado, que no jogo é escrita acesa); a 3,3 m da tábua talhada, acima dela; por cima do muro, o brilho chama o curioso
  kit.torch(X1 - 0.05, 2.6, DV.z - 0.35, -1, 0, 0.9, 0xffa850, 16);

  // ── A LUZ ──
  kit.torch(X0 + 0.05, 2.4, -16.4, 1, 0, 0.6);
  kit.torch(X1 - 0.05, 2.4, -5.8, -1, 0, 1.3);
  kit.torch(-3.0, GAL + 1.9, Z1 - 0.05, 0, -1, 1.1);
  kit.torch(3.0, GAL + 1.9, Z1 - 0.05, 0, -1, 2.0);
  // (a tocha que ficava no fundo, em x -2,6, saiu: estava ABAIXO da tábua da porta e a 2,3 m dela, e a chama laranja ao lado dos soquetes que
  // piscam laranja competia com eles; a luz do fundo é a do lampião)
  for (const [x, y, z, nx, nz] of [[X0, 2.9, -16.4, 1, 0], [X1, 2.9, -5.8, -1, 0], [X1, 3.1, DV.z - 0.35, -1, 0], [-3.0, GAL + 2.4, Z1, 0, -1], [3.0, GAL + 2.4, Z1, 0, -1]] as const) soot(x, y, z, nx, nz, 0.6, 1.1);
  const fill = kit.light(BA.x, 5.6, BA.z + 2.6, 0xc4d0dc, 7);
  fill.range = 11;
  // o caminho gasto: do pé da escada à moldura, ao lugar de leitura, à frente dos pratos e à porta; um ramo para a tábua do fundo (ia-se ler de
  // perto) e um mais fraco que vira para o desvio (pouca gente ia lá)
  wear([[0, 1.2], [-4.0, 0.9], [-5.1, -0.6]], 1.1, GAL);
  wear([[-5.1, -7.4], [-4.4, -10.2], [-1.6, -8.9], [0.4, -9.4], [2.3, -9.8], [5.2, -11.0]], 1.2);
  wear([[0.4, -12.6], [0.2, -16.5]], 0.9);
  wear([[1.0, -17.0], [2.4, -18.4], [3.9, -18.6]], 0.6);
  kit.contact(BA.x, BA.z, 6.4, 1.8);
  kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);
  kit.web(X1 - 0.05, TETO - 1.0, GZ - 0.05, -1, 0, false, 0.8);

  // (desempenho) as faixas de desgaste e as manchas de fuligem da sala viram UM desenho cada (o mesmo material, paradas): eram 17 desenhos
  for (const ms of flat) {
    if (ms.length < 2) continue;
    const out = new THREE.Mesh(mergeGeometries(ms.map((m) => (m.updateMatrix(), m.geometry.clone().applyMatrix4(m.matrix))))!, ms[0].material);
    out.renderOrder = ms[0].renderOrder;
    out.userData.noCollide = true; // (decalques no chão e na parede)
    out.userData.noShadow = true;
    kit.group.add(out);
    for (const m of ms) (kit.group.remove(m), m.geometry.dispose());
  }
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  const solved = () => cestos.solved;
  let doorK = 0;
  const update = (dt: number, t: number) => {
    // (a arte) o lampião da roldana balança dois dedos; as chamas em quadros; a teia da grade no ar frio do salão
    for (const l of lamps) {
      l.pivot.rotation.x = l.amp * Math.sin(t * 0.55 + l.ph);
      l.pivot.rotation.z = l.amp * 0.8 * Math.sin(t * 0.43 + l.ph * 1.3);
      l.flame.material.map = kit.frames[Math.floor(t * 8 + l.ph * 3) % kit.frames.length];
    }
    if (gradeWeb) {
      const k = Math.sin(t * 1.1) * 0.6 + Math.sin(t * 2.7 + 1.3) * 0.4;
      gradeWeb.rotation.z = 0.06 * k;
      gradeWeb.scale.y = 1 + 0.04 * k;
    }
    cestos.update(dt, t);
    // os soquetes da porta: acesos a cada ignição (L2, DESIGN.md §159: os que faltam não piscam mais quando o dado espera num prato)
    socks.forEach((m, j) => {
      let k = 0;
      if (solved()) (m.color.setHex(0xffd36b), (k = 3));
      else if (j < cestos.used) (m.color.setHex(0xff7a2e), (k = 3));
      else m.color.setHex(0x2a1a14);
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
    // (narrador, 05/12: o que se sente da galeria. A nave é mais fria que a s15, e o ar do salão entra pela grade do desvio: a teia balança, a linha da
    // umidade sobe ali (a arte, §157.5). "Lá do fundo" é o fundo da sala e o fundo da Casa; "further in" e "el fondo" guardam o mesmo. Puxa o olho
    // para o fundo (a tábua da porta, o desvio), não diz nada da conta. Força 0. docs/cap2/textos.md, «O Ensaio»)
    subtitle: T('Ar frio, lá do fundo.', 'Cold air, from further in.', 'Aire frío, desde el fondo.'),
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
    ambience: { size: 0.9, drips: [{ x: 3.6, y: 0, z: GZ - 0.27 }] }, // (a gota do dreno da galeria)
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
    // (L3, DESIGN.md §159) a recusa: a balança e os cestos voltam ao começo; a folha p27 e o desvio da grade ficam
    recomecar: () => cestos.recomecar(),
    estado: () => ({ cestos: cestos.state().cestos, used: cestos.used, fase: cestos.fase, solved: solved() }),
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
// (o vão do desvio) uma caixa de pedra posta, que a sala gira antes de pôr no lote
function placedBox(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
