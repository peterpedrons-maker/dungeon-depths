// CAPÍTULO 4 · SALA 4 · A NAVE (docs/cap4/puzzles.md §4; docs/cap4/planta.md §4; PUZZLES.md Sala 65; `tools/verify_c4_nave.mjs`).
// TROCA + PESO + ECO: as duas balanças. Publicada em 23/12. DESIGN.md §243.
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
import { blocoGeo, c4Mats, caixaM, colarChao, entulho, malhaTeto, pedraArgola, pedraQuadrada, pilastra, solido, tetoRocha, uvCilindro } from './c4kit';
import { corLiquido, criaLuzFria } from '../luzfria';
import { noise3 } from '../rocha';
import { gotejo, type Superficie } from '../agua';
import type { Box, Casa, Ctx, Interactable, Rect, Room, Socket } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga
import { planPlace } from '../plan';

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
    c.visible = false; // (§248: a mira e a colisão continuam neste plano; o que se vê é a abóbada e a rocha, mais abaixo)
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1); // o oeste
  solido(B, M.dressed, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, PAT.y, Z1 + 0.45, { rect: false }); // (o pé da parede sul, abaixo da entrada)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS5 = !!planPlace('Onde a Água Cai'); // i18n-ok (chave da planta: com a s5, a porta dá no corredor de 12 m até ela, §249)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: comS5, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)
  // (o pano da parede da porta vê-se da sala seguinte por uma fresta da rocha, ao lado do corredor e não por ele: fica sempre desenhado, corteporta.ts)
  for (const o of door.slab.parent!.children) {
    const m = o as THREE.Mesh;
    if (!m.isMesh) continue;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!;
    if (b.max.x - b.min.x > 15) m.userData.fica = () => true;
  }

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
  // (cenógrafo, 20/12, §246) a coluna inteira, a mais alta da 1ª metade: o soco e o toro da base, o fuste em tambores que afina um palmo até em cima,
  // o capitel (equino e ábaco) a 7,2 m; do ábaco nascem as ARCADAS das duas fileiras (o muro com os arcos, até a abóbada) e os ARCOS que cruzam a
  // nave; no vão da cruz (onde falta o par de colunas) os dois arcos em diagonal se encontram no FECHO da abóbada, e é do fecho que a balança
  // alta pende. A caixa do dado continua a coluna inteira até o teto (a de antes)
  // (o que fica no alto e nunca é alvo nem obstáculo da mira: os tambores, os capitéis, as arcadas, os arcos e o fecho vão num lote à parte,
  // fora das superfícies: a mira e a leitura não os varrem a cada quadro)
  const BA = new Batch();
  const CAP = 7.2; // (onde o fuste acaba e o capitel começa)
  const ABACO = CAP + 0.52; // (o alto do ábaco: onde os arcos nascem)
  for (const x of SALA.colunata.x)
    for (const z of SALA.colunata.z) {
      // (cenógrafo, §247) as duas colunas dos berços Q1 e Q3 nascem de um PLINTO ALTO (0,4 m) que se estende até o berço: o pedestal de antes
      // entrava 4 a 16 cm no soco e no toro da coluna. O berço fica no plinto da coluna, como diz a casa; o fuste sai do plinto sem o toro
      const plinto = (x === -5 && z === -5) || (x === 5 && z === -5);
      const pe = plinto ? 0.4 : 0.47;
      const c = new THREE.Mesh(uvCilindro(new THREE.CylinderGeometry(0.385, 0.43, CAP - pe, 14), 0.41, CAP - pe, x * 3 + z), M.dressed);
      c.position.set(x, pe + (CAP - pe) / 2, z);
      B.add(c);
      for (let y = 1.9; y < CAP - 0.6; y += 1.75) {
        const k = (y - 0.47) / (CAP - 0.47);
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.43 - 0.045 * k + 0.012, 0.43 - 0.045 * k + 0.012, 0.035, 14), M.dressed);
        r.position.set(x, y, z);
        BA.add(r);
      }
      if (!plinto) {
        B.stone(1.12, 0.3, 1.12, M.dressed, x, 0.15, z); // o soco
        const toro = new THREE.Mesh(uvCilindro(new THREE.CylinderGeometry(0.5, 0.54, 0.17, 14), 0.52, 0.17), M.dressed);
        toro.position.set(x, 0.385, z);
        B.add(toro);
      }
      const eq = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.39, 0.3, 14), M.dressed); // o equino
      eq.position.set(x, CAP + 0.15, z);
      BA.add(eq);
      BA.stone(1.3, 0.22, 1.3, M.dressed, x, CAP + 0.41, z); // o ábaco
      BA.stone(0.7, H - ABACO, 0.7, M.dressed, x, (H + ABACO) / 2, z); // (o pé do arco, em cima do ábaco)
      boxes.push({ min: V(x - 0.45, 0, z - 0.45), max: V(x + 0.45, H, z + 0.45) }, { min: V(x - 0.56, 0, z - 0.56), max: V(x + 0.56, 0.47, z + 0.56) }, { min: V(x - 0.65, CAP, z - 0.65), max: V(x + 0.65, H, z + 0.65) });
      rects.push([x - 0.56, z - 0.56, x + 0.56, z + 0.56]);
    }
  {
    // AS ARCADAS (o muro de arcos em cima de cada fileira, do ábaco à abóbada) e os ARCOS que cruzam a nave. Um arco: o contorno de um vão de
    // `u0` a `u1` (ao longo do muro), nascendo em `y0` e subindo `sobe` (abatido quando o vão é largo), com o muro até `y1` em cima
    const extr = (sh: THREE.Shape, d: number) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 14 });
    const arcoDe = (u0: number, u1: number, y0: number, sobe: number) => {
      const meia = (u1 - u0) / 2;
      const h = Math.min(meia, sobe);
      const r = (meia * meia + h * h) / (2 * h);
      const uc = (u0 + u1) / 2;
      const yc = y0 + h - r;
      const a0 = Math.atan2(y0 - yc, meia);
      return { uc, yc, r, a0, a1: Math.PI - a0 };
    };
    const muroDeArcos = (vaos: [number, number][], y0: number, y1: number, sobe: number) => {
      // os vãos [u0, u1] (u0 < u1) ao longo do muro, em ordem; entre um vão e o outro, o pé do arco (em cima do ábaco)
      const sh = new THREE.Shape();
      sh.moveTo(vaos[0][0], y1);
      sh.lineTo(vaos[0][0], y0);
      vaos.forEach(([u0, u1], i) => {
        const a = arcoDe(u0, u1, y0, sobe);
        sh.absarc(a.uc, a.yc, a.r, a.a1, a.a0, true);
        if (i + 1 < vaos.length) sh.lineTo(vaos[i + 1][0], y0);
      });
      sh.lineTo(vaos[vaos.length - 1][1], y1);
      sh.closePath();
      return sh;
    };
    // as arcadas das duas fileiras: os vãos entre os ábacos (e as paredes do norte e do sul), em z (do norte para o sul)
    const zs = [...SALA.colunata.z].sort((a, b) => a - b); // (-21, -17, -9, -5)
    const vaos: [number, number][] = [];
    let u = Z0 + 0.02;
    for (const z of zs) {
      vaos.push([u, z - 0.65]);
      u = z + 0.65;
    }
    vaos.push([u, Z1 - 0.02]);
    for (const x of SALA.colunata.x) {
      // (o giro: o u do contorno vira o z do mundo; a espessura, 0,5 m em x)
      const m = new THREE.Mesh(extr(muroDeArcos(vaos, ABACO, H, 1.85), 0.5), M.dressed);
      m.rotation.y = -Math.PI / 2;
      m.position.set(x + 0.25, 0, 0);
      BA.add(m);
    }
    // os arcos que cruzam a nave, de coluna a coluna (fora o par da cruz): uma faixa de pedra de 40 cm
    const faixa = (half: number, y0: number, sobe: number, t: number) => {
      const a = arcoDe(-half, half, y0, sobe);
      const sh = new THREE.Shape();
      const ro = a.r + t;
      sh.moveTo(-half - 0.05, y0);
      sh.absarc(a.uc, a.yc, a.r, a.a1, a.a0, true);
      sh.lineTo(half + 0.05, y0);
      sh.lineTo(half + 0.05, Math.min(H - 0.02, a.yc + ro * Math.sin(a.a0) + t));
      sh.absarc(a.uc, a.yc, ro, a.a0 + 0.04, a.a1 - 0.04, false);
      sh.lineTo(-half - 0.05, Math.min(H - 0.02, a.yc + ro * Math.sin(a.a0) + t));
      sh.closePath();
      return sh;
    };
    for (const z of SALA.colunata.z) {
      const g = extr(faixa(5 - 0.65, ABACO, 1.85, 0.38), 0.44);
      g.translate(0, 0, -0.22);
      const m = new THREE.Mesh(g, M.dressed);
      m.position.set(0, 0, z);
      BA.add(m);
    }
    // o vão da cruz: os dois arcos em diagonal, de ábaco a ábaco, e o FECHO no meio (de onde a balança alta pende)
    for (const [xa, za, xb, zb] of [[-5, -9, 5, -17], [5, -9, -5, -17]] as const) {
      const dx = xb - xa;
      const dz = zb - za;
      const L = Math.hypot(dx, dz);
      const g = extr(faixa(L / 2 - 0.75, ABACO, 2.0, 0.3), 0.36);
      g.translate(0, 0, -0.18);
      const m = new THREE.Mesh(g, M.dressed);
      m.rotation.y = Math.atan2(-dz, dx);
      m.position.set((xa + xb) / 2, 0, (za + zb) / 2);
      BA.add(m);
    }
    BA.stone(0.8, 0.42, 0.8, M.dressed, 0, H - 0.21, -13); // o fecho
    BA.stone(0.56, 0.16, 0.56, M.dressed, 0, H - 0.5, -13);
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
      const m = new THREE.Mesh(blocoGeo(L_G, L_G, L_G, 4471 + dz * 10), M.stone);
      m.position.set(HW[0] - 0.42, HW[1] + L_G / 2, HW[2] + dz);
      B.add(m);
    }
    boxes.push({ min: V(HW[0] - 0.42 - L_G / 2, HW[1], HW[2] - 0.25 - L_G / 2), max: V(HW[0] - 0.42 + L_G / 2, HW[1] + L_G, HW[2] + 0.25 + L_G / 2) });
    B.stone(0.06, 0.04, 1.0, PM.iron, HW[0] - 0.42, HW[1] + L_G + 0.02, HW[2]); // (a cinta)
    // (§247) as correntes presas nas ORELHAS das quinas, um dedo para fora do prato: nunca raspam nas pedras presas nem no colar
    const orelhas = (x: number, y: number, z: number, t: number) => {
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        B.stone(0.07, 0.1, 0.07, PM.iron, x + dx * (t + 0.02), y - 0.03, z + dz * (t + 0.02));
        fixedChain(kit, PM.ironDark, [V(x + dx * (t + 0.02), y + 0.02, z + dz * (t + 0.02)), V(x, AE[1] - 0.15, z)]);
      }
    };
    orelhas(HW[0], HW[1], HW[2], tw);
    // (o gancho fica EMBAIXO do prato, preso no meio do fundo dele: só se vê e só se toca de baixo)
    B.stone(0.08, 0.1, 0.08, PM.iron, HW[0], HW[1] - 0.13, HW[2]);
    // (cenógrafo, §246) a SAIA do prato (a borda que desce um palmo: de baixo, ele se lê como prato, não como tábua) e, em volta do pé do gancho,
    // a roseta de pedra clara (o colar da argola, como a mísula dos ganchos de parede): de baixo, o gancho tem onde se ler
    const saia = (x: number, y: number, z: number, t: number) => {
      for (const [dx, dz, w, d] of [[0, -t, 2 * t + 0.06, 0.05], [0, t, 2 * t + 0.06, 0.05], [-t, 0, 0.05, 2 * t], [t, 0, 0.05, 2 * t]] as const) B.stone(w, 0.13, d, PM.ironDark, x + dx, y - 0.08 - 0.065, z + dz);
      boxes.push({ min: V(x - t - 0.03, y - 0.21, z - t - 0.03), max: V(x + t + 0.03, y - 0.08, z + t + 0.03) });
    };
    saia(HW[0], HW[1], HW[2], tw);
    {
      const ro = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.05, 8), M.collar);
      ro.position.set(HW[0], HW[1] - 0.105, HW[2]);
      B.add(ro);
    }
    // o prato leste: PEQUENO (o berço o enche)
    const te = 0.45;
    B.stone(2 * te, 0.08, 2 * te, PM.ironDark, HE[0], HE[1] - 0.04, HE[2]);
    boxes.push({ min: V(HE[0] - te, HE[1] - 0.08, HE[2] - te), max: V(HE[0] + te, HE[1], HE[2] + te) });
    saia(HE[0], HE[1], HE[2], te);
    orelhas(HE[0], HE[1], HE[2], te);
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
    estribo: true, // (§247: a pedra pende do gancho no meio do prato; as varas a atravessavam)
    carga: (sd) => (sd < 0 ? peso('LW1') + peso('LW2') : BX.pratos.LE.fixo + peso('LE1') + peso('LE2')),
  });
  const PAN_Y = 0.82; // (o alto da bandeja da makeScale, travada no meio)
  for (const sd of [-1, 1] as const) colar(sd * (1.6 + DOOR_PAN.berco), DOOR_PAN.z, PAN_Y);
  {
    // as presas do prato leste: uma GRANDE e uma PEQUENA, de lado no fundo, com a cinta
    // (§247) as duas saíram do meio de trás da bandeja (o montante do estribo passa ali) e a cinta, que flutuava em cima da pequena, virou a
    // SAPATA de ferro no pé de cada uma, chumbada na bandeja (como as presas das balanças do capítulo 2)
    const zp = DOOR_PAN.presas;
    for (const [x, L, sd] of [[1.16, L_G, 4481], [2.12, L_P, 4482]] as const) {
      const m = new THREE.Mesh(blocoGeo(L, L, L, sd), M.stone);
      m.position.set(x, PAN_Y + L / 2, zp);
      B.add(m);
      B.stone(L + 0.04, 0.04, L + 0.04, PM.iron, x, PAN_Y + 0.02, zp);
      for (const ex of [-1, 1]) B.stone(0.035, 0.08, 0.06, PM.ironDark, x + ex * (L / 2 + 0.015), PAN_Y + 0.05, zp);
      boxes.push({ min: V(x - L / 2, PAN_Y, zp - L / 2), max: V(x + L / 2, PAN_Y + L, zp + L / 2) });
    }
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
        B.stone(Math.abs(nx) * len + 0.075, 0.075, Math.abs(nz) * len + 0.075, PM.iron, l.a.x - nx * len / 2, l.a.y + 0.05, l.a.z - nz * len / 2);
        B.stone(0.16 + Math.abs(nz) * 0.1, 0.24, 0.16 + Math.abs(nx) * 0.1, PM.iron, l.a.x - nx * len, l.a.y + 0.05, l.a.z - nz * len);
        // (cenógrafo, §246) a mísula de pedra clara atrás da chapa (o colar da argola; a mesma de todo gancho do capítulo, `ganchoMalha`)
        B.stone(Math.abs(nz) * 0.3 + 0.1 * Math.abs(nx), 0.4, Math.abs(nx) * 0.3 + 0.1 * Math.abs(nz), M.collar, l.a.x - nx * (len + 0.02), l.a.y + 0.04, l.a.z - nz * (len + 0.02));
        B.stone(Math.abs(nz) * 0.2 + 0.14 * Math.abs(nx), 0.08, Math.abs(nx) * 0.2 + 0.14 * Math.abs(nz), M.collar, l.a.x - nx * (len - 0.01), l.a.y - 0.2, l.a.z - nz * (len - 0.01));
        {
          // (a caixa do dado da mísula, rente à parede ou à coluna: atrás da pedra que pende, não muda o alvo do gancho)
          const cx = l.a.x - nx * (len + 0.02);
          const cz = l.a.z - nz * (len + 0.02);
          boxes.push({ min: V(cx - 0.1 * Math.abs(nx) - 0.16 * Math.abs(nz), l.a.y - 0.25, cz - 0.1 * Math.abs(nz) - 0.16 * Math.abs(nx)), max: V(cx + 0.1 * Math.abs(nx) + 0.16 * Math.abs(nz), l.a.y - 0.08, cz + 0.1 * Math.abs(nz) + 0.16 * Math.abs(nx)) });
        }
        boxes.push({ min: V(Math.min(l.a.x, l.a.x - nx * len) - 0.14, l.a.y - 0.08, Math.min(l.a.z, l.a.z - nz * len) - 0.14), max: V(Math.max(l.a.x, l.a.x - nx * len) + 0.14, l.a.y + 0.18, Math.max(l.a.z, l.a.z - nz * len) + 0.14) }); // (o braço e a chapa)
      }
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 5, 10, Math.PI * 1.3), PM.iron);
      c.position.set(l.a.x, l.a.y, l.a.z);
      c.rotation.set(0, l.n ? Math.atan2(l.n[0], l.n[1]) + Math.PI / 2 : 0, Math.PI * 0.85);
      c.userData.noCollide = true; // (a curva do gancho, 14 cm: o dado que chega nela entra no alvo da casa; o braço tem caixa)
      kit.group.add(c);
    } else if (id === 'Q1' || id === 'Q3' || id === 'Q2') {
      // (o pedestal do berço, com o colar quadrado em cima)
      const y0 = id === 'Q2' ? GAL.y : 0;
      if (id === 'Q1') solido(B, M.dressed, boxes, rects, l.a.x - 0.45, 0, -5.56, -4.44, l.a.y, -4.44); // (§247: o plinto alto da coluna, até o berço)
      else if (id === 'Q3') solido(B, M.dressed, boxes, rects, 4.44, 0, -5.56, 5.56, l.a.y, l.a.z + 0.45);
      else solido(B, M.dressed, boxes, [], l.a.x - 0.4, y0, l.a.z - 0.4, l.a.x + 0.4, l.a.y, l.a.z + 0.4);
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
    else g = pedraArgola(M, PM.iron, L, L, L, 4490 + PEDRAS.indexOf(p));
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
        // (§247) a argola da pedra fica de través da curva do gancho (a curva olha para fora da parede; nos pratos, no plano xy)
        g.rotation.y = l.n ? Math.atan2(l.n[0], l.n[1]) : Math.PI / 2;
        caixa[p].min.set(l.a.x - L / 2, l.a.y - 0.1 - L, l.a.z - L / 2);
        caixa[p].max.set(l.a.x + L / 2, l.a.y - 0.1, l.a.z + L / 2);
      } else {
        g.position.set(l.a.x, l.a.y + L / 2, l.a.z);
        g.rotation.y = 0;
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

  // ══ A ARTE (cenógrafo, 20/12; DESIGN.md §246) ═══════════════════════════════════════════════════════════════════════════════════════════
  // O LUGAR: a nave do templo, inteira, a mais alta da 1ª metade: o lugar de PARAR E OLHAR. Do patamar (no escuro, a mureta para se apoiar) a
  // colunata corre até a porta, que é o único fogo da sala; a balança alta pende do fecho da abóbada, no vão da cruz. A água desce pela abóbada
  // seguindo a pedra: escorre pelos fustes (fios de líquen que sobem até o escuro, e é por eles que o olho sobe), vaza pela parede da galeria
  // (onde mora a ÚNICA luz fria: ela acende o prato alto, o gancho mais alto e a galeria) e pinga pela borda da galeria na nave lateral. O líquen
  // fica a 1,3 m ou mais de toda casa (o ✕ é do mesmo verde), longe da balança da porta e do caminho dela.
  // (§248) a LUZ FRIA: o líquido que brilha e o cristal (luzfria.ts), no lugar do líquen. A água desce pela pedra: dos CAPITÉIS (onde ela entra
  // pela abóbada, o cristal cresce no ábaco) pelos fustes até o pé; da racha alta da galeria (o cacho que é a fonte da única luz fria) pela
  // parede até a poça do chão da galeria, e dela pinga na nave lateral; um fio na parede oeste. E lá em cima, na rocha onde a abóbada caiu, o
  // CACHO MAIOR do capítulo até aqui, pendurado no escuro (não acende nada, não aponta nada: o olho sobe por ele e vê o teto)
  const longe: [number, number, number, number][] = SALA.casas.map((c) => [c.p[0], c.p[1], c.p[2], 1.4]);
  const lf = criaLuzFria({ seed: 4491, longe });
  const gotas: { x: number; z: number; yTop: number; yBot: number; period: number; phase: number }[] = [];
  {
    // os FIOS nos fustes (do capitel ao pé, na face que olha para a nave), só nas colunas longe das casas; o cacho no canto do ábaco, em cima
    const fios: [number, number, number][] = [[-5, -17, 0.15], [-5, -21, -0.1], [5, -9, 0.1], [5, -17, -0.12], [5, -21, 0.05]];
    for (const [x, z, dz] of fios) {
      const sx = x < 0 ? 1 : -1; // (a face que olha para a nave)
      const raio = (y: number) => 0.43 - (0.045 * (y - 0.47)) / (CAP - 0.47);
      lf.fioColuna(x, z, raio, 0.5, CAP - 0.05, Math.atan2(dz * 0.6, sx), { poca: 0.3 });
      lf.cacho(V(x + sx * 0.62, CAP + 0.3, z + dz * 0.6), V(sx, -0.55, dz), 0.58, { quantos: 4, deitado: 0.2 });
      kit.damp(x + sx * 0.7, 0.02, z, 0, 0, 0.1);
    }
    // a PAREDE DA GALERIA: a racha alta (o cacho grande), os fios que descem até o chão da galeria, a poça ali, a gota que atravessa a laje e cai
    // na nave lateral (a poça de baixo), o pé molhado
    const nE = V(-1, 0, 0);
    lf.cacho(V(X1, 8.5, -14.6), nE, 0.75, { quantos: 6, abre: 0.7, deitado: 0.25 });
    lf.cacho(V(X1, 9.2, -15.5), nE, 0.35, { quantos: 3 });
    lf.fio(V(X1, 8.3, -14.5), V(X1, GAL.y + 0.05, -14.8), nE, { w: 0.17, poca: 0.45, chao: GAL.y + 0.004 });
    lf.fio(V(X1, 9.0, -15.4), V(X1, GAL.y + 0.05, -15.15), nE, { w: 0.12 });
    lf.cacho(V(6.9, GAL.y - LAJE, -14.9), V(0, -1, 0), 0.2, { quantos: 3 });
    lf.fio(V(X1, GAL.y - 0.5, -14.8), V(X1, 0.06, -14.9), nE, { w: 0.13 });
    kit.damp(X1, 0.05, -14.9, -1, 0, 1.6);
    lf.poca(6.9, 0.004, -14.9, 0.55);
    gotas.push({ x: 6.9, z: -14.9, yTop: GAL.y - LAJE - 0.2, yBot: 0.02, period: 2.9, phase: 0.3 });
    gotas.push({ x: 7.4, z: -14.6, yTop: H - 0.5, yBot: GAL.y + 0.02, period: 4.4, phase: 1.7 });
    // A ÚNICA LUZ FRIA: na galeria, junto do cacho e da parede molhada (o prato alto a 3 m dela, o gancho mais alto em cima)
    kit.light(7.1, 6.1, -14.6, 0x58ba8a, 18);
    // a parede oeste também bebe: um cacho numa racha alta, o fio até o chão e a poça no pé (sem luz: só o brilho dele)
    lf.cacho(V(X0, H - 0.9, -11.3), V(1, 0, 0), 0.45, { deitado: 0.3 });
    lf.fio(V(X0, H - 1.05, -11.3), V(X0, 0.06, -11.7), V(1, 0, 0), { w: 0.15, poca: 0.4, chao: 0.004 });
    kit.damp(X0, 0.05, -11.7, 1, 0, 1.6);
  }
  // A ABÓBADA E A ROCHA (§248; pedido do Pedro: «o teto da Nave ficou estranho»). Do lado da entrada, o TETO DO TEMPLO ainda está lá: a laje de
  // cantaria em cima dos arcos (os arcos e as arcadas entram nela); a uns 7 a 9 m da entrada ela acaba QUEBRADA (a borda em dente, os blocos da
  // beirada soltos, um ou outro pendendo torto), e dali para o norte a abóbada caiu: em cima dos arcos, a ROCHA da caverna, em saliências, subindo
  // até 2,4 m acima do topo dos arcos, presa em cima das arcadas, das paredes e do fecho (os arcos ficam de pé contra o escuro, como nervuras)
  {
    const borda = (x: number) => -7.6 + 0.8 * noise3(x * 0.55, 0.5, 0.5, 4497) + 0.35 * Math.sin(x * 2.3);
    const LJ = 0.42; // (a espessura da laje)
    // a laje: o contorno com a borda em dente (do norte), para o sul até a parede da entrada
    const pts: [number, number][] = [];
    for (let x = X0; x <= X1 + 1e-6; x += 0.5) pts.push([x, borda(x)]);
    pts.push([X1, Z1], [X0, Z1]);
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
    const g = new THREE.ShapeGeometry(sh);
    const pa = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i);
      const z = pa.getY(i);
      pa.setXYZ(i, x, H - LJ, z);
      uv.setXY(i, x / ST, z / ST);
    }
    // (as faces olham para baixo)
    const ix = g.index!;
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, a);
    }
    g.computeVertexNormals();
    const laje = new THREE.Mesh(g, M.dressed);
    laje.userData.noCollide = true;
    BA.add(laje);
    // a beirada: os blocos da laje que sobraram, de lado, em dente (um aqui e ali solto e pendendo torto)
    let sd = 4498;
    const rr = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let x = X0 + 0.3; x < X1 - 0.2; x += 0.55 + rr() * 0.4) {
      const w = 0.5 + rr() * 0.45;
      const z = borda(x) + 0.12;
      const m = new THREE.Mesh(caixaM(w, LJ, 0.5 + rr() * 0.3, x * 7), M.dressed);
      const solto = rr() < 0.22 && Math.abs(x) < 4.2;
      m.position.set(x, H - LJ / 2 - (solto ? 0.18 + rr() * 0.2 : 0), z - (solto ? 0.15 : 0));
      m.rotation.set(solto ? -0.25 - rr() * 0.3 : (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.15, solto ? (rr() - 0.5) * 0.3 : 0);
      BA.add(m);
    }
    // a rocha: sobe só onde a abóbada caiu (ao norte da borda), presa nas arcadas, nos pilares de cima das colunas, no fecho e nas paredes
    const teto = tetoRocha({
      x0: X0,
      x1: X1,
      z0: Z0,
      z1: Z1,
      y: H,
      seed: 4499,
      sobe: 2.4,
      borda: 1.6,
      cell: 0.45,
      cheios: SALA.colunata.x.map((x) => [x - 0.25, Z0, x + 0.25, Z1] as [number, number, number, number]),
      fixos: [[0, -13, 1.3]],
      quanto: (x, z) => Math.min(1, Math.max(0, (borda(x) - 0.4 - z) / 1.2)),
    });
    kit.group.add(malhaTeto(teto, M.rockTeto));
    // O CACHO MAIOR, pendurado na rocha em cima do vão da cruz (longe do fecho e do tirante da balança), e dois menores pela rocha
    for (const [x, z, tam, q] of [[-2.6, -11.2, 1.35, 8], [2.9, -19.4, 0.65, 4], [-1.6, -21.6, 0.5, 4]] as const) lf.cacho(V(x, teto.y(x, z) + 0.05, z), V(0, -1, 0), tam, { quantos: q, abre: 0.6 });
  }
  // A MURETA do patamar (o lado da queda, a oeste): é dali que se para e olha a nave inteira
  B.stone(0.24, 0.5, -PAT.z0 - 0.02, M.dressed, PAT.x0 + 0.12, PAT.y + 0.25, PAT.z0 / 2);
  B.stone(0.32, 0.07, -PAT.z0, M.dressed, PAT.x0 + 0.12, PAT.y + 0.535, PAT.z0 / 2);
  boxes.push({ min: V(PAT.x0, PAT.y, PAT.z0), max: V(PAT.x0 + 0.28, PAT.y + 0.57, Z1) });
  rects.push([PAT.x0 - 0.04, PAT.z0, PAT.x0 + 0.28, Z1]);
  // a sombra no pé de cada coluna, o entulho dos cantos (longe do caminho e das casas) e o fogo da porta
  for (const x of SALA.colunata.x) for (const z of SALA.colunata.z) kit.contact(x, z, 1.6);
  entulho(B, M.dressed, 4493, -7.7, -23.7, -6.6, -22.9, 6);
  entulho(B, M.dressed, 4494, 6.5, -23.7, 7.7, -22.8, 6);
  entulho(B, M.dressed, 4495, -7.7, -3.2, -6.9, -1.0, 5);
  for (const [x0, z0, x1, z1] of [[-7.7, -23.7, -6.6, -22.9], [6.5, -23.7, 7.7, -22.8], [-7.7, -3.2, -6.9, -1.0]]) boxes.push({ min: V(x0 - 0.2, 0, z0 - 0.2), max: V(x1 + 0.2, 0.24, z1 + 0.2) });
  kit.light(0, 3.0, -21.5, 0xffb060, 14); // (a porta: o fogo das lâmpadas dela; a balança da porta no quente)
  kit.wear([[DESCE.x0 + 1, -5.6], [0, -12], [-3.2, -21.8], [-0.5, -23.2]], 1.2);

  B.flush(kit);
  BA.flush(kit, false);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  const semAnel = { anel() {}, update() {}, dispose() {}, mesh: null } as unknown as Superficie;
  const gotejos = gotejo(kit, semAnel, gotas, undefined, corLiquido.gota);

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
    ambient: { color: 0x6c96ae, intensity: 2.01 }, // (§268; antes, cenógrafo, §246: um tico acima das outras: a nave é o lugar de olhar, e a arcada tem de se ler no escuro)
    boxes: [...boxes, ...baixa.boxes, ...Object.values(caixa), ...kit.boxes],
    sockets,
    interactables,
    // (no fim da nave ouve-se a água antes de vê-la: a cachoeira da s5, do outro lado do corredor de 12 m; docs/cap4/planta.md §1)
    ambience: { size: 1.0, fontes: [{ som: 'queda', x: SALA.mundo.saida.x, y: 1.5, z: Z0 - 12, r: 27, v: 0.42, lp: 620 }], raros: [{ som: 'graos', cada: [40, 90] }] },
    // (o alcance faz parte da sala: o prato alto e o gancho mais alto, só da galeria; o gancho alto do oeste, só de baixo. O arremesso chega só às casas que
    // a zona do jogador toca, as `zonas` que o verificador confere; o dado de Peso continua sem subir do chão)
    autoAim: {
      raio: 7,
      chega: (p, face) => {
        const y = ctx.feetY();
        const zona = y > 3 ? 'G' : y > 1.9 && ctx.player.pos.z > SALA.zonas.L.rect[1] ? 'L' : 'F';
        if (face === 2) {
          // (o dado de Peso: as bandejas que a zona põe, `poe`)
          const b = SALA.bandejas.find((q) => Math.hypot(q.p[0] - p.x, q.p[2] - p.z) < 0.6 && Math.abs(q.p[1] - p.y) < 1.2);
          return !!b && (SALA.zonas[zona].poe as string[]).includes(b.id);
        }
        const c = casas.find((q) => q.ponto.distanceTo(p) < 0.1);
        return face === 4 && !!c && (SALA.zonas[zona].toca as string[]).includes(c.id);
      },
    },
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      const som = (q: string | null | undefined) => (q ? (q[1] === 'a' ? 'gancho' : q[0] === 'G' ? 'pedrona' : 'pedrinha') : null);
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [], som: [som(em[a]), som(em[b])] };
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
      gotejos.update(t);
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
