// CAPÍTULO 4 · SALA 8 · ENTULHO (docs/cap4/puzzles.md §8; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 69; DESIGN.md §252;
// `tools/verify_c4_entulho.mjs`). PORTA-PUZZLE (Troca + Fogo): AS TRANCAS DE PEDRA E O FOGO PELO CHÃO. Só com `?cap4=1`. Sem texto nenhum.
// O LUGAR: a abóbada caiu pela metade. A metade oeste ainda está em cima, rachada, pousada em ESCORAS de madeira (E1, E2, E3); a leste caiu em dois
// MONTES (o do nordeste, com a BOCA do óleo no alto, e o do sudeste, contra a parede leste, segurado pela CUNHA K), e um pedaço dela PENDE sobre
// o canto do sudeste, pousado em mais duas escoras (E4, E5). A PORTA da saída (parede oeste) está trancada por TRÊS TRANCAS de pedra (TN, TM, TS).
// No chão, as CANALETAS de óleo do cimbre (as setas do capítulo 1 dizem para onde o óleo desce) saem da boca e se repartem morro abaixo até a
// porta; pelo caminho, as TRAVESSAS (vigas deitadas sobre a canaleta) e, ao lado das bifurcações, as escoras com o pé na cuba. Tranca, escora,
// travessa e cunha: A MESMA VIGA, de madeira ou de pedra, num encaixe só (colar «viga»): dezessete vigas, quatro de pedra (as trancas e a
// travessa alta `b`).
// A REGRA (src/scene/entulhoFogo.js, a MESMA do verificador): o dado de Fogo só acende o BRASEIRO ABERTO (F0), ao pé da escada; a boca (O) é
// FECHADA. A Troca leva o fogo (casas de FOGO): o braseiro aceso com a boca apagada, e a boca pega. O óleo corre num clarão (~1,5 s): toda viga
// de madeira por onde ele passa queima e some; a de pedra o para. Escora queimada: o pedaço da abóbada em cima dela cai (a recusa: a Casa desfaz
// a corrida inteira). Sem queda: as três trancas queimadas, a porta abre e fica; sobrou tranca, a recusa. Enquanto o fogo corre, a Troca quica.
// A SOLUÇÃO (PUZZLES.md): com a face EM VEZ DE, TN ↔ E1, TM ↔ E3, TS ↔ E2 (pela lousa-painel da porta) e b ↔ e; acender o braseiro aberto com
// o dado de Fogo e trocar o fogo dele com a boca.
// O SEGREDO (D3, §8.12): a cunha K, no fim do ramo do canto, é a única viga que pode queimar sem castigo. Queimada numa corrida sem queda, o monte
// do sudeste escorrega para um vão do chão e abre o NICHO do MURAL da estrela que caiu (a parede pronta; o desenho é do `cenografo`, no traço do
// Contador) e o lugar da folha p39 (o texto é do `narrador`: ela aparece quando existir em story/herpages.ts). O nicho não fecha mais.
// A VOLTA: a porta aberta fica; a cada entrada a Casa repõe o cimbre do começo (as vigas, o óleo, o fogo), para o segredo continuar lá; com a
// porta aberta, as três trancas voltam RECOLHIDAS ao longo da parede, ao lado do vão (não barram a passagem), e continuam casas.
// O GRAYBOX: a arte fina é do `cenografo` (a madeira e a pedra legíveis de longe, a abóbada rachada, os montes, a lâmpada no alto, o mural).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { stairs } from './shell';
import { blocoGeo, c4Mats, caixaM, entulho, malhaTeto, solido, tetoRocha } from './c4kit';
import { criaLuzFria } from '../luzfria';
import { rockMass } from '../rocha';
import { makeBrazier } from '../brazier';
import { burntTexture } from '../firegrid';
import { lanternaMalha } from './c4obraparada';
import { planPlace } from '../plan';
import { entulhoFogo, type EntulhoCorrida } from '../entulhoFogo';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Casa, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { arteEntulho, sulcoTexture, TETO_FIXOS } from './c4entulhoArte'; // (§253) o lugar: a abóbada, os montes, a madeira, a luz fria, o mural

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §8.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 56 + x e y = -30 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-70 no mundo); a entrada fica num patamar 2 m acima
// (a planta: entra-se a -68).
const SALA = {
  "sala": "Entulho",
  "planta": {"nivel": -70, "largura": 16, "comprimento": 16, "teto": 8},
  "caixa": {"X0": -8, "X1": 8, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [56.0, -30.0], "nota": "x do mundo = 56 + x; y do mundo = -30 + z (planta_cap4.py: a sala 8 em x 48 a 64, y -46 a -30)", "entrada": {"parede": "S", "x": 0.0, "de": "a s7 (o corredor de 4 m na x 56 do mundo); entra-se a -68, num patamar 2 m acima do chão"}, "saida": {"parede": "W", "z": -8.0, "para": "a s9 (o corredor de 6 m na y -38 do mundo; entra-se nela pelo leste)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-3.0, -2.4, 3.0, 0.0], "y": 2.0, "escada": {"rect": [-4.6, -4.2, -3.0, -0.4], "o_que_e": "desce do patamar para o norte, colada à parede oeste do vão"}},
  "abobada": {"de_pe": "a metade oeste da abóbada ainda está em cima, rachada, e pousa nas escoras E1, E2 e E3", "pendurada": "um pedaço dela pende sobre o canto sudeste e pousa nas escoras E4 e E5", "caida": "a metade leste caiu: o monte do nordeste (onde fica a boca do óleo) e o monte do sudeste (contra o nicho do mural)"},
  "fogo": {
    "F0": {"p": [-5.6, 0.6, -4.4], "o_que_e": "um braseiro aberto, ao pé da escada: o dado de Fogo o acende; não está em canaleta nenhuma"},
    "O": {"p": [5.6, 2.2, -13.6], "o_que_e": "a boca do óleo: uma lâmpada FECHADA no alto do monte do nordeste, de onde saem as canaletas; o dado de Fogo não a acende (é fechada); a Troca põe fogo nela (com o do braseiro aberto)"}
  },
  "colar": "viga",
  "casas": [
    {"id": "a", "tipo": "travessa", "p": [4.4, -12.2], "o_que_e": "a viga deitada sobre a canaleta, ao pé do monte"},
    {"id": "b", "tipo": "travessa", "p": [3.2, -8.8], "o_que_e": "travessa do ramo do sul"},
    {"id": "c", "tipo": "travessa", "p": [1.0, -12.8], "o_que_e": "travessa do ramo do norte"},
    {"id": "d", "tipo": "travessa", "p": [-1.4, -6.6], "o_que_e": "travessa antes da tranca de baixo"},
    {"id": "e", "tipo": "travessa", "p": [4.6, -5.8], "o_que_e": "travessa do ramo do canto sudeste"},
    {"id": "f", "tipo": "travessa", "p": [-3.0, -12.4], "o_que_e": "travessa antes da tranca de cima"},
    {"id": "g", "tipo": "travessa", "p": [0.4, -10.2], "o_que_e": "travessa do meio"},
    {"id": "h", "tipo": "travessa", "p": [-3.6, -9.6], "o_que_e": "travessa antes da tranca do meio"},
    {"id": "E1", "tipo": "escora", "p": [-3.2, -14.4], "o_que_e": "escora da abóbada de pé, no norte"},
    {"id": "E2", "tipo": "escora", "p": [-1.2, -4.6], "o_que_e": "escora da abóbada de pé, perto do patamar"},
    {"id": "E3", "tipo": "escora", "p": [1.6, -9.0], "o_que_e": "escora da abóbada de pé, no meio"},
    {"id": "E4", "tipo": "escora", "p": [6.2, -7.0], "o_que_e": "escora do pedaço pendurado do sudeste"},
    {"id": "E5", "tipo": "escora", "p": [6.6, -4.6], "o_que_e": "a outra escora do pedaço pendurado"},
    {"id": "K", "tipo": "cunha", "p": [6.8, -2.2], "o_que_e": "a cunha baixa que segura o monte do sudeste contra a parede (atrás dele, o nicho do mural)"},
    {"id": "TN", "tipo": "tranca", "p": [-7.75, 2.0, -8.0], "cuba": [-7.5, -8.9], "o_que_e": "a tranca de cima da porta (o pé do suporte na cuba do norte)"},
    {"id": "TM", "tipo": "tranca", "p": [-7.75, 1.3, -8.0], "cuba": [-7.5, -8.0], "o_que_e": "a tranca do meio (a cuba do meio)"},
    {"id": "TS", "tipo": "tranca", "p": [-7.75, 0.6, -8.0], "cuba": [-7.5, -7.1], "o_que_e": "a tranca de baixo (a cuba do sul)"}
  ],
  "canaletas": [["O", "a"], ["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["d", "TS"], ["d", "E2"], ["e", "E4"], ["e", "E5"], ["e", "K"], ["c", "f"], ["c", "g"], ["f", "TN"], ["f", "E1"], ["g", "h"], ["g", "E3"], ["h", "TM"]],
  "inicio": {"pedra": ["TN", "TM", "TS", "b"], "nota": "as três trancas e a travessa b (um dique alto demais: fecha o ramo do sul inteiro) são de pedra; as outras treze vigas, de madeira"},
  "segredo": {"cunha": "K", "nicho": {"p": [7.95, 1.0, -1.6]}, "o_que_e": "o nicho do mural da estrela que caiu e a folha p39, atrás do monte do sudeste"},
  "porta": {"z": -8.0, "vao": [-8.9, -7.1], "julgamento": "o fogo (a ignição da boca) é a tentativa: a corrida é um clarão (a rede inteira em ~1,5 s) e, enquanto ela dura, a Troca quica; no fim, se queimou escora, a abóbada cai e a Casa desfaz a corrida inteira (recusa automática; a cunha e o monte voltam também); senão, o que queimou fica (a cunha queimada abre o nicho, que não fecha mais) e, se as três trancas queimaram, a porta abre e fica; se sobrou alguma, recusa. Não há «Tentar abrir»: a porta não julga, ela está trancada"},
  "custo": {"toque": 3, "andar": 6, "acender": 4, "corrida": 4, "recusa": 6, "pensar": 12, "pensar_segredo": 6}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto; // (o chão a -70, o teto a -62)
const REGRA = entulhoFogo(SALA);
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PAT = { x0: PX0, z0: PZ0, x1: PX1, z1: PZ1, y: SALA.patamar.y };
const [EX0, EZLOW, EX1] = SALA.patamar.escada.rect;
const ESC = { x0: EX0, x1: EX1, zLow: EZLOW, zHigh: -1.2, n: 8 }; // a escada: o patamarzinho de cima (z -1,2 a 0) e os oito degraus até o chão
const VEL = 12; // m/s: o clarão do óleo pelo chão (a rede inteira em ~1,3 s)
const ABOBADA_Y = 4.4; // o pé dos pedaços da abóbada de pé (a cabeça das escoras E1 a E3)
const PENDE_Y = 3.4; // o pé do pedaço pendurado do sudeste (a cabeça de E4 e E5)
const PORTA_VAO = SALA.porta.vao;
const TRANCA_X = SALA.casas.find((c) => c.id === 'TN')!.p[0];
const RECOLHE = -2.05; // (a porta aberta: as trancas que a Casa repõe ficam recolhidas ao longo da parede, ao norte do vão)
const MONTE_SE = { x0: 6.2, z0: -3.7, x1: X1, z1: -0.3 }; // o monte do sudeste, contra a parede leste (atrás dele, o nicho)
const NICHO = { z0: -2.7, z1: -0.5, prof: 0.75, h: 2.5 }; // o nicho do mural na parede leste
const MONTE_NE = { topo: 1.92 }; // o monte do nordeste: o alto da massa onde a boca pousa
const PAGE = 'p39'; // (a folha do segredo, C4.3: o texto é do narrador; ela só aparece quando existir em story/herpages.ts)

export function buildC4Entulho(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const CS = (id: string) => SALA.casas.find((c) => c.id === id)!;

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false;
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.dressed, boxes, [], X0 - 0.6, 0, Z1, X1 + 0.6, PAT.y, Z1 + 0.45); // (o pé da parede sul, abaixo da entrada)
  rects.push([X0, Z1, X1, Z1 + 0.45, PAT.y - 0.01]); // (embaixo da entrada; no patamar, passa-se)
  // o leste, com o NICHO do mural (atrás do monte do sudeste)
  const NX = X1 + NICHO.prof;
  solido(B, M.dressed, boxes, rects, X1, 0, Z0 - 0.6, NX + 0.1, H, NICHO.z0);
  solido(B, M.dressed, boxes, rects, X1, 0, NICHO.z1, NX + 0.1, H, Z1 + 0.6);
  solido(B, M.dressed, boxes, rects, NX, 0, NICHO.z0, NX + 0.1, H, NICHO.z1);
  solido(B, M.dressed, boxes, [], X1, NICHO.h, NICHO.z0, NX, H, NICHO.z1);
  // o arco lavrado do nicho (as ombreiras e o arco em degraus: a ponta dele aparece por cima do monte)
  for (const z of [NICHO.z0 - 0.09, NICHO.z1 + 0.09]) B.stone(0.12, NICHO.h, 0.18, M.collar, X1 - 0.05, NICHO.h / 2, z);
  for (let k = 0; k < 3; k++) B.stone(0.12, 0.16, NICHO.z1 - NICHO.z0 + 0.36 - k * 0.6, M.collar, X1 - 0.05, NICHO.h + 0.08 + k * 0.16, (NICHO.z0 + NICHO.z1) / 2);
  kit.add(floorPlane(X1, NX, NICHO.z0, NICHO.z1, 0.004, M.slabs, 2 * ST));
  // A PAREDE DO MURAL (D3, HISTORIA.md B12): pronta para o desenho do `cenografo` no traço do Contador (murais.ts / muralgiz.ts): Contáveis olhando
  // para cima, uma estrela caindo sobre uma casa; a estrela é uma lasca de cristal encravada, a única cor; a casa não aparece acesa
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(NICHO.z1 - NICHO.z0 - 0.2, NICHO.h - 0.5), new THREE.MeshLambertMaterial({ color: 0x8c8476 }));
  mural.position.set(NX - 0.012, 0.25 + (NICHO.h - 0.5) / 2, (NICHO.z0 + NICHO.z1) / 2);
  mural.rotation.y = -Math.PI / 2;
  mural.name = 'muralEstrela';
  mural.userData.mural = 'estrela'; // (o lugar do desenho: o cenógrafo troca o material)
  kit.add(mural);
  // a ENTRADA (sul, no patamar a +2) e a PORTA (oeste, no chão: trancada pelas três trancas; não julga, não tem argola)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS9 = !!planPlace('A Pedra Mais Velha'); // i18n-ok (chave da planta: sem a s9, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS9, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.porta.z, X0, X1, Z0, Z1) });

  // ══ O PATAMAR (+2: o lugar de ler a sala inteira), o peitoril e a escada colada a ele que desce para o norte ══
  solido(B, M.dressed, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  solido(B, M.dressed, boxes, rects, ESC.x0, 0, ESC.zHigh, ESC.x1, PAT.y, Z1);
  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: ESC.zHigh, yHigh: PAT.y, n: ESC.n }));
  const passo = (ESC.zHigh - ESC.zLow) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const za = ESC.zLow + k * passo;
    const top = ((k + 1) * PAT.y) / ESC.n;
    rects.push([ESC.x0 - 0.08, za, ESC.x0, za + passo, top]);
    if (za + passo <= PAT.z0 + 1e-6) rects.push([ESC.x1, za, ESC.x1 + 0.08, za + passo, top]);
  }
  // o peitoril (1 m: vê-se por cima; ninguém cai)
  const peitoril = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.95, z1 - z0, M.collar, (x0 + x1) / 2, PAT.y + 0.475, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.95, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  peitoril(PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.16);
  peitoril(PAT.x1 - 0.16, PAT.z0 + 0.16, PAT.x1, PAT.z1);
  peitoril(PAT.x0, PAT.z0 + 0.16, PAT.x0 + 0.16, ESC.zHigh);
  peitoril(ESC.x0, ESC.zHigh, ESC.x0 + 0.16, PAT.z1);

  // ══ A ABÓBADA: a metade oeste de pé, rachada (as lajes no alto), os três pedaços que pousam em E1, E2 e E3; o pedaço pendurado do sudeste
  // em E4 e E5 ══
  {
    // (rachada: três lajes com as frestas entre elas)
    for (const [x0, x1, z0, z1] of [[X0, -1.6, Z0, -9.6], [X0, 2.6, -9.5, -6.8], [X0, 0.8, -6.7, -2.9]] as const) {
      B.stone(x1 - x0, 0.6, z1 - z0, M.dressed, (x0 + x1) / 2, ABOBADA_Y + 0.9, (z0 + z1) / 2);
      boxes.push({ min: V(x0, ABOBADA_Y + 0.6, z0), max: V(x1, ABOBADA_Y + 1.2, z1) });
    }
    B.stone(4.0, 0.6, 3.2, M.dressed, -0.2, ABOBADA_Y + 0.9, -11.3); // (o canto da laje de cima, sobre E3 e o ramo do meio)
  }
  interface Pedaco {
    m: THREE.Mesh;
    y0: number;
    box: Box;
    caiK: number; // -1 = no lugar; senão, o tempo da queda
    esc: string[];
  }
  const pedacos: Pedaco[] = [];
  const pedaco = (x: number, z: number, w: number, d: number, y: number, esc: string[], seed: number, tilt = 0) => {
    const m = new THREE.Mesh(blocoGeo(w, 0.55, d, seed), M.dressed);
    m.position.set(x, y + 0.275, z);
    m.rotation.z = tilt;
    m.castShadow = true;
    kit.group.add(m);
    const box: Box = { min: V(x - w / 2, y, z - d / 2), max: V(x + w / 2, y + 0.55, z + d / 2) };
    pedacos.push({ m, y0: y + 0.275, box, caiK: -1, esc });
  };
  pedaco(-3.2, -14.4, 3.0, 2.6, ABOBADA_Y, ['E1'], 8101);
  pedaco(-1.2, -4.6, 2.8, 2.6, ABOBADA_Y, ['E2'], 8103);
  pedaco(1.6, -9.0, 2.8, 2.8, ABOBADA_Y, ['E3'], 8105);
  pedaco(6.6, -5.8, 2.8, 4.0, PENDE_Y, ['E4', 'E5'], 8107, 0.06);
  // (o pedaço pendurado: preso na parede leste por uma ponta, a outra nas escoras)
  B.stone(0.5, 0.9, 4.0, M.dressed, X1 - 0.25, PENDE_Y + 0.5, -5.8);

  // ══ OS MONTES: o do nordeste (a boca do óleo no alto) e o do sudeste (contra a parede, segurado pela cunha) ══
  {
    // (as massas de rocha: a de trás, alta, contra o canto; a do meio, onde a lâmpada pousa (o alto dela é o `topo`); as dos pés. O dado e o
    // jogador batem na caixa de cada uma)
    for (const [x, z, w, h, d, s] of [
      [6.8, -14.8, 2.8, 3.0, 2.4, 8201],
      [5.6, -13.6, 1.6, MONTE_NE.topo + 0.35, 1.4, 8207],
      [5.0, -15.2, 2.0, 1.8, 1.4, 8203],
      [7.5, -12.9, 1.2, 1.4, 1.2, 8205],
    ] as const) {
      kit.add(new THREE.Mesh(rockMass({ x, y: h / 2 - 0.35, z, w, h, d, seed: s, amp: 0.12, round: 0.55, cell: 0.4 }), M.rock));
      boxes.push({ min: V(x - w * 0.52, 0, z - d * 0.52), max: V(x + w * 0.52, h - 0.3, z + d * 0.52) });
      rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    }
  }
  const monte = new THREE.Group();
  {
    const S = MONTE_SE;
    for (const [x, z, w, h, d, s] of [
      [7.3, -2.0, 1.8, 2.6, 3.4, 8301],
      [6.9, -3.0, 1.2, 1.4, 1.2, 8303],
      [7.4, -0.9, 1.3, 1.8, 1.2, 8305],
    ] as const)
      monte.add(new THREE.Mesh(rockMass({ x, y: h / 2 - 0.25, z, w, h, d, seed: s, amp: 0.1, round: 0.5, cell: 0.4 }), M.rock));
    void S;
  }
  kit.group.add(monte);
  const monteBox: Box = { min: V(MONTE_SE.x0, 0, MONTE_SE.z0), max: V(MONTE_SE.x1, 2.3, MONTE_SE.z1) };
  // (o vão do chão para onde o monte escorrega: depois, entulho rente ao chão)
  const vao = new THREE.Mesh(new THREE.PlaneGeometry(MONTE_SE.x1 - MONTE_SE.x0, MONTE_SE.z1 - MONTE_SE.z0), new THREE.MeshLambertMaterial({ color: 0x2a2622 }));
  vao.rotation.x = -Math.PI / 2;
  vao.position.set((MONTE_SE.x0 + MONTE_SE.x1) / 2, 0.006, (MONTE_SE.z0 + MONTE_SE.z1) / 2);
  vao.visible = false;
  kit.add(vao);

  // ══ O FOGO: o braseiro aberto F0 (ao pé da escada; o dado de Fogo o acende) e a boca do óleo O (a lâmpada FECHADA no alto do monte) ══
  const F0p = SALA.fogo.F0.p;
  const F0 = makeBrazier(kit, ctx, F0p[0], F0p[2]);
  boxes.push(...F0.boxes);
  rects.push(F0.rect);
  const Op = SALA.fogo.O.p;
  const boca = lanternaMalha(M.iron, kit);
  boca.scale.setScalar(2.2);
  boca.position.set(Op[0], MONTE_NE.topo + 0.555 * 2.2, Op[2]);
  kit.group.add(boca);
  const bocaSprites: THREE.Object3D[] = [];
  boca.traverse((o) => {
    if ((o as THREE.Sprite).isSprite) bocaSprites.push(o);
  });
  const bocaLuz = kit.light(Op[0], MONTE_NE.topo + 0.7, Op[2] + 0.3, 0xff8a2a, 0);
  B.stone(0.9, 0.2, 0.9, M.collar, Op[0], MONTE_NE.topo - 0.08, Op[2]); // (o pé de pedra da lâmpada, no alto do monte)
  boxes.push({ min: V(Op[0] - 0.45, MONTE_NE.topo - 0.2, Op[2] - 0.45), max: V(Op[0] + 0.45, MONTE_NE.topo + 1.25, Op[2] + 0.45) });
  let fogoF0 = false;
  let fogoO = false;
  const poeFogo = (f0: boolean, o: boolean) => {
    fogoF0 = f0;
    fogoO = o;
    if (F0.lit !== f0) F0.light(f0, true);
    for (const s of bocaSprites) s.visible = o;
    bocaLuz.intensity = o ? 26 : 0;
  };

  // ══ AS CANALETAS (a árvore: as setas mostram para onde o óleo desce; cada ramo acaba numa viga ou na cuba do pé de uma) ══
  const P = REGRA.POS;
  const alturaNo = (n: string) => (n === 'O' ? MONTE_NE.topo + 0.02 : 0);
  interface Canal {
    set(k: number, queimado: boolean): void;
  }
  const canais: Record<string, Canal> = {};
  const canal = (a: string, b: string): Canal => {
    const A = V(P[a][0], alturaNo(a) + 0.012, P[a][1]);
    const Bp = V(P[b][0], alturaNo(b) + 0.012, P[b][1]);
    const dir = Bp.clone().sub(A);
    const L0 = dir.length();
    dir.normalize();
    const ini = a === 'O' ? 0.35 : 0.1;
    const fim = REGRA.TIPO[b] === 'travessa' ? 0.05 : 0.28;
    const len = L0 - ini - fim;
    const S = A.clone().addScaledVector(dir, ini);
    const lado = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(lado, dir).normalize();
    const base = new THREE.Matrix4().makeBasis(dir, up, new THREE.Vector3().crossVectors(dir, up));
    const mk = (w: number, mat: THREE.Material, y: number) => {
      const geo = new THREE.PlaneGeometry(len, w);
      geo.rotateX(-Math.PI / 2);
      geo.translate(len / 2, y, 0);
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(S);
      m.quaternion.setFromRotationMatrix(base);
      m.userData.noCollide = true;
      kit.group.add(m);
      return m;
    };
    const gt = sulcoTexture().clone(); // (§253: o sulco com a borda clara e as setas a cal, legível do patamar)
    gt.needsUpdate = true;
    gt.repeat.set(len / 0.32, 1);
    mk(0.3, new THREE.MeshLambertMaterial({ map: gt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }), 0);
    const bt = burntTexture().clone();
    bt.needsUpdate = true;
    bt.repeat.set(len / 0.32, 1);
    const bm = new THREE.MeshBasicMaterial({ map: bt, fog: false, transparent: true, depthWrite: false });
    const burn = mk(0.18, bm, 0.006);
    burn.scale.x = 0.0001;
    burn.visible = false;
    const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    front.scale.set(0.42, 0.36, 1);
    front.visible = false;
    kit.group.add(front);
    const lamp = kit.light(S.x, S.y + 0.5, S.z, 0xff7a2e, 0);
    const tmp = V(0, 0, 0);
    return {
      set(k, queimado) {
        burn.visible = k > 0.001;
        burn.scale.x = Math.max(0.0001, k);
        bm.color.setScalar(queimado ? 0.55 : 1);
        bm.opacity = queimado ? 0.6 : 1;
        front.visible = k > 0.001 && k < 1;
        tmp.copy(S).addScaledVector(dir, len * k);
        front.position.set(tmp.x, tmp.y + 0.18, tmp.z);
        front.material.map = kit.frame(performance.now() / 110);
        lamp.pos.set(tmp.x, tmp.y + 0.5, tmp.z);
        lamp.intensity = front.visible ? 16 : 0;
      },
    };
  };
  for (const [a, b] of SALA.canaletas) canais[`${a}>${b}`] = canal(a, b);
  // as cubas (o pé das escoras, das trancas e da cunha: onde o ramo acaba)
  for (const c of SALA.casas) {
    if (c.tipo === 'travessa') continue;
    const [x, z] = P[c.id];
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.1, 10, 1, true), M.collar);
    ring.position.set(x, 0.05, z);
    kit.add(ring);
    boxes.push({ min: V(x - 0.33, 0, z - 0.33), max: V(x + 0.33, 0.1, z + 0.33) });
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), M.dark);
    fundo.rotation.x = -Math.PI / 2;
    fundo.position.set(x, 0.008, z);
    fundo.userData.noPlan = true;
    kit.add(fundo);
  }

  // ══ AS VIGAS (dezessete casas de coisa do colar «viga»): cada encaixe tem a sua forma (deitada, de pé, atravessada, a cunha baixa), em
  // MADEIRA (escura, fina, o veio) ou em PEDRA (clara, grossa, as quinas lavradas): bem diferentes de longe ══
  interface Viga {
    id: string;
    tipo: string;
    grupo: THREE.Group;
    madeira: THREE.Mesh;
    pedra: THREE.Mesh;
    chama: THREE.Sprite;
    box: Box;
    ponto: THREE.Vector3;
    caixa: [number, number, number, number, number, number];
    meia: [number, number, number]; // as meias medidas da caixa (x, y, z) da pedra, em volta do meio
    meio: THREE.Vector3;
  }
  const vigas: Record<string, Viga> = {};
  const pai: Record<string, string> = Object.fromEntries(SALA.canaletas.map(([a, b]) => [b, a]));
  for (const c of SALA.casas) {
    const g = new THREE.Group();
    let madeira: THREE.Mesh;
    let pedra: THREE.Mesh;
    let meio: THREE.Vector3;
    let meia: [number, number, number];
    const seed = 8400 + c.id.charCodeAt(0) * 7 + (c.id.charCodeAt(1) || 0);
    if (c.tipo === 'travessa') {
      // deitada de través sobre a canaleta (perpendicular ao ramo que chega)
      const [x, z] = P[c.id];
      const [px, pz] = P[pai[c.id]];
      const L = 1.4;
      madeira = new THREE.Mesh(caixaM(L, 0.2, 0.22, seed), M.wood);
      madeira.position.y = 0.1;
      pedra = new THREE.Mesh(blocoGeo(L, 0.34, 0.34, seed), M.stone);
      pedra.position.y = 0.17;
      g.position.set(x, 0, z);
      const dx = x - px;
      const dz = z - pz;
      const dl = Math.hypot(dx, dz);
      g.rotation.y = Math.atan2(-dx / dl, -dz / dl); // (o comprimento de través do ramo: o x local vai para (-dz, dx))
      const ca = Math.abs(Math.cos(g.rotation.y));
      const sa = Math.abs(Math.sin(g.rotation.y));
      meio = V(x, 0.17, z);
      meia = [(ca * L) / 2 + (sa * 0.34) / 2, 0.17, (sa * L) / 2 + (ca * 0.34) / 2];
    } else if (c.tipo === 'escora') {
      const [x, z] = P[c.id];
      const topo = c.id === 'E4' || c.id === 'E5' ? PENDE_Y : ABOBADA_Y;
      madeira = new THREE.Mesh(caixaM(0.22, topo, 0.22, seed), M.woodV);
      madeira.position.y = topo / 2;
      const cab = new THREE.Mesh(caixaM(0.62, 0.14, 0.3, seed + 1), M.wood); // (a cabeça da escora, sob a abóbada)
      cab.position.y = topo / 2 - 0.07;
      madeira.add(cab);
      pedra = new THREE.Mesh(blocoGeo(0.36, topo, 0.36, seed), M.stone);
      pedra.position.y = topo / 2;
      g.position.set(x, 0, z);
      meio = V(x, topo / 2, z);
      meia = [0.2, topo / 2, 0.2];
    } else if (c.tipo === 'cunha') {
      const [x, z] = P[c.id];
      madeira = new THREE.Mesh(caixaM(0.3, 0.24, 1.4, seed), M.wood);
      madeira.position.y = 0.12;
      madeira.rotation.x = 0.06;
      pedra = new THREE.Mesh(blocoGeo(0.38, 0.34, 1.4, seed), M.stone);
      pedra.position.y = 0.17;
      g.position.set(x, 0, z);
      meio = V(x, 0.17, z);
      meia = [0.2, 0.17, 0.7];
    } else {
      // a tranca: atravessada na porta, de ombreira a ombreira
      const L = PORTA_VAO[1] - PORTA_VAO[0] + 0.5;
      madeira = new THREE.Mesh(caixaM(0.2, 0.2, L, seed), M.wood);
      pedra = new THREE.Mesh(blocoGeo(0.28, 0.28, L, seed), M.stone);
      g.position.set(c.p[0], c.p[1], c.p[2]);
      meio = V(c.p[0], c.p[1], c.p[2]);
      meia = [0.14, 0.14, L / 2];
    }
    madeira.castShadow = pedra.castShadow = true;
    g.add(madeira, pedra);
    const chama = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    chama.center.set(0.5, 0.05);
    chama.visible = false;
    kit.group.add(chama);
    kit.group.add(g);
    const ponto = meio.clone();
    if (c.tipo === 'escora') ponto.y = 1.3; // (o alvo da escora: à altura do peito, no fuste)
    const pad = c.tipo === 'tranca' ? [0.16, 0.16, 0.2] : c.tipo === 'escora' ? [0.24, 0.0, 0.24] : [0.12, 0.12, 0.12];
    const caixa: Viga['caixa'] = [meio.x - meia[0] - pad[0], Math.max(0, meio.y - meia[1] - pad[1]), meio.z - meia[2] - pad[2], meio.x + meia[0] + pad[0], meio.y + meia[1] + pad[1], meio.z + meia[2] + pad[2]];
    if (c.tipo === 'escora') caixa[4] = 2.4; // (o alvo da escora: do chão a 2,4 m; o resto do fuste é só obstáculo)
    // (cenógrafo, §253: a cunha fica enfiada sob o monte, que o dado acerta antes dela; o alvo dela sai até a boca da fresta, na frente do monte, e
    // sobe um palmo: um arremesso do chão a toca, não só o posicionar de perto. O ponto e a cunha não mudam)
    if (c.tipo === 'cunha') {
      caixa[0] = MONTE_SE.x0 - 0.35;
      caixa[4] = 0.95;
    }
    vigas[c.id] = { id: c.id, tipo: c.tipo, grupo: g, madeira, pedra, chama, box: { min: V(0, 0, 0), max: V(0, 0, 0) }, ponto, caixa, meia, meio };
  }
  // os suportes de ferro das trancas, nas duas ombreiras da porta
  for (const id of REGRA.TRA)
    for (const z of [PORTA_VAO[0] - 0.12, PORTA_VAO[1] + 0.12]) {
      B.stone(0.36, 0.06, 0.2, M.iron, TRANCA_X, CS(id).p[1] - 0.17, z);
      boxes.push({ min: V(TRANCA_X - 0.18, CS(id).p[1] - 0.2, z - 0.1), max: V(TRANCA_X + 0.18, CS(id).p[1] - 0.14, z + 0.1) });
    }

  // ══ A LUZ (cenógrafo, §253: a fria é UMA só, a do cacho grande da racha do teto, no vão onde a abóbada caiu: `c4entulhoArte.ts`; o quente só do
  // braseiro, da boca e do óleo correndo) ══
  const lf = criaLuzFria({ seed: 8501, longe: [...SALA.casas.map((c) => [P[c.id][0], 1.2, P[c.id][1], 1.0] as [number, number, number, number]), [X0, 1.3, SALA.porta.z, 2.2]] });

  // A FOLHA p39 (o segredo: no nicho do mural; o texto é do narrador, C4.3)
  const interactables: Interactable[] = [];
  let nichoAberto = false;
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
      leaf.position.set(X1 + 0.35, 0.012, -1.1);
      leaf.rotation.set(0, 0.5, 0.01);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.5,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => nichoAberto && !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  entulho(B, M.dressed, 8601, -7.6, -15.6, -5.0, -14.8, 8);
  entulho(B, M.dressed, 8602, 2.6, -15.6, 3.8, -13.8, 6);
  entulho(B, M.dressed, 8603, 7.0, -10.4, 7.8, -8.4, 6);
  boxes.push({ min: V(-7.7, 0, -15.7), max: V(-4.9, 0.25, -14.7) }, { min: V(2.5, 0, -15.7), max: V(3.9, 0.25, -13.7) }, { min: V(6.9, 0, -10.5), max: V(7.9, 0.25, -8.3) });
  arteEntulho({ kit, B, M, boxes, rects, caixa: SALA.caixa, H, lf, vigas, monte, boca, bocaSprites, nichoX: NX });
  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 8571, sobe: 1.2, fixos: TETO_FIXOS }), M.rockTeto));

  // ══ O ESTADO: o material de cada encaixe (pedra ou madeira), o que queimou, o fogo das duas casas de fogo ══
  let solved = false;
  let doorK = 0;
  const pedra = new Set<string>();
  const queimada = new Set<string>();
  let monteK = 0; // 0 = o monte no lugar; 1 = escorregou para o vão
  const recolhidas = () => solved; // (a porta aberta: as trancas repostas ficam recolhidas ao longo da parede)
  const poeViga = (id: string) => {
    const v = vigas[id];
    const p = pedra.has(id);
    const q = queimada.has(id);
    v.grupo.visible = !q;
    v.madeira.visible = !p;
    v.pedra.visible = p;
    v.madeira.scale.set(1, 1, 1);
    if (v.tipo === 'tranca') {
      const dz = recolhidas() ? RECOLHE : 0;
      v.grupo.position.z = CS(id).p[2] + dz;
      v.ponto.z = CS(id).p[2] + dz;
      v.caixa[2] = v.meio.z + dz - v.meia[2] - 0.2;
      v.caixa[5] = v.meio.z + dz + v.meia[2] + 0.2;
    }
    const m = p ? 1 : 0.7;
    const zc = v.tipo === 'tranca' && recolhidas() ? v.meio.z + RECOLHE : v.meio.z;
    if (q) {
      v.box.min.set(0, -99, 0);
      v.box.max.set(0, -99, 0);
    } else {
      v.box.min.set(v.meio.x - v.meia[0] * (v.tipo === 'tranca' || v.tipo === 'escora' ? m : 1), v.meio.y - v.meia[1], zc - v.meia[2]);
      v.box.max.set(v.meio.x + v.meia[0] * (v.tipo === 'tranca' || v.tipo === 'escora' ? m : 1), v.meio.y + v.meia[1], zc + v.meia[2]);
    }
  };
  const poePedaco = (pd: Pedaco, y: number) => {
    pd.m.position.y = y;
    pd.box.min.y = y - 0.275;
    pd.box.max.y = y + 0.275;
  };
  const poeMonte = () => {
    monte.position.y = -monteK * 2.4;
    monte.visible = monteK < 0.999;
    vao.visible = monteK > 0.5;
    monteBox.max.y = monteK > 0.5 ? -50 : 2.3;
    monteBox.min.y = monteK > 0.5 ? -51 : 0;
  };

  // A CORRIDA (a ignição da boca é a tentativa): o fogo pelas canaletas, as vigas de madeira queimando, os pedaços da abóbada caindo
  let corrida: { t: number; r: EntulhoCorrida; caiu: string[]; acende: Set<string>; fimK: number; fase: 'corre' | 'monte' | 'fim' } | null = null;
  const queimaT: Record<string, number> = {};
  const recomeca = () => {
    pedra.clear();
    for (const id of SALA.inicio.pedra) pedra.add(id);
    queimada.clear();
    for (const id of Object.keys(vigas)) {
      vigas[id].chama.visible = false;
      delete queimaT[id];
      poeViga(id);
    }
    for (const pd of pedacos) {
      pd.caiK = -1;
      pd.m.rotation.x = 0;
      poePedaco(pd, pd.y0);
    }
    for (const c of Object.values(canais)) c.set(0, false);
    poeFogo(false, false);
    corrida = null;
  };
  const acende = () => {
    // a boca pegou: o óleo corre
    const r = REGRA.corrida(pedra, VEL);
    const j = REGRA.julga(pedra);
    corrida = { t: 0, r, caiu: j.caiu, acende: new Set(), fimK: 0, fase: 'corre' };
    ctx.sfx('spread', undefined, V(Op[0], Op[1], Op[2]));
  };
  recomeca();
  poeMonte();

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): as dezessete vigas (coisa, colar «viga»), o braseiro aberto e a boca (fogo) ══
  const casas: Casa[] = SALA.casas.map((c) => {
    const v = vigas[c.id];
    return {
      id: c.id,
      especie: 'coisa',
      colar: SALA.colar,
      ponto: v.ponto,
      caixa: v.caixa,
      conteudo: () => (queimada.has(c.id) ? null : pedra.has(c.id) ? 'pedra' : 'madeira'), // i18n-ok (o estado, para os testes)
      ativa: () => !queimada.has(c.id),
      corpo: () => [v.grupo],
    };
  });
  casas.push(
    { id: 'F0', especie: 'fogo', ponto: F0.bowl.clone(), raio: 0.55, conteudo: () => (fogoF0 ? 'fogo' : null), corpo: () => [] },
    { id: 'O', especie: 'fogo', ponto: V(Op[0], MONTE_NE.topo + 0.7, Op[2]), raio: 0.6, conteudo: () => (fogoO ? 'fogo' : null), corpo: () => [boca] },
  );

  // A LOUSA-PAINEL DA PORTA (§184): as três trancas juntas na porta («Tocar a porta»)
  {
    const hitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(PORTA_VAO[1] - PORTA_VAO[0] + 0.6, 2.4), hitMat);
    hit.position.set(TRANCA_X + 0.35, 1.3, SALA.porta.z);
    hit.rotation.y = Math.PI / 2;
    const ctr = V(TRANCA_X, 1.3, SALA.porta.z);
    const alvos = (): PainelAlvo[] => REGRA.TRA.map((id) => ({ p: vigas[id].ponto.clone(), n: V(1, 0, 0), obj: vigas[id].grupo }));
    const painel: Painel = {
      center: (out) => out.copy(ctr),
      normal: V(1, 0, 0),
      span: 1.05,
      largura: 1.3,
      pick: 0.35,
      alvos,
      ativo: () => ctx.here() && !solved && !corrida,
      rotulo: T('Tocar a porta', 'Touch the door', 'Tocar la puerta'),
      dica: { pc: T('Clique numa tranca', 'Click a bar', 'Haz clic en una tranca'), toque: T('Toque numa tranca', 'Tap a bar', 'Toca una tranca') },
    };
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = painel;
    kit.group.add(hit);
    kit.surfaces.push(hit);
  }

  const estado = () => ({ pedra: [...pedra].sort(), queimada: [...queimada].sort(), F0: fogoF0, O: fogoO, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__entulho = () => ({ ...estado(), nichoAberto, monte: monteK, corrida: corrida ? { t: +corrida.t.toFixed(2), fase: corrida.fase, caiu: corrida.caiu, queima: [...corrida.r.q] } : null, julga: REGRA.julga(pedra) });

  // o chão: 0; o patamar e o patamarzinho de cima da escada a +2; os degraus
  const groundY = (x: number, z: number) => {
    if (x >= PAT.x0 && x <= PAT.x1 && z >= PAT.z0) return PAT.y;
    if (x >= ESC.x0 && x <= ESC.x1 && z >= ESC.zHigh) return PAT.y;
    if (x >= ESC.x0 && x <= ESC.x1 && z > ESC.zLow) return Math.min(PAT.y, (Math.ceil((z - ESC.zLow) / passo - 1e-6) * PAT.y) / ESC.n);
    return 0;
  };
  let estavaAqui = false;

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Entulho', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Algo range lá em cima.', 'Something creaks up above.', 'Algo cruje allá arriba.'), // (narrador, 21/12: o clima, pelo ouvido; nada das vigas, do óleo nem das trancas; docs/cap4/textos.md §13)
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
    startYaw: 0, // (de frente para o norte: a sala inteira do alto, a boca no monte à direita, a porta à esquerda)
    fog: { color: '#060505', near: 12, far: 36 },
    ambient: { color: 0x4e504c, intensity: 2.05 }, // (cenógrafo, §253: o banho frio; a rede inteira se lê do patamar com uma luz fria só)
    boxes: [...boxes, ...Object.values(vigas).map((v) => v.box), ...pedacos.map((p) => p.box), monteBox, ...kit.boxes],
    sockets: [F0.socket],
    interactables,
    ambience: { size: 0.9 },
    autoAim: { raio: 7 },
    casas: () => casas,
    segurada: () => !!corrida, // (enquanto o fogo corre, a Casa está julgando: a Troca quica)
    trocar(a, b) {
      if (a in vigas && b in vigas) {
        const pa = pedra.has(a);
        const pb = pedra.has(b);
        pedra.delete(a);
        pedra.delete(b);
        if (pb) pedra.add(a);
        if (pa) pedra.add(b);
        poeViga(a);
        poeViga(b);
        return { a: [pb ? vigas[a].pedra : vigas[a].madeira], b: [pa ? vigas[b].pedra : vigas[b].madeira] };
      }
      // o fogo (F0 e O): quem está aceso troca; a boca acesa é a ignição (a troca primeiro, o julgamento lê o estado novo)
      const novoO = fogoF0;
      poeFogo(fogoO, novoO);
      if (novoO && !corrida) acende();
      return {};
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()];
      // (as vigas de pé no chão: a escora, a travessa e a cunha deitadas, a tranca na porta (ou recolhida ao longo da parede); a queimada, não)
      for (const v of Object.values(vigas)) {
        if (queimada.has(v.id)) continue;
        if (v.tipo === 'escora') r.push([v.meio.x - 0.22, v.meio.z - 0.22, v.meio.x + 0.22, v.meio.z + 0.22]);
        else if (v.tipo === 'tranca') r.push([v.caixa[0], v.caixa[2], v.caixa[3], v.caixa[5]]);
        else r.push([v.box.min.x, v.box.min.z, v.box.max.x, v.box.max.z]);
      }
      for (const pd of pedacos) if (pd.caiK >= 0) r.push([pd.box.min.x, pd.box.min.z, pd.box.max.x, pd.box.max.z, pd.box.max.y]);
      if (monteK < 0.5) r.push([MONTE_SE.x0, MONTE_SE.z0, MONTE_SE.x1, MONTE_SE.z1]);
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      if (p.x < X0 + Rd) bb('x', X0 + Rd, 1);
      else if (p.x > X1 - Rd) bb('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      // a cada entrada a Casa repõe o cimbre do começo (as vigas, o óleo, o fogo; a porta aberta fica)
      const aqui = ctx.here();
      if (aqui && !estavaAqui && !corrida && (queimada.size || pedra.size !== SALA.inicio.pedra.length || SALA.inicio.pedra.some((x) => !pedra.has(x)) || fogoF0)) recomeca();
      estavaAqui = aqui;
      // o dado de Fogo acende o braseiro aberto (só ele: a boca é fechada; na viga e na canaleta, um dado comum)
      if (!corrida && !fogoF0 && ctx.dark() === 0 && F0.touched()) {
        F0.light(true);
        fogoF0 = true;
      }
      F0.update(t);
      if (corrida) {
        const c = corrida;
        c.t += dt;
        const { r } = c;
        for (const k of r.canais) canais[`${k.a}>${k.b}`].set(Math.max(0, Math.min(1, (c.t - k.t0) / Math.max(1e-3, k.t1 - k.t0))), false);
        // as vigas de madeira que o fogo alcança queimam (a chama, a viga encolhe e some)
        for (const id of r.q) {
          const t0 = r.t[id];
          if (t0 === undefined || c.t < t0) continue;
          if (!c.acende.has(id)) {
            c.acende.add(id);
            queimaT[id] = c.t;
            if (ctx.here()) ctx.sfx('spread', undefined, vigas[id].meio);
          }
          const v = vigas[id];
          const k = Math.min(1, (c.t - queimaT[id]) / 0.8);
          v.chama.visible = k < 1;
          const alto = v.tipo === 'escora' ? Math.min(2.2, v.meia[1] * 2) : 0.9;
          v.chama.scale.set(0.7, alto * (1 - 0.5 * k), 1);
          v.chama.position.set(v.meio.x, v.tipo === 'tranca' ? v.grupo.position.y - 0.12 : 0.05, v.tipo === 'tranca' ? v.grupo.position.z : v.meio.z);
          v.chama.material.map = kit.frame(t * 9 + v.meio.x, true);
          v.madeira.scale.setScalar(Math.max(0.05, 1 - k * 0.9));
          if (k >= 1 && !queimada.has(id)) {
            queimada.add(id);
            poeViga(id);
          }
          // escora queimada: o pedaço da abóbada em cima dela cai
          if (v.tipo === 'escora' && k > 0.55) for (const pd of pedacos) if (pd.caiK < 0 && pd.esc.includes(id)) pd.caiK = c.t;
        }
        for (const pd of pedacos) {
          if (pd.caiK < 0) continue;
          const tt = c.t - pd.caiK;
          const y = Math.max(0.3, pd.y0 - 7 * tt * tt);
          if (y <= 0.3 && pd.m.position.y > 0.3) {
            ctx.sfx('stoneFall', undefined, pd.m.position);
            if (ctx.here()) ctx.shake(0.8, 0.6);
          }
          poePedaco(pd, y);
          pd.m.rotation.x = Math.min(0.25, tt * 0.3);
        }
        // o fim: o fogo apagou e o que tinha de cair caiu
        const fim = r.fim + 1.0 + (c.caiu.length ? 0.8 : 0);
        if (c.fase === 'corre' && c.t >= fim) {
          poeFogo(false, false);
          if (c.caiu.length) {
            // a abóbada caiu: a Casa desfaz a corrida inteira (a cunha e o monte voltam também)
            corrida = null;
            ctx.recusa({ entrada: true });
          } else {
            for (const k of r.canais) canais[`${k.a}>${k.b}`].set(1, true);
            const cunha = REGRA.KUN.some((k) => r.q.has(k));
            if (cunha && !nichoAberto) {
              nichoAberto = true;
              ctx.sfx('stoneSlide', undefined, V(7, 1, -2));
            }
            c.fase = cunha ? 'monte' : 'fim';
            c.fimK = c.t;
          }
        }
        if (corrida && c.fase === 'monte') {
          monteK = Math.min(1, (c.t - c.fimK) / 1.6);
          poeMonte();
          if (monteK >= 1) {
            ctx.sfx('secret');
            c.fase = 'fim';
            c.fimK = c.t;
          }
        }
        if (corrida && c.fase === 'fim' && c.t >= c.fimK + (REGRA.TRA.every((x) => r.q.has(x)) ? 0 : 1.2)) {
          corrida = null;
          if (REGRA.TRA.every((x) => r.q.has(x))) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa({ entrada: true });
        }
      }
      // a porta (as três trancas queimadas): sobe e fica
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.4);
        door.setOpen(doorK);
      }
    },
    reset() {
      solved = false;
      doorK = 0;
      door.setOpen(0);
      nichoAberto = false;
      monteK = 0;
      poeMonte();
      recomeca();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: as vigas e o óleo de volta, o fogo apagado. NÃO volta: o nicho aberto (o segredo) e a porta aberta
    recomecar() {
      recomeca();
    },
    estado,
    // (salvamento) a sala de trás volta com a porta aberta e o cimbre do começo (as trancas recolhidas)
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
      recomeca();
    },
    isSolved: () => solved,
    bonus: () => nichoAberto,
    dispose() {},
  };
}
