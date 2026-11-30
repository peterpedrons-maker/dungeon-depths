// CAPÍTULO 2 · SALA 3 · O CONTRAPESO (docs/cap2/puzzles.md, ficha s3, 3ª rodada; nível 4; `tools/verify_c2_contrapeso.mjs`; DESIGN.md §128). Só o
// Peso. A corrente na roda (`pesoRoda.ts`): o lado mais pesado DESCE; IGUAL, fica onde está (a catraca). A Casa não pesa gente: quem está em cima
// de uma peça que se mexe VAI JUNTO.
//   ENTRADA E (0) · o PÍER (a laje A, um GRANDE) que sobe do poço A até a boca do poço do elevador, contra o CESTO A (dois PEQUENOS): IGUAL ·
//   o ELEVADOR (um PEQUENO preso no piso) na MESMA roda da LAJE B (um GRANDE): sozinhos, a laje B pesa mais, fica no fundo do poço B e o elevador
//   lá em cima, rente ao PATAMAR da porta · e embaixo, a -2,4: a ILHA, a laje B por cima do poço B, o PÉ do poço do elevador. A escadinha de
//   serviço desce da entrada à ilha; o rebaixo de serviço leva do pé de volta à ilha (só nesse sentido).
// Solução: 1) da entrada, o dado de Peso no CESTO (o píer sobe); 2) recolher (o píer fica: IGUAL); 3) da ponta do píer, por cima da mureta, o dado
// no ELEVADOR (ele desce ao pé, a laje B sobe); 4) descer à ilha; 5) atravessar a laje B; 6) entrar no elevador; 7) RECOLHER de dentro: o elevador
// sobe com o jogador até o patamar (a laje B cai atrás); 8) o dado na PLACA: a porta abre.
// A GEOMETRIA é a do verificador (`G`, copiada abaixo; coordenadas LOCAIS: x para leste a partir da entrada, z +2 na parede da entrada e -9 no
// fundo, y 0 = o chão da entrada). As peças são COLUNAS (o píer e o elevador vão do fundo até o alto da peça), como no verificador: o dado e o
// jogador batem na face delas e ninguém passa por baixo. A ARTE é mínima (o cenógrafo faz a de verdade): blocos de pedra, ferro, tochas.
// A FOLHA p19 (ficha 3.5): o píer embaixo, o túnel de serviço com a escadinha que sobe à entrada por uma grade no chão, que só abre por dentro. O
// nicho está lá, vazio: a p19 ainda não existe em `HER_PAGES` (story/herpages.ts; o texto está em docs/cap2/textos.md §1) [p19].
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { makeBurnLine } from '../burnline';
import { Batch, perMeter, pesoMats } from '../peso';
import { makePlate } from '../pesoFisica';
import { makeRoda } from '../pesoRoda';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── a geometria do verificador (tools/verify_c2_contrapeso.mjs, `G`): NÃO mude uma sem mudar a outra ──
const G = {
  X0: -4, X1: 21.5, Z0: -9, Z1: 2, TETO: 4.0, POCO: -5.6,
  E: { x1: 7.0 },
  escada: { x0: 4.0, x1: 7.0, z0: 0.9, z1: 2.0, degrau: 0.2, piso: 0.25 },
  ilha: { x0: 7.0, x1: 9.5, z0: -1.6, z1: 2.0, y: -2.4 },
  pier: { x0: 7.0, x1: 12.35, z0: -3.9, z1: -1.62, cima: 0, baixo: -5.0 },
  guarda: { x0: 9.5, x1: 12.35, z0: -1.75, z1: -1.62, h: 2.2 },
  cesto: { x0: 7.7, x1: 8.7, z0: -7.0, z1: -6.0, cima: 0, baixo: -5.0, borda: 0.5, pedras: 0.15 },
  mureta: { x0: 12.35, x1: 12.5, z0: -4.15, z1: -1.5, h: 0.7 },
  muroN: { x0: 12.35, x1: 14.5, z0: -4.15, z1: -4.0, h: 0.7 },
  elev: { x0: 12.5, x1: 14.5, z0: -4.0, z1: -1.5, cima: 0, baixo: -2.4 },
  pocoB: { x0: 9.5, x1: 12.0, z0: -1.6, z1: 1.2 },
  lajeB: { x0: 9.55, x1: 11.95, z0: -1.45, z1: 1.1, cima: -2.4, baixo: -4.8 },
  rebaixo: { x0: 9.5, x1: 12.0, z0: 1.2, z1: 2.0, y: -3.0 },
  pe: { x0: 12.0, x1: 21.5, z0: -1.5, z1: 2.0, y: -2.4 },
  patamar: { x0: 14.5, x1: 21.5, z0: -9.0, z1: -1.5, y: 0 },
  placa: { x0: 19.4, x1: 20.2, z0: -7.0, z1: -6.2 },
  porta: { x: 21.5, z: -3.5 },
  nicho: { xMax: 7.6 },
  morte: -3.3,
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
  // (a porta é na parede leste, em z -3,5: a sala foi feita para ela; a planta tem de dizer o mesmo)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'R' || Math.abs(PD.exit.at - G.porta.z) > 0.01)) console.warn('O Contrapeso: a planta não põe a porta na parede leste em z -3,5', PD.exit); // i18n-ok
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('R', G.porta.z, X0, X1, Z0, Z1) });
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, RH, [], ceilM, 0.5));

  // ══ A ENTRADA E (0), com o túnel da p19 por baixo ══
  block(X0, G.E.x1, Z0, TUN.z0, POCO, 0);
  block(X0, G.E.x1, TUN.z1, G.escada.z0, POCO, 0);
  block(X0, TUN.x0, TUN.z0, TUN.z1, POCO, 0);
  block(X0, G.escada.x0, G.escada.z0, Z1, POCO, 0, false); // (sem retângulo: só a escadinha encosta nele, e quem sobe por ela tem de chegar até aqui)
  // o teto do túnel: a laje do chão de E (onde a grade não está) e, nos degraus de baixo, o teto em degraus
  block(TUN.hatch, TUN.x1, TUN.z0, TUN.z1, TUN.roof, 0, false);
  for (let k = 1; k <= TUN.n; k++) {
    const y = G.pier.baixo + 0.2 * k + TUN.head;
    if (y >= TUN.roof - 0.01) break;
    block(TUN.x1 - 0.25 * k, TUN.x1 - 0.25 * (k - 1), TUN.z0, TUN.z1, y, TUN.roof, false);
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
  // a grade no chão, na saída do túnel: de cima é chão; abre (para cima, pela borda sul) quando o jogador vem subindo por baixo
  const hatch = new THREE.Group();
  hatch.position.set((TUN.x0 + TUN.hatch) / 2, 0, TUN.z1);
  const hatchM = new THREE.Mesh(new THREE.BoxGeometry(TUN.hatch - TUN.x0, 0.05, TUN.z1 - TUN.z0), M.ironDark);
  hatchM.position.set(0, -0.025, -(TUN.z1 - TUN.z0) / 2);
  hatchM.userData.noCollide = true; // (fechada é chão; aberta, só enquanto o jogador sobe por baixo dela: ninguém mais está na sala)
  hatch.add(hatchM);
  for (let i = 0; i < 9; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, TUN.z1 - TUN.z0 - 0.06), M.iron);
    bar.position.set(-(TUN.hatch - TUN.x0) / 2 + 0.15 + i * 0.31, 0.01, -(TUN.z1 - TUN.z0) / 2);
    bar.userData.noCollide = true;
    hatch.add(bar);
  }
  kit.group.add(hatch);
  kit.surfaces.push(hatchM);
  // o nicho da p19, na parede do túnel junto da boca (vazio: ver o cabeçalho) [p19]
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.45), new THREE.MeshBasicMaterial({ color: 0x050607, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  niche.position.set(6.35, G.pier.baixo + 0.2 * 3 + 0.6, TUN.z0 + 0.004);
  kit.group.add(niche);

  // ══ A ESCADINHA DE SERVIÇO (de E à ilha, rente à parede sul, descendo para o leste) ══
  for (let k = 1; k <= 12; k++) {
    const xa = G.escada.x0 + G.escada.piso * (k - 1);
    const y = -G.escada.degrau * k;
    B.stone(G.escada.piso, y - POCO - 0.01, G.escada.z1 - G.escada.z0, M.dressed, xa + G.escada.piso / 2, (y + POCO - 0.01) / 2, (G.escada.z0 + G.escada.z1) / 2);
    boxes.push({ min: V3(xa, POCO, G.escada.z0), max: V3(xa + G.escada.piso, y, G.escada.z1) });
  }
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
  }
  // (um retângulo só, na altura do degrau de baixo: barra quem está no poço B e deixa subir quem está no rebaixo)
  rects.push([G.rebaixo.x0, G.rebaixo.z0, G.rebaixo.x1, G.rebaixo.z1, G.rebaixo.y]);
  block(G.pe.x0, G.pe.x1, G.pe.z0, G.pe.z1, POCO, G.pe.y);
  floor(G.pe.x0, G.pe.x1, G.pe.z0, G.pe.z1, G.pe.y);
  block(G.patamar.x0, G.patamar.x1, G.patamar.z0, G.patamar.z1, POCO, 0);
  floor(G.patamar.x0, G.patamar.x1, G.patamar.z0, G.patamar.z1, 0);
  // a mureta da boca do poço do elevador (e o lado norte): pedra até 0,7, desde o fundo
  block(G.mureta.x0, G.mureta.x1, G.mureta.z0, G.mureta.z1, POCO, G.mureta.h, true, M.dressed);
  block(G.mureta.x1, G.muroN.x1, G.muroN.z0, G.muroN.z1, POCO, G.muroN.h, true, M.dressed);
  // os fundos dos poços
  floor(G.E.x1, G.patamar.x0, Z0, G.pier.z1, POCO);
  floor(G.pe.x0, G.mureta.x1, G.pier.z1, G.pe.z0, POCO); // (a fresta entre o pé e a grade alta)
  floor(G.pocoB.x0, G.pocoB.x1, G.pocoB.z0, G.pocoB.z1, POCO);
  floor(G.elev.x0, G.elev.x1, G.elev.z0, G.elev.z1, G.elev.baixo - 2.4);

  // ══ AS PEÇAS QUE ANDAM ══
  // o PÍER (a laje A, um GRANDE): uma coluna do fundo até o alto dela; em cima continua o chão de E
  const PIER_H = -POCO;
  const pierM = kit.box(G.pier.x1 - G.pier.x0, PIER_H, G.pier.z1 - G.pier.z0, M.dressed, (G.pier.x0 + G.pier.x1) / 2, -PIER_H / 2, (G.pier.z0 + G.pier.z1) / 2);
  const pierBox: Box = { min: V3(G.pier.x0, 0, G.pier.z0), max: V3(G.pier.x1, 0, G.pier.z1) };
  // a GRADE ALTA da borda sul do píer (anda com ele): barra o jogador e o dado
  const guarda = new THREE.Group();
  kit.group.add(guarda);
  {
    const gz = (G.guarda.z0 + G.guarda.z1) / 2;
    const n = Math.round((G.guarda.x1 - G.guarda.x0) / 0.18);
    for (let i = 0; i <= n; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, G.guarda.h, 0.04), M.iron);
      b.position.set(G.guarda.x0 + 0.03 + ((G.guarda.x1 - G.guarda.x0 - 0.06) * i) / n, G.guarda.h / 2, gz);
      guarda.add(b);
    }
    for (const y of [0.12, G.guarda.h - 0.05]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(G.guarda.x1 - G.guarda.x0, 0.08, 0.07), M.ironDark);
      b.position.set((G.guarda.x0 + G.guarda.x1) / 2, y, gz);
      guarda.add(b);
    }
    // a mira não passa entre as barras (o posicionar bate no ferro), como na grade da sala 1
    const aim = new THREE.Mesh(new THREE.PlaneGeometry(G.guarda.x1 - G.guarda.x0, G.guarda.h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    aim.position.set((G.guarda.x0 + G.guarda.x1) / 2, G.guarda.h / 2, gz);
    aim.visible = false;
    aim.userData.aimOnly = true;
    guarda.add(aim);
    guarda.traverse((c) => c !== guarda && kit.surfaces.push(c));
  }
  const guardaBox: Box = { min: V3(G.guarda.x0, 0, G.guarda.z0), max: V3(G.guarda.x1, 0, G.guarda.z1) };
  // o CESTO A (dois PEQUENOS): aberto, as pedras no fundo, a borda 0,5 acima dele; pendurado por quatro varas num olhal
  const cesto = new THREE.Group();
  kit.group.add(cesto);
  const CW = G.cesto.x1 - G.cesto.x0;
  const CD = G.cesto.z1 - G.cesto.z0;
  const CX = (G.cesto.x0 + G.cesto.x1) / 2;
  const CZ = (G.cesto.z0 + G.cesto.z1) / 2;
  const cestoParts: THREE.Mesh[] = [];
  const cpart = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    cesto.add(m);
    cestoParts.push(m);
    return m;
  };
  cpart(CW, 0.06, CD, M.ironDark, CX, -0.03, CZ);
  for (const [w, d, x, z] of [[CW, 0.06, CX, G.cesto.z0 + 0.03], [CW, 0.06, CX, G.cesto.z1 - 0.03], [0.06, CD, G.cesto.x0 + 0.03, CZ], [0.06, CD, G.cesto.x1 - 0.03, CZ]] as const) cpart(w, G.cesto.borda, d, M.iron, x, G.cesto.borda / 2, z);
  const stoneM = new THREE.MeshLambertMaterial({ color: 0xaab4ac }); // (a pedra aferida dos pesos, a mesma da balança: lisa e clara)
  for (const sx of [-1, 1]) cpart(CW / 2 - 0.1, G.cesto.pedras, CD - 0.16, stoneM, CX + sx * (CW / 4 - 0.01), G.cesto.pedras / 2, CZ);
  for (const m of cestoParts) kit.surfaces.push(m);
  const bail: THREE.Mesh[] = [];
  for (const [x, z] of [[G.cesto.x0 + 0.05, G.cesto.z0 + 0.05], [G.cesto.x1 - 0.05, G.cesto.z0 + 0.05], [G.cesto.x0 + 0.05, G.cesto.z1 - 0.05], [G.cesto.x1 - 0.05, G.cesto.z1 - 0.05]]) {
    const a = V3(x, G.cesto.borda, z);
    const top = V3(CX, 1.2, CZ);
    const d = top.clone().sub(a);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 4), M.ironDark);
    rod.position.copy(a).addScaledVector(d, 0.5);
    rod.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
    rod.userData.noCollide = true; // (varas finas por cima do cesto: a mira e o dado passam por entre elas)
    cesto.add(rod);
    bail.push(rod);
  }
  const cestoBoxes: { b: Box; y0: number; y1: number }[] = [
    { b: { min: V3(G.cesto.x0, 0, G.cesto.z0), max: V3(G.cesto.x1, 0, G.cesto.z1) }, y0: -0.06, y1: G.cesto.pedras },
    ...[[G.cesto.x0, G.cesto.x1, G.cesto.z0, G.cesto.z0 + 0.08], [G.cesto.x0, G.cesto.x1, G.cesto.z1 - 0.08, G.cesto.z1], [G.cesto.x0, G.cesto.x0 + 0.08, G.cesto.z0, G.cesto.z1], [G.cesto.x1 - 0.08, G.cesto.x1, G.cesto.z0, G.cesto.z1]].map(([x0, x1, z0, z1]) => ({ b: { min: V3(x0, 0, z0), max: V3(x1, 0, z1) }, y0: 0, y1: G.cesto.borda })),
  ];
  // o ELEVADOR (um PEQUENO preso no piso): uma coluna de 2,4 m, que em cima fica rente ao patamar e embaixo rente ao pé
  const ELEV_H = G.elev.cima - G.elev.baixo;
  const elev = new THREE.Group();
  kit.group.add(elev);
  const elevM = new THREE.Mesh(new THREE.BoxGeometry(G.elev.x1 - G.elev.x0, ELEV_H, G.elev.z1 - G.elev.z0), M.dressed);
  elevM.position.set((G.elev.x0 + G.elev.x1) / 2, -ELEV_H / 2, (G.elev.z0 + G.elev.z1) / 2);
  elev.add(elevM);
  const SMALL = { x0: 12.6, x1: 12.95, z0: -3.92, z1: -3.57, h: 0.13 }; // (o PEQUENO preso, no canto de cá, longe de onde a mira cai)
  const smallM = new THREE.Mesh(new THREE.BoxGeometry(SMALL.x1 - SMALL.x0, SMALL.h, SMALL.z1 - SMALL.z0), stoneM);
  smallM.position.set((SMALL.x0 + SMALL.x1) / 2, SMALL.h / 2, (SMALL.z0 + SMALL.z1) / 2);
  elev.add(smallM);
  const smallFoot = new THREE.Mesh(new THREE.BoxGeometry(SMALL.x1 - SMALL.x0 + 0.04, 0.035, SMALL.z1 - SMALL.z0 + 0.04), M.iron);
  smallFoot.position.set((SMALL.x0 + SMALL.x1) / 2, 0.0175, (SMALL.z0 + SMALL.z1) / 2);
  elev.add(smallFoot);
  for (const m of [elevM, smallM, smallFoot]) kit.surfaces.push(m);
  const elevBox: Box = { min: V3(G.elev.x0, 0, G.elev.z0), max: V3(G.elev.x1, 0, G.elev.z1) };
  const smallBox: Box = { min: V3(SMALL.x0, 0, SMALL.z0), max: V3(SMALL.x1, 0, SMALL.z1) };
  // a LAJE B (um GRANDE), por cima do poço B
  const LB_H = 0.75;
  const lajeM = kit.box(G.lajeB.x1 - G.lajeB.x0, LB_H, G.lajeB.z1 - G.lajeB.z0, M.dressed, (G.lajeB.x0 + G.lajeB.x1) / 2, -LB_H / 2, (G.lajeB.z0 + G.lajeB.z1) / 2);
  const lajeBox: Box = { min: V3(G.lajeB.x0, 0, G.lajeB.z0), max: V3(G.lajeB.x1, 0, G.lajeB.z1) };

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
  // corrente B: o elevador (1) × a laje B (2), na mesma roda. k = 0: o elevador em cima, a laje B no fundo (o começo)
  const rodaB = makeRoda(ctx, {
    a: { mass: 1, top: G.elev.cima, on: () => onTop(G.elev, elevY, 0.3) },
    b: { mass: 2, top: G.lajeB.cima, on: () => onTop(LAJE_B, lajeBY) },
    travel: G.elev.cima - G.elev.baixo,
    k0: 0,
  });
  const place = () => {
    pierY = rodaA.ya;
    cestoY = rodaA.yb;
    elevY = rodaB.ya;
    lajeBY = rodaB.yb;
    pierM.position.y = pierY - PIER_H / 2;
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
    smallBox.min.y = elevY;
    smallBox.max.y = elevY + SMALL.h;
    lajeM.position.y = lajeBY - LB_H / 2;
    lajeBox.min.y = lajeBY - LB_H;
    lajeBox.max.y = lajeBY;
  };
  place();

  // ══ AS CORRENTES E AS RODAS (a arte mínima: varas de ferro e rodinhas; ninguém bate nelas: são finas e ficam fora do caminho) ══
  const UP = V3(0, 1, 0);
  const seg = () => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), M.iron);
    m.userData.noCollide = true; // (a corrente fina: o verificador não a conta, e o dado passa)
    kit.group.add(m);
    return m;
  };
  const setSeg = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a);
    const len = Math.max(0.01, d.length());
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    m.scale.set(1, len, 1);
  };
  const YW = 3.55; // o alto das rodas, junto do teto
  const wheels: { g: THREE.Group; r: number; roda: 'A' | 'B'; axis: THREE.Vector3 }[] = [];
  const wheel = (x: number, z: number, axis: 'x' | 'z', roda: 'A' | 'B') => {
    const g = new THREE.Group();
    g.position.set(x, YW, z);
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 5, 14), M.iron);
    w.userData.noCollide = true; // (junto do teto, longe do voo do dado)
    if (axis === 'x') w.rotation.y = Math.PI / 2;
    g.add(w);
    kit.group.add(g);
    B.stone(0.06, 0.3, 0.06, M.ironDark, x, YW + 0.3, z); // (a chapa que prende a roda no teto)
    wheels.push({ g, r: 0.18, roda, axis: axis === 'x' ? V3(1, 0, 0) : V3(0, 0, 1) });
    return g;
  };
  // A: do olhal na borda norte do píer, sobe, corre para o norte por cima do poço, desce ao olhal do cesto
  const A_X = CX;
  const A_Z1 = G.pier.z0 - 0.05;
  wheel(A_X, A_Z1, 'x', 'A');
  wheel(A_X, CZ, 'x', 'A');
  const chA = [seg(), seg(), seg()];
  setSeg(chA[1], V3(A_X, YW + 0.18, A_Z1), V3(A_X, YW + 0.18, CZ));
  // B: do olhal na borda norte da laje B, sobe, corre para o leste e para o norte por cima do poço do elevador, desce à borda norte dele
  const B_X1 = (G.lajeB.x0 + G.lajeB.x1) / 2;
  const B_Z1 = G.lajeB.z0 - 0.07;
  const B_X2 = (G.elev.x0 + G.elev.x1) / 2;
  const B_Z2 = G.elev.z0 + 0.06;
  wheel(B_X1, B_Z1, 'z', 'B');
  wheel(B_X2, B_Z1, 'z', 'B');
  wheel(B_X2, B_Z2, 'x', 'B');
  const chB = [seg(), seg(), seg(), seg()];
  setSeg(chB[1], V3(B_X1, YW + 0.18, B_Z1), V3(B_X2, YW + 0.18, B_Z1));
  setSeg(chB[2], V3(B_X2, YW + 0.18, B_Z1), V3(B_X2, YW + 0.18, B_Z2));
  const chains = () => {
    setSeg(chA[0], V3(A_X, pierY, A_Z1), V3(A_X, YW, A_Z1));
    setSeg(chA[2], V3(CX, cestoY + 1.2, CZ), V3(A_X, YW, CZ));
    setSeg(chB[0], V3(B_X1, lajeBY, B_Z1), V3(B_X1, YW, B_Z1));
    setSeg(chB[3], V3(B_X2, elevY + 0.05, B_Z2), V3(B_X2, YW, B_Z2));
    for (const w of wheels) {
      w.g.quaternion.identity();
      w.g.rotateOnAxis(w.axis, (w.roda === 'A' ? rodaA.turn : rodaB.turn) / w.r);
    }
  };
  chains();
  // o IGUAL da roda A: uma tábua de pedra pendurada entre as duas rodas, virada para a entrada; acende quando a catraca segura (os dois lados iguais)
  B.stone(0.08, 0.5, 0.56, M.dressed, A_X, 3.05, (A_Z1 + CZ) / 2);
  B.stone(0.06, 0.45, 0.06, M.ironDark, A_X, 3.5, (A_Z1 + CZ) / 2);
  const igual = kit.inscribe({ words: ['igual'], x: A_X - 0.045, y: 3.05, z: (A_Z1 + CZ) / 2, nx: -1, nz: 0, size: 0.3, age: 0.2, seed: 81, frame: true });
  boxes.push({ min: V3(A_X - 0.05, 2.8, (A_Z1 + CZ) / 2 - 0.28), max: V3(A_X + 0.05, 3.3, (A_Z1 + CZ) / 2 + 0.28) });

  // ══ A PLACA E A FRASE DA PORTA (a da sala 1) ══
  const plate = makePlate(kit, ctx, { x: (G.placa.x0 + G.placa.x1) / 2, z: (G.placa.z0 + G.placa.z1) / 2, half: (G.placa.x1 - G.placa.x0) / 2 });
  const words = ['placa', 'abrir', 'porta', 'conf'];
  const SZ = 0.28;
  const phrase = words.map((w, i) => {
    const ins = kit.inscribe({ words: [w], x: X1 - 0.012, y: 3.3, z: G.porta.z + (i - 1.5) * SZ * 1.65, nx: -1, nz: 0, size: SZ, age: 0.25, seed: 90 + i });
    return makeBurnLine(kit, ins, { size: SZ });
  });

  // ══ A LUZ ══
  for (const [x, y, z, nx, nz] of [
    [X0 + 0.05, 2.0, -1.2, 1, 0],
    [X0 + 0.05, 2.0, -6.8, 1, 0],
    [3.0, 2.2, Z0 + 0.05, 0, 1],
    [11.0, 2.4, Z0 + 0.05, 0, 1],
    [18.2, 2.2, Z0 + 0.05, 0, 1],
    [X1 - 0.05, 2.1, -7.8, -1, 0],
    [8.4, -0.5, Z1 - 0.05, 0, -1],
    [16.5, -0.4, Z1 - 0.05, 0, -1],
    [G.E.x1 + 0.05, -2.9, -8.0, 1, 0],
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }
  B.flush(kit);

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
    if (inR(G.elev, x, z)) return { h: elevY + (forDie && inR(SMALL, x, z) ? SMALL.h : 0), k: 'elev' };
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
    rodaA.update(dt);
    rodaB.update(dt);
    place();
    chains();
    plate.update(dt);
    // a porta: a placa afundada a abre; aberta de todo, a sala está resolvida e ela fica aberta
    if (plate.down && !opened) {
      opened = true;
      ctx.sfx('door');
    }
    doorK += ((plate.down || solved ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (!solved && doorK > 0.95) solved = true;
    door.setOpen(doorK);
    phrase[0].set(plate.down || solved);
    phrase[1].set(doorK > 0.25);
    phrase[2].set(doorK > 0.95);
    phrase[3].set(doorK > 0.95);
    for (const l of phrase) l.update(dt, t);
    lit(igual.panels[0], rodaA.held, dt);
    // a grade da p19: abre quando o jogador vem subindo por baixo dela; de cima, é chão
    const p = ctx.player.pos;
    const feet = ctx.feetY();
    hatchK += ((inTun(p.x, p.z) && feet < -0.35 ? 1 : 0) - hatchK) * Math.min(1, dt * 5);
    hatch.rotation.x = hatchK * 1.75;
    // CAIR NO POÇO (abaixo de -3,3, a não ser em cima do píer ou no túnel; ou cair, de mais de 0,3 m, dentro do poço A, mesmo no píer embaixo; ou
    // no cesto): o escuro e a volta à entrada (o dado volta à mão, e as correntes respondem a isso). Descer JUNTO com o píer não é cair (a p19);
    // descer junto com a laje B é (ela vai a -4,8, dentro do poço).
    if (!falling) {
      const f = floorAt(p.x, p.z, feet);
      const air = feet > f.h + 0.15;
      const dead = f.k !== 'tunel' && ((feet < G.morte && (air || f.k !== 'pier')) || (f.k === 'cesto' && !air));
      if (dead) {
        falling = true;
        ctx.blackout(2.5, () => {
          ctx.toEntrance();
          falling = false;
        });
      }
    }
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
      plate: plate.down,
      door: +doorK.toFixed(2),
      solved,
      hatch: +hatchK.toFixed(2),
      falling,
      on: { pier: onTop(G.pier, pierY), cesto: onTop(G.cesto, cestoY + G.cesto.pedras), elev: onTop(G.elev, elevY, 0.3), lajeB: onTop(LAJE_B, lajeBY), placa: plate.holds() },
      G,
    });

  return {
    chapter: 2,
    name: 'O Contrapeso',
    subtitle: T('O peso leva.', 'Weight carries.', 'El peso lleva.'),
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
    boxes: [...boxes, ...kit.boxes, ...plate.boxes, pierBox, guardaBox, ...cestoBoxes.map((c) => c.b), elevBox, smallBox, lajeBox],
    ambience: { size: 0.8, drips: [{ x: 10.5, y: POCO, z: -7.5 }, { x: 16.0, y: G.pe.y, z: 1.2 }] },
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
    reset() {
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
    },
    skip() {
      // resolvida: o píer em cima (IGUAL), o elevador em cima, a laje B no fundo e a porta aberta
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
