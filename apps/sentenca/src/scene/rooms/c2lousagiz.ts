// CAPÍTULO 2 · SALA 13 · A LOUSA DE GIZ (docs/cap2/puzzles.md, ficha s13; `tools/verify_c2_lousa_giz.mjs`; DESIGN.md §140 e §175).
// Fogo + Peso + giz: ESCREVER UM VERBO NO CHÃO. A grade de placas da Lousa de Pedra (s5): placa afundada = PONTO; o Fogo queima a corda e o que
// ela segura cai e fica. E o giz que a Casa lê no chão (a regra da C8): um risco de giz de uma placa a outra = LINHA. No quadro da parede do fundo,
// o modelo JULGAR (os pontos 1, 3, 5, 7; as linhas 1-7 e 3-5, que se cruzam por cima do centro VAZIO) e a cópia (vazia até a Casa aceitar).
// A PEDRA CAI NO QUE ESTIVER EMBAIXO DELA: na placa (é ponto) ou numa peça de roda (é peso nela). Em cima de cada uma das nove placas pende uma coisa.
// DUAS RODAS (a regra da s3, `pesoRoda.ts`: o lado mais pesado desce; IGUAL, a peça FICA ONDE ESTÁ; o IGUAL talhado no eixo acende):
//  - a 1ª: o GRANDE do centro (na placa 4, embaixo) e o cesto A em cima da placa 3, com um PEQUENO; o curso é curto (o cesto em cima fica a 0,48 m:
//    embaixo dele não cabe o dado);
//  - a 2ª (§175): um GRANDE na placa 1 (embaixo: o ponto 1 já está escrito) e o cesto Q, VAZIO, no ar em cima da placa 2 (nunca chega nela).
// A Casa lê quando o dado de Peso descansa numa PLACA LIVRE e nada se mexe (a regra da s5: ele é o último ponto; num cesto ou em cima de uma peça,
// ela não lê). Certo: a cópia fica de ouro e a porta abre. Errado: a recusa (L3, §159): no escuro tudo volta e o giz do chão se apaga.
// Solução (o verificador prova que é a única): queimar a PEQUENA de cima do cesto A (2 = 2: IGUAL, nada mexe); a PEDRA DO CANTO 2 (cai no cesto Q:
// 2 = 2, IGUAL); a BARRA 5-7. O dado de Peso no cesto A e de volta (o cesto fica embaixo, o centro em cima); no cesto Q e de volta (o GRANDE da
// placa 1 sobe e fica: a placa 1 fica livre para o dado). Riscar a cruz 1-7 e 3-5; o dado de Peso na placa 1, embaixo do GRANDE erguido.
// As armadilhas: o hábito da s5 (nunca queimar em cima de um canto: o cesto Q não enche); o ponto 1 «já escrito» (o dado fica sem lugar); a
// pequena de cima do 1 e a do centro (caem nos GRANDES: nenhum IGUAL fecha depois).
// A SALA: entra-se no ALTO (+2 no mundo, a galeria; o corredor vem da porta da Lacuna) e desce-se pela escada da parede sul até o chão (-2: a
// planta). Na galeria da entrada, à esquerda do batente, o segredo da folha p25 (ficha 3.5): «PEGAR PEDRA ▢ CONFIRMADO» e a pedra UM no pedestal.
// Na parede do fundo, à direita da porta, o quadro; à esquerda, o relevo de JULGAR (o achado da palavra, `achados.ts`).
// A ARTE (cenógrafo): DESIGN.md §140.1 e §175.1 (as pedras da grade com a altura do GRANDE, uma viga por fileira, os cestos de fundo em grelha).
import * as THREE from 'three';
import { settle } from '../firefx';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, pesoMats, perMeter, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { traces } from './dress';
import { blobShadowTexture } from '../textures';
import { makePlate, type Plate } from '../pesoFisica';
import { makeRoda, rodaChain, rodaWheel, arcOver } from '../pesoRoda';
import { glyphPattern, makeGemNiche, makeLivePanel } from '../firegrid';
import { C8_GAPS, unitGaps } from '../c8';
import { achadoRelief } from '../achados';
import { makeBurnLine, type BurnLine } from '../burnline';
import { lerGlifo } from '../gizLer';
import { WORDS } from '../../story/lexicon';
import { HER_PAGES } from '../../story/herpages';
import { shotGate, slopedWall, stairs } from './shell';
import { barIron, paleStone, Parts, ropeMat0, slateMat } from './c2lousapedra';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_lousa_giz.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO da grade e a galeria fica em `GAL`
// (`entranceY`). `grade` = o meio da grade (a placa 4), o passo e a meia largura das placas; a fileira 0 é a do fundo (a do quadro) e a coluna 0 a
// da esquerda de quem olha o quadro. `grupos` = o que pende das cordas, uma coisa em cima de cada placa (`tam` P = a pequena; sem `tam`, a pedra da
// grade, que pesa `pedra.peso`); a corda em cima de uma peça de roda fica deslocada `dx`, `dz` (da corrente) e a pedra cai NA PEÇA (é peso nela).
// `roda` = o GRANDE do centro e o cesto A (com o que já tem dentro), na mesma corrente; `cima` = o fundo do cesto em cima (e o pé do centro em cima):
// embaixo dele não cabe o dado. `roda2` = o GRANDE da placa 1 (`peca`) e o cesto Q no ar em cima da placa 2 (`ar` = o fundo dele em cima; desce
// `curso` e não chega na placa).
// `p25` = o segredo (alturas a partir do chão da galeria; `x` = o meio da frase, na parede da entrada).
// prettier-ignore
const SALA = {"sala":{"X0":-8,"X1":6,"Z1":2,"Z0":-22,"TETO":7.5,"GAL":4,"GZ":-1.6},"escada":{"x0":4.2,"x1":6,"zTop":-1.6,"zPe":-8.6,"n":22},"porta":{"x":0},"grade":{"x":-2.4,"z":-16.4,"passo":1.8,"meia":0.45},"alvo":"julgar","pendura":2.3,"corda":4.2,"pedra":{"w":0.44,"h":0.4,"peso":2},"barra":0.08,"hit":0.24,"queima":0.8,"grupos":[{"c":[3],"tam":"P","dx":-0.17,"dz":0.17},{"c":[5,7]},{"c":[1],"tam":"P","dx":0,"dz":0.17},{"c":[0]},{"c":[2],"dx":0,"dz":0.26},{"c":[6]},{"c":[8]},{"c":[4],"tam":"P","dx":0,"dz":0.17}],"tam":{"P":{"w":0.28,"h":0.24,"peso":1},"G":{"w":0.44,"h":0.4,"peso":2}},"roda":{"centro":{"c":4,"tam":"G"},"cesto":{"c":3,"pre":["P"],"w":0.88,"borda":0.42,"fundo":0.05,"pre_dx":-0.17,"pre_dz":-0.17,"dado_dx":0.17,"dado_dz":0},"cima":0.48,"r":0.9,"y":3.25},"giz":{"lat":0.28,"orto":[0.2,0.35,0.5,0.65,0.8],"diag":[0.15,0.3,0.7,0.85]},"quadro":{"modelo":[2.45,1.35,0.6],"copia":[3.75,1.35,0.6]},"mural":{"x":-3.3,"y":1.8,"w":1.6},"solucao":{"queima":[0,1,4],"rodas":[0,0],"dado":1},"tempo":{"leitura":0.6,"erro":1.4,"escuro":2.5},"p25":{"x":-3.6,"y":1.55,"size":0.2,"casa":0.44,"vao":0.15,"partes":[["pegar","pedra"],["conf"]],"soq":0.35,"pedra":{"nome":"n1","tam":"P","x":-5.9,"z":1.5,"h":0.95,"sobe":0.5},"nicho":{"x":-7.15,"y":1.0}},"roda2":{"peca":{"c":1,"tam":"G"},"cesto":{"c":2,"pre":[],"w":1.1,"borda":0.42,"fundo":0.05,"alca":0.35,"dado_dx":0,"dado_dz":-0.26,"ar":1.3},"curso":0.74,"r":0.9,"y":3.25}}; // fim da SALA

type GState = 'hang' | 'burn' | 'fall' | 'down';
// em cima de que peça de roda a pedra cai (A = o cesto da 1ª roda, G = o GRANDE do centro, S = o GRANDE da placa 1, Q = o cesto no ar); null = placa
type Alvo = 'A' | 'G' | 'S' | 'Q' | null;
interface Grupo {
  k: number;
  cells: number[];
  alvo: Alvo;
  peso: number;
  g: THREE.Group; // (o pé do grupo em y = 0; anda inteiro)
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  rx: number;
  rz: number;
  yTop: number; // de onde a corda sai, pendurado
  foot: number; // o pé agora
  state: GState;
  t: number;
  vy: number;
  boxes: { b: Box; y0: number; y1: number }[]; // (acima do pé)
  rects: Rect[];
}

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
const turned = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, yaw: number) => {
  const m = placed(g, mat, x, y, z);
  m.rotation.y = yaw;
  return m;
};
// a casa lisa do segredo: ardósia escura com o giz velho esfregado (um borrão sem glifo: o nome que sumiu)
let smearT: THREE.CanvasTexture | null = null;
function smearTexture() {
  if (smearT) return smearT;
  const N = 48;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 4407;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#3a3f3c';
  g.fillRect(0, 0, N, N);
  for (let k = 0; k < 160; k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    g.fillRect(Math.floor(r() * N), Math.floor(r() * N), 1, 1);
  }
  // o borrão: giz velho esfregado, mais denso no meio, puxado para os lados pela mão
  for (let k = 0; k < 260; k++) {
    const a = r() * 6.28;
    const rr = Math.pow(r(), 0.7) * N * 0.3;
    g.fillStyle = `rgba(205,212,216,${(0.08 + r() * 0.1).toFixed(2)})`;
    g.fillRect(Math.round(N / 2 + Math.cos(a) * rr * 1.3), Math.round(N / 2 + Math.sin(a) * rr * 0.8), 3, 1);
  }
  g.fillStyle = '#16181a';
  g.fillRect(0, 0, N, 2);
  g.fillRect(0, N - 2, N, 2);
  g.fillRect(0, 0, 2, N);
  g.fillRect(N - 2, 0, 2, N);
  smearT = new THREE.CanvasTexture(c);
  smearT.magFilter = smearT.minFilter = THREE.NearestFilter;
  smearT.colorSpace = THREE.SRGBColorSpace;
  return smearT;
}

// (a arte, DESIGN.md §140.1) A LOUSA DO CHÃO: lajes de ardósia escura, verde-azulada, em fiadas de 60 cm e comprimentos soltos (nunca do tamanho
// de uma placa, nem alinhadas com a grade), as lâminas ao comprido de cada laje, a junta escura com o fio claro de um lado. Tudo bem abaixo do giz
// (o giz é o mais claro do quadro: o risco de 4 cm, que no chão de pedra sumia entre as juntas e os grãos claros, salta do escuro liso).
// 160 px para 3 m (53 px por metro, como as cantarias).
let slateFloorT: THREE.CanvasTexture | null = null;
function slateFloorTexture() {
  if (slateFloorT) return slateFloorT;
  const N = 160;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 9173;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const tones = ['#253032', '#283335', '#263133', '#2a3437', '#243032'];
  for (let row = 0; row < 5; row++) {
    const y0 = row * 32;
    const xs: number[] = [Math.floor(r() * 40)];
    for (let x = xs[0] + 58 + Math.floor(r() * 34); x < xs[0] + N - 40; x += 58 + Math.floor(r() * 34)) xs.push(x); // (a última laje vai até a 1ª da volta seguinte)
    for (let k = 0; k < xs.length; k++) {
      const a = xs[k];
      const b = k + 1 < xs.length ? xs[k + 1] : xs[0] + N;
      const base = tones[Math.floor(r() * tones.length)];
      for (let px = a; px < b; px++)
        for (let py = y0; py < y0 + 32; py++) {
          const X = px % N;
          const v = r();
          const lam = (py - y0) % 7 === 3 && v < 0.75;
          g.fillStyle = lam ? '#1f292b' : v < 0.06 ? '#1d2628' : v < 0.93 ? base : '#303b3d';
          g.fillRect(X, py, 1, 1);
        }
      // a junta de topo (escura, com o fio claro à direita)
      g.fillStyle = '#121819';
      g.fillRect(a % N, y0, 1, 32);
      g.fillStyle = '#36423f';
      g.fillRect((a + 1) % N, y0 + 1, 1, 30);
    }
    // a junta da fiada
    g.fillStyle = '#121819';
    g.fillRect(0, y0, N, 1);
    g.fillStyle = '#36423f';
    g.fillRect(0, y0 + 1, N, 1);
  }
  slateFloorT = new THREE.CanvasTexture(settle(c)); // (§225: os mesmos pixels num canvas sem a lista do que se desenhou)
  slateFloorT.magFilter = THREE.NearestFilter;
  slateFloorT.minFilter = THREE.NearestMipmapNearestFilter;
  slateFloorT.wrapS = slateFloorT.wrapT = THREE.RepeatWrapping;
  slateFloorT.colorSpace = THREE.SRGBColorSpace;
  return slateFloorT;
}

export function buildC2LousaGiz(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1310);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z1, Z0, TETO, GAL, GZ } = S;
  const ES = SALA.escada;
  const GD = SALA.grade;
  const P = GD.passo;
  const RO = SALA.roda;
  const CE = RO.cesto;
  const TAM = SALA.tam;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const PD = planDoors('A Lousa de Giz'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || Math.abs(PD.exit.at - SALA.porta.x) > 0.05 || PD.entry.side !== 'F')) console.warn('A Lousa de Giz: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(GAL, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * GAL));
  const stairStep = (z: number) => Math.ceil((stairY(z) / GAL) * ES.n - 1e-6) * (GAL / ES.n);
  const RC = (i: number) => [i % 3, Math.floor(i / 3)] as const;
  const cell = (i: number): [number, number] => [GD.x + (RC(i)[0] - 1) * P, GD.z + (RC(i)[1] - 1) * P];
  const c3 = cell(CE.c);
  const c4 = cell(RO.centro.c);

  // ══ O CHÃO, O TETO, AS PAREDES ══
  const floorM = lambert(M.floorT.map, 0xa8aca4);
  const gridFloor = floorPlane(X0, ES.x0, Z0, GZ, 0, floorM, 2 * ST); // (o chão da grade: é nele que o giz risca e a Casa lê)
  kit.add(gridFloor);
  kit.add(floorPlane(ES.x0, X1, Z0, ES.zPe, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, X1, GZ, Z1, GAL, floorM, 2 * ST)); // a galeria
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, TETO, [], ceilM, 0.5));
  const wallBox = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };
  wallBox(X1, Z0, X1 + TW, Z1, 0, TETO);
  wallBox(X0 - TW, Z0, X0, Z1, 0, TETO);
  rects.push([X1, Z0 - 1, X1 + TW, Z1 + 1], [X0 - TW, Z0 - 1, X0, Z1 + 1]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: TETO - GAL, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: TETO, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', SALA.porta.x, X0, X1, Z0, Z1) });

  // ══ A GALERIA (o bloco embaixo dela, o parapeito) E A ESCADA (rente à parede sul, desce 4 m) ══
  wallBox(X0, GZ, X1, Z1, 0, GAL - 0.005);
  B.stone(X1 - X0 + 0.1, 0.16, 0.24, M.dressed, (X0 + X1) / 2, GAL - 0.08, GZ - 0.05);
  boxes.push({ min: V(X0, GAL - 0.16, GZ - 0.17), max: V(X1, GAL, GZ) });
  {
    // (a arte, DESIGN.md §140.1) a GUARDA DE FERRO da Lacuna (era um parapeito de pedra de 0,95 m, que tapava a grade de quem entra): o meio-fio
    // baixo de pedra, os montantes, os balaústres a cada 32 cm (o dado não passa entre eles: a caixa de antes continua valendo) e o corrimão. Da
    // entrada, entre os balaústres, já se veem a lousa do chão, as pedras penduradas, a roda e o cesto
    const PH = 0.95;
    const RH = PH + 0.06;
    const RZ = GZ + 0.13;
    const px1 = ES.x0;
    B.stone(px1 - X0, 0.1, 0.26, M.dressed, (X0 + px1) / 2, GAL + 0.05, RZ);
    const nP = 7;
    for (let k = 0; k <= nP; k++) {
      const x = X0 + 0.05 + ((px1 - 0.05 - (X0 + 0.05)) * k) / nP;
      B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, x, GAL + 0.1 + (RH - 0.1) / 2, RZ));
    }
    for (let x = X0 + 0.37; x < px1 - 0.2; x += 0.32) B.add(placed(new THREE.BoxGeometry(0.035, RH - 0.14, 0.035), M.ironDark, x, GAL + 0.1 + (RH - 0.14) / 2, RZ));
    B.add(placed(new THREE.BoxGeometry(px1 - X0, 0.06, 0.09), M.iron, (X0 + px1) / 2, GAL + RH - 0.03, RZ));
    B.add(placed(new THREE.BoxGeometry(px1 - X0, 0.025, 0.05), M.ironDark, (X0 + px1) / 2, GAL + 0.115, RZ)); // (a barra do pé, presa no meio-fio)
    boxes.push({ min: V(X0, GAL, GZ), max: V(ES.x0, GAL + PH + 0.08, GZ + 0.3) });
  }
  rects.push([X0, GZ - 0.02, ES.x0 + 0.02, GZ + 0.3]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: GAL, n: ES.n }));
  const GX0 = ES.x0 - 0.26;
  boxes.push(...slopedWall(kit, { x0: GX0, z0: ES.zPe + 0.9, x1: ES.x0, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 10 }));
  rects.push([GX0 - 0.02, ES.zPe + 0.9, ES.x0 + 0.02, GZ + 0.3]);

  // ══ A GRADE: nove placas (as do motor) ══
  const R2 = SALA.roda2;
  const Q2 = R2.cesto;
  const c1 = cell(R2.peca.c);
  const c2 = cell(Q2.c);
  // (§175) a pedra cai no que estiver embaixo dela: numa peça de roda (o cesto A, o GRANDE do centro, o GRANDE da placa 1, o cesto Q) ou na placa
  const alvoDe = (i: number): Alvo => (i === CE.c ? 'A' : i === RO.centro.c ? 'G' : i === R2.peca.c ? 'S' : i === Q2.c ? 'Q' : null);
  const stoneOn = new Array(9).fill(false);
  let wheelK = 1; // (a 1ª roda: 0 = o cesto embaixo, na placa 3; 1 = o centro embaixo, na placa 4)
  let wheel2K = 1; // (a 2ª roda: 1 = o GRANDE embaixo, na placa 1, e o cesto Q em cima; 0 = o GRANDE erguido e o cesto Q embaixo, no ar)
  const plates: Plate[] = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const [x, z] = cell(i);
    const load = i === CE.c ? () => wheelK < 0.02 : i === RO.centro.c ? () => wheelK > 0.98 : i === R2.peca.c ? () => wheel2K > 0.98 : () => stoneOn[i];
    const p = makePlate(kit, ctx, { autoAim: false, x, z, half: GD.meia, load, quiet: () => ctx.die.face === 3 && ctx.die.thrown, batch: B });
    boxes.push(...p.boxes);
    return p;
  });
  plates[RO.centro.c].force(true); // (o centro e a placa 1 começam afundados: sem o som de placa no 1º quadro)
  plates[R2.peca.c].force(true);

  // ══ A TRAVE: vigas de ferro de parede a parede, na altura das cordas (`corda`), uma em cada linha de cordas ══
  const RT = SALA.corda;
  const PEDRA = SALA.pedra;
  const ropeXZ = (g: (typeof SALA.grupos)[number]): [number, number] => {
    if (g.c.length === 1 && alvoDe(g.c[0])) {
      const [x, z] = cell(g.c[0]);
      return [x + (g.dx ?? 0), z + (g.dz ?? 0)];
    }
    const cs = g.c.map(cell);
    return [cs.reduce((s, c) => s + c[0], 0) / cs.length, cs.reduce((s, c) => s + c[1], 0) / cs.length];
  };
  // (a arte, §175.1) UMA viga por fileira da grade (e a da barra 5-7): as cordas deslocadas da corrente não ganham viga própria, pendem de uma
  // ORELHA de ferro chato presa embaixo da viga da fileira (eram sete vigas de parede a parede, três delas a 9 e 26 cm uma da outra)
  const rowZ = (g: (typeof SALA.grupos)[number]) => (g.c.length === 1 ? cell(g.c[0])[1] : ropeXZ(g)[1]);
  {
    const zs = [...new Set(SALA.grupos.map((g) => +rowZ(g).toFixed(2)).concat([+c3[1].toFixed(2), +c1[1].toFixed(2)]))];
    for (const g of SALA.grupos) {
      const [rx, rz] = ropeXZ(g);
      const z0 = rowZ(g);
      if (Math.abs(rz - z0) < 0.01) continue;
      const s = Math.sign(rz - z0);
      const za = z0 - s * 0.05;
      const zb = rz + s * 0.06;
      // a orelha: o ferro chato embaixo da aba da viga até a argola da corda, e o grampo que a prende na aba
      B.add(placed(new THREE.BoxGeometry(0.07, 0.035, Math.abs(zb - za)), M.iron, rx, RT - 0.0175, (za + zb) / 2));
      B.add(placed(new THREE.BoxGeometry(0.1, 0.075, 0.16), M.ironDark, rx, RT + 0.0025, z0));
      boxes.push({ min: V(rx - 0.05, RT - 0.035, Math.min(za, zb, z0 - 0.08)), max: V(rx + 0.05, RT + 0.04, Math.max(za, zb, z0 + 0.08)) });
    }
    for (const z of zs) {
      // (a arte, §140.1) a viga em I (as abas claras, a alma escura), na mesma caixa de antes; as pontas assentam em mísulas de pedra nas paredes
      B.add(placed(new THREE.BoxGeometry(X1 - X0, 0.026, 0.12), M.iron, (X0 + X1) / 2, RT + 0.127, z));
      B.add(placed(new THREE.BoxGeometry(X1 - X0, 0.026, 0.12), M.iron, (X0 + X1) / 2, RT + 0.013, z));
      B.add(placed(new THREE.BoxGeometry(X1 - X0, 0.09, 0.035), M.ironDark, (X0 + X1) / 2, RT + 0.07, z));
      boxes.push({ min: V(X0, RT, z - 0.06), max: V(X1, RT + 0.14, z + 0.06) });
    }
    // as mísulas: uma por viga, ou uma só para as vigas juntas (a viga dupla, que leva a roda, ganha as chapas que a amarram)
    const zsS = [...zs].sort((a, b) => a - b);
    const groups: number[][] = [];
    for (const z of zsS) {
      const last = groups[groups.length - 1];
      if (last && z - last[last.length - 1] < 0.4) last.push(z);
      else groups.push([z]);
    }
    for (const gz of groups) {
      const zc = (gz[0] + gz[gz.length - 1]) / 2;
      const w = gz[gz.length - 1] - gz[0] + 0.36;
      for (const [x, nx] of [[X0, 1], [X1, -1]] as const) {
        corbel(B, M, x, RT, zc, nx, 0, w);
        boxes.push({ min: V(nx > 0 ? x : x - 0.5, RT - 0.54, zc - w / 2), max: V(nx > 0 ? x + 0.5 : x, RT, zc + w / 2) });
      }
      if (gz.length > 1)
        for (let x = X0 + 1.2; x < X1 - 0.6; x += 1.6) B.add(placed(new THREE.BoxGeometry(0.1, 0.1, gz[gz.length - 1] - gz[0] + 0.12), M.ironDark, x, RT + 0.07, zc));
    }
  }

  // ══ AS PEDRAS PENDURADAS (as da s5: pedra aferida clara, o estribo, o olhal; a barra de ferro liso com a orelha) ══
  const PALE = paleStone();
  const stoneWithIron = (Pt: Parts, w: number, h: number, x: number, y: number, z: number, eye: boolean) => {
    Pt.box(w, h, w, PALE, x, y + h / 2, z);
    Pt.box(w + 0.03, 0.016, 0.07, M.ironDark, x, y + h + 0.008, z);
    for (const s of [-1, 1]) Pt.box(0.016, h * 0.72, 0.07, M.ironDark, x + s * (w / 2 + 0.008), y + h - (h * 0.72) / 2, z);
    if (eye) {
      Pt.box(0.14, 0.09, 0.035, barIron(), x, y + h + 0.045, z);
      Pt.add(placed(new THREE.TorusGeometry(0.055, 0.018, 5, 10), barIron(), x, y + h + 0.12, z));
    }
  };
  const ropeGeo = new THREE.BoxGeometry(0.05, 1, 0.05);
  const grupos: Grupo[] = SALA.grupos.map((gs, k) => {
    const g = new THREE.Group();
    kit.group.add(g);
    const Pt = new Parts();
    const alvo = gs.c.length === 1 ? alvoDe(gs.c[0]) : null;
    const tp = gs.tam === 'P' ? TAM.P : null;
    const sw = tp ? tp.w : PEDRA.w;
    const sh = tp ? tp.h : PEDRA.h;
    const peso = tp ? tp.peso : PEDRA.peso;
    const [rx, rz] = ropeXZ(gs);
    const out: Grupo['boxes'] = [];
    const rr: Rect[] = [];
    let top: number;
    if (alvo) {
      // em cima de uma peça de roda (deslocada da corrente): cai NELA e pesa nela (o pé em y = 0 do grupo; o grupo fica a `pendura`)
      stoneWithIron(Pt, sw, sh, rx, 0, rz, true);
      top = sh;
      out.push({ b: { min: V(rx - sw / 2, -50, rz - sw / 2), max: V(rx + sw / 2, -50, rz + sw / 2) }, y0: 0, y1: sh });
    } else {
      const cs = gs.c.map(cell);
      for (const [x, z] of cs) {
        stoneWithIron(Pt, sw, sh, x, 0, z, cs.length === 1);
        out.push({ b: { min: V(x - sw / 2 - 0.02, -50, z - sw / 2), max: V(x + sw / 2 + 0.02, -50, z + sw / 2) }, y0: 0, y1: sh });
        rr.push([x - sw / 2, z - sw / 2, x + sw / 2, z + sw / 2]);
      }
      top = sh;
      if (cs.length === 2) {
        const [a, b] = cs;
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + sw * 0.6;
        const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
        const yb = sh + SALA.barra / 2;
        Pt.add(turned(new THREE.BoxGeometry(0.15, SALA.barra, len), barIron(), rx, yb, rz, yaw));
        for (const c of cs) Pt.add(turned(new THREE.BoxGeometry(0.2, SALA.barra + 0.03, 0.2), M.ironDark, c[0], yb + 0.005, c[1], yaw));
        top = sh + SALA.barra;
        Pt.add(turned(new THREE.BoxGeometry(0.045, 0.13, 0.24), barIron(), rx, top + 0.065, rz, yaw));
        Pt.add(turned(new THREE.TorusGeometry(0.085, 0.026, 5, 10), barIron(), rx, top + 0.13, rz, yaw + Math.PI / 2));
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25);
        for (let s = 1; s < n; s++) {
          const x = a[0] + ((b[0] - a[0]) * s) / n;
          const z = a[1] + ((b[1] - a[1]) * s) / n;
          out.push({ b: { min: V(x - 0.09, -50, z - 0.09), max: V(x + 0.09, -50, z + 0.09) }, y0: sh, y1: sh + SALA.barra });
          rr.push([x - 0.06, z - 0.06, x + 0.06, z + 0.06, sh + SALA.barra]);
        }
      }
    }
    Pt.bake(g, null, true); // (pendurado: acima da cabeça e fora da colisão; caído, as caixas `boxes` andam com ele, §124)
    const ropeMat = ropeMat0().clone();
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true; // (fina, acima da cabeça)
    kit.group.add(rope);
    B.add(placed(new THREE.BoxGeometry(0.16, 0.04, 0.16), M.ironDark, rx, RT - 0.02, rz)); // (a argola na trave)
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.2, 0.3, 1);
    flame.visible = false;
    kit.group.add(flame);
    return { k, cells: gs.c, alvo, peso, g, rope, ropeMat, flame, rx, rz, yTop: SALA.pendura + top, foot: SALA.pendura, state: 'hang', t: 0, vy: 0, boxes: out, rects: rr };
  });

  // ══ AS DUAS RODAS: os GRANDES (o do centro e o da placa 1) e os cestos (A, em cima da placa 3; Q, no ar em cima da placa 2) ══
  const TG = TAM.G;
  const TP = TAM.P;
  const EYE = TG.h + 0.12;
  // um GRANDE pendurado pelo olhal (no ar ele balança um pouco em volta dele, `sw`, e assenta quando pousa na placa); a caixa anda com ele
  const grandeEm = (cx: number, cz: number) => {
    const g = new THREE.Group();
    kit.group.add(g);
    const sw = new THREE.Group();
    sw.position.y = EYE;
    g.add(sw);
    const Pt = new Parts();
    stoneWithIron(Pt, TG.w, TG.h, 0, -EYE, 0, true);
    Pt.bake(sw, null, true); // (a caixa anda com ela; o balanço é de 1 cm, dentro da folga dela)
    const box: Box = { min: V(cx - TG.w / 2, 0, cz - TG.w / 2), max: V(cx + TG.w / 2, TG.h, cz + TG.w / 2) };
    return { g, sw, box, swayA: 0 };
  };
  // um cesto de ferro (o fundo, as quatro bordas de grade, a alça até o olhal da corrente) com as pequenas que já estão nele; as caixas andam com ele
  type CBox = { b: Box; dx0: number; dz0: number; dx1: number; dz1: number; y0: number; y1: number };
  const cestoEm = (CW: number, BR: number, FU: number, AL: number, pre: [number, number][]) => {
    const g = new THREE.Group();
    kit.group.add(g);
    const Pt = new Parts();
    // (a arte, §175.1) o fundo é uma GRELHA (o aro e as barras chatas a cada ~14 cm, numa travessa só): de baixo, um cesto vazio no ar mostra o
    // teto através dele, e um cesto que desceu mostra a placa lá embaixo, longe dele. A caixa do fundo continua inteira (o dado e as pedras assentam nela)
    const RIM = 0.07;
    Pt.box(CW, FU, RIM, M.iron, 0, FU / 2, -CW / 2 + RIM / 2);
    Pt.box(CW, FU, RIM, M.iron, 0, FU / 2, CW / 2 - RIM / 2);
    Pt.box(RIM, FU, CW - 2 * RIM, M.iron, -CW / 2 + RIM / 2, FU / 2, 0);
    Pt.box(RIM, FU, CW - 2 * RIM, M.iron, CW / 2 - RIM / 2, FU / 2, 0);
    const nG = Math.round((CW - 2 * RIM) / 0.14);
    for (let i = 1; i < nG; i++) Pt.box(0.04, FU * 0.8, CW - 2 * RIM, M.iron, -CW / 2 + RIM + ((CW - 2 * RIM) * i) / nG, FU * 0.6, 0);
    Pt.box(CW - 2 * RIM, FU * 0.5, 0.05, M.ironDark, 0, FU * 0.25, 0);
    for (const [x, z] of [[-CW / 2 + 0.03, -CW / 2 + 0.03], [CW / 2 - 0.03, -CW / 2 + 0.03], [-CW / 2 + 0.03, CW / 2 - 0.03], [CW / 2 - 0.03, CW / 2 - 0.03]]) Pt.box(0.06, BR + 0.03, 0.06, M.ironDark, x, (BR + 0.03) / 2, z);
    for (const y of [BR * 0.45, BR]) {
      Pt.box(CW, 0.045, 0.04, M.iron, 0, y, -CW / 2 + 0.025);
      Pt.box(CW, 0.045, 0.04, M.iron, 0, y, CW / 2 - 0.025);
      Pt.box(0.04, 0.045, CW, M.iron, -CW / 2 + 0.025, y, 0);
      Pt.box(0.04, 0.045, CW, M.iron, CW / 2 - 0.025, y, 0);
    }
    const nb = Math.max(6, Math.round(CW / 0.147));
    for (let i = 1; i < nb; i++) {
      const t = -CW / 2 + (CW * i) / nb;
      Pt.box(0.025, BR, 0.025, M.ironDark, t, BR / 2, -CW / 2 + 0.025);
      Pt.box(0.025, BR, 0.025, M.ironDark, t, BR / 2, CW / 2 - 0.025);
      Pt.box(0.025, BR, 0.025, M.ironDark, -CW / 2 + 0.025, BR / 2, t);
      Pt.box(0.025, BR, 0.025, M.ironDark, CW / 2 - 0.025, BR / 2, t);
    }
    for (const [dx, dz] of pre) stoneWithIron(Pt, TP.w, TP.h, dx, FU, dz, false);
    // a alça: dois braços de ferro dos lados até o olhal da corrente, por cima do meio (o que cai dentro cai ao lado dela)
    for (const s of [-1, 1]) Pt.box(0.03, AL, 0.03, M.ironDark, s * (CW / 2 - 0.03), BR + AL / 2, 0);
    Pt.box(CW - 0.03, 0.03, 0.03, M.ironDark, 0, BR + AL, 0);
    // (a arte, §175.1) o ferro pende do olhal da alça: no ar, quando a roda o leva e para, ele balança um pouco e se acalma (pousado, não)
    const PIV = BR + AL;
    const sw = new THREE.Group();
    sw.position.y = PIV;
    g.add(sw);
    Pt.bake(sw, kit.surfaces);
    for (const m of sw.children) m.position.y = -PIV;
    const bx: CBox[] = [
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: -CW / 2, dz0: -CW / 2, dx1: CW / 2, dz1: CW / 2, y0: 0, y1: FU },
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: -CW / 2, dz0: -CW / 2, dx1: CW / 2, dz1: -CW / 2 + 0.06, y0: 0, y1: BR },
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: -CW / 2, dz0: CW / 2 - 0.06, dx1: CW / 2, dz1: CW / 2, y0: 0, y1: BR },
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: -CW / 2, dz0: -CW / 2, dx1: -CW / 2 + 0.06, dz1: CW / 2, y0: 0, y1: BR },
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: CW / 2 - 0.06, dz0: -CW / 2, dx1: CW / 2, dz1: CW / 2, y0: 0, y1: BR },
      ...pre.map(([dx, dz]) => ({ b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: dx - TP.w / 2, dz0: dz - TP.w / 2, dx1: dx + TP.w / 2, dz1: dz + TP.w / 2, y0: FU, y1: FU + TP.h })),
      // a alça: os dois braços e a barra de cima (o dado bate nela; a mira do cesto passa por baixo dela, de lado)
      ...[-1, 1].map((sg) => ({ b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: sg * (CW / 2 - 0.03) - 0.03, dz0: -0.03, dx1: sg * (CW / 2 - 0.03) + 0.03, dz1: 0.03, y0: BR, y1: BR + AL + 0.02 })),
      { b: { min: V(0, 0, 0), max: V(0, 0, 0) }, dx0: -CW / 2, dz0: -0.03, dx1: CW / 2, dz1: 0.03, y0: BR + AL - 0.02, y1: BR + AL + 0.02 },
    ];
    return { g, bx, sw, swayA: 0 };
  };
  // a mira de um cesto (invisível, só do posicionar; anda com ele): o soquete leva o dado ao fundo, na metade livre (como na C7 e no elevador)
  const miraCesto = (g: THREE.Group, CW: number, BR: number, sock: { x: number; y: number; z: number; r: number }) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.12, BR + 0.1, CW + 0.12), new THREE.MeshBasicMaterial());
    m.visible = false;
    m.userData.aimOnly = true;
    m.userData.noCollide = true; // (a mira em volta do cesto, que tem as caixas dele)
    m.userData.socket = sock;
    m.position.set(0, (BR + 0.1) / 2 - 0.04, 0);
    g.add(m);
    kit.surfaces.push(m);
  };
  // o garfo de uma roda, pendurado da trave (duas chapas de ferro da viga até o eixo, a sapata rebitada, o mancal) e o disco (o dado bate nele)
  const garfo = (WX: number, WY: number, WZ: number, r: number, seed: number) => {
    for (const s of [-1, 1]) {
      B.add(placed(new THREE.BoxGeometry(0.16, RT - WY, 0.03), M.ironDark, WX, (RT + WY) / 2, WZ + s * 0.26));
      B.add(placed(new THREE.BoxGeometry(0.3, 0.05, 0.08), M.iron, WX, RT - 0.025, WZ + s * 0.26));
      B.add(placed(new THREE.BoxGeometry(0.2, 0.2, 0.05), M.iron, WX, WY, WZ + s * 0.27));
      boxes.push({ min: V(WX - 0.1, WY - 0.1, WZ + s * 0.26 - 0.03), max: V(WX + 0.1, RT, WZ + s * 0.26 + 0.03) });
    }
    B.add(placed(new THREE.BoxGeometry(0.06, 0.06, 0.6), M.ironDark, WX, WY, WZ));
    boxes.push({ min: V(WX - r, WY - r, WZ - 0.09), max: V(WX + r, WY + r, WZ + 0.09) });
    // (a arte, §175.1) o CABEÇOTE: a travessa curta embaixo da viga da fileira, onde as duas chapas se aparafusam (a roda pende de uma viga só)
    B.add(placed(new THREE.BoxGeometry(0.34, 0.07, 0.66), M.iron, WX, RT - 0.035, WZ));
    for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.42, 0.05, 0.05), M.ironDark, WX, RT - 0.06, WZ + s * 0.31));
    boxes.push({ min: V(WX - 0.21, RT - 0.085, WZ - 0.34), max: V(WX + 0.21, RT, WZ + 0.34) });
    // o IGUAL da roda: uma tabuinha de pedra no eixo, de frente para quem vem da galeria (acende quando os dois lados pesam o mesmo e a roda para)
    B.stone(0.5, 0.42, 0.06, M.dressed, WX, WY, WZ + 0.33);
    return kit.inscribe({ words: ['igual'], x: WX, y: WY, z: WZ + 0.365, nx: 0, nz: 1, size: 0.3, age: 0.12, seed }).panels[0];
  };
  const R = ctx.die.R;

  // ── a 1ª roda: o GRANDE do centro e o cesto A (o curso curto: o cesto em cima fica a `cima`, e embaixo dele não cabe o dado) ──
  const WX = (c3[0] + c4[0]) / 2;
  const WZ = c3[1];
  const WC = V(WX, RO.y, WZ);
  const wheel = rodaWheel(kit, M, { c: WC, r: RO.r, axis: 'z', aSide: V(c4[0], RO.y, WZ), ratchet: 0.2 });
  const igualP = garfo(WX, RO.y, WZ, RO.r, 1331);
  const CEN = grandeEm(c4[0], c4[1]);
  const centro = CEN.g;
  const centroBox = CEN.box;
  const CW = CE.w;
  const BR = CE.borda;
  const CA = cestoEm(CW, BR, CE.fundo, 0.5, [[CE.pre_dx, CE.pre_dz]]);
  const cesto = CA.g;
  const cestoBoxes = CA.bx;
  const sock = { x: c3[0] + CE.dado_dx, y: 0, z: c3[1] + CE.dado_dz, r: 1, face: 2 as const }; // (§184: o cesto é de Peso)
  miraCesto(cesto, CW, BR, sock);
  const TRAVEL = RO.cima - 0.07;
  let cestoY = RO.cima;
  let centroY = 0.07;
  const naPeca = (x: number, z: number, hw: number, yTop: number) => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const p = ctx.die.pos;
    return Math.abs(p.x - x) < hw && Math.abs(p.z - z) < hw && Math.abs(p.y - R - yTop) < 0.2;
  };
  const inBasket = () => naPeca(c3[0], c3[1], CW / 2 + 0.05, cestoY + CE.fundo);
  const onCentro = () => naPeca(c4[0], c4[1], TG.w / 2 + 0.1, centroY + TG.h);
  const preA = CE.pre.reduce((s, t) => s + TAM[t as 'P' | 'G'].peso, 0);
  const ladoA = { mass: preA, top: RO.cima, on: inBasket };
  const ladoG = { mass: TAM.G.peso, top: RO.cima, on: onCentro };
  const roda = makeRoda(ctx, { a: ladoG, b: ladoA, travel: TRAVEL, k0: 1 });
  const chain = rodaChain(kit, M, () => [V(c4[0], centroY + TG.h + 0.16, c4[1]), ...arcOver(WC, RO.r, V(c4[0] - WX, 0, 0)), V(c3[0], cestoY + BR + 0.5, c3[1])]);

  // ── a 2ª roda (§175): o GRANDE da placa 1 e o cesto Q, no ar em cima da placa 2 (desce `curso` e nunca chega nela) ──
  const WX2 = (c1[0] + c2[0]) / 2;
  const WZ2 = c1[1];
  const WC2 = V(WX2, R2.y, WZ2);
  const wheel2 = rodaWheel(kit, M, { c: WC2, r: R2.r, axis: 'z', aSide: V(c1[0], R2.y, WZ2), ratchet: 0.2 });
  const igual2P = garfo(WX2, R2.y, WZ2, R2.r, 1332);
  const PS = grandeEm(c1[0], c1[1]);
  const QW = Q2.w;
  const QB = Q2.borda;
  const CQ = cestoEm(QW, QB, Q2.fundo, Q2.alca, []);
  const sockQ = { x: c2[0] + Q2.dado_dx, y: 0, z: c2[1] + Q2.dado_dz, r: 1, face: 2 as const };
  miraCesto(CQ.g, QW, QB, sockQ);
  const TRAVEL2 = R2.curso;
  let qY = Q2.ar;
  let sY = 0.07;
  const inQ = () => naPeca(c2[0], c2[1], QW / 2 + 0.05, qY + Q2.fundo);
  const onS = () => naPeca(c1[0], c1[1], TG.w / 2 + 0.1, sY + TG.h);
  const ladoS = { mass: TAM.G.peso, top: 0.07 + TRAVEL2, on: onS };
  const ladoQ = { mass: 0, top: Q2.ar, on: inQ };
  const roda2 = makeRoda(ctx, { a: ladoS, b: ladoQ, travel: TRAVEL2, k0: 1 });
  const chain2 = rodaChain(kit, M, () => [V(c1[0], sY + TG.h + 0.16, c1[1]), ...arcOver(WC2, R2.r, V(c1[0] - WX2, 0, 0)), V(c2[0], qY + QB + Q2.alca, c2[1])]);

  // (a arte, §175.1) A SOMBRA DE BAIXO das quatro peças das rodas: o disco pontilhado na placa embaixo de cada uma, cheio e justo quando ela pousa,
  // mais claro e mais largo quanto mais alto ela está (o cesto Q, que desce até 0,56 m e nunca encosta, fica com a placa clara em volta da sombra: lê
  // «no ar»; o cesto A pousado fica com a sombra cheia rente ao ferro). As quatro iguais: nenhuma peça se destaca
  const blobTex = blobShadowTexture();
  const blobs = [
    { c: CE.c, w: CW, y: () => cestoY },
    { c: Q2.c, w: Q2.w, y: () => qY },
  ].map((b) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 3;
    m.userData.noCollide = true; // (rente à placa: é sombra)
    kit.group.add(m);
    return { ...b, m };
  });
  const placeBlobs = () => {
    for (const b of blobs) {
      const [x, z] = cell(b.c);
      const h = Math.max(0, b.y() - 0.07); // (a altura acima da placa em cima)
      const s = Math.min(b.w, 0.7) * (0.85 + 0.35 * Math.min(1, h / 0.9)); // (nunca maior que a placa: em volta dela a laje fica clara)
      b.m.scale.set(s, s, 1);
      b.m.position.set(x, 0.075 - 0.07 * plates[b.c].k, z);
      (b.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.max(0, 1 - h / 1.6);
    }
  };
  const placeWheel = () => {
    wheelK = roda.k;
    centroY = roda.ya;
    cestoY = roda.yb;
    centro.position.set(c4[0], centroY, c4[1]);
    cesto.position.set(c3[0], cestoY, c3[1]);
    centroBox.min.y = centroY;
    centroBox.max.y = centroY + TG.h + 0.1;
    for (const c of cestoBoxes) {
      c.b.min.set(c3[0] + c.dx0, cestoY + c.y0, c3[1] + c.dz0);
      c.b.max.set(c3[0] + c.dx1, cestoY + c.y1, c3[1] + c.dz1);
    }
    sock.y = cestoY + CE.fundo;
    wheel.spin(roda.turn);
    chain.update();
    wheel2K = roda2.k;
    sY = roda2.ya;
    qY = roda2.yb;
    PS.g.position.set(c1[0], sY, c1[1]);
    CQ.g.position.set(c2[0], qY, c2[1]);
    PS.box.min.y = sY;
    PS.box.max.y = sY + TG.h + 0.1;
    for (const c of CQ.bx) {
      c.b.min.set(c2[0] + c.dx0, qY + c.y0, c2[1] + c.dz0);
      c.b.max.set(c2[0] + c.dx1, qY + c.y1, c2[1] + c.dz1);
    }
    sockQ.y = qY + Q2.fundo;
    wheel2.spin(roda2.turn);
    chain2.update();
    placeBlobs();
  };
  placeWheel();

  // ══ O QUADRO (na parede do fundo, à direita da porta): o modelo JULGAR e a cópia (vazia até a Casa aceitar). Sem «ACENDER DOIS» e sem os
  // soquetes (§175: quantas cordas é parte do que se tem de entender) ══
  const Q = SALA.quadro;
  const SLATE = 0.035;
  const face = Z0 + 0.005;
  const wz = face + SLATE + 0.005;
  const modelo = kit.inscribe({ words: [SALA.alvo], x: Q.modelo[0], y: Q.modelo[1], z: wz, nx: 0, nz: 1, size: Q.modelo[2], age: 0.15, seed: 1320, frame: true });
  const copia = kit.inscribe({ words: [null], x: Q.copia[0], y: Q.copia[1], z: wz, nx: 0, nz: 1, size: Q.copia[2], age: 0.15, seed: 1322, frame: true });
  const live = makeLivePanel(copia);
  const COPY_GLOW = 0.55;
  live.draw([], [], '#ffb048', COPY_GLOW);
  {
    const bb = new THREE.Box3();
    for (const ins of [modelo, copia]) for (const p of ins.panels) bb.expandByObject(p.mesh);
    const x0 = bb.min.x - 0.14;
    const x1 = bb.max.x + 0.14;
    const y0 = bb.min.y - 0.12;
    const y1 = bb.max.y + 0.12;
    const slate = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, SLATE), slateMat());
    slate.position.set((x0 + x1) / 2, (y0 + y1) / 2, face + SLATE / 2);
    B.add(slate);
    boxes.push({ min: V(x0, y0, face - 0.01), max: V(x1, y1, face + SLATE) });
    for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]] as const) {
      B.add(placed(new THREE.BoxGeometry(0.16, 0.035, 0.014), M.ironDark, cx + sx * 0.07, cy + sy * 0.0125, face + SLATE + 0.007));
      B.add(placed(new THREE.BoxGeometry(0.035, 0.16, 0.014), M.ironDark, cx + sx * 0.0125, cy + sy * 0.07, face + SLATE + 0.007));
    }
    kit.wear([[(x0 + x1) / 2, face + 0.45], [(x0 + x1) / 2, face + 1.25]], 1.3);
  }

  // ══ O RELEVO DE JULGAR (o achado da palavra, textos.md §4; na parede do fundo, à esquerda da porta, longe do quadro) ══
  {
    const MU = SALA.mural;
    const r = achadoRelief(kit, B, M, 'julgar', { x: MU.x, y: MU.y, z: Z0, nx: 0, nz: 1, w: MU.w, words: ['julgar'], wordSize: 0.26, tone: 0.62, age: 0.3, seed: 1341 });
    boxes.push(r.box);
    rects.push(r.rect);
  }

  // ══ O SEGREDO DA FOLHA p25 (na galeria, na parede da entrada, à esquerda do batente): «PEGAR PEDRA ▢ CONFIRMADO», a casa manchada de giz velho;
  // a pedra PEQUENA «UM» numa plaquinha no pedestal, o gancho em cima dela; o nicho da folha ao lado. Escrever UM (ou PEQUENO: é a única pedra da
  // frase) e acender: o gancho ergue a pedra, a plaquinha sobe e o nicho abre. A regra da demonstração da s12 (a Casa ergue se a casa nomeia UMA) ══
  const Q25 = SALA.p25;
  const P25PAGE = HER_PAGES.find((p) => p.id === 'p25');
  const hasP25 = !!P25PAGE && P25PAGE.body.length > 0;
  const insW = (ws: string[], size: number) => {
    const pxm = size / 96;
    return ws.length * 124 * pxm + (ws.length - 1) * size * 0.55;
  };
  const n25 = V(0, 0, -1); // (a parede da entrada olha para dentro, -z; quem lê olha para +z e tem a direita em -x)
  const at25 = (s: number, y: number) => V(Q25.x - s, GAL + y, Z1 - 0.03);
  const total25 = Q25.partes.reduce((a, p) => a + insW(p, Q25.size), 0) + (Q25.partes.length - 1) * (Q25.casa + 2 * Q25.vao);
  const partes25: BurnLine[] = [];
  let casa25: { mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; c: THREE.Vector3; H: number } | null = null;
  {
    let s = -total25 / 2;
    Q25.partes.forEach((p, i) => {
      const w = insW(p, Q25.size);
      const c = at25(s + w / 2, Q25.y);
      const ins = kit.inscribe({ words: p, x: c.x, y: c.y, z: c.z, nx: 0, nz: -1, size: Q25.size, age: 0.18, seed: 1351 + i * 5 });
      partes25.push(makeBurnLine(kit, ins, { size: Q25.size, hold: () => ctx.dark() > 0.3, seed: 1361 + i, onGlyph: (k, nn, a) => ctx.glyphLight?.(k, nn, a) }));
      s += w;
      if (i < Q25.partes.length - 1) {
        s += Q25.vao;
        const cc = at25(s + Q25.casa / 2, Q25.y);
        const mat = lambert(smearTexture(), 0xffffff);
        mat.emissive.setHex(0xffb040);
        mat.emissiveIntensity = 0;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(Q25.casa, Q25.casa, 0.03), mat);
        mesh.position.copy(cc).addScaledVector(n25, 0.006);
        mesh.receiveShadow = true;
        kit.add(mesh); // (é superfície: o giz risca nela)
        casa25 = { mesh, mat, c: cc.clone().addScaledVector(n25, 0.021), H: Q25.casa / 2 - 0.02 };
        s += Q25.casa + Q25.vao;
      }
    });
    B.stone(total25 + 0.5, Q25.casa + 0.26, 0.03, M.dressed, Q25.x, GAL + Q25.y, Z1 - 0.012);
  }
  // o soquete (a prateleira com a cuba), no começo da frase (à esquerda de quem lê: +x)
  const sock25 = at25(-total25 / 2 - Q25.soq, 1.15).addScaledVector(n25, 0.2);
  {
    const sq = at25(-total25 / 2 - Q25.soq, 1.15);
    B.stone(0.46, 0.1, 0.34, M.dressed, sq.x, sq.y - 0.05, Z1 - 0.17);
    B.add(placed(new THREE.CylinderGeometry(0.15, 0.12, 0.07, 10, 1, true), M.iron, sq.x, sq.y + 0.035, Z1 - 0.2));
    kit.solid(new THREE.Box3(V(sq.x - 0.23, sq.y - 0.1, Z1 - 0.34), V(sq.x + 0.23, sq.y, Z1)), { floor: GAL });
    kit.solid(new THREE.Box3(V(sq.x - 0.15, sq.y, Z1 - 0.35), V(sq.x + 0.15, sq.y + 0.07, Z1 - 0.05)), { floor: GAL });
    kit.soot(sq.x, sq.y + 0.5, Z1 - 0.016, 0, -1, 0.55, 0.8);
  }
  // a pedra UM no pedestal, sobre a plaquinha; o braço de ferro da parede e o gancho
  const PE = Q25.pedra;
  const ped25Top = GAL + PE.h;
  B.stone(0.5, PE.h, 0.5, M.dressed, PE.x, GAL + PE.h / 2, PE.z);
  kit.solid(new THREE.Box3(V(PE.x - 0.25, GAL, PE.z - 0.25), V(PE.x + 0.25, ped25Top, PE.z + 0.25)), { floor: GAL });
  let stone25On = true;
  let niche25: ReturnType<typeof makeGemNiche> | null = null;
  const plate25 = makePlate(kit, ctx, {
    autoAim: false, // (§184: segredo)
    x: PE.x,
    z: PE.z,
    y: ped25Top,
    half: 0.2,
    load: () => stone25On,
    onChange: (dn) => {
      if (!dn) niche25?.open();
    },
    batch: B,
  });
  plate25.force(true);
  boxes.push(...plate25.boxes);
  boxes.push({ min: V(PE.x - 0.25, ped25Top, PE.z - 0.25), max: V(PE.x + 0.25, ped25Top + 0.08, PE.z + 0.25) }); // (a moldura da plaquinha)
  const stone25 = new THREE.Group();
  kit.group.add(stone25);
  {
    const Pt = new Parts();
    stoneWithIron(Pt, TP.w, TP.h, 0, 0, 0, true);
    Pt.bake(stone25, null, true); // (a caixa `stone25Box` anda com ela)
  }
  stone25.position.set(PE.x, ped25Top + 0.07, PE.z);
  {
    const nm = kit.inscribe({ words: [PE.nome], x: PE.x, y: ped25Top + 0.07 + TP.h * 0.5, z: PE.z - TP.w / 2 - 0.006, nx: 0, nz: -1, size: 0.15, age: 0.12, seed: 1371 });
    for (const p of nm.panels) stone25.attach(p.mesh);
  }
  const stone25Box: Box = { min: V(PE.x - TP.w / 2, ped25Top + 0.07, PE.z - TP.w / 2), max: V(PE.x + TP.w / 2, ped25Top + 0.07 + TP.h, PE.z + TP.w / 2) };
  const armY = ped25Top + 0.07 + TP.h + PE.sobe + 0.55;
  B.add(placed(new THREE.BoxGeometry(0.06, 0.06, Z1 - PE.z + 0.05), M.iron, PE.x, armY, (PE.z + Z1) / 2));
  boxes.push({ min: V(PE.x - 0.04, armY - 0.04, PE.z - 0.03), max: V(PE.x + 0.04, armY + 0.04, Z1) });
  const hook25 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 4, 8, Math.PI * 1.3), M.iron);
  hook25.rotation.set(Math.PI * 0.85, Math.PI / 2, 0);
  hook25.userData.noCollide = true; // (o gancho fino, acima da pedra)
  kit.group.add(hook25);
  const hookChain = new THREE.Mesh(chainGeometry([V(0, 0, 0), V(0, 1, 0)], 0.09, 0.012), M.ironDark);
  hookChain.userData.noCollide = true;
  kit.group.add(hookChain);
  const hookRest = ped25Top + 0.07 + TP.h + 0.12 + 0.3;
  let hookY = hookRest;
  let st25: 'pedestal' | 'desce' | 'sobe' | 'alto' = 'pedestal';
  if (hasP25) niche25 = makeGemNiche(kit, ctx, Q25.nicho.x, GAL + Q25.nicho.y, Z1, 0, -1, undefined, 'p25');
  let fase25: 'apagada' | 'espera' | 'corre' | 'acesa' = 'apagada';
  let step25 = 0;
  let wait25 = 0;
  let ok25 = false;
  let soot25 = 0;
  const zona25 = { u0: -total25 / 2 - Q25.soq - 0.3, u1: total25 / 2 + 0.1, y0: GAL + Math.min(0.95, Q25.y - Q25.casa / 2 - 0.1), y1: GAL + Q25.y + Q25.casa / 2 + 0.1 };
  const u25 = (x: number) => Q25.x - x; // (ao longo da leitura)
  const naFrase25 = (x: number, y: number, z: number, r: number) => {
    const u = u25(x);
    const nd = Z1 - z;
    return u > zona25.u0 - r * 0.5 && u < zona25.u1 + r * 0.5 && y > zona25.y0 - r * 0.5 && y < zona25.y1 + r * 0.5 && nd > -0.1 && nd < 0.12 + r;
  };
  const ponto25 = (u: number, y: number) => V(Q25.x - Math.max(zona25.u0 + 0.1, Math.min(zona25.u1 - 0.1, u)), Math.max(zona25.y0 + 0.15, Math.min(zona25.y1 - 0.15, y)), Z1 - 0.12);
  const leCasa25 = (): string | null => {
    if (!casa25) return null;
    const c = casa25;
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nz < -0.7);
    if (!dots.length) return null;
    return lerGlifo(
      dots.map((d) => [(d.x - c.c.x) * n25.z - (d.z - c.c.z) * n25.x, d.y - c.c.y] as [number, number]),
      c.H,
      WORDS,
    ).id;
  };
  const acende25 = () => {
    if (fase25 === 'corre' || fase25 === 'espera' || ok25) return false;
    for (const b of partes25) b.set(false, true);
    fase25 = 'espera';
    step25 = 0;
    wait25 = 0;
    ctx.sfx('ignite', 'lgiz-p25');
    return true;
  };

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 2.2, -11.5, 1, 0, 0.4);
  kit.torch(X0 + 0.05, 2.2, -19.6, 1, 0, 1.6);
  kit.torch(X1 - 0.05, 2.2, -12.6, -1, 0, 2.3);
  kit.torch(X1 - 0.05, 2.2, -19.4, -1, 0, 0.9);
  kit.torch(2.6, GAL + 1.9, Z1 - 0.05, 0, -1, 1.2);
  kit.torch(X0 + 0.05, GAL + 1.9, -0.4, 1, 0, 2.7);
  // (a arte, §140.1) embaixo da galeria, entre as mísulas: quem volta da lousa vê o caminho de volta, a vela de quem esperou e a água no pé da
  // parede; longe da ardósia e de toda escrita
  kit.torch(-5.0, 2.3, GZ - 0.05, 0, -1, 3.7);
  // a luz fria de cima da lousa (um pouco mais forte que a de antes: a ardósia escura devolve pouco, e as placas e as pedras claras têm de saltar
  // dela de longe, da galeria)
  const fillLight: Emitter = kit.light(GD.x, 4.6, GD.z + 1.5, 0xcfd8e0, 7);
  fillLight.range = 9.5;
  kit.wear([[0, 1.4], [3.4, -0.6], [5.1, -1.4]], 1.1, GAL);
  kit.wear([[5.1, -8.8], [2.0, -12.6], [-2.4, -13.2]], 1.2);
  kit.wear([[0.6, -19.6], [0, -21.2]], 1.1);

  // ══ A ARTE (cenógrafo, DESIGN.md §140.1): a sala do ditado a giz ══
  // Para que servia: aqui se ditava um verbo à Casa. Quem ditava riscava as linhas na LOUSA DO CHÃO, as pedras desciam nos pontos, e a Casa lia o
  // desenho inteiro; quem conferia olhava da galeria. A lousa do chão é exatamente onde a Casa lê o giz (o retângulo de `readChalk`): fora dela, a
  // pedra de sempre. O que pesa é claro (as pedras, as placas), o giz é o mais claro de todos, a ardósia é escura e lisa, o resto é pedra no escuro.
  {
    // A LOUSA DO CHÃO: um plano de ardósia 4 mm acima do chão da grade, vazado nas nove placas (a placa afundada fica rente ao chão e tem de se
    // ver). NÃO é superfície do giz: o risco atravessa e cai no `gridFloor`, que é o que a Casa lê (nada mudou na leitura)
    const lx0 = GD.x - 1.5 * P - 0.5;
    const lx1 = GD.x + 1.5 * P + 0.5;
    const lz0 = GD.z - 1.5 * P - 0.5;
    const lz1 = GD.z + 1.5 * P + 0.5;
    const sh = new THREE.Shape();
    sh.moveTo(lx0, -lz1);
    sh.lineTo(lx1, -lz1);
    sh.lineTo(lx1, -lz0);
    sh.lineTo(lx0, -lz0);
    sh.closePath();
    for (let i = 0; i < 9; i++) {
      const [x, z] = cell(i);
      const h = GD.meia + 0.01; // (até o meio da moldura: a laje da placa nunca fica embaixo da ardósia)
      const hole = new THREE.Path();
      hole.moveTo(x - h, -(z + h));
      hole.lineTo(x - h, -(z - h));
      hole.lineTo(x + h, -(z - h));
      hole.lineTo(x + h, -(z + h));
      hole.closePath();
      sh.holes.push(hole);
    }
    const sg = new THREE.ShapeGeometry(sh);
    sg.rotateX(-Math.PI / 2);
    sg.translate(0, 0.004, 0);
    {
      const p = sg.attributes.position as THREE.BufferAttribute;
      const uv = sg.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3, -p.getZ(i) / 3);
    }
    const slateM = lambert(slateFloorTexture(), 0xffffff);
    slateM.polygonOffset = true;
    slateM.polygonOffsetFactor = -1;
    slateM.polygonOffsetUnits = -1;
    const slate = new THREE.Mesh(sg, slateM);
    slate.receiveShadow = true;
    slate.userData.noCollide = true; // (rente ao chão, 4 mm: é pele, não objeto)
    kit.group.add(slate);
    // O MEIO-FIO de pedra lavrada em volta (por fora do retângulo da leitura): a moldura diz «aqui se escreve», e é larga e baixa, sem a borda
    // escura e a laje clara das placas (não lê como placa)
    const curbM = lambert(M.dressed.map, 0xd0d2c6);
    curbM.polygonOffset = true;
    curbM.polygonOffsetFactor = -1;
    curbM.polygonOffsetUnits = -1;
    const CB = 0.28;
    for (const [a0, a1, b0, b1] of [
      [lx0 - CB, lx1 + CB, lz0 - CB, lz0],
      [lx0 - CB, lx1 + CB, lz1, lz1 + CB],
      [lx0 - CB, lx0, lz0, lz1],
      [lx1, lx1 + CB, lz0, lz1],
    ] as const) {
      const m = floorPlane(a0, a1, b0, b1, 0.005, curbM, ST);
      m.receiveShadow = true;
      m.userData.noCollide = true; // (rente ao chão)
      m.userData.merge = true; // (o `kit.bake` junta as quatro faixas num desenho só)
      kit.group.add(m);
    }
  }
  // A VERGA DO CAPÍTULO: quatro vigas de pedra lavrada atravessam o alto em mísulas (bem acima da trave das cordas e da roda; a 2ª rachou e levou o
  // estribo). A 1ª corre na borda da galeria
  {
    const BY = TETO - 0.5;
    for (const [z, cr] of [[GZ - 0.3, []], [-7.8, [0.34]], [-13.6, []], [-19.4, []]] as [number, number[]][]) {
      boxes.push(stoneBeam(kit, B, M, [X0, z], [X1, z], BY, { h: 0.5, w: 0.5, cracks: cr }));
      corbel(B, M, X0, BY, z, 1, 0, 0.62);
      corbel(B, M, X1, BY, z, -1, 0, 0.62);
      boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    }
  }
  // AS LESENAS e as mísulas embaixo da borda da galeria (a parede de 4 m que se vê ao voltar da lousa deixa de ser um muro liso); longe da escada
  {
    const CBy = GAL - 0.16;
    for (const x of [-6.4, -3.6, -0.8, 2.0]) {
      const les = x === -6.4 || x === -0.8;
      for (const [k, d, w] of [[0, 0.17, 0.44], [1, 0.12, 0.36], [2, 0.07, 0.28]] as const) B.stone(w, 0.14, d, M.dressed, x, CBy - 0.07 - k * 0.14, GZ - d / 2);
      boxes.push({ min: V(x - 0.22, CBy - 0.42, GZ - 0.17), max: V(x + 0.22, CBy, GZ) });
      if (!les) continue;
      const top = CBy - 0.42;
      B.stone(0.5, top - 0.24, 0.08, M.drum, x, 0.24 + (top - 0.24) / 2, GZ - 0.04);
      B.stone(0.62, 0.24, 0.1, M.dressed, x, 0.12, GZ - 0.05);
      boxes.push({ min: V(x - 0.31, 0, GZ - 0.1), max: V(x + 0.31, top, GZ) });
      rects.push([x - 0.31, GZ - 0.1, x + 0.31, GZ + 0.05]);
    }
  }
  // O BANCO de quem conferia, na galeria, à direita da entrada (pedra, sem encosto, de frente para o vão; o segredo fica do outro lado)
  {
    const bx0 = 1.2;
    const bx1 = 3.3;
    const bz = Z1 - 0.45;
    B.stone(bx1 - bx0, 0.09, 0.42, M.dressed, (bx0 + bx1) / 2, GAL + 0.42, bz);
    for (const f of [0.12, 0.5, 0.88]) B.stone(0.3, 0.38, 0.34, M.wall, bx0 + (bx1 - bx0) * f, GAL + 0.19, bz);
    kit.contact((bx0 + bx1) / 2, bz, bx1 - bx0 + 0.5, 0.8, GAL);
    boxes.push({ min: V(bx0, GAL, bz - 0.21), max: V(bx1, GAL + 0.47, bz + 0.21) });
    rects.push([bx0, bz - 0.21, bx1, bz + 0.21, GAL + 0.47]);
  }
  // A ÁGUA, longe da lousa (a ardósia é mantida seca; a água fica nos pés das paredes e embaixo da galeria): a linha da umidade, dois escorridos
  // onde não há tocha perto, e o chão encharcado no pé deles
  tideLine(kit, X0, GZ, X0, Z0, 0, 1, 0, 0.55);
  tideLine(kit, X1, ES.zPe, X1, Z0, 0, -1, 0, 0.5);
  tideLine(kit, X0, GZ, ES.x0 - 0.3, GZ, 0, 0, -1, 0.7);
  seep(kit, X0, GAL - 0.4, -6.2, 1, 0, 3.0, 0.5);
  wetPatch(kit, X0 + 0.7, 0, -6.2, 0.75, 1.1, 13, 0);
  seep(kit, 0.6, GAL - 0.3, GZ, 0, -1, 2.8, 0.45);
  wetPatch(kit, 0.6, 0, GZ - 0.6, 0.9, 0.6, 17, 0);
  // QUEM PASSOU: no canto embaixo da galeria (o mais longe da lousa), a vela de alguém e a contagem dele
  traces(kit, 1, X0 + 0.6, GZ - 0.9, { x: X0, z: GZ - 1.2, nx: 1, nz: 0 }, 7);
  // a fuligem velha em cima das tochas, as teias no alto dos cantos
  for (const [x, z, nx] of [[X0, -11.5, 1], [X0, -19.6, 1], [X1, -12.6, -1], [X1, -19.4, -1]] as const) kit.soot(x, 2.7, z, nx, 0, 0.6, 1.2);
  kit.soot(-5.0, 2.8, GZ, 0, -1, 0.6, 0.6);
  kit.soot(X0, GAL + 2.4, -0.4, 1, 0, 0.55, 0.9);
  kit.soot(2.6, GAL + 2.4, Z1, 0, -1, 0.55, 0.9);
  kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);
  kit.web(X1 - 0.05, TETO - 1.0, Z1 - 0.05, -1, 0, false, 0.8);

  B.flush(kit);
  kit.bake();

  // ══ O GIZ NO CHÃO (a regra da C8: a Casa olha uns pontos em cada vão; um risco que passa a menos de `lat` de todos eles conta) ══
  const hu = GD.meia / P;
  const atCR = (c: number, r: number): [number, number] => [GD.x + (c - 1) * P, GD.z + (r - 1) * P];
  const gapKey = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  const samples = C8_GAPS.map(([a, b]) => {
    const [ca, ra] = RC(a);
    const [cb, rb] = RC(b);
    const diag = ca !== cb && ra !== rb;
    return { key: gapKey(a, b), a, b, pts: (diag ? SALA.giz.diag : SALA.giz.orto).map((s) => atCR(ca + (cb - ca) * (hu + (1 - 2 * hu) * s), ra + (rb - ra) * (hu + (1 - 2 * hu) * s))) };
  });
  const G0x = GD.x - 1.5 * P - 0.5;
  const G1x = GD.x + 1.5 * P + 0.5;
  const G0z = GD.z - 1.5 * P - 0.5;
  const G1z = GD.z + 1.5 * P + 0.5;
  let gizRev = -1;
  let drawn: typeof samples = [];
  const readChalk = () => {
    if (ctx.chalk.revision === gizRev) return drawn;
    gizRev = ctx.chalk.revision;
    const dots = ctx.chalk.dotsOn(gridFloor).filter((d) => Math.abs(d.y) < 0.12 && d.x > G0x && d.x < G1x && d.z > G0z && d.z < G1z);
    const L2 = SALA.giz.lat * SALA.giz.lat;
    drawn = samples.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d.x - x) ** 2 + (d.z - z) ** 2 < L2)));
    return drawn;
  };
  const ALVO = glyphPattern(SALA.alvo);
  const ALVO_GAPS = ALVO.l.flatMap((l) => unitGaps(...(l.split('-').map(Number) as [number, number]))).sort().join();

  // ══ O ESTADO ══
  let solved = false;
  let fase: 'livre' | 'erro' = 'livre';
  let readT = 0;
  let failT = -1;
  let glow = 0;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let prevState = ctx.die.state;
  let aimIdx = -1; // (0..7 as cordas; 100 a frase do segredo)
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let touch = -1;
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre'; // (§175: sem «ACENDER DOIS», toda corda queima)
  const setRope = (gr: Grupo, len: number) => {
    gr.rope.visible = len > 0.01;
    gr.rope.scale.y = Math.max(0.01, len);
    gr.rope.position.set(gr.rx, RT - len / 2, gr.rz);
  };
  const setBoxes = (gr: Grupo) => {
    const on = gr.state === 'down' || (gr.state === 'fall' && gr.foot < 0.5);
    for (const x of gr.boxes) {
      x.b.min.y = on ? gr.foot + x.y0 : -50;
      x.b.max.y = on ? gr.foot + x.y1 : -50;
    }
  };
  const hang = (gr: Grupo) => {
    gr.state = 'hang';
    gr.t = 0;
    gr.vy = 0;
    gr.foot = SALA.pendura;
    gr.g.position.y = gr.foot;
    gr.flame.visible = false;
    gr.ropeMat.color.setHex(0x8a7550);
    setRope(gr, RT - gr.yTop);
    if (!gr.alvo) for (const i of gr.cells) stoneOn[i] = false;
    setBoxes(gr);
  };
  grupos.forEach(hang);
  // o chão de cada grupo agora: a placa (a pedra acompanha a que afundou), o fundo de um cesto ou o alto de um GRANDE (a pedra anda com a peça)
  const floorOf = (gr: Grupo) =>
    gr.alvo === 'A' ? cestoY + CE.fundo : gr.alvo === 'Q' ? qY + Q2.fundo : gr.alvo === 'G' ? centroY + TG.h : gr.alvo === 'S' ? sY + TG.h : 0.07 - 0.07 * plates[gr.cells[0]].k;
  const lado = { A: ladoA, G: ladoG, S: ladoS, Q: ladoQ };
  const burn = (gr: Grupo) => {
    gr.state = 'burn';
    gr.t = 0;
    ctx.sfx('ignite', `lgiz-${gr.k}`);
  };
  // A ZONA DO FOGO (a regra da s8, DESIGN.md §133.2): a corda queima quando o dado de Fogo encosta nela OU no ferro e na pedra que ela segura
  const ropeHit = (gr: Grupo, x: number, y: number, z: number, r: number) => {
    if (gr.state !== 'hang') return false;
    if (Math.hypot(x - gr.rx, z - gr.rz) < SALA.hit + r * 0.3 && y > gr.yTop - 0.3 && y < RT) return true;
    const m = 0.06 + r * 0.5;
    return gr.boxes.some((bx) => x > bx.b.min.x - m && x < bx.b.max.x + m && z > bx.b.min.z - m && z < bx.b.max.z + m && y > gr.foot + bx.y0 - m && y < gr.foot + bx.y1 + 0.3 + m);
  };
  // o dado de Peso numa placa LIVRE (não em cima de pedra, nem num cesto, nem em cima de um GRANDE; a placa 1 só com o GRANDE dela erguido; embaixo
  // do cesto A e do GRANDE do centro, erguidos, o dado não cabe: as placas 3 e 4 nunca são dele)
  const dieCell = () => {
    const d = ctx.die;
    if (d.face !== 2 || d.state !== 'rest') return -1;
    if (inBasket() || onCentro() || inQ() || onS()) return -1;
    return plates.findIndex((p, i) => p.holds() && p.down && !stoneOn[i] && i !== CE.c && i !== RO.centro.c && !(i === R2.peca.c && wheel2K > 0.98));
  };
  const drawing = () => plates.map((p, i) => (p.down ? i : -1)).filter((i) => i >= 0);
  const lines = () => readChalk().map((g) => [g.a, g.b] as [number, number]);
  const settled = () => grupos.every((g) => g.state === 'hang' || g.state === 'down') && !roda.moving && !roda2.moving;
  const resetGrade = () => {
    grupos.forEach(hang);
    roda.reset();
    roda2.reset();
    ladoA.mass = preA;
    ladoG.mass = TAM.G.peso;
    ladoS.mass = TAM.G.peso;
    ladoQ.mass = 0;
    plates.forEach((p) => p.reset());
    plates[RO.centro.c].force(true);
    plates[R2.peca.c].force(true);
    placeWheel();
    readT = 0;
    failT = -1;
    fase = 'livre';
  };

  // (L3, DESIGN.md §159) a recusa: as pedras penduradas, a roda e o centro afundado como no começo, as cordas frias, e o giz que ele escreveu na
  // lousa do chão apagado (o segredo da p25 fica)
  const recomecar = () => {
    resetGrade();
    ctx.chalk.clear(gridFloor);
    releaseDie = true; // (o dado que ficou na placa não pede outro julgamento: volta para a mão)
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      touch = -1;
      releaseDie = false;
    }
    prevState = d.state;
    // ── o dado de Fogo: as cordas (e o ferro delas) e a frase do segredo (o toque anotado em `clampDie`, ou o dado parado encostado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      let hit = touch;
      if (hit < 0) {
        for (const gr of grupos) if (hit < 0 && (lock < 0 || lock === gr.k) && ropeHit(gr, d.pos.x, d.pos.y, d.pos.z, d.R)) hit = gr.k;
        if (hit < 0 && (lock < 0 || lock === 100) && naFrase25(d.pos.x, d.pos.y, d.pos.z, d.R)) hit = 100;
      }
      if (hit >= 0 && gate.take()) {
        if (hit === 100) {
          if (!acende25()) ctx.sfx('error');
        } else if (armed() && grupos[hit].state === 'hang') burn(grupos[hit]);
        else ctx.sfx('error'); // (a corda está fria: a Casa está lendo, ou a sala já foi aceita)
      }
      touch = -1;
    }
    // ── as cordas queimando e as pedras caindo (a que está em cima de uma peça de roda cai NELA e passa a pesar nela) ──
    for (const gr of grupos) {
      if (gr.state === 'burn') {
        if (!ctx.paused()) gr.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, gr.t / SALA.queima);
        gr.flame.visible = true;
        gr.flame.material.map = kit.frame(t * 9 + gr.k * 2);
        gr.flame.position.set(gr.rx, gr.yTop + 0.02, gr.rz + 0.03);
        gr.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          gr.state = 'fall';
          gr.vy = 0;
          gr.flame.visible = false;
          setRope(gr, (RT - gr.yTop) * 0.45); // (o pedaço de cima fica preso na argola, queimado)
        }
      } else if (gr.state === 'fall') {
        gr.vy += 14 * dt;
        gr.foot -= gr.vy * dt;
        const fl = floorOf(gr);
        if (gr.foot <= fl) {
          gr.foot = fl;
          gr.state = 'down';
          if (gr.alvo) {
            lado[gr.alvo].mass += gr.peso;
            ctx.sfx('weightDown');
          } else {
            for (const i of gr.cells) stoneOn[i] = true;
            ctx.sfx('plate', 'pedra'); // (a pedra caindo na placa, como na Lousa de Pedra; §180)
          }
        }
      } else if (gr.state === 'down') gr.foot = floorOf(gr);
      gr.g.position.y = gr.foot;
      setBoxes(gr);
    }
    // ── as duas rodas (a regra da s3) e as placas ──
    roda.update(ctx.paused() ? 0 : dt);
    roda2.update(ctx.paused() ? 0 : dt);
    placeWheel();
    // (a arte) no ar, o GRANDE balança: mais enquanto a roda anda, e vai se acalmando; pousado, para
    for (const [G, y, rd] of [[CEN, centroY, roda], [PS, sY, roda2]] as const) {
      const up = Math.min(1, Math.max(0, (y - 0.12) / 0.3));
      const want = up * (rd.moving ? 1 : 0.2);
      G.swayA += (want - G.swayA) * Math.min(1, dt * (want > G.swayA ? 2.5 : 0.35));
      G.sw.rotation.x = G.swayA * 0.035 * Math.sin(t * 2.2);
      G.sw.rotation.z = G.swayA * 0.02 * Math.sin(t * 1.7 + 1.1);
    }
    // (a arte, §175.1) os dois cestos no ar: enquanto a roda anda, balançam (até ~1°) e, parados no ar, se acalmam até parar; pousados, nada.
    // Os dois iguais (o A pousa na placa 3; o Q, que nunca encosta, é o que se vê balançar depois de descer)
    for (const [C, y, rd] of [[CA, cestoY, roda], [CQ, qY, roda2]] as const) {
      const want = y > 0.1 && rd.moving ? 1 : 0;
      C.swayA += (want - C.swayA) * Math.min(1, dt * (y <= 0.1 ? 8 : want > C.swayA ? 2.5 : 0.45));
      C.sw.rotation.x = C.swayA * 0.018 * Math.sin(t * 2.0 + 0.4);
      C.sw.rotation.z = C.swayA * 0.012 * Math.sin(t * 1.6 + 2.0);
    }
    for (const p of plates) p.update(dt);
    // o IGUAL de cada roda: aceso quando os dois lados pesam o mesmo e ela está parada
    for (const [P, rd] of [[igualP, roda], [igual2P, roda2]] as const) {
      const igual = rd.equal && !rd.moving;
      P.fire = (P.fire ?? 0) + ((igual ? 1 : 0) - (P.fire ?? 0)) * Math.min(1, dt * 6);
      P.mat.color.setScalar(0.62 + 0.38 * (P.fire ?? 0));
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const gr of grupos) if (gr.state === 'hang') gr.ropeMat.color.setHex(aimed === gr.k && armed() ? 0xe0b878 : 0x8a7550);
    if (aimed === 100) for (const b of partes25) b.highlight(true);
    // ── o quadro: a cópia, a leitura ──
    if (solved) live.draw(ALVO.p, lines(), '#ffd36b', 1.2);
    else if (fase === 'erro') {
      // (L2/L3, DESIGN.md §159) a cópia não pisca o que ele escreveu: a Casa recusa e, no escuro, a sala volta ao começo (o giz da lousa apagado)
      if (!ctx.paused() && failT < 90) failT -= dt;
      live.draw([], [], '#ffb048', COPY_GLOW);
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        ctx.recusa({ secs: SALA.tempo.escuro });
      }
    } else {
      live.draw([], [], '#ffb048', COPY_GLOW); // (L2: a cópia não acompanha ao vivo; fica vazia até a Casa aceitar)
      // a leitura (o julgamento, L3): nada se mexe e o dado de Peso descansa numa placa livre (depois de um erro, ele volta antes)
      if (settled() && !releaseDie && dieCell() >= 0) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          readT = 0;
          const pts = drawing();
          const ok = pts.join() === ALVO.p.join() && readChalk().map((g) => g.key).sort().join() === ALVO_GAPS;
          if (ok) {
            solved = true;
            ctx.sfx('piece');
            ctx.sfx('door');
            door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
          } else {
            fase = 'erro';
            failT = 0.4; // (L3: a recusa logo em seguida)
          }
        }
      } else readT = 0;
    }
    glow += ((solved ? 1 : 0) - glow) * Math.min(1, dt * 4);
    for (const p of modelo.panels) {
      p.fire = glow;
      p.mat.color.setScalar(0.62 + 0.38 * glow);
    }
    doorK += ((solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    // ── o segredo da p25: a luz corre pela frase; na casa, a Casa lê; UM (ou PEQUENO) ergue a pedra ──
    if (fase25 === 'espera') {
      if (!ctx.paused()) {
        fase25 = 'corre';
        step25 = 0;
        partes25[0].set(true);
      }
    } else if (fase25 === 'corre') {
      if (!ctx.paused() && !partes25[step25].running()) {
        wait25 += dt;
        if (step25 === 0) {
          if (wait25 >= 0.05 && wait25 - dt < 0.05) {
            const w = leCasa25();
            if (w === PE.nome || w === 'pequeno') {
              ok25 = true;
              if (st25 === 'pedestal') {
                st25 = 'desce';
                ctx.sfx('chainRun');
              }
            } else if (casa25 && ctx.chalk.dotsOn(casa25.mesh).length) {
              ctx.chalk.clear(casa25.mesh); // (não nomeia a pedra: é boato, a Casa apaga)
              soot25 = 1;
              ctx.sfx('burnout');
            }
          }
          if (wait25 >= 0.55) {
            wait25 = 0;
            step25 = 1;
            partes25[1].set(true);
          }
        } else if (wait25 > 0.2) {
          wait25 = 0;
          if (ok25) fase25 = 'acesa';
          else {
            for (const b of partes25) b.set(false);
            fase25 = 'apagada';
          }
        }
      }
    }
    for (const b of partes25) b.update(ctx.paused() ? 0 : dt, t);
    if (casa25) {
      casa25.mat.emissiveIntensity += ((ok25 ? 0.32 : 0) - casa25.mat.emissiveIntensity) * Math.min(1, dt * 5);
      if (soot25 > 0) soot25 = Math.max(0, soot25 - dt / 1.2);
      casa25.mat.color.setScalar(1 - 0.75 * Math.min(1, soot25 * 1.6));
    }
    // o gancho desce, pega a pedra e a ergue; a plaquinha sobe (e abre o nicho)
    const eyeY = () => stone25.position.y + TP.h + 0.12;
    if (st25 === 'desce') {
      hookY = Math.max(eyeY(), hookY - 1.0 * dt);
      if (hookY <= eyeY() + 1e-4) st25 = 'sobe';
    } else if (st25 === 'sobe') {
      hookY = Math.min(hookRest + PE.sobe, hookY + 0.75 * dt);
      stone25.position.y = hookY - TP.h - 0.12;
      if (stone25.position.y > ped25Top + 0.2) stone25On = false;
      if (hookY >= hookRest + PE.sobe - 1e-4) {
        st25 = 'alto';
        ctx.sfx('liftStop');
      }
    }
    stone25Box.min.y = stone25.position.y;
    stone25Box.max.y = stone25.position.y + TP.h;
    hook25.position.set(PE.x, hookY, PE.z);
    hookChain.scale.set(1, Math.max(0.02, armY - (hookY + 0.06)), 1);
    hookChain.position.set(PE.x, hookY + 0.06, PE.z);
    plate25.update(dt);
    niche25?.update(dt, t);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__lousaGiz = {
      state: () => ({
        solved,
        fase,
        door: +doorK.toFixed(2),
        grupos: grupos.map((g) => `${g.cells.join('-')}${g.alvo ? `>${g.alvo}` : ''}:${g.state}`),
        roda: { k: +roda.k.toFixed(2), a: roda.mass('a'), b: roda.mass('b'), igual: roda.equal, moving: roda.moving },
        roda2: { k: +roda2.k.toFixed(2), a: roda2.mass('a'), b: roda2.mass('b'), igual: roda2.equal, moving: roda2.moving },
        down: drawing(),
        giz: readChalk().map((g) => g.key).sort(),
        alvo: { p: ALVO.p, giz: ALVO_GAPS },
        die: dieCell(),
        inBasket: inBasket(),
        inQ: inQ(),
        releaseDie,
        p25: { fase: fase25, ok: ok25, pedra: st25, casa: leCasa25(), aberto: !stone25On },
      }),
      // (para os testes mirarem de verdade) a corda k (o pé dela), a placa i, o fundo do cesto, um vão, a casa e o soquete do segredo
      rope: (k: number) => [grupos[k].rx, grupos[k].yTop + 0.06, grupos[k].rz],
      cell: (i: number) => cell(i),
      basket: () => [sock.x, sock.y, sock.z],
      basketQ: () => [sockQ.x, sockQ.y, sockQ.z],
      gap: (a: number, b: number) => samples.find((s) => s.key === gapKey(a, b))?.pts,
      casa25: () => (casa25 ? { c: casa25.c.toArray(), n: n25.toArray(), H: casa25.H } : null),
      sock25: () => sock25.toArray(),
      burn: (k: number) => armed() && grupos[k]?.state === 'hang' && burn(grupos[k]),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Lousa de Giz',
    // (o que se vê da galeria: das pedras que pendem, uma já desceu. Constata a anomalia sem dizer se ela é ponto ou estorvo (serve à isca da cruz
    // MAIS e à saída); "desceu", e não "caiu": ela está na corrente. Sem "chão", que já é da s6. Narrador, 30/11)
    subtitle: T('Pó branco em tudo.', 'White dust on everything.', 'Polvo blanco en todo.'), // (§164: a antiga apontava o centro afundado, a virada)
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
    boxes: [...boxes, ...kit.boxes, ...grupos.flatMap((g) => g.boxes.map((x) => x.b)), centroBox, ...cestoBoxes.map((c) => c.b), PS.box, ...CQ.bx.map((c) => c.b), stone25Box],
    sockets: [sock, sockQ, { x: sock25.x, y: sock25.y + 0.08, z: sock25.z, r: 0.25, autoAim: false }], // (§184: a p25 é segredo)
    interactables: niche25 ? [niche25.interactable] : [],
    ambience: { size: 0.85 },
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      else {
        // (os GRANDES e os cestos ficam sempre no caminho: em cima, ninguém passa por baixo; embaixo, estão no chão; o cesto Q, no ar, à altura do peito)
        for (const c of [c4, c1]) out.push([c[0] - TG.w / 2 - 0.02, c[1] - TG.w / 2 - 0.02, c[0] + TG.w / 2 + 0.02, c[1] + TG.w / 2 + 0.02]);
        out.push([c3[0] - CW / 2, c3[1] - CW / 2, c3[0] + CW / 2, c3[1] + CW / 2]);
        out.push([c2[0] - QW / 2, c2[1] - QW / 2, c2[0] + QW / 2, c2[1] + QW / 2]);
        for (const g of grupos) if (g.state === 'down' && !g.alvo) out.push(...g.rects);
      }
      return out;
    },
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (hh > 1e-6 && armed())
        for (const gr of grupos) {
          if (gr.state !== 'hang') continue;
          const tt = ((gr.rx - o.x) * dir.x + (gr.rz - o.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + dir.x * tt - gr.rx, o.z + dir.z * tt - gr.rz);
          const py = o.y + dir.y * tt;
          if (lat > 0.2 || py < gr.yTop - 0.25 || py > RT) continue;
          if (tt < bt) {
            bt = tt;
            bi = gr.k;
            // (o alvo é o PÉ da corda, logo acima do olhal, onde quer que a mira esteja nela: o arco baixo do motor alcança um ponto mais baixo de
            // mais longe; a regra da C8)
            best = V(gr.rx, gr.yTop + 0.06, gr.rz);
          }
        }
      if (fase25 !== 'corre' && fase25 !== 'espera' && !ok25) {
        const den = -dir.z; // (o plano da frase olha para -z)
        if (den < -1e-3) {
          const tt = (Z1 - 0.03 - o.z) / dir.z;
          if (tt > 0.3 && tt < 10 && tt < bt) {
            const hx = o.x + dir.x * tt;
            const hy = o.y + dir.y * tt;
            const u = u25(hx);
            if (u > zona25.u0 - 0.25 && u < zona25.u1 + 0.25 && hy > zona25.y0 - 0.25 && hy < zona25.y1 + 0.25) {
              bt = tt;
              bi = 100;
              best = ponto25(u, hy);
            }
          }
        }
      }
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      if (armed())
        for (const gr of grupos) {
          if (gr.state !== 'hang' || (lock >= 0 && lock !== gr.k)) continue;
          const q = V(gr.rx, Math.max(gr.yTop + 0.06, Math.min(RT - 0.1, p.y)), gr.rz);
          const dd = q.distanceTo(p);
          if (dd < bd) {
            bd = dd;
            best = q;
          }
        }
      if ((lock < 0 || lock === 100) && fase25 !== 'corre' && fase25 !== 'espera' && !ok25) {
        const q = ponto25(u25(p.x), p.y);
        const dd = q.distanceTo(p);
        if (dd < bd) best = q;
      }
      return best;
    },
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
      // o toque do Fogo nas cordas (ou no ferro e na pedra delas) e na frase do segredo, a cada passo da física (DESIGN.md §133.2)
      const d = ctx.die;
      if (touch < 0 && d.face === 3 && d.thrown && gate.ready()) {
        for (const gr of grupos) if (touch < 0 && (lock < 0 || lock === gr.k) && ropeHit(gr, p.x, p.y, p.z, r)) touch = gr.k;
        if (touch < 0 && (lock < 0 || lock === 100) && naFrase25(p.x, p.y, p.z, r)) touch = 100;
      }
    },
    groundY: (x, z, feetY) => {
      if (z > GZ) return GAL;
      if (x > ES.x0 && z > ES.zPe && z <= ES.zTop) return feetY !== undefined && feetY < stairY(z) - 1.2 ? 0 : stairStep(z);
      return 0;
    },
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      if (z > GZ) return y > GAL - 0.6 ? GAL : 0;
      if (x > ES.x0 && z > ES.zPe && z <= ES.zTop) return y > stairY(z) - 0.6 ? stairStep(z) : 0;
      return 0;
    },
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso numa placa, num cesto ou em cima de um GRANDE fica (é ele que faz a Casa ler e as rodas andarem); o de Fogo volta sozinho;
    // depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && (plates.some((p) => p.holds()) || inBasket() || onCentro() || inQ() || onS()),
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x - SALA.porta.x) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    recomecar,
    estado: () => ({ fase, rodas: [+roda.k.toFixed(2), +roda2.k.toFixed(2)], grupos: grupos.map((g) => g.state), giz: ctx.chalk.dotsOn(gridFloor).length > 0, solved }),
    reset() {
      resetGrade();
      solved = false;
      glow = 0;
      doorK = 0;
      door.setOpen(0);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      releaseDie = false;
      // (o segredo: só volta a fechar se a folha não foi pega)
      if (!niche25?.taken) {
        for (const b of partes25) b.set(false, true);
        fase25 = 'apagada';
        ok25 = false;
        st25 = 'pedestal';
        hookY = hookRest;
        stone25.position.y = ped25Top + 0.07;
        stone25On = true;
        plate25.force(true);
        niche25?.reset();
      }
    },
    skip() {
      // resolvida: a pequena no cesto A e o cesto embaixo (o centro em cima), a pedra do canto no cesto Q e o GRANDE da placa 1 erguido, a barra
      // 5-7 no chão, a cópia de ouro e a porta aberta, sem som
      for (const k of SALA.solucao.queima) {
        const gr = grupos[k];
        gr.state = 'down';
        gr.ropeMat.color.setHex(0x2a2018);
        setRope(gr, (RT - gr.yTop) * 0.45);
        if (gr.alvo) lado[gr.alvo].mass += gr.peso;
        else for (const i of gr.cells) stoneOn[i] = true;
      }
      roda.set(SALA.solucao.rodas[0]);
      roda2.set(SALA.solucao.rodas[1]);
      placeWheel();
      for (const [i, p] of plates.entries()) p.force(stoneOn[i] || (i === CE.c && wheelK < 0.02) || (i === RO.centro.c && wheelK > 0.98) || (i === R2.peca.c && wheel2K > 0.98));
      for (const k of SALA.solucao.queima) {
        grupos[k].foot = floorOf(grupos[k]);
        grupos[k].g.position.y = grupos[k].foot;
        setBoxes(grupos[k]);
      }
      solved = true;
      glow = 1;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}

