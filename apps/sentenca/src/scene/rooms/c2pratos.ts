// CAPÍTULO 2 · SALA 2 · OS QUATRO PRATOS (docs/cap2/puzzles.md, ficha s2; nível 3; `tools/verify_c2_pratos.mjs`; DESIGN.md §127). Só o Peso.
// A planta do capítulo 2 (DESIGN.md §126): por baixo da ponta oeste da Cisterna; entra-se pelo sul, sai-se pelo norte, e a 2ª metade da sala fica
// 2,5 m ABAIXO da 1ª (uma escada no meio, depois da grade).
// Quanto o dado pesa e, na porta, que ele pesa JUNTO com o que já está no prato. Ensina a balança (IGUAL volta ao meio), MAIS e MENOS, e o
// julgamento pelo dado (as peças travadas até o dado descansar: a regra de todo o capítulo, aprendida aqui sem frase nenhuma).
//  - A 1ª METADE (a regra; as balanças SOLTAS, sem punição): quatro balancinhas em fila, com pedras presas no prato da esquerda (A um pequeno,
//    B dois pequenos, C um grande, D um grande e um pequeno) e o prato da direita vazio, com o encaixe do dado. Em cima da grade do meio,
//    «IGUAL DOIS PEQUENO CONFIRMADO»: IGUAL acende quando o dado deixa uma balança no meio; DOIS PEQUENO, quando o outro prato dela tem
//    exatamente dois pequenos; com as três, CONFIRMADO e a grade sobe (e fica). A armadilha: na C (um grande) o dado também fica no meio, mas
//    DOIS PEQUENO não acende.
//  - A 2ª METADE (a torção; as balanças TRAVADAS por pinos de ferro): quatro balanças, e agora o prato do encaixe também tem pedra presa.
//      W: três pequenos | vazio            (o dado sobe: 2 contra 3)
//      X: três pequenos | um pequeno preso (no meio, com três pequenos do outro lado: a certa)
//      Y: um grande e um pequeno | um pequeno preso (no meio, mas sem três pequenos: só IGUAL acende)
//      Z: três pequenos | um grande preso  (o dado desce: 4 contra 3)
//    Em cima da porta, «IGUAL TRÊS PEQUENO CONFIRMADO». O dado de Peso PARADO num prato é o julgamento: os pinos saem, a balança vai para o lado
//    do peso e assenta, e as palavras dizem o que é verdade (MAIS no prato que desce, MENOS no que sobe, IGUAL no poste; na porta, IGUAL e TRÊS
//    PEQUENO cada um por si). Tudo verdade: CONFIRMADO e a porta abre. Senão, o escuro (2,5 s) e os pinos voltam (o dado fica onde estava).
// Solução: 1) o dado de Peso no prato vazio da balança B (a grade sobe); 2) passar e recolher; 3) o dado no prato da direita da balança X.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, catenary, chainGeometry, corbel, perMeter, pesoMats, ringBolt, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeGate, makeScale, type Mass, type Scale } from '../pesoFisica';
import { stairs } from './shell';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const TW = 0.4; // espessura das paredes
const RX = 5.6; // meia largura da sala (por dentro)
const Z1 = 2; // a parede da entrada
const Z0 = -21; // a parede da porta
const RH = 3.3; // o teto (o mesmo nas duas metades: em cima fica o chão da Cisterna)
const LOW = -2.5; // o chão da 2ª metade
const ZG = -10.2; // o muro da grade do meio
const SHW = 1.6; // meia largura da escada
const ZS0 = ZG - 0.25; // o alto da escada
const ZS1 = -14.05; // o pé da escada (onde começa o chão de baixo)
const NSTEP = 14;
const HW = 1.1; // meia largura do vão da grade
const LINTEL = 2.35; // a verga do vão
const XS = [-4.6, -2.0, 2.0, 4.6]; // as quatro balanças de cada metade (o corredor do meio fica livre)
const Z_TOP = -4.6; // a fila de cima (1ª metade)
const Z_LOW = -16.4; // a fila de baixo (2ª metade)

export function buildC2Pratos(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(680);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number, y0 = 0) => {
    B.stone(x1 - x0, h - y0, z1 - z0, M.wall, (x0 + x1) / 2, (y0 + h) / 2, (z0 + z1) / 2);
    boxes.push({ min: V3(x0, y0, z0), max: V3(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };

  // ══ O CHÃO, A ESCADA E O TETO ══
  kit.add(floorPlane(-RX, RX, ZG, Z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(-RX, RX, Z0, ZS1, LOW, M.floor, 2 * ST));
  boxes.push(...stairs(kit, { x0: -SHW, x1: SHW, zLow: ZS1, zHigh: ZS0, yLow: LOW, yHigh: 0, n: NSTEP }));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [], ceilM, 0.5));

  // ══ AS PAREDES ══
  wallBox(-RX - TW, Z0, -RX, Z1, RH, LOW);
  wallBox(RX, Z0, RX + TW, Z1, RH, LOW);
  // O BALCÃO (cenógrafo, DESIGN.md §127.1): a escada desce entre dois maciços de pedra (do muro da grade até o pé dela), que agora param na
  // altura do chão de cima, com uma mureta: passada a grade, o jogador vê de cima a sala do julgamento inteira (as quatro balanças travadas e a
  // porta) antes de descer, e pode andar pelos dois lados do balcão. A face dos maciços dá para a sala de baixo (2,5 m de pedra e a mureta).
  const PAR = 0.95; // a mureta
  const PT = 0.32;
  for (const sg of [-1, 1]) {
    const xa = sg < 0 ? -RX : SHW;
    const xb = sg < 0 ? -SHW : RX;
    wallBox(xa, ZS1, xb, ZG - 0.2, 0, LOW);
    rects.pop(); // (o maciço barra quem está embaixo; quem está no balcão anda por cima dele; dos três degraus de cima se sobe para ele)
    rects.push([xa, ZS1, xb, ZG - 0.2, -0.1]);
    kit.add(floorPlane(xa, xb, ZS1, ZG - 0.2, 0, M.floor, 2 * ST));
    // a mureta da frente (para a sala de baixo) e a da escada, que começa no 4º degrau (a 0,7 m de fundura): entre ela e o muro da grade fica
    // a passagem da escada para o balcão, de 1,35 m (com a mureta logo no 2º degrau sobravam 60 cm, a largura exata do jogador)
    const zp = ZS0 - 1.3;
    const ix = sg < 0 ? -SHW - PT : SHW; // (a mureta da escada, por cima da borda do maciço)
    // (a da escada é de pedra; a da frente é um GUARDA-CORPO de ferro sobre um meio-fio baixo: uma mureta cheia de 95 cm tapava justamente as
    // balanças lá embaixo, que ficam a 48° abaixo do olho de quem se debruça)
    B.stone(PT, PAR - 0.08, zp - ZS1, M.wall, ix + PT / 2, (PAR - 0.08) / 2, (ZS1 + zp) / 2);
    B.stone(PT + 0.06, 0.08, zp - ZS1 + 0.06, M.dressed, ix + PT / 2, PAR - 0.04, (ZS1 + zp) / 2); // (a capa de pedra lavrada)
    const CURB = 0.22;
    B.stone(xb - xa, CURB, PT, M.dressed, (xa + xb) / 2, CURB / 2, ZS1 + PT / 2);
    const rz = ZS1 + PT / 2;
    const n = Math.round((xb - xa - 0.3) / 0.9);
    const ironAt0 = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, yy, z);
      B.add(m);
    };
    for (let k = 0; k <= n; k++) {
      const x = xa + 0.15 + ((xb - xa - 0.3) * k) / n;
      ironAt0(0.07, PAR - CURB, 0.07, M.iron, x, (PAR + CURB) / 2, rz); // o pilarete
      ironAt0(0.12, 0.04, 0.12, M.ironDark, x, CURB + 0.02, rz); // a sapata chumbada no meio-fio
    }
    ironAt0(xb - xa, 0.06, 0.09, M.iron, (xa + xb) / 2, PAR - 0.03, rz); // o corrimão
    ironAt0(xb - xa, 0.035, 0.04, M.ironDark, (xa + xb) / 2, 0.58, rz); // a travessa do meio
    for (const [x0, z0, x1, z1] of [[xa, ZS1, xb, ZS1 + PT], [ix, ZS1, ix + PT, zp]] as const) {
      boxes.push({ min: V3(x0 - 0.03, 0, z0 - 0.03), max: V3(x1 + 0.03, PAR, z1 + 0.03) });
      rects.push([x0, z0, x1, z1, PAR]);
    }
  }
  // o muro da grade do meio: cheio dos lados, o vão no meio com ombreiras e verga de pedra lavrada (o capítulo 2 é de verga), e a pedra acima
  wallBox(-RX, ZG - 0.2, -HW - 1.2, ZG + 0.2, RH);
  wallBox(HW, ZG - 0.2, RX, ZG + 0.2, RH);
  // (o nicho do contrapeso da grade, à esquerda do vão: só o fundo; ninguém entra nele)
  wallBox(-HW - 1.2, ZG - 0.2, -HW, ZG - 0.06, RH);
  rects.push([-HW - 1.2, ZG - 0.2, -HW, ZG + 0.62]);
  B.stone(2 * HW, RH - LINTEL, 0.4, M.wall, 0, (LINTEL + RH) / 2, ZG);
  boxes.push({ min: V3(-HW, LINTEL, ZG - 0.2), max: V3(HW, RH, ZG + 0.2) });
  for (const s of [-1, 1]) {
    B.stone(0.16, LINTEL, 0.5, M.dressed, s * (HW + 0.08), LINTEL / 2, ZG);
    boxes.push({ min: V3(s < 0 ? -HW - 0.16 : HW, 0, ZG - 0.25), max: V3(s < 0 ? -HW : HW + 0.16, LINTEL, ZG + 0.25) });
  }
  B.stone(2 * HW + 0.32, 0.24, 0.52, M.dressed, 0, LINTEL + 0.12, ZG);
  boxes.push({ min: V3(-HW - 0.16, LINTEL, ZG - 0.26), max: V3(HW + 0.16, LINTEL + 0.24, ZG + 0.26) });
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, y0: LOW, h: RH - LOW, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });

  // ══ A GRADE DO MEIO ══ (sobe quando a frase dela fica verdadeira; e fica)
  const gate = makeGate(kit, ctx, B, M, { z: ZG, hw: HW, top: 2.05, rise: 1.95, cwSide: -1, postigo: false, cwY: 1.9 });

  // ══ AS BALANÇAS ══
  const P: Mass = 'P';
  const G: Mass = 'G';
  const top: Scale[] = [
    [[P], []],
    [[P, P], []],
    [[G], []],
    [[G, P], []],
  ].map(([l, r], i) => makeScale(kit, ctx, B, M, { x: XS[i], z: Z_TOP, left: l as Mass[], right: r as Mass[], seed: 410 + 7 * i, size: 0.92 }));
  const low: Scale[] = [
    [[P, P, P], []],
    [[P, P, P], [P]],
    [[G, P], [P]],
    [[P, P, P], [G]],
  ].map(([l, r], i) => makeScale(kit, ctx, B, M, { x: XS[i], z: Z_LOW, y: LOW, left: l as Mass[], right: r as Mass[], locked: true, seed: 450 + 7 * i }));
  const scales = [...top, ...low];
  // as letras das balanças (A B C D em cima; W X Y Z embaixo), só para os testes e o PUZZLES.md
  const NAMES = ['A', 'B', 'C', 'D', 'W', 'X', 'Y', 'Z']; // i18n-ok (rótulos de teste, não aparecem no jogo)

  // ══ AS FRASES ══ (palavra por palavra: cada uma acende quando é verdade)
  const phrase = (words: string[], z: number, y: number, size: number, seed: number) =>
    kit.inscribe({ words, x: 0, y, z, nx: 0, nz: 1, size, age: 0.25, seed });
  const phG = phrase(['igual', 'n2', 'pequeno', 'conf'], ZG + 0.21, LINTEL + 0.5, 0.24, 61);
  const phD = phrase(['igual', 'n3', 'pequeno', 'conf'], Z0 + 0.21, LOW + 3.45, 0.3, 62);
  const lit = (p: { fire?: number }, on: boolean, dt: number) => (p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6));

  // ══ A ARQUITETURA, A LUZ E A ÁGUA ══ (cenógrafo, DESIGN.md §127.1)
  // VERGA, não arco: vigas retas de pedra lavrada atravessando a sala, sobre mísulas nas paredes, com o fundo bem acima de onde o dado chega
  // (2,4 m). Duas na metade de cima (uma antes das balancinhas, outra entre elas e a grade) e uma, mais alta e mais grossa, no salão de baixo,
  // atrás da fila das balanças travadas: ela rachou no vão comprido e levou um estribo de ferro (o peso à vista). Nenhuma passa por cima de prato.
  for (const [z, h, w, cr] of [[-2.4, 0.4, 0.5, []], [-7.7, 0.4, 0.5, []], [-18.2, 0.55, 0.62, [0.8]]] as const) {
    boxes.push(stoneBeam(kit, B, M, [-RX, z], [RX, z], RH - h, { h, w, cracks: [...cr] }));
    corbel(B, M, -RX, RH - h, z, 1, 0, w + 0.3);
    corbel(B, M, RX, RH - h, z, -1, 0, w + 0.3);
    // (as mísulas são sólidas: o dado que sobe junto da parede bate nelas)
    for (const sg of [-1, 1]) boxes.push({ min: V3(sg < 0 ? -RX : RX - 0.5, RH - h - 0.55, z - (w + 0.3) / 2), max: V3(sg < 0 ? -RX + 0.5 : RX, RH - h, z + (w + 0.3) / 2) });
  }
  // a água da Cisterna, lá em cima, escorre por uma junta do teto na parede da esquerda (a umidade tem causa), junto da mísula da viga
  seep(kit, -RX + 0.02, RH, -6.85, 1, 0, 2.6, 0.7);
  wetPatch(kit, -RX + 0.6, 0.004, -6.85, 0.7, 0.5, 3);
  // e o chão de cima escoa para baixo: uma BOCA DE FERRO na face do balcão (o lado da Cisterna) pinga numa poça no salão do julgamento, longe
  // das balanças; a linha da umidade sobe no pé das paredes de baixo (o fundo da sala), menos perto das tochas (o fogo seca a pedra)
  const SPX = -3.9;
  const ironAt = (w: number, h: number, d: number, mat: THREE.Material, x: number, yy: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, yy, z);
    B.add(m);
  };
  ironAt(0.2, 0.2, 0.22, M.ironDark, SPX, LOW + 2.2, ZS1 - 0.1);
  ironAt(0.26, 0.05, 0.06, M.iron, SPX, LOW + 2.32, ZS1 - 0.03);
  const spoutHole = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0x030404 }));
  spoutHole.position.set(SPX, LOW + 2.2, ZS1 - 0.212);
  spoutHole.rotation.y = Math.PI;
  kit.group.add(spoutHole);
  kit.solid(new THREE.Box3(V3(SPX - 0.13, LOW + 2.08, ZS1 - 0.22), V3(SPX + 0.13, LOW + 2.36, ZS1)), { rect: false });
  seep(kit, SPX, LOW + 2.1, ZS1, 0, -1, 1.7, 0.5);
  shallowPool(kit, SPX + 0.1, LOW, ZS1 - 0.5, 0.55, 0.32, 5, 0.15);
  tideLine(kit, -RX, ZS1, -SHW - 0.2, ZS1, LOW, 0, -1, 0.75);
  tideLine(kit, -RX, -15.6, -RX, Z0, LOW, 1, 0, 0.6);
  tideLine(kit, RX, -15.6, RX, Z0, LOW, -1, 0, 0.45);
  // a argola e a corrente frouxa na parede da direita do salão de baixo, onde se prendia o que descia (longe da fila e da porta; rente à
  // parede: o jogador para a 30 cm dela)
  ringBolt(B, M, RX, LOW + 1.75, -18.9, -1, 0);
  ringBolt(B, M, RX, LOW + 1.75, -20.3, -1, 0);
  for (const z of [-18.9, -20.3]) kit.solid(new THREE.Box3(V3(RX - 0.2, LOW + 1.6, z - 0.14), V3(RX, LOW + 1.96, z + 0.14))); // (a argola é sólida)
  const slack = new THREE.Mesh(chainGeometry(catenary(V3(RX - 0.07, LOW + 1.67, -18.9), V3(RX - 0.07, LOW + 1.67, -20.3), 0.45), 0.09, 0.017), M.iron);
  slack.userData.noCollide = true; // (rente à parede, a 7 cm: o jogador para a 30 cm dela e o dado bate na parede antes)
  slack.userData.merge = true; // (sem UV: não entra no lote do ferro; o `bake` do kit a junta)
  kit.group.add(slack);
  // TOCHAS (todas nas paredes, longe das frases e dos pratos, nenhum par de frente para o prato de uma balança):
  //  - duas nas paredes do lado, perto da entrada, a 3,6 m da fila: mais perto, a cal das palavras APAGADAS pegava o laranja da chama e o
  //    brilho, e lia como acesa;
  //  - duas no muro da grade, uma de cada lado: emolduram a grade e a frase de cima (o ponto para onde se anda), a 2 m dela;
  //  - duas no salão de baixo, perto do balcão (a luz de lado na fila travada) e duas na parede da porta, acima da frase e a 2 m dela.
  for (const [x, yy, z, nx, nz] of [
    [-RX + 0.05, 2.1, -1.0, 1, 0],
    [RX - 0.05, 2.1, -1.0, -1, 0],
    [-2.75, 2.25, ZG + 0.25, 0, 1],
    [2.75, 2.25, ZG + 0.25, 0, 1],
    [-RX + 0.05, LOW + 2.6, -14.8, 1, 0],
    [RX - 0.05, LOW + 2.6, -14.8, -1, 0],
    [-3.0, LOW + 3.6, Z0 + 0.25, 0, 1],
    [3.0, LOW + 3.6, Z0 + 0.25, 0, 1],
  ] as const) {
    kit.torch(x, yy, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x - nx * 0.0, yy + 0.35, z, nx, nz, 0.7, 1.1); // (a fuligem acima da chama: a fumaça sobe)
  }
  B.flush(kit);

  // ══ O ESTADO ══
  let gateOpen = false;
  let gateT = 0; // (a frase da grade inteira verdadeira por algum tempo: a grade sobe)
  let solved = false;
  let doorK = 0;
  // (enigmista) O veredito é decidido NO POUSO (`lv0`, `th0`: o que a Casa pesou quando o dado parou), não 1,1 s depois. Antes, recolher o dado
  // no meio do julgamento fazia a X (a certa) pender e dar erro: um erro de execução com cara de erro de ideia («a X não é»). E não abre espiada:
  // tirar o dado antes do veredito não cancela nada (o pouso já foi o julgamento), então não há como ver a balança começar a pender e fugir do escuro.
  type Judge = { s: Scale; t: number; ok: boolean | null; dark: boolean; lv0: boolean; th0: boolean };
  let judge: Judge | null = null;
  let judged: Scale | null = null; // (a última julgada: só julga de novo quando o dado sair dela)
  const restingOn = (s: Scale) => ctx.die.state === 'rest' && s.dieSide() !== 0;
  const other = (s: Scale): Mass[] => (s.dieSide() > 0 ? s.left : s.right);
  const only = (l: Mass[], n: number) => l.length === n && l.every((m) => m === 'P');

  const update = (dt: number) => {
    // ── a 1ª metade: as balanças soltas dizem o que o dado pesa ──
    for (const s of top) s.show = restingOn(s);
    const on = top.find((s) => restingOn(s) && ctx.die.face === 2);
    const level = !!on && on.settled && Math.abs(on.theta) < 0.02;
    const two = !!on && only(other(on), 2);
    if (!gateOpen) {
      gateT = level && two ? gateT + dt : 0;
      if (gateT > 0.8) {
        gateOpen = true;
        gate.open = 1;
      }
    }
    lit(phG.panels[0], gateOpen || level, dt);
    lit(phG.panels[1], gateOpen || (level && two), dt);
    lit(phG.panels[2], gateOpen || (level && two), dt);
    lit(phG.panels[3], gateOpen, dt);
    // ── a 2ª metade: o julgamento ──
    if (judged && !restingOn(judged)) judged = null;
    if (!judge && !solved) {
      const s = low.find((x) => x.locked && restingOn(x) && ctx.die.face === 2 && x !== judged);
      if (s) {
        judge = { s, t: 0, ok: null, dark: false, lv0: s.target() === 0, th0: only(other(s), 3) };
        judged = s;
        // (L2, DESIGN.md §159) o julgamento diz só sim ou não: os pinos só saem quando a Casa aceita (a balança errada não pende para mostrar o lado)
        if (judge.lv0 && judge.th0) s.unlock();
      }
    }
    let dLevel = false;
    let dThree = false;
    if (judge) {
      const j = judge;
      j.t += dt;
      j.s.show = j.lv0 && j.th0; // (L2: MAIS, MENOS e IGUAL só na que a Casa aceitou)
      if (j.ok === null && j.t > 1.1 && (j.s.settled || !(j.lv0 && j.th0))) {
        j.ok = j.lv0 && j.th0;
        j.t = 0;
        if (j.ok) {
          solved = true;
          ctx.sfx('door');
        }
      }
      // (L2) as palavras da porta não leem o que a Casa pesou, palavra por palavra: só acendem todas, quando ela aceita
      // o erro (L3): a Casa recusa; no escuro a sala inteira volta ao começo (a grade desce: ele volta à entrada)
      if (j.ok === false && j.t > 0.6 && !j.dark) {
        j.dark = true;
        ctx.recusa({ entrada: true });
      }
      if (j.ok) {
        dLevel = true;
        dThree = true;
      }
    }
    for (const s of low) if (s !== judge?.s) s.show = false;
    lit(phD.panels[0], solved || dLevel, dt);
    lit(phD.panels[1], solved || dThree, dt);
    lit(phD.panels[2], solved || dThree, dt);
    lit(phD.panels[3], solved, dt);
    doorK += ((solved && (judge?.t ?? 9) > 1.2 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    gate.update(dt);
    for (const s of scales) s.update(dt);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2pratos = () => ({
      gate: +gate.k.toFixed(2),
      gateOpen,
      solved,
      door: +doorK.toFixed(2),
      judge: judge ? { s: NAMES[scales.indexOf(judge.s)], t: +judge.t.toFixed(2), ok: judge.ok } : null,
      scales: scales.map((s, i) => ({ n: NAMES[i], x: s.x, z: s.z, th: +s.theta.toFixed(3), locked: s.locked, die: s.dieSide(), L: s.mass(-1), R: s.mass(1) })),
      sockets: scales.map((s) => s.sockets[0]),
    });

  const groundY = (x: number, z: number) => {
    if (z >= ZS0) return 0;
    if (z <= ZS1) return LOW;
    if (Math.abs(x) > SHW) return 0; // (o balcão)
    const k = Math.min(NSTEP - 1, Math.floor(((z - ZS1) / (ZS0 - ZS1)) * NSTEP));
    return LOW + ((0 - LOW) * (k + 1)) / NSTEP;
  };

  return {
    chapter: 2,
    name: 'Os Quatro Pratos',
    subtitle: T('A sala desce no meio.', 'The room drops in the middle.', 'La sala baja por el medio.'), // (§164)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exitDy: LOW,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 6, far: 26 },
    ambient: { color: 0x5c7c76, intensity: 0.9 },
    boxes: [...boxes, ...kit.boxes, ...gate.boxes, ...scales.flatMap((s) => s.boxes)],
    sockets: scales.flatMap((s) => s.sockets),
    ambience: { size: 0.6, drips: [{ x: -RX + 0.6, y: 0, z: -6.85 }, { x: SPX + 0.1, y: LOW, z: ZS1 - 0.5 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...scales.flatMap((s) => s.rects), ...(gate.rect() ? [gate.rect()!] : [])],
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
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => scales.some((s) => s.dieSide() !== 0),
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt);
    },
    reset() {
      solved = false;
      gateOpen = false;
      gateT = 0;
      judge = null;
      judged = null;
      doorK = 0;
      door.setOpen(0);
      gate.open = 0;
      gate.set(0);
      for (const s of scales) s.reset();
      for (const p of [...phG.panels, ...phD.panels]) p.fire = 0;
    },
    // (L3) a recusa: a grade do meio desce, os pinos voltam, o julgamento esquece
    recomecar() {
      gateOpen = false;
      gateT = 0;
      judge = null;
      judged = null;
      gate.open = 0;
      gate.set(0);
      for (const sc of scales) sc.reset();
      for (const p of [...phG.panels, ...phD.panels]) p.fire = 0;
    },
    estado: () => ({ grade: gateOpen, solved, julga: !!judge, travadas: low.map((sc) => sc.locked) }),
    skip() {
      solved = true;
      gateOpen = true;
      gate.open = 1;
      gate.set(1);
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
