// CAPÍTULO 4 · SALA 4 · A NAVE (docs/cap4/puzzles.md §4; docs/cap4/planta.md §4; PUZZLES.md Sala 65; `tools/verify_c4_nave.mjs`).
// TROCA + PESO + ECO: as duas balanças. Só com `?cap4=1`. DESIGN.md §243.
// O LUGAR: a nave do templo, com pé-direito de 10 m, as colunas e, por cima da nave lateral do leste, uma GALERIA. Duas balanças TRAVADAS (o
// ferrolho do cap. 2) até alguém tentar a porta: a BALANÇA ALTA, pendurada da abóbada (o prato oeste, a 4,4 m, com duas GRANDES presas e um
// gancho; o leste, pequeno, rente ao parapeito da galeria, um berço só), e a BALANÇA DA PORTA, no chão, diante da saída (cada prato com um gancho
// e um berço; no leste, uma GRANDE e uma PEQUENA presas). As pedras andam só pela Troca (colares argola e quadrado); o dado de Peso e o eco dele
// pesam 2 cada (o eco do Peso numa bandeja pesa, como na placa).
// O JULGAMENTO: «Tentar abrir» a porta (no chão, olhando para ela) solta as duas: abre se as duas ficam no meio. Senão, a recusa (as balanças não
// pendem; o escuro; as pedras de volta, o eco desfeito, o dado na mão, o jogador no patamar: `ctx.recusa({ entrada: true })`).
// A SOLUÇÃO (PUZZLES.md): as GRANDES descem para a balança da porta, as PEQUENAS sobem (uma ao gancho alto do oeste, outra ao berço do prato alto,
// ANTES do dado); da galeria, o dado de Peso no prato alto, o eco dele ali (DE NOVO) e o dado de novo SOBRE O ECO: 4 + 1 = 1 + 2 + 2, 2 + 2 = 3 + 1.
// O MOTOR: a balança da porta é a `makeScale` do capítulo 2, que agora lê também o peso das casas (`carga`, a sala calcula) e o eco do Peso na
// bandeja; a alta é desta sala (pendurada, nunca pende antes do «sim»). O dado parado e o eco seguram a casa em cujo alvo estão (o berço do prato
// alto: o alvo dele é o prato inteiro).
// O GRAYBOX: a arte fina é do `cenografo` (a altura é a sala; GRANDE e PEQUENA bem diferentes; os colares legíveis de longe).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch, pesoMats } from '../peso';
import { makeScale } from '../pesoFisica';
import { stairs } from './shell';
import { fixedChain } from './c3kit';
import { c4Mats, colarChao, pedraQuadrada, pilastra, solido } from './c4kit';
import type { Box, Casa, Ctx, Interactable, Rect, Room, Socket } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §4.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 16 + x e y = 38 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão da nave (-66 no mundo); a entrada fica 2 m acima.
// (motor, 20/12: a colunata sem o par de colunas da cruz, em z -13, onde a balança alta pende: os pratos dela ficavam dentro delas. O verificador
// não usa a colunata)
const SALA = {
  "sala": "A Nave",
  "planta": {"nivel": -66, "largura": 16, "comprimento": 24, "teto": 10},
  "caixa": {"X0": -8, "X1": 8, "Z0": -24, "Z1": 0},
  "mundo": {"origem": [16.0, 38.0], "nota": "x do mundo = 16 + x; y do mundo = 38 + z (planta_cap4.py: a sala 4 em x 8 a 24, y 14 a 38)", "entrada": {"parede": "S", "x": 4.0, "de": "a s3 (o corredor da x 20 do mundo, a pergunta q20 no meio); entra-se a -64, 2 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": -0.5, "para": "a s5 (o corredor de 12 m na x 15,5 do mundo: a água já se ouve)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "peso_alcance": {"posicionar": 3.2, "fisica2": {"speed": 6.5, "up": 0.1, "g": 30}, "nota": "o dado de Peso se põe a até 3,2 m do olho; arremessado (PHYS[2] do scene.ts: cai e fica), sobe ~0,7 m acima da mão e vai ~1,4 m"},
  "mao": 1.34,
  "zonas": {
    "L": {"nome": "o patamar da entrada", "rect": [2.0, -2.5, 6.0, 0.0], "y": 2.0, "toca": ["Q1", "Q3"], "poe": []},
    "F": {"nome": "o chão da nave", "rect": [-8.0, -24.0, 8.0, -2.5], "y": 0.0, "toca": ["HW1", "LW1", "LW2", "LE1", "LE2", "A1", "Q1", "Q3"], "poe": ["TLW", "TLE"]},
    "G": {"nome": "a galeria leste (+4,5; pela escada do patamar)", "rect": [5.4, -20.5, 8.0, -8.0], "y": 4.5, "toca": ["HE1", "Z1", "Q2", "LW1", "LW2", "LE1", "LE2", "Q3"], "poe": ["THE"]}
  },
  "andar": [["L", "F"], ["L", "G"]],
  "colunata": {"x": [-5.0, 5.0], "z": [-5.0, -9.0, -17.0, -21.0], "nota": "duas fileiras de colunas de 10 m (sem o par da cruz, em z -13: é ali que a balança alta pende); a galeria leste corre por cima da nave lateral do leste"},
  "balancas": {
    "alta": {"nome": "a balança alta (a do templo)", "eixo": [0.0, 9.0, -13.0], "pratos": {"HW": {"p": [-4.4, 4.4, -13.0], "fixo": 4, "nota": "duas GRANDES presas por uma cinta (4)"}, "HE": {"p": [4.4, 5.0, -13.0], "fixo": 0, "nota": "rente ao parapeito da galeria, a 1 m dele"}}},
    "baixa": {"nome": "a balança da porta", "eixo": [0.0, 1.7, -20.5], "pratos": {"LW": {"p": [-1.6, 0.8, -20.5], "fixo": 0}, "LE": {"p": [1.6, 0.8, -20.5], "fixo": 3, "nota": "uma GRANDE e uma PEQUENA presas (3)"}}}
  },
  "casas": [
    {"id": "HW1", "colar": "argola", "prato": "HW", "p": [-4.4, 4.7, -13.0], "o_que_e": "o gancho do prato oeste da balança alta (pende sobre a nave lateral do oeste: só se toca de baixo)"},
    {"id": "HE1", "colar": "quadrado", "prato": "HE", "p": [4.4, 5.2, -13.0], "o_que_e": "o berço do prato leste da balança alta; o prato é pequeno: o berço o enche, e o dado que se põe nele fica dentro do alvo do berço"},
    {"id": "LW1", "colar": "argola", "prato": "LW", "p": [-1.6, 1.6, -20.5], "o_que_e": "o gancho do prato oeste da balança da porta"},
    {"id": "LW2", "colar": "quadrado", "prato": "LW", "p": [-1.6, 0.9, -20.9], "o_que_e": "o berço do prato oeste da balança da porta (atrás da bandeja do dado)"},
    {"id": "LE1", "colar": "argola", "prato": "LE", "p": [1.6, 1.6, -20.5], "o_que_e": "o gancho do prato leste da balança da porta"},
    {"id": "LE2", "colar": "quadrado", "prato": "LE", "p": [1.6, 0.9, -20.9], "o_que_e": "o berço do prato leste da balança da porta"},
    {"id": "A1", "colar": "argola", "prato": null, "p": [-5.0, 2.0, -9.0], "o_que_e": "um gancho numa coluna do oeste, virado para a nave"},
    {"id": "Z1", "colar": "argola", "prato": null, "p": [7.9, 7.6, -17.0], "o_que_e": "o gancho mais alto da nave, na parede leste, acima da galeria"},
    {"id": "Q1", "colar": "quadrado", "prato": null, "p": [-5.6, 0.6, -5.0], "o_que_e": "um berço na base de uma coluna do oeste"},
    {"id": "Q2", "colar": "quadrado", "prato": null, "p": [7.6, 5.0, -11.0], "o_que_e": "um berço no parapeito da galeria"},
    {"id": "Q3", "colar": "quadrado", "prato": null, "p": [5.0, 0.6, -5.0], "o_que_e": "um berço na base da 1ª coluna do leste, embaixo do patamar"}
  ],
  "bandejas": [
    {"id": "TLW", "prato": "LW", "p": [-1.6, 0.8, -20.2], "segura": []},
    {"id": "TLE", "prato": "LE", "p": [1.6, 0.8, -20.2], "segura": []},
    {"id": "THE", "prato": "HE", "p": [4.4, 5.2, -13.0], "segura": ["HE1"]}
  ],
  "pedras": {"Ga": {"colar": "argola", "peso": 2}, "Pa": {"colar": "argola", "peso": 1}, "Gq": {"colar": "quadrado", "peso": 2}, "Pq": {"colar": "quadrado", "peso": 1}},
  "inicio": {"zona": "L", "em": {"HW1": "Ga", "LW1": "Pa", "LE1": "Ga", "A1": "Pa", "Z1": "Pa", "HE1": "Gq", "LE2": "Pq", "Q1": "Pq"}},
  "porta": {"julgamento": "Tentar abrir (no chão, olhando para a porta): as duas balanças se soltam; abre se as duas ficam no meio"},
  "custo": {"toque": 3, "andar": 8, "dado": 3, "tentar": 5, "recusa": 6, "pensar": 18}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.zonas.L.rect[0], z0: SALA.zonas.L.rect[1], y: SALA.zonas.L.y }; // (o patamar vai até a parede leste)
const DESCE = { x0: 2.2, x1: 4.4, zLow: -5.3, zHigh: PAT.z0, n: 7 }; // a escada do patamar para a nave
const SOBE = { x0: 6.0, x1: X1, zLow: PAT.z0, zHigh: SALA.zonas.G.rect[3], yLow: PAT.y, n: 8 }; // a escada do patamar para a galeria
const GAL = { x0: SALA.zonas.G.rect[0], z0: SALA.zonas.G.rect[1], x1: SALA.zonas.G.rect[2], z1: SALA.zonas.G.rect[3], y: SALA.zonas.G.y };
const PESO: Record<string, number> = Object.fromEntries(Object.entries(SALA.pedras).map(([k, v]) => [k, v.peso]));
const PRATO_ALTA = SALA.balancas.alta.pratos;
const BX = SALA.balancas.baixa;
// as bandejas da balança da porta (graybox): o prato é largo (a `makeScale` com `size`), e cada um leva o gancho no meio (no alto das varas), o
// berço do lado de fora e o lugar do dado do lado de dentro, lado a lado (vistos do chão, um não tapa o outro); as presas do leste atrás
const DOOR_PAN = { size: 1.6 / 0.55, prof: 0.8, z: -20.5, berco: 0.6, dado: 0.65, presas: -21.1 }; // (`berco`, `dado`: quanto o berço fica para fora e o lugar do dado para dentro, do meio do prato; as presas atrás)
const L_G = 0.44; // a pedra GRANDE (a aresta)
const L_P = 0.3; // a PEQUENA
// a solução (o `skip()`: a sala de trás resolvida)
const RESOLVIDA: Record<string, string> = { HW1: 'Pa1', LW1: 'Ga1', LE1: 'Pa3', A1: 'Pa2', Z1: 'Ga2', HE1: 'Pq1', LW2: 'Gq1', Q1: 'Pq2' };

export function buildC4Nave(ctx: Ctx): Room {
  const M = c4Mats();
  const PM = pesoMats(4470, 'troca');
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, A ABÓBADA E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1); // o oeste
  solido(B, M.dressed, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, PAT.y, Z1 + 0.45, { rect: false }); // (o pé da parede sul, abaixo da entrada)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: false, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)

  // O PATAMAR da entrada (+2), a escada que desce à nave e a que sobe à galeria
  solido(B, M.dressed, boxes, [], PAT.x0, 0, PAT.z0, X1, PAT.y, Z1);
  rects.push([PAT.x0 - 0.08, PAT.z0, PAT.x0, Z1, PAT.y], [PAT.x0, PAT.z0 - 0.08, DESCE.x0, PAT.z0, PAT.y], [DESCE.x1, PAT.z0 - 0.08, SOBE.x0, PAT.z0, PAT.y]);
  boxes.push(...stairs(kit, { x0: DESCE.x0, x1: DESCE.x1, zLow: DESCE.zLow, zHigh: DESCE.zHigh, yHigh: PAT.y, n: DESCE.n }));
  const pD = (DESCE.zHigh - DESCE.zLow) / DESCE.n;
  for (let k = 0; k < DESCE.n; k++) {
    const za = DESCE.zLow + k * pD;
    const top = ((k + 1) * PAT.y) / DESCE.n;
    rects.push([DESCE.x0 - 0.08, za, DESCE.x0, za + pD, top], [DESCE.x1, za, DESCE.x1 + 0.08, za + pD, top]);
  }
  solido(B, M.dressed, boxes, rects, SOBE.x0, 0, SOBE.zHigh, SOBE.x1, SOBE.yLow, SOBE.zLow); // (embaixo da escada que sobe: cheio)
  boxes.push(...stairs(kit, { x0: SOBE.x0, x1: SOBE.x1, zLow: SOBE.zLow, zHigh: SOBE.zHigh, yLow: SOBE.yLow, yHigh: GAL.y, n: SOBE.n }));
  const pS = (SOBE.zLow - SOBE.zHigh) / SOBE.n;
  const rS = (GAL.y - SOBE.yLow) / SOBE.n;
  for (let k = 0; k < SOBE.n; k++) {
    const zA = SOBE.zLow - k * pS;
    rects.push([SOBE.x0 - 0.08, zA - pS, SOBE.x0, zA, undefined, SOBE.yLow + k * rS]); // (o lado oeste, só para quem está na escada)
  }

  // A GALERIA LESTE (+4,5) por cima da nave lateral do leste, com o parapeito do lado da nave
  const LAJE = 0.3;
  B.stone(GAL.x1 - GAL.x0, LAJE, GAL.z1 - GAL.z0, M.dressed, (GAL.x0 + GAL.x1) / 2, GAL.y - LAJE / 2, (GAL.z0 + GAL.z1) / 2);
  boxes.push({ min: V(GAL.x0, GAL.y - LAJE, GAL.z0), max: V(GAL.x1, GAL.y, GAL.z1) });
  const PARA = { h: 0.75, t: 0.15 }; // (baixo: da beira da galeria se arremessa por cima dele até a balança da porta)
  B.stone(PARA.t, PARA.h, GAL.z1 - GAL.z0, M.dressed, GAL.x0 + PARA.t / 2, GAL.y + PARA.h / 2, (GAL.z0 + GAL.z1) / 2);
  B.stone(GAL.x1 - GAL.x0, PARA.h, PARA.t, M.dressed, (GAL.x0 + GAL.x1) / 2, GAL.y + PARA.h / 2, GAL.z0 + PARA.t / 2);
  B.stone(SOBE.x0 - GAL.x0, PARA.h, PARA.t, M.dressed, (GAL.x0 + SOBE.x0) / 2, GAL.y + PARA.h / 2, GAL.z1 - PARA.t / 2);
  boxes.push(
    { min: V(GAL.x0, GAL.y, GAL.z0), max: V(GAL.x0 + PARA.t, GAL.y + PARA.h, GAL.z1) },
    { min: V(GAL.x0, GAL.y, GAL.z0), max: V(GAL.x1, GAL.y + PARA.h, GAL.z0 + PARA.t) },
    { min: V(GAL.x0, GAL.y, GAL.z1 - PARA.t), max: V(SOBE.x0, GAL.y + PARA.h, GAL.z1) },
  );
  rects.push(
    [GAL.x0, GAL.z0, GAL.x0 + PARA.t, GAL.z1, undefined, GAL.y],
    [GAL.x0, GAL.z0, GAL.x1, GAL.z0 + PARA.t, undefined, GAL.y],
    [GAL.x0, GAL.z1 - PARA.t, SOBE.x0, GAL.z1, undefined, GAL.y],
  );

  // A COLUNATA: duas fileiras de colunas de 10 m (sem o par da cruz, onde a balança alta pende)
  for (const x of SALA.colunata.x)
    for (const z of SALA.colunata.z) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, H, 12), M.dressed);
      c.position.set(x, H / 2, z);
      B.add(c);
      B.stone(1.1, 0.35, 1.1, M.dressed, x, 0.175, z);
      B.stone(1.1, 0.3, 1.1, M.dressed, x, H - 0.15, z);
      boxes.push({ min: V(x - 0.45, 0, z - 0.45), max: V(x + 0.45, H, z + 0.45) }, { min: V(x - 0.55, 0, z - 0.55), max: V(x + 0.55, 0.35, z + 0.55) }, { min: V(x - 0.55, H - 0.3, z - 0.55), max: V(x + 0.55, H, z + 0.55) });
      rects.push([x - 0.55, z - 0.55, x + 0.55, z + 0.55]);
    }
  for (const z of [-7, -15, -19.5]) {
    pilastra(B, M, X0, z, 1, 0, H - 1, { boxes });
    rects.push([X0, z - 0.45, X0 + 0.32, z + 0.45]);
  }

  // o colar quadrado de um berço (o meio-fio de 10 cm) e a caixa dele, para o dado
  const colar = (x: number, z: number, y: number) => {
    colarChao(B, M, x, z, 0.62, y);
    const e = 0.31 + 0.12;
    boxes.push({ min: V(x - e, y, z - e), max: V(x + e, y + 0.1, z + e) });
  };

  // ══ A BALANÇA ALTA (pendurada da abóbada; travada: não pende antes do «sim») ══
  const AE = SALA.balancas.alta.eixo;
  const HW = PRATO_ALTA.HW.p;
  const HE = PRATO_ALTA.HE.p;
  {
    B.stone(0.3, H - AE[1] - 0.1, 0.3, PM.iron, AE[0], (H + AE[1] + 0.1) / 2, AE[2]); // (o tirante da abóbada até o eixo)
    B.stone(HE[0] - HW[0] + 0.5, 0.26, 0.26, PM.iron, (HW[0] + HE[0]) / 2, AE[1], AE[2]); // o travessão
    B.stone(0.5, 0.5, 0.18, PM.ironDark, AE[0], AE[1] - 0.05, AE[2] + 0.2); // (o eixo e a chapa)
    // o prato oeste: largo, com as duas GRANDES presas (a cinta de ferro por cima) e o gancho no tirante do meio
    const tw = 0.65;
    B.stone(2 * tw, 0.08, 2 * tw, PM.ironDark, HW[0], HW[1] - 0.04, HW[2]);
    boxes.push({ min: V(HW[0] - tw, HW[1] - 0.08, HW[2] - tw), max: V(HW[0] + tw, HW[1], HW[2] + tw) });
    for (const dz of [-0.25, 0.25]) {
      B.stone(L_G, L_G, L_G, M.stone, HW[0] - 0.42, HW[1] + L_G / 2, HW[2] + dz);
    }
    boxes.push({ min: V(HW[0] - 0.42 - L_G / 2, HW[1], HW[2] - 0.25 - L_G / 2), max: V(HW[0] - 0.42 + L_G / 2, HW[1] + L_G, HW[2] + 0.25 + L_G / 2) });
    B.stone(0.06, 0.04, 1.0, PM.iron, HW[0] - 0.42, HW[1] + L_G + 0.02, HW[2]); // (a cinta)
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) fixedChain(kit, PM.ironDark, [V(HW[0] + dx * (tw - 0.05), HW[1], HW[2] + dz * (tw - 0.05)), V(HW[0], AE[1] - 0.15, HW[2])]);
    // (o gancho fica EMBAIXO do prato, preso no meio do fundo dele: só se vê e só se toca de baixo)
    B.stone(0.08, 0.1, 0.08, PM.iron, HW[0], HW[1] - 0.13, HW[2]);
    // o prato leste: PEQUENO (o berço o enche)
    const te = 0.45;
    B.stone(2 * te, 0.08, 2 * te, PM.ironDark, HE[0], HE[1] - 0.04, HE[2]);
    boxes.push({ min: V(HE[0] - te, HE[1] - 0.08, HE[2] - te), max: V(HE[0] + te, HE[1], HE[2] + te) });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) fixedChain(kit, PM.ironDark, [V(HE[0] + dx * (te - 0.04), HE[1], HE[2] + dz * (te - 0.04)), V(HE[0], AE[1] - 0.15, HE[2])]);
    colar(HE[0], HE[2], HE[1]);
  }
  // o ferrolho da alta (desenho: corre quando a Casa solta, depois do «sim»)
  const ferrolhoAlta = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.07), new THREE.MeshLambertMaterial({ color: 0x95a6c0, emissive: 0x0e131c }));
  ferrolhoAlta.position.set(AE[0] + 0.2, AE[1] - 0.2, AE[2] + 0.3);
  ferrolhoAlta.userData.noCollide = true;
  kit.group.add(ferrolhoAlta);

  // ══ A BALANÇA DA PORTA (a `makeScale` do capítulo 2, larga, travada; ela lê o peso das casas: `carga`) ══
  const em: Record<string, string | null> = {};
  const peso = (id: string) => (em[id] ? PESO[em[id]!.slice(0, 2)] : 0);
  const baixa = makeScale(kit, ctx, B, PM, {
    x: BX.eixo[0],
    z: BX.eixo[2],
    left: [],
    right: [],
    locked: true,
    bolt: true,
    seed: 4480,
    size: DOOR_PAN.size,
    prof: DOOR_PAN.prof,
    carga: (sd) => (sd < 0 ? peso('LW1') + peso('LW2') : BX.pratos.LE.fixo + peso('LE1') + peso('LE2')),
  });
  const PAN_Y = 0.82; // (o alto da bandeja da makeScale, travada no meio)
  for (const sd of [-1, 1] as const) colar(sd * (1.6 + DOOR_PAN.berco), DOOR_PAN.z, PAN_Y);
  {
    // as presas do prato leste: uma GRANDE e uma PEQUENA, de lado no fundo, com a cinta
    const zp = DOOR_PAN.presas;
    B.stone(L_G, L_G, L_G, M.stone, 1.5, PAN_Y + L_G / 2, zp);
    B.stone(L_P, L_P, L_P, M.stone, 2.15, PAN_Y + L_P / 2, zp);
    B.stone(1.2, 0.04, 0.06, PM.iron, 1.8, PAN_Y + L_G + 0.02, zp);
    boxes.push({ min: V(1.5 - L_G / 2, PAN_Y, zp - L_G / 2), max: V(1.5 + L_G / 2, PAN_Y + L_G, zp + L_G / 2) }, { min: V(1.2, PAN_Y + L_G, zp - 0.04), max: V(2.4, PAN_Y + L_G + 0.05, zp + 0.04) });
    boxes.push({ min: V(2.15 - L_P / 2, PAN_Y, zp - L_P / 2), max: V(2.15 + L_P / 2, PAN_Y + L_P, zp + L_P / 2) });
  }

  // ══ OS GANCHOS E OS BERÇOS (as casas) ══
  // o gancho: onde a argola da pedra encaixa (`a`) e de onde ele sai (a parede ou a coluna: `n`, para fora; sem `n`, pendurado de um tirante)
  interface Lugar {
    tipo: 'gancho' | 'berco';
    a: THREE.Vector3; // gancho: a argola; berço: o meio do fundo (onde a pedra assenta)
    n?: [number, number];
  }
  const LUGAR: Record<string, Lugar> = {
    HW1: { tipo: 'gancho', a: V(HW[0], HW[1] - 0.12, HW[2]) },
    LW1: { tipo: 'gancho', a: V(-1.6, 1.52, DOOR_PAN.z) },
    LE1: { tipo: 'gancho', a: V(1.6, 1.52, DOOR_PAN.z) },
    A1: { tipo: 'gancho', a: V(-4.25, 2.35, -9.0), n: [1, 0] },
    Z1: { tipo: 'gancho', a: V(7.62, 7.95, -17.0), n: [-1, 0] },
    HE1: { tipo: 'berco', a: V(HE[0], HE[1], HE[2]) },
    LW2: { tipo: 'berco', a: V(-1.6 - DOOR_PAN.berco, PAN_Y, DOOR_PAN.z) },
    LE2: { tipo: 'berco', a: V(1.6 + DOOR_PAN.berco, PAN_Y, DOOR_PAN.z) },
    Q1: { tipo: 'berco', a: V(-5.9, 0.4, -5.0) },
    Q2: { tipo: 'berco', a: V(7.55, GAL.y + 0.25, -11.0) },
    Q3: { tipo: 'berco', a: V(5.0, 0.4, -4.2) },
  };
  for (const [id, l] of Object.entries(LUGAR)) {
    if (l.tipo === 'gancho') {
      if (l.n) {
        // (o braço que sai da coluna ou da parede, e a curva)
        const [nx, nz] = l.n;
        const len = 0.32;
        B.stone(Math.abs(nx) * len + 0.06, 0.06, Math.abs(nz) * len + 0.06, PM.iron, l.a.x - nx * len / 2, l.a.y + 0.05, l.a.z - nz * len / 2);
        B.stone(0.16 + Math.abs(nz) * 0.1, 0.24, 0.16 + Math.abs(nx) * 0.1, PM.iron, l.a.x - nx * len, l.a.y + 0.05, l.a.z - nz * len);
        boxes.push({ min: V(Math.min(l.a.x, l.a.x - nx * len) - 0.14, l.a.y - 0.08, Math.min(l.a.z, l.a.z - nz * len) - 0.14), max: V(Math.max(l.a.x, l.a.x - nx * len) + 0.14, l.a.y + 0.18, Math.max(l.a.z, l.a.z - nz * len) + 0.14) }); // (o braço e a chapa)
      }
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 4, 8, Math.PI * 1.3), PM.iron);
      c.position.set(l.a.x, l.a.y, l.a.z);
      c.rotation.set(0, l.n ? Math.atan2(l.n[0], l.n[1]) + Math.PI / 2 : 0, Math.PI * 0.85);
      c.userData.noCollide = true; // (a curva do gancho, 14 cm: o dado que chega nela entra no alvo da casa; o braço tem caixa)
      kit.group.add(c);
    } else if (id === 'Q1' || id === 'Q3' || id === 'Q2') {
      // (o pedestal do berço, com o colar quadrado em cima)
      const y0 = id === 'Q2' ? GAL.y : 0;
      solido(B, M.dressed, boxes, id === 'Q2' ? [] : rects, l.a.x - 0.4, y0, l.a.z - 0.4, l.a.x + 0.4, l.a.y, l.a.z + 0.4);
      if (id === 'Q2') rects.push([l.a.x - 0.4, l.a.z - 0.4, l.a.x + 0.4, l.a.z + 0.4, undefined, GAL.y]);
      colar(l.a.x, l.a.z, l.a.y);
    }
  }
  // as pedras (8): de argola, 2 GRANDES e 3 PEQUENAS; quadradas, 1 GRANDE e 2 PEQUENAS. O nome de cada uma: o tipo e o número
  const PEDRAS = ['Ga1', 'Ga2', 'Pa1', 'Pa2', 'Pa3', 'Gq1', 'Pq1', 'Pq2'];
  const obj: Record<string, THREE.Group> = {};
  const caixa: Record<string, Box> = {};
  for (const p of PEDRAS) {
    const grande = p[0] === 'G';
    const L = grande ? L_G : L_P;
    let g: THREE.Group;
    if (p[1] === 'q') g = pedraQuadrada(M, L, 4490 + PEDRAS.indexOf(p));
    else {
      g = new THREE.Group();
      const s = new THREE.Mesh(new THREE.BoxGeometry(L, L, L), M.stone);
      s.position.y = -0.1 - L / 2;
      g.add(s);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 4, 8), PM.iron);
      ring.position.y = -0.04;
      g.add(ring);
    }
    kit.group.add(g);
    g.traverse((o) => (o as THREE.Mesh).isMesh && kit.surfaces.push(o)); // (a mira do posicionar acha a pedra: o dado de Peso pousa em cima dela)
    obj[p] = g;
    caixa[p] = { min: V(0, -99, 0), max: V(0, -99, 0) };
  }
  const aplica = () => {
    const onde: Record<string, string | null> = Object.fromEntries(PEDRAS.map((p) => [p, null]));
    for (const [casa, p] of Object.entries(em)) if (p) onde[p] = casa;
    for (const [p, casa] of Object.entries(onde)) {
      const g = obj[p];
      const L = p[0] === 'G' ? L_G : L_P;
      g.visible = !!casa;
      if (!casa) {
        caixa[p].min.set(0, -99, 0);
        caixa[p].max.set(0, -99, 0);
        continue;
      }
      const l = LUGAR[casa];
      if (l.tipo === 'gancho') {
        g.position.copy(l.a);
        caixa[p].min.set(l.a.x - L / 2, l.a.y - 0.1 - L, l.a.z - L / 2);
        caixa[p].max.set(l.a.x + L / 2, l.a.y - 0.1, l.a.z + L / 2);
      } else {
        g.position.set(l.a.x, l.a.y + L / 2, l.a.z);
        caixa[p].min.set(l.a.x - L / 2, l.a.y, l.a.z - L / 2);
        caixa[p].max.set(l.a.x + L / 2, l.a.y + L, l.a.z + L / 2);
      }
    }
    THE.y = HE[1] + (em.HE1 ? (em.HE1[0] === 'G' ? L_G : L_P) : 0);
  };

  // ══ AS BANDEJAS (onde o dado de Peso para e o eco nasce): as da porta, na frente dos pratos, e a do prato alto (o berço inteiro) ══
  const THE: Socket = { x: HE[0], y: HE[1], z: HE[2], r: 0.45, face: 2 };
  const sockets: Socket[] = [
    { x: -1.6 + DOOR_PAN.dado, y: PAN_Y, z: DOOR_PAN.z + 0.1, r: 0.3, face: 2 },
    { x: 1.6 - DOOR_PAN.dado, y: PAN_Y, z: DOOR_PAN.z + 0.1, r: 0.3, face: 2 },
    THE,
  ];
  // o alvo do berço do prato alto: o prato inteiro (o dado posto ali e o eco ficam dentro dele: seguram o berço)
  const alvoHE: [number, number, number, number, number, number] = [HE[0] - 0.47, HE[1] - 0.1, HE[2] - 0.47, HE[0] + 0.47, HE[1] + 1.05, HE[2] + 0.47];
  const naBandejaAlta = (p: THREE.Vector3) => p.x > alvoHE[0] && p.x < alvoHE[3] && p.y > alvoHE[1] && p.y < alvoHE[4] && p.z > alvoHE[2] && p.z < alvoHE[5];

  // ══ AS CASAS (11, todas de coisa) ══
  const casas: Casa[] = SALA.casas.map((c) => {
    const l = LUGAR[c.id];
    let cx: [number, number, number, number, number, number];
    if (c.id === 'HE1') cx = alvoHE;
    else if (l.tipo === 'gancho') {
      // (os ganchos da porta: o alvo, estreito, não chega ao berço do lado nem ao lugar do dado)
      const w = c.prato === 'LW' || c.prato === 'LE' ? 0.29 : 0.42;
      cx = [l.a.x - w, l.a.y - 0.75, l.a.z - 0.38, l.a.x + w, l.a.y + 0.22, l.a.z + 0.38];
    } else {
      const w = c.prato === 'LW' || c.prato === 'LE' ? 0.3 : 0.4;
      cx = [l.a.x - w, l.a.y - 0.1, l.a.z - 0.38, l.a.x + w, l.a.y + 0.6, l.a.z + 0.38];
    }
    return {
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      ponto: V((cx[0] + cx[3]) / 2, (cx[1] + cx[4]) / 2, (cx[2] + cx[5]) / 2),
      caixa: cx,
      conteudo: () => em[c.id] ?? null,
      corpo: () => (em[c.id] ? [obj[em[c.id]!]] : []),
    };
  });

  // ══ A ARTE MÍNIMA: a luz fria do capítulo no alto, uma quente na porta ══
  kit.light(0, 7.5, -13, 0x5fb8a0, 22); // (a balança alta)
  kit.light(6.6, 6.6, -14, 0x6fc8b0, 12); // (a galeria)
  kit.light(-5.5, 3.0, -9, 0x4fb89c, 10);
  kit.light(0, 3.0, -21.5, 0xffb060, 14); // (a balança da porta e a porta)
  kit.light(3.6, 3.5, -3.0, 0x6fc8b0, 9); // (o patamar)
  kit.wear([[DESCE.x0 + 1, -5.6], [0, -12], [-3.2, -21.8], [-0.5, -23.2]], 1.2);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let tSim = -1;
  let ferK = 0;
  const poeInicio = () => {
    for (const c of SALA.casas) em[c.id] = null;
    const n: Record<string, number> = {};
    for (const [casa, t] of Object.entries(SALA.inicio.em)) {
      n[t] = (n[t] ?? 0) + 1;
      em[casa] = `${t}${n[t]}`;
    }
    aplica();
    solved = false;
    doorK = 0;
    tSim = -1;
    ferK = 0;
    door.setOpen(0);
    baixa.reset();
  };
  poeInicio();
  // o que pesa no prato alto: o dado de Peso parado e o eco do Peso dentro do alvo do berço
  const dadoAlto = () => ctx.die.state === 'rest' && ctx.die.face === 2 && naBandejaAlta(ctx.die.pos);
  const ecoAlto = () => ctx.eco.here && ctx.eco.face === 2 && naBandejaAlta(ctx.eco.pos);
  const massa = () => ({
    HW: PRATO_ALTA.HW.fixo + peso('HW1'),
    HE: PRATO_ALTA.HE.fixo + peso('HE1') + (dadoAlto() ? 2 : 0) + (ecoAlto() ? 2 : 0),
    LW: baixa.mass(-1),
    LE: baixa.mass(1),
  });
  const noMeio = () => {
    const m = massa();
    return m.HW === m.HE && m.LW === m.LE;
  };

  // O JULGAMENTO: «Tentar abrir» a porta (no chão, olhando para ela)
  const interactables: Interactable[] = [
    {
      pos: V(SALA.mundo.saida.x, 1.2, Z0 + 1.0),
      r: 3.2,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.feetY() < 1.0 && ctx.aim().d.y < 0.5,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (noMeio()) {
          solved = true;
          tSim = 0;
          baixa.unlock();
          ctx.sfx('latchOpen');
        } else ctx.recusa({ entrada: true });
      },
    },
  ];

  const estado = () => ({ em: { ...em }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__nave = { estado, massa, noMeio };

  // o chão: a nave a 0; o patamar a 2 e as duas escadas; a galeria a 4,5 (quem está embaixo dela fica no chão)
  const groundY = (x: number, z: number, feet = 0) => {
    if (x >= PAT.x0 && z > PAT.z0) return PAT.y;
    if (x > DESCE.x0 && x < DESCE.x1 && z > DESCE.zLow && z <= DESCE.zHigh) return Math.min(PAT.y, (Math.ceil((z - DESCE.zLow) / pD - 1e-6) * PAT.y) / DESCE.n);
    if (x > SOBE.x0 && x <= SOBE.x1 && z <= SOBE.zLow && z > SOBE.zHigh) return Math.min(GAL.y, SOBE.yLow + (Math.floor((SOBE.zLow - z) / pS) + 1) * rS);
    if (x >= GAL.x0 && x <= GAL.x1 && z >= GAL.z0 && z <= GAL.z1) return feet > (GAL.y - LAJE) / 2 ? GAL.y : 0;
    return 0;
  };
  const dieFloor = (x: number, z: number) => {
    if (x >= PAT.x0 && z > PAT.z0) return PAT.y;
    if (x > DESCE.x0 && x < DESCE.x1 && z > DESCE.zLow && z <= DESCE.zHigh) return groundY(x, z);
    if (x > SOBE.x0 && x <= SOBE.x1 && z <= SOBE.zLow && z > SOBE.zHigh) return groundY(x, z);
    return 0; // (a galeria: a laje é uma caixa; embaixo dela, o chão)
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'A Nave', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (narrador, 20/12, docs/cap4/textos.md §6: fica; com o nome «Torcicolo» em cima, a causa embaixo do efeito. Nada das balanças, da galeria nem do eco)
    subtitle: T('O teto some no escuro.', 'The ceiling fades into the dark.', 'El techo se pierde en la oscuridad.'),
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(SALA.mundo.entrada.x, PAT.y, Z1 - 1.0),
    startYaw: 0.25,
    fog: { color: '#050505', near: 11, far: 38 },
    ambient: { color: 0x343a38, intensity: 0.9 },
    boxes: [...boxes, ...baixa.boxes, ...Object.values(caixa), ...kit.boxes],
    sockets,
    interactables,
    ambience: { size: 1.0 },
    autoAim: { raio: 7 },
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...baixa.rects, ...door.rects(doorK > 0.85), ...entrance.rects()];
      // (as pedras baixas que não estão num prato: a do gancho da coluna)
      for (const [p, b] of Object.entries(caixa)) if (b.min.y > -50 && b.min.y < 1.9 && em.A1 === p) r.push([b.min.x, b.min.z, b.max.x, b.max.z]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z, feet) => groundY(x, z, feet),
    dieFloor,
    // o dado de Peso parado num prato não volta sozinho (ele pesa)
    holdsDie: () => ctx.die.state === 'rest' && (baixa.dieSide() !== 0 || naBandejaAlta(ctx.die.pos)),
    update(dt, t) {
      kit.tick(dt, t);
      baixa.update(dt);
      // o «sim»: os ferrolhos correm (as balanças ficam no meio), a porta abre e, depois, a Casa trava as duas no meio de novo (a volta)
      if (tSim >= 0) {
        tSim += dt;
        ferK = Math.min(1, ferK + dt / 0.4);
        ferrolhoAlta.position.x = AE[0] + 0.2 - 0.3 * ferK;
        if (tSim > 0.6 && doorK < 1) {
          if (doorK === 0) ctx.sfx('door');
          doorK = Math.min(1, doorK + dt / 1.4);
          door.setOpen(doorK);
        }
        if (tSim > 2.2 && !baixa.locked) baixa.lock();
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as pedras da solução, a porta aberta, as balanças travadas no meio
    skip() {
      for (const c of SALA.casas) em[c.id] = RESOLVIDA[c.id] ?? null;
      aplica();
      solved = true;
      tSim = 99;
      ferK = 1;
      ferrolhoAlta.position.x = AE[0] - 0.1;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
