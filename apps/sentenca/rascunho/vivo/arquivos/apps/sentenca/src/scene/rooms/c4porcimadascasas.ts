// CAPÍTULO 4 · SALA 6 · POR CIMA DAS CASAS (docs/cap4/puzzles.md §6; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 67; DESIGN.md §250;
// `tools/verify_c4_porcimadascasas.mjs`). OS ECOS COMO PEÇA: A FRASE MUDA DE DONO. Publicada em 23/12.
// O LUGAR: por cima das casas da cidade, a oficina onde os Contáveis separavam as pedras das casas e as desciam por uma boca no chão (a LAJE
// PARTIDA: embaixo, 25 m, a praça da s10 e as janelas acesas). Três ECOS trabalham, cada um no seu lugar (quem ESCOLHE, na bancada da parede norte,
// com o rótulo ESCOLHA na frente; quem CONTA, na prateleira ao lado; quem PEGA, no bloco da parede leste), e o quarto lugar é o BANCO VAZIO na beira
// da laje (quem descia as pedras foi chamado). Em cima de cada lugar, num gancho, uma TÁBUA com uma frase talhada («EU ...»); duas mais no CABIDE da
// parede sul (guarda: nada embaixo). No lintel da porta, a lei da oficina: «DIZER IGUAL FAZER CONFIRMADO».
// A REGRA (src/scene/porcimaLeitura.js, a MESMA do verificador): a Casa abre a porta quando a tábua de cada um dos quatro lugares diz a verdade de
// quem está embaixo dela. EU = quem está embaixo (no banco vazio, ninguém); ESCOLHER = PEGAR + EM VEZ DE. Os ecos não se mexem de lugar e não
// seguram casa: eles FAZEM, e o que fazem depende das pedras ao alcance deles (o gesto muda no fim do laço: `Eco.gesto`).
// A SOLUÇÃO (PUZZLES.md): a face EM VEZ DE: a UM (bancada) ↔ a TRÊS (nicho de quem pega); as tábuas: quem escolhe ↔ quem conta, quem conta ↔ quem
// pega, quem pega ↔ o gancho do cabide com «EU PEGAR PEDRA UM»; «Tentar abrir» a porta (a da argola). Errado: a recusa (o escuro, tudo de volta, o
// jogador no patamar). Nada acende antes do «sim»; aceito, a porta abre e fica aberta.
// O GRAYBOX: a arte fina é do `cenografo` (a oficina, os gestos, o fundo pintado da praça embaixo da laje até a s10 existir); as frases das tábuas,
// do lintel e do rótulo são as do enigmista, conferidas pelo `narrador` sem mudança (21/12, docs/cap4/textos.md §12); o nome na tela é «Cobertura».
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { ecoCaixa, ecoJoints, keyPose, makeEco, type Eco, type EcoPose } from '../ecos';
import { makeInscription, type Inscription } from '../inscription';
import { stairsX } from './shell';
import { c4Mats, caixaM, colarChao, malhaTeto, pedraQuadrada, solido, tetoRocha } from './c4kit';
import { arteOficina } from './c4porcimaArte'; // (cenógrafo, §251)
import { ganchoMalha } from './c4obraparada';
import { criaLuzFria } from '../luzfria';
import { lightShaft } from '../fx';
import { fundoCidade } from '../cidadeFundo';
import { planPlace } from '../plan';
import { porcimaLeitura } from '../porcimaLeitura';
import type { Box, Casa, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §6.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 36 + x e y = -8 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão da oficina (-67 no mundo); a entrada (oeste) fica 1 m
// acima, num patamar com degraus para o leste (a planta: entra-se a -66).
const SALA = {
  "sala": "Por Cima das Casas",
  "planta": {"nivel": -67, "largura": 16, "comprimento": 16, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [36.0, -8.0], "nota": "x do mundo = 36 + x; y do mundo = -8 + z (planta_cap4.py: a sala 6 em x 28 a 44, y -24 a -8)", "entrada": {"parede": "W", "z": -14.0, "de": "a s5 (o corredor de 6,5 m na y -22 do mundo); entra-se a -66, 1 m acima do chão: o patamar"}, "saida": {"parede": "E", "z": -8.0, "para": "a s7 (o corredor de 4 m na y -16 do mundo; a pergunta q21, ESCOLHER, no meio)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "alvo_nicho": 0.5,
  "patamar": {"rect": [-8.0, -15.5, -6.0, -12.5], "y": 1.0, "nota": "os degraus descem para o leste (x -6 a -5)"},
  "laje": {"rect": [-5.5, -7.5, -2.0, -4.0], "borda": 0.3, "o_que_e": "a laje partida: a boca por onde se desciam as pedras para as casas; embaixo, 25 m, a praça da s10 (as janelas acesas). Borda de 30 cm e colisão: ninguém cai; o dado que cai por ela volta à mão"},
  "porta": {"z": -8.0, "lintel": ["dizer", "igual", "fazer", "conf"], "julgamento": "Tentar abrir (olhando a porta, a da argola): abre se a tábua de cada um dos quatro lugares diz a verdade de quem está embaixo dela; senão, ctx.recusa({ entrada: true })"},
  "rotulo": {"palavra": "escolha", "onde": "E", "p": [-2.5, 0.45, -13.95], "o_que_e": "ESCOLHA talhado na frente da bancada de quem escolhe (casa de palavra de conceito sem par na sala: quica sempre)"},
  "lugares": {
    "E": {"nome": "quem escolhe", "eco": "o eco que escolhe", "p": [-2.5, -15.2], "yaw": 0, "casas": ["e1", "e2"], "gancho": "hE", "faz": "olha as duas pedras da bancada e pega a GRANDE (em vez da pequena), erguendo uma cópia dela em pontos; duas do mesmo tamanho: olha uma e outra, e não pega nenhuma; uma só: pega-a direto, sem olhar a casa vazia; nenhuma: fica parado"},
    "K": {"nome": "quem conta", "eco": "o eco que conta", "p": [4.0, -15.2], "yaw": 0, "casas": ["k1", "k2", "k3"], "gancho": "hK", "faz": "bate uma vez em cada pedra da prateleira, da esquerda para a direita (um pó de luz por batida); na casa vazia a mão passa sem bater"},
    "P": {"nome": "quem pega", "eco": "o eco que pega", "p": [7.1, -11.5], "yaw": -1.5708, "casas": ["p1"], "gancho": "hP", "faz": "estende a mão para o nicho do bloco e ergue o que houver (a cópia em pontos); vazio: a mão volta vazia"},
    "O": {"nome": "o banco vazio", "eco": null, "p": [-1.3, -5.75], "casas": [], "gancho": "hO", "faz": "ninguém: o banco de quem descia as pedras pela laje, com a corda e a roldana do guincho"}
  },
  "cabide": ["r1", "r2"],
  "casas": [
    {"id": "hE", "colar": "argola", "p": [-2.5, 3.0, -15.85], "o_que_e": "o gancho em cima de quem escolhe (parede norte)"},
    {"id": "hK", "colar": "argola", "p": [4.0, 3.0, -15.85], "o_que_e": "o gancho em cima de quem conta (parede norte)"},
    {"id": "hP", "colar": "argola", "p": [7.85, 3.0, -11.5], "o_que_e": "o gancho em cima de quem pega (parede leste)"},
    {"id": "hO", "colar": "argola", "p": [-1.0, 3.0, -5.75], "o_que_e": "o gancho na trave do guincho, em cima do banco vazio"},
    {"id": "r1", "colar": "argola", "p": [-4.0, 2.4, -0.15], "o_que_e": "o cabide das tábuas, na parede sul (guarda: nenhum lugar embaixo)"},
    {"id": "r2", "colar": "argola", "p": [0.0, 2.4, -0.15], "o_que_e": "o outro gancho do cabide"},
    {"id": "e1", "colar": "quadrado", "p": [-3.4, 0.9, -14.3], "o_que_e": "o nicho da esquerda (de quem olha) da bancada de quem escolhe"},
    {"id": "e2", "colar": "quadrado", "p": [-1.6, 0.9, -14.3], "o_que_e": "o nicho da direita da bancada de quem escolhe"},
    {"id": "k1", "colar": "quadrado", "p": [2.8, 0.9, -14.3], "o_que_e": "o 1º nicho da prateleira de quem conta"},
    {"id": "k2", "colar": "quadrado", "p": [4.0, 0.9, -14.3], "o_que_e": "o 2º nicho da prateleira"},
    {"id": "k3", "colar": "quadrado", "p": [5.2, 0.9, -14.3], "o_que_e": "o 3º nicho da prateleira"},
    {"id": "p1", "colar": "quadrado", "p": [6.0, 0.9, -11.5], "o_que_e": "o nicho no bloco diante de quem pega"}
  ],
  "pedras": {"UM": {"nome": "n1", "tamanho": "GRANDE"}, "DOIS": {"nome": "n2", "tamanho": "PEQUENA"}, "TRES": {"nome": "n3", "tamanho": "GRANDE"}, "QUATRO": {"nome": "n4", "tamanho": "PEQUENA"}, "CINCO": {"nome": "n5", "tamanho": "PEQUENA"}},
  "tabuas": {
    "T1": {"frase": ["eu", "escolher", "pedra", "n1"]},
    "T2": {"frase": ["eu", "pegar", "pedra", "n3"]},
    "T3": {"frase": ["eu", "contar", "n2", "pedra"]},
    "T4": {"frase": ["ninguem", "escolher", "pedra", "n1"]},
    "T5": {"frase": ["eu", "pegar", "pedra", "n1"]},
    "T6": {"frase": ["alguem", "escolher", "pedra", "n2"]}
  },
  "inicio": {"zona": "L", "ganchos": {"hE": "T1", "hK": "T2", "hP": "T3", "hO": "T4", "r1": "T5", "r2": "T6"}, "nichos": {"e1": "DOIS", "e2": "UM", "k1": "QUATRO", "k2": null, "k3": "CINCO", "p1": "TRES"}},
  "custo": {"toque": 3, "andar": 5, "tentar": 5, "recusa": 6, "pensar": 18}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto; // (o chão a -67, o teto a -60)
const REGRA = porcimaLeitura(SALA);
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PATAMAR = { y: SALA.patamar.y, x0: PX0, z0: PZ0, x1: PX1, z1: PZ1 };
const ESCADA = { xLow: -5, xHigh: PX1, z0: PZ0 + 0.2, z1: PZ1 - 0.2, n: 6 }; // (os degraus descem do patamar para o leste, na largura dele quase toda: quem entra não dá na quina da bancada)
const [LX0, LZ0, LX1, LZ1] = SALA.laje.rect;
const BORDA = SALA.laje.borda; // (a borda da laje: 30 cm de largura e de altura)
const LC = { x: (LX0 + LX1) / 2, z: (LZ0 + LZ1) / 2 };
const PRACA_Y = -25; // (o chão da praça da s10, 25 m abaixo: planta.md §6)
const FUNDO_Y = -7; // (até a s10 existir, o dado que cai pela boca para aqui, escondido atrás do fundo traçado da cidade, e volta à mão: §251)
const TAMPO = 0.62; // o tampo da bancada, da prateleira e do bloco (os nichos ficam em cima, cada um com o colar quadrado)
const COLAR_L = 0.58; // o lado de dentro do colar quadrado de um nicho
const PEDRA_L: Record<string, number> = { GRANDE: 0.5, PEQUENA: 0.26 }; // (GRANDE e PEQUENA bem diferentes: o critério de quem escolhe se vê de longe)
// a parede de cada gancho (para onde ele olha): o gancho sai dela, a tábua pende 0,29 m para fora. O hO é o da trave do guincho (pende de uma
// tira de ferro; a tábua dele olha para o norte, para os lugares de trabalho)
const NORMAL: Record<string, [number, number]> = { hE: [0, 1], hK: [0, 1], hP: [-1, 0], hO: [0, -1], r1: [0, -1], r2: [0, -1] };
const RECUO = 0.15; // (o pé do gancho fica atrás do ponto da casa: a face da parede)
// a frente de cada nicho (para onde o nome da pedra olha): os da parede norte para o sul (a sala); o do bloco de quem pega para o oeste
const FRENTE: Record<string, [number, number]> = { e1: [0, 1], e2: [0, 1], k1: [0, 1], k2: [0, 1], k3: [0, 1], p1: [-1, 0] };
const TABUA = { h: 0.46, esp: 0.05, topo: -0.13, letra: 0.2 }; // a tábua: a altura, a espessura, o alto dela abaixo da argola, o glifo

export function buildC4PorCimaDasCasas(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const BF = new Batch(); // (o que fica embaixo do chão, na boca da laje: `noPlan`)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const CP = (id: string) => SALA.casas.find((c) => c.id === id)!;
  const corda = new THREE.MeshLambertMaterial({ color: 0x7c6a4c });

  // ══ O CHÃO (as lajes da oficina, menos a boca da laje partida), O TETO E AS PAREDES ══
  for (const [a, b, c, d] of [
    [X0, X1, Z0, LZ0],
    [X0, X1, LZ1, Z1],
    [X0, LX0, LZ0, LZ1],
    [LX1, X1, LZ0, LZ1],
  ] as const)
    kit.add(floorPlane(a, b, c, d, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.dressed, boxes, rects, X0 - 0.45, 0, Z0, X0, PATAMAR.y, Z1, { rect: false }); // (o pé da parede oeste, abaixo da entrada)
  // a ENTRADA (oeste, 1 m acima do chão: o patamar) e a PORTA (leste, no chão; o lintel com a lei da oficina; a argola: ela julga)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PATAMAR.y, h: H - PATAMAR.y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS7 = !!planPlace('O Pátio Partido'); // i18n-ok (chave da planta: sem a s7, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS7, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  // O PATAMAR e os degraus até o chão
  solido(B, M.dressed, boxes, [], PATAMAR.x0, 0, PATAMAR.z0, PATAMAR.x1, PATAMAR.y, PATAMAR.z1);
  rects.push([PATAMAR.x0, PATAMAR.z0, PATAMAR.x1, ESCADA.z0, PATAMAR.y], [PATAMAR.x0, ESCADA.z1, PATAMAR.x1, PATAMAR.z1, PATAMAR.y]);
  boxes.push(...stairsX(kit, { z0: ESCADA.z0, z1: ESCADA.z1, xLow: ESCADA.xLow, xHigh: ESCADA.xHigh, yHigh: PATAMAR.y, n: ESCADA.n }));
  const passo = Math.abs(ESCADA.xHigh - ESCADA.xLow) / ESCADA.n;
  for (let k = 0; k < ESCADA.n; k++) {
    const xb = ESCADA.xLow - k * passo;
    const top = ((k + 1) * PATAMAR.y) / ESCADA.n;
    rects.push([xb - passo, ESCADA.z0 - 0.08, xb, ESCADA.z0, top], [xb - passo, ESCADA.z1, xb, ESCADA.z1 + 0.08, top]);
  }
  // (a beira do patamar do lado norte e do sul: uma mureta baixa de cantaria, para o patamar se ler como patamar)
  for (const z of [PATAMAR.z0 + 0.1, PATAMAR.z1 - 0.1]) {
    B.stone(PATAMAR.x1 - PATAMAR.x0, 0.3, 0.2, M.collar, (PATAMAR.x0 + PATAMAR.x1) / 2, PATAMAR.y + 0.15, z);
    boxes.push({ min: V(PATAMAR.x0, PATAMAR.y, z - 0.1), max: V(PATAMAR.x1, PATAMAR.y + 0.3, z + 0.1) });
    rects.push([PATAMAR.x0, z - 0.1, PATAMAR.x1, z + 0.1]);
  }

  // ══ OS TRÊS LUGARES DE TRABALHO: a bancada de quem escolhe (o rótulo ESCOLHA na frente), a prateleira de quem conta, o bloco de quem pega ══
  // (o tampo a 0,62 m; cada nicho é um colar quadrado em cima do tampo; atrás de cada um, o lugar do eco: o jogador não entra ali)
  const mesa = (x0: number, z0: number, x1: number, z1: number, ze0: number, ze1: number, xe0 = x0, xe1 = x1) => {
    solido(B, M.dressed, boxes, [], x0, 0, z0, x1, TAMPO - 0.06, z1);
    B.stone(x1 - x0 + 0.08, 0.06, z1 - z0 + 0.08, M.collar, (x0 + x1) / 2, TAMPO - 0.03, (z0 + z1) / 2);
    boxes.push({ min: V(x0 - 0.04, TAMPO - 0.06, z0 - 0.04), max: V(x1 + 0.04, TAMPO, z1 + 0.04) });
    rects.push([Math.min(x0, xe0) - 0.04, Math.min(z0, ze0), Math.max(x1, xe1) + 0.04, Math.max(z1, ze1)]);
    kit.contact((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 0.5, z1 - z0 + 0.5);
  };
  mesa(-4.05, -14.65, -0.95, -13.95, Z0, -13.95); // a bancada de quem escolhe
  mesa(2.15, -14.65, 5.85, -13.95, Z0, -13.95); // a prateleira de quem conta
  mesa(5.65, -11.85, 6.35, -11.15, -12.1, -10.9, 5.65, X1); // o bloco de quem pega (e o lugar dele, até a parede)
  for (const c of SALA.casas) if (c.colar === 'quadrado') colarChao(B, M, c.p[0], c.p[2], COLAR_L, TAMPO);
  // o rótulo ESCOLHA na frente da bancada (o achado de ESCOLHA: o objeto rotulado)
  const R = SALA.rotulo;
  const rotulo = kit.inscribe({ words: [R.palavra], x: R.p[0], y: R.p[1], z: R.p[2] + 0.012, nx: 0, nz: 1, size: 0.26, age: 0.3, seed: 6101 });

  // ══ A LAJE PARTIDA: a boca no chão (com a borda de 30 cm), a espessura da laje partida, e embaixo, 25 m, a praça (o fundo pintado até a s10
  // existir; com ela, o motor a desenha pela boca: `views`) ══
  {
    const b = BORDA;
    B.stone(LX1 - LX0 + 2 * b, b, b, M.collar, LC.x, b / 2, LZ0 - b / 2);
    B.stone(LX1 - LX0 + 2 * b, b, b, M.collar, LC.x, b / 2, LZ1 + b / 2);
    B.stone(b, b, LZ1 - LZ0, M.collar, LX0 - b / 2, b / 2, LC.z);
    B.stone(b, b, LZ1 - LZ0, M.collar, LX1 + b / 2, b / 2, LC.z);
    boxes.push(
      { min: V(LX0 - b, 0, LZ0 - b), max: V(LX1 + b, b, LZ0) },
      { min: V(LX0 - b, 0, LZ1), max: V(LX1 + b, b, LZ1 + b) },
      { min: V(LX0 - b, 0, LZ0), max: V(LX0, b, LZ1) },
      { min: V(LX1, 0, LZ0), max: V(LX1 + b, b, LZ1) },
    );
    // (ninguém cai: a boca e a borda são um obstáculo inteiro; da beira se olha para baixo)
    rects.push([LX0 - b, LZ0 - b, LX1 + b, LZ1 + b]);
    // a espessura da laje partida (os lados da boca, 0,7 m de pedra lavrada) e as lascas dela, embaixo
    const E = 0.7;
    // (cenógrafo, §251: o cascalho da laje é a rocha, não cantaria; os dentes da quebra são da arte, `c4porcimaArte.ts`)
    BF.stone(LX1 - LX0, E, 0.1, M.rock, LC.x, -E / 2, LZ0 + 0.05);
    BF.stone(LX1 - LX0, E, 0.1, M.rock, LC.x, -E / 2, LZ1 - 0.05);
    BF.stone(0.1, E, LZ1 - LZ0, M.rock, LX0 + 0.05, -E / 2, LC.z);
    BF.stone(0.1, E, LZ1 - LZ0, M.rock, LX1 - 0.05, -E / 2, LC.z);
  }
  // O FUNDO (até a s10 existir): a cidade vista de cima, TRAÇADA num plano só no pé da laje (cenógrafo, §251; `cidadeFundo.ts`): a garganta de
  // rocha que alarga embaixo da laje e, 25 m abaixo, a praça como a planta a desenha (as casas, as janelas acesas, o canal, a mesa de lance no
  // fio do furo F, os ecos indo e vindo), com a perspectiva e a paralaxe de 25 m. O dado que cai pela boca some atrás dele (e volta à mão)
  const comS10 = !!planPlace('Os Que Ficaram'); // i18n-ok (chave da planta)
  if (!comS10) kit.group.add(fundoCidade({ cx: LC.x, cz: LC.z, w: 12, d: 12, y: -1.6 }).mesh);
  // A ÚNICA LUZ QUENTE DA SALA: a das janelas, subindo pela boca (acende a borda, a trave do guincho e o teto em cima)
  // (cenógrafo, §251: embaixo da laje, na garganta: acende de baixo o que está em cima, o teto, as paredes, a trave, e não o chão em volta da boca)
  kit.light(LC.x, -2.2, LC.z, 0xffa860, 42).range = 16;
  lightShaft(kit.group, V(LC.x, -1.5, LC.z), V(LC.x, H - 0.4, LC.z), 1.4, 1.9, 0xffb070, 0.035);
  kit.beamDust(LC.x, LC.z, 1.3, 1.2, 5.0, 10, 0xffc890, 0); // (§251: a poeira morna que sobe da cidade, só dentro da coluna de luz da boca, da altura dos olhos para cima: olhando para baixo, ela não se mistura com as janelas)

  // ══ O BANCO VAZIO (na beira leste da laje): o banco, a corda enrolada em cima dele, o guincho (os dois postes, a trave que passa por cima da
  // boca, a roldana e a corda que desce por ela) e o gancho hO, numa tira de ferro que pende da trave ══
  {
    const [bx, bz] = SALA.lugares.O.p;
    B.stone(0.6, 0.08, 1.5, M.wood, bx, 0.41, bz);
    for (const dz of [-0.6, 0.6]) B.stone(0.5, 0.37, 0.08, M.woodV, bx, 0.185, bz + dz);
    rects.push([bx - 0.32, bz - 0.78, bx + 0.32, bz + 0.78]);
    boxes.push({ min: V(bx - 0.3, 0, bz - 0.75), max: V(bx + 0.3, 0.45, bz + 0.75) });
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.16 - k * 0.015, 0.03, 5, 14), corda);
      m.rotation.x = Math.PI / 2;
      m.position.set(bx + 0.02, 0.48 + k * 0.05, bz + 0.45);
      B.add(m);
    }
    // o guincho
    const PX = 0.2; // (os postes ficam a leste da tábua de hO: não a tapam de quem olha do norte)
    const TY = 3.85;
    for (const z of [bz - 0.8, bz + 0.8]) {
      solido(B, M.woodV, boxes, rects, PX - 0.09, 0, z - 0.09, PX + 0.09, TY + 0.1, z + 0.09);
      kit.contact(PX, z, 0.5, 0.5);
    }
    B.stone(0.16, 0.16, 1.8, M.wood, PX, TY, bz);
    B.stone(PX - (LX0 + 0.6) + 0.1, 0.16, 0.16, M.wood, (PX + LX0 + 0.6) / 2, TY + 0.16, bz);
    boxes.push({ min: V(PX - 0.08, TY - 0.08, bz - 0.9), max: V(PX + 0.08, TY + 0.08, bz + 0.9) }, { min: V(LX0 + 0.6, TY + 0.08, bz - 0.08), max: V(PX, TY + 0.24, bz + 0.08) });
    // a roldana em cima do meio da boca e a corda que desce por ela
    const rold = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 12), M.iron);
    rold.rotation.x = Math.PI / 2;
    rold.position.set(LC.x, TY - 0.12, bz);
    B.add(rold);
    B.stone(0.03, TY - 0.1, 0.03, corda, LC.x + 0.17, (TY - 0.1) / 2, bz);
    BF.stone(0.03, 0.55, 0.03, corda, LC.x + 0.17, -0.275, bz); // (até o anel em que a ponta dela está amarrada, embaixo da laje: `c4porcimaArte.ts`)
    // a tira de ferro que segura o gancho hO
    const c = CP('hO');
    const zf = c.p[2] - NORMAL.hO[1] * RECUO;
    B.stone(0.06, TY - 0.08 - (c.p[1] - 0.2), 0.04, M.iron, c.p[0], (TY - 0.08 + c.p[1] - 0.2) / 2, zf + 0.02);
  }

  // ══ O CABIDE DAS TÁBUAS (a parede sul): dois ganchos numa trave de madeira presa na parede; nada embaixo (é guarda, não lugar) ══
  B.stone(5.4, 0.14, 0.07, M.wood, -2.0, CP('r1').p[1] + 0.26, Z1 - 0.035);

  // ══ OS GANCHOS (as casas de argola: todos iguais, cheios ou vazios) e AS TÁBUAS que pendem neles ══
  const hookObj: Record<string, THREE.Object3D[]> = {};
  const pe = (id: string) => {
    const c = CP(id);
    const [nx, nz] = NORMAL[id];
    return [c.p[0] - nx * RECUO, c.p[2] - nz * RECUO] as const;
  };
  for (const id of REGRA.GANCHOS) {
    const c = CP(id);
    const [nx, nz] = NORMAL[id];
    const g = ganchoMalha(M.iron, M.collar);
    const [hx, hz] = pe(id);
    g.position.set(hx, c.p[1], hz);
    g.rotation.y = Math.atan2(nx, nz);
    kit.group.add(g);
    hookObj[id] = [g];
    const [ex, ez] = [hx + nx * 0.36, hz + nz * 0.36];
    boxes.push({ min: V(Math.min(hx, ex) - 0.05, c.p[1] - 0.1, Math.min(hz, ez) - 0.05), max: V(Math.max(hx, ex) + 0.05, c.p[1] + 0.2, Math.max(hz, ez) + 0.05) });
  }
  // a TÁBUA: a madeira, a argola no meio do alto (o grampo de ferro) e a frase talhada na frente (vai com ela; o caderno a relê onde ela estiver)
  const obj: Record<string, THREE.Group> = {};
  const MEIA: Record<string, number> = {}; // a meia largura de cada coisa (para a caixa dela)
  const insDe: { coisa: string; ins: Inscription; off: THREE.Vector3 }[] = [];
  REGRA.TABUAS.forEach((t, i) => {
    const g = new THREE.Group();
    const yIns = TABUA.topo - TABUA.h / 2;
    const off = V(0, yIns, TABUA.esp / 2 + 0.006);
    const ins = makeInscription(g, { words: REGRA.TAB[t], x: off.x, y: off.y, z: off.z, nx: 0, nz: 1, size: TABUA.letra, age: 0.25, seed: 6200 + i * 17 }, []);
    let w = 0;
    for (const p of ins.panels) w = Math.max(w, Math.abs(p.mesh.position.x) + ((p.mesh.geometry as THREE.PlaneGeometry).parameters?.width ?? 0.2) / 2);
    const W = 2 * w + 0.22;
    MEIA[t] = W / 2;
    const tab = new THREE.Mesh(caixaM(W, TABUA.h, TABUA.esp, 61 + i * 5), M.wood); // (o veio em metros: §247)
    tab.position.y = TABUA.topo - TABUA.h / 2;
    tab.castShadow = true;
    g.add(tab);
    // o grampo e a argola (como os das pedras de argola, `pedraArgola`)
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.08), M.iron);
    f1.position.y = TABUA.topo + 0.012;
    const ar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.017, 5, 10), M.iron);
    ar.position.y = -0.045;
    g.add(f1, ar);
    kit.inscriptions.push(ins);
    insDe.push({ coisa: t, ins, off });
    obj[t] = g;
    kit.group.add(g);
  });
  const caixaDe: Record<string, Box> = {};

  // ══ AS PEDRAS QUADRADAS: o nome talhado na frente (UM a CINCO) e o tamanho (GRANDE ou PEQUENA) ══
  REGRA.PEDRAS.forEach((p, i) => {
    const L = PEDRA_L[SALA.pedras[p as keyof typeof SALA.pedras].tamanho];
    const g = pedraQuadrada(M, L, 6300 + i * 7);
    const off = V(0, 0, L / 2 + 0.006);
    const ins = makeInscription(g, { words: [SALA.pedras[p as keyof typeof SALA.pedras].nome], x: off.x, y: off.y, z: off.z, nx: 0, nz: 1, size: L > 0.4 ? 0.27 : 0.16, age: 0.25, seed: 6310 + i * 11 }, []);
    kit.inscriptions.push(ins);
    insDe.push({ coisa: p, ins, off });
    MEIA[p] = L / 2;
    obj[p] = g;
    kit.group.add(g);
  });
  for (const k of Object.keys(obj)) caixaDe[k] = { min: V(0, -99, 0), max: V(0, -99, 0) };

  // ══ A LEI DA OFICINA no lintel da porta (conferida pelo narrador, 21/12): «DIZER IGUAL FAZER CONFIRMADO». Com CONFIRMADO: as palavras
  // quicam (não são casas que trocam) ══
  const lintel = kit.inscribe({ words: SALA.porta.lintel, x: X1 - 0.03, y: 3.3, z: SALA.porta.z, nx: -1, nz: 0, size: 0.3, plaque: true, age: 0.3, seed: 6401 });

  // ══ OS TRÊS ECOS (o gesto de cada um muda com as pedras ao alcance dele, no fim do laço: `Eco.gesto`) ══
  // as poses (o vulto olha para +z local; `twist` + vira para +x local, o lado do braço direito)
  // (cenógrafo, §251: os gestos finos. Cada momento tem uma silhueta que se lê de longe: olhar = as duas mãos apoiadas na beira da bancada e o
  // tronco debruçado; alcançar = o tronco gira e desce, o braço estende, o outro abre para equilibrar; a GRANDE vem com as duas mãos até o peito,
  // o corpo cede (joelhos, o tronco para trás); a PEQUENA vem numa mão só até a altura dos olhos, e a cabeça a acompanha. `ab` + = para fora)
  const REST: EcoPose = { head: 0.3, lean: 0.06, armR: [0.18, 0.1, 0.3], armL: [0.18, 0.1, 0.3] };
  const olha = (s: number): EcoPose => ({ head: 0.75, headYaw: s * 0.7, twist: s * 0.25, lean: 0.42, crouch: 0.05, armR: [0.75, 0.12, 0.35], armL: [0.75, 0.12, 0.35] });
  const alcanca = (s: number, dois = false): EcoPose => {
    const estende: [number, number, number] = [1.35, 0.05, 0.05];
    const abre: [number, number, number] = [0.1, 0.35, 0.4];
    return { crouch: 0.25, lean: 0.75, twist: s * 0.65, head: 0.55, headYaw: s * 0.25, armR: dois || s > 0 ? estende : abre, armL: dois || s < 0 ? estende : abre };
  };
  const ergue = (s: number, dois = false): EcoPose =>
    dois
      ? { crouch: 0.1, lean: -0.08, twist: s * 0.15, head: 0.25, armR: [1.15, -0.12, 1.25], armL: [1.15, -0.12, 1.25] }
      : { lean: 0.0, twist: s * 0.3, head: -0.2, headYaw: s * 0.35, armR: s > 0 ? [2.0, 0.15, 1.0] : [0.15, 0.12, 0.3], armL: s < 0 ? [2.0, 0.15, 1.0] : [0.15, 0.12, 0.3] };
  const ombros: EcoPose = { head: 0.55, lean: 0.12, armR: [0.55, 0.55, 1.1], armL: [0.55, 0.55, 1.1] }; // (as mãos abertas: nenhuma)
  // o que cada gesto mostra: a cópia em pontos da pedra (o nicho dela, quando aparece e quando some, a mão) e as batidas de quem conta
  type Info = { copia?: { pedra: string; nicho: string; a: number; b: number; maos: 'R' | 'L' | '2' }; batidas?: { t: number; nicho: string }[] };
  const INFO = new Map<[number, EcoPose][], Info>();
  const memo = new Map<string, [number, EcoPose][]>();
  const gesto = (chave: string, faz: () => { keys: [number, EcoPose][]; info: Info }) => {
    let k = memo.get(chave);
    if (!k) {
      const r = faz();
      k = r.keys;
      memo.set(chave, k);
      INFO.set(k, r.info);
    }
    return k;
  };
  const LADO: Record<string, number> = { e1: -1, e2: 1 }; // (de quem está atrás da bancada: o e1 fica à esquerda dele, o −x)
  const em: Record<string, string | null> = {};
  const grande = (p: string | null) => !!p && SALA.pedras[p as keyof typeof SALA.pedras].tamanho === 'GRANDE';
  const gestoE = () => {
    const [a, b] = SALA.lugares.E.casas.map((c) => em[c] ?? null);
    if (a && b && grande(a) !== grande(b)) {
      const n = grande(a) ? 'e1' : 'e2';
      const s = LADO[n];
      const d = grande(em[n]); // (a escolhida é sempre a grande: duas mãos)
      return gesto(`E:esc:${n}:${em[n]}`, () => ({ // i18n-ok (a chave do gesto)
        keys: [[0, REST], [0.08, olha(-1)], [0.2, olha(-1)], [0.28, olha(1)], [0.38, olha(1)], [0.44, olha(s)], [0.52, alcanca(s, d)], [0.58, alcanca(s, d)], [0.68, ergue(s, d)], [0.8, ergue(s, d)], [0.88, alcanca(s, d)], [0.95, REST]],
        info: { copia: { pedra: em[n]!, nicho: n, a: 0.56, b: 0.9, maos: d ? '2' : s > 0 ? 'R' : 'L' } },
      }));
    }
    if (a && b) return gesto('E:iguais', () => ({ keys: [[0, REST], [0.1, olha(-1)], [0.22, olha(-1)], [0.32, olha(1)], [0.44, olha(1)], [0.52, olha(-1)], [0.6, olha(1)], [0.7, ombros], [0.84, ombros], [0.94, REST]], info: {} }));
    if (a || b) {
      const n = a ? 'e1' : 'e2';
      const s = LADO[n];
      const d = grande(em[n]);
      return gesto(`E:uma:${n}:${em[n]}`, () => ({ // i18n-ok (a chave do gesto)
        keys: [[0, REST], [0.12, olha(s)], [0.22, alcanca(s, d)], [0.28, alcanca(s, d)], [0.4, ergue(s, d)], [0.62, ergue(s, d)], [0.74, alcanca(s, d)], [0.82, REST]],
        info: { copia: { pedra: em[n]!, nicho: n, a: 0.26, b: 0.78, maos: d ? '2' : s > 0 ? 'R' : 'L' } },
      }));
    }
    return gesto('E:nada', () => ({ keys: [[0, REST], [0.3, { ...REST, head: 0.6, headYaw: -0.4 }], [0.6, { ...REST, head: 0.6, headYaw: 0.4 }], [0.85, REST]], info: {} }));
  };
  // quem conta: a mão passa da esquerda para a direita (k1, k2, k3); bate onde há pedra, passa por cima onde não há
  const TW = [-0.75, 0, 0.75];
  const TB = [0.25, 0.45, 0.65];
  // (a mão esquerda apoiada na beira da prateleira; a direita paira sobre a pedra e desce seca nela; a cabeça segue a mão; no fim, ele se endireita)
  const sobre = (i: number): EcoPose => ({ lean: 0.5, twist: TW[i] * 0.9, head: 0.7, headYaw: TW[i] * 0.4, armR: [1.05, 0.05, 0.55], armL: [0.7, 0.12, 0.35] });
  const bate = (i: number): EcoPose => ({ crouch: 0.06, lean: 0.56, twist: TW[i] * 0.9, head: 0.75, headYaw: TW[i] * 0.4, armR: [0.85, 0.05, 0.15], armL: [0.7, 0.12, 0.35] });
  const contou: EcoPose = { head: 0.1, lean: 0.04, armR: [0.3, 0.1, 0.5], armL: [0.3, 0.1, 0.5] };
  const gestoK = () => {
    const cheio = SALA.lugares.K.casas.map((c) => !!em[c]);
    return gesto(`K:${cheio.map(Number).join('')}`, () => {
      const keys: [number, EcoPose][] = [[0, REST]];
      cheio.forEach((c, i) => keys.push([TB[i] - 0.05, sobre(i)], [TB[i], c ? bate(i) : sobre(i)], [TB[i] + 0.035, sobre(i)]));
      keys.push([0.76, contou], [0.88, REST]);
      return { keys, info: { batidas: cheio.flatMap((c, i) => (c ? [{ t: TB[i], nicho: SALA.lugares.K.casas[i] }] : [])) } };
    });
  };
  // (a GRANDE: agachado, as duas mãos, sobe até o peito e o corpo cede; a PEQUENA: uma mão só, até os olhos; vazio: as mãos voltam abertas e ele
  // olha para elas)
  const pegaP: EcoPose = { crouch: 0.35, lean: 0.65, head: 0.6, armR: [1.2, -0.05, 0.2], armL: [1.2, -0.05, 0.2] };
  const ergueP: EcoPose = { crouch: 0.1, lean: -0.1, head: 0.2, armR: [1.15, -0.12, 1.25], armL: [1.15, -0.12, 1.25] };
  const pega1: EcoPose = { crouch: 0.25, lean: 0.6, twist: 0.1, head: 0.6, armR: [1.25, 0.0, 0.15], armL: [0.6, 0.12, 0.3] };
  const ergue1: EcoPose = { lean: 0.0, head: -0.15, headYaw: 0.2, armR: [1.9, 0.1, 1.0], armL: [0.2, 0.12, 0.3] };
  const vazioP: EcoPose = { lean: 0.15, head: 0.8, armR: [0.95, 0.12, 1.3], armL: [0.95, 0.12, 1.3] };
  const gestoP = () => {
    const p = em.p1 ?? null;
    if (p) {
      const d = grande(p);
      const [pg, eg] = d ? [pegaP, ergueP] : [pega1, ergue1];
      return gesto(`P:${p}`, () => ({
        keys: [[0, REST], [0.16, pg], [0.26, pg], [0.42, eg], [0.64, eg], [0.76, pg], [0.84, pg], [0.94, REST]],
        info: { copia: { pedra: p, nicho: 'p1', a: 0.24, b: 0.82, maos: d ? '2' : 'R' } },
      }));
    }
    return gesto('P:vazio', () => ({ keys: [[0, REST], [0.16, pegaP], [0.26, pegaP], [0.4, vazioP], [0.62, vazioP], [0.82, REST]], info: {} }));
  };
  const LUG = SALA.lugares;
  const ECOS: { id: 'E' | 'K' | 'P'; eco: Eco; period: number; yaw: number; pos: THREE.Vector3; faz: () => [number, EcoPose][] }[] = [];
  for (const [id, period, delay, seed, faz] of [
    ['E', 8, 0, 611, gestoE],
    ['K', 7, 2.7, 613, gestoK],
    ['P', 7.5, 5.1, 617, gestoP],
  ] as const) {
    const L = LUG[id];
    const eco = makeEco({ x: L.p[0], z: L.p[1], yaw: L.yaw, period, delay, n: 260, seed, limbs: 3.6, keys: [[0, REST]] }); // (§251: mais pontos nos braços: o gesto lê)
    kit.group.add(eco.points);
    ECOS.push({ id, eco, period, yaw: L.yaw, pos: V(L.p[0], 0, L.p[1]), faz });
  }
  const gestos = (ja = false) => {
    for (const e of ECOS) e.eco.gesto(e.faz(), e.period, ja);
  };
  // as cópias em pontos (uma de cada tamanho por eco que pega) e o pó de luz das batidas (um por nicho de quem conta)
  const copias: Record<string, Record<string, ReturnType<typeof ecoCaixa>>> = {};
  for (const id of ['E', 'P']) {
    copias[id] = {};
    for (const [tam, L] of Object.entries(PEDRA_L)) {
      const c = ecoCaixa(L, L, L, { n: tam === 'GRANDE' ? 110 : 60, seed: id.charCodeAt(0) + L * 100 });
      c.points.visible = false;
      kit.group.add(c.points);
      copias[id][tam] = c;
    }
  }
  const po: Record<string, { c: ReturnType<typeof ecoCaixa>; t0: number }> = {};
  for (const n of LUG.K.casas) {
    const c = ecoCaixa(0.22, 0.1, 0.22, { n: 36, seed: n.charCodeAt(1) * 7, gain: 2 });
    c.points.visible = false;
    kit.group.add(c.points);
    po[n] = { c, t0: -99 };
  }
  const fK = { last: 0 };
  const CP3 = (id: string) => tmp3.set(...(CP(id).p as [number, number, number]));
  const tmp3 = V(0, 0, 0);
  const Y = V(0, 1, 0);
  const tmp = V(0, 0, 0);
  const tmp2 = V(0, 0, 0);
  const pedraEm = (nicho: string, L: number) => {
    const c = CP(nicho);
    return tmp2.set(c.p[0], TAMPO + L / 2, c.p[2]);
  };
  upd.push((_dt, t) => {
    for (const e of ECOS) {
      e.eco.update(t);
      const keys = e.eco.keys();
      const info = INFO.get(keys);
      const f = e.eco.fase();
      // a cópia da pedra na mão (a pedra de verdade não sai do nicho)
      if (e.id !== 'K') {
        for (const c of Object.values(copias[e.id])) c.points.visible = false;
        const cp = info?.copia;
        if (cp && f > cp.a - 0.03 && f < cp.b) {
          const tam = SALA.pedras[cp.pedra as keyof typeof SALA.pedras].tamanho;
          const L = PEDRA_L[tam];
          const c = copias[e.id][tam];
          const J = ecoJoints(keyPose(keys, f));
          if (cp.maos === '2') tmp.copy(J[6]).add(J[9]).multiplyScalar(0.5);
          else tmp.copy(J[cp.maos === 'R' ? 6 : 9]);
          tmp.y += L * 0.35;
          tmp.applyAxisAngle(Y, e.yaw).add(e.pos);
          const w = THREE.MathUtils.smoothstep(f, cp.a, cp.a + 0.08) * (1 - THREE.MathUtils.smoothstep(f, cp.b - 0.1, cp.b - 0.02));
          c.points.position.copy(pedraEm(cp.nicho, L)).lerp(tmp, w);
          c.points.rotation.y = e.yaw;
          c.fade(Math.min(THREE.MathUtils.smoothstep(f, cp.a - 0.03, cp.a + 0.04), 1 - THREE.MathUtils.smoothstep(f, cp.b - 0.05, cp.b)));
          c.points.visible = true;
        }
      } else {
        // as batidas: o pó de luz sobe da pedra em que ele bateu
        for (const b of info?.batidas ?? []) {
          const passou = fK.last <= f ? fK.last < b.t && f >= b.t : fK.last < b.t || f >= b.t;
          if (!passou) continue;
          po[b.nicho].t0 = t;
          // (o som, docs/cap4/som.md: a batida que se vê, só de perto)
          if (ctx.here() && !ctx.paused()) ctx.sfx('lugar4', 'conta', CP3(b.nicho), Math.max(0, 1 - Math.hypot(ctx.player.pos.x - CP3(b.nicho).x, ctx.player.pos.z - CP3(b.nicho).z) / 10));
        }
        fK.last = f;
      }
    }
    for (const [n, p] of Object.entries(po)) {
      const k = (t - p.t0) / 0.7;
      p.c.points.visible = k >= 0 && k < 1;
      if (!p.c.points.visible) continue;
      const pd = em[n];
      const L = pd ? PEDRA_L[SALA.pedras[pd as keyof typeof SALA.pedras].tamanho] : 0.26;
      p.c.points.position.set(CP(n).p[0], TAMPO + L + 0.04 + k * 0.3, CP(n).p[2]);
      p.c.points.scale.setScalar(1 + k * 0.8);
      p.c.fade(1 - k);
    }
  });

  // ══ A LUZ (fria: o cristal e o líquido que brilha, nas paredes; não acende nada) ══
  const lf = criaLuzFria({ seed: 6501, longe: [...SALA.casas.map((c) => [c.p[0], c.p[1] - 0.3, c.p[2], 1.3] as [number, number, number, number]), [X1, 3.3, SALA.porta.z, 2.4]] });
  // (cenógrafo, §251) o cristal na rocha em cima da cornija (a folha de rocha fica um palmo à frente da cantaria) e o CACHO GRANDE no teto, no meio
  // dos três lugares de trabalho, com a poça do que pinga dele no chão: a ÚNICA luz fria de verdade da sala sai dele e acende de cima e de frente
  // as tábuas, as pedras e os ecos dos três lugares (a parede atrás dos ecos fica de raspão, mais escura: os pontos se leem contra ela)
  const TETO_CACHO = { x: 0.75, z: -12.8 };
  lf.cacho(V(TETO_CACHO.x, H + 0.02, TETO_CACHO.z), V(0, -1, 0), 0.7, { quantos: 6, abre: 0.6 });
  lf.cacho(V(TETO_CACHO.x + 0.9, H + 0.02, TETO_CACHO.z - 0.5), V(0, -1, 0), 0.3, { quantos: 3 });
  lf.poca(TETO_CACHO.x + 0.05, 0.004, TETO_CACHO.z + 0.1, 0.32);
  lf.cacho(V(-5.2, 5.5, Z0 + 0.2), V(0, -0.2, 1), 0.45, { quantos: 4 });
  lf.cacho(V(X1 - 0.2, 5.6, -14.2), V(-1, -0.2, 0), 0.4, { quantos: 4 });
  lf.cacho(V(6.2, 5.3, Z1 - 0.2), V(0, -0.2, -1), 0.4, { quantos: 3 });
  lf.cacho(V(X0 + 0.2, 5.2, -5.0), V(1, -0.2, 0), 0.45, { quantos: 4 });
  kit.light(TETO_CACHO.x, H - 0.9, TETO_CACHO.z, 0x9ad8bc, 34).range = 11;

  // ══ A ARTE DO LUGAR (cenógrafo, §251; `c4porcimaArte.ts`): as pilastras, a cornija e a rocha em cima; a laje partida; as quatro lajes gastas
  // dos lugares; o sarilho, as luvas, a bilha e o estrado do banco vazio; o cabide; o desgaste ══
  {
    const [bx, bz] = SALA.lugares.O.p;
    arteOficina({
      kit, B, BF, M, boxes, rects, H,
      caixa: SALA.caixa,
      laje: { x0: LX0, z0: LZ0, x1: LX1, z1: LZ1, borda: BORDA },
      banco: { x: bx, z: bz, postes: 0.2, trave: 3.85 },
      roldana: { x: LC.x, y: 3.85 - 0.12, z: bz },
      corda,
      lugares: [[SALA.lugares.E.p[0], -15.3, 1.1, 0.6], [SALA.lugares.K.p[0], -15.3, 1.1, 0.6], [7.2, SALA.lugares.P.p[1], 0.6, 1.1], [bx + 0.7, bz, 0.6, 1.1]],
      postos: [[SALA.lugares.E.p[0], Z0, 0, 1], [SALA.lugares.K.p[0], Z0, 0, 1], [X1, SALA.lugares.P.p[1], -1, 0]],
    });
  }

  B.flush(kit);
  for (const m of BF.flush(kit)) m.userData.noPlan = true;
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 6571, sobe: 1.0, fixos: [[0.75, -12.8, 1.0], [1.65, -13.3, 0.5]] }), M.rockTeto));

  // ══ O ESTADO: a tábua de cada gancho e a pedra de cada nicho ══
  let solved = false;
  let doorK = 0;
  const ondeGancho = (casa: string) => {
    const c = CP(casa);
    const [nx, nz] = NORMAL[casa];
    const [hx, hz] = pe(casa);
    return { x: hx + nx * 0.29, y: c.p[1], z: hz + nz * 0.29, ry: Math.atan2(nx, nz), nx, nz };
  };
  const ondeNicho = (casa: string, L: number) => {
    const c = CP(casa);
    const [nx, nz] = FRENTE[casa];
    return { x: c.p[0], y: TAMPO + L / 2, z: c.p[2], ry: Math.atan2(nx, nz), nx, nz };
  };
  const ry = V(0, 0, 0);
  const aplica = () => {
    const onde: Record<string, string | null> = Object.fromEntries(Object.keys(obj).map((k) => [k, null]));
    for (const [casa, coisa] of Object.entries(em)) if (coisa) onde[coisa] = casa;
    for (const [coisa, casa] of Object.entries(onde)) {
      const g = obj[coisa];
      g.visible = !!casa;
      if (!casa) {
        caixaDe[coisa].min.set(0, -99, 0);
        caixaDe[coisa].max.set(0, -99, 0);
        continue;
      }
      const tabua = coisa in SALA.tabuas;
      const w = tabua ? ondeGancho(casa) : ondeNicho(casa, MEIA[coisa] * 2);
      g.position.set(w.x, w.y, w.z);
      g.rotation.y = w.ry;
      // a caixa (o dado bate nela): a tábua, de lado ao longo da parede; a pedra, o cubo
      const a = MEIA[coisa];
      const b = tabua ? 0.06 : a;
      const hx = Math.abs(w.nz) > 0.5 ? a : b;
      const hz = Math.abs(w.nz) > 0.5 ? b : a;
      if (tabua) {
        caixaDe[coisa].min.set(w.x - hx, w.y + TABUA.topo - TABUA.h, w.z - hz);
        caixaDe[coisa].max.set(w.x + hx, w.y + 0.02, w.z + hz);
      } else {
        caixaDe[coisa].min.set(w.x - a, w.y - a, w.z - a);
        caixaDe[coisa].max.set(w.x + a, w.y + a, w.z + a);
      }
      // a frase e o nome vão com a coisa (o caderno os lê onde ela está)
      for (const n of insDe)
        if (n.coisa === coisa) {
          ry.copy(n.off).applyAxisAngle(Y, w.ry);
          n.ins.center.set(w.x + ry.x, w.y + ry.y, w.z + ry.z);
          n.ins.normal.set(w.nx, 0, w.nz);
        }
    }
  };
  const poeInicio = (ja: boolean) => {
    for (const [k, v] of Object.entries(SALA.inicio.ganchos)) em[k] = v;
    for (const [k, v] of Object.entries(SALA.inicio.nichos)) em[k] = v;
    aplica();
    gestos(ja);
    solved = false;
    doorK = 0;
    door.setOpen(0);
  };
  poeInicio(true);
  const leitura = () => {
    const { g, n } = REGRA.indices(
      Object.fromEntries(REGRA.GANCHOS.map((id) => [id, em[id] ?? null])),
      Object.fromEntries(REGRA.NICHOS.map((id) => [id, em[id] ?? null])),
    );
    return { g, n, aceita: REGRA.aceita(g, n) };
  };

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): os seis ganchos (argola) e os seis nichos (quadrado); as palavras do lintel (CONFIRMADO) e o rótulo
  // ESCOLHA (de conceito, sem par na sala) são `nunca`: quicam ══
  const casas: Casa[] = SALA.casas.map((c) => {
    if (c.colar === 'argola') {
      const w = ondeGancho(c.id);
      const along = 0.78; // (a tábua: larga ao longo da parede)
      const hx = Math.abs(w.nz) > 0.5 ? along : 0.32;
      const hz = Math.abs(w.nz) > 0.5 ? 0.32 : along;
      return {
        id: c.id,
        especie: 'coisa',
        colar: c.colar,
        ponto: V(w.x, c.p[1] - 0.32, w.z),
        caixa: [w.x - hx, c.p[1] - 0.62, w.z - hz, w.x + hx, c.p[1] + 0.22, w.z + hz],
        conteudo: () => em[c.id] ?? null,
        corpo: () => [...hookObj[c.id], ...(em[c.id] ? [obj[em[c.id]!]] : [])],
      };
    }
    const h = SALA.alvo_nicho / 2 + 0.06;
    return {
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      ponto: V(c.p[0], TAMPO + 0.25, c.p[2]),
      caixa: [c.p[0] - h, TAMPO - 0.02, c.p[2] - h, c.p[0] + h, TAMPO + 0.56, c.p[2] + h],
      conteudo: () => em[c.id] ?? null,
      corpo: () => (em[c.id] ? [obj[em[c.id]!]] : []),
    };
  });
  for (const [ins, pref] of [[lintel, 'lintel'], [rotulo, 'rotulo']] as const)
    ins.panels.forEach((pn, i) => {
      if (!pn.id) return;
      casas.push({ id: `${pref}:${i}`, especie: 'palavra', palavra: { insc: ins, i }, ponto: pn.mesh.position.clone(), raio: 0.2, nunca: true, conteudo: () => pn.id, corpo: () => [pn.mesh] });
    });

  // O JULGAMENTO: «Tentar abrir» a porta (olhando para ela)
  const interactables: Interactable[] = [
    {
      pos: V(X1 - 0.6, 1.2, SALA.porta.z),
      r: 1.7,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.aim().d.x > 0.35,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (leitura().aceita) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa({ entrada: true });
      },
    },
  ];

  const estado = () => ({ em: { ...em }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__porcima = () => ({ ...estado(), leitura: leitura(), faz: REGRA.faz(leitura().n), gestos: ECOS.map((e) => ({ id: e.id, fase: +e.eco.fase().toFixed(2), info: INFO.get(e.eco.keys()) })) });

  // o chão: a oficina a 0; o patamar da entrada a 1 m e os degraus; o dado cai pela boca da laje até a praça (e volta à mão)
  const naBoca = (x: number, z: number) => x > LX0 && x < LX1 && z > LZ0 && z < LZ1;
  const groundY = (x: number, z: number) => {
    if (x < PATAMAR.x1 && z > PATAMAR.z0 && z < PATAMAR.z1) return PATAMAR.y;
    if (z > ESCADA.z0 && z < ESCADA.z1 && x >= PATAMAR.x1 && x < ESCADA.xLow) return Math.min(PATAMAR.y, (Math.ceil((ESCADA.xLow - x) / passo - 1e-6) * PATAMAR.y) / ESCADA.n);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Por Cima das Casas', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (narrador, 21/12, docs/cap4/textos.md §12: fica a do construtor; embaixo de «Cobertura», a causa da vista. Nada das tábuas, dos ecos nem da porta)
    subtitle: T('A luz vem de baixo.', 'The light comes from below.', 'La luz viene de abajo.'),
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PATAMAR.y,
    exit: door.exit,
    entry: entrance.entry,
    // (planta.md §6) pela boca da laje, a praça da s10 lá embaixo: quando ela existir, o motor a desenha quando a boca está à vista
    // (§254: a caixa é só a garganta da laje, até 3,5 m abaixo do chão; até o chão da praça, a coluna de 25 m ficava à vista de quase toda a praça e a
    // s6 era desenhada de lá o tempo todo, ~100 chamadas a mais. Daqui, olhando pela boca, a praça aparece igual)
    views: [{ room: 'Os Que Ficaram', box: [LX0, -3.5, LZ0, LX1, 0.05, LZ1] }], // i18n-ok (chave da planta)
    start: new THREE.Vector3(X0 + 1.0, PATAMAR.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2, // (de frente para o leste: a sala inteira, a bancada e a prateleira à esquerda, a boca à direita)
    fog: { color: '#060505', near: 12, far: 38 },
    ambient: { color: 0x6c96ae, intensity: 2.53 }, // (§268; antes, cenógrafo, §251: o banho frio do capítulo; o quente vem da boca, o frio do cacho do teto)
    boxes: [...boxes, ...Object.values(caixaDe), ...kit.boxes],
    interactables,
    // (pela boca da laje sobe a cidade, 25 m abaixo: a água do canal e, às vezes, alguém escrevendo)
    ambience: {
      size: 0.8,
      fontes: [{ som: 'canal', x: LC.x, y: -4, z: LC.z, r: 15, v: 0.6, lp: 1100 }],
      raros: [{ som: 'escrita', cada: [12, 30], x: LC.x, y: -3, z: LC.z, r: 18, v: 0.8 }],
    },
    autoAim: { raio: 6.5, chega: true }, // (o alcance não conta: anda-se até embaixo de qualquer tábua; os ganchos ficam a 3 m)
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      gestos();
      const som = (id: string) => (!em[id] ? null : id in NORMAL ? 'tabua' : SALA.pedras[em[id] as keyof typeof SALA.pedras]?.tamanho === 'GRANDE' ? 'pedra' : 'pedrinha');
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [], som: [som(a), som(b)] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()];
      // o que pende baixo (as tábuas do cabide, a 1,8 m): a cabeça bate
      for (const b of Object.values(caixaDe)) if (b.min.y > -50 && b.min.y > 1.0 && b.min.y < 2.0) r.push([b.min.x, b.min.z, b.max.x, b.max.z]);
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) b('y', H - Rd, -1);
      if (p.x < X0 + Rd) b('x', X0 + Rd, 1);
      else if (p.x > X1 - Rd) b('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) b('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) b('z', Z1 - Rd, -1);
      // abaixo do chão, só dentro da boca da laje (o dado cai por ela até a praça)
      if (p.y < -0.05) {
        if (p.x < LX0 + Rd) b('x', LX0 + Rd, 1);
        else if (p.x > LX1 - Rd) b('x', LX1 - Rd, -1);
        if (p.z < LZ0 + Rd) b('z', LZ0 + Rd, 1);
        else if (p.z > LZ1 - Rd) b('z', LZ1 - Rd, -1);
      }
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => (naBoca(x, z) ? (comS10 ? PRACA_Y : FUNDO_Y) : groundY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      // a porta (aceita): sobe e fica
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.4);
        door.setOpen(doorK);
      }
    },
    reset() {
      poeInicio(true);
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    recomecar() {
      poeInicio(true);
    },
    estado,
    // (salvamento) a sala de trás volta como o jogador a deixou ao sair: a solução, a porta aberta
    skip() {
      Object.assign(em, { hE: 'T2', hK: 'T3', hP: 'T5', hO: 'T4', r1: 'T1', r2: 'T6', e1: 'DOIS', e2: 'TRES', k1: 'QUATRO', k2: null, k3: 'CINCO', p1: 'UM' });
      aplica();
      gestos(true);
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
