// CAPÍTULO 2 · SALA 7 · A BALANÇA ACESA (refeita pela régua em 06/12: DESIGN.md §169, docs/DIFICULDADE.md §18; `tools/verify_c2_balanca_acesa.mjs`;
// a 1ª versão, §132). Fogo + Peso: o canto sudeste do salão de pesos, no subsolo fundo (o furo da face 4 fica no meio da sala, à direita).
// Uma balança de pratos por cima (`pesoRoberval.ts`), travada pelo ferrolho. Sobre as bacias, SETE braseirinhos de ferro PENDURADOS por cordas
// que descem até a boca deles (quatro sobre a da esquerda, três sobre a da direita; o tamanho é o peso, PEQUENO 1 e GRANDE 2; o número talhado
// no corpo é o NOME; dois não têm nome). O Fogo derruba um braseiro de DOIS jeitos: nas brasas, ele acende, a corda queima na boca e ele cai
// ACESO na areia; na corda à vista, acima da argola (o gesto das pedras da s5), a corda arrebenta ali e ele cai APAGADO. Caído apagado, o Fogo
// ainda o acende na areia. A balança pesa o que CAIU; a lei conta o que ARDE (as frases falam do fogo): duas condições sobre dois conjuntos que
// só o jeito de derrubar separa. A porta não diz quantos: na cartela, «IGUAL CONFIRMADO»; na moldura, a lei «TRÊS BOATO IGUAL VERDADE
// CONFIRMADO» e cinco boatos («DOIS E CINCO», «TRÊS E CINCO», «QUATRO E CINCO», «ACENDER CINCO BRASEIRO», «ACENDER TRÊS PEQUENO BRASEIRO»: o
// número antes da coisa é quantidade, depois dela é nome, na mesma parede).
// O dado de Peso parado numa bacia, com nada caindo, pede o julgamento (L2, §159: só sim ou não). Aceito: o ferrolho corre, a balança assenta no
// meio e os boatos verdadeiros acendem; recusado: ctx.recusa, e no escuro a sala volta ao começo (L3).
// Solução (o verificador prova): acender nas brasas o DOIS, o CINCO, o TRÊS e o QUATRO; arrebentar a corda do pequeno sem nome da direita (cai
// apagado); o UM e o pequeno sem nome da esquerda ficam; o dado de Peso na bacia da ESQUERDA (2 + 1 + 2 = 2 + 1 + 2).
// A ARTE (cenógrafo, DESIGN.md §132.1 e §169.1): a CASA DA PESAGEM. Uma sala de verga, como as outras do capítulo: as vigas de pedra correm de
// parede a parede e a mais grossa, a VIGA DA BALANÇA, segura a régua de ferro de onde pendem os sete braseiros (§169.1: a bacia grande forjada,
// a corda torcida, a chaminha e a ponta solta, a parede da porta com as pilastras e o banco de espera, sem escrita). A balança assenta numa laje de pedra
// lavrada e seca (o fogo cai ali); atrás dela, a moldura é uma estela com pé e contrafortes. O furo fica à direita, com a chuva e o limo; no
// canto da entrada à direita, o nicho FECHADO da folha p21, com as duas placas e o dado de pedra (o segredo: o dado de Peso na placa vazia, do
// lado do de pedra, abre o nicho); no da esquerda, quem passou (a vela, a contagem) e o rolo de corda de reserva da Casa.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, narrowHole, perMeter, pesoMats, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeRoberval } from '../pesoRoberval';
import { makePlate } from '../pesoFisica';
import { FLAME_H, FLAME_W, stainTexture } from '../textures';
import { shotGate } from './shell';
import { traces } from './dress';
import { PLANTA_ON, planDoors } from '../plan';
import type { Inscription } from '../inscription';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

const RV = 5.0; // (a arte) o teto que se VÊ: as vigas ficam entre o teto do dado (SALA.sala.TETO) e ele; o dado bate no de sempre
const ROPE = 0x9c937a; // (a corda de cânhamo, cinza-palha: a de antes, 0x8a7550, caía no vermelho da paleta e lia como sangue)

// ── A SALA (tools/verify_c2_balanca_acesa.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z). `lado` -1 = a bacia da esquerda; `dx` = do centro da bacia;
// `dz` = os braseiros, atrás do centro da bacia (a metade da frente fica para o dado, em `dado_z`); `pendura` = o pé dos braseiros pendurados.
// `nome` null = um braseiro sem nome (nenhuma frase o cita: só as frases de quantidade o contam). `boatos[].k`: «E» (os dois ardem), «Q» (n ardem),
// «QP» (n pequenos ardem); `pos` = [coluna, linha] na moldura. `corda.acima` = de onde a corda à vista começa, acima da argola; `solucao.estado`:
// «aceso» (caiu ardendo), «apagado» (caiu pela corda), «-» (fica pendurado).
// prettier-ignore
const SALA = {"sala":{"RX":8,"Z1":2,"Z0":-14,"TETO":4.4},"furo":[4,-7],"balanca":{"x":-2.5,"z":-8.0,"arm":1.6,"panR":1.1,"panY":0.8,"thmax":0.11,"cartela":1.05},"braseiros":[{"id":"n1","nome":"n1","lado":-1,"tam":"P","dx":-0.71},{"id":"n2","nome":"n2","lado":-1,"tam":"G","dx":-0.2},{"id":"n5","nome":"n5","lado":-1,"tam":"P","dx":0.31},{"id":"xe","nome":null,"lado":-1,"tam":"P","dx":0.71},{"id":"n4","nome":"n4","lado":1,"tam":"G","dx":-0.51},{"id":"xd","nome":null,"lado":1,"tam":"P","dx":0},{"id":"n3","nome":"n3","lado":1,"tam":"G","dx":0.51}],"dz":-0.3,"dado_z":0.55,"pendura":2.4,"aro":0.16,"aroG":0.2,"tam":{"P":{"r":0.17,"h":0.24,"peso":1},"G":{"r":0.28,"h":0.4,"peso":2}},"dado":2,"fiel":["igual","conf"],"boatos":[{"k":"E","a":"n2","b":"n5","w":["n2","e","n5","boato"],"pos":[-1,0]},{"k":"Q","n":5,"w":["acender","n5","brasa","boato"],"pos":[1,0]},{"k":"E","a":"n3","b":"n5","w":["n3","e","n5","boato"],"pos":[-1,1]},{"k":"QP","n":3,"w":["acender","n3","pequeno","brasa","boato"],"pos":[1,1]},{"k":"E","a":"n4","b":"n5","w":["n4","e","n5","boato"],"pos":[-1,2]}],"lei":{"k":3,"w":["n3","boato","igual","verdade","conf"]},"moldura":{"x":-2.5,"z":-9.475,"lei":2.56,"leiSize":0.25,"linhas":[2.24,1.92,1.6],"col":0.95,"size":0.22,"w":3.9,"h":2.75,"d":0.25},"chamaCaida":{"P":0.2,"G":0.28},"leitura":[-2.5,-6.0],"frente":0.5,"corda":{"acima":0.06,"hit":0.1,"mira":0.18},"solucao":{"estado":{"n1":"-","n2":"aceso","n5":"aceso","xe":"-","n4":"aceso","xd":"apagado","n3":"aceso"},"lado":"esq"},"tempo":{"corda":0.8,"queda":0.45,"leitura":0.6,"pesa":1.4,"conta":0.75},"p21":{"nz":-0.25,"x":6.95,"half":0.36,"dz":0.47,"pedra":1,"espera":1.0}}; // fim da SALA

// hang: pendurado · lit: aceso nas brasas, a corda queimando na boca · cut: a corda à vista queimando no ponto do Fogo · fall: caindo · down: na areia
type PState = 'hang' | 'lit' | 'cut' | 'fall' | 'down';
interface Pend {
  i: number;
  id: string;
  x: number;
  z: number;
  r: number;
  h: number;
  ring: number; // a altura da argola acima do pé (a corda à vista começa logo acima dela)
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  glow: THREE.Sprite;
  light: Emitter;
  coal: THREE.MeshLambertMaterial;
  label: Inscription | null;
  ropeTex: THREE.Texture; // (a torção: a repetição segue o comprimento)
  cutFlame: THREE.Sprite; // a chaminha na corda, onde o Fogo a pegou
  cutGlow: THREE.Sprite; // (o brilho em volta dela)
  sleeve: THREE.Mesh; // (a corda torrando no ponto do toque)
  tip: THREE.Group; // a ponta queimada da corda que ficou na régua, com a brasa
  emberM: THREE.MeshBasicMaterial; // (as duas brasas da corda: a de cima e a da ponta solta; esfriam juntas)
  stubs: THREE.Mesh[]; // a ponta solta que cai com ele (caído pela corda): o lance até o lábio e o que pende por fora
  stubEmber: THREE.Mesh;
  side: number; // (para que lado a ponta solta tomba)
  stubL: number; // (o comprimento dela: da argola ao ponto do toque)
  flopT: number; // (o tempo desde que ela tombou; -1 = ainda não)
  emberT: number; // (o tempo desde que a corda arrebentou: a brasa esfria)
  state: PState;
  burning: boolean; // arde (aceso nas brasas, ou aceso depois, já na areia)
  waitHand: boolean; // (acabou de pegar fogo: a corda só começa a queimar com o dado de volta na mão, o fim da cena do dado queimando)
  t: number;
  cutY: number; // (pela corda) a altura em que o Fogo a pegou
  y: number; // o deslocamento (para baixo) desde o alto
  vy: number;
  box: Box;
}

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
// a AREIA espalhada no chão (decalque): grãos claros e escuros em pontilhado, mais densos no meio e soltos na borda (a cor da areia das bacias)
let sandT: THREE.CanvasTexture | null = null;
function sandTexture() {
  if (sandT) return sandT;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  let s0 = 977;
  const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5 + Math.sin(y * 0.4) * 2, (y - 15.5) * 1.3) / 15;
      if (rnd() > 1.05 - d * 1.1 || d > 1) continue;
      g.fillStyle = rnd() < 0.7 ? '#8a7d62' : rnd() < 0.5 ? '#a49676' : '#6a604c';
      g.fillRect(x, y, 1, 1);
    }
  sandT = new THREE.CanvasTexture(c);
  sandT.magFilter = sandT.minFilter = THREE.NearestFilter;
  sandT.colorSpace = THREE.SRGBColorSpace;
  return sandT;
}

// (§169.1) a TORÇÃO da corda: listras em diagonal, claras e escuras, que se repetem a cada 6 cm. De perto ela é corda torcida (não um cabo
// liso, nem uma vara); de longe, a mesma palha de antes. Em tons de cinza: a cor (a palha, o clarão da mira, a queimada) vem do material
let twistT: THREE.CanvasTexture | null = null;
const TWIST = 0.06; // (m por volta)
function twistTexture() {
  if (twistT) return twistT;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 4;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const k = (x + y) % 4;
      g.fillStyle = k === 0 ? '#ffffff' : k === 1 ? '#e6e6e6' : k === 2 ? '#b4b4b4' : '#c8c8c8';
      g.fillRect(x, y, 1, 1);
    }
  twistT = new THREE.CanvasTexture(c);
  twistT.magFilter = twistT.minFilter = THREE.NearestFilter;
  twistT.wrapS = twistT.wrapT = THREE.RepeatWrapping;
  twistT.colorSpace = THREE.SRGBColorSpace;
  return twistT;
}

export function buildC2BalancaAcesa(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(770);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { RX, Z1, Z0, TETO: RH } = SALA.sala;
  const BA = SALA.balanca;
  const MO = SALA.moldura;
  const [HX, HZ] = SALA.furo;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('A Balança Acesa'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('A Balança Acesa: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok

  // ══ O CHÃO, O TETO (com o furo da face 4) E AS PAREDES ══
  kit.add(floorPlane(-RX, RX, Z0, Z1, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  // (a arte) o teto que se VÊ sobe para RV: as vigas ficam entre RH e RV, acima de onde o dado chega (ele bate no teto invisível de sempre, RH)
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RV, [[HX, HZ]], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RV);
  wallBox(RX, Z0, RX + TW, Z1, RV);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  for (const zc of [Z1 + TW / 2, Z0 - TW / 2]) B.stone(2 * (RX + TW), RV - RH, TW, M.wall, 0, (RH + RV) / 2, zc); // (o pano de parede acima das duas portas, até o teto novo)
  // o furo (um dos quatro da face 4: `skyHoles`) e o que a água fez embaixo dele
  narrowHole(kit, HX, HZ, RV, { r: 0.5, tube: 3.4, floorY: 0, light: 14 });
  shallowPool(kit, HX + 0.1, 0, HZ + 0.15, 0.9, 0.7, 11, 0.3);
  wetPatch(kit, HX, 0, HZ, 1.9, 1.5, 12, 0.2);

  // ══ A BALANÇA ══
  const bal = makeRoberval(kit, ctx, B, M, { x: BA.x, z: BA.z, arm: BA.arm, panR: BA.panR, panY: BA.panY, thmax: BA.thmax, cartela: BA.cartela, dadoZ: SALA.dado_z, words: SALA.fiel, seed: 771, forja: true });
  const conf = bal.words.cartela.panels[1];

  // ══ A MOLDURA (atrás da balança): a lei em cima, os cinco boatos em duas colunas ══
  const mz = MO.z - MO.d / 2;
  B.stone(MO.w, MO.h, MO.d, M.dressed, MO.x, MO.h / 2, mz);
  B.stone(MO.w + 0.12, 0.08, MO.d + 0.1, M.dressed, MO.x, MO.h + 0.04, mz);
  boxes.push({ min: V(MO.x - MO.w / 2, 0, MO.z - MO.d), max: V(MO.x + MO.w / 2, MO.h + 0.08, MO.z) });
  // (o jogador não passa entre a balança e a moldura: um bloco só, da frente dos pratos até o fundo da moldura)
  rects.push([MO.x - MO.w / 2, MO.z - MO.d, MO.x + MO.w / 2, BA.z - BA.panR, MO.h + 0.1]);
  const WZ = MO.z + 0.012;
  const lei = kit.inscribe({ words: SALA.lei.w, x: MO.x, y: MO.lei, z: WZ, nx: 0, nz: 1, size: MO.leiSize, age: 0.12, seed: 781, plaque: true });
  // (os cinco boatos em duas colunas e três linhas: `pos` = [coluna, linha])
  const boatos = SALA.boatos.map((b, k) =>
    kit.inscribe({ words: b.w, x: MO.x + b.pos[0] * MO.col, y: MO.linhas[b.pos[1]], z: WZ, nx: 0, nz: 1, size: MO.size, age: 0.18, seed: 783 + k * 2, lead: true }),
  );
  // (a arte) a ESTELA: o pé de pedra lavrada (um degrau em volta), dois contrafortes nas costas e o DIVISOR talhado entre as duas colunas de
  // boatos (de longe, os dois boatos de uma linha quase se emendavam). O divisor é um filete em relevo, só na vertical e sem tocar a borda nem a
  // lei: uma linha que fechasse uma caixa em volta de uma coluna leria como moldura talhada, a marca de CONFIRMADO. O lugar dele sai das próprias
  // escritas (o meio do vão entre as colunas; o `lead` puxa as duas um pouco para a direita), e ele fica abaixo da lei
  {
    const zb = MO.z - MO.d;
    B.stone(MO.w + 0.24, 0.2, MO.d + 0.32, M.dressed, MO.x, 0.1, mz);
    rects.push([MO.x - MO.w / 2 - 0.12, zb - 0.16, MO.x + MO.w / 2 + 0.12, MO.z + 0.16, MO.h + 0.1]);
    boxes.push({ min: V(MO.x - MO.w / 2 - 0.12, 0, zb - 0.16), max: V(MO.x + MO.w / 2 + 0.12, 0.2, MO.z + 0.16) });
    for (const s of [-1, 1]) {
      const cx = MO.x + s * (MO.w / 2 - 0.35);
      B.stone(0.34, 2.0, 0.46, M.dressed, cx, 1.0, zb - 0.23);
      B.stone(0.42, 0.08, 0.54, M.dressed, cx, 2.04, zb - 0.23); // (a capa)
      boxes.push({ min: V(cx - 0.21, 0, zb - 0.5), max: V(cx + 0.21, 2.08, zb) });
      rects.push([cx - 0.21, zb - 0.5, cx + 0.21, zb, 2.08]);
    }
    kit.contact(MO.x, mz - 0.1, MO.w + 1.0, 1.3);
    const bb = (ins: Inscription) => {
      const b = new THREE.Box3();
      for (const p of ins.panels) b.expandByObject(p.mesh);
      return b;
    };
    const colL = boatos.filter((_, k) => SALA.boatos[k].pos[0] < 0);
    const colR = boatos.filter((_, k) => SALA.boatos[k].pos[0] > 0);
    const divX = (Math.max(...colL.map((b) => bb(b).max.x)) + Math.min(...colR.map((b) => bb(b).min.x)) - MO.size * 1.4) / 2; // (o losango de abertura da coluna da direita, `lead`, fica antes do 1º painel: 0,85 + 0,55 do tamanho)
    const top = bb(lei).min.y - 0.05;
    const bot = Math.min(...boatos.map((b) => bb(b).min.y)) - 0.03;
    // (uma nervura de 5 cm que sai 7 cm da face, em pedra mais clara: rasa e da mesma pedra, ela sumia no pixel; funda, ganha o contorno
    // e um lado aceso e o outro na sombra)
    const ribM = lambert(null, 0x8e8c80);
    const rib = (w: number, h: number, d: number, y: number) => B.add(placed(new THREE.BoxGeometry(w, h, d), ribM, divX, y, MO.z + d / 2));
    rib(0.05, top - bot, 0.07, (top + bot) / 2); // (sem dente nas pontas: com eles, a nervura lia como um «I»)
    boxes.push({ min: V(divX - 0.025, bot, MO.z), max: V(divX + 0.025, top, MO.z + 0.07) });
  }

  // (a frase da porta e os três soquetes de «ACENDER TRÊS BRASEIRO» saíram na refação de 06/12: a porta não diz quantos, §169)
  // ══ A PAREDE DA PORTA (a arte, §169.1): sem escrita nenhuma ══
  // Onde ficava a frase, só pedra e uso: duas PILASTRAS de pedra lavrada emolduram o arco (com base e capitel, subindo até a viga da parede, que
  // assenta nelas) e, no vão da direita, o BANCO DE ESPERA, onde quem ia ser pesado sentava (a pedra do assento gasta no meio, o chão gasto na
  // frente). Nada de placa lisa, nicho ou arco cego: uma placa vazia leria como a frase apagada, e um arco, como outra porta
  {
    const PW = 0.42;
    const PD = 0.14;
    const PH = RH + 0.05; // (até o fundo da viga da parede da porta)
    for (const s of [-1, 1]) {
      const px = s * 1.66;
      B.stone(PW, PH, PD, M.dressed, px, PH / 2, Z0 + PD / 2);
      B.stone(PW + 0.12, 0.26, PD + 0.08, M.dressed, px, 0.13, Z0 + (PD + 0.08) / 2); // a base
      B.stone(PW + 0.1, 0.14, PD + 0.07, M.dressed, px, PH - 0.07, Z0 + (PD + 0.07) / 2); // o capitel
      kit.solid(new THREE.Box3(V(px - (PW + 0.12) / 2, 0, Z0), V(px + (PW + 0.12) / 2, 0.26, Z0 + PD + 0.08)));
      kit.solid(new THREE.Box3(V(px - PW / 2 - 0.05, 0.26, Z0), V(px + PW / 2 + 0.05, PH, Z0 + PD + 0.07)), { rect: false });
    }
    // o banco: o assento de pedra lavrada em dois pés, encostado na parede, no vão da direita (longe da balança, do furo e da porta)
    const [b0, b1, bd, bh] = [2.5, 5.3, 0.44, 0.46];
    const bc = (b0 + b1) / 2;
    B.stone(b1 - b0, 0.09, bd, M.dressed, bc, bh - 0.045, Z0 + bd / 2);
    for (const fx of [b0 + 0.3, b1 - 0.3]) B.stone(0.3, bh - 0.09, bd - 0.08, M.dressed, fx, (bh - 0.09) / 2, Z0 + (bd - 0.08) / 2);
    kit.solid(new THREE.Box3(V(b0, 0, Z0), V(b1, bh, Z0 + bd)));
    // (o assento gasto: a pedra mais clara no meio, onde se sentou; e o chão gasto na frente, onde os pés ficaram)
    kit.wear([[bc - 1.0, Z0 + bd / 2], [bc + 0.9, Z0 + bd / 2]], bd - 0.12, bh);
    kit.wear([[b0 + 0.5, Z0 + 0.85], [b1 - 0.5, Z0 + 0.85]], 0.8);
    kit.contact(bc, Z0 + bd / 2, b1 - b0 + 0.3, bd + 0.3);
    tideLine(kit, RX, Z0 + 0.012, 1.9, Z0 + 0.012, 0, 0, 1, 0.45);
  }


  // ══ OS BRASEIROS PENDURADOS ══
  // (a arte) o BRASEIRO DE PENDURAR, não a panela: a bacia de ferro escuro com o lábio aberto, TRÊS TIRAS de ferro claro (as pernas, com o pé
  // dobrado para fora, subindo pelo corpo) e, acima da boca, três correntinhas que se juntam na ARGOLA. A corda
  // passa pela argola e desce pela boca até a travessa, nas brasas (é o que diz «aceso, cai»: o fogo come a corda ali). Uma panela pende de uma
  // alça só; o braseiro, de três. Nenhuma tira passa na frente do nome (ficam a ±62° e atrás), nada desce abaixo do pé (a linha do olho até a
  // lei passa 8 cm embaixo) e o que sobe acima da boca, caído na bacia, fica abaixo da chama baixa (a linha até a moldura passa por cima).
  // Por braseiro, um desenho por material.
  const bowlGeo = new Map<string, { dark: THREE.BufferGeometry; frame: THREE.BufferGeometry; coal: THREE.BufferGeometry }>();
  const bowlOf = (tam: 'P' | 'G') => {
    const hit = bowlGeo.get(tam);
    if (hit) return hit;
    const { r, h } = SALA.tam[tam];
    const lean = (g0: THREE.BufferGeometry) => {
      const n = g0.index ? g0.toNonIndexed() : g0;
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
      if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
      return n;
    };
    const prof = [[0.001, 0.1], [0.64, 0.1], [0.85, 0.19], [0.97, 0.32], [1, 0.42], [1, 0.86], [1.14, 1], [1.07, 1], [0.95, 0.9]].map(([u, v]) => new THREE.Vector2(u * r, v * h));
    const dk: THREE.BufferGeometry[] = [lean(new THREE.LatheGeometry(prof, 14))];
    const fr: THREE.BufferGeometry[] = [];
    const t = 0.02 + r * 0.05; // (a espessura do ferro)
    const ringY = h + (tam === 'G' ? 0.22 : 0.18); // a argola, acima da boca (caído, o GRANDE fica com ela a 1,45 m: abaixo da linha até a moldura)
    fr.push(lean(new THREE.TorusGeometry(1.11 * r, t * 0.55, 4, 16).rotateX(Math.PI / 2).translate(0, h, 0))); // o lábio
    fr.push(lean(new THREE.BoxGeometry(2.0 * r, t * 0.8, t * 0.8).translate(0, h * 0.97, 0))); // a travessa da boca
    fr.push(lean(new THREE.TorusGeometry(0.03 + t * 0.4, t * 0.45, 4, 8).translate(0, ringY + 0.02, 0))); // a argola
    const up = new THREE.Vector3(0, 1, 0);
    const strap = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
      const d = b.clone().sub(a);
      const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize());
      fr.push(lean(new THREE.BoxGeometry(w, d.length(), w * 0.75).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)));
    };
    for (const deg of [62, -62, 180]) {
      const rad = (deg * Math.PI) / 180;
      const [sx, sz] = [Math.sin(rad), Math.cos(rad)];
      const R0 = r + t * 0.35;
      const R1 = 1.12 * r;
      const P = (rr: number, y: number) => new THREE.Vector3(sx * rr, y, sz * rr);
      strap(P(R0 + t * 1.4, 0), P(R0, 0.34 * h), t * 1.25); // a perna, com o pé abrindo
      strap(P(R0, 0.34 * h), P(R0, 0.86 * h), t); // pelo corpo
      // a CORRENTINHA, do lábio até a argola (de longe um tracejado; com hastes lisas, as três acesas desenhavam um triângulo, o glifo ACENDER).
      // (§169.1) no ferro ESCURO: no claro, caído e aceso, a chama de baixo ainda pintava as três de laranja e o triângulo voltava
      dk.push(lean(chainGeometry([P(R1, h + 0.01), new THREE.Vector3(sx * 0.03, ringY, sz * 0.03)], 0.05, 0.007 + r * 0.02)));
      fr.push(lean(new THREE.BoxGeometry(t * 2.4, t * 0.6, t * 2.4).translate(sx * (R0 + t * 1.5), t * 0.3, sz * (R0 + t * 1.5)))); // o pé
    }
    const frame = mergeGeometries(fr)!;
    const dark = mergeGeometries(dk)!;
    // as brasas: o leito escuro na boca e cinco pedaços por cima (acesas, elas brilham)
    const co: THREE.BufferGeometry[] = [lean(new THREE.CircleGeometry(1.0 * r, 12).rotateX(-Math.PI / 2).translate(0, h * 0.93, 0))];
    for (let k = 0; k < 5; k++) co.push(lean(new THREE.DodecahedronGeometry(r * (0.26 + 0.05 * (k % 2))).translate(Math.cos(k * 1.4) * r * 0.5, h - 0.015, Math.sin(k * 1.4) * r * 0.5)));
    const out = { dark, frame, coal: mergeGeometries(co)! };
    bowlGeo.set(tam, out);
    return out;
  };
  // (§169.1) a corda engrossou de 3,5 para 4,5 cm (no celular, de pé rente à bacia, ~3 px em vez de ~2) e ganhou a torção: é ela o alvo acima
  // da argola, e tem de ler como CORDA, não como vara nem como coisa que brilha
  const RW = 0.045;
  const ropeGeo = new THREE.BoxGeometry(RW, 1, RW);
  const stubGeo = new THREE.BoxGeometry(RW, 1, RW).translate(0, 0.5, 0); // (a ponta solta: o pé dela é o pivô)
  const charGeo = new THREE.BoxGeometry(RW + 0.008, 0.05, RW + 0.008);
  const emberGeo = new THREE.BoxGeometry(RW - 0.01, 0.018, RW - 0.01);
  const charM = lambert(null, 0x1e1712);
  const stubTex = twistTexture().clone();
  stubTex.repeat.set(1, 0.3 / TWIST);
  stubTex.needsUpdate = true;
  const stubM = new THREE.MeshLambertMaterial({ color: 0x8a816a, map: stubTex }); // (a ponta que caiu: a mesma palha, um pouco fumada)
  const pend: Pend[] = SALA.braseiros.map((b, i) => {
    const S = SALA.tam[b.tam as 'P' | 'G'];
    const x = BA.x + b.lado * BA.arm + b.dx;
    const z = BA.z + SALA.dz;
    const g = new THREE.Group();
    g.position.set(x, SALA.pendura, z);
    kit.group.add(g);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.userData.noCollide = true; // (pendurado acima da cabeça; caído, a caixa `box` responde por ele)
      g.add(m);
      return m;
    };
    // a cesta: a bacia escura, o ferro claro (pernas, lábio, travessa) e as brasas
    const geo = bowlOf(b.tam as 'P' | 'G');
    add(geo.dark, M.ironDark, 0, 0, 0);
    add(geo.frame, M.iron, 0, 0, 0);
    const coal = new THREE.MeshLambertMaterial({ color: 0x1c1516, emissive: 0x000000 });
    add(geo.coal, coal, 0, 0, 0);
    // o NOME no corpo da cesta, de frente para quem lê a moldura: os pontos do número (ou o glifo GRANDE) talhados no ferro, com cal, sem
    // plaqueta nem moldura (uma plaqueta quadrada com pontos lia como a face de um dado, a lição da pedra da s5)
    // (os dois sem nome têm o ferro liso: nenhuma frase os cita, só as de quantidade os contam)
    const lab = b.tam === 'G' ? SALA.aroG : SALA.aro;
    const label = b.nome ? kit.inscribe({ words: [b.nome], x, y: SALA.pendura + S.h * 0.5, z: z + S.r + 0.012, nx: 0, nz: 1, size: lab, age: 0.12, seed: 801 + i * 3 }) : null;
    if (label) for (const p of label.panels) g.attach(p.mesh);
    // a corda: da argola da régua, embaixo da viga da balança, até a boca (a torção acompanha o comprimento: `setRope` acerta a repetição)
    const ropeTex = twistTexture().clone();
    ropeTex.needsUpdate = true;
    const ropeMat = new THREE.MeshLambertMaterial({ color: ROPE, map: ropeTex });
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true;
    kit.group.add(rope);
    B.add(placed(new THREE.BoxGeometry(0.1, 0.035, 0.12), M.ironDark, x, RH - 0.055, z)); // (a bucha: a chapa aparafusada na régua)
    const eye = placed(new THREE.TorusGeometry(0.035, 0.012, 4, 8), M.iron, x, RH - 0.1, z);
    eye.rotation.y = Math.PI / 2;
    B.add(eye);
    // a chama (aparece acesa) e a luz dela
    const fw = S.r * 2.8;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(fw, fw * (FLAME_H / FLAME_W), 1);
    flame.position.set(0, S.h - 0.03, 0);
    flame.visible = false;
    g.add(flame);
    const glow = kit.flameGlow(0, S.h + 0.2, 0, S.r * 7);
    g.add(glow);
    glow.visible = false;
    const light = kit.light(x, SALA.pendura + S.h + 0.3, z + 0.3, 0xff8a2a, 0);
    light.range = 6;
    // A CHAMINHA NA CORDA (§169.1): a língua pequena no ponto do toque, um brilho em volta dela e a corda que torra ali (uma luva escura que
    // cresce); arrebentada, a ponta de cima fica com a brasa, que esfria em uns três segundos (não pulsa: brasa pulsando é coisa de acender)
    const cutFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    cutFlame.center.set(0.5, 0.2);
    cutFlame.scale.set(0.14, 0.22, 1);
    cutFlame.visible = false;
    kit.group.add(cutFlame);
    const cutGlow = kit.flameGlow(x, 0, z, 0.55);
    cutGlow.visible = false;
    const sleeve = new THREE.Mesh(charGeo, charM);
    sleeve.visible = false;
    sleeve.userData.noCollide = true;
    kit.group.add(sleeve);
    const emberM = new THREE.MeshBasicMaterial({ color: 0xff7a2e, fog: false });
    const tip = new THREE.Group(); // (a ponta queimada da corda que ficou na régua: o carvão e a brasa embaixo)
    const tc = new THREE.Mesh(charGeo, charM);
    const te = new THREE.Mesh(emberGeo, emberM);
    te.position.y = -0.03;
    for (const m of [tc, te]) {
      m.userData.noCollide = true;
      tip.add(m);
    }
    tip.visible = false;
    kit.group.add(tip);
    // A PONTA SOLTA (caído pela corda): o pedaço entre a argola e o ponto do toque desce com ele, em pé no ar enquanto cai; na areia ele tomba
    // por cima do lábio (o 1º lance, da argola à borda) e o resto pende por fora da bacia (o 2º). Tombada, fica abaixo da linha até a moldura
    const ring = S.h + (b.tam === 'G' ? 0.22 : 0.18);
    const stubs = [0, 1].map(() => {
      const m = new THREE.Mesh(stubGeo, stubM);
      m.userData.noCollide = true;
      m.visible = false;
      g.add(m);
      return m;
    });
    stubs[0].position.set(0, ring + 0.06, 0);
    const stubEmber = new THREE.Mesh(emberGeo, emberM);
    stubEmber.userData.noCollide = true;
    stubEmber.visible = false;
    g.add(stubEmber);
    const pb: Box = { min: V(x - S.r, -50, z - S.r), max: V(x + S.r, -50, z + S.r) };
    return {
      i, id: b.id, x, z, r: S.r, h: S.h, ring, g, rope, ropeMat, ropeTex, flame, glow, light, coal, label, cutFlame, cutGlow, sleeve, tip, emberM, stubs, stubEmber,
      side: i % 2 ? 1 : -1, stubL: 0, flopT: -1, emberT: 99,
      state: 'hang' as PState, burning: false, waitHand: false, t: 0, cutY: 0, y: 0, vy: 0, box: pb,
    };
  });
  const BRI = (p: Pend) => SALA.braseiros[p.i];
  const EMBER_HOT = new THREE.Color(0xff7a2e);
  const EMBER_COLD = new THREE.Color(0x2a1a14);
  const pesoDe = (p: Pend) => SALA.tam[BRI(p).tam as 'P' | 'G'].peso;
  // a corda À VISTA de um pendurado: da argola (mais um dedo) até a régua; é ali que o Fogo a arrebenta sem acender o braseiro
  const ropeA = (p: Pend) => V(p.x, SALA.pendura + p.ring + SALA.corda.acima, p.z);
  const ropeB = (p: Pend) => V(p.x, RH - 0.06, p.z);
  const setRope = (p: Pend, len: number) => {
    p.rope.visible = len > 0.01;
    p.rope.scale.y = Math.max(0.01, len);
    p.rope.position.set(p.x, RH - len / 2, p.z);
    p.ropeTex.repeat.y = Math.max(0.01, len) / TWIST;
  };
  const ropeFull = (p: Pend) => RH - (SALA.pendura + p.h * 0.75);
  const setRopeTop = (p: Pend, bottom: number) => {
    // (a corda que sobra na régua: de cima até `bottom`)
    const len = RH - bottom;
    p.rope.visible = len > 0.01;
    p.rope.scale.y = Math.max(0.01, len);
    p.rope.position.set(p.x, RH - len / 2, p.z);
    p.ropeTex.repeat.y = Math.max(0.01, len) / TWIST;
  };
  const hang = (p: Pend) => {
    p.state = 'hang';
    p.burning = false;
    p.waitHand = false;
    p.cutFlame.visible = false;
    p.cutGlow.visible = false;
    p.sleeve.visible = false;
    p.tip.visible = false;
    for (const m of p.stubs) m.visible = false;
    p.stubEmber.visible = false;
    p.flopT = -1;
    p.emberT = 99;
    p.t = 0;
    p.y = 0;
    p.vy = 0;
    p.g.position.y = SALA.pendura;
    p.ropeMat.color.setHex(ROPE);
    setRope(p, ropeFull(p));
    p.box.min.y = p.box.max.y = -50;
  };
  pend.forEach(hang);
  const sandAt = (p: Pend) => bal.panY(SALA.braseiros[p.i].lado as -1 | 1);
  const panLoad = (): [number, number] => {
    const l: [number, number] = [0, 0];
    for (const p of pend) if (p.state === 'down') l[BRI(p).lado < 0 ? 0 : 1] += pesoDe(p); // (aceso ou apagado: a balança pesa o que caiu)
    return l;
  };

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas e do furo) ══
  for (const sx of [-1, 1]) {
    for (const z of [-2.8, -11.8]) {
      kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, z + sx, 0xff9a3c, 30);
      kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, 1.4);
    }
  }

  // ══ A VERGA (a arte): vigas de pedra lavrada de parede a parede, sobre mísulas, e a VIGA DA BALANÇA ══
  // Todas com o fundo acima de onde o dado chega (RH; ele bate no teto invisível de sempre). A da balança, mais larga, passa em cima da linha
  // dos braseiros e segura a RÉGUA de ferro, aparafusada embaixo dela, de onde pendem as sete cordas. A viga perto do furo rachou (a água que
  // entra por ele) e levou o estribo. As mísulas descem abaixo do teto do dado: têm caixa.
  const BZ = BA.z + SALA.dz; // (a linha dos braseiros)
  const beams: [number, number, number][] = [[-2.0, RH + 0.05, 0.5], [-5.2, RH + 0.05, 0.5], [BZ, RH, 0.62], [-11.0, RH + 0.05, 0.5], [Z0 + 0.3, RH + 0.05, 0.5]];
  for (const [zb, y, w] of beams) {
    stoneBeam(kit, B, M, [-RX, zb], [RX, zb], y, { h: RV - y, w, cracks: zb === -5.2 ? [0.71] : [] });
    if (zb === Z0 + 0.3) continue; // (a da parede da porta assenta na própria parede)
    for (const sx of [-1, 1]) {
      corbel(B, M, sx * RX, y, zb, -sx, 0, w + 0.1);
      for (const [d, y0, y1, ww] of [[0.5, -0.2, 0, w + 0.1], [0.32, -0.38, -0.2, w - 0.06], [0.16, -0.54, -0.38, w - 0.22]] as const) {
        const xa = sx * RX;
        const xb = sx * (RX - d);
        boxes.push({ min: V(Math.min(xa, xb), y + y0, zb - ww / 2), max: V(Math.max(xa, xb), y + y1, zb + ww / 2) });
      }
    }
  }
  {
    // a régua: a chapa de ferro embaixo da viga, do primeiro braseiro ao último, com os parafusos; a fuligem de cada braseiro sobe pela viga
    const x0 = Math.min(...pend.map((p) => p.x)) - 0.3;
    const x1 = Math.max(...pend.map((p) => p.x)) + 0.3;
    B.add(placed(new THREE.BoxGeometry(x1 - x0, 0.04, 0.14), M.iron, (x0 + x1) / 2, RH - 0.02, BZ));
    for (let x = x0 + 0.15; x < x1; x += 0.62) B.add(placed(new THREE.BoxGeometry(0.06, 0.025, 0.06), M.ironDark, x, RH - 0.05, BZ + 0.035));
    kit.solid(new THREE.Box3(V(x0, RH - 0.15, BZ - 0.07), V(x1, RH, BZ + 0.07)), { rect: false });
    for (const p of pend)
      for (const s of [-1, 1]) {
        const sm = kit.soot(p.x, RH, BZ + s * 0.31, 0, s, p.r > 0.2 ? 0.75 : 0.5, RV - RH - 0.02);
        sm.userData.merge = true;
      }
  }

  // ══ A LAJE DA PESAGEM (a arte): a balança assenta num chão de pedra lavrada, seca e mais clara (o fogo cai ali), com a guia em volta ══
  // A frente da laje é o pé de quem lê: o lugar de leitura fica na borda dela, e o caminho gasto da entrada até lá (onde todos pararam).
  {
    const LW = Math.max(2.7, BA.arm + BA.panR + 0.25); // (a laje cobre a balança inteira)
    const [lx0, lx1, lz0, lz1] = [BA.x - LW, BA.x + LW, MO.z - MO.d - 0.55, SALA.leitura[1] - 0.55];
    const dryM = new THREE.MeshLambertMaterial({ map: M.floorT.map, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    dryM.color.setScalar(1.45);
    kit.add(floorPlane(lx0, lx1, lz0, lz1, 0.002, dryM, 2 * ST));
    const kerbM = new THREE.MeshLambertMaterial({ color: 0x5c5a54, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const KW = 0.18;
    for (const [x0, x1, z0, z1] of [[lx0 - KW, lx1 + KW, lz0 - KW, lz0], [lx0 - KW, lx1 + KW, lz1, lz1 + KW], [lx0 - KW, lx0, lz0, lz1], [lx1, lx1 + KW, lz0, lz1]]) {
      const k = floorPlane(x0, x1, z0, z1, 0.003, kerbM, 1);
      k.userData.merge = true;
      kit.add(k);
    }
    // a areia que pulou das bacias (os braseiros caíram ali muitas vezes): na frente e dos lados de cada prato, no chão da laje
    for (const [x, z, sz, rot] of [[BA.x - BA.arm - 0.2, BA.z + 1.0, 0.9, 0.3], [BA.x - BA.arm - 1.0, BA.z + 0.2, 0.7, 1.2], [BA.x + BA.arm + 0.3, BA.z + 1.05, 0.8, 2.1], [BA.x + BA.arm + 0.95, BA.z - 0.3, 0.65, 0.7], [BA.x, BA.z + 0.75, 0.55, 2.6]] as const) {
      const d = kit.decal(sz, sz, 'sand', sandTexture, x, 0.012, z, -Math.PI / 2, 0, rot);
      d.userData.merge = true;
    }
    kit.wear([[0, Z1 - 0.4], [-0.9, -1.6], [-2.1, -4.6], [SALA.leitura[0], SALA.leitura[1] + 0.1]], 1.1);
  }

  // ══ O FURO E A ÁGUA (a arte): o limo nasce só na luz dele, em volta da poça; a água corre para um ralo de ferro no chão ══
  // (a luz dele, fria, fica à direita: chega à frase da porta e à moldura só de raspão, como antes; nada de puzzle embaixo dela)
  {
    for (const [dx, dz, sz, rot] of [[-0.85, 0.5, 0.8, 0.4], [0.9, -0.45, 0.65, 2.0]] as const) {
      const d = kit.decal(sz, sz, 'moss', () => stainTexture('moss'), HX + dx, 0.011, HZ + dz, -Math.PI / 2, 0, rot);
      d.userData.merge = true;
    }
    const [rx, rz] = [HX + 1.7, HZ - 1.15];
    wetPatch(kit, (HX + rx) / 2 + 0.2, 0, (HZ + rz) / 2, 1.2, 0.55, 14, -0.55);
    // o ralo: a tampa redonda de ferro com quatro barras, rente ao chão (pisa-se por cima)
    const grate: THREE.BufferGeometry[] = [new THREE.TorusGeometry(0.2, 0.025, 4, 14).rotateX(Math.PI / 2).translate(0, 0.012, 0)];
    for (const o of [-0.1, 0, 0.1]) grate.push(new THREE.BoxGeometry(0.03, 0.02, 0.38 - Math.abs(o) * 1.4).translate(o, 0.01, 0));
    const gm = new THREE.Mesh(mergeGeometries(grate.map((q) => (q.index ? q.toNonIndexed() : q)).map((q) => (q.deleteAttribute('uv'), q)))!, M.iron);
    gm.position.set(rx, 0, rz);
    gm.rotation.y = 0.4;
    gm.userData.walkOver = true; // (uma tampa de 2 cm no chão: pisa-se por cima)
    kit.group.add(gm);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.19, 12).rotateX(-Math.PI / 2), lambert(null, 0x040606));
    hole.position.set(rx, 0.006, rz);
    hole.userData.walkOver = true;
    kit.group.add(hole);
  }

  // ══ QUEM PASSOU E A CORDA DA CASA (no canto da entrada à esquerda, longe da balança) ══
  // a vela e a contagem de alguém; na parede, num gancho, o rolo de corda de reserva (é com ela que a Casa refaz as cordas no escuro)
  traces(kit, 1, -7.25, 1.25, { x: -RX, z: 0.9, nx: 1, nz: 0 }, 9);
  {
    const ropeM = lambert(null, ROPE);
    const coil: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 4; k++) coil.push(new THREE.TorusGeometry(0.19 - k * 0.012, 0.03, 5, 14).rotateY(Math.PI / 2).rotateX(k * 0.12).translate(0.04 + k * 0.025, -k * 0.02, k * 0.012));
    coil.push(new THREE.BoxGeometry(0.035, 0.5, 0.035).translate(0.1, -0.42, 0.06)); // (a ponta solta, pendendo)
    const cm = new THREE.Mesh(mergeGeometries(coil.map((q) => (q.index ? q.toNonIndexed() : q)).map((q) => (q.deleteAttribute('uv'), q)))!, ropeM);
    cm.position.set(-RX + 0.05, 1.55, -0.7);
    kit.add(cm, false);
    B.add(placed(new THREE.BoxGeometry(0.1, 0.04, 0.04), M.ironDark, -RX + 0.05, 1.74, -0.7)); // (o gancho)
    kit.solid(new THREE.Box3(V(-RX, 0.85, -0.95), V(-RX + 0.22, 1.8, -0.45))); // (até a ponta solta, que pende a 0,88 m)
  }

  // ══ O NICHO DA FOLHA p21 (no canto da entrada à direita, o mais longe da balança, na parede leste) ══
  // (a folha dela, a p21 de HER_PAGES (story/herpages.ts, só com ?cap2=1). Ao pegar, o pensamento é o de toda folha achada (§78))
  // O SEGREDO (docs/cap2/puzzles.md §3.5; tools/verify_c2_balanca_acesa.mjs, «o segredo da p21»): o nicho está FECHADO por uma laje. No chão, na
  // frente dele, duas placas lado a lado (as únicas da sala); na da direita, um DADO DE PEDRA, frio e sem rosto, que a afunda. O dado de Peso na
  // placa vazia, do lado do de pedra: as duas afundadas, e depois de um tempo quieto a laje desce e o nicho abre. Não toca na balança: as placas
  // não são prato, e o dado nelas não manda a Casa pesar. Aberto, fica aberto (achado é achado); com a folha já no caderno, começa aberto.
  const interactables: Interactable[] = [];
  const S21 = SALA.p21;
  const p21 = (() => {
    const NZ = S21.nz; // (o meio do nicho, em z)
    const [w, h, d, y] = [0.5, 0.42, 0.3, 1.1];
    const xi = RX - d; // (a boca do nicho)
    B.stone(d, 0.14, w + 0.36, M.dressed, RX - d / 2, y - 0.07, NZ); // o peitoril
    B.stone(d + 0.06, 0.06, w + 0.44, M.dressed, RX - (d + 0.06) / 2, y - 0.17, NZ); // (o dente embaixo)
    B.stone(d + 0.04, 0.2, w + 0.36, M.dressed, RX - (d + 0.04) / 2, y + h + 0.1, NZ); // a verga
    for (const s of [-1, 1]) B.stone(d, h, 0.18, M.dressed, RX - d / 2, y + h / 2, NZ + s * (w / 2 + 0.09));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lambert(null, 0x1a1c1c));
    back.position.set(RX - 0.01, y + h / 2, NZ);
    back.rotation.y = -Math.PI / 2;
    kit.group.add(back);
    boxes.push({ min: V(xi - 0.06, y - 0.2, NZ - w / 2 - 0.22), max: V(RX, y + h + 0.2, NZ + w / 2 + 0.22) });
    rects.push([xi - 0.06, NZ - w / 2 - 0.22, RX, NZ + w / 2 + 0.22, y + h + 0.2]);
    let taken = (diaryStore.get().pages ?? []).includes('p21');
    // a laje que fecha a boca (dentro do vão, rente à boca): ao abrir, desce para dentro do peitoril
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.02, w + 0.02), M.dressed);
    lid.position.set(xi + 0.04, y + h / 2, NZ);
    lid.userData.noCollide = true; // (a laje fica dentro do vão do nicho, que tem a caixa dele inteira)
    kit.group.add(lid);
    const P21 = HER_PAGES.find((pg) => pg.id === 'p21');
    let leaf: THREE.Mesh | null = null;
    if (P21 && P21.body.length > 0) {
      // a folha encostada no fundo do vão (pálida: amarelada, na luz da tocha, ela virava um ponto laranja que lia como brasa; §128.1)
      leaf = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.26, 0.19), lambert(null, 0xc9c2ae));
      leaf.position.set(RX - 0.07, y + 0.135, NZ + 0.04);
      leaf.rotation.set(0.04, 0.08, 0.28);
      leaf.userData.noCollide = true; // (uma folha de papel dentro do vão do nicho, que tem caixa)
      kit.group.add(leaf);
      leaf.visible = !taken;
    }
    // as duas placas (a da direita de quem olha o nicho é a do +z) e o dado de pedra
    const zP = NZ + S21.pedra * S21.dz; // a do dado de pedra
    const zV = NZ - S21.pedra * S21.dz; // a vazia
    const plStone = makePlate(kit, ctx, { autoAim: false, x: S21.x, z: zP, half: S21.half, load: () => true, quiet: () => true, batch: B });
    const plEmpty = makePlate(kit, ctx, { autoAim: false, x: S21.x, z: zV, half: S21.half, batch: B });
    plStone.force(true);
    {
      // O DADO DE PEDRA: o tamanho do dado do jogador, pedra fria, os pontos talhados e nada mais (sem rosto)
      const g = new THREE.Group();
      const DS = 2 * ctx.die.R;
      const cube = new THREE.Mesh(new THREE.BoxGeometry(DS, DS, DS), lambert(null, 0x8b8a84));
      cube.castShadow = true;
      cube.receiveShadow = true;
      g.add(cube);
      const pipM = lambert(null, 0x2a2826);
      const pip = new THREE.CircleGeometry(0.032, 8);
      const L = DS * 0.27;
      // (as faces que se veem: o 2 em cima, o 3 de frente para a sala, o 1 e o 6 dos lados; os opostos somam 7)
      const faces: [THREE.Vector3, THREE.Euler, [number, number][]][] = [
        [V(0, DS / 2 + 0.002, 0), new THREE.Euler(-Math.PI / 2, 0, 0), [[-L, -L], [L, L]]],
        [V(-DS / 2 - 0.002, 0, 0), new THREE.Euler(0, -Math.PI / 2, 0), [[-L, -L], [0, 0], [L, L]]],
        [V(0, 0, -DS / 2 - 0.002), new THREE.Euler(0, Math.PI, 0), [[0, 0]]],
        [V(0, 0, DS / 2 + 0.002), new THREE.Euler(0, 0, 0), [[-L, -L], [-L, 0], [-L, L], [L, -L], [L, 0], [L, L]]],
      ];
      for (const [c, e, pts] of faces)
        for (const [u, v] of pts) {
          const m = new THREE.Mesh(pip, pipM);
          m.position.copy(c);
          m.rotation.copy(e);
          m.translateX(u);
          m.translateY(v);
          m.userData.noCollide = true; // (o ponto talhado, rente à face do dado de pedra, que tem caixa)
          g.add(m);
        }
      g.position.set(S21.x, DS / 2, zP);
      g.rotation.y = 0.18;
      kit.add(g);
      kit.solid(new THREE.Box3(V(S21.x - DS / 2 - 0.03, 0, zP - DS / 2 - 0.03), V(S21.x + DS / 2 + 0.03, DS, zP + DS / 2 + 0.03)));
    }
    let open = taken;
    let quietT = 0;
    let lidK = open ? 1 : 0;
    const setLid = () => {
      lid.position.y = y + h / 2 - lidK * (h + 0.06);
      lid.visible = lidK < 0.999;
    };
    setLid();
    if (leaf)
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && lidK > 0.9,
        use: () => {
          taken = true;
          leaf!.visible = false;
          diary.addPage('p21');
          ctx.sfx('gem');
        },
      });
    return {
      boxes: [...plStone.boxes, ...plEmpty.boxes],
      holds: () => plEmpty.holds(),
      get open() {
        return open;
      },
      update(dt: number) {
        plStone.update(dt);
        plEmpty.update(dt);
        // as duas afundadas e quietas um tempo: a laje desce («Pus o meu do lado. Ficou quieto muito tempo.»)
        if (!open && plStone.down && plEmpty.down) {
          if (!ctx.paused()) quietT += dt;
          if (quietT > S21.espera) {
            open = true;
            ctx.sfx('secret');
          }
        } else quietT = 0;
        if (open && lidK < 1) {
          lidK = Math.min(1, lidK + dt / 0.7);
          setLid();
        }
      },
      reset() {
        plEmpty.reset();
        plStone.force(true);
        quietT = 0;
      },
    };
  })();

  // ══ O DESGASTE (a água do capítulo; perto do fogo a pedra é seca) ══
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.6);
  tideLine(kit, RX, Z1, RX, Z0, 0, -1, 0, 0.5);
  seep(kit, RX, RV - 0.05, -4.0, -1, 0, 2.8, 0.5);
  seep(kit, -RX, RV - 0.05, -12.6, 1, 0, 3.0, 0.5);
  wetPatch(kit, 5.6, 0, -12.2, 0.8, 1.1, 13, 0.1);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  type Fase = 'livre' | 'pesa' | 'conta' | 'certo' | 'erro';
  type Alvo = { k: 'b' | 'r'; i: number }; // o que o Fogo mirou: as brasas (`b`) ou a corda à vista (`r`) do braseiro i
  let fase: Fase = 'livre';
  let ft = 0; // o tempo na fase
  let readT = 0;
  let failT = -1;
  let verdade: number[] = []; // os boatos verdadeiros no julgamento aceito (a Casa os acende um por um)
  let shown = 0;
  let solved = false;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let aim: Alvo | null = null;
  let lastAim: Alvo | null = null;
  let lastAimT = -1;
  let lock: Alvo | null = null;
  let prevState = ctx.die.state;
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre';
  const bowlC = (p: Pend) => V(p.x, p.g.position.y + p.h / 2, p.z);
  const quieto = () => pend.every((p) => p.state === 'hang' || p.state === 'down');
  const ardem = () => pend.filter((p) => p.burning);
  // a verdade de cada boato agora: «a E b» = os dois ardem; «ACENDER n BRASEIRO» = n ardem; «ACENDER n PEQUENO BRASEIRO» = n pequenos ardem
  const holdsB = (k: number) => {
    const b = SALA.boatos[k] as { k: string; a?: string; b?: string; n?: number };
    const arde = (id?: string) => pend.some((p) => p.id === id && p.burning);
    if (b.k === 'E') return arde(b.a) && arde(b.b);
    if (b.k === 'Q') return ardem().length === b.n;
    return ardem().filter((p) => BRI(p).tam === 'P').length === b.n;
  };
  const segDist = (q: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {
    const ab = b.clone().sub(a);
    const t = Math.max(0, Math.min(1, q.clone().sub(a).dot(ab) / ab.lengthSq()));
    return { d: a.clone().addScaledVector(ab, t).distanceTo(q), t };
  };
  // as brasas: acende o pendurado (ele cai aceso) ou o que caiu apagado (ele arde na areia)
  const ignite = (p: Pend) => {
    if (p.state === 'hang') {
      p.state = 'lit';
      p.waitHand = true;
      p.t = 0;
    }
    p.burning = true;
    ctx.sfx('ignite', `bacesa${p.i}`);
  };
  // a corda à vista: arrebenta onde o Fogo a pegou, e ele cai apagado
  const cut = (p: Pend, y: number) => {
    p.state = 'cut';
    p.waitHand = true;
    p.t = 0;
    p.cutY = Math.max(ropeA(p).y, Math.min(ropeB(p).y, y));
    p.stubL = Math.max(0.05, p.cutY - (SALA.pendura + p.ring + 0.06)); // (a ponta solta: da argola até o toque)
    ctx.sfx('ignite', `bacesa-corda${p.i}`);
  };
  const resetAll = () => {
    pend.forEach(hang);
    bal.reset();
    readT = 0;
    failT = -1;
    verdade = [];
    shown = 0;
    fase = 'livre';
    ft = 0;
  };
  // o toque do dado de Fogo (`lk`: o alvo mirado no arremesso; sem mira, o mais perto)
  const tocou = (q: THREE.Vector3, R: number, lk: Alvo | null): { a: Alvo; y: number } | null => {
    let best: { a: Alvo; y: number } | null = null;
    let bd = Infinity;
    for (const p of pend) {
      const brasas = p.state === 'hang' || (p.state === 'down' && !p.burning);
      if (brasas && (!lk || (lk.k === 'b' && lk.i === p.i))) {
        const d = bowlC(p).distanceTo(q) - (p.r + 0.15);
        if (d < 0 && d < bd) {
          bd = d;
          best = { a: { k: 'b', i: p.i }, y: 0 };
        }
      }
      if (p.state === 'hang' && (!lk || (lk.k === 'r' && lk.i === p.i))) {
        const { d } = segDist(q, ropeA(p), ropeB(p));
        const dd = d - (SALA.corda.hit + R * 0.3);
        if (dd < 0 && dd < bd) {
          bd = dd;
          best = { a: { k: 'r', i: p.i }, y: q.y };
        }
      }
    }
    return best;
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    p21.update(dt);
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : null;
    if (d.state === 'hand') {
      lock = null;
      releaseDie = false;
      for (const p of pend) p.waitHand = false;
    }
    prevState = d.state;
    // ── o dado de Fogo: nas brasas ou na corda à vista ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      const hit = tocou(d.pos, d.R, lock);
      if (hit && gate.take()) {
        const p = pend[hit.a.i];
        if (!armed()) ctx.sfx('error'); // (a Casa está pesando)
        else if (hit.a.k === 'b') ignite(p);
        else cut(p, hit.y);
      }
    }
    const run = ctx.paused() ? 0 : dt;
    // ── a corda queimando (na boca, ou no ponto da corda), a queda, o pouso na areia ──
    for (const p of pend) {
      if (p.state === 'lit' || p.state === 'cut') {
        if (!p.waitHand) p.t += run;
        const k = Math.min(1, p.t / SALA.tempo.corda);
        if (p.state === 'cut') {
          // (pela corda) ela torra só no ponto do toque: a chaminha, o brilho e a luva escura que cresce; o resto continua palha
          p.ropeMat.color.setHex(ROPE);
          p.cutFlame.visible = true;
          p.cutFlame.position.set(p.x, p.cutY, p.z + 0.02);
          p.cutFlame.material.map = kit.frame(t * 10 + p.i * 2);
          p.cutGlow.visible = true;
          p.cutGlow.position.set(p.x, p.cutY + 0.06, p.z + 0.03);
          p.cutGlow.material.opacity = (p.waitHand ? 0.16 : 0.28) + 0.05 * Math.sin(t * 17 + p.i);
          p.sleeve.visible = true;
          p.sleeve.position.set(p.x, p.cutY, p.z);
          p.sleeve.scale.set(1, 0.4 + 1.6 * k, 1);
        } else p.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : p.waitHand ? ROPE : 0x5a4630); // (nas brasas: o fogo sobe pela corda)
        if (k >= 1) {
          if (p.state === 'cut') {
            p.cutFlame.visible = false;
            p.cutGlow.visible = false;
            p.sleeve.visible = false;
            setRopeTop(p, p.cutY + 0.02); // (o pedaço de cima fica na bucha; o de baixo, a ponta solta, desce com ele)
            p.tip.position.set(p.x, p.cutY + 0.045, p.z);
            p.stubs[0].visible = true;
          } else {
            setRope(p, ropeFull(p) * 0.45); // (o pedaço de cima fica na bucha, queimado)
            p.tip.position.set(p.x, RH - ropeFull(p) * 0.45 + 0.02, p.z);
          }
          p.tip.visible = true;
          p.emberT = 0;
          p.state = 'fall';
          ctx.sfx('ropeSnap'); // (a corda arrebenta e solta o braseiro; DESIGN.md §180)
          p.vy = 0;
        }
      } else if (p.state === 'fall') {
        p.vy -= 14 * dt;
        p.y += p.vy * dt;
        const floor = sandAt(p) - SALA.pendura;
        if (p.y <= floor) {
          p.y = floor;
          p.state = 'down';
          if (p.stubs[0].visible) p.flopT = 0; // (a ponta solta tomba por cima do lábio)
          ctx.sfx('weightDown');
        }
      }
      // a ponta solta: em pé no ar enquanto cai; na areia, tomba até o lábio e o resto pende por fora (o 2º lance)
      if (p.stubs[0].visible) {
        const s0 = p.stubs[0];
        const by = s0.position.y;
        const lx = p.side * p.r * 1.12;
        const ly = p.h + 0.01;
        const d1 = Math.hypot(lx, ly - by);
        const up = -p.side * 0.12;
        let th = up;
        let L1 = p.stubL;
        let L2 = 0;
        if (p.flopT >= 0) {
          p.flopT += run;
          const e = Math.min(1, p.flopT / 0.3);
          th = up + (Math.atan2(-lx, ly - by) - up) * e * e;
          if (e >= 1) {
            L1 = Math.min(p.stubL, d1);
            L2 = Math.min(Math.max(0, p.stubL - d1), p.h * 0.8);
          }
        }
        s0.rotation.z = th;
        s0.scale.y = Math.max(0.01, L1);
        const ex = -Math.sin(th) * L1;
        const ey = by + Math.cos(th) * L1;
        const s1 = p.stubs[1];
        s1.visible = L2 > 0.01;
        if (s1.visible) {
          s1.position.set(ex, ey, 0);
          s1.rotation.z = Math.PI;
          s1.scale.y = L2;
        }
        p.stubEmber.position.set(ex, ey - L2, 0);
      }
      // as brasas da corda (a ponta de cima, na régua, e a da ponta solta) esfriam juntas, sem pulsar
      if (p.emberT < 3) {
        p.emberT += run;
        p.emberM.color.copy(EMBER_HOT).lerp(EMBER_COLD, Math.min(1, p.emberT / 3));
      }
      p.tip.children[1].visible = p.emberT < 3;
      p.stubEmber.visible = p.emberT < 3 && p.stubs[0].visible;
      if (p.state === 'down') p.y = sandAt(p) - SALA.pendura; // (anda com a bacia)
      p.g.position.y = SALA.pendura + p.y;
      if (p.state === 'down') {
        p.box.min.y = p.g.position.y;
        p.box.max.y = p.g.position.y + p.h;
      }
      // a chama: só enquanto ele arde (pendurado aceso, caindo e na areia); o que caiu pela corda fica escuro, até o Fogo acendê-lo na areia
      const on = p.burning;
      p.flame.visible = on;
      p.glow.visible = on;
      const aimedB = aim && aim.k === 'b' && aim.i === p.i;
      p.coal.emissive.setHex(on ? 0x6a1c08 : aimedB ? 0x2a0c04 : 0x000000);
      if (on) {
        // na areia a chama abaixa (a areia abafa a cesta): uma língua baixa por cima das brasas, que não tapa a moldura atrás da balança
        const low = p.state === 'down';
        const tam = BRI(p).tam as 'P' | 'G';
        const fw = p.r * (low ? 1.7 : 2.8);
        p.flame.scale.set(fw, low ? SALA.chamaCaida[tam] : fw * (FLAME_H / FLAME_W), 1);
        p.glow.scale.setScalar(p.r * (low ? 4 : 7));
        p.flame.material.map = kit.frame(t * 9 + p.i * 2, true);
        p.glow.material.opacity = 0.26 + 0.05 * Math.sin(t * 13 + p.i);
      }
      p.light.intensity = on ? (p.r > 0.2 ? 12 : 8) * (0.92 + 0.08 * Math.sin(t * 11 + p.i * 3)) : 0;
      p.light.pos.set(p.x, p.g.position.y + p.h + 0.3, p.z + 0.3);
      // a corda sob a mira clareia (ajuda de execução: diz o que o Fogo vai pegar, não o que se deve pegar)
      if (p.state === 'hang') p.ropeMat.color.setHex(aim && aim.k === 'r' && aim.i === p.i ? 0xe0b878 : ROPE);
    }
    aim = null;
    // ── a balança e o julgamento ──
    bal.load = panLoad();
    bal.update(dt);
    if (fase === 'livre' && !solved) {
      const side = bal.dieSide();
      const ready = quieto() && side !== 0 && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          // a Casa pesa o que caiu e conta o que arde (o veredito é o do pouso: recolher o dado agora não muda nada)
          readT = 0;
          ft = 0;
          bal.dieFrozen = side;
          // (L2, DESIGN.md §159) só sim ou não: errada, a balança não destrava, não pende, nada acende; um instante parada, e a recusa
          const v = SALA.boatos.map((_, k) => k).filter(holdsB);
          if (bal.target() === 0 && v.length === SALA.lei.k) {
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
        fase = 'conta';
        ft = 0;
        verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
        shown = 0;
      }
    } else if (fase === 'conta') {
      ft += dt;
      const C = SALA.tempo.conta;
      while (shown < verdade.length && ft > C * (shown + 1)) {
        shown++;
        ctx.sfx('spread');
      }
      if (ft > C * (verdade.length + 1) + 0.3) {
        fase = 'certo';
        solved = true;
        ft = 0;
        ctx.sfx('piece');
        ctx.sfx('door');
        door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        ctx.recusa(); // (L3: no escuro, a sala inteira volta ao começo)
      }
    }
    // ── as escritas (só acendem no julgamento aceito) ──
    const ease = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, v: number, floor = 0.62) => {
      p.fire = (p.fire ?? 0) + (v - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(floor + (1 - floor) * Math.min(1, p.fire));
    };
    boatos.forEach((ins, k) => {
      const on = (fase === 'conta' || fase === 'certo') && verdade.slice(0, shown).includes(k) ? 1 : 0;
      for (const p of ins.panels) ease(p, on);
    });
    lei.panels.forEach((p) => ease(p, solved ? 1 : 0));
    ease(conf, solved ? 1 : 0, 0.5);
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
  };

  // (L3) a recusa: os sete pendurados de novo, apagados, nas cordas refeitas; a balança travada no meio; o dado volta; o segredo da p21 fica
  const recomecar = () => {
    resetAll();
    releaseDie = true; // (o dado que ficou na bacia não pede outro julgamento: volta para a mão)
  };
  // a mira de Fogo: as brasas de um pendurado (ou de um caído apagado) e a corda à vista de um pendurado; vale a mais perto da linha do olhar
  const HAND = 0.26;
  const alcanca = (o: THREE.Vector3, q: THREE.Vector3) => {
    const X = Math.hypot(q.x - o.x, q.z - o.z);
    const dy = q.y - (o.y - HAND);
    const v2 = 8.5 * 8.5;
    return v2 * v2 - 16 * (16 * X * X + 2 * dy * v2) >= 0;
  };
  const fireAim = (o: THREE.Vector3, dir: THREE.Vector3) => {
    let best: THREE.Vector3 | null = null;
    let bl = Infinity;
    let ba: Alvo | null = null;
    const u = dir.clone().normalize();
    if (armed())
      for (const p of pend) {
        if (p.state === 'hang' || (p.state === 'down' && !p.burning)) {
          const c = bowlC(p);
          const tt = c.clone().sub(o).dot(u);
          if (tt > 0.3 && tt < 12) {
            const lat = o.clone().addScaledVector(u, tt).distanceTo(c);
            if (lat <= p.r + 0.12 && lat < bl && alcanca(o, c)) {
              bl = lat;
              ba = { k: 'b', i: p.i };
              best = c;
            }
          }
        }
        if (p.state === 'hang') {
          // o ponto da corda mais perto da linha do olhar (a corda é vertical: o olhar passa por ela numa altura)
          const a = ropeA(p);
          const b = ropeB(p);
          const w = b.clone().sub(a);
          const w0 = o.clone().sub(a);
          const Bq = u.dot(w);
          const Cq = w.dot(w);
          const den = Cq - Bq * Bq;
          const s0 = den < 1e-8 ? 0 : Math.max(0, Math.min(1, (w.dot(w0) - Bq * u.dot(w0)) / den));
          const q0 = a.clone().addScaledVector(w, s0);
          const t0 = q0.clone().sub(o).dot(u);
          if (!(t0 > 0.3 && t0 < 12)) continue;
          const lat = o.clone().addScaledVector(u, t0).distanceTo(q0);
          if (lat > SALA.corda.mira || lat >= bl) continue;
          // (se o ponto mirado está alto demais para o arremesso, desce pela corda até onde ele alcança)
          let q: THREE.Vector3 | null = null;
          for (let s = s0; s >= 0; s -= 0.04) {
            const pp = a.clone().addScaledVector(w, s);
            if (alcanca(o, pp)) {
              q = pp;
              break;
            }
          }
          if (!q) continue;
          bl = lat;
          ba = { k: 'r', i: p.i };
          best = q;
        }
      }
    aim = ba;
    lastAim = ba;
    lastAimT = clock;
    return best;
  };
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__balancaAcesa = {
      state: () => ({
        fase,
        solved,
        p21: p21.open,
        door: +doorK.toFixed(2),
        theta: +bal.theta.toFixed(3),
        locked: bal.locked,
        load: bal.load,
        dieSide: bal.dieSide(),
        verdade,
        shown,
        aim: lastAim ? `${lastAim.k}${lastAim.i}` : '',
        pend: pend.map((p) => `${p.id}:${p.state}${p.burning ? '*' : ''}`),
      }),
      bowl: (i: number) => bowlC(pend[i]).toArray(),
      rope: (i: number) => ropeA(pend[i]).add(V(0, 0.12, 0)).toArray(),
      pan: (side: -1 | 1) => [bal.panX(side), bal.panY(side), BA.z + SALA.dado_z],
      ignite: (i: number) => armed() && (pend[i].state === 'hang' || (pend[i].state === 'down' && !pend[i].burning)) && (ignite(pend[i]), true),
      cut: (i: number) => armed() && pend[i].state === 'hang' && (cut(pend[i], ropeA(pend[i]).y + 0.1), true),
      ids: () => pend.map((p) => p.id),
      placa21: () => [SALA.p21.x, 0.07, SALA.p21.nz - SALA.p21.pedra * SALA.p21.dz],
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Balança Acesa',
    subtitle: T('Tudo aqui pende.', 'Everything here hangs.', 'Aquí todo pende.'),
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
    skyHoles: [[HX, HZ]],
    fog: { color: '#080b0b', near: 7, far: 30 },
    ambient: { color: 0x5c7c76, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...bal.boxes, ...pend.map((p) => p.box), ...p21.boxes],
    sockets: bal.sockets,
    interactables,
    ambience: { size: 0.85, drips: [{ x: HX + 0.1, y: 0, z: HZ + 0.15 }, { x: 5.6, y: 0, z: -12.2 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...bal.rects],
    fireAim,
    fireNear(q, r) {
      if (!gate.ready() || !armed()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const p of pend) {
        if ((p.state === 'hang' || (p.state === 'down' && !p.burning)) && (!lock || (lock.k === 'b' && lock.i === p.i))) {
          const c = bowlC(p);
          const dd = c.distanceTo(q);
          if (dd < bd) {
            bd = dd;
            best = c;
          }
        }
        if (p.state === 'hang' && (!lock || (lock.k === 'r' && lock.i === p.i))) {
          const a = ropeA(p);
          const b = ropeB(p);
          const { d: dd, t: tt } = segDist(q, a, b);
          if (dd < bd) {
            bd = dd;
            best = a.clone().lerp(b, tt);
          }
        }
      }
      return best;
    },
    clampDie(p, vel, e, R) {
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
    groundY: () => 0,
    dieFloor: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso numa bacia fica (é ele que pede o julgamento); o de Fogo volta sozinho; depois da recusa, o de Peso também volta
    // (e o de Peso na placa vazia do segredo da p21)
    holdsDie: () => (!releaseDie && ctx.die.face === 2 && bal.dieSide() !== 0) || (ctx.die.face === 2 && p21.holds()),
    bonus: () => p21.open,
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    recomecar,
    estado: () => ({ fase, pend: pend.map((q) => `${q.state}${q.burning ? '*' : ''}`), solved }),
    reset() {
      resetAll();
      p21.reset();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: o DOIS, o CINCO, o TRÊS e o QUATRO acesos nas bacias, o pequeno sem nome da direita caído apagado, a balança no meio, a lei e
      // IGUAL CONFIRMADO acesos e a porta aberta, sem som
      const E = SALA.solucao.estado as Record<string, string>;
      for (const p of pend) {
        const e = E[p.id];
        if (e === '-') continue;
        p.state = 'down';
        p.burning = e === 'aceso';
        if (e === 'aceso') {
          setRope(p, ropeFull(p) * 0.45);
          p.ropeMat.color.setHex(0x2a2018);
          p.tip.position.set(p.x, RH - ropeFull(p) * 0.45 + 0.02, p.z);
        } else {
          p.stubL = 0.12;
          p.stubs[0].visible = true;
          p.flopT = 1; // (já tombada)
          setRopeTop(p, ropeA(p).y + 0.12);
          p.ropeMat.color.setHex(ROPE);
          p.tip.position.set(p.x, ropeA(p).y + 0.145, p.z);
        }
        p.tip.visible = true; // (as brasas da corda já frias: `emberT` fica em 99)
      }
      bal.load = panLoad();
      bal.dieFrozen = SALA.solucao.lado === 'esq' ? -1 : 1; // (o dado pesou na bacia da solução)
      bal.force(0, false);
      bal.show = true;
      verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
      shown = verdade.length;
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
