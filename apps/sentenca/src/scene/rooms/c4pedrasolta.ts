// CAPÍTULO 4 · SALA 1 · PEDRA SOLTA (docs/cap4/puzzles.md §1; docs/cap4/planta.md §4; PUZZLES.md Sala 62; `tools/verify_c4_pedrasolta.mjs`).
// A 1ª introdução da TROCA (a face 4, EM VEZ DE; o motor: engine/troca.ts). Só com `?cap4=1` (a metade B do mundo, DESIGN.md §234 e §240).
// O LUGAR: a cabine da viagem 3→4 abre num NICHO DE ROCHA (a chegada) fechado por uma pedra solta caída no encaixe da única FENDA que sai dali; ao
// lado, dois BERÇOS vazios com o mesmo colar quadrado. Do outro lado da fenda (o PENEDO corta a vista reta), o CHÃO DE ROCHA acaba num FOSSO; a
// PASSARELA perdeu as duas lajes (dois BURACOS de colar quadrado); além, o TABLADO do templo e a porta de saída (oeste).
// A IDEIA: a chegada ensina os dois toques (a pedra da fenda vai para um berço: a fenda abre). A saída pede a MESMA pedra, que do chão de rocha
// não se vê: marcá-la na chegada, atravessar a fenda (o ✕ fica lá) e tocar um buraco da passarela; a pedra do berço do tablado faz a outra metade.
// A marca espera o jogador atravessar; a pedra que FECHAVA o caminho é a que FAZ a ponte. O tambor (redondo) quica nos buracos (o colar).
// A SOLUÇÃO (PUZZLES.md): na chegada, a face EM VEZ DE: tocar a pedra da fenda e um berço vazio (a fenda abre); tocar a pedra no berço (o ✕ fica
// nela); atravessar a fenda, contornar o penedo; tocar um buraco da passarela (a pedra aparece nele); tocar a pedra do berço da beira do tablado
// e o outro buraco; atravessar; a porta oeste. Sala de ESPAÇO: sem julgamento nem recusa; cair no fosso volta à chegada com a sala como está.
// O GRAYBOX: a arte fina é do `cenografo` (o colar tem de se ler de longe); sem texto nenhum (a planta não pede). A luz é o brilho mineral (o
// verde-cobre do capítulo) e a lanterna da cabine; nada de braseiro (todo braseiro fixo do capítulo 4 é casa de fogo, e a sala não é para isso).
import * as THREE from 'three';
import { buildDoor, doorFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { c4Mats, colarChao, colarNicho, colarRedondo, pedraQuadrada, rochaComNicho, solido, tambor } from './c4kit';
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
  solido(B, M.rock, boxes, rects, PENEDO.x0, 0, PENEDO.z0, PENEDO.x1, H, PENEDO.z1);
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
    // (a boca da cabine fica fechada para quem anda: a volta pelo poço, do 4 para o 3, ainda não existe, DESIGN.md §239; a chegada anda sozinha)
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

  // ══ A LUZ: o brilho mineral (o líquen e o veio de cobre, o verde-cobre do capítulo), fraco e frio; a lanterna quente é a da cabine ══
  kit.light(BOCA.x, 2.6, -2.6, 0x8fd8c0, 9);
  kit.light(4.6, 2.4, -3.0, 0x6fc8b0, 5);
  kit.light(1.5, 3.4, -7.2, 0x6fc8b0, 14);
  kit.light(0, -1.6, -9.75, 0x4fb89c, 7);
  kit.light(-1.0, 3.6, -14.6, 0x9fe0cc, 14);
  kit.light(-6.0, 3.0, -7.0, 0x6fc8b0, 7);
  // (os pontos do líquen onde a luz nasce: um punhado de manchas pálidas na rocha, no alto)
  {
    const lq = new THREE.MeshBasicMaterial({ color: 0x4fb89c });
    const lq2 = new THREE.MeshBasicMaterial({ color: 0xa6f0d6 });
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    const spot = (x: number, y: number, z: number, nx: number, nz: number) => {
      for (let k = 0; k < 7; k++) {
        const r = 0.03 + rnd() * 0.05;
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 5), k % 3 ? lq : lq2);
        const a = rnd() * 0.9 - 0.45;
        const b = rnd() * 0.7 - 0.35;
        m.position.set(x + (nz !== 0 ? a : 0) + nx * 0.01, y + b, z + (nx !== 0 ? a : 0) + nz * 0.01);
        m.rotation.y = Math.atan2(nx, nz);
        m.userData.noPlan = true;
        m.userData.noCollide = true;
        kit.group.add(m);
      }
    };
    spot(ROCHA.n.x0 + 0.3, 3.1, ROCHA.n.z1, 0, 1);
    spot(PENEDO.x0, 2.6, -2.6, -1, 0);
    spot(2.0, 3.6, ROCHA.sw.z0, 0, -1);
    spot(X1, 3.2, -12.5, -1, 0);
    spot(X0, 3.4, -16.0, 1, 0);
  }

  B.flush(kit);
  kit.bake();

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

  // o chão: o fosso, menos os buracos da passarela que têm pedra
  const groundY = (x: number, z: number) => {
    if (z < FOSSO.z1 && z > FOSSO.z0) {
      if (x > PASS.x0 && x < PASS.x1) for (const id of ['h1', 'h2']) if (z >= BURACO[id][0] && z <= BURACO[id][1] && cheio(id)) return 0;
      return FOSSO.fundo;
    }
    return 0;
  };

  const estado = () => ({ em: { ...em }, resolvida: solved });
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
    entry: { x: BOCA.x, z: Z1, dx: 0, dz: -1 },
    start: new THREE.Vector3(BOCA.x, 0, Z1 - 1.4),
    startYaw: 0,
    fog: { color: '#040605', near: 9, far: 30 },
    ambient: { color: 0x3c4a46, intensity: 1.0 },
    boxes: [...boxes, ...Object.values(caixaDe), ...kit.boxes],
    ambience: { size: 0.8, drips: [{ x: 6.2, y: 0, z: -6.4 }, { x: -4.0, y: 0, z: -16.5 }] },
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
      solved = true;
    },
    isSolved: () => solved,
    dispose() {},
  };
}
