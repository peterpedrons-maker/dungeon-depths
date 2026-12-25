// CAPÍTULO 5 · SALA 11 · QUEM VEM LÁ, na tela «Casa Cheia» (docs/cap5/puzzles.md §11; docs/cap5/planta.md; PUZZLES.md; tools/verify_c5_quemvemla.mjs).
// O LUGAR: um salão com cinco ecos, cada um no seu lugar, cada lugar com um número e uma pedra de duas palavras: IR n ou VIR n. Os lugares 2, 4 e 5 têm uma parada
// do chão polido ao lado; o 1, o 3 e o da porta, não: a luz não chega lá.
// A REGRA (casacheiaRegra.js): a pedra se lê UMA vez, quando a luz chega ao lugar ou quando ALGUÉM chega a ele. IR n: quem está aqui vai para o n. VIR n: quem está
// no n vem para cá. A gente anda na metade do passo da luz. Com a face 4, as palavras das pedras sem CONFIRMADO trocam entre si (verbo com verbo, número com número).
// O QUE SE PEDE: «TODOS VIR ENTÃO ABRIR CONFIRMADO»: os cinco diante da porta. Quem abre é a gente.
// O JULGAMENTO: a alavanca desceu e nada mais se move (nem luz, nem gente): todos ali, a porta sobe; senão a Casa recusa e a sala volta ao começo.
// A SOLUÇÃO: 1 VIR 5 · 2 VIR 4 · 4 VIR 1 · 5 IR 3, e o rastro L P L M U N T S R A O Q.
// OS ECOS SÃO GENTE: ninguém se machuca nem se gasta; os que ficaram esperam onde estão, e na porta aberta vão todos embora juntos.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { ecoWalker, keyPose, lerpPose, makeEco, type EcoPose } from '../ecos';
import { trocaPalavras, type Inscription } from '../inscription';
import { solido } from './c4kit';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { alavanca, polidoDe } from './c5kit';
import { segura } from './c5bemenceradoArte';
import { arteCasaCheia, biombo, casaQuente, chamasDosLugares, pedraDoLugar, pintaCasa } from './c5quemvemlaArte';
import { chegam, comeca, le, todos } from '../casacheiaRegra';
import type { Box, Casa, Ctx, Painel, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';
import { C5_CHEIA } from '../../story/c5textos';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 89 + x e y = 130 + z (src/scene/planta_cap5.json). y 0 = o chão (-116).
// `lugares`: `p` = onde a gente fica; `nome` = a palavra do lugar (o número, ou PORTA); `pedra` = [x, z, nx, nz]; `diz` = as palavras do começo; `luz` = a parada
// do chão polido ao lado (sem ela, a luz não chega); `fixa` = a pedra tem CONFIRMADO: não troca.
const SALA = {
  "sala": "Quem Vem Lá",
  "planta": {"nivel": -116, "largura": 18, "comprimento": 22, "teto": 9},
  "caixa": {"X0": -9, "X1": 9, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [89.0, 130.0], "nota": "x do mundo = 89 + x; y do mundo = 130 + z", "entrada": {"parede": "W", "z": -2.0, "de": "a s10; entra-se a -114, num patamar 2 m acima do chão"}, "saida": {"parede": "W", "z": -18.0, "para": "a s12"}},
  "larg": 0.9,
  "R": 0.22,
  "mao": 1.34,
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "patamar": {"rect": [-9.0, -3.2, -7.2, 0.0], "y": 2.0, "n": 7, "passo": 0.34},
  "biombo": {"x": -2.9, "z0": -3.1, "z1": -0.1, "h": 2.7},
  "alavanca": [1.6, -9.0],
  "fonte": "L",
  "verga": ["todos", "vir", "seguir", "abrir", "conf"],
  "lugares": {
    "0": {"nome": "porta", "p": [-6.2, -18.0], "pedra": [-6.4, -20.6, 0, 1], "diz": ["vir", "n2"], "fixa": true},
    "1": {"nome": "n1", "p": [6.4, -12.4], "pedra": [7.3, -13.7, -1, 0], "diz": ["vir", "n3"]},
    "2": {"nome": "n2", "p": [7.3, -6.9], "pedra": [8.6, -6.3, -1, 0], "diz": ["ir", "n1"], "luz": "A"},
    "3": {"nome": "n3", "p": [-0.6, -18.4], "pedra": [0.7, -19.3, 0, 1], "diz": ["ir", "porta"], "fixa": true},
    "4": {"nome": "n4", "p": [-1.0, -5.3], "pedra": [-2.9, -5.6, 0, 1], "diz": ["vir", "n5"], "luz": "P"},
    "5": {"nome": "n5", "p": [4.3, -17.1], "pedra": [5.6, -18.0, 0, 1], "diz": ["vir", "n4"], "luz": "Q"}
  },
  "gente": {"a": "1", "b": "2", "c": "3", "d": "4", "e": "5"},
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [0, -8], "o_que_e": "o pé da alavanca (de uma vez só)"},
    {"id": "A", "tipo": "estado", "p": [8, -8], "o_que_e": "a do lugar 2"},
    {"id": "P", "tipo": "estado", "p": [0, -6], "o_que_e": "a do lugar 4"},
    {"id": "Q", "tipo": "estado", "p": [4, -16], "o_que_e": "a do lugar 5"},
    {"id": "M", "tipo": "estado", "anel": true, "p": [-4, -8]},
    {"id": "N", "tipo": "estado", "anel": true, "p": [0, -14]},
    {"id": "O", "tipo": "estado", "anel": true, "p": [8, -16]},
    {"id": "R", "tipo": "estado", "anel": true, "p": [4, -8]},
    {"id": "S", "tipo": "estado", "anel": true, "p": [4, -12]},
    {"id": "T", "tipo": "estado", "anel": true, "p": [4, -14]},
    {"id": "U", "tipo": "estado", "anel": true, "p": [-4, -14]}
  ],
  "faixas": [["L", "P"], ["L", "R"], ["Q", "O"], ["Q", "T"], ["M", "L"], ["N", "L"], ["N", "T"], ["O", "A"], ["R", "A"], ["S", "R"], ["T", "S"], ["U", "M"], ["U", "N"]],
  "solidos": [],
  "dela": {"p": [7.6, -20.7], "muro": [6.0, -19.6, 9.0, -19.3], "vista": 9.0},
  "solucao": {"pedras": {"1": ["vir", "n5"], "2": ["vir", "n4"], "4": ["vir", "n1"], "5": ["ir", "n3"]}, "rastro": ["L", "P", "L", "M", "U", "N", "T", "S", "R", "A", "O", "Q"]},
  "custo": {"troca": 8, "empurrao": 3.5, "corrida": 42, "voltar": 14, "pensar": 1200}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y, n: SALA.patamar.n, passo: SALA.patamar.passo };
type PS = { id: string; tipo: Parada['tipo']; p: number[]; anel?: boolean };
type Lugar = { nome: string; p: number[]; pedra: number[]; diz: string[]; fixa?: boolean; luz?: string };
const PARADAS = SALA.paradas as PS[];
const LUG = SALA.lugares as Record<string, Lugar>;
const IDS = Object.keys(LUG);
const LIVRES = IDS.filter((l) => !LUG[l].fixa);
const ONDE = Object.fromEntries(IDS.map((l) => [l, LUG[l].p]));
const DE_NOME = Object.fromEntries(IDS.map((l) => [LUG[l].nome, l])); // (a palavra do lugar → o lugar)
const DA_PARADA = Object.fromEntries(IDS.filter((l) => LUG[l].luz).map((l) => [LUG[l].luz!, l]));
const PORTA = '0';
const PAUSA = 0.9; // s sem nada se mover até o julgamento
// onde cada um fica quando são vários no mesmo lugar (m, em volta do ponto dele)
const RODA = [[0, 0], [0.6, 0.35], [-0.55, 0.4], [0.35, -0.6], [-0.45, -0.55]];

// o que cada um faz no lugar dele (as mãos e a cabeça; ninguém olha para o jogador)
const DE_PE: EcoPose = { head: 0.06, armR: [0.08, 0.1, 0.16], armL: [0.08, 0.1, 0.16] };
const GESTOS: Record<string, { keys: [number, EcoPose][]; period: number; yaw: number }> = {
  a: { period: 9, yaw: -1.2, keys: [[0, { sit: 1, seat: 0.46, lean: 0.12, head: 0.5, book: 1, armL: [0.8, 0.05, 0.9], armR: [0.6, 0.05, 1.1] }], [0.55, { sit: 1, seat: 0.46, lean: 0.12, head: 0.55, book: 1, armL: [0.8, 0.05, 0.9], armR: [0.75, 0, 1.3] }], [0.65, { sit: 1, seat: 0.46, lean: 0.12, head: 0.5, book: 1, armL: [0.8, 0.05, 0.9], armR: [0.6, 0.05, 1.1] }]] },
  b: { period: 7, yaw: -1.9, keys: [[0, { head: -0.05, armR: [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] }], [0.4, { head: -0.05, headYaw: 0.6, armR: [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] }], [0.7, { head: 0.1, headYaw: -0.4, armR: [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] }]] },
  c: { period: 10, yaw: 0.3, keys: [[0, { sit: 1, seat: 0.46, lean: 0.55, head: 0.6, armR: [1.0, 0, 0.5], armL: [1.0, 0, 0.5] }], [0.5, { sit: 1, seat: 0.46, lean: 0.5, head: 0.66, armR: [1.0, 0, 0.5], armL: [1.0, 0, 0.5] }]] },
  d: { period: 6.4, yaw: 0.72, keys: [[0, { sit: 1, seat: 0.46, lean: 0.2, head: 0.45, armR: [0.75, 0, 1.0], armL: [0.75, 0, 1.0] }], [0.25, { sit: 1, seat: 0.46, lean: 0.2, head: 0.45, armR: [0.95, 0, 1.25], armL: [0.65, 0, 0.9] }], [0.5, { sit: 1, seat: 0.46, lean: 0.2, head: 0.45, armR: [0.75, 0, 1.0], armL: [0.75, 0, 1.0] }], [0.75, { sit: 1, seat: 0.46, lean: 0.2, head: 0.45, armR: [0.65, 0, 0.9], armL: [0.95, 0, 1.25] }]] },
  e: { period: 8, yaw: Math.PI, keys: [[0, { head: 0.15, armR: [0.55, -0.2, 1.7], armL: [0.55, -0.2, 1.7] }], [0.5, { head: 0.25, lean: 0.05, armR: [0.55, -0.2, 1.6], armL: [0.55, -0.2, 1.8] }]] },
};

// onde fica, em casa, quem senta ou trabalha ao lado do lugar dele (m, a partir do ponto): o banco e a arca não podem estar no caminho de quem chega. Só o que se vê:
// ao sair, ele dá esse passo primeiro; os caminhos, os tempos e os lugares são os do bloco SALA
const EM_CASA: Record<string, [number, number]> = { a: [0.85, -0.12], b: [0, 0], c: [-0.1, -0.97], d: [0.1, 0.68], e: [0, -0.55] };

export function buildC5QuemVemLa(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.3 });
  const ROCHA = casaQuente(segura(rocha5(U, { brilho: 1.2 }), 0.3), U); // (perto do fogo, a pedra é de casa: `LAMPADAS`)
  const LISA = casaQuente(segura(rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 }), 0.32), U);
  const BEIRA = casaQuente(segura(rocha5(U, { claro: 2.3, brilho: 0.5, sulcos: 0 }), 0.26), U); // (a volta das pedras dos lugares: é ela que as separa da parede)
  const PEDRA = casaQuente(segura(rocha5(U, { claro: 0.74, brilho: 0.3, sulcos: 0 }), 0.12), U); // (escura e chata: é ela que faz a palavra saltar)
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CASCA ══
  kit.add(pisoCom(SALA.caixa, [], casaQuente(chao5(U, SALA.caixa, { paradas: PARADAS.map((p) => (p.anel ? { ...p, tipo: 'marco' as const } : p)), faixas: SALA.faixas, larg: SALA.larg, seed: 6101, pinta: pintaCasa(SALA.caixa) }), U)));
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  teto.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  kit.add(teto);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  // a parede do oeste tem as DUAS portas: a da entrada (a +2, no sul) e a da saída (no chão, no norte); a divisa entre as duas é a z -10
  const MEIO = -10;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, MEIO, Z1) });
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, MEIO, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, MEIO, X0, PAT.z0, PAT.y]);
  const comS12 = !!planPlace('Parapeito'); // i18n-ok (chave da planta: sem a s12, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS12, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, MEIO) });

  // ══ O PATAMAR E OS DEGRAUS ══ (para o leste, encostados na parede do sul)
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => solido(B, mat, boxes, [], x0, y0, z0, x1, y1, z1);
  caixa(PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1, LISA);
  const sobe = PAT.y / PAT.n;
  for (let k = 1; k < PAT.n; k++) caixa(PAT.x1 + (k - 1) * PAT.passo, 0, PAT.z0, PAT.x1 + k * PAT.passo, PAT.y - k * sobe, PAT.z1, LISA);
  // (a guarda do lado do norte: do patamar vê-se a sala inteira por cima dela)
  // (o desenho dela, gasto, está em `arteCasaCheia`)
  boxes.push({ min: V(PAT.x0, PAT.y, PAT.z0), max: V(PAT.x1, PAT.y + 0.6, PAT.z0 + 0.16) });
  rects.push([PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.16]);
  for (let k = 1; k < PAT.n; k++) rects.push([PAT.x1 + (k - 1) * PAT.passo, PAT.z0, PAT.x1 + k * PAT.passo, PAT.z0 + 0.08, PAT.y - k * sobe]); // (de baixo não se entra no degrau)
  const groundY = (x: number, z: number) => {
    if (z < PAT.z0) return 0;
    if (x <= PAT.x1) return PAT.y;
    const k = Math.floor((x - PAT.x1) / PAT.passo) + 1;
    return k < PAT.n ? PAT.y - k * sobe : 0;
  };

  // ══ AS PEDRAS DOS LUGARES ══ um disco em cima com o nome; as duas palavras no corpo; a chama pequena que se acende quando ela se lê
  const frase: Record<string, Inscription> = {};
  const nomes: Inscription[] = [];
  const PW = 1.5;
  for (const l of IDS) {
    const [x, z, nx, nz] = LUG[l].pedra;
    const larg = LUG[l].fixa ? 1.95 : PW;
    const [w, d] = nz ? [larg, 0.3] : [0.3, larg];
    pedraDoLugar(B, PEDRA, BEIRA, x, z, nz, larg);
    boxes.push({ min: V(x - w / 2, 0, z - d / 2), max: V(x + w / 2, 2.35, z + d / 2) });
    rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, 2.35]);
    const o = 0.156;
    nomes.push(kit.inscribe({ words: [LUG[l].nome], x: x + nx * o, y: 1.93, z: z + nz * o, nx, nz, size: 0.62, age: 0.05, seed: 6120 + +l }));
    frase[l] = kit.inscribe({ words: LUG[l].fixa ? [...LUG[l].diz, 'conf'] : LUG[l].diz, x: x + nx * o, y: 1.0, z: z + nz * o, nx, nz, size: LUG[l].fixa ? 0.45 : 0.5, age: 0.08, seed: 6130 + +l });
  }
  const chamas = chamasDosLugares(kit, Object.fromEntries(IDS.map((l) => [l, [LUG[l].pedra[0], 2.36, LUG[l].pedra[1]] as const])));
  // a verga: o que a porta pede
  kit.inscribe({ words: SALA.verga, x: X0 + 0.03, y: 3.75, z: SALA.mundo.saida.z, nx: 1, nz: 0, size: 0.52, age: 0.1, seed: 6140 });

  // ══ O ACHADO DE VIR ══ o biombo diante da escada: duas casas fundas, uma palavra talhada em cada uma, e em cada uma um vulto pequeno de poeira (uma figura, não
  // uma pessoa da sala). Na de cima ele chega à palavra; na de baixo ele sai dela. Quem desce a escada tem de dar a volta nele
  const BI = SALA.biombo;
  const CHAOS = [1.5, 0.35]; // (o chão de cada casa)
  const fundo = biombo(B, boxes, LISA, PEDRA, BI, CHAOS);
  rects.push([BI.x, BI.z0, BI.x + 0.4, BI.z1]);
  const figuras = (['vir', 'ir'] as const).map((w, i) => {
    const y = CHAOS[i];
    kit.inscribe({ words: [w], x: fundo - 0.012, y: y + 0.52, z: BI.z0 + 0.5, nx: -1, nz: 0, size: 0.62, age: 0.05, seed: 6150 + i });
    const e = makeEco({ x: BI.x + 0.1, y: y + 0.05, z: BI.z0 + 1.05, yaw: 0, keys: [[0, DE_PE]], period: 6, n: 200, gain: 1.9, seed: 6160 + i });
    e.points.scale.setScalar(0.46);
    kit.group.add(e.points);
    return { w, e, anda: ecoWalker({ step: 0.42 }) };
  });
  const FIG = { perto: BI.z0 + 1.0, longe: BI.z1 - 0.25, passo: 0.42, laco: 6.4 };
  const poeFiguras = (dt: number, t: number) => {
    for (const f of figuras) {
      const u = (t % FIG.laco) / FIG.laco; // (aparece, anda, fica, some)
      const m = Math.min(1, Math.max(0, (u - 0.14) / 0.56));
      const [de, para] = f.w === 'vir' ? [FIG.longe, FIG.perto] : [FIG.perto, FIG.longe];
      const z = de + (para - de) * m;
      const yaw = para > de ? 0 : Math.PI;
      f.e.points.position.z = z;
      f.e.points.rotation.y = yaw;
      f.anda.update(0, z / 0.46, yaw, dt);
      f.e.gesto([[0, f.anda.pose(DE_PE)]], 1, true);
      f.e.update(t);
      f.e.some(u < 0.1 ? 1 + u / 0.1 : u > 0.88 ? (u - 0.88) / 0.12 : 0);
    }
  };

  // ══ A ALAVANCA ══
  const al = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], 1);

  // ══ A GENTE ══
  const gente = Object.entries(SALA.gente).map(([q, l], i) => {
    const g = GESTOS[q];
    const e = makeEco({ x: LUG[l].p[0], z: LUG[l].p[1], yaw: g.yaw, keys: g.keys, period: g.period, n: 230, gain: 1.5, seed: 6170 + i });
    kit.group.add(e.points);
    return { q, casa: l, g, e, anda: ecoWalker(), yaw: g.yaw, x: LUG[l].p[0], z: LUG[l].p[1], x0: 0, z0: 0, x1: 0, z1: 0, vaga: 0, pe: 0, pisa: 0 };
  });
  type Pessoa = (typeof gente)[number];

  // ══ ELA ══ no canto do fundo, atrás do muro baixo, longe de todas as peças: o eco dela com o dado na mão. NUNCA é peça: nenhuma pedra a nomeia e nenhum rastro
  // chega ali. Só existe depois da nota (docs/ROTEIRO_CENAS_4-7.md C5.8). O pensamento é do narrador; o marco para ele é `dela.saiu` (visto de perto e saiu da vista)
  const D = SALA.dela;
  caixa(D.muro[0], 0, D.muro[1], D.muro[2], 0.95, D.muro[3], LISA);
  rects.push([D.muro[0], D.muro[1], D.muro[2], D.muro[3], 0.95]);
  const POSE_DELA: EcoPose = { head: 0.42, lean: 0.05, book: 1, armL: [0.35, 0.05, 1.0], armR: [0.75, -0.05, 0.95] };
  const ela = makeEco({ x: D.p[0], z: D.p[1], yaw: -0.5, keys: [[0, POSE_DELA], [0.6, { ...POSE_DELA, head: 0.5 }]], period: 11, n: 300, gain: 1.8, seed: 6190 });
  const dadoDela = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial({ color: 0xb8b8a4 }));
  dadoDela.position.set(-0.18, 1.18, 0.48);
  dadoDela.rotation.set(0.4, 0.5, 0);
  dadoDela.userData.noCollide = dadoDela.userData.noPlan = true;
  ela.points.add(dadoDela);
  kit.group.add(ela.points);
  const dela = { ha: false, viu: 0, saiu: false, fora: 0, olhou: false };

  // ══ AS PALAVRAS QUE TROCAM ══ (docs/cap4/puzzles.md §M.1) verbo com verbo, número com número; as de CONFIRMADO têm forma de casa e nunca trocam
  let puxada = false;
  const casas: Casa[] = [];
  const palavra = (l: string, i: number) => frase[l].panels[i].id!;
  const hitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const dizer = () => Object.fromEntries(IDS.map((l) => [l, [palavra(l, 0), palavra(l, 1)]]));
  for (const l of IDS) {
    const [x, z, nx, nz] = LUG[l].pedra;
    const n = V(nx, 0, nz);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(PW, 0.8), hitMat);
    hit.position.set(x + nx * 0.2, 1.0, z + nz * 0.2);
    hit.rotation.y = Math.atan2(nx, nz);
    hit.userData.aimOnly = hit.userData.noCollide = hit.userData.noPlan = true;
    hit.visible = false;
    frase[l].panels.forEach((pn, i) => {
      casas.push({
        id: `${l}:${i}`,
        especie: 'palavra',
        familia: i === 0 ? 'verbo' : i === 1 ? 'numero' : 'marca',
        palavra: { insc: frase[l], i },
        ponto: pn.mesh.position.clone().addScaledVector(n, 0.06),
        raio: 0.3,
        nunca: !!LUG[l].fixa,
        conteudo: () => pn.id,
        corpo: () => [pn.mesh, hit],
      });
    });
    if (LUG[l].fixa) continue;
    const alvos = frase[l].panels.map((pn) => ({ p: pn.mesh.position.clone(), n: n.clone(), obj: pn.mesh }));
    const painel: Painel = {
      center: (out) => out.set(x + nx * 0.156, 1.0, z + nz * 0.156),
      normal: n.clone(),
      span: 0.5,
      largura: 0.95,
      pick: 0.4,
      alvos: () => alvos,
      ativo: () => ctx.here() && !puxada && !solved,
      rotulo: T('Tocar a pedra', 'Touch the stone', 'Tocar la piedra'),
      dica: { pc: T('Clique numa palavra', 'Click a word', 'Haz clic en una palabra'), toque: T('Toque numa palavra', 'Tap a word', 'Toca una palabra') },
    };
    hit.userData.painel = painel;
    kit.group.add(hit);
    kit.surfaces.push(hit);
  }
  const arranja = (alvo: (l: string, i: number) => string) => {
    for (const i of [0, 1])
      for (const l of LIVRES) {
        if (palavra(l, i) === alvo(l, i)) continue;
        const o = LIVRES.find((x) => x !== l && palavra(x, i) === alvo(l, i) && palavra(x, i) !== alvo(x, i));
        if (o) trocaPalavras(frase[l], i, frase[o], i);
      }
  };

  const casa = arteCasaCheia(kit, U, B, { caixa: SALA.caixa, H, bancos: Object.entries(SALA.gente).filter(([q]) => GESTOS[q].keys[0][1].sit).map(([q, l]) => [LUG[l].p[0] + EM_CASA[q][0], 0.43, LUG[l].p[1] + EM_CASA[q][1]] as const), biombo: BI, muro: D.muro, porta: SALA.mundo.saida.z, guarda: { x0: PAT.x0, x1: PAT.x1, y: PAT.y, z: PAT.z0 + 0.08 } }, { rocha: ROCHA, clara: LISA, escura: PEDRA }, boxes, rects);

  // ══ A LUZ ══ (a mais forte é a da lareira, em `casa`; as lamparinas são conta no material)
  kit.torch(X0 + 0.06, 3.2, -15.2, 1, 0, 1.3, 0xff9a3c, 20);
  kit.torch(0.4, 3.4, Z0 + 0.06, 0, 1, 3.1, 0xff9a3c, 16);
  kit.light(1.0, 6.4, -11.0, 0xaeb4dc, 40);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 3 }), ROCHA));
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let E = comeca(SALA.gente);
  let relogio = 0;
  let parado = 0; // há quanto tempo nada se move, com a alavanca embaixo
  let solved = false;
  let doorK = 0;
  let sai = -1; // (a porta aberta: vão embora todos juntos) s desde que ela subiu
  const acesos = new Set<string>();
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  const perto = (x: number, z: number) => 1 / (1 + (Math.hypot(x - ctx.player.pos.x, z - ctx.player.pos.z) / 5.5) ** 1.5); // (o som de longe chega mais baixo)
  const pedras = () => Object.fromEntries(IDS.map((l) => [l, [palavra(l, 0), DE_NOME[palavra(l, 1)]]]));

  // a pedra do lugar `l` se lê agora: a chama dela acende, e quem tem de andar parte
  const leLugar = (l: string) => {
    if (l in E.lidas) return;
    const v = le(E, pedras(), ONDE, l, relogio);
    chamas.poe(l, true);
    soa('le11', V(LUG[l].pedra[0], 2.4, LUG[l].pedra[1]), 0.35 + 0.65 * perto(LUG[l].pedra[0], LUG[l].pedra[1]));
    if (!v) return;
    // (cada um já parte para a sua vaga na roda do lugar: a primeira que ninguém tem lá, nem quem está a caminho)
    const la = (q: string) => E.onde[q] === v.para || E.andam.some((w) => w !== v && w.para === v.para && w.quem.includes(q));
    const usadas = new Set(gente.filter((g) => la(g.q)).map((g) => g.vaga));
    for (const g of gente) {
      if (!v.quem.includes(g.q)) continue;
      g.vaga = RODA.findIndex((_, k) => !usadas.has(k));
      usadas.add(g.vaga);
      [g.x0, g.z0] = [g.x, g.z];
      g.x1 = LUG[v.para].p[0] + RODA[g.vaga][0];
      g.z1 = LUG[v.para].p[1] + RODA[g.vaga][1];
    }
  };
  const viagemDe = (g: Pessoa) => E.andam.find((v) => v.quem.includes(g.q));

  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    if (p.id === SALA.fonte) return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: al.corpo };
    const l = DA_PARADA[p.id];
    return {
      id: p.id,
      tipo: p.tipo,
      ponto,
      ativa: () => acesos.has(p.id),
      disparar: () => {
        acesos.add(p.id);
        if (l) leLugar(l);
      },
    };
  });
  const POLIDO = polidoDe(PARADAS, SALA.faixas, SALA.larg);

  const puxar = () => {
    if (puxada || solved || ctx.dark() > 0) return;
    puxada = true;
    parado = 0;
    ctx.troca.limpar();
    soa('alavanca', V(SALA.alavanca[0], 0.9, SALA.alavanca[1]));
  };
  const poeGente = (dt: number, t: number) => {
    for (const g of gente) {
      const v = viagemDe(g);
      let yaw = g.yaw;
      if (v) {
        const u = Math.min(1, Math.max(0, (relogio - v.t0) / (v.t - v.t0)));
        g.x = g.x0 + (g.x1 - g.x0) * u;
        g.z = g.z0 + (g.z1 - g.z0) * u;
        yaw = Math.atan2(g.x1 - g.x0, g.z1 - g.z0);
      }
      g.pe = Math.min(1, Math.max(0, g.pe + (v || E.onde[g.q] !== g.casa ? dt / 0.45 : -dt / 0.45)));
      const d = Math.atan2(Math.sin(yaw - g.yaw), Math.cos(yaw - g.yaw));
      g.yaw += d * Math.min(1, dt * 6);
      g.anda.update(g.x, g.z, g.yaw, dt);
      const pe = Math.floor(g.anda.phase * 2); // (um pé tocou o chão)
      if (v && dt > 0 && pe !== g.pisa) soa(`anda${gente.indexOf(g)}${pe}`, V(g.x, 0, g.z), perto(g.x, g.z));
      g.pisa = pe;
      const base = g.pe > 0 ? lerpPose(keyPose(g.g.keys, (t / g.g.period) % 1), DE_PE, g.pe) : keyPose(g.g.keys, (t / g.g.period) % 1);
      g.e.gesto([[0, g.anda.pose(base)]], 1, true);
      const [ex, ez] = EM_CASA[g.q];
      const em = (1 - g.pe) ** 2;
      g.e.points.position.set(g.x + ex * em, 0, g.z + ez * em);
      g.e.points.rotation.y = g.yaw;
      g.e.update(t);
    }
  };
  const poeInicio = () => {
    puxada = false;
    E = comeca(SALA.gente);
    parado = 0;
    acesos.clear();
    al.ja(false);
    arranja((l, i) => LUG[l].diz[i]);
    for (const l of IDS) chamas.poe(l, false);
    for (const g of gente) {
      [g.x, g.z] = LUG[g.casa].p;
      g.yaw = g.g.yaw;
      g.pe = 0;
      g.vaga = 0;
      g.anda.reset(g.x, g.z, g.yaw);
      g.e.some(0);
      g.e.points.visible = true;
    }
    poeGente(0, 0);
  };
  poeInicio();
  const vaoEmbora = () => {
    for (const g of gente) g.e.points.visible = false;
  };

  const estado = () => ({ puxada, pedras: dizer(), onde: { ...E.onde }, lidas: Object.keys(E.lidas), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5quem = () => ({ ...estado(), relogio: +relogio.toFixed(2), quando: { ...E.lidas }, andam: E.andam.map((v) => ({ ...v })), gente: gente.map((g) => [g.q, +g.x.toFixed(2), +g.z.toFixed(2)]), dela: { ...dela }, porta: doorK, SALA, puxa: puxar });

  return {
    chapter: 5,
    name: 'Quem Vem Lá', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C5_CHEIA.legenda, // (narrador, docs/cap5/textos.md §14)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2 + 0.5,
    fog: { color: '#0a0914', near: 18, far: 44 },
    ambient: { color: 0x727098, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'wet'),
    // (docs/cap5/som.md) uma casa cheia: seca, usada, e cada um com a sua ocupação, baixinho, enquanto está no lugar dele. Com a alavanca embaixo, só se ouve quem anda
    // (da galeria da s12, a porta entre as duas não se vê: o arco de lá é fundo e enviesado. Sem isto, a sala inteira era desenhada atrás da parede)
    vistaSeguinte: () => !(ctx.player.pos.x < -14 && ctx.player.pos.z < -20.4),
    ambience: {
      size: 0.78,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.03, dripEvery: [9, 22], dripFar: 0.9, windTone: 0.5, verbLP: 5200, sizeK: 0.9, caverna: 0.03 },
      silencio: () => puxada && !solved,
      raros: ([['c5pagina', 'a', 11, 24], ['c5pano11', 'b', 9, 21], ['c5pedrinhas', 'c', 6, 14], ['c5tear', 'd', 5, 12], ['c5cuia', 'e', 10, 23]] as const).map(([som, q, a, b]) => {
        const [x, z] = LUG[(SALA.gente as Record<string, string>)[q]].p;
        return { som, cada: [a, b] as [number, number], x, y: 0.6, z, r: 17, v: 1.3, quando: () => !puxada && !solved };
      }),
    },
    eco: true,
    entao: true,
    troca: true,
    autoAim: { raio: 8, chega: true },
    paradas: () => PARS,
    // (com a alavanca embaixo, o dado não sai de onde está: o que se desenhou é o que se julga)
    get polido() {
      return puxada ? [] : POLIDO;
    },
    casas: () => casas,
    segurada: () => puxada || solved,
    trocar(a, b) {
      const [[la, ia], [lb, ib]] = [a, b].map((s) => s.split(':')).map(([l, i]) => [l, +i] as [string, number]);
      trocaPalavras(frase[la], ia, frase[lb], ib);
      return { a: [frase[la].panels[ia].mesh], b: [frase[lb].panels[ib].mesh] };
    },
    interactables: [
      {
        pos: V(SALA.alavanca[0], 0.9, SALA.alavanca[1]),
        r: 1.7,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !puxada && !solved,
        use: puxar,
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      relogio += dt;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      poeFiguras(dt, t);
      al.anda(puxada, dt);
      // quem chegou: fica, e a pedra do lugar se lê (se ele tem parada no chão polido, a luz também parte dali)
      if (E.andam.some((v) => v.t <= relogio))
        for (const v of chegam(E, relogio)) {
          if (!(v.para in E.lidas)) leLugar(v.para);
          const p = LUG[v.para].luz;
          if (p) acesos.add(p);
        }
      poeGente(dt, t);
      chamas.anda(dt, t);
      casa.anda(t);
      // O JULGAMENTO: nada mais se move
      if (puxada && !solved) {
        parado = ctx.entao.luzes || E.andam.length ? 0 : parado + dt;
        if (parado > PAUSA) {
          if (todos(E, PORTA)) {
            solved = true;
            ctx.sfx('door');
            soa('maos', V(X0, 1.3, SALA.mundo.saida.z)); // (quem abre é a gente)
          } else if (ctx.dark() <= 0) {
            parado = -99;
            ctx.recusa();
          }
        }
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
        if (doorK >= 1) sai = 0;
      }
      // a porta aberta: vão embora juntos (dissolvem de pé, um pouco depois uns dos outros)
      if (sai >= 0 && sai < 6) {
        const antes = sai;
        sai += dt;
        gente.forEach((g, i) => antes < 0.8 + i * 0.5 && sai >= 0.8 + i * 0.5 && soa('foi', V(g.x, 1, g.z), perto(g.x, g.z)));
        gente.forEach((g, i) => g.e.some(Math.min(1, Math.max(0, (sai - 0.8 - i * 0.5) / 2.2))));
        if (sai >= 6) vaoEmbora();
      }
      // ela
      dela.ha = ctx.flag('nota5');
      ela.points.visible = dela.ha;
      if (dela.ha) {
        ela.update(t);
        const { o, d } = ctx.aim();
        const [vx, vz] = [D.p[0] - o.x, D.p[1] - o.z];
        const m = Math.hypot(vx, vz);
        const ve = ctx.here() && m < D.vista && (vx * d.x + vz * d.z) / m > 0.82;
        if (ve) {
          dela.viu += dt;
          if (!dela.olhou && dela.viu > 0.5 && !ctx.flag('dela5')) {
            // (o dado da mão se vê na mão dela: olha, e não diz nada. É o que deixa claro de quem é o «Ele» do nº 9)
            dela.olhou = true;
            ctx.dieLook(new THREE.Vector3(D.p[0], ela.points.position.y + 1.1, D.p[1]), 6);
            ctx.calaDado(9);
          }
        }
        else if (dela.viu > 1.2) dela.saiu = true;
        // «Ele estava lá.» (o dado): uma vez no jogo, com ela já fora da vista (docs/cap5/textos.md §14.2, nº 9)
        dela.fora = dela.saiu && !ve && ctx.here() && !ctx.paused() && ctx.dark() <= 0 ? dela.fora + dt : 0;
        if (dela.fora > 0.6 && !ctx.flag('dela5')) {
          ctx.milestone('dela5');
          ctx.say([{ who: 'thought', text: C5_CHEIA.estava }], { block: false });
        }
      }
    },
    reset() {
      if (!solved) poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
      ctx.troca.limpar();
    },
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a porta aberta, as pedras como a resposta as deixou, e ninguém mais no salão
    skip() {
      poeInicio();
      const P = SALA.solucao.pedras as Record<string, string[]>;
      arranja((l, i) => P[l][i]);
      solved = true;
      doorK = 1;
      sai = 99;
      door.setOpen(1);
      vaoEmbora();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
