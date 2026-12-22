// ATÉ A ROCHA (a descida D da planta do capítulo 3, docs/cap3/planta.md §2; DESIGN.md §191). A passagem do capítulo 2 para o 3, sem puzzle: o
// caminho do fecho «DOIS · A Medida», que continua andando por ela (engine/passage.ts, a forma 'fim' com `cont`). Só com ?cap3=1.
// O LUGAR: a porta leste do salão de pesos (a s18) dá num corredor de 3,2 m (o da porta) e num PATAMAR de cantaria; dali UMA ESCADA DE UM LANCE SÓ
// desce 10 m para o sul, rente à rocha (16 m de degraus, de -16 a -26), até uma câmara de rocha bruta e o túnel que sai na s1 («Vertigem», a boca
// da fenda). Em cima é a obra do capítulo 2 (a pedra úmida do salão, as lajes do teto em degraus, o portal da cabeça da escada); descendo, a
// cantaria CEDE: primeiro a parede do leste (a da rocha) acaba em fiadas quebradas, depois a do oeste, e o teto vira rocha; embaixo, nada de mão
// humana além dos degraus talhados e de um corrimão de ferro chumbado na rocha.
// A LUZ: quente em cima (a tocha do patamar, atrás de quem desce: a sombra dele vai na frente, escada abaixo), uma lamparina num nicho no meio (a
// última coisa feita à mão), e embaixo só o frio azul que vem do túnel (a fenda). A COR também esfria descendo: a paleta do capítulo 2 passa para
// a do 3 aos poucos, em pontilhado, pela altura dos pés (`paleta`, o motor mistura as duas).
// O SOM: o túnel de pedra devolve os passos atrasados (o eco do «poço» do motor, curto e repetido), e na metade da escada a passagem chama os
// últimos passos dele de volta (`echoSteps`, o 1º eco; o gancho do sonoplasta para um som próprio da escada).
// O COMBINADO COM A s1 (o enigmista, pela planta): a boca do túnel fica no plano (84,5; 12,5), chão a -26, para o sul: a entrada da «Vertigem». O
// corredor de 3,2 m da porta é este túnel (a porta, no pé da câmara, fica em (84,5; 9,3)), então a s1, na planta ou em fila, começa ali. Sem a
// s1 no jogo, o túnel acaba num ENTULHO provisório (`seguinte`).
// COORDENADAS: a sala segue a porta da s18 em fila (fora da planta): o -z daqui é o LESTE e o +x é o SUL. A entrada em (0, 0) = o plano (81,2; -12).
import * as THREE from 'three';
import { buildEntrance, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch, pesoMats } from '../peso';
import { mergeInto, rockMass, rockMat, rockSheet, rockTexture } from '../rocha';
import { PALETTES } from '../palettes';
import { PALETTE_CAP3 } from './cap3estilo';
import { THEMES } from '../textures';
import type { Box, Ctx, PassageRig, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── as medidas (locais: x = sul, -z = leste; pés da entrada em y = 0) ──
const LX0 = -1.5; // a parede norte do patamar
const SX0 = 2.3; // a cabeça da escada (a borda sul do patamar)
const SX1 = 18.3; // o pé da escada
const DROP = 10; // quanto ela desce (-16 → -26)
const CX1 = 21.3; // a parede do fundo da câmara (a porta para a s1)
const TX1 = CX1 + 3.2; // a boca do túnel (a entrada da s1)
const ZW = -2.0; // a parede oeste da escada (a face de dentro)
const ZE = -4.6; // a parede leste (a da rocha), do patamar ao fundo
const ZC = (ZW + ZE) / 2; // o eixo da escada (-3,3: o plano x = 84,5, o mesmo da entrada da s1)
const TW2 = 0.95; // meia largura do túnel (a de uma porta)
const TH = 2.75; // a altura do túnel
const LH = 3.6; // o teto do patamar
const HEAD = 3.3; // o teto da escada acima da linha dos degraus
const CH = 4.4; // o teto da câmara de baixo
const NSTEP = 50;
const RUN = (SX1 - SX0) / NSTEP; // 0,32 m
const RISE = DROP / NSTEP; // 0,2 m
// o chão (contínuo: o passo segue a rampa; os degraus são o desenho, com a rampa passando no meio de cada piso)
const ramp = (x: number) => (x <= SX0 ? 0 : x >= SX1 ? -DROP : (-(x - SX0) * DROP) / (SX1 - SX0));
const groundY = (x: number) => ramp(x);
const ceilY = (x: number) => (x <= SX0 ? LH : x >= SX1 ? -DROP + CH : ramp(x) + HEAD);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const box3 = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });

export function buildC3Descida(ctx: Ctx): Room {
  void ctx;
  // a paleta e a pedra do capítulo 3 (as mesmas da sala-quadro de estilo, cap3estilo.ts: entram quando a sala é montada)
  PALETTES[3] ??= PALETTE_CAP3;
  THEMES.eco ??= {
    stone: [[74, 74, 82], [84, 83, 92], [66, 66, 74], [80, 80, 90]],
    mortar: '#0d0f15',
    floor: [[60, 61, 70], [70, 70, 79], [53, 54, 61]],
    floorGap: '#0a0c10',
  };
  const kit = new Kit('umida'); // (em cima, a pedra do salão: a porta da s18 e a entrada daqui são da mesma obra)
  kit.lively = true;
  const M = pesoMats(1830);
  const B = new Batch();
  const rects: Rect[] = [];
  const boxes: Box[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  // a ROCHA do capítulo 3 (a mesma da sala de estilo) e os degraus talhados nela (mais claros: o pé gastou e limpou)
  const rockT = rockTexture({ seed: 1834, base: ['#1c2331', '#232c3c', '#2b3547', '#334055', '#3d4b62'], crack: '#04060a', cells: 16, strata: 0.7, cracks: 4 });
  const rock = rockMat(rockT, { bump: 6 });
  const rockDark = rockMat(rockT, { bump: 6, color: 0x9aa0b0 });
  const stepT = rockTexture({ seed: 1835, base: ['#3a4152', '#434b5e', '#4d566a'], crack: '#0a0d14', cells: 8, strata: 0.2, cracks: 1 });
  const stepM = rockMat(stepT, { bump: 3 });

  // ══ O PATAMAR (a obra do salão) ══
  // a parede da entrada, com o arco por onde chega o corredor da porta da s18
  const ENT = entryFrame('F', 0, LX0, SX0, ZE, 0);
  const entrance = buildEntrance(kit, { x0: 0, x1: 0, z: 0, h: LH, wallMat: M.wall, uvScale: ST, thick: 0.4, frame: ENT });
  kit.add(floorPlane(LX0, SX0, ZE, 0, 0, M.floor, ST));
  // o teto: lajes de pedra lavrada atravessadas sobre o patamar
  for (let k = 0; k < 4; k++) B.stone(SX0 - LX0 + 0.1, 0.3, 1.2, M.dressed, (LX0 + SX0) / 2, LH + 0.15, -0.55 - k * 1.17);
  // a parede norte, a leste (o começo da parede da rocha) e o pedaço sul (ao lado da cabeça da escada)
  B.stone(0.5, LH + 0.3, -ZE + 0.6, M.wall, LX0 - 0.25, (LH + 0.3) / 2, ZE / 2);
  B.stone(SX0 - LX0 + 0.5, LH + 0.3, 0.5, M.wall, (LX0 + SX0) / 2, (LH + 0.3) / 2, ZE - 0.25);
  B.stone(0.6, LH + 0.3, -ZW, M.wall, SX0 + 0.3, (LH + 0.3) / 2, ZW / 2);
  // o rodapé de pedra lavrada (o salão de pesos tem o mesmo) e a soleira gasta da cabeça da escada
  B.stone(0.16, 0.22, -ZE, M.dressed, LX0 + 0.08, 0.11, ZE / 2);
  B.stone(SX0 - LX0, 0.22, 0.16, M.dressed, (LX0 + SX0) / 2, 0.11, ZE + 0.08);
  rects.push([LX0 - 1, ZE - 1, LX0, 0.6], [LX0 - 1, ZE - 1, SX1 + 4, ZE], [SX0, ZW, SX0 + 0.6, 0.6]);
  for (const r of entrance.rects()) rects.push(r);
  // O PORTAL da cabeça da escada: ombreiras e verga de pedra lavrada (o último pedaço inteiro da obra antes de descer)
  {
    const jw = 0.34;
    B.stone(0.5, 3.15, jw, M.dressed, SX0 + 0.05, 1.575, ZW - jw / 2 + 0.12);
    B.stone(0.5, 3.15, jw, M.dressed, SX0 + 0.05, 1.575, ZE + jw / 2 - 0.12);
    B.stone(0.62, 0.5, -ZE + ZW + 0.5, M.dressed, SX0 + 0.05, 3.4, ZC);
    B.stone(0.7, 0.12, -ZE + ZW + 0.7, M.dressed, SX0 + 0.05, 3.1, ZC); // (o friso de baixo da verga)
    rects.push([SX0 - 0.2, ZW - 0.22, SX0 + 0.3, ZW], [SX0 - 0.2, ZE, SX0 + 0.3, ZE + 0.22]);
    // (o dado: o pedaço de parede ao lado da cabeça da escada, as ombreiras e a verga do portal)
    boxes.push(box3(SX0, 0, ZW, SX0 + 0.6, LH, 0.2), box3(SX0 - 0.22, -0.3, ZW - 0.22, SX0 + 0.3, 3.15, ZW + 0.15), box3(SX0 - 0.22, -0.3, ZE, SX0 + 0.3, 3.15, ZE + 0.22));
    boxes.push(box3(SX0 - 0.26, 3.1, ZE, SX0 + 0.36, LH + 0.1, ZW));
  }

  // ══ A ESCADA ══
  // os degraus: os de cima de pedra lavrada (a obra), os de baixo talhados na rocha (cada vez mais tortos)
  const stepGeos: THREE.BufferGeometry[] = [];
  const NBUILT = 18;
  for (let k = 0; k < NSTEP; k++) {
    const x0 = SX0 + k * RUN;
    const top = -(k + 0.5) * RISE; // (a rampa passa no meio do piso)
    const h = 0.55;
    if (k < NBUILT) {
      B.stone(RUN + 0.02, h, -ZE + ZW, M.dressed, x0 + RUN / 2, top - h / 2, ZC);
    } else {
      stepGeos.push(rockMass({ x: x0 + RUN / 2, y: top - h / 2, z: ZC, w: RUN + 0.06, h, d: -ZE + ZW + 0.1, seed: 1840 + k, amp: 0.025 + 0.02 * ((k - NBUILT) / (NSTEP - NBUILT)), cell: 0.3, round: 0.05 }));
    }
  }
  kit.add(mergeInto(stepGeos, stepM));
  // o chão da câmara de baixo e do túnel: a rocha
  kit.add(floorPlane(SX1, CX1 + 0.05, ZE - 0.4, ZW + 0.4, -DROP, stepM, ST));
  {
    const tf = floorPlane(CX1, TX1, ZC - TW2 - 0.1, ZC + TW2 + 0.1, -DROP + 0.005, stepM, ST);
    tf.userData.corridor = true;
    kit.add(tf);
  }
  // AS PAREDES DE CANTARIA descendo: a do leste (a da rocha) acaba antes, em fiadas quebradas; a do oeste vai um pouco mais e também se desfaz
  const SEG = RUN * 4; // um pedaço de parede a cada 4 degraus
  const wallSeg = (x0: number, zFace: number, out: number, hTop: number) => {
    const x1 = x0 + SEG;
    const yb = ramp(x1) - 0.6;
    const yt = ramp(x0) + hTop;
    B.stone(SEG + 0.02, yt - yb, 0.5, M.wall, x0 + SEG / 2, (yt + yb) / 2, zFace + out * 0.25);
  };
  const EAST = [HEAD + 0.3, HEAD + 0.3, HEAD - 0.4, 2.1, 1.2]; // (o alto de cada pedaço: os dois últimos já sem as fiadas de cima)
  EAST.forEach((h, i) => wallSeg(SX0 + i * SEG, ZE, -1, h));
  const WEST = [HEAD + 0.3, HEAD + 0.3, HEAD + 0.3, HEAD + 0.3, HEAD - 0.2, HEAD - 0.9, 2.0, 1.1];
  WEST.forEach((h, i) => wallSeg(SX0 + i * SEG, ZW, 1, h));
  // as pedras que caíram das fiadas quebradas, no canto dos degraus (sem tapar o meio: o caminho tem 1,8 m livres)
  for (const [x, z, s] of [[SX0 + 5 * SEG + 0.3, ZE + 0.28, 0.32], [SX0 + 6 * SEG - 0.2, ZE + 0.22, 0.24], [SX0 + 8 * SEG + 0.5, ZW - 0.26, 0.3]] as const) {
    const st = stoneBox(s * 1.4, s, s * 1.1, M.wall, x, ramp(x) + s / 2 - 0.08, z);
    st.rotation.set(0.1, 0.6, 0.15);
    B.add(st);
    boxes.push(box3(x - s, ramp(x + s) - 0.1, z - s * 0.9, x + s, ramp(x - s) + s + 0.05, z + s * 0.9)); // (o dado bate nela)
  }
  // O TETO EM DEGRAUS: lajes de pedra lavrada que descem com a escada (cada uma uma fiada abaixo da outra), até a rocha tomar conta
  const NSLAB = 5;
  for (let k = 0; k < NSLAB; k++) {
    const x0 = SX0 + k * SEG;
    const y = ramp(x0) + HEAD + 0.15;
    B.stone(SEG + 0.12, 0.34, -ZE + ZW + 0.9, M.dressed, x0 + SEG / 2, y + 0.17, ZC);
  }
  // A ROCHA: as paredes (atrás e por cima da cantaria, e sozinha lá embaixo), o teto da escada e o da câmara, o fundo e o túnel
  const RX0 = SX0 + 0.3;
  const rockWallW = rockSheet({
    origin: V(RX0, -DROP - 0.7, ZW + 0.12),
    u: V(1, 0, 0),
    v: V(0, 1, 0),
    lu: CX1 + 0.3 - RX0,
    lv: DROP + HEAD + 1.4,
    cell: 0.5,
    amp: 0.26,
    freq: 0.55,
    seed: 1851,
    flip: true,
    // (a rocha avança para dentro onde a obra acabou, pouco: o caminho continua com 1,8 m)
    bulge: (s) => -0.08 - 0.1 * clamp01((s - 9) / 4),
  });
  const rockWallE = rockSheet({
    origin: V(RX0, -DROP - 0.7, ZE - 0.12),
    u: V(1, 0, 0),
    v: V(0, 1, 0),
    lu: CX1 + 0.3 - RX0,
    lv: DROP + HEAD + 1.4,
    cell: 0.5,
    amp: 0.26,
    freq: 0.55,
    seed: 1852,
    bulge: (s) => -0.08 - 0.12 * clamp01((s - 5) / 4),
  });
  // o teto de rocha da escada, da última laje até o pé (paralelo à linha dos degraus)
  const SL = new THREE.Vector3(SX1 - SX0, -DROP, 0).normalize();
  const xr0 = SX0 + NSLAB * SEG - 0.3;
  const rockCeil = rockSheet({
    origin: V(xr0, ramp(xr0) + HEAD + 0.25, ZW + 0.5),
    u: SL,
    v: V(0, 0, -1),
    lu: (SX1 + 0.2 - xr0) / SL.x,
    lv: -ZE + ZW + 1.0,
    cell: 0.5,
    amp: 0.3,
    freq: 0.5,
    seed: 1853,
    flip: true,
    bulge: (s, t) => 0.18 * Math.sin(s * 0.7 + 1) + 0.15 * Math.sin(t * 2.1),
  });
  // a testa de rocha onde a escada acaba e o teto da câmara sobe
  const brow = rockSheet({
    origin: V(SX1 + 0.15, -DROP + HEAD - 0.3, ZW + 0.5),
    u: V(0, 0, -1),
    v: V(0, 1, 0),
    lu: -ZE + ZW + 1.0,
    lv: CH - HEAD + 0.6,
    cell: 0.4,
    amp: 0.2,
    freq: 0.7,
    seed: 1854,
    flip: true,
  });
  // o teto da câmara: uma abóbada natural, baixa nas bordas
  const chamberCeil = rockSheet({
    origin: V(SX1, -DROP + CH, ZW + 0.5),
    u: V(1, 0, 0),
    v: V(0, 0, -1),
    lu: CX1 + 0.3 - SX1,
    lv: -ZE + ZW + 1.0,
    cell: 0.45,
    amp: 0.3,
    freq: 0.6,
    seed: 1855,
    flip: true,
    bulge: (s, t) => -0.7 * Math.sin((Math.PI * s) / (CX1 + 0.3 - SX1)) * Math.sin((Math.PI * t) / (-ZE + ZW + 1.0)),
  });
  // o fundo da câmara, com a boca do túnel
  const endWall = rockSheet({
    origin: V(CX1, -DROP - 0.4, ZW + 0.5),
    u: V(0, 0, -1),
    v: V(0, 1, 0),
    lu: -ZE + ZW + 1.0,
    lv: CH + 0.8,
    cell: 0.4,
    amp: 0.22,
    freq: 0.6,
    seed: 1856,
    flip: true,
    skip: (p) => Math.abs(p.z - ZC) < TW2 + 0.05 && p.y < -DROP + TH,
    // (a borda da boca fica no prumo: s = a distância da origem, z = ZW + 0,5 - s; as bordas em z = ZC ± TW2)
    pin: (s) => clamp01(Math.min(Math.abs(s - (ZW + 0.5 - ZC - TW2)), Math.abs(s - (ZW + 0.5 - ZC + TW2))) / 0.5),
  });
  kit.add(mergeInto([rockWallW, rockWallE, brow, endWall], rock));
  kit.add(mergeInto([rockCeil, chamberCeil], rockDark));
  // O TÚNEL até a s1 (o corredor da porta: fica fora da planta da sala, como o de toda porta)
  {
    const tw = (z: number, flip: boolean, seed: number) =>
      rockSheet({ origin: V(CX1 - 0.1, -DROP - 0.3, z), u: V(1, 0, 0), v: V(0, 1, 0), lu: TX1 - CX1 + 0.1, lv: TH + 0.6, cell: 0.4, amp: 0.14, freq: 0.8, seed, flip, pin: (s) => clamp01((TX1 - CX1 + 0.1 - s) / 0.5) });
    const tc = rockSheet({ origin: V(CX1 - 0.1, -DROP + TH, ZC + TW2 + 0.3), u: V(1, 0, 0), v: V(0, 0, -1), lu: TX1 - CX1 + 0.1, lv: 2 * TW2 + 0.6, cell: 0.4, amp: 0.16, freq: 0.8, seed: 1859, flip: true, pin: (s) => clamp01((TX1 - CX1 + 0.1 - s) / 0.5), bulge: (_s, t) => -0.25 * Math.sin((Math.PI * t) / (2 * TW2 + 0.6)) });
    const tm = mergeInto([tw(ZC + TW2 + 0.05, true, 1857), tw(ZC - TW2 - 0.05, false, 1858), tc], rock);
    tm.userData.corridor = true;
    kit.add(tm);
    rects.push([CX1 - 0.2, ZC + TW2, TX1 + 0.2, ZW + 0.6], [CX1 - 0.2, ZE - 0.6, TX1 + 0.2, ZC - TW2]);
  }
  rects.push([CX1, ZE - 0.6, CX1 + 0.4, ZC - TW2], [CX1, ZC + TW2, CX1 + 0.4, ZW + 0.6]);
  // (o dado: o fundo da câmara dos dois lados da boca, 10 cm para dentro dela, onde a rocha do túnel encosta)
  boxes.push(box3(CX1 - 0.22, -DROP - 0.5, ZC + TW2 - 0.1, CX1 + 0.4, -DROP + CH, ZW + 0.6), box3(CX1 - 0.22, -DROP - 0.5, ZE - 0.6, CX1 + 0.4, -DROP + CH, ZC - TW2 + 0.1));
  rects.push([SX0 + 0.3, ZW, CX1 + 0.5, ZW + 1.0]); // (a parede oeste, do portal ao fundo)

  // ══ A LUZ ══
  // a tocha do patamar, na parede norte, atrás de quem desce: a sombra dele vai na frente, escada abaixo
  kit.torch(LX0 + 0.06, 1.95, ZC, 1, 0, 0.6, 0xff9a3c, 36);
  kit.soot(LX0 + 0.02, 2.5, ZC, 1, 0, 0.6, 1.4);
  // a lamparina no nicho da parede oeste, no meio da escada: a última coisa feita à mão (menor, mais baixa)
  const NX = SX0 + 5 * SEG + SEG / 2; // (no 6º pedaço da parede oeste, o último inteiro)
  {
    const ny = ramp(NX) + 1.55;
    B.stone(0.7, 0.08, 0.32, M.dressed, NX, ny - 0.02, ZW + 0.12); // (o peitoril do nicho)
    const niche = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), lambert(null, 0x0a0b0f));
    niche.position.set(NX, ny + 0.3, ZW + 0.02);
    niche.rotation.y = Math.PI;
    kit.add(niche, false);
    rects.push([NX - 0.22, ZW - 0.26, NX + 0.22, ZW]); // (o peitoril e a lamparina saem da parede)
    boxes.push(box3(NX - 0.36, ny - 0.07, ZW - 0.3, NX + 0.36, ny + 0.3, ZW));
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.09, 7), lambert(null, 0x6a5038));
    lamp.position.set(NX, ny + 0.06, ZW - 0.12);
    kit.add(lamp, false);
    const flame = kit.light(NX, ny + 0.24, ZW - 0.3, 0xff8a30, 11);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xffc060, fog: false }));
    fl.position.set(NX, ny + 0.17, ZW - 0.13);
    fl.rotation.y = Math.PI;
    kit.group.add(fl);
    kit.soot(NX, ny + 0.75, ZW - 0.01, 0, -1, 0.45, 0.9);
    upd.push((_dt, t) => {
      const f = 0.86 + 0.1 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 13.1 + 1.7);
      flame.intensity = 11 * f;
      fl.scale.y = 0.85 + 0.25 * f;
    });
  }
  // EMBAIXO, SÓ O FRIO: a luz azul que vem do túnel (a fenda) e uma poça dela no chão da câmara
  // (azul-acinzentado, puxado para o verde: um azul com vermelho cai no roxo da paleta, e o roxo é dela, nunca da luz)
  kit.light(TX1 - 0.7, -DROP + 1.7, ZC, 0x8cb0c4, 13);
  kit.light(CX1 - 0.6, -DROP + 2.4, ZC, 0x6c8ca0, 5);
  kit.lightPool(CX1 - 0.5, ZC, 1.7, -DROP, 0x9ab8c8);

  // ══ O QUE CONTA A HISTÓRIA ══
  // O CORRIMÃO: uma barra de ferro chumbada na rocha do leste, de onde a cantaria acaba até o pé (alguém desceu aqui muitas vezes, com medo)
  {
    const xa = SX0 + 4 * SEG + 0.2;
    const xb = SX1 + 0.4;
    const ya = ramp(xa) + 0.95;
    const yb = ramp(xb) + 0.95;
    const len = Math.hypot(xb - xa, yb - ya);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.05), M.iron);
    bar.position.set((xa + xb) / 2, (ya + yb) / 2, ZE + 0.26);
    bar.rotation.z = Math.atan2(yb - ya, xb - xa);
    bar.userData.noShadow = true;
    kit.add(bar, false);
    for (let k = 0; k <= 5; k++) {
      const x = xa + ((xb - xa) * k) / 5;
      const y = ramp(x) + 0.95;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.26), M.ironDark);
      post.position.set(x, y, ZE + 0.13);
      kit.add(post, false);
      // (a chapa chumbada na rocha, com a ferrugem escorrida embaixo)
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.03), M.ironDark);
      plate.position.set(x, y, ZE + 0.015);
      kit.add(plate, false);
    }
    // (o corrimão segura o jogador e o dado: uma faixa de 34 cm junto da rocha, e caixas em degraus ao longo da barra)
    rects.push([xa - 0.1, ZE, xb + 0.1, ZE + 0.34]);
    const NB = 10;
    for (let k = 0; k < NB; k++) {
      const x0 = xa + ((xb - xa) * k) / NB;
      const x1 = xa + ((xb - xa) * (k + 1)) / NB;
      boxes.push(box3(x0, ramp(x1) + 0.85, ZE, x1, ramp(x0) + 1.05, ZE + 0.3));
    }
  }
  // o caminho gasto no patamar e a umidade embaixo (a rocha sua: pinga do teto da câmara numa poça)
  kit.wear([[0.2, -1.0], [0.8, ZC], [SX0 + 0.2, ZC]], 1.2);
  // (a mancha de umidade é um decalque plano: na rocha irregular ela sai recortada em blocos; aqui só a poça e a gota)
  kit.puddle(SX1 + 1.4, ZE + 0.7, 0.9, 0.4);
  // as lascas da obra, no canto da câmara: quem cavou os degraus deixou o entulho (e uma cunha de madeira podre)
  {
    const chips: THREE.BufferGeometry[] = [];
    let s = 1861;
    const rr = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let k = 0; k < 9; k++) {
      const sz = 0.12 + rr() * 0.22;
      chips.push(rockMass({ x: SX1 + 0.5 + rr() * 1.6, y: -DROP + sz * 0.3, z: ZW - 0.25 - rr() * 0.35, w: sz * 1.4, h: sz * 0.8, d: sz, seed: 1870 + k, amp: 0.03, cell: 0.2, rotY: rr() * 3 }));
    }
    kit.add(mergeInto(chips, rock));
    const wedgeM = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.1), lambert(null, 0x3a2c20));
    wedgeM.position.set(SX1 + 1.1, -DROP + 0.035, ZW - 0.45);
    wedgeM.rotation.y = 0.5;
    kit.add(wedgeM, false);
    kit.contact(SX1 + 1.3, ZW - 0.4, 2.0, 0.7, -DROP);
    boxes.push(box3(SX1 + 0.25, -DROP, ZW - 0.8, SX1 + 2.4, -DROP + 0.3, ZW));
  }
  kit.aoSides(LX0, SX0, ZE, 0, LH, 0);

  B.flush(kit);
  kit.bake();

  // O ENTULHO PROVISÓRIO na boca do túnel, enquanto a s1 («Vertigem») não está no jogo (`seguinte`): a rocha caída tapa a saída, com o frio
  // passando pelas frestas
  const plug = new THREE.Group();
  {
    const g: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const a = k / 6;
      g.push(rockMass({ x: TX1 - 0.55 + (k % 2) * 0.2, y: -DROP + 0.35 + (k % 3) * 0.6, z: ZC - TW2 + 0.2 + a * (2 * TW2 - 0.4), w: 0.8, h: 0.8, d: 0.75, seed: 1880 + k, amp: 0.1, round: 0.3 }));
    }
    g.push(rockMass({ x: TX1 - 0.4, y: -DROP + 1.6, z: ZC, w: 0.7, h: 2.6, d: 2 * TW2 + 0.2, seed: 1888, amp: 0.12, round: 0.15 }));
    plug.add(mergeInto(g, rock));
  }
  plug.traverse((o) => (o.userData.noPlan = true)); // (não entra na planta da sala: ela acaba na porta)
  kit.group.add(plug);
  let fechado = true;

  // ══ A PASSAGEM (o caminho do fecho do capítulo 2, engine/passage.ts) ══
  const path = [
    { x: 0.0, z: -2.5, feet: 0 }, // (entra do corredor da porta)
    { x: 0.7, z: ZC, feet: 0 }, // (vira para a escada)
    { x: SX0 - 0.1, z: ZC, feet: 0 },
    { x: 6.2, z: ZC, feet: ramp(6.2) },
    { x: 10.2, z: ZC, feet: ramp(10.2) },
    { x: 14.0, z: ZC, feet: ramp(14.0) },
    { x: 16.4, z: ZC, feet: ramp(16.4) }, // (o título do capítulo 3, perto do pé)
    { x: SX1 + 0.4, z: ZC, feet: -DROP },
    { x: CX1 - 1.6, z: ZC, feet: -DROP }, // (o pé: de frente para o túnel)
  ];
  const rig: PassageRig = {
    abre: 3,
    patamar: { ...path[0], olhar: V(SX0, 1.2, ZC) },
    caminho: path,
    meio: { ...path[6], olhar: V(TX1, -DROP + 1.4, ZC) },
    fim: { ...path[path.length - 1], olhar: V(TX1, -DROP + 1.45, ZC) },
    push: () => {},
    dust: () => [],
    chapter: () => {},
  };

  return {
    chapter: 3,
    passage: rig,
    // A COR NO CAMINHO: a paleta do capítulo 2 (o salão) passando para a do 3 (a rocha), pela altura dos pés, do começo ao fim da escada
    paleta: (_x, _z, feet) => ({ de: 2, para: 3, k: clamp01((-feet - 0.6) / (DROP - 1.6)) }),
    seguinte(tem) {
      fechado = !tem;
      plug.visible = fechado;
    },
    name: 'Até a Rocha', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (a legenda: narrador, 13/12. Ela entra no pé da escada, depois do cartão, de frente para o túnel frio e de costas para a tocha lá em cima.
    // Revisão de continuidade, 15/12: era «O calor ficou lá em cima.», a mesma forma do pensamento da s11, «O estômago ficou lá em cima.»;
    // docs/REVISAO_HISTORIA_CAP1-3.md)
    subtitle: T('Mais frio a cada degrau.', 'Colder with every step.', 'Más frío en cada escalón.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: ZE - 0.6,
    entranceZ: 0,
    entry: entrance.entry,
    exit: { x: CX1, z: ZC, dx: 1, dz: 0 },
    exitDy: -DROP,
    entranceY: 0,
    start: new THREE.Vector3(0.4, 0, ZC),
    startYaw: -Math.PI / 2, // (de frente para a escada)
    fog: { color: '#05070c', near: 6, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 1.92 }, // (§268; antes, o azul do vazio onde a chama não chega; os degraus ainda se leem no escuro do meio)
    boxes: [...boxes, ...kit.boxes],
    ambience: {
      quiet: true,
      size: (x) => (x < SX0 ? 0.5 : 0.62),
      drips: [{ x: SX1 + 1.4, y: -DROP, z: ZE + 0.7 }],
      // o túnel de rocha devolve os passos atrasados: o eco curto e repetido do motor (o mesmo do salão de 28 m, aqui de uma escada estreita)
      quarto: { shaft: 0.75, shaftT: 0.2, sizeK: 0.85, nearK: 1.3, verbLP: 2800, dripEvery: [2.6, 7.5] },
    },
    rects: () => (fechado ? [...rects, ...kit.rects, [TX1 - 1.1, ZE, TX1 + 0.5, ZW]] : [...rects, ...kit.rects]),
    clampDie(p, vel, e, R) {
      // (no patamar, o rodapé de 16 cm junto da parede norte e da leste)
      const zw = p.x < SX0 ? 0 : p.x > CX1 ? ZC + TW2 : ZW;
      const ze = p.x > CX1 ? ZC - TW2 : p.x < SX0 ? ZE + 0.16 : ZE;
      const x1 = fechado ? TX1 - 1.1 : TX1 + 0.5;
      if (p.x < LX0 + 0.16 + R) {
        p.x = LX0 + 0.16 + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > x1 - R) {
        p.x = x1 - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z > zw - R) {
        p.z = zw - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      } else if (p.z < ze + R) {
        p.z = ze + R;
        if (vel.z < 0) vel.z = -vel.z * e;
      }
      // (o teto de rocha desce até ~60 cm abaixo da linha dele, e a testa onde a escada acaba é mais baixa que a câmara)
      const rockC = p.x > SX0 + NSLAB * SEG - 0.9;
      const cy = p.x > CX1 ? -DROP + TH - 0.25 : p.x > SX1 - 0.4 && p.x < SX1 + 0.6 ? -DROP + HEAD - 0.4 : ceilY(p.x) - (rockC ? 0.65 : 0);
      if (p.y > cy - R) {
        p.y = cy - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
    },
    groundY: (x) => groundY(x),
    dieFloor: (x) => groundY(x),
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {},
  };
}
