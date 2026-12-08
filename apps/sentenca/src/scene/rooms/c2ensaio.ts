// CAPÍTULO 2 · SALA 17 · O ENSAIO (3ª rodada, 06/12: refeita pela régua nova, docs/DIFICULDADE.md §15; DESIGN.md §165; PUZZLES.md, Sala 42;
// `tools/verify_c2_ensaio.mjs`). Fogo + Peso. A penúltima do capítulo: a antessala do salão de pesos, onde a Casa ensaiava a pesagem.
// A IDEIA: a Casa pesa DUAS VEZES. Na tábua da porta, duas linhas: «PENA E DADO IGUAL CRIME CONFIRMADO» e «PENA IGUAL CRIME E DADO CONFIRMADO».
// Cada vez que o dado de Peso descansa num prato, a Casa anota a linha daquele lado (o soquete dela acende: anotou, sem dizer se assentou); com as
// duas anotadas, ela julga as duas juntas (L2: só sim ou não; L3: errado, a recusa, e a sala inteira volta). As queimas não se desfazem: a 2ª
// pesagem carrega tudo o que se queimou para a 1ª, e a 1ª tem de ser escolhida pela 2ª. As suposições que caem: «o ensaio não conta», «pesa-se na
// ordem da porta» (a resposta pesa primeiro a linha de BAIXO), «queimar põe no prato de baixo» (o cesto em V vai para o OUTRO prato; o que pende do
// braço já pesa e, queimado, sai), e o peso do QUATRO, que só o FUNDO dele diz, quando ele cai e tomba (ler custa uma tentativa: na resposta ele
// fica pendurado nas duas pesagens). A s18 cobra o V e o braço de novo, em grande, com a viga da PENA e a lisa.
// A SALA (a planta, `planta_cap2.py`: 12 × 22 m, girada para o NORTE com a origem em (49, -1); o chão a -12): entra-se no ALTO (a galeria a -8, o
// corredor plano da porta da s16) e desce-se 4 m pela escada da parede da esquerda; a porta sai pela parede da DIREITA, a do salão de pesos, no chão.
// No canto do fundo à direita, atrás de um muro, um DESVIO: a GRADE na parede da direita, de onde se vê a Balança Grande da s18 lá embaixo
// (`views`), e o segredo da folha p27 (ficha 3.5): a tábua lisa com o soquete frio.
// A ARTE (cenógrafo, DESIGN.md §157.5): a ANTESSALA do salão de pesos, comprida, alta e fria; a luz só no que se lê (a lanterna no nicho da
// moldura, o lampião da roldana em cima da tábua da porta); as vigas e os barrotes; o banco do fundo; o dreno da galeria; o desvio com o vão escuro
// atrás da grade. (A máquina nova, as barras dos ganchos e as mãos de ferro dos braços são o funcional legível: a arte fina é do cenógrafo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, catenary, chainGeometry, corbel, pesoMats, perMeter, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { traces } from './dress';
import { cestoFechado, makeLisa, plaqueMat } from '../pesoCestos';
import { makeMovel } from '../pesoMovel';
import { ropeMat0 } from './c2lousapedra';
import { makeBurnLine } from '../burnline';
import { lisaMat } from './c2cestos';
import { shotGate, slopedWall, stairs } from './shell';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import type { Inscription } from '../inscription';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

// ── A SALA (tools/verify_c2_ensaio.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO (-12 no mundo); a galeria da entrada fica em
// `GAL` (de `GZ` a Z1, a sala inteira de largura). `porta`: na parede da direita, em `z`; a tábua dela na parede do FUNDO, em `tx`, alta, com as duas
// `linhas` (em `ys`) e um soquete à direita de cada uma. `balanca`: a balança (o motor do móbile, uma viga só): o prato C (o CRIME, à esquerda) e
// o P (a PENA, à direita); `alto` = até onde, acima da bandeja, o dado ainda está no prato. `crime`: o cesto fechado preso no prato C (`dx`, `dz`
// a partir do meio do prato) com a frase talhada na frente. `cestos`: os em V (`v`: o gancho de cada perna, em cima do lugar dele em cada prato,
// `spots`, a partir do meio do prato; queimada uma perna, o cesto balança para o gancho da outra e assenta no prato dela) e o do braço (`braco`: o
// prato de cujo braço ele pende, `dz` a partir do meio; `fundo`: a frase talhada no fundo, em linhas de dois). `pedras`: GRANDE e PEQUENO nos braços.
// `braco`: a mão de ferro (o comprimento `arm`, para fora do prato; `y` = o pé do que pende, a partir do alto da bandeja). `ganchoY`: os ganchos dos
// V; `barraY`: as barras de ferro de parede a parede que os seguram. `conf`: as confirmadas da moldura (parede da esquerda). `solucao`: a linha
// pesada primeiro (o índice em `porta.linhas`) e o estado de cada pesagem (`v`: o prato de cada V que caiu; `cai`: o que caiu dos braços).
// `desvio`, `grade`, `p27`: como eram (§157).
// prettier-ignore
const SALA = {"sala":{"X0":-6,"X1":6,"Z1":2,"Z0":-20,"TETO":7.5,"GAL":4,"GZ":0.4},"escada":{"x0":-6,"x1":-4.3,"zTop":0.4,"zPe":-6.6,"n":23},"porta":{"lado":"R","z":-11,"linhas":[["pena","e","dado","igual","crime","conf"],["pena","igual","crime","e","dado","conf"]],"tx":-0.2,"ys":[3.9,3.25],"size":0.26},"balanca":{"x":0.4,"z":-11,"hook":4.6,"desce":0.6,"braco":1.9,"thmax":0.1,"panY":0.95,"pan":{"w":2.2,"d":2.1},"dado_dz":0.7,"alto":0.45},"crime":{"peso":4,"w":0.95,"h":0.62,"d":0.46,"dx":-0.4,"dz":-0.15,"frase":[["crime","igual"],["n2","grande","conf"]],"size":0.15},"cesto":{"w":0.4,"h":0.36,"d":0.38},"ganchoY":5.0,"barraY":5.12,"cestos":[{"nome":"n1","peso":2,"v":["C","P"],"spots":{"C":[0.65,-0.3],"P":[-0.65,-0.3]}},{"nome":"n2","peso":8,"v":["C","P"],"spots":{"C":[-0.55,-0.82],"P":[0.55,-0.82]}},{"nome":"n3","peso":1,"v":["C","P"],"spots":{"C":[0.65,0.3],"P":[-0.65,0.3]}},{"nome":"n4","peso":9,"braco":"P","dz":0.4,"fundo":["n4","igual","n2","e","n3","conf"]}],"fundo":{"size":0.1,"passo":1.22},"pedras":[{"nome":"grande","peso":2,"braco":"C","dz":0,"w":0.46,"h":0.34,"d":0.34},{"nome":"pequeno","peso":1,"braco":"P","dz":-0.4,"w":0.3,"h":0.22,"d":0.24}],"braco":{"arm":1.55,"y":-0.3},"dado":2,"conf":[{"w":["n1","igual","n3","e","pequeno","conf"]},{"w":["n1","e","n3","igual","n3","pequeno","conf"]},{"w":["n2","igual","crime","e","crime","conf"]}],"moldura":{"x":-6,"zc":-10.8,"ys":[2.25,1.75,1.25],"size":0.21,"z0":-9.15,"z1":-12.45,"y0":0.78,"y1":2.78},"rotulos":{"crime":[-4.4,-9.6],"pena":[5.0,-9.6],"y":0.72,"size":0.24},"solucao":{"primeira":1,"S":{"v":{"n3":"C"},"cai":["pequeno"]},"T":{"v":{"n3":"C","n1":"P","n2":"C"},"cai":["pequeno","grande"]}},"desvio":{"x0":2.8,"z":-16.6,"esp":0.3,"h":3.6},"grade":{"z":-18.3,"w":2.0,"y":0.8,"h":2.0},"p27":{"lisa":{"x":3.85,"y":1.55,"w":1.3,"h":0.42,"size":0.2,"w_":["abrir","pedra","conf"]},"soquete":{"x":3.85,"y":0.98,"r":0.45},"nicho":{"x":5.15,"y":1.0,"w":0.46,"h":0.4,"d":0.3},"tabua":{"x":5.15,"y":2.05,"size":0.17,"w_":["condenado","crime","perg"]},"espera":0.9},"tempo":{"corda":0.8,"balanco":0.9,"leitura":0.6,"pesa":1.6,"escuro":2.5,"tomba":0.4},"queima":{"hit":0.2}}; // fim da SALA
type PId = 'C' | 'P';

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

// (a arte, §165.1) a geometria sem índice e sem uv, para juntar peças de ferro numa malha só
const keep0 = (g: THREE.BufferGeometry) => {
  const gg = g.index ? g.toNonIndexed() : g;
  if (gg.attributes.uv) gg.deleteAttribute('uv');
  return gg;
};
// (a arte, §165.1) a laje do fundo do QUATRO: ARDÓSIA, escura, fosca e sem grão (só um manchado largo e macio). No pixel, o que se lê do glifo é
// o fio de cal (o sulco escuro em volta tem meio pixel e some): na pedra de antes, o grão miúdo e claro (2 cm, o tamanho do fio) brigava com ele, e
// a luz do dado na mão deixava a laje meio clara. Escura e lisa, só a cal fica clara ali. (Não é a pedra polida da lisa: aquela é clara e fria)
let fundoM: THREE.MeshLambertMaterial | null = null;
const fundoMat = () => {
  if (fundoM) return fundoM;
  const N = 8;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 4421;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const v = r();
      g.fillStyle = v < 0.18 ? '#26241f' : v < 0.85 ? '#2b2924' : '#312e28';
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.LinearFilter; // (o manchado largo e macio: em pixel duro, o grão ficaria do tamanho do traço do glifo)
  t.minFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return (fundoM = new THREE.MeshLambertMaterial({ map: t }));
};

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

  // ══ A BALANÇA (pesoMovel.ts, uma viga só: o prato C, do CRIME, à esquerda; o P, da PENA, à direita) ══
  let solvedAt = -1;
  const CB = SALA.cesto;
  const movel = makeMovel(kit, ctx, M, {
    x: BA.x,
    z: BA.z,
    hook: BA.hook,
    root: { braco: BA.braco, thmax: BA.thmax, desce: BA.desce, l: { prato: 'C' }, r: { prato: 'P' } },
    panY: BA.panY,
    pan: BA.pan,
    dadoDz: BA.dado_dz,
    seed: 1720,
    alto: BA.alto,
  });
  const P = movel.pratos as Record<PId, (typeof movel.pratos)[string]>;
  const PIDS: PId[] = ['C', 'P'];

  // ── o CRIME: preso no prato C (a sapata de ferro chumbada), a frase talhada numa laje de pedra na frente dele (anda com o prato) ──
  const CR = SALA.crime;
  {
    const g = cestoFechado(M, CR.w, CR.h, CR.d, false);
    g.add(placed(new THREE.BoxGeometry(CR.w + 0.05, 0.035, CR.d + 0.05), M.iron, 0, 0.0175, 0));
    g.position.set(CR.dx, 0, CR.dz);
    P.C.g.add(g);
    const insW = (ws: string[], size: number) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
    const lw = Math.min(Math.max(...CR.frase.map((l) => insW(l, CR.size))) + 0.16, CR.w + 0.02);
    const lh = CR.frase.length * CR.size * 1.55 + 0.08;
    const fz = CR.dz + CR.d / 2 + 0.012;
    const slab = placed(new THREE.BoxGeometry(lw, lh, 0.025), plaqueMat(), CR.dx, CR.h * 0.52, fz);
    slab.userData.noCollide = true;
    P.C.g.add(slab);
    const tala = new THREE.Mesh(mergeGeometries([-1, 1].map((sy) => new THREE.BoxGeometry(lw + 0.04, 0.03, 0.03).toNonIndexed().translate(CR.dx, CR.h * 0.52 + sy * (lh / 2 + 0.005), fz + 0.004)))!, M.iron);
    tala.userData.noCollide = true;
    P.C.g.add(tala);
    P.C.g.updateMatrixWorld(true);
    CR.frase.forEach((ws, i) => {
      const wy = BA.panY + CR.h * 0.52 + lh / 2 - 0.04 - (i + 0.5) * CR.size * 1.55;
      const ins = kit.inscribe({ words: ws, x: P.C.x() + CR.dx, y: wy, z: BA.z + fz + 0.014, nx: 0, nz: 1, size: CR.size, age: 0.12, seed: 1731 + i * 3 });
      for (const p of ins.panels) P.C.g.attach(p.mesh);
    });
  }
  const crimeBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const placeCrime = () => {
    const p = P.C;
    crimeBox.min.set(p.x() + CR.dx - CR.w / 2, p.top(), p.z + CR.dz - CR.d / 2);
    crimeBox.max.set(p.x() + CR.dx + CR.w / 2, p.top() + CR.h, p.z + CR.dz + CR.d / 2 + 0.06);
  };
  placeCrime();

  // ── as cordas, as chamas, a plaqueta do nome (o desenho da s18) ──
  const ropeGeo = new THREE.BoxGeometry(0.035, 1, 0.035).translate(0, 0.5, 0);
  const UP = V(0, 1, 0);
  const setRope = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a);
    const len = d.length();
    m.visible = len > 0.02;
    if (!m.visible) return;
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
    m.scale.set(1, len, 1);
  };
  const flameSprite = () => {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    f.center.set(0.5, 0);
    f.scale.set(0.18, 0.26, 1);
    f.visible = false;
    kit.group.add(f);
    return f;
  };
  const mkRope = () => {
    const mat = ropeMat0().clone();
    const m = new THREE.Mesh(ropeGeo, mat);
    m.userData.noCollide = true; // (fina)
    kit.group.add(m);
    return { m, mat };
  };
  // a plaqueta de pedra escura com o NOME talhado, na frente do cesto (`g` já posto; a inscrição vai junto com `parent`)
  const namePlate = (parent: THREE.Object3D, w: number, h: number, d: number, word: string, x: number, y: number, z: number, seed: number) => {
    const pl = placed(new THREE.BoxGeometry(w * 0.78, h * 0.66, 0.02), plaqueMat(), 0, h * 0.48, d / 2 + 0.01);
    pl.userData.noCollide = true;
    parent.add(pl);
    parent.updateMatrixWorld(true);
    const ins = kit.inscribe({ words: [word], x, y: y + h * 0.48, z: z + d / 2 + 0.024, nx: 0, nz: 1, size: Math.min(0.2, h * 0.56), age: 0.12, seed, frame: true });
    for (const p of ins.panels) parent.attach(p.mesh);
  };

  // ── os CESTOS EM V: cada perna num gancho em cima do lugar do cesto num prato; as barras de ferro dos ganchos correm de parede a parede ──
  const HK = SALA.ganchoY;
  const Lv = HK - (BA.panY + CB.h + 0.06);
  type VState = 'hang' | 'swing' | 'down' | 'fall' | 'chao';
  interface VCesto {
    nome: string;
    peso: number;
    v: [PId, PId];
    spots: [[number, number], [number, number]];
    hooks: [THREE.Vector3, THREE.Vector3];
    ring0: THREE.Vector3;
    ring: THREE.Vector3;
    g: THREE.Group;
    legs: [THREE.Mesh, THREE.Mesh];
    legMat: [THREE.MeshLambertMaterial, THREE.MeshLambertMaterial];
    flames: [THREE.Sprite, THREE.Sprite];
    leg: ('ok' | 'burn' | 'gone')[];
    burnT: [number, number];
    state: VState;
    pan: PId | null;
    to: 0 | 1;
    off: [number, number];
    t: number;
    vy: number;
    u0: THREE.Vector3;
    box: Box;
  }
  const ironBars: THREE.BufferGeometry[] = [];
  const barZs = new Set<number>();
  const vcs: VCesto[] = [];
  SALA.cestos.forEach((c, i) => {
    if (!('v' in c) || !c.v) return;
    const v = c.v as [PId, PId];
    const sp = c.spots as unknown as Record<string, [number, number]>;
    const spots: [[number, number], [number, number]] = [sp[v[0]], sp[v[1]]];
    const hooks = v.map((id, k) => V(P[id].x() + spots[k][0], HK, P[id].z + spots[k][1])) as [THREE.Vector3, THREE.Vector3];
    for (const h of hooks) {
      barZs.add(Math.round(h.z * 100) / 100);
      ironBars.push(new THREE.BoxGeometry(0.04, SALA.barraY - 0.05 - h.y, 0.04).toNonIndexed().translate(h.x, (SALA.barraY - 0.05 + h.y) / 2, h.z));
      ironBars.push(new THREE.TorusGeometry(0.06, 0.016, 4, 8).toNonIndexed().translate(h.x, h.y - 0.03, h.z));
    }
    const D = hooks[0].distanceTo(hooks[1]);
    const ring0 = hooks[0].clone().add(hooks[1]).multiplyScalar(0.5);
    ring0.y = HK - Math.sqrt(Math.max(0, Lv * Lv - (D / 2) ** 2));
    const g = cestoFechado(M, CB.w, CB.h, CB.d, true);
    kit.group.add(g);
    g.position.set(ring0.x, ring0.y - 0.06 - CB.h, ring0.z);
    namePlate(g, CB.w, CB.h, CB.d, c.nome, ring0.x, ring0.y - 0.06 - CB.h, ring0.z, 1840 + i * 5);
    const a = mkRope();
    const b = mkRope();
    vcs.push({ nome: c.nome, peso: c.peso, v, spots, hooks, ring0, ring: ring0.clone(), g, legs: [a.m, b.m], legMat: [a.mat, b.mat], flames: [flameSprite(), flameSprite()], leg: ['ok', 'ok'], burnT: [0, 0], state: 'hang', pan: null, to: 0, off: [0, 0], t: 0, vy: 0, u0: V(0, -1, 0), box: { min: V(0, 0, 0), max: V(0, 0, 0) } });
  });
  const footOf = (c: VCesto) => c.ring.clone().add(V(0, -0.06 - CB.h, 0));
  const setVC = (c: VCesto) => {
    if (c.state === 'down' && c.pan) {
      const p = P[c.pan];
      c.ring.set(p.x() + c.off[0], p.top() + CB.h + 0.06, p.z + c.off[1]);
    } else if (c.state === 'hang') c.ring.copy(c.ring0);
    const f = footOf(c);
    c.g.position.copy(f);
    c.box.min.set(f.x - CB.w / 2, f.y, f.z - CB.d / 2);
    c.box.max.set(f.x + CB.w / 2, f.y + CB.h + 0.04, f.z + CB.d / 2 + 0.03);
    for (let k = 0; k < 2; k++) {
      const h = c.hooks[k];
      if (c.leg[k] === 'gone') setRope(c.legs[k], V(h.x, h.y - 0.45, h.z), V(h.x, h.y - 0.03, h.z));
      else setRope(c.legs[k], c.ring.clone().add(V(0, 0.04, 0)), V(h.x, h.y - 0.03, h.z));
    }
  };
  const resetVC = (c: VCesto) => {
    c.state = 'hang';
    c.pan = null;
    c.leg = ['ok', 'ok'];
    c.burnT = [0, 0];
    c.t = 0;
    c.vy = 0;
    c.flames.forEach((f) => (f.visible = false));
    c.legMat.forEach((m) => m.color.setHex(0x8a7550));
    setVC(c);
  };
  vcs.forEach(resetVC);

  // ── o que pende dos BRAÇOS: a mão de ferro sai do gancho da ponta, para FORA do prato (no da PENA, em T, com dois ganchos) ──
  // O QUATRO é um cesto com uma frase talhada no FUNDO: pendurado, o fundo olha para o chão; queimada a corda, ele cai e CAPOTA para trás, e o
  // fundo fica para cima, lido de pé por quem chega na frente, com a luz de cima (de pé e rente ao chão, ele ficava no escuro). O pivô do grupo
  // dele é o meio do cesto; o corpo vai num grupo dentro
  const BR = SALA.braco;
  type BState = 'hang' | 'burn' | 'fall' | 'tomba' | 'chao';
  interface BItem {
    nome: string;
    peso: number;
    pan: PId;
    side: -1 | 1;
    dz: number;
    w: number;
    h: number;
    d: number;
    g: THREE.Group;
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    flame: THREE.Sprite;
    state: BState;
    t: number;
    vy: number;
    foot: THREE.Vector3;
    box: Box;
    tomba: boolean;
  }
  const items: { nome: string; peso: number; pan: PId; dz: number; w: number; h: number; d: number; cesto: boolean; fundo?: string[] }[] = [
    ...SALA.cestos.filter((c) => 'braco' in c && c.braco).map((c) => ({ nome: c.nome, peso: c.peso, pan: (c as { braco: string }).braco as PId, dz: (c as { dz: number }).dz, w: CB.w, h: CB.h, d: CB.d, cesto: true, fundo: (c as { fundo?: string[] }).fundo })),
    ...SALA.pedras.map((p) => ({ nome: p.nome, peso: p.peso, pan: p.braco as PId, dz: p.dz, w: p.w, h: p.h, d: p.d, cesto: false })),
  ];
  for (const id of PIDS) {
    const its = items.filter((it) => it.pan === id);
    if (!its.length) continue;
    const side = id === 'C' ? -1 : 1;
    // (a arte, §165.1) a MÃO DE FERRO forjada: o braço sai de uma braçadeira no nó das correntes e tem embaixo uma MÃO-FRANCESA curva (um quarto
    // de arco, de uma haste que desce do nó até perto da ponta), com uma voluta em cada ponta. Reta e na altura da viga, ela lia como a viga mais
    // comprida; com o arco embaixo, lê como um braço preso ao prato. Na ponta, o gancho de cada coisa (no da PENA, a travessa em T). O ponto da
    // corda (`braceTop`) não mudou
    const yb = P[id].drop - 0.14;
    const A = BR.arm;
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => parts.push(keep0(g).translate(x, y, z));
    // o braço: mais grosso no pé, afinando para a ponta (dois lances), e a braçadeira no nó
    put(new THREE.BoxGeometry(A * 0.55, 0.075, 0.065), (side * A * 0.55) / 2, yb, 0);
    put(new THREE.BoxGeometry(A * 0.47, 0.055, 0.05), side * (A * 0.55 + (A * 0.47) / 2), yb, 0);
    put(new THREE.BoxGeometry(0.16, 0.13, 0.15), 0, yb, 0);
    // a haste que desce do nó e a mão-francesa curva (do pé da haste até 60 % do braço)
    const HB = 0.55;
    const AB = A * 0.6;
    put(new THREE.BoxGeometry(0.05, HB, 0.05), 0, yb - HB / 2, 0);
    const NS = 8;
    for (let k = 0; k < NS; k++) {
      const t0 = (k / NS) * (Math.PI / 2);
      const t1 = ((k + 1) / NS) * (Math.PI / 2);
      const p0 = [side * AB * Math.sin(t0), yb - HB * Math.cos(t0)];
      const p1 = [side * AB * Math.sin(t1), yb - HB * Math.cos(t1)];
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      parts.push(keep0(new THREE.BoxGeometry(L + 0.012, 0.042, 0.04)).rotateZ(Math.atan2(p1[1] - p0[1], p1[0] - p0[0])).translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0));
    }
    // as volutas: no pé da haste (enrolada para dentro) e na ponta do braço (enrolada para cima, depois do gancho)
    parts.push(keep0(new THREE.TorusGeometry(0.06, 0.016, 4, 10, Math.PI * 1.4)).rotateZ(side < 0 ? 0 : Math.PI).translate(-side * 0.06, yb - HB, 0));
    parts.push(keep0(new THREE.TorusGeometry(0.05, 0.014, 4, 10, Math.PI * 1.4)).rotateZ(side < 0 ? Math.PI * 0.6 : -Math.PI * 1.0).translate(side * (A + 0.07), yb + 0.05, 0));
    // os ganchos (a travessa em T quando são dois): o olhal e a curva aberta para fora
    const dzs = its.map((it) => it.dz);
    if (Math.max(...dzs) - Math.min(...dzs) > 0.01) {
      put(new THREE.BoxGeometry(0.055, 0.055, Math.max(...dzs) - Math.min(...dzs) + 0.1), side * A, yb, (Math.max(...dzs) + Math.min(...dzs)) / 2);
      for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.07, 0.07, 0.03), side * A, yb, (s > 0 ? Math.max(...dzs) : Math.min(...dzs)) + s * 0.065);
    }
    for (const dz of dzs) {
      put(new THREE.BoxGeometry(0.03, 0.07, 0.03), side * A, yb - 0.055, dz);
      parts.push(keep0(new THREE.TorusGeometry(0.035, 0.012, 4, 8, Math.PI * 1.5)).rotateY(Math.PI / 2).rotateX(Math.PI * 0.25).translate(side * A, yb - 0.115, dz));
    }
    const m = new THREE.Mesh(mergeGeometries(parts)!, M.iron);
    m.userData.noCollide = true; // (alto, perto do gancho da ponta)
    m.castShadow = true;
    P[id].g.add(m);
  }
  let fundo: Inscription[] = [];
  let fundoAt: THREE.Vector3 | null = null; // (testes) o meio do fundo do QUATRO tombado
  const bis: BItem[] = [];
  items.forEach((it, i) => {
    const side: -1 | 1 = it.pan === 'C' ? -1 : 1;
    const p = P[it.pan];
    const foot = V(p.x() + side * BR.arm, p.top() + BR.y, p.z + it.dz);
    const g = new THREE.Group();
    kit.group.add(g);
    const tomba = !!it.fundo;
    // (o pivô: no meio do pé, ou, no que capota, no meio do cesto)
    const body = new THREE.Group();
    if (tomba) body.position.y = -it.h / 2;
    g.add(body);
    g.position.set(foot.x, foot.y + (tomba ? it.h / 2 : 0), foot.z);
    g.updateMatrixWorld(true);
    if (it.cesto) {
      const c = cestoFechado(M, it.w, it.h, it.d, true);
      body.add(c);
      namePlate(body, it.w, it.h, it.d, it.nome, foot.x, foot.y, foot.z, 1870 + i * 5);
    } else {
      // a PEDRA: o bloco de pedra lavrada com o rótulo talhado na frente (GRANDE ou PEQUENO) e a argola de ferro em cima
      const s = placed(new THREE.BoxGeometry(it.w, it.h, it.d), M.dressed, 0, it.h / 2, 0);
      s.castShadow = true;
      s.userData.noCollide = true;
      body.add(s);
      const r = placed(new THREE.TorusGeometry(0.045, 0.014, 5, 10), M.iron, 0, it.h + 0.05, 0);
      r.userData.noCollide = true;
      body.add(r);
      body.updateMatrixWorld(true);
      const ins = kit.inscribe({ words: [it.nome], x: foot.x, y: foot.y + it.h * 0.5, z: foot.z + it.d / 2 + 0.012, nx: 0, nz: 1, size: Math.min(0.2, it.h * 0.62), age: 0.15, seed: 1880 + i * 3, frame: true });
      for (const pp of ins.panels) body.attach(pp.mesh);
    }
    if (it.fundo) {
      // O FUNDO: a laje com a frase em linhas de dois, feita como se fosse a frente e girada um quarto de volta para baixo.
      // (a arte, §165.1) a laje é de ARDÓSIA escura e lisa (`fundoMat`), rente ao fundo (antes ficava 2 cm fora dele) e do tamanho do fundo inteiro,
      // com um friso de ferro em volta; as linhas mais juntas (`passo`) deixam o glifo 25 % maior no MESMO fundo (o cesto não cresce: um cesto maior
      // diria que pesa mais), e a cal menos lascada (`age`)
      const FS = SALA.fundo.size;
      const FP = SALA.fundo.passo * FS;
      const fg = new THREE.Group();
      fg.position.y = it.h / 2;
      body.add(fg);
      fg.updateMatrixWorld(true);
      const zb = it.h / 2; // (do meio do cesto até o fundo: a frente local de `fg` vira o fundo)
      const pl = placed(new THREE.BoxGeometry(it.w - 0.01, it.d - 0.01, 0.008), fundoMat(), 0, 0, zb + 0.004);
      pl.userData.noCollide = true;
      fg.add(pl);
      const lip = new THREE.Mesh(
        mergeGeometries(
          [
            [it.w + 0.012, 0.022, 0, (it.d + 0.001) / 2],
            [it.w + 0.012, 0.022, 0, -(it.d + 0.001) / 2],
            [0.022, it.d, (it.w + 0.001) / 2, 0],
            [0.022, it.d, -(it.w + 0.001) / 2, 0],
          ].map(([w, d, x, y]) => keep0(new THREE.BoxGeometry(w, d, 0.014)).translate(x, y, zb + 0.007)),
        )!,
        M.ironDark,
      );
      lip.userData.noCollide = true;
      fg.add(lip);
      fg.updateMatrixWorld(true);
      const rows: string[][] = [];
      for (let k = 0; k < it.fundo.length; k += 2) rows.push(it.fundo.slice(k, k + 2));
      fundo = rows.map((ws, k) => {
        const ins = kit.inscribe({ words: ws, x: foot.x, y: foot.y + it.h / 2 + ((rows.length - 1) / 2 - k) * FP, z: foot.z + zb + 0.016, nx: 0, nz: 1, size: FS, age: 0.08, seed: 1891 + k * 3 });
        for (const pp of ins.panels) fg.attach(pp.mesh);
        return ins;
      });
      fg.rotation.x = Math.PI / 2; // (a frente vira o fundo: olha para o chão)
    }
    const r = mkRope();
    bis.push({ nome: it.nome, peso: it.peso, pan: it.pan, side, dz: it.dz, w: it.w, h: it.h, d: it.d, g, rope: r.m, ropeMat: r.mat, flame: flameSprite(), state: 'hang', t: 0, vy: 0, foot, box: { min: V(0, 0, 0), max: V(0, 0, 0) }, tomba });
  });
  const braceTop = (b: BItem) => {
    const p = P[b.pan];
    return V(p.x() + b.side * BR.arm, p.top() + p.drop - 0.2, p.z + b.dz);
  };
  const tombK = (b: BItem) => (b.state === 'chao' ? 1 : b.state === 'tomba' ? Math.min(1, b.t / TQ.tomba) : 0);
  const setBI = (b: BItem) => {
    if (b.state === 'hang' || b.state === 'burn') {
      const p = P[b.pan];
      b.foot.set(p.x() + b.side * BR.arm, p.top() + BR.y, p.z + b.dz);
    }
    const k = b.tomba ? tombK(b) : 0;
    const e = k * k * (3 - 2 * k);
    if (b.tomba) {
      // capotando: do pé (no chão) rola para trás por cima da aresta e assenta de boca para baixo, um cesto atrás
      b.g.position.set(b.foot.x, b.foot.y + b.h / 2 + Math.sin(Math.PI * e) * 0.18, b.foot.z - b.d * e);
      b.g.rotation.x = -Math.PI * e;
    } else b.g.position.set(b.foot.x, b.foot.y, b.foot.z);
    if (b.tomba && k >= 1) {
      b.box.min.set(b.foot.x - b.w / 2, b.foot.y, b.foot.z - b.d * 1.5);
      b.box.max.set(b.foot.x + b.w / 2, b.foot.y + b.h + 0.04, b.foot.z - b.d / 2 + 0.02);
    } else {
      b.box.min.set(b.foot.x - b.w / 2, b.foot.y, b.foot.z - b.d / 2);
      b.box.max.set(b.foot.x + b.w / 2, b.foot.y + b.h + 0.04, b.foot.z + b.d / 2 + 0.02);
    }
    const top = braceTop(b);
    if (b.state === 'hang' || b.state === 'burn') setRope(b.rope, b.foot.clone().add(V(0, b.h + 0.08, 0)), top);
    else setRope(b.rope, V(top.x, top.y - 0.35, top.z), top); // (queimada: sobra um toco no braço)
  };
  const showFundo = (on: boolean) => {
    for (const fundoIns of fundo) {
      if (on) fundoIns.hidden = false;
      else fundoIns.hidden = true;
    }
  };
  const resetBI = (b: BItem) => {
    b.state = 'hang';
    b.t = 0;
    b.vy = 0;
    b.flame.visible = false;
    b.ropeMat.color.setHex(0x8a7550);
    setBI(b);
    if (b.tomba) {
      showFundo(false);
      for (const fi of fundo) fi.normal.set(0, 0, 1);
    }
  };
  bis.forEach(resetBI);
  {
    // as barras de ferro dos ganchos, de parede a parede (a pedra as segura: chumbadas nas paredes da esquerda e da direita)
    for (const z of barZs) ironBars.push(new THREE.BoxGeometry(X1 - X0, 0.1, 0.09).toNonIndexed().translate((X0 + X1) / 2, SALA.barraY, z));
    for (const g of ironBars) if (g.attributes.uv) g.deleteAttribute('uv');
    const m = new THREE.Mesh(mergeGeometries(ironBars)!, M.ironDark);
    m.userData.noCollide = true; // (alto, acima de onde o dado chega)
    m.castShadow = true;
    kit.group.add(m);
    for (const z of barZs) boxes.push({ min: V(X0, SALA.barraY - 0.05, z - 0.05), max: V(X1, SALA.barraY + 0.05, z + 0.05) });
  }
  {
    // (a arte, §165.1) AS BARRAS DOS GANCHOS como peça de ferraria: 12 m de ferro não se seguram só nas pontas. A borda clara em cima (a da viga da
    // balança: de baixo, a barra lê como ferro e não como um risco escuro no teto); nas paredes, a chapa chumbada com dois cravos e um coxim de
    // pedra embaixo das três; e quatro PENDURAIS: duas chapas descem pelas faces da viga de pedra, aparafusadas nela, até uma travessa deitada por
    // cima das três barras. Dois deles caem bem em cima dos ganchos do UM e do TRÊS (o gancho pende de onde a viga segura). Tudo acima de 5 m: longe
    // dos arremessos (o Fogo chega a ~3,6 m) e da linha do olho até a tábua da porta (passa a ~4,7 m ali, vindo da galeria)
    const BY = SALA.barraY;
    const zs = [...barZs].sort((a, b) => a - b);
    const zA = zs[0] - 0.05;
    const zB = zs[zs.length - 1] + 0.05;
    const iron: THREE.BufferGeometry[] = [];
    const ironD: THREE.BufferGeometry[] = [];
    const put = (arr: THREE.BufferGeometry[], g: THREE.BufferGeometry, x: number, y: number, z: number) => arr.push(keep0(g).translate(x, y, z));
    for (const z of zs) put(iron, new THREE.BoxGeometry(X1 - X0, 0.022, 0.1), (X0 + X1) / 2, BY + 0.06, z);
    // nas paredes: as chapas, os cravos e o coxim de pedra
    for (const [xw, s] of [[X0, 1], [X1, -1]] as const) {
      for (const z of zs) {
        put(iron, new THREE.BoxGeometry(0.03, 0.26, 0.2), xw + s * 0.015, BY, z);
        for (const dy of [-0.08, 0.08]) put(ironD, new THREE.BoxGeometry(0.04, 0.045, 0.045), xw + s * 0.04, BY + dy, z);
      }
      B.stone(0.26, 0.16, zB - zA + 0.3, M.dressed, xw + s * 0.13, BY - 0.13, (zA + zB) / 2);
      boxes.push({ min: V(Math.min(xw, xw + s * 0.26), BY - 0.21, zA - 0.15), max: V(Math.max(xw, xw + s * 0.26), BY - 0.05, zB + 0.15) });
    }
    // os pendurais (na viga da balança, z de BA.z - 0.25 a BA.z + 0.25; o fundo dela a TETO - 0,6)
    const vb = TETO - 0.6;
    for (const x of [-4.0, BA.x - BA.braco + 0.65, BA.x + BA.braco - 0.65, 4.5]) {
      put(ironD, new THREE.BoxGeometry(0.06, 0.035, zB - zA + 0.08), x, BY + 0.088, (zA + zB) / 2); // a travessa, deitada nas barras
      for (const fz of [BA.z - 0.262, BA.z + 0.262]) {
        put(ironD, new THREE.BoxGeometry(0.06, vb + 0.24 - (BY + 0.1), 0.022), x, (vb + 0.24 + BY + 0.1) / 2, fz);
        put(iron, new THREE.BoxGeometry(0.06, 0.06, 0.03), x, vb + 0.14, fz + Math.sign(fz - BA.z) * 0.012); // a cabeça do parafuso na viga
      }
    }
    for (const [arr, mat] of [[iron, M.iron], [ironD, M.ironDark]] as const) {
      const m = new THREE.Mesh(mergeGeometries(arr)!, mat);
      m.userData.noCollide = true; // (alto: acima de onde o dado chega; o coxim tem caixa)
      m.castShadow = true;
      kit.group.add(m);
    }
  }
  {
    // (a arte, §165.1) OS PRATOS MAIORES: 2,2 × 2,1 m de chapa pedem a ferragem de uma peça grande. Por baixo da borda, uma saia de ferro (o prato
    // fica com espessura de bandeja forjada e não de folha); nos quatro cantos, uma cantoneira com a argola onde a corrente prende. Nada em cima do
    // lugar dos cestos, do CRIME e do dado (as cantoneiras ficam a mais de 0,85 m do meio, fora deles); visual só (a caixa é a do prato)
    const PW = BA.pan.w;
    const PD = BA.pan.d;
    for (const id of PIDS) {
      const parts: THREE.BufferGeometry[] = [];
      const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => parts.push(keep0(g).translate(x, y, z));
      for (const s of [-1, 1]) {
        put(new THREE.BoxGeometry(PW, 0.07, 0.025), 0, -0.095, s * (PD / 2 - 0.013));
        put(new THREE.BoxGeometry(0.025, 0.07, PD), s * (PW / 2 - 0.013), -0.095, 0);
      }
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        parts.push(keep0(new THREE.BoxGeometry(0.2, 0.014, 0.2)).rotateY(Math.PI / 4).translate(sx * (PW / 2 - 0.07), 0.057, sz * (PD / 2 - 0.07)));
        parts.push(keep0(new THREE.TorusGeometry(0.035, 0.011, 4, 8)).rotateY(Math.atan2(sx, sz) + Math.PI / 2).translate(sx * (PW / 2 - 0.05), 0.095, sz * (PD / 2 - 0.05)));
      }
      const m = new THREE.Mesh(mergeGeometries(parts)!, M.iron);
      m.userData.noCollide = true; // (a caixa do prato é a do motor)
      m.castShadow = true;
      P[id].g.add(m);
    }
  }

  // os RÓTULOS: CRIME à esquerda, PENA à direita, por fora do que pende dos braços (as pedrinhas da s15)
  const RO = SALA.rotulos;
  for (const [w, [x, z]] of [['crime', RO.crime], ['pena', RO.pena]] as const) {
    B.stone(0.5, 0.95, 0.3, M.dressed, x, 0.475, z);
    B.stone(0.58, 0.08, 0.38, M.dressed, x, 0.99, z);
    kit.solid(new THREE.Box3(V(x - 0.29, 0, z - 0.19), V(x + 0.29, 1.03, z + 0.19)));
    kit.inscribe({ words: [w], x, y: RO.y, z: z + 0.155, nx: 0, nz: 1, size: RO.size, age: 0.12, seed: 1731 + w.length, frame: true });
    // (a arte, §165.1) o marco assentado no chão: a sombra de contato e o pé úmido (a sala é molhada; a pedra bebe a água do chão)
    kit.contact(x, z, 0.85, 0.6);
    kit.damp(x, 0.32, z + 0.152, 0, 1, 0.5);
  }

  // ══ A MOLDURA (parede da esquerda, depois da escada): as três confirmadas, uma embaixo da outra ══
  const MO = SALA.moldura;
  {
    const zc = (MO.z0 + MO.z1) / 2;
    const w = MO.z0 - MO.z1;
    // (a arte, §165.1) uma coluna só: a moldura encolheu para caber nas três linhas (era a de duas colunas, de 5,9 m) e ganhou as ombreiras dos
    // lados; o fundo dela é uma laje inteira (`mono`, sem as juntas da cantaria passando por trás dos glifos)
    B.stone(0.08, MO.y1 - MO.y0, w, M.mono, X0 + 0.04, (MO.y0 + MO.y1) / 2, zc);
    B.stone(0.16, 0.1, w + 0.1, M.dressed, X0 + 0.08, MO.y1 + 0.05, zc);
    B.stone(0.16, 0.1, w + 0.1, M.dressed, X0 + 0.08, MO.y0 - 0.05, zc);
    for (const s of [-1, 1]) B.stone(0.14, MO.y1 - MO.y0, 0.12, M.dressed, X0 + 0.07, (MO.y0 + MO.y1) / 2, zc + s * (w / 2 - 0.06));
    boxes.push({ min: V(X0, MO.y0 - 0.1, MO.z1 - 0.05), max: V(X0 + 0.16, MO.y1 + 0.1, MO.z0 + 0.05) });
    rects.push([X0, MO.z1 - 0.05, X0 + 0.2, MO.z0 + 0.05]);
  }
  SALA.conf.forEach((f, i) => kit.inscribe({ words: f.w, x: X0 + 0.085, y: MO.ys[i], z: MO.zc, nx: 1, nz: 0, size: MO.size, age: 0.12, seed: 1743 + i * 7 }));

  // ══ A TÁBUA DA PORTA, na parede do fundo, alta: as duas linhas, cada uma com o soquete dela à direita (acende quando a Casa anota a pesagem
  // daquela linha; dourado quando aceita) ══
  const PS = PO.size;
  const lineW = (n: number) => n * 124 * (PS / 96) + (n - 1) * PS * 0.55;
  const LW = Math.max(...PO.linhas.map((l) => lineW(l.length)));
  const tabX0 = PO.tx - LW / 2 - 0.25;
  const tabX1 = PO.tx + LW / 2 + 0.75;
  const tabC = (tabX0 + tabX1) / 2;
  const tyc = (PO.ys[0] + PO.ys[1]) / 2;
  // (a arte, §165.1) a tábua larga é uma laje inteira (`mono`: sem as juntas da cantaria atrás dos glifos), com um filete talhado entre as duas
  // linhas: cada linha e o soquete dela ficam num registro só
  B.stone(tabX1 - tabX0, 1.15, 0.04, M.mono, tabC, tyc, Z0 + 0.012);
  B.stone(tabX1 - tabX0 - 0.2, 0.035, 0.03, M.dressed, tabC, tyc, Z0 + 0.047);
  B.stone(tabX1 - tabX0 + 0.2, 0.08, 0.13, M.dressed, tabC, tyc + 0.615, Z0 + 0.065);
  B.stone(tabX1 - tabX0 + 0.1, 0.06, 0.1, M.dressed, tabC, tyc - 0.605, Z0 + 0.05);
  boxes.push({ min: V(tabX0 - 0.1, tyc + 0.575, Z0), max: V(tabX1 + 0.1, tyc + 0.655, Z0 + 0.13) }, { min: V(tabX0 - 0.05, tyc - 0.635, Z0), max: V(tabX1 + 0.05, tyc - 0.575, Z0 + 0.1) });
  // de que lado o dado pesa em cada linha (o DADO do lado da PENA ou do CRIME; o verificador lê o mesmo)
  const LIN = PO.linhas.map((ws) => {
    const w = ws.filter((x) => x !== 'conf');
    const i = w.indexOf('igual');
    const pena = w.indexOf('pena') < i;
    const dado = w.indexOf('dado') < i;
    return { ws, dado: (pena === dado ? 'P' : 'C') as PId };
  });
  const lineOf = (pid: PId) => LIN.findIndex((l) => l.dado === pid);
  const portaLines = PO.linhas.map((ws, i) => {
    const ins = kit.inscribe({ words: ws, x: PO.tx, y: PO.ys[i], z: Z0 + 0.045, nx: 0, nz: 1, size: PS, age: 0.12, seed: 1751 + i * 4, frame: true });
    return makeBurnLine(kit, ins, { size: PS, hold: () => ctx.dark() > 0.3, seed: 1753 + i * 4, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });
  });
  const socks: THREE.MeshBasicMaterial[] = [];
  const sockGlow: ReturnType<Kit['light']>[] = [];
  PO.linhas.forEach((_, j) => {
    const sx = PO.tx + LW / 2 + 0.42;
    const sy = PO.ys[j];
    kit.box(0.28, 0.28, 0.12, kit.stone, sx, sy, Z0 + 0.06, false);
    boxes.push({ min: V(sx - 0.14, sy - 0.14, Z0), max: V(sx + 0.14, sy + 0.14, Z0 + 0.12) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.1, 6), m);
    dot.position.set(sx, sy, Z0 + 0.125);
    dot.userData.noCollide = true;
    kit.group.add(dot);
    // (a arte, §165.1) o aro de ferro do soquete: de longe, o soquete apagado lê como soquete (um furo com aro) e não como um quadrado escuro
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 4, 12), M.iron);
    aro.position.set(sx, sy, Z0 + 0.124);
    aro.userData.noCollide = true;
    kit.add(aro, false);
    socks.push(m);
    sockGlow.push(kit.light(sx, sy, Z0 + 0.35, 0xff7a2e, 0)); // (o soquete aceso acende a pedra em volta: de longe, o ponto vira brilho)
  });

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
      socket: { x: sockPos.x, y: sockPos.y - 0.12, z: sockPos.z, r: 0.35, autoAim: false }, // (§184: o soquete da p27 é segredo)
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
    const tBot = tyc - 0.635;
    for (const s of [-1, 1]) {
      const x = tabC + s * ((tabX1 - tabX0) / 2 - 0.4);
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
    const LX = tabC;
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
    const NZ = MO.zc;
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
  type Fase = 'livre' | 'pesa' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let solved = false;
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let releaseDie = false;
  let clock = 0;
  let prevState = ctx.die.state;
  let aimId = '';
  let lastAim = '';
  let lastAimT = -1;
  let lastPt: number[] | null = null; // (testes) o ponto da mira
  let lock = '';
  let touchId = '';
  let doorK = 0;
  // AS DUAS PESAGENS: `rec[l]` = a Casa anotou a linha `l` (e se a balança assentava naquele pouso), ou null; `pesouEm` = o prato em que o dado
  // já foi pesado desta vez (ele só pesa de novo depois de voltar para a mão)
  let rec: (boolean | null)[] = [null, null];
  let pesouEm: PId | null = null;
  const gate = shotGate(ctx.die);
  const ALLB: Box[] = [...boxes, ...kit.boxes, ...movel.boxes, crimeBox, ...vcs.map((c) => c.box), ...bis.map((b) => b.box)];
  const quieto = () => vcs.every((c) => (c.state === 'hang' || c.state === 'down' || c.state === 'chao') && !c.leg.includes('burn')) && bis.every((b) => b.state === 'hang' || b.state === 'chao');
  const loads = () => {
    const L: Record<PId, number> = { C: CR.peso, P: 0 };
    for (const c of vcs) if (c.state === 'down' && c.pan) L[c.pan] += c.peso;
    for (const b of bis) if (b.state === 'hang' || b.state === 'burn') L[b.pan] += b.peso;
    for (const id of PIDS) P[id].load = L[id];
  };
  loads();
  // o que cada prato pesa com o dado pousado em `on` (o dado pesa 2)
  const massas = (on: PId) => ({ C: P.C.load + (on === 'C' ? SALA.dado : 0), P: P.P.load + (on === 'P' ? SALA.dado : 0) });
  // AS CORDAS: cada perna de V (`nome:0`, `nome:1`, na ordem de `v`) e a corda de cada coisa de braço (`nome`); o segmento de cada uma agora
  interface Corda {
    id: string;
    a: THREE.Vector3;
    b: THREE.Vector3;
    vc?: VCesto;
    k?: 0 | 1;
    bi?: BItem;
  }
  const cordas = (): Corda[] => {
    const out: Corda[] = [];
    for (const c of vcs)
      for (const k of [0, 1] as const) {
        if (c.leg[k] !== 'ok' || c.state === 'fall' || c.state === 'chao') continue;
        out.push({ id: `${c.nome}:${k}`, a: c.ring.clone().add(V(0, 0.06, 0)), b: c.hooks[k].clone().add(V(0, -0.05, 0)), vc: c, k });
      }
    for (const b of bis) if (b.state === 'hang') out.push({ id: b.nome, a: b.foot.clone().add(V(0, b.h + 0.06, 0)), b: braceTop(b), bi: b });
    return out;
  };
  const segDist = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {
    const ab = b.clone().sub(a);
    const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()));
    return { d: a.clone().addScaledVector(ab, t).distanceTo(p), t };
  };
  const HIT = SALA.queima.hit;
  const tocou = (p: THREE.Vector3, r: number, lk: string) => {
    let best = '';
    let bd = Infinity;
    for (const c of cordas()) {
      if (lk && lk !== c.id) continue;
      const { d } = segDist(p, c.a, c.b);
      let hit = d < HIT + r * 0.3;
      // (a coisa de uma corda só: encostar nela também queima a corda dela, como na s15; o cesto em V tem duas cordas e não queima pelo corpo)
      if (!hit && c.bi) {
        const bx = c.bi.box;
        const m = 0.08 + r * 0.5;
        hit = p.x > bx.min.x - m && p.x < bx.max.x + m && p.y > bx.min.y - m && p.y < bx.max.y + m && p.z > bx.min.z - m && p.z < bx.max.z + m;
      }
      if (hit && d < bd) {
        bd = d;
        best = c.id;
      }
    }
    return best;
  };
  const burn = (id: string) => {
    const [nome, kk] = id.split(':');
    const c = vcs.find((q) => q.nome === nome);
    if (c && kk !== undefined) {
      const k = Number(kk) as 0 | 1;
      if (c.leg[k] !== 'ok') return false;
      c.leg[k] = 'burn';
      c.burnT[k] = 0;
    } else {
      const b = bis.find((q) => q.nome === nome);
      if (!b || b.state !== 'hang') return false;
      b.state = 'burn';
      b.t = 0;
    }
    ctx.sfx('ignite', `ensaio-${id}`);
    return true;
  };
  // a perna `k` acabou de queimar: o cesto balança para o gancho da outra e assenta no prato dela; sem as duas, cai no chão
  const legGone = (c: VCesto, k: 0 | 1) => {
    c.leg[k] = 'gone';
    c.flames[k].visible = false;
    ctx.sfx('ropeSnap'); // (a perna do cesto arrebenta; DESIGN.md §180)
    const j = (1 - k) as 0 | 1;
    if (c.state === 'hang') {
      if (c.leg[j] === 'ok' || c.leg[j] === 'burn') {
        c.state = 'swing';
        c.to = j;
        c.pan = c.v[j];
        c.off = c.spots[j];
        c.t = 0;
        c.u0 = c.ring.clone().sub(c.hooks[j]).normalize();
      } else {
        c.state = 'fall';
        c.vy = 0;
      }
    } else if (c.state === 'swing' && c.to === k) {
      c.state = 'fall';
      c.pan = null;
      c.vy = 0;
    }
    // ('down': a corda que segurava estava frouxa; queimada, o cesto fica no prato)
  };
  const landOn = (x: number, z: number): PId | null => {
    for (const id of PIDS) {
      const p = P[id];
      if (Math.abs(x - p.x()) < BA.pan.w / 2 - 0.12 && Math.abs(z - p.z) < BA.pan.d / 2 - 0.12) return id;
    }
    return null;
  };
  const resetAll = () => {
    vcs.forEach(resetVC);
    bis.forEach(resetBI);
    movel.reset();
    movel.dieFrozen = null;
    rec = [null, null];
    pesouEm = null;
    loads();
    placeCrime();
    fase = 'livre';
    ft = 0;
    readT = 0;
    failT = -1;
  };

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
    clock += dt;
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : '';
    if (d.state === 'hand') {
      lock = '';
      touchId = '';
      releaseDie = false;
      pesouEm = null;
    }
    prevState = d.state;
    // ── o dado de Fogo nas cordas (o toque anotado em `touchId`, ou o dado parado encostado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      const hit = touchId || tocou(d.pos, d.R, lock);
      if (hit && gate.take()) {
        if (solved || fase !== 'livre' || !burn(hit)) ctx.sfx('error');
      }
      touchId = '';
    }
    const run = ctx.paused() ? 0 : dt;
    // ── as pernas queimando; os cestos balançando, caindo, assentando ──
    for (const c of vcs) {
      for (const k of [0, 1] as const) {
        if (c.leg[k] !== 'burn') continue;
        c.burnT[k] += run;
        const kk = Math.min(1, c.burnT[k] / TQ.corda);
        const a = c.ring;
        const h = c.hooks[k];
        c.flames[k].visible = true;
        c.flames[k].material.map = kit.frame(t * 9 + k * 3 + c.peso);
        c.flames[k].position.set(a.x + (h.x - a.x) * kk, a.y + 0.06 + (h.y - a.y) * kk, a.z + (h.z - a.z) * kk + 0.03);
        c.legMat[k].color.setHex(kk > 0.5 ? 0x2a2018 : 0x5a4630);
        if (kk >= 1) legGone(c, k);
      }
      if (c.state === 'swing') {
        c.t += run;
        const k = Math.min(1, c.t / TQ.balanco);
        const e = 1 - Math.cos((k * Math.PI) / 2);
        const p = P[c.v[c.to]];
        const H = c.hooks[c.to];
        const end = V(p.x() + c.off[0], p.top() + CB.h + 0.06, p.z + c.off[1]);
        const u1 = end.clone().sub(H).normalize();
        const u = c.u0.clone().lerp(u1, e).normalize();
        c.ring.copy(H).addScaledVector(u, H.distanceTo(end) * (1 - e) + Lv * e);
        if (k >= 1) {
          c.state = 'down';
          ctx.sfx('weightDown');
        }
      } else if (c.state === 'fall') {
        c.vy += 14 * run;
        c.ring.y -= c.vy * run;
        const f = footOf(c);
        const id = landOn(f.x, f.z);
        const floor = id ? P[id].top() : 0;
        if (f.y <= floor) {
          if (id) {
            c.state = 'down';
            c.pan = id;
            c.off = [f.x - P[id].x(), f.z - P[id].z];
          } else {
            c.state = 'chao';
            c.ring.y = CB.h + 0.06;
          }
          ctx.sfx('weightDown');
        }
      }
      setVC(c);
    }
    for (const b of bis) {
      if (b.state === 'burn') {
        b.t += run;
        const kk = Math.min(1, b.t / TQ.corda);
        const top = braceTop(b);
        b.flame.visible = true;
        b.flame.material.map = kit.frame(t * 9 + b.peso * 2);
        b.flame.position.set(b.foot.x, b.foot.y + b.h + 0.06 + (top.y - b.foot.y - b.h) * kk, b.foot.z + 0.03);
        b.ropeMat.color.setHex(kk > 0.5 ? 0x2a2018 : 0x5a4630);
        if (kk >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          b.state = 'fall';
          b.vy = 0;
          b.flame.visible = false;
        }
      } else if (b.state === 'fall') {
        b.vy += 14 * run;
        b.foot.y -= b.vy * run;
        if (b.foot.y <= 0) {
          b.foot.y = 0;
          b.state = b.tomba ? 'tomba' : 'chao';
          b.t = 0;
          ctx.sfx('weightDown');
        }
      } else if (b.state === 'tomba') {
        b.t += run;
        if (b.t >= TQ.tomba) {
          b.state = 'chao';
          showFundo(true);
          // (onde a frase está agora, para a leitura: em cima, virada para o alto; o alto do texto para o fundo da sala)
          fundoAt = V(b.foot.x, b.h + 0.03, b.foot.z - b.d);
          fundo.forEach((fi, k) => {
            fi.center.set(b.foot.x, b.h + 0.03, fundoAt!.z - ((fundo.length - 1) / 2 - k) * SALA.fundo.size * SALA.fundo.passo);
            fi.normal.set(0, 1, 0);
          });
          ctx.sfx('weightDown');
        }
      }
      setBI(b);
    }
    // ── a corda sob a mira clareia (a ajuda de execução) ──
    for (const c of vcs) for (const k of [0, 1] as const) if (c.leg[k] === 'ok') c.legMat[k].color.setHex(aimId === `${c.nome}:${k}` ? 0xe0b878 : 0x8a7550);
    for (const b of bis) if (b.state === 'hang') b.ropeMat.color.setHex(aimId === b.nome ? 0xe0b878 : 0x8a7550);
    aimId = '';
    // ── a balança: as duas pesagens e o julgamento (L2: só sim ou não, e só no fim) ──
    loads();
    movel.update(dt);
    placeCrime();
    // JULGAMENTO
    if (fase === 'livre' && !solved) {
      const on = movel.dieOn() as PId | null;
      const parado = !releaseDie && on !== null && d.state === 'rest' && d.face === 2 && pesouEm !== on;
      if (parado && quieto()) {
        readT += run;
        if (readT > TQ.leitura) {
          readT = 0;
          pesouEm = on;
          // a Casa anota a linha daquele lado (o soquete dela acende); se já tinha anotado, a pesagem nova fica no lugar da velha
          const l = lineOf(on);
          const m = massas(on);
          rec[l] = m.C === m.P;
          ctx.sfx('plate');
          if (rec[0] !== null && rec[1] !== null) {
            // as duas anotadas: a Casa julga as duas juntas, sem destravar; só destrava quando aceita
            ft = 0;
            movel.dieFrozen = on;
            if (rec[0] && rec[1] && movel.assenta()) {
              fase = 'pesa';
              movel.show = true;
              movel.unlock();
            } else {
              fase = 'erro';
              failT = TQ.pesa;
            }
          }
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > TQ.pesa && movel.settled) {
        fase = 'certo';
        solved = true;
        solvedAt = 0;
        ctx.sfx('piece');
        ctx.sfx('door');
        portaLines.forEach((pl) => pl.set(true));
        door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        ctx.recusa({ secs: TQ.escuro }); // (L3: no escuro o motor chama o `recomecar` da sala)
      }
    }
    // FIM DO JULGAMENTO
    // os soquetes da porta: o de cada linha acende quando a Casa a anota (é o estado da máquina, não diz se assentou); dourados quando aceita
    socks.forEach((m, j) => {
      let k = 0;
      if (solved) (m.color.setHex(0xffd36b), (k = 3));
      else if (rec[j] !== null) (m.color.setHex(0xff7a2e), (k = 3));
      else m.color.setHex(0x2a1a14);
      sockGlow[j].intensity = k;
    });
    portaLines.forEach((pl) => pl.update(ctx.paused() ? 0 : dt, t));
    if (solvedAt >= 0) solvedAt += dt;
    doorK += ((solved && solvedAt > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    p27.update(dt, t);
  };

  // a mira de Fogo (a da s18): a corda mais perto do raio (ajuda de EXECUÇÃO: só clareia a corda apontada e leva o arremesso até ela). O dado de Fogo
  // sobe uns 2,3 m acima da mão (8,5 m/s, gravidade 16), e as pernas dos V sobem até os ganchos, a 5 m: o arremesso vai ao ponto ALCANÇÁVEL da corda
  // mais perto do que se aponta (perto do cesto, fora do nó onde as duas pernas se juntam). Uma corda sem ponto alcançável daqui não clareia
  const FV2 = 8.5 * 8.5;
  const FG = 16;
  const alcanca = (o: THREE.Vector3, q: THREE.Vector3) => {
    const X = Math.hypot(q.x - o.x, q.z - o.z);
    return X > 0.4 && q.y - (o.y - 0.35) <= FV2 / (2 * FG) - (FG * X * X) / (2 * FV2) - 0.2;
  };
  const longeDaOutra = (c: Corda, q: THREE.Vector3) => {
    if (!c.vc || c.k === undefined) return true;
    const j = (1 - c.k) as 0 | 1;
    if (c.vc.leg[j] !== 'ok') return true;
    return segDist(q, c.a, c.vc.hooks[j]).d >= 0.2;
  };
  // o arco do arremesso não bate em nada no caminho (o dado sai da MÃO: 0,6 m na direção do olhar, 0,3 m à direita, 0,26 m abaixo do olho)
  const arcoLivre = (o: THREE.Vector3, u: THREE.Vector3, q: THREE.Vector3) => {
    const H = Math.hypot(q.x - o.x, q.z - o.z);
    if (H < 0.8) return false;
    const fh = Math.hypot(u.x, u.z) || 1;
    const st = V(o.x + u.x * 0.6 + (-u.z / fh) * 0.3, o.y - 0.26, o.z + u.z * 0.6 + (u.x / fh) * 0.3);
    const dx = q.x - st.x;
    const dz = q.z - st.z;
    const dy = q.y - st.y;
    const X = Math.hypot(dx, dz);
    const disc = FV2 * FV2 - FG * (FG * X * X + 2 * dy * FV2);
    if (disc < 0) return false;
    const th = Math.atan((FV2 - Math.sqrt(disc)) / (FG * X));
    const vh = Math.sqrt(FV2) * Math.cos(th);
    const vy = Math.sqrt(FV2) * Math.sin(th);
    const Tt = X / vh;
    const N = Math.max(6, Math.ceil(X / 0.15));
    const R = 0.24;
    const tApex = Math.max(0, Math.min(Tt, vy / FG));
    const yTop = Math.max(st.y, q.y, st.y + vy * tApex - (FG * tApex * tApex) / 2);
    const ax0 = Math.min(st.x, q.x) - R;
    const ax1 = Math.max(st.x, q.x) + R;
    const az0 = Math.min(st.z, q.z) - R;
    const az1 = Math.max(st.z, q.z) + R;
    const ay0 = Math.min(st.y, q.y) - R;
    const near = ALLB.filter((b) => b.max.x > ax0 && b.min.x < ax1 && b.max.z > az0 && b.min.z < az1 && b.max.y > ay0 && b.min.y < yTop + R);
    for (let k = 0; k < N; k++) {
      const tt = (k / N) * Tt;
      const px = st.x + (dx / X) * vh * tt;
      const py = st.y + vy * tt - (FG * tt * tt) / 2;
      const pz = st.z + (dz / X) * vh * tt;
      if (Math.hypot(px - q.x, py - q.y, pz - q.z) < 0.4) break;
      for (const b of near) {
        const cx = Math.max(b.min.x, Math.min(px, b.max.x));
        const cy = Math.max(b.min.y, Math.min(py, b.max.y));
        const cz = Math.max(b.min.z, Math.min(pz, b.max.z));
        if ((px - cx) ** 2 + (py - cy) ** 2 + (pz - cz) ** 2 < R * R) return false;
      }
    }
    return true;
  };
  const fireAim = (o: THREE.Vector3, dir: THREE.Vector3) => {
    let best: THREE.Vector3 | null = null;
    let bt = Infinity;
    let bi = '';
    if (!solved && fase === 'livre')
      for (const c of cordas()) {
        const u = dir.clone().normalize();
        const w = c.b.clone().sub(c.a);
        const w0 = o.clone().sub(c.a);
        const Bq = u.dot(w);
        const Cq = w.dot(w);
        const Dq = u.dot(w0);
        const Eq = w.dot(w0);
        const den = Cq - Bq * Bq;
        if (den < 1e-8) continue;
        const s0 = Math.max(0, Math.min(1, (Eq - Bq * Dq) / den));
        const q0 = c.a.clone().addScaledVector(w, s0);
        const t0 = q0.clone().sub(o).dot(u);
        if (!(t0 > 0.3 && t0 < 14)) continue;
        if (o.clone().addScaledVector(u, t0).distanceTo(q0) > 0.22) continue; // (a mira está na corda)
        let q: THREE.Vector3 | null = null;
        let tries = 0;
        for (let s = Math.min(0.9, s0); s >= 0.02 && tries < 8; s -= 0.02) {
          const p = c.a.clone().addScaledVector(w, s);
          if (!alcanca(o, p) || !longeDaOutra(c, p)) continue;
          tries++;
          if (arcoLivre(o, u, p)) {
            q = p;
            break;
          }
        }
        if (!q) continue;
        if (t0 < bt) {
          bt = t0;
          bi = c.id;
          best = q;
        }
      }
    aimId = bi;
    lastAim = bi;
    lastAimT = clock;
    lastPt = best ? (best as THREE.Vector3).toArray().map((v) => +v.toFixed(2)) : null;
    return best;
  };
  const fireNear = (p: THREE.Vector3, r: number) => {
    if (!gate.ready() || solved || fase !== 'livre') return null;
    let best: THREE.Vector3 | null = null;
    let bd = r;
    for (const c of cordas()) {
      if (lock && lock !== c.id) continue;
      const { d, t } = segDist(p, c.a, c.b);
      if (d < bd) {
        bd = d;
        best = c.a.clone().lerp(c.b, Math.max(0.1, Math.min(0.9, t)));
      }
    }
    return best;
  };
  // o estado da resposta (o salvo de sala resolvida): a 2ª pesagem, com a 1ª já anotada
  const solucao = () => {
    const T2 = SALA.solucao.T;
    for (const c of vcs) {
      const to = (T2.v as Record<string, PId>)[c.nome];
      if (!to) continue;
      const j = c.v.indexOf(to) as 0 | 1;
      c.leg = [j === 0 ? 'ok' : 'gone', j === 1 ? 'ok' : 'gone'];
      c.state = 'down';
      c.pan = to;
      c.off = c.spots[j];
      setVC(c);
    }
    for (const b of bis) {
      if (!T2.cai.includes(b.nome)) continue;
      b.state = 'chao';
      b.foot.y = 0;
      setBI(b);
      if (b.tomba) showFundo(true);
    }
    rec = [true, true];
    loads();
    movel.dieFrozen = LIN[1 - SALA.solucao.primeira].dado;
    movel.force([0], false);
    movel.show = true;
    placeCrime();
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__ensaio = {
      state: () => ({
        fase,
        solved,
        rec: [...rec],
        pesouEm,
        quieto: quieto(),
        readT: +readT.toFixed(2),
        releaseDie,
        die: [ctx.die.state, ctx.die.face, ...ctx.die.pos.toArray().map((v) => +v.toFixed(2))],
        door: +doorK.toFixed(2),
        dieOn: movel.dieOn(),
        locked: movel.locked,
        load: { C: P.C.load, P: P.P.load },
        v: vcs.map((c) => `${c.nome}:${c.state}${c.pan ? '>' + c.pan : ''}:${c.leg.join(',')}`),
        b: bis.map((b) => `${b.nome}:${b.state}`),
        p27: p27.dbg(),
      }),
      // (testes) o meio de uma corda (local da sala): `nome:0`/`nome:1` (as pernas do V: 0 a do gancho em cima do CRIME, 1 a da PENA) ou o nome da
      // coisa de braço
      corda: (id: string) => {
        const c = cordas().find((q) => q.id === id);
        return c ? c.a.clone().lerp(c.b, 0.5).toArray() : null;
      },
      ropes: () => cordas().map((c) => ({ id: c.id, a: c.a.toArray(), b: c.b.toArray() })),
      pan: (id: PId) => [P[id].x(), P[id].top(), P[id].z + BA.dado_dz],
      aim: () => lastAim,
      mira: () => ({ id: lastAim, pt: lastPt, t: +(clock - lastAimT).toFixed(2) }),
      fundo: () => (fundoAt ? fundoAt.toArray() : null),
      burn: (id: string) => burn(id), // (testes) queimar uma corda direto, sem o arremesso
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
    boxes: ALLB,
    sockets: [...movel.sockets, p27.socket],
    interactables,
    // a GRADE do desvio dá para o salão de pesos: o motor desenha a s18 por aqui (DESIGN.md §136.1, `views`)
    views: [{ room: 'A Balança Grande', box: [X1 - 0.05, GR.y, GR.z - GR.w / 2, X1 + TW + 0.05, GR.y + GR.h, GR.z + GR.w / 2] }],
    ambience: { size: 0.9, drips: [{ x: 3.6, y: 0, z: GZ - 0.27 }] }, // (a gota do dreno da galeria)
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...movel.rects];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      // (o cesto pendurado baixo, no vão entre os pratos, e o que pende dos braços seguram quem passa)
      for (const c of vcs) if (c.state === 'hang' && c.box.min.y < 1.9) out.push([c.box.min.x - 0.1, c.box.min.z - 0.1, c.box.max.x + 0.1, c.box.max.z + 0.1]);
      for (const b of bis) out.push([b.box.min.x - 0.08, b.box.min.z - 0.08, b.box.max.x + 0.08, b.box.max.z + 0.08]);
      return out;
    },
    fireAim,
    fireNear,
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
      // o toque do Fogo nas cordas, a cada passo da física (DESIGN.md §133.2)
      const dd = ctx.die;
      if (!touchId && dd.face === 3 && dd.thrown && gate.ready()) touchId = tocou(p, r, lock);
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
    // o dado de Peso num prato (a pesagem) fica até ser recolhido; depois da recusa, volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && movel.dieOn() !== null,
    bonus: () => p27.open,
    exitReached: () => solved && ctx.player.pos.x > X1 + 1.2 && Math.abs(ctx.player.pos.z - PO.z) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    // (L3, DESIGN.md §159) a recusa: as pernas e as cordas refeitas, os cestos pendurados de novo, o QUATRO em pé, as duas pesagens esquecidas, a
    // balança travada no meio; a folha p27 e o nicho aberto ficam
    recomecar: () => {
      resetAll();
      releaseDie = true;
    },
    estado: () => ({ v: vcs.map((c) => `${c.nome}:${c.state}:${c.leg.join(',')}`), b: bis.map((b) => `${b.nome}:${b.state}`), rec: [...rec], fase, solved, locked: movel.locked }),
    reset() {
      resetAll();
      solved = false;
      releaseDie = false;
      doorK = 0;
      solvedAt = -1;
      door.setOpen(0);
      portaLines.forEach((pl) => pl.set(false, true));
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
    },
    skip() {
      // resolvida: a 2ª pesagem montada (o TRÊS e o DOIS no CRIME, o UM na PENA, o GRANDE e o PEQUENO no chão, o QUATRO pendurado), o dado pesou na
      // PENA, a balança no meio, as duas linhas acesas, a porta aberta
      solucao();
      fase = 'certo';
      solved = true;
      portaLines.forEach((pl) => pl.set(true, true));
      solvedAt = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
// (o vão do desvio) uma caixa de pedra posta, que a sala gira antes de pôr no lote
function placedBox(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
