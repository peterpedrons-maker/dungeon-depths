// CAPÍTULO 2 · SALA 12 · A LACUNA (docs/cap2/puzzles.md, ficha s12; `tools/verify_c2_lacuna.mjs`; DESIGN.md §139 e §177).
// Fogo + Peso + giz. Uma frase talhada e CONFIRMADA com TRÊS casas lisas, «PEGAR PEDRA ▢ E PEDRA ▢ E PEDRA ▢ CONFIRMADO». O giz escreve nas
// casas; o Fogo acende a frase (no soquete, ou mirando nela); acesa, a luz corre pela frase e, no fim, a Casa lê as casas (`gizLer.js`) e cumpre
// a ORDEM INTEIRA, ou nada: casa por casa, na ordem da frase, cada glifo tem de nomear EXATAMENTE UMA das pedras que ainda estão no prato (a que
// ela já pegou não responde mais); se todas nomeiam, os ganchos pegam as pedras uma por uma (e elas ficam lá em cima, sem pesar); se uma não nomeia
// (nomeia mais de uma, ou nenhuma, não é nome, ou a casa está vazia), nada sobe e o giz de todas as casas sai (é boato). O NOME de cada pedra é o
// número talhado nela (o número sozinho, ou depois da coisa, é nome: LINGUA.md); o PESO é o tamanho (PEQUENO 1, GRANDE 2).
// (§177) DOIS NOMES REPETIDOS: no prato da ESQUERDA, em fila, PEQUENO «UM», GRANDE «CINCO», GRANDE «UM», GRANDE «CINCO», PEQUENO «TRÊS» (8). Os
// dois CINCO têm o mesmo nome e o mesmo tamanho: nada os separa, ficam. Os dois UM só se separam depois de o mundo mudar: quando a pequena UM já subiu,
// UM nomeia uma pedra só; e a pequena UM só sobe pelo PEQUENO depois de a TRÊS (a outra pequena) ter subido. No prato da DIREITA, o lugar do dado
// na frente e, penduradas em cordas acima dele, uma GRANDE e uma PEQUENA sem nome. O dado de Peso parado num prato manda a Casa pesar: errada, ela
// recusa (L2/L3, DESIGN.md §159: nada pende, nada acende) e no escuro tudo volta, com o giz das casas apagado; no meio, IGUAL CONFIRMADO e a porta.
// Solução (o verificador prova que é a única): escrever TRÊS, PEQUENO e UM, nessa ordem, acender a frase (sobem a TRÊS, a pequena UM e a grande
// UM), queimar a corda da GRANDE da direita (a PEQUENA fica) e pôr o dado de Peso no prato da DIREITA: 2 + 2 = 2 + 2.
// A SALA: entra-se no ALTO (+7,3, a galeria que continua o terraço do Mirante, s11) e a espiral desce DENTRO dela, pela escada da parede leste,
// até o chão do puzzle (+2). Da galeria se vê o puzzle inteiro de cima. No alto da escada, a DEMONSTRAÇÃO: «PEGAR PEDRA [PEQUENO] CONFIRMADO»,
// com o PEQUENO já escrito a giz por alguém, e uma pedra pequena, sem nome, sozinha num pedestal com o gancho em cima: acesa, a Casa a ergue
// (ensina o «escrever e acender», e a palavra que vale quando há UMA só; embaixo há três grandes e duas pequenas).
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, pesoMats, perMeter, stoneBeam } from '../peso';
import { makeRoberval } from '../pesoRoberval';
import { makeBurnLine, type BurnLine } from '../burnline';
import { lerGlifo } from '../gizLer';
import { WORDS } from '../../story/lexicon';
import type { Inscription } from '../inscription';
import { shotGate, slopedWall, stairs } from './shell';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { propsLacuna } from './cap2Props';
import { RAROS_CARACOL } from '../sonsObjetos';
import { T } from '../../i18n';

const ROPE = 0x9c937a; // (a corda de cânhamo, a da s7 e da s10)
// (a arte, DESIGN.md §139.1) a corrente dos ganchos tem ELOS DE TAMANHO FIXO: cada gancho leva uma corrente comprida (CH_MAX) e mostra só os elos
// que cabem entre ele e a viga (`setDrawRange`); o resto some dentro da alma da viga, como se a Casa recolhesse a corrente. (Antes a corrente era
// esticada pela escala e os elos esticavam junto.)
const CH_LINK = 0.09;
const CH_MAX = 2.6;
const CH_N = Math.max(1, Math.round(CH_MAX / (CH_LINK * 0.78))); // (a mesma conta de `chainGeometry`)
const CH_P = CH_MAX / CH_N; // o passo de um elo

// ── A SALA (tools/verify_c2_lacuna.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO do puzzle e a galeria fica em `GAL`
// (`entranceY`). `fila` = o z das pedras e das cordas, a partir do centro dos pratos (atrás; a frente fica para o dado, em `dado_z`); `dx` = do
// centro do prato. `gancho.folga` = quanto o gancho fica acima do olhal; `gancho.sobe` = a altura do gancho com a pedra erguida. `cordas` = as
// pedras sem nome penduradas por cima do prato da direita. `frase` = a estela atrás da balança (as partes talhadas e as três casas, da esquerda
// para a direita); `soquete` = do começo da frase. `solucao.casas` = o que se escreve, na ordem da leitura. `demo` = a
// demonstração no alto da escada (na parede leste da galeria, virada para oeste).
// prettier-ignore
const SALA = {"sala":{"X0":-6.5,"X1":6.5,"Z1":2,"Z0":-18,"TETO":9.5,"GAL":5.3,"GZ":-1.6},"escada":{"x0":4.6,"x1":6.5,"zTop":-1.6,"zPe":-10.9,"n":30},"porta":{"lado":"B","x":0},"balanca":{"x":-1.0,"z":-8.4,"arm":1.85,"panR":1.3,"panY":0.8,"thmax":0.11,"cartela":1.05},"fiel":["igual","conf"],"fila":-0.45,"pedras":[{"nome":"n1","tam":"P","dx":-0.93},{"nome":"n5","tam":"G","dx":-0.49},{"nome":"n1","tam":"G","dx":0},{"nome":"n5","tam":"G","dx":0.49},{"nome":"n3","tam":"P","dx":0.93}],"tam":{"P":{"w":0.3,"d":0.26,"h":0.25,"peso":1,"nome":0.17},"G":{"w":0.4,"d":0.36,"h":0.38,"peso":2,"nome":0.2}},"olhal":0.09,"gancho":{"folga":0.3,"sobe":2.75,"vel":0.75},"portico":{"y":3.0,"h":0.3,"x0":-4.6,"x1":2.6,"poste":0.3},"cordas":[{"tam":"G","dx":-0.5,"y":2.1},{"tam":"P","dx":0.5,"y":2.1}],"dado":2,"dado_z":0.55,"frase":{"x":-1.0,"z":-11.2,"y":1.7,"size":0.26,"casa":0.56,"vao":0.2,"partes":[["pegar","pedra"],["e","pedra"],["e","pedra"],["conf"]]},"soquete":{"dx":-0.45,"y":1.15,"r":0.32},"demo":{"x":6.2,"z":0.2,"y":1.7,"size":0.2,"casa":0.44,"vao":0.15,"partes":[["pegar","pedra"],["conf"]],"velho":"pequeno","pedestal":{"x":5.75,"z":1.45,"h":0.85},"sobe":2.35},"leitura":[-1.0,-6.4],"solucao":{"casas":["n3","pequeno","n1"],"cordas":["G"],"lado":"dir"},"tempo":{"corda":0.8,"leitura":0.6,"pesa":1.4,"erro":2.4,"casa":0.55,"tremor":0.55},"queima":{"folga":0.12,"corda":0.06}}; // fim da SALA

type Tam = 'P' | 'G';
type PState = 'prato' | 'desce' | 'sobe' | 'alto' | 'larga' | 'solta';
interface Pedra {
  nome: string | null;
  tam: Tam;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  g: THREE.Group; // o pé da pedra em y = 0 do grupo
  hook: THREE.Group;
  chain: THREE.Mesh;
  top: number; // de onde pende a corrente do gancho
  rest: () => number; // o alto do prato (ou do pedestal) onde ela assenta agora
  hookRest: number; // o gancho parado, sem pedra
  sobe: number; // o gancho com a pedra erguida
  state: PState;
  y: number; // o pé da pedra
  hy: number; // o gancho (a ponta de baixo)
  tw: number; // o tremor do gancho (a Casa não sabe qual: mais de uma pedra com esse nome)
  box: Box;
}
interface Casa {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  c: THREE.Vector3;
  n: THREE.Vector3;
  H: number;
  glow: number; // a casa aceita: o liso brilha por baixo do giz
  soot: number; // a casa recusada: escurece um instante
  esperado: string | null; // o que a Casa leu e fez (depois de apagar o boato): se o giz mudar, a ordem se apaga
  velho?: string; // (a demonstração) o que já está escrito, a giz velho, por baixo
  puff: Puff;
}
// a frase inteira (do soquete ao fim) como alvo do Fogo: o plano dela, a direita de quem lê e os limites (u ao longo, y), coordenadas da sala
interface Zona {
  c0: THREE.Vector3;
  right: THREE.Vector3;
  n: THREE.Vector3;
  u0: number;
  u1: number;
  y0: number;
  y1: number;
}
interface Ordem {
  zona: Zona;
  partes: BurnLine[];
  ins: Inscription[];
  casas: Casa[];
  pedras: Pedra[];
  socket: THREE.Vector3;
  fase: 'apagada' | 'espera' | 'corre' | 'acesa';
  step: number; // a parte que a luz está correndo
  wait: number;
  fila: { c: Casa; p: Pedra }[]; // (a ordem cumprida: as pedras que os ganchos ainda vão pegar, uma por casa, na ordem da frase)
  key: string;
}
interface Puff {
  pts: THREE.Points;
  mat: THREE.PointsMaterial;
  vel: Float32Array;
  t: number;
  burst(): void;
  update(dt: number): void;
}

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let rngS = 7121;
const rnd = () => ((rngS = (rngS * 16807) % 2147483647) / 2147483647);
// a PEDRA AFERIDA (a dos pesos do capítulo: clara, lisa, a borda um pouco mais escura)
let paleM: THREE.MeshLambertMaterial | null = null;
function paleStone() {
  if (paleM) return paleM;
  const N = 32;
  const t = canvasTex(N, N, (g) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const v = rnd();
        const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1;
        g.fillStyle = edge ? (v < 0.5 ? '#8e9890' : '#96a098') : v < 0.02 ? '#8c968e' : v < 0.2 ? '#a0aaa2' : v < 0.86 ? '#aab4ac' : v < 0.985 ? '#b4beb6' : '#c2ccc4';
        g.fillRect(x, y, 1, 1);
      }
  });
  paleM = lambert(t, 0xffffff);
  return paleM;
}
// A CASA LISA: pedra polida e ESCURA (uma ardósia: o giz branco se lê nela de longe, como numa lousa), com a moldura talhada (o fio claro) por
// dentro da borda; o giz risca nela
let lisaT: THREE.CanvasTexture | null = null;
function lisaTexture() {
  if (lisaT) return lisaT;
  const N = 48;
  lisaT = canvasTex(N, N, (g) => {
    g.fillStyle = '#3a3f3c';
    g.fillRect(0, 0, N, N);
    for (let k = 0; k < 160; k++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
      g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
    }
    // o giz velho de quem escreveu e apagou (uma névoa clara rala, mais no meio)
    for (let k = 0; k < 70; k++) {
      const a = rnd() * 6.28;
      const r = Math.pow(rnd(), 0.8) * N * 0.36;
      g.fillStyle = 'rgba(200,208,214,0.10)';
      g.fillRect(Math.round(N / 2 + Math.cos(a) * r), Math.round(N / 2 + Math.sin(a) * r), 2, 1);
    }
    g.fillStyle = '#16181a';
    g.fillRect(0, 0, N, 2);
    g.fillRect(0, N - 2, N, 2);
    g.fillRect(0, 0, 2, N);
    g.fillRect(N - 2, 0, 2, N);
    g.fillStyle = 'rgba(160,168,160,0.45)';
    g.fillRect(2, 2, N - 4, 1);
    g.fillRect(2, 2, 1, N - 4);
  });
  return lisaT;
}

// o pó de giz que sai da casa quando a Casa apaga o boato (pontinhos frios, uma nuvem que cai e some)
function makePuff(group: THREE.Group, c: THREE.Vector3, n: THREE.Vector3, H: number): Puff {
  const N = 40;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xdfe6ee, size: 0.035, transparent: true, opacity: 0, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.visible = false;
  pts.userData.noCollide = true; // (pó no ar)
  group.add(pts);
  const right = new THREE.Vector3(n.z, 0, -n.x);
  const p: Puff = {
    pts,
    mat,
    vel,
    t: 0,
    burst() {
      for (let i = 0; i < N; i++) {
        const u = (rnd() - 0.5) * 2 * H;
        const v = (rnd() - 0.5) * 2 * H;
        pos[i * 3] = c.x + right.x * u + n.x * 0.03;
        pos[i * 3 + 1] = c.y + v;
        pos[i * 3 + 2] = c.z + right.z * u + n.z * 0.03;
        const o = 0.15 + rnd() * 0.35;
        vel[i * 3] = n.x * o + (rnd() - 0.5) * 0.2;
        vel[i * 3 + 1] = 0.05 + rnd() * 0.2;
        vel[i * 3 + 2] = n.z * o + (rnd() - 0.5) * 0.2;
      }
      geo.attributes.position.needsUpdate = true;
      p.t = 1.4;
      pts.visible = true;
    },
    update(dt) {
      if (p.t <= 0) return;
      p.t -= dt;
      for (let i = 0; i < N; i++) {
        vel[i * 3 + 1] -= 0.5 * dt;
        for (let k = 0; k < 3; k++) {
          pos[i * 3 + k] += vel[i * 3 + k] * dt;
          vel[i * 3 + k] *= 1 - 1.6 * dt;
        }
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = Math.max(0, Math.min(1, p.t / 0.9)) * 0.85;
      if (p.t <= 0) pts.visible = false;
    },
  };
  return p;
}

export function buildC2Lacuna(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1210);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z1, Z0, TETO, GAL, GZ } = S;
  const BA = SALA.balanca;
  const ES = SALA.escada;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const PD = planDoors('A Lacuna'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || Math.abs(PD.exit.at - SALA.porta.x) > 0.05 || PD.entry.side !== 'F')) console.warn('A Lacuna: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(GAL, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * GAL));
  const stairStep = (z: number) => Math.ceil((stairY(z) / GAL) * ES.n - 1e-6) * (GAL / ES.n);

  // ══ O CHÃO, O TETO, AS PAREDES ══
  const floorM = lambert(M.floorT.map, 0xb0b4ac); // (seco: o alto da Casa; o chão sem o brilho molhado do subsolo)
  kit.add(floorPlane(X0, ES.x0, Z0, GZ, 0, floorM, 2 * ST));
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
  // a entrada, no alto (a galeria); embaixo dela, a parede da frente fica dentro do bloco da galeria
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: TETO - GAL, wallMat: M.wall, uvScale: ST, thick: TW });
  // a porta, no fundo, no chão do puzzle: fechada até a Casa aceitar (o corredor segue para a s13, que ainda não existe)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: TETO, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', SALA.porta.x, X0, X1, Z0, Z1) });

  // ══ A GALERIA (o bloco embaixo dela, o parapeito na borda) E A ESCADA (rente à parede leste, desce 5,3 m) ══
  wallBox(X0, GZ, X1, Z1, 0, GAL - 0.005);
  B.stone(X1 - X0 + 0.1, 0.16, 0.24, M.dressed, 0, GAL - 0.08, GZ - 0.05); // (a cornija da borda: lê-se como laje de galeria, não como muro)
  boxes.push({ min: V(X0, GAL - 0.16, GZ - 0.17), max: V(X1, GAL, GZ) });
  {
    // (a arte, DESIGN.md §139.1) a GUARDA DE FERRO, a da varanda do Mirante (era um parapeito de pedra de 1 m, que tapava o chão: o puzzle só se
    // via encostado nele). Um meio-fio baixo de pedra, os montantes a cada ~1,85 m, os balaústres finos a cada 32 cm (o dado, de 44 cm, não passa
    // entre eles: a caixa de antes continua valendo) e o corrimão. Sem a travessa do meio: debruçado, o olho desce por cima do corrimão; da
    // entrada, entre os balaústres, já se veem a estela, o pórtico e as pedras penduradas
    const RH = 1.0;
    const px1 = ES.x0;
    const RZ = GZ + 0.13;
    B.stone(px1 - X0, 0.1, 0.26, M.dressed, (X0 + px1) / 2, GAL + 0.05, RZ);
    const nP = 6;
    for (let k = 0; k <= nP; k++) {
      const x = X0 + 0.05 + ((px1 - 0.05 - (X0 + 0.05)) * k) / nP;
      B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, x, GAL + 0.1 + (RH - 0.1) / 2, RZ));
    }
    for (let x = X0 + 0.37; x < px1 - 0.2; x += 0.32) B.add(placed(new THREE.BoxGeometry(0.035, RH - 0.14, 0.035), M.ironDark, x, GAL + 0.1 + (RH - 0.14) / 2, RZ));
    B.add(placed(new THREE.BoxGeometry(px1 - X0, 0.06, 0.09), M.iron, (X0 + px1) / 2, GAL + RH, RZ));
    B.add(placed(new THREE.BoxGeometry(px1 - X0, 0.025, 0.05), M.ironDark, (X0 + px1) / 2, GAL + 0.115, RZ)); // (a barra do pé, presa no meio-fio)
    boxes.push({ min: V(X0, GAL, GZ), max: V(px1, GAL + RH + 0.05, GZ + 0.3) });
  }
  // (o jogador: a borda da galeria, dos dois lados (em cima, o parapeito; embaixo, a parede do bloco), e a guarda da escada)
  rects.push([X0, GZ - 0.02, ES.x0 + 0.02, GZ + 0.3]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: GAL, n: ES.n }));
  const GX0 = ES.x0 - 0.26;
  boxes.push(...slopedWall(kit, { x0: GX0, z0: ES.zPe + 0.9, x1: ES.x0, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 10 }));
  rects.push([GX0 - 0.02, ES.zPe + 0.9, ES.x0 + 0.02, GZ + 0.3]);

  // ══ A BALANÇA (a da s7, com pratos maiores: cinco pedras em fila atrás à esquerda, o dado na frente) ══
  const bal = makeRoberval(kit, ctx, B, M, { x: BA.x, z: BA.z, arm: BA.arm, panR: BA.panR, panY: BA.panY, thmax: BA.thmax, cartela: BA.cartela, dadoZ: SALA.dado_z, words: SALA.fiel, seed: 1221 });
  const conf = bal.words.cartela.panels[1];
  const FZ = BA.z + SALA.fila; // (a fila das pedras e da corda)

  // ══ O PÓRTICO: dois postes e a viga de ferro por cima da balança, de onde pendem os ganchos (à esquerda) e a corda (à direita) ══
  const PO = SALA.portico;
  // (a arte, DESIGN.md §139.1) o pórtico é de FERRO: as colunas (o miolo escuro com as cantoneiras claras nas quinas) em sapatas de pedra, com a
  // chapa e os parafusos no pé; a viga em I (as abas claras, a alma escura com os rebites), e as mãos-francesas nos cantos. As caixas são as de antes
  const PH_ = PO.y + PO.h - 0.12;
  for (const x of [PO.x0, PO.x1]) {
    B.stone(PO.poste + 0.16, 0.12, PO.poste + 0.16, M.dressed, x, 0.06, FZ);
    B.add(placed(new THREE.BoxGeometry(PO.poste - 0.06, PH_, PO.poste - 0.06), M.ironDark, x, 0.12 + PH_ / 2, FZ));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.06, PH_, 0.06), M.iron, x + sx * (PO.poste / 2 - 0.03), 0.12 + PH_ / 2, FZ + sz * (PO.poste / 2 - 0.03)));
    B.add(placed(new THREE.BoxGeometry(PO.poste + 0.12, 0.03, PO.poste + 0.12), M.iron, x, 0.135, FZ));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.045, 0.04, 0.045), M.ironDark, x + sx * (PO.poste / 2 + 0.02), 0.17, FZ + sz * (PO.poste / 2 + 0.02)));
    kit.solid(new THREE.Box3(V(x - PO.poste / 2 - 0.08, 0, FZ - PO.poste / 2 - 0.08), V(x + PO.poste / 2 + 0.08, PO.y + PO.h, FZ + PO.poste / 2 + 0.08)));
  }
  {
    const L = PO.x1 - PO.x0 + 0.4;
    const cx = (PO.x0 + PO.x1) / 2;
    B.add(placed(new THREE.BoxGeometry(L, PO.h - 0.08, 0.08), M.ironDark, cx, PO.y + PO.h / 2, FZ)); // a alma
    for (const y of [PO.y + 0.02, PO.y + PO.h - 0.02]) B.add(placed(new THREE.BoxGeometry(L, 0.04, 0.24), M.iron, cx, y, FZ)); // as abas
    for (let x = PO.x0 - 0.05; x <= PO.x1 + 0.05; x += 0.45) for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.035, 0.035, 0.02), M.iron, x, PO.y + PO.h / 2, FZ + s * 0.05));
    // as mãos-francesas: da coluna à aba de baixo, a 45°, por dentro do pórtico (longe das correntes: a da UM fica a 15 cm)
    for (const [x, s] of [[PO.x0, 1], [PO.x1, -1]] as const) {
      const a = x + s * (PO.poste / 2);
      const br = new THREE.Mesh(new THREE.BoxGeometry(Math.SQRT2 * 0.5, 0.06, 0.05), M.ironDark);
      br.position.set(a + s * 0.25, PO.y - 0.25, FZ);
      br.rotation.z = s * (Math.PI / 4);
      B.add(br);
      boxes.push({ min: V(Math.min(a, a + s * 0.5), PO.y - 0.5, FZ - 0.04), max: V(Math.max(a, a + s * 0.5), PO.y, FZ + 0.04) });
    }
  }
  boxes.push({ min: V(PO.x0 - 0.22, PO.y, FZ - 0.15), max: V(PO.x1 + 0.22, PO.y + PO.h, FZ + 0.15) });

  // ══ AS PEDRAS E OS GANCHOS ══
  const pedraGeo = new Map<Tam, THREE.BufferGeometry>();
  const geoOf = (t: Tam) => {
    const hit = pedraGeo.get(t);
    if (hit) return hit;
    const s = SALA.tam[t];
    const g = new THREE.BoxGeometry(s.w, s.h, s.d).translate(0, s.h / 2, 0);
    pedraGeo.set(t, g);
    return g;
  };
  const hookGeo = (() => {
    // o gancho: a argola de cima, a haste e a curva aberta para a frente (de longe, um J escuro)
    const parts = [
      new THREE.TorusGeometry(0.035, 0.012, 4, 8).translate(0, 0.13, 0),
      new THREE.BoxGeometry(0.022, 0.1, 0.022).translate(0, 0.07, 0),
      new THREE.TorusGeometry(0.04, 0.012, 4, 8, Math.PI * 1.3).rotateY(Math.PI / 2).rotateX(Math.PI * 0.85).translate(0, 0.02, 0),
    ];
    const g = new THREE.BufferGeometry();
    const merged = parts.map((p) => (p.index ? p.toNonIndexed() : p));
    const pos: number[] = [];
    const nor: number[] = [];
    for (const m of merged) {
      pos.push(...(m.attributes.position.array as Float32Array));
      nor.push(...(m.attributes.normal.array as Float32Array));
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return g;
  })();
  const chainM = M.ironDark;
  // (a corrente de elos fixos: uma por gancho, porque cada uma mostra o seu pedaço; `CH_PER` = os vértices de um elo)
  const chainG = () => chainGeometry([V(0, 0, 0), V(0, CH_MAX, 0)], CH_LINK, 0.012);
  const CH_PER = chainG().attributes.position.count / CH_N;
  const makePedra = (nome: string | null, tam: Tam, x: number, z: number, top: number, rest: () => number, sobe: number, nameSize: number, seed: number): Pedra => {
    const s = SALA.tam[tam];
    const g = new THREE.Group();
    const body = new THREE.Mesh(geoOf(tam), paleStone());
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.noCollide = true; // (a caixa `box` anda com ela)
    g.add(body);
    // o estribo de ferro por cima e o OLHAL (onde o gancho pega)
    const iron = (w: number, h: number, d: number, yy: number) => {
      const m = placed(new THREE.BoxGeometry(w, h, d), M.ironDark, 0, yy, 0);
      m.userData.noCollide = true;
      g.add(m);
    };
    iron(s.w + 0.03, 0.016, 0.07, s.h + 0.008);
    const eye = placed(new THREE.TorusGeometry(0.045, 0.016, 5, 10), M.iron, 0, s.h + 0.05, 0);
    eye.userData.noCollide = true;
    g.add(eye);
    kit.group.add(g);
    g.position.set(x, rest(), z); // (antes de prender o nome: `attach` guarda o lugar dele no mundo)
    // o NOME: o número talhado na frente (sem moldura: é a pedra, não um rótulo de pedestal)
    if (nome) {
      const ins = kit.inscribe({ words: [nome], x, y: rest() + s.h * 0.55, z: z + s.d / 2 + 0.006, nx: 0, nz: 1, size: nameSize, age: 0.12, seed });
      for (const p of ins.panels) g.attach(p.mesh);
    }
    const hook = new THREE.Group();
    const hm = new THREE.Mesh(hookGeo, M.iron);
    hm.castShadow = true;
    hm.userData.noCollide = true;
    hook.add(hm);
    kit.group.add(hook);
    const chain = new THREE.Mesh(chainG(), chainM);
    chain.frustumCulled = false; // (a caixa dela é a corrente inteira, mas só um pedaço aparece)
    chain.userData.noCollide = true; // (a corrente fina do gancho: o dado passa por ela)
    kit.group.add(chain);
    const y = rest();
    const hookRest = y + s.h + SALA.olhal + SALA.gancho.folga;
    return { nome, tam, x, z, w: s.w, d: s.d, h: s.h, g, hook, chain, top, rest, hookRest, sobe, state: 'prato', y, hy: hookRest, tw: 0, box: { min: V(x - s.w / 2, y, z - s.d / 2), max: V(x + s.w / 2, y + s.h, z + s.d / 2) } };
  };
  const leftPanY = () => bal.panY(-1);
  const pedras = SALA.pedras.map((p, i) => makePedra(p.nome, p.tam as Tam, BA.x - BA.arm + p.dx, FZ, PO.y, leftPanY, SALA.gancho.sobe, SALA.tam[p.tam as Tam].nome, 1231 + i * 7));
  const placePedra = (p: Pedra) => {
    p.g.position.set(p.x, p.y, p.z);
    const tw = p.tw > 0 ? -0.12 * Math.sin((Math.PI * (SALA.tempo.tremor - p.tw)) / SALA.tempo.tremor) : 0;
    const hy = p.hy + tw;
    p.hook.position.set(p.x, hy, p.z);
    const len = Math.max(0.02, p.top - (hy + 0.16));
    p.chain.geometry.setDrawRange(0, Math.min(CH_N, Math.ceil(len / CH_P) + 1) * CH_PER); // (os elos que cabem até a viga; o de cima entra nela)
    p.chain.position.set(p.x, hy + 0.16, p.z);
    p.box.min.set(p.x - p.w / 2, p.y, p.z - p.d / 2);
    p.box.max.set(p.x + p.w / 2, p.y + p.h, p.z + p.d / 2);
  };
  pedras.forEach(placePedra);

  // ══ AS PEDRAS NAS CORDAS, por cima do prato da direita: uma GRANDE e uma PEQUENA, sem nome (não são das pedras da ordem) ══
  type RState = 'hang' | 'lit' | 'fall' | 'down';
  interface Corda {
    tam: Tam;
    s: { w: number; d: number; h: number; peso: number };
    x: number;
    z: number;
    y0: number;
    g: THREE.Group;
    mesh: THREE.Mesh;
    mat: THREE.MeshLambertMaterial;
    state: RState;
    waitHand: boolean;
    t: number;
    y: number;
    vy: number;
    box: Box;
    flame: THREE.Sprite;
  }
  const ropeTop = PO.y;
  const ropes: Corda[] = SALA.cordas.map((co) => {
    const cs = SALA.tam[co.tam as Tam];
    const x = BA.x + BA.arm + co.dx;
    const mat = new THREE.MeshLambertMaterial({ color: ROPE });
    const r: Corda = { tam: co.tam as Tam, s: cs, x, z: FZ, y0: co.y, g: new THREE.Group(), mesh: new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), mat), mat, state: 'hang', waitHand: false, t: 0, y: co.y, vy: 0, box: { min: V(0, -50, 0), max: V(0, -50, 0) }, flame: new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false })) };
    const body = new THREE.Mesh(geoOf(r.tam), paleStone());
    body.castShadow = true;
    body.userData.noCollide = true;
    r.g.add(body);
    const st = placed(new THREE.BoxGeometry(cs.w + 0.03, 0.016, 0.07), M.ironDark, 0, cs.h + 0.008, 0);
    st.userData.noCollide = true;
    r.g.add(st);
    const eye = placed(new THREE.TorusGeometry(0.045, 0.016, 5, 10), M.iron, 0, cs.h + 0.05, 0);
    eye.userData.noCollide = true;
    r.g.add(eye);
    kit.group.add(r.g);
    r.mesh.userData.noCollide = true;
    kit.group.add(r.mesh);
    // (a arte, §177.1) o NÓ da corda no olhal da pedra (no material da corda: queima e escurece junto, e fica preso na pedra que caiu), com a ponta
    // solta para o lado. Igual nas duas cordas: nenhuma das duas se destaca
    const knot = new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(0.055, 0.045, 0.05).translate(0, cs.h + 0.1, 0), new THREE.BoxGeometry(0.022, 0.08, 0.022).translate(0.034, cs.h + 0.065, 0.012)])!, mat);
    knot.userData.noCollide = true;
    r.g.add(knot);
    // o OLHAL na viga, de onde ela pende (a arte, §177.1): um grampo de ferro abraçando a aba de baixo da viga em I (a chapa por baixo e as duas
    // orelhas pelos lados, com os parafusos) e a argola forjada, por onde a corda passa e sobe até a chapa. Os dois iguais, na mesma linha
    B.add(placed(new THREE.BoxGeometry(0.1, 0.03, 0.3), M.ironDark, r.x, PO.y - 0.015, r.z));
    for (const s of [-1, 1]) {
      B.add(placed(new THREE.BoxGeometry(0.1, 0.09, 0.02), M.ironDark, r.x, PO.y + 0.015, r.z + s * 0.14));
      B.add(placed(new THREE.BoxGeometry(0.03, 0.03, 0.03), M.iron, r.x, PO.y + 0.03, r.z + s * 0.155));
    }
    B.add(placed(new THREE.TorusGeometry(0.036, 0.011, 4, 10), M.iron, r.x, PO.y - 0.066, r.z));
    boxes.push({ min: V(r.x - 0.06, PO.y - 0.11, r.z - 0.16), max: V(r.x + 0.06, PO.y, r.z + 0.16) });
    r.flame.center.set(0.5, 0);
    r.flame.scale.set(0.12, 0.18, 1);
    r.flame.visible = false;
    kit.group.add(r.flame);
    return r;
  });
  const ropeEye = (r: Corda) => r.y + r.s.h + 0.09;
  const setRope = (r: Corda) => {
    const len = r.state === 'hang' || r.state === 'lit' ? ropeTop - ropeEye(r) : (ropeTop - (r.y0 + r.s.h + 0.09)) * 0.4;
    r.mesh.visible = len > 0.01;
    r.mesh.scale.y = Math.max(0.01, len);
    r.mesh.position.set(r.x, ropeTop - len / 2, r.z);
    r.g.position.set(r.x, r.y, r.z);
    if (r.state === 'down') {
      r.box.min.set(r.x - r.s.w / 2, r.y, r.z - r.s.d / 2);
      r.box.max.set(r.x + r.s.w / 2, r.y + r.s.h, r.z + r.s.d / 2);
    } else {
      r.box.min.y = r.box.max.y = -50;
    }
  };
  const ropeC = (r: Corda) => V(r.x, r.y + r.s.h / 2, r.z);
  const QZ = SALA.queima;
  // A ZONA DO FOGO (a regra da s8, DESIGN.md §133.2): o dado de Fogo queima a corda quando encosta nela ou na pedra que ela segura
  const ropeZone = (r: Corda, x: number, y: number, z: number, R: number) => {
    if (r.state !== 'hang') return false;
    if (Math.abs(x - r.x) < r.s.w / 2 + QZ.folga + R * 0.5 && Math.abs(z - r.z) < r.s.d / 2 + QZ.folga + R * 0.5 && y > r.y - QZ.folga - R * 0.5 && y < r.y + r.s.h + QZ.folga + R * 0.5) return true;
    return y > ropeEye(r) && y < ropeTop && Math.hypot(x - r.x, z - r.z) < QZ.corda + R;
  };
  const resetRope = (r: Corda) => {
    r.state = 'hang';
    r.waitHand = false;
    r.t = 0;
    r.y = r.y0;
    r.vy = 0;
    r.mat.color.setHex(ROPE);
    setRope(r);
  };
  ropes.forEach(resetRope);
  const NR = ropes.length; // (os alvos do Fogo: 0..NR-1 as cordas; NR + k a ordem k)

  // ══ A FRASE: a estela atrás da balança. «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO», as casas lisas maiores que as palavras (é onde a mão escreve) ══
  const FR = SALA.frase;
  const lex = WORDS;
  const insW = (ws: string[], size: number) => {
    const pxm = size / 96;
    return ws.length * 124 * pxm + (ws.length - 1) * size * 0.55;
  };
  // monta uma ordem (a da balança e a da demonstração): as partes talhadas e acendíveis, as casas lisas e o soquete no começo. `at(s)` = o
  // ponto da parede a `s` metros do meio da frase, no sentido da leitura; (nx, nz) = para onde a parede olha
  const makeOrdem = (o: { at: (s: number, y: number) => THREE.Vector3; nx: number; nz: number; y: number; size: number; casa: number; vao: number; partes: string[][]; soq: { dx: number; y: number }; pedras: Pedra[]; key: string; seed: number; velho?: string }): Ordem => {
    const ws = o.partes.map((p) => insW(p, o.size));
    const total = ws.reduce((a, b) => a + b, 0) + (o.partes.length - 1) * (o.casa + 2 * o.vao);
    let s = -total / 2;
    const ins: Inscription[] = [];
    const casas: Casa[] = [];
    const n = V(o.nx, 0, o.nz);
    o.partes.forEach((p, i) => {
      const c = o.at(s + ws[i] / 2, o.y);
      ins.push(kit.inscribe({ words: p, x: c.x, y: c.y, z: c.z, nx: o.nx, nz: o.nz, size: o.size, age: 0.12, seed: o.seed + i * 5 }));
      s += ws[i];
      if (i < o.partes.length - 1) {
        s += o.vao;
        const cc = o.at(s + o.casa / 2, o.y);
        const mat = lambert(lisaTexture(), 0xffffff);
        mat.emissive.setHex(0xffb040);
        mat.emissiveIntensity = 0;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(o.nz) > 0.5 ? o.casa : 0.03, o.casa, Math.abs(o.nz) > 0.5 ? 0.03 : o.casa), mat);
        mesh.position.copy(cc).addScaledVector(n, 0.006);
        mesh.receiveShadow = true;
        kit.add(mesh); // (é superfície: o giz risca nela)
        const H = o.casa / 2 - 0.02;
        casas.push({ mesh, mat, c: cc.clone().addScaledVector(n, 0.021), n: n.clone(), H, glow: 0, soot: 0, esperado: null, velho: o.velho, puff: makePuff(kit.group, cc.clone().addScaledVector(n, 0.02), n, H) });
        s += o.casa + o.vao;
      }
    });
    const partes = ins.map((p, i) => makeBurnLine(kit, p, { size: o.size, hold: () => ctx.dark() > 0.3, seed: o.seed + 31 + i, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) }));
    const socket = o.at(-total / 2 + o.soq.dx, o.soq.y).addScaledVector(n, 0.2);
    const c0 = o.at(0, o.y);
    const zona: Zona = { c0, right: V(o.nz, 0, -o.nx), n, u0: -total / 2 + o.soq.dx - 0.3, u1: total / 2 + 0.1, y0: Math.min(o.soq.y - 0.2, o.y - o.casa / 2 - 0.1) + (o.at(0, 0).y), y1: o.y + o.casa / 2 + 0.1 + o.at(0, 0).y };
    return { zona, partes, ins, casas, pedras: o.pedras, socket, fase: 'apagada', step: 0, wait: 0, fila: [], key: o.key };
  };
  // a estela: o pé, o corpo, a capa; a faixa lavrada onde a frase está; o SOQUETE (uma prateleira com a cuba de ferro), à esquerda do começo
  let estela: [number, number] = [FR.x - 3, FR.x + 3];
  const ordem = (() => {
    const total = FR.partes.reduce((a, p) => a + insW(p, FR.size), 0) + (FR.partes.length - 1) * (FR.casa + 2 * FR.vao);
    const sx0 = FR.x - total / 2 + SALA.soquete.dx - 0.35;
    const sx1 = FR.x + total / 2 + 0.3;
    estela = [sx0 - 0.4, sx1 + 0.4]; // (com os pilaretes: para a sombra de contato no pé dela)
    const D = 0.3;
    const SH = 2.5;
    B.stone(sx1 - sx0 + 0.24, 0.2, D + 0.3, M.dressed, (sx0 + sx1) / 2, 0.1, FR.z - D / 2);
    B.stone(sx1 - sx0, SH, D, M.wall, (sx0 + sx1) / 2, SH / 2, FR.z - D / 2);
    B.stone(sx1 - sx0 + 0.12, 0.1, D + 0.12, M.dressed, (sx0 + sx1) / 2, SH + 0.05, FR.z - D / 2);
    B.stone(total + 0.5, FR.casa + 0.3, 0.03, M.dressed, FR.x, FR.y, FR.z + 0.012); // (a faixa lavrada da frase)
    boxes.push({ min: V(sx0 - 0.12, 0, FR.z - D - 0.15), max: V(sx1 + 0.12, SH + 0.1, FR.z + 0.04) });
    boxes.push({ min: V(sx0 - 0.12, 0, FR.z - D - 0.15), max: V(sx1 + 0.12, 0.2, FR.z + 0.15) }); // (o pé da estela, mais largo)
    rects.push([sx0 - 0.12, FR.z - D - 0.15, sx1 + 0.12, FR.z + 0.15]);
    // (a arte, DESIGN.md §139.1) a estela vira MONUMENTO: um pilarete de pedra lavrada em cada ponta, do chão à cimalha, e a cimalha em dois
    // degraus por cima, com as duas argolas de ferro por onde ela foi içada (é uma sala de içar). Nada na frente da faixa da frase
    {
      const PW = 0.28;
      for (const x of [sx0 - 0.12 - PW / 2, sx1 + 0.12 + PW / 2]) {
        B.stone(PW, SH + 0.1, D + 0.14, M.dressed, x, (SH + 0.1) / 2, FR.z - D / 2 + 0.02);
        B.stone(PW + 0.08, 0.16, D + 0.22, M.dressed, x, 0.08, FR.z - D / 2 + 0.02);
        boxes.push({ min: V(x - PW / 2 - 0.04, 0, FR.z - D - 0.09), max: V(x + PW / 2 + 0.04, SH + 0.1, FR.z + 0.09) });
        rects.push([x - PW / 2 - 0.04, FR.z - D - 0.09, x + PW / 2 + 0.04, FR.z + 0.09]);
      }
      const cw = sx1 - sx0 + 0.24 + 2 * PW;
      B.stone(cw + 0.12, 0.2, D + 0.26, M.dressed, (sx0 + sx1) / 2, SH + 0.2, FR.z - D / 2 + 0.03);
      B.stone(cw - 0.5, 0.16, D + 0.06, M.dressed, (sx0 + sx1) / 2, SH + 0.38, FR.z - D / 2);
      boxes.push({ min: V((sx0 + sx1) / 2 - cw / 2 - 0.06, SH + 0.1, FR.z - D - 0.1), max: V((sx0 + sx1) / 2 + cw / 2 + 0.06, SH + 0.46, FR.z + 0.16) });
      for (const x of [sx0 + 0.5, sx1 - 0.5]) {
        const ring = placed(new THREE.TorusGeometry(0.09, 0.018, 5, 10), M.iron, x, SH + 0.46 + 0.06, FR.z - D / 2);
        B.add(ring);
        B.add(placed(new THREE.BoxGeometry(0.1, 0.04, 0.1), M.ironDark, x, SH + 0.47, FR.z - D / 2));
      }
    }
    const sq = V(FR.x - total / 2 + SALA.soquete.dx, SALA.soquete.y, FR.z);
    B.stone(0.5, 0.1, 0.34, M.dressed, sq.x, sq.y - 0.05, FR.z + 0.17);
    B.stone(0.14, 0.24, 0.2, M.dressed, sq.x, sq.y - 0.22, FR.z + 0.1);
    B.add(placed(new THREE.CylinderGeometry(0.17, 0.13, 0.08, 10, 1, true), M.iron, sq.x, sq.y + 0.04, FR.z + 0.2));
    // (a prateleira e a cuba: o dado pousa na cuba; o jogador não entra na prateleira)
    kit.solid(new THREE.Box3(V(sq.x - 0.25, sq.y - 0.34, FR.z), V(sq.x + 0.25, sq.y, FR.z + 0.34)));
    kit.solid(new THREE.Box3(V(sq.x - 0.17, sq.y, FR.z + 0.03), V(sq.x + 0.17, sq.y + 0.08, FR.z + 0.37)));
    kit.soot(sq.x, sq.y + 0.5, FR.z + 0.016, 0, 1, 0.6, 0.9);
    return makeOrdem({ at: (s, y) => V(FR.x + s, y, FR.z + 0.03), nx: 0, nz: 1, y: FR.y, size: FR.size, casa: FR.casa, vao: FR.vao, partes: FR.partes, soq: { dx: SALA.soquete.dx, y: SALA.soquete.y }, pedras, key: 'lacuna-ordem', seed: 1251 });
  })();

  // ══ A DEMONSTRAÇÃO (no alto da escada, na parede leste da galeria, virada para oeste): «PEGAR PEDRA [PEQUENO] CONFIRMADO», o PEQUENO a giz
  // velho de alguém; embaixo, à direita, um pedestal com uma pedra PEQUENA sem nome e o gancho dela num braço de ferro ══
  const DM = SALA.demo;
  const demo = (() => {
    const total = DM.partes.reduce((a, p) => a + insW(p, DM.size), 0) + (DM.partes.length - 1) * (DM.casa + 2 * DM.vao);
    const D = 0.3;
    const za = DM.z - total / 2 - 0.75;
    const zb = DM.z + total / 2 + 0.2;
    const y0 = GAL;
    B.stone(D, 2.3, zb - za, M.wall, DM.x + D / 2, y0 + 1.15, (za + zb) / 2);
    B.stone(D + 0.12, 0.1, zb - za + 0.12, M.dressed, DM.x + D / 2, y0 + 2.35, (za + zb) / 2);
    B.stone(0.03, DM.casa + 0.26, total + 0.4, M.dressed, DM.x - 0.012, y0 + DM.y, DM.z);
    boxes.push({ min: V(DM.x - 0.06, y0, za - 0.06), max: V(DM.x + D, y0 + 2.4, zb + 0.06) });
    rects.push([DM.x - 0.05, za, X1, zb]);
    // (o leitor olha para +x: a direita dele é +z)
    const at = (s: number, y: number) => V(DM.x - 0.03, y0 + y, DM.z + s);
    const sq = at(-total / 2 - 0.35, 1.15);
    B.stone(0.34, 0.1, 0.46, M.dressed, DM.x - 0.17, sq.y - 0.05, sq.z);
    B.add(placed(new THREE.CylinderGeometry(0.15, 0.12, 0.07, 10, 1, true), M.iron, DM.x - 0.2, sq.y + 0.035, sq.z));
    kit.solid(new THREE.Box3(V(DM.x - 0.34, sq.y - 0.1, sq.z - 0.23), V(DM.x, sq.y, sq.z + 0.23)), { floor: y0 });
    kit.solid(new THREE.Box3(V(DM.x - 0.35, sq.y, sq.z - 0.15), V(DM.x - 0.05, sq.y + 0.07, sq.z + 0.15)), { floor: y0 });
    kit.soot(DM.x - 0.016, sq.y + 0.5, sq.z, -1, 0, 0.55, 0.8);
    // o pedestal e a cuba da pedra
    const PE = DM.pedestal;
    B.stone(0.5, PE.h, 0.5, M.dressed, PE.x, y0 + PE.h / 2, PE.z);
    B.stone(0.58, 0.06, 0.58, M.dressed, PE.x, y0 + PE.h + 0.03, PE.z);
    kit.solid(new THREE.Box3(V(PE.x - 0.29, y0, PE.z - 0.29), V(PE.x + 0.29, y0 + PE.h + 0.06, PE.z + 0.29)), { floor: y0 });
    // o braço de ferro na parede leste, por cima do pedestal
    const armY = y0 + DM.sobe + 0.55;
    B.add(placed(new THREE.BoxGeometry(X1 - PE.x + 0.05, 0.06, 0.06), M.iron, (PE.x + X1) / 2, armY, PE.z));
    B.add(placed(new THREE.BoxGeometry(0.06, 0.5, 0.06), M.ironDark, X1 - 0.05, armY - 0.25, PE.z));
    // (a arte) a caixa da roldana na ponta do braço, por onde a corrente entra (os elos de cima somem nela)
    B.add(placed(new THREE.BoxGeometry(0.1, 0.22, 0.12), M.ironDark, PE.x, armY + 0.06, PE.z));
    B.add(placed(new THREE.BoxGeometry(0.13, 0.03, 0.15), M.iron, PE.x, armY + 0.18, PE.z));
    boxes.push({ min: V(PE.x - 0.07, armY - 0.05, PE.z - 0.08), max: V(X1, armY + 0.2, PE.z + 0.08) });
    const pd = makePedra(null, 'P', PE.x, PE.z, armY, () => y0 + PE.h + 0.06, y0 + DM.sobe, 0.1, 1291);
    const o = makeOrdem({ at, nx: -1, nz: 0, y: DM.y, size: DM.size, casa: DM.casa, vao: DM.vao, partes: DM.partes, soq: { dx: -0.35, y: 1.15 }, pedras: [pd], key: 'lacuna-demo', seed: 1281, velho: DM.velho });
    // o PEQUENO que alguém já escreveu na casa (giz velho, mais frio e falhado que o do jogador; ele pode escrever por cima)
    const c = o.casas[0];
    const velho = kit.inscribe({ words: [DM.velho], x: c.c.x - 0.004, y: c.c.y, z: c.c.z, nx: -1, nz: 0, size: DM.casa * 0.62, age: 0.3, seed: 1297, chalk: true });
    void velho;
    return { o, pd };
  })();
  const ordens = [ordem, demo.o];
  const allPedras = [...pedras, demo.pd];
  // A FRASE COMO ALVO DO FOGO (a gramática do capítulo 1, fire.ts): o dado de Fogo que encosta em qualquer parte da frase (ou do soquete) a
  // acende; a mira sobre ela leva o arremesso até onde se mira
  const zU = (z: Zona, x: number, zz: number) => (x - z.c0.x) * z.right.x + (zz - z.c0.z) * z.right.z;
  const zN = (z: Zona, x: number, zz: number) => (x - z.c0.x) * z.n.x + (zz - z.c0.z) * z.n.z;
  const naFrase = (o: Ordem, x: number, y: number, zz: number, R: number) => {
    const z = o.zona;
    const u = zU(z, x, zz);
    const nd = zN(z, x, zz);
    return u > z.u0 - R * 0.5 && u < z.u1 + R * 0.5 && y > z.y0 - R * 0.5 && y < z.y1 + R * 0.5 && nd > -0.1 && nd < 0.12 + R;
  };
  const pontoFrase = (o: Ordem, u: number, y: number) => {
    const z = o.zona;
    const uu = Math.max(z.u0 + 0.1, Math.min(z.u1 - 0.1, u));
    const yy = Math.max(z.y0 + 0.15, Math.min(z.y1 - 0.15, y));
    return V(z.c0.x + z.right.x * uu + z.n.x * 0.12, yy, z.c0.z + z.right.z * uu + z.n.z * 0.12);
  };
  // o raio da mira na frase: a distância até o plano dela (ou nada), e o ponto aonde o arremesso vai
  const miraFrase = (o: Ordem, ro: THREE.Vector3, d: THREE.Vector3): [number, THREE.Vector3] | null => {
    const z = o.zona;
    const den = d.x * z.n.x + d.z * z.n.z;
    if (den > -1e-3) return null; // (de costas para a frase)
    const tt = ((z.c0.x - ro.x) * z.n.x + (z.c0.z - ro.z) * z.n.z) / den;
    if (!(tt > 0.3 && tt < 14)) return null;
    const hx = ro.x + d.x * tt;
    const hy = ro.y + d.y * tt;
    const hz = ro.z + d.z * tt;
    const u = zU(z, hx, hz);
    if (u < z.u0 - 0.25 || u > z.u1 + 0.25 || hy < z.y0 - 0.25 || hy > z.y1 + 0.25) return null;
    return [tt, pontoFrase(o, u, hy)];
  };
  const podeAcender = (o: Ordem) => !(o.fase === 'corre' || o.fase === 'espera' || (o === ordem && !armed()));

  const lamps: { pivot: THREE.Group; flame: THREE.Sprite }[] = []; // (os lampiões da estela: balançam de leve, a chama anda)
  // ══ A ARTE (cenógrafo, DESIGN.md §139.1): a sala de içar ══
  // Para que servia: aqui a Casa pesava pedras ditadas. Quem ditava escrevia a ordem na estela, a Casa içava as pedras nomeadas pelo pórtico, e quem
  // assistia (e conferia) ficava na galeria, em cima. Verga, não arco (o capítulo 2): três VIGAS de pedra atravessam o alto em mísulas, a do meio
  // rachou e levou um estribo; embaixo da galeria, três LESENAS com mísulas seguram a borda dela. A luz do puzzle: os dois LAMPIÕES pendurados da
  // viga do meio em cima da faixa de escrever (§177.1) (a estela acesa de frente, sem a sombra do pórtico nem da cartela, que ficam na frente dele) e a luz fria de
  // cima da balança (a de antes). Os nomes e a frase são o que mais se lê; o resto é pedra no escuro.
  {
    const BY = TETO - 0.55;
    for (const [z, cr] of [[-4.6, []], [-10.0, [0.28]], [-15.6, []]] as [number, number[]][]) {
      boxes.push(stoneBeam(kit, B, M, [X0, z], [X1, z], BY, { h: 0.55, w: 0.5, cracks: cr }));
      corbel(B, M, X0, BY, z, 1, 0, 0.62);
      corbel(B, M, X1, BY, z, -1, 0, 0.62);
      boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    }
    // as LESENAS e as mísulas embaixo da borda da galeria (a parede de 5 m que se vê ao voltar da estela deixa de ser um muro liso)
    const CB = GAL - 0.16; // (o fundo da cornija)
    for (const x of [-5.0, -3.0, -1.0, 1.0, 3.0]) {
      const les = Math.abs(x) > 4 || Math.abs(x + 1) < 0.1 || Math.abs(x - 3) < 0.1;
      for (const [k, d, w] of [[0, 0.17, 0.44], [1, 0.12, 0.36], [2, 0.07, 0.28]] as const) B.stone(w, 0.14, d, M.dressed, x, CB - 0.07 - k * 0.14, GZ - d / 2);
      boxes.push({ min: V(x - 0.22, CB - 0.42, GZ - 0.17), max: V(x + 0.22, CB, GZ) });
      if (!les) continue;
      const top = CB - 0.42;
      B.stone(0.5, top - 0.24, 0.08, M.drum, x, 0.24 + (top - 0.24) / 2, GZ - 0.04);
      B.stone(0.62, 0.24, 0.1, M.dressed, x, 0.12, GZ - 0.05);
      boxes.push({ min: V(x - 0.31, 0, GZ - 0.1), max: V(x + 0.31, top, GZ) });
      rects.push([x - 0.31, GZ - 0.1, x + 0.31, GZ + 0.05]);
    }
    // OS LAMPIÕES em cima da faixa da estela: a corrente longa da viga do meio, a gaiola escura, o vidro quente e a chama (balançam de leve).
    // (§177.1) Com a 3ª casa a frase ficou com 5,7 m (6,1 m com o soquete): um lampião só, no meio, deixava a casa 3 com 40% da luz da casa 2 e o
    // soquete na penumbra. Agora são DOIS, simétricos em volta do meio da frase (FR.x ± 1,875): o da esquerda pende do estribo da rachadura
    // (x ≈ -2,86) e ilumina o soquete e a casa 1; o da direita fica no meio das duas cordas (x do prato da direita), para nenhuma das duas pedras
    // penduradas pegar mais luz que a outra. As três casas ficam entre 80% e 100% uma da outra.
    const LZ = -9.95; // (na frente da faixa, atrás do pórtico: a luz bate na estela de frente e a sombra do pórtico cai para o outro lado)
    const LT = 3.8; // (o alto da gaiola; a chama a ~3,55: 2,2 m ou mais da frase e acima dela, como as tochas)
    const lampMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
    const drop = BY - LT;
    const cageGeo = (() => {
      const parts: THREE.BufferGeometry[] = [];
      const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => {
        const gg = (g.index ? g.toNonIndexed() : g).translate(px, py, pz);
        if (gg.attributes.uv) gg.deleteAttribute('uv');
        parts.push(gg);
      };
      put(chainGeometry([V(0, 0, 0), V(0, -drop + 0.03, 0)], 0.08, 0.012), 0, 0, 0);
      put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), 0, -drop - 0.0, 0);
      put(new THREE.ConeGeometry(0.13, 0.08, 4).rotateY(Math.PI / 4), 0, -drop - 0.05, 0); // o chapéu
      put(new THREE.BoxGeometry(0.2, 0.02, 0.2), 0, -drop - 0.09, 0);
      for (const [cx, cz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) put(new THREE.BoxGeometry(0.02, 0.2, 0.02), cx, -drop - 0.2, cz);
      put(new THREE.BoxGeometry(0.2, 0.03, 0.2), 0, -drop - 0.31, 0); // a base
      return mergeGeometries(parts)!;
    })();
    const glassGeo = new THREE.BoxGeometry(0.17, 0.18, 0.17);
    const LDX = 1.875;
    for (const LX of [FR.x - LDX, FR.x + LDX]) {
      const pivot = new THREE.Group();
      pivot.position.set(LX, BY, LZ);
      const cage = new THREE.Mesh(cageGeo, lampMat);
      cage.userData.noShadow = true; // (a luz está dentro dele)
      cage.userData.noCollide = true; // (a gaiola tem a caixa dela, abaixo; a corrente, fina, o dado atravessa, como as dos ganchos)
      pivot.add(cage);
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.y = -drop - 0.2;
      glass.userData.noShadow = true;
      glass.userData.noCollide = true; // (o vidro fosco está dentro da gaiola)
      pivot.add(glass);
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
      flame.scale.set(0.12, 0.11, 1);
      flame.position.set(0, -drop - 0.22, 0);
      pivot.add(flame);
      kit.group.add(pivot);
      kit.flameGlow(LX, LT - 0.22, LZ, 0.42); // (pequeno: maior, o brilho virava uma mancha vermelha em volta da gaiola)
      // (a luz é um quente PÁLIDO, não o laranja das tochas: o marfim da frase apagada continua marfim de perto, e não puxa para o dourado da acesa)
      const le = kit.light(LX, LT - 0.25, LZ, 0xffd0a0, 15);
      le.range = 8;
      le.shadow = true;
      // (sem poça de luz no chão: o laranja somado na pedra escura virava manchas vermelhas, que leem como brasa no chão, perto da balança)
      boxes.push({ min: V(LX - 0.12, LT - 0.34, LZ - 0.12), max: V(LX + 0.12, LT, LZ + 0.12) });
      lamps.push({ pivot, flame });
    }
    // O BANCO de quem assistia, na galeria, a oeste da entrada (pedra, sem encosto, de frente para o vão)
    {
      const bx0 = X0 + 0.35;
      const bx1 = -4.3;
      const bz = Z1 - 0.45;
      B.stone(bx1 - bx0, 0.09, 0.42, M.dressed, (bx0 + bx1) / 2, GAL + 0.42, bz);
      for (const f of [0.12, 0.5, 0.88]) B.stone(0.3, 0.38, 0.34, M.wall, bx0 + (bx1 - bx0) * f, GAL + 0.19, bz);
      kit.contact((bx0 + bx1) / 2, bz, bx1 - bx0 + 0.5, 0.8, GAL);
      boxes.push({ min: V(bx0, GAL, bz - 0.21), max: V(bx1, GAL + 0.47, bz + 0.21) });
      rects.push([bx0, bz - 0.21, bx1, bz + 0.21, GAL + 0.47]);
    }
    // as teias no alto dos cantos (ninguém sobe lá) e a fuligem velha em cima dos lampiões, na viga
    kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);
    kit.web(X1 - 0.05, TETO - 1.0, Z1 - 0.05, -1, 0, false, 0.8);
    for (const s of [-1, 1]) kit.soot(FR.x + s * LDX, BY, -10.0 + 0.25, 0, 1, 0.7, 0.45); // (na face da viga do meio, a de z -10)
  }

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 2.2, -6.0, 1, 0, 0.3);
  // (a tocha da parede oeste atrás da estela saiu: o lampião ilumina a estela de frente, e a porta tem as duas dela)
  kit.torch(X1 - 0.05, 2.2, -14.2, -1, 0, 2.4);
  kit.torch(-3.2, 2.2, Z0 + 0.05, 0, 1, 0.9);
  kit.torch(3.2, 2.2, Z0 + 0.05, 0, 1, 3.1);
  kit.torch(-3.4, GAL + 1.9, Z1 - 0.05, 0, -1, 1.1);
  kit.torch(3.0, GAL + 1.9, Z1 - 0.05, 0, -1, 2.0);
  const fillLight: Emitter = kit.light(BA.x, 4.6, BA.z + 1.5, 0xcfd8e0, 5);
  fillLight.range = 9;
  // o caminho gasto: da entrada à escada, da escada à balança e à estela, e à porta
  kit.wear([[0, 1.4], [3.6, -0.6], [5.5, -1.4]], 1.1, GAL);
  kit.wear([[5.5, -11.4], [3.0, -6.6], [-1.0, -6.4]], 1.2);
  // (§177.1) a frente da estela gasta por igual, do pé da escada até o soquete (a frase ficou mais larga: quem escreve anda a faixa toda)
  kit.wear([[3.2, -9.6], [2.8, -10.4], [-1.0, -10.5], [-3.9, -10.4]], 0.9);
  kit.wear([[3.0, -12.0], [0, -16.6]], 1.1);
  kit.contact((estela[0] + estela[1]) / 2, FR.z - 0.15, estela[1] - estela[0], 0.9);
  // (22/12, docs/props_salas.md) a parede do fundo (o friso, as lesenas, o andaime) e as coisas de quem trabalhava e esperava aqui
  propsLacuna(kit, (w, h, d, x, y, z, fuste) => B.stone(w, h, d, fuste ? M.drum : M.dressed, x, y, z), { X0, X1, Z0, Z1, GAL, GZ, estelaZ: FR.z - 0.3 });

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  type Fase = 'livre' | 'pesa' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let solved = false;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let chalkRev = -1;
  let prevState = ctx.die.state;
  let aimId = -1; // (0..NR-1 = as cordas; NR = a frase de baixo, NR + 1 = a da demonstração)
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let touch = -1;
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre';

  // o glifo escrito numa casa (os pontinhos de giz no plano dela); na demonstração, sem giz do jogador, o PEQUENO velho
  const leCasa = (c: Casa): string | null => {
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return c.velho ?? null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
    return lerGlifo(pts, c.H, lex).id;
  };
  const temGiz = (c: Casa) => ctx.chalk.dotsOn(c.mesh).length > 0;
  // quem responde a uma palavra: as pedras da ordem com esse nome (ou desse tamanho, se a palavra é GRANDE ou PEQUENO)
  const responde = (p: Pedra, w: string) => p.nome === w || (w === 'grande' && p.tam === 'G') || (w === 'pequeno' && p.tam === 'P');
  // (§177) O PLANO da ordem: a Casa a cumpre casa por casa, na ordem da frase, e a pedra que ela já pegou não responde mais. É o que separa os dois
  // UM (depois de a pequena UM subir, UM nomeia uma pedra só) e faz o PEQUENO valer (depois de a TRÊS subir, sobra uma pequena só). Se uma casa não
  // nomeia EXATAMENTE UMA das que sobram (ou está vazia: a frase não está inteira), a ordem não se cumpre: null
  const plano = (o: Ordem, ws: (string | null)[]) => {
    const t: Pedra[] = [];
    for (const w of ws) {
      const q = w ? o.pedras.filter((p) => !t.includes(p) && responde(p, w)) : [];
      if (q.length !== 1) return null;
      t.push(q[0]);
    }
    return t;
  };
  const held = new Set<Pedra>();
  const pega = (p: Pedra) => {
    held.add(p);
    if (p.state === 'prato' || p.state === 'solta' || p.state === 'larga') {
      p.state = 'desce';
      ctx.sfx('chainRun');
    }
  };
  const larga = (p: Pedra) => {
    held.delete(p);
    if (p.state === 'alto' || p.state === 'sobe') {
      p.state = 'larga';
      ctx.sfx('chainRun');
    } else if (p.state === 'desce') p.state = 'solta';
  };
  const apaga = (o: Ordem, instant = false) => {
    for (const b of o.partes) b.set(false, instant);
    for (const p of o.pedras) if (held.has(p)) larga(p);
    for (const c of o.casas) {
      c.esperado = null;
      if (instant) c.glow = 0;
    }
    o.fase = 'apagada';
    o.step = 0;
    o.fila = [];
  };
  const acende = (o: Ordem) => {
    // (acender de novo uma ordem acesa: a Casa larga o que ela tinha e lê tudo outra vez)
    if (o.fase === 'acesa') {
      for (const b of o.partes) b.set(false, true);
      for (const p of o.pedras) if (held.has(p)) larga(p);
    }
    for (const c of o.casas) c.glow = 0;
    o.fase = 'espera';
    o.step = 0;
    o.wait = 0;
    o.fila = [];
    ctx.sfx('ignite', o.key);
  };
  // a luz chegou ao fim da frase: a Casa lê as casas e cumpre a ORDEM INTEIRA, ou nada (L2, DESIGN.md §159 e §177: como nas salas de ordem do
  // Fogo, não há um «não» parcial a cada casa; antes, cada casa erguia a sua pedra ou apagava o seu giz na hora em que a luz passava, e acender de
  // graça casa por casa achava a ordem pela mão)
  const cumpre = (o: Ordem) => {
    let ws = o.casas.map((c) => leCasa(c));
    let pl = plano(o, ws);
    if (!pl) {
      // não se cumpre: nenhuma pedra sobe, e o giz do jogador sai de todas as casas (é boato)
      let algum = false;
      for (const c of o.casas)
        if (temGiz(c)) {
          ctx.chalk.clear(c.mesh);
          c.puff.burst();
          c.soot = 1;
          algum = true;
        }
      if (algum) ctx.sfx('burnout');
      // (na demonstração, sem o giz do jogador, o PEQUENO velho continua lá: lê de novo, e ele vale)
      if (o.casas.some((c) => c.velho)) {
        ws = o.casas.map((c) => leCasa(c));
        pl = plano(o, ws);
      }
    }
    if (!pl) {
      apaga(o); // (nada foi feito: a frase não segura nada, apaga sozinha; fica a fuligem)
      return;
    }
    o.casas.forEach((c, i) => (c.esperado = ws[i]));
    o.fila = pl.map((p, i) => ({ c: o.casas[i], p }));
    o.wait = SALA.tempo.casa; // (a 1ª pedra na hora; as outras, uma por casa)
    o.fase = 'acesa';
  };
  const resetAll = () => {
    for (const p of pedras) {
      held.delete(p);
      p.state = 'prato';
      p.tw = 0;
      p.y = p.rest();
      p.hy = p.hookRest;
      placePedra(p);
    }
    apaga(ordem, true);
    for (const c of ordem.casas) {
      if (temGiz(c)) ctx.chalk.clear(c.mesh); // (a Casa apaga o que foi escrito: o boato some com o escuro)
      c.glow = 0;
      c.soot = 0;
    }
    ropes.forEach(resetRope);
    bal.reset();
    readT = 0;
    failT = -1;
    fase = 'livre';
    ft = 0;
  };
  // (L3, DESIGN.md §159) a recusa: as pedras de volta ao prato, a corda refeita, a frase apagada, o giz das casas apagado (o que ele escreveu)
  const recomecar = () => {
    resetAll();
    releaseDie = true; // (o dado que ficou no prato não pede outro julgamento: volta para a mão)
  };
  const panLoad = (): [number, number] => {
    let l = 0;
    for (const p of pedras) if (p.state === 'prato' || p.state === 'desce' || p.state === 'solta') l += SALA.tam[p.tam].peso;
    return [l, ropes.reduce((a, r) => a + (r.state === 'down' ? r.s.peso : 0), 0)];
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
      for (const r of ropes) r.waitHand = false;
    }
    prevState = d.state;
    // ── o dado de Fogo: a corda, os soquetes (o toque anotado em `clampDie`, ou o dado parado encostado/posicionado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      let hit = touch;
      if (hit < 0) {
        ropes.forEach((r, k) => {
          if (hit < 0 && (lock < 0 || lock === k) && ropeZone(r, d.pos.x, d.pos.y, d.pos.z, d.R)) hit = k;
        });
        if (hit < 0)
          ordens.forEach((o, k) => {
            if ((lock < 0 || lock === NR + k) && naFrase(o, d.pos.x, d.pos.y, d.pos.z, d.R)) hit = NR + k;
          });
      }
      if (hit >= 0 && gate.take()) {
        if (hit < NR) {
          const r = ropes[hit];
          if (armed() && r.state === 'hang') {
            r.state = 'lit';
            r.waitHand = true;
            r.t = 0;
            ctx.sfx('ignite', `lacuna-corda${hit}`); // i18n-ok
          } else ctx.sfx('error');
        } else {
          const o = ordens[hit - NR];
          if (!podeAcender(o)) ctx.sfx('error');
          else acende(o);
        }
      }
      touch = -1;
    }
    // ── as ordens: a luz corre parte por parte; em cada casa, a Casa lê ──
    for (const o of ordens) {
      if (o.fase === 'espera') {
        // (a escrita espera a cena do dado queimando terminar)
        if (!ctx.paused()) {
          o.fase = 'corre';
          o.step = 0;
          o.partes[0].set(true);
        }
      } else if (o.fase === 'corre') {
        if (!ctx.paused() && !o.partes[o.step].running()) {
          o.wait += dt;
          if (o.step < o.casas.length) {
            if (o.wait >= SALA.tempo.casa) {
              o.wait = 0;
              o.step++;
              o.partes[o.step].set(true);
            }
          } else if (o.wait > 0.2) {
            o.wait = 0;
            cumpre(o);
          }
        }
      } else if (o.fase === 'acesa' && o.fila.length && !ctx.paused()) {
        // a ordem cumprida: os ganchos pegam as pedras uma por uma, na ordem das casas (a casa doura quando a pedra dela sobe)
        o.wait += dt;
        if (o.wait >= SALA.tempo.casa) {
          o.wait = 0;
          const f = o.fila.shift()!;
          f.c.glow = 1;
          pega(f.p);
        }
      }
      for (const b of o.partes) b.update(ctx.paused() ? 0 : dt, t);
    }
    // ── o giz mudou numa casa de uma ordem acesa: o que está escrito não é mais o que a Casa fez; a ordem se apaga e larga as pedras ──
    if (ctx.chalk.revision !== chalkRev) {
      chalkRev = ctx.chalk.revision;
      // (resolvida, a ordem de baixo fica: a Casa já pesou)
      for (const o of ordens) if (o.fase === 'acesa' && !(o === ordem && solved) && o.casas.some((c) => leCasa(c) !== c.esperado)) apaga(o);
    }
    // ── os ganchos e as pedras ──
    const VEL = SALA.gancho.vel;
    for (const p of allPedras) {
      const restY = p.rest();
      if (p.state === 'prato') {
        p.y = restY;
        p.hy = p.hookRest;
      } else if (p.state === 'desce') {
        p.y = restY;
        const eyeY = restY + p.h + SALA.olhal;
        p.hy = Math.max(eyeY, p.hy - VEL * 1.4 * dt);
        if (p.hy <= eyeY + 1e-4) p.state = 'sobe';
      } else if (p.state === 'sobe') {
        p.hy = Math.min(p.sobe, p.hy + VEL * dt);
        p.y = p.hy - SALA.olhal - p.h;
        if (p.hy >= p.sobe - 1e-4) {
          p.state = 'alto';
          ctx.sfx('liftStop');
        }
      } else if (p.state === 'alto') {
        p.hy = p.sobe;
        p.y = p.hy - SALA.olhal - p.h;
      } else if (p.state === 'larga') {
        p.y = Math.max(restY, p.y - VEL * dt);
        p.hy = p.y + p.h + SALA.olhal;
        if (p.y <= restY + 1e-4) {
          p.state = 'solta';
          ctx.sfx('weightDown');
        }
      } else if (p.state === 'solta') {
        p.y = restY;
        p.hy = Math.min(p.hookRest, p.hy + VEL * 1.4 * dt);
        if (p.hy >= p.hookRest - 1e-4) p.state = 'prato';
      }
      if (p.tw > 0) p.tw = Math.max(0, p.tw - dt);
      placePedra(p);
    }
    // ── as casas: o liso aceso por baixo do giz (aceita), a fuligem (recusada), o pó ──
    for (const o of ordens)
      for (const c of o.casas) {
        const want = o.fase === 'acesa' || o.fase === 'corre' ? c.glow : 0;
        c.mat.emissiveIntensity += (want * 0.32 - c.mat.emissiveIntensity) * Math.min(1, dt * 5); // (o liso doura por baixo; o giz branco continua por cima, legível)
        if (c.soot > 0) c.soot = Math.max(0, c.soot - dt / 1.2);
        c.mat.color.setScalar(1 - 0.75 * Math.min(1, c.soot * 1.6));
        c.puff.update(dt);
      }
    // ── as cordas queimando, a queda, o pouso no prato ──
    ropes.forEach((r, k) => {
      if (r.state === 'lit') {
        if (!r.waitHand && !ctx.paused()) r.t += dt;
        const q = Math.min(1, r.t / SALA.tempo.corda);
        r.mat.color.setHex(q > 0.5 ? 0x2a2018 : r.waitHand ? ROPE : 0x5a4630);
        if (q >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          r.state = 'fall';
          r.vy = 0;
          r.mat.color.setHex(0x2a2018);
        }
      } else if (r.state === 'fall') {
        r.vy -= 14 * dt;
        r.y += r.vy * dt;
        const floor = bal.panY(1);
        if (r.y <= floor) {
          r.y = floor;
          r.state = 'down';
          ctx.sfx('weightDown');
        }
      } else if (r.state === 'down') r.y = bal.panY(1);
      setRope(r);
      r.flame.visible = r.state === 'lit';
      if (r.flame.visible) {
        r.flame.material.map = kit.frame(t * 9 + k * 2, false);
        r.flame.position.set(r.x, ropeEye(r) + 0.05 + Math.min(1, r.t / SALA.tempo.corda) * (ropeTop - ropeEye(r) - 0.1), r.z + 0.03);
      }
      if (r.state === 'hang') r.mat.color.setHex(aimId === k ? 0xe0b878 : ROPE);
    });
    for (const [k, o] of ordens.entries()) if (aimId === NR + k) for (const b of o.partes) b.highlight(true);
    aimId = -1;
    // ── a balança e o julgamento ──
    bal.load = panLoad();
    bal.update(dt);
    if (fase === 'livre' && !solved) {
      const side = bal.dieSide();
      const quieto = pedras.every((p) => p.state === 'prato' || p.state === 'alto') && ropes.every((r) => r.state === 'hang' || r.state === 'down') && ordem.fase !== 'corre' && ordem.fase !== 'espera' && ordem.fila.length === 0;
      // (depois de um erro, o dado que ficou no prato volta para a mão antes de qualquer julgamento novo, a regra da s10)
      const ready = !releaseDie && quieto && side !== 0 && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          readT = 0;
          ft = 0;
          bal.dieFrozen = side;
          // (L2, DESIGN.md §159) só sim ou não: a balança só destrava quando assenta; errada, não pende para mostrar o lado (um instante, e a recusa)
          if (bal.target() === 0) {
            fase = 'pesa';
            bal.show = true;
            bal.unlock();
          } else {
            fase = 'erro';
            failT = SALA.tempo.pesa;
          }
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > SALA.tempo.pesa && bal.settled) {
        {
          fase = 'certo';
          solved = true;
          ft = 0;
          ctx.sfx('piece');
          ctx.sfx('door');
          door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
        }
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        // (L3: a recusa; no escuro a sala volta ao começo e a Casa apaga o giz que ele escreveu nas casas)
        ctx.recusa();
      }
    }
    if (conf) {
      conf.fire = (conf.fire ?? 0) + ((solved ? 1 : 0) - (conf.fire ?? 0)) * Math.min(1, dt * 6);
      conf.mat.color.setScalar(0.5 + 0.5 * conf.fire);
    }
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__lacuna = {
      state: () => ({
        fase,
        solved,
        door: +doorK.toFixed(2),
        theta: +bal.theta.toFixed(3),
        locked: bal.locked,
        load: bal.load,
        dieSide: bal.dieSide(),
        ordem: ordem.fase,
        demo: demo.o.fase,
        casas: ordem.casas.map((c) => leCasa(c)),
        esperado: ordem.casas.map((c) => c.esperado),
        pedras: pedras.map((p) => `${p.nome}:${p.state}`),
        demoPedra: demo.pd.state,
        cordas: ropes.map((r) => `${r.tam}:${r.state}`),
      }),
      // (para os testes: a casa i da ordem, ou da demonstração com `demo`: o centro, a normal e a meia largura; coordenadas da sala)
      casa: (i: number, isDemo = false) => {
        const c = (isDemo ? demo.o : ordem).casas[i];
        return { c: c.c.toArray(), n: c.n.toArray(), H: c.H };
      },
      socket: (isDemo = false) => (isDemo ? demo.o : ordem).socket.toArray(),
      corda: (k = 0) => ropeC(ropes[k]).toArray(),
      pan: (side: -1 | 1) => [bal.panX(side), bal.panY(side), BA.z + SALA.dado_z],
      ler: (i: number) => leCasa(ordem.casas[i]),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Lacuna',
    // (o que se vê de cima ao entrar: o pórtico, os ganchos parados sobre as pedras. "Falta o nome." entregava a virada do puzzle. Narrador, 30/11)
    subtitle: T('O chão, lá embaixo.', 'The floor, far below.', 'El suelo, allá abajo.'), // (§164: os ganchos «à espera» apontavam o mecanismo)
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
    fog: { color: '#0b0a0a', near: 12, far: 42 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...bal.boxes, ...allPedras.map((p) => p.box), ...ropes.map((r) => r.box)],
    sockets: [...bal.sockets, ...ordens.map((o) => ({ x: o.socket.x, y: o.socket.y + 0.08, z: o.socket.z, r: 0.25 }))], // (a boca da cuba de ferro do soquete)
    interactables: [],
    ambience: { size: 0.9, raros: RAROS_CARACOL },
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      else out.push(...bal.rects);
      return out;
    },
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      ropes.forEach((r, k) => {
        if (!armed() || r.state !== 'hang') return;
        const c = ropeC(r);
        const tt = (c.x - o.x) * dir.x + (c.y - o.y) * dir.y + (c.z - o.z) * dir.z;
        if (tt > 0.3 && tt < 14 && tt < bt && Math.hypot(o.x + dir.x * tt - c.x, o.y + dir.y * tt - c.y, o.z + dir.z * tt - c.z) < r.s.w / 2 + 0.14) {
          bt = tt;
          bi = k;
          best = c;
        }
      });
      ordens.forEach((od, k) => {
        if (!podeAcender(od)) return;
        const m = miraFrase(od, o, dir);
        if (m && m[0] < bt) {
          bt = m[0];
          bi = NR + k;
          best = m[1];
        }
      });
      aimId = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      ropes.forEach((r, k) => {
        if (!armed() || r.state !== 'hang' || (lock >= 0 && lock !== k)) return;
        const c = ropeC(r);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      });
      ordens.forEach((o, k) => {
        if ((lock >= 0 && lock !== NR + k) || !podeAcender(o)) return;
        const q = pontoFrase(o, zU(o.zona, p.x, p.z), p.y);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      });
      return best;
    },
    clampDie(p, vel, e, R) {
      if (p.y > TETO - R) {
        p.y = TETO - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) {
        p.x = X0 + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - R) {
        p.x = X1 - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R) {
        p.z = Z0 + R;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
      // o toque do Fogo na corda (ou na pedra dela) e nos soquetes, a cada passo da física (DESIGN.md §133.2)
      const d = ctx.die;
      if (touch < 0 && d.face === 3 && d.thrown && gate.ready()) {
        ropes.forEach((r, k) => {
          if (touch < 0 && (lock < 0 || lock === k) && ropeZone(r, p.x, p.y, p.z, R)) touch = k;
        });
        ordens.forEach((o, k) => {
          if (touch < 0 && (lock < 0 || lock === NR + k) && naFrase(o, p.x, p.y, p.z, R)) touch = NR + k;
        });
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
    // o dado de Peso num prato fica (é ele que manda pesar); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && bal.dieSide() !== 0,
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x - SALA.porta.x) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
      lamps.forEach((lp, k) => {
        // (os lampiões: um balanço de dois dedos, lento e fora de fase um do outro; a chama em quadros, como a da corda)
        lp.pivot.rotation.x = Math.sin(t * 0.55 + k * 2.1) * 0.006;
        lp.pivot.rotation.z = Math.sin(t * (0.43 + k * 0.07) + 1.1 + k) * 0.005;
        lp.flame.material.map = kit.frame(t * 9 + 3 + k * 5, false);
      });
    },
    recomecar,
    estado: () => ({ fase, pedras: pedras.map((q) => q.state), cordas: ropes.map((r) => r.state), ordem: ordem.fase, giz: ordem.casas.map((c) => temGiz(c)), solved }),
    reset() {
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      releaseDie = false;
    },
    skip() {
      // resolvida: a TRÊS, a pequena UM e a grande UM erguidas (a leitura da solução, casa por casa), a GRANDE da corda no prato da direita, a
      // frase acesa, IGUAL CONFIRMADO e a porta aberta
      for (const p of plano(ordem, SALA.solucao.casas) ?? []) {
        held.add(p);
        p.state = 'alto';
        p.hy = p.sobe;
        p.y = p.hy - SALA.olhal - p.h;
        placePedra(p);
      }
      for (const b of ordem.partes) b.set(true, true);
      ordem.fase = 'acesa';
      ordem.casas.forEach((c, i) => {
        c.glow = 1;
        c.esperado = leCasa(c) ?? SALA.solucao.casas[i];
      });
      for (const r of ropes) {
        if (!SALA.solucao.cordas.includes(r.tam)) continue;
        r.state = 'down';
        r.mat.color.setHex(0x2a2018);
        r.y = bal.panY(1);
      }
      bal.load = panLoad();
      bal.dieFrozen = 1;
      bal.force(0, false);
      bal.show = true;
      for (const r of ropes) {
        if (r.state === 'down') r.y = bal.panY(1);
        setRope(r);
      }
      fase = 'certo';
      solved = true;
      ft = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
