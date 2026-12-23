// CAPÍTULO 2 · SALA 3 · O CONTRAPESO (docs/cap2/puzzles.md, ficha s3; subida pela régua: docs/DIFICULDADE.md §21, DESIGN.md §178;
// `tools/verify_c2_contrapeso.mjs`). Só o Peso. A corrente na roda (`pesoRoda.ts`): o lado mais pesado DESCE; IGUAL, fica onde está (a catraca),
// em qualquer altura. A Casa não pesa gente: quem está em cima de uma peça que se mexe VAI JUNTO.
//   ENTRADA E (0) · o PÍER (a laje A, um GRANDE) que sobe do poço A até a boca do poço do elevador, contra o CESTO A (dois PEQUENOS): IGUAL ·
//   o ELEVADOR (DOIS PEQUENOS presos no piso) na MESMA roda da LAJE B (um GRANDE): IGUAL também; ele começa em cima, rente ao PATAMAR da porta, e a
//   laje B no fundo do poço B · embaixo, a -2,4: a ILHA, a laje B por cima do poço B (quando sobe, é ponte), o PÉ do poço do elevador. A escadinha
//   de serviço desce da entrada à ilha; o rebaixo de serviço leva do pé de volta à ilha (só nesse sentido) · a PLACA da porta fica no VÃO de um
//   banco de pedra na borda do patamar, aberto só para dentro do poço do elevador, a meia altura: só se alcança de dentro do elevador PARADO no
//   meio (e a porta, aberta uma vez, fica aberta).
// Solução: 1) da entrada, o dado de Peso no CESTO (o píer sobe); 2) recolher (o píer fica: IGUAL); 3) da ponta do píer, por cima da mureta, o dado
// no ELEVADOR (ele desce, a laje B sobe); 4) recolher (ele fica embaixo: IGUAL); 5) descer à ilha, atravessar a laje B, entrar no elevador; 6) de
// dentro, o dado na LAJE B: o elevador sobe com o jogador; 7) RECOLHER quando o vão passa pelo olho: o elevador para ali; 8) o dado na PLACA (a
// porta abre); 9) recolher; 10) o dado na laje B: o elevador sobe até o patamar.
// A GEOMETRIA é a do verificador (`G`, copiada abaixo; coordenadas LOCAIS: x para leste a partir da entrada, z +2 na parede da entrada e -9 no
// fundo, y 0 = o chão da entrada). As peças são COLUNAS (o píer e o elevador vão do fundo até o alto da peça), como no verificador: o dado e o
// jogador batem na face delas e ninguém passa por baixo.
// A ARTE (cenógrafo, DESIGN.md §128.1): o que pesa é PEDRA AFERIDA (lisa e clara, a dos pesos da balança: o píer e a laje B, os GRANDES; as duas
// pedras do cesto e os dois PEQUENOS presos no elevador); o resto é estrutura (pedra escura, ferro). As duas correntes correm de verdade (elos que andam,
// rodas que giram, `rodaChain`/`rodaWheel` em pesoRoda.ts): a roda A, grande, pendurada na viga bem na frente da entrada, com o IGUAL numa
// cartela no cubo e a catraca; a roda B na viga do meio, com a laje B de um lado e o elevador do outro. A luz: um lampião sobre o elevador (o alvo
// da ponta do píer), uma tocha no fundo do poço A junto da boca do túnel (o reflexo na água puxa o olho até lá) e as tochas de sempre. Depois da
// subida (§178.1): o vão da placa é uma janela de pedra lavrada na cantaria do poço, com uma lamparina no fundo, atrás de um ressalto que esconde a
// chama de baixo (a luz que deixa ler a placa da parada, sem sair do vão), o banco com assento por cima, os dois pequenos chanfrados e a cartela IGUAL da roda B talhada nas duas faces.
// A FOLHA p19 (ficha 3.5): o píer embaixo, o túnel de serviço com a escadinha que sobe à entrada por uma grade no chão, que só abre por dentro, e o
// nicho no pé da parede, junto da boca do túnel, com a folha (`HER_PAGES`, story/herpages.ts; só com ?cap2=1) [p19].
import * as THREE from 'three';
import { settle } from '../firefx';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine } from '../burnline';
import { Batch, chainGeometry, corbel, counterweight, perMeter, pesoMats, ringBolt, seep, shallowPool, stoneBeam, tideLine, wetPatch } from '../peso';
import { makePlate } from '../pesoFisica';
import { arcOver, makeRoda, rodaChain, rodaWheel } from '../pesoRoda';
import { PLANTA_ON, planDoors } from '../plan';
import { aoStripTexture, sootTexture, wearTexture } from '../textures';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { propsContrapeso } from './cap2Props';
import { RAROS_MOINHO } from '../sonsObjetos';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ── a geometria do verificador (tools/verify_c2_contrapeso.mjs, `G`): NÃO mude uma sem mudar a outra ──
const G = {
  X0: -4, X1: 21.5, Z0: -9, Z1: 2, TETO: 4.0, POCO: -5.6,
  E: { x1: 7.0 }, // a entrada: x -4 a 7, toda a largura (y 0)
  escada: { x0: 4.0, x1: 7.0, z0: 0.9, z1: 2.0, degrau: 0.2, piso: 0.25 }, // a escadinha de serviço da entrada à ilha: 12 degraus, desce para leste
  ilha: { x0: 7.0, x1: 9.5, z0: -1.6, z1: 2.0, y: -2.4 },
  pier: { x0: 7.0, x1: 12.35, z0: -3.9, z1: -1.62, cima: 0, baixo: -5.0 }, // a laje A: em cima continua o chão da entrada
  guarda: { x0: 9.5, x1: 12.35, z0: -1.75, z1: -1.62, h: 2.2 }, // a GRADE alta do píer, na borda sul (anda com ele): barra o jogador e o dado (o pico do dado é 2,19)
  cesto: { x0: 7.7, x1: 8.7, z0: -7.0, z1: -6.0, cima: 0, baixo: -5.0, borda: 0.5, pedras: 0.15 }, // o fundo do cesto; a borda 0,5 acima
  mureta: { x0: 12.35, x1: 12.5, z0: -4.15, z1: -1.5, h: 0.7 }, // a boca do poço do elevador, do lado do píer (barra o jogador, não o dado)
  muroN: { x0: 12.35, x1: 14.5, z0: -4.15, z1: -4.0, h: 0.7 }, // o lado norte do poço do elevador
  elev: { x0: 12.5, x1: 14.5, z0: -4.0, z1: -1.5, cima: 0, baixo: -2.4 }, // a plataforma (2 × 2,5 m), DOIS PEQUENOS presos no lado norte
  pocoB: { x0: 9.5, x1: 12.0, z0: -1.6, z1: 1.2 },
  lajeB: { x0: 9.55, x1: 11.95, z0: -1.45, z1: 1.1, cima: -2.4, baixo: -4.8 },
  rebaixo: { x0: 9.5, x1: 12.0, z0: 1.2, z1: 2.0, y: -3.0 }, // o rebaixo de serviço, junto da parede sul; 3 degraus de 0,2 na ponta oeste
  pe: { x0: 12.0, x1: 21.5, z0: -1.5, z1: 2.0, y: -2.4 },
  patamar: { x0: 14.5, x1: 21.5, z0: -9.0, z1: -1.5, y: 0 },
  // o NICHO DA PLACA, a MEIA ALTURA do poço do elevador: um vão aberto só para o oeste (para dentro do poço), num BANCO de pedra encostado na
  // borda do patamar (de 0 a +0,45; de x 14,5 a 17,05 e z -3,55 a -2,45, entre os dois trilhos, do lado norte: quem sai do elevador lá em cima
  // passa ao sul dele, de z -2,45 a -1,5). O peitoril do vão a -0,8, FUNDO (de x 14,5 a 16,0:
  // o dado que entra rolando cai antes do degrau); atrás, o DEGRAU da placa, 0,5 mais alto (-0,3, de x 16,0 a 16,85); a verga a +0,2. O banco
  // barra o jogador no patamar (0,45 > 0,3).
  banco: { x0: 14.5, x1: 17.05, z0: -3.55, z1: -2.45, h: 0.45 },
  nicho: { x0: 14.5, x1: 16.85, z0: -3.45, z1: -2.55, y: -0.8, degrau: 16.0, yPlaca: -0.3, teto: 0.2 },
  placa: { x0: 16.1, x1: 16.7, z0: -3.3, z1: -2.7 }, // a placa no degrau do vão (meia largura 0,3; a moldura vai a 8 cm de cada lado)
  meio: -1.4, // a altura do piso do elevador PARADO NO NICHO (um ponto da faixa de onde a placa se alcança; a faixa inteira é medida abaixo)
  rente: -0.3, // uma parada FORA do vão, rente ao alto (a de quem recolhe com pressa): o piso do elevador quase na altura do degrau, o vão quase tampado
  porta: { x: 21.5, z: -3.5 },
  nicho19: { xMax: 7.6 }, // p19: o nicho no pé da parede da entrada, no fundo do poço A, ao lado da ponta oeste do píer embaixo; a escadinha da p19 sobe à entrada
  morte: -3.3, // abaixo disto, fora do píer, é cair no poço: o escuro e a volta à entrada (ctx.blackout, ctx.toEntrance)
};
type R4 = { x0: number; x1: number; z0: number; z1: number };
const inR = (r: R4, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
// (duas frestas que o verificador não vê, porque caem dentro de uma célula de 10 cm, e que no jogo seriam um buraco de 2 a 5 cm no chão: a ilha
// encosta no píer, e a laje B, para quem pisa e para o dado, vai de uma parede do poço B à outra em x)
const ILHA: R4 = { ...G.ilha, z0: G.pier.z1 };
const LAJE_B: R4 = { x0: G.pocoB.x0, x1: G.pocoB.x1, z0: G.lajeB.z0, z1: G.lajeB.z1 };
// O TÚNEL DA p19: do pé da parede da entrada (o píer embaixo, em x 7) sobe para o oeste por baixo do chão de E, 25 degraus de 0,2 × 0,25 m, até
// x 0,75, onde sai por uma grade no chão (de x 0,75 a 3,75), que só abre por dentro. O teto do túnel é a laje do chão de E (embaixo, a -0,3) e,
// nos degraus de baixo, um teto em degraus 2,3 m acima de cada um (a cabeça não bate em nada; a boca tem 2,5 m).
const TUN = { x0: 0.75, x1: 7.0, z0: -3.2, z1: -2.3, n: 25, hatch: 3.75, roof: -0.3, head: 2.3 };
// o NICHO da p19, no pé da parede da entrada (a face do poço A), ao sul da boca do túnel, de frente para o píer embaixo
const NI = { x0: 6.75, z0: -2.2, z1: -1.75, y0: -4.15, y1: -3.7 };
// AS RODAS E AS CORRENTES (o desenho; a regra é a de `makeRoda`). A: a linha da corrente em x 8,2 (o meio do cesto), descendo ao píer em z -3,96
// (6 cm ao norte dele) e ao cesto em z -6,54; a roda entre as duas, o centro a 2,1 m (o IGUAL na altura de quem olha da entrada). B: em z -1,53,
// entre a laje B e a grade do píer, descendo à laje B em x 11,7 e ao canto sudoeste do elevador em x 12,6; a roda por cima da quina da mureta.
const A_X = 8.2;
const A_C = { y: 2.1, z: -5.25 };
const A_R = 1.29; // (o raio da linha da corrente, por fora do aro)
const A_Z1 = A_C.z + A_R;
const A_ZC = A_C.z - A_R;
const B_Z = -1.53;
const B_C = { x: 12.15, y: 2.9 };
const B_R = 0.45;
const B_XL = B_C.x - B_R;
const B_XE = B_C.x + B_R;
const tunStep = (x: number) => {
  const k = Math.min(TUN.n, Math.max(1, Math.ceil((TUN.x1 - x) / 0.25 - 1e-9)));
  return G.pier.baixo + 0.2 * k;
};
const inTun = (x: number, z: number) => x > TUN.x0 && x <= TUN.x1 && z >= TUN.z0 && z <= TUN.z1;
const TW = 0.4;
const RH = G.TETO;
const POCO = G.POCO;

export function buildC2Contrapeso(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(700);
  const B = new Batch();
  const boxes: Box[] = []; // (as paradas)
  const rects: Rect[] = []; // (as paradas)
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const R = ctx.die.R;
  // um bloco de pedra parado: a malha, a caixa do dado e (com `top`) o retângulo do jogador
  const block = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, rect = true, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0 - 0.01, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1 - 0.01) / 2, (z0 + z1) / 2);
    boxes.push({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  const floor = (x0: number, x1: number, z0: number, z1: number, y: number) => kit.add(floorPlane(x0, x1, z0, z1, y, M.floor, 2 * ST));

  // ══ AS PAREDES DE FORA E O TETO ══
  const { X0, X1, Z0, Z1 } = G;
  const PD = planDoors('O Contrapeso');
  block(X0 - TW, X0, Z0 - TW, Z1 + TW, POCO, RH, false); // oeste
  block(X0, X1, Z0 - TW, Z0, POCO, RH, false); // norte
  rects.push([X0 - TW, Z0 - TW, X0, Z1 + TW], [X0, Z0 - TW, X1, Z0]);
  block(X0, X1 + TW, Z1, Z1 + TW, POCO, 0, false); // o pé da parede sul (abaixo da entrada)
  block(X1, X1 + TW, Z0, Z1, POCO, 0, false); // o pé da parede leste (abaixo da porta)
  rects.push([X1, Z0, X1 + TW, Z1, 0], [X0, Z1, X1 + TW, Z1 + TW, 0]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  // (a `buildEntrance` gira a parede meia volta: numa sala que não é simétrica em x, ela cobre -x1..-x0, isto é, de -21,5 a 4, e a parede sul
  // acima do chão da entrada faltava de x 4 em diante (o breu do lado direito de quem olha da entrada). O resto dela vem aqui, só o desenho: os
  // retângulos da entrada já barram de x 0,8 a 22,5 e o dado é segurado pelo `clampDie`)
  B.stone(X1 - (-X0), RH, TW, M.wall, (-X0 + X1) / 2, RH / 2, Z1 + TW / 2);
  // (a porta é na parede leste, em z -3,5: a sala foi feita para ela; a planta tem de dizer o mesmo)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'R' || Math.abs(PD.exit.at - G.porta.z) > 0.01)) console.warn('O Contrapeso: a planta não põe a porta na parede leste em z -3,5', PD.exit); // i18n-ok
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('R', G.porta.z, X0, X1, Z0, Z1) });
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, RH, [], ceilM, 0.5));

  // ══ A ENTRADA E (0), com o túnel da p19 por baixo ══
  block(X0, G.E.x1, Z0, TUN.z0, POCO, 0);
  // (o pé da parede da entrada, ao sul da boca do túnel, tem o NICHO da p19: um vão de 0,45 × 0,45 m e 0,25 de fundo, de frente para o píer
  // embaixo, na altura do peito de quem está nele, junto da ponta oeste; com o píer em qualquer outra altura, a coluna dele o tampa)
  block(X0, NI.x0, TUN.z1, G.escada.z0, POCO, 0);
  block(NI.x0, G.E.x1, TUN.z1, NI.z0, POCO, 0);
  block(NI.x0, G.E.x1, NI.z1, G.escada.z0, POCO, 0);
  block(NI.x0, G.E.x1, NI.z0, NI.z1, POCO, NI.y0, false, M.dressed); // (o peitoril)
  block(NI.x0, G.E.x1, NI.z0, NI.z1, NI.y1, 0, true, M.dressed); // (a verga, por cima; o retângulo dela barra o vão para quem está embaixo)
  block(X0, TUN.x0, TUN.z0, TUN.z1, POCO, 0);
  block(X0, G.escada.x0, G.escada.z0, Z1, POCO, 0, false); // (sem retângulo: só a escadinha encosta nele, e quem sobe por ela tem de chegar até aqui)
  // o teto do túnel: a laje do chão de E (onde a grade não está) e, nos degraus de baixo, o teto em degraus
  block(TUN.hatch, TUN.x1, TUN.z0, TUN.z1, TUN.roof, 0, false);
  for (let k = 1; k <= TUN.n; k++) {
    const y = G.pier.baixo + 0.2 * k + TUN.head;
    if (y >= TUN.roof - 0.01) break;
    block(TUN.x1 - 0.25 * k, TUN.x1 - 0.25 * (k - 1), TUN.z0, TUN.z1, y, TUN.roof, false, M.dressed);
  }
  // (a boca, na face do poço: barra quem está num píer parado a meio caminho, que entraria com a cabeça na pedra; quem está no píer lá embaixo,
  // a -5, e quem desce do 1º degrau, a -4,8, passa)
  rects.push([TUN.x1 - 0.05, TUN.z0, TUN.x1, TUN.z1, 0, -4.2]);
  floor(X0, G.E.x1, Z0, TUN.z0, 0);
  floor(X0, G.E.x1, TUN.z1, G.escada.z0, 0);
  floor(X0, TUN.x0, TUN.z0, TUN.z1, 0);
  floor(TUN.hatch, G.E.x1, TUN.z0, TUN.z1, 0);
  floor(X0, G.escada.x0, G.escada.z0, Z1, 0);
  // os degraus do túnel (sobem para o oeste)
  for (let k = 1; k <= TUN.n; k++) {
    const xa = TUN.x1 - 0.25 * k;
    const y = G.pier.baixo + 0.2 * k;
    B.stone(0.25, y - POCO, TUN.z1 - TUN.z0, M.dressed, xa + 0.125, (y + POCO) / 2, (TUN.z0 + TUN.z1) / 2);
  }
  // os degraus GASTOS (a pedra afundada no meio do piso, onde se pisa; um desenho só para o túnel, a escadinha e o rebaixo)
  const treads: [number, number, number, number, number][] = []; // (x0, x1, z0, z1, y)
  for (let k = 1; k <= TUN.n; k++) treads.push([TUN.x1 - 0.25 * k, TUN.x1 - 0.25 * (k - 1), TUN.z0, TUN.z1, G.pier.baixo + 0.2 * k]);
  // a GRADE no chão, na saída do túnel: de cima é chão (barras de ferro num caixilho, o escuro do túnel por baixo); abre (para cima, pela borda
  // sul) quando o jogador vem subindo por baixo
  const hatch = new THREE.Group();
  hatch.position.set((TUN.x0 + TUN.hatch) / 2, 0, TUN.z1);
  {
    const HW = TUN.hatch - TUN.x0;
    const HD = TUN.z1 - TUN.z0;
    const iron: THREE.BufferGeometry[] = [];
    const dark: THREE.BufferGeometry[] = [];
    const put = (list: THREE.BufferGeometry[], w: number, h: number, d: number, x: number, y: number, z: number) => list.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
    // o caixilho (cantoneira) e as barras: compridas em x, a cada 13 cm; travessas a cada 0,5 m
    for (const zz of [-0.03, -HD + 0.03]) put(dark, HW, 0.05, 0.06, 0, -0.025, zz);
    for (const xx of [-HW / 2 + 0.03, HW / 2 - 0.03]) put(dark, 0.06, 0.05, HD, xx, -0.025, -HD / 2);
    for (let i = 1; i < 7; i++) put(iron, HW - 0.08, 0.04, 0.035, 0, -0.02, -0.03 - ((HD - 0.06) * i) / 7);
    for (let i = 1; i < 6; i++) put(dark, 0.035, 0.035, HD - 0.08, -HW / 2 + (HW * i) / 6, -0.03, -HD / 2);
    // o ferrolho de dentro (só abre por baixo) e as duas dobradiças, na borda sul
    put(dark, 0.3, 0.05, 0.05, HW / 2 - 0.5, -0.07, -HD + 0.12);
    for (const xx of [-HW / 2 + 0.35, HW / 2 - 0.35]) put(iron, 0.14, 0.05, 0.06, xx, -0.02, 0.0);
    for (const [list, mat] of [[iron, M.iron], [dark, M.ironDark]] as const) {
      const m = new THREE.Mesh(mergeGeometries(list)!, mat);
      m.userData.noCollide = true; // (fechada é chão; aberta, só enquanto o jogador sobe por baixo dela: ninguém mais está na sala)
      hatch.add(m);
    }
    // a mira do posicionar e o giz pousam na grade como num chão (o dado é maior que os vãos)
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(HW, HD).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
    aim.position.set(0, -0.005, -HD / 2);
    aim.visible = false;
    aim.userData.aimOnly = true;
    aim.userData.noCollide = true;
    hatch.add(aim);
    kit.surfaces.push(aim);
  }
  kit.group.add(hatch);
  // o NICHO da p19 (o vão está nos blocos de cima, peitoril e verga de pedra lavrada) e a FOLHA dela, encostada no fundo
  // (encostada no fundo do vão, inclinada: deitada no peitoril ela sumia de quem olha da boca. O papel é pálido e frio: o amarelado de sempre,
  // na luz quente da tocha, virava um ponto laranja, que lia como brasa)
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.26, 0.19), lambert(null, 0xc9c2ae));
  leaf.position.set(NI.x0 + 0.13, NI.y0 + 0.125, (NI.z0 + NI.z1) / 2 + 0.02);
  leaf.rotation.set(0.04, 0.1, 0.3);
  leaf.userData.noCollide = true; // (uma folha de papel deitada no peitoril, dentro do vão do nicho)
  kit.group.add(leaf);
  let taken = (diaryStore.get().pages ?? []).includes('p19');
  leaf.visible = !taken;
  const interactables: Interactable[] = [
    {
      pos: leaf.position.clone(),
      r: 1.6,
      label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
      // (só lá embaixo: no túnel ou no píer parado no fundo, junto da boca; da entrada, 4 m acima, não)
      enabled: () => {
        if (taken) return false;
        const pp = ctx.player.pos;
        const f = ctx.feetY();
        return f < -3.9 && f > G.pier.baixo - 0.3 && (inTun(pp.x, pp.z) || (pp.x < 8.2 && Math.abs(pp.z - (TUN.z0 + TUN.z1) / 2) < 1.1));
      },
      use: () => {
        taken = true;
        leaf.visible = false;
        diary.addPage('p19');
        ctx.sfx('gem');
      },
    },
  ];

  // ══ A ESCADINHA DE SERVIÇO (de E à ilha, rente à parede sul, descendo para o leste) ══
  for (let k = 1; k <= 12; k++) {
    const xa = G.escada.x0 + G.escada.piso * (k - 1);
    const y = -G.escada.degrau * k;
    B.stone(G.escada.piso, y - POCO - 0.01, G.escada.z1 - G.escada.z0, M.dressed, xa + G.escada.piso / 2, (y + POCO - 0.01) / 2, (G.escada.z0 + G.escada.z1) / 2);
    boxes.push({ min: V3(xa, POCO, G.escada.z0), max: V3(xa + G.escada.piso, y, G.escada.z1) });
    treads.push([xa, xa + G.escada.piso, G.escada.z0, G.escada.z1, y]);
  }
  // o CORRIMÃO de ferro na parede sul, acompanhando a descida (a 0,9 m do nariz dos degraus), com os suportes chumbados na pedra; e o mesmo no
  // rebaixo, da ilha até o pé. Rentes à parede: o retângulo deles só tira 6 cm do degrau (§124)
  const handrail = (x0: number, y0: number, x1: number, y1: number) => {
    const a = V3(x0, y0, Z1 - 0.07);
    const b = V3(x1, y1, Z1 - 0.07);
    const d = b.clone().sub(a);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, d.length(), 6), M.iron);
    bar.position.copy(a).addScaledVector(d, 0.5);
    bar.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
    B.add(bar);
    const n = Math.max(2, Math.round(d.length() / 1.3));
    for (let i = 0; i <= n; i++) {
      const p = a.clone().addScaledVector(d, i / n);
      B.add(placed(new THREE.BoxGeometry(0.04, 0.04, 0.07), M.ironDark, p.x, p.y - 0.03, Z1 - 0.035));
      B.add(placed(new THREE.BoxGeometry(0.09, 0.12, 0.015), M.ironDark, p.x, p.y - 0.04, Z1 - 0.008)); // (a chapa)
    }
    kit.solid(new THREE.Box3(V3(Math.min(x0, x1), Math.min(y0, y1) - 0.1, Z1 - 0.1), V3(Math.max(x0, x1), Math.max(y0, y1) + 0.03, Z1)), { floor: Math.min(y0, y1) - 0.9 });
  };
  handrail(G.escada.x0 - 0.15, 0.9, G.E.x1 + 0.25, -G.escada.degrau * 12 + 0.9);
  // (sem retângulo por degrau: com o raio de 0,3 m do jogador, o degrau de 0,4 m acima, a 25 cm, barrava quem sobe. A escadinha fica entre o
  // muro de E e a parede sul, e o motor sobe sozinho cada degrau de 0,2)

  // ══ EMBAIXO (-2,4): A ILHA, O REBAIXO, O PÉ; E O PATAMAR DA PORTA (0) ══
  // (a ilha barra quem está no poço B; do lado do rebaixo, não: dali se sobe a ela pelos três degraus)
  block(ILHA.x0, ILHA.x1, ILHA.z0, ILHA.z1, POCO, G.ilha.y, false);
  rects.push([ILHA.x0, ILHA.z0, ILHA.x1, G.rebaixo.z0, G.ilha.y]);
  floor(ILHA.x0, ILHA.x1, ILHA.z0, ILHA.z1, G.ilha.y);
  for (const [xa, xb, y] of [[9.5, 9.7, -2.6], [9.7, 9.9, -2.8], [9.9, 12.0, G.rebaixo.y]] as const) {
    block(xa, xb, G.rebaixo.z0, G.rebaixo.z1, POCO, y, false, xb - xa < 0.3 ? M.dressed : M.wall);
    floor(xa, xb, G.rebaixo.z0, G.rebaixo.z1, y);
    treads.push([xa, xb, G.rebaixo.z0, G.rebaixo.z1, y]);
  }
  handrail(9.45, -2.4 + 0.9, 12.1, G.rebaixo.y + 0.9);
  // (um retângulo só, na altura do degrau de baixo: barra quem está no poço B e deixa subir quem está no rebaixo)
  rects.push([G.rebaixo.x0, G.rebaixo.z0, G.rebaixo.x1, G.rebaixo.z1, G.rebaixo.y]);
  block(G.pe.x0, G.pe.x1, G.pe.z0, G.pe.z1, POCO, G.pe.y);
  floor(G.pe.x0, G.pe.x1, G.pe.z0, G.pe.z1, G.pe.y);
  // O PATAMAR, com o BANCO e o VÃO DA PLACA (a subida pela régua, DESIGN.md §178): um banco de pedra lavrada na borda oeste do patamar (de 0 a
  // +0,45), entre os dois trilhos do elevador; o vão dele abre só para o oeste, para dentro do poço: o peitoril a -0,8, o degrau da placa atrás
  // (-0,3), a verga a +0,2. Com o elevador em cima, a coluna dele tampa o vão; embaixo, a placa fica acima do olho. Só a meia altura.
  const PT = G.patamar;
  const BA = G.banco;
  const VA = G.nicho;
  block(PT.x0, PT.x1, PT.z0, BA.z0, POCO, 0);
  block(PT.x0, PT.x1, BA.z1, PT.z1, POCO, 0);
  block(BA.x1, PT.x1, BA.z0, BA.z1, POCO, 0);
  floor(PT.x0, PT.x1, PT.z0, BA.z0, 0);
  floor(PT.x0, PT.x1, BA.z1, PT.z1, 0);
  floor(BA.x1, PT.x1, BA.z0, BA.z1, 0);
  // o banco: as três paredes em volta do vão, do fundo do poço até o alto dele, e a verga por cima do vão; o peitoril e o degrau da placa (o vão, de
  // 1 m de altura no peitoril, não é lugar de gente: o retângulo dele, na altura do banco, barra quem está no elevador parado ao lado). A COLISÃO é a
  // do verificador, caixa por caixa (sem malha); o DESENHO vem logo abaixo, em pedras (a arte, §178.1)
  const solid = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, rect: boolean) => {
    boxes.push({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  solid(BA.x0, BA.x1, BA.z0, VA.z0, POCO, BA.h, true);
  solid(BA.x0, BA.x1, VA.z1, BA.z1, POCO, BA.h, true);
  solid(VA.x1, BA.x1, VA.z0, VA.z1, POCO, BA.h, true);
  solid(VA.x0, VA.x1, VA.z0, VA.z1, VA.teto, BA.h, false);
  solid(VA.x0, VA.degrau, VA.z0, VA.z1, POCO, VA.y, false);
  solid(VA.degrau, VA.x1, VA.z0, VA.z1, POCO, VA.yPlaca, false);
  rects.push([VA.x0, VA.z0, VA.x1, VA.z1, BA.h]);
  const lampNiche = bancoArt(kit, B, M, G);
  // a mureta da boca do poço do elevador (e o lado norte): pedra até 0,7, desde o fundo
  block(G.mureta.x0, G.mureta.x1, G.mureta.z0, G.mureta.z1, POCO, G.mureta.h, true, M.dressed);
  block(G.mureta.x1, G.muroN.x1, G.muroN.z0, G.muroN.z1, POCO, G.muroN.h, true, M.dressed);
  // O PEITORIL (enigmista, a pedido do cenógrafo): do meio do píer (x 9,3 a 11), mirando o elevador, a mira batia na face da mureta a menos de
  // 3,2 m, sem «Longe demais»: o dado nascia encostado nela, do lado do píer, caía no píer e o píer descia 5 m com o jogador (o caminho da p19, por
  // um erro de pontaria que parecia erro de ideia). Agora a face da mureta do lado do píer, acima dele, é um peitoril: posicionar nela põe o dado
  // EM CIMA da mureta, onde ele não pesa nada e volta sozinho para a mão (1,8 s). Lê-se: «o dado chegou até a mureta, não passou». Só com o píer
  // em cima (com ele embaixo, a faixa sai do caminho). A mira é invisível e só serve ao posicionar (o giz risca a pedra de verdade, atrás dela).
  const lip = new THREE.Group();
  {
    const z0 = G.mureta.z0;
    const z1 = G.guarda.z0; // (ao sul disto, a grade alta do píer já barra)
    const n = Math.round((z1 - z0) / 0.3);
    for (let i = 0; i < n; i++) {
      const za = z0 + ((z1 - z0) * i) / n;
      const zb = z0 + ((z1 - z0) * (i + 1)) / n;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, G.mureta.h).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial());
      m.position.set(G.mureta.x0 - 0.005, G.mureta.h / 2, (za + zb) / 2);
      m.visible = false;
      m.userData.aimOnly = true;
      m.userData.noCollide = true; // (a mira do posicionar, colada na face da mureta, que já barra o jogador e o dado)
      m.userData.socket = { x: (G.mureta.x0 + G.mureta.x1) / 2, y: G.mureta.h, z: (za + zb) / 2, r: 1 };
      lip.add(m);
      kit.surfaces.push(m);
    }
  }
  kit.group.add(lip);
  // os fundos dos poços
  floor(G.E.x1, G.patamar.x0, Z0, G.pier.z1, POCO);
  floor(G.pe.x0, G.mureta.x1, G.pier.z1, G.pe.z0, POCO); // (a fresta entre o pé e a grade alta)
  floor(G.pocoB.x0, G.pocoB.x1, G.pocoB.z0, G.pocoB.z1, POCO);
  floor(G.elev.x0, G.elev.x1, G.elev.z0, G.elev.z1, G.elev.baixo - 2.4);

  // ══ AS PEÇAS QUE ANDAM ══
  // O que PESA é pedra aferida (lisa e clara, sem junta: a dos pesos da balança, makeScale); o que não pesa é estrutura (pedra escura, ferro). Cada
  // peça é um grupo que anda inteiro, montado com o alto em y 0 e juntado numa malha por material (`bakeGroup`).
  const PALE = paleMat(); // (o píer e a laje B, os dois GRANDES)
  const weightM = lambert(null, 0xaab4ac); // (as pedras do cesto e o PEQUENO do elevador: a mesma cor da balança)
  // o PÍER (a laje A, um GRANDE): uma coluna do fundo até o alto dela, como no verificador. Em cima, a laje de pedra aferida (0,9 m) com as
  // cantoneiras e duas cintas de ferro; embaixo, o fuste escuro que corre no poço. A orelha da corrente A fica na face norte, em x 8,2.
  const PIER_H = -POCO;
  const pierG = new THREE.Group();
  kit.group.add(pierG);
  {
    const W = G.pier.x1 - G.pier.x0;
    const D = G.pier.z1 - G.pier.z0;
    const cx = (G.pier.x0 + G.pier.x1) / 2;
    const cz = (G.pier.z0 + G.pier.z1) / 2;
    const SL = 0.9;
    const P = new Parts();
    P.add(stoneBox(W, SL, D, PALE, cx, -SL / 2, cz));
    P.add(stoneBox(W - 0.04, PIER_H - SL, D - 0.04, M.drum, cx, -SL - (PIER_H - SL) / 2, cz));
    // as cintas (perto das pontas, nas faces norte e sul) e as cantoneiras nas quinas de cima
    for (const xb of [G.pier.x0 + 0.55, G.pier.x1 - 0.55]) for (const sd of [-1, 1]) P.box(0.16, SL + 0.03, 0.025, M.iron, xb, -SL / 2, cz + sd * (D / 2 + 0.0125));
    for (const sd of [-1, 1]) P.box(W, 0.07, 0.025, M.ironDark, cx, -0.035, cz + sd * (D / 2 + 0.0125));
    P.box(0.025, 0.07, D, M.ironDark, G.pier.x1 + 0.0125, -0.035, cz);
    // as sapatas que correm no poço (no fuste, nas faces norte e sul)
    for (const xb of [G.pier.x0 + 1.4, G.pier.x1 - 1.4]) for (const sd of [-1, 1]) P.box(0.12, PIER_H - SL - 0.3, 0.02, M.ironDark, xb, -SL - (PIER_H - SL) / 2, cz + sd * (D / 2 - 0.01));
    // a orelha da corrente A (na face norte, por cima do poço: fica dentro da caixa e do retângulo da corrente)
    P.box(0.14, 0.2, 0.03, M.ironDark, A_X, -0.22, G.pier.z0 - 0.015);
    P.add(placed(new THREE.TorusGeometry(0.06, 0.018, 4, 8).rotateY(Math.PI / 2), M.iron, A_X, -0.17, A_Z1 + 0.02));
    P.bake(pierG, kit.surfaces);
    // o GASTO: o meio do píer (de E até a ponta) e a borda sul sem grade, de onde se pula para a ilha (a pedra clara fica polida onde se pisa)
    pierG.add(wearStrip([[G.E.x1 - 0.2, -2.75], [G.pier.x1 - 0.4, -2.75]], 1.1, 0.012));
    pierG.add(wearStrip([[G.pier.x0 + 0.2, G.pier.z1 - 0.35], [G.guarda.x0 - 0.2, G.pier.z1 - 0.3]], 0.6, 0.013));
  }
  const pierBox: Box = { min: V3(G.pier.x0, 0, G.pier.z0), max: V3(G.pier.x1, 0, G.pier.z1) };
  // a GRADE ALTA da borda sul do píer (anda com ele): barra o jogador e o dado. Lê-se de longe como «por aqui não»: barras de lança juntas, três
  // travessas, os mourões das pontas mais grossos; e acaba de vez em x 9,5, onde a borda fica aberta (por ali se desce à ilha).
  const guarda = new THREE.Group();
  kit.group.add(guarda);
  {
    const gz = (G.guarda.z0 + G.guarda.z1) / 2;
    const P = new Parts();
    const x0 = G.guarda.x0 + 0.06;
    const x1 = G.guarda.x1 - 0.06;
    const n = Math.round((x1 - x0) / 0.14);
    for (let i = 1; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      P.box(0.045, 2.04, 0.045, M.iron, x, 1.02, gz);
      P.add(placed(new THREE.ConeGeometry(0.045, 0.15, 4).rotateY(Math.PI / 4), M.iron, x, 2.11, gz)); // a lança
    }
    for (const y of [0.12, 1.05, 1.92]) P.box(x1 - x0, 0.07, 0.065, M.ironDark, (x0 + x1) / 2, y, gz);
    for (const x of [x0, x1]) {
      P.box(0.1, 2.12, 0.1, M.ironDark, x, 1.06, gz); // o mourão
      P.box(0.13, 0.08, 0.13, M.iron, x, 2.16, gz); // a capa
    }
    P.box(x1 - x0 + 0.1, 0.03, 0.12, M.ironDark, (x0 + x1) / 2, 0.015, gz); // a chapa do pé, chumbada no píer
    P.bake(guarda, kit.surfaces);
    // a mira não passa entre as barras (o posicionar bate no ferro), como na grade da sala 1
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(G.guarda.x1 - G.guarda.x0, G.guarda.h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    aim.position.set((G.guarda.x0 + G.guarda.x1) / 2, G.guarda.h / 2, gz);
    aim.visible = false;
    aim.userData.aimOnly = true;
    guarda.add(aim);
    kit.surfaces.push(aim);
  }
  const guardaBox: Box = { min: V3(G.guarda.x0, 0, G.guarda.z0), max: V3(G.guarda.x1, 0, G.guarda.z1) };
  // o CESTO A (dois PEQUENOS): um cesto de ferro vazado (os varões deixam ver as pedras de lado), as duas pedras aferidas no fundo, cada uma na
  // sapata de ferro, e quatro correntinhas até o olhal, onde a corrente A desce
  const cesto = new THREE.Group();
  kit.group.add(cesto);
  const CW = G.cesto.x1 - G.cesto.x0;
  const CD = G.cesto.z1 - G.cesto.z0;
  const CX = (G.cesto.x0 + G.cesto.x1) / 2;
  const CZ = (G.cesto.z0 + G.cesto.z1) / 2;
  {
    const P = new Parts();
    P.box(CW, 0.05, CD, M.ironDark, CX, -0.025, CZ);
    for (const sx of [-1, 1]) {
      const w = CW / 2 - 0.1;
      const x = CX + sx * (CW / 4 - 0.01);
      P.box(w, G.cesto.pedras - 0.005, CD - 0.18, weightM, x, (G.cesto.pedras - 0.005) / 2, CZ);
      P.box(w + 0.035, 0.035, CD - 0.145, M.iron, x, 0.0175, CZ); // a sapata
    }
    const B0 = G.cesto.borda;
    for (const [x, z] of [[G.cesto.x0 + 0.03, G.cesto.z0 + 0.03], [G.cesto.x1 - 0.03, G.cesto.z0 + 0.03], [G.cesto.x0 + 0.03, G.cesto.z1 - 0.03], [G.cesto.x1 - 0.03, G.cesto.z1 - 0.03]]) P.box(0.06, B0 + 0.03, 0.06, M.ironDark, x, (B0 + 0.03) / 2, z);
    for (const y of [0.03, B0 / 2 + 0.02, B0 - 0.025]) {
      P.box(CW, 0.045, 0.04, M.iron, CX, y, G.cesto.z0 + 0.025);
      P.box(CW, 0.045, 0.04, M.iron, CX, y, G.cesto.z1 - 0.025);
      P.box(0.04, 0.045, CD, M.iron, G.cesto.x0 + 0.025, y, CZ);
      P.box(0.04, 0.045, CD, M.iron, G.cesto.x1 - 0.025, y, CZ);
    }
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      P.box(0.025, B0, 0.025, M.ironDark, G.cesto.x0 + CW * t, B0 / 2, G.cesto.z0 + 0.025);
      P.box(0.025, B0, 0.025, M.ironDark, G.cesto.x0 + CW * t, B0 / 2, G.cesto.z1 - 0.025);
      P.box(0.025, B0, 0.025, M.ironDark, G.cesto.x0 + 0.025, B0 / 2, G.cesto.z0 + CD * t);
      P.box(0.025, B0, 0.025, M.ironDark, G.cesto.x1 - 0.025, B0 / 2, G.cesto.z0 + CD * t);
    }
    P.bake(cesto, kit.surfaces);
    // as quatro correntinhas, dos cantos ao olhal (finas: o dado e a mira passam entre elas, por cima do cesto)
    const apex = V3(CX, 1.2, A_ZC);
    const bail: THREE.BufferGeometry[] = [];
    for (const [x, z] of [[G.cesto.x0 + 0.04, G.cesto.z0 + 0.04], [G.cesto.x1 - 0.04, G.cesto.z0 + 0.04], [G.cesto.x0 + 0.04, G.cesto.z1 - 0.04], [G.cesto.x1 - 0.04, G.cesto.z1 - 0.04]]) bail.push(chainGeometry([V3(x, B0 + 0.02, z), apex.clone().add(V3(0, -0.06, 0))], 0.07, 0.012));
    const ring = new THREE.TorusGeometry(0.06, 0.016, 4, 8).toNonIndexed().translate(apex.x, apex.y, apex.z);
    ring.deleteAttribute('uv');
    bail.push(ring);
    const bm = new THREE.Mesh(mergeGeometries(bail)!, M.iron);
    bm.userData.noCollide = true; // (as correntinhas finas por cima do cesto: a mira e o dado passam por entre elas)
    cesto.add(bm);
  }
  const cestoBoxes: { b: Box; y0: number; y1: number }[] = [
    { b: { min: V3(G.cesto.x0, 0, G.cesto.z0), max: V3(G.cesto.x1, 0, G.cesto.z1) }, y0: -0.06, y1: G.cesto.pedras },
    ...[[G.cesto.x0, G.cesto.x1, G.cesto.z0, G.cesto.z0 + 0.08], [G.cesto.x0, G.cesto.x1, G.cesto.z1 - 0.08, G.cesto.z1], [G.cesto.x0, G.cesto.x0 + 0.08, G.cesto.z0, G.cesto.z1], [G.cesto.x1 - 0.08, G.cesto.x1, G.cesto.z0, G.cesto.z1]].map(([x0, x1, z0, z1]) => ({ b: { min: V3(x0, 0, z0), max: V3(x1, 0, z1) }, y0: 0, y1: G.cesto.borda })),
  ];
  // o ELEVADOR (um PEQUENO preso no piso): uma coluna de 2,4 m, que em cima fica rente ao patamar e embaixo rente ao pé. O piso é uma chapa de
  // ferro com o caixilho; por baixo, a armação escura com as diagonais (é ela que se vê do pé, quando ele está em cima). O PEQUENO fica no meio
  // do lado norte: da ponta do píer, à esquerda de onde a mira cai (fora do dado da mão) e longe dela.
  const ELEV_H = G.elev.cima - G.elev.baixo;
  const elev = new THREE.Group();
  kit.group.add(elev);
  // (os DOIS pequenos, lado a lado no lado norte do piso: com eles o elevador pesa o mesmo que a laje B, IGUAL, como o píer e o cesto)
  const SMALL = { x0: 13.0, x1: 13.3, z0: -3.62, z1: -3.32, h: 0.26 };
  const PEQ2 = { ...SMALL, x0: 13.55, x1: 13.85 };
  {
    const ex = (G.elev.x0 + G.elev.x1) / 2;
    const ez = (G.elev.z0 + G.elev.z1) / 2;
    const EW = G.elev.x1 - G.elev.x0;
    const ED = G.elev.z1 - G.elev.z0;
    const P = new Parts();
    // (a chapa do piso é lisa: a ferrugem da textura do ferro, debaixo do lampião, virava pontos vermelhos, que liam como brasa ou sangue)
    P.box(EW, 0.12, ED, new THREE.MeshLambertMaterial({ color: 0x4a5464 }), ex, -0.06, ez);
    for (const sd of [-1, 1]) {
      P.box(EW, 0.12, 0.06, M.ironDark, ex, -0.06, ez + sd * (ED / 2 - 0.03)); // o caixilho
      P.box(0.06, 0.12, ED, M.ironDark, ex + sd * (EW / 2 - 0.03), -0.06, ez);
    }
    for (let i = 1; i < 4; i++) P.box(0.04, 0.004, ED - 0.12, M.ironDark, G.elev.x0 + (EW * i) / 4, 0.0, ez); // (as juntas das chapas)
    // a armação (afastada 10 cm da parede do patamar, onde correm os trilhos)
    P.add(stoneBox(EW - 0.14, ELEV_H - 0.12, ED - 0.08, M.ironDark, ex - 0.05, -0.12 - (ELEV_H - 0.12) / 2, ez));
    const fz = G.elev.z1 - 0.035;
    for (const y of [-0.3, -ELEV_H + 0.15]) P.box(EW - 0.16, 0.12, 0.03, M.iron, ex - 0.05, y, fz);
    for (const sd of [-1, 1]) {
      const d = V3(sd * (EW - 0.4), -(ELEV_H - 0.6), 0);
      const bar = placed(new THREE.BoxGeometry(0.09, d.length(), 0.03), M.iron, ex - 0.05, -ELEV_H / 2, fz);
      bar.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
      P.add(bar);
    }
    // os dois PEQUENOS presos no piso: a pedra aferida (o desenho do PEQUENO da balança, maior), cada uma na sapata de ferro com as orelhas
    // aparafusadas; o alto chanfrado em degrau (a pedra lavrada de peso, não um cubo; uma cinta por cima fazia delas dois pacotes amarrados). As duas
    // iguais (é o que dizem: dois do mesmo), lado a lado, com o vão entre elas largo o bastante para se contar duas da ponta do píer (a arte, §178.1)
    for (const S of [SMALL, PEQ2]) {
      const sx = (S.x0 + S.x1) / 2;
      const sz = (S.z0 + S.z1) / 2;
      const sw = S.x1 - S.x0;
      const ch = 0.045; // (o chanfro do alto)
      P.box(sw, S.h - ch, sw, weightM, sx, (S.h - ch) / 2, sz);
      P.box(sw - 2 * ch, ch, sw - 2 * ch, weightM, sx, S.h - ch / 2, sz);
      for (const e of [-1, 1]) {
        P.box(ch / 2, ch * 0.6, sw - ch, weightM, sx + e * (sw / 2 - 0.75 * ch), S.h - ch * 0.7, sz); // (o degrau do chanfro, nos quatro lados)
        P.box(sw - ch, ch * 0.6, ch / 2, weightM, sx, S.h - ch * 0.7, sz + e * (sw / 2 - 0.75 * ch));
      }
      P.box(sw + 0.04, 0.04, sw + 0.04, M.iron, sx, 0.02, sz);
      for (const e of [-1, 1]) P.box(0.04, 0.09, 0.07, M.ironDark, sx + e * (sw / 2 + 0.018), 0.06, sz);
      for (const e of [-1, 1]) P.box(0.025, 0.025, 0.025, M.iron, sx + e * (sw / 2 + 0.03), 0.105, sz); // (o parafuso na orelha: preso no piso)
    }
    // a orelha da corrente B, no canto sudoeste (rente à mureta: dentro da caixa e do retângulo da corrente)
    P.box(0.07, 0.1, 0.07, M.ironDark, B_XE, 0.05, B_Z);
    P.add(placed(new THREE.TorusGeometry(0.05, 0.016, 4, 8), M.iron, B_XE, 0.12, B_Z));
    P.bake(elev, kit.surfaces);
  }
  const elevBox: Box = { min: V3(G.elev.x0, 0, G.elev.z0), max: V3(G.elev.x1, 0, G.elev.z1) };
  const smallBoxes: Box[] = [SMALL, PEQ2].map((S) => ({ min: V3(S.x0, 0, S.z0), max: V3(S.x1, 0, S.z1) }));
  // a LAJE B (um GRANDE), por cima do poço B: a mesma pedra aferida do píer, com as cintas nas faces de leste e oeste (que correm rentes aos
  // trilhos do poço) e a orelha da corrente B na face norte
  const LB_H = 0.75;
  const lajeG = new THREE.Group();
  kit.group.add(lajeG);
  {
    const W = G.lajeB.x1 - G.lajeB.x0;
    const D = G.lajeB.z1 - G.lajeB.z0;
    const cx = (G.lajeB.x0 + G.lajeB.x1) / 2;
    const cz = (G.lajeB.z0 + G.lajeB.z1) / 2;
    const P = new Parts();
    P.add(stoneBox(W, LB_H, D, PALE, cx, -LB_H / 2, cz));
    for (const zb of [G.lajeB.z0 + 0.45, G.lajeB.z1 - 0.45]) for (const sd of [-1, 1]) P.box(0.02, LB_H + 0.03, 0.16, M.iron, cx + sd * (W / 2 + 0.01), -LB_H / 2, zb);
    for (const sd of [-1, 1]) P.box(W, 0.07, 0.025, M.ironDark, cx, -0.035, cz + sd * (D / 2 + 0.0125));
    // a orelha da corrente B, na face norte (dentro da caixa e do retângulo da corrente)
    P.box(0.14, 0.2, 0.03, M.ironDark, B_XL, -0.2, G.lajeB.z0 - 0.015);
    P.add(placed(new THREE.TorusGeometry(0.06, 0.018, 4, 8), M.iron, B_XL, -0.12, B_Z + 0.02));
    P.bake(lajeG, kit.surfaces);
    lajeG.add(wearStrip([[G.lajeB.x0 + 0.1, -0.1], [G.lajeB.x1 - 0.1, -0.1]], 1.2, 0.012));
  }
  const lajeBox: Box = { min: V3(G.lajeB.x0, 0, G.lajeB.z0), max: V3(G.lajeB.x1, 0, G.lajeB.z1) };
  // os TRILHOS onde as peças correm: na parede do patamar, dentro do poço do elevador; nas duas paredes do poço B (a laje B passa entre eles)
  const rail = (x: number, z: number, y0: number, y1: number, dir: number) => {
    // (perfil em T: a alma chumbada e a mesa para dentro do poço; dir = para onde o trilho olha, em x)
    B.add(placed(new THREE.BoxGeometry(0.02, y1 - y0, 0.14), M.ironDark, x + dir * 0.01, (y0 + y1) / 2, z));
    B.add(placed(new THREE.BoxGeometry(0.02, y1 - y0, 0.06), M.iron, x + dir * 0.03, (y0 + y1) / 2, z));
    for (let y = y0 + 0.5; y < y1 - 0.2; y += 1.1) B.add(placed(new THREE.BoxGeometry(0.02, 0.07, 0.24), M.ironDark, x + dir * 0.01, y, z));
    const xa = Math.min(x, x + dir * 0.04);
    boxes.push({ min: V3(xa, y0, z - 0.12), max: V3(xa + 0.04, y1, z + 0.12) });
  };
  for (const z of [-3.65, -1.85]) rail(G.patamar.x0, z, G.elev.baixo - ELEV_H, -0.03, -1);
  for (const z of [-0.95, 0.6]) {
    rail(G.pocoB.x0, z, POCO, G.lajeB.cima - 0.06, 1);
    rail(G.pocoB.x1, z, POCO, G.lajeB.cima - 0.06, -1);
  }

  // ══ AS DUAS RODAS ══
  const onTop = (r: R4, y: number, tol = 0.2) => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const p = ctx.die.pos;
    return p.x > r.x0 - 0.05 && p.x < r.x1 + 0.05 && p.z > r.z0 - 0.05 && p.z < r.z1 + 0.05 && Math.abs(p.y - R - y) < tol;
  };
  let pierY = 0;
  let cestoY = 0;
  let elevY = 0;
  let lajeBY = 0;
  // corrente A: o píer (2) × o cesto (2) → IGUAL. k = 1: o píer embaixo (o começo)
  const rodaA = makeRoda(ctx, {
    a: { mass: 2, top: G.pier.cima, on: () => onTop(G.pier, pierY) },
    b: { mass: 2, top: G.cesto.cima, on: () => onTop(G.cesto, cestoY + G.cesto.pedras) },
    travel: G.pier.cima - G.pier.baixo,
    k0: 1,
  });
  // corrente B: o elevador (dois PEQUENOS: 2) × a laje B (2), na mesma roda: IGUAL. k = 0: o elevador em cima, a laje B no fundo (o começo); o
  // dado no elevador o leva para baixo, na laje B o leva para cima, e recolhido (mesmo com ele andando) ele fica onde está. Anda a 0,6 m/s
  const rodaB = makeRoda(ctx, {
    a: { mass: 2, top: G.elev.cima, on: () => onTop(G.elev, elevY, 0.3) },
    b: { mass: 2, top: G.lajeB.cima, on: () => onTop(LAJE_B, lajeBY) },
    travel: G.elev.cima - G.elev.baixo,
    k0: 0,
    speed: 0.6, // (mais lenta que a A: o elevador é pesado, e quem quer parar no vão tem ~1,2 s com ele passando; o verificador mede a faixa)
  });
  const place = () => {
    pierY = rodaA.ya;
    cestoY = rodaA.yb;
    elevY = rodaB.ya;
    lajeBY = rodaB.yb;
    pierG.position.y = pierY;
    pierBox.min.y = pierY - PIER_H;
    pierBox.max.y = pierY;
    guarda.position.y = pierY;
    guardaBox.min.y = pierY;
    guardaBox.max.y = pierY + G.guarda.h;
    cesto.position.y = cestoY;
    for (const c of cestoBoxes) {
      c.b.min.y = cestoY + c.y0;
      c.b.max.y = cestoY + c.y1;
    }
    elev.position.y = elevY;
    elevBox.min.y = elevY - ELEV_H;
    elevBox.max.y = elevY;
    for (const b of smallBoxes) {
      b.min.y = elevY;
      b.max.y = elevY + SMALL.h;
    }
    lajeG.position.y = lajeBY;
    lajeBox.min.y = lajeBY - LB_H;
    lajeBox.max.y = lajeBY;
    lip.position.y = pierY > -0.05 ? 0 : -50; // (o peitoril da mureta só existe com o píer em cima)
  };
  place();

  // ══ AS VIGAS, AS RODAS E AS CORRENTES ══
  // Verga, não arco: quatro vigas retas de pedra lavrada de parede a parede (norte–sul), nas mísulas; as duas do meio carregam as rodas. Tudo
  // acima de 2,6 m fica fora do alcance do dado (o pico dele é 2,41 m acima dos pés) e acima da cabeça de quem está no píer ou no elevador.
  const YB = 3.45; // o fundo das vigas
  for (const [x, cracks] of [[3.6, [0.38]], [A_X, []], [B_C.x, []], [17.5, [0.62]]] as [number, number[]][]) {
    boxes.push(stoneBeam(kit, B, M, [x, Z0], [x, Z1], YB, { h: RH - YB, w: 0.5, cracks }));
    corbel(B, M, x, YB, Z0, 0, 1, 0.8);
    corbel(B, M, x, YB, Z1, 0, -1, 0.8);
  }
  // a RODA A (o píer de um lado, o cesto do outro): grande, pendurada no garfo da viga bem na frente da entrada, de frente para quem chega; a
  // catraca do lado de lá; o IGUAL numa cartela de pedra presa no garfo, na frente do cubo (parada: a roda gira atrás dela)
  const cA = V3(A_X, A_C.y, A_C.z);
  const wheelA = rodaWheel(kit, M, { c: cA, r: A_R - 0.04, axis: 'x', aSide: V3(A_X, 0, A_Z1), ratchet: 0.21 });
  for (const dx of [-0.17, 0.29]) {
    B.add(placed(new THREE.BoxGeometry(0.04, YB - A_C.y + 0.12, 0.16), M.ironDark, A_X + dx, (YB + A_C.y - 0.12) / 2, A_C.z)); // o garfo
    B.add(placed(new THREE.BoxGeometry(0.08, 0.22, 0.26), M.ironDark, A_X + dx, A_C.y, A_C.z)); // o mancal
    B.add(placed(new THREE.BoxGeometry(0.06, 0.04, 0.4), M.iron, A_X + dx, YB - 0.02, A_C.z)); // a sapata na viga
  }
  B.add(placed(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 6).rotateZ(Math.PI / 2), M.iron, A_X + 0.06, A_C.y, A_C.z)); // o eixo
  B.stone(0.06, 0.6, 0.64, M.dressed, A_X - 0.22, A_C.y, A_C.z); // a cartela
  B.stone(0.1, 0.05, 0.7, M.dressed, A_X - 0.22, A_C.y + 0.325, A_C.z); // a capa
  const igual = kit.inscribe({ words: ['igual'], x: A_X - 0.255, y: A_C.y, z: A_C.z, nx: -1, nz: 0, size: 0.3, age: 0.2, seed: 81, frame: true });
  boxes.push({ min: V3(A_X - 0.26, A_C.y - 0.32, A_C.z - 0.36), max: V3(A_X - 0.13, A_C.y + 0.36, A_C.z + 0.36) });
  // (a caixa da roda A, em três pedaços que seguem o aro; e o retângulo, que só alcança quem está na borda norte do píer em cima)
  const rA = A_R - 0.04;
  boxes.push(
    { min: V3(A_X - 0.13, A_C.y - rA - 0.06, A_C.z - 0.65), max: V3(A_X + 0.34, YB, A_C.z + 0.65) },
    { min: V3(A_X - 0.13, A_C.y - 1.15, A_C.z - rA - 0.08), max: V3(A_X + 0.34, A_C.y + 0.85, A_C.z - 0.65) },
    { min: V3(A_X - 0.13, A_C.y - 1.15, A_C.z + 0.65), max: V3(A_X + 0.34, A_C.y + 0.85, A_C.z + rA + 0.08) },
  );
  rects.push([A_X - 0.13, A_C.z + 0.65, A_X + 0.34, A_C.z + rA + 0.08, YB, 0.5]);
  // a RODA B (a laje B de um lado, o elevador do outro): na viga do meio, por cima da quina da mureta; a catraca do lado do pé
  const cB = V3(B_C.x, B_C.y, B_Z);
  const wheelB = rodaWheel(kit, M, { c: cB, r: B_R - 0.04, axis: 'z', aSide: V3(B_XE, 0, B_Z), ratchet: 0.15 });
  // o IGUAL da roda B (a subida pela régua, §178: o elevador e a laje B pesam o mesmo): a mesma cartela da roda A, presa no garfo por duas
  // braçadeiras, talhada nas DUAS faces (a arte, §178.1): a roda B se vê dos dois lados, e a face sul (a do pé, da ilha e da laje B) ficava de costas
  // para quem está na ponta do píer e dentro do elevador, de onde se vê o elevador ficar. Acende quando a catraca segura. O pé dela a 2,66 m: fora
  // do alcance do dado (o pico, 2,41 acima dos pés, no patamar e no píer em cima)
  const CB = { w: 0.56, h: 0.46, t: 0.05, dz: 0.33 };
  const igualBs = [1, -1].map((sd, k) => {
    B.stone(CB.w, CB.h, CB.t, M.dressed, B_C.x, B_C.y, B_Z + sd * CB.dz);
    B.stone(CB.w + 0.06, 0.04, CB.t + 0.03, M.dressed, B_C.x, B_C.y + CB.h / 2 + 0.02, B_Z + sd * CB.dz); // a capa
    // as braçadeiras de ferro, da cartela ao garfo
    const zg = sd > 0 ? 0.26 : -0.12; // (a face de fora da chapa do garfo desse lado)
    const zc = B_Z + sd * (CB.dz - CB.t / 2);
    for (const ex of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.035, 0.05, Math.abs(zc - (B_Z + zg)) + 0.01), M.ironDark, B_C.x + ex * 0.05, B_C.y + 0.15, (zc + B_Z + zg) / 2));
    const zf = B_Z + sd * (CB.dz + CB.t / 2 + 0.005);
    boxes.push({ min: V3(B_C.x - CB.w / 2, B_C.y - CB.h / 2, Math.min(zf, B_Z + sd * 0.1)), max: V3(B_C.x + CB.w / 2, B_C.y + CB.h / 2 + 0.04, Math.max(zf, B_Z + sd * 0.1)) });
    return kit.inscribe({ words: ['igual'], x: B_C.x, y: B_C.y - 0.01, z: zf, nx: 0, nz: sd, size: 0.25, age: 0.2, seed: 82 + k, frame: true });
  });
  for (const dz of [-0.14, 0.24]) {
    B.add(placed(new THREE.BoxGeometry(0.16, YB - B_C.y + 0.1, 0.04), M.ironDark, B_C.x, (YB + B_C.y - 0.1) / 2, B_Z + dz));
    B.add(placed(new THREE.BoxGeometry(0.2, 0.18, 0.07), M.ironDark, B_C.x, B_C.y, B_Z + dz));
  }
  B.add(placed(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 6).rotateX(Math.PI / 2), M.iron, B_C.x, B_C.y, B_Z + 0.05));
  boxes.push({ min: V3(B_C.x - B_R - 0.06, B_C.y - B_R - 0.06, B_Z - 0.18), max: V3(B_C.x + B_R + 0.06, YB, B_Z + 0.3) });
  // AS CORRENTES (correm: os elos andam por cima das rodas de uma peça para a outra). A: da orelha do píer, por cima da roda A, ao olhal do cesto.
  // B: da orelha da laje B, por cima da roda B, à orelha do elevador.
  const chainA = rodaChain(kit, M, () => [V3(A_X, pierY - 0.17, A_Z1), ...arcOver(cA, A_R, V3(0, 0, 1), 18), V3(A_X, cestoY + 1.2, A_ZC)]);
  const chainB = rodaChain(kit, M, () => [V3(B_XL, lajeBY - 0.12, B_Z), ...arcOver(cB, B_R, V3(-1, 0, 0), 10), V3(B_XE, elevY + 0.12, B_Z)]);
  // (as partes de cada corrente que descem até as peças mudam de altura com elas: as caixas do dado e os retângulos do jogador andam junto)
  const cbox = (x: number, z: number): Box => ({ min: V3(x - 0.05, 0, z - 0.05), max: V3(x + 0.05, 0, z + 0.05) });
  const chBoxes = { pier: cbox(A_X, A_Z1), cesto: cbox(A_X, A_ZC), laje: cbox(B_XL, B_Z), elev: cbox(B_XE, B_Z) };
  const chains = () => {
    chainA.update();
    chainB.update();
    wheelA.spin(rodaA.turn);
    wheelB.spin(rodaB.turn);
    chBoxes.pier.min.y = pierY - 0.25;
    chBoxes.pier.max.y = A_C.y;
    chBoxes.cesto.min.y = cestoY + 1.15;
    chBoxes.cesto.max.y = A_C.y;
    chBoxes.laje.min.y = lajeBY - 0.25;
    chBoxes.laje.max.y = B_C.y;
    chBoxes.elev.min.y = elevY;
    chBoxes.elev.max.y = B_C.y;
  };
  chains();
  // O LAMPIÃO sobre o elevador: da ponta do píer, a plataforma (a metade de lá, onde a mira cai) fica no claro; da entrada, é o ponto de luz que
  // chama o olho para o elevador. Pendurado numa corrente curta, de um gancho no teto; fora do alcance do dado e acima de quem sobe no elevador.
  const LAMP = V3(13.75, 3.42, -2.95);
  // (a cor: um quente PÁLIDO, a mesma da lamparina do vão. O laranja forte de antes, 0xffa048 a 30, saturava o teto em volta do gancho e a paleta
  // o virava numa mancha vermelha que lia como sangue. A altura não mudou; a força desceu um pouco (30 → 28) na conta da cor mais clara, para o
  // elevador e os dois pequenos ficarem com o mesmo claro de antes)
  const LAMP_C = 0xffc890;
  const LAMP_I = 28;
  const lampFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  let lampGlow: THREE.Sprite;
  let lampE: ReturnType<Kit['light']>;
  {
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => {
      const gg = (g.index ? g.toNonIndexed() : g).translate(x, y, z);
      gg.deleteAttribute('uv');
      parts.push(gg);
    };
    put(chainGeometry([V3(0, RH - LAMP.y, 0), V3(0, 0.02, 0)], 0.08, 0.013), LAMP.x, LAMP.y, LAMP.z);
    put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), LAMP.x, LAMP.y - 0.02, LAMP.z);
    put(new THREE.ConeGeometry(0.13, 0.08, 4).rotateY(Math.PI / 4), LAMP.x, LAMP.y - 0.08, LAMP.z);
    put(new THREE.BoxGeometry(0.2, 0.02, 0.2), LAMP.x, LAMP.y - 0.12, LAMP.z);
    for (const [dx, dz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) put(new THREE.BoxGeometry(0.02, 0.2, 0.02), LAMP.x + dx, LAMP.y - 0.23, LAMP.z + dz);
    put(new THREE.BoxGeometry(0.2, 0.03, 0.2), LAMP.x, LAMP.y - 0.34, LAMP.z);
    put(new THREE.BoxGeometry(0.24, 0.05, 0.24), LAMP.x, RH - 0.025, LAMP.z); // (a chapa do gancho, no teto)
    const cage = new THREE.Mesh(mergeGeometries(parts)!, new THREE.MeshBasicMaterial({ color: 0x16181c })); // (a silhueta escura em volta do fogo)
    cage.userData.noShadow = true;
    kit.group.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.17), new THREE.MeshBasicMaterial({ color: LAMP_C, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
    glass.position.set(LAMP.x, LAMP.y - 0.23, LAMP.z);
    glass.userData.noShadow = true;
    glass.userData.noCollide = true; // (o vidro fosco dentro da gaiola)
    kit.group.add(glass);
    lampFlame.scale.set(0.13, 0.11, 1);
    lampFlame.position.set(LAMP.x, LAMP.y - 0.25, LAMP.z);
    kit.group.add(lampFlame);
    lampGlow = kit.flameGlow(LAMP.x, LAMP.y - 0.24, LAMP.z, 0.85, LAMP_C);
    lampE = kit.light(LAMP.x, LAMP.y - 0.3, LAMP.z, LAMP_C, LAMP_I);
    lampE.range = 9;
    lampE.shadow = true;
    boxes.push({ min: V3(LAMP.x - 0.12, LAMP.y - 0.36, LAMP.z - 0.12), max: V3(LAMP.x + 0.12, RH, LAMP.z + 0.12) });
  }

  // ══ A PLACA E A FRASE DA PORTA (a da sala 1) ══
  // (a placa no degrau do vão do banco, a meia altura do poço do elevador; a frase continua na parede da porta)
  const plate = makePlate(kit, ctx, { autoAim: false, x: (G.placa.x0 + G.placa.x1) / 2, z: (G.placa.z0 + G.placa.z1) / 2, y: G.nicho.yPlaca, half: (G.placa.x1 - G.placa.x0) / 2 });
  // (a MIRA da placa: uma lâmina invisível 9 cm acima do degrau, por cima da moldura, virada para cima, que leva o dado ao meio da placa, como o
  // soquete de um braseiro: olhando de cima para o vão, de longe, a mira raspava a moldura da frente e o dado parava em cima dela, fora da placa.
  // De baixo ela não existe (só a face de cima conta): não abre caminho nenhum; o verificador mede o alcance com ela)
  {
    const px = (G.placa.x0 + G.placa.x1) / 2;
    const pz = (G.placa.z0 + G.placa.z1) / 2;
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(G.placa.x1 - G.placa.x0 + 0.16, G.placa.z1 - G.placa.z0 + 0.16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
    aim.position.set(px, G.nicho.yPlaca + 0.09, pz);
    aim.visible = false;
    aim.userData.aimOnly = true;
    aim.userData.noCollide = true; // (a mira do posicionar, rente à placa, dentro do vão)
    aim.userData.socket = { x: px, y: G.nicho.yPlaca, z: pz, r: 1 };
    kit.group.add(aim);
    kit.surfaces.push(aim);
  }
  const words = ['placa', 'abrir', 'porta', 'conf'];
  const SZ = 0.28;
  const phrase = words.map((w, i) => {
    const ins = kit.inscribe({ words: [w], x: X1 - 0.012, y: 3.3, z: G.porta.z + (i - 1.5) * SZ * 1.65, nx: -1, nz: 0, size: SZ, age: 0.25, seed: 90 + i });
    return makeBurnLine(kit, ins, { size: SZ });
  });

  // ══ A LUZ ══
  // Tochas nas paredes, nunca de frente uma para a outra, a 1,6 m ou mais de qualquer escrita: duas no oeste da entrada e uma no sul, por cima da
  // escadinha (a parede do lado da ilha não fica num breu); na parede norte, uma no
  // canto da entrada (dá de lado na cartela do IGUAL e no cesto), uma baixa por cima do poço A e uma no patamar; uma na parede da porta (a 3,8 m da
  // frase); três na parede sul: duas embaixo (a ilha e o poço B; o pé) e uma alta, de frente para a roda B e o elevador; e UMA no fundo do poço A, junto da boca do túnel: ela acende o píer lá embaixo
  // e se reflete na poça (é o brilho que puxa o olho de quem olha da borda). Mais o lampião sobre o elevador.
  for (const [x, y, z, nx, nz] of [
    [X0 + 0.05, 2.3, -1.2, 1, 0],
    [X0 + 0.05, 2.3, -6.8, 1, 0],
    [5.6, 2.3, Z1 - 0.05, 0, -1],
    [5.4, 2.45, Z0 + 0.05, 0, 1],
    [10.6, 1.5, Z0 + 0.05, 0, 1],
    [16.0, 2.3, Z0 + 0.05, 0, 1],
    [X1 - 0.05, 2.1, -7.8, -1, 0],
    [9.7, -0.6, Z1 - 0.05, 0, -1],
    [13.0, 1.5, Z1 - 0.05, 0, -1],
    [16.5, -0.4, Z1 - 0.05, 0, -1],
    [G.E.x1 + 0.05, -3.4, -4.6, 1, 0],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }
  kit.light(7.6, -3.6, -2.5, 0xff9a50, 4).range = 3.5; // (o claro da tocha no pé da parede: a boca do túnel e o nicho; com o píer em cima, fica dentro dele)

  // ══ A ÁGUA (sempre com causa) E O DESGASTE ══
  // o fundo do poço A: a água escorre pela parede da entrada e junta numa poça rasa ao pé dela, embaixo da tocha (o reflexo)
  seep(kit, G.E.x1, -1.4, -5.15, 1, 0, 4.2, 0.7);
  wetPatch(kit, 7.55, POCO, -5.15, 0.75, 1.05, 5);
  shallowPool(kit, 7.8, POCO, -5.05, 0.42, 0.66, 3, 0.15);
  // a junta do teto no canto nordeste do poço A escorre (e pinga no fundo)
  seep(kit, 13.6, RH, Z0, 0, 1, 3.6, 0.7);
  // o pé: a junta do teto pinga no chão (a poça e o encharcado), longe da tocha; a linha da umidade no pé das paredes
  seep(kit, 18.7, RH, Z1, 0, -1, 3.0, 0.6);
  wetPatch(kit, 18.7, G.pe.y, 1.45, 0.95, 0.6, 7);
  shallowPool(kit, 18.8, G.pe.y, 1.3, 0.36, 0.5, 8, 0.4);
  tideLine(kit, G.pe.x0, Z1, 15.3, Z1, G.pe.y, 0, -1, 0.7);
  tideLine(kit, 17.7, Z1, X1, Z1, G.pe.y, 0, -1, 0.9);
  tideLine(kit, G.patamar.x0, G.pe.z0, X1, G.pe.z0, G.pe.y, 0, 1, 0.6);
  tideLine(kit, G.E.x1, Z0, G.patamar.x0, Z0, POCO, 0, 1, 1.0);
  // os degraus gastos (túnel, escadinha, rebaixo): um desenho só
  kit.group.add(wearTreads(treads));
  // a ilha, embaixo da borda sem grade: o chão batido onde se cai (de quem pulou do píer)
  kit.group.add(wearStrip([[7.4, -1.25], [9.2, -1.1]], 0.9, G.ilha.y + 0.015));
  kit.group.add(wearStrip([[7.1, 1.45], [8.3, 0.4], [9.6, -0.15]], 1.0, G.ilha.y + 0.016));

  // ══ A ENTRADA: um contrapeso de reserva no canto (o monólito escuro, sem marca, preso à parede por uma corrente: não é peso de puzzle) ══
  {
    const cw = counterweight(M, 0.9, 1.2, 0.9);
    cw.position.set(-3.05, 0, -8.1);
    cw.rotation.y = 0.18;
    B.addGroup(cw);
    ringBolt(B, M, -2.15, 1.75, Z0, 0, 1);
    B.add(new THREE.Mesh(chainGeometry([V3(-2.15, 1.72, Z0 + 0.07), V3(-2.45, 1.45, -8.65), V3(-2.8, 1.36, -8.35), V3(-3.03, 1.32, -8.12)], 0.11, 0.022), M.iron));
    kit.solid(new THREE.Box3(V3(-3.62, 0, Z0), V3(-2.05, 1.9, -7.52)));
    kit.contact(-3.05, -8.1, 1.6, 1.6);
  }
  // (22/12, docs/props_salas.md) o lugar de trabalho: o moinho parado, os sacos, o varal; longe da borda e das peças
  propsContrapeso(kit, (w, h, d, x, y, z) => B.stone(w, h, d, M.dressed, x, y, z));
  B.flush(kit);
  kit.bake(); // (junta as sombras de contato, a fuligem e o gasto; faltava nesta sala, que ficava também sem a fumaça das tochas)

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let falling = false;
  let hatchK = 0;
  let opened = false;
  const lit = (p: { fire?: number }, on: boolean, dt: number) => (p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6));

  // o chão de cada ponto, com as peças onde estão agora (a mesma ordem do `cellOf` do verificador); `feet` escolhe o piso no túnel e no cesto
  const floorAt = (x: number, z: number, feet: number, forDie = false): { h: number; k: string } => {
    if (x < X0 || x > X1 || z < Z0 || z > Z1) return { h: 0, k: 'fora' };
    if (inTun(x, z) && feet < -0.35) return { h: tunStep(x), k: 'tunel' };
    if (inR(G.mureta, x, z) || inR(G.muroN, x, z)) return { h: G.mureta.h, k: 'mureta' };
    if (inR(G.guarda, x, z)) return forDie ? { h: pierY, k: 'pier' } : { h: pierY + G.guarda.h, k: 'guarda' };
    if (inR(G.cesto, x, z)) return feet >= cestoY - 0.25 ? { h: cestoY + G.cesto.pedras, k: 'cesto' } : { h: POCO, k: 'pocoA' };
    if (inR(G.pier, x, z)) return { h: pierY, k: 'pier' };
    if (inR(G.elev, x, z)) return { h: elevY + (forDie && (inR(SMALL, x, z) || inR(PEQ2, x, z)) ? SMALL.h : 0), k: 'elev' };
    if (inR(G.banco, x, z)) {
      // o vão da placa (para o dado, abaixo da verga: o peitoril; o degrau, só para quem já está à altura dele, senão a face dele o barra)
      if (forDie && inR(G.nicho, x, z) && feet - 0.3 < G.nicho.teto) return { h: x >= G.nicho.degrau && feet - 0.3 > G.nicho.yPlaca - 0.05 ? G.nicho.yPlaca : G.nicho.y, k: 'vao' };
      return { h: G.banco.h, k: 'banco' };
    }
    if (inR(G.patamar, x, z)) return { h: 0, k: 'patamar' };
    if (inR(G.pe, x, z)) return { h: G.pe.y, k: 'pe' };
    if (inR(G.rebaixo, x, z)) return { h: x < 9.7 ? -2.6 : x < 9.9 ? -2.8 : G.rebaixo.y, k: 'rebaixo' };
    if (inR(LAJE_B, x, z)) return { h: lajeBY, k: 'lajeB' };
    if (inR(G.pocoB, x, z)) return { h: POCO, k: 'pocoB' };
    if (inR(ILHA, x, z)) return { h: G.ilha.y, k: 'ilha' };
    if (inR(G.escada, x, z)) return { h: -Math.min(12, Math.ceil((x - G.escada.x0) / G.escada.piso - 1e-9)) * G.escada.degrau, k: 'escada' };
    if (x < G.E.x1) return { h: 0, k: 'E' };
    return { h: POCO, k: 'pocoA' };
  };
  const groundY = (x: number, z: number, feet = 0) => floorAt(x, z, feet).h;
  const dieY = () => (ctx.die.state === 'hand' ? 99 : ctx.die.pos.y - R);

  const update = (dt: number, t: number) => {
    const fl = 1 + 0.06 * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 12.1 + 1.3) + 0.025 * Math.sin(t * 21.7 + 2.1);
    lampE.intensity = LAMP_I * fl;
    lampFlame.material.map = kit.frame(t * 8 + 3);
    lampGlow.material.opacity = 0.26 * fl;
    lampNiche.update(t);
    rodaA.update(dt);
    rodaB.update(dt);
    place();
    chains();
    plate.update(dt);
    // a porta: a placa afundada a abre, e ela FICA aberta (recolhido o dado da placa, não fecha: quem a abriu do vão ainda tem de subir). A sala
    // conta como resolvida quando o jogador chega ao patamar com ela aberta (antes, as perguntas do dado o parariam no meio do poço)
    if (plate.down && !opened) {
      opened = true;
      ctx.sfx('door');
    }
    doorK += ((opened ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (opened && !solved && ctx.here() && inR(G.patamar, ctx.player.pos.x, ctx.player.pos.z) && ctx.feetY() > -0.1) solved = true;
    door.setOpen(doorK);
    phrase[0].set(plate.down || opened);
    phrase[1].set(doorK > 0.25);
    phrase[2].set(doorK > 0.95);
    phrase[3].set(doorK > 0.95);
    for (const l of phrase) l.update(dt, t);
    lit(igual.panels[0], rodaA.held, dt);
    for (const q of igualBs) lit(q.panels[0], rodaB.held, dt);
    // a grade da p19: abre quando o jogador vem subindo por baixo dela; de cima, é chão
    const p = ctx.player.pos;
    const feet = ctx.feetY();
    hatchK += ((inTun(p.x, p.z) && feet < -0.35 ? 1 : 0) - hatchK) * Math.min(1, dt * 5);
    hatch.rotation.x = hatchK * 1.75;
    // CAIR NO POÇO (abaixo de -3,3, a não ser em cima do píer ou no túnel; ou cair, de mais de 0,3 m, dentro do poço A, mesmo no píer embaixo; ou
    // no cesto): o escuro e a volta à entrada (o dado volta à mão, e as correntes respondem a isso). Descer JUNTO com o píer não é cair (a p19);
    // descer junto com a laje B é (ela vai a -4,8, dentro do poço).
    // (só com o jogador NESTA sala: as vizinhas também rodam o `update`, e quem descia a rampa da Casa das Máquinas caía no escuro daqui)
    if (!falling && ctx.here()) {
      const f = floorAt(p.x, p.z, feet);
      const air = feet > f.h + 0.15;
      const dead = f.k !== 'tunel' && f.k !== 'fora' && ((feet < G.morte && (air || f.k !== 'pier')) || (f.k === 'cesto' && !air));
      if (dead) {
        falling = true;
        ctx.blackout(2.5, () => {
          ctx.toEntrance();
          falling = false;
        });
      }
    }
  };

  const poeInicio = () => {
    solved = false;
    opened = false;
    doorK = 0;
    falling = false;
    hatchK = 0;
    door.setOpen(0);
    plate.reset();
    rodaA.reset();
    rodaB.reset();
    place();
    chains();
    for (const l of phrase) l.set(false);
    igual.panels[0].fire = 0;
    for (const q of igualBs) q.panels[0].fire = 0;
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c2contrapeso = () => ({
      pier: +pierY.toFixed(2),
      cesto: +cestoY.toFixed(2),
      elev: +elevY.toFixed(2),
      lajeB: +lajeBY.toFixed(2),
      kA: +rodaA.k.toFixed(3),
      kB: +rodaB.k.toFixed(3),
      moving: [rodaA.moving, rodaB.moving],
      igual: rodaA.held,
      igualB: rodaB.held,
      plate: plate.down,
      door: +doorK.toFixed(2),
      solved,
      opened,
      hatch: +hatchK.toFixed(2),
      falling,
      on: { pier: onTop(G.pier, pierY), cesto: onTop(G.cesto, cestoY + G.cesto.pedras), elev: onTop(G.elev, elevY, 0.3), lajeB: onTop(LAJE_B, lajeBY), placa: plate.holds() },
      die: { state: ctx.die.state, x: +ctx.die.pos.x.toFixed(2), y: +ctx.die.pos.y.toFixed(2), z: +ctx.die.pos.z.toFixed(2) },
      G,
    });

  return {
    chapter: 2,
    name: 'O Contrapeso',
    subtitle: T('Poços abertos no chão.', 'Open shafts in the floor.', 'Pozos abiertos en el suelo.'), // (§164)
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
    fog: { color: '#080b0b', near: 7, far: 30 },
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...plate.boxes, pierBox, guardaBox, ...cestoBoxes.map((c) => c.b), elevBox, ...smallBoxes, lajeBox, ...Object.values(chBoxes)],
    ambience: { size: 0.8, drips: [{ x: 13.6, y: POCO, z: -8.6 }, { x: 18.8, y: G.pe.y, z: 1.3 }], raros: RAROS_MOINHO },
    interactables,
    rects: () => [
      ...rects,
      ...kit.rects,
      ...entrance.rects(),
      ...door.rects(doorK > 0.9),
      [G.pier.x0, G.pier.z0, G.pier.x1, G.pier.z1, pierY],
      [G.guarda.x0, G.guarda.z0, G.guarda.x1, G.guarda.z1, pierY + G.guarda.h],
      [G.cesto.x0, G.cesto.z0, G.cesto.x1, G.cesto.z1, cestoY + G.cesto.borda],
      [G.elev.x0, G.elev.z0, G.elev.x1, G.elev.z1, elevY],
      [LAJE_B.x0, LAJE_B.z0, LAJE_B.x1, LAJE_B.z1, lajeBY],
      // (o PEQUENO preso no elevador: barra quem está no elevador, como uma pedra no chão; a altura passa da dele para o motor não subir nela)
      [SMALL.x0, SMALL.z0, SMALL.x1, SMALL.z1, elevY + 0.6, elevY + 0.5],
      [PEQ2.x0, PEQ2.z0, PEQ2.x1, PEQ2.z1, elevY + 0.6, elevY + 0.5],
      // (as correntes onde descem até as peças: só quem está na altura da peça ou acima encosta nelas)
      [A_X - 0.05, A_Z1 - 0.05, A_X + 0.05, A_Z1 + 0.05, A_C.y, pierY + 0.5],
      [B_XL - 0.05, B_Z - 0.05, B_XL + 0.05, B_Z + 0.05, B_C.y, lajeBY + 0.5],
      [B_XE - 0.05, B_Z - 0.05, B_XE + 0.05, B_Z + 0.05, B_C.y, elevY + 0.5],
    ],
    clampDie(p, vel, e, r) {
      if (p.y > RH - r) {
        p.y = RH - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + r) {
        p.x = X0 + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - r) {
        p.x = X1 - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + r) {
        p.z = Z0 + r;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // (o dado também escolhe o piso: dentro do cesto ou por baixo dele, no túnel ou em cima da grade)
    dieFloor: (x, z) => {
      const y = dieY();
      return floorAt(x, z, inR(G.cesto, x, z) ? y + 0.1 : y + 0.3, true).h;
    },
    holdsDie: () =>
      plate.holds() || onTop(G.pier, pierY) || onTop(G.cesto, cestoY + G.cesto.pedras) || onTop(G.elev, elevY, 0.3) || onTop(LAJE_B, lajeBY),
    exitReached: () => ctx.player.pos.x > X1 + 1.2 && Math.abs(ctx.player.pos.z - G.porta.z) < 1.5,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset: poeInicio,
    // (L3, DESIGN.md §159) a sala é de espaço e não tem julgamento (a placa só ABRE; de todo estado se chega à porta: o verificador): não há o que a
    // Casa recusar. O recomeçar é o «Reiniciar a sala» da pausa: o píer embaixo, o elevador em cima, a laje B no fundo, a placa em cima, a porta
    // fechada, o dado na mão (a folha p19 achada fica)
    recomecar() {
      poeInicio();
    },
    estado: () => ({ kA: +rodaA.k.toFixed(2), kB: +rodaB.k.toFixed(2), placa: plate.down, porta: opened, resolvida: solved }),
    skip() {
      // resolvida: o píer em cima (IGUAL), o elevador em cima, a laje B no fundo e a porta aberta (o vão, tampado pela coluna do elevador)
      solved = true;
      opened = true;
      doorK = 1;
      door.setOpen(1);
      rodaA.set(0);
      rodaB.set(0);
      place();
      chains();
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// ── as peças de desenho da sala ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
// as partes de uma peça que anda, juntadas numa malha por material dentro do grupo dela (um desenho por material)
class Parts {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Mesh) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const list = this.by.get(m.material as THREE.Material) ?? [];
    list.push(g);
    this.by.set(m.material as THREE.Material, list);
    m.geometry.dispose();
  }
  box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    this.add(placed(new THREE.BoxGeometry(w, h, d), mat, x, y, z));
  }
  // `noCollide` (o motivo vai no comentário de quem chama): as peças miúdas que ficam dentro da caixa e do retângulo de outra coisa
  bake(parent: THREE.Object3D, surfaces: THREE.Object3D[] | null, noCollide = false) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((g) => g.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      if (noCollide) m.userData.noCollide = true;
      parent.add(m);
      surfaces?.push(m);
    });
    this.by.clear();
  }
}
// A PEDRA AFERIDA grande (o píer e a laje B): a mesma pedra lisa e clara dos pesos da balança (0xaab4ac), sem junta nenhuma (uma junta faria de
// um GRANDE dois), só com o grão miúdo e uns poros, para não virar plástico no pixel. 128 px por ladrilho de 2,4 m, como a cantaria.
let paleM: THREE.MeshLambertMaterial | null = null;
function paleMat() {
  if (paleM) return paleM;
  let seed = 4111;
  const r = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const v = r();
      g.fillStyle = v < 0.015 ? '#7a847c' : v < 0.2 ? '#a0aaa2' : v < 0.85 ? '#aab4ac' : v < 0.985 ? '#b4beb6' : '#c2ccc4';
      g.fillRect(x, y, 1, 1);
    }
  const t = new THREE.CanvasTexture(settle(c)); // (§225: os mesmos pixels num canvas sem a lista do que se desenhou)
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapNearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return (paleM = new THREE.MeshLambertMaterial({ map: t }));
}
// O GASTO (a pedra polida onde se pisa), para as peças que andam: o mesmo do `kit.wear`, mas como malha solta (vai dentro do grupo da peça)
let wearM: THREE.MeshBasicMaterial | null = null;
function wearMat() {
  return (wearM ??= new THREE.MeshBasicMaterial({ map: wearTexture(), color: 0x3a3228, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
}
function wearStrip(points: [number, number][], width: number, y: number) {
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const g = new THREE.PlaneGeometry(width, len + 0.3);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.atan2(bx - ax, -(bz - az)), 'XYZ')));
    g.translate((ax + bx) / 2, y, (az + bz) / 2);
    geos.push(g);
  }
  const m = new THREE.Mesh(mergeGeometries(geos)!, wearMat());
  m.renderOrder = 1;
  return m;
}
// O BANCO E O VÃO DA PLACA, desenhados (a arte, DESIGN.md §178.1; a colisão é a das caixas do verificador, posta à parte). Lê-se do poço como uma
// JANELA de pedra lavrada aberta na cantaria do poço: o peitoril de uma pedra só, mais largo que o vão, as ombreiras, a verga; e, do patamar, como
// um BANCO: o assento de laje por cima, com a beirada saindo um dedo para fora (a sombra embaixo). Dentro do vão, a LAMPARINA de barro num nicho
// pequeno cavado na parede do fundo, no canto norte: a luz de quem trabalhava ali, que deixa ver a placa de dentro do elevador parado (não aponta
// nem pisca; a chama baixa e firme). A luz fica abaixo do chão do patamar (y < 0) e o alcance não sai do vão: nada clareia fora dele sem causa. A
// fumaça dela sujou o fundo, o teto do vão até a boca e a face da verga, por onde sai. Do poço, nada avança além da face (x 14,5): a cabine passa
// rente.
function bancoArt(kit: Kit, B: Batch, M: ReturnType<typeof pesoMats>, g: typeof G) {
  const BA = g.banco;
  const VA = g.nicho;
  const POCO = g.POCO;
  const st = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, mat: THREE.Material) => B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const F = BA.x0 - 0.003; // (a face da janela, 3 mm à frente da cantaria do poço: sem briga de profundidade; a cabine passa a 0)
  const SILL = -1.05; // o pé da pedra do peitoril
  const LIP = 14.85; // a pedra do peitoril e as ombreiras vão da face até aqui
  const JW = 0.3; // as ombreiras e o peitoril passam do vão para os lados (o trilho norte do elevador corre por cima da ombreira norte)
  const SEAT = 0.33; // o assento do banco, de 0,33 a 0,44 (1 cm abaixo do alto da caixa, como as outras pedras)
  const OUT = 0.025; // a beirada do assento para fora do banco (a sombra embaixo dela)
  // (o nicho da lamparina, na parede do fundo, no canto norte; o piso dele a -0,05: a chama chega à altura do chão do patamar e a luz fica logo
  // abaixo dele, o mais alto que pode para pegar a placa de cima)
  // (§178.1, nota: o RESSALTO na boca dele, um peitoril de pedra 10 cm acima do piso, esconde a chama de quem olha de baixo, do pé do poço e do
  // elevador lá embaixo, onde ela era uma janela acesa a meia altura que chamava o olho para a placa; a luz no vão não mudou. Por isso o nicho
  // ficou 4 cm mais fundo e a lamparina foi para trás do ressalto)
  const L = { z0: -3.36, z1: -3.2, y0: -0.05, y1: 0.15, d: 0.16, lip: 0.1, lipD: 0.025 };
  // a cantaria do poço continua por baixo da janela; o peitoril, o piso do vão e o degrau da placa, em pedra lavrada
  st(BA.x0, BA.x1, BA.z0, BA.z1, POCO, SILL, M.wall);
  st(F, LIP, VA.z0 - JW, VA.z1 + JW, SILL, VA.y - 0.01, M.dressed);
  st(LIP, VA.degrau, VA.z0, VA.z1, SILL, VA.y - 0.01, M.dressed);
  st(VA.degrau, VA.x1, VA.z0, VA.z1, SILL, VA.yPlaca - 0.01, M.dressed);
  // as ombreiras (a parte fora do banco vai até o chão do patamar, por baixo dele) e as paredes do vão, que sobem até o assento
  st(F, LIP, VA.z0 - JW, BA.z0, VA.y - 0.01, -0.01, M.dressed);
  st(F, LIP, BA.z1, VA.z1 + JW, VA.y - 0.01, -0.01, M.dressed);
  st(F, VA.x1, BA.z0, VA.z0, VA.y - 0.01, SEAT, M.dressed);
  st(F, VA.x1, VA.z1, BA.z1, VA.y - 0.01, SEAT, M.dressed);
  // a parede do fundo, com o nicho da lamparina (quatro pedras em volta dele e a do fundo)
  st(VA.x1, BA.x1, BA.z0, L.z0, SILL, SEAT, M.dressed);
  st(VA.x1, BA.x1, L.z1, BA.z1, SILL, SEAT, M.dressed);
  st(VA.x1, BA.x1, L.z0, L.z1, SILL, L.y0, M.dressed);
  st(VA.x1, BA.x1, L.z0, L.z1, L.y1, SEAT, M.dressed);
  st(VA.x1 + L.d, BA.x1, L.z0, L.z1, L.y0, L.y1, M.dressed);
  // (o ressalto na boca do nicho: dentro da parede do fundo, nada avança para o vão)
  st(VA.x1, VA.x1 + L.lipD, L.z0, L.z1, L.y0, L.y0 + L.lip, M.dressed);
  // a verga e o assento
  st(F, VA.x1, VA.z0, VA.z1, VA.teto, SEAT, M.dressed);
  st(F, BA.x1 + OUT, BA.z0 - OUT, BA.z1 + OUT, SEAT, BA.h - 0.01, M.dressed);
  // (a mira do posicionar não entra no nicho da lamparina: uma lâmina invisível na boca dele, onde a parede do fundo estava; o dado bate na caixa
  // da parede, que não mudou)
  {
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(L.z1 - L.z0, L.y1 - L.y0).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial());
    aim.position.set(VA.x1 - 0.001, (L.y0 + L.y1) / 2, (L.z0 + L.z1) / 2);
    aim.visible = false;
    aim.userData.aimOnly = true;
    aim.userData.noCollide = true; // (a mira do posicionar, na boca do nicho da lamparina; a parede do fundo já barra o dado)
    kit.group.add(aim);
    kit.surfaces.push(aim);
  }
  // A SOMBRA embaixo da beirada do assento (norte, sul e leste: o patamar), e a do pé do banco no chão
  const ao = new THREE.MeshBasicMaterial({ map: aoStripTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  // (a textura já tem o escuro em cima: colado na beirada. As três faixas num desenho só)
  const strip = (w: number, x: number, z: number, ry: number) => new THREE.PlaneGeometry(w, 0.16).rotateY(ry).translate(x, SEAT - 0.08, z);
  const aoM = new THREE.Mesh(
    mergeGeometries([
      strip(BA.x1 - BA.x0, (BA.x0 + BA.x1) / 2, BA.z0 - 0.004, Math.PI),
      strip(BA.x1 - BA.x0, (BA.x0 + BA.x1) / 2, BA.z1 + 0.004, 0),
      strip(BA.z1 - BA.z0, BA.x1 + 0.004, (BA.z0 + BA.z1) / 2, Math.PI / 2),
    ])!,
    ao,
  );
  aoM.renderOrder = 2;
  kit.group.add(aoM);
  kit.contact((BA.x0 + BA.x1 + 0.3) / 2, (BA.z0 + BA.z1) / 2, BA.x1 - BA.x0 + 0.3, BA.z1 - BA.z0 + 0.4, 0);
  // O GASTO: a beirada do peitoril (onde se apoia a mão de dentro do elevador) e o assento (onde se senta esperando o elevador)
  kit.group.add(wearStrip([[F + 0.135, VA.z0 + 0.06], [F + 0.135, VA.z1 - 0.06]], 0.26, VA.y - 0.01 + 0.012));
  kit.group.add(wearStrip([[15.15, -3.02], [16.55, -2.96]], 0.6, BA.h - 0.01 + 0.012));
  // A FULIGEM da lamparina: o fundo acima do nicho, o teto do vão até a boca e a face da verga, por onde a fumaça sai para o poço
  const sootM = new THREE.MeshBasicMaterial({ map: sootTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const zc = (L.z0 + L.z1) / 2;
  {
    // (só da boca do nicho para cima: na frente da lamparina, escurecia a chama)
    const back = new THREE.PlaneGeometry(0.3, VA.teto - L.y1 + 0.03).rotateY(-Math.PI / 2).translate(VA.x1 - 0.004, (L.y1 - 0.03 + VA.teto) / 2, zc + 0.02);
    // (o teto do vão: o escuro junto do fundo, sumindo para a boca)
    const CL = 1.3; // (até o meio do peitoril: dali para a boca a fumaça já vai rala)
    const ceil = new THREE.PlaneGeometry(0.55, CL).rotateX(Math.PI / 2).rotateY(-Math.PI / 2).translate(VA.x1 - CL / 2, VA.teto - 0.004, zc + 0.08);
    // (a face do ressalto, enegrecida da beirada para baixo: a chama lambe a pedra por trás. Sem ela, a pedra lisa a 12 cm da luz era mais uma
    // mancha clara de quem olha de baixo)
    const lip = new THREE.PlaneGeometry(L.z1 - L.z0, L.lip).rotateZ(Math.PI).rotateY(-Math.PI / 2).translate(VA.x1 - 0.003, L.y0 + L.lip / 2, zc);
    const sm = new THREE.Mesh(mergeGeometries([back, ceil, lip])!, sootM);
    sm.renderOrder = 2;
    kit.group.add(sm);
  }
  kit.soot(F, VA.teto, zc + 0.15, -1, 0, 0.5, BA.h - VA.teto);
  // A LAMPARINA: o pires de barro com o bico para fora do nicho, e a chama no bico
  const clay = lambert(null, 0x4a3e36); // (barro escuro e pardo: avermelhado, na luz da chama, lia como brasa)
  const lx = VA.x1 + L.d - 0.05; // (encostada no fundo do nicho: o bico e a chama logo atrás do ressalto, abaixo da beirada dele)
  const lamp = new THREE.Mesh(
    mergeGeometries([
      new THREE.CylinderGeometry(0.038, 0.045, 0.032, 8).toNonIndexed().translate(lx, L.y0 + 0.016, zc),
      new THREE.BoxGeometry(0.05, 0.018, 0.026).toNonIndexed().translate(lx - 0.05, L.y0 + 0.022, zc), // (o bico)
    ])!,
    clay,
  );
  lamp.userData.noCollide = true; // (a lamparina dentro do nicho dela, atrás da caixa da parede do fundo: nem o jogador nem o dado chegam)
  kit.group.add(lamp);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  flame.scale.set(0.045, 0.06, 1);
  flame.center.set(0.5, 0.1);
  flame.position.set(lx - 0.072, L.y0 + 0.03, zc);
  kit.group.add(flame);
  // (o brilho no ar pequeno e fraco: a coisa mais clara do vão tem de ser a placa, não a chama)
  // (atrás do ressalto e rente a ele: de baixo não aparece; o que se vê de fora é a luz no fundo e no teto do nicho)
  const glow = kit.flameGlow(lx - 0.075, L.y0 + 0.03, zc, 0.14);
  const LI = 4.2;
  // (a luz um palmo à frente da chama, por cima da quina de trás da placa: colada no fundo, ela estourava a parede e mal pegava a placa. Fica a
  // 11 cm do dado pousado na placa, fora dele)
  const light = kit.light(VA.x1 - 0.12, -0.02, zc + 0.1, 0xffc890, LI);
  light.range = 1.7;
  return {
    update(t: number) {
      // (a chama de uma lamparina parada: quase não treme)
      const fl = 1 + 0.035 * Math.sin(t * 3.7) + 0.02 * Math.sin(t * 9.1 + 0.7);
      light.intensity = LI * fl;
      glow.material.opacity = 0.14 * fl;
      flame.material.map = kit.frame(t * 6 + 1.7);
    },
  };
}
// os DEGRAUS GASTOS: o meio de cada piso mais claro e polido (x0, x1, z0, z1, y de cada degrau), num desenho só
function wearTreads(list: [number, number, number, number, number][]) {
  const geos = list.map(([x0, x1, z0, z1, y]) => new THREE.PlaneGeometry(x1 - x0 - 0.03, (z1 - z0) * 0.72).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y + 0.012, (z0 + z1) / 2));
  const m = new THREE.Mesh(mergeGeometries(geos)!, wearMat());
  m.renderOrder = 1;
  return m;
}
