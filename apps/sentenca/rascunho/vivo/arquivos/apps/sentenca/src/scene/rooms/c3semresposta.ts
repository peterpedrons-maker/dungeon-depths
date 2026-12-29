// CAPÍTULO 3 · SALA 3 · SEM RESPOSTA (docs/cap3/planta.md §4; DESIGN.md §194; PUZZLES.md Sala 47; `tools/verify_c3_semresposta.mjs`). OS ECOS
// COMO PEÇA (docs/IDEIAS_PUZZLES.md, ideia 19): o gesto que cada eco mudo repete é a informação que falta. Fogo, Peso e Eco na mão. A 1ª sala difícil
// do capítulo (faixa 3), depois das duas de descoberta.
// O LUGAR: um salão ESCURO (nenhuma tocha perto do meio), com uma galeria na entrada, 1 m acima. No meio, um TABULEIRO de 5 x 5 lajes de
// LINGUETA (o Peso afunda a laje e a lingueta trava: ela fica afundada, só a recusa ou o recomeçar a soltam), três COLUNAS em três casas e duas
// lajes VELHAS, presas desde sempre. Nas pontas de algumas linhas e colunas, bancos de pedra com o glifo VER; em cada um, uma TESTEMUNHA (um eco
// mudo) que repete sempre o mesmo gesto: olha ao longo da linha dela (o braço estendido) e bate N vezes na pedra da frente (N de 0 a 3; com 0, só
// abaixa a cabeça: sem resposta). Nos quatro cantos, braseiros de VIGÍLIA (rooms/c3kit.ts).
//  - AS TESTEMUNHAS SÓ SE VEEM NA LUZ: um eco mudo é pó na luz. Cada braseiro aceso as mostra até uns 6 m (a soma das luzes); as dos cantos
//    aparecem com um braseiro, as do MEIO de cada lado (a 4,3 a 4,8 m dos dois braseiros daquele lado) só com os DOIS acesos: o dado de Fogo num, o
//    eco do Fogo no outro. Com um só, delas só se vê uma faísca ou outra;
//  - CADA TESTEMUNHA CONTA O QUE VÊ: as lajes afundadas na linha dela, da ponta dela até a primeira coluna (a coluna tapa; é o VER). As duas lajes
//    velhas ensinam a conta (a testemunha do canto do fundo, à direita, olha a coluna 4: vê as duas velhas e bate duas vezes);
//  - O JULGAMENTO: o dado de Peso na placa J, diante da porta de saída. A Casa abre se TODAS as testemunhas dizem a verdade sobre o tabuleiro; se
//    não, recusa (o escuro; as linguetas soltam, os braseiros apagam, a sala volta ao começo). Ela nunca diz qual testemunha mentiu.
// O verificador prova: o tabuleiro que torna todas verdadeiras é UM só; contar a linha inteira (a coluna não tapa) não tem resposta (as duas da
// linha 0 batem 1 e 0); sem as quatro do meio (quem não acende dois braseiros juntos) sobram 828 tabuleiros.
// A SOLUÇÃO (PUZZLES.md Sala 47): travar as lajes (0,1), (2,0), (2,1), (2,3), (4,1) e (4,3) (linha, coluna: a linha 0 é a da frente, a coluna 0 a
// da esquerda de quem entra) e pôr o Peso em J.
// A ARTE é básica e legível (o `cenografo` faz a fina). Sem folha em segredo nesta sala (planta §7).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST, planoMetros } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { makeEco, type EcoPose } from '../ecos';
import { planDoors } from '../plan';
import { stairs } from './shell';
import { c3Mats, vigilBrazier, type Vigil } from './c3kit';
import { propsSemResposta } from './cap3Props';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o OESTE do mundo), z +2 na parede da entrada (o norte) e -16 no fundo (o sul); y 0 = o chão
// (-27 no mundo); a galeria da entrada fica em y = 1 (-26), até z = `galeria.z`, com a escada descendo até `escada.zPe`.
// `tabuleiro`: n x n lajes, `passo` entre os meios, o meio da linha 2 em z = `zc` (x = 0 na coluna 2); a linha 0 é a da FRENTE (perto da entrada) e
// a coluna 0 a da ESQUERDA; `banco` = a distância do banco de uma testemunha ao meio da 1ª laje da linha dela. `pilares` e `velhas`: [linha, coluna].
// `testemunhas`: o lado (`esq` olha para a direita ao longo da linha i; `dir`, para a esquerda; `frente` olha para o fundo ao longo da coluna i;
// `fundo`, para a frente) e quantas vezes bate. `luz`: o alcance de um braseiro (a luz dele cai a zero em `raio` metros) e o quanto de luz somada
// mostra uma testemunha (`limiar`).
const SALA = {
  "caixa": { "X0": -8, "X1": 8, "Z0": -16, "Z1": 2, "H": 7, "entrada": -3, "porta": -1 },
  "galeria": { "y": 1, "z": -1.4, "escada": { "x0": -4.3, "x1": -1.7, "zPe": -3.4, "n": 6 } },
  "tabuleiro": { "n": 5, "passo": 1.35, "zc": -9.0, "meia": 0.5, "banco": 1.5 },
  "pilares": [[0, 3], [1, 4], [2, 2]],
  "velhas": [[2, 4], [4, 4]],
  "testemunhas": [
    { "lado": "esq", "i": 0, "n": 1 },
    { "lado": "esq", "i": 2, "n": 2 },
    { "lado": "dir", "i": 0, "n": 0 },
    { "lado": "dir", "i": 2, "n": 2 },
    { "lado": "dir", "i": 4, "n": 3 },
    { "lado": "frente", "i": 1, "n": 3 },
    { "lado": "frente", "i": 2, "n": 0 },
    { "lado": "fundo", "i": 0, "n": 1 },
    { "lado": "fundo", "i": 2, "n": 0 },
    { "lado": "fundo", "i": 3, "n": 2 },
    { "lado": "fundo", "i": 4, "n": 2 }
  ],
  "braseiros": [
    { "id": "NO", "x": -4.8, "z": -4.7 },
    { "id": "NE", "x": 4.8, "z": -4.7 },
    { "id": "SO", "x": -4.8, "z": -13.3 },
    { "id": "SE", "x": 4.8, "z": -13.3 }
  ],
  "luz": { "raio": 6.0, "limiar": 0.32 },
  "J": { "x": -1.0, "z": -14.9 }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const GAL = SALA.galeria.y;
const GZ = SALA.galeria.z;
const ES = SALA.galeria.escada;
const TB = SALA.tabuleiro;
const NB = TB.n;
const P = TB.passo;
const LUZ = SALA.luz;
type Lado = 'esq' | 'dir' | 'frente' | 'fundo';
// o meio da laje (linha r, coluna c)
const cellX = (c: number) => (c - (NB - 1) / 2) * P;
const cellZ = (r: number) => TB.zc - (r - (NB - 1) / 2) * P;
const key = (r: number, c: number) => r * NB + c;
const PIL = new Set(SALA.pilares.map(([r, c]) => key(r, c)));
const OLD = new Set(SALA.velhas.map(([r, c]) => key(r, c)));
// a linha de uma testemunha, da ponta dela para dentro
const linha = (lado: Lado, i: number): number[] => {
  const ks = [...Array(NB).keys()];
  if (lado === 'esq') return ks.map((c) => key(i, c));
  if (lado === 'dir') return ks.reverse().map((c) => key(i, c));
  if (lado === 'frente') return ks.map((r) => key(r, i));
  return ks.reverse().map((r) => key(r, i));
};
// o que ela VÊ: da ponta até a primeira coluna (a coluna tapa)
const vista = (lado: Lado, i: number): number[] => {
  const out: number[] = [];
  for (const k of linha(lado, i)) {
    if (PIL.has(k)) break;
    out.push(k);
  }
  return out;
};
// onde ela senta (o banco) e para onde olha
const assento = (lado: Lado, i: number) => {
  const d = TB.banco;
  if (lado === 'esq') return { x: cellX(0) - d, z: cellZ(i), dx: 1, dz: 0, yaw: Math.PI / 2 };
  if (lado === 'dir') return { x: cellX(NB - 1) + d, z: cellZ(i), dx: -1, dz: 0, yaw: -Math.PI / 2 };
  if (lado === 'frente') return { x: cellX(i), z: cellZ(0) + d, dx: 0, dz: -1, yaw: Math.PI };
  return { x: cellX(i), z: cellZ(NB - 1) - d, dx: 0, dz: 1, yaw: 0 };
};

// (cenógrafo, 13/12) o quanto a lingueta salta da caixa por cima da borda da laje (m), e a pedra encardida das lajes velhas (pixel a pixel: o pó
// assentado nas bordas, a ferrugem que escorreu da lingueta, do lado da entrada, e uma racha)
const LING = 0.09;
const oldTex = new Map<number, THREE.CanvasTexture>();
function oldSlabTexture(seed: number) {
  const got = oldTex.get(seed);
  if (got) return got;
  const S = 32;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const g = cv.getContext('2d')!;
  let s = 977 + seed * 131;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const edge = Math.min(x, y, S - 1 - x, S - 1 - y);
      // o pó: mais grosso junto da borda, manchado no meio
      const dust = (edge < 3 ? 0.75 : 0.28) + rnd() * 0.3;
      // a ferrugem: escorre do meio da borda de cima (a da lingueta) para dentro, afinando
      const rust = y < 14 && Math.abs(x - 16 + Math.sin(y * 0.6) * 1.5) < 3.2 - y * 0.2 ? 0.9 - y * 0.05 : 0;
      if (rust > 0.2 && rnd() < rust) g.fillStyle = rnd() < 0.5 ? 'rgba(74,52,38,0.85)' : 'rgba(58,42,34,0.8)';
      else if (rnd() < dust * 0.55) g.fillStyle = rnd() < 0.6 ? 'rgba(24,26,30,0.55)' : 'rgba(40,40,44,0.45)';
      else continue;
      g.fillRect(x, y, 1, 1);
    }
  // a racha, de uma quina para o meio, torta
  let cx = 3 + Math.floor(rnd() * 4);
  g.fillStyle = 'rgba(6,7,9,0.95)';
  for (let y = S - 3; y > 12; y--) {
    if (rnd() < 0.45) cx += rnd() < 0.7 ? 1 : -1;
    g.fillRect(cx, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  oldTex.set(seed, t);
  return t;
}

// O GESTO DE UMA TESTEMUNHA (um laço de 9 s): sentada, olha ao longo da linha com o braço estendido; volta; bate N vezes na pedra da frente (a mão
// desce até ela; cada batida acende um pó de luz na pedra); descansa. Com N = 0, depois de olhar, abaixa a cabeça (sem resposta).
const PERIODO = 9;
const T_BATE = 0.38; // (a fração do laço em que começa a 1ª batida)
const PASSO_BATE = 0.075; // (entre uma batida e a outra: 0,68 s)
const sentada = { sit: 1, seat: 0.45 };
const POSE = {
  descansa: { ...sentada, lean: 0.12, head: 0.2, armR: [0.45, 0.05, 0.85], armL: [0.45, 0.05, 0.85] } as EcoPose,
  olha: { ...sentada, lean: 0.42, head: -0.05, armR: [1.45, 0.02, 0.02], armL: [0.35, 0.08, 0.6] } as EcoPose,
  ergue: { ...sentada, lean: 0.3, head: 0.3, armR: [1.0, 0.04, 1.35], armL: [0.45, 0.05, 0.85] } as EcoPose,
  bate: { ...sentada, lean: 0.5, head: 0.4, armR: [0.95, 0.04, 0.05], armL: [0.45, 0.05, 0.85] } as EcoPose,
  cabisbaixa: { ...sentada, lean: 0.3, head: 0.75, armR: [0.4, 0.05, 1.0], armL: [0.4, 0.05, 1.0] } as EcoPose,
};
const gesto = (n: number): [number, EcoPose][] => {
  const k: [number, EcoPose][] = [[0, POSE.descansa], [0.07, POSE.olha], [0.24, POSE.olha], [0.32, POSE.descansa]];
  if (n === 0) return [...k, [0.4, POSE.cabisbaixa], [0.9, POSE.cabisbaixa]];
  for (let j = 0; j < n; j++) {
    k.push([T_BATE + j * PASSO_BATE, POSE.ergue]);
    k.push([T_BATE + j * PASSO_BATE + 0.035, POSE.bate]);
  }
  k.push([T_BATE + n * PASSO_BATE + 0.04, POSE.descansa]);
  return k;
};

export function buildC3SemResposta(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Sem Resposta'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'B' as const, at: SALA.caixa.porta } : PD.exit;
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
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X0 - 0.45, 0, Z0 - 0.45, X0, H, Z1); // a esquerda (o leste do mundo)
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a direita (o oeste)
  // o corpo da galeria (cheio até o piso dela) e a cornija da borda; a escada desce do lado da entrada
  B.stone(X1 - X0, GAL, Z1 - GZ, M.dressed, (X0 + X1) / 2, GAL / 2, (GZ + Z1) / 2);
  boxes.push({ min: V(X0, 0, GZ), max: V(X1, GAL, Z1) });
  B.stone(X1 - X0, 0.12, 0.22, M.dressed, (X0 + X1) / 2, GAL - 0.06, GZ - 0.06);
  boxes.push({ min: V(X0, GAL - 0.12, GZ - 0.17), max: V(X1, GAL, GZ) }); // (a cornija da borda)
  // (o jogador de baixo não entra no corpo da galeria: menos no vão da escada, que sobe até ela)
  rects.push([X0, GZ - 0.17, ES.x0, Z1, GAL], [ES.x1, GZ - 0.17, X1, Z1, GAL]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: GZ, yLow: 0, yHigh: GAL, n: ES.n }));
  // o parapeito da galeria (menos no vão da escada)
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

  // ══ O TABULEIRO: as lajes de lingueta, as colunas, as lajes velhas ══
  const latched: boolean[] = Array(NB * NB).fill(false);
  type Laje = ReturnType<typeof makePlate> & { k0: number };
  const lajes: Laje[] = [];
  const rustM = new THREE.MeshLambertMaterial({ color: 0x4a3a30 });
  const steelM = new THREE.MeshLambertMaterial({ color: 0x7c8494 }); // (a lingueta nova: o ferro raspado, claro, que se nota no escuro)
  const tongues: THREE.Object3D[] = [];
  // (as linguetas novas são um desenho só: cada uma é uma instância; as duas velhas, enferrujadas, são malhas à parte)
  const tongueIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.03, 0.2), steelM, NB * NB);
  tongueIM.userData.noCollide = true;
  tongueIM.frustumCulled = false;
  tongueIM.count = 0;
  const tongueAt: number[] = [];
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let r = 0; r < NB; r++)
    for (let c = 0; c < NB; c++) {
      const k = key(r, c);
      const x = cellX(c);
      const z = cellZ(r);
      if (PIL.has(k)) {
        // a COLUNA (do chão ao teto): tapa a vista de quem olha ao longo da linha
        solid(x - 0.36, 0, z - 0.36, x + 0.36, H, z + 0.36, M.dressed);
        B.stone(0.9, 0.22, 0.9, M.dressed, x, 0.11, z);
        boxes.push({ min: V(x - 0.45, 0, z - 0.45), max: V(x + 0.45, 0.22, z + 0.45) }); // (o plinto)
        B.stone(0.9, 0.22, 0.9, M.dressed, x, H - 0.11, z);
        // (cenógrafo, 13/12) coluna de verdade, não um paralelepípedo: o toro em cima do plinto, o colarinho e o ábaco do capitel, e a cinta no
        // meio (onde dois tambores se encontram). Tudo rente: a colisão continua a do fuste e a do plinto
        B.stone(0.8, 0.08, 0.8, M.dressed, x, 0.26, z);
        B.stone(0.78, 0.07, 0.78, M.dressed, x, H - 0.62, z);
        B.stone(0.84, 0.2, 0.84, M.dressed, x, H - 0.32, z);
        B.stone(0.76, 0.06, 0.76, M.dressed, x, 2.9 + ((r + c) % 2) * 0.35, z);
        kit.contact(x, z, 1.25, 1.25);
        continue;
      }
      const old = OLD.has(k);
      const pl = makePlate(kit, ctx, {
        x,
        z,
        half: TB.meia,
        batch: B,
        load: () => old || latched[k],
        onChange: (down) => {
          // a LINGUETA: afundou com o dado em cima, trava (e fica)
          if (down && !old && !latched[k]) {
            latched[k] = true;
            ctx.sfx('latchShut');
            ctx.sfx('latchShut', 'salto', new THREE.Vector3(x, 0, z)); // (sonoplasta, §200: e a língua pequena de ferro saltando da caixa, do lado da laje)
          }
        },
      }) as Laje;
      pl.k0 = k;
      boxes.push(...pl.boxes);
      lajes.push(pl);
      // A LINGUETA (cenógrafo, 13/12): a CAIXA de ferro fica sempre na moldura, do lado da entrada (diz «esta laje tem trava» antes de qualquer
      // coisa); a lingueta, um tom mais clara, SALTA dela por cima da borda da laje afundada quando trava (e volta para dentro quando solta)
      B.stone(0.3, 0.035, 0.13, M.iron, x, 0.0975, z + TB.meia + 0.04);
      B.stone(0.06, 0.012, 0.02, M.chain, x - 0.1, 0.121, z + TB.meia + 0.04); // (os dois rebites)
      B.stone(0.06, 0.012, 0.02, M.chain, x + 0.1, 0.121, z + TB.meia + 0.04);
      const tg = old ? new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.2), rustM) : new THREE.Object3D();
      tg.position.set(x, 0.058, z + TB.meia + 0.04 - LING);
      tg.userData.noCollide = true;
      if (old) kit.group.add(tg);
      else {
        tongueAt[k] = tongueIM.count++;
        tongueIM.setMatrixAt(tongueAt[k], ZERO);
      }
      tongues[k] = tg;
      if (old) {
        // a laje velha: a pedra encardida de anos afundada (o pó assentado nas bordas, a mancha de ferrugem que escorreu da lingueta, uma racha)
        const stain = new THREE.Mesh(new THREE.PlaneGeometry(2 * TB.meia - 0.04, 2 * TB.meia - 0.04), new THREE.MeshLambertMaterial({ map: oldSlabTexture(k), transparent: true, depthWrite: false }));
        stain.rotation.x = -Math.PI / 2;
        stain.position.set(0, 0.0365, 0);
        stain.userData.noCollide = true;
        pl.slab.add(stain);
      }
    }

  kit.group.add(tongueIM);

  // ══ AS TESTEMUNHAS: o banco (com VER), a pedra da batida e o eco mudo ══
  interface Testemunha {
    lado: Lado;
    i: number;
    n: number;
    x: number;
    z: number;
    eco: ReturnType<typeof makeEco>;
    flash: THREE.Mesh;
    delay: number;
    g: number;
  }
  const tests: Testemunha[] = [];
  const covaM = new THREE.MeshLambertMaterial({ color: 0x2c2e36 });
  SALA.testemunhas.forEach((w, j) => {
    const lado = w.lado as Lado;
    const a = assento(lado, w.i);
    // o banco (de costas para fora) e a pedra baixa da batida, na frente
    // (cenógrafo, 13/12) o banco é o corpo de pedra e o ASSENTO de pedra lavrada por cima (rente na frente, onde está o VER; saindo um dedo
    // dos lados e atrás), com o rodapé escuro; a colisão é a mesma caixa de antes
    B.stone(0.54, 0.39, 0.54, M.wall, a.x, 0.195, a.z);
    boxes.push({ min: V(a.x - 0.27, 0, a.z - 0.27), max: V(a.x + 0.27, 0.44, a.z + 0.27) });
    rects.push([a.x - 0.27, a.z - 0.27, a.x + 0.27, a.z + 0.27, 0.44]);
    B.stone(Math.abs(a.dx) ? 0.57 : 0.62, 0.06, Math.abs(a.dx) ? 0.62 : 0.57, M.dressed, a.x - a.dx * 0.015, 0.42, a.z - a.dz * 0.015);
    kit.contact(a.x, a.z, 0.85, 0.85);
    // (cenógrafo, 13/12) a pedra da batida fica 20 cm para a DIREITA da testemunha: é onde a mão direita dela desce (no meio, a mão batia fora
    // da pedra), e o VER da frente do banco fica à vista de quem olha a linha, sem a pedra na frente
    const rx = Math.cos(a.yaw);
    const rz = -Math.sin(a.yaw);
    const kx = a.x + a.dx * 0.62 + rx * 0.2;
    const kz = a.z + a.dz * 0.62 + rz * 0.2;
    solid(kx - 0.17, 0, kz - 0.17, kx + 0.17, 0.45, kz + 0.17, M.dressed);
    // (a cova gasta no alto da pedra da batida: anos de mão batendo no mesmo lugar)
    {
      const cova = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), covaM);
      cova.rotation.x = -Math.PI / 2;
      cova.position.set(kx, 0.4515, kz);
      cova.userData.noCollide = true;
      cova.userData.merge = true;
      kit.add(cova, false);
    }
    // VER, talhado na frente do banco (o lado que olha para a linha): o banco de quem vê
    // (cenógrafo, 13/12: no alto da frente, logo embaixo do assento, e um palmo para a esquerda; antes a pedra da batida o tapava de quem está
    // no tabuleiro)
    kit.inscribe({ words: ['ver'], x: a.x + a.dx * 0.275 - rx * 0.1, y: 0.3, z: a.z + a.dz * 0.275 - rz * 0.1, nx: a.dx, nz: a.dz, size: 0.16, frame: true, age: 0.35, seed: 470 + j });
    const delay = (j * 2.37) % PERIODO;
    // (cenógrafo, 13/12: 400 pontos em vez de 230, para a silhueta e o braço lerem no pó; a regra de quem aparece não muda)
    const eco = makeEco({ x: a.x - a.dx * 0.06, z: a.z - a.dz * 0.06, yaw: a.yaw, period: PERIODO, delay, n: 400, seed: 61 + j * 7, limbs: 3, keys: gesto(w.n) });
    kit.group.add(eco.points);
    // o pó de luz da batida, em cima da pedra
    const flash = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), new THREE.MeshBasicMaterial({ color: 0xdcdcc8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    flash.rotation.x = -Math.PI / 2;
    flash.position.set(kx, 0.455, kz);
    flash.userData.noPlan = true;
    flash.userData.noCollide = true;
    kit.group.add(flash);
    tests.push({ lado, i: w.i, n: w.n, x: a.x, z: a.z, eco, flash, delay, g: -1 });
  });

  // ══ OS BRASEIROS (de vigília, nos cantos) ══
  const vig: Record<string, Vigil> = {};
  for (const b of SALA.braseiros) {
    const n0 = kit.emitters.length;
    const v = vigilBrazier(kit, ctx, b.x, b.z, { poolR: 1.7, lightK: 0.72 });
    vig[b.id] = v;
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
    // (cenógrafo, 13/12) a luz de verdade do braseiro é mais fraca e cai mais cedo aqui (7 m, não 11): a poça de luz que se vê é do tamanho da
    // luz que mostra as testemunhas, o resto do salão continua no escuro, e o pó delas (que não depende de luz) se destaca do fundo. Só a imagem:
    // quem aparece é a conta de `luzEm`, como antes
    for (const e of kit.emitters.slice(n0)) e.range = 7;
  }
  // A LUZ NUMA TESTEMUNHA: a soma das luzes dos braseiros (cada uma cai de 1 no braseiro a 0 em `raio` m), vezes o tamanho da chama
  const luzEm = (x: number, z: number) => SALA.braseiros.reduce((s, b) => s + vig[b.id].k * Math.max(0, 1 - Math.hypot(x - b.x, z - b.z) / LUZ.raio), 0);
  // (abaixo do limiar, um resto: uma faísca ou outra de quem está ali, sem dar para ler o gesto)
  const ganho = (L: number) => THREE.MathUtils.smoothstep(L, 0.12, 0.2) * 0.16 + THREE.MathUtils.smoothstep(L, LUZ.limiar - 0.03, LUZ.limiar + 0.02) * 0.84;
  upd.push((_dt, t) => {
    for (const w of tests) {
      const g = ganho(luzEm(w.x, w.z));
      if (Math.abs(g - w.g) > 0.004) {
        w.g = g;
        // (cenógrafo, 13/12: na luz, os pontos um tanto mais acesos, para o gesto ler; no resto de luz, um pouco menos, para a faísca ou outra
        // continuar do mesmo tamanho com os 400 pontos)
        w.eco.gain(g * (0.8 + 0.7 * THREE.MathUtils.smoothstep(g, 0.3, 1)));
        w.eco.points.visible = g > 0.01;
      }
      if (g <= 0.01) {
        (w.flash.material as THREE.MeshBasicMaterial).opacity = 0;
        continue;
      }
      w.eco.update(t);
      // a batida: o pó de luz acende na pedra quando a mão desce (no mesmo laço do gesto)
      const f = ((((t + w.delay) / PERIODO) % 1) + 1) % 1;
      let fl = 0;
      for (let j = 0; j < w.n; j++) {
        const d = f - (T_BATE + j * PASSO_BATE + 0.035);
        if (d > -0.004 && d < 0.05) fl = Math.max(fl, 1 - Math.max(0, d) / 0.05);
      }
      (w.flash.material as THREE.MeshBasicMaterial).opacity = 0.7 * fl * (g > 0.5 ? 1 : 0);
    }
  });

  // ══ A PLACA DO JULGAMENTO (J), diante da porta de saída ══
  const J = makePlate(kit, ctx, { x: SALA.J.x, z: SALA.J.z, batch: B });
  boxes.push(...J.boxes);

  // ══ O DESGASTE E A LUZ ══
  // (nenhuma tocha perto do tabuleiro: o salão é escuro de propósito, e as testemunhas só aparecem na luz dos braseiros; a única tocha fica no
  // canto da galeria, longe)
  kit.torch(X1 - 0.05, GAL + 2.0, 0.6, -1, 0, 0.7);
  kit.wear([[en.at, Z1], [(ES.x0 + ES.x1) / 2, GZ], [(ES.x0 + ES.x1) / 2, ES.zPe - 0.8]], 1.1, GAL);
  kit.wear([[SALA.J.x, SALA.J.z + 0.6], [ex.at, Z0]], 1.0);
  for (const w of tests) kit.wear([[w.x + (w.lado === 'esq' ? 0.5 : w.lado === 'dir' ? -0.5 : 0), w.z + (w.lado === 'frente' ? -0.5 : w.lado === 'fundo' ? 0.5 : 0)], [w.x, w.z]], 0.6);

  // ══ A OBRA DO SALÃO (cenógrafo, 13/12): um tribunal, não uma caixa. Tudo alto ou rente ao chão: nada na altura das linhas das testemunhas ══
  {
    // o TABULEIRO emoldurado: uma faixa de pedra lavrada embutida no chão em volta das 25 casas (lê como um lugar feito para isto)
    const bx = cellX(NB - 1) + 0.66;
    const bz0 = cellZ(NB - 1) - 0.66;
    const bz1 = cellZ(0) + 0.66;
    for (const [w, d, x, z] of [[2 * bx + 0.14, 0.14, 0, bz1], [2 * bx + 0.14, 0.14, 0, bz0], [0.14, bz1 - bz0, -bx, (bz0 + bz1) / 2], [0.14, bz1 - bz0, bx, (bz0 + bz1) / 2]] as const)
      B.stone(w, 0.02, d, M.dressed, x, 0.01, z);
    // o RODAPÉ e a CORNIJA nas duas paredes compridas e na do fundo (a porta do fundo fica de fora do rodapé)
    for (const x of [X0 + 0.06, X1 - 0.06]) {
      B.stone(0.12, 0.22, GZ - Z0, M.dressed, x, 0.11, (GZ + Z0) / 2);
      boxes.push({ min: V(x - 0.06, 0, Z0), max: V(x + 0.06, 0.22, GZ) });
      B.stone(0.2, 0.18, Z1 - Z0, M.dressed, x + (x < 0 ? 0.04 : -0.04), H - 0.5, (Z1 + Z0) / 2);
    }
    for (const [a, b] of [[X0, ex.at - 1.05], [ex.at + 1.05, X1]] as const) {
      B.stone(b - a, 0.22, 0.12, M.dressed, (a + b) / 2, 0.11, Z0 + 0.06);
      boxes.push({ min: V(a, 0, Z0), max: V(b, 0.22, Z0 + 0.12) });
    }
    B.stone(X1 - X0, 0.18, 0.2, M.dressed, 0, H - 0.5, Z0 + 0.1);
    // o TETO: três vigas de pedra de parede a parede (a do meio descansa na coluna do meio do tabuleiro), com as mísulas nas pontas
    for (const z of [-3.3, TB.zc, -14.6]) {
      B.stone(X1 - X0, 0.42, 0.5, M.dressed, 0, H - 0.21, z);
      for (const x of [X0 + 0.2, X1 - 0.2]) B.stone(0.4, 0.3, 0.6, M.dressed, x, H - 0.57, z);
    }
    // a galeria: o capeamento do parapeito gasto onde se apoiava para olhar, e a cera de uma vela velha escorrida nele
    kit.wear([[0.5, GZ + 0.12], [5.2, GZ + 0.12]], 0.3, GAL + 0.85);
    const cera = new THREE.MeshLambertMaterial({ color: 0xa8a294 });
    for (const [dx, h, r] of [[0, 0.06, 0.03], [0.05, 0.025, 0.022], [-0.04, 0.015, 0.018]] as const) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 6), cera);
      m.position.set(3.1 + dx, GAL + 0.85 + h / 2, GZ + 0.13 + dx * 0.4);
      m.userData.noCollide = true;
      m.userData.merge = true;
      kit.add(m, false);
    }
    // a fuligem da tocha da galeria
    kit.soot(X1 - 0.05, GAL + 2.6, 0.6, -1, 0, 0.7, 1.4);
  }

  // (22/12, docs/props_salas.md) quase nada: os bancos de quem assistia, na galeria, e as pilastras das vigas; embaixo, nenhum assento novo
  propsSemResposta(kit, { X0, X1, Z0, Z1, H, GAL, GZ }, (w, h, d, x, y, z) => B.stone(w, h, d, M.dressed, x, y, z));

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let judged = false;
  let viuTestemunha = false; // (o pensamento diante da 1ª testemunha na luz: uma vez)
  let eK = 0;
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  const verdade = () => tests.every((w) => vista(w.lado, w.i).filter((k) => OLD.has(k) || latched[k]).length === w.n);
  const poeInicio = () => {
    latched.fill(false);
    for (const p of lajes) p.reset();
    J.reset();
    for (const v of Object.values(vig)) v.reset();
    solved = false;
    judged = false;
    setE(0);
  };
  poeInicio();

  const estado = () => ({
    travadas: lajes.filter((p) => latched[p.k0]).map((p) => [Math.floor(p.k0 / NB), p.k0 % NB]),
    fogos: Object.fromEntries(Object.entries(vig).map(([k, v]) => [k, v.fed])),
    verdade: verdade(),
    J: J.down,
    resolvida: solved,
  });
  // (testes: o estado e quanto de cada testemunha se vê agora; o quanto se vê não é estado da sala, é a luz)
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__semResposta = () => ({ ...estado(), vistas: tests.map((w) => `${w.lado}${w.i}:${Math.max(0, w.g).toFixed(2)}`) });

  return {
    chapter: 3,
    eco: true,
    name: 'Sem Resposta',
    subtitle: T('Silêncio de tribunal.', 'A courtroom hush.', 'Silencio de tribunal.'), // (narrador, 13/12: o clima; nada do escuro nem de quem está nele)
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
    fog: { color: '#04060a', near: 7, far: 26 },
    ambient: { color: 0x7e8eb4, intensity: 2.28 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: Object.values(vig).map((v) => v.b.socket),
    ambience: { size: 0.8 },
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
    holdsDie: () => lajes.some((p) => p.holds()) || J.holds() || Object.values(vig).some((v) => v.holds()),
    update(dt, t) {
      kit.tick(dt, t);
      for (const p of lajes) p.update(dt);
      J.update(dt);
      for (const v of Object.values(vig)) v.update(dt, t);
      for (const f of upd) f(dt, t);
      for (const p of lajes) {
        const tg = tongues[p.k0];
        // (cenógrafo, 13/12) a lingueta SALTA da caixa quando a laje chega lá embaixo, e volta para dentro antes de a laje subir
        if (!tg) continue;
        const want = (OLD.has(p.k0) || latched[p.k0]) && p.k > 0.85 ? 1 : 0;
        const u = (tg.userData.k ?? (OLD.has(p.k0) ? 1 : 0)) as number;
        const nu = want > u ? Math.min(1, u + dt / 0.12) : Math.max(0, u - dt / 0.2);
        tg.userData.k = nu;
        if (nu === u && tg.userData.set) continue;
        tg.userData.set = true;
        tg.visible = nu > 0.02;
        tg.position.z = cellZ(Math.floor(p.k0 / NB)) + TB.meia + 0.04 - LING * nu * nu * (3 - 2 * nu);
        if (tongueAt[p.k0] !== undefined) {
          tg.updateMatrix();
          tongueIM.setMatrixAt(tongueAt[p.k0], tg.visible ? tg.matrix : ZERO);
          tongueIM.instanceMatrix.needsUpdate = true;
        }
      }
      if (solved && eK < 1) setE(Math.min(1, eK + dt / 1.4));
      if (!ctx.here()) return;
      // O PENSAMENTO DIANTE DA 1ª TESTEMUNHA que a luz mostra inteira (narrador, 13/12): mudas como ele (B8: ele nunca fala em voz alta). Nada do
      // puzzle: não diz que há outras no escuro, nem que a batida conta
      if (!viuTestemunha && tests.some((w) => w.g > 0.6)) {
        viuTestemunha = true;
        ctx.say([{ who: 'thought', text: T('Calado, como eu.', 'Silent, like me.', 'Callado, como yo.') }], { block: false });
      }
      // O JULGAMENTO: o dado de Peso pousou em J. A Casa confere as testemunhas contra o tabuleiro
      if (!solved && !judged && J.down && ctx.die.state === 'rest' && ctx.die.face === 2) {
        judged = true;
        if (verdade()) {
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

// (o verificador e os testes: a vista de cada testemunha, pelo mesmo código da sala)
export const _semResposta = { vista, linha, cellX, cellZ, assento };
