// CAPÍTULO 4 · SALA 3 · COLUNAS DEITADAS (docs/cap4/puzzles.md §3; docs/cap4/planta.md §4; PUZZLES.md Sala 64; `tools/verify_c4_colunasdeitadas.mjs`).
// SÓ LÍNGUA: a 1ª sala com CASAS DE PALAVRA (a Troca troca duas palavras talhadas). Publicada em 23/12. DESIGN.md §243.
// O LUGAR: a fileira oeste da colunata caiu. Os quatro fustes ficaram uns sobre os outros num MONTE junto da porta (Q sobre U, U sobre T, T sobre
// K), e o de baixo, K, atravessa o vão da porta à altura do peito. Cada PLINTO tem o nome da coluna talhado (um número, com CONFIRMADO; o de K é um
// remendo de pedra crua e o nome dele não tem a marca). A coluna S, da fileira leste, caiu para baixo do lance alto da ESCADARIA e a escora; a
// escadaria sobe pela parede leste e ACABA NA ROCHA. Nos espelhos dos 15 degraus, de baixo para cima, a ordem da porta:
// «PEGAR PEDRA TRÊS E PEDRA DOIS E PEDRA UM E PEDRA CINCO E ABRIR PORTA». Na parede sul, um BOATO antigo: «EU CONTAR CINCO PEDRA E QUATRO PORTA
// E ZERO SINO BOATO».
// O JULGAMENTO: «Tentar abrir» a porta: a Casa faz a ordem da escada inteira ou nada (a regra da Lacuna, cap. 2): ergue pelas correntes, na ordem
// da frase, cada pedra que o número nomeia (uma só; sem outra deitada em cima; nunca a que escora a escada) e abre a porta se o fuste dela ficou
// livre. Senão, a recusa: nada se mexe, o escuro, as palavras voltam ao lugar do começo (`ctx.recusa()`).
// A SOLUÇÃO (PUZZLES.md): do alto da escada, a pilha de cima para baixo é Q, U, T, K; com a face EM VEZ DE, trocar o CINCO do boato com o DOIS do
// plinto de K (K passa a se chamar CINCO); na escada, deixar os números em QUATRO, UM, TRÊS, CINCO (as palavras dos degraus e o QUATRO do boato);
// tentar abrir: a Casa ergue Q, U, T e K e a porta abre.
// O MOTOR: as palavras são casas `palavra` (a família da moldura, lexicon.json; as de frase com CONFIRMADO e as marcas são `nunca`); a troca é a da
// inscrição (`trocaPalavras`, inscription.ts); a escada e o boato são LOUSAS-PAINEL (§184): o direcional anda de palavra em palavra e o toque leva
// o dado até a casa (o posicionar de sempre; o toque da Troca acontece lá).
// O GRAYBOX: a arte fina é do `cenografo` (a cruz U sobre T escondida do chão e clara do alto; o plinto remendado; as quebras apontando para os
// plintos); as frases são as do enigmista, conferidas pelo `narrador` sem mudança (docs/cap4/textos.md §7).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, masonry, reliefMat, ST } from '../arch';
import { Batch } from '../peso';
import { trocaPalavras, type Inscription } from '../inscription';
import { stairs } from './shell';
import { c4Mats, caixaM, entulho, estalactite, malhaTeto, pilastra, solido, tetoRocha, uvCilindro } from './c4kit';
import { mergeInto } from '../rocha';
import { corLiquido, criaLuzFria } from '../luzfria';
import { gotejo, type Superficie } from '../agua';
import { LEX } from '../../story/lexicon';
import type { Box, Casa, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §3.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 22 + x e y = 66 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-64 no mundo); a entrada fica 1 m acima, no patamar.
const SALA = {
  "sala": "Colunas Deitadas",
  "planta": {"nivel": -64, "largura": 16, "comprimento": 22, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [22.0, 66.0], "nota": "x do mundo = 22 + x; y do mundo = 66 + z (planta_cap4.py: a sala 3 em x 14 a 30, y 44 a 66)", "entrada": {"parede": "S", "x": 5.0, "de": "a s2 (o corredor da x 27 do mundo); entra-se a -63, 1 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": -2.0, "para": "a s4 (x 20 do mundo); no corredor, a pergunta q20"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [3.0, -1.6, 7.0, 0.0], "y": 1.0},
  "escada": {"rect": [6.0, -13.5, 8.0, -3.5], "degraus": 15, "pe": [7.0, -3.5], "topo": {"rect": [5.0, -15.5, 8.0, -13.5], "y": 4.5}, "acaba": "na rocha: o lance de cima caiu e a rocha fechou o resto"},
  "pilha": {"rect": [-5.6, -21.7, 1.6, -13.0], "nota": "os quatro fustes da fileira oeste caídos uns sobre os outros, junto da porta; o de K atravessa o vão dela"},
  "colunas": [
    {"id": "U", "rotulo": "n1", "confirmado": true, "plinto": [-6.6, -4.0], "sobre": ["T"], "o_que_e": "a 1ª da fileira oeste (do sul): o fuste dela está deitado sobre o de T"},
    {"id": "Q", "rotulo": "n4", "confirmado": true, "plinto": [-6.6, -7.5], "sobre": ["U"], "o_que_e": "a 2ª: o fuste dela é o de cima da pilha, sobre o de U"},
    {"id": "K", "rotulo": "n2", "confirmado": false, "plinto": [-6.6, -11.0], "sobre": [], "na_porta": true, "o_que_e": "a 3ª: o plinto é de pedra crua, remendado, e o nome não tem a marca; o fuste é o de baixo da pilha e atravessa a porta"},
    {"id": "T", "rotulo": "n3", "confirmado": true, "plinto": [-6.6, -14.5], "sobre": ["K"], "o_que_e": "a 4ª: o fuste dela está deitado sobre o de K"},
    {"id": "S", "rotulo": "n2", "confirmado": true, "plinto": [4.0, -9.5], "sobre": [], "escora": "a escada", "o_que_e": "a da fileira leste: o fuste caiu para baixo do lance alto da escada e o segura"}
  ],
  "so_de_cima": [["U", "T"]],
  "frase": {"onde": "nos espelhos dos 15 degraus, de baixo (sul) para cima (norte)", "palavras": ["pegar", "pedra", "n3", "e", "pedra", "n2", "e", "pedra", "n1", "e", "pedra", "n5", "e", "abrir", "porta"]},
  "boato": {"onde": "na parede sul, a oeste da entrada, à altura do olho", "p": [-4.5, 1.7, -0.1], "palavras": ["eu", "contar", "n5", "pedra", "e", "n4", "porta", "e", "n0", "sino", "boato"]},
  "porta": {"x": -2.0, "unica": true, "nota": "a única PORTA da sala é a de saída; a entrada é um arco sem porta"},
  "custo": {"toque": 3, "andar": 6, "tentar": 5, "recusa": 6, "pensar": 15}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto; // o teto (a planta: o chão a -64, o teto a -57)
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], y: SALA.patamar.y }; // (o patamar vai até a parede leste: o bloco diz até x 7, onde a entrada fica)
const PST = { x0: 3.2, x1: 5.6, zLow: -2.9, zHigh: PAT.z0, n: 4 }; // a escadinha do patamar para o chão
const ESC = { x0: SALA.escada.rect[0], x1: SALA.escada.rect[2], zLow: SALA.escada.rect[3], zHigh: SALA.escada.rect[1], n: SALA.escada.degraus, y: SALA.escada.topo.y };
const DEG = (ESC.zLow - ESC.zHigh) / ESC.n; // a pisada (m)
const ESP = ESC.y / ESC.n; // o espelho (m)
const TOPO = SALA.escada.topo.rect; // o patamar do alto, onde ela acaba
const FAM = (w: string) => LEX[w]?.fam ?? '';
const COL = Object.fromEntries(SALA.colunas.map((c) => [c.id, c]));
const R_FUSTE = 0.38;
// os fustes deitados (graybox; o cenógrafo acerta o monte): as pontas (a 1ª é a QUEBRA, do lado do plinto), quanto a Casa os ergue, e a ordem da
// pilha (a de cima primeiro). T deita sobre K (no cruzamento junto da porta), U sobre T (perto do pé de T, no meio do monte), Q por cima de tudo
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const K_A = V(-5.2, 1.2, -21.25);
const K_B = V(1.4, 1.2, -21.25);
const T_A = V(-5.0, R_FUSTE, -15.5);
const T_X = V(-2.8, 1.2 + 2 * R_FUSTE, -21.25); // (T em cima de K)
const T_B = T_X.clone().add(T_X.clone().sub(T_A).normalize().multiplyScalar(0.55));
const U_X = T_A.clone().lerp(T_X, 0.3).add(V(0, 2 * R_FUSTE, 0)); // (U em cima de T: a cruz do meio do monte)
const U_A = V(-4.9, R_FUSTE, -13.3);
const U_B = U_X.clone().add(U_X.clone().sub(U_A).normalize().multiplyScalar(0.7));
// (cenógrafo, 20/12, §246) Q deita sobre U mais ao SUL (perto da quebra de U, a 2,5 m da cruz do meio): antes ele cruzava U a meio metro da cruz
// U sobre T, por cima dela, e tapava a cruz justamente de quem olha do alto da escada. A cruz Q sobre U continua na borda do monte (do chão)
const Q_A = V(-5.6, 1.61, -14.3);
const Q_B = V(0.2, 1.61, -17.4);
// (`us`: onde as duas correntes de cada fuste o seguram, ao longo dele; cenógrafo, §246: longe das cruzes, para nenhuma corrente cair em cima delas)
const FUSTES: { id: string; a: THREE.Vector3; b: THREE.Vector3; sobe: number; us: [number, number] }[] = [
  { id: 'Q', a: Q_A, b: Q_B, sobe: 4.0, us: [0.3, 0.9] },
  { id: 'U', a: U_A, b: U_B, sobe: 4.0, us: [0.22, 0.6] },
  { id: 'T', a: T_A, b: T_B, sobe: 3.6, us: [0.55, 0.88] },
  { id: 'K', a: K_A, b: K_B, sobe: 2.4, us: [0.14, 0.7] },
];
const SOBE_S = 1.1; // cada fuste sobe em ~1,1 s, um depois do outro
// a solução (o `skip()`, a sala resolvida de quem volta): os números da escada, o nome de K e o que sobra no boato
const RESOLVIDA: Record<string, string> = { f2: 'n4', f5: 'n1', f8: 'n3', f11: 'n5', rK: 'n5', b2: 'n2', b5: 'n2', b8: 'n0' };

export function buildC4ColunasDeitadas(ctx: Ctx): Room {
  const M = c4Mats();
  // (cenógrafo, §246) a pedra dos FUSTES: um tom acima da cantaria (a coluna era a pedra fina do templo), em tambores, sem juntas verticais; contra
  // o entulho escuro em volta, quem está sobre quem se lê pelo contorno. Não é o claro das coisas das casas (`stone`)
  const fusteMat = reliefMat(masonry({ rows: [64, 64], blocks: [128, 128], vjoint: false, seed: 4480, theme: 'troca', tint: 1.2, cracks: 0.45 }), 2.5); // (§247: tambores de 1,2 m, os mesmos dos anéis do fuste)
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (§248: a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, `tetoRocha`, no fim da arte)
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1); // o oeste
  solido(B, M.rock, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, PAT.y, Z1 + 0.45, { rect: false }); // (o pé da parede sul, abaixo da entrada)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.porta.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)

  // O PATAMAR da entrada e a escadinha até o chão
  solido(B, M.dressed, boxes, [], PAT.x0, 0, PAT.z0, X1, PAT.y, Z1);
  rects.push([PAT.x0 - 0.08, PAT.z0, PAT.x0, Z1, PAT.y], [PAT.x0, PAT.z0 - 0.08, PST.x0, PAT.z0, PAT.y], [PST.x1, PAT.z0 - 0.08, X1, PAT.z0, PAT.y]);
  boxes.push(...stairs(kit, { x0: PST.x0, x1: PST.x1, zLow: PST.zLow, zHigh: PST.zHigh, yHigh: PAT.y, n: PST.n }));
  const pPst = (PST.zHigh - PST.zLow) / PST.n;
  for (let k = 0; k < PST.n; k++) {
    const za = PST.zLow + k * pPst;
    const top = ((k + 1) * PAT.y) / PST.n;
    rects.push([PST.x0 - 0.08, za, PST.x0, za + pPst, top], [PST.x1, za, PST.x1 + 0.08, za + pPst, top]);
  }

  // ══ A ESCADARIA (parede leste): 15 degraus até o patamar do alto, onde ela acaba na rocha. A frase nos espelhos, de baixo para cima ══
  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: ESC.zHigh, yHigh: ESC.y, n: ESC.n }));
  for (let k = 0; k < ESC.n; k++) {
    const zA = ESC.zLow - k * DEG;
    rects.push([ESC.x0 - 0.08, zA - DEG, ESC.x0, zA, (k + 1) * ESP]); // (o lado oeste: quem está no chão não entra pela lateral)
  }
  // o patamar do alto (cheio até o chão) e a ROCHA que fechou o resto
  solido(B, M.dressed, boxes, rects, TOPO[0], 0, TOPO[1], TOPO[2], ESC.y, TOPO[3]);
  solido(B, M.rock, boxes, rects, TOPO[0] - 0.4, 0, TOPO[1] - 1.5, X1, H, TOPO[1]);
  B.stone(1.6, 1.2, 0.8, M.rock, 6.4, ESC.y + 0.6, TOPO[1] + 0.3); // (o que caiu do lance de cima: a rocha no fim do patamar)
  boxes.push({ min: V(5.6, ESC.y, TOPO[1]), max: V(7.2, ESC.y + 1.2, TOPO[1] + 0.7) });
  rects.push([5.6, TOPO[1], 7.2, TOPO[1] + 0.7]);
  // (o parapeito baixo do patamar do alto, do lado do vão: quem olha o monte daqui não cai)
  // (baixo, um meio-fio de 45 cm: de pé junto dele, o olho passa por cima e desce até o monte)
  B.stone(0.12, 0.45, TOPO[3] - TOPO[1], M.dressed, TOPO[0] + 0.06, ESC.y + 0.225, (TOPO[1] + TOPO[3]) / 2);
  boxes.push({ min: V(TOPO[0], ESC.y, TOPO[1]), max: V(TOPO[0] + 0.12, ESC.y + 0.45, TOPO[3]) });
  // (só para quem está lá em cima: o parapeito do lado do monte e a borda sul do patamar, fora da escada; quem está no chão passa por baixo)
  rects.push([TOPO[0], TOPO[1], TOPO[0] + 0.12, TOPO[3], undefined, ESC.y], [TOPO[0], TOPO[3] - 0.04, ESC.x0, TOPO[3] + 0.04, undefined, ESC.y]);
  const escada = kit.inscribe({ words: SALA.frase.palavras, x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.17, age: 0.3, seed: 4400 });
  const posEsc: THREE.Vector3[] = [];
  escada.panels.forEach((p, k) => {
    const zA = ESC.zLow - k * DEG;
    p.mesh.position.set((ESC.x0 + ESC.x1) / 2, k * ESP + 0.115, zA + 0.058); // (rente ao focinho do degrau de cima, que avança 5 cm: de cima, ele não tapa a palavra)
    p.mesh.rotation.y = 0;
    posEsc.push(p.mesh.position.clone());
  });
  escada.center.copy(posEsc[7]); // (a leitura: o meio da escada, no espelho do 8º degrau)
  escada.normal.set(0, 0, 1);

  // ══ O BOATO (parede sul, a oeste da entrada): talhado num pano de parede mais à frente, gasto ══
  const BO = SALA.boato.p;
  const BOZ = -0.2; // (a face do pano: 20 cm à frente da parede; o posicionar não vale encostado na entrada)
  // (cenógrafo, §246) o pano é uma LAJE ALTA que caiu de pé contra a parede (do chão a 2,35 m; a quina de cima lascada em degrau): a face lisa dela
  // foi onde alguém, sem ferramenta de pedreiro, riscou o boato com outra pedra. TALHADO RASO (`raso`: sulco fino, sem cal, a ponta pulando), um
  // pouco torto, palavra por palavra: nem a escrita da Casa (cal, sulco fundo, reta) nem o giz dela (branco frio, sem sulco)
  B.stone(6.8, 2.12, -BOZ, M.dressed, BO[0], 1.06, BOZ / 2);
  B.stone(4.6, 0.23, -BOZ, M.dressed, BO[0] - 1.1, 2.235, BOZ / 2);
  B.stone(1.5, 0.12, -BOZ * 0.7, M.dressed, BO[0] + 1.6, 2.18, BOZ * 0.35);
  boxes.push({ min: V(BO[0] - 3.4, 0, BOZ), max: V(BO[0] + 3.4, BO[1] + 0.5, 0) }, { min: V(BO[0] - 3.4, BO[1] + 0.5, BOZ), max: V(BO[0] + 1.2, 2.35, 0) });
  rects.push([BO[0] - 3.4, BOZ, BO[0] + 3.4, 0]);
  kit.contact(BO[0], BOZ - 0.1, 7.0, 0.35);
  entulho(B, M.dressed, 4437, BO[0] - 3.1, BOZ - 0.45, BO[0] - 2.0, BOZ - 0.12, 4);
  const boato = kit.inscribe({ words: SALA.boato.palavras, x: BO[0], y: BO[1], z: BOZ - 0.012, nx: 0, nz: -1, size: 0.26, age: 0.6, seed: 4430, raso: true });
  {
    // (a mão: cada palavra um tico fora da linha e da reta; o painel e a casa leem a posição depois disto)
    let s = 4433;
    const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    boato.panels.forEach((p, k) => {
      p.mesh.position.y += (r() - 0.5) * 0.05 - k * 0.004;
      p.mesh.rotation.z = (r() - 0.5) * 0.07;
    });
  }

  // ══ OS PLINTOS: a fileira oeste (U, Q, K, T) e o de S, com o nome de cada coluna (o de K, de pedra crua, remendado, sem a marca) ══
  const nomes: Record<string, Inscription> = {};
  let kNome = 0;
  for (const c of SALA.colunas) {
    const [px, pz] = c.plinto;
    const leste = px < 0; // (a fileira oeste olha para o leste; S, para o oeste)
    const nx = leste ? 1 : -1;
    // (cenógrafo, §246) os plintos do templo: pedra lavrada, com a moldura de cima (o ábaco) e a de baixo (o soco), e o nome no meio da face.
    // O de K é um REMENDO de quem veio depois: pedra crua em três fiadas tortas, sem moldura nenhuma, e onde os outros têm a marca há só a pedra
    // bruta saindo da face (a falta se vê ao comparar, de longe: o mesmo desenho, menos a moldura e a marca)
    if (c.confirmado) {
      solido(B, M.dressed, boxes, rects, px - 0.5, 0, pz - 0.5, px + 0.5, 0.8, pz + 0.5);
      B.stone(1.12, 0.09, 1.12, M.dressed, px, 0.755, pz); // (o ábaco)
      B.stone(1.1, 0.12, 1.1, M.dressed, px, 0.06, pz); // (o soco)
      boxes.push({ min: V(px - 0.56, 0, pz - 0.56), max: V(px + 0.56, 0.8, pz + 0.56) });
      rects.push([px - 0.56, pz - 0.56, px + 0.56, pz + 0.56, 0.8]);
    } else {
      solido(B, M.rock, boxes, rects, px - 0.5, 0, pz - 0.5, px + 0.5, 0.8, pz + 0.5);
      // as fiadas tortas do remendo, cada pedra saindo um pouco; a face fica rente onde está o nome (o dado chega nele como nos outros) e, do
      // lado da marca que falta, sai a pedra mais bruta (a rocha com o veio)
      const lado = (dz: number, w: number, y: number, h: number, sai: number, mat: THREE.Material) => B.stone(0.04 + sai, h, w, mat, px + (0.5 + sai / 2 - 0.02) * nx, y, pz + dz);
      lado(0.22, 0.46, 0.11, 0.2, 0.02, M.rock);
      lado(-0.24, 0.42, 0.12, 0.22, 0.04, M.rock);
      lado(-0.27, 0.36, 0.42, 0.3, 0.06, M.rockVein); // (onde os outros têm a marca: o bruto)
      lado(0.2, 0.5, 0.71, 0.16, 0.015, M.rock);
      lado(-0.22, 0.44, 0.69, 0.2, 0.03, M.rock);
      boxes.push({ min: V(Math.min(px + 0.5 * nx, px + 0.56 * nx), 0, pz - 0.5), max: V(Math.max(px + 0.5 * nx, px + 0.56 * nx), 0.8, pz - 0.04) });
      rects.push([Math.min(px + 0.5 * nx, px + 0.56 * nx), pz - 0.5, Math.max(px + 0.5 * nx, px + 0.56 * nx), pz - 0.04, 0.8]);
    }
    // o toco do fuste que ficou (quebrado em degrau)
    solido(B, M.dressed, boxes, rects, px - 0.36, 0.8, pz - 0.36, px + 0.36, 1.35, pz + 0.36);
    B.stone(0.36, 0.3, 0.72, M.dressed, px - 0.18 * nx, 1.5, pz);
    boxes.push({ min: V(Math.min(px, px - 0.36 * nx), 1.35, pz - 0.36), max: V(Math.max(px, px - 0.36 * nx), 1.65, pz + 0.36) });
    const words = c.confirmado ? [c.rotulo, 'conf'] : [c.rotulo];
    // (o nome de K fica onde os outros têm o NÚMERO, não no meio: a falta da marca se lê no lugar dela; `zK` é o deslocamento do 1º glifo de
    // uma face confirmada, (vão + marca) / 2, medido no rótulo da coluna anterior)
    const zK = c.confirmado ? 0 : nx * kNome;
    nomes[c.id] = kit.inscribe({ words, x: px + 0.5 * nx + 0.012 * nx, y: 0.42, z: pz + zK, nx, nz: 0, size: 0.2, age: c.confirmado ? 0.2 : 0.35, seed: 4450 + c.plinto[1] * 3 });
    if (c.confirmado && !kNome) {
      const p = nomes[c.id].panels;
      kNome = (p[1].mesh.position.clone().sub(p[0].mesh.position).length()) / 2;
    }
  }
  // A coluna S caída embaixo do lance alto da escada, escorando-o (graybox: o fuste deitado contra a face oeste da escada)
  {
    const a = V(4.5, R_FUSTE, -10.0);
    const b = V(5.62, 2.3, -13.3);
    const m = fuste(fusteMat, a, b);
    kit.group.add(m);
    segBoxes(a, b, boxes, rects);
  }

  // ══ O MONTE: os quatro fustes da fileira oeste, uns sobre os outros; as correntes da colunata penduradas em cima de cada um ══
  const fg: Record<string, { g: THREE.Group; boxes: Box[]; rects: Rect[]; base: number[]; correntes: THREE.Mesh[]; topos: THREE.Vector3[]; k: number }> = {};
  const corrM = corrente();
  for (const f of FUSTES) {
    const g = new THREE.Group();
    g.add(fuste(fusteMat, f.a, f.b, true));
    kit.group.add(g);
    const bx: Box[] = [];
    const rc: Rect[] = [];
    segBoxes(f.a, f.b, bx, rc);
    const correntes: THREE.Mesh[] = [];
    const topos: THREE.Vector3[] = [];
    for (const u of f.us) {
      const p = f.a.clone().lerp(f.b, u).add(V(0, R_FUSTE, 0));
      topos.push(p);
      // (§247) a corrente em ELOS de pixel (a textura recortada, um elo de frente e um de lado a cada 0,22 m), no comprimento de quando o fuste
      // está no alto: ela não estica, CORRE (sobe com o fuste; o que passa do teto some atrás dele)
      const Lc = H + f.sobe - p.y;
      const cg = new THREE.BoxGeometry(0.075, Lc, 0.075);
      const cuv = cg.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < cuv.count; i++) cuv.setY(i, (cuv.getY(i) * Lc) / 0.22);
      const m = new THREE.Mesh(cg, corrM);
      m.userData.comp = Lc;
      m.userData.noCollide = true;
      m.userData.noPlan = true;
      kit.group.add(m);
      correntes.push(m);
    }
    fg[f.id] = { g, boxes: bx, rects: rc, base: bx.map((b) => b.min.y), correntes, topos, k: 0 };
  }
  const poeFuste = (id: string, k: number) => {
    const s = fg[id];
    const f = FUSTES.find((x) => x.id === id)!;
    s.k = k;
    const dy = f.sobe * k;
    s.g.position.y = dy;
    s.boxes.forEach((b, i) => {
      const h = b.max.y - b.min.y;
      b.min.y = s.base[i] + dy;
      b.max.y = b.min.y + h;
    });
    s.correntes.forEach((m, i) => {
      const y0 = s.topos[i].y + dy;
      m.position.set(s.topos[i].x, y0 + (m.userData.comp as number) / 2, s.topos[i].z);
    });
  };
  for (const f of FUSTES) poeFuste(f.id, 0);
  // o entulho que segura as pontas (debaixo de K, nas duas pontas; debaixo de Q, na ponta leste) e o que esconde do chão a cruz do meio (U sobre T)
  for (const [x, z, w, d, h] of [
    [-4.9, -21.25, 0.7, 0.7, 0.82],
    [1.0, -21.25, 0.7, 0.7, 0.82],
    [0.05, -17.3, 0.8, 0.8, 1.23],
  ] as const) {
    B.stone(w, h, d, M.dressed, x, h / 2, z);
    boxes.push({ min: V(x - w / 2, 0, z - d / 2), max: V(x + w / 2, h, z + d / 2) });
    rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]);
  }
  {
    // o anel de entulho em volta da cruz U sobre T: alto do lado do chão (oeste, sul, norte), um palmo mais baixo do lado da escada (leste)
    const cx0 = U_X.x;
    const cz0 = U_X.z;
    const anel: [number, number, number, number, number][] = [
      [cx0 - 1.35, cz0 - 1.1, cx0 - 1.0, cz0 + 1.1, 1.75],
      [cx0 - 1.0, cz0 + 1.0, cx0 + 0.9, cz0 + 1.35, 1.75],
      [cx0 - 1.0, cz0 - 1.35, cx0 + 0.9, cz0 - 1.0, 1.75],
      // (cenógrafo, §246: o leste subiu de 1,3 para 1,7 e fecha as quinas, que tinham frestas de 10 cm: do chão do leste via-se T dentro do anel;
      // do alto da escada, o olho passa por cima dele com folga)
      [cx0 + 0.9, cz0 - 1.0, cx0 + 1.3, cz0 + 1.0, 1.7],
    ];
    // (cenógrafo, §246) o anel não é muro: é o ENTABLAMENTO que caiu junto com as colunas, em blocos de cantaria partidos, empilhados como caíram
    // em volta da cruz do meio. Cada trecho, uma fileira de blocos desencontrados (alturas e recuos diferentes, uns tortos), o topo em DEGRAUS que
    // nunca desce abaixo da altura do anel (do chão a cruz continua escondida) e nunca passa dela mais que um palmo (do alto ela continua clara).
    // A colisão continua a do anel (as caixas e os obstáculos de antes)
    let sa = 4462;
    const ra = () => ((sa = (sa * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (const [x0, z0, x1, z1, h] of anel) {
      const emX = x1 - x0 > z1 - z0;
      const L = emX ? x1 - x0 : z1 - z0;
      const prof = emX ? z1 - z0 : x1 - x0;
      let a = 0;
      while (a < L - 0.05) {
        const w = Math.min(L - a, 0.42 + ra() * 0.4);
        const c = a + w / 2;
        const hb = h * (0.5 + ra() * 0.12);
        const ht = h > 1.72 ? h - hb + (ra() - 0.1) * 0.12 : h - hb - ra() * 0.08; // (o leste nunca passa da altura dele: é por cima dele que o alto vê)
        const pos = (along: number, y: number) => (emX ? [x0 + along, y, (z0 + z1) / 2] : [(x0 + x1) / 2, y, z0 + along]) as [number, number, number];
        const blk = (ww: number, hh: number, dd: number, p: [number, number, number], ry: number, rz: number) => {
          const m = new THREE.Mesh(caixaM(emX ? ww : dd, hh, emX ? dd : ww, p[0] * 7 + p[2] * 3 + p[1]), M.dressed);
          m.position.set(...p);
          m.rotation.set(0, ry, rz);
          B.add(m);
        };
        blk(w - 0.03, hb, prof, pos(c, hb / 2), (ra() - 0.5) * 0.08, 0);
        blk(w - 0.02, Math.max(0.12, ht), prof * (0.85 + ra() * 0.12), pos(c, hb + Math.max(0.12, ht) / 2 - 0.01), (ra() - 0.5) * 0.06, (ra() - 0.5) * 0.04);
        // (uma lasca por cima, de um lado: o topo em degrau)
        if (h > 1.72 && ra() < 0.55) blk(w * 0.42, 0.09 + ra() * 0.1, prof * 0.7, pos(c + (ra() < 0.5 ? -1 : 1) * w * 0.25, hb + ht + 0.05), (ra() - 0.5) * 0.3, 0);
        a += w;
      }
      boxes.push({ min: V(x0, 0, z0), max: V(x1, h > 1.72 ? h + 0.28 : h, z1) }); // (com as lascas de cima)
      rects.push([x0, z0, x1, z1, h]);
    }
    entulho(B, M.dressed, 4461, cx0 - 1.3, cz0 - 1.3, cx0 + 1.3, cz0 + 1.3, 10, 0);
  }

  // ══ A ARTE MÍNIMA (graybox): pilastras nas paredes, o desgaste do caminho, a luz fria do capítulo e uma quente na porta ══
  for (const z of [-5.5, -12.5, -19]) {
    pilastra(B, M, X0, z, 1, 0, H - 1.5, { quebra: z === -12.5 ? 3.2 : undefined, boxes });
    rects.push([X0, z - 0.45, X0 + 0.32, z + 0.45]);
  }
  for (const z of [-17.5, -20.5]) {
    pilastra(B, M, X1, z, -1, 0, H - 1.5, { boxes });
    rects.push([X1 - 0.32, z - 0.45, X1, z + 0.45]);
  }
  kit.wear([[PST.x0 + 1, -3.4], [3, -8], [0, -14], [-1, -20.4]], 1.1);

  // ══ A ARTE (cenógrafo, 20/12; DESIGN.md §246) ═══════════════════════════════════════════════════════════════════════════════════════════
  // O LUGAR: a nave lateral de um templo em que a fileira oeste caiu de uma vez, e o teto rachou junto (ninguém varreu: o entablamento partido
  // ainda está em volta da cruz do meio, as correntes com que alguém tentou erguer os fustes ainda pendem do teto). Pela racha do teto, em cima do
  // monte, a água entra: pinga numa poça ao pé dele, e o líquen cresce ali e na racha. É o FOCO da sala e a ÚNICA luz fria (DIRECAO §4.2b): o
  // monte se lê de cima, do alto da escada, contra ela. A escada acaba na rocha (os degraus do lance de cima ficaram presos nela; dois caíram
  // ao pé). O boato está numa laje caída de pé contra a parede sul. Nada claro (o claro é das casas), nada redondo solto, nada pendurado além das
  // correntes (que são da Casa). O líquen fica a 1,5 m ou mais de toda palavra (todas são casas).
  // (§248) a LUZ FRIA: o líquido que brilha e o cristal (luzfria.ts), no lugar do líquen (cada coisa posta à mão, a 1,5 m ou mais das palavras)
  const lf = criaLuzFria({ seed: 4471, longe: [] });
  const RXZ = [U_X.x + 0.45, U_X.z - 0.5] as const; // (a racha do teto)
  const rochas: THREE.BufferGeometry[] = [];
  const gotas: { x: number; z: number; yTop: number; yBot: number; period: number; phase: number }[] = [];
  {
    // A RACHA DO TETO bem em cima da cruz do meio: a água pinga DENTRO do anel de entulho (no fuste de T, junto de onde U deita sobre ele), junta
    // no chão do anel e o líquen cresce lá dentro (o chão, o pé dos blocos, os lados de T). Do chão ninguém vê o fundo do anel (só o brilho
    // por cima dele); do alto da escada, o olho cai justamente ali: a cruz é o lugar mais claro do monte, e por causa da água, não de um enfeite
    const RX = RXZ[0];
    const RZ = RXZ[1];
    rochas.push(estalactite(RX + 0.5, RZ - 0.3, H, 1.1, 4472, 0.5), estalactite(RX - 0.9, RZ + 0.6, H, 0.7, 4473, 0.4), estalactite(-0.2, -19.8, H, 1.0, 4474, 0.5), estalactite(2.6, -5.0, H, 0.9, 4475, 0.45));
    const nDn = V(0, -1, 0);
    // (§247) a racha do teto: umas colônias em volta dela, mais juntas no lado de onde a água vem; o chão do anel: colônias na poça e a faixa no
    // pé de dentro dos blocos (antes, 76 manchas soltas espalhadas por igual)
    // (§248) a RACHA do teto é a boca de onde o líquido vem: o CACHO GRANDE pendurado nela (a ponta dele é de onde a gota cai) e dois menores em
    // volta; no chão do anel, a POÇA do líquido que juntou (é o brilho que se vê por cima do anel) e a crosta no pé de dentro dos blocos
    lf.cacho(V(RX, H, RZ), nDn, 0.9, { quantos: 6, abre: 0.55 });
    lf.cacho(V(RX - 0.5, H, RZ - 0.55), nDn, 0.45, { quantos: 3 });
    lf.cacho(V(RX + 0.55, H, RZ + 0.55), nDn, 0.35, { quantos: 3 });
    const cx0 = U_X.x;
    const cz0 = U_X.z;
    lf.poca(cx0 + 0.05, 0.006, cz0 + 0.05, 0.72);
    lf.crosta(V(cx0 - 0.98, 0, cz0 - 0.85), V(cx0 - 0.98, 0, cz0 + 0.85), V(1, 0, 0.0001), { tam: 0.14, passo: 0.25, falhas: 0.25 });
    lf.crosta(V(cx0 - 0.85, 0, cz0 - 0.98), V(cx0 + 0.8, 0, cz0 - 0.98), V(0.0001, 0, 1), { tam: 0.14, passo: 0.25, falhas: 0.25 });
    kit.damp(cx0, 0.03, cz0, 0, 0, 0.1);
    gotas.push({ x: RX, z: RZ, yTop: H - 0.9, yBot: 1.4, period: 3.7, phase: 0.4 });
    // a única luz fria: na linha da gota, em cima da cruz
    kit.light(RX - 0.15, 4.4, RZ + 0.25, 0x58ba8a, 22);
  }
  // as argolas do teto, onde as correntes se prendem (ferro)
  for (const f of FUSTES) for (const u of f.us) {
    const p = f.a.clone().lerp(f.b, u);
    B.stone(0.2, 0.08, 0.2, M.iron, p.x, H - 0.04, p.z);
  }
  {
    // O FIM DA ESCADA: os dois degraus do lance de cima presos na rocha (no alto, saindo dela, cortados), e dois que caíram ao pé da rocha
    for (let k = 0; k < 2; k++) {
      const y = ESC.y + 1.25 + k * ESP * 1.0;
      const d = 0.3 - k * 0.12;
      B.stone(ESC.x1 - ESC.x0 - 0.35 - k * 0.5, ESP, d, M.dressed, ESC.x1 - (ESC.x1 - ESC.x0 - 0.35 - k * 0.5) / 2, y, TOPO[1] + d / 2 - 0.05);
    }
    boxes.push({ min: V(ESC.x0 + 0.35, ESC.y + 1.1, TOPO[1]), max: V(ESC.x1, ESC.y + 1.25 + 2 * ESP, TOPO[1] + 0.25) });
    rects.push([ESC.x0 + 0.35, TOPO[1], ESC.x1, TOPO[1] + 0.25, undefined, ESC.y]);
    for (const [x, z, ry, rz] of [[5.6, -17.75, 0.35, 0.12], [6.9, -18.35, -0.5, -0.2]] as const) {
      const m = new THREE.Mesh(caixaM(1.5, ESP, DEG + 0.05, x), M.dressed);
      m.position.set(x, ESP / 2 + 0.03, z);
      m.rotation.set(0, ry, rz);
      B.add(m);
      kit.contact(x, z, 1.7, 0.8);
    }
    boxes.push({ min: V(4.8, 0, -19.1), max: V(7.7, 0.5, -17.2) });
    rects.push([4.8, -19.1, 7.7, -17.2, 0.5]);
    entulho(B, M.dressed, 4476, 4.9, -18.9, 7.6, -17.2, 7);
    // um escorrido na rocha que fechou o lance (a água acha a racha), embaixo, longe das palavras da escada
    lf.cacho(V(5.0, 3.6, TOPO[1] - 1.5), V(0, 0, -1), 0.4, { deitado: 0.3, quantos: 4 });
    lf.fio(V(5.0, 3.45, TOPO[1] - 1.5), V(5.2, 0.06, TOPO[1] - 1.5), V(0, 0, -1), { w: 0.13, poca: 0.2, chao: 0.004 });
  }
  // o CAPITEL de Q, caído ao pé do plinto dela (fora do caminho), e o entulho dos cantos
  {
    const m = new THREE.Mesh(caixaM(0.95, 0.42, 0.95, 2), M.dressed);
    m.position.set(-7.25, 0.2, -2.15);
    m.rotation.set(0.12, 0.5, 0.05);
    B.add(m);
    const e = new THREE.Mesh(caixaM(0.7, 0.24, 0.7, 3), M.dressed);
    e.position.set(-7.25, 0.52, -2.15);
    e.rotation.set(0.12, 0.5, 0.05);
    B.add(e);
    boxes.push({ min: V(-7.95, 0, -2.85), max: V(-6.55, 0.7, -1.45) });
    rects.push([-7.95, -2.85, -6.55, -1.45, 0.7]);
    kit.contact(-7.25, -2.15, 1.4);
    entulho(B, M.dressed, 4477, -7.8, -3.4, -6.6, -2.9, 4);
    entulho(B, M.dressed, 4478, 1.9, -21.8, 3.6, -20.9, 5);
    entulho(B, M.dressed, 4479, -7.8, -21.7, -6.4, -20.6, 6);
    for (const [x0, z0, x1, z1] of [[-7.8, -3.4, -6.6, -2.9], [1.9, -21.8, 3.6, -20.9], [-7.8, -21.7, -6.4, -20.6]]) boxes.push({ min: V(x0 - 0.2, 0, z0 - 0.2), max: V(x1 + 0.2, 0.26, z1 + 0.2) });
    kit.contact(2.7, -21.35, 1.8, 0.8);
  }
  kit.light(-2.0, 3.3, -19.6, 0xffb060, 9); // (a porta: o fogo da lâmpada dela; §247: mais alto e à frente, para não estourar em branco o fuste de K, que passa a 1,7 m dela)

  kit.add(mergeInto(rochas, M.rockVein));
  B.flush(kit);
  kit.bake();
  // (§248) os cachos miúdos nas pontas de rocha do teto longe da racha
  lf.cacho(V(-0.2, H - 0.88, -19.8), V(0, -1, 0), 0.22, { quantos: 3 });
  lf.cacho(V(2.6, H - 0.83, -5.0), V(0, -1, 0), 0.2, { quantos: 3 });
  for (const m of lf.malhas()) kit.group.add(m);
  const semAnel = { anel() {}, update() {}, dispose() {}, mesh: null } as unknown as Superficie;
  const gotejos = gotejo(kit, semAnel, gotas, undefined, corLiquido.gota);
  // (§248) O TETO DE ROCHA: sobe até ~1,1 m; preso no alto da rocha que fechou a escada, nas argolas das correntes, nas pontas de rocha e na racha
  {
    const fixos: [number, number, number][] = [[-0.2, -19.8, 1.0], [2.6, -5.0, 1.0], [RXZ[0], RXZ[1], 1.3]];
    for (const f of FUSTES) for (const u of f.us) {
      const p = f.a.clone().lerp(f.b, u);
      fixos.push([p.x, p.z, 0.9]);
    }
    kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 4481, sobe: 1.1, cheios: [[TOPO[0] - 0.4, TOPO[1] - 1.5, X1, TOPO[1]]], fixos }), M.rockTeto));
  }

  // ══ AS CASAS DE PALAVRA (docs/cap4/puzzles.md §3.2 e §M.2): as 15 da escada, as 10 do boato (a marca BOATO quica), o nome de K; os nomes
  // confirmados e as marcas têm forma de casa e quicam (`nunca`) ══
  interface Lugar {
    ins: Inscription;
    i: number;
  }
  const lugar: Record<string, Lugar> = {};
  const hitDe: Record<string, THREE.Object3D> = {};
  const casas: Casa[] = [];
  const casaDe = (id: string, ins: Inscription, i: number, nunca: boolean, n: THREE.Vector3) => {
    lugar[id] = { ins, i };
    const pn = ins.panels[i];
    const ponto = pn.mesh.position.clone().addScaledVector(n, 0.06);
    casas.push({
      id,
      especie: 'palavra',
      familia: FAM(pn.id ?? ''),
      palavra: { insc: ins, i },
      ponto,
      raio: 0.2,
      nunca: nunca || undefined,
      conteudo: () => pn.id,
      corpo: () => [pn.mesh, ...(hitDe[id] ? [hitDe[id]] : [])],
    });
  };
  escada.panels.forEach((_, k) => casaDe(`f${k}`, escada, k, false, V(0, 0, 1)));
  boato.panels.forEach((p, k) => casaDe(`b${k}`, boato, k, FAM(p.id ?? '') === 'marca', V(0, 0, -1)));
  for (const c of SALA.colunas) {
    const n = V(c.plinto[0] < 0 ? 1 : -1, 0, 0);
    nomes[c.id].panels.forEach((_, k) => casaDe(`r${c.id}${k ? 'm' : ''}`, nomes[c.id], k, c.confirmado, n));
  }
  // (a chave da casa do nome de K é `rK`, a do bloco; as dos confirmados, `rU`, `rUm`... só quicam)
  const START: Record<string, string> = Object.fromEntries(casas.map((c) => [c.id, c.conteudo()!]));

  // ══ AS LOUSAS-PAINEL (§184): a escada em três trechos de cinco degraus (vistos de cima e da frente: os espelhos de pé) e o boato ══
  const hitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const fazPainel = (ids: string[], normal: THREE.Vector3, hit: THREE.Mesh, largura: number, naTela = false) => {
    const pts = ids.map((id) => lugar[id].ins.panels[lugar[id].i].mesh.position);
    const ctr = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / pts.length);
    // a meia altura a enquadrar: o espalhamento das palavras no "para cima" de quem olha (o meio fica no meio delas, com folga: a palavra de
    // baixo, mais perto da câmera, sai maior e mais para a borda)
    const up = V(0, 1, 0).sub(normal.clone().multiplyScalar(normal.y)).normalize();
    const us = pts.map((p) => p.clone().sub(ctr).dot(up));
    ctr.addScaledVector(up, (Math.min(...us) + Math.max(...us)) / 2);
    const span = Math.max(0.4, (Math.max(...us) - Math.min(...us)) / 2) + 0.32;
    const alvos: PainelAlvo[] = ids.map((id) => {
      const pn = lugar[id].ins.panels[lugar[id].i];
      return { p: pn.mesh.position.clone(), n: lugar[id].ins.normal.clone(), obj: pn.mesh };
    });
    const painel: Painel = {
      center: (out) => out.copy(ctr),
      normal: normal.clone(),
      span,
      largura,
      pick: 0.4,
      naTela: naTela || undefined, // (a escada: as palavras não estão num plano; vale a mais perto do toque na tela)
      alvos: () => alvos,
      ativo: () => ctx.here() && !solved,
      rotulo: T('Tocar a frase', 'Touch the sentence', 'Tocar la frase'),
      dica: { pc: T('Clique numa palavra', 'Click a word', 'Haz clic en una palabra'), toque: T('Toque numa palavra', 'Tap a word', 'Toca una palabra') },
    };
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = painel;
    kit.group.add(hit);
    kit.surfaces.push(hit);
    for (const id of ids) hitDe[id] = hit;
  };
  {
    const n = V(0, Math.sin(0.84), Math.cos(0.84)); // (de cima e da frente: ~48°; os espelhos de pé ainda se leem, e as cinco palavras ficam quase à mesma distância)
    for (let g = 0; g < 3; g++) {
      const k0 = g * 5;
      const k1 = k0 + 4;
      // o plano do toque: rente aos focinhos dos degraus do trecho, 30 cm à frente deles (a mira acha o painel antes da pedra)
      const a = V(0, k0 * ESP, ESC.zLow - k0 * DEG + 0.06);
      const b = V(0, (k1 + 1) * ESP, ESC.zLow - (k1 + 1) * DEG + 0.06);
      const d = b.clone().sub(a);
      const L = d.length();
      const hit = new THREE.Mesh(new THREE.PlaneGeometry(ESC.x1 - ESC.x0, L + 0.2), hitMat);
      const nrm = V(0, -d.z, d.y).normalize();
      hit.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(nrm, 0.3).setX((ESC.x0 + ESC.x1) / 2);
      hit.rotation.x = Math.atan2(d.z, d.y);
      fazPainel(Array.from({ length: 5 }, (_, i) => `f${k0 + i}`), n, hit, 0.75, true);
    }
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.8), hitMat);
    hit.position.set(BO[0], BO[1], BOZ - 0.05);
    hit.rotation.y = Math.PI;
    const w = boato.panels.map((p) => Math.abs(p.mesh.position.x - BO[0]));
    fazPainel(boato.panels.map((_, k) => `b${k}`), V(0, 0, -1), hit, Math.max(...w) + 0.35);
  }

  // ══ O ESTADO ══
  let solved = false;
  let tSim = -1; // (o «sim»: quando a Casa começou a erguer; os fustes sobem um depois do outro e a porta abre)
  let doorK = 0;
  const palavra = (id: string) => lugar[id].ins.panels[lugar[id].i].id!;
  // A CASA FAZ A ORDEM (inteira ou nada; o mesmo `julga` do verificador): null = feita (a porta abre), ou o porquê da recusa (só para os testes)
  const julga = (): string | null => {
    const F = SALA.frase.palavras.map((_, k) => palavra(`f${k}`));
    const v = [F[0], F[13]];
    const c = [F[1], F[4], F[7], F[10], F[14]];
    const n = [F[2], F[5], F[8], F[11]];
    const ids = SALA.colunas.map((x) => x.id);
    const nome = (id: string) => (id === 'K' ? palavra('rK') : COL[id].rotulo);
    if (v[0] !== 'pegar') return 'o 1º verbo não é PEGAR'; // i18n-ok (testes)
    const deitada = new Set(ids);
    for (let k = 0; k < 4; k++) {
      if (c[k] !== 'pedra') return `a coisa ${k + 1} não é PEDRA`; // i18n-ok (testes)
      const cand = [...deitada].filter((id) => nome(id) === n[k]);
      if (cand.length !== 1) return `PEDRA ${n[k]} nomeia ${cand.length}`; // i18n-ok (testes)
      const id = cand[0];
      if (SALA.colunas.some((x) => deitada.has(x.id) && (x.sobre as string[]).includes(id))) return `${id} está embaixo de outra`; // i18n-ok (testes)
      if (COL[id].escora) return 'a escada desaba'; // i18n-ok (testes)
      deitada.delete(id);
    }
    if (v[1] !== 'abrir' || c[4] !== 'porta') return 'a porta não abre'; // i18n-ok (testes)
    if (deitada.has('K')) return 'K atravessa a porta'; // i18n-ok (testes)
    return null;
  };
  const ordem = () => {
    // (a ordem em que a Casa ergue: a da frase, lida agora)
    const F = SALA.frase.palavras.map((_, k) => palavra(`f${k}`));
    const nome = (id: string) => (id === 'K' ? palavra('rK') : COL[id].rotulo);
    return [F[2], F[5], F[8], F[11]].map((n) => FUSTES.find((f) => nome(f.id) === n)!.id);
  };
  let fila: string[] = [];
  // as palavras de volta a um arranjo (a recusa, o recomeçar, o `skip`): trocas da própria inscrição, família por família (a palavra vai inteira)
  const arranja = (alvo: Record<string, string>) => {
    const ids = casas.filter((c) => !c.nunca).map((c) => c.id);
    for (const a of ids) {
      if (palavra(a) === alvo[a]) continue;
      // (as de antes já estão certas; na mesma família há sempre uma, adiante, com a palavra que falta aqui e fora do lugar dela)
      const b = ids.find((x) => x !== a && palavra(x) === alvo[a] && palavra(x) !== alvo[x]);
      if (b) trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
    }
  };
  const poeInicio = () => {
    arranja(START);
    solved = false;
    tSim = -1;
    fila = [];
    doorK = 0;
    door.setOpen(0);
    for (const f of FUSTES) poeFuste(f.id, 0);
  };
  poeInicio();

  // O JULGAMENTO: «Tentar abrir» a porta (olhando para ela; o fuste de K está na frente, à altura do peito)
  const interactables: Interactable[] = [
    {
      pos: V(SALA.porta.x, 1.2, Z0 + 1.1),
      r: 1.9,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (julga() === null) {
          solved = true;
          tSim = 0;
          fila = ordem();
          ctx.sfx('houseSettle');
        } else ctx.recusa();
      },
    },
  ];

  const estado = () => ({ palavras: Object.fromEntries(casas.filter((c) => !c.nunca).map((c) => [c.id, palavra(c.id)])), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__colunasdeitadas = { estado, julga, ordem: () => fila.slice(), group: kit.group, fustes: FUSTES, R: R_FUSTE, nomeK: () => nomes.K.panels[0].mesh.position.toArray() }; // (group, fustes, nomeK: o teste de vista da cruz e o arremesso no nome de K, §246)

  // o chão: 0; o patamar da entrada a 1 m e a escadinha; a escadaria e o patamar do alto
  const groundY = (x: number, z: number) => {
    if (x >= PAT.x0 && z > PAT.z0) return PAT.y;
    if (x > PST.x0 && x < PST.x1 && z > PST.zLow && z <= PST.zHigh) return Math.min(PAT.y, (Math.ceil((z - PST.zLow) / pPst - 1e-6) * PAT.y) / PST.n);
    // (as bordas contam: o lado da escada e o focinho do 1º degrau, 5 cm além do pé, são dela)
    if (x >= ESC.x0 && x <= ESC.x1 && z < ESC.zLow + 0.05 && z > ESC.zHigh) return Math.min(ESC.y, (Math.max(0, Math.floor((ESC.zLow + 0.05 - z) / DEG)) + 1) * ESP); // (o focinho de cada degrau, 5 cm além do espelho, já é o degrau de cima)
    if (x >= TOPO[0] && x <= TOPO[2] && z >= TOPO[1] && z <= TOPO[3]) return ESC.y;
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Colunas Deitadas', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    // (narrador, 20/12, docs/cap4/textos.md §6: o entulho deixado como caiu, humor seco; nada da pilha, da escada nem do nome)
    subtitle: T('Ninguém varreu.', 'Nobody swept up.', 'Nadie barrió.'),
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
    startYaw: 0.35, // (de frente para o norte, um pouco para o oeste: a sala inteira, a escada à direita, o monte ao fundo)
    fog: { color: '#050505', near: 10, far: 34 },
    ambient: { color: 0x6c96ae, intensity: 2.53 }, // (§268)
    boxes: [...boxes, ...FUSTES.flatMap((f) => fg[f.id].boxes), ...kit.boxes],
    interactables,
    ambience: { size: 0.9, raros: [{ som: 'graos', cada: [35, 80] }] },
    casas: () => casas,
    trocar(a, b) {
      trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
      return { a: [lugar[a].ins.panels[lugar[a].i].mesh], b: [lugar[b].ins.panels[lugar[b].i].mesh] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()];
      for (const f of FUSTES) if (fg[f.id].k < 0.5) r.push(...fg[f.id].rects); // (erguido, o fuste fica no alto: passa-se embaixo)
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
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      gotejos.update(t);
      // o «sim»: os fustes sobem pelas correntes, um por um, na ordem da frase; depois, a porta
      if (tSim >= 0 && doorK < 1) {
        const t0 = tSim;
        tSim += dt;
        fila.forEach((id, i) => {
          const u = Math.max(0, Math.min(1, (tSim - 0.4 - i * SOBE_S) / SOBE_S));
          if (u > 0 && fg[id].k === 0 && ctx.here()) ctx.sfx('cap4', 'fuste', fg[id].topos[0]);
          poeFuste(id, u * u * (3 - 2 * u));
        });
        const tPorta = 0.4 + fila.length * SOBE_S + 0.3;
        if (t0 < tPorta && tSim >= tPorta) ctx.sfx('door');
        if (tSim >= tPorta) {
          doorK = Math.min(1, doorK + dt / 1.4);
          door.setOpen(doorK);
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
    // (salvamento) a sala de trás volta resolvida: as palavras da solução, os fustes erguidos e a porta aberta (a volta fica livre)
    skip() {
      arranja({ ...START, ...RESOLVIDA });
      solved = true;
      tSim = 99;
      fila = ['Q', 'U', 'T', 'K'];
      for (const f of FUSTES) poeFuste(f.id, 1);
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// UM FUSTE deitado de `a` a `b` (o eixo; raio R_FUSTE), de pedra lavrada, com a QUEBRA na ponta `a` (o lado do plinto: um degrau mais escuro)
function fuste(mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, quebra = true) {
  const g = new THREE.Group();
  const d = b.clone().sub(a);
  const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const c = new THREE.Mesh(uvCilindro(new THREE.CylinderGeometry(R_FUSTE, R_FUSTE, L, 12), R_FUSTE, L), mat);
  c.position.copy(a).addScaledVector(d, 0.5);
  c.quaternion.copy(q);
  c.castShadow = true;
  g.add(c);
  // os tambores: um anel a cada ~1,4 m
  for (let u = 1.2; u < L - 0.3; u += 1.2) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(R_FUSTE + 0.015, R_FUSTE + 0.015, 0.05, 12), mat);
    r.position.copy(a).addScaledVector(d, u / L);
    r.quaternion.copy(q);
    g.add(r);
  }
  if (quebra) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(R_FUSTE * 0.7, R_FUSTE * 0.95, 0.22, 7), mat);
    k.position.copy(a).addScaledVector(d, -0.08 / L);
    k.quaternion.copy(q);
    g.add(k);
  }
  return g;
}

// as caixas do dado e os retângulos do jogador de um fuste deitado: um cubo a cada meio metro ao longo do eixo
function segBoxes(a: THREE.Vector3, b: THREE.Vector3, boxes: Box[], rects: Rect[]) {
  const L = a.distanceTo(b);
  const n = Math.max(1, Math.ceil(L / 0.5));
  const r = R_FUSTE + 0.03; // (a caixa um pouco maior que o fuste: o fuste deitado na diagonal não deixa fresta entre as caixas)
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    boxes.push({ min: new THREE.Vector3(p.x - r, p.y - r, p.z - r), max: new THREE.Vector3(p.x + r, p.y + r, p.z + r) });
    rects.push([p.x - r, p.z - r, p.x + r, p.z + r, p.y + r]);
  }
}

// (§247) a CORRENTE em pixel: um elo de frente (o anel) e um de lado (a barra), recortados (o resto da caixa é vazio); o v repete a cada elo
let corrMat: THREE.MeshLambertMaterial | null = null;
function corrente() {
  if (corrMat) return corrMat;
  const cv = document.createElement('canvas');
  cv.width = 8;
  cv.height = 16;
  const g = cv.getContext('2d')!;
  const px = (x: number, y: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(x, y, 1, 1);
  };
  // o elo de frente (y 0..8): o anel, claro em cima e escuro embaixo
  for (const [x, y] of [[3, 0], [4, 0], [2, 1], [5, 1], [1, 2], [6, 2], [1, 3], [6, 3], [1, 4], [6, 4], [1, 5], [6, 5], [2, 6], [5, 6], [3, 7], [4, 7]]) px(x, y, y < 3 ? '#8a8276' : y < 6 ? '#625a50' : '#3a352f');
  // o elo de lado (y 8..16): a barra no meio, com o brilho de um lado
  for (let y = 7; y < 17; y++) {
    px(3, y & 15, '#6e665a');
    px(4, y & 15, '#3e3832');
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  corrMat = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  return corrMat;
}
