// CAPÍTULO 4 · SALA 11 · PORTAS IGUAIS (docs/cap4/puzzles.md §11; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 72;
// `tools/verify_c4_portasiguais.mjs`). A CONVERSA PELO GIZ + A TROCA: O GIZ FICA, A PEDRA VAI. Publicada em 23/12.
// O LUGAR: a borda da cidade, uma rua curta com quatro casas iguais, vazias, e a porta do fim da rua (a argola: ela julga), com a lei na verga,
// «PORTA IGUAL NOME CONFIRMADO». Ao lado de cada porta, uma PLACA (a casa de pontos do cap. 3 e da s10) com uma palavra TALHADA. No meio da rua, o
// MARCO, com duas casas: a de escrever (também com uma palavra talhada, PORTA) e, ao lado, a lisa em que os ecos respondem em pontos de luz.
// Quatro ECOS moram ali: um está em casa (sentado no batente, a porta aberta, a luz acesa); os outros três, na rua, diante das portas fechadas.
// A REGRA (src/scene/portasLeitura.js, a MESMA do verificador): os ecos leem só os PONTOS, os da palavra talhada e os do giz JUNTOS. O que o MARCO
// diz: PORTA → cada um aponta a porta dele (é assim que o jogador os acha); NOME → cada um ergue o braço e escreve o próprio nome na casa ao lado; o
// nome de um deles → os outros o apontam; outra coisa → abaixam a cabeça. Para perguntar o NOME é preciso uma pedra cujos pontos caibam em NOME: só
// PEDRA, a da única porta que já está certa. A Troca leva a palavra talhada; o giz fica onde foi escrito. A porta do fim abre quando em cada uma das
// quatro portas se lê, exatamente, o nome de quem mora nela.
// A SOLUÇÃO (PUZZLES.md Sala 72): ver quem aponta o quê; PORTA (marco) ↔ PEDRA (a porta de quem está em casa) e um ponto de giz no meio do marco:
// NOME; ler os quatro nomes; CHÃO na porta 1, PORTA na 2, PEDRA de volta na 3, FOGO na 4 (LIVRO sobra no marco); a giz, em cada placa, os pontos que
// faltam; «Tentar abrir». Errado: a recusa (o escuro, as palavras de volta, o giz fora, o jogador no patamar).
// O GANCHO: aceita, o marco `portas` (story/progress.ts) fica guardado: a s10 o lê para o sino tocar na volta à praça (a história 1 do Contador).
// A ARTE (cenógrafo): `rooms/c4portasArte.ts`; aqui, só o que é do puzzle. A frase da verga, o nome na tela, a legenda e os autos já passaram pelo `narrador`
// (docs/cap4/textos.md §15).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { ecoWalker, lerpPose, makeEco, type Eco, type EcoPose } from '../ecos';
import { trocaPalavras, type Inscription } from '../inscription';
import { stairsX } from './shell';
import { blocoGeo, c4Mats, entulho, malhaTeto, tetoRocha } from './c4kit';
import { ALTO_CASA, arcoIgual, artePortas, folhaIgual, type CasaArte } from './c4portasArte'; // (a arte: o que é só lugar)
import { lanternaMalha } from './c4obraparada';
import { casaPontos, gizVelho, lerCasa, PALAVRA_SIZE, tufosEco, type CasaPontos } from './c4casaPontos';
import { portasLeitura, type RespPortas } from '../portasLeitura';
import { criaLuzFria } from '../luzfria';
import { planPlace } from '../plan';
import { LEX, WORDS } from '../../story/lexicon';
import { sinoChama } from './c4historia';
import type { Box, Casa, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §11.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 53 + x e
// y = -4 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão da rua (-93 no mundo); a entrada (oeste) fica 1 m acima, num patamar.
const SALA = {
  "sala": "Portas Iguais",
  "planta": {"nivel": -93, "largura": 14, "comprimento": 18, "teto": 7},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [53.0, -4.0], "nota": "x do mundo = 53 + x; y do mundo = -4 + z (planta_cap4.py: a sala 11 em x 46 a 60, y -22 a -4)", "entrada": {"parede": "W", "z": -8.0, "de": "a praça da s10 (o corredor de 4 m na y -12 do mundo); entra-se a -92, 1 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": 0.0, "para": "a s12 (x 53 do mundo): a porta do fim da rua, a que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-7.0, -9.4, -5.4, -6.6], "y": 1.0, "nota": "os degraus descem para o leste, até a rua"},
  "rua": {"x0": -3.4, "x1": 3.4, "nota": "as casas dos dois lados; as fachadas em x -3,4 e 3,4"},
  "casas": [
    {"porta": "P1", "rect": [-7.0, -18.0, -3.4, -10.4], "lado": "W"},
    {"porta": "P2", "rect": [3.4, -18.0, 7.0, -10.4], "lado": "E"},
    {"porta": "P3", "rect": [3.4, -8.6, 7.0, 0.0], "lado": "E"},
    {"porta": "P4", "rect": [-7.0, -5.2, -3.4, 0.0], "lado": "W"}
  ],
  "portas": [
    {"id": "P1", "z": -13.6, "placa": [-3.4, 1.5, -12.3], "janela": -16.0, "aberta": false, "giz_velho": []},
    {"id": "P2", "z": -13.6, "placa": [3.4, 1.5, -12.3], "janela": -16.0, "aberta": false, "giz_velho": []},
    {"id": "P3", "z": -5.0, "placa": [3.4, 1.5, -3.7], "janela": -7.3, "aberta": true, "giz_velho": [1, 6, 8]},
    {"id": "P4", "z": -2.9, "placa": [-3.4, 1.5, -4.2], "janela": -1.2, "aberta": false, "giz_velho": []}
  ],
  "marco": {"p": [1.35, -10.6], "largura": 1.7, "altura": 2.15, "face": "S", "escreve": [0.36, 1.55], "resposta": [-0.36, 1.55], "o_que_e": "a estela na rua, virada para o sul (um passo a leste do eixo: a porta do fim da rua se vê ao lado dela): à direita, a casa de escrever (com a palavra talhada); à esquerda, a lisa em que os ecos respondem em pontos de luz (à direita, o dado da mão a tapava)"},
  "moradores": {
    "A": {"nome": [0, 1, 3, 5, 6, 8], "porta": "P2", "p": [-1.9, -7.4], "o_que_e": "de pé na rua, do lado oeste; a porta dele é a do nordeste"},
    "B": {"nome": [1, 3, 5, 6, 7, 8], "porta": "P3", "p": [2.95, -6.05], "senta": 0.44, "o_que_e": "em casa: sentado no banco do batente, a porta aberta e a luz acesa; a placa dele já diz o nome dele (PEDRA e três pontos de giz velho)"},
    "C": {"nome": [0, 1, 2, 6, 8], "porta": "P4", "p": [2.75, -8.1], "o_que_e": "de pé na rua, do lado leste; a porta dele é a do sudoeste"},
    "D": {"nome": [2, 3, 4, 6, 8], "porta": "P1", "p": [0.2, -5.4], "o_que_e": "de pé no meio da rua, ao sul; a porta dele é a do noroeste"}
  },
  "perguntas": {"nome": "nome", "porta": "porta"},
  "verga": {"frase": ["porta", "igual", "nome", "conf"], "y": 3.35, "o_que_e": "a lei em cima da porta do fim da rua (CONFIRMADO: quica): diz o que a Casa quer, não como"},
  "inicio": {"marco": "porta", "P1": "fogo", "P2": "livro", "P3": "pedra", "P4": "chao"},
  "julgamento": "«Tentar abrir» a porta do fim da rua (olhando para ela, a da argola): em cada uma das quatro portas lê-se (os pontos da palavra talhada e os do giz, juntos), exatamente, o nome de quem mora nela; o marco não é lido. Aceita: as três portas fechadas descem, os três que estavam na rua entram em casa, as luzes acendem, a porta do fim sobe e fica; senão, ctx.recusa({ entrada: true })",
  "custo": {"toque": 3, "ponto": 1.5, "andar": 5, "eco": 11, "tentar": 5, "recusa": 6, "volta": 6, "pensar": 18}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const REGRA = portasLeitura(SALA, { lex: WORDS as unknown as { id: string; g?: { p?: number[]; l?: [number, number][] } }[] });
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PAT = { x0: PX0, z0: PZ0, x1: PX1, z1: PZ1, y: SALA.patamar.y };
const ESC = { xLow: PX1 + 1.2, xHigh: PX1, z0: PZ0 + 0.2, z1: PZ1 - 0.2, n: 6 };
const PW = 0.3; // a espessura das paredes das casas
const HC = 3.7; // a altura do andar de baixo
const VAO = { w: 1.1, h: 2.15 }; // o vão de cada porta (as quatro iguais)
const RECUO = 1.3; // o quanto o andar de cima recua
const JAN = { w: 0.9, y0: 1.15, y1: 2.0 };
const MZ = SALA.marco.p[1] + 0.175; // a face do marco
const FAM = (w: string) => LEX[w]?.fam ?? '';

export function buildC4PortasIguais(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const bloco = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) => {
    if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3 || z1 - z0 < 1e-3) return;
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES DE FORA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  bloco(M.rock, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  bloco(M.rock, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6); // o leste
  bloco(M.rock, X0 - 0.45, 0, Z0, X0, PAT.y, Z1, false); // (o pé da parede oeste, abaixo da entrada)
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS12 = !!planPlace('Sem Nome'); // i18n-ok (chave da planta: sem a s12, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS12, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  // O PATAMAR e os degraus até a rua
  bloco(M.dressed, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1, false);
  rects.push([PAT.x0, PAT.z0, PAT.x1, PAT.z1, PAT.y]);
  boxes.push(...stairsX(kit, { z0: ESC.z0, z1: ESC.z1, xLow: ESC.xLow, xHigh: ESC.xHigh, yHigh: PAT.y, n: ESC.n }));
  const passo = (ESC.xLow - ESC.xHigh) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const xb = ESC.xLow - k * passo;
    const top = ((k + 1) * PAT.y) / ESC.n;
    rects.push([xb - passo, ESC.z0 - 0.08, xb, ESC.z0, top], [xb - passo, ESC.z1, xb, ESC.z1 + 0.08, top]);
  }
  for (const z of [PAT.z0 + 0.1, PAT.z1 - 0.1]) {
    B.stone(PAT.x1 - PAT.x0, 0.3, 0.2, M.collar, (PAT.x0 + PAT.x1) / 2, PAT.y + 0.15, z);
    boxes.push({ min: V(PAT.x0, PAT.y, z - 0.1), max: V(PAT.x1, PAT.y + 0.3, z + 0.1) });
    rects.push([PAT.x0, z - 0.1, PAT.x1, z + 0.1]);
  }

  // ══ AS QUATRO CASAS (iguais): a fachada com a porta, a janela e a placa; por dentro, vazias: a mesa, o banco e a prateleira sem nada ══
  interface PortaCasa {
    id: string;
    folha: THREE.Group;
    box: Box;
    rect: Rect;
    aberta0: boolean;
    k: number; // 0 fechada, 1 aberta (a laje desce no chão)
    sx: number; // para onde a fachada olha (+1 = leste)
    x: number; // a face da fachada
    z: number;
    luz: ReturnType<Kit['light']>;
    brasa: THREE.Object3D;
  }
  const portas: Record<string, PortaCasa> = {};
  const placas: Record<string, CasaPontos> = {};
  for (const h of SALA.casas) {
    const p = SALA.portas.find((q) => q.id === h.porta)!;
    const [x0, z0, x1, z1] = h.rect;
    const oeste = h.lado === 'W';
    const sx = oeste ? 1 : -1; // (para onde a fachada olha: a rua)
    const fx = oeste ? x1 : x0; // a face da fachada
    const [wa, wb] = oeste ? [fx - PW, fx] : [fx, fx + PW];
    // a fachada, em pedaços ao longo de z: a porta e a janela
    const vaos = [
      { a: p.z - VAO.w / 2, b: p.z + VAO.w / 2, y0: 0, y1: VAO.h },
      { a: p.janela - JAN.w / 2, b: p.janela + JAN.w / 2, y0: JAN.y0, y1: JAN.y1 },
    ].sort((q, r) => q.a - r.a);
    let z = z0;
    for (const v of vaos) {
      bloco(M.dressed, wa, 0, z, wb, HC, v.a);
      bloco(M.dressed, wa, 0, v.a, wb, v.y0, v.b);
      bloco(M.dressed, wa, v.y1, v.a, wb, HC, v.b, false);
      z = v.b;
    }
    bloco(M.dressed, wa, 0, z, wb, HC, z1);
    // a parede do lado que dá para o largo do patamar ou para o beco (as outras são as da sala)
    if (z0 > Z0 + 0.1) bloco(M.dressed, oeste ? x0 : wb, 0, z0, oeste ? wa : x1, HC, z0 + PW);
    if (z1 < Z1 - 0.1) bloco(M.dressed, oeste ? x0 : wb, 0, z1 - PW, oeste ? wa : x1, HC, z1);
    // o terraço (o teto da casa) e o andar de cima, recuado (as portas dele, a cornija e a rocha: c4portasArte.ts)
    bloco(M.collar, oeste ? x0 : fx - 0.12, HC, z0, oeste ? fx + 0.12 : x1, HC + 0.18, z1, false);
    const rx = RECUO;
    bloco(M.dressed, oeste ? x0 : fx + rx, HC + 0.18, z0, oeste ? fx - rx : x1, ALTO_CASA, z1, false);
    bloco(M.rock, oeste ? x0 : fx + rx, ALTO_CASA, z0, oeste ? fx - rx : x1, H, z1, false); // (dali para cima, a caverna)
    // o arco da porta e o aro da janela (os mesmos nas quatro)
    const aro = (a: number, b: number, y0: number, y1: number) => {
      const t = 0.12;
      const xo = fx + sx * 0.04;
      for (const zz of [a - t / 2, b + t / 2]) {
        B.stone(0.08, y1 - y0 + t, t, M.collar, xo, (y0 + y1 + t) / 2, zz);
        boxes.push({ min: V(Math.min(fx, fx + sx * 0.08), y0, zz - t / 2), max: V(Math.max(fx, fx + sx * 0.08), y1 + t, zz + t / 2) });
        rects.push([Math.min(fx, fx + sx * 0.08), zz - t / 2, Math.max(fx, fx + sx * 0.08), zz + t / 2]);
      }
      B.stone(0.08, t, b - a, M.collar, xo, y1 + t / 2, (a + b) / 2);
      boxes.push({ min: V(Math.min(fx, fx + sx * 0.08), y1, a), max: V(Math.max(fx, fx + sx * 0.08), y1 + t, b) });
      if (y0 > 0) {
        B.stone(0.12, 0.08, b - a + 2 * t, M.collar, fx + sx * 0.06, y0 - 0.04, (a + b) / 2);
        boxes.push({ min: V(Math.min(fx, fx + sx * 0.12), y0 - 0.08, a - t), max: V(Math.max(fx, fx + sx * 0.12), y0, b + t) });
        rects.push([Math.min(fx, fx + sx * 0.12), a - t, Math.max(fx, fx + sx * 0.12), b + t]);
      }
    };
    arcoIgual(B, M, boxes, rects, { fx, sx, z: p.z, vao: VAO, esp: PW }); // (a porta: o arco da porta do fim da rua, igual nas quatro)
    aro(p.janela - JAN.w / 2, p.janela + JAN.w / 2, JAN.y0, JAN.y1);
    // a folha: a mesma da porta do fim da rua, menor e sem a runa nem a argola (desce no chão quando abre)
    const folha = new THREE.Group();
    const laje = folhaIgual(VAO, 0.12);
    laje.rotation.y = (sx * Math.PI) / 2;
    folha.add(laje);
    const xf = (wa + wb) / 2;
    folha.position.set(xf, 0, p.z);
    kit.group.add(folha);
    kit.surfaces.push(laje);
    // por dentro: a mesa e o banco (o resto do que ficou: c4portasArte.ts)
    const cx = oeste ? x0 + 1.5 : x1 - 1.5;
    const cz = p.z + (p.janela - p.z) * 0.55;
    bloco(M.wood, cx - 0.4, 0.66, cz - 0.7, cx + 0.4, 0.74, cz + 0.7, false);
    for (const s of [-1, 1]) B.stone(0.6, 0.66, 0.08, M.woodV, cx, 0.33, cz + s * 0.55);
    boxes.push({ min: V(cx - 0.4, 0, cz - 0.7), max: V(cx + 0.4, 0.74, cz + 0.7) });
    rects.push([cx - 0.4, cz - 0.7, cx + 0.4, cz + 0.7]);
    const bx = cx + (oeste ? -0.85 : 0.85);
    bloco(M.wood, bx - 0.17, 0, cz - 0.5, bx + 0.17, 0.44, cz + 0.5);
    // a luz da casa (uma lanterna fechada na mesa): acesa só na de quem está em casa; nas outras, quando eles voltarem
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(cx, 0.74 + 0.56, cz);
    lt.traverse((o) => (o.userData.noShadow = true));
    kit.group.add(lt);
    boxes.push({ min: V(cx - 0.17, 0.74, cz - 0.17), max: V(cx + 0.17, 1.3, cz + 0.17) });
    const luz = kit.light(cx + sx * 0.7, 1.5, cz, 0xffa050, 0);
    luz.range = 8.5;
    portas[p.id] = { id: p.id, folha, box: { min: V(wa, 0, p.z - VAO.w / 2), max: V(wb, VAO.h, p.z + VAO.w / 2) }, rect: [wa, p.z - VAO.w / 2, wb, p.z + VAO.w / 2], aberta0: p.aberta, k: p.aberta ? 1 : 0, sx, x: fx, z: p.z, luz, brasa: lt };
    // a PLACA: a casa de pontos com a palavra talhada (a inscrição, na mesma grade)
    placas[p.id] = casaPontos(kit, B, M, boxes, p.placa[0], p.placa[1], p.placa[2], sx, 0);
    if (p.giz_velho.length) gizVelho(kit, placas[p.id], p.giz_velho);
  }
  const poePorta = (pc: PortaCasa, k: number) => {
    pc.k = k;
    pc.folha.position.y = -k * (VAO.h + 0.05);
    pc.folha.visible = k < 0.995;
    pc.box.min.y = k > 0.6 ? -50 : 0;
    pc.box.max.y = k > 0.6 ? -49 : VAO.h;
    const dentro = pc.aberta0 || k > 0.9;
    pc.luz.intensity = dentro ? 28 : 0;
    pc.brasa.traverse((o) => {
      // (apagada, a lanterna é só a gaiola: a chama, o brilho e o vidro aceso somem)
      if ((o as THREE.Sprite).isSprite || ((o as THREE.Mesh).material as THREE.Material)?.transparent) o.visible = dentro;
    });
  };

  // ══ O MARCO na rua (a face para o sul): a casa de escrever (com a palavra talhada) e a lisa, onde os ecos respondem ══
  {
    const [mx, mz] = SALA.marco.p;
    const w = SALA.marco.largura;
    const m = new THREE.Mesh(blocoGeo(w, SALA.marco.altura, 0.35, 11101), M.stone);
    m.position.set(mx, SALA.marco.altura / 2, mz);
    B.add(m);
    B.stone(w + 0.3, 0.16, 0.7, M.collar, mx, 0.08, mz);
    boxes.push({ min: V(mx - w / 2, 0, mz - 0.175), max: V(mx + w / 2, SALA.marco.altura, mz + 0.175) }, { min: V(mx - w / 2 - 0.15, 0, mz - 0.35), max: V(mx + w / 2 + 0.15, 0.16, mz + 0.35) });
    rects.push([mx - w / 2 - 0.1, mz - 0.3, mx + w / 2 + 0.1, mz + 0.3]);
    kit.contact(mx, mz, w + 0.8, 1.2);
  }
  placas.marco = casaPontos(kit, B, M, boxes, SALA.marco.p[0] + SALA.marco.escreve[0], SALA.marco.escreve[1], MZ, 0, 1);
  const resposta = casaPontos(kit, B, M, boxes, SALA.marco.p[0] + SALA.marco.resposta[0], SALA.marco.resposta[1], MZ, 0, 1);
  const acende = tufosEco(kit, resposta);

  // as palavras TALHADAS nas cinco placas (casas de palavra: a Troca as leva; o giz fica na placa)
  const pal: Record<string, Inscription> = {};
  REGRA.LUGARES.forEach((id, i) => {
    const c = placas[id];
    const p = c.c.clone().addScaledVector(c.n, 0.004);
    pal[id] = kit.inscribe({ words: [SALA.inicio[id as keyof typeof SALA.inicio]], x: p.x, y: p.y, z: p.z, nx: c.n.x, nz: c.n.z, size: PALAVRA_SIZE, age: 0.25, seed: 11200 + i * 13 });
  });
  // a lei em cima da porta do fim da rua
  const verga = kit.inscribe({ words: SALA.verga.frase, x: SALA.mundo.saida.x, y: SALA.verga.y, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.3, plaque: true, age: 0.3, seed: 11301 });

  // ══ O BATENTE de quem está em casa (o banco dele), o beco do lado leste (caixotes) e o desgaste ══
  {
    const [bx, bz] = SALA.moradores.B.p;
    bloco(M.wood, bx - 0.2, 0, bz - 0.4, bx + 0.25, 0.44, bz + 0.4);
    kit.crate(6.2, -9.5, 0.7, 0.2);
    kit.crate(6.25, -9.55, 0.5, 0.5, 0.7);
    entulho(B, M.dressed, 11403, -6.9, -10.2, -3.8, -9.7, 5, -0.06);
    entulho(B, M.dressed, 11411, -6.8, -6.3, -4.2, -5.5, 4, -0.06);
  }

  artePortas({
    kit, B, M, boxes, rects, caixa: SALA.caixa, H, HC, PW, recuo: RECUO, jan: JAN,
    casas: SALA.casas.map((h): CasaArte => {
      const p = SALA.portas.find((q) => q.id === h.porta)!;
      const oeste = h.lado === 'W';
      const fx = oeste ? h.rect[2] : h.rect[0];
      return { id: h.porta, rect: h.rect, sx: oeste ? 1 : -1, fx, z: p.z, zPlaca: p.placa[2], janela: p.janela, mesa: { x: oeste ? h.rect[0] + 1.5 : h.rect[2] - 1.5, z: p.z + (p.janela - p.z) * 0.55 } };
    }),
    marco: { x: SALA.marco.p[0], z: SALA.marco.p[1], largura: SALA.marco.largura, altura: SALA.marco.altura },
    pat: PAT, escX: ESC.xLow,
  });

  // ══ A LUZ: a lanterna fechada em cima da porta do fim da rua (lê a lei), a da casa de quem está em casa, e a fria do cristal no teto da rua ══
  {
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(0, SALA.verga.y + 1.15, Z0 + 0.45);
    kit.group.add(lt);
    B.stone(0.05, 0.05, 0.5, M.iron, 0, SALA.verga.y + 1.16, Z0 + 0.25);
    boxes.push({ min: V(-0.18, SALA.verga.y + 0.55, Z0 + 0.2), max: V(0.18, SALA.verga.y + 1.2, Z0 + 0.65) });
    kit.light(0, SALA.verga.y + 0.4, Z0 + 1.9, 0xffb070, 14).range = 7.5;
  }
  const lf = criaLuzFria({ seed: 11501, longe: [...Object.values(placas).map((c) => [c.c.x, c.c.y, c.c.z, 1.6] as [number, number, number, number]), [0, SALA.verga.y, Z0, 2.4]] });
  const CACHO = { x: 0.4, z: -7.6 };
  lf.cacho(V(CACHO.x, H + 0.02, CACHO.z), V(0, -1, 0), 0.65, { quantos: 6, abre: 0.6 });
  lf.cacho(V(CACHO.x - 0.8, H + 0.02, CACHO.z + 0.5), V(0, -1, 0), 0.3, { quantos: 3 });
  lf.poca(CACHO.x, 0.004, CACHO.z, 0.3);
  kit.light(CACHO.x, H - 1.1, CACHO.z, 0x9ad8bc, 34).range = 12;
  kit.light(0.6, 4.6, -13.0, 0x9ad8bc, 22).range = 9;

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 11601, sobe: 1.2, cheios: SALA.casas.map((h) => (h.lado === 'W' ? [h.rect[0], h.rect[1], h.rect[2] - 1.3, h.rect[3]] : [h.rect[0] + 1.3, h.rect[1], h.rect[2], h.rect[3]]) as [number, number, number, number]), fixos: [[CACHO.x, CACHO.z, 1.0], [CACHO.x - 0.8, CACHO.z + 0.5, 0.5]] }), M.rockTeto));

  // ══ OS QUATRO MORADORES ══
  type K = keyof typeof SALA.moradores;
  interface Morador {
    k: K;
    fig: Eco;
    x: number;
    z: number;
    senta: number;
    yaw: number; // o giro de agora (vai devagar até o de querer)
    pose: EcoPose;
    casa: PortaCasa;
    anda: ReturnType<typeof ecoWalker>;
    t0: number; // a caminho de casa: quando sai (s depois do «sim»)
  }
  const MOR: Morador[] = (Object.keys(SALA.moradores) as K[]).map((k, i) => {
    const m = SALA.moradores[k] as { p: number[]; senta?: number; porta: string };
    const base: EcoPose = { head: 0.3 };
    const fig = makeEco({ x: m.p[0], z: m.p[1], yaw: 0, keys: [[0, base]], period: 1, n: 250, seed: 11700 + i * 17, gain: 1.4, limbs: 3.2 });
    kit.group.add(fig.points);
    return { k, fig, x: m.p[0], z: m.p[1], senta: m.senta ?? 0, yaw: Math.PI, pose: base, casa: portas[m.porta], anda: ecoWalker({ step: 0.36 }), t0: 0.7 + i * 0.5 };
  });
  const sentado = (m: Morador, p: EcoPose): EcoPose => (m.senta ? { sit: 1, seat: m.senta, ...p } : p);
  const para = (m: Morador, x: number, z: number) => Math.atan2(x - m.x, z - m.z);
  const BAIXA: EcoPose = { lean: 0.12, head: 0.85, armR: [0.1, 0.08, 0.15], armL: [0.1, 0.08, 0.15] };
  const LE: EcoPose = { lean: 0.05, head: 0.05, armR: [0.1, 0.08, 0.2], armL: [0.1, 0.08, 0.2] };
  const APONTA: EcoPose = { lean: 0.04, head: 0.02, armR: [1.5, 0.03, 0.02], armL: [0.08, 0.1, 0.15] };
  const ERGUE: EcoPose = { lean: 0.0, head: -0.1, armR: [2.5, 0.2, 0.05], armL: [0.1, 0.08, 0.15] };
  // o que o marco diz (a palavra talhada e o giz, juntos), e desde quando
  let solved = false;
  let doorK = 0;
  let tSim = -1;
  const giz: Record<string, number[]> = {};
  let rev = -1;
  let mexeu = 0; // (s) quando o giz ou as palavras mudaram
  let modo: RespPortas = 'aponta';
  let lido = '';
  let tModo = 0;
  let alvoQuem: string | null = null;
  const palavras = () => Object.fromEntries(REGRA.LUGARES.map((id) => [id, pal[id].panels[0].id!]));
  const leGiz = () => {
    for (const id of REGRA.LUGARES) giz[id] = lerCasa(ctx, placas[id]);
  };
  const VEZ = 2.6; // (s) o tempo de cada um, ao escrever o nome
  const somEco = (k: string) => {
    if (!ctx.here()) return;
    const at = resposta.c;
    ctx.sfx('ecoFala', k, at, 0.4 + 0.6 * Math.max(0, 1 - Math.hypot(ctx.player.pos.x - at.x, ctx.player.pos.z - at.z) / 12));
  };
  let vezAnt = -1;
  let agora = 0;
  const leMarco = (t: number) => {
    const p = REGRA.le('marco', palavras(), giz);
    const k = REGRA.S(p);
    if (k === lido) return;
    lido = k;
    modo = REGRA.resp(p);
    alvoQuem = REGRA.quem(p);
    tModo = t;
    vezAnt = -1;
    if (modo === 'abaixa') somEco('nao');
  };
  upd.push((dt, t) => {
    agora = t;
    if (solved) return;
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      mexeu = t;
    }
    // (o giz parado ~1,4 s, como nas outras conversas; a palavra trocada, idem)
    if (mexeu >= 0 && t - mexeu > 1.4) {
      mexeu = -1;
      leGiz();
      leMarco(t);
    }
    const ft = t - tModo;
    const [mx] = SALA.marco.p;
    const vez = modo === 'braço' ? Math.floor(ft / VEZ) % (MOR.length + 1) : -1; // (e uma pausa, o laço recomeça)
    const u = ft % VEZ;
    if (modo === 'braço') {
      const m = MOR[vez];
      if (vez !== vezAnt && m) somEco('ponto');
      acende(m ? REGRA.NM[m.k] : null, u < 0.3 ? u / 0.3 : u > VEZ - 0.4 ? Math.max(0, (VEZ - u) / 0.4) : 1);
    } else acende(null);
    vezAnt = vez;
    for (const [i, m] of MOR.entries()) {
      let alvo: EcoPose = BAIXA;
      let yaw = para(m, mx, MZ);
      if (ft < 0.7 && modo !== 'aponta') alvo = LE; // (lêem primeiro)
      else if (modo === 'aponta') {
        alvo = APONTA;
        yaw = para(m, m.casa.x, m.casa.z);
        if (m.senta) yaw = Math.atan2(1, 0.45); // (sentado de costas para a parede: vira para o vão ao lado)
      } else if (modo === 'braço') {
        if (vez === i) alvo = ERGUE;
        else {
          alvo = LE;
          const o = MOR[vez];
          if (o) yaw = para(m, o.x, o.z);
        }
      } else if (modo === 'quem') {
        const o = MOR.find((q) => q.k === alvoQuem)!;
        if (o === m) alvo = LE;
        else {
          alvo = APONTA;
          yaw = para(m, o.x, o.z);
        }
      }
      const kk = 1 - Math.exp(-dt * 5);
      m.yaw += Math.atan2(Math.sin(yaw - m.yaw), Math.cos(yaw - m.yaw)) * kk;
      m.pose = lerpPose(m.pose, sentado(m, alvo), kk);
      const resp = 0.02 * Math.sin(t * 1.3 + i * 1.7);
      m.fig.gesto([[0, { ...m.pose, lean: (m.pose.lean ?? 0) + resp }]], 1, true);
      m.fig.points.rotation.y = m.yaw;
      m.fig.update(t);
    }
  });
  // o «sim»: cada um vai para casa (e entra; a luz acende); quem já estava, levanta e entra
  upd.push((dt, t) => {
    if (tSim < 0) return;
    for (const m of MOR) {
      if (!m.fig.points.visible) continue;
      const c = m.casa;
      const pts = [V(m.x, 0, m.z), V(c.x + c.sx * 1.0, 0, c.z), V(c.x - c.sx * 1.3, 0, c.z)];
      let d = Math.max(0, tSim - 1.6 - m.t0) * 1.15;
      let i = 1;
      while (i < pts.length - 1 && d > pts[i].distanceTo(pts[i - 1])) d -= pts[i].distanceTo(pts[i - 1]), i++;
      const L = pts[i].distanceTo(pts[i - 1]);
      const f = Math.min(1, d / L);
      const p = pts[i - 1].clone().lerp(pts[i], f);
      const yaw = Math.atan2(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      const anda = tSim > 1.6 + m.t0;
      m.yaw += Math.atan2(Math.sin(yaw - m.yaw), Math.cos(yaw - m.yaw)) * (1 - Math.exp(-dt * 4));
      m.anda.update(p.x, p.z, m.yaw, dt);
      m.fig.gesto([[0, m.anda.pose({ lean: 0.08, head: 0.15 })]], 1, true);
      m.fig.points.position.set(p.x, 0, p.z);
      m.fig.points.rotation.y = m.yaw;
      if (anda && i === pts.length - 1) m.fig.gain(1.4 * Math.max(0, 1 - f * 1.05)); // (passa o batente e se desfaz lá dentro)
      m.fig.update(t);
      if (i === pts.length - 1 && f >= 1) m.fig.points.visible = false;
    }
  });

  // ══ AS CASAS DA TROCA: as cinco palavras talhadas das placas (a família das coisas); as da verga, `nunca` (CONFIRMADO: quicam) ══
  const casas: Casa[] = REGRA.LUGARES.map((id) => {
    const c = placas[id];
    return {
      id,
      especie: 'palavra',
      familia: 'coisa',
      palavra: { insc: pal[id], i: 0 },
      ponto: c.c.clone().addScaledVector(c.n, 0.05),
      raio: 0.26,
      get nunca() {
        return solved; // (aceito: as palavras ficam como estão)
      },
      conteudo: () => pal[id].panels[0].id,
      corpo: () => [pal[id].panels[0].mesh, c.mesh],
    } as Casa;
  });
  verga.panels.forEach((pn, i) => {
    if (pn.id) casas.push({ id: `verga:${i}`, especie: 'palavra', familia: FAM(pn.id), palavra: { insc: verga, i }, ponto: pn.mesh.position.clone(), raio: 0.2, nunca: true, conteudo: () => pn.id, corpo: () => [pn.mesh] });
  });
  const arranja = (alvo: Record<string, string>) => {
    for (const a of REGRA.LUGARES) {
      if (pal[a].panels[0].id === alvo[a]) continue;
      const b = REGRA.LUGARES.find((x) => x !== a && pal[x].panels[0].id === alvo[a]);
      if (b) trocaPalavras(pal[a], 0, pal[b], 0);
    }
  };
  const limpaGiz = () => {
    for (const id of REGRA.LUGARES) {
      ctx.chalk.clear(placas[id].mesh);
      giz[id] = [];
    }
    ctx.chalk.clear(resposta.mesh);
  };
  const poeInicio = () => {
    arranja(SALA.inicio);
    solved = false;
    tSim = -1;
    doorK = 0;
    door.setOpen(0);
    for (const pc of Object.values(portas)) poePorta(pc, pc.aberta0 ? 1 : 0);
    for (const m of MOR) {
      const p = SALA.moradores[m.k].p;
      m.fig.points.visible = true;
      m.fig.points.position.set(p[0], 0, p[1]);
      m.fig.gain(1.4);
      m.yaw = para(m, m.casa.x, m.casa.z);
      m.pose = sentado(m, APONTA);
    }
    lido = '';
    mexeu = -1;
    acende(null);
    leMarco(agora - 5);
  };
  for (const id of REGRA.LUGARES) giz[id] = [];
  poeInicio();

  const aceita = () => {
    leGiz();
    return REGRA.aceita(palavras(), giz);
  };
  // O JULGAMENTO: «Tentar abrir» a porta do fim da rua (olhando para ela, a da argola)
  const interactables: Interactable[] = [
    {
      pos: V(SALA.mundo.saida.x, 1.2, Z0 + 0.6),
      r: 1.8,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.aim().d.z < -0.35,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (aceita()) {
          solved = true;
          tSim = 0;
          acende(null);
          ctx.sfx('door');
          ctx.troca.limpar();
          ctx.milestone('portas'); // (o gancho da s10: o sino toca na volta à praça, a história 1 do Contador; docs/cap4/planta.md §7)
        } else ctx.recusa({ entrada: true });
      },
    },
  ];

  const estado = () => ({ palavras: palavras(), resolvida: solved });
  const sino = sinoChama(ctx, 1, V(X0 - 12, 3, SALA.mundo.entrada.z)); // (a história 1 do Contador: o sino da praça, a oeste)
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__portas = () => {
      leGiz();
      return {
        ...estado(),
        giz: { ...giz },
        le: Object.fromEntries(REGRA.LUGARES.map((id) => [id, REGRA.le(id, palavras(), giz)])),
        modo,
        aceita: REGRA.aceita(palavras(), giz),
        porta: doorK,
        casas: Object.fromEntries(Object.entries(placas).map(([k, c]) => [k, { c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray() }])),
        ecos: MOR.map((m) => ({ k: m.k, p: m.fig.points.position.toArray().map((v) => +v.toFixed(2)), v: m.fig.points.visible })),
      };
    };

  const groundY = (x: number, z: number) => {
    if (z > PAT.z0 && z < PAT.z1 && x < PAT.x1) return PAT.y;
    if (z > ESC.z0 && z < ESC.z1 && x >= PAT.x1 && x < ESC.xLow) return Math.min(PAT.y, (Math.ceil((ESC.xLow - x) / passo - 1e-6) * PAT.y) / ESC.n);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Portas Iguais', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Onde a cidade acaba.', 'Where the town runs out.', 'Donde se acaba la ciudad.'), // (narrador, docs/cap4/textos.md §15: só o lugar; a janela acesa apontaria a porta pronta, que é uma peça)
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
    start: new THREE.Vector3(X0 + 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2, // (de frente para o leste: a rua, os ecos apontando, a casa acesa à direita, o marco à esquerda)
    fog: { color: '#060505', near: 12, far: 38 },
    ambient: { color: 0x6c96ae, intensity: 3.4 },
    boxes: [...boxes, ...Object.values(portas).map((p) => p.box), ...kit.boxes],
    interactables,
    // (a última rua da cidade: a praça ficou atrás, a oeste; daqui ainda se ouve o canal, abafado, e alguém escrevendo numa das ruas de lá)
    ambience: { size: 0.6, fontes: [{ som: 'canal', x: X0 - 9, y: 1, z: SALA.mundo.entrada.z, r: 20, v: 0.5, lp: 700 }], raros: [{ som: 'escrita', cada: [14, 34], x: X0 - 6, z: SALA.mundo.entrada.z, r: 26, v: 0.7 }] },
    autoAim: { raio: 6.5 },
    casas: () => casas,
    trocar(a, b) {
      if (!(a in pal) || !(b in pal)) return {};
      trocaPalavras(pal[a], 0, pal[b], 0);
      mexeu = agora;
      return { a: [pal[a].panels[0].mesh], b: [pal[b].panels[0].mesh], som: ['tabua', 'tabua'] };
    },
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects(), ...Object.values(portas).filter((p) => p.k < 0.85).map((p) => p.rect)],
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
      for (const f of upd) f(dt, t);
      if (solved) sino(dt);
      if (tSim >= 0) {
        if (tSim < 0.8 && tSim + dt >= 0.8 && ctx.here()) ctx.sfx('cap4', 'casas');
        tSim += dt;
        if (doorK < 1) {
          doorK = Math.min(1, doorK + dt / 1.4);
          door.setOpen(doorK);
        }
        for (const pc of Object.values(portas)) if (pc.k < 1 && tSim > 0.8) poePorta(pc, Math.min(1, pc.k + dt / 1.2));
      }
    },
    reset() {
      limpaGiz();
      poeInicio();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: as palavras talhadas voltam ao lugar do começo e o giz das placas sai (o giz velho do morador fica: não é do jogador)
    recomecar() {
      if (solved) return;
      limpaGiz();
      poeInicio();
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as palavras no lugar, as portas abertas, as quatro luzes acesas, ninguém na rua
    skip() {
      poeInicio();
      arranja({ marco: 'livro', P1: 'chao', P2: 'porta', P3: 'pedra', P4: 'fogo' });
      solved = true;
      tSim = 99;
      doorK = 1;
      door.setOpen(1);
      for (const pc of Object.values(portas)) poePorta(pc, 1);
      for (const m of MOR) m.fig.points.visible = false;
    },
    isSolved: () => solved,
    dispose() {},
  };
}
