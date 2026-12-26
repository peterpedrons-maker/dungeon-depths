// CAPÍTULO 4 · SALA 1 · PEDRA SOLTA (docs/cap4/puzzles.md §1; docs/cap4/planta.md §4; PUZZLES.md Sala 62; `tools/verify_c4_pedrasolta.mjs`).
// A 1ª introdução da TROCA (a face 4, EM VEZ DE; o motor: engine/troca.ts). Publicada em 23/12 (a metade B do mundo, DESIGN.md §234 e §240).
// O LUGAR: a cabine da viagem 3→4 abre num NICHO DE ROCHA (a chegada) fechado por uma pedra solta caída no encaixe da única FENDA que sai dali; ao
// lado, dois BERÇOS vazios com o mesmo colar quadrado. Do outro lado da fenda (o PENEDO corta a vista reta), o CHÃO DE ROCHA acaba num FOSSO; a
// PASSARELA perdeu as duas lajes (dois BURACOS de colar quadrado); além, o TABLADO do templo e a porta de saída (oeste).
// A IDEIA: a chegada ensina os dois toques (a pedra da fenda vai para um berço: a fenda abre). A saída pede a MESMA pedra, que do chão de rocha
// não se vê: marcá-la na chegada, atravessar a fenda (o ✕ fica lá) e tocar um buraco da passarela; a pedra do berço do tablado faz a outra metade.
// A marca espera o jogador atravessar; a pedra que FECHAVA o caminho é a que FAZ a ponte. O tambor (redondo) quica nos buracos (o colar).
// A SOLUÇÃO (PUZZLES.md): na chegada, a face EM VEZ DE: tocar a pedra da fenda e um berço vazio (a fenda abre); tocar a pedra no berço (o ✕ fica
// nela); atravessar a fenda, contornar o penedo; tocar um buraco da passarela (a pedra aparece nele); tocar a pedra do berço da beira do tablado
// e o outro buraco; atravessar; a porta oeste. Sala de ESPAÇO: sem julgamento nem recusa; cair no fosso volta à chegada com a sala como está.
// O GRAYBOX: a arte fina é do `cenografo` (o colar tem de se ler de longe); o puzzle não tem texto (a planta não pede). No tablado, fora do puzzle,
// o ENSINO da lanterna em cima da porta para a s2 (o bloco ENSINO; docs/cap4/puzzles.md §1.12): as duas frases de lintel da sala são dele. A luz é o brilho mineral (o
// verde-cobre do capítulo) e a lanterna da cabine; nada de braseiro (todo braseiro fixo do capítulo 4 é casa de fogo, e a sala não é para isso).
import * as THREE from 'three';
import { ARCH_TOP, buildDoor, DH, doorFrame, DW, Kit } from '../kit';
import type { Inscription } from '../inscription';
import { ganchoMalha, lanternaMalha } from './c4obraparada';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { aguaDeitada, c4Mats, caixaM, malhaTeto, tetoRocha, colarChao, colarNicho, colarRedondo, entulho, estalactite, pedraQuadrada, pilastra, rochaComNicho, solido, tambor, topoPartido } from './c4kit';
import { mergeInto, rockMass } from '../rocha';
import { criaLuzFria, corLiquido } from '../luzfria';
import { gotejo, superficie, type Superficie } from '../agua';
import type { Box, Casa, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §1.2): x para o leste, z negativo para o norte, a origem no meio da parede sul (a da
// cabine); no mundo, x = 47 + x e y = 106 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-62 no mundo).
const SALA = {
  "sala": "Pedra Solta",
  "planta": {"nivel": -62, "largura": 16, "comprimento": 18},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "fenda": {"x0": 1.6, "x1": 4.0, "z0": -2.9, "z1": -1.7, "comprimento": 2.4},
  "paredes": [
    [[-1.6, 0], [-1.6, -4.2]],
    [[-1.6, -4.2], [1.6, -4.2]],
    [[1.6, 0], [1.6, -1.7]],
    [[1.6, -2.9], [1.6, -4.2]],
    [[1.6, -1.7], [4.0, -1.7]],
    [[1.6, -2.9], [4.0, -2.9]],
    [[4.0, 0], [4.0, -1.7]],
    [[4.0, -2.9], [4.0, -5.8]],
    [[-8, -5.8], [4.0, -5.8]],
    [[5.0, -0.6], [8, -0.6]],
    [[5.0, -0.6], [5.0, -4.0]],
    [[5.0, -4.0], [8, -4.0]]
  ],
  "obstaculos": [
    [5.0, -4.0, 8.0, -0.6]
  ],
  "zonas": {
    "C": {"nome": "a chegada (a boca da cabine)", "rects": [[-1.6, -4.2, 1.6, 0]], "toca": ["g", "c1", "c2"]},
    "A": {"nome": "o chão de rocha", "rects": [[4.0, -5.8, 8, 0], [-8, -8.5, 8, -5.8]], "toca": ["g", "a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]},
    "B": {"nome": "em pé na 1ª laje da passarela", "rects": [[-0.6, -9.75, 0.6, -8.5]], "folga": 0.15, "sob": ["h1"], "toca": ["a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]},
    "T": {"nome": "o tablado", "rects": [[-8, -18, 8, -11]], "toca": ["a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]}
  },
  "casas": [
    {"id": "g", "especie": "coisa", "colar": "quadrado", "p": [2.8, 0.58, -2.3], "faces": [[2.25, -2.3], [3.35, -2.3]], "o_que_e": "o encaixe no chão da fenda: com a pedra, a fenda fecha"},
    {"id": "c1", "especie": "coisa", "colar": "quadrado", "p": [0.6, 0.58, -4.2], "faces": [[0.6, -4.1]], "o_que_e": "berço na face norte da chegada, perto da fenda"},
    {"id": "c2", "especie": "coisa", "colar": "quadrado", "p": [1.6, 0.58, -0.8], "faces": [[1.5, -0.8]], "o_que_e": "berço na face leste da chegada, ao sul da fenda (a mesma face da boca)"},
    {"id": "a1", "especie": "coisa", "colar": "quadrado", "p": [-5.0, 0.58, -5.8], "faces": [[-5.0, -5.9]], "o_que_e": "berço na face norte da rocha do sudoeste, do lado do chão de rocha"},
    {"id": "a2", "especie": "coisa", "colar": "quadrado", "p": [7.9, 0.58, -7.0], "faces": [[7.8, -7.0]], "o_que_e": "berço na parede leste do chão de rocha"},
    {"id": "h1", "especie": "coisa", "colar": "quadrado", "p": [0, -0.58, -9.125], "faces": [[0, -9.125]], "o_que_e": "o 1º buraco da passarela (o topo da pedra fica rente ao chão)"},
    {"id": "h2", "especie": "coisa", "colar": "quadrado", "p": [0, -0.58, -10.375], "faces": [[0, -10.375]], "o_que_e": "o 2º buraco da passarela"},
    {"id": "t1", "especie": "coisa", "colar": "quadrado", "p": [3.0, 0.58, -11.4], "faces": [[3.0, -11.3]], "o_que_e": "berço na beira do tablado, virado para o fosso"},
    {"id": "t2", "especie": "coisa", "colar": "quadrado", "p": [-3.2, 0.58, -11.4], "faces": [[-3.2, -11.3]], "o_que_e": "berço na beira do tablado, vazio"},
    {"id": "r1", "especie": "coisa", "colar": "redondo", "p": [5.5, 0.4, -13.0], "faces": [[5.5, -13.0]], "o_que_e": "encaixe redondo do tablado (a base de uma coluna)"},
    {"id": "r2", "especie": "coisa", "colar": "redondo", "p": [4.5, 0.4, -7.2], "faces": [[4.5, -7.2]], "o_que_e": "encaixe redondo no chão de rocha, vazio"}
  ],
  "coisas": [
    {"id": "P1", "colar": "quadrado", "o_que_e": "a pedra que fecha a fenda (1,15 m de lado)"},
    {"id": "P2", "colar": "quadrado", "o_que_e": "a pedra no berço da beira do tablado (a mesma forma)"},
    {"id": "TAMBOR", "colar": "redondo", "o_que_e": "um tambor de coluna, redondo"}
  ],
  "inicio": {"zona": "C", "em": {"g": "P1", "t1": "P2", "r1": "TAMBOR"}},
  "passagens": [
    {"de": "C", "para": "A", "vazias": ["g"], "s": 6},
    {"de": "A", "para": "C", "vazias": ["g"], "s": 6},
    {"de": "A", "para": "B", "cheias": ["h1"], "s": 2},
    {"de": "B", "para": "A", "s": 2},
    {"de": "B", "para": "T", "cheias": ["h2"], "s": 2},
    {"de": "T", "para": "B", "cheias": ["h1", "h2"], "s": 2},
    {"de": "A", "para": "T", "cheias": ["h1", "h2"], "s": 4},
    {"de": "T", "para": "A", "cheias": ["h1", "h2"], "s": 4}
  ],
  "quedas": [
    {"de": "A", "vazias": ["h1"], "para": "C", "s": 10},
    {"de": "B", "vazias": ["h2"], "para": "C", "s": 10},
    {"de": "T", "vazias": ["h2"], "para": "C", "s": 10}
  ],
  "objetivo": {"zona": "T"},
  "custo": {"toque": 3, "pensar": 6, "julgamento": null},
  "mundo": {"origem": [47.0, 106.0], "nota": "x do mundo = 47 + x; y do mundo = 106 + z (planta_cap4.py: a sala 1 em x 39 a 55, y 88 a 106)", "entrada": {"parede": "S", "x": 0.25, "de": "a cabine (o poço P, 4,25 m ao sul)"}, "saida": {"parede": "W", "z": -14.0, "para": "a s2 (y 92 do mundo)"}},
  "rocha": "a rocha bruta enche o canto sudoeste (x -8 a -1,6, z 0 a -5,8) e os esporões em volta da chegada (até z -5,8); o penedo fica no chão de rocha, na boca leste da fenda"
}; // fim da SALA

// ── O ENSINO DA LANTERNA EM CIMA DA PORTA (enigmista, 20/12; docs/cap4/puzzles.md §1.12; o verificador LÊ este bloco: JSON puro até `; // fim do
// ENSINO`). Pedido do Pedro (jogando a s2): o jogador tem de ter VISTO, antes da s2, uma porta com a lanterna num gancho em cima e a frase do lintel
// acesa por ela. No tablado: a PORTA DE SAÍDA (oeste) com a lanterna da obra no gancho e a frase acesa; a PORTA EMPAREDADA (norte, no meio), o mesmo
// arco, com o gancho vazio e o lintel no escuro (a frase existe e não se vê). Os dois ganchos são casas de ARGOLA (como todo gancho do capítulo): quem
// troca a lanterna de gancho vê uma frase apagar e a outra aparecer. FORA DO PUZZLE da sala: nenhuma coisa nem casa do bloco SALA é de argola (o
// colar não deixa trocar com elas), e a saída fica aberta com a frase acesa ou não. A frase da s2 e o que a s2 pede não aparecem aqui.
// (L1: o gancho em cima da porta de saída, oeste, sobre a frase do lintel; L2: o da porta emparedada, no meio do norte do tablado; a LANTERNA: a da
// obra, a mesma da s2, acesa e fechada. `n` = para onde a parede olha)
const ENSINO = {
  "casas": [
    {"id": "L1", "especie": "coisa", "colar": "argola", "p": [-7.8, 4.4, -14.0], "n": [1, 0], "porta": "saida"},
    {"id": "L2", "especie": "coisa", "colar": "argola", "p": [0.0, 4.4, -17.55], "n": [0, 1], "porta": "emparedada"}
  ],
  "coisas": [{"id": "LANTERNA", "colar": "argola"}],
  "inicio": {"L1": "LANTERNA"},
  "frases": {"L1": ["porta", "abrir", "conf"], "L2": ["porta", "escuro"]},
  "fraseY": 3.22,
  "emparedada": {"x": 0.0}
}; // fim do ENSINO

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = 7; // o teto (a planta: o chão a -62, o teto a -55)
const L = 1.15; // o lado da pedra quadrada
const TB = { r: 0.5, h: 0.8 }; // o tambor
const FOSSO = { z0: -11, z1: -8.5, fundo: -3 };
const PASS = { x0: -0.6, x1: 0.6 }; // a passarela (a largura dos buracos)
const BURACO: Record<string, [number, number]> = { h1: [-9.75, -8.5], h2: [-11, -9.75] }; // de z a z
const NICHO = { w: 1.25, h: 1.25 }; // a boca de um berço na parede
// a rocha (do chão ao teto): o canto sudoeste, o esporão norte da chegada, os dois esporões leste (a fenda entre eles) e o penedo
const ROCHA = {
  sw: { x0: X0, z0: -5.8, x1: -1.6, z1: Z1 },
  n: { x0: -1.6, z0: -5.8, x1: 1.6, z1: -4.2 },
  e1: { x0: 1.6, z0: -1.7, x1: 4.0, z1: Z1 },
  e2: { x0: 1.6, z0: -5.8, x1: 4.0, z1: -2.9 },
};
const PENEDO = { x0: 5.0, z0: -4.0, x1: X1, z1: -0.6 };
// a boca da cabine (a do poço da viagem, viagemArte.ts: 2,2 × 2,5 m), no meio da parede sul da chegada
const BOCA = { x: SALA.mundo.entrada.x, w: 2.2, h: 2.5 };
type Tipo = 'nicho' | 'chao' | 'buraco' | 'redondo';
// como cada casa é feita no mundo: o tipo e, nos berços de parede, para onde a parede olha
const FEITIO: Record<string, { tipo: Tipo; n?: [number, number] }> = {
  g: { tipo: 'chao' },
  c1: { tipo: 'nicho', n: [0, 1] },
  c2: { tipo: 'nicho', n: [-1, 0] },
  a1: { tipo: 'nicho', n: [0, -1] },
  a2: { tipo: 'nicho', n: [-1, 0] },
  h1: { tipo: 'buraco' },
  h2: { tipo: 'buraco' },
  t1: { tipo: 'chao' },
  t2: { tipo: 'chao' },
  r1: { tipo: 'redondo' },
  r2: { tipo: 'redondo' },
};

export function buildC4PedraSolta(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const CP = (id: string) => SALA.casas.find((c) => c.id === id)!;
  const rochas: THREE.BufferGeometry[] = []; // (as massas de rocha bruta: um desenho só, no fim)
  const gotas: { x: number; z: number; yTop: number; yBot: number; period: number; phase: number; anel: boolean }[] = []; // (as gotas do teto)
  // o nicho de cada berço de parede (para dentro da rocha, atrás da boca)
  // (a face da rocha é a do meio da pedra, menos no a2, em que a pedra fica 0,1 m para dentro da sala e a face é a parede leste, x 8; o nicho vai
  // da face até o fundo da pedra e mais 7 cm)
  const nichoDe = (id: string) => {
    const c = CP(id);
    const [nx, nz] = FEITIO[id].n!;
    const face = nx !== 0 ? (id === 'a2' ? X1 : c.p[0]) : c.p[2];
    const fundoPedra = nx !== 0 ? c.p[0] - nx * (L / 2) : c.p[2] - nz * (L / 2);
    const d = Math.abs(fundoPedra - face) + 0.07;
    const [a, b] = [face, face - (nx !== 0 ? nx : nz) * d].sort((u, v) => u - v);
    if (nx !== 0) return { x0: a, x1: b, z0: c.p[2] - NICHO.w / 2, z1: c.p[2] + NICHO.w / 2, h: NICHO.h, d };
    return { x0: c.p[0] - NICHO.w / 2, x1: c.p[0] + NICHO.w / 2, z0: a, z1: b, h: NICHO.h, d };
  };

  // ══ O CHÃO, O FOSSO E O TETO ══
  kit.add(floorPlane(X0, X1, FOSSO.z1, Z1, 0, M.rockFloor, ST)); // o chão de rocha (a chegada, a fenda, o leste e o norte da rocha)
  kit.add(floorPlane(X0, X1, Z0, FOSSO.z0, 0, M.slabs, 2 * ST)); // o tablado do templo
  kit.add(floorPlane(X0, X1, FOSSO.z0, FOSSO.z1, FOSSO.fundo, M.rockFloor, ST)); // o fundo do fosso (3 m abaixo)
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (§248: a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, `tetoRocha`, mais abaixo)
    kit.add(c);
  }
  // as paredes do fosso: a beira do chão de rocha (a sul) e a frente do tablado (a norte), e o oeste embaixo da parede da porta
  solido(B, M.rock, boxes, rects, X0, FOSSO.fundo - 0.2, FOSSO.z1, X1, -0.002, FOSSO.z1 + 1.0, { rect: false });
  solido(B, M.dressed, boxes, rects, X0, FOSSO.fundo - 0.2, FOSSO.z0 - 1.0, X1, -0.002, FOSSO.z0, { rect: false });
  solido(B, M.rock, boxes, rects, X0 - 0.6, FOSSO.fundo - 0.2, FOSSO.z0, X0, 0, FOSSO.z1, { rect: false });

  // ══ A ROCHA: o canto sudoeste (com o berço a1), o esporão norte da chegada (c1), os esporões leste (c2; a fenda entre eles), o penedo ══
  rochaComNicho(B, M.rock, boxes, rects, ROCHA.sw, H, nichoDe('a1'));
  rochaComNicho(B, M.rock, boxes, rects, ROCHA.n, H, nichoDe('c1'));
  rochaComNicho(B, M.rock, boxes, rects, ROCHA.e1, H, nichoDe('c2'));
  rochaComNicho(B, M.rock, boxes, rects, ROCHA.e2, H);
  // (o penedo: a caixa do dado e o obstáculo de sempre; a malha é uma massa de rocha bruta do chão ao teto, um palmo para dentro da caixa)
  boxes.push({ min: V(PENEDO.x0, 0, PENEDO.z0), max: V(PENEDO.x1, H, PENEDO.z1) });
  rects.push([PENEDO.x0, PENEDO.z0, PENEDO.x1, PENEDO.z1, H]);
  rochas.push(rockMass({ x: (PENEDO.x0 + PENEDO.x1) / 2 + 0.05, y: H / 2, z: (PENEDO.z0 + PENEDO.z1) / 2, w: PENEDO.x1 - PENEDO.x0 - 0.1, h: H + 0.4, d: PENEDO.z1 - PENEDO.z0 - 0.12, seed: 4111, amp: 0.1, freq: 1.2, round: 0.32, cell: 0.4 }));
  // a parede leste (rocha, do fundo do fosso ao teto; o berço a2 nela) e a norte; a sul do chão de rocha (o leste da fenda)
  rochaComNicho(B, M.rock, boxes, rects, { x0: X1, z0: Z0, x1: X1 + 0.6, z1: Z1 }, H, nichoDe('a2'), FOSSO.fundo - 0.2);
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0);
  solido(B, M.rock, boxes, rects, 4.0, 0, Z1, X1 + 0.6, H, Z1 + 0.6);
  // A PAREDE SUL DA CHEGADA, com a boca da cabine: planos de um lado só, logo dentro da sala (o poço da viagem é do motor e fica atrás dela, de z 0
  // a 3,5: nada da sala entra nele; viagemArte.ts). Os dois lados da boca e a verga
  {
    const bx0 = BOCA.x - BOCA.w / 2;
    const bx1 = BOCA.x + BOCA.w / 2;
    const face = (a: number, b: number, y0: number, y1: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), M.rock);
      m.rotation.y = Math.PI;
      m.position.set((a + b) / 2, (y0 + y1) / 2, -0.012);
      kit.add(m);
    };
    face(ROCHA.n.x0, bx0, 0, H);
    face(bx1, ROCHA.n.x1, 0, H);
    face(bx0, bx1, BOCA.h, H);
    rects.push([ROCHA.n.x0, -0.05, bx0, 0.4], [bx1, -0.05, ROCHA.n.x1, 0.4]);
    boxes.push({ min: V(ROCHA.n.x0, 0, -0.012), max: V(bx0, H, 0.4) }, { min: V(bx1, 0, -0.012), max: V(ROCHA.n.x1, H, 0.4) }, { min: V(bx0, BOCA.h, -0.012), max: V(bx1, H, 0.4) });
    // (a boca da cabine fica fechada para quem anda: entra-se nela pela ação «Entrar na cabine», §271; a chegada anda sozinha)
    rects.push([bx0, -0.05, bx1, 0.4]);
    boxes.push({ min: V(bx0, 0, -0.012), max: V(bx1, BOCA.h, 0.4) });
    // o poço sem a cabine (quem chega por `?ir=` ou por um jogo carregado): um vão de rocha escura atrás da boca, um palmo FORA do poço da viagem
    // (os planos ficam atrás das paredes dele quando ele está lá)
    const poco = (w: number, x: number, z: number, ry: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.5), M.rock);
      m.rotation.y = ry;
      m.position.set(x, 1.9, z);
      m.userData.noPlan = true;
      m.userData.noCollide = true;
      kit.group.add(m);
    };
    poco(3.9, BOCA.x, 3.62, Math.PI);
    poco(3.6, BOCA.x - 1.87, 1.8, Math.PI / 2);
    poco(3.6, BOCA.x + 1.87, 1.8, -Math.PI / 2);
  }

  // ══ A PASSARELA: as vigas dos lados e a do meio (o colar quadrado dos dois buracos) e o apoio embaixo (onde a pedra assenta) ══
  for (const s of [-1, 1]) {
    solido(B, M.collar, boxes, rects, s < 0 ? PASS.x0 - 0.14 : PASS.x1, -0.32, FOSSO.z0, s < 0 ? PASS.x0 : PASS.x1 + 0.14, 0, FOSSO.z1, { rect: false });
    solido(B, M.iron, boxes, rects, s * 0.42 - 0.05, -1.3, FOSSO.z0, s * 0.42 + 0.05, -1.17, FOSSO.z1, { rect: false });
  }
  solido(B, M.collar, boxes, rects, PASS.x0, -0.32, -9.8, PASS.x1, 0, -9.7, { rect: false });
  // (os pilares do apoio, no fundo do fosso)
  for (const z of [-8.75, -9.75, -10.75]) for (const s of [-1, 1]) solido(B, M.dressed, boxes, rects, s * 0.42 - 0.1, FOSSO.fundo, z - 0.1, s * 0.42 + 0.1, -1.3, z + 0.1, { rect: false });

  // ══ OS COLARES das casas: os berços de parede (a moldura e o fundo escuro), os encaixes do chão, as bases redondas ══
  for (const c of SALA.casas) {
    const f = FEITIO[c.id];
    if (f.tipo === 'nicho') {
      const n = nichoDe(c.id);
      const [nx, nz] = f.n!;
      // (a boca do nicho, na face da rocha)
      const bx = nx !== 0 ? (nx < 0 ? n.x0 : n.x1) : c.p[0];
      const bz = nz !== 0 ? (nz > 0 ? n.z1 : n.z0) : c.p[2];
      colarNicho(B, M, kit.group, bx, bz, nx, nz, NICHO.w, NICHO.h, n.d, boxes, rects);
    } else if (f.tipo === 'chao') {
      if (c.id === 'g') colarChao(B, M, c.p[0], c.p[2], 1.22);
      else {
        // (o berço da beira do tablado: o colar de três lados, aberto para o fosso)
        const t = 0.12;
        const Lc = 1.22;
        B.stone(Lc + 2 * t, 0.1, t, M.collar, c.p[0], 0.05, c.p[2] - Lc / 2 - t / 2);
        for (const s of [-1, 1]) B.stone(t, 0.1, FOSSO.z0 - (c.p[2] - Lc / 2), M.collar, c.p[0] + s * (Lc / 2 + t / 2), 0.05, (c.p[2] - Lc / 2 + FOSSO.z0) / 2);
      }
    } else if (f.tipo === 'redondo') colarRedondo(kit.group, M, c.p[0], c.p[2], TB.r + 0.05);
  }

  // ══ AS COISAS: as duas pedras quadradas e o tambor ══
  const obj: Record<string, THREE.Group> = {
    P1: pedraQuadrada(M, L, 1),
    P2: pedraQuadrada(M, L, 2),
    TAMBOR: tambor(M, TB.r, TB.h),
  };
  for (const g of Object.values(obj)) kit.group.add(g);
  // a caixa do dado de cada coisa (anda com ela)
  const caixaDe: Record<string, Box> = Object.fromEntries(Object.keys(obj).map((k) => [k, { min: V(0, -99, 0), max: V(0, -99, 0) }]));

  // ══ A PORTA (oeste do tablado, para a s2: sala de espaço, aberta desde o começo) ══
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  door.setOpen(1);

  // ══ O ENSINO (fora do puzzle; o bloco ENSINO, acima): a porta de saída com a LANTERNA da obra no gancho de cima e a frase do lintel acesa; a PORTA
  // EMPAREDADA do tablado, igual, com o gancho vazio e o lintel no escuro. A frase só aparece com a lanterna em cima (como na s2) ══
  const FZ_T = Z0 + 0.25; // (a face da parede de cantaria do tablado; a mesma da arte, abaixo)
  {
    // a porta emparedada: o mesmo arco das portas (o aro de pedra lavrada, a pedra da chave) e o vão tapado de pedra bruta, 0,2 m para dentro; a
    // verga lisa em cima tapa o trecho em que a cornija caiu (a frase fica nela)
    const ax = ENSINO.emparedada.x;
    const R2 = DW + 0.3;
    const aro = new THREE.Shape();
    aro.moveTo(-R2, 0);
    aro.lineTo(-R2, DH);
    aro.absarc(0, DH, R2, Math.PI, 0, true);
    aro.lineTo(R2, 0);
    aro.lineTo(DW, 0);
    aro.lineTo(DW, DH);
    aro.absarc(0, DH, DW, 0, Math.PI, false);
    aro.lineTo(-DW, 0);
    aro.closePath();
    const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(aro, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }), M.dressed);
    rm.position.set(ax, 0, FZ_T);
    kit.add(rm);
    const vao = new THREE.Shape();
    vao.moveTo(-DW, 0);
    vao.lineTo(-DW, DH);
    vao.absarc(0, DH, DW, Math.PI, 0, true);
    vao.lineTo(DW, 0);
    vao.closePath();
    // (cenógrafo, §246) o fundo do vão é a ARGAMASSA velha (mais clara que a pedra): entre as pedras brutas, ela desenha as juntas
    const argamassa = new THREE.MeshLambertMaterial({ color: 0x57524b });
    const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(vao, { depth: 0.1, bevelEnabled: false, curveSegments: 12 }), argamassa);
    tm.position.set(ax, 0, FZ_T);
    kit.add(tm);
    // A PORTA EMPAREDADA, a arte fina (cenógrafo, 20/12, §246): quem tapou não era pedreiro do templo. Pedra BRUTA, em fiadas tortas, de tamanhos
    // desencontrados, cada uma saindo um pouco da argamassa; a fiada de baixo mais grossa, as de cima menores (a mão já cansada), e o arco tapado
    // com lascas. Ficou o que diz que ali era porta: os dois GONZOS de ferro na ombreira oeste (a folha foi arrancada; a ferrugem escorreu), a
    // SOLEIRA gasta no pé, e a argamassa que pingou ao pé do muro.
    {
      let s = 4171;
      const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
      const z0 = FZ_T + 0.1; // (a face do fundo)
      const meia = (y: number) => (y <= DH ? DW : Math.sqrt(Math.max(0, DW * DW - (y - DH) * (y - DH)))); // a meia largura do vão na altura y
      let y = 0.06;
      let fiada = 0;
      while (y < ARCH_TOP - 0.12) {
        const h = Math.max(0.16, (fiada === 0 ? 0.36 : 0.3 - Math.min(0.12, fiada * 0.015)) + (r() - 0.5) * 0.06);
        const yt = Math.min(ARCH_TOP - 0.04, y + h);
        const hw = Math.min(meia(yt), meia(y)) - 0.03;
        if (hw < 0.12) break;
        let x = -hw;
        while (x < hw - 0.06) {
          const w = Math.min(hw - x, 0.24 + r() * 0.32);
          const sai = 0.03 + r() * 0.05;
          const hh = yt - y - 0.035 - r() * 0.03;
          B.stone(w - 0.035, hh, sai + 0.02, M.rock, ax + x + w / 2, y + hh / 2 + 0.01, z0 + sai / 2 - 0.01);
          x += w;
        }
        y = yt;
        fiada++;
      }
      // a soleira gasta, embaixo do muro
      B.stone(2 * DW, 0.05, 0.2, M.dressed, ax, 0.025, FZ_T + 0.2);
      // os gonzos (a folha foi arrancada): o pino, a ponta da ferragem partida, e a ferrugem que escorreu na ombreira
      const ferrugem = new THREE.MeshLambertMaterial({ color: 0x3b2a20 });
      for (const gy of [0.55, 2.05]) {
        B.stone(0.07, 0.16, 0.07, M.iron, ax - DW + 0.03, gy, FZ_T + 0.2);
        B.stone(0.1, 0.05, 0.03, M.iron, ax - DW + 0.1, gy + 0.03, FZ_T + 0.2);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.42), ferrugem);
        f.position.set(ax - DW - 0.004, gy - 0.27, FZ_T + 0.2);
        f.rotation.y = Math.PI / 2;
        f.userData.noCollide = true;
        f.userData.noPlan = true;
        kit.add(f);
      }
      // a argamassa que pingou ao pé (uns montinhos), rente ao muro
      for (const [dx, w] of [[-0.55, 0.22], [0.1, 0.16], [0.62, 0.26]] as const) B.stone(w, 0.04, 0.07, argamassa, ax + dx, 0.07, z0 + 0.1);
    }
    B.stone(0.4, 0.38, 0.34, M.dressed, ax, ARCH_TOP + 0.15, FZ_T + 0.17);
    B.stone(1.9, 0.5, 0.06, M.dressed, ax, ENSINO.fraseY, FZ_T - 0.02);
    rects.push([ax - R2, FZ_T, ax + R2, FZ_T + 0.3]);
    boxes.push({ min: V(ax - R2, 0, FZ_T), max: V(ax + R2, ARCH_TOP + 0.34, FZ_T + 0.34) });
  }
  // os dois ganchos (os da s2), a lanterna (a da s2, com a luz dela) e as duas frases (escondidas: aparecem com a lanterna em cima)
  const ganchoL: Record<string, THREE.Object3D> = {};
  const fraseL: Record<string, Inscription> = {};
  ENSINO.casas.forEach((c, k) => {
    const [nx, nz] = c.n;
    const g = ganchoMalha(M.iron, M.collar);
    const [hx, hz] = [c.p[0] - nx * 0.15, c.p[2] - nz * 0.15];
    g.position.set(hx, c.p[1], hz);
    g.rotation.y = Math.atan2(nx, nz);
    kit.group.add(g);
    ganchoL[c.id] = g;
    const [ex, ez] = [hx + nx * 0.36, hz + nz * 0.36];
    boxes.push({ min: V(Math.min(hx, ex) - 0.05, c.p[1] - 0.1, Math.min(hz, ez) - 0.05), max: V(Math.max(hx, ex) + 0.05, c.p[1] + 0.2, Math.max(hz, ez) + 0.05) });
    const words = (ENSINO.frases as Record<string, string[]>)[c.id];
    fraseL[c.id] = kit.inscribe({ words, x: c.p[0] - nx * 0.17, y: ENSINO.fraseY, z: c.p[2] - nz * 0.17, nx, nz, size: 0.3, hidden: true, plaque: true, age: 0.35, seed: 4160 + k });
  });
  const lanterna = lanternaMalha(M.iron, kit);
  kit.group.add(lanterna);
  const luzL = kit.light(0, 0, 0, 0xffb060, 26);
  const caixaL: Box = { min: V(0, -99, 0), max: V(0, -99, 0) }; // (a caixa da lanterna, para o dado; anda com ela)
  const emL: Record<string, string | null> = {};
  const lidoL: Record<string, number> = {};
  const aplicaL = () => {
    const c = ENSINO.casas.find((q) => emL[q.id] === 'LANTERNA');
    lanterna.visible = !!c;
    if (!c) {
      caixaL.min.set(0, -99, 0);
      caixaL.max.set(0, -99, 0);
      return;
    }
    const [nx, nz] = c.n;
    const w = V(c.p[0] + nx * 0.14, c.p[1], c.p[2] + nz * 0.14);
    lanterna.position.copy(w);
    lanterna.rotation.y = Math.atan2(nx, nz);
    caixaL.min.set(w.x - 0.17, w.y - 0.56, w.z - 0.17);
    caixaL.max.set(w.x + 0.17, w.y + 0.02, w.z + 0.17);
    luzL.pos.set(w.x + nx * 0.4, w.y - 0.33, w.z + nz * 0.4); // (§248: um palmo mais longe da parede: colada nela, a estourava em branco)
  };
  const setLidoL = (id: string, k: number) => {
    lidoL[id] = k;
    const f = fraseL[id];
    f.panels.forEach((_, i) => f.setReveal(i, k));
    f.hidden = k < 0.5;
  };
  const inicioL = () => {
    for (const c of ENSINO.casas) emL[c.id] = (ENSINO.inicio as Record<string, string>)[c.id] ?? null;
    aplicaL();
    for (const c of ENSINO.casas) setLidoL(c.id, emL[c.id] === 'LANTERNA' ? 1 : 0);
  };

  // ══ A ARTE (cenógrafo, 20/12; DESIGN.md §241) ═══════════════════════════════════════════════════════════════════════════════════════════
  // O LUGAR: uma câmara de rocha em que o templo antigo aflora pela primeira vez. A chegada e o chão de rocha são caverna (rocha bruta, seca no
  // alto, molhada embaixo); o FOSSO é obra do templo, com a água parada no fundo, as duas lajes da passarela caídas nela e o líquen grosso na
  // beira da água (a única luz fria de verdade da sala mora ali, embaixo da passarela: o caminho se lê em silhueta contra o frio); o TABLADO é o
  // templo: a parede do fundo de cantaria com pilastras, o topo partido em degraus contra a rocha, a porta oeste entre duas pilastras. Um seco,
  // o outro molhado; um bruto, o outro feito. O FOCO de cada trecho é o do puzzle: na chegada, a pedra clara na fenda e o berço vazio; no chão de
  // rocha, os dois buracos da passarela contra o brilho do fosso; no tablado, a pedra no berço da beira. Nada de decoração no caminho dos
  // arremessos, nada claro (o claro é das coisas e dos colares), nada redondo solto, nada pendurado.
  // (§248) a LUZ FRIA: o líquido que brilha e o cristal (luzfria.ts), no lugar do líquen. O que ela evita: as casas (1,3 m: o ✕ é verde), os
  // ganchos e as frases do ensino da lanterna (1,6 m)
  const lf = criaLuzFria({
    seed: 4121,
    longe: [
      ...SALA.casas.map((c) => [c.p[0], c.p[1], c.p[2], 1.3] as [number, number, number, number]),
      ...ENSINO.casas.flatMap((c) => [[c.p[0], c.p[1], c.p[2], 1.6], [c.p[0], ENSINO.fraseY, c.p[2], 1.6]] as [number, number, number, number][]),
    ],
  });
  const nW = V(1, 0, 0);
  const nE = V(-1, 0, 0);
  const nN = V(0, 0, 1); // (a parede do norte de um trecho: olha para o sul)
  const nS = V(0, 0, -1);
  const nUp = V(0, 1, 0);

  // ── A CHEGADA: a boca da cabine é um portal do templo (o poço da viagem acaba em cantaria: viagemArte.ts), com as ombreiras gastas e a verga;
  // a água do poço escorre pela rocha do oeste até o chão, e alguém que esperou aqui deixou uma tigela embaixo da gota ──
  {
    const bx0 = BOCA.x - BOCA.w / 2;
    const bx1 = BOCA.x + BOCA.w / 2;
    const sai = 0.1; // (o quanto o portal sai da rocha)
    // as ombreiras (a do leste mais estreita: encosta no berço c2) e a verga, de pedra lavrada escura; a soleira gasta no chão
    B.stone(0.3, BOCA.h, sai, M.dressed, bx0 - 0.15, BOCA.h / 2, -0.012 - sai / 2);
    B.stone(0.17, BOCA.h, sai, M.dressed, bx1 + 0.085, BOCA.h / 2, -0.012 - sai / 2);
    B.stone(BOCA.w + 0.62, 0.42, sai + 0.04, M.dressed, BOCA.x - 0.07, BOCA.h + 0.21, -0.012 - (sai + 0.04) / 2);
    B.stone(BOCA.w + 0.3, 0.035, 0.34, M.dressed, BOCA.x, 0.0175, -0.17);
    boxes.push({ min: V(bx0 - 0.3, 0, -0.13), max: V(bx0, BOCA.h, 0) }, { min: V(bx1, 0, -0.13), max: V(bx1 + 0.17, BOCA.h, 0) }, { min: V(BOCA.x - 0.07 - (BOCA.w + 0.62) / 2, BOCA.h, -0.16), max: V(BOCA.x - 0.07 + (BOCA.w + 0.62) / 2, BOCA.h + 0.42, 0) });
    rects.push([bx0 - 0.3, -0.13, bx0, 0.4], [bx1, -0.13, bx1 + 0.17, 0.4]);
    // o escorrido do oeste (a água que desce do poço pela rocha) e a umidade no pé
    // (§248) a racha alta na rocha do oeste: o cacho de cristal na boca dela, e o líquido que sai embaixo dele e desce até o chão (a poça no pé)
    lf.cacho(V(ROCHA.n.x0, 4.75, -2.3), nW, 0.55, { deitado: 0.3 });
    lf.fio(V(ROCHA.n.x0, 4.6, -2.3), V(ROCHA.n.x0, 0.06, -2.75), nW, { poca: 0.2, chao: 0.004 });
    kit.damp(ROCHA.n.x0, 0.05, -2.55, 1, 0, 1.4);
    // a tigela (barro escuro, lascada) com um dedo de água, e a gota que cai nela; um toco de vela apagado ao lado
    const tg = V(ROCHA.n.x0 + 0.32, 0, -2.55);
    // (tudo no lote da sala: o barro no material da madeira, que tem a mesma cor; a água no fundo escuro dos nichos; a cera no tom do colar)
    const barro = new THREE.MeshLambertMaterial({ color: 0x4a3a2c }); // (o barro escuro da tigela: a madeira da obra ganhou veio, §247)
    const tig = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.085, 0.09, 9, 1, false), barro);
    tig.position.set(tg.x, 0.045, tg.z);
    B.add(tig);
    const ag = new THREE.Mesh(new THREE.CircleGeometry(0.115, 9), M.dark);
    ag.rotation.x = -Math.PI / 2;
    ag.position.set(tg.x, 0.088, tg.z);
    B.add(ag);
    // (§248) o que pinga na tigela é o líquido que brilha (a gota sai de um cacho miúdo no teto, em cima dela): quem esperou aqui juntou luz
    lf.poca(tg.x, 0.086, tg.z, 0.105);
    lf.cacho(V(tg.x, H, tg.z), V(0, -1, 0), 0.32, { quantos: 3 });
    B.stone(0.05, 0.07, 0.05, M.collar, tg.x + 0.2, 0.035, tg.z - 0.16); // (o toco de vela: cera velha)
    kit.contact(tg.x, tg.z, 0.5);
    gotas.push({ x: tg.x, z: tg.z, yTop: H - 0.3, yBot: 0.07, period: 4.1, phase: 0.6, anel: false });
  }

  // ── O FOSSO: a água parada no fundo, as duas lajes da passarela caídas nela, o líquen grosso na beira da água e a ÚNICA luz fria ──
  const AGUA_Y = FOSSO.fundo + 0.16;
  const agua = superficie(kit, {
    geo: aguaDeitada(X0, X1, FOSSO.z0, FOSSO.z1, AGUA_Y),
    flow: [0, 0],
    turb: 0.08,
    scale: 1.6,
    deep: 0x040807,
    lit: 0x143a2a, // (§248: o líquido que brilha desce pelas paredes e se mistura na água parada: ela tem um fundo verde-cobre)
    env: 0x1c3e30,
    f0: 0.3,
    turva: 3,
  });
  {
    // as lajes caídas (cada uma partida em duas, tortas, meio afundadas), embaixo dos buracos
    const laje = (x: number, z: number, w: number, d: number, rx: number, rz: number, ry: number) => {
      const m = new THREE.Mesh(caixaM(w, 0.22, d, x * 13 + z), M.dressed);
      m.position.set(x, FOSSO.fundo + 0.1, z);
      m.rotation.set(rx, ry, rz);
      B.add(m);
    };
    laje(-0.2, -8.95, 0.62, 0.95, 0.35, 0.12, 0.2);
    laje(0.35, -9.4, 0.55, 0.7, -0.18, -0.3, -0.4);
    laje(-0.15, -10.3, 0.9, 0.6, 0.25, 0.22, 0.9);
    laje(0.3, -10.7, 0.5, 0.55, -0.4, 0.1, 0.3);
    // (no fundo do fosso só se cai: o escuro leva de volta; mesmo assim as lajes caídas são sólidas)
    rects.push([-0.75, -11.0, 0.75, -8.5, FOSSO.fundo + 0.42]);
    boxes.push({ min: V(-0.75, FOSSO.fundo, -11.0), max: V(0.75, FOSSO.fundo + 0.42, -8.5) });
    // o líquen: a FAIXA da linha d'água nas duas paredes do fosso e na do oeste (densa rente à água, rareando para cima), umas colônias mais
    // acima (menos quanto mais alto) e o pé de cada pilar do apoio (§247: antes, ~130 manchas soltas espalhadas por igual)
    // (§248) a LUZ FRIA do fosso: a CROSTA de cristal miúdo na linha d'água de antes (a água baixou e o líquido secou na pedra, um palmo acima
    // dela), os FIOS que descem da beira até a água, e o CACHO GRANDE que sai da água ao lado das lajes caídas (é a fonte da luz fria da sala)
    lf.crosta(V(X0 + 0.3, AGUA_Y + 0.3, FOSSO.z1), V(X1 - 0.3, AGUA_Y + 0.3, FOSSO.z1), nS, { tam: 0.22, passo: 0.6, falhas: 0.4 });
    lf.crosta(V(X0 + 0.3, AGUA_Y + 0.3, FOSSO.z0), V(X1 - 0.3, AGUA_Y + 0.3, FOSSO.z0), nN, { tam: 0.22, passo: 0.6, falhas: 0.4 });
    lf.crosta(V(X0, AGUA_Y + 0.3, FOSSO.z0 + 0.2), V(X0, AGUA_Y + 0.3, FOSSO.z1 - 0.2), nW, { tam: 0.22, passo: 0.6, falhas: 0.3 });
    for (const [x, sul] of [[-5.3, true], [3.8, true], [-2.9, false], [5.6, false]] as const) lf.fio(V(x, -0.1, sul ? FOSSO.z1 : FOSSO.z0), V(x + 0.15, AGUA_Y + 0.02, sul ? FOSSO.z1 : FOSSO.z0), sul ? nS : nN, { w: 0.12 });
    lf.cacho(V(-2.35, AGUA_Y - 0.05, -9.95), nUp, 1.0, { quantos: 6, abre: 0.7 });
    lf.cacho(V(2.7, AGUA_Y - 0.05, -10.4), nUp, 0.55, { quantos: 4 });
    // as gotas do teto na água (cada uma com a sua ponta de rocha)
    gotas.push({ x: 5.3, z: -9.4, yTop: H - 1.1, yBot: AGUA_Y, period: 3.3, phase: 0.2, anel: true }, { x: -4.7, z: -10.2, yTop: H - 0.9, yBot: AGUA_Y, period: 5.2, phase: 2.1, anel: true });
    // (os cachos miúdos na ponta de cada ponta de rocha: é de lá que a gota se solta)
    lf.cacho(V(5.3, H - 1.08, -9.4), V(0, -1, 0), 0.26, { quantos: 3 });
    lf.cacho(V(-4.7, H - 0.88, -10.2), V(0, -1, 0), 0.24, { quantos: 3 });
    rochas.push(estalactite(5.3, -9.4, H, 1.3, 4141), estalactite(-4.7, -10.2, H, 1.1, 4142, 0.5));
  }
  // A ÚNICA LUZ FRIA da sala: embaixo da passarela, perto da água e do líquen mais denso (a passarela e os buracos em silhueta contra ela)
  kit.light(-1.8, AGUA_Y + 1.1, -9.75, 0x56b884, 16); // (§247: um metro para o oeste: colada nas lajes caídas, ela as estourava em verde-claro)

  // ── O CHÃO DE ROCHA: o pé molhado das paredes (o líquen sobe pouco), o entulho nos cantos, nunca no caminho nem perto de um berço ──
  {
    // a beira do fosso, do lado do chão de rocha: a umidade sobe da água (umas colônias só, onde a beira é mais baixa)
    // (§248) a crosta miúda na beira do fosso, só nos cantos (longe do caminho); o líquido que desce a parede leste ao norte do penedo, saindo
    // de um cacho numa racha alta
    lf.crosta(V(-7.7, 0.0, FOSSO.z1 + 0.25), V(-5.8, 0.0, FOSSO.z1 + 0.25), nUp, { tam: 0.16, passo: 0.45, falhas: 0.35 });
    lf.cacho(V(X1, 5.0, -4.9), nE, 0.5, { deitado: 0.3 });
    lf.fio(V(X1, 4.85, -4.9), V(X1, 0.06, -5.25), nE, { w: 0.13, poca: 0.18, chao: 0.004 });
    lf.cacho(V(-3.6, H - 1.42, -7.3), V(0, -1, 0), 0.36, { quantos: 4 });
    kit.damp(PENEDO.x0, 0.05, -2.6, -1, 0, 1.3);
    entulho(B, M.dressed, 4151, 6.4, -5.5, 7.8, -4.35, 7);
    entulho(B, M.dressed, 4152, -7.8, -6.5, -6.6, -6.0, 5);
    entulho(B, M.dressed, 4153, -3.1, -6.45, -2.0, -6.0, 4);
    for (const [x0, z0, x1, z1] of [[6.4, -5.5, 7.8, -4.35], [-7.8, -6.5, -6.6, -6.0], [-3.1, -6.45, -2.0, -6.0]]) boxes.push({ min: V(x0 - 0.2, 0, z0 - 0.2), max: V(x1 + 0.2, 0.24, z1 + 0.2) });
    for (const [x, z, w] of [[7.1, -4.9, 1.6], [-7.2, -6.25, 1.3], [-2.55, -6.2, 1.1]] as const) kit.contact(x, z, w, 0.8);
    rochas.push(estalactite(-3.6, -7.3, H, 1.6, 4143, 0.8), estalactite(3.2, -6.8, H, 1.0, 4144, 0.5), estalactite(4.5, -1.0, H, 0.9, 4145, 0.45));
  }

  // ── O TABLADO: o templo. A parede do fundo de cantaria com as pilastras, a cornija e o topo partido em degraus contra a rocha; a porta oeste
  // entre duas pilastras; o caminho gasto da passarela até a porta; a água que vaza pela parede do fundo ──
  {
    const FZ = Z0 + 0.25; // (a face da parede de cantaria, encostada na rocha)
    solido(B, M.dressed, boxes, rects, X0, 0, Z0 - 0.01, X1, 3.2, FZ);
    // a cornija (partida num trecho: caiu com o topo)
    B.stone(5.6, 0.22, 0.34, M.dressed, -4.9, 3.31, FZ + 0.1);
    B.stone(6.2, 0.22, 0.34, M.dressed, 3.9, 3.31, FZ + 0.1);
    // o topo partido: as fiadas que sobraram em cima da cornija, em degraus (mais alto no oeste, quase nada no leste, onde a rocha cedeu)
    topoPartido(B, M.dressed, { eixo: 'x', a0: X0, a1: X1, c: FZ - 0.14, prof: 0.28, y0: 3.42, alto: (t) => Math.max(0, 6.5 - 9 * t + 2.2 * Math.sin(t * 17)) });
    // as pilastras (a do meio-leste quebrada: o pedaço dela está no chão)
    for (const [x, q] of [[-5.6, 0], [-1.9, 0], [1.9, 2.1], [5.6, 0]] as const) {
      pilastra(B, M, x, FZ, 0, 1, 3.2, q ? { quebra: q, boxes } : { boxes });
      rects.push([x - 0.4, FZ, x + 0.4, FZ + 0.34]);
    }
    entulho(B, M.dressed, 4154, 1.2, FZ + 0.3, 3.0, FZ + 1.1, 8);
    { const m = new THREE.Mesh(caixaM(0.62, 0.55, 0.2, 5), M.dressed); m.position.set(2.6, 0.12, FZ + 0.9); m.rotation.set(1.45, 0.5, 0.1); B.add(m); }
    entulho(B, M.dressed, 4155, 4.2, FZ + 0.3, 7.6, FZ + 0.9, 7);
    // (o pedaço da pilastra e o entulho dela: o jogador contorna, o dado bate)
    rects.push([1.0, FZ + 0.15, 3.15, FZ + 1.25, 0.4]);
    boxes.push({ min: V(1.0, 0, FZ + 0.15), max: V(3.15, 0.4, FZ + 1.25) }, { min: V(4.0, 0, FZ + 0.1), max: V(7.8, 0.24, FZ + 1.1) });
    kit.contact(2.2, FZ + 0.7, 2.4, 1.0);
    kit.contact(5.9, FZ + 0.55, 3.2, 0.8);
    // a porta oeste entre duas pilastras
    for (const z of [SALA.mundo.saida.z - 1.75, SALA.mundo.saida.z + 1.75]) {
      pilastra(B, M, X0, z, 1, 0, 3.6, { w: 0.5, boxes });
      rects.push([X0, z - 0.35, X0 + 0.32, z + 0.35]);
    }
    // a água que vaza pela parede do fundo (no oeste, onde as fiadas sobem mais), o pé molhado, a poça e a gota
    // (§248) o cacho na quebra do topo, onde a rocha encontra a cantaria; o líquido desce a parede e junta numa poça no pé; e a crosta em
    // cima da cornija do oeste (onde ele escorreu um dia e secou)
    lf.cacho(V(-4.0, 5.68, FZ), nN, 0.6, { deitado: 0.3 });
    lf.fio(V(-4.0, 5.5, FZ), V(-4.1, 0.06, FZ), nN, { w: 0.15 });
    kit.damp(-4.1, 0.05, FZ, 0, 1, 1.6);
    lf.poca(-4.1, 0.004, FZ + 0.55, 0.5);
    lf.cacho(V(-4.05, H, FZ + 0.7), V(0, -1, 0), 0.3, { quantos: 3 });
    lf.crosta(V(-7.4, 3.42, FZ + 0.12), V(-5.4, 3.42, FZ + 0.12), nUp, { tam: 0.24, passo: 0.4, falhas: 0.2 });
    gotas.push({ x: -4.05, z: FZ + 0.7, yTop: H - 0.4, yBot: 0.02, period: 6.3, phase: 3.3, anel: false });
    // o caminho gasto: da passarela à porta
    kit.wear([[0, FOSSO.z0 - 0.3], [-2.6, -12.6], [-5.6, -13.7], [X0 + 0.6, SALA.mundo.saida.z]], 1.0);
    // a frente do tablado (a parede de cantaria do fosso): a umidade sobe da água
    kit.damp(-5.0, -2.2, FOSSO.z0, 0, 1, 1.8);
    kit.damp(5.4, -2.3, FOSSO.z0, 0, 1, 1.6);
  }
  // (a mesma beira do lado do tablado)

  kit.add(mergeInto(rochas, M.rockVein));
  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  // (§248) O TETO DE ROCHA: sobe até ~1,1 m entre os blocos de rocha (que vão até o teto e o seguram), preso nas pontas de rocha e nas gotas
  {
    const R = (b: { x0: number; z0: number; x1: number; z1: number }) => [b.x0, b.z0, b.x1, b.z1] as [number, number, number, number];
    const teto = tetoRocha({
      x0: X0,
      x1: X1,
      z0: Z0,
      z1: Z1,
      y: H,
      seed: 4171,
      sobe: 1.1,
      cheios: [R(ROCHA.sw), R(ROCHA.n), R(ROCHA.e1), R(ROCHA.e2), R(PENEDO)],
      fixos: [[5.3, -9.4, 1.0], [-4.7, -10.2, 0.9], [-3.6, -7.3, 1.2], [3.2, -6.8, 0.9], [4.5, -1.0, 0.9], [ROCHA.n.x0 + 0.32, -2.55, 0.8], [-4.05, Z0 + 0.95, 0.8]],
    });
    kit.group.add(malhaTeto(teto, M.rockTeto));
  }
  // as gotas: as do fosso fazem anel na água; as outras caem na tigela e na poça (só o pingo)
  const semAnel = { anel() {}, update() {}, dispose() {}, mesh: null } as unknown as Superficie;
  const gFosso = gotejo(kit, agua, gotas.filter((g) => g.anel), undefined, corLiquido.gota); // (§248: as gotas são do líquido que brilha)
  const gSeco = gotejo(kit, semAnel, gotas.filter((g) => !g.anel), undefined, corLiquido.gota);

  // ══ O ESTADO: o que há em cada casa ══
  const em: Record<string, string | null> = {};
  let solved = false;
  let falling = false;
  const poe = (coisa: string, casa: string | null) => {
    const g = obj[coisa];
    const bx = caixaDe[coisa];
    if (!casa) {
      g.visible = false;
      bx.min.set(0, -99, 0);
      bx.max.set(0, -99, 0);
      return;
    }
    const c = CP(casa);
    g.visible = true;
    g.position.set(c.p[0], c.p[1], c.p[2]);
    const h = coisa === 'TAMBOR' ? TB.r : L / 2;
    const hy = coisa === 'TAMBOR' ? TB.h / 2 : L / 2;
    bx.min.set(c.p[0] - h, c.p[1] - hy, c.p[2] - h);
    bx.max.set(c.p[0] + h, c.p[1] + hy, c.p[2] + h);
  };
  const aplica = () => {
    const onde: Record<string, string | null> = { P1: null, P2: null, TAMBOR: null };
    for (const [casa, coisa] of Object.entries(em)) if (coisa) onde[coisa] = casa;
    for (const [coisa, casa] of Object.entries(onde)) poe(coisa, casa);
  };
  const poeInicio = () => {
    for (const c of SALA.casas) em[c.id] = (SALA.inicio.em as Record<string, string>)[c.id] ?? null;
    aplica();
    inicioL();
    falling = false;
  };
  poeInicio();
  const cheio = (id: string) => !!em[id];

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): todas de coisa; o colar diz o que cabe. O alvo é a pedra + 0,1 m (a caixa) ══
  const casas: Casa[] = SALA.casas.map((c) => {
    const f = FEITIO[c.id];
    const red = f.tipo === 'redondo';
    const h = red ? TB.r + 0.1 : L / 2 + 0.1;
    // (enigmista, 20/12) o encaixe g é a FENDA INTEIRA, de boca a boca (+0,1 m): a pedra fica 0,6 m recuada dentro dela, e do ponto em que a cabine
    // deixa o jogador o dado (raio 0,22) batia na quina da boca e voltava, com a mira grudada na pedra. Agora entrar na boca já é tocar a casa
    const F = SALA.fenda;
    const caixa: [number, number, number, number, number, number] =
      c.id === 'g' ? [F.x0 - 0.1, c.p[1] - h, F.z0 - 0.1, F.x1 + 0.1, c.p[1] + h, F.z1 + 0.1] : red ? [c.p[0] - h, 0, c.p[2] - h, c.p[0] + h, TB.h + 0.1, c.p[2] + h] : [c.p[0] - h, c.p[1] - h, c.p[2] - h, c.p[0] + h, c.p[1] + h, c.p[2] + h];
    const pe = red ? TB.r + 0.3 : L / 2 + 0.3; // (o jogador, raio 0,3, encostado na pedra que viria)
    return {
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      // (o ponto da mira: o meio da pedra; no buraco da passarela, a boca dele, rente ao chão: a mira e o arco vão ao buraco por cima, e o olho
      // o vê do chão de rocha; a caixa continua a da pedra que viria)
      ponto: V(c.p[0], f.tipo === 'buraco' ? 0 : c.p[1], c.p[2]),
      caixa,
      conteudo: () => em[c.id] ?? null,
      // a Casa não tira o chão de ninguém (o buraco em que se está em cima) e não põe pedra em cima de ninguém (o berço em que se está dentro)
      sob: (p) => (f.tipo === 'buraco' ? p.x > PASS.x0 && p.x < PASS.x1 && p.z > BURACO[c.id][0] && p.z < BURACO[c.id][1] : Math.abs(p.x - c.p[0]) < pe && Math.abs(p.z - c.p[2]) < pe),
      corpo: () => (em[c.id] ? [obj[em[c.id]!]] : []),
    };
  });
  // (o ensino) os dois ganchos de argola: o alvo é o gancho e a lanterna que pende nele, como na s2
  for (const c of ENSINO.casas) {
    const [nx, nz] = c.n;
    const [wx, wz] = [c.p[0] + nx * 0.14, c.p[2] + nz * 0.14];
    casas.push({
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      ponto: V(wx, c.p[1] - 0.3, wz),
      caixa: [wx - 0.42, c.p[1] - 0.9, wz - 0.42, wx + 0.42, c.p[1] + 0.22, wz + 0.42],
      conteudo: () => emL[c.id] ?? null,
      corpo: () => [ganchoL[c.id], ...(emL[c.id] ? [lanterna] : [])],
    });
  }

  // o chão: o fosso, menos os buracos da passarela que têm pedra
  const groundY = (x: number, z: number) => {
    if (z < FOSSO.z1 && z > FOSSO.z0) {
      if (x > PASS.x0 && x < PASS.x1) for (const id of ['h1', 'h2']) if (z >= BURACO[id][0] && z <= BURACO[id][1] && cheio(id)) return 0;
      return FOSSO.fundo;
    }
    return 0;
  };

  const estado = () => ({ em: { ...em }, ensino: { ...emL }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__pedrasolta = estado;

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Pedra Solta',
    subtitle: T('Tudo aqui é mais antigo.', 'Everything here is older.', 'Aquí todo es más antiguo.'), // (narrador, 20/12, docs/cap4/textos.md §1: a chegada ao mundo de baixo, mais velho que tudo o que ele viu; faz as vezes de pensamento de chegada. Nada da pedra nem da fenda)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    interactables: [
      {
        pos: V(BOCA.x, 1.2, Z1 - 0.3),
        r: 1.5,
        label: T('Entrar na cabine', 'Step into the cage', 'Entrar en la cabina'),
        enabled: () => ctx.flag('passagem3') && ctx.aim().d.z > 0.3,
        use: () => void ctx.viaja?.(),
      },
    ],
    entry: { x: BOCA.x, z: Z1, dx: 0, dz: -1 },
    // (§271) a volta do 4 para o 3 pela mesma cabine da chegada
    cabines: [{ x: BOCA.x, z: Z1 + 1.75, y: 0, dx: 0, dz: -1, alvo: 'Todos Contra Mim', sobe: true, pronta: () => ctx.flag('passagem3') }], // i18n-ok (a chave da sala)
    start: new THREE.Vector3(BOCA.x, 0, Z1 - 1.4),
    startYaw: 0,
    fog: { color: '#040605', near: 9, far: 30 },
    ambient: { color: 0x6c96ae, intensity: 4.6 }, // (§268)
    boxes: [...boxes, ...Object.values(caixaDe), caixaL, ...kit.boxes],
    ambience: { size: 0.8, drips: [{ x: 6.2, y: 0, z: -6.4 }, { x: -4.0, y: 0, z: -16.5 }], raros: [{ som: 'graos', cada: [35, 80] }] },
    // (a auto-mira de longe: o arremesso da Troca alcança longe, e as casas são alvos grandes; o `raio` do motor, 3,2 m, é o do posicionar)
    autoAim: { raio: 6.5, chega: true }, // (o que não se toca daqui é a rocha que esconde, nunca o alcance: o verificador confere; os ganchos das lanternas ficam a 4,4 m)
    casas: () => casas,
    trocar(a, b) {
      // (o ensino: só entre os dois ganchos de argola; o colar não deixa uma casa dele trocar com uma do bloco SALA)
      if (a in emL || b in emL) {
        const y = emL[a] ?? null;
        emL[a] = emL[b] ?? null;
        emL[b] = y;
        aplicaL();
        return { a: emL[a] ? [lanterna] : [], b: emL[b] ? [lanterna] : [], som: [emL[a] ? 'gancho' : null, emL[b] ? 'gancho' : null] };
      }
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      const som = (q: string | null | undefined) => (q ? 'pedrona' : null);
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [], som: [som(em[a]), som(em[b])] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(true)];
      // as coisas nas casas (as do buraco ficam rentes ao chão: pisa-se nelas)
      for (const c of SALA.casas) {
        const k = em[c.id];
        if (!k || FEITIO[c.id].tipo === 'buraco') continue;
        const h = k === 'TAMBOR' ? TB.r : L / 2;
        r.push([c.p[0] - h, c.p[2] - h, c.p[0] + h, c.p[2] + h, k === 'TAMBOR' ? TB.h : L]);
      }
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
      // (dentro do fosso, entre as duas beiras)
      if (p.y < -0.05 && p.z < FOSSO.z1 && p.z > FOSSO.z0) {
        if (p.z > FOSSO.z1 - R) b('z', FOSSO.z1 - R, -1);
        else if (p.z < FOSSO.z0 + R) b('z', FOSSO.z0 + R, 1);
      }
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      agua.update();
      gFosso.update(t);
      gSeco.update(t);
      // (o ensino) a frase de cada lintel acende com a lanterna no gancho de cima (~0,5 s) e apaga quando ela sai (como na s2)
      for (const c of ENSINO.casas) {
        const alvo = emL[c.id] === 'LANTERNA' ? 1 : 0;
        const k = lidoL[c.id];
        if (alvo !== k) setLidoL(c.id, alvo > k ? Math.min(1, k + dt / 0.5) : Math.max(0, k - dt / 0.3));
      }
      if (!ctx.here()) return;
      const p = ctx.player.pos;
      // A QUEDA no fosso (um passo na passarela incompleta): o escuro e a volta à chegada; a sala fica como está (a marca também: §M.3)
      if (!falling && ctx.feetY() < -1.0) {
        falling = true;
        ctx.blackout(1.6, () => {
          ctx.toEntrance();
          falling = false;
        });
      }
      // chegou ao tablado: a sala está feita (sala de espaço, sem julgamento)
      if (!solved && !falling && p.z < FOSSO.z0 - 0.3 && ctx.feetY() > -0.3) solved = true;
    },
    reset() {
      poeInicio();
      solved = false;
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a passarela inteira (as duas pedras nos buracos), a fenda aberta
    skip() {
      for (const c of SALA.casas) em[c.id] = null;
      em.h1 = 'P1';
      em.h2 = 'P2';
      em.r1 = 'TAMBOR';
      aplica();
      inicioL();
      solved = true;
    },
    isSolved: () => solved,
    dispose() {},
  };
}
