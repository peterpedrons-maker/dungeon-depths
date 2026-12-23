// CAPÍTULO 4 · SALA 9 · A PEDRA MAIS VELHA (docs/cap4/puzzles.md §9; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 70; DESIGN.md §254;
// `tools/verify_c4_pedramaisvelha.mjs`). A PEDRA DE ORIGEM: O QUE SE DIZ DE VOCÊ. Publicada em 23/12.
// O LUGAR: a ruína isolada na rocha. Entra-se pelo leste, num patamar 2 m acima do chão; o 2º furo da face 6 cai no chão do caminho; adiante, o
// ARCO SOZINHO e, depois dele, num estrado, a PEDRA MAIS VELHA com a pergunta talhada «ALGUÉM ACENDER CASA ?», lida pela luz de um BRASEIRO FECHADO
// que já arde. Na parede sul, a PORTA DO BALCÃO (a argola), com a lei na verga, «DIZER IGUAL FAZER CONFIRMADO», e quatro REGISTROS no batente.
// A REGRA (src/scene/pedraLeitura.js, a MESMA do verificador): «Tentar abrir» a porta. A Casa responde à pergunta da pedra (só com VOCÊ, e só com o
// braseiro aceso) e lê os quatro registros PELO ESTADO: o braseiro ardia antes (quem o acende é ALGUÉM); nada ali foi pego; o fogo está no lugar; a
// pedra e a porta só estão trocadas por VOCÊ se as palavras delas não são mais as talhadas. Aceita: a porta sobe e fica, as quinze palavras viram
// `nunca` (a Casa respondeu), o entulho atrás da pedra cai e vem o pensamento. Errado: a recusa (o escuro, as palavras de volta, o jogador no patamar).
// A SOLUÇÃO (PUZZLES.md Sala 70): com a face EM VEZ DE, o ALGUÉM da pedra ↔ o VOCÊ de R1; o NINGUÉM de R2 ↔ o VOCÊ de R3; a PEDRA de R3 ↔ o BRASEIRO de
// R4; «Tentar abrir».
// O SEGREDO (§9.12): atrás da pedra, depois do «sim», o vão até o NICHO da parede oeste, com uma LÂMPADA FECHADA apagada. Trocado o fogo do braseiro
// com ela, a pergunta fica no escuro e a lei perdida aparece, «JULGAR IGUAL LANÇAR CONFIRMADO» (o achado de LANÇAR), com o desenho (um risco que sobe
// e um dado) e o lugar da folha p36 (ela aparece quando o narrador a puser em story/herpages.ts).
// O GRAYBOX: a arte fina é do `cenografo` (a ruína, a pedra mais gasta do jogo, a luz); as frases são as propostas do enigmista (o `narrador`
// revisa); o nome na tela, a legenda e os autos são do narrador.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { trocaPalavras, type Inscription } from '../inscription';
import { blocoGeo, c4Mats, entulho, malhaTeto, solido, tetoRocha, manchaFria } from './c4kit';
import { makeBrazier } from '../brazier';
import { lanternaMalha } from './c4obraparada';
import { planPlace } from '../plan';
import { pedraLeitura } from '../pedraLeitura';
import { fineDust, lightShaft } from '../fx';
import { LEX } from '../../story/lexicon';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Casa, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga
import { artePedra, pedraGasta } from './c4pedraArte'; // (§255) a arte: a ruína da cela, o arco, a rocha
import { propsPedra } from './cap4Props';
import { RAROS_ARCO } from '../sonsObjetos';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §9.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 30,25 + x e y = -30 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-72 no mundo); a entrada fica num patamar 2 m acima
// (a planta: entra-se a -70).
const SALA = {
  "sala": "A Pedra Mais Velha",
  "planta": {"nivel": -72, "largura": 23.5, "comprimento": 16, "teto": 12},
  "caixa": {"X0": -11.75, "X1": 11.75, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [30.25, -30.0], "nota": "x do mundo = 30,25 + x; y do mundo = -30 + z (planta_cap4.py: a sala 9 em x 18,5 a 42, y -46 a -30)", "entrada": {"parede": "E", "z": -8.0, "de": "a s8 (o corredor de 6 m na y -38 do mundo); entra-se a -70, num patamar 2 m acima do chão"}, "saida": {"parede": "S", "x": 3.75, "para": "o balcão sobre a praça da s10 (a -72): a porta que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [8.75, -10.0, 11.75, -6.0], "y": 2.0, "nota": "os degraus descem para o oeste"},
  "furo": {"p": [-4.25, -8.5], "mancha": 1.0, "o_que_e": "o 2º furo da face 6 (C, em (26; -38,5) do mundo): a mancha fria cai no chão do caminho, entre o patamar e o arco"},
  "arco": {"x": -6.6, "pilares": [-9.5, -6.5], "altura": 5.5, "o_que_e": "o arco sozinho: dois pilares e a verga, sem parede; passa-se por ele ou em volta"},
  "pedra": {"p": [-9.5, -8.0], "face": "E", "largura": 2.4, "altura": 2.4, "estrado": {"rect": [-10.4, -9.8, -8.4, -6.2], "y": 0.4}, "frase": ["alguem", "acender", "casa", "perg"], "y_frase": 1.9, "o_que_e": "a pedra mais velha da Casa: a pergunta do Juiz talhada na face leste; a marca PERGUNTA não troca"},
  "braseiro": {"id": "B", "p": [-8.0, -10.4], "fechado": true, "aceso": true, "o_que_e": "o braseiro fechado (com grelha) ao lado da pedra, aceso quando se chega: a luz dele lê a pergunta. Casa de fogo; o dado de Fogo não o acende"},
  "porta": {"x": 3.75, "vao": [2.95, 4.55], "altura": 2.6, "argola": true, "verga": ["dizer", "igual", "fazer", "conf"], "lanterna": "fixa e fechada sobre a verga (não é casa): ilumina os registros",
    "registros": [
      {"id": "R1", "p": [1.9, 2.0, -0.1], "frase": ["voce", "acender", "brasa"]},
      {"id": "R2", "p": [1.9, 1.3, -0.1], "frase": ["ninguem", "trocar", "porta"]},
      {"id": "R3", "p": [5.6, 2.0, -0.1], "frase": ["voce", "pegar", "pedra"]},
      {"id": "R4", "p": [5.6, 1.3, -0.1], "frase": ["voce", "trocar", "brasa"]}
    ]},
  "fatos": {
    "o_que_e": "o que a Casa lê nos registros, pelo ESTADO na hora de tentar (V = VOCÊ, A = ALGUÉM, N = NINGUÉM). 'amb': ACENDER numa coisa que não é fogo (a luz do braseiro acende a pedra?): o verificador roda as três leituras",
    "acender brasa": "A: o braseiro ardia antes de o jogador chegar (o fogo da Casa); VOCÊ não o acendeu e não pode (fechado e aceso); NINGUÉM é falso (ele arde)",
    "trocar pedra": "V e A: as palavras da pedra não são mais as talhadas (só o jogador troca); N: são as talhadas",
    "trocar porta": "V e A: alguma palavra dos registros não é mais a talhada; N: todas como talhadas",
    "trocar brasa": "N: o fogo do braseiro está nele (antes da resposta a lâmpada do nicho não se alcança: o fogo nunca saiu)",
    "pegar": "N: ninguém pegou o braseiro, a pedra nem a porta (nada ali se pega)",
    "casa": "nenhum registro fala da Casa: com a CASA fora da pedra, a pergunta não é mais a dela, e a Casa recusa antes de ler"
  },
  "nicho": {"vao": {"rect": [-11.75, -10.8, -10.4, -5.2]}, "p": [-11.75, 1.0, -8.0], "lampada": {"id": "L", "p": [-11.35, 1.7, -9.0], "fechada": true, "acesa": false}, "lei": ["julgar", "igual", "lancar", "conf"], "desenho": "um risco que sobe e um dado (LANÇAR = IR + DADO), embaixo da lei", "folha": "p36", "o_que_e": "o segredo: atrás da pedra, fechado por entulho até a Casa responder; no fundo do nicho, a lei perdida e o desenho, no escuro; a folha no chão"},
  "julgamento": "«Tentar abrir» a porta (olhando para ela, a da argola): com o braseiro apagado, recusa (a Casa não lê a pergunta no escuro); senão a Casa responde à pedra (só com VOCÊ ACENDER CASA) e lê os quatro registros pelo estado (dizer igual fazer); tudo certo: a porta sobe e fica, as palavras viram nunca e o entulho atrás da pedra cai; senão, ctx.recusa({ entrada: true })",
  "custo": {"toque": 3, "andar": 8, "tentar": 5, "recusa": 6, "volta": 10, "pensar": 15}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto; // (o chão a -72, o teto a -60)
const FAM = (w: string) => LEX[w]?.fam ?? '';
const REGRA = pedraLeitura(SALA);
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PAT = { x0: PX0, z0: PZ0, x1: PX1, z1: PZ1, y: SALA.patamar.y };
const ESC = { x0: PX0 - 2.0, x1: PX0, n: 8 }; // os degraus do patamar, descendo para o oeste (a largura do patamar inteira)
const [EX0, EZ0, EX1, EZ1] = SALA.pedra.estrado.rect;
const EY = SALA.pedra.estrado.y;
const PEDRA = { x0: SALA.pedra.p[0] - 0.35, x1: SALA.pedra.p[0] + 0.35, z0: SALA.pedra.p[1] - SALA.pedra.largura / 2, z1: SALA.pedra.p[1] + SALA.pedra.largura / 2, h: SALA.pedra.altura };
const [VX0, VZ0, VX1, VZ1] = SALA.nicho.vao.rect; // o vão atrás da pedra (fechado por entulho até a Casa responder)
const NICHO = { z0: SALA.nicho.p[2] - 0.7, z1: SALA.nicho.p[2] + 0.7, prof: 0.75, h: 2.4 }; // o nicho na parede oeste, no fim do vão
const [FX, FZ] = SALA.furo.p;
const FURO_R = 0.5; // (o 2º furo: menor que o da s5; o céu fica menor a cada um)
const ARCO = { x: SALA.arco.x, z0: SALA.arco.pilares[0], z1: SALA.arco.pilares[1], h: SALA.arco.altura, w: 0.6 };
const PORTA_X = SALA.porta.x;
const LETRA = { pedra: 0.28, reg: 0.23, verga: 0.2, lei: 0.2 };
const VERGA_Y = 3.3; // (o projeto pedia 3,0: a pedra-chave do arco da porta vai até 3,0; a lei fica logo acima dela)
const PAGE = SALA.nicho.folha; // (a folha do segredo, G4: o texto é do narrador; ela só aparece quando existir em story/herpages.ts)
const FRIO = 0xb8d6cc; // a luz do furo (o verde-cobre frio do capítulo)

// o DESENHO da lei perdida (LANÇAR = IR + DADO): um risco que sobe, com a ponta, e um dado embaixo dele, a cal na pedra
let desenhoTex: THREE.CanvasTexture | null = null;
function desenhoTexture() {
  if (desenhoTex) return desenhoTex;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, N, N);
  g.fillStyle = '#d8d4c6';
  // o dado (um quadrado com dois pontos) embaixo
  g.fillRect(22, 44, 20, 2);
  g.fillRect(22, 62, 20, 2);
  g.fillRect(22, 44, 2, 20);
  g.fillRect(40, 44, 2, 20);
  g.fillRect(27, 49, 3, 3);
  g.fillRect(34, 56, 3, 3);
  // o risco que sobe, com a ponta
  g.fillRect(31, 6, 2, 34);
  for (let k = 0; k < 6; k++) {
    g.fillRect(31 - k, 6 + k, 1, 1);
    g.fillRect(32 + k, 6 + k, 1, 1);
  }
  desenhoTex = new THREE.CanvasTexture(c);
  desenhoTex.magFilter = THREE.NearestFilter;
  desenhoTex.minFilter = THREE.NearestFilter;
  desenhoTex.colorSpace = THREE.SRGBColorSpace;
  return desenhoTex;
}

export function buildC4PedraMaisVelha(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.rockFloor, ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.85, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  // o oeste, com o NICHO no fim do vão (atrás da pedra)
  solido(B, M.rock, boxes, rects, X0 - 0.85, 0, Z0, X0, H, NICHO.z0);
  solido(B, M.rock, boxes, rects, X0 - 0.85, 0, NICHO.z1, X0, H, Z1 + 0.6);
  solido(B, M.dressed, boxes, rects, X0 - 0.85, 0, NICHO.z0, X0 - NICHO.prof, H, NICHO.z1); // (§255: o fundo do nicho é lavrado)
  solido(B, M.rock, boxes, [], X0 - NICHO.prof, NICHO.h, NICHO.z0, X0, H, NICHO.z1);
  kit.add(floorPlane(X0 - NICHO.prof, X0, NICHO.z0, NICHO.z1, 0.004, M.slabs, 2 * ST));
  // o leste: o pé da parede, abaixo da entrada (no patamar, passa-se)
  solido(B, M.rock, boxes, [], X1, 0, Z0 - 0.6, X1 + 0.6, PAT.y, Z1 + 0.6);
  rects.push([X1, Z0, X1 + 0.6, Z1, PAT.y - 0.01]);
  // a ENTRADA (leste, no patamar a +2) e a PORTA DO BALCÃO (sul, a parede da frente, no chão: a argola, julga)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS10 = !!planPlace('Os Que Ficaram'); // i18n-ok (chave da planta: sem a s10, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS10, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('F', PORTA_X, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR (+2: o momento de parar e olhar, a pedra dentro do arco), o peitoril e os degraus que descem para o oeste ══
  solido(B, M.dressed, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const passo = (ESC.x1 - ESC.x0) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const xa = ESC.x0 + k * passo;
    const top = ((k + 1) * PAT.y) / ESC.n;
    B.stone(passo + 0.02, top, PAT.z1 - PAT.z0, M.dressed, xa + passo / 2, top / 2, (PAT.z0 + PAT.z1) / 2);
    boxes.push({ min: V(xa, 0, PAT.z0), max: V(xa + passo, top, PAT.z1) });
    rects.push([xa, PAT.z0 - 0.08, xa + passo, PAT.z0, top], [xa, PAT.z1, xa + passo, PAT.z1 + 0.08, top]);
  }
  const peitoril = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.95, z1 - z0, M.collar, (x0 + x1) / 2, PAT.y + 0.475, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.95, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  peitoril(PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.16);
  peitoril(PAT.x0, PAT.z1 - 0.16, PAT.x1, PAT.z1);

  // ══ O FURO (o 2º da face 6, o C): o poço que sobe, a moeda de céu, o feixe que desce reto e a mancha fria no chão do caminho ══
  {
    const L = 5;
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(FURO_R, FURO_R + 0.06, L, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.position.set(FX, H + L / 2, FZ);
    tubo.userData.noPlan = true;
    tubo.userData.noCollide = true;
    kit.group.add(tubo);
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(FURO_R + 0.04, 20), new THREE.MeshBasicMaterial({ color: 0xe6f2ec, fog: false }));
    ceu.rotation.x = Math.PI / 2;
    ceu.position.set(FX, H + L, FZ);
    ceu.userData.noPlan = true;
    ceu.userData.noCollide = true;
    kit.group.add(ceu);
    lightShaft(kit.group, V(FX, H, FZ), V(FX, 0, FZ), FURO_R * 0.8, SALA.furo.mancha / 2, FRIO, 0.06);
    fineDust(kit.group, V(FX, H - 0.5, FZ), V(FX, 0.2, FZ), 0.4, 0.5, 140, 0xe8f4ee);
    manchaFria(kit.group, FX, 0, FZ, SALA.furo.mancha * 0.75, FRIO);
    // A ÚNICA LUZ FRIA da sala: a do furo (acende o chão do caminho e o pé do arco; não chega na pedra nem na porta)
    kit.light(FX, 1.6, FZ, 0x8fbcae, 9).range = 5;
  }

  // ══ O ARCO SOZINHO (dois pilares e a verga, sem parede: passa-se por ele ou em volta) ══
  // (§255: o desenho do arco é da arte, `artePedra`; aqui só a colisão: o fuste de 0,64 m, o plinto de 0,9 m, o cepo e a verga)
  for (const z of [ARCO.z0, ARCO.z1]) {
    const hf = 0.33;
    const hp = 0.45;
    boxes.push({ min: V(ARCO.x - hf, 0, z - hf), max: V(ARCO.x + hf, ARCO.h, z + hf) }, { min: V(ARCO.x - hp, 0, z - hp), max: V(ARCO.x + hp, 0.32, z + hp) }, { min: V(ARCO.x - 0.42, ARCO.h - 0.4, z - 0.42), max: V(ARCO.x + 0.42, ARCO.h, z + 0.42) });
    rects.push([ARCO.x - hp, z - hp, ARCO.x + hp, z + hp]);
  }
  boxes.push({ min: V(ARCO.x - ARCO.w / 2 - 0.05, ARCO.h, ARCO.z0 - ARCO.w / 2 - 0.2), max: V(ARCO.x + ARCO.w / 2 + 0.05, ARCO.h + 0.6, ARCO.z1 + ARCO.w / 2 + 0.2) });

  // ══ A PEDRA MAIS VELHA no estrado (a face para o leste, a pergunta a 1,9 m) ══
  solido(B, M.dressed, boxes, [], EX0, 0, EZ0, EX1, EY, EZ1);
  rects.push([EX0, EZ0, EX1, EZ1, EY]);
  // (um degrau baixo na frente do estrado: sobe-se nele sem pular)
  B.stone(0.3, EY / 2, EZ1 - EZ0, M.dressed, EX1 + 0.15, EY / 4, (EZ0 + EZ1) / 2);
  boxes.push({ min: V(EX1, 0, EZ0), max: V(EX1 + 0.3, EY / 2, EZ1) });
  rects.push([EX1, EZ0, EX1 + 0.3, EZ1, EY / 2]);
  {
    const m = new THREE.Mesh(pedraGasta(PEDRA.x1 - PEDRA.x0, PEDRA.h, PEDRA.z1 - PEDRA.z0, 9101), M.stone); // (§255: a pedra mais gasta do jogo)
    m.position.set(SALA.pedra.p[0], EY + PEDRA.h / 2, SALA.pedra.p[1]);
    m.castShadow = true;
    B.add(m);
    boxes.push({ min: V(PEDRA.x0, EY, PEDRA.z0), max: V(PEDRA.x1, EY + PEDRA.h, PEDRA.z1) });
    rects.push([PEDRA.x0, PEDRA.z0, PEDRA.x1, PEDRA.z1]);
  }
  const pedraIns = kit.inscribe({ words: SALA.pedra.frase, x: PEDRA.x1 + 0.008, y: SALA.pedra.y_frase, z: SALA.pedra.p[1], nx: 1, nz: 0, size: LETRA.pedra, age: 0.6, seed: 9111 });

  // ══ O BRASEIRO FECHADO (aceso quando se chega; a grelha em cima: o dado de Fogo não o acende) ══
  const BR = SALA.braseiro.p;
  const bra = makeBrazier(kit, ctx, BR[0], BR[1]);
  boxes.push(...bra.boxes);
  rects.push(bra.rect);
  for (let k = -2; k <= 2; k++) B.stone(0.035, 0.035, 0.78, M.iron, BR[0] + k * 0.13, bra.bowl.y + 0.06, BR[1]);
  for (const dz of [-0.28, 0, 0.28]) B.stone(0.62, 0.035, 0.035, M.iron, BR[0], bra.bowl.y + 0.08, BR[1] + dz);
  boxes.push({ min: V(BR[0] - 0.4, bra.bowl.y - 0.1, BR[1] - 0.4), max: V(BR[0] + 0.4, bra.bowl.y + 0.12, BR[1] + 0.4) });

  // ══ A PORTA DO BALCÃO: a lei na verga, os quatro registros no batente, a lanterna fixa e fechada em cima (não é casa) ══
  // (a escrita fica na face da cal: um dedo à frente das placas claras)
  const verga = kit.inscribe({ words: SALA.porta.verga, x: PORTA_X, y: VERGA_Y, z: Z1 - 0.1 - 0.008, nx: 0, nz: -1, size: LETRA.verga, age: 0.35, seed: 9121 });
  B.stone(1.9, 0.4, 0.1, M.collar, PORTA_X, VERGA_Y, Z1 - 0.05);
  const regIns: Record<string, Inscription> = {};
  for (const r of SALA.porta.registros) {
    // (um palmo para fora do vão: no ponto do projeto, a 3ª palavra de R1/R2 e a 1ª de R3/R4 encostavam no aro de pedra da porta)
    const rx = r.p[0] + Math.sign(r.p[0] - PORTA_X) * 0.12;
    regIns[r.id] = kit.inscribe({ words: r.frase, x: rx, y: r.p[1], z: Z1 - 0.06 - 0.008, nx: 0, nz: -1, size: LETRA.reg, age: 0.3, seed: 9131 + r.id.charCodeAt(1) });
    B.stone(1.3, 0.4, 0.06, M.collar, rx, r.p[1], Z1 - 0.03); // (a cal clara atrás de cada registro: lê-se de longe)
  }
  {
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(PORTA_X, VERGA_Y + 0.75, Z1 - 0.25);
    kit.group.add(lt);
    B.stone(0.3, 0.06, 0.3, M.iron, PORTA_X, VERGA_Y + 0.6, Z1 - 0.15);
    boxes.push({ min: V(PORTA_X - 0.2, VERGA_Y + 0.55, Z1 - 0.45), max: V(PORTA_X + 0.2, VERGA_Y + 1.35, Z1) });
    kit.light(PORTA_X, VERGA_Y + 0.3, Z1 - 1.8, 0xffb070, 8).range = 6.5; // (um palmo longe da verga: perto, a lei lia dourada, a cor da escrita acesa)
  }

  // ══ ATRÁS DA PEDRA: o vão fechado por ENTULHO (cai quando a Casa responde) e, no fundo, o NICHO com a lâmpada fechada, a lei e o desenho ══
  const entulhoG = new THREE.Group();
  {
    const Be = new Batch();
    entulho(Be, M.dressed, 9201, VX0 + 0.05, VZ0 + 0.05, VX1 - 0.05, VZ1 - 0.05, 18);
    for (const [z, h, s] of [[-10.1, 2.0, 9211], [-8.6, 2.3, 9213], [-7.2, 2.2, 9215], [-5.8, 1.9, 9217]] as const) {
      const m = new THREE.Mesh(blocoGeo(VX1 - VX0 - 0.1, h, 1.4, s), M.rock);
      m.position.set((VX0 + VX1) / 2, h / 2, z);
      m.rotation.y = (s % 7) * 0.03;
      Be.add(m);
    }
    const tmp = new Kit('troca');
    for (const m of Be.flush(tmp, false)) entulhoG.add(m);
  }
  kit.group.add(entulhoG);
  const entulhoBox: Box = { min: V(VX0, 0, VZ0 - 0.15), max: V(VX1 + 0.1, 2.4, VZ1 + 0.15) }; // (os blocos girados passam um palmo do vão)
  // a lâmpada fechada (apagada), presa na parede oeste, junto da boca do nicho
  const LP = SALA.nicho.lampada.p;
  const lamp = lanternaMalha(M.iron, kit);
  // (o projeto a põe a 1,7 m; ela pende de um braço de ferro, com o pé a 1,9 m: no vão de 1,35 m, mais baixa ela batia na cabeça)
  const LY = 1.9; // o pé da lanterna
  lamp.position.set(LP[0] - 0.15, LY + 0.56, LP[2]);
  kit.group.add(lamp);
  B.stone(0.5, 0.05, 0.06, M.iron, X0 + 0.25, LY + 1.12, LP[2]);
  boxes.push({ min: V(X0, LY - 0.05, LP[2] - 0.25), max: V(LP[0] + 0.15, LY + 1.2, LP[2] + 0.25) });
  const lampSprites: THREE.Object3D[] = [];
  lamp.traverse((o) => {
    if ((o as THREE.Sprite).isSprite) lampSprites.push(o);
  });
  const lampLuz = kit.light(LP[0] + 0.4, LY + 0.2, LP[2] + 0.6, 0xff8a2a, 0);
  lampLuz.range = 4;
  // a lei perdida e o desenho, no fundo do nicho (só aparecem à luz: a escrita aparece na luz, cap. 1)
  const NX = X0 - NICHO.prof;
  const lei = kit.inscribe({ words: SALA.nicho.lei, x: NX + 0.008, y: 1.75, z: SALA.nicho.p[2], nx: 1, nz: 0, size: LETRA.lei, age: 0.5, seed: 9231, hidden: true });
  const desenho = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshLambertMaterial({ map: desenhoTexture(), transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  desenho.position.set(NX + 0.01, 1.1, SALA.nicho.p[2]);
  desenho.rotation.y = Math.PI / 2;
  desenho.visible = false;
  desenho.userData.noCollide = true;
  kit.group.add(desenho);
  const poeLei = (on: boolean) => {
    if (on) lei.reveal();
    else {
      lei.hidden = true;
      for (const p of lei.panels) p.mesh.visible = false;
    }
    desenho.visible = on;
  };

  // A FOLHA p36 (no chão do nicho; aparece à luz da lâmpada)
  const interactables: Interactable[] = [];
  let vaoAberto = false;
  let fogoB = true; // o fogo está no braseiro (a pergunta à luz)
  let fogoL = false; // o fogo está na lâmpada do nicho (a lei à luz)
  let folha: THREE.Mesh | null = null;
  let achou = false; // (o segredo: a lei perdida já apareceu)
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
      leaf.position.set(X0 - 0.4, 0.012, SALA.nicho.p[2] + 0.2);
      leaf.rotation.set(0, 0.4, 0.01);
      leaf.userData.noCollide = true;
      leaf.visible = false;
      kit.group.add(leaf);
      folha = leaf;
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.5,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => vaoAberto && fogoL && !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
      leaf.userData.taken = () => taken;
    }
  }

  // (§255) A ARTE: a cela do templo de antes (o chão, o pé das paredes, os blocos caídos), o arco, a rocha das paredes, a cantaria da sul, o nicho, o
  // desgaste, o furo que pinga e o cristal (c4pedraArte.ts)
  artePedra({
    kit,
    B,
    M,
    boxes,
    rects,
    caixa: { X0, X1, Z0, Z1 },
    H,
    pat: PAT,
    escX0: ESC.x0,
    arco: ARCO,
    estrado: { x0: EX0, z0: EZ0, x1: EX1, z1: EZ1, y: EY },
    pedra: { x0: PEDRA.x0, x1: PEDRA.x1, z0: PEDRA.z0, z1: PEDRA.z1, h: PEDRA.h },
    nicho: NICHO,
    vao: { x0: VX0, z0: VZ0, x1: VX1, z1: VZ1 },
    furo: { x: FX, z: FZ, r: FURO_R },
    porta: { x: PORTA_X, vao: SALA.porta.vao as [number, number] },
    longe: [
      [PEDRA.x1, SALA.pedra.y_frase, SALA.pedra.p[1], 2.0],
      [PORTA_X, 2.0, Z1, 3.2],
      [X0 - NICHO.prof, 1.5, SALA.nicho.p[2], 1.8],
    ],
  });
  // (23/12, docs/props_salas.md) a arcada cega da parede sul, as sandálias na beira da cela, a água de quem subia. Nada disso é casa
  propsPedra(kit, { X0, X1, Z0, Z1, arcoX: ARCO.x, pat: PAT }, (w, h, d, x, y, z, rz = 0) => {
    if (!rz) return void B.stone(w, h, d, M.dressed, x, y, z);
    // (sementes sem quina lascada: com elas as aduelas liam como um arco quebrado)
    const m = new THREE.Mesh(blocoGeo(w, h, d, [9602, 9603, 9609, 9611, 9615, 9616][Math.abs(Math.round(x * 10)) % 6]), M.dressed);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    B.add(m);
  });
  B.flush(kit);
  kit.bake();
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 9301, sobe: 1.4, fixos: [[FX, FZ, 1.6], [ARCO.x, (ARCO.z0 + ARCO.z1) / 2, 1.0]], furos: [[FX, FZ, FURO_R]] }), M.rockTeto));

  // ══ O FOGO: o braseiro (aceso) e a lâmpada do nicho (apagada). Só a Troca o leva de um ao outro (casas de fogo) ══
  const poeFogo = (b: boolean, l: boolean) => {
    fogoB = b;
    fogoL = l;
    if (bra.lit !== b) bra.light(b, true);
    for (const s of lampSprites) s.visible = l;
    lampLuz.intensity = l ? 16 : 0;
    poeLei(l && vaoAberto);
    if (l && vaoAberto) achou = true;
    if (folha) folha.visible = l && vaoAberto && !(folha.userData.taken as () => boolean)();
  };

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let caiK = 0; // o entulho atrás da pedra: 0 = de pé; 1 = caiu
  let tSim = -1; // (o «sim»: a porta sobe; o pensamento vem depois)
  let pensou = false;

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): as quinze palavras da pedra e dos registros (palavra); a PERGUNTA e a verga, `nunca` (quicam); o braseiro
  // e a lâmpada do nicho (fogo; a lâmpada só depois da resposta) ══
  const casas: Casa[] = [];
  interface Lugar {
    ins: Inscription;
    i: number;
  }
  const lugar: Record<string, Lugar> = {};
  const hitDe: Record<string, THREE.Object3D> = {};
  const fontes: { id: string; ins: Inscription; n: THREE.Vector3; nunca: boolean }[] = [
    { id: 'P', ins: pedraIns, n: V(1, 0, 0), nunca: false },
    ...SALA.porta.registros.map((r) => ({ id: r.id, ins: regIns[r.id], n: V(0, 0, -1), nunca: false })),
    { id: 'G', ins: verga, n: V(0, 0, -1), nunca: true },
  ];
  for (const f of fontes)
    f.ins.panels.forEach((pn, i) => {
      if (!pn.id) return;
      const id = `${f.id}:${i}`;
      const fixa = f.nunca || FAM(pn.id) === 'marca';
      lugar[id] = { ins: f.ins, i };
      casas.push({
        id,
        especie: 'palavra',
        familia: FAM(pn.id),
        palavra: { insc: f.ins, i },
        ponto: pn.mesh.position.clone().addScaledVector(f.n, 0.06),
        raio: 0.18,
        get nunca() {
          return fixa || solved; // (a Casa respondeu: as palavras ficam como estão)
        },
        conteudo: () => pn.id,
        corpo: () => [pn.mesh, ...(hitDe[id] ? [hitDe[id]] : [])],
      } as Casa);
    });
  casas.push(
    { id: 'B', especie: 'fogo', ponto: bra.bowl.clone(), raio: 0.55, conteudo: () => (fogoB ? 'fogo' : null), corpo: () => [] },
    { id: 'L', especie: 'fogo', ponto: V(LP[0] - 0.15, LY + 0.5, LP[2]), raio: 0.45, conteudo: () => (fogoL ? 'fogo' : null), ativa: () => vaoAberto, corpo: () => [lamp] },
  );
  const palavra = (id: string) => lugar[id].ins.panels[lugar[id].i].id!;
  const IDS_PAL = Object.keys(lugar).filter((id) => !id.startsWith('G:') && FAM(palavra(id)) !== 'marca');
  const START: Record<string, string> = Object.fromEntries(IDS_PAL.map((id) => [id, palavra(id)]));
  // as palavras de volta a um arranjo (a recusa, o recomeçar): trocas, família por família (a palavra vai inteira)
  const arranja = (alvo: Record<string, string>) => {
    for (const a of IDS_PAL) {
      if (palavra(a) === alvo[a]) continue;
      const b = IDS_PAL.find((x) => x !== a && palavra(x) === alvo[a] && palavra(x) !== alvo[x]);
      if (b) trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
    }
  };
  // o que a Casa lê: [a pedra, R1..R4], cada um [pessoa, verbo, coisa] (as três primeiras palavras de cada frase)
  const leitura = () => fontes.slice(0, 5).map((f) => f.ins.panels.filter((p) => p.id && FAM(p.id) !== 'marca').map((p) => p.id!).slice(0, 3));

  // AS LOUSAS-PAINEL (§184): a pedra (3 palavras) e a porta (as 12 dos registros juntas): nunca mira fina
  const hitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const painel = (ids: string[], n: THREE.Vector3, rotulo: Painel['rotulo'], extra = 0.3) => {
    const ps = ids.map((id) => lugar[id].ins.panels[lugar[id].i].mesh.position);
    const ctr = ps.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / ps.length);
    const w = Math.max(...ps.map((p) => Math.abs(p.x - ctr.x) + Math.abs(p.z - ctr.z))) + extra;
    const hgt = Math.max(...ps.map((p) => Math.abs(p.y - ctr.y))) + 0.3;
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(2 * w, 2 * hgt), hitMat);
    hit.position.copy(ctr).addScaledVector(n, 0.04);
    hit.rotation.y = Math.atan2(n.x, n.z);
    const alvos: PainelAlvo[] = ids.map((id) => ({ p: lugar[id].ins.panels[lugar[id].i].mesh.position.clone(), n: n.clone(), obj: lugar[id].ins.panels[lugar[id].i].mesh }));
    const p: Painel = {
      center: (out) => out.copy(ctr),
      normal: n.clone(),
      span: hgt + 0.15,
      largura: w + 0.1,
      pick: 0.3,
      alvos: () => alvos,
      ativo: () => ctx.here() && !solved,
      rotulo,
      dica: { pc: T('Clique numa palavra', 'Click a word', 'Haz clic en una palabra'), toque: T('Toque numa palavra', 'Tap a word', 'Toca una palabra') },
    };
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = p;
    kit.group.add(hit);
    kit.surfaces.push(hit);
    for (const id of ids) hitDe[id] = hit;
  };
  painel(IDS_PAL.filter((id) => id.startsWith('P:')), V(1, 0, 0), T('Tocar a pedra', 'Touch the stone', 'Tocar la piedra'));
  painel(IDS_PAL.filter((id) => id.startsWith('R')), V(0, 0, -1), T('Tocar a porta', 'Touch the door', 'Tocar la puerta'));

  const poeEntulho = () => {
    entulhoG.position.y = -caiK * 2.6;
    entulhoG.visible = caiK < 0.999;
    entulhoBox.min.y = caiK > 0.5 ? -50 : 0;
    entulhoBox.max.y = caiK > 0.5 ? -49 : 2.4;
  };
  const poeInicio = () => {
    arranja(START);
    solved = false;
    tSim = -1;
    doorK = 0;
    door.setOpen(0);
    vaoAberto = false;
    caiK = 0;
    poeEntulho();
    poeFogo(true, false);
  };
  poeInicio();

  // O JULGAMENTO: «Tentar abrir» a porta (olhando para ela, a da argola)
  const aceita = () => REGRA.aceita(leitura(), { fogo: fogoB });
  interactables.push({
    pos: V(PORTA_X, 1.2, Z1 - 0.6),
    r: 1.8,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved && ctx.aim().d.z > 0.35,
    use: () => {
      if (solved || ctx.dark() > 0) return;
      if (aceita()) {
        solved = true;
        tSim = 0;
        vaoAberto = true;
        ctx.sfx('door');
        ctx.troca.limpar();
      } else ctx.recusa({ entrada: true });
    },
  });

  const estado = () => ({ palavras: Object.fromEntries(IDS_PAL.map((id) => [id, palavra(id)])), fogo: fogoB ? 'B' : fogoL ? 'L' : '-', vao: vaoAberto, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__pedra = () => ({ ...estado(), leitura: leitura(), aceita: aceita(), porta: doorK, entulho: caiK, lei: !lei.hidden, ids: IDS_PAL });

  // o chão: 0; o estrado (+0,4) e o degrau dele; os degraus e o patamar a +2
  const groundY = (x: number, z: number) => {
    if (z >= PAT.z0 && z <= PAT.z1) {
      if (x >= PAT.x0) return PAT.y;
      if (x > ESC.x0) return Math.min(PAT.y, (Math.ceil((x - ESC.x0) / passo - 1e-6) * PAT.y) / ESC.n);
    }
    if (z >= EZ0 && z <= EZ1) {
      if (x >= EX0 && x <= EX1) return EY;
      if (x > EX1 && x <= EX1 + 0.3) return EY / 2;
    }
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'A Pedra Mais Velha', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A rocha engoliu o resto.', 'The rock swallowed the rest.', 'La roca se tragó el resto.'), // (narrador, docs/cap4/textos.md §14: só o lugar, a ruína que sobrou; nada da pedra, do braseiro nem de quem o acendeu)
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
    skyHoles: [[FX, FZ]],
    start: new THREE.Vector3(X1 - 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste: o furo no chão do caminho, o arco sozinho e, dentro dele, a pedra acesa; a porta à esquerda)
    fog: { color: '#060505', near: 14, far: 42 },
    ambient: { color: 0x6c96ae, intensity: 2.99 }, // (§268; antes, §255: um tico mais: a rocha das paredes e o arco se leem; o foco continua a pedra acesa)
    boxes: [...boxes, entulhoBox, ...kit.boxes],
    interactables,
    ambience: { size: 0.95, raros: [{ som: 'furo', cada: [20, 45], x: FX, z: FZ, r: 15 }, { som: 'graos', cada: [45, 100] }, ...RAROS_ARCO] },
    autoAim: { raio: 7 },
    casas: () => casas,
    trocar(a, b) {
      if (a in lugar && b in lugar) {
        trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
        return { a: [lugar[a].ins.panels[lugar[a].i].mesh], b: [lugar[b].ins.panels[lugar[b].i].mesh] };
      }
      // o fogo (o braseiro e a lâmpada do nicho): quem está aceso troca
      poeFogo(fogoL, fogoB);
      const som = (id: string) => ((id === 'B' ? fogoB : fogoL) ? 'fogo' : null);
      return { som: [som(a), som(b)] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()];
      if (caiK < 0.5) r.push([VX0, VZ0, VX1, VZ1]);
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      const noNicho = p.z > NICHO.z0 + Rd && p.z < NICHO.z1 - Rd && p.y < NICHO.h - Rd;
      const xmin = noNicho ? X0 - NICHO.prof + Rd : X0 + Rd;
      if (p.x < xmin) bb('x', xmin, 1);
      else if (p.x > X1 - Rd) bb('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      bra.update(t);
      // o «sim»: a porta sobe e fica; o entulho atrás da pedra cai; depois, o pensamento
      if (tSim >= 0) {
        const t0 = tSim;
        tSim += dt;
        if (doorK < 1) {
          doorK = Math.min(1, doorK + dt / 1.4);
          door.setOpen(doorK);
        }
        if (t0 < 0.6 && tSim >= 0.6) ctx.sfx('cap4', 'monte', V((VX0 + VX1) / 2, 1, (VZ0 + VZ1) / 2));
        if (tSim >= 0.6 && caiK < 1) {
          caiK = Math.min(1, caiK + dt / 1.3);
          poeEntulho();
          if (caiK >= 1) poeFogo(fogoB, fogoL);
        }
        if (!pensou && tSim >= 2.4 && ctx.here()) {
          pensou = true;
          ctx.say([{ who: 'thought', text: T('Quase a minha linha.', 'Almost my line.', 'Casi mi línea.') }], { block: false }); // (o roteiro, C4.4: quando a sala aceita, nunca na troca)
        }
      }
    },
    reset() {
      poeInicio();
      pensou = false;
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: as quinze palavras de volta ao talhado (só acontece antes do «sim»: depois, a porta fica aberta e as palavras, como estão)
    recomecar() {
      if (!solved) {
        arranja(START);
        poeFogo(true, false);
      }
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a leitura certa, a porta aberta, o vão aberto (o fogo no braseiro)
    skip() {
      poeInicio();
      // (a solução da ficha, §9.3: P:0 ↔ R1:0; R2:0 ↔ R3:0; R3:2 ↔ R4:2)
      for (const [a, b] of [['P:0', 'R1:0'], ['R2:0', 'R3:0'], ['R3:2', 'R4:2']] as const) if (a in lugar && b in lugar) trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
      solved = true;
      tSim = 99;
      pensou = true;
      doorK = 1;
      door.setOpen(1);
      vaoAberto = true;
      caiK = 1;
      poeEntulho();
      poeFogo(true, false);
    },
    isSolved: () => solved,
    bonus: () => achou,
    dispose() {},
  };
}
