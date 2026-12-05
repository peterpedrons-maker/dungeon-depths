// CAPÍTULO 2 · SALA 16 · O FIO PESADO (docs/cap2/puzzles.md, ficha s16, 2ª rodada; nível 9; `tools/verify_c2_fio_pesado.mjs`; DESIGN.md §143).
// Fogo + Peso + giz: escrever ESCREVER (os pontos 2, 3 e 6 e uma linha só, 2-6, por cima do braseiro do meio, que fica apagado) no chão do Fio de
// Fogo, com as gangorras da s6 (`pesoGangorra.ts`) e dois braseiros de PAREDE fora da grade, em prateleiras de pedra: F (à esquerda) e G (à
// direita), cada um com duas canaletas LONGAS que descem a parede em zigue-zague e atravessam o chão até uma casa (F: o 3 e o 6; G: o 2 e o 5).
// O fogo desce a parede devagar (6,5 s até o 3), aceso o tempo todo: é o RELÓGIO que se vê. As da grade levam 0,8 s.
// A porta: «ACENDER DOIS» (duas ignições; os soquetes contam e o que falta pisca quando o fogo para com uma só) e ESCREVER grande sobre o arco,
// com a CÓPIA ao lado. A Casa lê 2 s depois de o fogo parar, com as duas ignições feitas: pontos = braseiros acesos DA GRADE; linhas = canaletas e
// calhas da grade por onde o fogo correu + riscos de giz no chão de um braseiro a outro (a regra da Lousa de Giz, s13). F, G e as canaletas de
// parede ficam fora da grade: a Casa não os lê.
// Certo: a cópia fica de ouro, ESCREVER e «ACENDER DOIS» acendem e a porta abre. Errado: a cópia pisca o que foi escrito e vem o escuro (§49); no
// escuro a Casa repõe tudo (os braseiros apagam, as calhas voltam com óleo novo, o dado volta à mão). O giz é do jogador: fica.
// Solução (o verificador prova que é a única): riscar 2-6 com o giz (por cima do 4); virar a 2-1 (o dado na ponta do 2) e a 6-7 (na ponta do 6),
// recolhendo cada vez; a 2-5 fica; acender o 2; acender F; e, enquanto o fogo de F desce a parede, pôr o dado de Peso na ponta do 3 da 3-4 (a que
// PENDE, com a pedra no 4): o 3 acende e não vaza. A lição da s6 do avesso: lá não dava tempo de segurar a que pende depois de acender; aqui dá.
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo, sobre o desenho da s6.)
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, corbel, perMeter, pesoMats, seep, stoneBeam, tideLine, wetPatch } from '../peso';
import { makeBrazier, type Brazier } from '../brazier';
import { burntTexture, edgeKey, FireGrid, glyphPattern, grooveTexture, makeFloorChannel, makeLivePanel, type GridEdge, type GridEdgeVis } from '../firegrid';
import { makeGangorra, type Gangorra } from '../pesoGangorra';
import { C8_GAPS, unitGaps } from '../c8';
import { shotGate, stairs, stairsX } from './shell';
import { traces } from './dress';
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_fio_pesado.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// casas 0..8 linha a linha; a linha 0 é a do FUNDO (a da porta), a coluna 0 a da esquerda de quem olha para lá. `baixa` = a ponta que começa
// baixa (o fogo desce PARA ela); na que pende, a da pedra. `parede` = os braseiros de parede (n = o nó deles na rede; `lado` -1 esquerda, +1
// direita; `y` = o alto da prateleira; `prat` = a prateleira: fundo e largura) e as canaletas deles (`t` = os segundos do fogo; `pts` = o caminho,
// da prateleira, pela parede, até a borda do braseiro). Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z).
// prettier-ignore
const SALA = {"sala":{"X":5.5,"Z1":2,"Z0":-18,"TETO":4.4,"RV":4.5},"passo":2.8,"zc":-10,"alvo":"escrever","n":2,"corre":0.8,"vira":0.5,"oleo":0.9,"fixas":[[1,0],[1,4],[0,3],[4,7],[7,8],[4,8],[5,8]],"gang":[{"e":[2,1],"t":"IGUAL","baixa":1},{"e":[2,5],"t":"IGUAL","baixa":2},{"e":[6,7],"t":"IGUAL","baixa":7},{"e":[3,4],"t":"PENDE","baixa":4}],"calha":{"folga":0.62,"largura":0.46,"eixo":0.34,"ponta":0.12,"morto":0.25},"parede":[{"id":"F","n":9,"lado":-1,"z":-7.6,"y":1.0,"prat":{"d":0.9,"w":1.3},"canais":[{"para":3,"t":6.5,"pts":[[-5.42,0.97,-8.25],[-5.42,0.5,-12.5],[-5.42,0.06,-10.0],[-3.35,0.01,-10.0]]},{"para":6,"t":4.0,"pts":[[-5.42,0.97,-6.95],[-5.42,0.5,-5.0],[-5.42,0.06,-6.6],[-3.37,0.01,-7.05]]}]},{"id":"G","n":10,"lado":1,"z":-11.4,"y":1.0,"prat":{"d":0.9,"w":1.3},"canais":[{"para":2,"t":6.5,"pts":[[5.42,0.97,-12.05],[5.42,0.5,-14.6],[5.42,0.06,-12.8],[3.35,0.01,-12.8]]},{"para":5,"t":6.5,"pts":[[5.42,0.97,-10.75],[5.42,0.5,-8.2],[5.42,0.06,-10.0],[3.35,0.01,-10.0]]}]}],"mirante":{"x":2.2,"z0":-4.6,"z1":-2.6,"y":1.2,"escada":2.4,"lado":2.0,"parapeito":0.8},"porta":{"modelo":[0,3.35,0.95],"copia":[-2.3,3.35,0.8],"frase":[-2.6,2.3,0.3],"soquetes":[[-1.7,2.3],[-1.3,2.3]]},"giz":{"meia":0.6,"lat":0.28,"orto":[0.2,0.35,0.5,0.65,0.8],"diag":[0.15,0.3,0.7,0.85]},"tempo":{"leitura":2.0,"erro":2.6,"escuro":2.5},"arco":{"v":8.5,"g":16},"solucao":{"baixa":[2,2,6,3],"fogo":[2,9]}}; // fim da SALA
const RV = 4.5; // (a arte) o teto que se vê; o dado bate em SALA.sala.TETO
const GRIP = 1.2; // m/s: abaixo disto, o dado em cima de uma calha para (a pedra áspera; ver `clampDie`, a regra da s6)

// UMA CANALETA DE PAREDE: o sulco (com os chevrons para onde o óleo desce) em cada trecho do caminho, na parede (de frente para a sala) ou no
// chão (para cima); a queima corre pelo caminho inteiro na velocidade da canaleta, com a frente de fogo e a luz andando (é o relógio)
function wallChannel(kit: Kit, pts: number[][], lado: number, X: number): GridEdgeVis {
  const P = pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const segL = P.slice(1).map((q, i) => q.distanceTo(P[i]));
  const total = segL.reduce((a, b) => a + b, 0);
  const onWall = (a: THREE.Vector3, b: THREE.Vector3) => Math.abs(a.x) > X - 0.2 && Math.abs(b.x) > X - 0.2;
  const burns: THREE.Mesh[] = [];
  const bms: THREE.MeshBasicMaterial[] = [];
  const W = 0.22;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i];
    const b = P[i + 1];
    const d = b.clone().sub(a).normalize();
    const n = onWall(a, b) ? new THREE.Vector3(-lado, 0, 0) : new THREE.Vector3(0, 1, 0);
    const y = new THREE.Vector3().crossVectors(n, d).normalize();
    const n2 = new THREE.Vector3().crossVectors(d, y).normalize();
    const basis = new THREE.Matrix4().makeBasis(d, y, n2);
    const L = segL[i] + (i + 2 < P.length ? W / 2 : 0); // (a emenda: cada trecho passa um pouco do canto)
    const gt = grooveTexture().clone();
    gt.needsUpdate = true;
    gt.repeat.set(L / 0.32, 1);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(L, W).translate(L / 2, 0, 0), new THREE.MeshLambertMaterial({ map: gt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
    g.quaternion.setFromRotationMatrix(basis);
    g.position.copy(a).addScaledVector(n2, 0.006);
    g.userData.noCollide = true; // (um sulco rente à pedra)
    kit.group.add(g);
    const bt = burntTexture().clone();
    bt.needsUpdate = true;
    bt.repeat.set(L / 0.32, 1);
    const bm = new THREE.MeshBasicMaterial({ map: bt, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5 });
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(1, W * 0.62).translate(0.5, 0, 0), bm);
    burn.quaternion.copy(g.quaternion);
    burn.position.copy(a).addScaledVector(n2, 0.012);
    burn.scale.x = 0.0001;
    burn.visible = false;
    burn.userData.noCollide = true;
    kit.group.add(burn);
    burns.push(burn);
    bms.push(bm);
  }
  const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  front.scale.set(0.36, 0.32, 1);
  front.center.set(0.5, 0.15);
  front.visible = false;
  kit.group.add(front);
  const lamp = kit.light(P[0].x, P[0].y + 0.4, P[0].z, 0xff7a2e, 0);
  const at = new THREE.Vector3();
  return {
    set(k, burnt) {
      // (o trecho onde está a frente de fogo e o ponto dela)
      let left = total * Math.max(0, Math.min(1, k));
      let seg = 0;
      for (let i = 0; i < burns.length; i++) {
        const f = Math.max(0, Math.min(segL[i], left));
        burns[i].visible = f > 0.001;
        burns[i].scale.x = Math.max(0.0001, f);
        bms[i].color.setScalar(burnt ? 0.7 : 1);
        if (f > 0 || i === 0) {
          seg = i;
          at.copy(P[i]).lerp(P[i + 1], segL[i] ? f / segL[i] : 0);
        }
        left -= f;
      }
      front.visible = k > 0.001 && k < 1;
      const wall = onWall(P[seg], P[seg + 1]);
      front.position.set(at.x - (wall ? lado * 0.08 : 0), at.y + 0.02, at.z);
      front.material.map = kit.frame(performance.now() / 110);
      lamp.pos.set(at.x - lado * 0.4, at.y + 0.4, at.z);
      lamp.intensity = front.visible ? 18 : 0;
    },
  };
}

export function buildC2FioPesado(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1610);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { X, Z1, Z0, TETO: RH } = SALA.sala;
  const MI = SALA.mirante;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('O Fio Pesado'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('O Fio Pesado: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const P = SALA.passo;
  const cell = (i: number): [number, number] => [((i % 3) - 1) * P, SALA.zc + (Math.floor(i / 3) - 1) * P];
  const NF = SALA.parede[0].n;

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(-X, X, Z0, Z1, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-X, X, Z0, Z1, RV, [], ceilM, 0.5));
  wallBox(-X - TW, Z0, -X, Z1, RV);
  wallBox(X, Z0, X + TW, Z1, RV);
  const entrance = buildEntrance(kit, { x0: -X, x1: X, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -X, x1: X, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  for (const zc of [Z1 + TW / 2, Z0 - TW / 2]) B.stone(2 * (X + TW), RV - RH, TW, M.wall, 0, (RH + RV) / 2, zc); // (o pano de parede acima das portas)

  // ══ O MIRANTE (o da s6): sobe-se de frente, desce-se pelos lados; o parapeito dá para a grade ══
  const frontY = (z: number) => (MI.y * (MI.z1 + MI.escada - z)) / MI.escada;
  const sideY = (x: number) => (MI.y * (MI.x + MI.lado - Math.abs(x))) / MI.lado;
  const levelY = (x: number, z: number) => {
    if (Math.abs(x) <= MI.x && z >= MI.z0 && z <= MI.z1) return MI.y;
    if (Math.abs(x) <= MI.x && z > MI.z1 && z < MI.z1 + MI.escada) return frontY(z);
    if (z >= MI.z0 && z <= MI.z1 && Math.abs(x) > MI.x && Math.abs(x) < MI.x + MI.lado) return sideY(x);
    return 0;
  };
  {
    B.stone(2 * MI.x, MI.y, MI.z1 - MI.z0, M.dressed, 0, MI.y / 2, (MI.z0 + MI.z1) / 2);
    boxes.push({ min: V(-MI.x, 0, MI.z0), max: V(MI.x, MI.y, MI.z1) });
    rects.push([-MI.x, MI.z0, MI.x, MI.z1, MI.y]);
    const n0 = kit.group.children.length;
    boxes.push(...stairs(kit, { x0: -MI.x, x1: MI.x, zLow: MI.z1 + MI.escada, zHigh: MI.z1, yHigh: MI.y, n: 8 }));
    for (const sx of [-1, 1]) boxes.push(...stairsX(kit, { z0: MI.z0, z1: MI.z1, xLow: sx * (MI.x + MI.lado), xHigh: sx * MI.x, yHigh: MI.y, n: 8 }));
    for (const o of kit.group.children.slice(n0)) {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) continue;
      kit.group.remove(m);
      const si = kit.surfaces.indexOf(m);
      if (si >= 0) kit.surfaces.splice(si, 1);
      B.add(m);
    }
    const pz = MI.z0 + 0.11;
    B.stone(2 * MI.x, MI.parapeito, 0.22, M.wall, 0, MI.y + MI.parapeito / 2, pz);
    B.stone(2 * MI.x + 0.08, 0.08, 0.32, M.dressed, 0, MI.y + MI.parapeito + 0.04, pz);
    boxes.push({ min: V(-MI.x, MI.y, MI.z0), max: V(MI.x, MI.y + MI.parapeito, MI.z0 + 0.27) });
    boxes.push({ min: V(-MI.x - 0.04, MI.y + MI.parapeito, pz - 0.16), max: V(MI.x + 0.04, MI.y + MI.parapeito + 0.08, pz + 0.16) });
    rects.push([-MI.x, MI.z0, MI.x, MI.z0 + 0.22, MI.y + MI.parapeito + 0.1]);
    for (let k = 0; k < 8; k++) {
      const za = MI.z1 + (MI.escada * k) / 8;
      const zb = MI.z1 + (MI.escada * (k + 1)) / 8;
      for (const sx of [-1, 1]) rects.push([sx < 0 ? -MI.x - 0.1 : MI.x, za, sx < 0 ? -MI.x : MI.x + 0.1, zb, frontY(za)]);
      const xa = MI.x + (MI.lado * k) / 8;
      const xb = MI.x + (MI.lado * (k + 1)) / 8;
      for (const sx of [-1, 1]) {
        const x0 = sx < 0 ? -xb : xa;
        const x1 = sx < 0 ? -xa : xb;
        rects.push([x0, MI.z0 - 0.1, x1, MI.z0, sideY(xa)], [x0, MI.z1, x1, MI.z1 + 0.1, sideY(xa)]);
      }
    }
  }

  // ══ A LAJE SECA (o chão do Fio): a pedra clara da grade; é NELA que o giz risca e a Casa lê ══
  const g0 = SALA.zc - 1.5 * P - 0.1;
  const g1 = SALA.zc + 1.5 * P + 0.1;
  const gx = 1.5 * P + 0.1;
  const dryM = new THREE.MeshLambertMaterial({ map: M.floorT.map, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  dryM.color.setScalar(1.6);
  const chalkFloor = floorPlane(-gx, gx, g0, g1, 0.002, dryM, 2 * ST);
  kit.add(chalkFloor);
  {
    const kerbM = new THREE.MeshLambertMaterial({ color: 0x6e6a64, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const KW = 0.2;
    for (const [x0, x1, z0, z1] of [[-gx - KW, gx + KW, g0 - KW, g0], [-gx - KW, gx + KW, g1, g1 + KW], [-gx - KW, -gx, g0, g1], [gx, gx + KW, g0, g1]]) {
      const k = floorPlane(x0, x1, z0, z1, 0.003, kerbM, 1);
      k.userData.merge = true;
      kit.add(k);
    }
  }

  // ══ OS NOVE BRASEIROS DA GRADE, OS DOIS DE PAREDE (nas prateleiras) E AS CANALETAS ══
  const braz: Brazier[] = [];
  for (let i = 0; i < 9; i++) {
    const [x, z] = cell(i);
    const b = makeBrazier(kit, ctx, x, z, false);
    braz.push(b);
    boxes.push(...b.boxes);
  }
  const edges: GridEdge[] = SALA.fixas.map(([a, b]) => ({ a, b, vis: makeFloorChannel(kit, ...cell(a), ...cell(b), 0.55) }));
  for (const w of SALA.parede) {
    const x0 = w.lado < 0 ? -X : X - w.prat.d;
    const x1 = w.lado < 0 ? -X + w.prat.d : X;
    const z0 = w.z - w.prat.w / 2;
    const z1 = w.z + w.prat.w / 2;
    // a prateleira: pedra lavrada da parede, com a capa um dedo mais larga (o braseiro de parede fica em cima, a 1 m do chão)
    B.stone(x1 - x0, w.y, z1 - z0, M.wall, (x0 + x1) / 2, w.y / 2, (z0 + z1) / 2);
    B.stone(x1 - x0 + 0.06, 0.08, z1 - z0 + 0.08, M.dressed, (x0 + x1) / 2 + (w.lado < 0 ? 0.03 : -0.03), w.y - 0.04, (z0 + z1) / 2);
    // (a capa sobra 6 cm para o lado da sala, nos dois lados: a caixa vai até ela, §124)
    const cx0 = x0 - (w.lado > 0 ? 0.06 : 0);
    const cx1 = x1 + (w.lado < 0 ? 0.06 : 0);
    boxes.push({ min: V(cx0, 0, z0 - 0.04), max: V(cx1, w.y, z1 + 0.04) });
    rects.push([cx0, z0 - 0.04, cx1, z1 + 0.04, w.y]);
    const b = makeBrazier(kit, ctx, (x0 + x1) / 2, w.z, false, 1, w.y);
    braz.push(b);
    boxes.push(...b.boxes);
    for (const c of w.canais) edges.push({ a: w.n, b: c.para, time: c.t, vis: wallChannel(kit, c.pts, w.lado, X) });
  }

  // ══ AS QUATRO GANGORRAS ══
  const C = SALA.calha;
  const BG = new Batch();
  const gangs: Gangorra[] = SALA.gang.map((s, k) =>
    makeGangorra(kit, ctx, M, { a: cell(s.e[0]), b: cell(s.e[1]), ia: s.e[0], ib: s.e[1], tipo: s.t as 'IGUAL' | 'PENDE', baixa: s.baixa, ...C, vira: SALA.vira, oleo: SALA.oleo, seed: 1620 + k * 2, statics: BG }),
  );
  for (const m of BG.flush(kit, false)) m.userData.noCollide = true; // (dentro dos `rects` de cada calha e embaixo do `top` dela, como na s6)
  edges.push(...gangs.map((gg) => gg.edge));
  const touches = (gg: Gangorra, i: number) => gg.o.ia === i || gg.o.ib === i;
  // quando um braseiro pega: as calhas encostadas nele que não vão levar o fogo (descem PARA ele, ou estão virando) se gastam ali (a regra da s6)
  const onLit = (i: number) => {
    for (const gg of gangs) {
      if (!touches(gg, i)) continue;
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      if (gg.low() !== null && gg.edge.a === i) continue;
      grid.cut.add(key);
      gg.spend(i);
    }
  };
  const grid: FireGrid = new FireGrid(
    braz.map((b, i) => ({
      set: (on: boolean, q: boolean) => {
        b.light(on, q);
        if (on) note(`pegou ${i}`);
        if (on && i < 9) onLit(i);
      },
      update: (_dt: number, t: number) => b.update(t),
    })),
    edges,
    SALA.corre,
    () => ctx.sfx('spread'),
  );

  // ══ A PAREDE DA PORTA: ESCREVER sobre o arco, a CÓPIA ao lado, «ACENDER DOIS» e os dois soquetes ══
  const WZ = Z0 + 0.03;
  const PW = SALA.porta;
  const modelo = kit.inscribe({ words: [SALA.alvo], x: PW.modelo[0], y: PW.modelo[1], z: WZ, nx: 0, nz: 1, size: PW.modelo[2], age: 0.15, seed: 1631, frame: true });
  const copia = kit.inscribe({ words: [null], x: PW.copia[0], y: PW.copia[1], z: WZ, nx: 0, nz: 1, size: PW.copia[2], age: 0.15, seed: 1633, frame: true });
  const live = makeLivePanel(copia);
  live.draw([]);
  const frase = kit.inscribe({ words: ['acender', 'n2'], x: PW.frase[0], y: PW.frase[1], z: WZ, nx: 0, nz: 1, size: PW.frase[2], age: 0.2, seed: 1635, lead: true });
  const socks: THREE.MeshBasicMaterial[] = [];
  for (const [sx0, sy0] of PW.soquetes) {
    kit.box(0.3, 0.3, 0.14, kit.stone, sx0, sy0, Z0 + 0.07, false);
    boxes.push({ min: V(sx0 - 0.15, sy0 - 0.15, Z0), max: V(sx0 + 0.15, sy0 + 0.15, Z0 + 0.15) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), m);
    dot.position.set(sx0, sy0, Z0 + 0.145);
    kit.group.add(dot);
    socks.push(m);
  }
  {
    const xs = PW.soquetes.map((s) => s[0]);
    rects.push([Math.min(...xs) - 0.15, Z0 - 0.05, Math.max(...xs) + 0.15, Z0 + 0.15, PW.soquetes[0][1] + 0.15]); // (§124)
  }

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas, das prateleiras e das canaletas de parede) ══
  for (const [sx, z] of [[-1, -2.6], [-1, -15.6], [1, -2.6], [1, -6.8], [1, -16.2]] as const) {
    kit.torch(sx * (X - 0.05), 2.1, z, -sx, 0, z + sx, 0xff9a3c, 30);
    kit.soot(sx * X, 2.6, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.65));
  }
  // ══ A VERGA (vigas retas de pedra, a do capítulo), acima do teto do dado ══
  const BEAM_Y = RH + 0.02;
  for (const zb of [Z0 + 0.3, -14.2, -10.0, -5.8, -1.6]) {
    stoneBeam(kit, B, M, [-X, zb], [X, zb], BEAM_Y, { h: RV - BEAM_Y, w: 0.4, cracks: zb === -10.0 ? [0.4] : [] });
    for (const sx of [-1, 1]) corbel(B, M, sx * X, BEAM_Y, zb, -sx, 0, 0.5);
  }
  // ══ QUEM PASSOU E A ÁGUA DO CAPÍTULO ══
  kit.barrel(4.8, 1.2);
  traces(kit, 1, -4.85, 1.3, { x: -X, z: 1.0, nx: 1, nz: 0 }, 16);
  tideLine(kit, -X, Z1, -X, Z0, 0, 1, 0, 0.5);
  tideLine(kit, X, Z1, X, Z0, 0, -1, 0, 0.5);
  seep(kit, X, RH - 0.05, -15.0, -1, 0, 2.0, 0.5);
  wetPatch(kit, 4.3, 0, -16.4, 0.8, 1.1, 21, 0.3);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O GIZ NO CHÃO (a regra da s13 e da C8: a Casa olha uns pontos em cada vão entre dois braseiros; um risco que passa perto de todos conta) ══
  const GZ = SALA.giz;
  const hu = GZ.meia / P;
  const samples = C8_GAPS.map(([a, b]) => {
    const [ca, ra] = [a % 3, Math.floor(a / 3)];
    const [cb, rb] = [b % 3, Math.floor(b / 3)];
    const diag = ca !== cb && ra !== rb;
    return {
      key: edgeKey(a, b),
      a,
      b,
      pts: (diag ? GZ.diag : GZ.orto).map((s) => {
        const f = hu + (1 - 2 * hu) * s;
        return [(ca + (cb - ca) * f - 1) * P, SALA.zc + (ra + (rb - ra) * f - 1) * P] as [number, number];
      }),
    };
  });
  let gizRev = -1;
  let drawn: typeof samples = [];
  const readChalk = () => {
    if (ctx.chalk.revision === gizRev) return drawn;
    gizRev = ctx.chalk.revision;
    const dots = ctx.chalk.dotsOn(chalkFloor).filter((d) => Math.abs(d.y) < 0.12);
    const L2 = GZ.lat * GZ.lat;
    drawn = samples.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d.x - x) ** 2 + (d.z - z) ** 2 < L2)));
    return drawn;
  };
  const ALVO = glyphPattern(SALA.alvo);
  const ALVO_GAPS = ALVO.l.flatMap((l) => unitGaps(...(l.split('-').map(Number) as [number, number]))).sort().join();

  // ══ O ESTADO ══
  let used = 0; // ignições gastas («ACENDER DOIS»)
  let stopT = 0;
  let failT = -1;
  let solved = false;
  let readT = 0;
  let doorK = 0;
  let releaseDie = false;
  let holdFire = false; // (acabou de acender: o fogo espera o dado voltar à mão, o fim da cena do dado queimando)
  const gate = shotGate(ctx.die);
  // (testes: o que aconteceu e quando, no relógio do jogo; só no modo de desenvolvimento)
  let clock = 0;
  const dieWas: boolean[] = [];
  const log: string[] = [];
  const note = (m: string) => import.meta.env.DEV && log.push(`${clock.toFixed(2)} ${m}`);
  const pontos = () => grid.points().filter((i) => i < 9);
  const fireLines = () => [...grid.burnt].map((k) => k.split('-').map(Number) as [number, number]).filter(([a, b]) => a < 9 && b < 9);
  const allLines = () => {
    const out = fireLines();
    for (const g of readChalk()) if (!out.some(([a, b]) => edgeKey(a, b) === g.key)) out.push([g.a, g.b]);
    return out;
  };
  const resetAll = () => {
    grid.clear();
    for (const gg of gangs) gg.reset();
    used = 0;
    stopT = 0;
    failT = -1;
    readT = 0;
    holdFire = false;
  };
  const syncEdges = () => {
    for (const gg of gangs) {
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      const lo = gg.low();
      if (lo === null) continue;
      gg.edge.b = lo;
      gg.edge.a = lo === gg.o.ia ? gg.o.ib : gg.o.ia;
    }
  };

  const update = (dt: number, t: number) => {
    gate.tick();
    clock += dt;
    const d = ctx.die;
    if (d.state === 'hand') releaseDie = false;
    const quiet = d.face === 3 && d.thrown;
    gangs.forEach((gg, k) => {
      gg.update(dt, t, quiet);
      const on = gg.dieOn() && d.state === 'rest';
      if (import.meta.env.DEV && on && !dieWas[k]) note(`o dado assentou na ${gg.o.ia}-${gg.o.ib}`); // i18n-ok (registro dos testes)
      dieWas[k] = on;
    });
    syncEdges();
    // o fogo (parado durante a cena do dado queimando: o relógio começa com o dado já na mão)
    if (holdFire && d.state === 'hand') {
      holdFire = false;
      note('o dado na mão: o fogo corre'); // i18n-ok (registro dos testes)
    }
    grid.update(holdFire || ctx.paused() ? 0 : dt, t);
    if (solved) {
      readT += dt;
    } else if (failT >= 0) {
      if (!ctx.paused() && failT < 90) failT -= dt;
      const blink = Math.floor(failT * 6) % 2 === 0;
      live.draw(blink ? pontos() : [], blink ? allLines() : [], '#ff8a5a', 0.6);
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        // (o escuro só com o jogador aqui, DESIGN.md §133.2; quem saiu no meio do erro encontra tudo reposto)
        if (ctx.here())
          ctx.blackout(SALA.tempo.escuro, () => {
            resetAll();
            releaseDie = true;
            ctx.sfx('rise');
          });
        else {
          resetAll();
          releaseDie = true;
        }
      }
    } else {
      // acender: duas ignições; a terceira responde com o erro
      braz.forEach((b, i) => {
        if (!b.touched() || !gate.take()) return;
        if (used >= SALA.n) {
          ctx.sfx('error');
          return;
        }
        used++;
        holdFire = true;
        grid.ignite(i);
        note(`acendeu ${i}`);
        ctx.sfx('ignite', `fiop${i}`);
      });
      live.draw(pontos(), allLines(), '#ffb048', 0.3);
      // a leitura: com as duas ignições feitas, 2 s depois de o fogo parar
      if (used >= SALA.n && !grid.running() && !holdFire) {
        if (!ctx.paused()) stopT += dt;
        if (stopT > SALA.tempo.leitura) {
          stopT = 0;
          const linhas = allLines().map(([a, b]) => edgeKey(a, b)).sort().join();
          if (pontos().join() === ALVO.p.join() && linhas === ALVO_GAPS) {
            solved = true;
            ctx.sfx('piece');
            ctx.sfx('door');
            door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
          } else {
            ctx.sfx('error');
            ctx.caption(T('A Casa não aceitou', 'The House did not accept it', 'La Casa no lo aceptó'), T('O fogo e o giz escreveram outra coisa.', 'The fire and the chalk wrote something else.', 'El fuego y la tiza escribieron otra cosa.'), '#cfc6e8');
            failT = SALA.tempo.erro;
          }
        }
      } else stopT = 0;
    }
    if (solved) live.draw(ALVO.p, [[2, 4], [4, 6]], '#ffd36b', 1.2);
    // os soquetes: um aceso a cada ignição; com uma só e o fogo parado, o que falta pisca (a Casa espera a segunda)
    const espera = !solved && failT < 0 && used === 1 && !grid.running() && !holdFire;
    socks.forEach((m, j) => m.color.setHex(solved ? 0xffd36b : j < used ? 0xff7a2e : espera && j === used ? (Math.sin(t * 9) > 0 ? 0x8a3a18 : 0x2a1a14) : 0x2a1a14));
    frase.panels.forEach((p) => {
      const on = solved ? 1 : p.id === 'acender' ? (pontos().length ? 0.7 : 0) : p.id === 'n2' ? used / 2 : 0;
      p.fire = (p.fire ?? 0) + (on - (p.fire ?? 0)) * Math.min(1, dt * 6);
    });
    for (const p of modelo.panels) p.fire = solved && readT > 0.6 ? Math.min(1, (readT - 0.6) * 2) : 0;
    doorK += ((solved && readT > 1.0 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__fioPesado = {
      state: () => ({
        lit: grid.points(),
        burnt: [...grid.burnt],
        cut: [...grid.cut],
        running: grid.running(),
        used,
        hold: holdFire,
        solved,
        fail: failT,
        door: +doorK.toFixed(2),
        giz: readChalk().map((g) => g.key).sort(),
        gangs: gangs.map((gg) => ({ e: [gg.o.ia, gg.o.ib], tau: +gg.tau.toFixed(2), low: gg.low(), edge: [gg.edge.a, gg.edge.b], die: gg.dieOn() })),
        log: log.slice(-30),
        runs: edges.filter((e) => grid.progress(e.a, e.b) > 0 && grid.progress(e.a, e.b) < 1).map((e) => `${e.a}>${e.b}:${grid.progress(e.a, e.b).toFixed(2)}`),
      }),
      cell: (i: number) => cell(i),
      bowl: (i: number) => braz[i].bowl.toArray(),
      aim: (k: number, side: number) => gangs[k].aimPoint(side).toArray(),
      // (os testes riscam o giz do jeito do motor: os pontos do chão por onde a linha passa)
      chalkFloor,
      SALA,
      group: kit.group,
    };

  return {
    chapter: 2,
    name: 'O Fio Pesado',
    // (placeholder do enigmista; o narrador decide: o fogo que desce a parede devagar, sem dizer o que fazer com o tempo)
    subtitle: T('O fogo da parede não tem pressa.', 'The fire on the wall is in no hurry.', 'El fuego de la pared no tiene prisa.'),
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
    ambient: { color: 0x5c7c76, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    sockets: braz.map((b) => b.socket),
    ambience: { size: 0.8, drips: [{ x: 4.3, y: 0, z: -16.4 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...braz.slice(0, 9).map((b) => b.rect as Rect), ...gangs.flatMap((gg) => gg.rects())],
    clampDie(p, vel, e, R) {
      // a pedra da calha é áspera: o dado devagar em cima dela PARA (a regra da s6)
      for (const gg of gangs) {
        const top = gg.top(p.x, p.z);
        if (top === null || p.y > top + R + 0.04) continue;
        if (Math.hypot(vel.x, vel.z) < GRIP) {
          vel.x = 0;
          vel.z = 0;
        }
        break;
      }
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -X + R) {
        p.x = -X + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X - R) {
        p.x = X - R;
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
    groundY: (x, z) => levelY(x, z),
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor(x, z) {
      let y = levelY(x, z);
      for (const gg of gangs) {
        const t = gg.top(x, z);
        if (t !== null && t > y) y = t;
      }
      return y;
    },
    // A MIRA DE FOGO NOS BRASEIROS DE PAREDE (enigmista, 05/12). As cestas de F e G ficam a 2,15 m, acima do olho: mirado nelas, o arremesso
    // reto batia no ferro da cesta e voltava (no navegador só entrava com o dado lançado a ~30° para cima, e um quique na prateleira podia cair
    // no braseiro 6 e gastar uma ignição: um erro de mão que parecia de ideia). Com a mira sobre a cesta, o motor calcula o arco até ela (a regra
    // das cordas da s14 e do elevador) e a mira vira o ícone de acender. Os nove do chão ficam como no capítulo 1 (na altura de sempre).
    fireAim(o, d) {
      if (solved || failT >= 0 || used >= SALA.n) return null;
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      const A = SALA.arco; // (a velocidade e a gravidade do Fogo no motor, PHYS[3]: o verificador confere que são as mesmas)
      for (const w of SALA.parede) {
        if (grid.lit[w.n]) continue;
        const c = braz[w.n].bowl;
        const tt = (c.x - o.x) * d.x + (c.y - o.y) * d.y + (c.z - o.z) * d.z;
        if (!(tt > 0.5 && tt < 9)) continue;
        const lat = Math.hypot(o.x + d.x * tt - c.x, o.y + d.y * tt - c.y, o.z + d.z * tt - c.z);
        if (lat > 0.45 + 0.04 * tt || tt > bt) continue;
        // (só quando o arco do motor, `arcTo`, alcança a cesta saindo da mão: de longe ele não chega, e a mira não promete o que o dado não faz;
        // quem está longe chega perto, ou lança alto, sem ajuda, como no capítulo 1)
        const X = 1.05 * Math.hypot(c.x - o.x - d.x * 0.6, c.z - o.z - d.z * 0.6);
        const dy = c.y + 0.12 - (o.y - 0.26);
        const v2 = A.v * A.v;
        if (v2 * v2 - A.g * (A.g * X * X + 2 * dy * v2) < 0) continue;
        bt = tt;
        best = V(c.x, c.y + 0.12, c.z);
      }
      return best;
    },
    fireNear(p, r) {
      if (solved || failT >= 0 || used >= SALA.n) return null;
      for (const w of SALA.parede) {
        if (grid.lit[w.n]) continue;
        const c = braz[w.n].bowl;
        if (c.distanceTo(p) < r) return V(c.x, c.y + 0.12, c.z);
      }
      return null;
    },
    // o dado de Peso numa calha fica (é ele que a segura); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie:() => !releaseDie && ctx.die.face === 2 && gangs.some((gg) => gg.dieOn()),
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
    },
    skip() {
      // resolvida: as calhas como na resposta (a que pende de volta no sentido dela: o dado foi recolhido), o 2, o 3 e o 6 acesos por F e pela
      // ignição, as canaletas de F queimadas, as calhas que fecharam gastas, ESCREVER na cópia, a porta aberta; sem som
      const sb = SALA.solucao.baixa;
      gangs.forEach((gg, k) => gg.force(SALA.gang[k].t === 'PENDE' ? SALA.gang[k].baixa : sb[k]));
      syncEdges();
      for (const i of [2, 3, 6, NF]) braz[i].light(true, true);
      grid.lit = grid.lit.map((_, i) => [2, 3, 6, NF].includes(i));
      for (const i of [2, 3, 6, NF]) grid.lit[i] = true;
      for (const e of edges) if (e.a === NF) (grid.burnt.add(edgeKey(e.a, e.b)), e.vis?.set(1, true));
      for (const gg of gangs) if ([2, 3, 6].some((i) => touches(gg, i))) grid.cut.add(edgeKey(gg.o.ia, gg.o.ib));
      used = SALA.n;
      solved = true;
      readT = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
