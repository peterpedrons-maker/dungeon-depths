// CAPÍTULO 3 · SALA 11 · PENDURADA (a descida pela parede da fenda, das galerias ao fundo; docs/cap3/planta.md §3–§4; DESIGN.md §205; PUZZLES.md Sala 55;
// `tools/verify_c3_pendurada.mjs`). Só com ?cap3=1. Link de teste: ?cap3=1&ir=pendurada.
// O LUGAR: a parede oeste da fenda, de -30 (o passadiço, onde se entra pela rocha) a -44 (o fundo, a saída para «Cinzas»). O passadiço é uma
// saliência da rocha, com o vazio ao lado e as luzes do fundo lá embaixo. No fim dele, o POÇO da cabine: uma gaiola de ferro PENDURADA numa
// corrente que passa por uma roda no alto; do outro lado da roda, o CESTO do contrapeso, num trilho a leste do poço, sobre o vazio. Na parede do
// poço, dois NICHOS cortados na rocha: A (o banco de quem esperava) e B (uma placa); a grade de cada nicho só abre com a cabine PARADA na frente
// dele. No passadiço, a placa T. As correntes das placas T e B descem pela rocha até o portão do fundo.
// A MÁQUINA (a regra, que não está escrita): a cabine e o cesto são os dois pratos de uma balança; o mais pesado desce, o outro sobe (a cabine na
// altura y, o cesto na altura `cesto.y0 + alto - y`: eles se cruzam no meio do poço). O PAINEL da cabine (ZERO, UM, DOIS e TRÊS) diz quantas pedras
// GRANDE o cesto leva (cada uma pesa 2, como o dado de Peso). A cabine vazia pesa um PEQUENO (1, o bloco preso embaixo dela). Ímpar contra par:
// nunca dá igual. O CHÃO DA CABINE É GRADE: o jogador anda nela, o dado cai pelo vão até o fundo do poço (nada que o dado faça pesa do lado da
// cabine). O dado de Peso pode ir para dentro do cesto, posicionado por cima do guarda-corpo do leste, só quando o cesto passa perto (no meio).
// O ECO do Peso não se mexe (§192): feito com o dado no cesto, fica no trilho do cesto, no ar. O cesto vazio (ZERO) que sobe até ele encosta e
// para: a cabine fica PENDURADA na altura espelhada. É o único jeito de parar a cabine entre o alto e o fundo.
// A IDEIA (DESIGN.md §205): a s9 «Pela Metade» ensinou que o eco no ar segura o que sobe até ele. Aqui o eco não fica do lado da cabine (o chão de
// grade): ele pendura a cabine do OUTRO lado da roda, e na altura espelhada.
// O JULGAMENTO: «Tentar abrir» o portão do fundo. Abre com as duas placas (T e B) afundadas; senão, a recusa (o escuro, a cabine volta ao alto, o
// cesto volta a DOIS, o dado à mão, o jogador ao passadiço).
// A SOLUÇÃO (PUZZLES.md): ZERO no painel (a cabine vazia desce, o cesto sobe); quando os dois se cruzam, o dado de Peso no cesto (a cabine volta a
// subir); diante do nicho B, recolher com o DE NOVO (a cabine fica pendurada ali); o dado na placa B; UM no painel (a cabine sobe ao alto); de lá,
// recolher com o DE NOVO (o eco passa para a placa B); o dado na placa T; ZERO (a cabine vazia desce ao fundo); tentar abrir.
// A FOLHA EM SEGREDO (a p31, do narrador): numa fresta da cantaria entre o nicho A e o nicho B, onde parada nenhuma chega: só pendurando a cabine ali.
// A ARTE é básica e legível (o `cenografo` faz a fina). COORDENADAS (locais; a planta: origem (82,75; 62), a sala anda para o SUL): x para a
// direita de quem olha o sul (o OESTE do mundo: a rocha fica em x > 1,6), z +2 no norte e -22 no sul; y 0 = o fundo (-44 no mundo), o passadiço a
// 14 (-30). Entra-se pela parede oeste (x = 3,25) no alto, por um túnel na rocha; sai-se pela parede sul, no fundo.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { planDoors } from '../plan';
import { makeInscription, type Inscription } from '../inscription';
import { c3Mats, runChain } from './c3kit';
import type { Box, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// `alto`: o passadiço (e a cabine em cima); `rocha`: a face da parede oeste; `passadico`: a saliência; `poco`: o vão da cabine; `cabine`: o chão
// dela (o curso vai de 0 a `alto`), a altura da gaiola, a velocidade (m/s), o peso dela vazia (`base`: o PEQUENO), o vão da grade do chão e a
// altura do guarda-corpo; `pesos`: o dado de Peso e cada pedra do cesto; `painel`: as teclas (quantas pedras) e o número do começo; `paradas`: os
// nichos (o chão de cada um); `nicho`: a caixa deles na rocha; as placas T (no passadiço) e B (no nicho B); `fresta`: a folha em segredo (a altura
// da cabine pendurada para pegá-la); `tol`: o quanto a cabine pode ficar fora do nível de um nicho para a grade abrir; `cesto`: o trilho dele (y0 =
// a bandeja com a cabine no alto; `lastro` = a gaiola das pedras, pendurada embaixo da bandeja); `portao`: as placas que o portão pede.
const SALA = {
  "caixa": { "X0": -3.25, "X1": 3.25, "Z0": -22, "Z1": 2, "H": 24, "entrada": 0, "porta": -0.25 },
  "alto": 14,
  "rocha": 1.6,
  "passadico": { "x0": -0.4, "x1": 1.6, "z0": -13.0, "z1": 2 },
  "poco": { "x0": -0.6, "x1": 1.6, "z0": -15.2, "z1": -13.0 },
  "cabine": { "x0": -0.5, "x1": 1.5, "z0": -15.1, "z1": -13.1, "alta": 2.4, "v": 0.6, "base": 1, "grade": 0.5, "trilho": 1.05 },
  "pesos": { "dado": 2, "pedra": 2 },
  "painel": { "teclas": [0, 1, 2, 3], "k0": 2 },
  "paradas": [
    { "id": "A", "y": 11.0, "tem": "banco" },
    { "id": "B", "y": 7.0, "tem": "placa" }
  ],
  "nicho": { "x0": 1.6, "x1": 3.1, "z0": -15.0, "z1": -13.2, "alto": 2.2 },
  "placaT": { "x": 0.5, "z": -11.9, "meia": 0.6 },
  "placaB": { "x": 2.45, "z": -14.1, "meia": 0.55 },
  "fresta": { "y": 8.75, "x": 1.75, "z": -14.55 },
  "tol": 0.45,
  "cesto": { "x0": -1.75, "x1": -0.85, "z0": -15.15, "z1": -14.25, "y0": 1.4, "piso": 0, "lastro": 1.2 },
  "portao": { "placas": ["T", "B"] }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const ALTO = SALA.alto;
const RX = SALA.rocha;
const PAS = SALA.passadico;
const POCO = SALA.poco;
const CAB = SALA.cabine;
const NI = SALA.nicho;
const CE = SALA.cesto;
const TOL = SALA.tol;
const SOMA = ALTO + CE.y0; // a cabine em y, a bandeja do cesto em SOMA - y
const PAR = Object.fromEntries(SALA.paradas.map((p) => [p.id, p])) as Record<'A' | 'B', (typeof SALA.paradas)[number]>;
const PAGE = 'p31'; // (a folha em segredo: o texto é do narrador, em story/herpages.ts; ela só aparece quando ele a escrever)
const TECLAS = SALA.painel.teclas;
const NUM = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];
const CX = (CAB.x0 + CAB.x1) / 2;
const CZ = (CAB.z0 + CAB.z1) / 2;
const KX = (CE.x0 + CE.x1) / 2; // o meio do cesto
const KZ = (CE.z0 + CE.z1) / 2;
// a RODA, no alto, com o eixo norte-sul: a corrente da cabine desce do lado oeste dela (pela canga, no teto da cabine) e a do cesto do lado leste
const RODA = { x: (CX + KX) / 2, y: ALTO + 3.6, z: KZ, r: (CX - KX) / 2 };
const POCO_FUNDO = -0.6; // (o fosso embaixo da cabine: o dado que cai pela grade para aqui)

export function buildC3Pendurada(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Pendurada'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'B' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'R' as const, at: SALA.caixa.entrada } : PD.entry;
  const iron = M.iron;
  const ironHi = M.chain;
  const NY = SALA.paradas.map((p) => p.y);

  // ══ O FUNDO (o chão da fenda) E A ROCHA ══
  kit.add(floorPlane(X0 - 2, RX, Z0, POCO.z0, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0 - 2, POCO.x0, POCO.z0, PAS.z0, 0, M.floor, 2 * ST));
  kit.add(floorPlane(X0 - 2, PAS.x0, PAS.z0, Z1, 0, M.floor, 2 * ST));
  const rockGeos: THREE.BufferGeometry[] = [];
  const sheet = (origin: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, lu: number, lv: number, seed: number, flip = false, cell = 0.7, amp = 0.3) =>
    rockGeos.push(rockSheet({ origin, u, v, lu, lv, cell, amp, freq: 0.5, seed, flip }));
  // a face da rocha a oeste (x = RX), fora do poço (onde ela é forrada de cantaria) e da boca do túnel. (As folhas ficam um palmo para dentro da
  // rocha, `RF`: o relevo delas avança até o plano da colisão e não passa dele)
  const RF = 0.4;
  sheet(V(RX + RF, 0, POCO.z0), V(0, 0, -1), V(0, 1, 0), POCO.z0 - Z0, H, 1101, true);
  sheet(V(RX + RF, ALTO + 2.8, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - POCO.z1, H - ALTO - 2.8, 1102, true);
  sheet(V(RX + RF, ALTO, -1.25), V(0, 0, -1), V(0, 1, 0), -1.25 - POCO.z1, 2.8, 1103, true, 0.6, 0.2);
  sheet(V(RX + RF, ALTO, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - 1.25, 2.8, 1104, true, 0.6, 0.2);
  // a SALIÊNCIA do passadiço: um contraforte de rocha do fundo até ele (a face leste e a sul)
  sheet(V(PAS.x0 + RF, 0, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - PAS.z0, ALTO - 0.4, 1105, true, 0.8, 0.35);
  sheet(V(PAS.x0, 0, PAS.z0 + RF), V(1, 0, 0), V(0, 1, 0), RX - PAS.x0, ALTO - 0.4, 1106, true, 0.6, 0.15);
  // a parede leste da fenda (do outro lado do vazio, fora da caixa da sala: só se vê), o teto de rocha e o desmoronado ao norte
  sheet(V(X0 - 2, 0, Z1), V(0, 0, -1), V(0, 1, 0), Z1 - Z0, H, 1107, false, 1.0, 0.6);
  sheet(V(X0 - 2, H, Z1), V(1, 0, 0), V(0, 0, -1), RX - X0 + 2, Z1 - Z0, 1108, true, 1.2, 0.6);
  sheet(V(X0 - 2, 0, Z1 + RF), V(1, 0, 0), V(0, 1, 0), PAS.x0 - X0 + 2, H, 1109, true, 0.9, 0.5);
  sheet(V(PAS.x1, ALTO, Z1 + RF), V(-1, 0, 0), V(0, 1, 0), PAS.x1 - PAS.x0, H - ALTO, 1110, false, 0.9, 0.4);
  // (o vão entre as folhas e o plano da colisão: a pedra lisa de fundo, para não se ver através na quina)
  for (const [x, z, w, d, y0, h] of [[RX + RF / 2, (Z0 + POCO.z0) / 2, RF, POCO.z0 - Z0, 0, H], [RX + RF / 2, (POCO.z1 - 0.95) / 2, RF, -0.95 - POCO.z1, ALTO, H - ALTO], [RX + RF / 2, (0.95 + Z1) / 2, RF, Z1 - 0.95, ALTO, H - ALTO], [RX + RF / 2, 0, RF, 1.9, ALTO + 2.9, H - ALTO - 2.9], [(X0 - 2 + RX) / 2, Z1 + RF / 2, RX - X0 + 2, RF, 0, H], [PAS.x0 + RF / 2, (PAS.z0 + Z1) / 2, RF, Z1 - PAS.z0, 0, ALTO - 0.4], [(PAS.x0 + RX) / 2, PAS.z0 + RF / 2, RX - PAS.x0, RF, 0, ALTO - 0.4]] as const)
    B.stone(w, h, d, M.rockDark, x, y0 + h / 2, z);
  {
    const m = mergeInto(rockGeos, M.rock);
    m.userData.noPlan = true;
    kit.group.add(m);
  }
  // o entulho do fundo e o desmoronado ao norte (cortam a vista da fenda que continua: a s9 fica lá)
  {
    const g: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const r = (n: number) => {
        const v = Math.sin((k + 3) * n * 12.9898) * 43758.5;
        return v - Math.floor(v);
      };
      const s = 0.5 + r(3) * 0.9;
      g.push(rockMass({ x: X0 - 1.6 + r(1) * 1.2, y: s * 0.3, z: Z1 - 1 - r(2) * 18, w: s * 1.3, h: s * 0.8, d: s, seed: 1120 + k, amp: 0.12 }));
    }
    g.push(rockMass({ x: (X0 + PAS.x0) / 2 - 1, y: 2.5, z: Z1 + 0.6, w: PAS.x0 - X0 + 3, h: 5.5, d: 2.2, seed: 1131, amp: 0.3, round: 0.5 }));
    const m = mergeInto(g, M.rockDark);
    m.userData.noPlan = true;
    kit.group.add(m);
  }

  // ══ O PASSADIÇO (14 m acima do fundo) ══
  kit.add(floorPlane(PAS.x0, PAS.x1, PAS.z0, PAS.z1, ALTO, M.floor, 2 * ST));
  // a borda de pedra lavrada e o guarda-corpo de ferro sobre o vazio (o vazio ao lado; não se cai daqui)
  B.stone(0.3, 0.16, PAS.z1 - PAS.z0, M.dressed, PAS.x0 + 0.15, ALTO - 0.08, (PAS.z0 + PAS.z1) / 2);
  for (let z = PAS.z1 - 0.6; z > PAS.z0 + 0.2; z -= 1.6) B.stone(0.06, 1.0, 0.06, iron, PAS.x0 + 0.12, ALTO + 0.5, z);
  B.stone(0.06, 0.06, PAS.z1 - PAS.z0 - 0.4, ironHi, PAS.x0 + 0.12, ALTO + 1.0, (PAS.z0 + PAS.z1) / 2);
  B.stone(0.04, 0.04, PAS.z1 - PAS.z0 - 0.4, ironHi, PAS.x0 + 0.12, ALTO + 0.55, (PAS.z0 + PAS.z1) / 2);
  boxes.push({ min: V(PAS.x0, ALTO, PAS.z0), max: V(PAS.x0 + 0.2, ALTO + 1.05, PAS.z1) });
  rects.push([X0 - 2, PAS.z0, PAS.x0 + 0.15, Z1 + 1, undefined, ALTO - 0.5]);
  // o TÚNEL da entrada (pela rocha, até a parede oeste da sala)
  {
    const tz = 0.95;
    kit.add(floorPlane(RX, X1, -tz, tz, ALTO, M.floor, 2 * ST));
    B.stone(X1 - RX, 2.9, 0.3, M.dressed, (RX + X1) / 2, ALTO + 1.45, -tz - 0.15);
    B.stone(X1 - RX, 2.9, 0.3, M.dressed, (RX + X1) / 2, ALTO + 1.45, tz + 0.15);
    B.stone(X1 - RX, 0.3, 2 * tz + 0.6, M.dressed, (RX + X1) / 2, ALTO + 2.95, 0);
    B.stone(0.35, 0.35, 2 * tz + 0.9, M.dressed, RX + 0.17, ALTO + 2.75, 0); // (a verga)
  }
  // as mísulas embaixo da beira (a obra que segura o passadiço sobre o vazio)
  for (let z = PAS.z1 - 1.5; z > PAS.z0; z -= 3.2) for (const [d, h, yy] of [[0.5, 0.25, 0], [0.35, 0.22, -0.24], [0.2, 0.2, -0.46]] as const) B.stone(d, h, 0.45, M.dressed, PAS.x0 - d / 2 + 0.05, ALTO - 0.3 + yy, z);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: 3.2, y0: ALTO, wallMat: M.dressed, uvScale: ST, thick: 0.3, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });

  // ══ O POÇO: a cantaria da parede, os nichos e a fresta ══
  {
    const zs = [POCO.z0, NI.z0, NI.z1, POCO.z1];
    for (const [za, zb] of [[zs[0], zs[1]], [zs[2], zs[3]]]) B.stone(0.3, ALTO + 4.6 - POCO_FUNDO, zb - za, M.wall, RX + 0.15, (ALTO + 4.6 + POCO_FUNDO) / 2, (za + zb) / 2);
    const cuts = [...NY].sort((a, b) => a - b);
    let y = POCO_FUNDO;
    for (const c of cuts) {
      if (c - y > 0.01) B.stone(0.3, c - y, NI.z1 - NI.z0, M.wall, RX + 0.15, (y + c) / 2, (NI.z0 + NI.z1) / 2);
      y = c + NI.alto;
    }
    B.stone(0.3, ALTO + 4.6 - y, NI.z1 - NI.z0, M.wall, RX + 0.15, (y + ALTO + 4.6) / 2, (NI.z0 + NI.z1) / 2);
  }
  // o fosso embaixo da cabine (a grade do chão dela deixa o dado cair até aqui)
  {
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(POCO.x1 - POCO.x0, POCO.z1 - POCO.z0), new THREE.MeshLambertMaterial({ color: 0x0a0c10 }));
    pit.rotation.x = -Math.PI / 2;
    pit.position.set((POCO.x0 + POCO.x1) / 2, POCO_FUNDO, (POCO.z0 + POCO.z1) / 2);
    kit.add(pit);
  }
  for (const p of SALA.paradas) {
    const cz = (NI.z0 + NI.z1) / 2;
    const w = NI.z1 - NI.z0;
    B.stone(NI.x1 - NI.x0, 0.2, w, M.dressed, (NI.x0 + NI.x1) / 2, p.y - 0.1, cz);
    B.stone(0.2, NI.alto, w, M.wall, NI.x1 + 0.1, p.y + NI.alto / 2, cz);
    B.stone(NI.x1 - NI.x0, NI.alto, 0.2, M.wall, (NI.x0 + NI.x1) / 2, p.y + NI.alto / 2, NI.z0 - 0.1);
    B.stone(NI.x1 - NI.x0, NI.alto, 0.2, M.wall, (NI.x0 + NI.x1) / 2, p.y + NI.alto / 2, NI.z1 + 0.1);
    B.stone(NI.x1 - NI.x0 + 0.2, 0.2, w + 0.4, M.dressed, (NI.x0 + NI.x1) / 2 + 0.1, p.y + NI.alto + 0.1, cz);
    B.stone(0.34, 0.12, w + 0.3, M.dressed, RX + 0.05, p.y - 0.06, cz); // (a soleira, que avança sobre o poço)
    boxes.push({ min: V(NI.x0, p.y - 0.3, NI.z0), max: V(NI.x1 + 0.3, p.y, NI.z1) });
    kit.light((NI.x0 + NI.x1) / 2, p.y + 1.8, cz, 0x6b7a96, 2.2); // (um frio fraco dentro: o nicho lê da cabine)
  }
  // A: o banco de quem esperava (e a lanterna velha, apagada, num prego)
  {
    const p = PAR.A;
    B.stone(0.45, 0.45, NI.z1 - NI.z0 - 0.3, M.dressed, NI.x1 - 0.25, p.y + 0.22, (NI.z0 + NI.z1) / 2);
    boxes.push({ min: V(NI.x1 - 0.5, p.y, NI.z0 + 0.1), max: V(NI.x1, p.y + 0.45, NI.z1 - 0.1) });
    B.stone(0.18, 0.26, 0.18, iron, NI.x1 - 0.12, p.y + 1.6, NI.z1 - 0.35);
    B.stone(0.12, 0.16, 0.12, lambert(null, 0x2a2420), NI.x1 - 0.12, p.y + 1.6, NI.z1 - 0.35);
  }
  // a FRESTA (a folha em segredo): uma rachadura funda na cantaria, entre A e B; o papel no fundo dela só se alcança com a cabine parada ali
  const FR = SALA.fresta;
  {
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.95), new THREE.MeshBasicMaterial({ color: 0x040507 }));
    slit.position.set(RX - 0.005, FR.y + 1.1, FR.z);
    slit.rotation.y = -Math.PI / 2;
    slit.userData.noPlan = true;
    kit.group.add(slit);
    for (const [dy, dz, w] of [[0.62, 0.05, 0.1], [-0.6, -0.04, 0.08], [0.8, 0.09, 0.05]] as const) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.25), new THREE.MeshBasicMaterial({ color: 0x0b0d12 }));
      c.position.set(RX - 0.006, FR.y + 1.1 + dy, FR.z + dz);
      c.rotation.set(0, -Math.PI / 2, dz * 3);
      c.userData.noPlan = true;
      kit.group.add(c);
    }
  }
  // as GRADES dos nichos (abertas só com a cabine parada na frente; fechadas, o dado não passa)
  const grades = SALA.paradas.map((p) => {
    const g = new THREE.Group();
    for (let z = NI.z0 + 0.12; z < NI.z1 - 0.05; z += 0.2) g.add(stoneBox(0.035, NI.alto - 0.15, 0.035, iron, 0, (NI.alto - 0.15) / 2, z));
    for (const yy of [0.12, NI.alto - 0.25]) g.add(stoneBox(0.05, 0.06, NI.z1 - NI.z0, iron, 0, yy, (NI.z0 + NI.z1) / 2));
    g.position.set(RX + 0.04, p.y, 0);
    kit.group.add(g);
    const box: Box = { min: V(RX, p.y, NI.z0), max: V(RX + 0.12, p.y + NI.alto, NI.z1) };
    boxes.push(box);
    return { id: p.id, y: p.y, g, box, k: 0 };
  });

  // ══ AS PLACAS: B (no nicho B) e T (no passadiço) ══
  const placaB = makePlate(kit, ctx, { x: SALA.placaB.x, z: SALA.placaB.z, y: PAR.B.y, half: SALA.placaB.meia, batch: B });
  boxes.push(...placaB.boxes);
  const placaT = makePlate(kit, ctx, { x: SALA.placaT.x, z: SALA.placaT.z, y: ALTO, half: SALA.placaT.meia, batch: B });
  boxes.push(...placaT.boxes);

  // ══ AS CORRENTES DAS PLACAS ATÉ O PORTÃO (pela face da rocha; correm quando a placa afunda) ══
  const PORTAO = { x: ex.at, y: 4.2 };
  const correnteT = runChain(kit, ironHi, { max: 220 });
  const correnteB = runChain(kit, ironHi, { max: 180 });
  const ptsT = [V(SALA.placaT.x + SALA.placaT.meia - 0.05, ALTO + 0.06, SALA.placaT.z), V(RX - 0.04, ALTO + 0.06, SALA.placaT.z), V(RX - 0.04, PORTAO.y + 0.35, SALA.placaT.z), V(RX - 0.04, PORTAO.y + 0.35, Z0 + 0.5), V(PORTAO.x + 0.3, PORTAO.y + 0.35, Z0 + 0.3)];
  const ptsB = [V(RX - 0.04, PAR.B.y - 0.2, NI.z0 - 0.35), V(RX - 0.04, PORTAO.y, NI.z0 - 0.35), V(RX - 0.04, PORTAO.y, Z0 + 0.5), V(PORTAO.x - 0.3, PORTAO.y, Z0 + 0.3)];
  for (const p of [ptsT[1], ptsT[2], ptsT[3], ptsB[0], ptsB[1], ptsB[2]]) B.stone(0.06, 0.14, 0.14, iron, RX - 0.02, p.y, p.z);
  // a caixa das travas, em cima do portão (as duas correntes entram nela)
  B.stone(1.7, 0.75, 0.4, M.dressed, PORTAO.x, PORTAO.y + 0.15, Z0 + 0.2);
  for (const dx of [-0.3, 0.3]) {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshBasicMaterial({ color: 0x030405 }));
    h.position.set(PORTAO.x + dx, PORTAO.y + (dx > 0 ? 0.35 : 0), Z0 + 0.41);
    h.userData.noPlan = true;
    kit.group.add(h);
  }

  // ══ O PORTÃO (a porta da saída, no fundo) ══
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: 6, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  // a parede sul acima do portão, até o teto de rocha (a fenda segue para o sul atrás dela: «Cinzas»)
  B.stone(X1 - X0 + 4, H - 6, 0.45, M.rockDark, (X0 + X1) / 2 - 2, 6 + (H - 6) / 2, Z0 - 0.225);

  // ══ O TRILHO DO CESTO, A RODA E AS GRADES DO POÇO ══
  for (const x of [CE.x0, CE.x1]) for (const z of [CE.z0, CE.z1]) B.stone(0.08, ALTO + 3.4, 0.08, iron, x, (ALTO + 3.4) / 2, z);
  B.stone(CE.x1 - CE.x0, 0.2, CE.z1 - CE.z0, M.dressed, KX, 0.1, KZ); // (o batente do fundo)
  for (const x of [CE.x0, CE.x1]) for (const z of [CE.z0, CE.z1]) boxes.push({ min: V(x - 0.05, 0, z - 0.05), max: V(x + 0.05, ALTO + 3.4, z + 0.05) });
  rects.push([CE.x0 - 0.15, CE.z0 - 0.15, CE.x1 + 0.15, CE.z1 + 0.15]);
  // a viga da roda, cravada na rocha, e a roda (gira com a corrente)
  B.stone(RX - CE.x0 + 0.8, 0.35, 0.4, M.dressed, (CE.x0 - 0.4 + RX + 0.4) / 2, RODA.y + 1.15, RODA.z);
  for (const dz of [-0.18, 0.18]) B.stone(0.1, 1.0, 0.06, iron, RODA.x, RODA.y + 0.55, RODA.z + dz);
  const roda = new THREE.Group();
  {
    roda.add(new THREE.Mesh(new THREE.TorusGeometry(RODA.r, 0.06, 6, 24), iron));
    for (let k = 0; k < 6; k++) {
      const s = stoneBox(0.05, 2 * RODA.r, 0.05, iron, 0, 0, 0);
      s.rotation.z = (k * Math.PI) / 6;
      roda.add(s);
    }
    roda.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 8).rotateX(Math.PI / 2), ironHi));
  }
  roda.position.set(RODA.x, RODA.y, RODA.z);
  kit.group.add(roda);
  // as grades do poço: no alto, entre o passadiço e o poço (abre com a cabine no alto); no fundo, a do sul (abre com a cabine no fundo) e a do
  // leste (fixa)
  const gradeBars = (w: number, h: number, alongX: boolean) => {
    const g = new THREE.Group();
    for (let s = 0.1; s < w - 0.05; s += 0.18) g.add(stoneBox(0.035, h, 0.035, iron, alongX ? s : 0, h / 2, alongX ? 0 : s));
    for (const yy of [0.15, h - 0.1]) g.add(stoneBox(alongX ? w : 0.05, 0.06, alongX ? 0.05 : w, iron, alongX ? w / 2 : 0, yy, alongX ? 0 : w / 2));
    kit.group.add(g);
    return g;
  };
  const gradeAlto = gradeBars(POCO.x1 - POCO.x0, 2.2, true);
  gradeAlto.position.set(POCO.x0, ALTO, POCO.z1 + 0.04);
  const boxAlto: Box = { min: V(POCO.x0, ALTO, POCO.z1), max: V(POCO.x1, ALTO + 2.3, POCO.z1 + 0.1) };
  boxes.push(boxAlto);
  const gradeFundo = gradeBars(POCO.x1 - POCO.x0, 2.2, true);
  gradeFundo.position.set(POCO.x0, 0, POCO.z0 - 0.04);
  const boxFundo: Box = { min: V(POCO.x0, 0, POCO.z0 - 0.1), max: V(POCO.x1, 2.3, POCO.z0) };
  boxes.push(boxFundo);
  gradeBars(POCO.z1 - POCO.z0, 2.2, false).position.set(POCO.x0 - 0.04, 0, POCO.z0);
  boxes.push({ min: V(POCO.x0 - 0.1, POCO_FUNDO, POCO.z0), max: V(POCO.x0, 2.3, POCO.z1) });
  for (const z of [POCO.z0 + 0.15, POCO.z1 - 0.15]) B.stone(0.08, ALTO + 3 - POCO_FUNDO, 0.08, iron, RX - 0.05, (ALTO + 3 + POCO_FUNDO) / 2, z);

  // ══ A CABINE (o chão é GRADE: o dado cai pelo vão) ══
  const cab = new THREE.Group();
  kit.group.add(cab);
  const cabSurf: THREE.Object3D[] = [];
  const CWID = CAB.x1 - CAB.x0;
  const CDEP = CAB.z1 - CAB.z0;
  {
    // a moldura do chão e as barras da grade (o vão entre elas é maior que o dado)
    for (const z of [CAB.z0 + 0.04, CAB.z1 - 0.04]) cab.add(stoneBox(CWID, 0.08, 0.08, iron, CX, -0.04, z));
    for (const x of [CAB.x0 + 0.04, CAB.x1 - 0.04]) cab.add(stoneBox(0.08, 0.08, CDEP, iron, x, -0.04, CZ));
    const nb = Math.max(2, Math.round(CWID / (CAB.grade + 0.06)));
    for (let k = 1; k < nb; k++) cab.add(stoneBox(0.06, 0.07, CDEP - 0.08, iron, CAB.x0 + (CWID * k) / nb, -0.035, CZ));
    // (a mira acerta o chão da cabine num plano invisível: quem posiciona o dado nela o vê cair pela grade)
    const alvo = new THREE.Mesh(new THREE.PlaneGeometry(CWID, CDEP), new THREE.MeshBasicMaterial({ visible: false }));
    alvo.rotation.x = -Math.PI / 2;
    alvo.position.set(CX, 0.0, CZ);
    alvo.userData.noPlan = true;
    cab.add(alvo);
    cabSurf.push(alvo);
    // os quatro esteios, o teto de grade e a canga da corrente
    for (const x of [CAB.x0 + 0.04, CAB.x1 - 0.04]) for (const z of [CAB.z0 + 0.04, CAB.z1 - 0.04]) cab.add(stoneBox(0.08, CAB.alta, 0.08, iron, x, CAB.alta / 2, z));
    for (const z of [CAB.z0 + 0.04, CAB.z1 - 0.04]) cab.add(stoneBox(CWID, 0.08, 0.08, iron, CX, CAB.alta, z));
    for (const x of [CAB.x0 + 0.04, CAB.x1 - 0.04]) cab.add(stoneBox(0.08, 0.08, CDEP, iron, x, CAB.alta, CZ));
    for (let k = 1; k < 5; k++) cab.add(stoneBox(0.04, 0.04, CDEP, iron, CAB.x0 + (CWID * k) / 5, CAB.alta + 0.02, CZ));
    cab.add(stoneBox(0.14, 0.18, 0.14, ironHi, RODA.x + RODA.r, CAB.alta + 0.12, KZ)); // (a canga)
    cab.add(stoneBox(CWID, 0.06, 0.06, iron, CX, CAB.alta + 0.05, KZ));
    // o guarda-corpo do leste (sobre o vazio e o trilho do cesto)
    for (const yy of [0.5, CAB.trilho]) cab.add(stoneBox(0.05, 0.05, CDEP, ironHi, CAB.x0 + 0.03, yy, CZ));
    for (let z = CAB.z0 + 0.4; z < CAB.z1 - 0.2; z += 0.4) cab.add(stoneBox(0.03, CAB.trilho, 0.03, iron, CAB.x0 + 0.03, CAB.trilho / 2, z));
    // os lados norte e sul: guarda-corpo com um vão de 1 m no meio (a porta: no alto abre para o passadiço, no fundo para o sul)
    for (const z of [CAB.z0 + 0.03, CAB.z1 - 0.03])
      for (const [xa, xb] of [[CAB.x0, CX - 0.5], [CX + 0.5, CAB.x1]]) for (const yy of [0.5, CAB.trilho]) cab.add(stoneBox(xb - xa, 0.05, 0.05, ironHi, (xa + xb) / 2, yy, z));
    // o PEQUENO preso EMBAIXO da grade (a cabine vazia pesa um PEQUENO: o bloco escuro com a cinta de ferro, visto entre as barras)
    cab.add(stoneBox(0.3, 0.26, 0.3, M.rockDark, CX, -0.24, CZ));
    cab.add(stoneBox(0.34, 0.05, 0.34, iron, CX, -0.2, CZ));
    for (const dx of [-0.16, 0.16]) cab.add(stoneBox(0.04, 0.22, 0.04, iron, CX + dx, -0.12, CZ));
    // a lanterna da cabine (no canto do guarda-corpo)
    cab.add(stoneBox(0.14, 0.2, 0.14, iron, CAB.x1 - 0.12, CAB.alta - 0.35, CAB.z0 + 0.12));
  }
  const lanternaE = kit.light(CAB.x1 - 0.12, ALTO + CAB.alta - 0.4, CAB.z0 + 0.12, 0xffc27a, 9);
  {
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd38a }));
    glow.position.set(CAB.x1 - 0.12, CAB.alta - 0.38, CAB.z0 + 0.12);
    cab.add(glow);
  }
  kit.surfaces.push(...cabSurf);
  // as caixas do dado na cabine (andam com ela): o guarda-corpo do leste, os lados norte e sul fora do vão, o teto (o chão NÃO: é grade)
  const cabBoxes = [
    { min: V(CAB.x0 - 0.04, 0, CAB.z0), max: V(CAB.x0 + 0.06, CAB.trilho, CAB.z1) },
    { min: V(CAB.x0, CAB.alta - 0.05, CAB.z0), max: V(CAB.x1, CAB.alta + 0.1, CAB.z1) },
    { min: V(CAB.x0, 0, CAB.z1 - 0.06), max: V(CX - 0.5, CAB.trilho, CAB.z1 + 0.04) },
    { min: V(CX + 0.5, 0, CAB.z1 - 0.06), max: V(CAB.x1, CAB.trilho, CAB.z1 + 0.04) },
    { min: V(CAB.x0, 0, CAB.z0 - 0.04), max: V(CX - 0.5, CAB.trilho, CAB.z0 + 0.06) },
    { min: V(CX + 0.5, 0, CAB.z0 - 0.04), max: V(CAB.x1, CAB.trilho, CAB.z0 + 0.06) },
  ].map((b) => ({ b: { min: b.min.clone(), max: b.max.clone() }, y0: b.min.y, y1: b.max.y }));
  boxes.push(...cabBoxes.map((c) => c.b));

  // ══ O PAINEL (no guarda-corpo do leste, na ponta norte): ZERO, UM, DOIS, TRÊS ══
  // (uma tábua de ferro em pé, de frente para dentro da cabine: em cima de cada tecla, o número talhado; a tecla escolhida fica afundada)
  const PN = { x: CAB.x0 + 0.1, y: 1.2, z: CAB.z1 - 0.5, n: V(1, 0, 0), passo: 0.2 };
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.86), lambert(null, 0x2d3140));
  tampo.position.set(PN.x - 0.03, PN.y, PN.z);
  cab.add(tampo);
  cab.add(stoneBox(0.06, PN.y - 0.25, 0.06, iron, PN.x - 0.04, (PN.y - 0.25) / 2, PN.z));
  kit.surfaces.push(tampo);
  const keyPos = (i: number) => V(PN.x + 0.02, PN.y - 0.12, PN.z + (i - (TECLAS.length - 1) / 2) * PN.passo);
  const teclas = TECLAS.map((n, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.15), lambert(null, 0x6a7080));
    const p = keyPos(i);
    m.position.copy(p);
    cab.add(m);
    return { n, m, p };
  });
  // os glifos das teclas (talhados, com a moldura de rótulo), em cima de cada uma: dentro do grupo da cabine, e o centro deles anda com ela
  const glifos: { ins: Inscription; c: THREE.Vector3 }[] = teclas.map((t, i) => {
    const ins = makeInscription(cab, { words: [NUM[t.n]], x: PN.x + 0.005, y: PN.y + 0.1, z: t.p.z, nx: 1, nz: 0, size: 0.12, frame: true, age: 0.15, seed: 1150 + i }, []);
    kit.inscriptions.push(ins);
    return { ins, c: ins.center.clone() };
  });

  // ══ O CESTO DO CONTRAPESO: a bandeja (onde o dado pode ir) e, embaixo dela, a gaiola do lastro com as pedras GRANDE que o painel pede ══
  const cesto = new THREE.Group();
  kit.group.add(cesto);
  const CW_ = CE.x1 - CE.x0 - 0.1;
  const CD_ = CE.z1 - CE.z0 - 0.1;
  {
    // a bandeja (o fundo dela no y 0 do grupo) e a borda baixa
    cesto.add(stoneBox(CW_, 0.06, CD_, iron, 0, -0.03, 0));
    for (const s of [-1, 1]) {
      cesto.add(stoneBox(CW_, 0.3, 0.04, iron, 0, 0.15, (s * CD_) / 2));
      cesto.add(stoneBox(0.04, 0.3, CD_, iron, (s * CW_) / 2, 0.15, 0));
    }
    // a alça e o olhal da corrente
    cesto.add(stoneBox(0.04, 0.7, 0.04, iron, -CW_ / 2 + 0.02, 0.35, 0));
    cesto.add(stoneBox(0.04, 0.7, 0.04, iron, CW_ / 2 - 0.02, 0.35, 0));
    cesto.add(stoneBox(CW_, 0.05, 0.05, ironHi, 0, 0.72, 0));
    // a gaiola do lastro, pendurada embaixo
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) cesto.add(stoneBox(0.04, CE.lastro, 0.04, iron, (dx * CW_) / 2 - dx * 0.04, -CE.lastro / 2, (dz * CD_) / 2 - dz * 0.04));
    cesto.add(stoneBox(CW_ - 0.06, 0.05, CD_ - 0.06, iron, 0, -CE.lastro, 0));
  }
  const pedrasMat = lambert(null, 0x8c8a80);
  const pedras = [0, 1, 2].map((k) => {
    const s = stoneBox(CW_ - 0.2, 0.32, CD_ - 0.2, pedrasMat, 0, -CE.lastro + 0.2 + k * 0.36, 0);
    cesto.add(s);
    return s;
  });
  const bandejaSurf = new THREE.Mesh(new THREE.PlaneGeometry(CW_, CD_), new THREE.MeshBasicMaterial({ visible: false }));
  bandejaSurf.rotation.x = -Math.PI / 2;
  bandejaSurf.position.y = 0.005;
  bandejaSurf.userData.noPlan = true;
  cesto.add(bandejaSurf);
  kit.surfaces.push(bandejaSurf);
  // as caixas do dado na bandeja (andam com ela): as quatro bordas e o lastro embaixo
  const cestoBoxes = [
    { min: V(CE.x0, 0, CE.z0), max: V(CE.x1, 0.32, CE.z0 + 0.08) },
    { min: V(CE.x0, 0, CE.z1 - 0.08), max: V(CE.x1, 0.32, CE.z1) },
    { min: V(CE.x0, 0, CE.z0), max: V(CE.x0 + 0.08, 0.32, CE.z1) },
    { min: V(CE.x1 - 0.08, 0, CE.z0), max: V(CE.x1, 0.32, CE.z1) },
    { min: V(CE.x0, -CE.lastro, CE.z0), max: V(CE.x1, -0.06, CE.z1) },
  ].map((b) => ({ b: { min: b.min.clone(), max: b.max.clone() }, y0: b.min.y, y1: b.max.y }));
  boxes.push(...cestoBoxes.map((c) => c.b));

  // ══ AS CORRENTES DA RODA (correm de verdade) ══
  const chCab = runChain(kit, ironHi, { max: 160, link: 0.16, thick: 0.035 });
  const chCe = runChain(kit, ironHi, { max: 160, link: 0.16, thick: 0.035 });

  // ══ A LUZ ══
  kit.torch(RX - 0.05, ALTO + 2.2, -4.5, -1, 0, 0.4);
  kit.torch(RX - 0.05, ALTO + 2.2, -10.6, -1, 0, 1.3);
  // as luzes do fundo (o que se vê lá embaixo do passadiço) e o frio da fenda
  kit.torch(RX - 0.05, 2.3, -19.5, -1, 0, 2.1);
  kit.torch(X0 + 0.3, 2.3, -19.5, 1, 0, 0.9);
  kit.light(-1.5, 2.0, -8, 0x53627c, 6);
  kit.light(-1.5, 9.0, -14, 0x3c4960, 7);
  kit.light(-2.0, 16.0, -6, 0x3c4960, 6);
  kit.light(KX - 0.6, 7.6, KZ, 0x76849c, 5); // (o meio do poço, onde a cabine e o cesto se cruzam: o cesto precisa ler)

  // ══ O ESTADO ══
  let cabY = ALTO; // o chão da cabine
  let K = SALA.painel.k0; // quantas pedras no cesto
  let mov = 0; // +1 a cabine subindo, -1 descendo, 0 parada
  let parada = 1; // há quanto tempo parada (s)
  let bob = 0; // o balanço de quem ficou pendurado (só o desenho)
  let bobT = 0;
  let solved = false;
  let aberta = false; // (o portão abriu)
  let fechada = false; // (sem a sala seguinte na planta, o portão fica fechado: «Cinzas» ainda não existe)
  let caindo = false;
  let ultimoChao = ALTO;
  const R = ctx.die.R;
  const bandeja = () => SOMA - cabY; // a altura da bandeja do cesto agora
  const parked = (y: number) => mov === 0 && parada > 0.3 && Math.abs(cabY - y) < TOL;
  const inCab = (x: number, z: number, m = 0) => x > CAB.x0 - m && x < CAB.x1 + m && z > CAB.z0 - m && z < CAB.z1 + m;
  const inPoco = (x: number, z: number) => x > POCO.x0 && x < POCO.x1 && z > POCO.z0 && z < POCO.z1;
  const inCesto = (x: number, z: number, m = 0) => x > CE.x0 - m && x < CE.x1 + m && z > CE.z0 - m && z < CE.z1 + m;
  const inPas = (x: number, z: number) => x > PAS.x0 - 0.05 && x < PAS.x1 && z > PAS.z0 && z < PAS.z1 + 0.5;
  const inTunel = (x: number, z: number) => x >= PAS.x1 - 0.05 && x < X1 + 0.5 && Math.abs(z) < 0.95;
  const inNicho = (x: number, z: number) => x >= NI.x0 - 0.02 && x < NI.x1 && z > NI.z0 && z < NI.z1;
  const dentro = () => {
    const p = ctx.player.pos;
    return inCab(p.x, p.z, 0.05) && Math.abs(ctx.feetY() - cabY) < 0.6;
  };
  // o dado na bandeja do cesto (parado) e o eco do Peso no trilho do cesto
  const dadoNoCesto = () => (ctx.die.state === 'rest' || ctx.die.state === 'placing') && inCesto(ctx.die.pos.x, ctx.die.pos.z, 0.02) && Math.abs(ctx.die.pos.y - R - bandeja()) < 0.3;
  const ecoNoCesto = (): number | null => {
    const e = ctx.eco;
    if (!e.here || e.face !== 2 || !inCesto(e.pos.x, e.pos.z, 0.02)) return null;
    return e.pos.y - R; // (a altura da bandeja em que ele encosta)
  };
  const noAlto = () => mov === 0 && cabY > ALTO - 0.02;
  const noFundo = () => mov === 0 && cabY < 0.02;

  // ══ A FOLHA EM SEGREDO (na fresta) ══
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.26, 0.19), lambert(null, 0xb9b3a2));
      leaf.position.set(FR.x, FR.y + 1.05, FR.z);
      leaf.rotation.set(0.1, 0, 0.05);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.7,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && parked(FR.y) && dentro(),
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  B.flush(kit);
  kit.bake();

  // o chão onde o jogador pisa
  const groundY = (x: number, z: number, feet = 0) => {
    if (inPoco(x, z)) {
      if (feet >= cabY - 0.9 && feet <= cabY + 1.2) return cabY;
      if (feet > cabY + 1.2) return cabY + CAB.alta + 0.1; // (em cima da gaiola: é uma queda)
      return POCO_FUNDO;
    }
    if ((inPas(x, z) || inTunel(x, z)) && feet > ALTO - 1.5) return ALTO;
    if (inNicho(x, z)) for (const y of NY) if (Math.abs(feet - y) < 1.2) return y;
    return 0;
  };
  // o chão do dado: a grade da cabine não segura o dado (ele cai até o fosso); a bandeja do cesto segura
  const dieFloor = (x: number, z: number) => {
    const dy = ctx.die.state === 'hand' ? 99 : ctx.die.pos.y - R;
    if (inPoco(x, z)) return dy >= cabY + CAB.alta - 0.2 ? cabY + CAB.alta + 0.1 : POCO_FUNDO;
    if (inCesto(x, z)) {
      const b = bandeja();
      return dy >= b - 0.3 ? b : 0;
    }
    if (inPas(x, z) || inTunel(x, z)) return ALTO;
    if (inNicho(x, z)) {
      let best = 0;
      for (const y of NY) if (y <= dy + 0.3 && y > best) best = y;
      return best;
    }
    return 0;
  };

  // ══ O PAINEL (a lousa-painel do motor: «Tocar o painel», toca-se a tecla) ══
  let pedido = -1; // (a tecla tocada: o cesto muda um instante depois, com a câmera já fora do painel)
  let pedidoT = 0;
  const toque = (i: number) => {
    if (i < 0 || mov !== 0 || ctx.dark() > 0) return;
    const n = TECLAS[i];
    if (n === undefined) return;
    ctx.sfx('piece', 'tecla', V(PN.x, cabY + PN.y, PN.z));
    if (n === K) return;
    pedido = n;
    pedidoT = 0.35;
  };
  const alvosP: PainelAlvo[] = teclas.map((t) => ({ p: t.p.clone(), n: PN.n.clone() }));
  const painel: Painel = {
    center: (out) => out.set(PN.x, cabY + PN.y, PN.z),
    normal: PN.n,
    span: 0.34,
    pick: 0.1,
    alvos: () => {
      teclas.forEach((t, i) => alvosP[i].p.set(t.p.x, cabY + t.p.y, t.p.z));
      return alvosP;
    },
    ativo: () => mov === 0 && pedido < 0 && dentro(),
    toque,
    rotulo: T('Tocar o painel', 'Touch the panel', 'Tocar el panel'),
    dica: { pc: T('Clique numa tecla', 'Click a key', 'Haz clic en una tecla'), toque: T('Toque numa tecla', 'Tap a key', 'Toca una tecla') },
  };
  tampo.userData.painel = painel;

  // ══ O PORTÃO: o julgamento ══
  interactables.push({
    pos: V(ex.at, 1.2, Z0 + 0.7),
    r: 1.9,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved && ctx.feetY() < 1.5,
    use: () => {
      if (solved || ctx.dark() > 0) return;
      const ok = placaT.down && placaB.down;
      if (ok) {
        solved = true;
        aberta = true;
        ctx.sfx('door');
      } else ctx.recusa({ entrada: true });
    },
  });

  // ══ DESENHAR ══
  let doorK = 0;
  const desenha = (dt: number, t: number) => {
    if (bob > 0) bob = Math.max(0, bob - dt * 0.09);
    const dyB = bob > 0 ? Math.sin((t - bobT) * 9) * bob : 0;
    cab.position.y = cabY + dyB;
    for (const c of cabBoxes) {
      c.b.min.y = cabY + c.y0;
      c.b.max.y = cabY + c.y1;
    }
    const b = bandeja();
    cesto.position.set(KX, b - dyB, KZ);
    for (const c of cestoBoxes) {
      c.b.min.y = b + c.y0;
      c.b.max.y = b + c.y1;
    }
    pedras.forEach((p, k) => (p.visible = k < K));
    lanternaE.pos.y = cabY + CAB.alta - 0.4;
    glifos.forEach((g) => g.ins.center.set(g.c.x, cabY + g.c.y, g.c.z));
    teclas.forEach((tk) => {
      const sel = tk.n === K;
      tk.m.position.set(tk.p.x - (sel ? 0.025 : 0), tk.p.y, tk.p.z);
    });
    chCab.set([V(RODA.x + RODA.r, cabY + dyB + CAB.alta + 0.2, KZ), V(RODA.x + RODA.r, RODA.y, KZ)], ALTO - cabY);
    chCe.set([V(RODA.x - RODA.r, b - dyB + 0.75, KZ), V(RODA.x - RODA.r, RODA.y, KZ)], -(ALTO - cabY));
    roda.rotation.z = (ALTO - cabY) / RODA.r;
    // as grades dos nichos
    for (const g of grades) {
      const want = parked(g.y) ? 1 : 0;
      const k0 = g.k;
      g.k += (want - g.k) * Math.min(1, dt * 4);
      if (Math.abs(g.k - want) < 0.005) g.k = want;
      if (k0 < 0.5 && g.k >= 0.5 && ctx.here()) ctx.sfx('latchOpen', 'grade', V(RX, g.y + 1, NI.z1));
      if (k0 >= 0.5 && g.k < 0.5 && ctx.here()) ctx.sfx('latchShut', 'grade', V(RX, g.y + 1, NI.z1));
      g.g.position.y = g.y + g.k * (NI.alto + 0.1);
      g.box.min.y = g.g.position.y;
      g.box.max.y = g.g.position.y + NI.alto;
    }
    const aAlto = noAlto() && parada > 0.3 ? 1 : 0;
    gradeAlto.position.y = ALTO + aAlto * 2.25;
    boxAlto.min.y = gradeAlto.position.y;
    boxAlto.max.y = gradeAlto.position.y + 2.3;
    const aFundo = noFundo() && parada > 0.3 ? 1 : 0;
    gradeFundo.position.y = aFundo * 2.25;
    boxFundo.min.y = gradeFundo.position.y;
    boxFundo.max.y = gradeFundo.position.y + 2.3;
    correnteT.set(ptsT, placaT.k * 0.5);
    correnteB.set(ptsB, placaB.k * 0.5);
    doorK += ((aberta && !fechada ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
  };

  // ══ A FÍSICA (a balança: a cabine, que pesa 1, contra o cesto; o eco no trilho do cesto pendura a cabine) ══
  const passo = (dt: number) => {
    if (pedido >= 0) {
      pedidoT -= dt;
      if (pedidoT <= 0) {
        K = pedido;
        pedido = -1;
        ctx.sfx(K > 0 ? 'weightDown' : 'weightUp', 'cesto', V(KX, bandeja(), KZ));
      }
    }
    const Kc = CAB.base;
    const c0 = K * SALA.pesos.pedra + (ctx.die.state === 'rest' && dadoNoCesto() && ctx.die.face === 2 ? SALA.pesos.dado : 0);
    const e = ecoNoCesto();
    const b = bandeja();
    const at = e !== null && Math.abs(b - e) < 0.06;
    let d: number; // +1 a cabine sobe
    if (at && c0 < Kc && c0 + SALA.pesos.dado > Kc) d = 0; // pendurada
    else d = Kc > c0 + (at ? SALA.pesos.dado : 0) ? -1 : 1;
    if (d === -1 && cabY <= 0) d = 0;
    if (d === 1 && cabY >= ALTO) d = 0;
    let ny = cabY + d * CAB.v * dt;
    // a cabine descendo = o cesto subindo: ele encosta no eco e para (se é o cesto vazio)
    if (d === -1 && e !== null && b < e - 0.06 && SOMA - ny >= e && c0 < Kc) {
      ny = SOMA - e;
      bob = 0.05;
      bobT = performance.now() / 1000;
    }
    ny = Math.max(0, Math.min(ALTO, ny));
    if (at && mov !== 0 && d === 0 && cabY > 0.02 && cabY < ALTO - 0.02) {
      ny = SOMA - e!;
      bob = 0.06;
      bobT = performance.now() / 1000;
    }
    const dy = ny - cabY;
    // o dado na bandeja vai junto com o cesto (o espelho da cabine)
    if (dy !== 0 && ctx.die.state === 'rest' && dadoNoCesto()) ctx.die.pos.y -= dy;
    cabY = ny;
    const nm = Math.abs(dy) > 1e-5 ? d : 0;
    if (ctx.here()) {
      if (nm !== 0 && mov === 0) ctx.sfx('liftStart', 'cabine', V(CX, cabY + 1, CZ));
      if (nm === 0 && mov !== 0) ctx.sfx('liftStop', 'cabine', V(CX, cabY + 1, CZ));
      if (nm !== 0) ctx.chain?.(0.55);
    }
    parada = nm === 0 ? parada + dt : 0;
    mov = nm;
  };

  const poeInicio = () => {
    cabY = ALTO;
    K = SALA.painel.k0;
    mov = 0;
    parada = 1;
    bob = 0;
    pedido = -1;
    solved = false;
    aberta = false;
    doorK = 0;
    caindo = false;
    placaT.reset();
    placaB.reset();
    for (const g of grades) g.k = 0;
    desenha(0, 0);
  };
  poeInicio();

  const ondeDado = () => {
    const s = ctx.die.state;
    if (s === 'hand' || s === 'returning') return 'mão'; // i18n-ok (teste)
    if (dadoNoCesto()) return 'cesto';
    if (placaT.holds()) return 'T';
    if (placaB.holds()) return 'B';
    return 'fora';
  };
  const ondeEco = () => {
    const e = ctx.eco;
    if (!e.here) return null;
    if (e.face === 2 && inCesto(e.pos.x, e.pos.z, 0.02)) return `cesto:${(e.pos.y - R).toFixed(2)} (a cabine pendura a ${(SOMA - (e.pos.y - R)).toFixed(2)})`; // i18n-ok (teste)
    if (Math.abs(e.pos.x - SALA.placaT.x) < 0.7 && Math.abs(e.pos.z - SALA.placaT.z) < 0.7 && e.pos.y > ALTO - 0.3) return 'T';
    if (Math.abs(e.pos.x - SALA.placaB.x) < 0.6 && Math.abs(e.pos.z - SALA.placaB.z) < 0.6 && Math.abs(e.pos.y - PAR.B.y - 0.3) < 0.5) return 'B';
    return 'outro';
  };
  // (L3) o estado do puzzle: a cabine, o cesto, as placas e o portão (o dado e o eco o motor leva na recusa)
  const estado = () => ({ cabine: +cabY.toFixed(2), cesto: K, T: placaT.down, B: placaB.down, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__pendurada = {
      estado: () => ({ ...estado(), andando: mov, bandeja: +bandeja().toFixed(2), dado: ondeDado(), eco: ondeEco(), grades: grades.map((g) => +g.k.toFixed(2)) }),
      tecla: (n: number) => toque(TECLAS.indexOf(n)),
      cesto: () => [KX, +bandeja().toFixed(2), KZ],
    };

  return {
    chapter: 3,
    eco: true,
    name: 'Pendurada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Lá embaixo, umas luzes.', 'Down below, a few lights.', 'Allá abajo, unas luces.'), // (provisório: o narrador revisa; o lugar e o vazio, nada do que fazer)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: ALTO,
    exitDy: 0,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(X1 - 0.9, ALTO, en.at),
    startYaw: Math.PI / 2,
    fog: { color: '#0d121b', near: 9, far: 36 },
    ambient: { color: 0x44587e, intensity: 1.05 },
    boxes: [...boxes, ...kit.boxes],
    ambience: {
      size: 0.85,
      wind: (x, z, feet) => (feet > ALTO - 1 && x < PAS.x0 + 1.2 ? 0.55 : inPoco(x, z) && feet > 2 ? 0.35 : 0.15),
    },
    rects: (feet = 0) => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85)];
      if (feet > ALTO - 1.5) r.push(...entrance.rects());
      // os limites: o leste (a fenda segue, fora da sala), o norte (o desmoronado)
      r.push([X0 - 2, Z0 - 1, X0, Z1 + 1], [X0 - 1, Z1, X1 + 1, Z1 + 1]);
      // A ROCHA (x > RX): o túnel no alto; os nichos na altura deles; o resto, sempre
      r.push([RX, Z0 - 1, X1 + 1, NI.z0], [RX, NI.z1, X1 + 1, -0.95], [RX, 0.95, X1 + 1, Z1 + 1], [RX, -0.95, X1 + 1, 0.95, ALTO - 1.0]);
      const ys = [...NY].sort((a, b) => a - b);
      r.push([RX, NI.z0, X1 + 1, NI.z1, ys[0] - 0.2]);
      for (let i = 0; i + 1 < ys.length; i++) r.push([RX, NI.z0, X1 + 1, NI.z1, ys[i + 1] - 0.2, ys[i] + 1.0]);
      r.push([RX, NI.z0, X1 + 1, NI.z1, undefined, ys[ys.length - 1] + 1.0]);
      r.push([NI.x1, NI.z0 - 0.3, X1 + 1, NI.z1 + 0.3]); // (o fundo dos nichos)
      // o contraforte embaixo do passadiço (no fundo)
      r.push([PAS.x0, PAS.z0, RX, Z1 + 1, ALTO - 1.0]);
      // no alto: a grade entre o passadiço e o poço (fechada sem a cabine lá)
      if (!(noAlto() && parada > 0.3)) r.push([POCO.x0, POCO.z1 - 0.05, POCO.x1, POCO.z1 + 0.15, ALTO + 2.4, ALTO - 0.4]);
      // no fundo: as grades do poço (a do leste sempre; a do sul sem a cabine lá)
      r.push([POCO.x0 - 0.15, POCO.z0 - 0.1, POCO.x0, POCO.z1, 2.6]);
      if (!(noFundo() && parada > 0.3)) r.push([POCO.x0, POCO.z0 - 0.15, POCO.x1, POCO.z0 + 0.05, 2.6]);
      // A CABINE (para quem está na altura dela, dentro ou fora): o leste sempre; o oeste aberto só parada num nicho; o norte com o vão só no
      // alto; o sul com o vão só no fundo
      if (Math.abs(feet - cabY) < 1.2) {
        const ft = cabY + 2.0;
        const fo = cabY - 0.2;
        r.push([CAB.x0 - 0.25, CAB.z0 - 0.1, CAB.x0 + 0.05, CAB.z1 + 0.1, ft, fo]);
        const ni = grades.find((g) => g.k > 0.9 && Math.abs(cabY - g.y) < TOL);
        if (ni) r.push([CAB.x1 - 0.02, CAB.z0 - 0.1, CAB.x1 + 0.15, NI.z0, ft, fo], [CAB.x1 - 0.02, NI.z1, CAB.x1 + 0.15, CAB.z1 + 0.1, ft, fo]);
        else r.push([CAB.x1 - 0.02, CAB.z0 - 0.1, CAB.x1 + 0.15, CAB.z1 + 0.1, ft, fo]);
        const vaoN = noAlto() && parada > 0.3;
        const vaoS = noFundo() && parada > 0.3;
        if (vaoN) r.push([CAB.x0, CAB.z1 - 0.06, CX - 0.5, CAB.z1 + 0.1, ft, fo], [CX + 0.5, CAB.z1 - 0.06, CAB.x1, CAB.z1 + 0.1, ft, fo]);
        else r.push([CAB.x0, CAB.z1 - 0.06, CAB.x1, CAB.z1 + 0.1, ft, fo]);
        if (vaoS) r.push([CAB.x0, CAB.z0 - 0.1, CX - 0.5, CAB.z0 + 0.06, ft, fo], [CX + 0.5, CAB.z0 - 0.1, CAB.x1, CAB.z0 + 0.06, ft, fo]);
        else r.push([CAB.x0, CAB.z0 - 0.1, CAB.x1, CAB.z0 + 0.06, ft, fo]);
      }
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) b('y', H - Rd, -1);
      if (p.x < X0 + Rd) b('x', X0 + Rd, 1);
      if (p.z > Z1 - Rd) b('z', Z1 - Rd, -1);
      const porta = doorK > 0.85 && Math.abs(p.x - ex.at) < 0.9 && p.y < 2.5;
      if (p.z < Z0 + Rd && !porta) b('z', Z0 + Rd, 1);
      // a rocha (o túnel no alto e os nichos na altura deles)
      if (p.x > RX - Rd) {
        // no túnel (até a parede da entrada) e nos nichos (até o fundo deles), entre as paredes e embaixo da verga; fora deles, a rocha
        const tunel = Math.abs(p.z) < 0.95 && p.y > ALTO - 0.05 && p.y < ALTO + 2.6;
        const ny = NY.find((y) => p.y > y - 0.05 && p.y < y + NI.alto);
        const nicho = ny !== undefined && p.z > NI.z0 && p.z < NI.z1;
        if (!tunel && !nicho) b('x', RX - Rd, -1);
        else if (tunel) {
          if (p.x > X1 - Rd) b('x', X1 - Rd, -1);
          if (p.z > 0.95 - Rd) b('z', 0.95 - Rd, -1);
          else if (p.z < -0.95 + Rd) b('z', -0.95 + Rd, 1);
          if (p.y > ALTO + 2.6 - Rd) b('y', ALTO + 2.6 - Rd, -1);
        } else {
          if (p.x > NI.x1 - Rd) b('x', NI.x1 - Rd, -1);
          if (p.z > NI.z1 - Rd) b('z', NI.z1 - Rd, -1);
          else if (p.z < NI.z0 + Rd) b('z', NI.z0 + Rd, 1);
          if (p.y > ny! + NI.alto - Rd) b('y', ny! + NI.alto - Rd, -1);
        }
      }
      // o contraforte embaixo do passadiço
      if (p.y < ALTO - 0.4 && p.x > PAS.x0 - Rd && p.z > PAS.z0 - Rd && p.x < RX) {
        if (p.x - (PAS.x0 - Rd) < p.z - (PAS.z0 - Rd)) b('x', PAS.x0 - Rd, -1);
        else b('z', PAS.z0 - Rd, -1);
      }
      // o fosso da cabine (o dado que caiu pela grade fica dentro dele)
      if (p.y < 0.1 && inPoco(p.x, p.z)) {
        if (p.x < POCO.x0 + Rd) b('x', POCO.x0 + Rd, 1);
        if (p.z < POCO.z0 + Rd) b('z', POCO.z0 + Rd, 1);
        if (p.z > POCO.z1 - Rd) b('z', POCO.z1 - Rd, -1);
      }
    },
    groundY: (x, z, feet) => groundY(x, z, feet),
    dieFloor: (x, z) => dieFloor(x, z),
    holdsDie: () => dadoNoCesto() || placaT.holds() || placaB.holds(),
    update(dt, t) {
      kit.tick(dt, t);
      placaT.update(dt);
      placaB.update(dt);
      passo(dt);
      desenha(dt, t);
      if (ctx.here()) {
        // A QUEDA (do nicho para o poço, sem a cabine): o escuro e a volta ao passadiço; a sala fica como está (o dado volta à mão)
        const p = ctx.player.pos;
        const f = ctx.feetY();
        const gy = groundY(p.x, p.z, f);
        if (Math.abs(f - gy) < 0.08) ultimoChao = f;
        else if (!caindo && f < ultimoChao - 1.6) {
          caindo = true;
          ctx.blackout(1.6, () => {
            ctx.toEntrance();
            caindo = false;
            ultimoChao = ALTO;
          });
        }
      }
    },
    seguinte(tem) {
      fechada = !tem;
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      // resolvida (um jogo carregado depois dela): o portão aberto e a cabine no fundo, com ZERO no cesto (de lá ela sobe com UM a TRÊS)
      poeInicio();
      solved = true;
      aberta = true;
      cabY = 0;
      K = 0;
      doorK = fechada ? 0 : 1;
      desenha(0, 0);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
