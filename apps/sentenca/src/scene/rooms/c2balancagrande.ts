// CAPÍTULO 2 · SALA 18 · A BALANÇA GRANDE (o fim do capítulo 2; docs/DIFICULDADE.md §12 e §12.9; docs/cap2/puzzles.md, ficha s18, 4ª rodada;
// `tools/verify_c2_balanca_grande.mjs`, que LÊ o bloco SALA abaixo; DESIGN.md §160). Fogo + Peso + giz; faixa 4 da régua.
// A MÁQUINA: a balança grande pende de uma armação de pedra (quatro pilares e dois lintéis) no meio do salão de pesos. Na ponta da ESQUERDA da viga
// de cima, o prato do CRIME (C); na da DIREITA pende a VIGA DA PENA, atravessada (de frente para trás, em T: o Móbile da s14 em grande), com o
// prato A na frente e o B atrás. A Casa só aceita quando TUDO assenta: A = B e A + B = C (`makeMovel` com uma viga em z, `assenta()`).
//  · o CRIME: um cesto de ferro grande, fechado, preso no prato C, com a LISA na frente (a pedra polida: só o giz lê). Esfregada: «CRIME IGUAL
//    QUATRO GRANDE BOATO». A lisa lida fica lida depois de uma recusa (a régua: o reset tira o progresso, não o conhecimento).
//  · quatro cestos EM V (UM entre A e B; DOIS entre A e C; TRÊS e QUATRO entre B e C): duas cordas, cada uma num gancho FIXO da armação em cima de um
//    prato. Queimada uma perna, o cesto balança para o gancho da outra e assenta no prato dela (a corda que sobra fica frouxa: o peso é do prato);
//    queimadas as duas com ele pendurado, cai no chão (fora de tudo).
//  · o CINCO pende do BRAÇO do prato C (uma mão de ferro que sai do gancho da ponta, para fora do prato): já pesa no CRIME; queimado, cai no chão.
//  · duas pedras à vista nos braços dos pratos da PENA: um GRANDE no de A e um PEQUENO no de B (já pesam; queimadas, caem fora).
//  · o PEDIDO DE JULGAMENTO é o dado de Peso descansando num dos três pratos, com nada queimando nem caindo. L2 (DESIGN.md §159): só sim ou não;
//    errado, nada pende, nada acende: um instante parado e a recusa da Casa (o escuro, e nele a sala inteira volta: as cordas, os cestos, as pedras e
//    o dado). Certo: os ferrolhos correm, as vigas ficam no meio, o IGUAL das duas acende, a frase da porta acende e a porta abre.
//  · nenhuma dica de mecânica: nada pisca, nada pende para mostrar o lado, nenhuma legenda; «ACENDER n» não existe aqui (a porta diz só o estado
//    final: «PENA IGUAL CRIME CONFIRMADO» e «IGUAL TODOS CONFIRMADO»). Fica a ajuda de EXECUÇÃO: a corda sob a mira clareia e o arremesso vai até ela.
// O QUE SE LÊ (espalhado): as quatro confirmadas nas tábuas dos pilares; os três boatos, gastos, nas tábuas da parede da direita; a lei «DOIS BOATO
// IGUAL VERDADE CONFIRMADO» na parede da esquerda, em cima do ALTAR DO ECO; a lisa no CRIME; a porta no fundo.
// O FIM DO CAPÍTULO (DESIGN.md §161): a Casa aceita a balança e a porta NÃO abre (a frase dela acende, só); a pedra do altar racha (`c2altareco.ts`:
// a linha 2 «PENA IGUAL CRIME BOATO» a giz, o dado volta com a face do ECO, o glifo DE NOVO); o dado diz «PLACA» e a PLACA da porta sobe do chão;
// o dado de Peso nela abre a porta (a saída é «a placa de sempre», docs/cap2/puzzles.md §3.6 item 4). Pela porta, a passagem 2→3 (o motor,
// engine/passage.ts: a balança oscila e volta ao IGUAL, o cartão «DOIS · A Medida» com a linha 2) e o fim da demonstração.
// A SALA (a planta, `planta_cap2.py`: o salão de pesos, 20 × 20 m, girado para o LESTE com a origem em (60,2, -12); o chão a -16, o teto a +12):
// entra-se pela parede oeste num PATAMAR 4 m acima do chão (a -12, a porta da s17) e desce-se pela escada da parede da direita; a porta sai pela
// parede do fundo (a leste), no chão. Na parede da entrada, à esquerda, o VÃO que vem da grade da s17 (o desvio dela: de lá se vê a balança).
// A ARTE do salão (as paredes, a escada de serviço, as portas da espiral, o lampião, o chão, o bronze da armação e das vigas) está em `c2salao.ts`
// (cenógrafo, DESIGN.md §160 «A arte»); aqui ficam a luz das leituras e o que é do puzzle.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, pesoMats, perMeter, stoneBeam } from '../peso';
import { makeMovel, type MovelNo } from '../pesoMovel';
import { cestoFechado, makeLisa, plaqueMat } from '../pesoCestos';
import { makeBurnLine } from '../burnline';
import { lisaMat } from './c2cestos';
import { ropeMat0 } from './c2lousapedra';
import { shotGate, slopedWall, stairs } from './shell';
import { bronzeMats, buildSalao, dressArmacao, dressBeam, GALERIA, mergeFlatSince, plateReveal, tabuaMat } from './c2salao';
import { CAP3, PLANTA_ON, planDoors } from '../plan';
import { makeAltarEco } from './c2altareco';
import { salaoAmbience } from './c2salaoSom';
import { plateTexture } from '../textures';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_balanca_grande.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra (o sul), z para trás (a entrada em +z, a oeste); y = 0 é o CHÃO (-16 no mundo). `sala`: a
// caixa (Z1 = a face de dentro da parede da entrada), o PATAMAR em `PAT` (de `PZ` a Z1, de `PX0` à parede da direita). `balanca`: o eixo da viga
// de cima (x, z), o gancho dela, `braco` (do eixo a cada ponta), a viga da `pena` (pende da ponta da direita; corre em z), a altura das bandejas
// (`panY`), o tamanho delas e onde o dado pousa. `crime`: o cesto do CRIME no prato C (`dx`, `dz` do meio do prato) e a `lisa` na frente dele.
// `cestos`: o nome (o número talhado), o peso de dentro (só as frases dizem), e o V (`v`: os dois pratos; `spots`: onde ele assenta em cada um, do
// meio do prato; o gancho fica em cima, em `ganchoY`) ou o `braco` (o prato de cujo braço ele pende). `pedras`: as duas à vista nos braços.
// `braco.arm`: do meio do prato à mão de ferro (para fora: o C para a esquerda, A e B para a direita); `braco.y`: o pé da coisa pendurada, do alto
// da bandeja. `conf`: as confirmadas (o pilar de cada uma); `boatos`: as tábuas da parede da direita (`z`); `lei` e `altar`: na parede da
// esquerda; `porta`: as duas frases em cima da porta do fundo. `solucao`: para onde vai cada cesto do V, o que fica pendurado no braço, e o prato
// do dado (a resposta: o `skip`, e o verificador confere que é a única).
// prettier-ignore
const SALA = {"sala":{"X0":-10,"X1":10,"Z0":-17.8,"Z1":2.0,"TETO":28,"PAT":4,"PZ":0.2,"PX0":-3.0},"escada":{"x0":8.2,"x1":10,"zTop":0.2,"zPe":-6.8,"n":23},"balanca":{"x":0,"z":-7.8,"hook":6.5,"desce":2.1,"braco":2.4,"thmax":0.07,"pena":{"desce":1.3,"braco":1.7,"thmax":0.1},"panY":1.0,"pan":{"w":2.4,"d":1.4},"dado_dz":0.42,"alto":0.5},"crime":{"peso":8,"w":1.1,"h":0.7,"d":0.55,"dx":-0.55,"dz":-0.32},"lisa":{"w":["crime","igual","n4","grande","boato"],"size":0.105,"h":0.24},"cesto":{"w":0.44,"h":0.42,"d":0.4},"ganchoY":7.0,"cestos":[{"nome":"n1","peso":6,"v":["A","B"],"spots":{"A":[-0.5,-0.35],"B":[-0.75,-0.35]}},{"nome":"n2","peso":1,"v":["A","C"],"spots":{"A":[0.5,-0.35],"C":[0.6,0.3]}},{"nome":"n3","peso":5,"v":["B","C"],"spots":{"B":[-0.15,-0.45],"C":[0.25,-0.45]}},{"nome":"n4","peso":1,"v":["B","C"],"spots":{"B":[0.65,-0.4],"C":[0.85,-0.45]}},{"nome":"n5","peso":3,"braco":"C"}],"pedras":[{"nome":"grande","peso":2,"braco":"A","w":0.46,"h":0.34,"d":0.34},{"nome":"pequeno","peso":1,"braco":"B","w":0.3,"h":0.22,"d":0.24}],"braco":{"arm":1.55,"y":-0.3},"dado":2,"pilares":[[-5.8,-4.2],[5.8,-4.2],[-5.8,-11.4],[5.8,-11.4]],"pilar":{"w":1.0,"h":7.8},"conf":[{"w":["crime","igual","n1","e","grande","conf"],"pilar":0},{"w":["n2","igual","n4","conf"],"pilar":1},{"w":["n1","igual","n2","e","n3","conf"],"pilar":2},{"w":["n3","e","n5","igual","crime","conf"],"pilar":3}],"tabua":{"y":1.62,"size":0.12,"w":1.5,"h":0.36},"boatos":[{"w":["n1","igual","n3","pequeno","boato"],"z":-9.0},{"w":["n2","igual","pequeno","boato"],"z":-11.6},{"w":["n5","e","crime","igual","n4","grande","boato"],"z":-14.3}],"boato":{"y":1.7,"size":0.13,"age":0.38},"lei":{"k":2,"w":["n2","boato","igual","verdade","conf"],"y":2.75,"size":0.2},"altar":{"z":-7.8,"w":1.8,"d":0.95,"h":0.95},"rotulos":{"crime":[-5.0,-6.6],"pena":[5.1,-7.8],"y":0.72,"size":0.24},"porta":{"frase":["pena","igual","crime","conf"],"todos":["igual","todos","conf"],"y1":4.75,"y2":4.15,"size":0.26},"vao":{"x":-7.3,"y":4.7,"w":2.2,"h":2.4},"solucao":{"v":{"n1":"A","n2":"C","n3":"B","n4":"C"},"fica":["pequeno"],"dado":"C"},"tempo":{"corda":0.8,"balanco":0.9,"leitura":0.6,"pesa":1.6,"escuro":2.5},"queima":{"hit":0.2}}; // fim da SALA

type PId = 'A' | 'B' | 'C';
type VState = 'hang' | 'swing' | 'fall' | 'down' | 'chao';
type LegState = 'ok' | 'burn' | 'gone';
interface VCesto {
  nome: string;
  peso: number;
  v: [PId, PId];
  spots: [[number, number], [number, number]];
  hooks: [THREE.Vector3, THREE.Vector3];
  L: number; // o comprimento de cada perna (do gancho à argola, com o cesto assentado no prato daquele gancho)
  ring0: THREE.Vector3; // a argola com as duas pernas inteiras (o fundo do V)
  ring: THREE.Vector3;
  g: THREE.Group;
  legs: [THREE.Mesh, THREE.Mesh];
  legMat: [THREE.MeshLambertMaterial, THREE.MeshLambertMaterial];
  flames: [THREE.Sprite, THREE.Sprite];
  leg: [LegState, LegState];
  burnT: [number, number];
  state: VState;
  pan: PId | null; // o prato em que está (ou para onde balança)
  to: 0 | 1; // a perna que segura no balanço
  off: [number, number]; // onde assentou, do meio do prato
  t: number;
  vy: number;
  u0: THREE.Vector3;
  box: Box;
}
interface BItem {
  nome: string;
  peso: number;
  pan: PId;
  side: -1 | 1;
  w: number;
  h: number;
  d: number;
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  state: 'hang' | 'burn' | 'fall' | 'chao';
  t: number;
  vy: number;
  foot: THREE.Vector3;
  box: Box;
}

export function buildC2BalancaGrande(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1810);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z0, Z1, TETO, PAT, PZ, PX0 } = S;
  const ES = SALA.escada;
  const BA = SALA.balanca;
  const TQ = SALA.tempo;
  const CB = SALA.cesto;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const PD0 = planDoors('A Balança Grande'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD0.exit.side !== 'B' || PD0.entry.side !== 'F')) console.warn('A Balança Grande: a planta não põe a porta no fundo e a entrada na frente', PD0); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(PAT, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * PAT));
  const stairStep = (z: number) => Math.ceil((stairY(z) / PAT) * ES.n - 1e-6) * (PAT / ES.n);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };

  // ══ O CHÃO, O TETO, AS PAREDES (o salão inteiro, 28 m: lá em cima, no escuro, o Mirante e as portas da espiral; a arte é do cenógrafo) ══
  const floorM = lambert(M.floorT.map, 0xa8aca4);
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, floorM, 2 * ST));
  kit.add(floorPlane(PX0, X1, PZ, Z1, PAT, floorM, 2 * ST)); // o patamar
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  // (o teto vai até a face das paredes do Mirante, 0,4 m antes da nossa: dali para lá é o teto dele, no mesmo +12)
  kit.group.add(ceilingWithHoles(X0, GALERIA.face, Z0, Z1, TETO, [], ceilM, 0.5));
  wallBox(X0 - TW, Z0, X0, Z1 + TW, 0, TETO);
  rects.push([X0 - TW - 1, Z0 - 1, X0, Z1 + 1]);
  // a parede da DIREITA acaba embaixo do Mirante (cenógrafo): da borda da galeria ao fundo, no chão dela (23,3, com a laje); da borda à entrada, no
  // pátio da lousa (21,05). Em cima, a galeria e o pátio são do Mirante, vistos daqui (`views`); a cornija em mísulas de `buildSalao` faz a borda
  wallBox(X1, Z0, X1 + TW, GALERIA.z, 0, GALERIA.y - 0.3);
  wallBox(X1, GALERIA.z, X1 + TW, Z1 + TW, 0, GALERIA.patio);
  rects.push([X1, Z0 - 1, X1 + TW + 1, Z1 + 1]);
  // a parede da entrada: embaixo do patamar, pedra cheia; do patamar para cima, a da entrada (com o VÃO da grade da s17, à esquerda)
  wallBox(X0, Z1, X1, Z1 + TW, 0, PAT);
  rects.push([X0, Z1, X1, Z1 + TW + 1, PAT]); // (do chão, embaixo do patamar, a parede segura; de cima, a entrada)
  const VA = SALA.vao;
  // (cenógrafo) a BOCA do vão do Ensaio, do lado de cá: o vão da grade da s17 (`VA`, 2,2 m, o que o verificador confere) chega nela pela esquerda, e
  // ela se abre para a direita e para baixo, até o nível do patamar, em derrame (o túnel da s17 abre junto: c2ensaio.ts). Pelo vão reto, da grade
  // só se via a parede da esquerda; aberta assim, a balança fica no quadro de quem olha pela grade (o objetivo visto antes)
  const BOCA = { x0: VA.x - VA.w / 2, x1: -4.6, y0: PAT + 0.02, y1: VA.y + VA.h };
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT, h: TETO - PAT, wallMat: M.wall, uvScale: ST, thick: TW, holes: [{ x: (BOCA.x0 + BOCA.x1) / 2, y: BOCA.y0 - PAT, w: BOCA.x1 - BOCA.x0, h: BOCA.y1 - BOCA.y0 }] });
  // a PORTA no fundo (a leste), no chão: a saída do capítulo (abre com o dado de Peso na PLACA, depois do altar do Eco)
  // (sem o capítulo 3, o corredor da porta acaba na luz do fim da demonstração; com ?cap3=1 ele desemboca na descida «Até a Rocha», DESIGN.md §191)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: 0, h: TETO, lamps: 1, connected: CAP3, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', 0, X0, X1, Z0, Z1) });

  // ══ O PATAMAR (o bloco embaixo, a guarda) E A ESCADA (rente à parede da direita, desce 4 m) ══
  wallBox(PX0, PZ, X1, Z1, 0, PAT - 0.005, M.dressed);
  rects.push([PX0, PZ, X1, Z1, PAT]);
  {
    const RH = 1.01;
    const z = PZ + 0.13;
    const ax = PX0 + 0.05;
    const bx = ES.x0 - 0.26;
    const L = bx - ax;
    B.stone(L, 0.1, 0.26, M.dressed, (ax + bx) / 2, PAT + 0.05, z);
    const nP = Math.max(2, Math.round(L / 1.4));
    for (let k = 0; k <= nP; k++) B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, ax + L * (0.02 + (0.96 * k) / nP), PAT + 0.1 + (RH - 0.1) / 2, z));
    B.add(placed(new THREE.BoxGeometry(L, 0.06, 0.09), M.iron, (ax + bx) / 2, PAT + RH - 0.03, z));
    boxes.push({ min: V(ax, PAT, z - 0.13), max: V(bx, PAT + RH + 0.03, z + 0.13) });
    rects.push([ax - 0.02, PZ - 0.02, bx, PZ + 0.3]);
    // (a ponta da esquerda do patamar: a mesma guarda, ao longo dela)
    const zL = Z1 - PZ;
    B.stone(0.26, 0.1, zL, M.dressed, PX0 + 0.13, PAT + 0.05, (PZ + Z1) / 2);
    B.add(placed(new THREE.BoxGeometry(0.09, 0.06, zL), M.iron, PX0 + 0.13, PAT + RH - 0.03, (PZ + Z1) / 2));
    for (const zz of [PZ + 0.13, (PZ + Z1) / 2, Z1 - 0.1]) B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, PX0 + 0.13, PAT + 0.1 + (RH - 0.1) / 2, zz));
    boxes.push({ min: V(PX0, PAT, PZ), max: V(PX0 + 0.26, PAT + RH + 0.03, Z1) });
    rects.push([PX0 - 0.02, PZ, PX0 + 0.3, Z1]);
  }
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: PAT, n: ES.n }));
  const SX0 = ES.x0 - 0.26;
  boxes.push(...slopedWall(kit, { x0: SX0, z0: ES.zPe + 0.9, x1: ES.x0, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 12 }));
  rects.push([SX0 - 0.02, ES.zPe + 0.9, ES.x0 + 0.02, PZ + 0.3]);
  rects.push([ES.x0 - 0.1, ES.zPe + 0.3, ES.x0 + 0.02, ES.zPe + 0.9]);

  // ══ A ARMAÇÃO: quatro pilares, dois lintéis, as barras de ferro com os GANCHOS FIXOS dos V (em cima de cada prato) e o gancho da balança ══
  const PL = SALA.pilar;
  const LY = PL.h; // (o pé dos lintéis)
  for (const [x, z] of SALA.pilares) {
    B.stone(PL.w, PL.h, PL.w, M.drum, x, PL.h / 2, z);
    B.stone(PL.w + 0.4, 0.3, PL.w + 0.4, M.dressed, x, 0.15, z);
    B.stone(PL.w + 0.3, 0.25, PL.w + 0.3, M.dressed, x, PL.h - 0.125, z);
    kit.solid(new THREE.Box3(V(x - PL.w / 2 - 0.2, 0, z - PL.w / 2 - 0.2), V(x + PL.w / 2 + 0.2, PL.h, z + PL.w / 2 + 0.2)));
  }
  const ZF = SALA.pilares[0][1];
  const ZB = SALA.pilares[2][1];
  const XL = SALA.pilares[0][0];
  const XR = SALA.pilares[1][0];
  for (const z of [ZF, ZB]) boxes.push(stoneBeam(kit, B, M, [XL - 0.5, z], [XR + 0.5, z], LY, { h: 0.6, w: 0.7 }));
  // (cenógrafo) o BRONZE da armação: as sapatas e as cintas dos pilares, as braçadeiras dos lintéis, a peça do gancho (c2salao.ts). Rente às pedras,
  // dentro das caixas delas (3 a 4 cm), longe das tábuas das confirmadas e das tochas
  const BZ = bronzeMats();
  dressArmacao(B, BZ, { pilares: SALA.pilares, w: PL.w, h: PL.h, ly: LY, lh: 0.6, lw: 0.7, zf: ZF, zb: ZB, xl: XL, xr: XR, hookX: SALA.balanca.x, hookZ: SALA.balanca.z });

  // ══ A BALANÇA (pesoMovel.ts: a viga de cima em x; a da PENA em z, pendurada na ponta da direita) ══
  const PN = BA.pena;
  const root: MovelNo = { braco: BA.braco, thmax: BA.thmax, desce: BA.desce, l: { prato: 'C' }, r: { braco: PN.braco, thmax: PN.thmax, desce: PN.desce, eixo: 'z', l: { prato: 'A' }, r: { prato: 'B' } } };
  // (cenógrafo) a balança é de BRONZE: o motor monta a viga, o estribo, as bandejas e as correntes com o `iron`/`ironDark` que recebe; aqui eles são o
  // bronze gasto (claro nas bordas) e o corpo; e cada viga ganha a capa fundida (`dressBeam`), que gira com ela. Nada muda na regra nem nas caixas
  const MB = { ...M, iron: BZ.worn, ironDark: BZ.body };
  const movel = makeMovel(kit, ctx, MB, { x: BA.x, z: BA.z, hook: BA.hook, root, panY: BA.panY, pan: BA.pan, dadoDz: BA.dado_dz, seed: 1820, alto: BA.alto });
  dressBeam(movel.vigas[0].beam, BA.braco, BZ);
  dressBeam(movel.vigas[1].beam, BA.pena.braco, BZ);
  const P = movel.pratos as Record<PId, (typeof movel.pratos)[string]>;
  const PIDS: PId[] = ['A', 'B', 'C'];
  // as barras de ferro (em z, de lintel a lintel, embaixo deles) e os ganchos: os dos V, em `ganchoY`, e o da balança
  const ironBars: THREE.BufferGeometry[] = [];
  const bar = (x: number) => ironBars.push(new THREE.BoxGeometry(0.09, 0.1, ZF - ZB).toNonIndexed().translate(x, LY - 0.05, (ZF + ZB) / 2));
  const hookAt = (x: number, z: number, y: number) => {
    ironBars.push(new THREE.BoxGeometry(0.04, LY - 0.1 - y, 0.04).toNonIndexed().translate(x, (LY - 0.1 + y) / 2, z));
    ironBars.push(new THREE.TorusGeometry(0.06, 0.016, 4, 8).toNonIndexed().translate(x, y - 0.03, z));
  };
  const barXs = new Set<number>();
  bar(BA.x);
  hookAt(BA.x, BA.z, BA.hook + 0.06);
  const panAt = (id: PId) => P[id];

  // ── o CRIME, preso no prato C, com a LISA na frente ──
  const CR = SALA.crime;
  {
    const g = cestoFechado(M, CR.w, CR.h, CR.d, false);
    g.position.set(CR.dx, 0, CR.dz);
    P.C.g.add(g);
  }
  const crimeBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const placeCrime = () => {
    const p = P.C;
    crimeBox.min.set(p.x() + CR.dx - CR.w / 2, p.top(), p.z + CR.dz - CR.d / 2);
    crimeBox.max.set(p.x() + CR.dx + CR.w / 2, p.top() + CR.h, p.z + CR.dz + CR.d / 2 + 0.06);
  };
  placeCrime();
  const LI = SALA.lisa;
  const lisa = makeLisa(kit, ctx, { x: P.C.x() + CR.dx, y: BA.panY + CR.h * 0.5, z: P.C.z + CR.dz + CR.d / 2 + 0.005, nx: 0, nz: 1, w: CR.w - 0.06, h: LI.h, words: LI.w, size: LI.size, seed: 1831, mat: lisaMat() });

  // ── os CESTOS EM V ──
  const HK = SALA.ganchoY;
  const restFoot = BA.panY; // (o alto da bandeja com a balança no meio: onde o cesto assenta)
  const Lv = HK - (restFoot + CB.h + 0.06);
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
  const namePlate = (g: THREE.Group, w: number, h: number, d: number, word: string, x: number, y: number, z: number, seed: number) => {
    const PW = w * 0.78;
    const PH = h * 0.66;
    const pl = placed(new THREE.BoxGeometry(PW, PH, 0.02), plaqueMat(), 0, h * 0.48, d / 2 + 0.01);
    pl.userData.noCollide = true;
    g.add(pl);
    g.position.set(x, y, z);
    g.updateMatrixWorld(true);
    const ins = kit.inscribe({ words: [word], x, y: y + h * 0.48, z: z + d / 2 + 0.024, nx: 0, nz: 1, size: Math.min(0.22, h * 0.56), age: 0.12, seed, frame: true });
    for (const p of ins.panels) g.attach(p.mesh);
  };
  const vcs: VCesto[] = [];
  SALA.cestos.forEach((c, i) => {
    if (!('v' in c) || !c.v) return;
    const v = c.v as [PId, PId];
    const sp = c.spots as unknown as Record<string, [number, number]>;
    const spots: [[number, number], [number, number]] = [sp[v[0]], sp[v[1]]];
    const hooks = v.map((id, k) => V(panAt(id).x() + spots[k][0], HK, panAt(id).z + spots[k][1])) as [THREE.Vector3, THREE.Vector3];
    hooks.forEach((h) => {
      const bx = Math.round(h.x * 100) / 100;
      if (!barXs.has(bx)) (barXs.add(bx), bar(bx));
      hookAt(h.x, h.z, h.y);
    });
    const D = hooks[0].distanceTo(hooks[1]);
    const ring0 = hooks[0].clone().add(hooks[1]).multiplyScalar(0.5);
    ring0.y = HK - Math.sqrt(Math.max(0, Lv * Lv - (D / 2) ** 2));
    const g = cestoFechado(M, CB.w, CB.h, CB.d, true);
    kit.group.add(g);
    namePlate(g, CB.w, CB.h, CB.d, c.nome, ring0.x, ring0.y - 0.06 - CB.h, ring0.z, 1840 + i * 5);
    const mk = () => {
      const mat = ropeMat0().clone();
      const m = new THREE.Mesh(ropeGeo, mat);
      m.userData.noCollide = true;
      kit.group.add(m);
      return { m, mat };
    };
    const a = mk();
    const b = mk();
    vcs.push({
      nome: c.nome,
      peso: c.peso,
      v,
      spots,
      hooks,
      L: Lv,
      ring0,
      ring: ring0.clone(),
      g,
      legs: [a.m, b.m],
      legMat: [a.mat, b.mat],
      flames: [flameSprite(), flameSprite()],
      leg: ['ok', 'ok'],
      burnT: [0, 0],
      state: 'hang',
      pan: null,
      to: 0,
      off: [0, 0],
      t: 0,
      vy: 0,
      u0: V(0, -1, 0),
      box: { min: V(0, 0, 0), max: V(0, 0, 0) },
    });
  });
  const footOf = (c: VCesto) => c.ring.clone().add(V(0, -0.06 - CB.h, 0));
  const setVC = (c: VCesto) => {
    if (c.state === 'down' && c.pan) {
      const p = panAt(c.pan);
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

  // ── o CINCO e as duas PEDRAS, nos braços: a mão de ferro sai do gancho da ponta, para fora do prato (o C para a esquerda, A e B para a direita) ──
  const BR = SALA.braco;
  const bis: BItem[] = [];
  const braceMat = M.iron;
  const addBrace = (id: PId, side: -1 | 1) => {
    const p = panAt(id);
    const yb = p.drop - 0.14;
    const m = new THREE.Mesh(new THREE.BoxGeometry(BR.arm, 0.06, 0.06).translate((side * BR.arm) / 2, yb, 0), braceMat);
    m.userData.noCollide = true;
    m.castShadow = true;
    p.g.add(m);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08).translate(side * BR.arm, yb - 0.06, 0), M.ironDark);
    k.userData.noCollide = true;
    p.g.add(k);
  };
  const items: { nome: string; peso: number; pan: PId; w: number; h: number; d: number; cesto: boolean }[] = [
    ...SALA.cestos.filter((c) => 'braco' in c && c.braco).map((c) => ({ nome: c.nome, peso: c.peso, pan: (c as { braco: string }).braco as PId, w: CB.w, h: CB.h, d: CB.d, cesto: true })),
    ...SALA.pedras.map((p) => ({ nome: p.nome, peso: p.peso, pan: p.braco as PId, w: p.w, h: p.h, d: p.d, cesto: false })),
  ];
  items.forEach((it, i) => {
    const side: -1 | 1 = it.pan === 'C' ? -1 : 1;
    addBrace(it.pan, side);
    const p = panAt(it.pan);
    const foot = V(p.x() + side * BR.arm, p.top() + BR.y, p.z);
    let g: THREE.Group;
    if (it.cesto) {
      g = cestoFechado(M, it.w, it.h, it.d, true);
      kit.group.add(g);
      namePlate(g, it.w, it.h, it.d, it.nome, foot.x, foot.y, foot.z, 1870 + i * 5);
    } else {
      // a PEDRA: o bloco de pedra lavrada com o rótulo talhado na frente (GRANDE ou PEQUENO, a medida do capítulo) e a argola de ferro em cima
      g = new THREE.Group();
      const s = placed(new THREE.BoxGeometry(it.w, it.h, it.d), M.dressed, 0, it.h / 2, 0);
      s.castShadow = true;
      s.userData.noCollide = true;
      g.add(s);
      const r = placed(new THREE.TorusGeometry(0.045, 0.014, 5, 10), M.iron, 0, it.h + 0.05, 0);
      r.userData.noCollide = true;
      g.add(r);
      kit.group.add(g);
      g.position.copy(foot);
      g.updateMatrixWorld(true);
      const ins = kit.inscribe({ words: [it.nome], x: foot.x, y: foot.y + it.h * 0.5, z: foot.z + it.d / 2 + 0.012, nx: 0, nz: 1, size: Math.min(0.2, it.h * 0.62), age: 0.15, seed: 1880 + i * 3, frame: true });
      for (const pp of ins.panels) g.attach(pp.mesh);
    }
    const ropeMat = ropeMat0().clone();
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true;
    kit.group.add(rope);
    bis.push({ nome: it.nome, peso: it.peso, pan: it.pan, side, w: it.w, h: it.h, d: it.d, g, rope, ropeMat, flame: flameSprite(), state: 'hang', t: 0, vy: 0, foot, box: { min: V(0, 0, 0), max: V(0, 0, 0) } });
  });
  const braceTop = (b: BItem) => {
    const p = panAt(b.pan);
    return V(p.x() + b.side * BR.arm, p.top() + p.drop - 0.2, p.z);
  };
  const setBI = (b: BItem) => {
    if (b.state === 'hang' || b.state === 'burn') {
      const p = panAt(b.pan);
      b.foot.set(p.x() + b.side * BR.arm, p.top() + BR.y, p.z);
    }
    b.g.position.copy(b.foot);
    b.box.min.set(b.foot.x - b.w / 2, b.foot.y, b.foot.z - b.d / 2);
    b.box.max.set(b.foot.x + b.w / 2, b.foot.y + b.h + 0.04, b.foot.z + b.d / 2 + 0.02);
    const top = braceTop(b);
    if (b.state === 'hang' || b.state === 'burn') setRope(b.rope, b.foot.clone().add(V(0, b.h + 0.08, 0)), top);
    else setRope(b.rope, V(top.x, top.y - 0.35, top.z), top); // (queimada: sobra um toco no braço)
  };
  const resetBI = (b: BItem) => {
    b.state = 'hang';
    b.t = 0;
    b.vy = 0;
    b.flame.visible = false;
    b.ropeMat.color.setHex(0x8a7550);
    setBI(b);
  };
  bis.forEach(resetBI);
  {
    const m = new THREE.Mesh(mergeIron(ironBars), M.ironDark);
    m.userData.noCollide = true; // (alto, acima de tudo; o dado bate nas caixas abaixo)
    m.castShadow = true;
    kit.group.add(m);
    for (const x of barXs) boxes.push({ min: V(x - 0.05, LY - 0.1, ZB), max: V(x + 0.05, LY, ZF) });
    boxes.push({ min: V(BA.x - 0.05, LY - 0.1, ZB), max: V(BA.x + 0.05, LY, ZF) });
  }

  // ══ O QUE SE LÊ ══
  // as CONFIRMADAS: uma tábua de pedra em cada pilar, na face de fora (para o caminho em volta da armação), com moldura
  const TB = SALA.tabua;
  SALA.conf.forEach((f, i) => {
    const [x, z] = SALA.pilares[f.pilar];
    const nx = x < 0 ? -1 : 1;
    const fx = x + nx * (PL.w / 2);
    B.stone(0.08, TB.h, TB.w, M.dressed, fx + nx * 0.04, TB.y, z);
    B.stone(0.14, 0.07, TB.w + 0.1, M.dressed, fx + nx * 0.07, TB.y + TB.h / 2 + 0.035, z);
    B.stone(0.14, 0.07, TB.w + 0.1, M.dressed, fx + nx * 0.07, TB.y - TB.h / 2 - 0.035, z);
    boxes.push({ min: V(Math.min(fx, fx + nx * 0.14), TB.y - TB.h / 2 - 0.07, z - TB.w / 2 - 0.05), max: V(Math.max(fx, fx + nx * 0.14), TB.y + TB.h / 2 + 0.07, z + TB.w / 2 + 0.05) });
    kit.inscribe({ words: f.w, x: fx + nx * 0.085, y: TB.y, z, nx, nz: 0, size: TB.size, age: 0.12, seed: 1900 + i * 7, plaque: true });
  });
  // os BOATOS: tábuas gastas na parede da direita (depois da escada)
  const BO = SALA.boato;
  const boatoM = tabuaMat(1933);
  SALA.boatos.forEach((b, i) => {
    const w = b.w.length * 124 * (BO.size / 96) + (b.w.length - 1) * BO.size * 0.55 + 0.3;
    B.stone(0.06, BO.size * 2.6, w, boatoM, X1 - 0.03, BO.y, b.z); // (a pedra escura: a cal gasta lê nela; cenógrafo)
    kit.inscribe({ words: b.w, x: X1 - 0.065, y: BO.y, z: b.z, nx: -1, nz: 0, size: BO.size, age: BO.age, seed: 1930 + i * 7 });
  });
  // O ALTAR DO ECO (c2altareco.ts: o bloco com o nicho, a pedra que racha, a linha 2 a giz no tampo, o DE NOVO no fundo) e a LEI em cima dele, na
  // parede da esquerda. O volume é o mesmo do bloco de antes (SALA.altar)
  const AL = SALA.altar;
  // a PLACA da porta (a de sempre, peso.ts `pressurePlate`, com a mesma cara): escondida embaixo do chão até o dado dizer «PLACA» (no salão do
  // puzzle uma placa à vista seria uma peça a mais para testar; ela não é do puzzle)
  const PLC = { x: 0, z: Z0 + 1.9, half: 0.7, top: 0.07 };
  const altar = makeAltarEco(kit, ctx, { x0: X0, z: AL.z, w: AL.w, d: AL.d, h: AL.h, mat: M.dressed, plate: V(PLC.x, 0.1, PLC.z) });
  altar.begin(false);
  boxes.push(...altar.boxes);
  rects.push(...altar.rects);
  const plateG = new THREE.Group();
  {
    const side = lambert(null, 0x3a3638);
    const pm = new THREE.Mesh(new THREE.BoxGeometry(PLC.half * 2, PLC.top, PLC.half * 2), [side, side, lambert(plateTexture()), side, side, side]);
    pm.position.y = PLC.top / 2;
    pm.receiveShadow = true;
    plateG.add(pm);
    plateG.position.set(PLC.x, -PLC.top - 0.02, PLC.z);
    kit.group.add(plateG);
    kit.zone('plate', (x, z) => plateG.position.y > -0.01 && Math.abs(x - PLC.x) < PLC.half && Math.abs(z - PLC.z) < PLC.half);
  }
  const plateBox: Box = { min: V(PLC.x - PLC.half, -1, PLC.z - PLC.half), max: V(PLC.x + PLC.half, -0.9, PLC.z + PLC.half) };
  const plateFx = plateReveal(kit, PLC.x, PLC.z, PLC.half); // (cenógrafo) a junta escura em volta e o pó quando ela sobe: lê-se do altar, a 11 m
  {
    const L = SALA.lei;
    const w = L.w.length * 124 * (L.size / 96) + (L.w.length - 1) * L.size * 0.55 + 0.4;
    B.stone(0.06, L.size * 2.4, w, M.dressed, X0 + 0.03, L.y, AL.z);
    kit.inscribe({ words: L.w, x: X0 + 0.065, y: L.y, z: AL.z, nx: 1, nz: 0, size: L.size, age: 0.12, seed: 1960, plaque: true });
  }
  // os RÓTULOS (as pedrinhas da s15): CRIME ao lado do prato C, PENA ao lado da viga da PENA
  const RO = SALA.rotulos;
  for (const [w, [x, z]] of [['crime', RO.crime], ['pena', RO.pena]] as const) {
    B.stone(0.5, 0.95, 0.3, M.dressed, x, 0.475, z);
    B.stone(0.58, 0.08, 0.38, M.dressed, x, 0.99, z);
    kit.solid(new THREE.Box3(V(x - 0.29, 0, z - 0.19), V(x + 0.29, 1.03, z + 0.19)));
    kit.inscribe({ words: [w], x, y: RO.y, z: z + 0.155, nx: 0, nz: 1, size: RO.size, age: 0.12, seed: 1971 + w.length, frame: true });
  }
  // A PORTA: «PENA IGUAL CRIME CONFIRMADO» (acende quando tudo assenta) e «IGUAL TODOS CONFIRMADO», numa tábua em cima dela
  const PO = SALA.porta;
  // (cenógrafo) a tábua da porta, maior: lida do chão, de 6 a 10 m (de perto da armação), as duas linhas com 0,33 m de glifo, numa pedra escura
  // de 3,6 × 1,6 m em cima do arco (o texto e a ordem das linhas são os da SALA)
  const PA = { size: 0.33, y1: PO.y1 + 0.25, y2: PO.y2 + 0.2 };
  B.stone(3.6, 1.6, 0.06, tabuaMat(1985), 0, (PA.y1 + PA.y2) / 2, Z0 + 0.03);
  B.stone(3.76, 0.1, 0.14, M.dressed, 0, (PA.y1 + PA.y2) / 2 - 0.85, Z0 + 0.07); // (o peitoril embaixo dela)
  const portaIns = kit.inscribe({ words: PO.frase, x: 0, y: PA.y1, z: Z0 + 0.07, nx: 0, nz: 1, size: PA.size, age: 0.12, seed: 1981, frame: true });
  const portaLine = makeBurnLine(kit, portaIns, { size: PA.size, hold: () => ctx.dark() > 0.3, seed: 1983, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });
  kit.inscribe({ words: PO.todos, x: 0, y: PA.y2, z: Z0 + 0.07, nx: 0, nz: 1, size: PA.size, age: 0.12, seed: 1987, frame: true });

  // ══ A LUZ (cenógrafo, DESIGN.md §160 «A arte»). Três camadas: a MÁQUINA (as quatro tochas de dentro da armação e o LAMPIÃO DE CARGA na frente
  // dela, c2salao.ts: quente, de cima e dos cantos, a máquina inteira por igual; o ponto focal), a luz fria e fraca do vão (o poço de 28 m, de cima)
  // e as tochas DAS LEITURAS, cada uma acima do que se lê e a 1,6 m
  // ou mais dele: a das confirmadas nos pilares, uma em cima da tábua do meio dos boatos, uma em cima da lei (embaixo da escada de serviço, que leva a
  // fuligem), duas ao lado da tábua da porta. Os cantos ficam no escuro ══
  const flatBefore = new Set(kit.group.children); // (os decalques daqui em diante viram um desenho por material: `mergeFlatSince`)
  const torch = (x: number, y: number, z: number, nx: number, nz: number, ph: number, sw = 0.6, sh = 1.1) => {
    kit.torch(x, y, z, nx, nz, ph);
    kit.soot(x, y + 0.35, z, nx, nz, sw, sh);
  };
  for (const [x, z] of SALA.pilares) torch(x + (x < 0 ? -1 : 1) * (PL.w / 2 + 0.02), 2.9, z + (z > -7.8 ? 0.3 : -0.3), x < 0 ? -1 : 1, 0, x * 0.3 + z, 0.5, 0.8);
  // A ARMAÇÃO ACESA POR DENTRO: uma tocha na face de dentro de cada pilar, entre as duas cintas de bronze (a 4,4 m: acima de onde um arremesso
  // passa; e rente ao pilar, dentro da folga da caixa dele). As quatro acendem a máquina dos quatro cantos, por igual, e de cima (do Mirante) marcam
  // os cantos da armação com quatro chamas. Longe de toda escrita (a cartela mais perto fica a ~6 m)
  for (const [x, z] of SALA.pilares) torch(x - Math.sign(x) * (PL.w / 2 + 0.02), 4.4, z, -Math.sign(x), 0, x * 0.7 - z, 0.5, 1.0);
  torch(X1 - 0.05, 2.6, -4.5, -1, 0, 2.3);
  torch(X1 - 0.05, 3.5, SALA.boatos[1].z, -1, 0, 1.4, 0.7, 1.2); // os boatos: uma tocha em cima da tábua do meio, a 1,8 m dela, que alcança as três
  torch(X0 + 0.05, 3.9, SALA.altar.z, 1, 0, 1.1, 0.7, 1.4); // a lei (a escada passa a 5,4 m: a fumaça bate nela)
  torch(-2.75, 4.7, Z0 + 0.05, 0, 1, 0.7); // a porta
  torch(2.75, 4.7, Z0 + 0.05, 0, 1, 1.9);
  torch(2.5, PAT + 1.9, Z1 - 0.05, 0, -1, 2.7);
  // (o frio do vão, de cima, em cima do meio da máquina: sem ele o alto do salão vira um preto chapado; e é ele que acende os tampos das vigas e
  // das bandejas para quem olha lá de cima, da varanda do Mirante: «lá de cima, parecia menor», mas se vê)
  const fill = kit.light(0, 16, -7.8, 0x9eb0c4, 16);
  fill.range = 22;
  kit.contact(BA.x, BA.z, 9, 5);
  for (const [x, z] of SALA.pilares) kit.contact(x, z, 2.4, 2.4);
  const salaoUpd: ((dt: number, t: number) => void)[] = [];
  buildSalao(kit, M, { boxes, rects, upd: salaoUpd, pat: PAT, pz: PZ, px0: PX0, stairX0: ES.x0 });
  mergeFlatSince(kit, flatBefore);

  // (o bronze da armação, peças pequenas espalhadas nos quatro pilares, não projeta sombra: no lote, a caixa dele cobre a armação inteira e cada luz
  // com sombra o redesenhava seis vezes; cenógrafo, desempenho)
  for (const m of B.flush(kit)) if (m.material === BZ.body || m.material === BZ.worn || m.material === BZ.dark) m.castShadow = false;
  kit.bake();

  // as caixas do dado (o motor e a mira de Fogo usam as mesmas; as dos pratos, dos cestos e das pedras andam com eles)
  const ALLB: Box[] = [...boxes, ...kit.boxes, ...movel.boxes, crimeBox, ...vcs.map((c) => c.box), ...bis.map((b) => b.box), plateBox];

  // ══ O ESTADO ══
  type Fase = 'livre' | 'pesa' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let solved = false;
  let solvedAt = -1;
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
  // A PLACA DA PORTA (depois do altar): sobe quando o dado diz «PLACA»; o dado de Peso parado nela, com o Eco já ganho, abre a porta (e ela fica
  // aberta). `entrou`: o jogador esteve dentro do salão desde que a sala montou (um jogo carregado no vão da porta, depois do cartão, não recomeça
  // o fim antes de ele dar um passo para dentro)
  let plateK = 0;
  let plateDown = false;
  let plateOpen = false;
  let entrou = false;
  const onPlate = () => {
    const p = ctx.die.pos;
    return plateK > 0.95 && Math.abs(p.x - PLC.x) < PLC.half + 0.05 && Math.abs(p.z - PLC.z) < PLC.half + 0.05 && p.y < PLC.top + ctx.die.R + 0.1;
  };
  altar.onPlateDone(() => plateOpen);
  const gate = shotGate(ctx.die);
  const quieto = () => vcs.every((c) => (c.state === 'hang' || c.state === 'down' || c.state === 'chao') && !c.leg.includes('burn')) && bis.every((b) => b.state === 'hang' || b.state === 'chao');
  const loads = () => {
    const L: Record<PId, number> = { A: 0, B: 0, C: CR.peso };
    for (const c of vcs) if (c.state === 'down' && c.pan) L[c.pan] += c.peso;
    for (const b of bis) if (b.state === 'hang' || b.state === 'burn') L[b.pan] += b.peso;
    for (const id of PIDS) P[id].load = L[id];
  };
  loads();
  // AS CORDAS: cada perna de V (`nome:0`, `nome:1`) e a corda de cada coisa de braço (`nome`); o segmento de cada uma agora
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
        if (c.leg[k] !== 'ok') continue;
        if (c.state === 'fall' || c.state === 'chao') continue;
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
    ctx.sfx('ignite', `bgrande-${id}`);
    return true;
  };
  // a perna `k` acabou de queimar: o cesto balança para o gancho da outra e assenta no prato dela; sem as duas, cai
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
    loads();
    placeCrime();
    fase = 'livre';
    ft = 0;
    readT = 0;
    failT = -1;
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : '';
    if (d.state === 'hand') {
      lock = '';
      touchId = '';
      releaseDie = false;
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
        const p = panAt(c.v[c.to]);
        const H = c.hooks[c.to];
        const end = V(p.x() + c.off[0], p.top() + CB.h + 0.06, p.z + c.off[1]);
        const u1 = end.clone().sub(H).normalize();
        const u = c.u0.clone().lerp(u1, e).normalize();
        c.ring.copy(H).addScaledVector(u, H.distanceTo(end) * (1 - e) + c.L * e);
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
          b.state = 'chao';
          ctx.sfx('weightDown');
        }
      }
      setBI(b);
    }
    // ── a corda sob a mira clareia (a ajuda de execução) ──
    for (const c of vcs) for (const k of [0, 1] as const) if (c.leg[k] === 'ok') c.legMat[k].color.setHex(aimId === `${c.nome}:${k}` ? 0xe0b878 : 0x8a7550);
    for (const b of bis) if (b.state === 'hang') b.ropeMat.color.setHex(aimId === b.nome ? 0xe0b878 : 0x8a7550);
    aimId = '';
    // ── a balança e o julgamento (L2: só sim ou não) ──
    loads();
    movel.update(dt);
    placeCrime();
    if (fase === 'livre' && !solved) {
      const on = movel.dieOn();
      const parado = !releaseDie && on !== null && d.state === 'rest' && d.face === 2;
      if (parado && quieto()) {
        readT += run;
        if (readT > TQ.leitura) {
          readT = 0;
          ft = 0;
          movel.dieFrozen = on;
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
        fase = 'certo';
        solved = true;
        solvedAt = 0;
        ctx.sfx('piece');
        portaLine.set(true); // (a Casa aceitou: a frase da porta acende; a porta espera o altar do Eco e a placa)
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        ctx.recusa({ secs: TQ.escuro }); // (L3: no escuro o motor chama o `recomecar` da sala)
      }
    }
    lisa.update();
    portaLine.update(ctx.paused() ? 0 : dt, t);
    if (solvedAt >= 0) solvedAt += dt;
    // ── o altar do Eco (racha depois que a Casa aceitou) e a placa da porta ──
    altar.update(dt, solved);
    const pz = ctx.player.pos.z;
    if (pz > Z0 + 1) entrou = true;
    const up = solved && altar.done() && altar.placa() ? 1 : 0;
    if (up && plateK === 0) ctx.sfx('plateRise');
    plateK = Math.min(1, Math.max(0, plateK + (up ? dt / 1.2 : -dt)));
    const e = plateK * plateK * (3 - 2 * plateK);
    plateG.position.y = (-PLC.top - 0.02) * (1 - e);
    plateFx(plateK, dt);
    plateBox.min.y = plateK > 0.95 ? 0 : -1;
    plateBox.max.y = plateK > 0.95 ? PLC.top : -0.9;
    const pressed = d.state === 'rest' && d.face === 2 && onPlate();
    if (pressed && !plateDown) {
      ctx.sfx('plate');
      if (!plateOpen && solved && altar.done()) {
        plateOpen = true;
        ctx.sfx('door');
        door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      }
    }
    plateDown = pressed;
    doorK += ((plateOpen ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  // a mira de Fogo: a corda mais perto do raio (ajuda de EXECUÇÃO: só clareia a corda apontada e leva o arremesso até ela). O dado de Fogo sobe uns
  // 2,3 m acima da mão (8,5 m/s, gravidade 16: `PHYS[3]` em scene.ts), e as pernas dos V sobem até os ganchos, a 6,2 m: o arremesso vai ao ponto
  // ALCANÇÁVEL da corda mais perto do que se aponta (perto do cesto, fora do nó onde as duas pernas se juntam; com a mira, a trava do arremesso
  // decide qual perna queima: a que clareou). Uma corda sem ponto alcançável daqui não clareia (como «Longe demais»)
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
  // o arco do arremesso (o mesmo de `arcTo` em scene.ts) não bate em nada no caminho: a mira só acende onde o dado chega (atravessar o cesto do
  // CRIME, um prato, um pilar ou um cesto pendurado não é tiro). O dado sai da MÃO (`handWorld` em engine/die.ts: 0,6 m na direção do olhar,
  // 0,3 m à direita, 0,26 m abaixo do olho)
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
    const T = X / vh;
    const N = Math.max(6, Math.ceil(X / 0.15));
    const R = 0.24;
    // (desempenho, o mesmo teste: só as caixas que encostam no volume do arco, com a folga do raio; a escada de serviço e as paredes ficam fora)
    const tApex = Math.max(0, Math.min(T, vy / FG));
    const yTop = Math.max(st.y, q.y, st.y + vy * tApex - (FG * tApex * tApex) / 2);
    const ax0 = Math.min(st.x, q.x) - R;
    const ax1 = Math.max(st.x, q.x) + R;
    const az0 = Math.min(st.z, q.z) - R;
    const az1 = Math.max(st.z, q.z) + R;
    const ay0 = Math.min(st.y, q.y) - R;
    const near = ALLB.filter((b) => b.max.x > ax0 && b.min.x < ax1 && b.max.z > az0 && b.min.z < az1 && b.max.y > ay0 && b.min.y < yTop + R);
    for (let k = 0; k < N; k++) {
      const tt = (k / N) * T;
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
        // o ponto mais perto entre o raio e o segmento (de `a`, a argola, a `b`, o gancho)
        const u = dir.clone().normalize();
        const w = c.b.clone().sub(c.a);
        const w0 = o.clone().sub(c.a);
        const Bq = u.dot(w);
        const C = w.dot(w);
        const Dq = u.dot(w0);
        const E = w.dot(w0);
        const den = C - Bq * Bq;
        if (den < 1e-8) continue;
        const s0 = Math.max(0, Math.min(1, (E - Bq * Dq) / den));
        const q0 = c.a.clone().addScaledVector(w, s0);
        const t0 = q0.clone().sub(o).dot(u);
        if (!(t0 > 0.3 && t0 < 14)) continue;
        if (o.clone().addScaledVector(u, t0).distanceTo(q0) > 0.22) continue; // (a mira está na corda)
        // o ponto alcançável mais perto: descendo do apontado para a argola (a corda desce do gancho até o cesto)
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

  const solucao = () => {
    // resolvida: os cestos do V nos pratos da resposta, o CINCO e o GRANDE no chão, o PEQUENO pendurado; o dado pesou no C; tudo no meio
    for (const c of vcs) {
      const to = (SALA.solucao.v as Record<string, PId>)[c.nome];
      const j = c.v.indexOf(to) as 0 | 1;
      c.leg = [j === 0 ? 'ok' : 'gone', j === 1 ? 'ok' : 'gone'];
      c.state = 'down';
      c.pan = to;
      c.off = c.spots[j];
      setVC(c);
    }
    for (const b of bis) {
      if (SALA.solucao.fica.includes(b.nome)) continue;
      b.state = 'chao';
      b.foot.y = 0;
      setBI(b);
    }
    loads();
    movel.dieFrozen = SALA.solucao.dado;
    movel.force([0, 0], false);
    movel.show = true;
    placeCrime();
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__balancaGrande = {
      state: () => ({
        fase,
        solved,
        door: +doorK.toFixed(2),
        lida: lisa.done(),
        dieOn: movel.dieOn(),
        locked: movel.locked,
        load: { A: P.A.load, B: P.B.load, C: P.C.load },
        v: vcs.map((c) => `${c.nome}:${c.state}${c.pan ? '>' + c.pan : ''}:${c.leg.join(',')}`),
        b: bis.map((b) => `${b.nome}:${b.state}`),
      }),
      // (testes) o ponto do meio de uma corda (local da sala): `nome:0`/`nome:1` (as pernas do V, na ordem de `v`) ou o nome da coisa de braço
      corda: (id: string) => {
        const c = cordas().find((q) => q.id === id);
        return c ? c.a.clone().lerp(c.b, 0.5).toArray() : null;
      },
      pan: (id: PId) => [P[id].x(), P[id].top(), P[id].z + BA.dado_dz],
      aim: () => lastAim, // (testes) a corda que a mira de Fogo apontou por último
      mira: () => ({ id: lastAim, pt: lastPt, t: +(clock - lastAimT).toFixed(2) }),
      die: () => [...ctx.die.pos.toArray().map((v) => +v.toFixed(3)), ctx.die.state, lock, touchId], // (testes) o dado, local da sala
      ropes: () => cordas().map((c) => ({ id: c.id, a: c.a.toArray(), b: c.b.toArray() })),
      lisa: () => [P.C.x() + CR.dx, BA.panY + CR.h * 0.5, P.C.z + CR.dz + CR.d / 2 + 0.06],
      altar: () => altar.debug(),
      crackAltar: () => altar.crack(),
      plate: () => ({ k: +plateK.toFixed(2), down: plateDown, open: plateOpen, at: [PLC.x, PLC.top, PLC.z], entrou }),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Balança Grande',
    // (narrador, 06/12: ele já viu esta balança de cima, do Mirante e da grade do Ensaio; de perto, ela é maior. Compara com a memória, não descreve
    // a tela, e não diz nada das cordas nem da conta (o «pende» do provisório apontava para o que se queima). Força 0; docs/cap2/textos.md, s18)
    subtitle: T('Lá de cima, parecia menor.', 'From up there, it looked smaller.', 'Desde arriba parecía más pequeña.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT,
    exitDy: 0,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, PAT, Z1 - 0.8),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 14, far: 46 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: ALLB,
    sockets: movel.sockets,
    interactables: altar.interactables,
    // o VÃO da grade da s17 (na parede da entrada, à esquerda, 4,7 m acima do chão): por ele se vê o desvio do Ensaio
    // (a galeria do Mirante lá em cima NÃO é desenhada daqui, por desempenho: c2salao.ts põe a boca dela no escuro; do Mirante, sim, a s18 se vê)
    views: [{ room: 'O Ensaio', box: [BOCA.x0, BOCA.y0, Z1 - 0.1, BOCA.x1, BOCA.y1, Z1 + TW + 0.1] }],
    ambience: salaoAmbience(), // (o som do salão de 28 m: c2salaoSom.ts)
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...movel.rects];
      if (feetY > PAT - 1) out.push(...entrance.rects());
      // (o cesto pendurado baixo, no vão entre A e B, segura quem passa)
      for (const c of vcs) if (c.state === 'hang' && c.box.min.y < 1.9) out.push([c.box.min.x - 0.1, c.box.min.z - 0.1, c.box.max.x + 0.1, c.box.max.z + 0.1]);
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
      if (z > PZ && x > PX0) return f < PAT - 1.2 ? 0 : PAT;
      if (x > ES.x0 && z > ES.zPe && z <= ES.zTop) return f < stairY(z) - 1.2 ? 0 : stairStep(z);
      return 0;
    },
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      if (z > PZ && x > PX0) return y > PAT - 0.6 ? PAT : 0;
      if (x > ES.x0 && z > ES.zPe && z <= ES.zTop) return y > stairY(z) - 0.6 ? stairStep(z) : 0;
      return 0;
    },
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso num prato (o pedido de julgamento) fica até ser recolhido; depois da recusa, volta
    holdsDie: () => (!releaseDie && ctx.die.face === 2 && movel.dieOn() !== null) || plateDown,
    // o fim do capítulo 2 (com a passagem 2→3 do motor): a porta aberta pela placa e o jogador dentro do vão dela
    exitReached: () => solved && plateOpen && entrou && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x) < 1.2,
    // (a passagem 2→3, engine/passage.ts) no tremor da Casa, o olhar volta para a balança: os pratos oscilam e voltam ao IGUAL
    fecho: {
      olhar: V(BA.x, BA.panY + 1.4, BA.z),
      pende: () => {
        if (solved) movel.force([0.035, -0.035], false);
      },
    },
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of salaoUpd) f(dt, t);
      update(dt, t);
    },
    // (L3, DESIGN.md §159) a recusa: as cordas refeitas, os cestos e as pedras de volta, a balança travada no meio; a lisa lida continua lida
    recomecar: () => {
      resetAll();
      releaseDie = true;
    },
    estado: () => ({ v: vcs.map((c) => `${c.nome}:${c.state}:${c.leg.join(',')}`), b: bis.map((b) => `${b.nome}:${b.state}`), fase, solved, locked: movel.locked }),
    reset() {
      resetAll();
      solved = false;
      releaseDie = false;
      solvedAt = -1;
      doorK = 0;
      door.setOpen(0);
      portaLine.set(false, true);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      altar.begin(false);
      plateK = 0;
      plateDown = plateOpen = false;
    },
    // (o salvo: a balança resolvida. O altar vem do marco `eco`: sem ele, a pedra rachada à espera; com ele, o nicho aberto, a placa em cima e a
    // porta aberta)
    skip() {
      solucao();
      fase = 'certo';
      solved = true;
      portaLine.set(true, true);
      solvedAt = 99;
      altar.begin(true);
      const eco = altar.done();
      plateK = eco ? 1 : 0;
      plateOpen = eco;
      doorK = eco ? 1 : 0;
      door.setOpen(doorK);
      door.lampMats.forEach((m) => m.color.setHex(eco ? 0xff7a2e : 0x120f18));
    },
    isSolved: () => solved,
    // (§273) o altar em cena: da sala resolvida até a face nova falar, o dado não faz perguntas
    semPergunta: () => solved && !(altar.done() && altar.placa()),
    dispose() {},
  };
}

function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
function mergeIron(gs: THREE.BufferGeometry[]) {
  // (as barras e os ganchos numa malha só; sem uv, como a corrente da s17)
  for (const g of gs) if (g.attributes.uv) g.deleteAttribute('uv');
  const out = mergeGeometries(gs)!;
  gs.forEach((g) => g.dispose());
  return out;
}
