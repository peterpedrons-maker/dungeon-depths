// CAPÍTULO 4 · SALA 2 · A OBRA PARADA (docs/cap4/puzzles.md §2; docs/cap4/planta.md §4; PUZZLES.md Sala 63; `tools/verify_c4_obraparada.mjs`).
// A 2ª introdução da TROCA: O ESTADO VAI JUNTO (a coisa leva o peso, a luz e o nome talhado nela) e O LADO DA TROCA DECIDE. Só com `?cap4=1`.
// O LUGAR: o PÁTIO de uma obra que parou, diante da FACHADA do templo. No vão da fachada, uma GRADE de ferro fica em cima enquanto o GANCHO DO
// CONTRAPESO (K, no pátio) segura uma pedra GRANDE (a corrente sobe à roldana e desce à grade); a pedra que está lá tem DOIS talhado. Atrás, o
// ÁTRIO e a porta de saída, com a frase do lintel que no escuro não se lê, e um gancho vazio em cima dela (H). A única luz é a LANTERNA da obra,
// pendurada num poste do andaime. O monte de cantaria (no pátio, na frente do vão) e o ANTEPARO de grade (no átrio, atrás do vão) deixam o olho
// passar e o dado não: pátio e átrio não se tocam um do outro.
// A SOLUÇÃO (PUZZLES.md): no pátio, a face EM VEZ DE: tocar a lanterna (o ✕ fica nela); entrar no átrio e tocar o gancho em cima da porta (a
// lanterna vai para ele, a frase aparece: «PEDRA DOIS ABRIR PORTA CONFIRMADO»); voltar ao pátio e tocar o gancho do contrapeso (a DOIS); entrar e
// tocar o gancho da porta (o da parede leste, com a UM): a DOIS vai para ele, a UM para o contrapeso, a grade cai ATRÁS; «Tentar abrir»: abre.
// O JULGAMENTO: «Tentar abrir» a porta (no átrio): a frase do lintel tem de estar acesa (a lanterna em H) e ser verdade (a DOIS no gancho da porta,
// Q). Errado: a recusa (o escuro, as quatro coisas nos ganchos do começo, a marca apagada, o jogador de volta ao pátio). TRANCADO FORA: o jogador no
// pátio, a grade em baixo e nada mais que a erga (nenhuma pedra grande num gancho do pátio, nem a marca num gancho do átrio com uma): a Casa
// recusa sozinha (o par de «trancado dentro» de Temos Visita). ACEITO o julgamento, a porta abre e, depois dela, a Casa ergue a grade e a trava em
// cima (`grade.aceita`): a volta ao pátio, à s1 e ao poço da cabine (o mundo é ligado); antes do «sim», nada muda.
// O GRAYBOX: a arte fina é do `cenografo`; a frase do lintel é a do enigmista, conferida pelo narrador (20/12, docs/cap4/textos.md §2); o eco da
// obra parada (C4.1) está aqui como cenário. A conversa pelo giz com ele ainda não está ligada: o texto (`ECO_OBRA_PENSA`) e o roteiro do gesto
// estão prontos (docs/cap4/textos.md §3), falta o gancho do motor.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makeEco } from '../ecos';
import { makeInscription, type Inscription } from '../inscription';
import { stairsX } from './shell';
import { fixedChain, sheave } from './c3kit';
import { aguaPoca, c4Mats, caixaM, entulho, estalactite, pedraArgola, pilastra, solido, topoPartido } from './c4kit';
import { mergeInto } from '../rocha';
import { criaLiquen } from '../liquen';
import { gotejo, superficie } from '../agua';
import type { Box, Casa, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §2.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 27 + x e y = 94 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão do pátio e do átrio (-63 no mundo); a entrada (leste)
// fica 1 m acima, num patamar com escada (a planta: entra-se a -62).
// (motor, 20/12: o gancho H subiu de 3,0 para 4,4 m, para a frase do lintel caber entre o arco da porta e a lanterna pendurada, e a lanterna
// a iluminar de cima sem a tapar; o verificador roda de novo com ele: de onde se toca continua o mesmo)
const SALA = {
  "sala": "A Obra Parada",
  "planta": {"nivel": -63, "largura": 16, "comprimento": 22},
  "caixa": {"X0": -8, "X1": 8, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [27.0, 94.0], "nota": "x do mundo = 27 + x; y do mundo = 94 + z (planta_cap4.py: a sala 2 em x 19 a 35, y 72 a 94)", "entrada": {"parede": "E", "z": -2.0, "de": "a s1 (o corredor de 4 m na y 92; a pergunta q19 no meio)"}, "saida": {"parede": "N", "x": 0.0, "para": "a s3 (x 27 do mundo)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "fachada": {"z0": -12.6, "z1": -11.4, "vao": [-1.0, 1.0]},
  "eco_c41": {"rect": [-7.5, -11.2, -4.5, -10.6], "o_que_e": "o eco da obra parada (cenário, C4.1): o muro baixo que ele assenta e onde ele anda; não é casa"},
  "paredes": [
    [[-8, -11.4], [-1.0, -11.4]],
    [[1.0, -11.4], [8, -11.4]],
    [[-8, -12.6], [-1.0, -12.6]],
    [[1.0, -12.6], [8, -12.6]],
    [[-1.0, -11.4], [-1.0, -12.6]],
    [[1.0, -11.4], [1.0, -12.6]],
    [[-3.0, -9.8], [3.0, -9.8]],
    [[3.0, -9.8], [3.0, -10.2]],
    [[3.0, -10.2], [-3.0, -10.2]],
    [[-3.0, -10.2], [-3.0, -9.8]]
  ],
  "grades": [
    [[-3.0, -13.8], [3.0, -13.8]],
    [[3.0, -13.8], [3.0, -14.2]],
    [[3.0, -14.2], [-3.0, -14.2]],
    [[-3.0, -14.2], [-3.0, -13.8]]
  ],
  "obstaculos": [
    [-3.0, -10.2, 3.0, -9.8],
    [-3.0, -14.2, 3.0, -13.8]
  ],
  "zonas": {
    "Y": {"nome": "o pátio da obra", "rects": [[-8, -11.4, 8, 0]], "toca": ["K", "Y1", "Y2", "Y3"]},
    "D": {"nome": "o átrio do templo", "rects": [[-8, -22, 8, -12.6]], "toca": ["H", "Q", "C1"]}
  },
  "casas": [
    {"id": "K", "especie": "coisa", "colar": "argola", "p": [4.0, 2.3, -11.4], "faces": [[4.0, -11.25]], "o_que_e": "o gancho do contrapeso da grade, na face da fachada do lado do pátio; a corrente sobe à roldana e desce à grade"},
    {"id": "Y1", "especie": "coisa", "colar": "argola", "p": [-4.0, 2.0, -6.0], "faces": [[-4.0, -5.8], [-4.0, -6.2], [-3.8, -6.0], [-4.2, -6.0]], "o_que_e": "gancho num poste do andaime, no meio do pátio"},
    {"id": "Y2", "especie": "coisa", "colar": "argola", "p": [-7.85, 2.0, -3.0], "faces": [[-7.75, -3.0]], "o_que_e": "gancho na parede oeste do pátio"},
    {"id": "Y3", "especie": "coisa", "colar": "argola", "p": [7.85, 1.9, -7.5], "faces": [[7.75, -7.5]], "o_que_e": "gancho na parede leste do pátio"},
    {"id": "H", "especie": "coisa", "colar": "argola", "p": [0, 4.4, -21.8], "faces": [[0, -21.7]], "o_que_e": "o gancho em cima da porta de saída, sobre a frase do lintel"},
    {"id": "Q", "especie": "coisa", "colar": "argola", "p": [7.85, 1.9, -19.0], "faces": [[7.75, -19.0]], "o_que_e": "o gancho do contrapeso da porta, na parede leste do átrio; a corrente corre pela parede até a porta"},
    {"id": "C1", "especie": "coisa", "colar": "argola", "p": [-7.85, 1.9, -17.0], "faces": [[-7.75, -17.0]], "o_que_e": "gancho na parede oeste do átrio"}
  ],
  "coisas": [
    {"id": "LANTERNA", "colar": "argola", "peso": 1, "acesa": true, "nome": null, "o_que_e": "a lanterna da obra: ferro e vidro, pequena, acesa; fechada (o dado de Fogo não a acende nem a apaga)"},
    {"id": "DOIS", "colar": "argola", "peso": 2, "acesa": false, "nome": "n2", "o_que_e": "uma pedra GRANDE de argola, com DOIS talhado nela"},
    {"id": "UM", "colar": "argola", "peso": 1, "acesa": false, "nome": "n1", "o_que_e": "uma pedra PEQUENA de argola, com UM talhado nela"},
    {"id": "TRES", "colar": "argola", "peso": 1, "acesa": false, "nome": "n3", "o_que_e": "uma pedra PEQUENA de argola, com TRÊS talhado nela"}
  ],
  "grade": {"casa": "K", "pesoMin": 2, "s": 6, "aceita": "sobe"},
  "porta": {"frase": ["pedra", "n2", "abrir", "porta", "conf"], "luz": "H", "gancho": "Q", "nome": "n2"},
  "inicio": {"zona": "Y", "em": {"K": "DOIS", "Y1": "LANTERNA", "Y2": "TRES", "Q": "UM"}},
  "custo": {"toque": 3, "tentar": 5, "recusa": 6, "pensar": 9}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = 7; // o teto (a planta: o chão a -63, o teto a -56)
const FA = SALA.fachada;
const VAO = { x0: FA.vao[0], x1: FA.vao[1], h: 2.8, z: (FA.z0 + FA.z1) / 2 }; // o vão da fachada e o plano da grade
const PATAMAR = { y: 1, x0: 5.8, z0: -3.5, z1: -0.5 }; // o patamar da entrada (leste) e a escada para o pátio
const ESCADA = { xLow: 3.8, xHigh: 5.8, z0: -2.9, z1: -1.1, n: 6 };
const ANT = SALA.obstaculos[1]; // o anteparo de grade (átrio)
const MONTE = SALA.obstaculos[0]; // o monte de cantaria (pátio)
const PATIO = SALA.zonas.Y.toca;
const ATRIO = SALA.zonas.D.toca;
// a parede de cada gancho (para onde ela olha): o gancho sai dela, a coisa pende 0,27 m para fora
const NORMAL: Record<string, [number, number]> = { K: [0, 1], Y1: [0, 1], Y2: [1, 0], Y3: [-1, 0], H: [0, 1], Q: [-1, 0], C1: [1, 0] };
// (cenógrafo, §247) de quanto o PÉ do gancho fica atrás do ponto da casa: a face da parede. Em quase todos o ponto fica 0,15 m à frente dela; o K
// mora na face da fachada (z −11,4): com o recuo de 0,15, a mísula, a chapa e as costas da pedra DOIS ficavam dentro da cantaria
const RECUO: Record<string, number> = { K: 0 };
const recuo = (id: string) => RECUO[id] ?? 0.15;
const PESO: Record<string, number> = Object.fromEntries(SALA.coisas.map((c) => [c.id, c.peso]));
const NOME: Record<string, string | null> = Object.fromEntries(SALA.coisas.map((c) => [c.id, c.nome]));

// (narrador, 20/12; docs/ROTEIRO_CENAS_4-7.md C4.1, docs/cap4/textos.md §3) O PENSAMENTO DA CONVERSA PELO GIZ COM O ECO DA OBRA: uma vez, quando o
// eco, depois de ler o giz, termina o gesto de mostrar e assentar a pedra (e ela some). `ctx.say([{ who: 'thought', text }], { block: false })`, só
// com `ctx.here()`. AINDA SEM GANCHO: a conversa precisa do motor (o roteiro do gesto em textos.md §3). Fora do puzzle; força 0
export const ECO_OBRA_PENSA = T('Ainda está construindo.', 'Still building.', 'Sigue construyendo.');

// (enigmista, 20/12) O GANCHO e a LANTERNA da obra, desenhados num lugar só: a s1 usa os mesmos na porta de saída dela (o ENSINO da lanterna em cima
// da porta, c4pedrasolta.ts), para a s2 ser a 2ª vez que o jogador vê os dois juntos.
// O gancho: o braço que sai da parede e a curva (a argola da coisa encaixa nela); o grupo olha para +z (gire-o com a parede); o pé fica em z 0
// (cenógrafo, 20/12, §246) o gancho vazio sumia no escuro (a 4,4 m, uma curva de 14 cm de ferro escuro na pedra escura). Agora: o ferro mais grosso
// (o braço, a curva) e, atrás da chapa, a MÍSULA de pedra clara (o tom dos colares, `pale`): o colar da argola, igual em TODO gancho do capítulo
// (cheio ou vazio, do puzzle ou do ensino), por isso não aponta nenhum. Sem colisão (rente à parede; o braço tem a caixa da sala)
export function ganchoMalha(mat: THREE.Material, pale?: THREE.Material) {
  const g = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.25), mat);
  arm.position.set(0, 0.08, 0.175);
  g.add(arm);
  const curve = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 5, 10, Math.PI * 1.3), mat);
  curve.position.set(0, 0.02, 0.29);
  curve.rotation.set(0, Math.PI / 2, Math.PI * 0.85);
  g.add(curve);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.24, 0.03), mat);
  plate.position.set(0, 0.08, pale ? 0.06 : 0.015);
  g.add(plate);
  if (pale) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.045), pale);
    m.position.set(0, 0.07, 0.0225);
    m.userData.noCollide = true;
    g.add(m);
    // (o pé da mísula, em degrau: uma pedra de apoio, como as cachorradas das ruínas)
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.08), pale);
    p.position.set(0, -0.17, 0.04);
    p.userData.noCollide = true;
    g.add(p);
  }
  return g;
}
// a lanterna (ferro e vidro, acesa e fechada): a argola em y 0, o vidro 0,33 m abaixo
export function lanternaMalha(iron: THREE.Material) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), new THREE.MeshBasicMaterial({ color: 0xffc070 }));
  glass.position.y = -0.33;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.12, 4), iron);
  cap.position.y = -0.08;
  cap.rotation.y = Math.PI / 4;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 8), iron);
  ring.position.y = 0.0;
  // (as barras da gaiola por cima do vidro)
  for (const [bx, bz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.44, 0.025), iron);
    b.position.set(bx, -0.33, bz);
    g.add(b);
  }
  g.add(glass, cap, ring);
  return g;
}

export function buildC4ObraParada(ctx: Ctx): Room {
  const M = c4Mats();
  const cal = new THREE.MeshLambertMaterial({ color: 0x9c968a }); // (a argamassa fresca: cinza claro fosco, nunca o branco da escrita)
  const corda = M.iron; // (as braçadeiras do andaime: ferro, no lote do ferro)
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const CP = (id: string) => SALA.casas.find((c) => c.id === id)!;

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, FA.z1, Z1, 0, M.rockFloor, ST)); // o pátio (a terra batida da obra)
  kit.add(floorPlane(X0, X1, Z0, FA.z0, 0, M.slabs, 2 * ST)); // o átrio (as lajes do templo)
  kit.add(floorPlane(VAO.x0, VAO.x1, FA.z0, FA.z1, 0.004, M.slabs, 2 * ST)); // (a soleira do vão)
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1); // o oeste
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rock, boxes, rects, X1, 0, Z0, X1 + 0.45, PATAMAR.y, Z1, { rect: false }); // (o pé da parede leste, abaixo da entrada)
  // a ENTRADA (leste, 1 m acima do chão: o patamar) e a PORTA (norte, no átrio; o lintel com a frase)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PATAMAR.y, h: H - PATAMAR.y, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)
  // O PATAMAR e a escada até o pátio
  solido(B, M.dressed, boxes, [], PATAMAR.x0, 0, PATAMAR.z0, X1, PATAMAR.y, PATAMAR.z1);
  rects.push([PATAMAR.x0, PATAMAR.z0, X1, ESCADA.z0, PATAMAR.y], [PATAMAR.x0, ESCADA.z1, X1, PATAMAR.z1, PATAMAR.y]);
  boxes.push(...stairsX(kit, { z0: ESCADA.z0, z1: ESCADA.z1, xLow: ESCADA.xLow, xHigh: ESCADA.xHigh, yHigh: PATAMAR.y, n: ESCADA.n }));
  const passo = (ESCADA.xHigh - ESCADA.xLow) / ESCADA.n;
  for (let k = 0; k < ESCADA.n; k++) {
    const xa = ESCADA.xLow + k * passo;
    const top = ((k + 1) * PATAMAR.y) / ESCADA.n;
    rects.push([xa, ESCADA.z0 - 0.08, xa + passo, ESCADA.z0, top], [xa, ESCADA.z1, xa + passo, ESCADA.z1 + 0.08, top]);
  }

  // ══ A FACHADA do templo, inteira até a rocha, com o VÃO e a GRADE de ferro que sobe e desce por inteiro ══
  // (cenógrafo, 20/12, §241: a cantaria vai até a cornija, a 4,9 m; em cima, a rocha da caverna, que engoliu o topo, e as fiadas que sobraram em
  // degraus. A caixa do dado continua inteira até o teto: o dado não passa por cima da fachada)
  const CORN = 4.9;
  solido(B, M.dressed, boxes, rects, X0, 0, FA.z0, VAO.x0, CORN, FA.z1);
  solido(B, M.dressed, boxes, rects, VAO.x1, 0, FA.z0, X1, CORN, FA.z1);
  solido(B, M.dressed, boxes, rects, VAO.x0, VAO.h, FA.z0, VAO.x1, CORN, FA.z1, { rect: false });
  solido(B, M.rock, boxes, rects, X0, CORN, FA.z0 + 0.06, X1, H, FA.z1 - 0.06, { rect: false });
  // (as ombreiras e a verga do vão, um tom mais claro: o vão se lê de longe)
  for (const s of [-1, 1]) B.stone(0.16, VAO.h + 0.16, FA.z1 - FA.z0 + 0.08, M.collar, s < 0 ? VAO.x0 - 0.08 : VAO.x1 + 0.08, (VAO.h + 0.16) / 2, VAO.z);
  B.stone(VAO.x1 - VAO.x0 + 0.32, 0.18, FA.z1 - FA.z0 + 0.08, M.collar, 0, VAO.h + 0.09, VAO.z);
  const grade = new THREE.Group();
  {
    const bar = new THREE.BoxGeometry(0.05, VAO.h, 0.05);
    for (let x = VAO.x0 + 0.1; x < VAO.x1 - 0.05; x += 0.2) {
      const m = new THREE.Mesh(bar, M.iron);
      m.position.set(x, VAO.h / 2, 0);
      grade.add(m);
    }
    for (const y of [0.1, 1.1, 2.1, VAO.h - 0.06]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(VAO.x1 - VAO.x0 - 0.04, 0.07, 0.07), M.iron);
      m.position.set(0, y, 0);
      grade.add(m);
    }
    grade.position.set(0, 0, VAO.z);
    kit.group.add(grade);
  }
  const gradeBox: Box = { min: V(VAO.x0, 0, FA.z0), max: V(VAO.x1, VAO.h, FA.z1) };
  // O CONTRAPESO da grade: o gancho K na face do pátio, a corrente que sobe à roldana e desce à grade (a pista de que a DOIS segura a grade)
  {
    const k = CP('K');
    fixedChain(kit, M.chain, [V(k.p[0], k.p[1] + 0.12, FA.z1 + 0.12), V(k.p[0], H - 0.5, FA.z1 + 0.12), V(VAO.x1 - 0.2, H - 0.5, FA.z1 + 0.12), V(VAO.x1 - 0.2, VAO.h + 0.2, FA.z1 + 0.12)]);
    sheave(B, M.chain, k.p[0], H - 0.5, FA.z1 + 0.12, 'z', 0.16, 0.18);
    sheave(B, M.chain, VAO.x1 - 0.2, H - 0.5, FA.z1 + 0.12, 'z', 0.16, 0.18);
  }

  // ══ O MONTE DE CANTARIA (no pátio, na frente do vão) e O ANTEPARO de grade (no átrio, atrás do vão): o olho passa, o dado não ══
  {
    const [mx0, mz0, mx1, mz1] = MONTE;
    let r = 11;
    const rnd = () => ((r = (r * 16807) % 2147483647) & 0xffff) / 0x10000;
    // (enigmista, 20/12: a ponta leste, de x 2,25 em diante, fica na linha de quem arremessa no contrapeso K do meio do pátio: baixa para 1,2 m)
    // (cenógrafo: a cantaria do monte é a pedra lavrada escura; a clara é só das pedras dos ganchos)
    const LESTE = 2.25;
    for (let x = mx0; x < mx1 - 0.05; x += 0.75) {
      const ponta = x >= LESTE - 0.01;
      const h = ponta ? 0.85 : 0.9 + rnd() * 0.5;
      const m = new THREE.Mesh(caixaM(0.72, h, mz1 - mz0, x * 7), M.dressed);
      m.position.set(x + 0.37, h / 2, (mz0 + mz1) / 2);
      m.rotation.y = (rnd() - 0.5) * 0.06;
      B.add(m);
      if (rnd() > 0.4 || ponta) {
        const c = new THREE.Mesh(caixaM(0.5, 0.33, mz1 - mz0 - 0.06, x * 11 + 1), M.dressed);
        c.position.set(ponta ? x + 0.4 : x + 0.3 + rnd() * 0.2, h + 0.165, (mz0 + mz1) / 2);
        c.rotation.set(0, (rnd() - 0.5) * 0.3, ponta ? 0 : (rnd() - 0.5) * 0.12);
        B.add(c);
      }
    }
    boxes.push({ min: V(mx0, 0, mz0), max: V(LESTE, 1.75, mz1) }, { min: V(LESTE, 0, mz0), max: V(mx1, 1.2, mz1) });
    rects.push([mx0, mz0, LESTE, mz1, 1.4], [LESTE, mz0, mx1, mz1, 1.2]);
    kit.contact((mx0 + mx1) / 2, (mz0 + mz1) / 2, mx1 - mx0 + 0.6, 1.0);
    const [ax0, az0, ax1, az1] = ANT;
    for (const z of [az0 + 0.05, az1 - 0.05]) {
      for (let x = ax0; x <= ax1 + 1e-6; x += 0.17) B.stone(0.05, H, 0.05, M.iron, x, H / 2, z);
      for (const y of [0.12, 1.2, 2.4, 3.6, 4.8, 6.0]) B.stone(ax1 - ax0, 0.07, 0.07, M.iron, (ax0 + ax1) / 2, y, z);
    }
    boxes.push({ min: V(ax0, 0, az0), max: V(ax1, H, az1) });
    rects.push([ax0, az0, ax1, az1]);
  }

  // ══ O ECO DA OBRA PARADA (C4.1; cenário): o muro baixo que ele assenta, no canto oeste junto da fachada, e ele agachando e pondo a pedra ══
  {
    const [ex0, ez0, ex1, ez1] = SALA.eco_c41.rect;
    for (let x = ex0; x < ex1 - 0.05; x += 0.5) B.stone(0.48, 0.42, ez1 - ez0, M.dressed, x + 0.25, 0.21, (ez0 + ez1) / 2);
    // (a argamassa fresca nas juntas: a cal clara entre as pedras do muro que ele assenta, e o respingo dela no chão)
    for (let x = ex0 + 0.5; x < ex1 - 0.05; x += 0.5) B.stone(0.025, 0.4, ez1 - ez0 + 0.01, cal, x, 0.2, (ez0 + ez1) / 2);
    B.stone(ex1 - ex0, 0.03, ez1 - ez0 + 0.01, cal, (ex0 + ex1) / 2, 0.43, (ez0 + ez1) / 2);
    boxes.push({ min: V(ex0, 0, ez0), max: V(ex1, 0.42, ez1) });
    rects.push([ex0, ez0, ex1, ez1, 0.42]);
    const eco = makeEco({
      x: (ex0 + ex1) / 2,
      z: ez1 + 0.55,
      yaw: Math.PI, // (de frente para o muro, de costas para o pátio)
      period: 7,
      n: 200,
      seed: 401,
      keys: [
        [0.0, { crouch: 0.2, lean: 0.2, head: 0.3, armR: [0.4, 0.1, 0.6], armL: [0.4, -0.1, 0.6] }],
        [0.35, { crouch: 0.85, lean: 0.55, head: 0.5, armR: [1.0, 0.05, 0.3], armL: [1.0, -0.05, 0.3] }], // (põe a pedra)
        [0.6, { crouch: 0.85, lean: 0.5, head: 0.4, armR: [0.9, 0.05, 0.2], armL: [0.9, -0.05, 0.2] }],
        [0.85, { crouch: 0.1, lean: 0.1, head: 0.1, armR: [0.2, 0.1, 0.5], armL: [0.2, -0.1, 0.5] }], // (ergue-se, olha: ela some)
      ],
    });
    kit.group.add(eco.points);
    upd.push((_dt, t) => eco.update(t));
  }

  // ══ OS GANCHOS (as casas: todos de argola) e as COISAS que pendem neles ══
  // (cenógrafo: no capítulo 4 o que pende de um gancho é casa; nada mais na sala pende, nenhum gancho é de enfeite)
  const hookObj: Record<string, THREE.Object3D[]> = {};
  const hookMat = M.iron;
  for (const c of SALA.casas) {
    const [nx, nz] = NORMAL[c.id];
    const g = ganchoMalha(hookMat, M.collar);
    const [hx, hz] = [c.p[0] - nx * recuo(c.id), c.p[2] - nz * recuo(c.id)]; // (o pé do gancho, na parede)
    g.position.set(hx, c.p[1], hz);
    g.rotation.y = Math.atan2(nx, nz);
    kit.group.add(g);
    hookObj[c.id] = [g];
    // (o braço do gancho, para o dado)
    const [ex, ez] = [hx + nx * 0.36, hz + nz * 0.36];
    boxes.push({ min: V(Math.min(hx, ex) - 0.05, c.p[1] - 0.1, Math.min(hz, ez) - 0.05), max: V(Math.max(hx, ex) + 0.05, c.p[1] + 0.2, Math.max(hz, ez) + 0.05) });
    if (c.p[1] < 2.0) rects.push([Math.min(hx, ex) - 0.05, Math.min(hz, ez) - 0.05, Math.max(hx, ex) + 0.05, Math.max(hz, ez) + 0.05]); // (o gancho baixo: a cabeça bate)
  }
  // o poste do andaime (Y1) e as tábuas do andaime em volta: a obra parada
  {
    const y1 = CP('Y1');
    solido(B, M.woodV, boxes, rects, y1.p[0] - 0.1, 0, y1.p[2] - 0.32, y1.p[0] + 0.1, 3.3, y1.p[2] - 0.12);
    B.stone(1.8, 0.08, 0.32, M.wood, y1.p[0] - 0.7, 3.1, y1.p[2] - 0.22);
    solido(B, M.woodV, boxes, rects, y1.p[0] - 1.6, 0, y1.p[2] - 0.32, y1.p[0] - 1.4, 3.3, y1.p[2] - 0.12);
    // (cenógrafo) o travessão de baixo, a escora em diagonal e as amarras: o andaime parado no meio do pátio (só a malha: o dado passa pelo vão;
    // o jogador não passa entre os postes)
    const zc = y1.p[2] - 0.22;
    B.stone(1.4, 0.09, 0.09, M.wood, y1.p[0] - 0.8, 0.95, zc + 0.12);
    boxes.push({ min: V(y1.p[0] - 1.5, 0.9, zc + 0.07), max: V(y1.p[0] - 0.1, 1.0, zc + 0.17) });
    {
      const a = V(y1.p[0] - 1.42, 0.25, zc - 0.12);
      const b = V(y1.p[0] - 0.12, 2.95, zc - 0.12);
      const m = new THREE.Mesh(caixaM(0.08, a.distanceTo(b), 0.08, 3), M.woodV);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.rotation.z = -Math.atan2(b.x - a.x, b.y - a.y);
      B.add(m);
      // (para o dado, a escora em quatro degraus finos atrás dos postes)
      for (let k = 0; k < 4; k++) {
        const p0 = a.clone().lerp(b, k / 4);
        const p1 = a.clone().lerp(b, (k + 1) / 4);
        boxes.push({ min: V(p0.x - 0.04, p0.y, a.z - 0.04), max: V(p1.x + 0.04, p1.y, a.z + 0.04) });
      }
    }
    for (const [x, y] of [[y1.p[0] - 1.5, 0.95], [y1.p[0] - 0.1, 0.95], [y1.p[0] - 1.5, 3.05], [y1.p[0] - 0.1, 3.05]] as const) {
      B.stone(0.26, 0.12, 0.26, corda, x, y, zc);
      boxes.push({ min: V(x - 0.13, y - 0.06, zc - 0.13), max: V(x + 0.13, y + 0.06, zc + 0.13) });
    }
    rects.push([y1.p[0] - 1.6, zc - 0.16, y1.p[0], zc + 0.18]);
    // as tábuas que sobraram, empilhadas ao pé do andaime (do lado de dentro do pátio, longe do gancho)
    for (let k = 0; k < 4; k++) B.stone(1.7 - k * 0.12, 0.05, 0.26, M.wood, y1.p[0] - 2.6 + k * 0.03, 0.025 + k * 0.05, zc - 0.7 + (k % 2) * 0.03);
    rects.push([y1.p[0] - 3.5, zc - 0.86, y1.p[0] - 1.7, zc - 0.54, 0.2]);
    boxes.push({ min: V(y1.p[0] - 3.5, 0, zc - 0.86), max: V(y1.p[0] - 1.7, 0.2, zc - 0.54) });
    kit.contact(y1.p[0] - 0.8, zc, 2.2, 0.8);
    kit.contact(y1.p[0] - 2.6, zc - 0.7, 2.0, 0.6);
  }
  // as coisas: a LANTERNA (ferro e vidro, acesa e fechada) e as três pedras de argola com o nome talhado nelas (GRANDE e PEQUENAS)
  const obj: Record<string, THREE.Group> = {};
  const nomeIns: { coisa: string; ins: Inscription; off: THREE.Vector3 }[] = [];
  const lampLight = kit.light(0, 0, 0, 0xffb060, 26);
  obj.LANTERNA = lanternaMalha(M.iron);
  const pedra = (id: string, w: number, h: number, d: number, nome: string, size: number) => {
    // (§247) o bloco chanfrado com o grampo de ferro chumbado em cima e a argola passada nele (antes, uma caixa lisa com a argola encostada)
    const g = pedraArgola(M, M.iron, w, h, d, 4210 + size * 10 + w);
    const off = V(0, -0.1 - h / 2, d / 2 + 0.006);
    const ins = makeInscription(g, { words: [nome], x: off.x, y: off.y, z: off.z, nx: 0, nz: 1, size, age: 0.25, seed: 4200 + size * 10 }, []);
    kit.inscriptions.push(ins);
    nomeIns.push({ coisa: id, ins, off });
    obj[id] = g;
  };
  pedra('DOIS', 0.62, 0.62, 0.4, 'n2', 0.3);
  pedra('UM', 0.38, 0.38, 0.28, 'n1', 0.2);
  pedra('TRES', 0.38, 0.38, 0.28, 'n3', 0.2);
  for (const g of Object.values(obj)) kit.group.add(g);
  // a caixa de cada coisa que pende (anda com ela): o dado bate nela; o jogador também (`rects`)
  const MEIA: Record<string, [number, number, number]> = { LANTERNA: [0.17, 0.56, 0.17], DOIS: [0.33, 0.76, 0.22], UM: [0.21, 0.52, 0.16], TRES: [0.21, 0.52, 0.16] };
  const caixaDe: Record<string, Box> = Object.fromEntries(Object.keys(obj).map((k) => [k, { min: V(0, -99, 0), max: V(0, -99, 0) }]));

  // ══ A FRASE DO LINTEL (do enigmista; conferida pelo narrador, 20/12: afirmação, o sujeito primeiro, o nome depois da coisa, a marca no fim, nenhuma
  // palavra nova; docs/cap4/textos.md §2): «PEDRA DOIS ABRIR PORTA CONFIRMADO» (a pedra DOIS abre a porta). No escuro não
  // se lê: só aparece com a lanterna no gancho de cima (H), e então é verdade ou não pelo que está no gancho da porta (Q) ══
  const FR = V(SALA.mundo.saida.x, 3.22, Z0 + 0.03);
  const frase = kit.inscribe({ words: SALA.porta.frase, x: FR.x, y: FR.y, z: FR.z, nx: 0, nz: 1, size: 0.3, hidden: true, plaque: true, age: 0.35, seed: 4300 });
  // O GANCHO DA PORTA (Q): a corrente corre pela parede leste e pela do fundo até a trava ao lado da porta, sempre esticada (a Casa é quem tranca)
  {
    const q = CP('Q');
    fixedChain(kit, M.chain, [V(q.p[0] + 0.05, q.p[1] + 0.12, q.p[2]), V(X1 - 0.08, q.p[1] + 0.12, Z0 + 0.08), V(1.6, q.p[1] + 0.12, Z0 + 0.08), V(1.6, 1.4, Z0 + 0.08)]);
    B.stone(0.2, 0.3, 0.12, M.iron, 1.6, 1.3, Z0 + 0.06);
    boxes.push({ min: V(1.5, 1.15, Z0), max: V(1.7, 1.45, Z0 + 0.12) });
  }

  // ══ A ARTE (cenógrafo, 20/12; DESIGN.md §241) ═══════════════════════════════════════════════════════════════════════════════════════════
  // O LUGAR: o pátio de uma obra que parou diante da fachada do templo. A fachada é a do templo antigo (pilastras, a cornija, o topo engolido pela
  // rocha e partido em degraus); a obra é de quem veio depois e tentou levantar de novo o que caiu (o andaime, o monte de cantaria, a masseira de
  // cal, o muro baixo que o eco assenta e que nunca sobe). Atrás da grade, o átrio: o templo por dentro, lajes, pilastras, o fundo com a porta
  // e a frase, e a água que vaza no canto oeste (o único líquen grosso da sala e a única luz fria). O FOCO: do pátio, a lanterna (a única luz
  // quente) e, pela grade, a porta; a corrente do contrapeso desenha o caminho do peso até a grade. Nada pende além das coisas dos ganchos.
  const lq = criaLiquen({
    seed: 4221,
    longe: [...SALA.casas.map((c) => [c.p[0], c.p[1] - 0.3, c.p[2], 1.4] as [number, number, number, number]), [FR.x, FR.y, FR.z, 2.6]],
  });
  let sd = 4231;
  const rr = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;
  const rochas: THREE.BufferGeometry[] = [];

  // ── A FACHADA: as pilastras dos dois lados, a cornija e as fiadas que sobraram em cima dela, em degraus, contra a rocha ──
  {
    const fp = FA.z1; // (a face do pátio)
    const fa = FA.z0; // (a do átrio)
    for (const x of [-2.6, 2.3, 6.6]) {
      pilastra(B, M, x, fp, 0, 1, CORN, x === 6.6 ? { quebra: 2.4, boxes } : { boxes });
      rects.push([x - 0.4, fp, x + 0.4, fp + 0.3]);
    }
    for (const x of [-6.5, -2.6, 2.6, 6.5]) {
      pilastra(B, M, x, fa, 0, -1, CORN, { boxes });
      rects.push([x - 0.4, fa - 0.3, x + 0.4, fa]);
    }
    for (const [z, nz] of [[fp, 1], [fa, -1]] as const) {
      // a cornija (partida no oeste, onde a rocha desceu; do lado do pátio, com os dois entalhes por onde a corrente do contrapeso passa)
      const trechos: [number, number][] = nz > 0 ? [[-4.4, VAO.x1 - 0.45], [VAO.x1 + 0.05, 3.75], [4.25, X1]] : [[-4.4, X1]];
      for (const [a, b] of trechos) B.stone(b - a, 0.24, 0.36, M.dressed, (a + b) / 2, CORN + 0.12, z + nz * 0.12);
      B.stone(1.6, 0.24, 0.36, M.dressed, -7.1, CORN + 0.12, z + nz * 0.12);
      // as fiadas de cima: altas no meio (onde a roldana se apoia), poucas no oeste, médias no leste
      topoPartido(B, M.dressed, {
        eixo: 'x',
        a0: X0,
        a1: X1,
        c: z - nz * 0.15,
        prof: 0.3,
        y0: CORN + 0.24,
        alto: (t) => Math.min(4, 4.6 * Math.exp(-(((t - 0.6) / 0.24) ** 2)) + 1.3 * Math.sin(t * 13 + (nz > 0 ? 0 : 1.7)) - 0.2),
      });
    }
    // o que caiu do topo, no pé da fachada do lado do pátio (longe do vão, do gancho K e do muro do eco)
    entulho(B, M.dressed, 4241, -4.2, fp + 0.25, -3.2, fp + 0.8, 6);
    entulho(B, M.dressed, 4242, 6.0, fp + 0.3, 7.7, fp + 1.0, 8);
    boxes.push({ min: V(-4.35, 0, fp + 0.05), max: V(-3.05, 0.22, fp + 1.0) }, { min: V(5.8, 0, fp + 0.05), max: V(7.85, 0.22, fp + 1.2) });
    kit.contact(7.0, fp + 0.6, 2.2, 0.9);
  }

  // ── A OBRA: a masseira de cal no pé da parede oeste (a cal fresca: o cheiro da legenda), o respingo dela no chão ──
  {
    const mx = X0 + 0.55;
    const mz = -8.0;
    B.stone(0.06, 0.32, 1.3, M.wood, mx - 0.33, 0.16, mz);
    B.stone(0.06, 0.32, 1.3, M.wood, mx + 0.33, 0.16, mz);
    B.stone(0.72, 0.32, 0.06, M.wood, mx, 0.16, mz - 0.62);
    B.stone(0.72, 0.32, 0.06, M.wood, mx, 0.16, mz + 0.62);
    B.stone(0.6, 0.2, 1.18, cal, mx, 0.12, mz);
    B.stone(0.5, 0.012, 0.4, cal, mx + 0.6, 0.006, mz + 0.5);
    boxes.push({ min: V(mx - 0.36, 0, mz - 0.65), max: V(mx + 0.36, 0.32, mz + 0.65) });
    rects.push([mx - 0.36, mz - 0.65, mx + 0.36, mz + 0.65, 0.32]);
    kit.contact(mx, mz, 1.0, 1.6);
  }

  // ── O PÁTIO: a água que escorre pela rocha do oeste e do sul (o líquen nasce ali, pouco: o pátio é seco), o desgaste da entrada ao andaime ──
  lq.escorrido(V(X0 + 0.012, 5.8, -9.4), V(X0 + 0.012, 0.1, -9.6), V(1, 0, 0), 20, 0.05);
  lq.escorrido(V(-6.2, 6.2, Z1 - 0.012), V(-6.5, 0.1, Z1 - 0.012), V(0, 0, -1), 16, 0.05);
  kit.damp(X0, 0.05, -9.6, 1, 0, 1.4);
  kit.damp(-6.5, 0.05, Z1, 0, -1, 1.3);
  kit.wear([[ESCADA.xLow - 0.2, (ESCADA.z0 + ESCADA.z1) / 2], [1.0, -4.0], [-2.0, -7.6], [0, -10.9]], 1.1);
  rochas.push(estalactite(-6.0, -1.2, H, 1.2, 4243, 0.55), estalactite(-7.4, -9.6, H, 0.9, 4244, 0.45), estalactite(5.0, -5.5, H, 1.4, 4245, 0.7));

  // ── O ÁTRIO: o templo por dentro. A pilastra do fundo, o desgaste do vão à porta; e, no canto oeste, a água que vaza: as lajes cederam e
  // juntaram uma poça, a gota cai do teto nela, o líquen sobe a parede (a única luz fria da sala mora aqui) ──
  pilastra(B, M, -4.6, Z0, 0, 1, CORN, { boxes });
  rects.push([-5.0, Z0, -4.2, Z0 + 0.3]);
  for (const [z, s] of [[-14.6, -1], [-20.2, -1], [-15.4, 1]] as const) {
    pilastra(B, M, s < 0 ? X0 : X1, z, -s, 0, CORN, { boxes });
    rects.push(s < 0 ? [X0, z - 0.4, X0 + 0.3, z + 0.4] : [X1 - 0.3, z - 0.4, X1, z + 0.4]);
  }
  kit.wear([[0, FA.z0 - 0.4], [0, -16.8], [0, Z0 + 0.6]], 1.2);
  const POCA = { x: -6.4, z: -19.6, rx: 1.05, rz: 1.25 };
  const poca = superficie(kit, {
    geo: aguaPoca(POCA.x, POCA.z, POCA.rx, POCA.rz, 0.018, 4.2),
    flow: [0, 0],
    turb: 0.07,
    scale: 1.7,
    deep: 0x050706,
    lit: 0x10221f,
    env: 0x1a302c,
    f0: 0.24,
    opacidade: 0.7,
  });
  {
    // o líquen: em colônias na beira da poça (do lado da parede, onde a água não seca), subindo pela parede por onde a água vaza, e a faixa do
    // pé molhado da parede oeste (§247: antes, 44 manchas soltas espalhadas por igual)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.45 + rr() * 1.25);
      const k = 1.0 + rr() * 0.25;
      lq.mancha(V(POCA.x + Math.cos(a) * POCA.rx * k, 0.004, POCA.z + Math.sin(a) * POCA.rz * k), V(0, 1, 0), i < 4 ? 0.09 : 0.05);
    }
    lq.escorrido(V(X0 + 0.012, 6.0, -20.6), V(X0 + 0.012, 0.1, -19.9), V(1, 0, 0), 34, 0.065);
    lq.escorrido(V(-6.9, 5.4, Z0 + 0.012), V(-6.7, 0.1, Z0 + 0.012), V(0, 0, 1), 22, 0.055);
    lq.faixa(V(X0 + 0.012, 0, -18.4), V(X0 + 0.012, 0, -21.8), V(1, 0, 0), { alto: 0.9, falhas: 0.1 });
    lq.faixa(V(-7.8, 0, Z0 + 0.012), V(-5.6, 0, Z0 + 0.012), V(0, 0, 1), { alto: 0.8 });
    kit.damp(X0, 0.05, -20.0, 1, 0, 2.0);
    kit.damp(-6.8, 0.05, Z0, 0, 1, 1.6);
    rochas.push(estalactite(POCA.x + 0.2, POCA.z - 0.3, H, 1.3, 4246, 0.6));
  }
  // A ÚNICA LUZ FRIA: no canto da poça, baixa (a frase, do outro lado do átrio, continua no escuro até a lanterna chegar)
  kit.light(-6.6, 1.1, -19.9, 0x4fb89c, 8);

  // ── A TRAVA DA GRADE (enigmista, 20/12): a catraca no eixo do guincho, em cima do vão, dos dois lados da fachada, e a LINGUETA de ferro que fica
  // erguida enquanto a grade obedece ao contrapeso. Aceito o julgamento, quando a grade chega em cima, a lingueta CAI nos dentes (o estalo): a Casa
  // a travou, e a pedra pequena no contrapeso não a segura mais. Não é peça de puzzle: só mostra por que a grade não desce ──
  const pinos: THREE.Vector3[] = []; // (o pino de cada lingueta, dos dois lados)
  {
    const CX = VAO.x1 + 0.42;
    const CY = VAO.h + 0.55;
    for (const [z, nz] of [[FA.z1, 1], [FA.z0, -1]] as const) {
      const g = new THREE.Group();
      g.position.set(CX, CY, z + nz * 0.07);
      // o eixo, o tambor do guincho e a catraca (a roda dentada: o disco e os dentes)
      const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8), M.iron);
      eixo.rotation.x = Math.PI / 2;
      g.add(eixo);
      const roda = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 14), M.iron);
      roda.rotation.x = Math.PI / 2;
      g.add(roda);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.05), M.iron);
        d.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
        d.rotation.z = a + 0.5;
        g.add(d);
      }
      // a chapa que prende tudo na fachada
      const chapa = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.03), M.iron);
      chapa.position.set(0.12, 0.05, -nz * 0.05);
      g.add(chapa);
      g.updateMatrixWorld(true);
      // (as peças paradas vão para o lote da sala: um desenho só)
      B.addGroup(g);
      pinos.push(new THREE.Vector3(CX + 0.36, CY + 0.28, z + nz * 0.11));
    }
  }
  // e o FERROLHO: com a lingueta, uma barra de ferro corre de dentro da ombreira leste para debaixo da grade erguida, rente à verga, no meio da
  // espessura da fachada: quem volta pelo vão a vê em cima da cabeça, dos dois lados (a catraca fica alta e no escuro depois que a lanterna
  // vai para o lintel; o ferrolho fica no caminho)
  // (as duas linguetas e o ferrolho são UMA malha, refeita só quando se mexem: na queda, ~0,15 s, e no recomeçar)
  const trava = new THREE.Mesh(new THREE.BufferGeometry(), M.chain);
  kit.group.add(trava);
  B.stone(0.08, 0.2, 0.3, M.iron, VAO.x1 - 0.04, VAO.h - 0.1, VAO.z); // (a guia do ferrolho na boca da ombreira)
  const peca = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0, px = 0, py = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y, 0);
    if (rz) g.rotateZ(rz);
    return g.translate(px, py, z);
  };
  let linguetaK = -1; // 0 erguida .. 1 caída na catraca
  const setLingueta = (k: number) => {
    if (k === linguetaK) return;
    linguetaK = k;
    const rz = (1 - k) * -1.0 + k * -0.15; // (erguida: a ponta para cima; caída: a ponta nos dentes)
    const gs: THREE.BufferGeometry[] = [];
    for (const p of pinos) gs.push(peca(0.36, 0.06, 0.04, -0.17, 0, p.z, rz, p.x, p.y), peca(0.06, 0.1, 0.04, -0.33, -0.05, p.z, rz, p.x, p.y), peca(0.07, 0.07, 0.08, 0, 0, p.z, 0, p.x, p.y));
    gs.push(peca(0.55, 0.09, 0.14, VAO.x1 + 0.3 - Math.min(1, k * 1.15) * 0.62, VAO.h - 0.1, VAO.z));
    const m = mergeInto(gs, M.chain);
    trava.geometry.dispose();
    trava.geometry = m.geometry;
    trava.geometry.computeBoundingSphere();
    for (const g of gs) g.dispose();
  };
  setLingueta(0);

  kit.add(mergeInto(rochas, M.rockVein));
  B.flush(kit);
  kit.bake();
  {
    const m = lq.malha();
    if (m) kit.group.add(m);
  }
  const gota = gotejo(kit, poca, [{ x: POCA.x + 0.2, z: POCA.z - 0.3, yTop: H - 1.2, yBot: 0.018, period: 3.9, phase: 1.3 }]);

  // ══ O ESTADO: o que há em cada gancho ══
  const em: Record<string, string | null> = {};
  let solved = false;
  let doorK = 0;
  let gk = 1; // a grade: 0 em baixo .. 1 em cima
  let readK = 0; // a frase: 0 no escuro .. 1 acesa
  let locked = false; // (trancado fora: a recusa já foi pedida)
  let gDir = 0;
  const peso = (id: string) => (em[id] ? PESO[em[id]!] : 0);
  const aberta = () => peso(SALA.grade.casa) >= SALA.grade.pesoMin; // (o peso vai com a pedra: a grade lê o gancho K)
  // (enigmista, 20/12) DEPOIS DO JULGAMENTO ACEITO, a Casa ergue a grade e a trava em cima (quando a porta acaba de abrir), como a porta, que «sobe e
  // fica»: o caminho de volta ao pátio, à s1 e ao poço da cabine (o mundo é ligado). Antes do «sim», nada muda: o puzzle é o mesmo
  const travada = () => solved && SALA.grade.aceita === 'sobe' && doorK >= 1;
  const lida = () => em[SALA.porta.luz] === 'LANTERNA';
  const verdade = () => !!em[SALA.porta.gancho] && NOME[em[SALA.porta.gancho]!] === SALA.porta.nome;
  const ondeFica = (casa: string) => {
    const c = CP(casa);
    const [nx, nz] = NORMAL[casa];
    return { x: c.p[0] - nx * recuo(casa) + nx * 0.29, y: c.p[1], z: c.p[2] - nz * recuo(casa) + nz * 0.29, ry: Math.atan2(nx, nz), nx, nz };
  };
  const ry = new THREE.Vector3();
  const aplica = () => {
    const onde: Record<string, string | null> = { LANTERNA: null, DOIS: null, UM: null, TRES: null };
    for (const [casa, coisa] of Object.entries(em)) if (coisa) onde[coisa] = casa;
    for (const [coisa, casa] of Object.entries(onde)) {
      const g = obj[coisa];
      g.visible = !!casa;
      if (!casa) {
        caixaDe[coisa].min.set(0, -99, 0);
        caixaDe[coisa].max.set(0, -99, 0);
        continue;
      }
      const w = ondeFica(casa);
      g.position.set(w.x, w.y, w.z);
      g.rotation.y = w.ry;
      {
        // (a caixa: o meio-lado na frente e de lado, girado com o gancho; de cima da argola até o pé da coisa)
        const [a, hgt, b] = MEIA[coisa];
        const hx = Math.abs(w.nz) > 0.5 ? a : b;
        const hz = Math.abs(w.nz) > 0.5 ? b : a;
        caixaDe[coisa].min.set(w.x - hx, w.y - hgt, w.z - hz);
        caixaDe[coisa].max.set(w.x + hx, w.y + 0.02, w.z + hz);
      }
      // o nome talhado vai com a pedra (o caderno o lê onde ela está)
      for (const n of nomeIns) if (n.coisa === coisa) {
        ry.copy(n.off).applyAxisAngle(new THREE.Vector3(0, 1, 0), w.ry);
        n.ins.center.set(w.x + ry.x, w.y + ry.y, w.z + ry.z);
        n.ins.normal.set(w.nx, 0, w.nz);
      }
      // a luz vai com a lanterna
      if (coisa === 'LANTERNA') lampLight.pos.set(w.x + w.nx * 0.2, w.y - 0.33, w.z + w.nz * 0.2);
    }
  };
  const setRead = (k: number) => {
    readK = k;
    frase.panels.forEach((_, i) => frase.setReveal(i, k));
    frase.hidden = k < 0.5;
  };
  const setGrade = (k: number) => {
    gk = k;
    grade.position.y = k * (VAO.h + 0.15);
    gradeBox.max.y = k > 0.6 ? 0 : VAO.h;
  };
  const poeInicio = () => {
    for (const c of SALA.casas) em[c.id] = (SALA.inicio.em as Record<string, string>)[c.id] ?? null;
    aplica();
    solved = false;
    locked = false;
    doorK = 0;
    door.setOpen(0);
    setLingueta(0);
    setGrade(aberta() ? 1 : 0);
    setRead(lida() ? 1 : 0);
  };
  poeInicio();

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): os sete ganchos (argola) e, com a frase acesa, as palavras dela (de forma, mas com CONFIRMADO: `nunca`,
  // quicam) ══
  const casas: Casa[] = SALA.casas.map((c) => {
    const w = ondeFica(c.id);
    // (o alvo: o gancho e o que pende nele; o meio fica entre os dois)
    const ponto = V(w.x, c.p[1] - 0.3, w.z);
    return {
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      ponto,
      caixa: [w.x - 0.42, c.p[1] - 0.9, w.z - 0.42, w.x + 0.42, c.p[1] + 0.22, w.z + 0.42],
      conteudo: () => em[c.id] ?? null,
      corpo: () => [...hookObj[c.id], ...(em[c.id] ? [obj[em[c.id]!]] : [])],
    };
  });
  frase.panels.forEach((pn, i) => {
    if (!pn.id) return;
    casas.push({ id: `frase:${i}`, especie: 'palavra', palavra: { insc: frase, i }, ponto: pn.mesh.position.clone(), raio: 0.18, nunca: true, ativa: () => readK > 0.5, conteudo: () => pn.id, corpo: () => [pn.mesh] });
  });

  // O JULGAMENTO: «Tentar abrir» a porta
  const interactables: Interactable[] = [
    {
      pos: V(SALA.mundo.saida.x, 1.2, Z0 + 0.6),
      r: 1.7,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      // (olhando para cima, para o gancho do lintel, o clique é o arremesso, não o julgamento: o gancho fica bem em cima da porta)
      enabled: () => !solved && ctx.aim().d.y < 0.45,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (lida() && verdade()) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa({ entrada: true });
      },
    },
  ];

  const estado = () => ({ em: { ...em }, grade: aberta() || travada(), lida: lida(), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__obraparada = estado;

  // o chão: o pátio e o átrio a 0; o patamar da entrada a 1 m e a escada
  const groundY = (x: number, z: number) => {
    if (z > PATAMAR.z0 && z < PATAMAR.z1 && x >= PATAMAR.x0) return PATAMAR.y;
    if (z > ESCADA.z0 && z < ESCADA.z1 && x > ESCADA.xLow && x < ESCADA.xHigh) return Math.min(PATAMAR.y, (Math.ceil((x - ESCADA.xLow) / passo - 1e-6) * PATAMAR.y) / ESCADA.n);
    return 0;
  };
  const GPOS = V(0, 1.4, VAO.z);

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'A Obra Parada',
    subtitle: T('Cheiro de cal fresca.', 'A smell of fresh mortar.', 'Olor a cal fresca.'), // (narrador, 20/12, docs/cap4/textos.md §1: o clima; obra parada há séculos e a cal ainda fresca, que o eco explica sem ninguém dizer. Nada da lanterna, da grade nem da porta)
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
    start: new THREE.Vector3(X1 - 1.0, PATAMAR.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste: o pátio, a fachada à direita)
    fog: { color: '#050505', near: 9, far: 32 },
    ambient: { color: 0x343a38, intensity: 0.85 },
    boxes: [...boxes, gradeBox, ...Object.values(caixaDe), ...kit.boxes],
    interactables,
    ambience: { size: 0.85, drips: [{ x: -6.5, y: 0, z: -19.5 }] },
    // (a auto-mira de longe: o arremesso da Troca alcança longe, e as casas são alvos grandes; o `raio` do motor, 3,2 m, é o do posicionar)
    autoAim: { raio: 6.5 },
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85)];
      r.push(...entrance.rects());
      // as coisas que pendem dos ganchos (a cabeça bate nelas; §243: só as baixas: a lanterna no gancho do lintel, a 3,8 m, não barra mais a porta,
      // que agora leva ao corredor da s3)
      for (const b of Object.values(caixaDe)) if (b.min.y > -50 && b.min.y < 2.0) r.push([b.min.x, b.min.z, b.max.x, b.max.z]);
      // a grade em baixo: o plano dela (fino: quem estava no vão sai para o lado em que estava)
      if (gk < 0.6) r.push([VAO.x0, VAO.z - 0.05, VAO.x1, VAO.z + 0.05]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) b('y', H - R, -1);
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      poca.update();
      gota.update(t);
      // a lingueta: cai (depressa, com um repique) quando a Casa trava a grade em cima; sobe devagar se a sala recomeça
      {
        const alvo = travada() && gk >= 1 ? 1 : 0;
        if (alvo !== linguetaK) {
          const k = alvo > linguetaK ? Math.min(1, linguetaK + dt / 0.14) : Math.max(0, linguetaK - dt / 0.8);
          setLingueta(k);
          if (k >= 1 && ctx.here()) {
            ctx.sfx('latchShut', 'grade', V(VAO.x1 + 0.42, VAO.h + 0.55, VAO.z));
          }
        }
      }
      // a grade: sobe devagar (~1,2 s) quando o peso grande chega ao contrapeso; cai depressa (~0,35 s) quando ele sai; e, aceito o julgamento,
      // sobe e fica (a volta)
      const gt = aberta() || travada() ? 1 : 0;
      if (gt !== gk) {
        const k0 = gk;
        setGrade(gt > gk ? Math.min(1, gk + dt / 1.2) : Math.max(0, gk - dt / 0.35));
        const d = Math.sign(gk - k0);
        if (d !== gDir) ctx.sfx('slab', d > 0 ? 'sobe' : 'desce', GPOS);
        if (gk <= 0 || gk >= 1) {
          ctx.sfx(gk <= 0 ? 'gateSill' : 'slab', gk <= 0 ? undefined : 'para', GPOS);
          gDir = 0;
        } else gDir = d;
      }
      // a frase do lintel: acende com a lanterna em H (~0,5 s), apaga quando ela sai
      const rt = lida() ? 1 : 0;
      if (rt !== readK) setRead(rt > readK ? Math.min(1, readK + dt / 0.5) : Math.max(0, readK - dt / 0.3));
      // a porta (aceita): sobe e fica
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.4);
        door.setOpen(doorK);
      }
      if (!ctx.here()) return;
      const p = ctx.player.pos;
      // TRANCADO FORA: o jogador no pátio (aquém do plano da grade), a grade em baixo, nenhuma pedra grande num gancho do pátio e nem a marca num
      // gancho do átrio com uma (que um toque no contrapeso traria): ninguém entra mais; a Casa recusa sozinha
      if (!solved && !locked && p.z > VAO.z && !aberta()) {
        const pesadaPatio = PATIO.some((id) => peso(id) >= SALA.grade.pesoMin);
        const m = ctx.troca.marca;
        const marcaAtrio = !!m && ATRIO.includes(m) && peso(m) >= SALA.grade.pesoMin;
        if (!pesadaPatio && !marcaAtrio) {
          locked = true;
          ctx.recusa({ entrada: true });
        }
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
    // (salvamento) a sala de trás volta como o jogador a deixou ao sair: a lanterna no lintel, a DOIS no gancho da porta, a UM no contrapeso, a
    // porta aberta e a grade travada em cima (a volta)
    skip() {
      for (const c of SALA.casas) em[c.id] = null;
      em.K = 'UM';
      em.Y2 = 'TRES';
      em.H = 'LANTERNA';
      em.Q = 'DOIS';
      aplica();
      setGrade(1);
      setRead(1);
      solved = true;
      doorK = 1;
      door.setOpen(1);
      setLingueta(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
