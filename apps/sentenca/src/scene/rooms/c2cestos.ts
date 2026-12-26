// CAPÍTULO 2 · SALA 15 · A BALANÇA QUE FALA (na tela «A Balança dos Cestos»; refeita pela régua nova em 06/12: DESIGN.md §166, docs/DIFICULDADE.md
// §16, PUZZLES.md Sala 40; `tools/verify_c2_cestos.mjs` LÊ o bloco SALA e prova tudo). Fogo + Peso.
// AS CORDAS CRUZADAS. Uma balança grande, travada: no prato da esquerda (rótulo CRIME) o CRIME, um cesto fechado com a frase talhada; o da direita
// (PENA) vazio. Por cima dela, seis ARCOS DE FERRO aninhados: cada um é o caminho de UMA corda, que passa por duas roldanas e desce por duas bocas de
// ferro, uma em cima de cada prato. Em cada ponta pende uma coisa: um cesto fechado com o nome (UM a CINCO, iguais por fora) ou uma pedra (GRANDE,
// PEQUENO). A regra é a da roda (s3, s8, o segredo daqui): o mais pesado desce até o nó, o mais leve sobe e fica RECOLHIDO na boca (sem corda à
// vista); se pesam IGUAL, ficam onde foram deixados (no meio). Então A ALTURA É INFORMAÇÃO: nenhuma parede diz quanto pesa o CINCO, a roda diz.
// O Fogo queima a corda À VISTA (entre a coisa e a boca): ela cai dentro do prato de baixo, e a outra ponta, sem contrapeso, desce até o nó e fica
// pendurada, ao alcance. O que está recolhido não se queima: o leve só cai DEPOIS do par dele (e o par cai no OUTRO prato).
// O julgamento: o dado de Peso parado num prato manda a Casa pesar. Só sim ou não (L2): certo, a balança destrava no meio, o IGUAL e a frase da
// porta acendem, a porta abre; errado, nada pende, nada acende, um instante e a recusa da Casa (L3: no escuro tudo volta a pender como no começo).
// O que se lê: no CRIME, a frase dele; na moldura da parede da esquerda, três confirmadas; na porta, «PENA IGUAL CRIME CONFIRMADO» (só o estado
// final). A solução e a dedução: PUZZLES.md, Sala 40.
// A SALA (a planta, a caixa, as portas, a galeria, a escada, a borda alta, o arco, o Escrivão e o título, o segredo da gema `esc`) é a de antes
// (DESIGN.md §142): entra-se no ALTO (a galeria, -6 no mundo) e desce-se pela escada da parede da esquerda; a porta (-8) fica 1 m acima do chão,
// num patamar com degraus; a borda alta (4,4 m) corre pelas paredes do fundo e da direita; de lá o Escrivão escreve o título em cima da porta e
// vai (HISTORIA.md E3, força 1; sem fala). O SEGREDO: a laje em contrapeso, no canto da entrada (o dado de Peso no cesto aberto a ergue até a borda;
// o nicho da gema, ao lado do título).
// A ARTE (cenógrafo, DESIGN.md §142.6): uma sala de LER; um lampião em cima de cada coisa escrita, o cesto aberto de grade, as plaquetas. A máquina
// nova (§166.1): a ferraria dos arcos, das roldanas, dos canos, das bocas e da régua, o estribo dos pratos, as pedras claras com a plaqueta, os
// lampiões dos pratos por fora da máquina e a tábua da porta de uma linha; marcado «(a arte, §166.1)».
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, pesoMats, perMeter, seep, stoneBeam, tideLine, weightShaft, wetPatch } from '../peso';
import { traces } from './dress';
import { cestoFechado, plaqueMat } from '../pesoCestos';
import { makeMovel } from '../pesoMovel';
import { makeRoda, rodaChain, rodaWheel } from '../pesoRoda';
import { makeBurnLine } from '../burnline';
import { makeGemNiche } from '../firegrid';
import { makeScribeRig } from '../scribeRig';
import { contraPedra, pulsoDe } from '../scribeMao';
import { adoptLayers } from '../models';
import { shotGate, slopedWall, stairs } from './shell';
import { paleStone, ropeMat0 } from './c2lousapedra';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_cestos.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO; a galeria da entrada fica em `GAL` (de X0 a
// `GX1`; à direita dela, o vão do canto da laje) e a porta em `DOOR_Y`. `balanca`: o eixo (x, z), o gancho, quanto desce até o eixo, o braço, o
// alto dos pratos no meio, o tamanho das bandejas, onde o dado pousa e a altura do ESTRIBO de onde cada prato pende. `crime`: a massa, o tamanho,
// o lugar no prato C e a frase do cesto do CRIME (linhas). `cordas`: as seis cordas, da de DENTRO (o arco mais baixo, as duas pontas mais perto do
// meio) para a de fora; em cada uma, o que pende em cima do prato C e o que pende em cima do P (o nome de um cesto, ou `grande`/`pequeno`).
// `pesos`: o que há dentro de cada cesto (só as frases e as rodas dizem). `linha`: a fileira das coisas penduradas (a profundidade no prato, o
// passo entre elas), a boca de ferro, a altura do ANEL de cada coisa (recolhida, no meio, embaixo, no nó) e os arcos; `expo`: o mínimo de corda à
// vista para o Fogo pegar. `frases`: a moldura da parede da esquerda. `solucao`: o que fica em cada prato, corda a corda, e o prato do dado.
// `gema`: a laje e o cesto do contrapeso, a roda, a borda alta, o nicho e o arco. `escrivao`: onde ele escreve e o título.
// prettier-ignore
const SALA = {"sala":{"X0":-8,"X1":8,"Z1":2,"Z0":-10,"TETO":8,"GAL":3,"GZ":0.4,"GX1":4.6,"DOOR_Y":1},"escada":{"x0":-8,"x1":-6.3,"zTop":0.4,"zPe":-4.8,"n":17},"porta":{"x":0,"patamar":{"x":1.6,"z":-8.9},"degraus":{"zPe":-7.4,"n":6},"frase":["pena","igual","crime","conf"],"fx":-4.5,"fy":2.1},"balanca":{"x":0.6,"z":-5,"hook":4.6,"desce":0.6,"braco":2.3,"thmax":0.1,"panY":0.95,"pan":{"w":3.2,"d":1.4},"dado_dz":0.45,"estribo":1.6,"alto":0.45},"crime":{"peso":12,"w":0.95,"h":0.62,"d":0.46,"dx":-0.75,"dz":0.2,"frase":[["crime","igual"],["n2","e","n2","conf"]],"size":0.13},"cesto":{"w":0.34,"h":0.3,"d":0.32},"pedras":{"grande":{"peso":2,"w":0.3,"h":0.3,"d":0.3},"pequeno":{"peso":1,"w":0.22,"h":0.17,"d":0.22}},"linha":{"dz":-0.35,"passo":0.5,"boca":3.55,"anel":{"alto":3.5,"meio":2.7,"baixo":1.9},"arco":{"y0":4.6,"dy":0.36},"expo":0.3},"cordas":[{"C":"grande","P":"grande"},{"C":"n2","P":"grande"},{"C":"pequeno","P":"grande"},{"C":"n1","P":"n4"},{"C":"grande","P":"n5"},{"C":"n3","P":"grande"}],"pesos":{"n1":2,"n2":6,"n3":2,"n4":3,"n5":2},"dado":2,"frases":[{"w":["n4","igual","pequeno","e","n1","conf"]},{"w":["n2","e","n1","igual","n4","grande","conf"]},{"w":["n3","e","n2","igual","n4","grande","conf"]}],"moldura":{"x":-8,"z":-7.6,"ys":[2.25,1.77,1.29],"size":0.22,"w":4.3},"rotulos":{"crime":[-3.95,-4.2],"pena":[5.15,-4.2],"y":0.72,"size":0.24},"solucao":{"cordas":["P","-","CP","P","P","P"],"lado":"P"},"leitura":[0.6,-1.6],"gema":{"laje":{"x0":5.25,"x1":6.65,"z0":-1.5,"z1":-0.1,"baixo":0.15,"h":0.3,"massa":3},"cesto":{"x":5.95,"z":0.85,"half":0.42,"meio":0.31,"h":0.6,"fundo":0.45,"massa":2},"roda":{"y":7,"r":0.825},"borda":{"y":4.4,"esp":0.2,"x0":6.7,"zF":1.55,"zB":-8.7,"xB":-1.8},"nicho":[3.2,5.15,-10],"arco":{"z":-9.35,"w":1.0,"h":2.2}},"escrivao":{"x":0,"z":-9.45,"titulo":[0,5.8],"size":0.45,"sai":7.3},"tempo":{"corda":0.8,"desce":1.1,"leitura":0.6,"pesa":1.6,"escuro":2.5,"escreve":5,"anda":1.1},"queima":{"hit":0.2}}; // fim da SALA

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
// a pedra POLIDA da tábua lisa: clara, grão fino, sem junta (a do Arquivo Alto, §136.1, em versão simples; a s17 usa a mesma no segredo da p27)
let lisaM: THREE.MeshLambertMaterial | null = null;
export function lisaMat() {
  if (lisaM) return lisaM;
  const N = 32;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  let s = 4242;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const v = r();
      g.fillStyle = v < 0.05 ? '#b8beb6' : v < 0.7 ? '#cfd5cd' : v < 0.95 ? '#d6dcd4' : '#e0e6de';
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 0.6);
  t.colorSpace = THREE.SRGBColorSpace;
  return (lisaM = lambert(t, 0xffffff));
}

// (a arte, §142.6) o PÓ DO GIZ que caiu do título no chão da borda: pontinhos frios, mais juntos no meio, sem forma de nada
let gizPoTex: THREE.CanvasTexture | null = null;
function gizPoTexture() {
  if (gizPoTex) return gizPoTex;
  const W = 36;
  const H = 20;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = 3301;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2));
      if (r() < 0.55 * (1 - d) ** 1.4) {
        g.fillStyle = r() < 0.7 ? '#c8d0d6' : '#e4ebf2';
        g.fillRect(x, y, 1, 1);
      }
    }
  gizPoTex = new THREE.CanvasTexture(c);
  gizPoTex.magFilter = gizPoTex.minFilter = THREE.NearestFilter;
  gizPoTex.colorSpace = THREE.SRGBColorSpace;
  return gizPoTex;
}

export function buildC2Cestos(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1510);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const S = SALA.sala;
  const { X0, X1, Z1, Z0, TETO, GAL, GZ, GX1, DOOR_Y } = S;
  const ES = SALA.escada;
  const BA = SALA.balanca;
  const GE = SALA.gema;
  const BO = GE.borda;
  const TQ = SALA.tempo;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const PD = planDoors('A Balança que Fala'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || Math.abs(PD.exit.at - SALA.porta.x) > 0.05 || PD.entry.side !== 'F')) console.warn('A Balança que Fala: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const stairY = (z: number) => Math.max(0, Math.min(GAL, ((z - ES.zPe) / (ES.zTop - ES.zPe)) * GAL));
  const stairStep = (z: number) => Math.ceil((stairY(z) / GAL) * ES.n - 1e-6) * (GAL / ES.n);
  const PO = SALA.porta;
  const PX = PO.patamar.x;
  const PZ = PO.patamar.z;
  const DG = PO.degraus;
  const doorStep = (z: number) => Math.min(DOOR_Y, Math.max(0, Math.ceil((((DG.zPe - z) / (DG.zPe - PZ)) * DG.n) - 1e-6) * (DOOR_Y / DG.n)));
  const wallBox = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };
  // (a arte, DESIGN.md §142.6) O LAMPIÃO da Lacuna e do Móbile: a corrente, a gaiola escura, o vidro quente e a chama; balança de leve. A luz é o
  // quente PÁLIDO das salas de ler (o marfim das frases continua marfim). `hook` = de onde a corrente pende, `top` = o alto da gaiola
  const lamps: { pivot: THREE.Group; flame: THREE.Sprite; ph: number }[] = [];
  // (desempenho, §144: a gaiola e o vidro dos quatro lampiões dividem os mesmos dois materiais)
  const lampMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const lampiao = (x: number, hook: number, z: number, top: number, intensity: number, range: number, shadow: boolean) => {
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
  // o lampião num BRAÇO DE FERRO chumbado na parede (a chapa, a barra e a mão-francesa): (wx, wz) na parede que olha para (nx, nz), a barra a `y`
  const bracoLamp = (wx: number, wz: number, nx: number, nz: number, y: number, out: number, intensity: number, range: number) => {
    const ex = wx + nx * out;
    const ez = wz + nz * out;
    B.add(placed(new THREE.BoxGeometry(nx ? out : 0.05, 0.05, nz ? out : 0.05), M.iron, (wx + ex) / 2, y, (wz + ez) / 2));
    B.add(placed(new THREE.BoxGeometry(nx ? 0.03 : 0.16, 0.26, nz ? 0.03 : 0.16), M.iron, wx + nx * 0.015, y - 0.08, wz + nz * 0.015));
    const a = Math.atan2(0.7 * out, 0.46);
    const br = placed(new THREE.BoxGeometry(0.035, Math.hypot(0.7 * out, 0.46), 0.035), M.ironDark, wx + nx * 0.35 * out, y - 0.25, wz + nz * 0.35 * out);
    if (nx) br.rotation.z = -nx * a;
    else br.rotation.x = nz * a;
    B.add(br);
    boxes.push({ min: V(Math.min(wx, ex) - 0.04, y - 0.5, Math.min(wz, ez) - 0.04), max: V(Math.max(wx, ex) + 0.04, y + 0.03, Math.max(wz, ez) + 0.04) });
    return lampiao(ex - nx * 0.06, y - 0.03, ez - nz * 0.06, y - 0.26, intensity, range, false);
  };

  // ══ O CHÃO (com a boca do poço do cesto do contrapeso, no vão da direita), O TETO, AS PAREDES ══
  const floorM = lambert(M.floorT.map, 0xa8aca4);
  const CQ = GE.cesto;
  const hx0 = CQ.x - CQ.half;
  const hx1 = CQ.x + CQ.half;
  const hz0 = CQ.z - CQ.half;
  const hz1 = CQ.z + CQ.half;
  kit.add(floorPlane(ES.x1, X1, Z0, GZ, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, ES.x1, Z0, ES.zPe, 0, floorM, 2 * ST));
  kit.add(floorPlane(GX1, hx0, GZ, Z1, 0, floorM, 2 * ST)); // o vão da direita, em volta do poço
  kit.add(floorPlane(hx1, X1, GZ, Z1, 0, floorM, 2 * ST));
  kit.add(floorPlane(hx0, hx1, hz1, Z1, 0, floorM, 2 * ST));
  if (hz0 > GZ + 0.01) kit.add(floorPlane(hx0, hx1, GZ, hz0, 0, floorM, 2 * ST));
  kit.add(floorPlane(X0, GX1, GZ, Z1, GAL, floorM, 2 * ST)); // a galeria
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, TETO, [], ceilM, 0.5));
  wallBox(X0 - TW, Z0, X0, Z1, 0, TETO);
  rects.push([X0 - TW, Z0 - 1, X0, Z1 + 1]);
  // a parede da DIREITA, com o ARCO da borda alta (dá para o salão de pesos): por ele o Escrivão vai
  const AR = GE.arco;
  const az0 = AR.z - AR.w / 2;
  const az1 = AR.z + AR.w / 2;
  wallBox(X1, Z0, X1 + TW, az0, 0, TETO);
  wallBox(X1, az1, X1 + TW, Z1, 0, TETO);
  wallBox(X1, az0, X1 + TW, az1, 0, BO.y);
  wallBox(X1, az0, X1 + TW, az1, BO.y + AR.h, TETO);
  {
    // o fundo do arco: escuro (o salão lá fora, ainda sem luz)
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(AR.w, AR.h), new THREE.MeshBasicMaterial({ color: 0x050506 }));
    dark.rotation.y = -Math.PI / 2;
    dark.position.set(X1 + TW - 0.02, BO.y + AR.h / 2, AR.z);
    dark.userData.noCollide = true; // (a caixa é a de trás do arco)
    kit.group.add(dark);
    boxes.push({ min: V(X1 + TW - 0.04, BO.y, az0), max: V(X1 + TW + 0.1, BO.y + AR.h, az1) });
    B.stone(0.5, 0.18, AR.w + 0.4, M.dressed, X1 - 0.05, BO.y + AR.h + 0.09, AR.z); // (o lintel)
  }
  rects.push([X1, Z0 - 1, X1 + TW, Z1 + 1], [X1 - 0.08, az0, X1 + TW, az1]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: GAL, h: TETO - GAL, wallMat: M.wall, uvScale: ST, thick: TW });
  wallBox(GX1, Z1, X1, Z1 + TW, 0, GAL); // (a parede da frente, embaixo da entrada, no vão da direita)
  rects.push([GX1, Z1, X1, Z1 + TW]);
  // a PORTA, 1 m acima do chão (a planta: -8 no mundo), no meio da parede do fundo; embaixo dela, a parede até o patamar
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: DOOR_Y, h: TETO - DOOR_Y, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('B', PO.x, X0, X1, Z0, Z1) });
  wallBox(X0, Z0 - TW, X1, Z0, 0, DOOR_Y);
  // o PATAMAR da porta e os degraus (de frente para a sala)
  wallBox(-PX, Z0, PX, PZ, 0, DOOR_Y - 0.005, M.dressed);
  boxes.push(...stairs(kit, { x0: -PX + 0.2, x1: PX - 0.2, zLow: DG.zPe, zHigh: PZ, yLow: 0, yHigh: DOOR_Y, n: DG.n }));
  for (const s of [-1, 1]) {
    // as bochechas dos degraus (muretas baixas dos lados: de lado não se sobe)
    const xa = s < 0 ? -PX : PX - 0.2;
    B.stone(0.2, DOOR_Y + 0.15, PZ - DG.zPe, M.dressed, xa + 0.1, (DOOR_Y + 0.15) / 2, (PZ + DG.zPe) / 2);
    boxes.push({ min: V(xa, 0, PZ), max: V(xa + 0.2, DOOR_Y + 0.15, DG.zPe) });
    rects.push([xa - 0.02, PZ - 0.02, xa + 0.22, DG.zPe + 0.02, DOOR_Y + 0.15]);
  }
  rects.push([-PX - 0.02, Z0, -PX + 0.25, PZ + 0.02, DOOR_Y], [PX - 0.25, Z0, PX + 0.02, PZ + 0.02, DOOR_Y]);

  // ══ A GALERIA DA ENTRADA (o bloco embaixo dela, a guarda de ferro) E A ESCADA (rente à parede da esquerda, desce 3 m) ══
  wallBox(X0, GZ, GX1, Z1, 0, GAL - 0.005);
  rects.push([X0, GZ, GX1, Z1, GAL]);
  B.stone(GX1 - X0 + 0.1, 0.16, 0.24, M.dressed, (X0 + GX1) / 2, GAL - 0.08, GZ - 0.05);
  boxes.push({ min: V(X0, GAL - 0.16, GZ - 0.17), max: V(GX1 + 0.05, GAL, GZ + 0.12) }); // (a capa avança 5 cm além da galeria)
  {
    // a GUARDA DE FERRO da Lacuna, na frente e na ponta da direita (de lá, o vão da laje)
    const RH = 1.01;
    const rail = (ax: number, az: number, bx: number, bz: number) => {
      const L = Math.hypot(bx - ax, bz - az);
      const alongX = Math.abs(bx - ax) > Math.abs(bz - az);
      const cx = (ax + bx) / 2;
      const cz = (az + bz) / 2;
      const w = (a: number, b: number) => (alongX ? [a, b] : [b, a]);
      const [w1, d1] = w(L, 0.26);
      B.stone(w1, 0.1, d1, M.dressed, cx, GAL + 0.05, cz);
      const nP = Math.max(2, Math.round(L / 1.4));
      for (let k = 0; k <= nP; k++) {
        const t = 0.02 + (0.96 * k) / nP;
        B.add(placed(new THREE.BoxGeometry(0.07, RH - 0.1, 0.07), M.iron, ax + (bx - ax) * t, GAL + 0.1 + (RH - 0.1) / 2, az + (bz - az) * t));
      }
      for (let s = 0.3; s < L - 0.15; s += 0.32) B.add(placed(new THREE.BoxGeometry(0.035, RH - 0.14, 0.035), M.ironDark, ax + ((bx - ax) * s) / L, GAL + 0.1 + (RH - 0.14) / 2, az + ((bz - az) * s) / L));
      const [w2, d2] = w(L, 0.09);
      B.add(placed(new THREE.BoxGeometry(w2, 0.06, d2), M.iron, cx, GAL + RH - 0.03, cz));
      const lo = V(Math.min(ax, bx) - (alongX ? 0 : 0.13), GAL, Math.min(az, bz) - (alongX ? 0.13 : 0));
      const hi = V(Math.max(ax, bx) + (alongX ? 0 : 0.13), GAL + RH + 0.03, Math.max(az, bz) + (alongX ? 0.13 : 0));
      boxes.push({ min: lo, max: hi });
    };
    rail(ES.x1, GZ + 0.13, GX1 - 0.13, GZ + 0.13);
    rail(GX1 - 0.13, GZ + 0.13, GX1 - 0.13, Z1);
  }
  rects.push([ES.x1 - 0.02, GZ - 0.02, GX1, GZ + 0.3], [GX1 - 0.3, GZ, GX1 + 0.02, Z1]);
  boxes.push(...stairs(kit, { x0: ES.x0, x1: ES.x1, zLow: ES.zPe, zHigh: ES.zTop, yLow: 0, yHigh: GAL, n: ES.n }));
  const SX1 = ES.x1 + 0.26;
  boxes.push(...slopedWall(kit, { x0: ES.x1, z0: ES.zPe + 0.9, x1: SX1, z1: ES.zTop, top: (_x, z) => stairY(z) + 0.95, y0: 0, segs: 10 }));
  rects.push([ES.x1 - 0.02, ES.zPe + 0.9, SX1 + 0.02, GZ + 0.3]);
  rects.push([ES.x1 - 0.02, ES.zPe + 0.3, ES.x1 + 0.1, ES.zPe + 0.9]); // (o lado dos degraus baixos: sobe-se pela frente; o 1º degrau, de lado, ainda se pisa)

  // ══ A BORDA ALTA (o Escrivão): na parede da direita e na do fundo, por cima da porta, a 4,4 m; as mísulas embaixo ══
  const inBorda = (x: number, z: number) => (x > BO.x0 && x < X1 && z > Z0 && z < BO.zF) || (z < BO.zB && z > Z0 && x > BO.xB && x < X1);
  wallBox(BO.x0, BO.zB, X1, BO.zF, BO.y - BO.esp, BO.y, M.dressed);
  wallBox(BO.xB, Z0, X1, BO.zB, BO.y - BO.esp, BO.y, M.dressed);
  for (let z = BO.zF - 1.2; z > BO.zB; z -= 2.6) corbel(B, M, X1, BO.y - BO.esp, z, -1, 0, 0.5);
  for (let x = BO.xB + 1.0; x < X1 - 1; x += 2.6) if (Math.abs(x - PO.x) > 1.5) corbel(B, M, x, BO.y - BO.esp, Z0, 0, 1, 0.5);

  // ══ A VIGA DE PEDRA DO TETO, de onde a balança pende pela corrente ══
  boxes.push(stoneBeam(kit, B, M, [X0, BA.z], [X1, BA.z], TETO - 0.6, { h: 0.6, w: 0.5, cracks: [0.4] }));
  corbel(B, M, X0, TETO - 0.6, BA.z, 1, 0, 0.62);
  corbel(B, M, X1, TETO - 0.6, BA.z, -1, 0, 0.62);
  {
    const ch = new THREE.Mesh(chainGeometry([V(BA.x, TETO - 0.6, BA.z), V(BA.x, BA.hook + 0.1, BA.z)], 0.1, 0.016), M.ironDark);
    ch.castShadow = true;
    ch.userData.noCollide = true; // (a corrente do teto, fina e alta)
    kit.group.add(ch);
  }

  // ══ A BALANÇA (pesoMovel.ts, uma viga só: o prato C, do CRIME, à esquerda; o P, da PENA, à direita). Os pratos pendem de um ESTRIBO (as correntes
  // retas nos cantos): o meio de cada prato fica livre para o que cai das bocas ══
  let solvedAt = -1;
  type PId = 'C' | 'P';
  const movel = makeMovel(kit, ctx, M, {
    x: BA.x,
    z: BA.z,
    hook: BA.hook,
    root: { braco: BA.braco, thmax: BA.thmax, desce: BA.desce, l: { prato: 'C' }, r: { prato: 'P' } },
    panY: BA.panY,
    pan: BA.pan,
    dadoDz: BA.dado_dz,
    seed: 1520,
    alto: BA.alto,
    estribo: BA.estribo,
  });
  const P = movel.pratos as Record<PId, (typeof movel.pratos)[string]>;
  const PIDS: PId[] = ['C', 'P'];

  // ── o CRIME: preso no prato C (a sapata de ferro chumbada), na frente, à esquerda; a frase talhada numa laje na frente dele (anda com o prato) ──
  const CR = SALA.crime;
  {
    const g = cestoFechado(M, CR.w, CR.h, CR.d, false);
    g.add(placed(new THREE.BoxGeometry(CR.w + 0.05, 0.035, CR.d + 0.05), M.iron, 0, 0.0175, 0));
    g.position.set(CR.dx, 0, CR.dz);
    P.C.g.add(g);
    const insW = (ws: string[], size: number) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
    const lw = Math.min(Math.max(...CR.frase.map((l) => insW(l, CR.size))) + 0.12, CR.w + 0.02);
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
      const ins = kit.inscribe({ words: ws, x: P.C.x() + CR.dx, y: wy, z: BA.z + fz + 0.014, nx: 0, nz: 1, size: CR.size, age: 0.12, seed: 1531 + i * 3 });
      for (const pp of ins.panels) P.C.g.attach(pp.mesh);
    });
  }
  const crimeBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const placeCrime = () => {
    const p = P.C;
    crimeBox.min.set(p.x() + CR.dx - CR.w / 2, p.top(), p.z + CR.dz - CR.d / 2);
    crimeBox.max.set(p.x() + CR.dx + CR.w / 2, p.top() + CR.h, p.z + CR.dz + CR.d / 2 + 0.05);
  };
  placeCrime();

  // ── as cordas, as chamas, a plaqueta do nome (o desenho da s17 e da s18) ──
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
    f.scale.set(0.16, 0.24, 1);
    f.visible = false;
    kit.group.add(f);
    return f;
  };

  // ══ AS CORDAS CRUZADAS: seis cordas, cada uma por duas roldanas, com uma coisa em cima de cada prato ══
  // A fileira: as seis bocas de cada prato numa linha, na metade de trás dele (`linha.dz`), a `passo` uma da outra; a corda `k` (0 = a de dentro)
  // desce pela boca `k` contada do meio para fora, nos dois pratos: os arcos ficam aninhados (o de dentro, mais baixo e mais curto)
  const LN = SALA.linha;
  const AN = LN.anel;
  const LZ0 = BA.z + LN.dz;
  const BOCA = LN.boca;
  const pesoDe = (nome: string) => (nome in SALA.pedras ? (SALA.pedras as Record<string, { peso: number }>)[nome].peso : (SALA.pesos as Record<string, number>)[nome]);
  const spotDx = (lado: PId, k: number) => (lado === 'C' ? 1 : -1) * (2.5 - k) * LN.passo;
  type IState = 'hang' | 'burn' | 'desce' | 'fall' | 'down';
  interface Item {
    id: string; // `${k}C` ou `${k}P`
    k: number;
    lado: PId;
    nome: string;
    peso: number;
    w: number;
    h: number;
    d: number;
    x: number; // (em cima da boca; os pratos só se mexem quando a Casa aceita, e aí nada mais pende)
    dx: number;
    g: THREE.Group;
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    flame: THREE.Sprite;
    state: IState;
    ring: number; // a altura do anel (o alto da coisa + 6 cm)
    from: number;
    t: number;
    vy: number;
    foot: THREE.Vector3;
    box: Box;
  }
  // a posição de repouso de cada corda pela regra da roda: +1 o P desce, -1 o C desce, 0 IGUAL (ficam no meio, onde foram deixados)
  const pos0 = SALA.cordas.map((c) => Math.sign(pesoDe(c.P) - pesoDe(c.C)));
  const ring0 = (lado: PId, k: number) => (pos0[k] === 0 ? AN.meio : (lado === 'P') === pos0[k] > 0 ? AN.baixo : AN.alto);
  const items: Item[] = [];
  const pares: [Item, Item][] = [];
  SALA.cordas.forEach((c, k) => {
    const par = PIDS.map((lado) => {
      const nome = (c as Record<string, string>)[lado];
      const pedra = nome in SALA.pedras;
      const dim = pedra ? (SALA.pedras as Record<string, { w: number; h: number; d: number }>)[nome] : SALA.cesto;
      const dx = spotDx(lado, k);
      const x = P[lado].x() + dx;
      const g = new THREE.Group();
      kit.group.add(g);
      const foot = V(x, ring0(lado, k) - 0.06 - dim.h, LZ0);
      g.position.copy(foot);
      g.updateMatrixWorld(true);
      if (!pedra) {
        // o CESTO FECHADO, iguais por fora: o corpo, a tampa, as cintas, a argola; a plaqueta de pedra escura com o NOME talhado na frente
        const cb = cestoFechado(M, dim.w, dim.h, dim.d, true);
        g.add(cb);
        const pl = placed(new THREE.BoxGeometry(dim.w * 0.78, dim.h * 0.66, 0.02), plaqueMat(), 0, dim.h * 0.48, dim.d / 2 + 0.01);
        pl.userData.noCollide = true;
        g.add(pl);
        g.updateMatrixWorld(true);
        const ins = kit.inscribe({ words: [nome], x, y: foot.y + dim.h * 0.48, z: LZ0 + dim.d / 2 + 0.024, nx: 0, nz: 1, size: Math.min(0.2, dim.h * 0.56), age: 0.12, seed: 1600 + k * 7 + (lado === 'P' ? 3 : 0), frame: true });
        for (const pp of ins.panels) g.attach(pp.mesh);
      } else {
        // a PEDRA: o bloco com o rótulo na frente (GRANDE ou PEQUENO) e a argola de ferro em cima
        // (a arte, §166.1) a pedra é a CLARA dos pesos do segredo (`paleStone`: a mesma do GRANDE e do PEQUENO presos na laje e do GRANDE do cesto
        // aberto; o mesmo peso, a mesma pedra). Da galeria, contra a parede escura, a pedra clara salta e o cesto de ferro lê como cesto: a altura
        // de cada coisa se lê de longe. O rótulo vai numa plaqueta da pedra escura dos cestos (a cal clara na pedra clara sumia de perto); o
        // tamanho, o lugar e o glifo não mudaram
        const st = placed(new THREE.BoxGeometry(dim.w, dim.h, dim.d), paleStone(), 0, dim.h / 2, 0);
        st.castShadow = true;
        st.userData.noCollide = true;
        g.add(st);
        const r = placed(new THREE.TorusGeometry(0.045, 0.014, 5, 10), M.iron, 0, dim.h + 0.05, 0);
        r.userData.noCollide = true;
        g.add(r);
        const pl = placed(new THREE.BoxGeometry(dim.w * 0.82, dim.h * 0.7, 0.02), plaqueMat(), 0, dim.h * 0.5, dim.d / 2 + 0.01);
        pl.userData.noCollide = true;
        g.add(pl);
        g.updateMatrixWorld(true);
        const ins = kit.inscribe({ words: [nome], x, y: foot.y + dim.h * 0.5, z: LZ0 + dim.d / 2 + 0.024, nx: 0, nz: 1, size: Math.min(0.2, dim.h * 0.62), age: 0.15, seed: 1640 + k * 7 + (lado === 'P' ? 3 : 0), frame: true });
        for (const pp of ins.panels) g.attach(pp.mesh);
      }
      const ropeMat = ropeMat0().clone();
      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.userData.noCollide = true; // (fina)
      kit.group.add(rope);
      const it: Item = { id: `${k}${lado}`, k, lado, nome, peso: pesoDe(nome), w: dim.w, h: dim.h, d: dim.d, x, dx, g, rope, ropeMat, flame: flameSprite(), state: 'hang', ring: ring0(lado, k), from: 0, t: 0, vy: 0, foot, box: { min: V(0, 0, 0), max: V(0, 0, 0) } };
      items.push(it);
      return it;
    }) as [Item, Item];
    pares.push(par);
  });
  const parDe = (it: Item) => pares[it.k][it.lado === 'C' ? 1 : 0];
  const setItem = (it: Item) => {
    if (it.state === 'down') {
      const p = P[it.lado];
      it.foot.set(p.x() + it.dx, p.top(), p.z + LN.dz);
    } else if (it.state !== 'fall') it.foot.set(it.x, it.ring - 0.06 - it.h, LZ0);
    else it.ring = it.foot.y + it.h + 0.06;
    it.g.position.copy(it.foot);
    it.box.min.set(it.foot.x - it.w / 2, it.foot.y, it.foot.z - it.d / 2);
    it.box.max.set(it.foot.x + it.w / 2, it.foot.y + it.h + 0.04, it.foot.z + it.d / 2 + 0.03);
    // a corda: da argola até a boca, enquanto pende; queimada, sobra o nó de ferro rente à boca (a outra ponta a puxou para dentro)
    if (it.state === 'hang' || it.state === 'burn' || it.state === 'desce') setRope(it.rope, V(it.x, it.ring + 0.03, LZ0), V(it.x, BOCA - 0.01, LZ0));
    else setRope(it.rope, V(it.x, BOCA - 0.1, LZ0), V(it.x, BOCA - 0.01, LZ0));
  };
  const resetItem = (it: Item) => {
    it.state = 'hang';
    it.ring = ring0(it.lado, it.k);
    it.t = 0;
    it.vy = 0;
    it.flame.visible = false;
    it.ropeMat.color.setHex(0x8a7550);
    setItem(it);
  };
  items.forEach(resetItem);
  // AS BOCAS, OS TUBOS, AS ROLDANAS E OS ARCOS (ferro): em cima de cada prato, uma régua de ferro
  // com as seis bocas, presa no teto por tirantes atrás; de cada boca sobe um tubo até o arco da corda dela; nas quinas do arco, as roldanas
  {
    const iron: THREE.BufferGeometry[] = [];
    const ironD: THREE.BufferGeometry[] = [];
    const put = (arr: THREE.BufferGeometry[], g: THREE.BufferGeometry, x: number, y: number, z: number) => {
      const gg = (g.index ? g.toNonIndexed() : g).translate(x, y, z);
      if (gg.attributes.uv) gg.deleteAttribute('uv');
      arr.push(gg);
    };
    const AR = LN.arco;
    // (a arte, §166.1) a FERRARIA da máquina, sem mudar nenhuma medida que o puzzle usa (as bocas, a régua e as caixas delas, a fileira, as alturas
    // dos arcos): a régua é uma barra forjada (o corpo escuro com a borda clara em cima, como as barras da s17, os cravos na frente, os cabeços nas
    // pontas e as mãos que a prendem aos tirantes); cada boca é um FUNIL de ferro com a goela escura (de baixo se vê o furo por onde a corda some);
    // o tubo tem anéis (lê como cano, não como vara); a roldana fica tangente ao tubo (a corda sobe pelo cano, dá a volta por cima da roda e corre
    // pelo arco), com o cubo e o esquadro atrás; o arco é um perfil escuro com a borda clara em cima. Nada novo cruza um arco nem fica na frente
    // de uma corda: de cada boca se segue a corda até o arco dela e até a outra boca
    const RR = 0.11; // (o raio da roldana)
    const goela: THREE.BufferGeometry[] = [];
    for (const lado of PIDS) {
      const px = P[lado].x();
      const xs = [0, 1, 2, 3, 4, 5].map((k) => px + spotDx(lado, k));
      const x0 = Math.min(...xs) - 0.3;
      const x1 = Math.max(...xs) + 0.3;
      put(ironD, new THREE.BoxGeometry(x1 - x0, 0.065, 0.26), (x0 + x1) / 2, BOCA + 0.1525, LZ0); // a régua (o corpo)
      put(iron, new THREE.BoxGeometry(x1 - x0, 0.015, 0.26), (x0 + x1) / 2, BOCA + 0.1925, LZ0); // (a borda clara em cima)
      for (const x of [x0 + 0.04, x1 - 0.04]) put(iron, new THREE.BoxGeometry(0.08, 0.08, 0.26), x, BOCA + 0.16, LZ0); // (os cabeços das pontas)
      boxes.push({ min: V(x0, BOCA + 0.12, LZ0 - 0.13), max: V(x1, BOCA + 0.2, LZ0 + 0.13) });
      for (const x of [x0 + 0.08, x1 - 0.08]) {
        put(ironD, new THREE.BoxGeometry(0.05, TETO - BOCA - 0.2, 0.05), x, (TETO + BOCA + 0.2) / 2, LZ0 - 0.24); // os tirantes
        put(iron, new THREE.BoxGeometry(0.07, 0.05, 0.13), x, BOCA + 0.16, LZ0 - 0.19); // (a mão do tirante: da régua até ele)
        put(iron, new THREE.BoxGeometry(0.16, 0.03, 0.16), x, TETO - 0.015, LZ0 - 0.24); // (a chapa no teto)
      }
      for (const x of xs) {
        put(iron, new THREE.CylinderGeometry(0.045, 0.08, 0.12, 8), x, BOCA + 0.06, LZ0); // a boca (o funil)
        put(iron, new THREE.BoxGeometry(0.1, 0.02, 0.012), x, BOCA + 0.1525, LZ0 + 0.135); // (a chapa do cravo, na frente da régua)
        goela.push(new THREE.CircleGeometry(0.05, 8).rotateX(Math.PI / 2).translate(x, BOCA - 0.002, LZ0));
        boxes.push({ min: V(x - 0.075, BOCA, LZ0 - 0.075), max: V(x + 0.075, BOCA + 0.12, LZ0 + 0.075) });
      }
    }
    SALA.cordas.forEach((_, k) => {
      const y = AR.y0 + k * AR.dy;
      const xc = P.C.x() + spotDx('C', k);
      const xp = P.P.x() + spotDx('P', k);
      for (const [x, s] of [[xc, 1], [xp, -1]] as const) {
        const y0 = BOCA + 0.2;
        put(ironD, new THREE.BoxGeometry(0.07, y - y0, 0.07), x, (y + y0) / 2, LZ0); // o tubo
        // (os anéis do cano: em cima da régua, embaixo da roldana e a cada ~0,7 m)
        const n = Math.max(1, Math.round((y - y0) / 0.7));
        for (let j = 0; j <= n; j++) put(iron, new THREE.BoxGeometry(0.1, 0.035, 0.1), x, y0 + 0.02 + ((y - y0 - 0.08) * j) / n, LZ0);
        const wx = x + s * RR; // (a roda tangente ao cano, do lado de dentro)
        put(iron, new THREE.CylinderGeometry(RR, RR, 0.045, 12).rotateX(Math.PI / 2), wx, y, LZ0); // a roldana
        put(ironD, new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6).rotateX(Math.PI / 2), wx, y, LZ0 + 0.01); // (o cubo)
        put(ironD, new THREE.BoxGeometry(0.26, 0.26, 0.02), wx, y, LZ0 - 0.045); // (o esquadro atrás da roda, do cano até o arco)
      }
      // o arco (a corda passa dentro dele), de uma roda à outra, rente ao alto delas
      put(ironD, new THREE.BoxGeometry(xp - xc - 2 * RR, 0.06, 0.06), (xc + xp) / 2, y + RR - 0.01, LZ0);
      put(iron, new THREE.BoxGeometry(xp - xc - 2 * RR, 0.014, 0.064), (xc + xp) / 2, y + RR + 0.026, LZ0); // (a borda clara em cima)
    });
    {
      const m = new THREE.Mesh(mergeGeometries(goela)!, new THREE.MeshBasicMaterial({ color: 0x050505 }));
      m.userData.noCollide = true; // (a goela das bocas: a caixa é a da boca)
      m.userData.noShadow = true;
      kit.group.add(m);
    }
    for (const [arr, mat] of [[iron, M.iron], [ironD, M.ironDark]] as const) {
      const m = new THREE.Mesh(mergeGeometries(arr)!, mat);
      m.castShadow = true;
      m.userData.noCollide = true; // (alto; as caixas da régua e das bocas seguram o dado)
      kit.group.add(m);
    }
  }

  // os RÓTULOS: CRIME à esquerda do prato da esquerda, PENA à direita do da direita (pedrinhas lavradas, a palavra com a moldura do rótulo)
  const RO = SALA.rotulos;
  for (const [w, [x, z]] of [['crime', RO.crime], ['pena', RO.pena]] as const) {
    B.stone(0.5, 0.95, 0.3, M.dressed, x, 0.475, z);
    B.stone(0.58, 0.08, 0.38, M.dressed, x, 0.99, z);
    kit.solid(new THREE.Box3(V(x - 0.29, 0, z - 0.19), V(x + 0.29, 1.03, z + 0.19)));
    kit.inscribe({ words: [w], x, y: RO.y, z: z + 0.155, nx: 0, nz: 1, size: RO.size, age: 0.12, seed: 1531 + w.length, frame: true });
  }

  // ══ A MOLDURA (parede da esquerda, depois da escada): as três confirmadas talhadas ══
  const MO = SALA.moldura;
  const mx = MO.x;
  {
    const top = MO.ys[0] + 0.34;
    const bot = MO.ys[MO.ys.length - 1] - 0.36;
    B.stone(0.08, top - bot, MO.w, M.dressed, mx + 0.04, (top + bot) / 2, MO.z);
    B.stone(0.16, 0.1, MO.w + 0.1, M.dressed, mx + 0.08, top + 0.05, MO.z);
    B.stone(0.16, 0.1, MO.w + 0.1, M.dressed, mx + 0.08, bot - 0.05, MO.z);
    boxes.push({ min: V(mx, bot - 0.1, MO.z - MO.w / 2 - 0.05), max: V(mx + 0.16, top + 0.1, MO.z + MO.w / 2 + 0.05) });
    rects.push([mx, MO.z - MO.w / 2 - 0.05, mx + 0.2, MO.z + MO.w / 2 + 0.05]);
  }
  SALA.frases.forEach((f, i) => kit.inscribe({ words: f.w, x: mx + 0.085, y: MO.ys[i], z: MO.z, nx: 1, nz: 0, size: MO.size, age: 0.12, seed: 1541 + i * 7 }));

  // ══ A PORTA: «PENA IGUAL CRIME CONFIRMADO» (acende quando a balança assenta no meio): só o estado final, nada de quantos nem de como ══
  // (a arte, §166.1) a tábua tem uma linha só: a laje encolheu para a linha (com um palmo de folga de cada lado) e ficou centrada nela (era 2,5 m,
  // deslocada para a direita, onde ficavam os soquetes da versão antiga), e é uma laje inteira (`mono`: sem as juntas da cantaria atrás dos glifos)
  const PTW = PO.frase.length * 124 * (0.26 / 96) + (PO.frase.length - 1) * 0.26 * 0.55 + 0.44;
  B.stone(PTW, 0.52, 0.04, M.mono, PO.fx, PO.fy, Z0 + 0.012);
  const portaIns = kit.inscribe({ words: PO.frase, x: PO.fx, y: PO.fy, z: Z0 + 0.045, nx: 0, nz: 1, size: 0.26, age: 0.12, seed: 1551, frame: true });
  const portaLine = makeBurnLine(kit, portaIns, { size: 0.26, hold: () => ctx.dark() > 0.3, seed: 1553, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });

  // ══ O SEGREDO: a laje em contrapeso, o cesto aberto no poço, a roda lá em cima, o nicho da gema na borda ══
  const LJ = GE.laje;
  const RD = GE.roda;
  const ljx = (LJ.x0 + LJ.x1) / 2;
  const ljz = (LJ.z0 + LJ.z1) / 2;
  const travel = BO.y - LJ.baixo;
  const shaft = weightShaft(kit, B, M, CQ.x, CQ.z, 0, { half: CQ.half, depth: travel + 0.6, curb: 0.9, railAxis: 'x' });
  boxes.push(...shaft.boxes);
  {
    // a capa do meio-fio avança 5 cm para fora, e os trilhos sobem 2,1 m acima dele (weightShaft só dá caixa às muretas)
    const out = CQ.half + 0.3;
    const cap = 0.07;
    boxes.push(
      { min: V(CQ.x - out - cap, 0.8, CQ.z - out - cap), max: V(CQ.x + out + cap, 0.9, CQ.z - CQ.half) },
      { min: V(CQ.x - out - cap, 0.8, CQ.z + CQ.half), max: V(CQ.x + out + cap, 0.9, CQ.z + out + cap) },
      { min: V(CQ.x - out - cap, 0.8, CQ.z - CQ.half), max: V(CQ.x - CQ.half, 0.9, CQ.z + CQ.half) },
      { min: V(CQ.x + CQ.half, 0.8, CQ.z - CQ.half), max: V(CQ.x + out + cap, 0.9, CQ.z + CQ.half) },
    );
    for (const sx of [-1, 1]) boxes.push({ min: V(CQ.x + sx * (CQ.half - 0.04) - 0.08, 0.9, CQ.z - 0.16), max: V(CQ.x + sx * (CQ.half - 0.04) + 0.08, 3.0, CQ.z + 0.16) }); // (com as braçadeiras)
  }
  rects.push(shaft.rect);
  // a laje (anda): a pedra, as duas pedras presas por cima (o GRANDE e o PEQUENO), as correntes dos lados até a canga e a canga
  const lajeG = new THREE.Group();
  kit.group.add(lajeG);
  {
    const w = LJ.x1 - LJ.x0;
    const d = LJ.z1 - LJ.z0;
    const slab = placed(new THREE.BoxGeometry(w, LJ.h, d), M.dressed, 0, -LJ.h / 2, 0);
    slab.castShadow = slab.receiveShadow = true;
    slab.userData.noCollide = true; // (a caixa anda com ela)
    lajeG.add(slab);
    const P = paleStone();
    for (const [w0, h0, x, z] of [[0.3, 0.3, -w / 2 + 0.25, -d / 2 + 0.22], [0.2, 0.15, -w / 2 + 0.62, -d / 2 + 0.17]] as const) {
      const s = placed(new THREE.BoxGeometry(w0, h0, w0), P, x, h0 / 2, z);
      s.castShadow = true;
      s.userData.noCollide = true;
      lajeG.add(s);
      const shoe = placed(new THREE.BoxGeometry(w0 + 0.03, 0.035, w0 + 0.03), M.iron, x, 0.0175, z);
      shoe.userData.noCollide = true;
      lajeG.add(shoe);
    }
    // as duas correntes (na frente e atrás, pelo meio: quem pisa passa entre elas para a borda) e a canga a 2,1 m
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(chainGeometry([V(0, 0.02, (s * d) / 2 - s * 0.05), V(0, 2.1, (s * d) / 2 - s * 0.05)], 0.1, 0.014), M.ironDark);
      c.userData.noCollide = true;
      lajeG.add(c);
    }
    const yoke = placed(new THREE.BoxGeometry(0.1, 0.1, d - 0.02), M.iron, 0, 2.15, 0);
    yoke.userData.noCollide = true;
    lajeG.add(yoke);
  }
  const lajeBox: Box = { min: V(LJ.x0, 0, LJ.z0), max: V(LJ.x1, 0, LJ.z1) };
  const lajeStones: Box[] = [
    { min: V(0, 0, 0), max: V(0, 0, 0) },
    { min: V(0, 0, 0), max: V(0, 0, 0) },
  ];
  boxes.push(lajeBox, ...lajeStones);
  // o cesto do contrapeso (anda): aberto, de ferro, com um GRANDE preso no fundo, atrás
  const cestoG = new THREE.Group();
  kit.group.add(cestoG);
  const CM = CQ.meio;
  {
    const parts: THREE.Mesh[] = [placed(new THREE.BoxGeometry(2 * CM, 0.05, 2 * CM), M.ironDark, 0, -0.025, 0)];
    // (a arte, §142.6) o cesto ABERTO é de GRADE: o aro de cima e o de baixo, os quatro cantos e as barras de cada lado, a 12 cm (o dado não
    // passa). É o único cesto da sala que mostra o que tem dentro: da laje, do chão em frente e da galeria, o GRANDE se vê por entre as barras e
    // por cima. As caixas do dado continuam as chapas de antes (cb 1 a 4)
    for (const yy of [0.02, CQ.h - 0.02])
      for (const [w, d, x, z] of [[2 * CM, 0.04, 0, CM - 0.02], [2 * CM, 0.04, 0, -CM + 0.02], [0.04, 2 * CM, CM - 0.02, 0], [0.04, 2 * CM, -CM + 0.02, 0]] as const) parts.push(placed(new THREE.BoxGeometry(w, 0.04, d), M.iron, x, yy, z));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(placed(new THREE.BoxGeometry(0.045, CQ.h, 0.045), M.iron, sx * (CM - 0.02), CQ.h / 2, sz * (CM - 0.02)));
    for (let k = 1; k < 5; k++) {
      const u = -CM + (2 * CM * k) / 5;
      for (const s of [-1, 1]) {
        parts.push(placed(new THREE.BoxGeometry(0.022, CQ.h - 0.06, 0.022), M.ironDark, u, CQ.h / 2, s * (CM - 0.02)));
        parts.push(placed(new THREE.BoxGeometry(0.022, CQ.h - 0.06, 0.022), M.ironDark, s * (CM - 0.02), CQ.h / 2, u));
      }
    }
    parts.push(placed(new THREE.BoxGeometry(0.3, 0.3, 0.3), paleStone(), 0, 0.15, CM - 0.2));
    parts.push(placed(new THREE.BoxGeometry(0.33, 0.035, 0.33), M.iron, 0, 0.0175, CM - 0.2)); // (a sapata: o GRANDE está preso no fundo, como os da laje)
    for (const s of [-1, 1]) parts.push(placed(new THREE.BoxGeometry(0.03, 0.9, 0.03), M.ironDark, s * (CM - 0.03), CQ.h + 0.3, 0)); // a alça
    parts.push(placed(new THREE.BoxGeometry(2 * CM, 0.04, 0.04), M.iron, 0, CQ.h + 0.75, 0));
    // (a arte, §142.6) uma malha por material: a grade tem ~40 barras, e cada uma seria um desenho (e mais seis por luz com sombra)
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    for (const m of parts) {
      m.updateMatrix();
      const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      byMat.set(m.material as THREE.Material, [...(byMat.get(m.material as THREE.Material) ?? []), g0.applyMatrix4(m.matrix)]);
    }
    byMat.forEach((gs, mat) => {
      const m = new THREE.Mesh(mergeGeometries(gs)!, mat);
      m.castShadow = true;
      m.userData.noCollide = true; // (as caixas andam com ele)
      cestoG.add(m);
    });
  }
  const cestoBoxes: Box[] = [0, 1, 2, 3, 4, 5].map(() => ({ min: V(0, 0, 0), max: V(0, 0, 0) }));
  boxes.push(...cestoBoxes);
  // (a mira do posicionar: uma caixa invisível em volta do cesto, com soquete no fundo da metade da frente, a da C7)
  // (alta até a alça: de cima da laje, por cima do meio-fio do poço, o que se vê do cesto é a borda e a alça, e a mira em qualquer uma delas serve)
  const CATCH_H = CQ.h + 0.85;
  const catcher = new THREE.Mesh(new THREE.BoxGeometry(2 * CM + 0.12, CATCH_H, 2 * CM + 0.12), new THREE.MeshBasicMaterial());
  catcher.visible = false;
  catcher.userData.aimOnly = true;
  catcher.userData.noCollide = true; // (a mira em volta do cesto, que tem as caixas dele)
  const sockC = { x: CQ.x, y: 0, z: CQ.z - 0.12, r: 1 };
  catcher.userData.socket = sockC;
  kit.group.add(catcher);
  kit.surfaces.push(catcher);
  const onLaje = () => {
    const st = ctx.die.state;
    if (st !== 'rest' && st !== 'placing') return false;
    const p = ctx.die.pos;
    return p.x > LJ.x0 - 0.05 && p.x < LJ.x1 + 0.05 && p.z > LJ.z0 - 0.05 && p.z < LJ.z1 + 0.05 && Math.abs(p.y - ctx.die.R - roda.ya) < 0.45;
  };
  const inCesto = () => {
    const st = ctx.die.state;
    if (st !== 'rest' && st !== 'placing') return false;
    const p = ctx.die.pos;
    return Math.abs(p.x - CQ.x) < CM + 0.05 && Math.abs(p.z - CQ.z) < CM + 0.05 && p.y > roda.yb - 0.1 && p.y < roda.yb + ctx.die.R + 0.45;
  };
  // a corrente na roda (pesoRoda.ts, a regra da s3): a laje (3) × o cesto (2): pende, a laje embaixo. O dado no cesto (4 × 3): a laje sobe
  const roda = makeRoda(ctx, { a: { mass: LJ.massa, top: BO.y, on: onLaje }, b: { mass: CQ.massa, top: CQ.fundo, on: inCesto }, travel, k0: 1 });
  const wc = V(CQ.x, RD.y, (ljz + CQ.z) / 2);
  const wheel = rodaWheel(kit, M, { c: wc, r: RD.r, axis: 'x', aSide: V(ljx, RD.y, ljz), ratchet: 0.22 });
  B.add(placed(new THREE.BoxGeometry(0.5, TETO - RD.y, 0.12), M.ironDark, CQ.x, (TETO + RD.y) / 2, wc.z)); // o garfo da roda, preso no teto
  boxes.push({ min: V(CQ.x - 0.3, RD.y - RD.r - 0.1, wc.z - RD.r - 0.1), max: V(CQ.x + 0.3, TETO, wc.z + RD.r + 0.1) });
  const chain = rodaChain(kit, M, () => [V(ljx, roda.ya + 2.2, ljz), ...[...Array(13)].map((_, i) => V(CQ.x, RD.y + Math.sin((i / 12) * Math.PI) * RD.r, wc.z + Math.cos((i / 12) * Math.PI) * -RD.r)), V(CQ.x, roda.yb + CQ.h + 0.77, CQ.z)]);
  const placeGem = () => {
    const ya = roda.ya;
    const yb = roda.yb;
    lajeG.position.set(ljx, ya, ljz);
    lajeBox.min.y = ya - LJ.h;
    lajeBox.max.y = ya;
    const w = LJ.x1 - LJ.x0;
    const d = LJ.z1 - LJ.z0;
    for (const [b, w0, h0, x, z] of [[lajeStones[0], 0.3, 0.3, -w / 2 + 0.25, -d / 2 + 0.22], [lajeStones[1], 0.2, 0.15, -w / 2 + 0.62, -d / 2 + 0.17]] as const) {
      b.min.set(ljx + x - w0 / 2, ya, ljz + z - w0 / 2);
      b.max.set(ljx + x + w0 / 2, ya + h0, ljz + z + w0 / 2);
    }
    cestoG.position.set(CQ.x, yb, CQ.z);
    const cb = (i: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      cestoBoxes[i].min.set(CQ.x + x0, yb + y0, CQ.z + z0);
      cestoBoxes[i].max.set(CQ.x + x1, yb + y1, CQ.z + z1);
    };
    cb(0, -CM, -0.05, -CM, CM, 0, CM);
    cb(1, -CM, 0, CM - 0.04, CM, CQ.h, CM);
    cb(2, -CM, 0, -CM, CM, CQ.h, -CM + 0.04);
    cb(3, CM - 0.04, 0, -CM, CM, CQ.h, CM);
    cb(4, -CM, 0, -CM, -CM + 0.04, CQ.h, CM);
    cb(5, -0.15, 0, CM - 0.35, 0.15, 0.3, CM - 0.05);
    catcher.position.set(CQ.x, yb + CATCH_H / 2 - 0.04, CQ.z);
    sockC.y = yb;
    wheel.spin(roda.turn);
    chain.update();
  };
  placeGem();
  // o nicho da gema, na parede do fundo, em cima da borda, ao lado do título
  let bonus = false;
  const NI = GE.nicho;
  const niche = makeGemNiche(kit, ctx, NI[0], NI[1], NI[2], 0, 1, () => (bonus = true), 'esc');

  // ══ O ESCRIVÃO na borda, e o título a giz em cima da porta (HISTORIA.md E3: escreve e vai; sem fala; força 1) ══
  const ESC = SALA.escrivao;
  const titulo = kit.inscribe({ words: ['escrever'], x: ESC.titulo[0], y: ESC.titulo[1], z: Z0 + 0.03, nx: 0, nz: 1, size: ESC.size, seed: 1561, chalk: true });
  titulo.panels.forEach((_, k) => titulo.setReveal(k, 0));
  titulo.hidden = true;
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.position.set(ESC.x, BO.y, ESC.z);
  scribe.group.rotation.y = Math.PI; // de frente para a parede do fundo
  kit.group.add(scribe.group);
  const scribeBox: Box = { min: V(ESC.x - 0.4, BO.y, ESC.z - 0.4), max: V(ESC.x + 0.4, BO.y + 1.9, ESC.z + 0.4) };
  boxes.push(scribeBox);
  type EscFase = 'escreve' | 'vira' | 'anda' | 'some' | 'foi';
  let escFase: EscFase = 'escreve';
  let escT = 0;
  let escK = 0; // o título: quanto já foi escrito
  // o pó de giz que ainda cai do título (e do nicho), depois que ele vai: pontinhos frios que descem devagar
  const DUST = 26;
  const dPos = new Float32Array(DUST * 3);
  const dVel = new Float32Array(DUST);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xe4ebf2, size: 0.03, transparent: true, opacity: 0.8, depthWrite: false });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  dust.visible = false;
  dust.userData.noCollide = true; // (pó no ar)
  kit.group.add(dust);
  let rs = 1571;
  const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const respawn = (i: number) => {
    const atNiche = i % 4 === 3;
    dPos[i * 3] = atNiche ? NI[0] + (rnd() - 0.5) * 0.9 : ESC.titulo[0] + (rnd() - 0.5) * 0.6;
    dPos[i * 3 + 1] = atNiche ? NI[1] + 0.5 : ESC.titulo[1] - 0.1 + (rnd() - 0.5) * 0.3;
    dPos[i * 3 + 2] = Z0 + 0.05 + rnd() * 0.08;
    dVel[i] = 0.08 + rnd() * 0.12;
  };
  for (let i = 0; i < DUST; i++) {
    respawn(i);
    dPos[i * 3 + 1] -= rnd() * 1.2;
  }
  const scribeGone = () => {
    escFase = 'foi';
    scribe.group.visible = false;
    scribeBox.min.set(0, -50, 0);
    scribeBox.max.set(0, -50, 0);
    escK = 1;
    titulo.panels.forEach((_, k) => titulo.setReveal(k, 1));
    titulo.hidden = false;
    dust.visible = true;
  };

  // ══ A ARTE (cenógrafo, DESIGN.md §142.6): a sala onde a Casa pesava o que não se via ══
  // Para que servia: aqui se pesavam cargas FECHADAS. Elas desciam das bocas de ferro para os pratos, o CRIME já estava no seu, e quem pesava não
  // abria nada: lia as frases da parede e fazia a conta. Por isso a sala é de LER: um lampião em cima de cada coisa escrita (a moldura, a tábua
  // da porta, e os dois pratos), e o resto, pedra no escuro. Da borda alta, quem escrevia os títulos passava para o salão de pesos.
  {
    // A VIGA DOS LAMPIÕES, 1,8 m na frente da balança (a mesma verga da viga da balança), e os dois lampiões dos pratos: cada um em cima do
    // rótulo dele, por fora da balança, a chama a 3,7 m. Acendem de frente e de lado as coisas penduradas, a frase do CRIME e os rótulos.
    // (a arte, §166.1) A máquina ficou mais larga (as fileiras vão de x -2,95 a 4,15) e os rótulos foram para fora dela (x -3,95 e 5,15): os
    // lampiões foram junto, para em cima deles (eram x -2,8 e 4,0, por cima das fileiras novas). Por que por fora, e não em cima de cada fileira:
    // de qualquer ponto da galeria, um lampião pendurado na frente da máquina cai em cima de uma coisa recolhida (abaixo da altura do olho) ou
    // de um arco (acima), e a corrente dele seria mais um traço vertical entre os canos; por fora, ele só passa, visto da ponta esquerda da
    // galeria, na frente da corda do TRÊS. E fica fora dos arcos de arremesso (atrás de quem arremessa rente ao prato; acima do arco de quem
    // arremessa de longe nas de baixo)
    const LZ = BA.z + 1.8;
    const BY = TETO - 0.6;
    boxes.push(stoneBeam(kit, B, M, [X0, LZ], [X1, LZ], BY, { h: 0.6, w: 0.5 }));
    corbel(B, M, X0, BY, LZ, 1, 0, 0.62);
    corbel(B, M, X1, BY, LZ, -1, 0, 0.62);
    for (const z of [LZ, BA.z]) boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    const LXS = [SALA.rotulos.crime[0], SALA.rotulos.pena[0]];
    lampiao(LXS[0], BY - 0.03, LZ, 3.95, 40, 8.5, false);
    lampiao(LXS[1], BY - 0.03, LZ, 3.95, 40, 8.5, false);
    for (const x of LXS) B.add(placed(new THREE.BoxGeometry(0.12, 0.03, 0.12), M.iron, x, BY - 0.015, LZ)); // (a argola chumbada)

    // O ARCO DA BORDA (por onde o Escrivão vai): dois batentes de pedra lavrada e a verga em cima (a que já estava), o vão escuro atrás
    for (const s of [-1, 1]) {
      const zc = AR.z + s * (AR.w / 2 + 0.1);
      B.stone(0.12, AR.h, 0.2, M.dressed, X1 - 0.06, BO.y + AR.h / 2, zc);
      boxes.push({ min: V(X1 - 0.12, BO.y, zc - 0.1), max: V(X1, BO.y + AR.h, zc + 0.1) });
      rects.push([X1 - 0.14, zc - 0.12, X1, zc + 0.12, BO.y + AR.h]);
    }
    // o pó do giz no chão da borda, embaixo do título, e a pedra gasta por quem andava nela até o arco (só se vê de lá de cima, no segredo)
    kit.decal(0.9, 0.5, 'gizpo', gizPoTexture, ESC.titulo[0], BO.y + 0.006, Z0 + 0.32, -Math.PI / 2, 0, 0);
    kit.wear([[BO.xB + 0.6, Z0 + 0.6], [X1 - 0.4, Z0 + 0.6]], 0.6, BO.y);

    // A TÁBUA DA PORTA: a capa por cima e o peitoril embaixo (a laje lê como tábua, não como um pedaço da parede); (a arte, §166.1) uma linha só:
    // a capa e o peitoril acompanham a laje nova, e quatro GRAMPOS de ferro a prendem na parede (a sala é de ferraria; rentes, sem caixa própria)
    const tx = PO.fx;
    const tTop = PO.fy + 0.26;
    const tBot = PO.fy - 0.26;
    B.stone(PTW + 0.2, 0.08, 0.13, M.dressed, tx, tTop + 0.04, Z0 + 0.065);
    B.stone(PTW + 0.1, 0.06, 0.1, M.dressed, tx, tBot - 0.03, Z0 + 0.05);
    boxes.push({ min: V(tx - PTW / 2 - 0.1, tTop, Z0), max: V(tx + PTW / 2 + 0.1, tTop + 0.08, Z0 + 0.13) }, { min: V(tx - PTW / 2 - 0.05, tBot - 0.06, Z0), max: V(tx + PTW / 2 + 0.05, tBot, Z0 + 0.1) });
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const gx = tx + sx * (PTW / 2 + 0.02);
        const gy = PO.fy + sy * 0.15;
        B.add(placed(new THREE.BoxGeometry(0.16, 0.035, 0.02), M.ironDark, gx, gy, Z0 + 0.04));
        B.add(placed(new THREE.BoxGeometry(0.03, 0.03, 0.025), M.iron, gx + sx * 0.06, gy, Z0 + 0.045)); // (o cravo na parede)
      }

    // A ÁGUA (vem por baixo da borda, longe das frases e da balança): a linha da umidade no pé das paredes, um escorrido embaixo da borda do
    // fundo, à direita da porta, com o chão encharcado e a gota
    tideLine(kit, ES.x1 + 0.3, GZ, GX1, GZ, 0, 0, -1, 0.6);
    tideLine(kit, PX + 0.3, Z0, 5.6, Z0, 0, 0, 1, 0.55);
    seep(kit, 4.6, BO.y - BO.esp - 0.05, Z0, 0, 1, 2.6, 0.5);
    wetPatch(kit, 4.6, 0, Z0 + 0.75, 0.9, 0.6, 41, 0);
    // QUEM PASSOU: embaixo da galeria, à esquerda, longe do puzzle, a vela de alguém e a contagem dele
    traces(kit, 1, -4.6, GZ - 0.45, { x: -4.4, z: GZ, nx: 0, nz: -1 }, 15);
    // a fuligem velha em cima das tochas
    kit.soot(X1, 2.9, -4.2, -1, 0, 0.6, 1.2);
    kit.soot(6.6, 2.9, Z0, 0, 1, 0.6, 1.0);
    kit.soot(-7.2, 2.9, Z0, 0, 1, 0.6, 1.0);
    kit.soot(-4.0, GAL + 2.4, Z1, 0, -1, 0.55, 0.9);
    kit.soot(2.4, GAL + 2.4, Z1, 0, -1, 0.55, 0.9);
    kit.soot(X1, 2.9, -0.7, -1, 0, 0.55, 1.0);
  }

  // ══ A LUZ ══
  kit.torch(X1 - 0.05, 2.4, -4.2, -1, 0, 1.4);
  kit.torch(6.6, 2.4, Z0 + 0.05, 0, 1, 2.1); // (longe dos cestos: atrás deles, a chama os punha em contraluz)
  kit.torch(-7.2, 2.4, Z0 + 0.05, 0, 1, 0.6);
  kit.torch(-4.0, GAL + 1.9, Z1 - 0.05, 0, -1, 1.1);
  kit.torch(2.4, GAL + 1.9, Z1 - 0.05, 0, -1, 2.0);
  kit.torch(X1 - 0.05, 2.4, -0.7, -1, 0, 0.4); // (a arte, §142.6: era na parede da frente, atrás do cesto aberto, que ficava em contraluz; daqui acende o GRANDE de lado)
  const fill: Emitter = kit.light(BA.x, 6.0, BA.z + 2.4, 0xcfd8e0, 9); // ((a arte, §166.1) 6 → 9: a luz fria de cima levanta os cestos de ferro, escuros contra a parede escura)
  fill.range = 10;
  // (a arte, §142.6) a luz da moldura e a da tábua da porta eram pontos sem causa: agora são lampiões em braços de ferro, em cima de cada uma
  // (a chama a 1,75 m ou mais da escrita, acima dela)
  // (05/12) a luz das duas é um pouco mais pálida e a da moldura mais fraca: de perto, com 14 e o quente dos pratos, o marfim das confirmadas puxava
  // para o dourado, que no jogo quer dizer escrita ACESA pela Casa (e a frase da porta é acendível: apagada, tem de ler marfim)
  bracoLamp(X0, MO.z, 1, 0, 4.3, 1.0, 9, 5.5).color = 0xffe2c4;
  bracoLamp(PO.fx, Z0, 0, 1, 4.4, 0.9, 13, 5.5).color = 0xffe2c4; // ((a arte, §166.1) centrado na tábua de uma linha)
  const bordaLight: Emitter = kit.light(1.4, 6.4, BO.zB + 0.4, 0xcfd8e0, 6); // (a luz fria da borda: o Escrivão e o título se veem da galeria)
  bordaLight.range = 8;
  kit.wear([[0, 1.2], [-4.0, 0.9], [-7.1, -0.6]], 1.1, GAL);
  kit.wear([[-7.1, -5.6], [-4.0, -6.8], [0.6, -3.0], [2.5, -3.1]], 1.2); // (a arte: gasta até a frente da PENA, onde se carregava o prato)
  kit.wear([[0.6, -3.0], [0, -7.2]], 1.0);
  kit.contact(BA.x, BA.z, 6.4, 1.8);
  kit.web(X0 + 0.05, TETO - 1.0, Z0 + 0.05, 1, 0, true, 0.9);
  kit.web(X1 - 0.05, TETO - 1.0, Z1 - 0.05, -1, 0, false, 0.8);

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
  const gate = shotGate(ctx.die);
  const ALLB: Box[] = [...boxes, ...kit.boxes, ...movel.boxes, crimeBox, ...items.map((it) => it.box)];
  const quieto = () => items.every((it) => it.state === 'hang' || it.state === 'down');
  const loads = () => {
    const L: Record<PId, number> = { C: CR.peso, P: 0 };
    for (const it of items) if (it.state === 'down') L[it.lado] += it.peso;
    for (const id of PIDS) P[id].load = L[id];
  };
  loads();
  // AS CORDAS À VISTA: a de cada coisa pendurada, parada, com pelo menos `expo` de corda entre a argola e a boca (a recolhida não tem: rente à boca)
  interface Corda {
    id: string;
    a: THREE.Vector3;
    b: THREE.Vector3;
    it: Item;
  }
  const cordas = (): Corda[] => {
    const out: Corda[] = [];
    for (const it of items) if (it.state === 'hang' && BOCA - 0.02 - (it.ring + 0.06) >= LN.expo) out.push({ id: it.id, a: V(it.x, it.ring + 0.06, LZ0), b: V(it.x, BOCA - 0.02, LZ0), it });
    return out;
  };
  const segDist = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {
    const ab = b.clone().sub(a);
    const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()));
    return { d: a.clone().addScaledVector(ab, t).distanceTo(p), t };
  };
  const HIT = SALA.queima.hit;
  // o Fogo pega a corda à vista quando encosta nela (ou na coisa que ela segura: a chama sobe para a corda, como na s15 antiga e nos braços da s17)
  const tocou = (p: THREE.Vector3, r: number, lk: string) => {
    let best = '';
    let bd = Infinity;
    for (const c of cordas()) {
      if (lk && lk !== c.id) continue;
      const { d } = segDist(p, c.a, c.b);
      let hit = d < HIT + r * 0.3;
      if (!hit) {
        // (a margem é o raio inteiro do dado e mais um dedo: o dado que bate na face da coisa tem o centro a um raio dela)
        const bx = c.it.box;
        const m = 0.06 + r;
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
    const it = items.find((q) => q.id === id);
    if (!it || it.state !== 'hang' || !cordas().some((c) => c.id === id)) return false;
    it.state = 'burn';
    it.t = 0;
    ctx.sfx('ignite', `cestos-${id}`);
    return true;
  };
  const resetAll = () => {
    items.forEach(resetItem);
    movel.reset();
    movel.dieFrozen = null;
    loads();
    placeCrime();
    fase = 'livre';
    ft = 0;
    readT = 0;
    failT = -1;
  };

  const update = (dt: number, t: number) => {
    // (a arte) os lampiões: um balanço de dois dedos, lento (os das correntes compridas, um pouco mais); a chama em quadros
    for (const l of lamps) {
      l.pivot.rotation.x = 0.008 * Math.sin(t * 0.6 + l.ph);
      l.pivot.rotation.z = 0.006 * Math.sin(t * 0.47 + l.ph * 1.3);
      l.flame.material.map = kit.frames[Math.floor(t * 8 + l.ph * 3) % kit.frames.length];
    }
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
    // ── as cordas queimando; o que cai, cai no prato de baixo; a outra ponta, sem contrapeso, desce até o nó (e fica pendurada, ao alcance) ──
    for (const it of items) {
      if (it.state === 'burn') {
        it.t += run;
        const kk = Math.min(1, it.t / TQ.corda);
        it.flame.visible = true;
        it.flame.material.map = kit.frame(t * 9 + it.k * 3 + (it.lado === 'P' ? 1 : 0));
        it.flame.position.set(it.x, it.ring + 0.04 + (BOCA - it.ring - 0.1) * kk, LZ0 + 0.03);
        it.ropeMat.color.setHex(kk > 0.5 ? 0x2a2018 : 0x5a4630);
        if (kk >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          it.state = 'fall';
          it.vy = 0;
          it.flame.visible = false;
          const o = parDe(it);
          if (o.state === 'hang' && o.ring > AN.baixo + 0.01) {
            o.state = 'desce';
            o.from = o.ring;
            o.t = 0;
          }
        }
      } else if (it.state === 'desce') {
        it.t += run;
        const k = Math.min(1, it.t / TQ.desce);
        const e = k * k * (3 - 2 * k);
        it.ring = it.from + (AN.baixo - it.from) * e;
        if (k >= 1) {
          it.state = 'hang';
          it.ring = AN.baixo;
          ctx.sfx('weightDown');
        }
      } else if (it.state === 'fall') {
        it.vy += 14 * run;
        it.foot.y -= it.vy * run;
        const top = P[it.lado].top();
        if (it.foot.y <= top) {
          it.foot.y = top;
          it.state = 'down';
          ctx.sfx('weightDown');
        }
      }
      setItem(it);
    }
    // ── a corda sob a mira clareia (a ajuda de EXECUÇÃO: diz onde o arremesso vai, nada da solução) ──
    for (const it of items) if (it.state === 'hang') it.ropeMat.color.setHex(aimId === it.id ? 0xe0b878 : 0x8a7550);
    aimId = '';
    // ── a balança e o julgamento (L2: só sim ou não) ──
    loads();
    movel.update(dt);
    placeCrime();
    // JULGAMENTO
    if (fase === 'livre' && !solved) {
      const on = movel.dieOn() as PId | null;
      const parado = !releaseDie && on !== null && d.state === 'rest' && d.face === 2;
      if (parado && quieto()) {
        readT += run;
        if (readT > TQ.leitura) {
          readT = 0;
          ft = 0;
          movel.dieFrozen = on;
          // (L2, DESIGN.md §159) a Casa julga SEM destravar: só destrava quando aceita; errado, nada pende, nada acende, nada se diz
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
        ctx.sfx('door');
        portaLine.set(true);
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
    portaLine.update(ctx.paused() ? 0 : dt, t);
    if (solvedAt >= 0) solvedAt += dt;
    doorK += ((solved && solvedAt > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    // ── o segredo: a roda, a laje, o cesto; o nicho abre com o jogador em cima da borda ──
    roda.update(dt);
    placeGem();
    niche.update(dt, t);
    const pl = ctx.player.pos;
    if (ctx.here() && ctx.feetY() > BO.y - 0.3 && inBorda(pl.x, pl.z)) niche.open();
    // ── o Escrivão ──
    if (escFase !== 'foi') {
      const here = ctx.here() && pl.z < Z1 - 0.2;
      if (escFase === 'escreve') {
        scribe.animate(dt, t, { walk: 0, lean: 0.12, write: 1, writeAt: pulsoDe([0.05, ESC.titulo[1] - BO.y, Math.abs(ESC.z - Z0) - 0.05], contraPedra([0, 0, 1], 'giz'), 'giz'), headPitch: -0.15 });
        if (here && !ctx.paused()) escK = Math.min(1, escK + dt / TQ.escreve);
        titulo.panels.forEach((_, k) => titulo.setReveal(k, escK));
        if (escK >= 1) {
          escFase = 'vira';
          escT = 0;
          titulo.hidden = false;
          dust.visible = true;
        }
      } else if (escFase === 'vira') {
        escT += dt;
        const k = Math.min(1, escT / 0.8);
        scribe.group.rotation.y = Math.PI - (k * Math.PI) / 2; // (vira para a direita, para o arco)
        scribe.group.position.z = ESC.z + 0.3 * k; // (um passo para trás: passa na frente do nicho sem raspar nele)
        scribe.animate(dt, t, { walk: 0.3, lean: 0, write: 0, headPitch: 0 });
        if (k >= 1) {
          escFase = 'anda';
          // (narrador, 19/12) só com o jogador na sala (restaurada já sem ele, não diz); não fala de cesto, corda nem conta
          if (here) ctx.say([{ who: 'thought', text: T('Sempre um passo na frente.', 'Always a step ahead.', 'Siempre un paso por delante.') }], { block: false });
        }
      } else if (escFase === 'anda') {
        const x = Math.min(ESC.sai, scribe.group.position.x + TQ.anda * dt);
        scribe.group.position.x = x;
        scribe.animate(dt, t, { walk: TQ.anda, lean: 0, write: 0, headPitch: 0 });
        if (x >= ESC.sai - 0.6) {
          escFase = 'some';
          escT = 0;
        }
      } else if (escFase === 'some') {
        escT += dt;
        scribe.group.position.x = Math.min(X1 + 0.2, scribe.group.position.x + TQ.anda * dt);
        scribe.animate(dt, t, { walk: TQ.anda, lean: 0, write: 0, headPitch: 0 });
        scribe.setAlpha(Math.max(0, 1 - escT / 0.8));
        if (escT > 0.8) scribeGone();
      }
      if (here && (escFase as EscFase) !== 'foi' && !(escFase === 'some' && escT > 0.4)) ctx.temaEscrivao?.('sala');
      if ((escFase as EscFase) !== 'foi') {
        const p = scribe.group.position;
        scribeBox.min.set(p.x - 0.35, BO.y, p.z - 0.35);
        scribeBox.max.set(p.x + 0.35, BO.y + 1.9, p.z + 0.35);
      }
    }
    if (dust.visible) {
      for (let i = 0; i < DUST; i++) {
        dPos[i * 3 + 1] -= dVel[i] * dt;
        dPos[i * 3] += Math.sin(t * 0.7 + i) * 0.01 * dt;
        if (dPos[i * 3 + 1] < BO.y + 0.05) respawn(i);
      }
      dustGeo.attributes.position.needsUpdate = true;
    }
  };

  // a mira de Fogo (a da s17 e da s18): a corda à vista mais perto do raio (ajuda de EXECUÇÃO: só clareia a corda apontada e leva o arremesso até
  // ela). O dado de Fogo sobe uns 2,3 m acima da mão (8,5 m/s, gravidade 16): o arremesso vai ao ponto ALCANÇÁVEL da corda (perto da argola).
  // Uma corda sem ponto alcançável daqui não clareia (como «Longe demais»)
  const FV2 = 8.5 * 8.5;
  const FG = 16;
  const alcanca = (o: THREE.Vector3, q: THREE.Vector3) => {
    const X = Math.hypot(q.x - o.x, q.z - o.z);
    return X > 0.4 && q.y - (o.y - 0.35) <= FV2 / (2 * FG) - (FG * X * X) / (2 * FV2) - 0.2;
  };
  // o arco do arremesso não bate em nada no caminho (o dado sai da MÃO: 0,6 m na direção do olhar, 0,3 m à direita, 0,26 m abaixo do olho)
  const arcoLivre = (o: THREE.Vector3, u: THREE.Vector3, q: THREE.Vector3, alvo: Item) => {
    const H = Math.hypot(q.x - o.x, q.z - o.z);
    if (H < 0.6) return false;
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
    const near = ALLB.filter((b) => b !== alvo.box && b.max.x > ax0 && b.min.x < ax1 && b.max.z > az0 && b.min.z < az1 && b.max.y > ay0 && b.min.y < yTop + R);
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
        let s0: number;
        if (den < 1e-8) s0 = 0;
        else s0 = Math.max(0, Math.min(1, (Eq - Bq * Dq) / den));
        const q0 = c.a.clone().addScaledVector(w, s0);
        const t0 = q0.clone().sub(o).dot(u);
        if (!(t0 > 0.3 && t0 < 14)) continue;
        // a mira está na corda, ou na coisa que ela segura
        const onRope = o.clone().addScaledVector(u, t0).distanceTo(q0) <= 0.22;
        let onBody = false;
        if (!onRope) {
          const bx = c.it.box;
          const tc = V((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, (bx.min.z + bx.max.z) / 2).sub(o).dot(u);
          const pp = o.clone().addScaledVector(u, tc);
          onBody = tc > 0.3 && pp.x > bx.min.x - 0.06 && pp.x < bx.max.x + 0.06 && pp.y > bx.min.y - 0.06 && pp.y < bx.max.y + 0.06 && pp.z > bx.min.z - 0.1 && pp.z < bx.max.z + 0.1;
        }
        if (!onRope && !onBody) continue;
        let q: THREE.Vector3 | null = null;
        let tries = 0;
        for (let s = onRope ? Math.min(0.9, s0) : 0.4; s >= 0.0 && tries < 8; s -= 0.03) {
          const p = c.a.clone().addScaledVector(w, s);
          if (!alcanca(o, p)) continue;
          tries++;
          if (arcoLivre(o, u, p, c.it)) {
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
        best = c.a.clone().lerp(c.b, Math.max(0.05, Math.min(0.9, t)));
      }
    }
    return best;
  };
  // o estado da resposta (o salvo de sala resolvida): o que fica em cada prato e o dado no prato da solução
  const solucao = () => {
    SALA.solucao.cordas.forEach((s, k) => {
      for (const it of pares[k]) {
        if (s.includes(it.lado)) {
          it.state = 'down';
        } else {
          it.state = 'hang';
          it.ring = s === '-' ? ring0(it.lado, k) : AN.baixo;
        }
        setItem(it);
      }
    });
    loads();
    movel.dieFrozen = SALA.solucao.lado as PId;
    movel.force([0], false);
    movel.show = true;
    placeCrime();
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__cestos = {
      state: () => ({
        fase,
        solved,
        releaseDie,
        quieto: quieto(),
        die: [ctx.die.state, ctx.die.face, ...ctx.die.pos.toArray().map((v) => +v.toFixed(2))],
        dieOn: movel.dieOn(),
        locked: movel.locked,
        load: { C: P.C.load, P: P.P.load },
        itens: items.map((it) => `${it.id}:${it.nome}:${it.state}:${it.ring.toFixed(2)}`),
        door: +doorK.toFixed(2),
        laje: +roda.ya.toFixed(2),
        cesto: +roda.yb.toFixed(2),
        inCesto: inCesto(),
        onLaje: onLaje(),
        nicho: niche.taken,
        bonus,
        escrivao: escFase,
        titulo: +escK.toFixed(2),
      }),
      // (testes) o meio da corda à vista de uma coisa (`0C`, `3P`...), ou null se ela não tem corda à vista
      corda: (id: string) => {
        const c = cordas().find((q) => q.id === id);
        return c ? c.a.clone().lerp(c.b, 0.25).toArray() : null;
      },
      ropes: () => cordas().map((c) => ({ id: c.id, nome: c.it.nome, a: c.a.toArray(), b: c.b.toArray() })),
      pan: (id: PId) => [P[id].x(), P[id].top(), P[id].z + BA.dado_dz],
      mira: () => ({ id: lastAim, pt: lastPt, t: +(clock - lastAimT).toFixed(2) }),
      burn: (id: string) => burn(id), // (testes) queimar uma corda direto, sem o arremesso
      cesto: () => [CQ.x, roda.yb, CQ.z - 0.12],
      laje: () => [ljx, roda.ya, ljz],
      escrivao: (fim = true) => fim && scribeGone(),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Balança que Fala',
    // (o que se vê da galeria: os cestos fechados, idênticos. Diz que o de dentro não se vê, sem dizer a conta nem como se lê; o IGUAL do capítulo
    // no ouvido. Relida depois da nota, ao lado do Escrivão na borda, ganha outro sentido: força 1, HISTORIA.md E3. Narrador, 30/11; fica: decisão do
    // Pedro, DESIGN.md §164. Com a máquina nova, §166, ela também é verdade: por fora iguais; quem diz o de dentro é a roda)
    subtitle: T('Iguais por fora.', 'Alike on the outside.', 'Iguales por fuera.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: GAL,
    exitDy: DOOR_Y,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, GAL, 1.2),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 12, far: 40 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: ALLB,
    sockets: [...movel.sockets],
    interactables: [niche.interactable],
    ambience: { size: 0.9, drips: [{ x: 4.6, y: 0, z: Z0 + 0.7 }] }, // (a gota do escorrido embaixo da borda, §142.6)
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      out.push(...movel.rects);
      // a laje no alto: de baixo não se entra embaixo dela (a corrente e a pedra); quem está nela vai junto
      out.push([LJ.x0 - 0.02, LJ.z0 - 0.02, LJ.x1 + 0.02, LJ.z1 + 0.02, roda.ya]);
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
      } else if (p.x > X1 - r && !(p.y > BO.y && p.z > az0 && p.z < az1)) {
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
      // o toque do Fogo nas cordas à vista (ou na coisa delas), a cada passo da física (DESIGN.md §133.2)
      const dd = ctx.die;
      if (!touchId && dd.face === 3 && dd.thrown && gate.ready()) touchId = tocou(p, r, lock);
    },
    groundY: (x, z, feetY) => {
      const f = feetY ?? 0;
      if (z > GZ && x < GX1) return GAL;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return f < stairY(z) - 1.2 ? 0 : stairStep(z);
      if (inBorda(x, z) && f > BO.y - 0.5) return BO.y;
      if (x > LJ.x0 && x < LJ.x1 && z > LJ.z0 && z < LJ.z1 && f > roda.ya - 0.5) return roda.ya;
      if (Math.abs(x - PO.x) < PX && z < PZ) return DOOR_Y;
      if (Math.abs(x - PO.x) < PX && z < DG.zPe) return doorStep(z);
      return 0;
    },
    dieFloor: (x, z) => {
      const y = ctx.die.pos.y - ctx.die.R;
      if (z > GZ && x < GX1) return y > GAL - 0.6 ? GAL : 0;
      if (x < ES.x1 && z > ES.zPe && z <= ES.zTop) return y > stairY(z) - 0.6 ? stairStep(z) : 0;
      if (inBorda(x, z) && y > BO.y - 0.5) return BO.y;
      if (x > LJ.x0 && x < LJ.x1 && z > LJ.z0 && z < LJ.z1 && y > roda.ya - 0.4) return roda.ya;
      if (shaft.inside(x, z)) return roda.yb;
      if (Math.abs(x - PO.x) < PX && z < PZ) return y > DOOR_Y - 0.6 ? DOOR_Y : 0;
      if (Math.abs(x - PO.x) < PX && z < DG.zPe) return doorStep(z);
      return 0;
    },
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso num prato (o julgamento) ou no cesto do contrapeso (a laje com quem está nela) fica até ser recolhido
    holdsDie: () => (!releaseDie && ctx.die.face === 2 && movel.dieOn() !== null) || (ctx.die.face === 2 && inCesto()),
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x - PO.x) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    // (L3, DESIGN.md §159) a recusa: as cordas refeitas, tudo pendurado de novo onde a roda o deixa, a balança travada no meio; o segredo da borda
    // (a roda, a laje, o nicho, a gema) fica
    recomecar: () => {
      resetAll();
      releaseDie = true; // (o dado que ficou no prato não pede outro julgamento: volta para a mão)
    },
    estado: () => ({ itens: items.map((it) => `${it.id}:${it.state}:${it.ring.toFixed(2)}`), fase, solved, locked: movel.locked }),
    reset() {
      resetAll();
      solved = false;
      releaseDie = false;
      doorK = 0;
      solvedAt = -1;
      door.setOpen(0);
      portaLine.set(false, true);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      roda.reset();
      placeGem();
      niche.reset();
    },
    skip() {
      // resolvida: o que a solução põe em cada prato, o dado pesou na PENA, a balança no meio, o IGUAL e a frase da porta acesos, a porta aberta; o
      // Escrivão já foi e o título está escrito
      solucao();
      fase = 'certo';
      solved = true;
      portaLine.set(true, true);
      solvedAt = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      scribeGone();
    },
    isSolved: () => solved,
    bonus: () => bonus,
    dispose() {},
  };
}
