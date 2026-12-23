// CAPÍTULO 2 · SALA 14 · O MÓBILE (docs/cap2/puzzles.md, ficha s14; subida pela régua em 07/12: DESIGN.md §176; a 1ª versão: §141;
// `tools/verify_c2_movel.mjs`). Fogo + Peso + giz. UMA BALANÇA PENDURADA NOUTRA, e a palavra nova COLOCAR. A viga de cima pende do teto; na ponta
// da esquerda pende a viga de baixo, com os pratos P e Q; na da direita, o prato R. Uma viga sente numa ponta TUDO o que pende dela: fica tudo
// nivelado quando P = Q (a viga de baixo) e P + Q = R (a de cima). O motor é `pesoMovel.ts` (a regra das balanças do capítulo, viga por viga).
// O que há em cada prato (pedras: GRANDE 2, PEQUENO 1; o dado de Peso 2):
//   P: um PEQUENO preso (1) · em cima, um GRANDE numa corda presa na TRAVE (o Fogo a queima: ele cai no prato, +2)
//   Q: dois GRANDES presos (4) · em cima, um GRANDE numa corda (+2) · EMBAIXO, um GRANDE pendurado do braço da borda do prato (já pesa: 2; queimar
//      = ele cai no chão, -2) · e o FUNIL PENDURADO: um poste de ferro preso na borda da direita do Q segura um funil com CINCO pequenos, cuja calha
//      desce para dentro do R. O que pende do prato já pesa: os cinco estão no Q desde o começo, e COLOCAR deste funil os TIRA do Q e os PÕE no R
//   R: a bandeja VAZIA; em cima, um GRANDE numa corda (+2); EMBAIXO, um GRANDE do braço da borda (2; queimar, -2); e, ao lado, o FUNIL DO PEDESTAL
//      (de pedra, no chão: fora da conta) com três pequenos, que caem no R
// Cada funil tem a sua ordem «COLOCAR ▢ PEQUENO CONFIRMADO»: a do pedestal na ESTELA (com o soquete), a do pendurado na LAJE presa na frente da
// trave, logo atrás e acima dele. O giz escreve o número na casa, o Fogo acende a frase e a Casa faz: N pequenos descem pela calha (cada vez que
// ela acende). As vigas ficam travadas pelos ferrolhos até o dado de Peso descansar num prato: é o julgamento. Certo: os ferrolhos correm, as vigas
// assentam no meio, os dois IGUAL acendem e a frase da porta «IGUAL TODOS CONFIRMADO» acende (sozinha: não se exige). Errado (L2/L3, §159): nada
// pende nem acende; a recusa da Casa e o escuro, que repõe as pedras, as cordas, os dois funis e apaga o giz das duas casas.
// Solução (o verificador prova que é a única entre 2304): queimar a corda de CIMA do P (P 3), a de BAIXO do Q e a de CIMA do R; escrever QUATRO na
// laje e acender (o Q fica com 4 + 1 = 5; o R recebe 4); escrever DOIS na estela e acender (+2 no R); o dado de Peso no P: P = 1 + 2 + 2 = 5,
// Q = 5, R = 2 (o de baixo) + 2 (o de cima) + 4 + 2 = 10.
// A dedução: o P chega no máximo a 5 e o Q desce no mínimo a 4: P = Q só com P = 5 (a corda do P e o DADO NO P, o prato mais leve), o Q sem a
// pedra de baixo e com QUATRO dos cinco vertidos no R; então o R tem 2 + 4 e precisa de 10: a corda de cima e DOIS. Quem conta o funil pendurado
// como o do pedestal (fora do Q) não acha resposta: na conta dele o P é sempre ímpar e o Q sempre par.
// A gramática que a sala paga: o número ANTES da coisa é QUANTIDADE («COLOCAR DOIS PEQUENO» = dois pequenos); depois, é NOME (s12). Os pequenos são
// lisos: a frase só tem uma leitura.
// A SALA: entra-se no ALTO (a galeria, -2 no mundo: o corredor vem plano da porta da s13) e desce-se pela escada da parede da esquerda até o chão
// (-6: a planta). Da galeria se vê o móbile inteiro de cima. Ao pé da escada, na parede da esquerda, a DEMONSTRAÇÃO: «COLOCAR [UM] PEQUENO
// CONFIRMADO» com o UM a giz velho, brasa no soquete, um funil pequeno sobre um prato vazio. O furo da face 4 fica à direita, logo depois da
// borda da galeria, a 6 m do móbile.
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo. O mecanismo nunca se mexe à vista com a L2: o certo assenta no
// meio e o errado não pende; por isso o funil pendurado e a laje estão no lote estático.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, narrowHole, pesoMats, perMeter, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { traces } from './dress';
import { makeMovel, type MovelNo, type MovelPrato } from '../pesoMovel';
import { makeBurnLine, type BurnLine } from '../burnline';
import { lerGlifo } from '../gizLer';
import { WORDS } from '../../story/lexicon';
import type { Inscription } from '../inscription';
import { shotGate, slopedWall, stairs } from './shell';
import { paleStone, ropeMat0 } from './c2lousapedra';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_movel.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO e a galeria fica em `GAL` (`entranceY`).
// `movel`: o eixo da viga de cima (x, z), o fundo da viga de pedra do teto de onde ela pende (`teto`), o gancho dela (`hook`), o alto dos pratos
// nivelados (`panY`), a árvore (`raiz`: braço, quanto pende e quanto desce do gancho ao eixo). `pratos`: o que há em cada um, [tamanho, dx, dz] a
// partir do meio da bandeja (as pedras atrás; o dado pousa na frente, em `dado_dz`); `cima` = a pedra da corda de cima (cai ali), `baixo` = a do
// fundo do prato ([tamanho, corda]), `funil` = [quantos, dx, dz] da pilha dos pequenos no R. `cima.folga` = do prato ao pé da pedra de cima;
// `cima.trave` = a altura da trave de ferro de onde as cordas de cima pendem (atrás do móbile, `trave_dz`). `funil`: o lugar dele a partir do R
// nivelado e a ponta da calha. `pratos.Q.pende` = [quantos, dx, dz, dy] do funil pendurado a partir do Q nivelado (dy acima da bandeja);
// `funilQ`: para onde ele verte, o meio da pilha no R, os lugares de cada pequeno na pilha ([dz, dy], duas camadas), a ponta da calha (acima da
// bandeja do R) e o poste (dx, dz a partir do Q). `frase` = a estela da ordem do pedestal; `fraseQ` = a ordem do pendurado, na LAJE presa na frente
// da trave (`laje` = [largura, altura, a face a partir do eixo da trave]; o alto rente ao alto da trave); `demo` = a demonstração (parede da
// esquerda, virada para +x; `prato` = o prato fixo).
// prettier-ignore
const SALA = {"sala":{"X0":-8,"X1":8,"Z1":2,"Z0":-16,"TETO":7.5,"GAL":4,"GZ":-1.6},"escada":{"x0":-8,"x1":-6.2,"zTop":-1.6,"zPe":-8.6,"n":22},"porta":{"x":0,"frase":["igual","todos","conf"],"fx":2.9,"fy":2.0},"furo":[6,-3],"movel":{"x":0.3,"z":-9.6,"teto":6.95,"hook":4.95,"panY":0.95,"pan":{"w":1.2,"d":1.0},"dado_dz":0.24,"raiz":{"braco":1.5,"thmax":0.1,"desce":0.65,"l":{"braco":0.8,"thmax":0.12,"desce":1.55,"l":{"prato":"P"},"r":{"prato":"Q"}},"r":{"prato":"R"}}},"pratos":{"P":{"fixas":[["P",0.35,-0.25]],"cima":["G",0,-0.15]},"Q":{"fixas":[["G",-0.4,-0.2],["G",0.4,-0.2]],"cima":["G",0,-0.15],"baixo":["G",0.12,0.72],"pende":[5,0.95,-0.4,0.45]},"R":{"fixas":[],"cima":["G",-0.2,-0.15],"baixo":["G",0.25,0.72],"funil":[3,0.35,-0.2]}},"tam":{"P":{"w":0.2,"h":0.15,"d":0.2,"peso":1},"G":{"w":0.3,"h":0.3,"d":0.28,"peso":2}},"dado":2,"cima":{"folga":0.42,"trave":2.35,"trave_dz":-0.9},"funil":{"dx":1.05,"dz":-0.2,"y":1.95,"bico":[0.38,1.72]},"funilQ":{"para":"R","pilha":[-0.46,-0.02],"slots":[[0,0],[-0.22,0],[0.22,0],[-0.11,0.15],[0.11,0.15]],"bico":0.4,"poste":[0.66,-0.4]},"frase":{"x":5.4,"z":-9.9,"y":1.7,"size":0.26,"casa":0.56,"vao":0.2,"partes":[["colocar"],["pequeno","conf"]]},"soquete":{"dx":-0.45,"y":1.15},"fraseQ":{"x":0.64,"y":2.15,"size":0.19,"casa":0.52,"vao":0.08,"partes":[["colocar"],["pequeno","conf"]],"laje":[1.6,0.7,0.2]},"demo":{"x":-8,"z":-11.8,"y":1.7,"size":0.2,"casa":0.44,"vao":0.15,"partes":[["colocar"],["pequeno","conf"]],"velho":"n1","n":3,"prato":{"x":-7.2,"z":-13.7,"h":0.85}},"leitura":[1.5,-5.0],"solucao":{"queima":["P:cima","Q:baixo","R:cima"],"n":2,"nQ":4,"dado":"P"},"tempo":{"corda":0.8,"leitura":0.6,"pesa":1.6,"erro":2.4,"casa":0.55,"pedra":0.45,"escuro":2.5},"queima":{"hit":0.2,"folga":0.1}}; // fim da SALA

type Tam = 'P' | 'G';
type RState = 'hang' | 'burn' | 'fall' | 'down';
// uma pedra numa corda: `cima` pende da trave e cai DENTRO do prato; `baixo` pende do fundo do prato (anda com ele) e cai no chão
interface Corda {
  id: string;
  pan: string;
  kind: 'cima' | 'baixo';
  tam: Tam;
  dx: number;
  dz: number;
  len: number; // (baixo) o comprimento da corda
  g: THREE.Group; // a pedra (o pé em y = 0 do grupo)
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  state: RState;
  t: number;
  vy: number;
  x: number;
  y: number; // o pé da pedra
  z: number;
  box: Box;
}
// uma ordem talhada: «COLOCAR ▢ PEQUENO CONFIRMADO» (a do móbile e a da demonstração)
interface Casa {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  c: THREE.Vector3;
  n: THREE.Vector3;
  H: number;
  glow: number;
  soot: number;
  esperado: string | null;
  velho?: string;
  puff: Puff;
}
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
  casa: Casa;
  socket: THREE.Vector3 | null; // (a cuba do soquete; a laje da trave não tem)
  fase: 'apagada' | 'espera' | 'corre' | 'acesa';
  step: number;
  wait: number;
  aceita: boolean;
  funil: Funil;
  key: string;
}
// o funil: os pequenos dentro (à vista), a calha, e para onde eles caem (uma pilha)
interface Funil {
  pedras: { g: THREE.Group; slot: THREE.Vector3; state: 'funil' | 'calha' | 'cai' | 'pilha'; t: number; vy: number; k: number; box: Box }[];
  fila: number; // quantos ainda vão descer agora
  wait: number;
  caidos: number; // quantos estão na pilha
  tw: number; // o tremor (a Casa não tem tantos)
  slot: (k: number) => THREE.Vector3; // onde o k-ésimo pequeno assenta (anda com o prato)
  bico: THREE.Vector3; // a ponta da calha
  boca: THREE.Vector3; // por onde eles saem do funil
  gate: THREE.Group; // (a arte, §141.1) a comporta da boca: abre para cada pequeno que sai
  gateAxis: THREE.Vector3;
  gateSign: number;
  gk: number;
}
interface Puff {
  burst(): void;
  update(dt: number): void;
}

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
let rngS = 14141;
const rnd = () => ((rngS = (rngS * 16807) % 2147483647) / 2147483647);
// A CASA LISA: ardósia escura com o fio claro da moldura (a da Lacuna: o giz branco se lê nela de longe)
let lisaT: THREE.CanvasTexture | null = null;
function lisaTexture() {
  if (lisaT) return lisaT;
  const N = 48;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  g.fillStyle = '#3a3f3c';
  g.fillRect(0, 0, N, N);
  for (let k = 0; k < 160; k++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
  }
  g.fillStyle = '#16181a';
  g.fillRect(0, 0, N, 2);
  g.fillRect(0, N - 2, N, 2);
  g.fillRect(0, 0, 2, N);
  g.fillRect(N - 2, 0, 2, N);
  g.fillStyle = 'rgba(160,168,160,0.45)';
  g.fillRect(2, 2, N - 4, 1);
  g.fillRect(2, 2, 1, N - 4);
  lisaT = new THREE.CanvasTexture(c);
  lisaT.magFilter = lisaT.minFilter = THREE.NearestFilter;
  lisaT.colorSpace = THREE.SRGBColorSpace;
  return lisaT;
}
// o pó de giz que sai da casa quando a Casa apaga o boato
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
  let t = 0;
  return {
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
      t = 1.4;
      pts.visible = true;
    },
    update(dt) {
      if (t <= 0) return;
      t -= dt;
      for (let i = 0; i < N; i++) {
        vel[i * 3 + 1] -= 0.5 * dt;
        for (let k = 0; k < 3; k++) {
          pos[i * 3 + k] += vel[i * 3 + k] * dt;
          vel[i * 3 + k] *= 1 - 1.6 * dt;
        }
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = Math.max(0, Math.min(1, t / 0.9)) * 0.85;
      if (t <= 0) pts.visible = false;
    },
  };
}

export function buildC2Movel(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1410);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z1, Z0, TETO, GAL, GZ } = S;
  const ES = SALA.escada;
  const MV = SALA.movel;
  const TAM = SALA.tam;
  const TQ = SALA.tempo;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const [HX, HZ] = SALA.furo;
  const PD = planDoors('O Móbile'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || Math.abs(PD.exit.at - SALA.porta.x) > 0.05 || PD.entry.side !== 'F')) console.warn('O Móbile: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(GAL, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * GAL));
  const stairStep = (z: number) => Math.ceil((stairY(z) / GAL) * ES.n - 1e-6) * (GAL / ES.n);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };

  // (a arte, §141.1) O LAMPIÃO da Lacuna (s12): a corrente, a gaiola escura, o vidro quente e a chama; balança de leve. A luz é um quente PÁLIDO
  // (não o laranja das tochas): o marfim das frases apagadas continua marfim de perto. `hook` = de onde a corrente pende, `top` = o alto da gaiola
  const lamps: { pivot: THREE.Group; flame: THREE.Sprite; ph: number }[] = [];
  const lampiao = (x: number, hook: number, z: number, top: number, intensity: number, range: number, shadow: boolean) => {
    const lampMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
    const pivot = new THREE.Group();
    pivot.position.set(x, hook, z);
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => {
      const gg = (g.index ? g.toNonIndexed() : g).translate(px, py, pz);
      if (gg.attributes.uv) gg.deleteAttribute('uv');
      parts.push(gg);
    };
    const drop = hook - top;
    put(chainGeometry([V(0, 0, 0), V(0, -drop + 0.03, 0)], 0.08, 0.012), 0, 0, 0);
    put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), 0, -drop, 0);
    put(new THREE.ConeGeometry(0.13, 0.08, 4).rotateY(Math.PI / 4), 0, -drop - 0.05, 0); // o chapéu
    put(new THREE.BoxGeometry(0.2, 0.02, 0.2), 0, -drop - 0.09, 0);
    for (const [cx, cz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) put(new THREE.BoxGeometry(0.02, 0.2, 0.02), cx, -drop - 0.2, cz);
    put(new THREE.BoxGeometry(0.2, 0.03, 0.2), 0, -drop - 0.31, 0); // a base
    const cage = new THREE.Mesh(mergeGeometries(parts)!, lampMat);
    cage.userData.noShadow = true; // (a luz está dentro dele)
    cage.userData.noCollide = true; // (a gaiola tem a caixa dela, abaixo; a corrente, fina, o dado atravessa)
    pivot.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.17), glassMat);
    glass.position.y = -drop - 0.2;
    glass.userData.noShadow = true;
    glass.userData.noCollide = true; // (o vidro fosco está dentro da gaiola)
    pivot.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.12, 0.11, 1);
    flame.position.set(0, -drop - 0.22, 0);
    pivot.add(flame);
    kit.group.add(pivot);
    kit.flameGlow(x, top - 0.22, z, 0.42);
    const le = kit.light(x, top - 0.25, z, 0xffd0a0, intensity);
    le.range = range;
    le.shadow = shadow;
    boxes.push({ min: V(x - 0.12, top - 0.34, z - 0.12), max: V(x + 0.12, top, z + 0.12) });
    lamps.push({ pivot, flame, ph: lamps.length * 1.7 });
    return le;
  };

  // ══ O CHÃO, O TETO (com o furo da face 4), AS PAREDES ══
  const floorM = lambert(M.floorT.map, 0xa8aca4);
  kit.add(floorPlane(ES.x1, X1, Z0, GZ, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, ES.x1, Z0, ES.zPe, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, X1, GZ, Z1, GAL, floorM, 2 * ST)); // a galeria
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, TETO, [[HX, HZ]], ceilM, 0.5));
  wallBox(X1, Z0, X1 + TW, Z1, 0, TETO);
  wallBox(X0 - TW, Z0, X0, Z1, 0, TETO);
  rects.push([X1, Z0 - 1, X1 + TW, Z1 + 1], [X0 - TW, Z0 - 1, X0, Z1 + 1]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: TETO - GAL, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: TETO, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', SALA.porta.x, X0, X1, Z0, Z1) });
  // o furo (um dos quatro da face 4: `skyHoles`), logo depois da borda da galeria, à direita; embaixo, o que a chuva fez
  narrowHole(kit, HX, HZ, TETO, { r: 0.5, tube: 3.4, floorY: 0, light: 14 });
  shallowPool(kit, HX + 0.1, 0, HZ - 0.1, 0.8, 0.6, 21, 0.4);
  wetPatch(kit, HX, 0, HZ, 1.7, 1.4, 22, 0.2);

  // ══ A GALERIA (o bloco embaixo dela, a guarda de ferro) E A ESCADA (rente à parede da esquerda, desce 4 m) ══
  wallBox(X0, GZ, X1, Z1, 0, GAL - 0.005);
  B.stone(X1 - X0 + 0.1, 0.16, 0.24, M.dressed, (X0 + X1) / 2, GAL - 0.08, GZ - 0.05);
  boxes.push({ min: V(X0, GAL - 0.16, GZ - 0.17), max: V(X1, GAL, GZ) });
  {
    // a GUARDA DE FERRO da Lacuna: o meio-fio, os montantes, os balaústres a cada 32 cm (o dado não passa) e o corrimão; da entrada se vê o
    // móbile inteiro entre os balaústres
    const RH = 1.01;
    const RZ = GZ + 0.13;
    const px0 = ES.x1;
    B.stone(X1 - px0, 0.1, 0.26, M.dressed, (px0 + X1) / 2, GAL + 0.05, RZ);
    const nP = 8;
    for (let k = 0; k <= nP; k++) {
      const x = px0 + 0.05 + ((X1 - 0.05 - (px0 + 0.05)) * k) / nP;
      B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, x, GAL + 0.1 + (RH - 0.1) / 2, RZ));
    }
    for (let x = px0 + 0.37; x < X1 - 0.2; x += 0.32) B.add(placed(new THREE.BoxGeometry(0.035, RH - 0.14, 0.035), M.ironDark, x, GAL + 0.1 + (RH - 0.14) / 2, RZ));
    B.add(placed(new THREE.BoxGeometry(X1 - px0, 0.06, 0.09), M.iron, (px0 + X1) / 2, GAL + RH - 0.03, RZ));
    B.add(placed(new THREE.BoxGeometry(X1 - px0, 0.025, 0.05), M.ironDark, (px0 + X1) / 2, GAL + 0.115, RZ));
    boxes.push({ min: V(ES.x1, GAL, GZ), max: V(X1, GAL + RH + 0.03, GZ + 0.3) });
  }
  rects.push([ES.x1 - 0.02, GZ - 0.02, X1, GZ + 0.3]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: GAL, n: ES.n }));
  const GX1 = ES.x1 + 0.26;
  boxes.push(...slopedWall(kit, { x0: ES.x1, z0: ES.zPe + 0.9, x1: GX1, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 10 }));
  rects.push([ES.x1 - 0.02, ES.zPe + 0.9, GX1 + 0.02, GZ + 0.3]);

  // ══ A VIGA DE PEDRA DO TETO, de onde o móbile pende pela corrente ══
  boxes.push(stoneBeam(kit, B, M, [X0, MV.z], [X1, MV.z], MV.teto, { h: TETO - MV.teto, w: 0.5, cracks: [0.52] }));
  corbel(B, M, X0, MV.teto, MV.z, 1, 0, 0.62);
  corbel(B, M, X1, MV.teto, MV.z, -1, 0, 0.62);
  boxes.push({ min: V(X0, MV.teto - 0.54, MV.z - 0.31), max: V(X0 + 0.5, MV.teto, MV.z + 0.31) }, { min: V(X1 - 0.5, MV.teto - 0.54, MV.z - 0.31), max: V(X1, MV.teto, MV.z + 0.31) });
  {
    const ch = new THREE.Mesh(chainGeometry([V(MV.x, MV.teto, MV.z), V(MV.x, MV.hook + 0.1, MV.z)], 0.1, 0.016), M.ironDark);
    ch.castShadow = true;
    ch.userData.noCollide = true; // (a corrente do teto, fina e alta)
    kit.group.add(ch);
    B.add(placed(new THREE.BoxGeometry(0.2, 0.06, 0.2), M.iron, MV.x, MV.teto - 0.03, MV.z));
  }

  // ══ O MÓBILE ══
  const movel = makeMovel(kit, ctx, M, { x: MV.x, z: MV.z, hook: MV.hook, root: MV.raiz as unknown as MovelNo, panY: MV.panY, pan: MV.pan, dadoDz: MV.dado_dz, seed: 1421 });
  const pan = (id: string): MovelPrato => movel.pratos[id];
  const PIDS = ['P', 'Q', 'R'] as const;
  type PID = (typeof PIDS)[number];
  const PR = SALA.pratos as unknown as Record<PID, { fixas: [string, number, number][]; cima?: [string, number, number]; baixo?: [string, number, number]; funil?: [number, number, number]; pende?: [number, number, number, number] }>;
  const level0X: Record<string, number> = Object.fromEntries(PIDS.map((p) => [p, pan(p).x()]));
  const PALE = paleStone();
  // uma pedra aferida com o estribo e o olhal (a da s5 e da s13), o pé em y = 0
  const stoneMesh = (tam: Tam, eye: boolean) => {
    const t = TAM[tam];
    const g = new THREE.Group();
    const body = placed(new THREE.BoxGeometry(t.w, t.h, t.d), PALE, 0, t.h / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    if (eye) {
      g.add(placed(new THREE.BoxGeometry(t.w + 0.03, 0.016, 0.07), M.ironDark, 0, t.h + 0.008, 0));
      for (const s of [-1, 1]) g.add(placed(new THREE.BoxGeometry(0.016, t.h * 0.7, 0.07), M.ironDark, s * (t.w / 2 + 0.008), t.h * 0.65, 0));
      g.add(placed(new THREE.TorusGeometry(0.045, 0.015, 5, 10), M.iron, 0, t.h + 0.06, 0));
    }
    g.traverse((m) => (m.userData.noCollide = true)); // (a caixa de cada pedra anda com ela)
    return g;
  };
  // as pedras PRESAS nos pratos (com a sapata de ferro chumbada): moram no grupo do prato; as caixas seguem o prato
  const fixedBoxes: { b: Box; p: PID; dx: number; dz: number; t: Tam }[] = [];
  for (const p of PIDS)
    for (const [tam, dx, dz] of PR[p].fixas) {
      const t = TAM[tam as Tam];
      const g = stoneMesh(tam as Tam, false);
      g.add(placed(new THREE.BoxGeometry(t.w + 0.03, 0.035, t.d + 0.03), M.iron, 0, 0.0175, 0));
      g.position.set(dx, 0, dz);
      pan(p).g.add(g);
      fixedBoxes.push({ b: { min: V(0, 0, 0), max: V(0, 0, 0) }, p, dx, dz, t: tam as Tam });
    }
  const placeFixed = () => {
    for (const f of fixedBoxes) {
      const pp = pan(f.p);
      const t = TAM[f.t];
      f.b.min.set(pp.x() + f.dx - t.w / 2, pp.top(), MV.z + f.dz - t.d / 2);
      f.b.max.set(pp.x() + f.dx + t.w / 2, pp.top() + t.h, MV.z + f.dz + t.d / 2);
    }
  };
  placeFixed();

  // ══ A TRAVE (atrás do móbile: dois pilares de pedra e a viga de ferro), com os braços de onde pendem as cordas de CIMA ══
  const CI = SALA.cima;
  const TZ = MV.z + CI.trave_dz;
  const cordaXZ = (p: PID) => [level0X[p] + PR[p].cima![1], MV.z + PR[p].cima![2]] as const;
  {
    const xs = PIDS.map((p) => cordaXZ(p)[0]);
    const tx0 = Math.min(...xs) - 1.2;
    const tx1 = Math.max(...xs) + 0.6;
    // (a arte, §141.1) a trave é do PRÉDIO, não do móbile: pilares de pedra lavrada que ficam no chão (o plinto, o fuste, o cepo com a sapata de
    // ferro), a viga em I das outras salas (as abas claras, a alma escura) e, em cada braço, a corda que sobe da pedra, dá a volta na ponta e
    // corre por cima do braço até a viga, onde está amarrada (ver as cordas). As caixas são as de antes
    for (const x of [tx0, tx1]) {
      B.stone(0.34, CI.trave - 0.1, 0.34, M.drum, x, (CI.trave - 0.1) / 2, TZ);
      B.stone(0.46, 0.14, 0.46, M.dressed, x, 0.07, TZ);
      B.stone(0.4, 0.07, 0.4, M.dressed, x, 0.175, TZ);
      B.stone(0.44, 0.1, 0.42, M.dressed, x, CI.trave - 0.05, TZ); // (o cepo)
      B.add(placed(new THREE.BoxGeometry(0.3, 0.015, 0.22), M.iron, x, CI.trave - 0.0075, TZ)); // (a sapata da viga)
      for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.035, 0.035, 0.035), M.iron, x + s * 0.11, CI.trave + 0.03, TZ + 0.09));
      kit.solid(new THREE.Box3(V(x - 0.23, 0, TZ - 0.23), V(x + 0.23, CI.trave + 0.15, TZ + 0.23)));
      kit.contact(x, TZ, 0.8, 0.8);
    }
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.028, 0.16), M.iron, (tx0 + tx1) / 2, CI.trave + 0.136, TZ));
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.028, 0.16), M.iron, (tx0 + tx1) / 2, CI.trave + 0.014, TZ));
    B.add(placed(new THREE.BoxGeometry(tx1 - tx0 + 0.3, 0.1, 0.04), M.ironDark, (tx0 + tx1) / 2, CI.trave + 0.075, TZ));
    for (let x = tx0 + 0.45; x < tx1 - 0.2; x += 0.55) B.add(placed(new THREE.BoxGeometry(0.025, 0.025, 0.05), M.iron, x, CI.trave + 0.075, TZ + 0.02)); // (os rebites da alma)
    boxes.push({ min: V(tx0 - 0.15, CI.trave, TZ - 0.08), max: V(tx1 + 0.15, CI.trave + 0.15, TZ + 0.08) });
    // os braços: da trave até em cima de cada pedra (entram por entre as correntes de trás do prato). Cada um é uma mísula de ferro rebitada na
    // alma da viga, com a mão-francesa embaixo (fica atrás das correntes do prato) e, na ponta, o olhal onde a corda está atada
    for (const p of PIDS) {
      const [x, z] = cordaXZ(p);
      const L = z - TZ + 0.06;
      B.add(placed(new THREE.BoxGeometry(0.055, 0.06, L), M.ironDark, x, CI.trave + 0.03, (z + TZ) / 2));
      B.add(placed(new THREE.BoxGeometry(0.065, 0.014, L), M.iron, x, CI.trave + 0.067, (z + TZ) / 2)); // (a borda clara por cima)
      B.add(placed(new THREE.BoxGeometry(0.16, 0.13, 0.012), M.iron, x, CI.trave + 0.075, TZ + 0.086)); // (a chapa rebitada na viga)
      for (const [u, v] of [[-0.055, 0.035], [0.055, 0.035], [-0.055, -0.035], [0.055, -0.035]]) B.add(placed(new THREE.BoxGeometry(0.022, 0.022, 0.02), M.iron, x + u, CI.trave + 0.075 + v, TZ + 0.096));
      {
        // a mão-francesa: da alma, embaixo da viga, até o meio do braço (atrás das correntes de trás do prato)
        const a = V(x, CI.trave - 0.26, TZ + 0.05);
        const b = V(x, CI.trave + 0.005, TZ + 0.36);
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, a.distanceTo(b)), M.ironDark);
        br.position.copy(a).add(b).multiplyScalar(0.5);
        br.lookAt(b);
        B.add(br);
        B.add(placed(new THREE.BoxGeometry(0.06, 0.28, 0.02), M.ironDark, x, CI.trave - 0.13, TZ + 0.09)); // (o pé dela, na alma)
        boxes.push({ min: V(x - 0.03, CI.trave - 0.28, TZ + 0.04), max: V(x + 0.03, CI.trave, TZ + 0.38) });
      }
      B.add(placed(new THREE.BoxGeometry(0.1, 0.03, 0.1), M.ironDark, x, CI.trave - 0.015, z));
      B.add(placed(new THREE.TorusGeometry(0.03, 0.01, 4, 8), M.iron, x, CI.trave - 0.04, z)); // (o olhal)
      boxes.push({ min: V(x - 0.04, CI.trave - 0.08, z - 0.02), max: V(x + 0.04, CI.trave - 0.03, z + 0.02) });
      boxes.push({ min: V(x - 0.04, CI.trave - 0.03, TZ), max: V(x + 0.04, CI.trave + 0.05, z + 0.05) });
    }
  }

  // ══ AS PEDRAS NAS CORDAS: as de CIMA (pendem da trave, caem no prato) e a de BAIXO do R (pende do fundo do prato, cai no chão) ══
  const ropeGeo = new THREE.BoxGeometry(0.04, 1, 0.04);
  const cordas: Corda[] = [];
  const mkCorda = (p: PID, kind: 'cima' | 'baixo', tam: Tam, dx: number, dz: number, len: number): Corda => {
    const g = stoneMesh(tam, true);
    kit.group.add(g);
    const ropeMat = ropeMat0().clone();
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true; // (fina)
    kit.group.add(rope);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frame(0), fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(0.16, 0.24, 1);
    flame.visible = false;
    kit.group.add(flame);
    const c: Corda = { id: `${p}:${kind}`, pan: p, kind, tam, dx, dz, len, g, rope, ropeMat, flame, state: 'hang', t: 0, vy: 0, x: 0, y: 0, z: 0, box: { min: V(0, 0, 0), max: V(0, 0, 0) } };
    cordas.push(c);
    return c;
  };
  // (a arte, §141.1) várias peças numa malha só (o material é o de quem elas são: a corda, o ferro do prato)
  const merged = (parts: THREE.Mesh[], mat: THREE.Material) => {
    const geos = parts.map((m) => {
      m.updateMatrix();
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      m.geometry.dispose();
      return g;
    });
    const out = new THREE.Mesh(mergeGeometries(geos)!, mat);
    geos.forEach((g) => g.dispose());
    return out;
  };
  const seg = (a: THREE.Vector3, b: THREE.Vector3, w: number, h: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, a.distanceTo(b)));
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    return m;
  };
  for (const p of PIDS) {
    const ci = PR[p].cima;
    if (ci) {
      const c = mkCorda(p, 'cima', ci[0] as Tam, ci[1], ci[2], 0);
      // (a arte, §141.1) a corda de CIMA está atada na TRAVE: da ponta do braço (o nó em volta dela) ela corre por cima do braço até a viga, dá a
      // volta na aba de cima e o rabo pende na frente. É o que diz que a pedra ainda é da trave (não pesa no prato). Tudo no material da corda: a
      // mira clareia a corda inteira, até o nó na viga, e o fogo a escurece inteira
      const x = level0X[p] + ci[1];
      const z = MV.z + ci[2];
      const yA = CI.trave + 0.085;
      const xb = x + 0.13;
      const parts = [
        placed(new THREE.BoxGeometry(0.075, 0.1, 0.065), ropeMat0(), x, CI.trave + 0.03, z), // o nó na ponta do braço
        seg(V(x, yA, z), V(x, yA, TZ + 0.3), 0.03, 0.022), // por cima do braço
        seg(V(x, yA, TZ + 0.3), V(xb, CI.trave + 0.158, TZ + 0.06), 0.03, 0.022), // até a aba de cima da viga
        placed(new THREE.BoxGeometry(0.05, 0.2, 0.2), ropeMat0(), xb, CI.trave + 0.075, TZ), // as voltas em torno da viga
        placed(new THREE.BoxGeometry(0.06, 0.05, 0.06), ropeMat0(), xb, CI.trave - 0.01, TZ + 0.1), // o nó
        seg(V(xb + 0.01, CI.trave - 0.03, TZ + 0.11), V(xb + 0.04, CI.trave - 0.34, TZ + 0.12), 0.024, 0.024), // o rabo
      ];
      const run = merged(parts, c.ropeMat);
      run.castShadow = true;
      run.userData.noCollide = true; // (a corda, fina, por cima do braço e da viga, que têm caixa)
      kit.group.add(run);
    }
    const bx = PR[p].baixo;
    if (bx) {
      mkCorda(p, 'baixo', bx[0] as Tam, 0, bx[2], bx[1]);
      // o BRAÇO de ferro na borda da frente do prato (anda com ele): a corda pende da ponta, na frente do avental, entre MAIS e MENOS.
      // (a arte, §141.1) Ele é PEÇA DO PRATO: a braçadeira do mesmo ferro claro da borda abraça a borda da frente (rebitada), o braço tem a borda
      // clara por cima como as vigas do móbile, a alma embaixo o firma, e na ponta o olhal. É o que diz que a pedra já pesa no prato
      const PDh = MV.pan.d / 2;
      const z0 = PDh + 0.04;
      const L = bx[2] - z0 + 0.03;
      const iron = [
        placed(new THREE.BoxGeometry(0.15, 0.012, 0.1), M.iron, 0, 0.056, PDh - 0.03), // a braçadeira: por cima da borda
        placed(new THREE.BoxGeometry(0.15, 0.135, 0.014), M.iron, 0, -0.005, PDh + 0.038), // e na frente dela
        placed(new THREE.BoxGeometry(0.065, 0.013, L), M.iron, 0, 0.012, z0 + L / 2), // a borda clara do braço
      ];
      const dark = [
        placed(new THREE.BoxGeometry(0.055, 0.055, L), M.ironDark, 0, -0.022, z0 + L / 2), // o braço
        placed(new THREE.BoxGeometry(0.014, 0.045, L * 0.7), M.ironDark, 0, -0.07, z0 + L * 0.35), // a alma
        placed(new THREE.BoxGeometry(0.022, 0.022, 0.02), M.ironDark, -0.05, 0.03, PDh + 0.048), // os rebites
        placed(new THREE.BoxGeometry(0.022, 0.022, 0.02), M.ironDark, 0.05, 0.03, PDh + 0.048),
      ];
      const ring = placed(new THREE.TorusGeometry(0.04, 0.013, 4, 8), M.iron, 0, -0.06, bx[2]);
      for (const m of [merged(iron, M.iron), merged(dark, M.ironDark), ring]) {
        m.castShadow = true;
        m.userData.noCollide = true; // (na borda do prato; o dado bate na caixa da bandeja e na pedra)
        pan(p).g.add(m);
      }
    }
  }
  // onde cada uma está agora (o pé da pedra) e o alto da corda
  const hangY = (c: Corda) => (c.kind === 'cima' ? MV.panY + CI.folga : pan(c.pan).top() - 0.06 - c.len - 0.09 - TAM[c.tam].h);
  const ropeTop = (c: Corda) => (c.kind === 'cima' ? CI.trave - 0.03 : pan(c.pan).top() - 0.06);
  const eyeY = (c: Corda) => c.y + TAM[c.tam].h + 0.09;
  const setCorda = (c: Corda) => {
    const pp = pan(c.pan);
    const t = TAM[c.tam];
    if (c.kind === 'baixo' && c.state !== 'fall' && c.state !== 'down') c.x = pp.x() + c.dx;
    else if (c.kind === 'cima' && c.state === 'down') c.x = pp.x() + c.dx;
    else if (c.kind === 'cima' && c.state !== 'fall') c.x = level0X[c.pan] + c.dx;
    c.z = MV.z + c.dz;
    if (c.state === 'hang' || c.state === 'burn') c.y = hangY(c);
    else if (c.state === 'down') c.y = c.kind === 'cima' ? pp.top() : 0;
    c.g.position.set(c.x, c.y, c.z);
    const top = ropeTop(c);
    const len = c.state === 'hang' || c.state === 'burn' ? top - eyeY(c) : (top - (hangY(c) + t.h + 0.09)) * 0.4;
    c.rope.visible = len > 0.01;
    c.rope.scale.y = Math.max(0.01, len);
    c.rope.position.set(c.x, top - len / 2, c.z);
    c.box.min.set(c.x - t.w / 2, c.y, c.z - t.d / 2);
    c.box.max.set(c.x + t.w / 2, c.y + t.h, c.z + t.d / 2);
  };
  const resetCorda = (c: Corda) => {
    c.state = 'hang';
    c.t = 0;
    c.vy = 0;
    c.flame.visible = false;
    c.ropeMat.color.setHex(0x8a7550);
    setCorda(c);
  };
  cordas.forEach(resetCorda);
  // A ZONA DO FOGO (a regra da s8, DESIGN.md §133.2): a corda queima quando o dado de Fogo encosta nela OU na pedra e no ferro que ela segura
  const QZ = SALA.queima;
  const ropeHit = (c: Corda, x: number, y: number, z: number, r: number) => {
    if (c.state !== 'hang') return false;
    const t = TAM[c.tam];
    const m = QZ.folga + r * 0.5;
    if (Math.abs(x - c.x) < t.w / 2 + m && Math.abs(z - c.z) < t.d / 2 + m && y > c.y - m && y < c.y + t.h + 0.12 + m) return true;
    return y > eyeY(c) && y < ropeTop(c) + 0.05 && Math.hypot(x - c.x, z - c.z) < QZ.hit + r * 0.3;
  };
  // o alvo da mira de uma corda: o PÉ dela, logo acima do olhal (a regra da C8 e da s13); a de BAIXO, a frente da pedra (ela pende baixo, na frente
  // do avental: o arco baixo do motor chega nela sem bater no prato)
  const ropeAim = (c: Corda) => (c.kind === 'baixo' ? V(c.x, c.y + TAM[c.tam].h / 2, c.z + TAM[c.tam].d / 2 + 0.05) : V(c.x, eyeY(c) + 0.06, c.z));

  // ══ O FUNIL do R (num pedestal à direita do prato; a calha desce para dentro dele, entre as correntes da direita) e o da demonstração ══
  const FU = SALA.funil;
  const TP = TAM.P;
  // `facing`: 'z' = a grade de frente para +z, a boca à esquerda (-x); 'zr' = de frente para +z, a boca à DIREITA; 'x' = de frente para +x
  const mkFunil = (o: { cx: number; cz: number; y: number; n: number; boca: THREE.Vector3; bico: THREE.Vector3; slot: (k: number) => THREE.Vector3; facing: 'z' | 'zr' | 'x' }): Funil => {
    // a caixa de ferro aberta na frente (os pequenos à vista), três lado a lado
    const W = o.n * (TP.w + 0.03) + 0.08;
    const D = TP.d + 0.12;
    const H = TP.h + 0.12;
    const along = o.facing === 'z' ? V(1, 0, 0) : o.facing === 'zr' ? V(-1, 0, 0) : V(0, 0, 1); // (o 1º pequeno é o de perto da boca)
    const out = o.facing === 'x' ? V(1, 0, 0) : V(0, 0, 1);
    const at = (u: number, y: number, v: number) => V(o.cx + along.x * u + out.x * v, y, o.cz + along.z * u + out.z * v);
    const bx = (u: number, y: number, v: number, wu: number, h: number, wv: number, mat: THREE.Material) => {
      const c = at(u, y, v);
      const w = Math.abs(along.x) > 0.5 ? wu : wv;
      const d = Math.abs(along.x) > 0.5 ? wv : wu;
      B.add(placed(new THREE.BoxGeometry(w, h, d), mat, c.x, c.y, c.z));
    };
    bx(0, o.y - 0.02, 0, W, 0.04, D, M.ironDark); // o fundo
    bx(0, o.y + H / 2, -D / 2 + 0.015, W, H, 0.03, M.ironDark); // o fundo de trás
    // os lados; (a arte, §141.1) no da boca, embaixo, a COMPORTA: uma chapa pendurada numa dobradiça que a Casa abre para cada pequeno que sai
    const G = TP.h + 0.04;
    bx(W / 2, o.y + H / 2, 0, 0.03, H, D, M.iron);
    bx(-W / 2, o.y + G + (H - G) / 2, 0, 0.03, H - G, D, M.iron);
    for (const s of [-1, 1]) bx(-W / 2, o.y + G / 2, (s * (D - 0.02)) / 2, 0.03, G, 0.02, M.iron);
    const gate = new THREE.Group();
    gate.position.copy(at(-W / 2 - 0.022, o.y + G, 0));
    {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(along.x) > 0.5 ? 0.016 : D - 0.05, G - 0.01, Math.abs(along.x) > 0.5 ? D - 0.05 : 0.016), M.ironDark);
      flap.position.set(0, -G / 2 + 0.005, 0);
      flap.castShadow = true;
      flap.userData.noCollide = true; // (a chapa da comporta, dentro da caixa do funil)
      gate.add(flap);
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, D - 0.02, 6), M.iron);
      hinge.quaternion.setFromUnitVectors(V(0, 1, 0), out);
      hinge.userData.noCollide = true; // (o pino da dobradiça)
      gate.add(hinge);
    }
    kit.group.add(gate);
    // o sentido em que a chapa abre: a borda de baixo vai para fora (para o lado da boca)
    const gateSign = new THREE.Vector3().crossVectors(out, V(0, -1, 0)).dot(along) < 0 ? 1 : -1;
    // as cantoneiras nas quinas e os rebites da frente (o ferro aferido, como as balanças)
    for (const s of [-1, 1]) for (const t of [-1, 1]) bx((s * W) / 2, o.y + H / 2 + 0.01, (t * D) / 2, 0.045, H + 0.06, 0.045, M.ironDark);
    for (let k = 0; k <= o.n; k++) bx(-W / 2 + 0.04 + k * (TP.w + 0.03) - 0.015, o.y + H + 0.02, D / 2 + 0.012, 0.02, 0.02, 0.012, M.ironDark);
    bx(0, o.y + H, D / 2, W, 0.03, 0.03, M.iron); // a barra de cima da frente
    bx(0, o.y + 0.03, D / 2, W, 0.03, 0.03, M.iron);
    for (let k = 1; k < o.n; k++) bx(-W / 2 + 0.04 + k * (TP.w + 0.03) - 0.015, o.y + H / 2, D / 2, 0.02, H, 0.02, M.ironDark); // (as barras da grade da frente)
    {
      const c0 = at(0, o.y + H / 2, 0);
      const lo = at(-W / 2, o.y - 0.04, -D / 2);
      const hi = at(W / 2, o.y + H + 0.02, D / 2);
      boxes.push({ min: V(Math.min(lo.x, hi.x), lo.y, Math.min(lo.z, hi.z)), max: V(Math.max(lo.x, hi.x), hi.y, Math.max(lo.z, hi.z)) });
      void c0;
    }
    // a calha: da boca do funil até a ponta (uma tábua de ferro inclinada com as abas)
    {
      const a = o.boca;
      const b = o.bico;
      const d = b.clone().sub(a);
      const L = d.length();
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, L), M.iron);
      m.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, -TP.h / 2 - 0.03, 0));
      m.lookAt(V(b.x, b.y - TP.h / 2 - 0.03, b.z));
      B.add(m);
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, L), M.ironDark);
        w.position.copy(m.position);
        w.quaternion.copy(m.quaternion);
        w.translateX(s * 0.12);
        w.translateY(0.04);
        B.add(w);
      }
      boxes.push({ min: V(Math.min(a.x, b.x) - 0.12, Math.min(a.y, b.y) - TP.h / 2 - 0.06, Math.min(a.z, b.z) - 0.12), max: V(Math.max(a.x, b.x) + 0.12, Math.max(a.y, b.y) - TP.h / 2 + 0.06, Math.max(a.z, b.z) + 0.12) });
    }
    const pedras: Funil['pedras'] = [];
    for (let i = 0; i < o.n; i++) {
      const g = stoneMesh('P', false);
      kit.group.add(g);
      const slot = at(-W / 2 + 0.04 + (TP.w + 0.03) * (i + 0.5), o.y, 0.02);
      g.position.copy(slot);
      pedras.push({ g, slot, state: 'funil', t: 0, vy: 0, k: -1, box: { min: V(0, -50, 0), max: V(0, -50, 0) } });
    }
    return { pedras, fila: 0, wait: 0, caidos: 0, tw: 0, slot: o.slot, bico: o.bico, boca: o.boca, gate, gateAxis: out.clone(), gateSign, gk: 0 };
  };
  const RF = PR.R.funil!;
  const fR = (() => {
    const rx = level0X.R;
    const cx = rx + FU.dx;
    const cz = MV.z + FU.dz;
    // o pedestal de pedra do funil
    B.stone(0.5, FU.y - 0.04, 0.5, M.dressed, cx, (FU.y - 0.04) / 2, cz);
    B.stone(0.62, 0.12, 0.62, M.dressed, cx, 0.06, cz);
    kit.solid(new THREE.Box3(V(cx - 0.31, 0, cz - 0.31), V(cx + 0.31, FU.y - 0.04, cz + 0.31)));
    const W = RF[0] * (TP.w + 0.03) + 0.08;
    // (a arte, §141.1) a mesa de pedra lavrada em que o funil assenta (ele é mais largo que o pedestal), com a mísula embaixo e o colar no pé
    B.stone(W + 0.1, 0.06, 0.46, M.dressed, cx, FU.y - 0.07, cz);
    B.stone(0.58, 0.1, 0.56, M.dressed, cx, FU.y - 0.15, cz);
    B.stone(0.56, 0.08, 0.56, M.dressed, cx, 0.16, cz);
    boxes.push({ min: V(cx - W / 2 - 0.05, FU.y - 0.2, cz - 0.28), max: V(cx + W / 2 + 0.05, FU.y - 0.04, cz + 0.28) });
    kit.contact(cx, cz, 0.9, 0.9);
    return mkFunil({ cx, cz, y: FU.y, n: RF[0], facing: 'z', boca: V(cx - W / 2 - 0.06, FU.y + TP.h / 2, cz + RF[2] - FU.dz), bico: V(rx + FU.bico[0], FU.bico[1], MV.z + RF[2]), slot: (k) => V(pan('R').x() + RF[1], pan('R').top() + k * TP.h, MV.z + RF[2]) });
  })();
  // O FUNIL PENDURADO NO Q: um poste de ferro rente à borda da direita do Q (preso nela por um braço, como o da pedra de baixo do R: peça do
  // prato) segura o funil no vão entre o Q e o R, logo na frente da laje da trave; a calha verte no R, numa pilha de duas camadas na borda da
  // esquerda dele. Os cinco pequenos pesam no Q enquanto estão no funil (panLoad)
  const PQ = PR.Q.pende!;
  const FQ = SALA.funilQ;
  const fQ = (() => {
    const qx = level0X.Q;
    const W = PQ[0] * (TP.w + 0.03) + 0.08;
    const cx = qx + PQ[1];
    const cz = MV.z + PQ[2];
    const y = MV.panY + PQ[3];
    // o poste, o braço até a borda do prato e a mão-francesa embaixo do funil.
    // (a arte, §176.1) Tudo PEÇA DO PRATO, no ferro e no desenho do braço da pedra de baixo: a braçadeira clara abraça a borda da direita do Q
    // (por cima e pela face de fora, com os dois rebites), o braço curto escuro com a borda clara por cima leva ao poste, que o atravessa (o colar
    // em cima, a porca embaixo); no alto, o colar e a mesa com a aba clara na frente; a mão-francesa com as chapas rebitadas nas duas pontas.
    // Nada sai para trás nem para cima: o vão até a laje (14 cm) e até o pé dela (11 cm) ficam limpos, contra o escuro do fundo
    const px = qx + FQ.poste[0];
    const pz = MV.z + FQ.poste[1];
    const PW2 = MV.pan.w / 2;
    const PY = MV.panY;
    const rx0 = qx + PW2; // (a face de fora da borda da direita do Q)
    const AL = px + 0.03 - (rx0 + 0.014); // (o braço: da chapa da braçadeira até o outro lado do poste)
    B.add(placed(new THREE.BoxGeometry(0.06, y - 0.08 - (PY - 0.09), 0.06), M.ironDark, px, (PY - 0.09 + y - 0.08) / 2, pz)); // o poste
    B.add(placed(new THREE.BoxGeometry(0.1, 0.012, 0.15), M.iron, rx0 - 0.03, PY + 0.056, pz)); // a braçadeira: por cima da borda
    B.add(placed(new THREE.BoxGeometry(0.014, 0.135, 0.15), M.iron, rx0 + 0.007, PY - 0.005, pz)); // e na face de fora dela
    for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.02, 0.022, 0.022), M.ironDark, rx0 + 0.019, PY + 0.03, pz + s * 0.05)); // (os rebites)
    B.add(placed(new THREE.BoxGeometry(AL, 0.055, 0.055), M.ironDark, rx0 + 0.014 + AL / 2, PY - 0.022, pz)); // o braço
    B.add(placed(new THREE.BoxGeometry(AL, 0.013, 0.065), M.iron, rx0 + 0.014 + AL / 2, PY + 0.012, pz)); // (a borda clara dele)
    B.add(placed(new THREE.BoxGeometry(0.08, 0.025, 0.08), M.iron, px, PY + 0.031, pz)); // (o colar em cima do braço)
    B.add(placed(new THREE.BoxGeometry(0.075, 0.03, 0.075), M.iron, px, PY - 0.095, pz)); // (a porca embaixo)
    B.add(placed(new THREE.BoxGeometry(0.08, 0.025, 0.08), M.iron, px, y - 0.0925, pz)); // (o colar do alto, embaixo da mesa)
    B.add(placed(new THREE.BoxGeometry(W + 0.04, 0.04, 0.12), M.ironDark, cx, y - 0.06, cz)); // (a mesa de ferro do funil)
    B.add(placed(new THREE.BoxGeometry(W + 0.04, 0.014, 0.012), M.iron, cx, y - 0.047, cz + 0.066)); // (a aba clara na frente dela)
    {
      const a = V(px, PY + 0.2, pz);
      const b = V(cx + W * 0.3, y - 0.07, cz);
      const br = seg(a, b, 0.04, 0.04);
      br.material = M.ironDark;
      B.add(br);
      // as chapas da mão-francesa: no poste (na face da direita) e embaixo da mesa, cada uma com o rebite
      B.add(placed(new THREE.BoxGeometry(0.012, 0.1, 0.07), M.iron, px + 0.036, a.y + 0.02, pz));
      B.add(placed(new THREE.BoxGeometry(0.016, 0.02, 0.014), M.ironDark, px + 0.044, a.y + 0.045, pz + 0.027));
      B.add(placed(new THREE.BoxGeometry(0.1, 0.012, 0.07), M.iron, b.x - 0.02, y - 0.086, cz));
      B.add(placed(new THREE.BoxGeometry(0.02, 0.016, 0.014), M.ironDark, b.x - 0.05, y - 0.094, cz + 0.027));
    }
    boxes.push({ min: V(px - 0.04, MV.panY - 0.03, pz - 0.04), max: V(px + 0.04, y - 0.04, pz + 0.04) });
    boxes.push({ min: V(rx0, PY - 0.11, pz - 0.08), max: V(px + 0.045, PY + 0.07, pz + 0.08) }); // (a braçadeira, o braço e a porca)
    boxes.push({ min: V(px - 0.04, MV.panY + 0.15, cz - 0.08), max: V(cx + W / 2, y - 0.04, cz + 0.08) }); // (a mão-francesa e a mesa embaixo do funil)
    // (o jogador não passa por baixo do funil nem do poste: eles ficam a 1,4 m do chão)
    rects.push([Math.min(px, cx - W / 2) - 0.06, cz - (TP.d + 0.12) / 2 - 0.05, cx + W / 2 + 0.12, cz + (TP.d + 0.12) / 2 + 0.05]);
    return mkFunil({
      cx,
      cz,
      y,
      n: PQ[0],
      facing: 'zr',
      boca: V(cx + W / 2 + 0.06, y + TP.h / 2, cz),
      bico: V(level0X.R + FQ.pilha[0], MV.panY + FQ.bico, MV.z + FQ.pilha[1]),
      slot: (k) => {
        const [dz, dy] = FQ.slots[Math.min(k, FQ.slots.length - 1)];
        return V(pan('R').x() + FQ.pilha[0], pan('R').top() + dy, MV.z + FQ.pilha[1] + dz);
      },
    });
  })();

  // ══ AS ORDENS: a estela do móbile e a demonstração. «COLOCAR ▢ PEQUENO CONFIRMADO» ══
  const lex = WORDS;
  const insW = (ws: string[], size: number) => {
    const pxm = size / 96;
    return ws.length * 124 * pxm + (ws.length - 1) * size * 0.55;
  };
  const makeOrdem = (o: { at: (s: number, y: number) => THREE.Vector3; nx: number; nz: number; y: number; size: number; casa: number; vao: number; partes: string[][]; soq: { dx: number; y: number } | null; funil: Funil; key: string; seed: number; velho?: string }): Ordem => {
    const ws = o.partes.map((p) => insW(p, o.size));
    const total = ws.reduce((a, b) => a + b, 0) + (o.partes.length - 1) * (o.casa + 2 * o.vao);
    let s = -total / 2;
    const ins: Inscription[] = [];
    let casa: Casa | null = null;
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
        casa = { mesh, mat, c: cc.clone().addScaledVector(n, 0.021), n: n.clone(), H, glow: 0, soot: 0, esperado: null, velho: o.velho, puff: makePuff(kit.group, cc.clone().addScaledVector(n, 0.02), n, H) };
        s += o.casa + o.vao;
      }
    });
    const partes = ins.map((p, i) => makeBurnLine(kit, p, { size: o.size, hold: () => ctx.dark() > 0.3, seed: o.seed + 31 + i, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) }));
    const socket = o.soq ? o.at(-total / 2 + o.soq.dx, o.soq.y).addScaledVector(n, 0.2) : null;
    const c0 = o.at(0, o.y);
    const zona: Zona = { c0, right: V(o.nz, 0, -o.nx), n, u0: o.soq ? -total / 2 + o.soq.dx - 0.3 : -total / 2 - 0.1, u1: total / 2 + 0.1, y0: o.soq ? Math.min(o.soq.y - 0.2, o.y - o.casa / 2 - 0.1) : o.y - o.casa / 2 - 0.1, y1: o.y + o.casa / 2 + 0.1 };
    return { zona, partes, casa: casa!, socket, fase: 'apagada', step: 0, wait: 0, aceita: false, funil: o.funil, key: o.key };
  };
  // a cuba do soquete numa prateleira, à esquerda do começo da frase (a brasa: um carvão que respira, o convite ao Fogo)
  const embers: THREE.Mesh[] = [];
  const soquete = (sq: THREE.Vector3, n: THREE.Vector3, wallFace: number) => {
    const right = V(n.z, 0, -n.x);
    const at = (u: number, y: number, v: number) => V(sq.x + right.x * u + n.x * v, y, sq.z + right.z * u + n.z * v);
    const bx = (u: number, y: number, v: number, wu: number, h: number, wv: number, mat: THREE.Material, stone = false) => {
      const c = at(u, y, v);
      const w = Math.abs(right.x) > 0.5 ? wu : wv;
      const d = Math.abs(right.x) > 0.5 ? wv : wu;
      if (stone) B.stone(w, h, d, mat, c.x, c.y, c.z);
      else B.add(placed(new THREE.BoxGeometry(w, h, d), mat, c.x, c.y, c.z));
    };
    const v0 = wallFace; // (a distância da cuba até a parede, ao longo de n)
    bx(0, sq.y - 0.05, -v0 + 0.17, 0.5, 0.1, 0.34, M.dressed, true);
    bx(0, sq.y - 0.22, -v0 + 0.1, 0.14, 0.24, 0.2, M.dressed, true);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.08, 10, 1, true), M.iron);
    const cc = at(0, sq.y + 0.04, -v0 + 0.2);
    cup.position.copy(cc);
    B.add(cup);
    const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 7), new THREE.MeshBasicMaterial({ color: 0xa83a18 }));
    ember.position.copy(cc).add(V(0, -0.02, 0));
    ember.userData.noCollide = true; // (dentro da cuba)
    kit.group.add(ember);
    embers.push(ember);
    const lo = at(-0.25, sq.y - 0.34, -v0);
    const hi = at(0.25, sq.y + 0.08, -v0 + 0.37);
    kit.solid(new THREE.Box3(V(Math.min(lo.x, hi.x), lo.y, Math.min(lo.z, hi.z)), V(Math.max(lo.x, hi.x), hi.y, Math.max(lo.z, hi.z))));
  };
  const FR = SALA.frase;
  const ordem = (() => {
    const total = FR.partes.reduce((a, p) => a + insW(p, FR.size), 0) + (FR.partes.length - 1) * (FR.casa + 2 * FR.vao);
    const sx0 = FR.x - total / 2 + SALA.soquete.dx - 0.35;
    const sx1 = FR.x + total / 2 + 0.3;
    const D = 0.3;
    const SH = 2.5;
    // a estela: o pé, o corpo, a capa e a faixa lavrada onde a frase está
    B.stone(sx1 - sx0 + 0.24, 0.2, D + 0.3, M.dressed, (sx0 + sx1) / 2, 0.1, FR.z - D / 2);
    B.stone(sx1 - sx0, SH, D, M.wall, (sx0 + sx1) / 2, SH / 2, FR.z - D / 2);
    B.stone(sx1 - sx0 + 0.12, 0.12, D + 0.12, M.dressed, (sx0 + sx1) / 2, SH + 0.06, FR.z - D / 2);
    B.stone(total + 0.5, FR.casa + 0.3, 0.03, M.dressed, FR.x, FR.y, FR.z + 0.012);
    boxes.push({ min: V(sx0 - 0.12, 0, FR.z - D - 0.15), max: V(sx1 + 0.12, SH + 0.12, FR.z + 0.04) });
    boxes.push({ min: V(sx0 - 0.12, 0, FR.z - D - 0.15), max: V(sx1 + 0.12, 0.2, FR.z + 0.15) });
    rects.push([sx0 - 0.12, FR.z - D - 0.15, sx1 + 0.12, FR.z + 0.15]);
    const sq = V(FR.x - total / 2 + SALA.soquete.dx, SALA.soquete.y, FR.z);
    soquete(sq, V(0, 0, 1), 0);
    // (a arte, §141.1) a estela vira monumento (a da Lacuna): um pilarete de pedra lavrada em cada ponta, a cimalha em dois degraus e as duas
    // argolas por onde foi içada; e o LAMPIÃO dela num braço de ferro chumbado na capa, em cima da frase (1,75 m da frase, acima dela: a ordem
    // tem a luz dela, de frente, como na Lacuna)
    for (const x of [sx0 - 0.09, sx1 + 0.09]) {
      B.stone(0.2, SH + 0.12, D + 0.1, M.dressed, x, (SH + 0.12) / 2, FR.z - D / 2 + 0.02);
      B.stone(0.26, 0.24, D + 0.18, M.dressed, x, 0.12, FR.z - D / 2 + 0.02);
      boxes.push({ min: V(x - 0.13, 0, FR.z - D - 0.07), max: V(x + 0.13, SH + 0.12, FR.z + 0.11) });
      rects.push([x - 0.13, FR.z - D - 0.07, x + 0.13, FR.z + 0.11]);
    }
    B.stone(sx1 - sx0 + 0.5, 0.07, D + 0.24, M.dressed, (sx0 + sx1) / 2, SH + 0.155, FR.z - D / 2);
    boxes.push({ min: V(sx0 - 0.25, SH + 0.12, FR.z - D - 0.12), max: V(sx1 + 0.25, SH + 0.19, FR.z + 0.12) });
    for (const x of [sx0 + 0.45, sx1 - 0.45]) {
      B.add(placed(new THREE.TorusGeometry(0.07, 0.02, 5, 10), M.iron, x, SH + 0.25, FR.z - D / 2));
      B.add(placed(new THREE.BoxGeometry(0.12, 0.03, 0.08), M.ironDark, x, SH + 0.2, FR.z - D / 2));
    }
    {
      const py0 = SH + 0.19;
      const py1 = 3.95;
      const pz = FR.z - D / 2;
      const az = FR.z + 0.55;
      B.add(placed(new THREE.BoxGeometry(0.06, py1 - py0, 0.06), M.ironDark, FR.x, (py0 + py1) / 2, pz));
      B.add(placed(new THREE.BoxGeometry(0.14, 0.03, 0.14), M.iron, FR.x, py0 + 0.015, pz));
      B.add(placed(new THREE.BoxGeometry(0.05, 0.05, az - pz + 0.05), M.ironDark, FR.x, py1 - 0.05, (pz + az) / 2));
      B.add(placed(new THREE.BoxGeometry(0.06, 0.012, az - pz + 0.05), M.iron, FR.x, py1 - 0.019, (pz + az) / 2));
      const br = seg(V(FR.x, py1 - 0.5, pz + 0.02), V(FR.x, py1 - 0.06, pz + 0.42), 0.035, 0.035);
      br.material = M.ironDark;
      B.add(br);
      boxes.push({ min: V(FR.x - 0.04, py0, pz - 0.04), max: V(FR.x + 0.04, py1, az + 0.03) });
      lampiao(FR.x, py1 - 0.08, az, 3.62, 18, 7, true); // (a luz da estela; era um ponto de luz provisório)
    }
    return makeOrdem({ at: (s, y) => V(FR.x + s, y, FR.z + 0.03), nx: 0, nz: 1, y: FR.y, size: FR.size, casa: FR.casa, vao: FR.vao, partes: FR.partes, soq: { dx: SALA.soquete.dx, y: SALA.soquete.y }, funil: fR, key: 'movel-ordem', seed: 1451 });
  })();
  // A DEMONSTRAÇÃO (ao pé da escada, na parede da esquerda, virada para +x): a frase com o UM a giz velho, o soquete com brasa e, depois do fim
  // da frase, o funil pequeno na parede e o prato fixo embaixo dele
  const DM = SALA.demo;
  const demo = (() => {
    const total = DM.partes.reduce((a, p) => a + insW(p, DM.size), 0) + (DM.partes.length - 1) * (DM.casa + 2 * DM.vao);
    const D = 0.3;
    const xf = DM.x + D; // (a face da estela)
    // (o leitor olha para -x: a direita dele é -z; a frase começa em +z)
    const za = DM.z - total / 2 - 2.0;
    const zb = DM.z + total / 2 + 0.75;
    B.stone(D, 2.4, zb - za, M.wall, DM.x + D / 2, 1.2, (za + zb) / 2);
    B.stone(D + 0.12, 0.12, zb - za + 0.12, M.dressed, DM.x + D / 2, 2.46, (za + zb) / 2);
    // (a arte, §141.1) a mesma família da estela: o 2º degrau da cimalha, o pé lavrado e o lampião no braço de ferro em cima da frase (1,6 m
    // dela, acima): quem desce a escada vê, antes de tudo, uma ordem com a luz dela
    B.stone(D + 0.2, 0.07, zb - za + 0.2, M.dressed, DM.x + D / 2, 2.555, (za + zb) / 2);
    B.stone(D + 0.08, 0.18, zb - za + 0.08, M.dressed, DM.x + D / 2, 0.09, (za + zb) / 2);
    boxes.push({ min: V(DM.x, 2.52, za - 0.1), max: V(xf + 0.1, 2.59, zb + 0.1) }, { min: V(DM.x, 0, za - 0.04), max: V(xf + 0.04, 0.18, zb + 0.04) });
    {
      const py0 = 2.59;
      const py1 = 3.85;
      const px = DM.x + D / 2;
      const ax = xf + 0.52;
      B.add(placed(new THREE.BoxGeometry(0.06, py1 - py0, 0.06), M.ironDark, px, (py0 + py1) / 2, DM.z));
      B.add(placed(new THREE.BoxGeometry(0.14, 0.03, 0.14), M.iron, px, py0 + 0.015, DM.z));
      B.add(placed(new THREE.BoxGeometry(ax - px + 0.05, 0.05, 0.05), M.ironDark, (px + ax) / 2, py1 - 0.05, DM.z));
      B.add(placed(new THREE.BoxGeometry(ax - px + 0.05, 0.012, 0.06), M.iron, (px + ax) / 2, py1 - 0.019, DM.z));
      const br = seg(V(px + 0.02, py1 - 0.5, DM.z), V(px + 0.42, py1 - 0.06, DM.z), 0.035, 0.035);
      br.material = M.ironDark;
      B.add(br);
      boxes.push({ min: V(px - 0.04, py0, DM.z - 0.04), max: V(ax + 0.03, py1, DM.z + 0.04) });
      lampiao(ax, py1 - 0.08, DM.z, 3.55, 10, 5, false);
    }
    B.stone(0.03, DM.casa + 0.26, total + 0.4, M.dressed, xf + 0.012, DM.y, DM.z);
    boxes.push({ min: V(DM.x, 0, za - 0.06), max: V(xf + 0.06, 2.52, zb + 0.06) });
    rects.push([DM.x, za, xf + 0.03, zb]);
    const at = (s: number, y: number) => V(xf + 0.03, y, DM.z - s);
    const sq = at(-total / 2 - 0.35, 1.15);
    soquete(V(xf, 1.15, sq.z), V(1, 0, 0), 0);
    // o prato fixo (um pedestal com a bandeja de ferro) e o funil na parede, em cima dele
    const PE = DM.prato;
    B.stone(0.5, PE.h, 0.5, M.dressed, PE.x, PE.h / 2, PE.z);
    B.add(placed(new THREE.BoxGeometry(0.62, 0.05, 0.62), M.ironDark, PE.x, PE.h + 0.025, PE.z));
    for (const [w, d, dx, dz] of [[0.62, 0.03, 0, 0.3], [0.62, 0.03, 0, -0.3], [0.03, 0.62, 0.3, 0], [0.03, 0.62, -0.3, 0]] as const) B.add(placed(new THREE.BoxGeometry(w, 0.05, d), M.iron, PE.x + dx, PE.h + 0.075, PE.z + dz));
    kit.solid(new THREE.Box3(V(PE.x - 0.31, 0, PE.z - 0.31), V(PE.x + 0.31, PE.h + 0.05, PE.z + 0.31)));
    const fy = 2.05;
    const fx = xf + 0.2;
    // o braço de ferro que segura o funil na parede
    B.add(placed(new THREE.BoxGeometry(0.22, 0.05, 0.05), M.ironDark, xf + 0.11, fy - 0.08, PE.z));
    const W = DM.n * (TP.w + 0.03) + 0.08;
    const f = mkFunil({ cx: fx, cz: PE.z + W / 2 + 0.25, y: fy, n: DM.n, facing: 'x', boca: V(fx, fy + TP.h / 2, PE.z + 0.28), bico: V(PE.x, fy - 0.22, PE.z + 0.02), slot: (k) => V(PE.x, PE.h + 0.05 + k * TP.h, PE.z) });
    const o = makeOrdem({ at, nx: 1, nz: 0, y: DM.y, size: DM.size, casa: DM.casa, vao: DM.vao, partes: DM.partes, soq: { dx: -0.35, y: 1.15 }, funil: f, key: 'movel-demo', seed: 1481, velho: DM.velho });
    // o UM que alguém já escreveu na casa (giz velho, mais frio e falhado que o do jogador; ele pode escrever por cima)
    const c = o.casa;
    kit.inscribe({ words: [DM.velho], x: c.c.x + 0.004, y: c.c.y, z: c.c.z, nx: 1, nz: 0, size: DM.casa * 0.62, age: 0.3, seed: 1497, chalk: true });
    return o;
  })();
  // A LAJE DA TRAVE: a ordem do funil pendurado, numa laje de pedra presa na frente da trave (do prédio: não pesa), entre os braços das cordas de
  // cima do Q e do R, logo atrás e acima do funil. Sem soquete: acende-se mirando nela (a regra do capítulo 1)
  const FQF = SALA.fraseQ;
  const ordemQ = (() => {
    const [LW, LH, LZ] = FQF.laje;
    const top = CI.trave + 0.15;
    const zf = TZ + LZ;
    B.stone(LW, LH, LZ - 0.08, M.dressed, FQF.x, top - LH / 2, TZ + 0.08 + (LZ - 0.08) / 2);
    // (a arte, §176.1) as duas CINTAS de ferro nas pontas da laje, fora da frase: cada uma é um estribo do prédio que pega por cima da aba da
    // trave (o gancho desce por trás dela), corre pelo lado da laje com a cantoneira estreita na frente e a segura pelo pé (a sapata curta
    // embaixo, que não chega em cima do funil: o vão de 11 cm fica limpo de ponta a ponta do funil)
    for (const s of [-1, 1]) {
      const xe = FQF.x + (s * LW) / 2; // (a quina da laje)
      const y0 = top - LH;
      const zb = TZ - 0.095; // (atrás da aba da trave)
      B.add(placed(new THREE.BoxGeometry(0.016, LH + 0.03, zf - (TZ + 0.08) + 0.012), M.ironDark, xe + s * 0.008, top - LH / 2, (TZ + 0.08 + zf + 0.012) / 2)); // o lado
      B.add(placed(new THREE.BoxGeometry(0.034, LH + 0.03, 0.012), M.ironDark, xe - s * 0.009, top - LH / 2, zf + 0.006)); // a cantoneira na frente
      B.add(placed(new THREE.BoxGeometry(0.046, 0.015, zf + 0.012 - zb), M.ironDark, xe - s * 0.007, top + 0.0075, (zf + 0.012 + zb) / 2)); // o gancho por cima
      B.add(placed(new THREE.BoxGeometry(0.046, 0.07, 0.015), M.ironDark, xe - s * 0.007, top - 0.035, zb + 0.0075)); // e por trás da trave
      B.add(placed(new THREE.BoxGeometry(0.07, 0.015, zf + 0.012 - (TZ + 0.08)), M.ironDark, xe - s * 0.019, y0 - 0.0075, (TZ + 0.08 + zf + 0.012) / 2)); // a sapata no pé
      for (const yy of [top - 0.1, y0 + 0.1]) B.add(placed(new THREE.BoxGeometry(0.02, 0.02, 0.012), M.iron, xe - s * 0.01, yy, zf + 0.016)); // (os rebites)
    }
    boxes.push({ min: V(FQF.x - LW / 2, top - LH, TZ + 0.08), max: V(FQF.x + LW / 2, top, zf + 0.05) }); // (até a frente da casa de ardósia)
    rects.push([FQF.x - LW / 2 - 0.02, TZ - 0.08, FQF.x + LW / 2 + 0.02, zf + 0.03]); // (a laje desce a 1,8 m: embaixo dela não se passa)
    return makeOrdem({ at: (s, y) => V(FQF.x + s, y, zf + 0.03), nx: 0, nz: 1, y: FQF.y, size: FQF.size, casa: FQF.casa, vao: FQF.vao, partes: FQF.partes, soq: null, funil: fQ, key: 'movel-ordemQ', seed: 1461 });
  })();
  // (a ordem dos soquetes: `embers[i]` é o de `ordens[i]`; a laje não tem, fica por último)
  const ordens = [ordem, demo, ordemQ];
  const ehMovel = (o: Ordem) => o !== demo; // (as ordens que mexem no móbile: travadas depois de resolvido, julgadas e repostas no escuro)

  // ══ A PORTA: «IGUAL TODOS CONFIRMADO» talhado à direita do vão (acende quando as duas vigas assentam no meio) ══
  const portaIns = kit.inscribe({ words: SALA.porta.frase, x: SALA.porta.fx, y: SALA.porta.fy, z: Z0 + 0.045, nx: 0, nz: 1, size: 0.24, age: 0.12, seed: 1499, frame: true });
  B.stone(1.7, 0.6, 0.04, M.dressed, SALA.porta.fx, SALA.porta.fy, Z0 + 0.012);
  const portaLine = makeBurnLine(kit, portaIns, { size: 0.24, hold: () => ctx.dark() > 0.3, seed: 1503, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });

  // ══ A ARTE (cenógrafo, DESIGN.md §141.1): a sala de pesar o que pende ══
  // Para que servia: aqui a Casa pesava cargas penduradas. O que ia ser pesado esperava atado na TRAVE (do prédio, de pé no chão), e caía no
  // prato quando a corda era cortada; o funil dava os pequenos que a ordem da estela pedia; quem conferia olhava da galeria. Verga, não arco: três
  // vigas de pedra atravessam o alto em mísulas (a do móbile, a dos lampiões na frente dele e a de trás). A luz do puzzle: dois LAMPIÕES pendem
  // da viga da frente, um de cada lado do móbile (as pedras, os pratos e a pilha do R acesos de frente, as sombras para trás), o da estela e o da
  // demonstração; a luz fria de cima. O que pesa é claro, o ferro escuro, o resto é pedra no escuro
  {
    const BY = MV.teto;
    const LZ = -7.6; // (a viga dos lampiões: 2 m na frente do móbile, fora das linhas de quem olha as cartelas da galeria e do chão)
    for (const [z, cr] of [[LZ, []], [-13.4, [0.71]]] as [number, number[]][]) {
      boxes.push(stoneBeam(kit, B, M, [X0, z], [X1, z], BY, { h: TETO - BY, w: 0.5, cracks: cr }));
      corbel(B, M, X0, BY, z, 1, 0, 0.62);
      corbel(B, M, X1, BY, z, -1, 0, 0.62);
      boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    }
    // OS LAMPIÕES DO MÓBILE: um de cada lado, a chama a 4,2 m (acima da cartela de baixo; a de cima, a 4,66, fica a 3,4 m deles) e a 3,1 m ou
    // mais de toda escrita, fora do alcance dos arremessos; a argola chumbada na viga
    for (const x of [-3.5, 3.1]) {
      B.add(placed(new THREE.BoxGeometry(0.12, 0.03, 0.12), M.iron, x, BY - 0.015, LZ));
      lampiao(x, BY - 0.03, LZ, 4.45, 40, 9.5, true);
    }
    // AS LESENAS e as mísulas embaixo da borda da galeria (a parede de 4 m que se vê ao voltar do móbile deixa de ser um muro liso); longe da
    // escada e do furo
    const CBy = GAL - 0.16;
    for (const x of [-4.4, -1.6, 1.2, 4.0]) {
      const les = x === -4.4 || x === 1.2;
      for (const [k, d, w] of [[0, 0.17, 0.44], [1, 0.12, 0.36], [2, 0.07, 0.28]] as const) B.stone(w, 0.14, d, M.dressed, x, CBy - 0.07 - k * 0.14, GZ - d / 2);
      boxes.push({ min: V(x - 0.22, CBy - 0.42, GZ - 0.17), max: V(x + 0.22, CBy, GZ) });
      if (!les) continue;
      const top = CBy - 0.42;
      B.stone(0.5, top - 0.24, 0.08, M.drum, x, 0.24 + (top - 0.24) / 2, GZ - 0.04);
      B.stone(0.62, 0.24, 0.1, M.dressed, x, 0.12, GZ - 0.05);
      boxes.push({ min: V(x - 0.31, 0, GZ - 0.1), max: V(x + 0.31, top, GZ) });
      rects.push([x - 0.31, GZ - 0.1, x + 0.31, GZ + 0.05]);
    }
    // O BANCO de quem conferia, na galeria, à direita da entrada (pedra, sem encosto, de frente para o vão)
    {
      const bx0 = 2.4;
      const bx1 = 4.6;
      const bz = Z1 - 0.45;
      B.stone(bx1 - bx0, 0.09, 0.42, M.dressed, (bx0 + bx1) / 2, GAL + 0.42, bz);
      for (const f of [0.12, 0.5, 0.88]) B.stone(0.3, 0.38, 0.34, M.wall, bx0 + (bx1 - bx0) * f, GAL + 0.19, bz);
      kit.contact((bx0 + bx1) / 2, bz, bx1 - bx0 + 0.5, 0.8, GAL);
      boxes.push({ min: V(bx0, GAL, bz - 0.21), max: V(bx1, GAL + 0.47, bz + 0.21) });
      rects.push([bx0, bz - 0.21, bx1, bz + 0.21, GAL + 0.47]);
    }
    // A ÁGUA, longe do móbile e das ordens (vem do furo e das juntas da parede de trás): a linha da umidade no pé das paredes, um escorrido no
    // canto de trás à direita com o chão encharcado embaixo
    tideLine(kit, X1, GZ, X1, Z0, 0, -1, 0, 0.55);
    tideLine(kit, X0, ES.zPe, X0, Z0, 0, 1, 0, 0.5);
    tideLine(kit, ES.x1, GZ, X1, GZ, 0, 0, -1, 0.6);
    seep(kit, 6.4, TETO - 0.6, Z0, 0, 1, 3.2, 0.5);
    wetPatch(kit, 6.4, 0, Z0 + 0.7, 0.9, 0.6, 31, 0);
    // QUEM PASSOU: na parede de trás, à esquerda da porta, longe do puzzle (atrás da trave), a vela de alguém e a contagem dele
    traces(kit, 1, -3.9, Z0 + 0.6, { x: -3.6, z: Z0, nx: 0, nz: 1 }, 11);
    // a fuligem velha em cima das tochas e dos lampiões das ordens
    for (const [x, z, nx] of [[X0, -5.2, 1], [X1, -6.4, -1], [X1, -13.0, -1]] as const) kit.soot(x, 2.7, z, nx, 0, 0.6, 1.2);
    kit.soot(-6.0, 2.8, Z0, 0, 1, 0.6, 1.0);
    kit.soot(-4.0, GAL + 2.4, Z1, 0, -1, 0.55, 0.9);
    kit.soot(4.0, GAL + 2.4, Z1, 0, -1, 0.55, 0.9);
  }

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 2.2, -5.2, 1, 0, 0.3);
  kit.torch(X1 - 0.05, 2.2, -6.4, -1, 0, 1.4);
  kit.torch(X1 - 0.05, 2.2, -13.0, -1, 0, 2.4);
  kit.torch(-6.0, 2.2, Z0 + 0.05, 0, 1, 0.9); // (a arte, §141.1: era em x -3,6, bem atrás do P; de frente, o clarão dela ficava atrás das cordas)
  kit.torch(-4.0, GAL + 1.9, Z1 - 0.05, 0, -1, 1.1);
  kit.torch(4.0, GAL + 1.9, Z1 - 0.05, 0, -1, 2.0);
  const fill: Emitter = kit.light(MV.x, 5.4, MV.z + 2.2, 0xcfd8e0, 6);
  fill.range = 10;
  kit.wear([[0, 1.4], [-4.0, 0.6], [-7.1, -1.2]], 1.1, GAL);
  kit.wear([[-7.1, -9.0], [-3.5, -6.6], [1.5, -5.2]], 1.2);
  kit.wear([[1.5, -5.2], [4.6, -8.6]], 0.9);
  kit.wear([[-4.0, -9.0], [-3.8, -12.5], [0, -14.8]], 1.0);
  kit.contact(MV.x, MV.z, 6.2, 1.6);
  kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);
  kit.web(X1 - 0.05, TETO - 1.0, Z1 - 0.05, -1, 0, false, 0.8);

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
  let aimId = '';
  let lastAim = '';
  let lastAimT = -1;
  let lock = '';
  let touch = '';
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre';

  // o que está escrito numa casa (os pontinhos de giz no plano dela); na demonstração, sem giz do jogador, o UM velho
  const leCasa = (c: Casa): string | null => {
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return c.velho ?? null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
    return lerGlifo(pts, c.H, lex).id;
  };
  const temGiz = (c: Casa) => ctx.chalk.dotsOn(c.mesh).length > 0;
  // a QUANTIDADE que a casa diz: os números (o glifo só de pontos, sem moldura) e TODOS; o resto não é quantidade (null)
  const NUMS: Record<string, number> = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
  const quantos = (w: string | null, resta: number): number | null => (w === 'todos' ? resta : w && w in NUMS ? NUMS[w] : null);
  const restam = (f: Funil) => f.pedras.filter((p) => p.state === 'funil').length;
  const apaga = (o: Ordem, instant = false) => {
    for (const b of o.partes) b.set(false, instant);
    o.casa.esperado = null;
    if (instant) o.casa.glow = 0;
    o.fase = 'apagada';
    o.step = 0;
  };
  const podeAcender = (o: Ordem) => o.fase === 'apagada' && !(ehMovel(o) && !armed());
  const acende = (o: Ordem) => {
    o.casa.glow = 0;
    o.fase = 'espera';
    o.step = 0;
    o.wait = 0;
    o.aceita = false;
    ctx.sfx('ignite', o.key);
  };
  // a luz chegou à casa: a Casa lê. Um número (ou TODOS) que o funil tem: aceita, e os pequenos começam a descer. Mais do que ele tem: os pequenos
  // estremecem (a Casa não tem tantos) e o giz sai. O que não é quantidade: o giz sai (é boato)
  const leAgora = (o: Ordem) => {
    const c = o.casa;
    const w = leCasa(c);
    const resta = restam(o.funil);
    const n = quantos(w, resta);
    if (n !== null && n > 0 && n <= resta) {
      c.esperado = w;
      c.glow = 1;
      o.aceita = true;
      o.funil.fila += n;
      o.funil.wait = 0.25;
      return;
    }
    // (L2, DESIGN.md §159: os pequenos não estremecem mais quando o funil não tem tantos; o giz sai, como com qualquer boato)
    if (temGiz(c)) {
      ctx.chalk.clear(c.mesh);
      c.puff.burst();
      c.soot = 1;
      ctx.sfx('burnout');
    }
    c.esperado = c.velho ?? null;
    if (c.velho && !temGiz(c)) {
      const q = quantos(c.velho, resta);
      if (q !== null && q > 0 && q <= resta) {
        c.glow = 1;
        o.aceita = true;
        o.funil.fila += q;
        o.funil.wait = 0.25;
      }
    }
  };
  const resetFunil = (f: Funil) => {
    f.fila = 0;
    f.wait = 0;
    f.caidos = 0;
    f.tw = 0;
    for (const p of f.pedras) {
      p.state = 'funil';
      p.t = 0;
      p.vy = 0;
      p.k = -1;
      p.g.position.copy(p.slot);
      p.box.min.y = p.box.max.y = -50;
    }
  };
  // o que pesa em cada prato (as pedras; o dado o motor soma)
  const panLoad = (p: PID) => {
    let l = 0;
    for (const [t] of PR[p].fixas) l += TAM[t as Tam].peso;
    for (const c of cordas) {
      if (c.pan !== p) continue;
      if (c.kind === 'cima' && c.state === 'down') l += TAM[c.tam].peso;
      if (c.kind === 'baixo' && c.state !== 'fall' && c.state !== 'down') l += TAM[c.tam].peso; // (pendurada do prato, pesa nele)
    }
    if (p === 'R') l += (fR.caidos + fQ.caidos) * TP.peso;
    if (p === 'Q') l += restam(fQ) * TP.peso; // (o funil pendurado: os pequenos que ainda estão nele pesam no Q)
    return l;
  };
  const quieto = () =>
    cordas.every((c) => c.state === 'hang' || c.state === 'down') && ordens.every((o) => o.funil.fila === 0 && o.funil.pedras.every((p) => p.state === 'funil' || p.state === 'pilha')) && ordens.every((o) => !ehMovel(o) || (o.fase !== 'corre' && o.fase !== 'espera'));
  const resetAll = () => {
    cordas.forEach(resetCorda);
    for (const o of ordens) {
      apaga(o, true);
      o.casa.soot = 0;
      resetFunil(o.funil);
    }
    movel.reset();
    for (const p of PIDS) pan(p).load = panLoad(p);
    readT = 0;
    failT = -1;
    fase = 'livre';
    ft = 0;
  };
  // (L3, DESIGN.md §159) a recusa: as cordas refeitas, os funis cheios, as frases apagadas, o giz das duas casas do móbile apagado (a
  // demonstração fica)
  const recomecar = () => {
    resetAll();
    for (const o of ordens) if (ehMovel(o) && temGiz(o.casa)) ctx.chalk.clear(o.casa.mesh);
    releaseDie = true; // (o dado que ficou no prato não pede outro julgamento: volta para a mão)
  };
  const burn = (c: Corda) => {
    c.state = 'burn';
    c.t = 0;
    ctx.sfx('ignite', `movel-${c.id}`);
  };
  // o funil anda: um pequeno de cada vez sai pela boca, desce a calha e cai na pilha
  const updFunil = (f: Funil, dt: number, t: number) => {
    if (f.fila > 0 && !ctx.paused()) {
      f.wait -= dt;
      if (f.wait <= 0) {
        const p = f.pedras.find((q) => q.state === 'funil');
        if (p) {
          p.state = 'calha';
          p.t = 0;
          ctx.sfx('stoneSlide'); // (0,4 s de calha: a pedra arrastando inteira, 2,6 s, passava muito do pequeno; §180)
        }
        f.fila--;
        f.wait = TQ.pedra;
      }
    }
    if (f.tw > 0) f.tw = Math.max(0, f.tw - dt);
    // (a arte) a comporta: abre enquanto um pequeno sai pela boca; quando a Casa não tem tantos, ela bate (o tremor)
    {
      const want = f.pedras.some((p) => p.state === 'calha' && p.t < 0.55) ? 1 : 0;
      f.gk += (want - f.gk) * Math.min(1, dt * (want ? 14 : 7));
      const a = f.gk * 1.05 + (f.tw > 0 ? 0.07 * Math.abs(Math.sin(t * 47)) : 0);
      f.gate.quaternion.setFromAxisAngle(f.gateAxis, f.gateSign * a);
    }
    for (const p of f.pedras) {
      if (p.state === 'funil') {
        p.g.position.copy(p.slot);
        if (f.tw > 0) p.g.position.y += 0.012 * Math.sin(t * 60 + p.slot.x * 9);
      } else if (p.state === 'calha') {
        p.t += dt / 0.4;
        const k = Math.min(1, p.t);
        const a = k < 0.35 ? p.slot.clone().lerp(f.boca, k / 0.35) : f.boca.clone().lerp(f.bico, (k - 0.35) / 0.65);
        p.g.position.set(a.x, a.y - TP.h / 2, a.z);
        if (k >= 1) {
          p.state = 'cai';
          p.vy = 0;
          p.k = f.pedras.filter((q) => q.state === 'pilha' || q.state === 'cai').length - 1;
        }
      } else if (p.state === 'cai') {
        // (cai da ponta da calha até o lugar dele na pilha: desce e, no caminho, escorrega para o lado)
        p.vy += 14 * dt;
        const b = f.slot(p.k);
        const floor = b.y;
        const y = p.g.position.y - p.vy * dt;
        const k = Math.max(0, Math.min(1, (f.bico.y - TP.h / 2 - y) / Math.max(0.05, f.bico.y - TP.h / 2 - floor)));
        p.g.position.set(f.bico.x + (b.x - f.bico.x) * k, Math.max(floor, y), f.bico.z + (b.z - f.bico.z) * k);
        if (y <= floor) {
          p.state = 'pilha';
          f.caidos++;
          ctx.sfx('stoneFall'); // (o pequeno na pilha; §180)
        }
      } else if (p.state === 'pilha') p.g.position.copy(f.slot(p.k));
      if (p.state === 'pilha' || p.state === 'cai') {
        const q = p.g.position;
        p.box.min.set(q.x - TP.w / 2, q.y, q.z - TP.d / 2);
        p.box.max.set(q.x + TP.w / 2, q.y + TP.h, q.z + TP.d / 2);
      } else p.box.min.y = p.box.max.y = -50;
    }
  };
  // A FRASE COMO ALVO DO FOGO (a gramática do capítulo 1, fire.ts): o dado de Fogo que encosta em qualquer parte da frase (ou do soquete) a acende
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
  const miraFrase = (o: Ordem, ro: THREE.Vector3, d: THREE.Vector3): [number, THREE.Vector3] | null => {
    const z = o.zona;
    const den = d.x * z.n.x + d.z * z.n.z;
    if (den > -1e-3) return null;
    const tt = ((z.c0.x - ro.x) * z.n.x + (z.c0.z - ro.z) * z.n.z) / den;
    if (!(tt > 0.3 && tt < 14)) return null;
    const hx = ro.x + d.x * tt;
    const hy = ro.y + d.y * tt;
    const hz = ro.z + d.z * tt;
    const u = zU(z, hx, hz);
    if (u < z.u0 - 0.25 || u > z.u1 + 0.25 || hy < z.y0 - 0.25 || hy > z.y1 + 0.25) return null;
    return [tt, pontoFrase(o, u, hy)];
  };
  // quem o Fogo toca: uma corda (o id dela) ou uma frase ('ordem', 'demo')
  const tocou = (x: number, y: number, z: number, r: number, lk: string) => {
    for (const c of cordas) if ((!lk || lk === c.id) && ropeHit(c, x, y, z, r)) return c.id;
    if ((!lk || lk === 'ordem') && naFrase(ordem, x, y, z, r)) return 'ordem';
    if ((!lk || lk === 'ordemQ') && naFrase(ordemQ, x, y, z, r)) return 'ordemQ';
    if ((!lk || lk === 'demo') && naFrase(demo, x, y, z, r)) return 'demo';
    return '';
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    // (a arte) os lampiões: um balanço de dois dedos, lento; a chama em quadros
    for (const l of lamps) {
      l.pivot.rotation.x = 0.012 * Math.sin(t * 0.7 + l.ph);
      l.pivot.rotation.z = 0.009 * Math.sin(t * 0.53 + l.ph * 1.3);
      l.flame.material.map = kit.frames[Math.floor(t * 8 + l.ph * 3) % kit.frames.length];
    }
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : '';
    if (d.state === 'hand') {
      lock = '';
      touch = '';
      releaseDie = false;
    }
    prevState = d.state;
    // ── o dado de Fogo: as cordas, as frases (o toque anotado em `clampDie`, ou o dado parado encostado/posicionado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      const hit = touch || tocou(d.pos.x, d.pos.y, d.pos.z, d.R, lock);
      if (hit && gate.take()) {
        const c = cordas.find((q) => q.id === hit);
        if (c) {
          if (armed() && c.state === 'hang') burn(c);
          else ctx.sfx('error');
        } else {
          const o = hit === 'ordem' ? ordem : hit === 'ordemQ' ? ordemQ : demo;
          if (!podeAcender(o)) ctx.sfx('error');
          else acende(o);
        }
      }
      touch = '';
    }
    // ── as ordens: a luz corre parte por parte; na casa, a Casa lê ──
    for (const o of ordens) {
      if (o.fase === 'espera') {
        if (!ctx.paused()) {
          o.fase = 'corre';
          o.step = 0;
          o.partes[0].set(true);
        }
      } else if (o.fase === 'corre') {
        if (!ctx.paused() && !o.partes[o.step].running()) {
          o.wait += dt;
          if (o.step === 0) {
            if (o.wait >= 0.05 && o.wait - dt < 0.05) leAgora(o);
            if (o.wait >= TQ.casa) {
              o.wait = 0;
              o.step = 1;
              o.partes[1].set(true);
            }
          } else if (o.wait > 0.2) {
            o.wait = 0;
            if (o.aceita) o.fase = 'acesa';
            else apaga(o); // (nada foi feito: a frase não segura nada, apaga sozinha; fica a fuligem)
          }
        }
      }
      for (const b of o.partes) b.update(ctx.paused() ? 0 : dt, t);
      updFunil(o.funil, dt, t);
    }
    // ── o giz mudou numa casa de uma ordem acesa: o que está escrito não é mais o que a Casa fez; a frase se apaga (as pedras ficam onde caíram) ──
    if (ctx.chalk.revision !== chalkRev) {
      chalkRev = ctx.chalk.revision;
      for (const o of ordens) if (o.fase === 'acesa' && !(ehMovel(o) && solved) && leCasa(o.casa) !== o.casa.esperado) apaga(o);
    }
    // ── as casas: o liso aceso por baixo do giz (aceita), a fuligem (recusada), o pó ──
    for (const o of ordens) {
      const c = o.casa;
      const want = o.fase === 'acesa' || o.fase === 'corre' ? c.glow : 0;
      c.mat.emissiveIntensity += (want * 0.32 - c.mat.emissiveIntensity) * Math.min(1, dt * 5);
      if (c.soot > 0) c.soot = Math.max(0, c.soot - dt / 1.2);
      c.mat.color.setScalar(1 - 0.75 * Math.min(1, c.soot * 1.6));
      c.puff.update(dt);
    }
    // a brasa dos soquetes respira (acesa com a frase)
    embers.forEach((e, i) => {
      const o = ordens[i];
      const k = o.fase === 'acesa' || o.fase === 'corre' ? 1 : 0.55 + 0.25 * Math.sin(t * 1.7 + i * 2);
      (e.material as THREE.MeshBasicMaterial).color.setRGB(0.45 + 0.55 * k, 0.13 + 0.3 * k * k, 0.05);
    });
    // ── as cordas queimando, as quedas ──
    for (const c of cordas) {
      if (c.state === 'burn') {
        if (!ctx.paused()) c.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, c.t / TQ.corda);
        c.flame.visible = true;
        c.flame.material.map = kit.frame(t * 9 + c.id.length);
        c.flame.position.set(c.x, eyeY(c) + 0.02 + k * Math.max(0, ropeTop(c) - eyeY(c) - 0.1), c.z + 0.03);
        c.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          c.state = 'fall';
          c.vy = 0;
          c.flame.visible = false;
        }
      } else if (c.state === 'fall') {
        c.vy += 14 * dt;
        c.y -= c.vy * dt;
        const fl = c.kind === 'cima' ? pan(c.pan).top() : 0;
        if (c.y <= fl) {
          c.y = fl;
          c.state = 'down';
          if (c.kind === 'cima') ctx.sfx('weightDown');
          else ctx.sfx('plate', 'pedra'); // (a pedra de baixo no chão de pedra: o baque da pedra, §180; o dado reage como à placa)
        }
      }
      setCorda(c);
    }
    // ── a corda sob a mira clareia; a frase sob a mira realça ──
    for (const c of cordas) if (c.state === 'hang') c.ropeMat.color.setHex(aimId === c.id && armed() ? 0xe0b878 : 0x8a7550);
    if (aimId === 'ordem') for (const b of ordem.partes) b.highlight(true);
    if (aimId === 'demo') for (const b of demo.partes) b.highlight(true);
    if (aimId === 'ordemQ') for (const b of ordemQ.partes) b.highlight(true);
    aimId = '';
    // ── o móbile e o julgamento ──
    for (const p of PIDS) pan(p).load = panLoad(p);
    movel.update(dt);
    placeFixed();
    if (fase === 'livre' && !solved) {
      const on = movel.dieOn();
      // (depois de um erro, o dado que ficou no prato volta para a mão antes de qualquer julgamento novo, a regra da s10)
      const ready = !releaseDie && quieto() && on !== null && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > TQ.leitura) {
          readT = 0;
          ft = 0;
          movel.dieFrozen = on;
          // (L2, DESIGN.md §159) só sim ou não: o móbile só destrava quando tudo assenta; errado, nenhuma viga pende (nem qual, nem o lado)
          if (movel.assenta()) {
            fase = 'pesa';
            movel.show = true;
            movel.unlock();
          } else {
            fase = 'erro';
            failT = TQ.pesa;
          }
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > TQ.pesa && movel.settled) {
        {
          fase = 'certo';
          solved = true;
          ft = 0;
          ctx.sfx('piece');
          ctx.sfx('door');
          portaLine.set(true);
          door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
        }
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        // (L3: a recusa; no escuro a sala volta ao começo e a Casa apaga o giz que ele escreveu na casa da ordem)
        ctx.recusa({ secs: TQ.escuro });
      }
    }
    portaLine.update(ctx.paused() ? 0 : dt, t);
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
  };
  for (const p of PIDS) pan(p).load = panLoad(p);

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__movel = {
      state: () => ({
        fase,
        solved,
        door: +doorK.toFixed(2),
        locked: movel.locked,
        thetas: movel.vigas.map((v) => +v.theta.toFixed(3)),
        load: Object.fromEntries(PIDS.map((p) => [p, pan(p).load])),
        dieOn: movel.dieOn(),
        cordas: cordas.map((c) => `${c.id}:${c.state}`),
        ordem: ordem.fase,
        demo: demo.fase,
        casa: leCasa(ordem.casa),
        casaQ: leCasa(ordemQ.casa),
        ordemQ: ordemQ.fase,
        demoCasa: leCasa(demo.casa),
        funil: restam(fR),
        caidos: fR.caidos,
        funilQ: restam(fQ),
        caidosQ: fQ.caidos,
        demoCaidos: demo.funil.caidos,
        releaseDie,
      }),
      // (para os testes mirarem de verdade) o pé de uma corda, a casa e o soquete de uma ordem, o lugar do dado num prato
      corda: (id: string) => {
        const c = cordas.find((q) => q.id === id);
        return c ? ropeAim(c).toArray() : null;
      },
      // (`qual`: false ou 'ordem' = a estela; true ou 'demo' = a demonstração; 'ordemQ' = a laje da trave)
      casa: (qual: boolean | string = false) => {
        const c = (qual === true || qual === 'demo' ? demo : qual === 'ordemQ' ? ordemQ : ordem).casa;
        return { c: c.c.toArray(), n: c.n.toArray(), H: c.H };
      },
      socket: (isDemo = false) => (isDemo ? demo : ordem).socket?.toArray() ?? null,
      frase: (qual: string) => {
        const o = qual === 'demo' ? demo : qual === 'ordemQ' ? ordemQ : ordem;
        return pontoFrase(o, 0, o.zona.y0 + (o.zona.y1 - o.zona.y0) / 2).toArray();
      },
      pan: (id: string) => [pan(id).x(), pan(id).top(), MV.z + MV.dado_dz],
      ler: () => leCasa(ordem.casa),
      SALA,
    };

  return {
    chapter: 2,
    name: 'O Móbile',
    // (narrador, 30/11: o que se vê da galeria, sem dizer a conta. Não repete o «pende» da s7 nem os ganchos da s12; o brinquedo conversa com o
    // apelido dela sem explicá-lo, e lá embaixo são pedras)
    subtitle: T('Daqui de cima, parece brinquedo.', 'From up here, it looks like a toy.', 'Desde aquí arriba, parece un juguete.'),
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
    skyHoles: [[HX, HZ]],
    start: new THREE.Vector3(0, GAL, 1.2),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 12, far: 40 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...movel.boxes, ...fixedBoxes.map((f) => f.b), ...cordas.map((c) => c.box), ...ordens.flatMap((o) => o.funil.pedras.map((p) => p.box))],
    sockets: [...movel.sockets, ...ordens.flatMap((o) => (o.socket ? [{ x: o.socket.x, y: o.socket.y + 0.08, z: o.socket.z, r: 0.25 }] : []))], // (a boca da cuba do soquete)
    interactables: [],
    ambience: { size: 0.9 },
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      else {
        out.push(...movel.rects);
        // a pedra de baixo do R: pendurada na frente do prato, ou caída no chão
        for (const c of cordas) if (c.kind === 'baixo') out.push([c.box.min.x - 0.03, c.box.min.z - 0.03, c.box.max.x + 0.03, c.box.max.z + 0.03, c.state === 'down' ? c.box.max.y : undefined]);
      }
      return out;
    },
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = '';
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (hh > 1e-6 && armed())
        for (const c of cordas) {
          if (c.state !== 'hang') continue;
          const tt = ((c.x - o.x) * dir.x + (c.z - o.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + dir.x * tt - c.x, o.z + dir.z * tt - c.z);
          const py = o.y + dir.y * tt;
          if (lat > 0.2 || py < c.y - 0.05 || py > ropeTop(c)) continue;
          if (tt < bt) {
            bt = tt;
            bi = c.id;
            best = ropeAim(c);
          }
        }
      for (const [k, od] of [['ordem', ordem], ['ordemQ', ordemQ], ['demo', demo]] as const) {
        if (!podeAcender(od)) continue;
        const m = miraFrase(od, o, dir);
        if (m && m[0] < bt) {
          bt = m[0];
          bi = k;
          best = m[1];
        }
      }
      aimId = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      if (armed())
        for (const c of cordas) {
          if (c.state !== 'hang' || (lock && lock !== c.id)) continue;
          const q = c.kind === 'baixo' ? ropeAim(c) : V(c.x, Math.max(eyeY(c) + 0.06, Math.min(ropeTop(c) - 0.1, p.y)), c.z);
          const dd = q.distanceTo(p);
          if (dd < bd) {
            bd = dd;
            best = q;
          }
        }
      for (const [k, od] of [['ordem', ordem], ['ordemQ', ordemQ], ['demo', demo]] as const) {
        if ((lock && lock !== k) || !podeAcender(od)) continue;
        const q = pontoFrase(od, zU(od.zona, p.x, p.z), p.y);
        const dd = q.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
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
      // o toque do Fogo nas cordas (ou no ferro e na pedra delas) e nas frases, a cada passo da física (DESIGN.md §133.2)
      const d = ctx.die;
      if (!touch && d.face === 3 && d.thrown && gate.ready()) touch = tocou(p.x, p.y, p.z, r, lock);
    },
    groundY: (x, z, feetY) => {
      if (z > GZ) return GAL;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return feetY !== undefined && feetY < stairY(z) - 1.2 ? 0 : stairStep(z);
      return 0;
    },
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      if (z > GZ) return y > GAL - 0.6 ? GAL : 0;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return y > stairY(z) - 0.6 ? stairStep(z) : 0;
      return 0;
    },
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso num prato fica (é ele que manda pesar); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && movel.dieOn() !== null,
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x - SALA.porta.x) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    recomecar,
    estado: () => ({ fase, cordas: cordas.map((c) => c.state), ordem: ordem.fase, ordemQ: ordemQ.fase, giz: temGiz(ordem.casa), gizQ: temGiz(ordemQ.casa), funis: [restam(fR), restam(fQ)], solved }),
    reset() {
      resetAll();
      for (const o of ordens) if (temGiz(o.casa)) ctx.chalk.clear(o.casa.mesh);
      solved = false;
      doorK = 0;
      door.setOpen(0);
      portaLine.set(false, true);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      releaseDie = false;
    },
    skip() {
      // resolvida: a corda de cima do P e a do R queimadas (as pedras nos pratos), a de baixo do Q no chão, quatro pequenos do funil pendurado e
      // dois do pedestal no R, as duas frases acesas (QUATRO e DOIS), o dado pesou no P, as vigas no meio, os IGUAL e a porta acesos, a porta aberta
      for (const c of cordas) {
        if (!SALA.solucao.queima.includes(c.id)) continue;
        c.state = 'down';
        c.ropeMat.color.setHex(0x2a2018);
        setCorda(c);
      }
      for (let i = 0; i < SALA.solucao.n; i++) {
        const p = fR.pedras[i];
        p.state = 'pilha';
        p.k = i;
      }
      fR.caidos = SALA.solucao.n;
      for (let i = 0; i < SALA.solucao.nQ; i++) {
        const p = fQ.pedras[i];
        p.state = 'pilha';
        p.k = i;
      }
      fQ.caidos = SALA.solucao.nQ;
      updFunil(fR, 0, 0);
      updFunil(fQ, 0, 0);
      for (const [o, w] of [[ordem, 'n2'], [ordemQ, 'n4']] as const) {
        for (const b of o.partes) b.set(true, true);
        o.fase = 'acesa';
        o.casa.glow = 1;
        o.casa.esperado = leCasa(o.casa) ?? w;
      }
      for (const p of PIDS) pan(p).load = panLoad(p);
      movel.dieFrozen = SALA.solucao.dado;
      movel.force([0, 0], false);
      movel.show = true;
      portaLine.set(true, true);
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
