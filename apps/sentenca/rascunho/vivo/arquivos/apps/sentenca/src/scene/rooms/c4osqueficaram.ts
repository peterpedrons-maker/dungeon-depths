// CAPÍTULO 4 · SALA 10 · OS QUE FICARAM (docs/cap4/puzzles.md §10; docs/cap4/planta.md §4, §6 e §7; PUZZLES.md Sala 71; DESIGN.md §254;
// `tools/verify_c4_osqueficaram.mjs`). O RESPIRO 2, A CIDADE DOS ECOS, O CENTRO DO CAPÍTULO: SEM TRAVA no caminho. Publicada em 23/12.
// O LUGAR: a cidade dos Contáveis chamados que ficaram, refeita na caverna. Entra-se pelo BALCÃO da s9, 20 m acima da PRAÇA, e desce-se pela ESCADA
// DAS FACHADAS (os terraços colados à parede norte, em lances que voltam). Na praça: a MESA DE LANCE vazia embaixo do 3º furo, o SINO mudo e a PLACA
// de pressão na parede leste, o lugar do CONTADOR no muro claro, o LEMA num muro solto (e o beco atrás dele, com a p37), três CASAS abertas com a
// mesa da família, o CANAL que entra pelo arco do rio e desce a RUA até cair no CAIS (o portão do capítulo 5). Na rua, o poço do ELEVADOR (a cabine
// parada, o portão fechado: a viagem é do motor, depois) e a VOLTA DO ALTAR (fechada). A saída para a s11 (parede leste) acaba numa luz.
// A GEMA 3 (a regra: src/scene/cidadeNomes.js, a MESMA do verificador): a conversa pelo giz, POR CASA. Escrito na casa de pontos da parede da família
// (e o giz parado ~1,4 s), os ecos da casa lêem só os PONTOS: NOME → cada um ergue o braço e escreve o próprio nome em pontos de luz na casa ao lado;
// o nome de quem está à mesa → os outros olham para ele e um aponta; o nome de quem FALTA (H3: os pontos comuns aos dois mais velhos) → o mais velho
// se levanta, sai pela porta baixa dos fundos e fica de joelhos no CANTO ESCONDIDO, olhando a TAMPA na rocha; outra coisa → abaixam a cabeça. A tampa
// (a argola, «Tentar abrir») abre com o nome de um dos mais velhos de H3 ao lado do da criança (as duas casas de pontos dela); errado: o escuro curto
// e só o giz da tampa sai.
// OS ECOS: 35. Os 12 de perto (as três casas, a mesa de lance, o canal, o sino) são os de sempre (`makeEco`), animados só com o jogador perto; os 23
// de longe, nas janelas, são UM desenho só (um `Points` com todos), parados. O DESEMPENHO: as paredes, as casas, a escada e o canal num lote por
// material; as janelas acesas, um desenho; uma luz fria só (a do furo); o quente é o fogo.
// O GRAYBOX: a arte fina é do `cenografo` (a cidade, as fachadas, os ecos finos); a conta do Contador e o sumiço dos ecos moram em c4conta.ts; as histórias dele, o sino que
// badala, a cabine do elevador e a viagem são cenas e motor, depois; os textos são do `narrador`.
import * as THREE from 'three';
import { ARCH_TOP, buildDoor, buildEntrance, doorFrame, DW, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, planoMetros } from '../arch';
import { Batch } from '../peso';
import { blocoGeo, c4Mats, manchaFria } from './c4kit';
import { makeGemNiche } from '../firegrid';
import { makeEco, ecoWalker, type Eco, type EcoOpts, type EcoPose } from '../ecos';
import { lerPontos } from '../gizPontos';
import { cidadeNomes } from '../cidadeNomes';
import { fineDust, lightShaft } from '../fx';
import { WORDS } from '../../story/lexicon';
import { diary, diaryStore } from '../../story/diary';
import { CAP5, CAP6, planPlace } from '../plan';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argola } from '../argola'; // (§245) a tampa que julga
import { leito } from '../leito';
import { makeContadorConta, toothFromBumps } from './contador';
import { contadorConta } from './c4historia';
import { CONTO_FLAG, type ContoN } from '../../story/conto';
import { muralTexture } from '../muralgiz';
import { MURAL4_H, MURAL4_PONTO, MURAL4_W, MURAL5_H, MURAL5_W, MURAL_H, MURAL_W, muralBaldes, muralBanco, muralBoca, muralCidade, muralPergunta } from '../muralHistorias';
import { contaMoradores, type QuemSome } from './c4conta'; // (a cena do Contador e os ecos que somem)
import { aguaCidade, arteCidade, cabineElevador, juntaAtlas } from './c4cidadeArte'; // (§255) a arte da cidade e a água que corre

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §10.2): x para o leste, z negativo para o norte, a origem no meio da borda sul do conjunto;
// no mundo, x = 32,5 + x e y = 50 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão da praça e da rua (-92 no mundo); o cais fica
// 6 m abaixo; o balcão, 20 m acima (a planta: entra-se a -72).
const SALA = {
  "sala": "Os Que Ficaram",
  "planta": {"nivel": -92, "teto": -70, "nota": "o chão da praça e da rua (-92) é y 0; o cais fica 6 m abaixo"},
  "caixa": {"X0": -9.5, "X1": 9.5, "Z0": -76, "Z1": 0},
  "mundo": {"origem": [32.5, 50.0], "nota": "x do mundo = 32,5 + x; y do mundo = 50 + z (planta_cap4.py: a sala 10 em x 23 a 42, y -26 a 50; a praça CID_PRACA, a rua CID_RUA, o cais CID_CAIS)", "entrada": {"parede": "N", "x": 1.5, "y": 20.0, "de": "o balcão da s9 (a -72), 20 m acima da praça"}, "saida": {"parede": "E", "z": -62.0, "para": "a s11 (a -92): sem trava"}},
  "partes": {
    "praca": {"rect": [-9.5, -76.0, 9.5, -44.0], "chao": 0.0, "teto": 22.0},
    "rua": {"rect": [-2.5, -44.0, 7.5, -10.0], "chao": 0.0, "teto": 12.0},
    "cais": {"rect": [-2.5, -10.0, 7.5, 0.0], "chao": -6.0, "teto": 8.0}
  },
  "escada": {"faixa": [-9.5, -76.0, 3.5, -70.0], "topo": [1.5, -76.0], "pe": [-1.0, -69.5], "o_que_e": "a escada das fachadas: terraços colados à parede norte, em lances que voltam, do balcão (+20) ao chão da praça; o atalho de volta à 1ª metade"},
  "furo": {"p": [-6.5, -67.5], "o_que_e": "o 3º furo da face 6 (F, em (26; -17,5) do mundo): a mancha fria cai no tampo da mesa de lance"},
  "mesa_lance": {"p": [-6.5, -67.5], "tamanho": [2.4, 1.6], "altura": 0.9, "o_que_e": "a mesa de lance vazia, embaixo do furo: não é puzzle; dois ecos de pé em volta olham para cima"},
  "canal": [[-9.5, -64.0], [-0.5, -64.0], [-0.5, -10.0]],
  "arco_rio": {"z": -64.0, "o_que_e": "o arco do rio na parede oeste da praça: o canal entra por ele (dele se vê o fundo do abismo da s5)"},
  "sino": {"p": [5.5, -57.0], "mudo": true, "o_que_e": "o sino grande numa armação de pedra, sem badalo na 1ª visita"},
  "placa_parede": {"p": [9.45, 1.6, -55.0], "o_que_e": "a placa de pressão na parede leste, redonda e grande, ligada ao sino (o dado de Peso arremessado: uma badalada)"},
  "contador": {"p": [9.45, 2.2, -50.5], "o_que_e": "o Contador, desenho de giz no muro claro da casa virada para a praça; a 4,5 m da placa (ele anda pela parede até ela)"},
  "lema": {"muro": [[-9.5, -47.5], [-4.0, -47.5]], "altura": 3.2, "frase": ["dizer", "igual", "fazer"], "beco": [-9.5, -47.2, -4.0, -44.0], "p37": [-9.0, -45.0], "o_que_e": "o muro solto do lema, virado para o norte; o beco atrás dele se entra pela ponta leste e acaba num canto morto: a p37"},
  "casas": {
    "H1": {"rect": [-9.5, -61.0, -5.0, -55.0], "porta": [-5.0, -58.0], "mesa": [-7.5, -58.0], "parede": [-5.15, 1.5, -56.3], "ecos": ["P1", "Q1", "C1"], "p38": [-7.5, -58.0]},
    "H2": {"rect": [-9.5, -54.0, -5.0, -48.5], "porta": [-5.0, -51.0], "mesa": [-7.5, -51.2], "parede": [-5.15, 1.5, -49.4], "ecos": ["P2", "Q2", "C2"]},
    "H3": {"rect": [4.0, -74.0, 9.5, -67.5], "porta": [4.0, -68.8], "mesa": [7.0, -70.8], "parede": [4.15, 1.5, -71.5], "ecos": ["P3", "Q3"], "vazia": "C3", "fundos": [8.5, -74.0], "ele": true}
  },
  "nomes": {"P1": [0, 1, 3, 4, 7], "Q1": [1, 2, 4, 5, 7], "C1": [1, 4, 7], "P2": [2, 3, 4, 5, 6, 8], "Q2": [0, 2, 4, 6, 7, 8], "C2": [2, 4, 6, 8], "P3": [0, 1, 2, 4, 6, 7], "Q3": [0, 2, 3, 5, 6, 7], "C3": [0, 2, 6, 7]},
  "familias": {
    "H1": {"velhos": ["P1", "Q1"], "crianca": "C1"},
    "H2": {"velhos": ["P2", "Q2"], "crianca": "C2"},
    "H3": {"velhos": ["P3", "Q3"], "crianca": "C3", "falta": true}
  },
  "conversa": {
    "pergunta": "nome",
    "o_que_e": "a conversa pelo giz do cap. 3, por casa: escrita uma coisa na casa de pontos da parede da família (e o giz parado ~1,4 s), os ecos da casa leem só os PONTOS. NOME: cada um, um por vez, ergue o braço (os pontos acendem) e escreve o próprio nome em pontos de luz na casa ao lado. O nome de quem está à mesa: os outros olham para ele, um aponta. O nome de quem falta à mesa: o mais velho de quem_vai se levanta e anda até o canto escondido, e fica lá de joelhos olhando a tampa. Outra coisa: abaixam a cabeça"
  },
  "esconderijo": {"rect": [4.0, -76.0, 9.5, -74.0], "coberto": true, "entrada": "a porta baixa dos fundos de H3", "quem_vai": "P3", "tampa": {"p": [9.45, 0.6, -75.0], "argola": true, "casas": 2, "o_que_e": "a tampa baixa na rocha, com duas casas de pontos lado a lado na altura de uma criança: abre («Tentar abrir») com o nome de um dos mais velhos de H3 ao lado do nome da criança, em qualquer ordem (amar é escrever o padrão do outro ao lado do seu); errado: o escuro curto e só o giz da tampa sai"}, "gema": "cidade"},
  "elevador": {"rect": [2.25, -16.25, 5.75, -12.75], "porta": "W", "o_que_e": "o poço ELEV da planta: a cabine para a Biblioteca (o 2º cruzamento da divisa)"},
  "volta_altar": {"p": [-2.5, -33.0], "o_que_e": "a porta da s17 na parede oeste da rua, com uma ponte sobre o canal"},
  "portao_cap5": {"p": [2.5, 0.0], "argola": false, "o_que_e": "o portão do capítulo 5 na parede sul do cais (SAIDA_45), fechado; a água passa por baixo para o escuro"},
  "ecos": {"total": 35, "perto": 12, "casas": 8, "praca": 4, "longe": 23, "somem": "só os de longe e os 4 da praça, nunca os 8 das três casas"},
  "custo": {"ponto": 1.5, "parar": 1.4, "eco": 4, "apagar": 2, "tentar": 5, "recusa": 6, "pensar_gema": 7}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const PR = SALA.partes.praca.rect;
const RU = SALA.partes.rua.rect;
const CA = SALA.partes.cais.rect;
const HP = SALA.partes.praca.teto; // 22
const HR = SALA.partes.rua.teto; // 12
const HC = SALA.partes.cais.teto; // 8
const YC = SALA.partes.cais.chao; // -6
const REGRA = cidadeNomes(SALA, { lex: WORDS as unknown as { id: string; g?: { p?: number[]; l?: [number, number][] } }[] });
const BAL_Y = SALA.mundo.entrada.y; // 20: o balcão
const ALCOVA = { x0: -0.5, x1: 3.5, z0: Z0, z1: -73, topo: 24.2 }; // (o vão do teto em cima do balcão: o arco da entrada não cabe nos 2 m até o teto)
const CF = 0.22; // a meia largura da moldura de uma casa de pontos (m)
const CS = 0.13; // o passo da grade dela
const CANAL_W = 1.6;
const CANAL_Y = -0.25; // a água no canal
const POCA_X1 = 3.7; // o cais: a água vai até aqui; o caminho fica a leste
const FURO_R = 0.45; // (o 3º furo: menor que o da s9)
const [FX, FZ] = SALA.furo.p;
const FRIO = 0xb8d6cc;
const PAGE37 = 'p37';
const PAGE38 = 'p38';
const PONTE_EW = { x0: -5.5, x1: -4.0 }; // a ponte sobre o canal da praça (para H1 e H2)
const PONTE_NS = { z0: -53.0, z1: -51.5 }; // a ponte sobre o canal que desce (da metade oeste para a leste da praça)
const PONTE_RUA = { z0: SALA.volta_altar.p[1] - 0.75, z1: SALA.volta_altar.p[1] + 0.75 }; // a ponte da volta do altar
const ESC_CAIS = { x0: 6.0, x1: RU[2], z0: -10.0, z1: -2.0 }; // a escada que desce do lado leste da rua ao cais
const ESC_N = 20; // (degraus de 30 cm)

// ── A ESCADA DAS FACHADAS: duas faixas encostadas na parede norte (A, colada a ela; B, para a praça), separadas por uma parede-espinha, em lances
// que voltam: o balcão (A, +20) → L1 (A, para o oeste) → o patamar oeste (+15,5) → L2 (B, para o leste) → o patamar leste (+9,5) → L3 (A, para o
// oeste) → o patamar oeste de baixo (+3,5) → L4 (B, para o leste) → o chão da praça, em (-2; -71,5): o pé, perto de (-1; -69,5) ──
const ZA = [Z0, -73.0] as const; // a faixa A
const ZB = [-73.0, -70.0] as const; // a faixa B
interface Peca {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y: (x: number) => number;
  cheia: boolean; // o bloco vai até o chão (senão, uma laje no ar)
}
const RUN = 0.5; // o piso de cada degrau
// um lance em degraus de x0 (altura y0) a x1 (y1): a altura do degrau em que x está (como os degraus do pátio da s7)
const lance = (xa: number, ya: number, xb: number, yb: number, z: readonly [number, number], cheia: boolean): Peca => {
  const [xl, yl, xh, yh] = ya < yb ? [xa, ya, xb, yb] : [xb, yb, xa, ya];
  const n = Math.round(Math.abs(xh - xl) / RUN);
  return {
    x0: Math.min(xa, xb),
    x1: Math.max(xa, xb),
    z0: z[0],
    z1: z[1],
    cheia,
    y: (x) => {
      const u = Math.max(0, Math.min(1, (x - xl) / (xh - xl)));
      return yl + (Math.ceil(u * n - 1e-6) / n) * (yh - yl);
    },
  };
};
const plano = (x0: number, x1: number, z0: number, z1: number, y: number, cheia: boolean): Peca => ({ x0, x1, z0, z1, cheia, y: () => y });
const W1Y = 15.5;
const E2Y = 9.5;
const W3Y = 3.5;
const PECAS: Peca[] = [
  plano(ALCOVA.x0, ALCOVA.x1, ZA[0], ZA[1], BAL_Y, false), // o balcão
  lance(-8.5, W1Y, ALCOVA.x0, BAL_Y, ZA, false), // L1
  plano(X0, -8.5, ZA[0], ZB[1], W1Y, false), // o patamar oeste de cima
  lance(-8.5, W1Y, 2.5, E2Y, ZB, false), // L2
  plano(2.5, 3.5, ZA[0], ZB[1], E2Y, true), // o patamar leste
  lance(-8.5, W3Y, 2.5, E2Y, ZA, true), // L3
  plano(X0, -8.5, ZA[0], ZB[1], W3Y, true), // o patamar oeste de baixo
  lance(-8.5, W3Y, -2.0, 0, ZB, true), // L4
];

// a textura da casa de pontos (a laje lisa, as nove covinhas e o quadrado da moldura riscado de leve: a mesma do Arrepio, cap. 3)
let casaTex: THREE.CanvasTexture | null = null;
function casaTexture() {
  if (casaTex) return casaTex;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d')!;
  let s = 1031;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  g.fillStyle = '#4a4c4a';
  g.fillRect(0, 0, N, N);
  for (let k = 0; k < 260; k++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
  }
  const px = (m: number) => Math.round(N / 2 + (m / (CF + 0.03)) * (N / 2));
  g.fillStyle = 'rgba(20,22,24,0.55)';
  for (const t of [px(-CF), px(CF)]) {
    g.fillRect(px(-CF), t, px(CF) - px(-CF) + 1, 1);
    g.fillRect(t, px(-CF), 1, px(CF) - px(-CF) + 1);
  }
  for (let i = 0; i < 9; i++) {
    const cx = px(((i % 3) - 1) * CS);
    const cy = px((Math.floor(i / 3) - 1) * CS);
    g.fillStyle = '#121416';
    g.fillRect(cx - 1, cy - 1, 4, 4);
    g.fillStyle = 'rgba(160,166,170,0.45)';
    g.fillRect(cx - 1, cy + 3, 4, 1);
  }
  casaTex = new THREE.CanvasTexture(c);
  casaTex.magFilter = THREE.NearestFilter;
  casaTex.minFilter = THREE.NearestFilter;
  casaTex.colorSpace = THREE.SRGBColorSpace;
  return casaTex;
}

// os NOMES no tampo de uma mesa (um ao lado do outro: a grade 3 × 3 talhada e os pontos do nome, de 6 cm); `null` = o lugar raspado (o VOCÊ não leva
// nomes, B6)
function tampoTexture(nomes: (readonly number[] | null)[]) {
  const W = 192;
  const Hh = 96;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  g.fillStyle = '#6f6a60';
  g.fillRect(0, 0, W, Hh);
  let s = 77;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let k = 0; k < 500; k++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.06)';
    g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * Hh), 1, 1);
  }
  const passo = W / nomes.length;
  nomes.forEach((nm, j) => {
    const cx = passo * (j + 0.5);
    const cy = Hh / 2;
    const d = 15; // (o passo da grade: ~12 cm no tampo)
    if (!nm) {
      // a pedra raspada: uma mancha clara e riscada no lugar do nome
      g.fillStyle = '#8d877b';
      g.fillRect(cx - 24, cy - 24, 48, 48);
      g.fillStyle = 'rgba(40,36,30,0.55)';
      for (let k = 0; k < 14; k++) g.fillRect(cx - 24 + Math.floor(rnd() * 44), cy - 24 + k * 3 + Math.floor(rnd() * 2), 4 + Math.floor(rnd() * 16), 1);
      return;
    }
    for (let i = 0; i < 9; i++) {
      const x = cx + ((i % 3) - 1) * d;
      const y = cy + (Math.floor(i / 3) - 1) * d;
      g.fillStyle = 'rgba(30,28,24,0.6)';
      g.fillRect(x - 1, y - 1, 2, 2);
      if (nm.includes(i)) {
        g.fillStyle = '#f0ebdc';
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// desenhos simples a giz (o lugar do CONTADOR; a FIGURA do lema: uma mão escreve, a outra faz; a mão de ELE que aponta): graybox, o traço fino é do
// cenógrafo
function gizTexture(desenho: (g: CanvasRenderingContext2D) => void, W = 64, Hh = 64) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, W, Hh);
  g.fillStyle = '#e4e0d2';
  desenho(g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const linha = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let k = 0; k <= n; k++) g.fillRect(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), 1, 1);
};

export function buildC4OsQueFicaram(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  let portao5 = () => 0; // (o quanto o portão do capítulo 5 já subiu)
  const comS17 = !!planPlace('Quatro Linhas'); // i18n-ok (chave da planta: sem a s17, a porta da volta do altar é só uma laje na parede)
  let voltaK = 0; // (a porta da volta do altar: 0 fechada, 1 aberta)
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // um bloco sólido (o jogador e o dado batem); `rect` com o alto (só segura quem está abaixo dele) ou sem
  const bloco = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect: boolean | 'cheio' = true) => {
    if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3 || z1 - z0 < 1e-3) return;
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect === 'cheio') rects.push([x0, z0, x1, z1]);
    else if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ OS CHÃOS: a praça e a rua a 0 (menos o canal), o cais a -6 (o caminho a leste da água) ══
  const [CW0, CW1] = [-64 - CANAL_W / 2, -64 + CANAL_W / 2]; // o canal da praça (leste-oeste)
  const [CN0, CN1] = [-0.5 - CANAL_W / 2, -0.5 + CANAL_W / 2]; // o canal que desce (norte-sul)
  kit.add(floorPlane(PR[0], PR[2], PR[1], CW0, 0, M.slabs, 2 * ST));
  kit.add(floorPlane(CN1, PR[2], CW0, PR[3], 0, M.slabs, 2 * ST));
  kit.add(floorPlane(PR[0], CN0, CW1, PR[3], 0, M.slabs, 2 * ST));
  kit.add(floorPlane(RU[0], CN0, RU[1], RU[3], 0, M.slabs, 2 * ST));
  kit.add(floorPlane(CN1, RU[2], RU[1], RU[3], 0, M.slabs, 2 * ST));
  kit.add(floorPlane(POCA_X1, CA[2], CA[1], CA[3], YC, M.rockFloor, ST));

  // ══ AS PAREDES DE FORA ══
  // a praça: o norte (até o balcão; em cima, a parede da entrada), o oeste (com o arco do rio), o leste (com a porta da s11), o sul (com a boca
  // da rua e, em cima dela, o resto da parede até o teto)
  bloco(M.rock, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, BAL_Y, Z0, false);
  rects.push([X0, Z0 - 0.6, X1, Z0, BAL_Y - 0.01]);
  // (o arco do rio é o da s5, do outro lado de 1,5 m de rocha: o rio chega a +2 (-90, o fundo do abismo) e cai no canal; a boca é a do arco de lá,
  // 3,8 m de largura com o meio em z -63,2, até +5,6)
  const ARCO_RIO = { z0: -65.1, z1: -61.3, h: 5.6, rio: 2.0, x0: X0 - 1.5 };
  bloco(M.rock, X0 - 0.6, 0, Z0, X0, HP, ARCO_RIO.z0, 'cheio');
  bloco(M.rock, X0 - 0.6, 0, ARCO_RIO.z1, X0, HP, PR[3], 'cheio');
  bloco(M.rock, X0 - 0.6, ARCO_RIO.h, ARCO_RIO.z0, X0, HP, ARCO_RIO.z1, false);
  rects.push([X0 - 0.6, ARCO_RIO.z0, X0, ARCO_RIO.z1]);
  bloco(M.rock, X0 - 0.6, 0, PR[3], RU[0], HP, PR[3] + 0.6, 'cheio');
  bloco(M.rock, RU[2], 0, PR[3], X1 + 0.6, HP, PR[3] + 0.6, 'cheio');
  bloco(M.rock, RU[0], HR, PR[3], RU[2], HP, PR[3] + 0.6, false);
  // a rua e o cais
  {
    // (a volta do altar, s17: com ela no mundo, o vão na parede oeste da rua; sem ela, a parede inteira)
    const vz = SALA.volta_altar.p[1];
    if (comS17) {
      bloco(M.rock, RU[0] - 0.6, YC, RU[1], RU[0], HR, vz - DW, 'cheio');
      bloco(M.rock, RU[0] - 0.6, YC, vz + DW, RU[0], HR, CA[3] + 0.6, 'cheio');
      bloco(M.rock, RU[0] - 0.6, ARCH_TOP, vz - DW, RU[0], HR, vz + DW, false);
      bloco(M.dressed, RU[0] - 0.6, YC, vz - DW, RU[0], 0, vz + DW, false);
    } else bloco(M.rock, RU[0] - 0.6, YC, RU[1], RU[0], HR, CA[3] + 0.6, 'cheio');
  }
  bloco(M.rock, RU[2], YC, RU[1], RU[2] + 0.6, HR, CA[3] + 0.6, 'cheio');
  bloco(M.rock, RU[0], HC, RU[3] - 0.3, RU[2], HR, RU[3], false); // (o degrau do teto: a rua a +12, o cais a +8)
  // a parede de baixo da rua para o cais (de -6 a 0) e o parapeito da rua em cima dela (menos onde a escada desce)
  bloco(M.dressed, RU[0], YC, RU[3] - 0.3, ESC_CAIS.x0, -0.01, RU[3], false);
  rects.push([RU[0], RU[3] - 0.3, ESC_CAIS.x0, RU[3], -0.3]);
  bloco(M.collar, CN1, 0, RU[3] - 0.3, ESC_CAIS.x0, 1.0, RU[3] - 0.1, false);
  bloco(M.collar, RU[0], 0, RU[3] - 0.3, CN0, 1.0, RU[3] - 0.1, false);
  rects.push([RU[0], RU[3] - 0.35, ESC_CAIS.x0, RU[3] - 0.05, undefined, -1]);
  // o PORTÃO do capítulo 5 (a parede sul do cais): fechado, sem argola; a água passa por baixo dele para o escuro
  const PC = SALA.portao_cap5.p;
  // A BOCA DO ELEVADOR DA CIDADE (?cap6=1; rooms/c6retrato.ts): o corredor do portão do capítulo 5 tem um vão na parede do leste, fechado por uma laje até o elevador
  // ser aberto por baixo. Sem a sala «Retrato» na planta, o corredor é o de sempre
  const CID6 = CAP6 && planPlace('Retrato') ? { x0: PC[0] + DW, x1: PC[0] + DW + 0.3, z0: CA[3] + 1.05, z1: CA[3] + 2.95 } : null; // i18n-ok (chave da planta)
  let lajeCid: THREE.Object3D | undefined;
  {
    const w = 2.4;
    const h = 3.4;
    bloco(M.rock, CA[0], YC, CA[3], PC[0] - w / 2, HC, CA[3] + 0.6, 'cheio');
    bloco(M.rock, PC[0] + w / 2, YC, CA[3], CA[2], HC, CA[3] + 0.6, 'cheio');
    bloco(M.rock, PC[0] - w / 2, YC + h, CA[3], PC[0] + w / 2, HC, CA[3] + 0.6, false);
    const grade = new Batch(); // (?cap5=1: ela sobe; sem o capítulo 5, fica no lote da sala, parada)
    const G = CAP5 ? grade : B;
    for (let x = PC[0] - w / 2 + 0.1; x < PC[0] + w / 2 - 0.05; x += 0.17) G.stone(0.04, h - 0.5, 0.04, M.iron, x, YC + 0.5 + (h - 0.5) / 2, CA[3] - 0.05);
    for (const y of [YC + 0.55, YC + h / 2 + 0.3, YC + h - 0.1]) G.stone(w, 0.06, 0.05, M.iron, PC[0], y, CA[3] - 0.05);
    const caixa: Box = { min: V(PC[0] - w / 2, YC, CA[3] - 0.1), max: V(PC[0] + w / 2, YC + h, CA[3]) };
    boxes.push(caixa);
    if (!CAP5) rects.push([PC[0] - w / 2, CA[3] - 0.1, PC[0] + w / 2, CA[3]]);
    else {
      // O PORTÃO QUE ABRE (o capítulo 5): com o ENTÃO no dado (o altar da s17), sobe quando o jogador chega à passarela; e fica em cima
      const g = new THREE.Group();
      kit.group.add(g);
      g.userData.portaoCap5 = true;
      for (const m of grade.flush(new Kit('troca'), false)) g.add(m);
      let k = 0;
      let subindo = false;
      portao5 = () => k;
      upd.push((dt) => {
        if (!subindo && ctx.flag('deslizar') && ctx.here() && ctx.feetY() < YC + 1 && Math.hypot(ctx.player.pos.x - PC[0], ctx.player.pos.z - CA[3]) < 4.5) {
          subindo = true;
          ctx.sfx('door');
        }
        if (subindo && k < 1) k = Math.min(1, k + dt / 2.2);
        g.position.y = (h - 0.3) * k * k * (3 - 2 * k);
        caixa.min.y = YC + g.position.y;
        caixa.max.y = YC + h + g.position.y;
      });
      if (CID6) upd.push(() => void (lajeCid && (lajeCid.visible = !ctx.flag('cidade6'))));
      // A PASSARELA: três lajes por cima da água, do caminho do cais ao portão (a água passa por baixo delas)
      for (const [i, z0] of [-2.3, -1.52, -0.74].entries()) B.stone(2.66, 0.14, 0.72, M.collar, PC[0] + 0.02 * (i - 1), YC - 0.05, z0 + 0.36);
    }
    // (o escuro para onde a água vai)
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.dark);
    fundo.visible = !CAP5; // (com o capítulo 5, ali começa o corredor)
    fundo.position.set(PC[0], YC + h / 2, CA[3] + 1.2);
    fundo.rotation.y = Math.PI;
    fundo.userData.noPlan = true;
    fundo.userData.noCollide = true;
    kit.group.add(fundo);
  }

  // ══ OS TETOS: a praça a +22 (com o furo F, a boca da laje da s6 e o vão do balcão), a rua a +12, o cais a +8 ══
  // (a laje partida da s6 fica em cima da praça: no mundo, x 30,5 a 34 e y -15,5 a -12; aqui, x -2 a 1,5 e z -65,5 a -62)
  const BOCA = { x0: -2.0, x1: 1.5, z0: -65.5, z1: -62.0 };
  {
    const sh = new THREE.Shape();
    sh.moveTo(PR[0], PR[1]);
    sh.lineTo(ALCOVA.x0, PR[1]);
    sh.lineTo(ALCOVA.x0, ALCOVA.z1);
    sh.lineTo(ALCOVA.x1, ALCOVA.z1);
    sh.lineTo(ALCOVA.x1, PR[1]);
    sh.lineTo(PR[2], PR[1]);
    sh.lineTo(PR[2], PR[3]);
    sh.lineTo(PR[0], PR[3]);
    sh.closePath();
    const furo = new THREE.Path();
    furo.absarc(FX, FZ, FURO_R, 0, Math.PI * 2, true);
    sh.holes.push(furo);
    const boca = new THREE.Path();
    boca.moveTo(BOCA.x0, BOCA.z0);
    boca.lineTo(BOCA.x0, BOCA.z1);
    boca.lineTo(BOCA.x1, BOCA.z1);
    boca.lineTo(BOCA.x1, BOCA.z0);
    boca.closePath();
    sh.holes.push(boca);
    const geo = new THREE.ShapeGeometry(sh, 16);
    geo.rotateX(Math.PI / 2);
    geo.translate(0, HP, 0);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4);
    const teto = new THREE.Mesh(geo, M.rock);
    teto.userData.noPlan = true;
    kit.add(teto);
    // o vão do balcão (o arco da entrada sobe até 22,65) e a garganta da laje da s6 (a rocha de 3 m até o chão dela)
    bloco(M.rock, ALCOVA.x0 - 0.3, HP, ALCOVA.z0, ALCOVA.x0, ALCOVA.topo, ALCOVA.z1, false);
    bloco(M.rock, ALCOVA.x1, HP, ALCOVA.z0, ALCOVA.x1 + 0.3, ALCOVA.topo, ALCOVA.z1, false);
    bloco(M.rock, ALCOVA.x0 - 0.3, HP, ALCOVA.z1, ALCOVA.x1 + 0.3, ALCOVA.topo, ALCOVA.z1 + 0.3, false);
    bloco(M.rock, ALCOVA.x0 - 0.3, ALCOVA.topo, ALCOVA.z0, ALCOVA.x1 + 0.3, ALCOVA.topo + 0.3, ALCOVA.z1 + 0.3, false);
    for (const [x0, z0, x1, z1] of [
      [BOCA.x0 - 0.3, BOCA.z0 - 0.3, BOCA.x1 + 0.3, BOCA.z0],
      [BOCA.x0 - 0.3, BOCA.z1, BOCA.x1 + 0.3, BOCA.z1 + 0.3],
      [BOCA.x0 - 0.3, BOCA.z0, BOCA.x0, BOCA.z1],
      [BOCA.x1, BOCA.z0, BOCA.x1 + 0.3, BOCA.z1],
    ])
      bloco(M.rock, x0, HP, z0, x1, HP + 3.0, z1, false);
    // (lá em cima, a oficina da s6: de baixo, só a luz quente dela no fim da garganta. Não se desenha a s6 pela boca: seriam ~100 chamadas de
    // desenho a mais em quase toda vista da praça; de cima para baixo, sim, a s6 desenha a praça)
    const brilho = new THREE.Mesh(new THREE.PlaneGeometry(BOCA.x1 - BOCA.x0, BOCA.z1 - BOCA.z0), new THREE.MeshBasicMaterial({ color: 0x5a3a1e }));
    brilho.rotation.x = Math.PI / 2;
    brilho.position.set((BOCA.x0 + BOCA.x1) / 2, HP + 2.95, (BOCA.z0 + BOCA.z1) / 2);
    brilho.userData.noPlan = true;
    brilho.userData.noCollide = true;
    kit.group.add(brilho);
    // a rua e o cais
    for (const [z0, z1, y] of [[RU[1], RU[3], HR], [CA[1], CA[3], HC]] as const) {
      const c = new THREE.Mesh(planoMetros(RU[2] - RU[0], z1 - z0, RU[0], z0), M.rock);
      c.rotation.x = Math.PI / 2;
      c.position.set((RU[0] + RU[2]) / 2, y, (z0 + z1) / 2);
      c.userData.noPlan = true;
      kit.add(c);
    }
  }

  // ══ O FURO F (o 3º da face 6): o poço, a moeda de céu, o feixe reto até o tampo da mesa de lance, a mancha fria nele ══
  const ML = SALA.mesa_lance;
  {
    const L = 5;
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(FURO_R, FURO_R + 0.06, L, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.position.set(FX, HP + L / 2, FZ);
    tubo.userData.noPlan = true;
    tubo.userData.noCollide = true;
    kit.group.add(tubo);
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(FURO_R + 0.04, 20), new THREE.MeshBasicMaterial({ color: 0xe6f2ec, fog: false }));
    ceu.rotation.x = Math.PI / 2;
    ceu.position.set(FX, HP + L, FZ);
    ceu.userData.noPlan = true;
    ceu.userData.noCollide = true;
    kit.group.add(ceu);
    lightShaft(kit.group, V(FX, HP, FZ), V(FX, ML.altura, FZ), FURO_R * 0.85, 0.55, FRIO, 0.05);
    fineDust(kit.group, V(FX, HP - 1, FZ), V(FX, ML.altura + 0.3, FZ), 0.4, 0.55, 160, 0xe8f4ee);
    manchaFria(kit.group, FX, ML.altura, FZ, 0.6, FRIO);
    // A ÚNICA LUZ FRIA DA CIDADE: a do furo, em cima da mesa de lance
    kit.light(FX, ML.altura + 2.2, FZ, 0x8fbcae, 12).range = 7;
  }
  // a MESA DE LANCE (vazia: não é puzzle)
  {
    const [w, d] = ML.tamanho;
    const m = new THREE.Mesh(blocoGeo(w, 0.18, d, 10101), M.stone);
    m.position.set(ML.p[0], ML.altura - 0.09, ML.p[1]);
    B.add(m);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.stone(0.3, ML.altura - 0.18, 0.3, M.dressed, ML.p[0] + sx * (w / 2 - 0.3), (ML.altura - 0.18) / 2, ML.p[1] + sz * (d / 2 - 0.3));
    bloco(M.dressed, ML.p[0] - w / 2, 0, ML.p[1] - d / 2, ML.p[0] + w / 2, 0.01, ML.p[1] + d / 2, false);
    boxes.push({ min: V(ML.p[0] - w / 2, 0, ML.p[1] - d / 2), max: V(ML.p[0] + w / 2, ML.altura, ML.p[1] + d / 2) });
    rects.push([ML.p[0] - w / 2, ML.p[1] - d / 2, ML.p[0] + w / 2, ML.p[1] + d / 2]);
  }

  // ══ A ENTRADA (o balcão, no alto da parede norte: a parede do fundo) e a SAÍDA (a porta da parede leste da praça, para a s11: sem trava) ══
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: BAL_Y, h: ALCOVA.topo - BAL_Y, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS11 = !!planPlace('Portas Iguais'); // i18n-ok (chave da planta: sem a s11, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: HP, lamps: 1, connected: comS11, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, PR[3]) });
  door.setOpen(1); // (aberta: sem trava. O gancho do sino: `ctx.flag('portas')` = a s11 já foi resolvida, docs/cap4/puzzles.md §11.8)

  // ══ A ESCADA DAS FACHADAS (os terraços colados à parede norte) ══
  const LAJE = 0.6; // a espessura das lajes no ar
  const ES = SALA.esconderijo;
  const H3 = SALA.casas.H3;
  const PW = 0.15; // a meia espessura das paredes das casas
  for (const p of PECAS) {
    const ehLance = p.y(p.x0) !== p.y(p.x1);
    const passos = ehLance ? Math.round((p.x1 - p.x0) / RUN) : 1;
    for (let k = 0; k < passos; k++) {
      const xa = p.x0 + ((p.x1 - p.x0) * k) / passos;
      const xb = p.x0 + ((p.x1 - p.x0) * (k + 1)) / passos;
      const top = p.y((xa + xb) / 2);
      const y0 = p.cheia ? 0 : top - LAJE;
      bloco(M.dressed, xa, y0, p.z0, xb, top, p.z1, false);
    }
  }
  // a parede-espinha entre as faixas (de x -8,5 a 3,5): até 1 m acima de L1 (o parapeito de quem desce L2 e L1); no balcão, o peitoril dele; no
  // patamar leste, a passagem de uma faixa à outra (a +9,5)
  {
    const L1 = PECAS[1];
    for (let x = -8.5; x < ALCOVA.x0 - 1e-6; x += RUN) bloco(M.dressed, x, 0, ZA[1] - 0.15, x + RUN, L1.y(x + RUN / 2) + 1.0, ZA[1] + 0.15, false);
    // (§255: o parapeito do balcão com 0,8 m, não 1 m: a câmera acaba em 40 m e, com o parapeito alto, o chão da praça ficava todo atrás dele; a
    // colisão continua a mesma, o jogador não passa)
    bloco(M.dressed, ALCOVA.x0, 0, ZA[1] - 0.15, 2.5, BAL_Y + 0.8, ZA[1] + 0.15, false);
    bloco(M.dressed, 2.5, E2Y + 2.6, ZA[1] - 0.15, ALCOVA.x1, BAL_Y + 0.8, ZA[1] + 0.15, false);
    rects.push([-8.5, ZA[1] - 0.15, 2.5, ZA[1] + 0.15]);
    rects.push([2.5, ZA[1] - 0.15, ALCOVA.x1, ZA[1] + 0.15, undefined, E2Y + 1.5]);
    // (o balcão: o peitoril do lado leste, sobre o patamar leste e o canto escondido)
    bloco(M.collar, ALCOVA.x1 - 0.15, BAL_Y, ZA[0], ALCOVA.x1, BAL_Y + 1.0, ZA[1], false);
    rects.push([ALCOVA.x1 - 0.15, ZA[0], ALCOVA.x1, ZA[1], undefined, BAL_Y - 1]);
  }
  // o parapeito da faixa B, para a praça (z -70): em L2, nos patamares e em L4 (até o chão)
  {
    const par = (x0: number, x1: number, y: number) => bloco(M.collar, x0, y, ZB[1] - 0.15, x1, y + 1.0, ZB[1] + 0.15, false);
    const L2 = PECAS[3];
    const L4 = PECAS[7];
    par(X0, -8.5, W1Y);
    par(X0, -8.5, W3Y);
    for (let x = -8.5; x < 2.5 - 1e-6; x += RUN) par(x, x + RUN, L2.y(x + RUN / 2));
    par(2.5, H3.rect[0] - PW, E2Y);
    // (§258, o Pedro caía dali: o lado leste do patamar, a fresta até a parede de H3 fica cheia de pedra e leva o parapeito, fora do caminho)
    bloco(M.dressed, ALCOVA.x1, 0, ES.rect[3], H3.rect[0] - PW, E2Y, ZB[1], false);
    bloco(M.collar, ALCOVA.x1 + 0.05, E2Y, ES.rect[3], H3.rect[0] - PW, E2Y + 1.0, ZB[1] + 0.15, false);
    rects.push([ALCOVA.x1 + 0.05, ES.rect[3], H3.rect[0] - PW, ZB[1] + 0.15, undefined, E2Y]);
    for (let x = -8.5; x < -2.0 - 1e-6; x += RUN) {
      const y = L4.y(x + RUN / 2);
      bloco(M.dressed, x, 0, ZB[1] - 0.15, x + RUN, y + 0.9, ZB[1] + 0.15, false);
    }
    rects.push([X0, ZB[1] - 0.15, -2.0, ZB[1] + 0.15]);
    rects.push([-2.0, ZB[1] - 0.15, ALCOVA.x1, ZB[1] + 0.15, undefined, 1.0]);
    // (o patamar leste vai até o chão: quem anda embaixo de L2 bate nele; a parede do canto escondido, a leste)
    rects.push([2.5, ZA[0], ALCOVA.x1, ZB[1], E2Y]);
    rects.push([ALCOVA.x1, ES.rect[3], H3.rect[0] - PW, ZB[1], E2Y]); // (a fresta entre o patamar leste e a parede de H3)
    rects.push([X0, ZA[0], 2.5, ZA[1], W3Y - 0.1]); // (a faixa A embaixo de L3 e do patamar de baixo: cheia)
    {
      const L4 = PECAS[7];
      for (let x = -8.5; x < -2.0 - 1e-6; x += RUN) rects.push([x, ZB[0], x + RUN, ZB[1], L4.y(x + RUN / 2)]);
      rects.push([X0, ZB[0], -8.5, ZB[1], W3Y]);
    }
    bloco(M.rock, ALCOVA.x1, 0, Z0, SALA.esconderijo.rect[0], HP, SALA.esconderijo.rect[3], 'cheio');
  }
  // ══ O CANTO ESCONDIDO (entre os fundos de H3 e a parede norte: coberto; só se entra pela porta baixa dos fundos de H3) ══
  bloco(M.dressed, ES.rect[0], 2.6, ES.rect[1], ES.rect[2], 3.0, ES.rect[3], false);

  // ══ O CANAL: entra pelo arco do rio (parede oeste), corre para o leste, desce a rua colado à parede oeste dela e cai 6 m no cais ══
  // (§255: a água que corre no canal, as quedas e o cais são da arte, `aguaCidade`, depois do lote; aqui fica o leito)
  // as bordas do canal (a pedra lavrada, rente) e a queda no cais
  for (const [x0, z0, x1, z1] of [
    [X0, CW0 - 0.12, CN1, CW0],
    [X0, CW1, CN0, CW1 + 0.12],
    [CN0 - 0.12, CW1, CN0, RU[3]],
    [CN1, CW0, CN1 + 0.12, RU[3] - 0.3],
  ])
    B.stone(x1 - x0, 0.06, z1 - z0, M.collar, (x0 + x1) / 2, 0.03, (z0 + z1) / 2);
  // (as paredes da vala, de pedra lavrada, do chão ao fundo)
  for (const [x0, z0, x1, z1] of [
    [X0, CW0, CN1, CW0 + 0.05],
    [X0, CW1 - 0.05, CN0, CW1],
    [CN0, CW1, CN0 + 0.05, RU[3]],
    [CN1 - 0.05, CW0, CN1, RU[3]],
  ])
  {
    B.stone(x1 - x0, 0.6, z1 - z0, M.dressed, (x0 + x1) / 2, -0.3, (z0 + z1) / 2);
    boxes.push({ min: V(x0, -0.6, z0), max: V(x1, 0.06, z1) });
  }
  {
    const zb = CAP5 ? -2.3 : CA[3]; // (com o capítulo 5, a mureta acaba onde começa a passarela do portão)
    B.stone(0.2, 0.4, zb - CA[1], M.collar, POCA_X1, YC + 0.2, (CA[1] + zb) / 2);
    boxes.push({ min: V(POCA_X1 - 0.1, YC, CA[1]), max: V(POCA_X1 + 0.1, YC + 0.4, zb) });
  }
  // as pontes (lajes baixas: anda-se por cima)
  const ponte = (x0: number, x1: number, z0: number, z1: number) => {
    B.stone(x1 - x0, 0.2, z1 - z0, M.stone, (x0 + x1) / 2, -0.07, (z0 + z1) / 2);
    boxes.push({ min: V(x0, -0.6, z0), max: V(x1, 0.03, z1) });
  };
  ponte(PONTE_EW.x0, PONTE_EW.x1, CW0 - 0.1, CW1 + 0.1);
  ponte(CN0 - 0.1, CN1 + 0.1, PONTE_NS.z0, PONTE_NS.z1);
  ponte(CN0 - 0.1, CN1 + 0.1, PONTE_RUA.z0, PONTE_RUA.z1);
  // o canal segura o jogador (menos nas pontes); a água do cais também
  rects.push([X0, CW0, PONTE_EW.x0, CW1], [PONTE_EW.x1, CW0, CN1, CW1]);
  rects.push([CN0, CW1, CN1, PONTE_NS.z0], [CN0, PONTE_NS.z1, CN1, PONTE_RUA.z0], [CN0, PONTE_RUA.z1, CN1, RU[3]]);
  if (!CAP5) rects.push([CA[0], CA[1], POCA_X1 + 0.1, CA[3], YC + 1.0]);
  else rects.push([CA[0], CA[1], POCA_X1 + 0.1, -2.3, YC + 1.0], [CA[0], -2.3, SALA.portao_cap5.p[0] - 1.2, CA[3], YC + 1.0]); // (menos a passarela do portão)
  // o ARCO DO RIO: o túnel de 1,5 m até o arco da s5 (dele se vê o fundo do abismo: a s5 se desenha por ele, `views` dela) e o rio que cai do
  // fundo do abismo (+2) no canal
  {
    const zc = (ARCO_RIO.z0 + ARCO_RIO.z1) / 2;
    for (const [z0, z1] of [[ARCO_RIO.z0 - 0.3, ARCO_RIO.z0], [ARCO_RIO.z1, ARCO_RIO.z1 + 0.3]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(X0 - ARCO_RIO.x0, ARCO_RIO.h + 0.8, z1 - z0), M.rock);
      m.position.set((X0 + ARCO_RIO.x0) / 2, (ARCO_RIO.h + 0.8) / 2 - 0.6, (z0 + z1) / 2);
      m.userData.noPlan = true;
      kit.group.add(m);
    }
    const tt = new THREE.Mesh(new THREE.BoxGeometry(X0 - ARCO_RIO.x0, 0.3, ARCO_RIO.z1 - ARCO_RIO.z0 + 0.6), M.rock);
    tt.position.set((X0 + ARCO_RIO.x0) / 2, ARCO_RIO.h + 0.15, zc);
    tt.userData.noPlan = true;
    kit.group.add(tt);
    // (§257: o rio do túnel é a água que corre, `aguaCidade`: acelera até a quina e cai no canal)
    // (o degrau de rocha de onde o rio cai, embaixo da água de cima)
    const deg = new THREE.Mesh(new THREE.BoxGeometry(X0 - ARCO_RIO.x0, ARCO_RIO.rio + 0.6, ARCO_RIO.z1 - ARCO_RIO.z0), M.rock);
    deg.position.set((X0 - 0.12 + ARCO_RIO.x0) / 2 - 0.01, (ARCO_RIO.rio - 0.6) / 2 - 0.01, zc);
    deg.userData.noPlan = true;
    kit.group.add(deg);
  }

  // ══ AS TRÊS CASAS DA CONVERSA (H1 e H2 a oeste, ao sul do canal; H3 no canto nordeste): as paredes, a porta, a mesa da família ══
  const ALT = 3.4; // a altura das paredes das casas (abertas em cima)
  const casaParede = (x0: number, z0: number, x1: number, z1: number, vao?: { at: number; w: number; h?: number }) => {
    const ehX = x1 - x0 > z1 - z0; // a parede corre em x
    if (!vao) return bloco(M.dressed, x0, 0, z0, x1, ALT, z1);
    const [a0, a1] = ehX ? [x0, x1] : [z0, z1];
    const v0 = vao.at - vao.w / 2;
    const v1 = vao.at + vao.w / 2;
    const h = vao.h ?? 2.3;
    if (ehX) {
      bloco(M.dressed, a0, 0, z0, v0, ALT, z1);
      bloco(M.dressed, v1, 0, z0, a1, ALT, z1);
      bloco(M.dressed, v0, h, z0, v1, ALT, z1, false);
    } else {
      bloco(M.dressed, x0, 0, a0, x1, ALT, v0);
      bloco(M.dressed, x0, 0, v1, x1, ALT, a1);
      bloco(M.dressed, x0, h, v0, x1, ALT, v1, false);
    }
  };
  const H1 = SALA.casas.H1;
  const H2 = SALA.casas.H2;
  // H1 e H2 (a parede oeste é a da praça; a porta para o leste)
  for (const h of [H1, H2]) {
    const [x0, z0, x1, z1] = h.rect;
    casaParede(x0, z0, x1 + PW, z0 + 2 * PW);
    casaParede(x0, z1 - 2 * PW, x1 + PW, z1);
    casaParede(x1 - PW, z0, x1 + PW, z1, { at: h.porta[1], w: 1.2 });
  }
  // H3 (a parede oeste é a da praça; a porta para o oeste, na ponta sul dela, a única que dá na praça: o resto da parede encosta no patamar leste da
  // escada; a porta baixa dos fundos, para o canto escondido)
  {
    const [x0, z0, x1, z1] = H3.rect;
    casaParede(x0 - PW, z0, x1, z0 + 2 * PW, { at: H3.fundos[0], w: 0.9, h: 1.9 });
    casaParede(x0 - PW, z1 - 2 * PW, x1, z1);
    casaParede(x0 - PW, z0, x0 + PW, z1, { at: H3.porta[1], w: 1.2 });
  }
  // as mesas da família (com os nomes no tampo) e os bancos
  const MESA = { w: 1.7, d: 1.0, h: 0.74 };
  const planos: THREE.Mesh[] = []; // (os planos pintados: o atlas, no fim)
  const tampo = (mx: number, mz: number, nomes: (readonly number[] | null)[]) => {
    bloco(M.dressed, mx - MESA.w / 2 + 0.1, 0, mz - MESA.d / 2 + 0.1, mx + MESA.w / 2 - 0.1, MESA.h - 0.08, mz + MESA.d / 2 - 0.1, 'cheio');
    const m = new THREE.Mesh(blocoGeo(MESA.w, 0.08, MESA.d, 10201 + Math.round(mz)), M.stone);
    m.position.set(mx, MESA.h - 0.04, mz);
    B.add(m);
    boxes.push({ min: V(mx - MESA.w / 2, 0, mz - MESA.d / 2), max: V(mx + MESA.w / 2, MESA.h, mz + MESA.d / 2) });
    rects.push([mx - MESA.w / 2, mz - MESA.d / 2, mx + MESA.w / 2, mz + MESA.d / 2]);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(MESA.w - 0.1, MESA.d - 0.1), lambert(tampoTexture(nomes), 0xffffff));
    (n.material as THREE.MeshLambertMaterial).polygonOffset = true;
    (n.material as THREE.MeshLambertMaterial).polygonOffsetFactor = -2;
    n.rotation.x = -Math.PI / 2;
    n.position.set(mx, MESA.h + 0.003, mz);
    n.userData.noCollide = true;
    planos.push(n); // (§255: no atlas, com os desenhos a giz: um desenho só)
  };
  const NM = SALA.nomes as Record<string, number[]>;
  tampo(H1.mesa[0], H1.mesa[1], [NM.P1, NM.C1, NM.Q1]);
  tampo(H2.mesa[0], H2.mesa[1], [NM.P2, NM.C2, NM.Q2]);
  tampo(H3.mesa[0], H3.mesa[1], [NM.P3, null, NM.Q3]);
  // ELE no tampo de H3, junto da cadeira vazia: uma tabuinha de pedra em pé no tampo, virada para ela, e a figura de uma mão que aponta para ela,
  // deitada no tampo (o achado de ELE: a figura e o glifo juntos)
  {
    const [mx, mz] = H3.mesa;
    const tx = mx + 0.45;
    const tz = mz + 0.3;
    const tab = new THREE.Mesh(blocoGeo(0.34, 0.3, 0.06, 10301), M.collar);
    tab.position.set(tx, MESA.h + 0.15, tz);
    B.add(tab);
    boxes.push({ min: V(tx - 0.17, MESA.h, tz - 0.03), max: V(tx + 0.17, MESA.h + 0.3, tz + 0.03) }); // (o dado bate nela)
    kit.inscribe({ words: ['ele'], x: tx, y: MESA.h + 0.16, z: tz + 0.032, nx: 0, nz: 1, size: 0.18, age: 0.25, seed: 10303 });
    const mao = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.26),
      new THREE.MeshLambertMaterial({
        map: gizTexture((c) => {
          // a mão que aponta (o dedo para o sul, a cadeira vazia)
          c.fillRect(24, 10, 16, 22);
          c.fillRect(29, 32, 6, 24);
          c.fillRect(18, 14, 6, 12);
        }),
        transparent: true,
        alphaTest: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    mao.rotation.x = -Math.PI / 2;
    mao.position.set(mx + 0.05, MESA.h + 0.009, mz + 0.3);
    mao.userData.noCollide = true;
    planos.push(mao);
  }
  // os bancos (os mais velhos de frente um para o outro; a criança no lado sul; em H3, a cadeira vazia)
  const banco = (x: number, z: number) => bloco(M.wood, x - 0.22, 0, z - 0.22, x + 0.22, 0.44, z + 0.22);
  const ASSENTO: Record<string, { x: number; z: number; yaw: number }> = {};
  for (const [h, ks] of [[H1, ['P1', 'Q1', 'C1']], [H2, ['P2', 'Q2', 'C2']], [H3, ['P3', 'Q3', 'C3']]] as const) {
    const [mx, mz] = h.mesa;
    ASSENTO[ks[0]] = { x: mx - 1.2, z: mz, yaw: Math.PI / 2 };
    ASSENTO[ks[1]] = { x: mx + 1.2, z: mz, yaw: -Math.PI / 2 };
    ASSENTO[ks[2]] = { x: mx, z: mz + 0.85, yaw: Math.PI };
    for (const k of ks) banco(ASSENTO[k].x, ASSENTO[k].z);
  }

  // ══ AS CASAS DE PONTOS: a parede da família de cada casa (onde se escreve; ao lado, onde eles respondem) e as duas da tampa ══
  const casaMat = lambert(casaTexture(), 0xffffff);
  interface CasaP {
    mesh: THREE.Mesh;
    c: THREE.Vector3;
    n: THREE.Vector3;
    r: THREE.Vector3; // a direita de quem lê
  }
  const mkCasa = (x: number, y: number, z: number, nx: number, nz: number): CasaP => {
    const lado = 2 * CF + 0.06;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(nz) > 0.5 ? lado : 0.03, lado, Math.abs(nz) > 0.5 ? 0.03 : lado), casaMat);
    mesh.position.set(x + nx * 0.006, y, z + nz * 0.006);
    kit.add(mesh); // (é superfície: o giz risca nela)
    // a moldura lavrada por fora (o encaixe da casa)
    const o = CF + 0.06;
    for (const s of [-1, 1]) {
      const px = x + nx * 0.03 + (Math.abs(nz) > 0.5 ? s * o : 0);
      const pz = z + nz * 0.03 + (Math.abs(nx) > 0.5 ? s * o : 0);
      B.stone(Math.abs(nz) > 0.5 ? 0.05 : 0.06, 2 * o, Math.abs(nx) > 0.5 ? 0.05 : 0.06, M.collar, px, y, pz);
      B.stone(Math.abs(nz) > 0.5 ? 2 * o + 0.05 : 0.06, 0.05, Math.abs(nx) > 0.5 ? 2 * o + 0.05 : 0.06, M.collar, x + nx * 0.03, y + s * o, z + nz * 0.03);
    }
    const fx = Math.abs(nx) > 0.5 ? 0.09 : o + 0.06;
    const fz = Math.abs(nz) > 0.5 ? 0.09 : o + 0.06;
    boxes.push({ min: V(x + Math.min(0, nx * 0.09) - (Math.abs(nz) > 0.5 ? fx : 0), y - o - 0.06, z + Math.min(0, nz * 0.09) - (Math.abs(nx) > 0.5 ? fz : 0)), max: V(x + Math.max(0, nx * 0.09) + (Math.abs(nz) > 0.5 ? fx : 0), y + o + 0.06, z + Math.max(0, nz * 0.09) + (Math.abs(nx) > 0.5 ? fz : 0)) });
    return { mesh, c: V(x + nx * 0.021, y, z + nz * 0.021), n: V(nx, 0, nz), r: V(nz, 0, -nx) };
  };
  const leCasa = (c: CasaP) => {
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y] as [number, number]);
    return lerPontos(pts, CS, CF, WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[]);
  };
  // a parede da família: a casa de escrever no ponto do projeto; a da resposta ao lado, para o lado da porta (em H1, para o sul)
  const parede: Record<string, { escreve: CasaP; resposta: CasaP }> = {};
  for (const [k, h, nx, dz] of [['H1', H1, -1, 0.62], ['H2', H2, -1, -0.62], ['H3', H3, 1, 0.62]] as const) {
    const [px, py, pz] = h.parede;
    const wx = nx < 0 ? h.rect[2] - PW : h.rect[0] + PW;
    parede[k] = { escreve: mkCasa(wx, py, pz, nx, 0), resposta: mkCasa(wx, py, pz + dz, nx, 0) };
    void px;
  }
  // a tampa (a gema 3): o nicho baixo na rocha da ponta leste, com a argola; as duas casas lado a lado, na altura de uma criança, na parede norte
  // do canto, junto dele (no ponto do projeto não cabem as duas casas e o nicho: o canto tem 2 m de fundo)
  const TP = ES.tampa.p;
  const nicho = makeGemNiche(kit, ctx, TP[0], TP[1], TP[2], -1, 0, undefined, ES.gema);
  argola(nicho.slab, 0, 0.12, 0.065, 0, { chapa: true });
  const tampaCasas = [mkCasa(7.75, 0.95, ES.rect[1], 0, 1), mkCasa(8.45, 0.95, ES.rect[1], 0, 1)];

  // ══ O RESTO DA PRAÇA: o sino mudo e a placa de pressão, o lugar do Contador, o muro do lema e o beco, a luz das casas ══
  {
    const [sx, sz] = SALA.sino.p;
    for (const dx of [-0.9, 0.9]) bloco(M.dressed, sx + dx - 0.2, 0, sz - 0.2, sx + dx + 0.2, 3.6, sz + 0.2);
    bloco(M.dressed, sx - 1.2, 3.6, sz - 0.25, sx + 1.2, 3.95, sz + 0.25, false);
    // (§255: o bronze do sino, a coroa e a argola do badalo que não está, as bases e os capitéis: a arte)
    B.stone(0.6, 0.12, 0.6, M.iron, sx, 3.55, sz);
    boxes.push({ min: V(sx - 0.6, 2.55, sz - 0.6), max: V(sx + 0.6, 3.6, sz + 0.6) });
    const pp = SALA.placa_parede.p;
    const placa = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20), M.iron);
    placa.rotation.z = Math.PI / 2;
    placa.position.set(pp[0] - 0.01, pp[1], pp[2]);
    B.add(placa);
    boxes.push({ min: V(pp[0] - 0.06, pp[1] - 0.5, pp[2] - 0.5), max: V(X1, pp[1] + 0.5, pp[2] + 0.5) });
    // o CONTADOR: a frente da casa virada para a praça. O muro em que ele se desenha é de cantaria escura (o giz velho some na pedra clara), numa
    // moldura de pedra clara, rente à parede (4 e 6 cm: nada em que tropeçar). A cena é de c4conta.ts, mais abaixo
    const cz = SALA.contador.p[2];
    B.stone(0.04, 3.55, 3.3, M.dressed, X1 - 0.02, 1.775, cz);
    for (const s2 of [-1, 1]) B.stone(0.06, 3.55, 0.32, M.collar, X1 - 0.03, 1.775, cz + s2 * 1.81);
    B.stone(0.08, 0.3, 4.1, M.collar, X1 - 0.04, 3.7, cz);
    // o muro do lema (virado para o norte) e o beco atrás dele
    const [[mx0, mz], [mx1]] = SALA.lema.muro;
    bloco(M.collar, mx0, 0, mz - 0.17, mx1, SALA.lema.altura, mz + 0.17);
    const lx = mx1 - 1.0;
    kit.inscribe({ words: SALA.lema.frase, x: lx, y: 2.2, z: mz - 0.18, nx: 0, nz: -1, size: 0.34, age: 0.3, seed: 10401 });
    const fig = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.6),
      new THREE.MeshLambertMaterial({
        map: gizTexture(
          (c) => {
            // uma mão escreve (com a pena) e a outra faz (assenta um bloco)
            c.fillRect(8, 18, 14, 10);
            linha(c, 22, 20, 30, 12);
            linha(c, 8, 30, 30, 30);
            c.fillRect(38, 22, 14, 10);
            c.fillRect(42, 12, 10, 8);
            linha(c, 36, 32, 58, 32);
          },
          64,
          40,
        ),
        transparent: true,
        alphaTest: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    fig.position.set(lx, 1.3, mz - 0.18);
    fig.rotation.y = Math.PI;
    fig.userData.noCollide = true;
    planos.push(fig);
  }
  const interactables: Interactable[] = [];
  let eleLote: (() => THREE.Object3D[]) | null = null;
  let eleMalhas: THREE.Object3D[] = [];
  let eleLuz: ReturnType<typeof kit.light> | null = null;
  // o POÇO DO ELEVADOR (na rua, lado leste; a porta para o oeste): o poço, a cabine parada e o portão fechado. A viagem é do motor, depois
  {
    const [ex0, ez0, ex1, ez1] = SALA.elevador.rect;
    bloco(M.dressed, ex0, 0, ez0, ex1, HR, ez0 + 0.3, 'cheio');
    bloco(M.dressed, ex0, 0, ez1 - 0.3, ex1, HR, ez1, 'cheio');
    bloco(M.dressed, ex1 - 0.3, 0, ez0, ex1, HR, ez1, 'cheio');
    bloco(M.dressed, ex0, 3.0, ez0, ex0 + 0.3, HR, ez1, false);
    // (a cabine parada e a grade ficam num lote à parte: quando o jogador chega perto, a cabine de verdade, do motor, toma o lugar; §271)
    const cx = (ex0 + ex1) / 2;
    const cz = (ez0 + ez1) / 2;
    const BE = new Batch();
    cabineElevador(BE, M, cx + 0.1, cz, HR); // (§255: a gaiola de ferro da Casa, a mesma da viagem 3→4)
    eleLuz = kit.light(cx, 2.2, cz, 0xffa050, 6);
    eleLuz.range = 3.5;
    for (let z = ez0 + 0.4; z < ez1 - 0.35; z += 0.16) BE.stone(0.04, 2.9, 0.04, M.iron, ex0 + 0.15, 1.45, z);
    for (const y of [0.15, 1.5, 2.85]) BE.stone(0.05, 0.06, ez1 - ez0 - 0.6, M.iron, ex0 + 0.15, y, (ez0 + ez1) / 2);
    eleLote = () => BE.flush(kit);
    interactables.push({
      pos: V(ex0 - 0.3, 1.2, cz),
      r: 1.7,
      label: T('Entrar na cabine', 'Step into the cage', 'Entrar en la cabina'),
      enabled: () => ctx.aim().d.x > 0.3,
      use: () => void ctx.viaja?.(),
    });
    rects.push([ex0, ez0, ex1, ez1]);
    boxes.push({ min: V(ex0, 0, ez0), max: V(ex1, 3.0, ez1) });
  }
  // a VOLTA DO ALTAR (a porta da s17 na parede oeste da rua; a ponte sobre o canal leva a ela): fechada até o dado ganhar a face 5 lá em cima (o marco
  // `deslizar`); depois, aberta para sempre
  {
    const vz = SALA.volta_altar.p[1];
    const x = RU[0];
    const w = comS17 ? DW : 0.8;
    const h = comS17 ? ARCH_TOP : 2.9;
    bloco(M.collar, x, 0, vz - w - 0.2, x + 0.25, h, vz - w);
    bloco(M.collar, x, 0, vz + w, x + 0.25, h, vz + w + 0.2);
    bloco(M.collar, x, h, vz - w - 0.2, x + 0.25, h + 0.3, vz + w + 0.2, false);
    const laje = new THREE.Mesh(blocoGeo(0.12, h, 2 * w, 10501), M.stone);
    laje.position.set(x + 0.06, h / 2, vz);
    const lb: Box = { min: V(comS17 ? x - 0.6 : x, 0, vz - w), max: V(x + 0.25, h, vz + w) };
    boxes.push(lb);
    if (!comS17) B.add(laje);
    else {
      laje.castShadow = true;
      kit.group.add(laje);
      const poe = (k: number) => {
        voltaK = k;
        laje.position.y = h / 2 - k * (h + 0.1);
        laje.visible = k < 0.995;
        lb.min.y = k > 0.7 ? -90 : 0;
        lb.max.y = k > 0.7 ? -89 : h;
      };
      if (ctx.flag('deslizar')) poe(1);
      upd.push((dt) => {
        if (voltaK < 1 && ctx.flag('deslizar')) poe(Math.min(1, voltaK + dt / 1.6));
      });
    }
  }
  // a FOLHA p38 (embaixo da mesa de H1) e a p37 (no canto morto do beco): aparecem quando o narrador as puser em story/herpages.ts
  for (const [id, [fx, fz], ry] of [[PAGE38, H1.p38, 0.6], [PAGE37, SALA.lema.p37, -0.3]] as const) {
    const pg = HER_PAGES.find((p) => p.id === id);
    if (!pg || pg.body.length === 0) continue;
    let taken = (diaryStore.get().pages ?? []).includes(id);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
    leaf.position.set(fx, 0.012, fz);
    leaf.rotation.set(0, ry, 0.01);
    leaf.userData.noCollide = true;
    leaf.visible = !taken;
    kit.group.add(leaf);
    interactables.push({
      pos: leaf.position.clone(),
      r: 1.6,
      label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
      enabled: () => !taken,
      use: () => {
        taken = true;
        leaf.visible = false;
        diary.addPage(id);
        ctx.sfx('gem');
      },
    });
  }

  // ══ AS JANELAS ACESAS (as fachadas da praça e da rua): um desenho só ══
  const janelas: [number, number, number, number, number][] = []; // x, y, z, nx, nz
  for (const y of [6.5, 10.5, 15.0]) {
    for (const z of [-46.5, -53.5, -60.0, -67.0]) janelas.push([X1 - 0.02, y, z, -1, 0]);
    for (const z of [-46.5, -52.5, -58.5, -67.5]) janelas.push([X0 + 0.02, y, z, 1, 0]);
    for (const x of [-7.5, -4.5, 8.5]) janelas.push([x, y, PR[3] - 0.02, 0, -1]);
  }
  for (const y of [3.5, 7.0, 10.0]) {
    for (const z of [-40, -27, -20]) janelas.push([RU[0] + 0.02, y, z, 1, 0]);
    for (const z of [-40, -33, -26, -20]) janelas.push([RU[2] - 0.02, y, z, -1, 0]);
  }
  janelas.push([RU[0] + 0.02, YC + 3.2, -2.5, 1, 0], [RU[0] + 0.02, YC + 3.2, -6.5, 1, 0]); // (o cais: na parede oeste; a leste desce a escada)
  // (§255) A ARTE DA CIDADE (c4cidadeArte.ts): as fachadas em terraços (as acesas são estas `janelas`, agora portas acesas no fundo dos terraços, e
  // o eco de longe fica de pé na frente delas), a escada das fachadas, a rua, o cais, as casas de baixo, a mesa de lance, o sino, o lema, o beco,
  // o arco do rio, o chão gasto e o cristal
  arteCidade({
    kit,
    B,
    M,
    boxes,
    rects,
    X0,
    X1,
    Z0,
    PR,
    RU,
    CA,
    YC,
    HP,
    HR,
    HC,
    janelas,
    pecas: PECAS,
    espinha: ZA[1] + 0.15,
    balcao: { x0: ALCOVA.x0, x1: ALCOVA.x1, z0: ZA[0], z1: ZA[1], y: BAL_Y },
    casas: { H1, H2, H3 },
    assento: ASSENTO,
    alt: ALT,
    pw: PW,
    esconderijo: { rect: ES.rect, tampa: ES.tampa.p },
    sino: SALA.sino.p,
    mesa: SALA.mesa_lance,
    lema: SALA.lema,
    elevador: SALA.elevador.rect,
    arcoRio: { z0: ARCO_RIO.z0, z1: ARCO_RIO.z1, h: ARCO_RIO.h },
    canal: { CW0, CW1, CN0, CN1 },
    pontes: { ew: PONTE_EW, ns: PONTE_NS, rua: PONTE_RUA },
    escCais: ESC_CAIS,
    pocaX1: POCA_X1,
    porta11: SALA.mundo.saida.z,
    contador: SALA.contador.p,
    placa: SALA.placa_parede.p,
    longe: [
      ...Object.values(parede).flatMap((p) => [p.escreve, p.resposta].map((c) => [c.c.x, c.c.y, c.c.z, 1.5] as [number, number, number, number])),
      ...tampaCasas.map((c) => [c.c.x, c.c.y, c.c.z, 1.5] as [number, number, number, number]),
      [SALA.lema.muro[1][0] - 1.0, 2.2, SALA.lema.muro[0][1], 2.0],
      [SALA.contador.p[0], SALA.contador.p[1], SALA.contador.p[2], 2.0],
    ],
    planos,
  });

  // ══ OS ECOS ══
  // os de perto (12): os oito das três casas, sentados à mesa da família; os dois de pé em volta da mesa de lance (olham para cima, esperam o lance);
  // um agachado na beira do canal; um junto do sino
  const sentado: EcoPose = { sit: 1, seat: 0.44, lean: 0.12, head: 0.35, armR: [0.9, 0.1, 0.6], armL: [0.9, 0.1, 0.6] };
  const escreve: EcoPose = { sit: 1, seat: 0.44, lean: 0.3, head: 0.55, armR: [1.05, 0.05, 0.4], armL: [0.8, 0.12, 0.6] };
  interface Perto {
    k: string;
    fig: Eco;
    o: EcoOpts;
    casa?: string;
    x: number;
    z: number;
    yaw: number;
  }
  const perto: Perto[] = [];
  const poeEco = (k: string, x: number, z: number, yaw: number, keys: [number, EcoPose][], period: number, o: Partial<EcoOpts> = {}, casa?: string) => {
    const opts: EcoOpts = { x, z, yaw, keys, period, n: 220, seed: 10600 + perto.length * 7, gain: 1.4, limbs: 2.2, delay: perto.length * 1.3, ...o };
    const fig = makeEco(opts);
    if (/^C/.test(k)) fig.points.scale.setScalar(0.66); // (a criança: menor)
    kit.group.add(fig.points);
    perto.push({ k, fig, o: opts, casa, x, z, yaw });
  };
  for (const [casa, ks] of [['H1', ['P1', 'Q1', 'C1']], ['H2', ['P2', 'Q2', 'C2']], ['H3', ['P3', 'Q3']]] as const)
    for (const k of ks) {
      const a = ASSENTO[k];
      poeEco(k, a.x, a.z, a.yaw, [[0, sentado], [0.45, escreve], [0.75, sentado]], 8 + (k.charCodeAt(1) % 3), {}, casa);
    }
  const olhaCima: EcoPose = { lean: -0.12, head: -0.55, armR: [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] };
  // (§255: o CHAMADO: o da mesa de lance ergue o braço para o furo e é aí que ele some, quando é a vez dele: c4conta.ts)
  poeEco('M1', ML.p[0] - 1.6, ML.p[1] + 0.3, Math.PI / 2, [[0, olhaCima], [0.35, { ...olhaCima, head: -0.4, headYaw: 0.2 }], [0.62, { ...olhaCima, head: -0.55, armR: [2.3, 0.15, 0.3] }], [0.74, { ...olhaCima, head: -0.55, armR: [2.3, 0.15, 0.3] }]], 16);
  poeEco('M2', ML.p[0] + 1.6, ML.p[1] - 0.4, -Math.PI / 2, [[0, olhaCima], [0.6, { ...olhaCima, head: -0.6, headYaw: -0.15 }]], 10);
  poeEco('K1', 1.5, -58.0, -Math.PI / 2, [[0, { crouch: 1, lean: 0.4, head: 0.5, armR: [0.8, 0.1, 0.3] }], [0.5, { crouch: 1, lean: 0.5, head: 0.6, armR: [1.0, 0.1, 0.2] }]], 7);
  poeEco('S1', SALA.sino.p[0] - 0.4, SALA.sino.p[1] + 1.2, Math.PI, [[0, { lean: 0.05, head: -0.3, armR: [2.4, 0.1, 0.2] }], [0.5, { lean: 0.05, head: -0.35, armR: [2.6, 0.1, 0.1] }]], 9);
  // (§255) QUEM ATRAVESSA A PRAÇA: do sino à porta de H2 e de volta, sempre pela PONTE (os ecos contornam a água acesa e nunca pisam nela,
  // docs/cap4/textos.md §10); para um pouco na porta e no começo
  {
    const rota = [V(4.3, 0, -54.6), V(1.2, 0, -52.25), V(-1.9, 0, -52.25), V(-4.2, 0, -51.2)];
    poeEco('A1', rota[0].x, rota[0].z, -Math.PI / 2, [[0, { lean: 0.05, head: 0.2 }]], 1);
    const pe = perto[perto.length - 1];
    const anda = ecoWalker({ step: 0.36 });
    const L = rota.reduce((a, p, i) => (i ? a + p.distanceTo(rota[i - 1]) : 0), 0);
    const VEL = 0.7;
    const PARA = 3.0;
    const ida = L / VEL;
    const naRota = (d: number) => {
      for (let i = 1; i < rota.length; i++) {
        const l = rota[i].distanceTo(rota[i - 1]);
        if (d <= l || i === rota.length - 1) return { p: rota[i - 1].clone().lerp(rota[i], Math.min(1, d / l)), yaw: Math.atan2(rota[i].x - rota[i - 1].x, rota[i].z - rota[i - 1].z) };
        d -= l;
      }
      return { p: rota[0].clone(), yaw: 0 };
    };
    upd.push((dt, t) => {
      const q = pe.fig.points.position;
      if (Math.hypot(ctx.player.pos.x - q.x, ctx.player.pos.z - q.z) > 26) return;
      const u = t % (2 * (ida + PARA));
      const volta = u >= ida + PARA;
      const d = u < ida ? u * VEL : u < ida + PARA ? L : u < 2 * ida + PARA ? L - (u - ida - PARA) * VEL : 0;
      const parado = (u >= ida && u < ida + PARA) || u >= 2 * ida + PARA;
      const { p, yaw } = naRota(d);
      const ry = volta ? yaw + Math.PI : yaw;
      anda.update(p.x, p.z, ry, dt);
      const base: EcoPose = parado ? { lean: 0.05, head: 0.3 } : { lean: 0.08, head: 0.12 };
      pe.fig.gesto([[0, parado ? base : anda.pose(base)]], 1, true);
      q.set(p.x, 0, p.z);
      pe.fig.points.rotation.y = ry;
    });
  }
  // os de longe: nas janelas, parados, num desenho só. São 23 com A1, que é um deles e desceu para a praça: a cidade tem 35, o número que o Contador
  // diz (8 nas casas, 4 na praça e os 23). `some(i, v)`: o eco `i` se solta e apaga (Eco.some), sem um desenho a mais
  const longe = (() => {
    const posL: number[] = [];
    const seedL: number[] = [];
    const usadas = janelas.filter((_, i) => i % 2 === 0 || i > janelas.length - 3).slice(0, SALA.ecos.longe - 1);
    let mat: THREE.Material | null = null;
    usadas.forEach(([x, y, z, nx, nz], i) => {
      const pose: EcoPose = { lean: 0.05 * (i % 3), head: 0.2 + 0.15 * (i % 2), headYaw: 0.3 * Math.sin(i), armR: i % 4 === 0 ? [1.1, 0.1, 0.8] : [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] };
      const e = makeEco({ x: x + nx * 0.25, y: y - 0.6, z: z + nz * 0.25, yaw: Math.atan2(nx, nz), keys: [[0, pose]], period: 1, n: 60, seed: 10900 + i * 11, gain: 1.5 });
      e.update(0);
      e.points.updateMatrix();
      const p = e.points.geometry.attributes.position as THREE.BufferAttribute;
      const sd = e.points.geometry.attributes.aSeed as THREE.BufferAttribute;
      const v = V(0, 0, 0);
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).applyMatrix4(e.points.matrix);
        posL.push(v.x, v.y, v.z);
        seedL.push(sd.getX(j), sd.getY(j));
      }
      if (!mat) mat = e.points.material as THREE.Material;
      else (e.points.material as THREE.Material).dispose();
      e.points.geometry.dispose();
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posL, 3));
    geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seedL, 2));
    const aSome = new THREE.Float32BufferAttribute(new Float32Array(posL.length / 3), 1);
    geo.setAttribute('aSome', aSome);
    (mat! as THREE.ShaderMaterial).defines = { SOME_PONTO: 1 };
    const pts = new THREE.Points(geo, mat!);
    pts.frustumCulled = false;
    pts.renderOrder = 6;
    pts.userData.noPlan = true;
    pts.userData.noCollide = true;
    kit.group.add(pts);
    const cada = posL.length / 3 / usadas.length;
    const some = (i: number, val: number) => {
      (aSome.array as Float32Array).fill(val >= 2 ? 0 : val, i * cada, (i + 1) * cada);
      aSome.needsUpdate = true;
    };
    return { n: usadas.length, pontos: posL.length / 3, some, onde: usadas.map(([x, y, z, nx, nz]) => V(x + nx * 0.25, y + 0.4, z + nz * 0.25)) };
  })();

  // ══ A CONTA DOS MORADORES (c4conta.ts): o Contador no muro dele e quem some. Os oito das casas nunca entram na lista ══
  const conta = (() => {
    const ESC = 1.35; // (maior que gente: lê-se do outro lado da praça; a cabeça fica a 2,2 m)
    const [, cy, cz] = SALA.contador.p;
    const pedra = M.dressed.bumpMap as THREE.Texture;
    const contador = makeContadorConta({ origin: V(X1 - 0.04, 0, cz), u: V(0, 0, 1), n: V(-1, 0, 0), esc: ESC, tooth: toothFromBumps(pedra, pedra, (a, w) => [(cz + a) / ST, w / ST]) });
    contador.mesh.userData.noCollide = true;
    contador.mesh.userData.noPlan = true;
    kit.group.add(contador.mesh);
    const ecos: QuemSome[] = [
      ...perto.filter((pe) => /^(M1|M2|K1|S1)$/.test(pe.k)).map((pe) => ({
        k: pe.k,
        p: () => V(pe.x, pe.k === 'K1' ? 0.7 : 1.1, pe.z),
        some: (v: number) => pe.fig.some(v),
        volta: () => pe.fig.gesto(pe.o.keys, pe.o.period, true),
        gesto: () => pe.k !== 'M1' || (pe.fig.fase() > 0.45 && pe.fig.fase() < 0.74), // (M1: com o braço erguido para o furo)
      })),
      ...longe.onde.map((p, i) => ({ k: `L${i}`, p: () => p, some: (v: number) => longe.some(i, v) })),
    ];
    // (quem desce para ouvir: os cinco da praça e cinco das janelas)
    const descem = [...perto.filter((pe) => /^(M1|M2|K1|S1|A1)$/.test(pe.k)).map((pe) => (v: number) => pe.fig.some(v)), ...[0, 4, 8, 12, 16].map((i) => (v: number) => longe.some(i, v))];
    // o que ele deixou riscado: um desenho por história contada, no alto do muro dele, um de cada lado; o da 3ª (cap. 5), fora da moldura, à esquerda;
    // o da 4ª (cap. 6), menor, à esquerda dele, ao alcance da mão: o ponto do desenho cai no dedo (contador.ts, o gesto `ponto`);
    // o da 5ª, do outro lado dele, ao lado da mão que se fecha (o gesto `abre`): o banco, à altura em que no filme a tela entra por entre as pernas dele
    const LM = 1.58;
    const DEDO: [number, number] = [-1.07, 1.4]; // (o ponto: ao longo do muro, a partir dele, e a altura)
    const L4 = 1.12;
    const L5 = 1.12;
    const BANCO: [number, number] = [-2.75, 1.12]; // (por baixo da fila dos baldes, longe da luz da janela; o meio do banco: ao longo do muro, a partir dele, e a altura; c4historia.ts sabe onde é)
    const riscos = (CAP6 ? ([1, 2, 3, 4, 5] as const) : ([1, 2, 3] as const)).map((n) => {
      const [w, h, larg] = n === 4 ? [MURAL4_W, MURAL4_H, L4] : n === 5 ? [MURAL5_W, MURAL5_H, L5] : [MURAL_W, MURAL_H, LM];
      const tex = muralTexture(n === 1 ? muralCidade() : n === 2 ? muralBoca() : n === 3 ? muralBaldes() : n === 4 ? muralPergunta() : muralBanco(), { w, h, ppu: n === 3 ? 3 : 1.7, seed: 1700 + n, fundo: 'nada', tone: n >= 4 ? 1 : 0.95, traco: n === 3 ? 4 : 2 });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, (larg * h) / w), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
      if (n === 4) m.position.set(X1 - 0.045, DEDO[1] + (MURAL4_PONTO[1] / MURAL4_H - 0.5) * ((L4 * h) / w), cz + DEDO[0] + (0.5 - MURAL4_PONTO[0] / MURAL4_W) * L4);
      else if (n === 5) m.position.set(X1 - 0.045, BANCO[1], cz + BANCO[0]);
      else m.position.set(X1 - 0.045, n === 3 ? 2.3 : 2.98, cz + (n === 3 ? -2.75 : n === 1 ? -0.82 : 0.82));
      m.rotation.y = -Math.PI / 2;
      m.userData.noCollide = true;
      m.userData.noPlan = true;
      m.name = `riscoHistoria${n}`;
      m.visible = ctx.flag(CONTO_FLAG[n]);
      kit.group.add(m);
      return m;
    });
    const historia = contadorConta({ ctx, pai: kit.group, p: V(X1, cy, cz), sino: V(SALA.sino.p[0], 2.6, SALA.sino.p[1]), longe: descem, dedo: (no) => contagem.dedo(no), mao: (aberta) => contagem.mao(aberta) });
    const contagem = contaMoradores({ ctx, contador, p: V(X1, cy, cz), ecos, calado: historia.calado });
    return { ...contagem, historia, riscos };
  })();
  interactables.push(...conta.historia.interactables);
  upd.push((dt, t) => {
    conta.historia.update(dt, t);
    conta.riscos.forEach((m, i) => (m.visible = ctx.flag(CONTO_FLAG[(i + 1) as ContoN])));
    conta.update(dt);
  });
  // (§280) O FIM, POR ENQUANTO: com o capítulo fechado (o altar), a tela «continua» vem uma vez, 3 s depois de os ecos da 2ª história irem embora, ou
  // quando ele chega ao portão do capítulo 5, no cais. Dali o jogo segue
  let fimT = 0;
  upd.push((dt) => {
    if (CAP5 || !ctx.flag('cap4') || ctx.flag('fim4') || !ctx.here() || ctx.paused()) return;
    const q = ctx.player.pos;
    const portao = ctx.feetY() < YC + 1 && q.z > -3.2 && Math.abs(q.x - SALA.portao_cap5.p[0]) < 4;
    if (!portao && !(ctx.flag('conto2') && !conta.historia.calado())) return void (fimT = 0);
    if ((fimT += dt) < (portao ? 1 : 3)) return;
    ctx.milestone('fim4');
    ctx.fimPorAgora?.(4);
  });

  // ══ A LUZ: o fogo (quente) nas casas, no pé da escada, no sino, na rua e no cais; a fria é uma só (a do furo, acima) ══
  for (const [x, y, z] of [
    [H1.rect[0] + 0.4, 2.4, (H1.rect[1] + H1.rect[3]) / 2],
    [H2.rect[0] + 0.4, 2.4, (H2.rect[1] + H2.rect[3]) / 2],
    [H3.rect[2] - 0.4, 2.4, (H3.rect[1] + H3.rect[3]) / 2],
  ])
    kit.torch(x, y, z, x < 0 ? 1 : -1, 0, x);
  kit.torch(-1.0, 2.4, ZA[1] + 0.2, 0, 1, 0.7); // (o pé da escada, na parede-espinha, embaixo de L2)
  kit.torch(X1 - 0.05, 2.6, -58.5, -1, 0, 1.3); // (o sino e a saída)
  kit.light(X1 - 1.15, 2.1, SALA.contador.p[2] + 2.72, 0xff9a3c, 30); // (a janela da casa do Contador: acende o muro dele de lado; nenhum desenho a mais)
  kit.torch(RU[2] - 0.05, 2.4, -30, -1, 0, 2.1); // (a rua)
  kit.torch(POCA_X1 + 1.0, YC + 2.4, CA[3] - 0.05, 0, -1, 2.9); // (o cais, na parede sul, ao lado do portão)
  kit.torch(-8.6, W1Y + 2.4, ZA[0] + 0.05, 0, 1, 3.3); // (os terraços: o patamar de cima)
  kit.light(8.6, 1.4, -75.0, 0xff9a4a, 5).range = 3; // (o canto escondido: uma brasa num canto)

  // a escada do cais (do lado leste da rua, descendo para o sul até o cais; §255: no mesmo lote do resto, um desenho por material)
  {
    const n = ESC_N;
    const pz = (ESC_CAIS.z1 - ESC_CAIS.z0) / n;
    for (let k = 0; k < n; k++) {
      const za = ESC_CAIS.z0 + k * pz;
      const top = -(k + 1) * (-YC / n);
      B.stone(ESC_CAIS.x1 - ESC_CAIS.x0, top - YC, pz + 0.02, M.dressed, (ESC_CAIS.x0 + ESC_CAIS.x1) / 2, (top + YC) / 2, za + pz / 2);
      boxes.push({ min: V(ESC_CAIS.x0, YC, za), max: V(ESC_CAIS.x1, top, za + pz) });
    }
    bloco(M.collar, ESC_CAIS.x0 - 0.15, YC, ESC_CAIS.z0, ESC_CAIS.x0, 0.9, ESC_CAIS.z1, false);
    rects.push([ESC_CAIS.x0 - 0.15, ESC_CAIS.z0, ESC_CAIS.x0, ESC_CAIS.z1]);
  }
  juntaAtlas(B, planos);
  B.flush(kit);
  kit.bake();
  eleMalhas = eleLote?.() ?? []; // (fora do lote da sala: some quando a cabine de verdade chega)
  // (§255) a água que corre (a mesma da s5): o canal nos dois trechos, a queda do rio no canal, a queda do canal no cais e o cais
  const aguas = aguaCidade({ kit, X0, arcoX0: ARCO_RIO.x0, canal: { CW0, CW1, CN0, CN1, y: CANAL_Y }, arcoZ: (CW0 + CW1) / 2, rioY: ARCO_RIO.rio, RU3: RU[3], CA, YC, pocaX1: POCA_X1, chamas: kit.emitters });
  upd.push(() => aguas.update());
  // (§268) o LEITO do canal, que a água clara mostra: lajes, seixos juntos nas beiras e algas deitadas na corrente
  leito(kit, { trechos: [[X0, CW0, CN1, CW1]], y: -0.58, corre: [1, 0], mat: M.stone, seed: 1101 });
  leito(kit, { trechos: [[CN0, CW1, CN1, RU[3]]], y: -0.58, corre: [0, 1], mat: M.stone, seed: 1102 });

  // A PLACA DA PAREDE e o SINO (docs/cap4/puzzles.md §10.2; só som, nada depende disto): o dado de PESO arremessado na placa redonda, e o sino da praça
  // responde com UMA badalada seca. (As muitas do Contador: `ctx.sfx('sino', 'c6', ...)`, quando a cena dele existir)
  let sinoDescansa = 0;
  const placaDoSino = (p: THREE.Vector3) => { // (a cada passo da física do dado, `clampDie`)
    if (sinoDescansa > 0 || ctx.die.state !== 'flying' || !ctx.die.thrown || ctx.die.face !== 2) return;
    const [px, py, pz] = SALA.placa_parede.p;
    if (p.x < px - 0.1 - ctx.die.R * 1.3 || Math.hypot(p.y - py, p.z - pz) > 0.6) return;
    sinoDescansa = 3;
    ctx.sfx('plateDown', undefined, V(px, py, pz), 0.7);
    ctx.sfx('sino', 'c1', V(SALA.sino.p[0], 2.6, SALA.sino.p[1]));
  };

  // ══ A CONVERSA PELO GIZ (por casa: cidadeNomes.js) e o mais velho que vai ao canto ══
  interface Conversa {
    casa: string;
    fase: 'parado' | 'le' | 'braço' | 'aponta' | 'abaixa' | 'vai' | 'apaga'; // i18n-ok (as fases da conversa)
    ft: number;
    mudou: number;
    rev: number;
    lido: string;
    pedido: number[];
    quem: string | null;
    tufos: THREE.Points[];
    nomes: number[][]; // (o braço: os nomes a escrever, um eco depois do outro)
  }
  const tufoM = new THREE.PointsMaterial({ color: 0xdcdcc8, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false });
  const NT = 30;
  const conversas: Conversa[] = (['H1', 'H2', 'H3'] as const).map((casa) => {
    const c = parede[casa].resposta;
    const tufos: THREE.Points[] = [];
    for (let i = 0; i < 9; i++) {
      const pos: number[] = [];
      let s = 91 + i * 13;
      const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
      for (let k = 0; k < NT; k++) {
        const a = rnd() * 6.28;
        const r = Math.sqrt(rnd()) * 0.024;
        pos.push(c.r.x * Math.cos(a) * r, Math.sin(a) * r, c.r.z * Math.cos(a) * r);
      }
      const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), tufoM);
      p.position.copy(c.c).addScaledVector(c.r, ((i % 3) - 1) * CS).add(V(0, (1 - Math.floor(i / 3)) * CS, 0)).addScaledVector(c.n, 0.004);
      p.visible = false;
      p.userData.noPlan = true;
      p.userData.noCollide = true;
      kit.group.add(p);
      tufos.push(p);
    }
    return { casa, fase: 'parado', ft: 0, mudou: -1, rev: -1, lido: '', pedido: [], quem: null, tufos, nomes: [] };
  });
  const daCasa = (casa: string) => perto.filter((p) => p.casa === casa);
  const nomeDe = (k: string) => (SALA.nomes as Record<string, number[]>)[k];
  let pensouBraco = false;
  let foiP3 = false; // (o mais velho já foi ao canto e ficou lá: não volta)
  // o caminho dele: da mesa à porta baixa dos fundos, e de lá ao lado da tampa, de joelhos olhando para ela
  const QV = ES.quem_vai;
  const caminho = [V(ASSENTO[QV].x, 0, ASSENTO[QV].z), V(ASSENTO[QV].x + 0.3, 0, H3.rect[1] + 1.0), V(H3.fundos[0], 0, H3.rect[1] + 0.5), V(H3.fundos[0], 0, H3.rect[1] - 0.6), V(TP[0] - 0.85, 0, TP[2] - 0.1)];
  const vaiAnda = ecoWalker({ step: 0.32 });
  let vaiT = -1; // o tempo andando (s; -1 = sentado)
  const VAI_V = 0.9; // m/s
  const compr = caminho.reduce((a, p, i) => (i ? a + p.distanceTo(caminho[i - 1]) : 0), 0);
  const noCaminho = (d: number) => {
    for (let i = 1; i < caminho.length; i++) {
      const L = caminho[i].distanceTo(caminho[i - 1]);
      if (d <= L) return { p: caminho[i - 1].clone().lerp(caminho[i], d / L), yaw: Math.atan2(caminho[i].x - caminho[i - 1].x, caminho[i].z - caminho[i - 1].z) };
      d -= L;
    }
    return { p: caminho[caminho.length - 1].clone(), yaw: Math.PI / 2 };
  };
  const somEco = (k: string, at: THREE.Vector3) => {
    if (ctx.here()) ctx.sfx('ecoFala', k, at, 0.4 + 0.6 * Math.max(0, 1 - Math.hypot(ctx.player.pos.x - at.x, ctx.player.pos.z - at.z) / 12));
  };
  const pose1 = (pe: Perto, p: EcoPose, yaw = pe.yaw, x = pe.x, z = pe.z) => {
    pe.fig.gesto([[0, p]], 1, true);
    pe.fig.points.position.set(x, 0, z);
    pe.fig.points.rotation.y = yaw;
  };
  const voltaGesto = (pe: Perto) => {
    pe.fig.gesto(pe.o.keys, pe.o.period, true);
    pe.fig.points.position.set(pe.x, 0, pe.z);
    pe.fig.points.rotation.y = pe.yaw;
  };
  const acendeNome = (cv: Conversa, pts: number[] | null, k = 1) => {
    cv.tufos.forEach((t, i) => {
      t.visible = !!pts && pts.includes(i) && k > 0.02;
      (t.material as THREE.PointsMaterial).opacity = k;
    });
  };
  upd.push((dt, t) => {
    for (const cv of conversas) {
      const c = parede[cv.casa].escreve;
      if (ctx.chalk.revision !== cv.rev) {
        cv.rev = ctx.chalk.revision;
        cv.mudou = t;
      }
      const ecos = daCasa(cv.casa).filter((p) => !(p.k === QV && foiP3));
      const perto7 = ctx.player.pos.distanceTo(c.c) < 7;
      const r = cv.fase === 'parado' && t - cv.mudou > 1.4 ? leCasa(c) : null;
      if (cv.fase === 'parado' && !r) cv.lido = '';
      if (cv.fase === 'parado' && r && perto7) {
        const p = r.pontos.join(',');
        if (p && p !== cv.lido) {
          cv.lido = p;
          cv.pedido = r.pontos;
          cv.fase = 'le';
          cv.ft = 0;
          for (const pe of ecos) pose1(pe, { sit: 1, seat: 0.44, lean: 0.1, head: 0.1, headYaw: 0 }, Math.atan2(c.c.x - pe.x, c.c.z - pe.z));
        }
      }
      cv.ft += dt;
      switch (cv.fase) {
        case 'le':
          if (cv.ft > 1.3) {
            const resp = REGRA.resp(cv.casa, cv.pedido);
            cv.ft = 0;
            cv.fase = resp;
            if (resp === 'braço') cv.nomes = ecos.map((pe) => nomeDe(pe.k));
            if (resp === 'aponta') cv.quem = REGRA.quem(cv.casa, cv.pedido);
            if (resp === 'abaixa') somEco('nao', c.c);
            if (resp === 'vai') {
              foiP3 = true;
              vaiT = 0;
            }
          }
          break;
        case 'braço': { // i18n-ok (a fase)
          // um por vez: ergue o braço (os pontos dele acendem) e escreve o próprio nome em pontos de luz na casa ao lado
          const i = Math.floor(cv.ft / 2.6);
          const u = cv.ft - i * 2.6;
          const pe = ecos[i];
          if (!pe) {
            acendeNome(cv, null);
            cv.fase = 'apaga';
            cv.ft = 0;
            if (!pensouBraco && ctx.here()) {
              pensouBraco = true;
              ctx.say([{ who: 'thought', text: T('Responderam com o braço.', 'They answered with their arms.', 'Contestaron con el brazo.') }], { block: false }); // (o roteiro, C4.5, no plural: vem depois de a casa inteira responder; docs/cap4/textos.md §14)
            }
            break;
          }
          for (const o of ecos) if (o !== pe) pose1(o, { sit: 1, seat: 0.44, lean: 0.05, head: 0.15 }, Math.atan2(pe.x - o.x, pe.z - o.z));
          pose1(pe, { sit: 1, seat: 0.44, lean: 0.05, head: -0.1, armR: [u < 2.2 ? 1.9 : 0.6, 0.25, 0.1] }, Math.atan2(c.c.x - pe.x, c.c.z - pe.z));
          if (u < dt * 1.5) somEco('ponto', parede[cv.casa].resposta.c);
          acendeNome(cv, cv.nomes[i], u < 0.3 ? u / 0.3 : u > 2.2 ? Math.max(0, (2.6 - u) / 0.4) : 1);
          break;
        }
        case 'aponta': {
          const alvo = ecos.find((pe) => pe.k === cv.quem);
          for (const pe of ecos) {
            if (pe === alvo || !alvo) continue;
            const yaw = Math.atan2(alvo.x - pe.x, alvo.z - pe.z);
            const um = pe === ecos.find((x) => x !== alvo);
            pose1(pe, { sit: 1, seat: 0.44, lean: 0.05, head: 0.1, armR: um ? [1.5, 0.05, 0.05] : [0.6, 0.1, 0.5] }, yaw);
          }
          if (cv.ft > 3.2) {
            cv.fase = 'apaga';
            cv.ft = 0;
          }
          break;
        }
        case 'abaixa':
          for (const pe of ecos) pose1(pe, { sit: 1, seat: 0.44, lean: 0.35, head: 0.85, armR: [0.5, 0.05, 0.6], armL: [0.5, 0.05, 0.6] });
          if (cv.ft > 2.6) {
            cv.fase = 'apaga';
            cv.ft = 0;
          }
          break;
        case 'vai':
          // os que ficam olham para onde ele foi
          for (const pe of ecos) pose1(pe, { sit: 1, seat: 0.44, lean: 0.05, head: 0.2 }, Math.atan2(H3.fundos[0] - pe.x, H3.fundos[1] - pe.z));
          if (cv.ft > 6) {
            cv.fase = 'apaga';
            cv.ft = 0;
          }
          break;
        case 'apaga':
          if (cv.ft > 0.6) {
            for (const pe of ecos) voltaGesto(pe);
            cv.fase = 'parado';
            cv.ft = 0;
          }
          break;
      }
    }
    // o mais velho que vai: levanta, anda até a porta dos fundos e o canto, e fica de joelhos olhando a tampa
    const pv = perto.find((p) => p.k === QV)!;
    if (vaiT >= 0) {
      vaiT += dt;
      const d = Math.max(0, vaiT - 1.0) * VAI_V;
      const { p, yaw } = noCaminho(Math.min(d, compr));
      let pose: EcoPose;
      if (vaiT < 1.0) pose = { sit: 1 - vaiT, seat: 0.44, lean: 0.3 * (1 - vaiT) };
      else if (d < compr) pose = { lean: 0.08, head: 0.2 };
      else pose = { crouch: Math.min(1, (d - compr) / 0.8 + 0.6), lean: 0.3, head: 0.35, armR: [0.4, 0.1, 0.3] };
      vaiAnda.update(p.x, p.z, d < compr ? yaw : Math.PI / 2, dt);
      pv.fig.gesto([[0, d < compr && vaiT >= 1.0 ? vaiAnda.pose(pose) : pose]], 1, true);
      pv.fig.points.position.set(p.x, 0, p.z);
      pv.fig.points.rotation.y = d < compr ? yaw : Math.PI / 2;
    }
    // os de perto só se mexem com o jogador perto (o desenho é o mesmo; o processador não monta poses à toa)
    for (const pe of perto) {
      const q = pe.fig.points.position;
      if (Math.hypot(ctx.player.pos.x - q.x, ctx.player.pos.z - q.z) < 16 || (pe.k === QV && vaiT >= 0)) pe.fig.update(t);
    }
  });

  // ══ A TAMPA: «Tentar abrir» (os dois nomes lado a lado) ══
  let gemaAberta = false;
  const leTampa = () => tampaCasas.map((c) => leCasa(c)?.pontos ?? []);
  interactables.push(
    {
      pos: V(TP[0] - 0.6, 0.9, TP[2]),
      r: 1.7,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !gemaAberta && ctx.aim().d.x > 0.3,
      use: () => {
        if (gemaAberta || ctx.dark() > 0) return;
        const [a, b] = leTampa();
        if (a.length && b.length && REGRA.tampa(a, b)) {
          gemaAberta = true;
          nicho.open();
        } else ctx.recusa({ secs: 1.0 });
      },
    },
    nicho.interactable,
  );

  // o primeiro olhar, de cima (o roteiro, C4.5): do balcão, a cidade inteira
  let pensouCidade = false;
  upd.push(() => {
    if (pensouCidade || !ctx.here()) return;
    if (ctx.player.pos.y > BAL_Y + 1 && ctx.player.pos.z > Z0 + 1.2) {
      pensouCidade = true;
      ctx.say([{ who: 'thought', text: T('Uma cidade inteira, e ninguém fala.', "A whole town, and nobody's talking.", 'Una ciudad entera, y nadie habla.') }], { block: false }); // (narrador, docs/cap4/textos.md §14: a água do canal se ouve; a voz, não)
    }
  });

  const estado = () => ({ conversa: conversas.map((c) => c.fase), foi: foiP3, gema: gemaAberta });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__cidade = () => ({
      ...estado(),
      paredes: Object.fromEntries(Object.entries(parede).map(([k, p]) => [k, { escreve: p.escreve.c.toArray(), n: p.escreve.n.toArray(), r: p.escreve.r.toArray(), le: leCasa(p.escreve) }])),
      tampa: tampaCasas.map((c) => ({ c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray(), le: leCasa(c) })),
      CS,
      CF,
      ecos: { perto: perto.length, longe: longe.n, pontosLonge: longe.pontos },
      conta: conta.estado(),
      riscos: conta.riscos.map((m) => m.visible),
    });

  // ══ O CHÃO: a escada das fachadas (pelos pés: os lances ficam uns em cima dos outros), as pontes e o cais ══
  const naPeca = (p: Peca, x: number, z: number) => x >= p.x0 - 1e-6 && x <= p.x1 + 1e-6 && z >= p.z0 - 1e-6 && z <= p.z1 + 1e-6;
  const groundY = (x: number, z: number, feet?: number) => {
    let best = -Infinity;
    for (const p of PECAS) {
      if (!naPeca(p, x, z)) continue;
      const y = p.y(x);
      if ((feet === undefined || y <= feet + 0.55) && y > best) best = y;
    }
    if (best > -Infinity) return best;
    if (z > CA[1] && z <= CA[3] + 0.6) {
      if (x >= ESC_CAIS.x0 && z < ESC_CAIS.z1) return -Math.min(-YC, Math.ceil(((z - ESC_CAIS.z0) / (ESC_CAIS.z1 - ESC_CAIS.z0)) * ESC_N - 1e-6) * (-YC / ESC_N));
      return YC;
    }
    return 0;
  };

  // (o corredor do portão, com o vão da boca do elevador da cidade; o molde é o da beira, rooms/c5frionospes.ts: a sala está no giro N, só se soma)
  const vesteCid6: NonNullable<NonNullable<Room['links']>[number]['dress']> = (pts, _y, toRoom) => {
    const c = CID6!;
    const l = toRoom(new THREE.Vector3(pts[0][0], 0, pts[0][1]));
    const [ox, oz] = [pts[0][0] - l.x, pts[0][1] - l.z];
    return {
      vaos: [[c.x0 - 0.05 + ox, c.z0 + oz, c.x1 + 0.05 + ox, c.z1 + oz]],
      build({ kit: k, y, h }) {
        // (as manchas de umidade que o corredor pôs nesta parede: no vão, ficavam no ar)
        for (const o of [...k.group.children]) {
          const q = o as THREE.Mesh;
          if (!q.isMesh || Array.isArray(q.material) || !q.material.transparent) continue;
          const p = new THREE.Box3().setFromObject(q).getCenter(new THREE.Vector3());
          if (Math.abs(p.x - c.x0 - ox) < 0.25 && p.z > c.z0 + oz - 0.9 && p.z < c.z1 + oz + 0.9) k.group.remove(q);
        }
        const x1 = c.x1 - 0.02;
        const m = k.box(x1 - c.x0, h, c.z1 - c.z0, k.brick([1, 1], 0.85, 71), (c.x0 + x1) / 2 + ox, y + h / 2, (c.z0 + c.z1) / 2 + oz);
        m.userData.noPlan = m.userData.noCollide = true; // (a colisão dela é a da sala, enquanto está fechada)
        m.visible = !ctx.flag('cidade6');
        lajeCid = m;
      },
    };
  };
  return {
    chapter: 4,
    // (§271) o elevador da cidade à Biblioteca: a cabine do motor para aqui
    cabines: [{ x: (SALA.elevador.rect[0] + SALA.elevador.rect[2]) / 2, z: (SALA.elevador.rect[1] + SALA.elevador.rect[3]) / 2, y: 0, dx: -1, dz: 0, alvo: 'A Biblioteca', sobe: true, marco: 'elevador', pronta: () => true, parada: (on) => { for (const m of eleMalhas) m.visible = !on; if (eleLuz) eleLuz.intensity = on ? 0 : 6; } }], // i18n-ok
    eco: true, // (sem `troca`: nenhuma casa da Troca na cidade; o dado da face 4 é um dado comum aqui)
    name: 'Os Que Ficaram', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Tem luz nas janelas.', 'There are lights in the windows.', 'Hay luz en las ventanas.'), // (narrador, docs/cap4/textos.md §14: o que se vê do balcão; o som fica para o pensamento)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: BAL_Y,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[FX, FZ]],
    mapRects: [
      [PR[0], PR[1], PR[2], PR[3]],
      [RU[0], RU[1], RU[2], RU[3]],
      [CA[0], CA[1], CA[2], CA[3]],
    ],
    start: new THREE.Vector3(SALA.mundo.entrada.x, BAL_Y, Z0 + 1.2),
    startYaw: Math.PI, // (de frente para o sul: a praça 20 m abaixo, a mesa de lance no fio de luz, o cânion da rua)
    fog: { color: '#070605', near: 22, far: 72 }, // (a cidade é funda: do balcão, a praça fica a ~25 m do olho)
    ambient: { color: 0x6c96ae, intensity: 3.79 }, // (§268; antes, graybox: o banho frio forte para a cidade se ler do balcão; a luz fina é do cenógrafo)
    boxes: [...boxes, ...kit.boxes],
    interactables,
    // (o som, docs/cap4/som.md: a cidade é quase silêncio. A água do canal ao longo dele, a queda no cais, o abismo da s5 longe pelo arco do rio, e
    // de vez em quando alguém escrevendo numa parede. Nenhuma voz: quem não faz barulho são eles)
    ambience: {
      size: 1.0,
      quarto: { caverna: 0.03, dripBase: 0.03 },
      fontes: [
        ...([[-5, -64], [-0.5, -62], [-0.5, -54], [-0.5, -46], [-0.5, -38], [-0.5, -30], [-0.5, -22], [-0.5, -14]] as const).map(([x, z]) => ({ som: 'canal' as const, x, y: 0, z, r: 11, v: 0.8 })),
        { som: 'canal', x: 0, y: 0, z: -58, r: 34, v: 0.3, lp: 900 },
        { som: 'queda', x: -0.5, y: -3, z: CA[1], r: 15, v: 0.32, lp: 2600 },
        { som: 'queda', x: X0 - 7, y: 1, z: -64, r: 22, v: 0.3, lp: 480 },
      ],
      raros: [{ som: 'escrita', cada: [9, 24], v: 0.55 }, { som: 'furo', cada: [25, 55], x: FX, z: FZ, r: 13 }],
    },
    autoAim: { raio: 7 },
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects(), ...(CAP5 && portao5() < 0.75 ? [[SALA.portao_cap5.p[0] - 1.2, CA[3] - 0.1, SALA.portao_cap5.p[0] + 1.2, CA[3]] as Rect] : []), ...(CID6 && !ctx.flag('cidade6') ? [[CID6.x0, CID6.z0, CID6.x1, CID6.z1] as Rect] : []), ...(comS17 && voltaK < 0.7 ? [[RU[0] - 0.6, SALA.volta_altar.p[1] - DW, RU[0] + 0.12, SALA.volta_altar.p[1] + DW] as Rect] : [])],
    // (a volta do altar: o corredor é da s17, a dona da ligação)
    links: [
      ...(comS17 ? [{ id: 'altar-rua', at: { x: RU[0] - 0.6, z: SALA.volta_altar.p[1], dx: -1, dz: 0 }, y: 0 }] : []),
      ...(CAP5 ? [{ id: 'cais-cap5', at: { x: SALA.portao_cap5.p[0], z: CA[3] + 0.6, dx: 0, dz: 1 }, y: YC, own: true, dress: CID6 ? vesteCid6 : undefined }] : []), // (o portão do capítulo 5: rooms/c5pedramolhada.ts)
      ...(CID6 ? [{ id: 'cidade6', at: { x: CID6.x0, z: (CID6.z0 + CID6.z1) / 2, dx: 1, dz: 0 }, y: YC }] : []), // (o elevador da cidade: rooms/c6retrato.ts, a dona)
    ],
    clampDie(p, vel, e, Rd) {
      placaDoSino(p);
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      const naRua = p.z > PR[3];
      const teto = p.z > CA[1] ? HC : naRua ? HR : HP;
      if (p.y > teto - Rd) bb('y', teto - Rd, -1);
      const [x0, x1] = naRua ? [RU[0], RU[2]] : [PR[0], PR[2]];
      if (p.x < x0 + Rd) bb('x', x0 + Rd, 1);
      else if (p.x > x1 - Rd) bb('x', x1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
    },
    groundY: (x, z, feet) => groundY(x, z, feet),
    dieFloor: (x, z) => {
      // (o dado: o chão mais alto que é bloco cheio até embaixo; as lajes no ar são caixas)
      let best = -Infinity;
      for (const p of PECAS) if (p.cheia && naPeca(p, x, z)) best = Math.max(best, p.y(x));
      if (best > -Infinity) return best;
      const naAgua = (z > CW0 && z < CW1 && x < CN1) || (x > CN0 && x < CN1 && z > CW0 && z < RU[3]);
      if (naAgua) return CANAL_Y; // (o dado pára na água: ela é o chão dele)
      if (z > CA[1] && x < POCA_X1) return YC + 0.3;
      return groundY(x, z);
    },
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      nicho.update(dt, t);
      sinoDescansa = Math.max(0, sinoDescansa - dt);
      for (const f of upd) f(dt, t);
    },
    reset() {
      gemaAberta = false;
      nicho.reset();
      for (const c of [...Object.values(parede).flatMap((p) => [p.escreve, p.resposta]), ...tampaCasas]) ctx.chalk.clear(c.mesh);
      ctx.eco.clear();
    },
    // (L3) a recusa da tampa: só o giz dela sai. Nada da cidade volta (o mais velho fica no canto; a conversa é de graça)
    recomecar() {
      for (const c of tampaCasas) ctx.chalk.clear(c.mesh);
    },
    estado: () => ({ gema: gemaAberta }),
    skip() {},
    isSolved: () => true, // (respiro: nada trava o caminho)
    bonus: () => gemaAberta || nicho.taken,
    dispose() {},
  };
}
