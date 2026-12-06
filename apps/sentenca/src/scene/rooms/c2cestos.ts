// CAPÍTULO 2 · SALA 15 · A BALANÇA QUE FALA (docs/cap2/puzzles.md, ficha s15; nível 8; `tools/verify_c2_cestos.mjs`; DESIGN.md §142).
// Fogo + Peso + giz. PESOS QUE NÃO SE VEEM: quatro cestos de ferro FECHADOS, iguais por fora, cada um com o número talhado (o NOME), pendurados em
// cordas sobre o prato da PENA de uma balança grande; no prato do CRIME, um cesto grande fechado, o próprio crime, com a frase talhada nele.
// Só as frases dizem quanto cada um pesa. A regra é a de `pesoCestos.ts` (a mesma da s17 e da s18): o Fogo queima a corda e o cesto cai no
// prato da PENA; «ACENDER DOIS» (duas ignições, e só); o dado de Peso num prato manda a Casa pesar; certo, o IGUAL acende e a porta abre;
// errado, a balança pende (MAIS e MENOS), e o escuro repõe tudo.
// O que se lê: na porta, «ACENDER DOIS» (dois soquetes) e «PENA IGUAL CRIME CONFIRMADO»; no CRIME, «CRIME IGUAL TRÊS PEQUENO CONFIRMADO»; na
// moldura da parede da esquerda, «UM IGUAL QUATRO E PEQUENO», «DOIS E TRÊS IGUAL GRANDE» e, numa tábua LISA (o giz lê), «UM E TRÊS IGUAL DOIS»,
// as três CONFIRMADO. Os rótulos CRIME e PENA em pedrinhas ao lado dos pratos.
// A IDEIA NOVA (DESIGN.md §142, «A escada dos cestos»): juntar duas frases para saber o que nenhuma diz sozinha, e o CESTO VAZIO (o ferro não pesa,
// como no cesto aberto do segredo, ao lado): a 2ª ignição que a porta pede pode não pesar nada.
// A dedução (o verificador prova que é a única, para todo peso de 0 a 9, e que toda frase é necessária para ter certeza): pela lisa, DOIS = UM +
// TRÊS; então «DOIS E TRÊS IGUAL GRANDE» diz UM + dois TRÊS = 2. UM não está vazio (é o QUATRO e mais um pequeno): o TRÊS está VAZIO, UM = DOIS
// = 2 e QUATRO = 1. O CRIME pesa 3 (três pequenos: o número ANTES da coisa é quantidade). O QUATRO e o dado já pesam 3, mas a porta pede duas
// ignições: a outra é o TRÊS, que não pesa nada. Queimar TRÊS e QUATRO e o dado no prato da PENA: 0 + 1 + 2 = 3.
// A SALA: entra-se no ALTO (a galeria, -6 no mundo: o corredor vem plano da porta da s14) e desce-se pela escada da parede da esquerda até o chão
// (-9, a planta); a porta (-8) fica 1 m acima do chão, num patamar com degraus. Na parede do fundo e na da direita corre a BORDA ALTA (4,4 m),
// que passa por cima da porta e dá, por um arco na parede da direita, para o salão de pesos: de lá o Escrivão escreve, a giz, o título em cima
// da porta, e vai (HISTORIA.md E3, força 1; sem fala). O SEGREDO (a gema `esc`, ficha 3.1): no canto da direita, junto da entrada, uma LAJE em
// contrapeso (um GRANDE e um PEQUENO presos nela) contra um cesto aberto com um GRANDE, numa corrente pela roda lá em cima: pende (3 × 2), a
// laje fica embaixo. Quem pisa na laje e põe o dado de Peso no cesto (4 × 3) sobe com ela até a borda; lá em cima, o nicho da gema abre, ao
// lado do título que ainda solta pó. Recolhido o dado, a laje desce; da borda se desce pulando (não há queda que puna).
// A ARTE (cenógrafo, DESIGN.md §142.6): uma sala de LER; um lampião em cima de cada coisa escrita, o cesto aberto de grade, as plaquetas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, pesoMats, perMeter, seep, stoneBeam, tideLine, weightShaft, wetPatch } from '../peso';
import { traces } from './dress';
import { makeCestos, makeLisa } from '../pesoCestos';
import { makeRoda, rodaChain, rodaWheel } from '../pesoRoda';
import { makeBurnLine } from '../burnline';
import { makeGemNiche } from '../firegrid';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { slopedWall, stairs } from './shell';
import { paleStone } from './c2lousapedra';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_cestos.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z); y = 0 é o CHÃO; a galeria da entrada fica em `GAL` (de X0 a
// `GX1`; à direita dela, o vão do canto da laje) e a porta em `DOOR_Y`. `balanca`: o eixo (x, z), o gancho, quanto desce até o eixo, o braço, o
// alto dos pratos no meio, o tamanho das bandejas e onde o dado pousa. `crime`: a massa, o tamanho e a frase do cesto do CRIME (linhas).
// `cestos`: o nome e onde pende, a partir do meio do prato da PENA; `pesos`: o que há dentro (só as frases dizem; 0 = vazio). `frases`: a moldura da
// parede da esquerda (de cima para baixo; `lisa` = a tábua que só o giz lê). `gema`: a laje e o cesto do contrapeso, a roda, a borda alta, o
// nicho e o arco. `escrivao`: onde ele escreve e o título.
// prettier-ignore
const SALA = {"sala":{"X0":-8,"X1":8,"Z1":2,"Z0":-10,"TETO":8,"GAL":3,"GZ":0.4,"GX1":4.6,"DOOR_Y":1},"escada":{"x0":-8,"x1":-6.3,"zTop":0.4,"zPe":-4.8,"n":17},"porta":{"x":0,"patamar":{"x":1.6,"z":-8.9},"degraus":{"zPe":-7.4,"n":6},"frase":["pena","igual","crime","conf"],"fx":-4.5,"fy":2.35,"acender":["acender","n2"],"ax":-4.85,"ay":1.7},"balanca":{"x":0.6,"z":-5,"hook":4.6,"desce":0.6,"braco":1.9,"thmax":0.1,"panY":0.95,"pan":{"w":2,"d":1.1},"dado_dz":0.27},"crime":{"peso":3,"w":0.95,"h":0.62,"d":0.46,"dz":-0.27,"frase":[["crime","igual"],["n3","pequeno","conf"]],"size":0.15},"cestos":[{"nome":"n2","dx":-0.69},{"nome":"n4","dx":-0.23},{"nome":"n1","dx":0.23},{"nome":"n3","dx":0.69}],"pesos":{"n1":2,"n2":2,"n3":0,"n4":1},"cesto":{"w":0.34,"h":0.3,"d":0.32,"dz":-0.25,"folga":0.5},"trave":{"y":3,"dz":-0.95},"dado":2,"acender":2,"frases":[{"w":["n1","igual","n4","e","pequeno","conf"]},{"w":["n2","e","n3","igual","grande","conf"]},{"w":["n1","e","n3","igual","n2","conf"],"lisa":true}],"moldura":{"x":-8,"z":-7.6,"ys":[2.25,1.77,1.25],"size":0.22,"w":4.3,"lisa":{"w":2.25,"h":0.42}},"rotulos":{"crime":[-2.95,-4.85],"pena":[4.15,-4.85],"y":0.72,"size":0.24},"solucao":{"queima":["n3","n4"],"lado":"pena"},"leitura":[0.6,-1.6],"gema":{"laje":{"x0":5.25,"x1":6.65,"z0":-1.5,"z1":-0.1,"baixo":0.15,"h":0.3,"massa":3},"cesto":{"x":5.95,"z":0.85,"half":0.42,"meio":0.31,"h":0.6,"fundo":0.45,"massa":2},"roda":{"y":7,"r":0.825},"borda":{"y":4.4,"esp":0.2,"x0":6.7,"zF":1.55,"zB":-8.7,"xB":-1.8},"nicho":[3.2,5.15,-10],"arco":{"z":-9.35,"w":1.0,"h":2.2}},"escrivao":{"x":0,"z":-9.45,"titulo":[0,5.8],"size":0.45,"sai":7.3},"tempo":{"corda":0.8,"leitura":0.6,"pesa":1.6,"erro":2.4,"escuro":2.5,"escreve":5,"anda":1.1},"queima":{"hit":0.2,"folga":0.1}}; // fim da SALA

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

  // ══ A BALANÇA QUE FALA (pesoCestos.ts) ══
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
    seed: 1520,
    onSolved: () => {
      solvedAt = 0;
      ctx.sfx('door');
      portaLine.set(true);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
  });
  // os RÓTULOS: CRIME à esquerda do prato da esquerda, PENA à direita do da direita (pedrinhas lavradas, a palavra com a moldura do rótulo)
  const RO = SALA.rotulos;
  for (const [w, [x, z]] of [['crime', RO.crime], ['pena', RO.pena]] as const) {
    B.stone(0.5, 0.95, 0.3, M.dressed, x, 0.475, z);
    B.stone(0.58, 0.08, 0.38, M.dressed, x, 0.99, z);
    kit.solid(new THREE.Box3(V(x - 0.29, 0, z - 0.19), V(x + 0.29, 1.03, z + 0.19)));
    kit.inscribe({ words: [w], x, y: RO.y, z: z + 0.155, nx: 0, nz: 1, size: RO.size, age: 0.12, seed: 1531 + w.length, frame: true });
  }

  // ══ A MOLDURA (parede da esquerda, depois da escada): duas confirmadas talhadas e a LISA embaixo ══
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
  let lisa: ReturnType<typeof makeLisa> | null = null;
  SALA.frases.forEach((f, i) => {
    const y = MO.ys[i];
    if ((f as { lisa?: boolean }).lisa) lisa = makeLisa(kit, ctx, { x: mx + 0.08, y, z: MO.z, nx: 1, nz: 0, w: MO.lisa.w, h: MO.lisa.h, words: f.w, size: MO.size, seed: 1541 + i, mat: lisaMat() });
    else kit.inscribe({ words: f.w, x: mx + 0.085, y, z: MO.z, nx: 1, nz: 0, size: MO.size, age: 0.12, seed: 1541 + i * 7 });
  });

  // ══ A PORTA: «ACENDER DOIS» com os dois soquetes, e «PENA IGUAL CRIME CONFIRMADO» (acende quando a balança assenta no meio) ══
  // (a laje lavrada atrás das duas linhas: a frase da porta e a ordem com os soquetes, uma tábua só, como a da s14)
  B.stone(2.5, 1.15, 0.04, M.dressed, PO.fx + 0.1, (PO.fy + PO.ay) / 2, Z0 + 0.012);
  const portaIns = kit.inscribe({ words: PO.frase, x: PO.fx, y: PO.fy, z: Z0 + 0.045, nx: 0, nz: 1, size: 0.26, age: 0.12, seed: 1551, frame: true });
  const portaLine = makeBurnLine(kit, portaIns, { size: 0.26, hold: () => ctx.dark() > 0.3, seed: 1553, onGlyph: (k, nn, at) => ctx.glyphLight?.(k, nn, at) });
  kit.inscribe({ words: PO.acender, x: PO.ax, y: PO.ay, z: Z0 + 0.045, nx: 0, nz: 1, size: 0.26, age: 0.12, seed: 1557, frame: true });
  const socks: THREE.MeshBasicMaterial[] = [];
  for (let j = 0; j < SALA.acender; j++) {
    const sx = PO.ax + 0.75 + j * 0.42;
    kit.box(0.26, 0.26, 0.12, kit.stone, sx, PO.ay, Z0 + 0.06, false);
    boxes.push({ min: V(sx - 0.13, PO.ay - 0.13, Z0), max: V(sx + 0.13, PO.ay + 0.13, Z0 + 0.12) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.07, 6), m);
    dot.position.set(sx, PO.ay, Z0 + 0.125);
    dot.userData.noCollide = true;
    kit.group.add(dot);
    socks.push(m);
  }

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
  // Para que servia: aqui se pesavam cargas FECHADAS. Elas desciam da trave para o prato da PENA, o CRIME já estava no outro, e quem pesava não
  // abria nada: lia as frases da parede e fazia a conta. Por isso a sala é de LER: um lampião em cima de cada coisa escrita (a moldura, a tábua
  // da porta, e os dois pratos), e o resto, pedra no escuro. Da borda alta, quem escrevia os títulos passava para o salão de pesos.
  {
    // A VIGA DOS LAMPIÕES, 1,8 m na frente da balança (a mesma verga da viga da balança), e os dois lampiões dos pratos: cada um em cima do
    // rótulo dele, por fora da balança (CRIME em x -2,8, PENA em x 4,0), a chama a 3,7 m. Acendem de frente as plaquetas, a frase do CRIME e os
    // rótulos; ficam fora das linhas de quem olha da galeria e do chão, e fora dos arcos de arremesso até as cordas (o lampião da PENA fica à
    // direita da trave, não na frente dos cestos: de nenhum lugar ele está entre a mão e uma corda)
    const LZ = BA.z + 1.8;
    const BY = TETO - 0.6;
    boxes.push(stoneBeam(kit, B, M, [X0, LZ], [X1, LZ], BY, { h: 0.6, w: 0.5 }));
    corbel(B, M, X0, BY, LZ, 1, 0, 0.62);
    corbel(B, M, X1, BY, LZ, -1, 0, 0.62);
    for (const z of [LZ, BA.z]) boxes.push({ min: V(X0, BY - 0.54, z - 0.31), max: V(X0 + 0.5, BY, z + 0.31) }, { min: V(X1 - 0.5, BY - 0.54, z - 0.31), max: V(X1, BY, z + 0.31) });
    lampiao(BA.x - 3.4, BY - 0.03, LZ, 3.95, 22, 7.5, false);
    lampiao(BA.x + 3.4, BY - 0.03, LZ, 3.95, 26, 7.5, false);
    for (const x of [BA.x - 3.4, BA.x + 3.4]) B.add(placed(new THREE.BoxGeometry(0.12, 0.03, 0.12), M.iron, x, BY - 0.015, LZ)); // (a argola chumbada)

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

    // A TÁBUA DA PORTA: a capa por cima e o peitoril embaixo (a laje lavrada lê como tábua, não como um pedaço da parede)
    const tx = PO.fx + 0.1;
    const tTop = (PO.fy + PO.ay) / 2 + 0.575;
    const tBot = (PO.fy + PO.ay) / 2 - 0.575;
    B.stone(2.7, 0.08, 0.13, M.dressed, tx, tTop + 0.04, Z0 + 0.065);
    B.stone(2.6, 0.06, 0.1, M.dressed, tx, tBot - 0.03, Z0 + 0.05);
    boxes.push({ min: V(tx - 1.35, tTop, Z0), max: V(tx + 1.35, tTop + 0.08, Z0 + 0.13) }, { min: V(tx - 1.3, tBot - 0.06, Z0), max: V(tx + 1.3, tBot, Z0 + 0.1) });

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
  const fill: Emitter = kit.light(BA.x, 6.0, BA.z + 2.4, 0xcfd8e0, 6);
  fill.range = 10;
  // (a arte, §142.6) a luz da moldura e a da tábua da porta eram pontos sem causa: agora são lampiões em braços de ferro, em cima de cada uma
  // (a chama a 1,75 m ou mais da escrita, acima dela)
  // (05/12) a luz das duas é um pouco mais pálida e a da moldura mais fraca: de perto, com 14 e o quente dos pratos, o marfim das confirmadas puxava
  // para o dourado, que no jogo quer dizer escrita ACESA pela Casa (e a frase da porta é acendível: apagada, tem de ler marfim)
  bracoLamp(X0, MO.z, 1, 0, 4.3, 1.0, 9, 5.5).color = 0xffe2c4;
  bracoLamp(PO.fx + 0.1, Z0, 0, 1, 4.4, 0.9, 13, 5.5).color = 0xffe2c4;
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
  const solved = () => cestos.solved;
  let doorK = 0;

  const update = (dt: number, t: number) => {
    // (a arte) os lampiões: um balanço de dois dedos, lento (os das correntes compridas, um pouco mais); a chama em quadros
    for (const l of lamps) {
      l.pivot.rotation.x = 0.008 * Math.sin(t * 0.6 + l.ph);
      l.pivot.rotation.z = 0.006 * Math.sin(t * 0.47 + l.ph * 1.3);
      l.flame.material.map = kit.frames[Math.floor(t * 8 + l.ph * 3) % kit.frames.length];
    }
    lisa?.update();
    cestos.update(dt, t);
    // os soquetes da porta: acesos a cada ignição (L2, DESIGN.md §159: os que faltam não piscam mais quando o dado espera num prato)
    socks.forEach((m, j) => {
      if (solved()) m.color.setHex(0xffd36b);
      else if (j < cestos.used) m.color.setHex(0xff7a2e);
      else m.color.setHex(0x2a1a14);
    });
    portaLine.update(ctx.paused() ? 0 : dt, t);
    if (solvedAt >= 0) solvedAt += dt;
    doorK += ((solved() && solvedAt > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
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
        scribe.animate(dt, t, { walk: 0, lean: 0.12, write: 1, writeAt: [0.05, ESC.titulo[1] - BO.y, Math.abs(ESC.z - Z0) - 0.05], headPitch: -0.15 });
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
        if (k >= 1) escFase = 'anda';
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

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__cestos = {
      state: () => ({ ...cestos.state(), door: +doorK.toFixed(2), lisa: lisa?.done() ?? false, laje: +roda.ya.toFixed(2), cesto: +roda.yb.toFixed(2), inCesto: inCesto(), onLaje: onLaje(), nicho: niche.taken, bonus, escrivao: escFase, titulo: +escK.toFixed(2) }),
      corda: (nome: string) => cestos.ropeAim(nome)?.toArray() ?? null,
      pan: (lado: 'crime' | 'pena') => cestos.panAt(lado),
      lisa: () => (lisa ? { c: (lisa as ReturnType<typeof makeLisa>).slab.position.toArray(), n: [1, 0, 0] } : null),
      cesto: () => [CQ.x, roda.yb, CQ.z - 0.12],
      laje: () => [ljx, roda.ya, ljz],
      escrivao: (fim = true) => fim && scribeGone(),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Balança que Fala',
    // (o que se vê da galeria: quatro cestos idênticos. Diz que o de dentro não se vê, sem dizer vazio nem a conta; o IGUAL do capítulo no
    // ouvido. Relida depois da nota, ao lado do Escrivão na borda, ganha outro sentido: força 1, HISTORIA.md E3. Narrador, 30/11)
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
    boxes: [...boxes, ...kit.boxes, ...cestos.boxes],
    sockets: [...cestos.sockets],
    interactables: [niche.interactable],
    ambience: { size: 0.9, drips: [{ x: 4.6, y: 0, z: Z0 + 0.7 }] }, // (a gota do escorrido embaixo da borda, §142.6)
    rects: (feetY: number) => {
      const out: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.9)];
      if (feetY > GAL - 1) out.push(...entrance.rects());
      out.push(...cestos.rects());
      // a laje no alto: de baixo não se entra embaixo dela (a corrente e a pedra); quem está nela vai junto
      out.push([LJ.x0 - 0.02, LJ.z0 - 0.02, LJ.x1 + 0.02, LJ.z1 + 0.02, roda.ya]);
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
      // o toque do Fogo nas cordas (ou no olhal e no cesto delas), a cada passo da física (DESIGN.md §133.2)
      cestos.touch(p, r);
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
    holdsDie: () => cestos.holdsDie() || (ctx.die.face === 2 && inCesto()),
    exitReached: () => solved() && ctx.player.pos.z < Z0 - 1.2 && Math.abs(ctx.player.pos.x - PO.x) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    // (L3, DESIGN.md §159) a recusa: a balança e os cestos voltam ao começo; o segredo da borda (a roda, a laje, o nicho, a gema) fica
    recomecar: () => cestos.recomecar(),
    estado: () => ({ cestos: cestos.state().cestos, used: cestos.used, fase: cestos.fase, solved: solved() }),
    reset() {
      cestos.reset();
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
      // resolvida: as cordas do TRÊS e do QUATRO queimadas (os cestos no prato da PENA), o dado pesou na PENA, o travessão no meio, o IGUAL e a
      // frase da porta acesos, a porta aberta; o Escrivão já foi e o título está escrito
      cestos.skip(SALA.solucao.queima, SALA.solucao.lado as 'pena');
      portaLine.set(true, true);
      solvedAt = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      scribeGone();
    },
    isSolved: () => solved(),
    bonus: () => bonus,
    dispose() {},
  };
}
