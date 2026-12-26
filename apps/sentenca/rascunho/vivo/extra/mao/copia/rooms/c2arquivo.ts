// CAPÍTULO 2 · SALA 10 · O ARQUIVO ALTO (docs/cap2/puzzles.md, ficha s10, 4ª rodada; faixa 3; `tools/verify_c2_arquivo.mjs`; DESIGN.md §136, §167).
// Fogo + Peso + giz, no 2º andar, por cima da Sala de Aula e da Balança do capítulo 1: entra-se pela porta alta da Biblioteca (o fim da passarela
// de cima da direita, DOOR_BIB2 da planta) e sai-se pela parede da esquerda, para o norte (o Mirante, s11).
// AS FRASES QUE PESAM (docs/DIFICULDADE.md §17): a balança da s7 (`pesoRoberval.ts`: os pratos por cima, travada pelo ferrolho), sem nada
// pendurado. Os BOATOS são TÁBUAS DE MADEIRA em pé nas bacias (numa estante baixa de duas filas, a de trás num degrau): cada uma pesa pelo tamanho
// (PEQUENO 1, GRANDE 2: a GRANDE tem o dobro da altura) e traz uma frase com a marca BOATO. O dado de Fogo QUEIMA a tábua em que encosta: ela sai do
// prato (o peso dela some) e sai da conta da lei (a frase não existe mais). E as frases falam do próprio fogo: «ACENDER DOIS GRANDE BOATO» é verdade
// quando exatamente duas tábuas GRANDES foram queimadas. Na bacia da esquerda, o CRIME (uma pedra com o rótulo); o peso dele está na tábua LISA, à
// esquerda da moldura, que só o giz lê («CRIME IGUAL DOIS GRANDE CONFIRMADO»). Na moldura, a lei: «DOIS BOATO IGUAL VERDADE CONFIRMADO» (das tábuas
// DE PÉ, duas dizem a verdade); na cartela, «IGUAL CONFIRMADO». O dado de Peso parado numa bacia, com nenhuma tábua queimando, manda a Casa pesar:
// só sim ou não (L2, DESIGN.md §159); não, a recusa (L3): no escuro, as tábuas voltam inteiras e o dado volta para a mão (a lisa lida fica lida).
// Solução (o verificador prova; PUZZLES.md, Sala 35): esfregar a lisa (o CRIME pesa 4); queimar as duas GRANDES (uma delas é o boato que concorda com
// a lisa) e as quatro pequenas da esquerda que não dizem «ACENDER DOIS GRANDE»; o dado de Peso na bacia da DIREITA: 4 + 1 + 1 = 1 + 1 + 1 + 1 + 2.
// A HISTÓRIA (docs/cap2/textos.md §3): as estantes com as tábuas antigas, todas com a mesma linha 1 «VOCÊ ACENDER CASA CONFIRMADO» (a dele, no
// Tribunal, termina em BOATO); a tábua mais velha, no fundo, de frente para quem entra (o achado de CRIME); e, no canto do fundo à esquerda, a
// ala escura com o soquete frio e a vaga vazia (o segredo da p23). O ENSINO DO GIZ QUE LÊ: perto da entrada, uma das tábuas está gasta, lisa, e
// alguém já esfregou giz na metade dela (VOCÊ ACENDER aparece); esfregar o resto mostra a mesma frase das vizinhas.
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo.)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, Kit, lambert, type Emitter } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, perMeter, pesoMats, stoneBeam } from '../peso';
import { makeRoberval } from '../pesoRoberval';
import { achadoTexture } from '../achados';
import type { Inscription } from '../inscription';
import { FLAME_H, FLAME_W } from '../textures';
import { shotGate } from './shell';
import { traces } from './dress';
import { CAP6, IR, PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import type { CorridorDress } from '../connector';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { makeVoltaArquivo } from './c2arquivoVolta'; // (a gema 4 do capítulo 6: só com ?cap6=1 e o NÃO no dado)

// A GRADE NO CHÃO (a arte, DESIGN.md §136.1; a oportunidade da planta, docs/cap2/planta.md): o Arquivo fica em cima da Balança do capítulo 1, e a
// balança nova bem em cima da velha (girada 90°). Por uma grade de ferro na frente do prato da direita se vê, 3,8 m abaixo do poço, o prato da
// direita da velha e os pesos caídos nele (o teto dela tem o mesmo furo: `GRADE_ARQ` em balanca.ts). Pisa-se por cima; o dado para nela. Fora
// do bloco SALA: não é do puzzle (a balança, a moldura e a lisa ficam como estão; o lugar de leitura fica 25 cm à esquerda dela)
const GRADE = { x0: -0.05, x1: 1.15, z0: -6.9, z1: -5.7, fundo: 3.8 };

// ── A SALA (tools/verify_c2_arquivo.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z). `lado` -1 = a bacia da esquerda. `frases` = as tábuas de
// madeira (os boatos), cada uma na `fila` 0 (a da frente, na areia) ou 1 (a de trás, no degrau) e na coluna `col` de `filas.x` (do centro da
// bacia); `tam` dá o peso e o tamanho (a GRANDE tem o dobro da altura da PEQUENA); `w` = as palavras. `pedra` = o CRIME, na bacia da esquerda,
// atrás da estante; `dado_z` = onde o dado posicionado assenta (atrás da estante, no meio da bacia). `lisa` = a tábua lisa (à esquerda da
// moldura, no mesmo plano), com o peso do CRIME; `solucao` = as tábuas que se queimam (índices de `frases`) e o prato do dado (o verificador prova
// que é a única). `ensino` = a tábua meio esfregada da estante perto da entrada (`pre` palavras já à mostra); `tabuas` = as tábuas legíveis da
// estante da direita (a história, não o puzzle); `crime` = a tábua mais velha (o achado de CRIME); `p23` = o soquete frio da ala escura.
// prettier-ignore
const SALA = {"sala":{"RX":7,"Z1":2,"Z0":-16,"TETO":4.5},"porta":{"lado":"L","z":-10},"balanca":{"x":-0.3,"z":-8.5,"arm":2.05,"panR":1.4,"panY":0.8,"thmax":0.11,"cartela":1.05},"fiel":["igual","conf"],"dado":2,"dado_z":-0.55,"tam":{"P":{"w":0.66,"h":0.2,"e":0.06,"peso":1},"G":{"w":0.66,"h":0.4,"e":0.08,"peso":2}},"filas":{"z":[0.8,0.38],"x":[-0.72,0,0.72],"degrau":{"h":0.28,"z0":0.2,"z1":0.56,"x":1.15},"size":0.07},"frases":[{"lado":-1,"tam":"P","fila":0,"col":0,"w":["acender","n2","grande","boato"]},{"lado":-1,"tam":"P","fila":0,"col":1,"w":["crime","igual","n4","grande","boato"]},{"lado":-1,"tam":"P","fila":0,"col":2,"w":["acender","n1","pequeno","boato"]},{"lado":-1,"tam":"P","fila":1,"col":0,"w":["acender","n3","grande","boato"]},{"lado":-1,"tam":"P","fila":1,"col":1,"w":["acender","n2","grande","boato"]},{"lado":-1,"tam":"P","fila":1,"col":2,"w":["crime","igual","n3","pequeno","boato"]},{"lado":1,"tam":"G","fila":1,"col":0,"w":["crime","igual","n4","pequeno","boato"]},{"lado":1,"tam":"G","fila":1,"col":1,"w":["crime","igual","dado","boato"]},{"lado":1,"tam":"P","fila":1,"col":2,"w":["acender","n2","pequeno","boato"]},{"lado":1,"tam":"P","fila":0,"col":0,"w":["acender","n2","pequeno","boato"]},{"lado":1,"tam":"P","fila":0,"col":1,"w":["acender","n3","pequeno","boato"]},{"lado":1,"tam":"P","fila":0,"col":2,"w":["acender","n2","pequeno","boato"]}],"pedra":{"lado":-1,"x":0.7,"z":-0.55,"w":0.56,"h":0.75,"d":0.42,"size":0.17},"lisa":{"w":["crime","igual","n2","grande","conf"],"x":-3.3,"y":1.55,"size":0.18,"w_":1.75,"h_":0.6},"lei":{"k":2,"w":["n2","boato","igual","verdade","conf"]},"moldura":{"x":-0.3,"z":-10.05,"lei":2.33,"leiSize":0.27,"w":3.9,"h":2.75,"d":0.25},"leitura":[-0.3,-6.6],"solucao":{"queimar":[1,2,3,5,6,7],"lado":"dir"},"tempo":{"queima":1.3,"leitura":0.6,"pesa":1.4},"queima":{"folga":0.1},"estante":{"x":6.42,"d":0.55,"z0":-15.45,"z1":1.2,"tabua":1.4,"fundo":2.0},"tabuas":{"zs":[-2.3,-3.15,-4.0],"w":0.78,"h":0.5,"size":0.08},"ensino":{"z":-1.45,"pre":2},"crime":{"x":4.6,"z":-13.6,"ped":0.45,"w":1.25,"h":1.45,"size":0.13,"y":1.0},"p23":{"x":-4.28,"z":-13.05,"y":1.0,"r":0.35,"ala":[-7,-4,-16,-13.2]}}; // fim da SALA

type FState = 'pe' | 'fogo' | 'cinza';
interface Frase {
  i: number;
  lado: -1 | 1;
  tam: 'P' | 'G';
  x: number;
  y0: number; // o pé (na areia ou no degrau)
  z: number;
  w: number;
  h: number;
  e: number;
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  ins: Inscription;
  flame: THREE.Sprite;
  light: Emitter;
  ash: THREE.Mesh;
  state: FState;
  t: number;
  box: Box;
}
// o PESO de uma conta («DOIS GRANDE», «DADO», «TRÊS PEQUENO E DADO»): o número ANTES da coisa é quantidade (LINGUA.md); GRANDE e o dado pesam 2
const NUM: Record<string, number> = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const UNID: Record<string, number> = { grande: 2, pequeno: 1, dado: 2 };
const pesoDe = (ws: string[]) => {
  let s = 0;
  let q = 1;
  for (const w of ws) {
    if (w === 'e') q = 1;
    else if (w in NUM) q = NUM[w];
    else {
      s += q * (UNID[w] ?? 0);
      q = 1;
    }
  }
  return s;
};

const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};
const lean = (g0: THREE.BufferGeometry) => {
  const n = g0.index ? g0.toNonIndexed() : g0;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
  return n;
};
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// o giz que outra pessoa esfregou (a tábua do ensino): grãos frios, mais densos no meio, em passadas inclinadas
let smearT: THREE.CanvasTexture | null = null;
function smearTexture() {
  if (smearT) return smearT;
  smearT = canvasTex(48, 24, (g) => {
    let s0 = 4321;
    const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 48; x++) {
        const edge = Math.min(x, 47 - x, y * 2, (23 - y) * 2) / 8;
        const streak = Math.sin((x + y * 0.7) * 0.8) > 0.4 ? 0.2 : 0;
        if (rnd() < Math.min(0.62, edge * 0.7) - streak) {
          g.fillStyle = rnd() < 0.6 ? 'rgba(223,232,242,0.85)' : 'rgba(200,206,214,0.6)';
          g.fillRect(x, y, 1, 1);
        }
      }
  });
  return smearT;
}
// a fresta da rachadura da tábua mais velha (um risco escuro que desce torto)
let crackT: THREE.CanvasTexture | null = null;
function crackTexture() {
  if (crackT) return crackT;
  crackT = canvasTex(16, 64, (g) => {
    let x = 9;
    g.fillStyle = '#100c0b';
    for (let y = 0; y < 64; y++) {
      x += y % 5 === 0 ? (y % 10 === 0 ? -1 : 1) : 0;
      g.fillRect(x, y, y < 40 ? 2 : 1, 1);
    }
  });
  return crackT;
}

// ── A ARTE DO ARQUIVO (cenógrafo, DESIGN.md §136.1) ─────────────────────────────────────────────────────────────────────────────────────────
// AS TÁBUAS: pedra verde-cinza do capítulo (perto da chama, oliva; nunca o marrom-avermelhado que lia como tijolo ou brasa). Quatro texturas
// pequenas, todas em metros (`stoneBox`: 128 px a cada 2,4 m, ~1,9 cm por pixel):
//  - 'spine': tábuas EM PÉ, de lado, apertadas como livros (a borda de 4 a 7 cm de cada uma, com a fresta escura entre elas): é o que diz
//    «arquivo» de longe, numa massa só;
//  - 'layer': tábuas DEITADAS, em pilha (as camadas);
//  - 'face': a face de uma tábua virada para a sala, gasta: só riscos rasos e quebrados, mais escuros que a pedra (nada de cal: não é escrita);
//  - 'smooth': a pedra lisa e polida (a lisa do puzzle, a tábua do ensino, as legíveis): grão fino, quase sem marca.
const tabTex = new Map<string, THREE.CanvasTexture>();
function tabletTexture(kind: 'spine' | 'layer' | 'face' | 'smooth') {
  const hit = tabTex.get(kind);
  if (hit) return hit;
  let s0 = { spine: 7, layer: 11, face: 13, smooth: 17 }[kind];
  const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const TONES = ['#6a716c', '#727a74', '#666d68', '#787e78', '#6e746f'];
  const N = kind === 'smooth' ? 32 : 128;
  const t = canvasTex(N, N, (g) => {
    if (kind === 'spine') {
      let x = 0;
      while (x < N) {
        const w = 3 + Math.floor(rnd() * 3); // (de 6 a 10 cm: pedra é grossa; mais fino, lia como lombada de livro)
        const tone = TONES[Math.floor(rnd() * TONES.length)];
        g.fillStyle = tone;
        g.fillRect(x, 0, w, N);
        // o grão da pedra, a quina que pega a luz (o pixel da esquerda) e os lascados
        for (let k = 0; k < 10 * w; k++) {
          g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.06)';
          g.fillRect(x + Math.floor(rnd() * w), Math.floor(rnd() * N), 1, 1);
        }
        g.fillStyle = 'rgba(214,222,210,0.09)';
        g.fillRect(x, 0, 1, N);
        g.fillStyle = 'rgba(10,14,12,0.35)';
        for (let k = 0; k < 6; k++) g.fillRect(x + Math.floor(rnd() * w), Math.floor(rnd() * N), 1, 1 + Math.floor(rnd() * 3));
        g.fillStyle = '#1a1f1c'; // (a fresta)
        g.fillRect(x + w, 0, 1, N);
        x += w + 1;
      }
      // o pó: mais claro e ralo em faixas (a poeira assenta no alto de cada tábua; a faixa repete a cada 2,4 m, não se nota)
      g.fillStyle = 'rgba(170,176,160,0.10)';
      for (let k = 0; k < 220; k++) g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
    } else if (kind === 'layer') {
      let y = 0;
      while (y < N) {
        const h = 2 + Math.floor(rnd() * 2);
        g.fillStyle = TONES[Math.floor(rnd() * TONES.length)];
        g.fillRect(0, y, N, h);
        g.fillStyle = 'rgba(214,222,210,0.14)';
        g.fillRect(0, y, N, 1);
        g.fillStyle = '#1a1f1c';
        g.fillRect(0, y + h, N, 1);
        // (as tábuas da pilha não têm todas o mesmo comprimento: um degrau escuro aqui e ali)
        for (let k = 0; k < 3; k++) g.fillRect(Math.floor(rnd() * N), y, 1, h);
        y += h + 1;
      }
    } else if (kind === 'face' || kind === 'smooth') {
      g.fillStyle = kind === 'face' ? '#737b75' : '#a4aaa2';
      g.fillRect(0, 0, N, N);
      for (let k = 0; k < (kind === 'face' ? 900 : 60); k++) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.07)';
        g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1 + Math.floor(rnd() * 2), 1);
      }
      if (kind === 'face') {
        // as linhas gastas: riscos rasos, curtos e quebrados, em fileiras tortas (a escrita que o tempo comeu; ninguém a lê)
        for (let row = 4; row < N; row += 6 + Math.floor(rnd() * 3)) {
          let x = 3 + Math.floor(rnd() * 6);
          while (x < N - 4) {
            const w = 1 + Math.floor(rnd() * 4);
            if (rnd() < 0.55) {
              g.fillStyle = 'rgba(28,34,30,0.32)';
              g.fillRect(x, row + (rnd() < 0.2 ? 1 : 0), w, 1);
            }
            x += w + 1 + Math.floor(rnd() * 3);
          }
        }
      } else {
        // um veio ou dois, quase sumidos (a pedra polida)
        g.strokeStyle = 'rgba(120,128,118,0.45)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, 9);
        g.bezierCurveTo(10, 4, 20, 16, 32, 11);
        g.stroke();
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  tabTex.set(kind, t);
  return t;
}
// a pedra lisa numa caixa de UV de 0 a 1 (a lisa, a tábua do ensino): a textura repetida para ficar em metros (32 px a cada 0,6 m)
function smoothMat(w: number, h: number, color: number) {
  const t = tabletTexture('smooth').clone();
  t.repeat.set(w / 0.6, h / 0.6);
  t.needsUpdate = true;
  return lambert(t, color);
}
// A LISA (o puzzle): pedra POLIDA, do tamanho da tábua (53 px por metro, nada esticado): o grão fino, um veio, e o BRILHO pintado em duas faixas
// diagonais (o polido no pixel; um reflexo de verdade, numa parede virada para o jogador, viraria borrão: peso.ts). Clara e lisa ao lado da
// cantaria e das tábuas gastas: lê-se como «aqui não há nada talhado... ainda»
let lisaT: THREE.CanvasTexture | null = null;
function lisaTexture(w: number, h: number) {
  if (lisaT) return lisaT;
  const W = Math.round(w * 53);
  const H = Math.round(h * 53);
  lisaT = canvasTex(W, H, (g) => {
    let s0 = 4243;
    const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#a9b0a8';
    g.fillRect(0, 0, W, H);
    for (let k = 0; k < W * H * 0.05; k++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.06)';
      g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * H), 1, 1);
    }
    // o veio
    g.strokeStyle = 'rgba(132,140,130,0.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, H * 0.7);
    g.bezierCurveTo(W * 0.3, H * 0.45, W * 0.55, H * 0.95, W, H * 0.6);
    g.stroke();
    // o polido: duas faixas claras em diagonal (uma larga, uma fina), recortadas em degraus de pixel
    for (const [x0, bw, a] of [[W * 0.24, 10, 0.08], [W * 0.37, 3, 0.1]] as const) {
      g.fillStyle = `rgba(236,242,234,${a})`;
      for (let y = 0; y < H; y++) g.fillRect(Math.round(x0 + (H - y) * 0.9), y, bw, 1);
    }
    // a borda: um fio mais escuro (a quina chanfrada da tábua)
    g.fillStyle = 'rgba(40,46,42,0.35)';
    g.fillRect(0, 0, W, 1);
    g.fillRect(0, H - 1, W, 1);
    g.fillRect(0, 0, 1, H);
    g.fillRect(W - 1, 0, 1, H);
  });
  return lisaT;
}
// o pó de giz no chão, embaixo de onde alguém esfregou (grãos frios, espalhados, mais densos no meio)
let chalkDustT: THREE.CanvasTexture | null = null;
function chalkDustTexture() {
  if (chalkDustT) return chalkDustT;
  chalkDustT = canvasTex(32, 24, (g) => {
    let s0 = 977;
    const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 150; k++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 1.6) * 11;
      g.fillStyle = rnd() < 0.6 ? 'rgba(168,176,184,0.85)' : 'rgba(140,148,156,0.7)'; // (cinza frio: branco, sob a chama, virava pontos laranja, que liam como brasa no chão)
      g.fillRect(Math.round(16 + Math.cos(a) * r * 1.3), Math.round(12 + Math.sin(a) * r), 1, 1);
    }
  });
  return chalkDustT;
}
// a MADEIRA das tábuas dos boatos (cenógrafo, DESIGN.md §167.1): madeira velha e seca, num cinza-pardo (o marrom quente virava vermelho de tijolo
// ou de brasa na paleta, que a direção de arte proíbe perto do fogo). Uma textura por tamanho, EM METROS (48 px por metro: a GRANDE tem o dobro
// das linhas da PEQUENA, nada esticado). Em cima, a face (os veios ralos, a quina de cima clara, que pega a luz do lampião, e o pé um pouco mais
// sujo); nas 4 linhas de baixo, o TOPO e os lados da tábua (o cerne claro e seco, onde a madeira foi serrada), para onde vão as faces de lado da
// caixa (`woodGeo`). Sem moldura (moldura em volta da frase = confirmada) e sem nó nem furo de prego (ponto escuro numa tábua lê como número)
const WOOD_EDGE = 4;
const woodTs = new Map<string, THREE.CanvasTexture>();
function woodTexture(tam: 'P' | 'G', w: number, h: number) {
  const hit = woodTs.get(tam);
  if (hit) return hit;
  const W = Math.round(w * 48);
  const H = Math.round(h * 48);
  const t = canvasTex(W, H + WOOD_EDGE, (g) => {
    let s0 = tam === 'P' ? 6421 : 7393;
    const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#45474a';
    g.fillRect(0, 0, W, H);
    // (veios ralos e de pouco contraste, que ondulam um pixel aqui e ali: a frase talhada, em cal, tem de saltar da madeira, também no celular)
    for (let y = 2; y < H - 1; y += 2) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(20,18,14,0.13)' : 'rgba(150,142,124,0.07)';
      let x = 0;
      let yy = y;
      while (x < W) {
        const run = 5 + Math.floor(rnd() * 9);
        g.fillRect(x, yy, run, 1);
        x += run;
        if (rnd() < 0.3) yy = Math.max(1, Math.min(H - 2, yy + (rnd() < 0.5 ? -1 : 1)));
      }
      if (rnd() < 0.5) {
        g.fillStyle = 'rgba(16,14,10,0.16)';
        g.fillRect(Math.floor(rnd() * (W - 6)), y, 3 + Math.floor(rnd() * 5), 1);
      }
    }
    // a quina de cima, clara e gasta (a luz vem de cima), com duas mossas; o pé, um fio mais escuro (o pó da bacia); as pontas, a quina escura
    g.fillStyle = 'rgba(176,168,148,0.32)';
    g.fillRect(0, 0, W, 1);
    g.fillStyle = 'rgba(14,12,9,0.35)';
    for (let k = 0; k < 2; k++) g.fillRect(3 + Math.floor(rnd() * (W - 8)), 0, 2 + Math.floor(rnd() * 2), 1);
    g.fillStyle = 'rgba(12,10,8,0.42)';
    g.fillRect(0, H - 1, W, 1);
    g.fillStyle = 'rgba(12,10,8,0.3)';
    g.fillRect(0, 0, 1, H);
    g.fillRect(W - 1, 0, 1, H);
    // o topo serrado (as faces de lado): mais claro e liso, com os anéis em riscos curtos
    g.fillStyle = '#6a655b';
    g.fillRect(0, H, W, WOOD_EDGE);
    g.fillStyle = 'rgba(30,26,20,0.22)';
    for (let k = 0; k < W / 3; k++) g.fillRect(Math.floor(rnd() * W), H + Math.floor(rnd() * WOOD_EDGE), 2, 1);
  });
  woodTs.set(tam, t);
  return t;
}
// a caixa da tábua com o UV da madeira: a frente e as costas pegam a face (deslocada em u por tábua, para os veios não se repetirem lado a lado);
// o topo, o fundo e as pontas pegam a faixa do topo serrado
function woodGeo(w: number, h: number, e: number, H: number, shift: number) {
  const g = new THREE.BoxGeometry(w, h, e);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const v0 = WOOD_EDGE / (H + WOOD_EDGE);
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4); // (BoxGeometry: +x, -x, +y, -y, +z, -z; 4 vértices cada)
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (face >= 4) uv.setXY(i, u * 0.92 + shift, v0 + v * (1 - v0));
    else uv.setXY(i, u * 0.9 + 0.05, 0.1 * v0 + v * 0.8 * v0);
  }
  return g;
}
// A CINZA de uma tábua queimada (cenógrafo, §167.1): um monte baixo de cinza cinza-clara (nunca brasa: brasa pulsando é «acendível»), com o toco
// carbonizado do pé da tábua no meio, de topo partido; numa geometria só, com a cor nos vértices
function ashGeo(w: number, h: number, e: number, seed: number) {
  let s0 = seed;
  const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const parts: THREE.BufferGeometry[] = [];
  const put = (bw: number, bh: number, bd: number, x: number, y: number, z: number, col: number, ry = 0) => {
    const g = new THREE.BoxGeometry(bw, bh, bd).toNonIndexed();
    g.rotateY(ry);
    g.translate(x, y + bh / 2, z);
    const c = new THREE.Color(col);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    parts.push(g);
  };
  // o leito de cinza (mais largo que a tábua: ela caiu para os lados) e os montinhos em cima
  put(w * 0.92, 0.012, e + 0.1, 0, 0, 0, 0x3c3a37);
  for (let k = 0; k < 5; k++) put(0.06 + rnd() * 0.08, 0.012 + rnd() * 0.018, 0.04 + rnd() * 0.05, (rnd() - 0.5) * w * 0.8, 0.008, (rnd() - 0.5) * (e + 0.06), rnd() < 0.5 ? 0x4a4744 : 0x55524e, rnd() * 0.6 - 0.3);
  // o toco: o pé da tábua, carbonizado, em três pedaços de alturas diferentes (o topo partido)
  const stub = Math.max(0.025, h * 0.15);
  const sw = w * 0.74;
  for (let k = 0; k < 3; k++) put(sw / 3 - 0.008, stub * (0.5 + rnd() * 0.6), e * 0.85, -sw / 3 + (k * sw) / 3, 0.006, 0, 0x161412);
  return mergeGeometries(parts)!;
}
// a ESCURIDÃO da ala (um degradê preto, mais fechado no fundo): no chão, nas paredes e no teto da ala, e um véu na boca dela
let shadeT: THREE.CanvasTexture | null = null;
function shadeTexture() {
  if (shadeT) return shadeT;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 32;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 32);
  gr.addColorStop(0, 'rgba(0,0,0,1)');
  gr.addColorStop(0.65, 'rgba(0,0,0,0.85)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 32);
  shadeT = new THREE.CanvasTexture(c);
  shadeT.colorSpace = THREE.SRGBColorSpace;
  return shadeT;
}

export function buildC2Arquivo(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(880);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const interactables: Interactable[] = [];
  const { RX, Z1, Z0, TETO: RH } = SALA.sala;
  const BA = SALA.balanca;
  const MO = SALA.moldura;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // (docs/cap6/gema4.md) A VOLTA com o NÃO: `c2arquivoVolta.ts`. Sem a chave ou sem a face, nada dela é montado, e a sala é a do capítulo 2, peça por peça
  const VOLTA = CAP6 && (ctx.flag('atravessar') || IR === 'arquivo6');
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('O Arquivo Alto'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'L' || Math.abs(PD.exit.at - SALA.porta.z) > 0.05 || PD.entry.side !== 'F')) console.warn('O Arquivo Alto: a planta não põe a porta na parede da esquerda e a entrada na frente', PD); // i18n-ok

  // ══ O CHÃO, O TETO E AS PAREDES ══
  // (a arte, §136.1) o chão SECO (o alto da Casa: pó, não água; as lajes de sempre sem o brilho molhado do subsolo), com o furo da GRADE
  const dryFloor = lambert(M.floorT.map, 0xb8bab2);
  for (const [x0, x1, z0, z1] of [[-RX, RX, Z0, GRADE.z0], [-RX, RX, GRADE.z1, Z1], [-RX, GRADE.x0, GRADE.z0, GRADE.z1], [GRADE.x1, RX, GRADE.z0, GRADE.z1]]) kit.add(floorPlane(x0, x1, z0, z1, 0, dryFloor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [], ceilM, 0.5));
  wallBox(RX, Z0, RX + TW, Z1, RH);
  wallBox(-RX - TW, Z0 - TW, RX + TW, Z0, RH);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  // a porta: na parede da ESQUERDA (o norte, para o Mirante), fechada até a Casa aceitar (o corredor desemboca no Mirante, s11, §137)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: RH, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('L', SALA.porta.z, -RX, RX, Z0, Z1) });

  // ══ A GRADE E O POÇO (a arte, §136.1): a soleira de pedra lavrada em volta, as barras de ferro em xadrez rentes ao chão, e o poço de pedra
  // descendo 3,8 m até o teto da Balança ══
  {
    const { x0, x1, z0, z1, fundo } = GRADE;
    const gw = x1 - x0;
    const gd = z1 - z0;
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => parts.push(lean(g.translate(x, y, z)));
    // o aro (chapa larga) e as barras: as de um sentido por cima das do outro, como ferro batido
    const fw = 0.07;
    put(new THREE.BoxGeometry(gw, 0.03, fw), (x0 + x1) / 2, -0.012, z0 + fw / 2);
    put(new THREE.BoxGeometry(gw, 0.03, fw), (x0 + x1) / 2, -0.012, z1 - fw / 2);
    put(new THREE.BoxGeometry(fw, 0.03, gd - 2 * fw), x0 + fw / 2, -0.012, (z0 + z1) / 2);
    put(new THREE.BoxGeometry(fw, 0.03, gd - 2 * fw), x1 - fw / 2, -0.012, (z0 + z1) / 2);
    const n = 6;
    for (let k = 1; k < n; k++) {
      put(new THREE.BoxGeometry(0.035, 0.05, gd - 2 * fw), x0 + (gw * k) / n, -0.03, (z0 + z1) / 2);
      put(new THREE.BoxGeometry(gw - 2 * fw, 0.03, 0.035), (x0 + x1) / 2, -0.012, z0 + (gd * k) / n);
    }
    // os rebites do aro (pegam a luz: de longe, a grade é um quadrado pontilhado no chão)
    for (let k = 0; k <= 4; k++)
      for (const [x, z] of [[x0 + fw / 2, z0 + (gd * k) / 4], [x1 - fw / 2, z0 + (gd * k) / 4], [x0 + (gw * k) / 4, z0 + fw / 2], [x0 + (gw * k) / 4, z1 - fw / 2]] as const) put(new THREE.BoxGeometry(0.04, 0.02, 0.04), x, 0.008, z);
    const grate = new THREE.Mesh(mergeGeometries(parts)!, M.iron);
    grate.userData.walkOver = true; // (rente ao chão: pisa-se por cima, e o dado para nela, `dieFloor`)
    grate.receiveShadow = true;
    kit.group.add(grate);
    // (sem soleira: qualquer moldura em volta fazia da grade uma laje emoldurada, a cara da placa de pressão, gramática de puzzle; o aro de
    // ferro basta)
    // o poço: quatro paredes de cantaria, viradas para dentro, até o teto da Balança (abaixo do chão: ninguém encosta)
    const wallIn = (w: number, d: number, x: number, z: number) => B.stone(w, fundo - 0.012, d, M.wall, x, -fundo / 2 - 0.006, z); // (o topo 1 cm abaixo do chão: rente, brigava com ele)
    wallIn(gw + 0.6, 0.3, (x0 + x1) / 2, z0 - 0.15);
    wallIn(gw + 0.6, 0.3, (x0 + x1) / 2, z1 + 0.15);
    wallIn(0.3, gd, x0 - 0.15, (z0 + z1) / 2);
    wallIn(0.3, gd, x1 + 0.15, (z0 + z1) / 2);
    // o fundo é FUNDO: um véu frio e escuro no meio do poço (a luz das tochas daqui atravessa o chão e deixava a sala de baixo quente e vermelha,
    // pontos de luz embaixo de uma grade que liam como brasa; agora é uma sala velha, lá longe, no escuro)
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), new THREE.MeshBasicMaterial({ color: 0x0a1014, transparent: true, opacity: 0.45, depthWrite: false }));
    veil.rotation.x = -Math.PI / 2;
    veil.position.set((x0 + x1) / 2, -1.4, (z0 + z1) / 2);
    veil.userData.noCollide = true; // (o escuro do poço: não é sólido)
    kit.group.add(veil);
  }

  // ══ A BALANÇA (a da s7, com bacias maiores: em cada uma, a estante baixa das seis tábuas na frente e, atrás, o lugar do dado) ══
  const bal = makeRoberval(kit, ctx, B, M, { x: BA.x, z: BA.z, arm: BA.arm, panR: BA.panR, panY: BA.panY, thmax: BA.thmax, cartela: BA.cartela, dadoZ: SALA.dado_z, words: SALA.fiel, seed: 881 });
  const conf = bal.words.cartela.panels[1];
  // (cenógrafo, §167.1) a areia destas bacias, mais escura e cinza (pó e cinza velha de arquivo): debaixo do lampião, a areia clara da s7 virava
  // a mancha mais clara do quadro, laranja, e roubava o olho das frases das tábuas
  for (const s of bal.surfaces) ((s as THREE.Mesh).material as THREE.MeshLambertMaterial).color.setHex(0x5c5850);

  // ══ A MOLDURA (atrás da balança): a lei, em cima (os boatos agora estão nas tábuas, nas bacias); à esquerda, no mesmo plano, a TÁBUA LISA ══
  const mz = MO.z - MO.d / 2;
  B.stone(MO.w, MO.h, MO.d, M.dressed, MO.x, MO.h / 2, mz);
  B.stone(MO.w + 0.12, 0.08, MO.d + 0.1, M.dressed, MO.x, MO.h + 0.04, mz);
  boxes.push({ min: V(MO.x - MO.w / 2, 0, MO.z - MO.d), max: V(MO.x + MO.w / 2, MO.h + 0.08, MO.z) });
  // (o jogador não passa entre a balança e a moldura: um bloco só, da frente da moldura até o fundo dos pratos)
  rects.push([MO.x - MO.w / 2, MO.z - MO.d, MO.x + MO.w / 2, BA.z - BA.panR, MO.h + 0.1]);
  const WZ = MO.z + 0.012;
  const lei = kit.inscribe({ words: SALA.lei.w, x: MO.x, y: MO.lei, z: WZ, nx: 0, nz: 1, size: MO.leiSize, age: 0.12, seed: 891, plaque: true });
  {
    // o pé da estela (o da s7)
    B.stone(MO.w + 0.24, 0.2, MO.d + 0.32, M.dressed, MO.x, 0.1, mz);
    boxes.push({ min: V(MO.x - MO.w / 2 - 0.12, 0, MO.z - MO.d - 0.16), max: V(MO.x + MO.w / 2 + 0.12, 0.2, MO.z + 0.16) });
  }
  {
    // (cenógrafo, §167.1) O ACABAMENTO DA ESTELA: sem os boatos (eles foram para as bacias), a lei ficou sozinha em cima e sobrava pedra lisa
    // embaixo. Agora a estela tem a ordem de uma peça de pedra lavrada: o friso de duas molduras logo abaixo da lei (a linha que separa «o que
    // está escrito» do corpo), um par de pilastras nas quinas e, entre elas, o corpo em fiadas de silharia de juntas fundas, só na horizontal (nada
    // de quadro, painel ou tábua vazia: um retângulo liso emoldurado imitaria a lisa, e moldura em volta de frase é gramática de confirmada); no pé,
    // o rodapé. Tudo rente à pedra (8 cm no máximo), atrás das bacias: o jogador não chega (o bloco da moldura vai até os pratos)
    const fz = MO.z; // (a frente da estela)
    const x0 = MO.x - MO.w / 2;
    const x1 = MO.x + MO.w / 2;
    const PW = 0.3; // as pilastras
    const FR0 = 1.84; // o friso: de 1,84 a 1,98 (a placa da lei começa ~2,15)
    // (as molduras numa pedra um pouco mais clara que o corpo: a quina que pega a luz desenha a peça, também no celular)
    const trimM = M.dressed.clone();
    trimM.color.multiplyScalar(1.4);
    const front = (w: number, h: number, out: number, cx: number, y0: number, mat: THREE.Material = trimM) => B.stone(w, h, out, mat, cx, y0 + h / 2, fz + out / 2);
    front(MO.w + 0.06, 0.1, 0.12, MO.x, FR0 + 0.04); // o friso (a moldura de cima, mais saliente)
    front(MO.w - 0.06, 0.04, 0.07, MO.x, FR0); // (e o filete embaixo dele)
    front(MO.w + 0.04, 0.2, 0.08, MO.x, 0.2); // o rodapé
    for (const cx of [x0 + PW / 2, x1 - PW / 2]) {
      front(PW, FR0 - 0.4, 0.1, cx, 0.4); // a pilastra
      front(PW + 0.05, 0.06, 0.13, cx, FR0 - 0.06); // (o capitel, um degrau sob o friso)
    }
    // as fiadas do corpo: três faixas lisas um pouco salientes, com a junta funda entre elas (a sombra de baixo de cada faixa faz a linha)
    const bx0 = x0 + PW + 0.03;
    const bx1 = x1 - PW - 0.03;
    const courses = [0.4, 0.86, 1.33, FR0 - 0.03];
    for (let k = 0; k + 1 < courses.length; k++) front(bx1 - bx0, courses[k + 1] - courses[k] - 0.05, 0.05, (bx0 + bx1) / 2, courses[k] + 0.05, M.wall);
    boxes.push({ min: V(x0 - 0.03, 0.2, fz), max: V(x1 + 0.03, FR0 + 0.14, fz + 0.13) });
    // (a sombra de contato no pé da estela, rente ao rodapé)
    kit.contact(MO.x, fz + 0.12, MO.w + 0.2, 0.07, 0.2);
  }
  // A TÁBUA LISA: a sua estela, à esquerda da moldura, no mesmo plano; a pedra polida e clara, com a moldura talhada de frase confirmada à vista
  // e nada dentro. O giz esfregado em cima mostra a frase, símbolo por símbolo (`rub`).
  const LI = SALA.lisa;
  const lisaStela = { x0: LI.x - LI.w_ / 2 - 0.12, x1: Math.min(LI.x + LI.w_ / 2 + 0.12, MO.x - MO.w / 2 - 0.08) };
  {
    const w = lisaStela.x1 - lisaStela.x0;
    const cx = (lisaStela.x0 + lisaStela.x1) / 2;
    B.stone(w, 2.1, MO.d, M.dressed, cx, 1.05, mz);
    B.stone(w + 0.1, 0.08, MO.d + 0.1, M.dressed, cx, 2.14, mz);
    B.stone(w + 0.2, 0.2, MO.d + 0.3, M.dressed, cx, 0.1, mz);
    // (o dado: a estela com a capa e a tábua lisa, que sai 5 cm; e o pé, mais largo)
    boxes.push({ min: V(lisaStela.x0 - 0.05, 0, MO.z - MO.d - 0.05), max: V(lisaStela.x1 + 0.05, 2.18, MO.z + 0.06) });
    boxes.push({ min: V(cx - w / 2 - 0.1, 0, mz - MO.d / 2 - 0.15), max: V(cx + w / 2 + 0.1, 0.2, mz + MO.d / 2 + 0.15) });
    rects.push([lisaStela.x0 - 0.1, MO.z - MO.d - 0.15, lisaStela.x1 + 0.1, MO.z + 0.15, 2.18]);
  }
  // A FROTAGEM: numa tábua esfregada, o giz pega na pedra e o sulco fica ESCURO no meio dele (com a cal de sempre, branca sobre o giz branco,
  // a palavra sumia). As palavras ficam por cima do giz (o giz é o 5) e escuras; quem cuida da cor delas é a sala (`burnable`: o brilho da
  // cal do motor não mexe nelas)
  const FROT = 0.16;
  const frottage = (ins: Inscription) => {
    ins.burnable = true;
    for (const p of ins.panels) {
      p.mesh.renderOrder = 6;
      p.mat.color.setScalar(FROT);
      p.mat.emissiveIntensity = 0;
    }
  };
  // (a pedra polida: clara e lisa, sem as juntas da cantaria; a arte, §136.1: o grão fino e um veio, em metros, para ela ler como pedra POLIDA,
  // e não como um retângulo claro chapado)
  const lisaM = lambert(lisaTexture(LI.w_, LI.h_), 0xd6dcd4);
  const lisaSlab = new THREE.Mesh(new THREE.BoxGeometry(LI.w_, LI.h_, 0.05), lisaM);
  lisaSlab.position.set(LI.x, LI.y, MO.z + 0.025);
  kit.add(lisaSlab); // (é superfície: o giz risca nela)
  const lisa = kit.inscribe({ words: LI.w, x: LI.x, y: LI.y, z: MO.z + 0.062, nx: 0, nz: 1, size: LI.size, age: 0.1, seed: 901, plaque: true });
  lisa.panels.forEach((_, k) => lisa.setReveal(k, 0));
  frottage(lisa);
  lisa.hidden = true; // (lisa, olhar para ela não manda símbolos ao diário)

  // ══ AS TÁBUAS DE MADEIRA (os boatos) nas bacias: em cada bacia, uma estante baixa de pedra com duas filas, a da frente na areia e a de trás num
  // degrau (de pé na frente da bacia, as duas se leem, a de trás por cima da da frente). A madeira é a do capítulo; o número de cada uma é o tamanho
  // (a GRANDE tem o dobro da altura). O dado de Fogo que encosta numa tábua a queima: a chama sobe, a madeira escurece e baixa, e sobra cinza ══
  const FI = SALA.filas;
  const TM = SALA.tam as Record<'P' | 'G', { w: number; h: number; e: number; peso: number }>;
  const panXOf = (lado: number) => BA.x + lado * BA.arm;
  for (const sd of [-1, 1]) {
    const DG = FI.degrau;
    B.stone(2 * DG.x, DG.h, DG.z1 - DG.z0, M.dressed, panXOf(sd), BA.panY + DG.h / 2, BA.z + (DG.z0 + DG.z1) / 2);
    boxes.push({ min: V(panXOf(sd) - DG.x, BA.panY - 0.02, BA.z + DG.z0), max: V(panXOf(sd) + DG.x, BA.panY + DG.h, BA.z + DG.z1) });
    // (cenógrafo, §167.1) a capa do degrau, de pedra lavrada, um dedo mais larga na frente (a quina clara que separa as duas filas, vista de pé) e
    // as sombras de contato: as tábuas pousam, não flutuam na areia
    B.stone(2 * DG.x + 0.02, 0.035, DG.z1 - DG.z0 + 0.025, M.dressed, panXOf(sd), BA.panY + DG.h - 0.0175, BA.z + (DG.z0 + DG.z1) / 2 + 0.0125);
    kit.contact(panXOf(sd), BA.z + (DG.z0 + DG.z1) / 2, 2 * DG.x + 0.2, DG.z1 - DG.z0 + 0.14, BA.panY - 0.005);
    kit.contact(panXOf(sd), BA.z + FI.z[0], 2 * DG.x - 0.1, 0.2, BA.panY - 0.005);
    kit.contact(panXOf(sd), BA.z + FI.z[1], 2 * DG.x - 0.1, 0.18, BA.panY + DG.h);
  }
  // O CRIME: uma pedra lavrada na bacia da esquerda, atrás da estante, com o rótulo no alto (o peso dele está na lisa)
  const PDR = SALA.pedra;
  const BC = new Batch();
  let crimeBox!: Box;
  let crimeIns!: Inscription;
  {
    const px = panXOf(PDR.lado) + PDR.x;
    const pz = BA.z + PDR.z;
    // (cenógrafo, §167.1) um PESO de pedra, não um bloco: o corpo, a capa lavrada 1,5 cm mais larga em cima (a quina que pega a luz do lampião) e,
    // no alto, a argola de ferro de levantar, de perfil para quem olha da frente (de frente, um aro leria como sinal); tudo dentro da caixa de
    // antes, menos a argola, que ganha a dela
    const top = BA.panY + PDR.h;
    const b = VOLTA ? BC : B; // (na volta, a pedra tem nome e risca-se: fica à parte)
    b.stone(PDR.w, PDR.h - 0.05, PDR.d, M.dressed, px, BA.panY + (PDR.h - 0.05) / 2, pz);
    b.stone(PDR.w + 0.03, 0.05, PDR.d + 0.03, M.dressed, px, top - 0.025, pz);
    b.add(placed(new THREE.BoxGeometry(0.05, 0.03, 0.12), M.ironDark, px, top + 0.015, pz)); // (o grampo)
    b.add(placed(new THREE.TorusGeometry(0.075, 0.016, 4, 10).rotateY(Math.PI / 2), M.ironDark, px, top + 0.09, pz)); // (a argola)
    boxes.push((crimeBox = { min: V(px - PDR.w / 2, BA.panY - 0.02, pz - PDR.d / 2), max: V(px + PDR.w / 2, top, pz + PDR.d / 2) }));
    boxes.push({ min: V(px - 0.03, top, pz - 0.095), max: V(px + 0.03, top + 0.18, pz + 0.095) });
    crimeIns = kit.inscribe({ words: ['crime'], x: px, y: BA.panY + PDR.h - 0.16, z: pz + PDR.d / 2 + 0.01, nx: 0, nz: 1, size: PDR.size, age: 0.2, seed: 957, frame: true });
  }
  const woodMs = { P: lambert(woodTexture('P', TM.P.w, TM.P.h), 0xffffff), G: lambert(woodTexture('G', TM.G.w, TM.G.h), 0xffffff) };
  const ashM = new THREE.MeshLambertMaterial({ vertexColors: true });
  // (a fuligem que a chama deixa em volta da cinza: um borrão escuro e ralo, no chão da bacia ou no degrau)
  const ashSootM = new THREE.MeshBasicMaterial({
    map: canvasTex(16, 8, (g) => {
      const gr = g.createRadialGradient(8, 4, 0.5, 8, 4, 8);
      gr.addColorStop(0, 'rgba(10,9,8,0.6)');
      gr.addColorStop(1, 'rgba(10,9,8,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 16, 8);
    }),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -3,
  });
  const frases: Frase[] = SALA.frases.map((f, i) => {
    const tam = f.tam as 'P' | 'G';
    const S = TM[tam];
    const lado = f.lado as -1 | 1;
    const x = panXOf(lado) + FI.x[f.col];
    const z = BA.z + FI.z[f.fila];
    const y0 = BA.panY + (f.fila ? FI.degrau.h : 0);
    const mat = woodMs[tam].clone();
    const mesh = new THREE.Mesh(woodGeo(S.w, S.h, S.e, Math.round(S.h * 48), ((i * 37) % 9) / 100), mat);
    mesh.position.set(x, y0 + S.h / 2, z);
    mesh.castShadow = true;
    mesh.userData.noCollide = true; // (dentro da bacia: o jogador não chega; o dado bate na caixa `box`)
    kit.group.add(mesh);
    const ins = kit.inscribe({ words: f.w, x, y: y0 + S.h / 2, z: z + S.e / 2 + 0.006, nx: 0, nz: 1, size: FI.size, age: 0.2, seed: 961 + i * 3 });
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.visible = false;
    kit.group.add(flame);
    const light = kit.light(x, y0 + S.h + 0.3, z + 0.3, 0xff8a2a, 0);
    light.range = 3.5;
    const ash = new THREE.Mesh(ashGeo(S.w, S.h, S.e, 4111 + i * 97), ashM);
    ash.position.set(x, y0 + 0.002, z);
    ash.visible = false;
    ash.userData.noCollide = true;
    ash.userData.noShadow = true;
    {
      const soot = new THREE.Mesh(new THREE.PlaneGeometry(S.w * 1.25, Math.min(0.34, S.e + 0.26)), ashSootM);
      soot.rotation.x = -Math.PI / 2;
      soot.position.y = 0.002;
      soot.renderOrder = 3;
      soot.userData.noCollide = true;
      ash.add(soot); // (anda e some junto com a cinza)
    }
    kit.group.add(ash);
    const box: Box = { min: V(x - S.w / 2, y0, z - S.e / 2), max: V(x + S.w / 2, y0 + S.h, z + S.e / 2) };
    return { i, lado, tam, x, y0, z, w: S.w, h: S.h, e: S.e, mesh, mat, ins, flame, light, ash, state: 'pe' as FState, t: 0, box };
  });
  const standUp = (f: Frase) => {
    f.state = 'pe';
    f.t = 0;
    f.mesh.visible = true;
    f.mesh.scale.y = 1;
    f.mesh.position.y = f.y0 + f.h / 2;
    f.mat.color.setHex(0xffffff);
    f.ash.visible = false;
    f.flame.visible = false;
    f.light.intensity = 0;
    for (const p of f.ins.panels) p.mesh.visible = true;
    f.ins.hidden = false;
    f.box.min.y = f.y0;
    f.box.max.y = f.y0 + f.h;
  };
  const turnToAsh = (f: Frase) => {
    f.state = 'cinza';
    f.mesh.visible = false;
    f.flame.visible = false;
    f.light.intensity = 0;
    f.ash.visible = true;
    for (const p of f.ins.panels) p.mesh.visible = false;
    f.ins.hidden = true; // (a frase queimada não existe mais: não se lê)
    f.box.min.y = f.box.max.y = -50;
  };
  // o que pesa em cada prato (o dado, a balança soma): o CRIME (o peso da lisa) e as tábuas de pé
  const CRIME_P = pesoDe(SALA.lisa.w.slice(2, -1));
  const panLoad = (): [number, number] => {
    const l: [number, number] = [PDR.lado < 0 ? CRIME_P : 0, PDR.lado > 0 ? CRIME_P : 0];
    for (const f of frases) if (f.state === 'pe') l[f.lado < 0 ? 0 : 1] += TM[f.tam].peso;
    return l;
  };
  // o que cada frase diz, com as tábuas de agora: «ACENDER n GRANDE/PEQUENO» = exatamente n tábuas daquele tamanho queimadas; «CRIME IGUAL ...» =
  // o peso do CRIME. A lei conta só as tábuas DE PÉ
  const queimadas = (tam: 'P' | 'G') => frases.filter((f) => f.state !== 'pe' && f.tam === tam).length;
  const diz = (f: Frase) => {
    const w = SALA.frases[f.i].w;
    if (w[0] === 'acender') return queimadas(w[2] === 'grande' ? 'G' : 'P') === NUM[w[1]];
    return pesoDe(w.slice(2, -1)) === CRIME_P;
  };
  const verdadeiras = () => frases.filter((f) => f.state === 'pe' && diz(f));
  // A ZONA DO FOGO: o dado de Fogo queima a tábua em que encosta (a caixa dela, com folga), conferida a cada passo da física, em `clampDie`
  const QZ = SALA.queima;
  const inZone = (f: Frase, x: number, y: number, z: number, R: number) => {
    const m = QZ.folga + R * 0.5;
    return x > f.x - f.w / 2 - m && x < f.x + f.w / 2 + m && y > f.y0 - m && y < f.y0 + f.h + m && z > f.z - f.e / 2 - m && z < f.z + f.e / 2 + m;
  };
  const frasC = (f: Frase) => V(f.x, f.y0 + f.h / 2, f.z);

  // ══ AS ESTANTES (a história): a da direita, do canto da entrada ao fundo, e a do fundo, à direita da balança. As tábuas ficam em pé, de frente
  // para a sala, todas da mesma pedra; as de baixo de tudo e as de cima não se leem (gastas, longe). A ALA ESCURA, no canto do fundo à esquerda ══
  const ES = SALA.estante;
  // (a arte, §136.1) as tábuas: a massa delas EM PÉ, de lado, apertadas como livros (é o que diz «arquivo» de longe), pilhas deitadas, uma ou
  // outra de frente encostada no maço de trás, uma tombada numa folga; a pedra verde-cinza do capítulo, com textura em metros (as caixas lisas
  // de antes viravam degradês laranja e vermelhos na paleta, perto da chama). As da história, a do ensino e a mais velha ficam lisas (`smooth`)
  const spineM = lambert(tabletTexture('spine'), 0xffffff);
  const layerM = lambert(tabletTexture('layer'), 0xffffff);
  const faceM = lambert(tabletTexture('face'), 0xffffff);
  const tabM = lambert(tabletTexture('smooth'), 0x8e968f);
  type ShelfMats = { post: THREE.Material; spine: THREE.Material; layer: THREE.Material; face: THREE.Material };
  const shelfMats: ShelfMats = { post: M.dressed, spine: spineM, layer: layerM, face: faceM };
  // (a ala escura: as mesmas peças em materiais só dela, que a sala escurece e, com a lamparina acesa, clareia)
  const ALA_DARK = 0.22;
  const alaMats: ShelfMats = { post: M.dressed.clone(), spine: spineM.clone(), layer: layerM.clone(), face: faceM.clone() };
  for (const m of Object.values(alaMats)) (m as THREE.MeshLambertMaterial).color.setScalar(ALA_DARK);
  const shelfLevels = [0.3, 0.85, ES.tabua, 1.95, 2.5, 3.05, 3.6];
  const SHELF_TOP = 3.92; // (nada na estante passa disto: as vigas do teto descem até 3,95)
  let seedS = 31;
  const rnd = () => ((seedS = (seedS * 16807) % 2147483647) / 2147483647);
  // uma estante ao longo de uma parede: de `a` a `b` (no eixo da parede), com a frente em `f` e o fundo em `f + dir * d`; `axis` 'z' = a parede
  // é x = const (a da direita); 'x' = a parede é z = const (a do fundo). `skip` = trechos sem tábua (as que a sala põe à parte, a vaga vazia)
  const estante = (axis: 'x' | 'z', a: number, b: number, f: number, dir: number, skip: [number, number, number][] = [], mats: ShelfMats = shelfMats) => {
    const d = ES.d;
    const C = (u: number, w: number, y: number, h: number, depth: number, off: number, mat: THREE.Material) =>
      axis === 'z' ? B.stone(depth, h, w, mat, f + dir * off, y, u) : B.stone(w, h, depth, mat, u, y, f + dir * off);
    // (uma peça girada: `tilt` deita o topo para o fundo da estante; `roll` tomba a peça de lado, ao longo dela)
    const R = (u: number, w: number, y: number, h: number, depth: number, off: number, mat: THREE.Material, tilt: number, roll: number) => {
      const m = axis === 'z' ? stoneBox(depth, h, w, mat, f + dir * off, y, u) : stoneBox(w, h, depth, mat, u, y, f + dir * off);
      if (axis === 'z') m.rotation.set(roll, 0, -tilt * dir);
      else m.rotation.set(tilt * dir, 0, roll);
      B.add(m);
    };
    const n = Math.max(1, Math.round((b - a) / 1.6));
    for (let k = 0; k <= n; k++) C(a + ((b - a) * k) / n, 0.1, RH / 2, RH, d, d / 2, mats.post); // os montantes, até o teto
    for (const y of shelfLevels) C((a + b) / 2, b - a, y - 0.025, 0.05, d, d / 2, mats.post); // as prateleiras
    // (e a cornija no alto, de montante a montante: a estante é uma peça só da parede, não um móvel)
    C((a + b) / 2, b - a + 0.1, RH - 0.09, 0.18, d + 0.06, d / 2 - 0.03, mats.post);
    // OS ESCANINHOS: entre os montantes, divisórias de pedra a cada ~55 cm em cada prateleira (a grade de nichos é o que separa um ARQUIVO de
    // uma biblioteca: as tábuas guardadas uma a uma, não livros em fila). Em cada nicho, uma coisa: a pilha deitada, o maço em pé (de um lado,
    // com folga do outro), uma de frente encostada no fundo, uma tombada, ou nada
    const posts = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
    const inSlot = (u0: number, u1: number, y: number) => skip.some(([s0, s1, sy]) => Math.abs(sy - y) < 0.01 && u0 < s1 && u1 > s0);
    shelfLevels.forEach((y, li) => {
      const ceilY = li + 1 < shelfLevels.length ? shelfLevels[li + 1] - 0.05 : RH - 0.18;
      const hc = ceilY - y;
      const top = Math.min(hc - 0.05, SHELF_TOP - y);
      for (let k = 0; k < n; k++) {
        const p0 = posts[k] + 0.05;
        const p1 = posts[k + 1] - 0.05;
        const m = Math.max(1, Math.round((p1 - p0) / 0.55));
        const cw = (p1 - p0) / m;
        for (let c = 0; c < m; c++) {
          const c0 = p0 + c * cw;
          const c1 = c0 + cw;
          if (c > 0 && !inSlot(c0 - 0.03, c0 + 0.03, y)) C(c0, 0.04, y + hc / 2, hc, d - 0.03, d / 2 + 0.015, mats.post); // a divisória
          if (inSlot(c0, c1, y)) continue;
          const i0 = c0 + (c > 0 ? 0.03 : 0.01);
          const i1 = c1 - 0.02;
          const iw = i1 - i0;
          const r = rnd();
          if (r < 0.4) {
            // a pilha deitada
            const h = Math.min(top, (2 + Math.floor(rnd() * 5)) * 0.055);
            const dep = 0.3 + rnd() * 0.14;
            const w = iw - 0.02 - rnd() * 0.08;
            C(i0 + w / 2 + 0.01, w, y + h / 2, h, dep, dep / 2 + 0.06 + rnd() * 0.05, mats.layer);
          } else if (r < 0.72) {
            // o maço em pé, encostado num lado do nicho
            const h = Math.min(top, 0.3 + rnd() * 0.14);
            const w = iw * (0.5 + rnd() * 0.5);
            const left = rnd() < 0.5;
            C(left ? i0 + w / 2 : i1 - w / 2, w, y + h / 2, h, d - 0.12, (d - 0.12) / 2 + 0.06, mats.spine);
            // na folga, às vezes a que tombou de lado
            if (iw - w > 0.18 && rnd() < 0.5) {
              const hh = Math.min(top - 0.02, 0.3);
              const ph = (left ? -1 : 1) * (0.5 + rnd() * 0.2);
              R(left ? i0 + w + 0.1 : i1 - w - 0.1, 0.05, y + (hh / 2) * Math.cos(ph) + 0.03, hh, 0.28, 0.2, mats.spine, 0, ph);
            }
          } else if (r < 0.86) {
            // uma de frente, encostada no fundo (o topo deitado para trás)
            const h = Math.min(top - 0.02, 0.3 + rnd() * 0.1);
            const th = 0.1 + rnd() * 0.08;
            R((i0 + i1) / 2, iw * 0.82, y + (h / 2) * Math.cos(th), h, 0.05, 0.12 + (h / 2) * Math.sin(th), mats.face, th, 0);
          }
          // (o resto fica vazio: o nicho escuro também conta, o arquivo não está cheio por igual)
        }
      }
    });
    const [x0, x1, z0, z1] = axis === 'z' ? [Math.min(f, f + dir * d), Math.max(f, f + dir * d), a, b] : [a, b, Math.min(f, f + dir * d), Math.max(f, f + dir * d)];
    // (os montantes das pontas saem 5 cm além de `a` e `b`)
    const [ex0, ex1, ez0, ez1] = axis === 'z' ? [x0, x1, z0 - 0.05, z1 + 0.05] : [x0 - 0.05, x1 + 0.05, z0, z1];
    boxes.push({ min: V(ex0, 0, ez0), max: V(ex1, RH, ez1) });
    rects.push([ex0, ez0, ex1, ez1]);
  };
  // a da direita: as tábuas legíveis e a do ensino ficam à parte, na prateleira dos olhos, perto da entrada; uma folga no meio para a tocha
  const TB = SALA.tabuas;
  const ownSlots: [number, number, number][] = [...TB.zs, SALA.ensino.z].map((z) => [z - TB.w / 2 - 0.05, z + TB.w / 2 + 0.05, ES.tabua] as [number, number, number]);
  estante('z', ES.z0, -8.6, ES.x, 1);
  estante('z', -7.4, ES.z1, ES.x, 1, ownSlots);
  // a do fundo, à direita da balança (a da esquerda é a da ala escura)
  estante('x', ES.fundo, RX, Z0 + ES.d, -1);
  // AS TÁBUAS LEGÍVEIS: a linha 1 de cada uma, «VOCÊ ACENDER CASA CONFIRMADO», e embaixo «PENA IGUAL CRIME CONFIRMADO» (avistada; PENA chega na
  // s11). Todas iguais: o que importa é que são iguais (textos.md §3)
  const tabFace = ES.x + 0.08; // (a frente das tábuas da prateleira dos olhos: um pouco para dentro da estante)
  const tabY = ES.tabua + TB.h / 2;
  const storyTabs: Inscription[] = [];
  for (const [k, z] of TB.zs.entries()) {
    B.stone(0.05, TB.h, TB.w, tabM, tabFace + 0.025, tabY, z);
    storyTabs.push(kit.inscribe({ words: ['voce', 'acender', 'casa', 'conf'], x: tabFace - 0.002, y: tabY + 0.09, z, nx: -1, nz: 0, size: TB.size, age: 0.3, seed: 931 + k * 5 }));
    kit.inscribe({ words: ['pena', 'igual', 'crime', 'conf'], x: tabFace - 0.002, y: tabY - 0.06, z, nx: -1, nz: 0, size: TB.size * 0.85, age: 0.4, seed: 933 + k * 5 });
  }
  // A TÁBUA DO ENSINO: a mesma frase, mas gasta, lisa. Alguém já esfregou giz na metade dela: VOCÊ ACENDER aparecem, o resto está liso. Esfregar
  // o resto mostra a frase inteira (a demonstração do giz que LÊ, antes da lisa do puzzle)
  const EN = SALA.ensino;
  // (a arte, §136.1) puxada 3,5 cm para fora das vizinhas (a silhueta que quebra a fileira) e de pedra mais clara e limpa: alguém a pegou há
  // pouco; as outras têm pó
  const enFace = tabFace - 0.035;
  const ensinoSlab = new THREE.Mesh(new THREE.BoxGeometry(0.05, TB.h, TB.w), smoothMat(TB.w, TB.h, 0xb4bab0));
  ensinoSlab.position.set(enFace + 0.025, tabY, EN.z);
  kit.add(ensinoSlab);
  const ensino = kit.inscribe({ words: ['voce', 'acender', 'casa', 'conf'], x: enFace - 0.002, y: tabY + 0.04, z: EN.z, nx: -1, nz: 0, size: TB.size * 1.1, age: 0.05, seed: 941 });
  ensino.panels.forEach((_, k) => ensino.setReveal(k, k < EN.pre ? 1 : 0));
  frottage(ensino);
  ensino.hidden = true;
  {
    // o giz dela (de quem esfregou antes): por cima das duas palavras de antes
    const b = new THREE.Box3();
    for (let k = 0; k < EN.pre; k++) b.expandByObject(ensino.panels[k].mesh);
    const w = b.max.z - b.min.z + 0.05;
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(w, TB.size * 2.1), new THREE.MeshBasicMaterial({ map: smearTexture(), transparent: true, alphaTest: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    sm.position.set(enFace - 0.004, tabY + 0.04, (b.min.z + b.max.z) / 2);
    sm.rotation.y = -Math.PI / 2;
    sm.renderOrder = 2;
    kit.group.add(sm);
    // e o toco gasto que ficou no chão, embaixo (um pedacinho de giz), com o pó que caiu enquanto esfregavam
    const chalkM = lambert(null, 0xdfe6ee);
    B.add(placed(new THREE.BoxGeometry(0.05, 0.025, 0.025), chalkM, ES.x - 0.4, 0.013, EN.z + 0.2));
    const bit = placed(new THREE.BoxGeometry(0.022, 0.018, 0.02), chalkM, ES.x - 0.22, 0.009, EN.z - 0.17);
    bit.rotation.y = 0.7;
    B.add(bit);
    kit.decal(0.75, 0.55, 'arq-giz-po', chalkDustTexture, ES.x - 0.3, 0.012, EN.z, -Math.PI / 2, 0, 0.3).userData.merge = true;
    // O BANQUINHO de quem leu (madeira velha do capítulo, um pouco torto, virado para a tábua): diz «aqui alguém parou e leu», de longe, e não
    // fica no caminho de quem esfrega (de pé a 1,2 m da tábua sobra o lugar ao lado dele)
    const woodM = lambert(null, 0x4a3a26);
    const st = new THREE.Group();
    const leg = new THREE.BoxGeometry(0.05, 0.42, 0.05);
    for (const [lx, lz] of [[-0.15, -0.13], [0.15, -0.13], [-0.15, 0.13], [0.15, 0.13]]) {
      const l = new THREE.Mesh(leg, woodM);
      l.position.set(lx, 0.21, lz);
      st.add(l);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.36), woodM);
    seat.position.y = 0.445;
    st.add(seat);
    st.position.set(ES.x - 0.75, 0, EN.z + 0.72);
    st.rotation.y = 0.32;
    B.addGroup(st);
    kit.solid(new THREE.Box3(V(ES.x - 1.0, 0, EN.z + 0.47), V(ES.x - 0.5, 0.47, EN.z + 0.97)));
    kit.contact(ES.x - 0.75, EN.z + 0.72, 0.6, 0.55);
  }
  // A ALA ESCURA (o segredo da p23): o canto do fundo à esquerda, fechado por uma estante que sai da parede do fundo; na ponta dela, de frente
  // para a sala, o SOQUETE FRIO (a gramática do cap. 1: soquete frio = acendível, a Casa não anuncia). Aceso, a lamparina da ala acende e mostra
  // a única vaga vazia entre as tábuas, com a folha (só se a página existir)
  const P23 = SALA.p23;
  const [ax0, ax1, az0, az1] = P23.ala;
  const vaga: [number, number, number] = [ax0 + 1.2, ax0 + 1.7, ES.tabua];
  estante('x', ax0, ax1, Z0 + ES.d, -1, [vaga], alaMats);
  estante('z', az0 + ES.d, az1, ax1 - ES.d, 1, [], alaMats);
  // A ESCURIDÃO DA ALA (a arte, §136.1): a luz ambiente da sala chega a todo canto, e a ala ficava à vista. As peças dela são escuras
  // (`alaMats`), e um preto em degradê cobre o chão, a parede, o teto e a boca da ala (o véu, mais fechado embaixo e no fundo); acesa a
  // lamparina, tudo isso clareia. O soquete fica FORA, na ponta da estante, à luz da sala (a gramática: o soquete frio se vê)
  const shades: THREE.MeshBasicMaterial[] = [];
  {
    const shadeM = (o: number) => {
      const m = new THREE.MeshBasicMaterial({ map: shadeTexture(), color: 0x000000, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      m.userData.o = o;
      shades.push(m);
      return m;
    };
    const ax1i = ax1 - ES.d; // (a face de fora da estante que fecha a ala)
    // o chão: o degradê sobe do fundo (z0) para a boca, e passa um pouco dela
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(ax1i - ax0, az1 + 0.9 - Z0), shadeM(0.82));
    fl.rotation.x = -Math.PI / 2;
    fl.position.set((ax0 + ax1i) / 2, 0.014, (Z0 + az1 + 0.9) / 2);
    kit.group.add(fl);
    // a parede da esquerda dentro da ala (x = -RX), o teto e a face de dentro da estante que fecha a ala
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(RH, az1 + 0.6 - Z0), shadeM(0.85));
    wl.rotation.set(0, Math.PI / 2, -Math.PI / 2); // (o degradê corre em z: fechado no fundo)
    wl.position.set(-RX + 0.012, RH / 2, (Z0 + az1 + 0.6) / 2);
    kit.group.add(wl);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(ax1i - ax0, az1 + 0.9 - Z0), shadeM(0.8));
    ce.rotation.set(Math.PI / 2, 0, Math.PI); // (virado para baixo, fechado no fundo)
    ce.position.set((ax0 + ax1i) / 2, RH - 0.012, (Z0 + az1 + 0.9) / 2);
    kit.group.add(ce);
    // o véu na boca (vertical, de parede a estante): escurece o que se vê lá dentro, de fora; mais fechado embaixo, onde ficam a vaga e as
    // tábuas, e ralo em cima (o ar)
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(ax1i - ax0 - 0.02, RH), shadeM(0.55));
    veil.rotation.z = Math.PI;
    veil.position.set((ax0 + ax1i) / 2, RH / 2, az1 + 0.02);
    veil.userData.noCollide = true; // (o escuro: não é sólido)
    kit.group.add(veil);
    for (const m of [fl, wl, ce]) m.userData.noCollide = true;
  }
  const sockY = P23.y;
  B.stone(0.3, sockY, 0.3, M.dressed, P23.x, sockY / 2, P23.z);
  boxes.push({ min: V(P23.x - 0.15, 0, P23.z - 0.15), max: V(P23.x + 0.15, sockY + 0.08, P23.z + 0.15) }); // (com o copo do soquete)
  rects.push([P23.x - 0.15, P23.z - 0.15, P23.x + 0.15, P23.z + 0.15]);
  const sockCup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.08, 10), M.ironDark);
  sockCup.position.set(P23.x, sockY + 0.04, P23.z);
  kit.add(sockCup);
  const sockFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  sockFlame.center.set(0.5, 0);
  sockFlame.scale.set(0.22, 0.22 * (FLAME_H / FLAME_W), 1);
  sockFlame.position.set(P23.x, sockY + 0.08, P23.z);
  sockFlame.visible = false;
  kit.group.add(sockFlame);
  const alaLight = kit.light((ax0 + ax1) / 2, 2.6, (az0 + az1) / 2 + 0.6, 0xffb060, 0);
  alaLight.range = 4.5;
  let alaLit = false;
  const vagaZ = Z0 + ES.d - 0.12;
  const vagaX = (vaga[0] + vaga[1]) / 2;
  const vagaMat = kit.decal(0.46, 0.42, 'vaga', () => canvasTex(8, 8, (g) => ((g.fillStyle = '#9a958a'), g.fillRect(0, 0, 8, 8))), vagaX, ES.tabua + 0.22, Z0 + 0.004, 0, 0).material as THREE.MeshLambertMaterial; // (a marca clara no fundo, onde a tábua ficava)
  const P23P = HER_PAGES.find((pg) => pg.id === 'p23');
  let leaf: THREE.Mesh | null = null;
  let taken = (diaryStore.get().pages ?? []).includes('p23');
  if (P23P && P23P.body.length > 0) {
    leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.006), lambert(null, 0xc9c2ae));
    leaf.position.set(vagaX, ES.tabua + 0.14, vagaZ + 0.05);
    leaf.rotation.set(-0.2, 0.05, 0.04);
    leaf.userData.noCollide = true; // (uma folha de papel encostada na prateleira, que tem caixa)
    kit.group.add(leaf);
    leaf.visible = false;
    interactables.push({
      pos: leaf.position.clone(),
      r: 1.7,
      label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
      enabled: () => !taken && alaLit,
      use: () => {
        taken = true;
        leaf!.visible = false;
        diary.addPage('p23');
        ctx.sfx('gem');
      },
    });
  }

  // ══ A TÁBUA MAIS VELHA (o achado de CRIME): no fundo, num pedestal baixo, de frente para quem entra, rachada. Em cima, o relevo: um vulto
  // falando, o traço da fala saindo da boca com a marca BOATO em cima dela (o desenho do mural DIZER/MENTIR dos Banhos Secos) e outros vultos
  // em volta apontando para ele. Embaixo, talhado: «CRIME IGUAL MENTIR CONFIRMADO» ══
  const CR = SALA.crime;
  B.stone(CR.w + 0.3, CR.ped, 0.6, M.dressed, CR.x, CR.ped / 2, CR.z);
  kit.solid(new THREE.Box3(V(CR.x - CR.w / 2 - 0.15, 0, CR.z - 0.3), V(CR.x + CR.w / 2 + 0.15, CR.ped + CR.h, CR.z + 0.3)));
  kit.contact(CR.x, CR.z, CR.w + 0.8, 1.0);
  {
    // (a arte, §136.1) A TÁBUA: uma peça só, mais grossa que as da estante, com a QUINA DE CIMA À DIREITA PARTIDA (fora do desenho) e o caco
    // caído no pedestal. O relevo é o da série dos achados (`achadoTexture('crime')`, achados.ts: o mesmo vulto do PENA e do JULGAR, com a
    // rachadura do próprio desenho), em cal fosca, um pouco abaixo da luz (`tone`): longe da chama, ele não pode ler como escrita acesa
    const hw = CR.w / 2;
    const sh = new THREE.Shape();
    sh.moveTo(-hw, 0);
    sh.lineTo(hw, 0);
    sh.lineTo(hw, CR.h - 0.43);
    sh.lineTo(hw - 0.055, CR.h - 0.29);
    sh.lineTo(hw - 0.025, CR.h - 0.2);
    sh.lineTo(hw - 0.105, CR.h - 0.09);
    sh.lineTo(hw - 0.135, CR.h);
    sh.lineTo(-hw + 0.04, CR.h);
    sh.lineTo(-hw, CR.h - 0.035);
    sh.closePath();
    const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false });
    tg.translate(0, 0, -0.08);
    const tab = new THREE.Mesh(tg, tabM);
    tab.position.set(CR.x, CR.ped, CR.z);
    B.add(tab);
    // o caco, deitado na beirada do pedestal, embaixo da quina
    const caco = placed(new THREE.DodecahedronGeometry(0.075, 0).scale(1.3, 0.45, 1), tabM, CR.x + hw - 0.12, CR.ped + 0.03, CR.z + 0.19);
    caco.rotation.set(0.1, 0.7, 0.05);
    B.add(caco);
    const RW = 1.04; // (a largura do desenho: deixa a quina partida de fora)
    const rel = new THREE.Mesh(
      new THREE.PlaneGeometry(RW, (RW * 100) / 160),
      new THREE.MeshLambertMaterial({ map: achadoTexture('crime'), color: new THREE.Color(0.66, 0.68, 0.66), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
    );
    rel.position.set(CR.x - 0.05, CR.ped + CR.h - 0.4, CR.z + 0.082);
    kit.group.add(rel);
    // (a rachadura do desenho continua na pedra, do alto da tábua até ele)
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), new THREE.MeshBasicMaterial({ map: crackTexture(), transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    crack.position.set(CR.x - 0.05 - RW / 2 + (118.5 / 160) * RW, CR.ped + CR.h - 0.04, CR.z + 0.084);
    kit.group.add(crack);
  }
  kit.inscribe({ words: ['crime', 'igual', 'mentir', 'conf'], x: CR.x, y: CR.y, z: CR.z + 0.085, nx: 0, nz: 1, size: CR.size, age: 0.45, seed: 951 });

  // ══ A LUZ (tochas nas paredes, longe das escritas; nenhuma na ala escura) ══
  const PIL = RX - ES.d - 0.12; // (a face do pilar entre as duas estantes da direita, onde fica a tocha)
  B.stone(0.12, RH, 1.1, M.dressed, PIL + 0.06, RH / 2, -8.0);
  boxes.push({ min: V(PIL, 0, -8.55), max: V(RX, RH, -7.45) });
  rects.push([PIL, -8.55, RX, -7.45]);
  // (a arte, §136.1) a tocha da parede da entrada, à direita, saiu: a 3 m da tábua do ensino ela a deixava laranja e chapada (o giz branco sumia
  // no laranja). No lugar, o LAMPIÃO do canto de leitura, logo abaixo. A do fundo foi 0,8 m para a direita (mais longe da ala escura; a 2,7 m da
  // frase da tábua mais velha)
  for (const [x, z, nx, nz] of [[-RX, -2.6, 1, 0], [-RX, -6.4, 1, 0], [PIL, -8.0, -1, 0], [-4.2, Z1, 0, -1], [1.4, Z0, 0, 1]] as const) {
    kit.torch(x + nx * 0.05, 2.0, z + nz * 0.05, nx, nz, x * 3 + z, 0xff9a3c, 30);
    kit.soot(x, 2.5, z, nx, nz, 0.6, 1.4);
  }
  // O LAMPIÃO DO CANTO DE LEITURA (a arte, §136.1): pendurado do teto por uma corrente, 1,9 m acima e ao lado da tábua do ensino (acima da
  // escrita, a mais de 1,6 m dela), luz amarela e pálida, de óleo, mais fraca que a das tochas: uma ilha de luz quieta em volta do banquinho, que
  // se vê de canto ao entrar e puxa o olho para a tábua clara puxada para fora. Balança um nada
  // (o mesmo lampião serve às bacias, §167.1: `hangLamp` pendura um do teto, com a corrente do tamanho pedido; `drop` = do teto à chama)
  type Lamp = { top: THREE.Vector3; pivot: THREE.Group; flame: THREE.Sprite; light: Emitter; drop: number; base: number; phase: number; sway: number };
  const lamps: Lamp[] = [];
  const cageM = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const glassM = new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending });
  const hangLamp = (top: THREE.Vector3, chain: number, color: number, intensity: number, range: number, phase: number, sway = 1) => {
    const pivot = new THREE.Group();
    pivot.position.copy(top);
    kit.group.add(pivot);
    const c = chain;
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => parts.push(lean(g.translate(x, y, z)));
    put(chainGeometry([V(0, 0, 0), V(0, -c, 0)], 0.08, 0.012), 0, 0, 0);
    put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), 0, -c - 0.03, 0);
    put(new THREE.ConeGeometry(0.12, 0.08, 4).rotateY(Math.PI / 4), 0, -c - 0.09, 0); // o chapéu
    put(new THREE.BoxGeometry(0.18, 0.02, 0.18), 0, -c - 0.14, 0);
    for (const [cx, cz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) put(new THREE.BoxGeometry(0.018, 0.18, 0.018), cx, -c - 0.24, cz);
    put(new THREE.BoxGeometry(0.18, 0.025, 0.18), 0, -c - 0.34, 0); // a base
    const cage = new THREE.Mesh(mergeGeometries(parts)!, cageM);
    cage.userData.noShadow = true;
    cage.userData.noCollide = true; // (a 3 m do chão, pendurado: ninguém alcança; o dado bate no teto de sempre antes)
    pivot.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.15), glassM);
    glass.position.y = -c - 0.24;
    glass.userData.noShadow = glass.userData.noCollide = true;
    pivot.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.1, 0.09, 1);
    flame.position.set(0, -c - 0.27, 0);
    pivot.add(flame);
    pivot.add(kit.flameGlow(0, -c - 0.25, 0, 0.7, 0xffc880));
    const drop = c + 0.43;
    const light = kit.light(top.x, top.y - drop, top.z, color, intensity);
    light.range = range;
    kit.decal(0.5, 0.5, 'arq-fuligem-lamp', () => canvasTex(16, 16, (g) => {
      const gr = g.createRadialGradient(8, 8, 1, 8, 8, 8);
      gr.addColorStop(0, 'rgba(8,8,8,0.55)');
      gr.addColorStop(1, 'rgba(8,8,8,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 16, 16);
    }), top.x, RH - 0.006, top.z, Math.PI / 2, 0).userData.merge = true; // (a fuligem no teto, em cima dele)
    lamps.push({ top, pivot, flame, light, drop, base: intensity, phase, sway });
  };
  hangLamp(V(ES.x - 1.1, RH - 0.04, EN.z + 0.15), 0.95, 0xffe8cc, 11, 5.5, 0);
  // OS LAMPIÕES DAS BACIAS (cenógrafo, §167.1): as tochas ficam nas paredes, longe, e a luz delas chegava às tábuas de lado, laranja e fraca (no
  // celular, as frases no limite). Um lampião do mesmo arquivo pendurado sobre a borda da frente de cada bacia, um palmo para o lado de quem lê:
  // a luz de óleo, pálida e quase branca, cai de cima e da frente nas duas filas (a madeira cinza-parda fica cinza, não vira brasa), e o pé dela
  // marca o lugar de pesar. A chama a mais de 1,6 m de qualquer frase e acima delas; fora das linhas de vista da lei, da lisa e do rótulo do CRIME;
  // e acima de qualquer arremesso (a ~3 m; o mais alto passa a ~2,7)
  for (const sd of [-1, 1]) hangLamp(V(panXOf(sd), RH - 0.04, BA.z + BA.panR - 0.55), 1.2, 0xeceeec, 7, 4.2, 1.7 + sd, 0.5);

  // ══ A VERGA (a arte, §136.1): vigas de pedra lavrada de uma parede à outra, sobre mísulas na da esquerda e assentadas na cornija das estantes
  // na da direita; o fundo delas a 3,95 m, acima de tudo o que o dado alcança num arremesso (o mais alto passa a ~3 m: o verificador), e longe da
  // balança (z -8,5). A do fundo assenta na estante da ala. Uma rachou, e levou o estribo ══
  const BEAM_Y = 3.95;
  const RIGHT_END = ES.x - 0.06; // (a frente da cornija da estante da direita)
  for (const [zb, xa] of [[0.3, -RX], [-4.4, -RX], [-12.0, -RX], [-14.6, ax1]] as const) {
    boxes.push(stoneBeam(kit, B, M, [xa, zb], [RIGHT_END, zb], BEAM_Y, { h: RH - BEAM_Y, w: 0.42, cracks: zb === -12.0 ? [0.74] : [] }));
    if (xa !== -RX) continue;
    corbel(B, M, -RX, BEAM_Y, zb, 1, 0, 0.52);
    for (const [d, y0, y1, ww] of [[0.5, -0.2, 0, 0.52], [0.32, -0.38, -0.2, 0.36], [0.16, -0.54, -0.38, 0.2]] as const)
      boxes.push({ min: V(-RX, BEAM_Y + y0, zb - ww / 2), max: V(-RX + d, BEAM_Y + y1, zb + ww / 2) });
  }

  // ══ A ESCADA DE MÃO (a arte, §136.1): madeira velha, encostada na estante da direita entre as tábuas legíveis e o pilar; é como se chega às
  // de cima (tábuas até o teto). Não se sobe: é cenário, com caixa ══
  {
    const woodM = lambert(null, 0x4a3a26);
    const L = Math.hypot(0.68, 3.86);
    const lean0 = Math.atan2(0.68, 3.86);
    const lad = new THREE.Group();
    for (const sz of [-0.24, 0.24]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, L, 0.06), woodM);
      r.position.set(0, L / 2, sz);
      lad.add(r);
    }
    for (let y = 0.32; y < L - 0.1; y += 0.32) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.48), woodM);
      r.position.set(0.01, y, 0);
      lad.add(r);
    }
    lad.position.set(ES.x - 0.7, 0, -5.65);
    lad.rotation.z = -lean0;
    B.addGroup(lad);
    kit.solid(new THREE.Box3(V(ES.x - 0.76, 0, -5.95), V(ES.x, 3.9, -5.35)));
    kit.contact(ES.x - 0.68, -5.65, 0.35, 0.7);
  }

  // ══ QUEM PASSOU (no canto da entrada à esquerda) e o desgaste: o alto da Casa é SECO (sem linha de umidade: a água não chega aqui), com pó
  // e teias onde ninguém alcança ══
  traces(kit, 2, -6.2, 1.2, { x: -RX, z: 0.9, nx: 1, nz: 0 }, 13);
  kit.wear([[0, Z1 - 0.4], [-0.5, -3.0], [-0.75, SALA.leitura[1] + 0.1]], 1.0); // (o caminho gasto passa ao lado da grade: por cima, ele a tampava)
  kit.wear([[0, Z1 - 0.4], [3.0, -0.5], [ES.x - 1.0, EN.z + 0.1]], 0.85);
  kit.contact(BA.x, BA.z, 2 * (BA.arm + BA.panR) + 0.6, 2.4);
  // (o pé das estantes: a sombra de contato e o pó que se junta embaixo da prateleira de baixo)
  kit.contact(ES.x - 0.05, (ES.z0 - 8.6) / 2, 0.5, -8.6 - ES.z0 + 0.2);
  kit.contact(ES.x - 0.05, (-7.4 + ES.z1) / 2, 0.5, ES.z1 + 7.4 + 0.2);
  kit.contact((ES.fundo + RX) / 2, Z0 + ES.d + 0.05, RX - ES.fundo + 0.2, 0.5);
  kit.web(-RX, RH - 0.45, Z1 - 0.5, 1, 0, false, 0.9);
  kit.web(-RX, RH - 0.45, az1 + 0.4, 1, 0, true, 0.8);
  kit.web(-3.2, RH - 0.45, Z0, 0, 1, false, 0.9);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  type Fase = 'livre' | 'pesa' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let solved = false;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let touch = -1; // (a tábua em que o dado de Fogo encostou, anotada num passo da física)
  let prevState = ctx.die.state;
  let thought = false;
  let rubRev = -1;
  const lisaV = lisa.panels.map(() => 0);
  const ensinoV = ensino.panels.map((_, k) => (k < EN.pre ? 1 : 0));
  const gate = shotGate(ctx.die);
  // (docs/cap6/gema4.md) a volta com o NÃO: null sem a chave ou sem a face
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  const pedraCrime = new THREE.Group();
  if (VOLTA) {
    kit.group.add(pedraCrime);
    for (const m of BC.flush(kit)) pedraCrime.attach(m);
  }
  const volta = VOLTA
    ? makeVoltaArquivo({
        kit, ctx, M, S: SALA, frases, bal,
        arte: { madeira: woodMs.G, deitadas: layerM, gasta: faceM, geoMadeira: (w, h, e) => woodGeo(w, h, e, Math.round(TM.G.h * 48), 0.03), geoCinza: (w, h, e) => ashGeo(w, h, e, 5003), cinza: ashM },
        crime: { box: crimeBox, grupo: pedraCrime, ins: crimeIns },
        estela: { z: MO.z - MO.d },
        confirmadas: [
          { id: 'lei', caixa: caixa(MO.x - MO.w / 2, 2.1, MO.z - 0.1, MO.x + MO.w / 2, 2.6, MO.z + 0.03) },
          { id: 'lisa', caixa: caixa(LI.x - LI.w_ / 2, LI.y - LI.h_ / 2, MO.z, LI.x + LI.w_ / 2, LI.y + LI.h_ / 2, MO.z + 0.07) },
          { id: 'velha', caixa: caixa(CR.x - CR.w / 2, CR.ped, CR.z - 0.08, CR.x + CR.w / 2, CR.ped + CR.h, CR.z + 0.31) },
          ...[...TB.zs, EN.z].map((z, k) => ({ id: `estante${k}`, caixa: caixa(ES.x - 0.02, ES.tabua, z - TB.w / 2, ES.x + 0.1, ES.tabua + TB.h, z + TB.w / 2) })),
        ],
        resolvida: () => solved,
        verdades: () => verdadeiras().map((f) => f.i),
        dePe: () => frases.forEach(standUp),
        cinza: (i) => turnToAsh(frases[i]),
        carga: () => panLoad(),
      })
    : null;
  const armed = () => (!solved && fase === 'livre') || !!volta?.armada;
  const ignite = (f: Frase) => {
    f.state = 'fogo';
    f.t = 0;
    for (const p of f.ins.panels) p.fire = 0;
    ctx.sfx('ignite', `arquivo${f.i}`);
  };
  const resetAll = () => {
    frases.forEach(standUp);
    bal.reset();
    readT = 0;
    failT = -1;
    fase = 'livre';
    ft = 0;
  };
  // (L3, DESIGN.md §159) a recusa: as tábuas inteiras e de pé de novo, a balança travada no meio (a lisa lida fica lida)
  const recomecar = () => {
    if (volta?.acordada) volta.recomeca(); // (a s10 continua resolvida, com a porta aberta)
    else resetAll();
    releaseDie = true; // (o dado que ficou na bacia não pede outro julgamento: volta para a mão)
  };
  // o giz esfregado numa tábua lisa mostra, símbolo por símbolo, o que está talhado embaixo (o `rub` de fire.ts, numa parede de frente para +z
  // ou para -x)
  const rub = (slab: THREE.Mesh, ins: Inscription, v: number[], axis: 'x' | 'z') => {
    const dots = ctx.chalk.dotsOn(slab);
    ins.panels.forEach((p, k) => {
      const g = p.mesh.geometry as THREE.PlaneGeometry;
      const w = g.parameters.width;
      const h = g.parameters.height;
      const u = axis === 'x' ? p.mesh.position.x : p.mesh.position.z;
      const n = dots.filter((d) => Math.abs((axis === 'x' ? d.x : d.z) - u) < w / 2 + 0.04 && Math.abs(d.y - p.mesh.position.y) < h / 2 + 0.04).length;
      v[k] = Math.max(v[k], Math.min(1, n / 7));
      ins.setReveal(k, v[k]);
    });
    if (v.every((x) => x > 0.99)) ins.hidden = false;
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    // (a arte, §136.1 e §167.1) os lampiões (o do canto de leitura e os das bacias): a chama, um balanço mínimo (o ar do corredor da porta alta;
    // nas bacias, a metade: a luz não pode fazer as frases piscarem) e a luz que anda com ele
    for (const L of lamps) {
      const tt = t + L.phase * 2.1;
      L.flame.material.map = kit.frame(tt * 8 + 3);
      const sw = L.sway * (0.025 * Math.sin(tt * 0.9) + 0.012 * Math.sin(tt * 2.3 + 1));
      L.pivot.rotation.set(sw * 0.6, 0, sw);
      const r = L.drop - 0.16;
      L.light.pos.set(L.top.x + Math.sin(sw) * r, L.top.y - L.drop, L.top.z - Math.sin(sw * 0.6) * r);
      L.light.intensity = L.base * (0.95 + 0.05 * Math.sin(tt * 7.3) * Math.sin(tt * 3.1));
    }
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      touch = -1;
      releaseDie = false;
    }
    prevState = d.state;
    // ── o giz que lê: a lisa e a tábua do ensino (só quando o desenho muda) ──
    if (ctx.chalk.revision !== rubRev) {
      rubRev = ctx.chalk.revision;
      rub(lisaSlab, lisa, lisaV, 'x');
      rub(ensinoSlab, ensino, ensinoV, 'z');
    }
    // ── o pensamento: a mesma linha 1 da acusação, aqui com outra marca (só se ele viu a do altar do Tribunal; uma vez) ──
    if (!thought && ctx.flag('peso') && storyTabs.some((s) => s.read)) {
      thought = true;
      ctx.say([{ who: 'thought', text: T('A mesma frase. Aqui, outra marca.', 'The same sentence. A different mark here.', 'La misma frase. Aquí, otra marca.') }], { block: false });
    }
    // ── o dado de Fogo numa tábua (o toque anotado em `clampDie`, ou o dado parado encostado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      let hit = touch;
      if (hit < 0) for (const f of frases) if (f.state === 'pe' && (lock < 0 || lock === f.i) && inZone(f, d.pos.x, d.pos.y, d.pos.z, d.R)) hit = f.i;
      if (hit >= 0 && gate.take()) {
        if (armed() && frases[hit].state === 'pe') ignite(frases[hit]);
        else ctx.sfx('error'); // (frio: a Casa está pesando)
      }
      touch = -1;
    }
    // ── o soquete frio da ala escura ──
    if (!alaLit && d.face === 3 && (d.state === 'flying' || d.state === 'rest') && Math.hypot(d.pos.x - P23.x, d.pos.y - (sockY + 0.1), d.pos.z - P23.z) < P23.r) {
      alaLit = true;
      ctx.sfx('ignite', 'arquivo-ala');
    }
    sockFlame.visible = alaLit;
    if (alaLit) sockFlame.material.map = kit.frame(t * 9 + 5, true);
    alaLight.intensity += ((alaLit ? 10 : 0) - alaLight.intensity) * Math.min(1, dt * 2);
    {
      // (a arte, §136.1) a lamparina clareia a ala: as peças dela voltam à cor e o escuro em degradê se abre
      const k = alaLight.intensity / 10;
      for (const m of Object.values(alaMats)) (m as THREE.MeshLambertMaterial).color.setScalar(ALA_DARK + (0.85 - ALA_DARK) * k);
      for (const m of shades) m.opacity = (m.userData.o as number) * (1 - 0.85 * k);
      vagaMat.color.setScalar(ALA_DARK + (1 - ALA_DARK) * k); // (a marca clara da vaga só se vê com a lamparina: no escuro ela entregava o segredo)
    }
    if (leaf) leaf.visible = alaLit && !taken;
    // ── a tábua queimando: a chama sobe e baixa, a madeira escurece e afunda, as palavras se apagam; no fim, a cinza ──
    const TQ = SALA.tempo.queima;
    for (const f of frases) {
      if (f.state !== 'fogo') continue;
      if (!ctx.paused()) f.t += dt;
      const k = Math.min(1, f.t / TQ);
      const left = 1 - 0.85 * k;
      f.mesh.scale.y = left;
      f.mesh.position.y = f.y0 + (f.h * left) / 2;
      f.mat.color.setScalar(1 - 0.85 * Math.min(1, k * 1.6));
      for (const p of f.ins.panels) p.mesh.visible = k < 0.45;
      const fw = f.w * 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.08));
      f.flame.visible = fw > 0.02;
      f.flame.scale.set(fw, fw * (FLAME_H / FLAME_W) * 0.7, 1);
      f.flame.position.set(f.x, f.y0 + f.h * left - 0.02, f.z);
      f.flame.material.map = kit.frame(t * 10 + f.i * 2, true);
      f.light.intensity = 9 * Math.sin(Math.PI * k) * (0.9 + 0.1 * Math.sin(t * 13 + f.i));
      if (k >= 1) turnToAsh(f);
    }
    // (a mira de Fogo clareia a tábua que ela pegou: ajuda de EXECUÇÃO, L2, como a corda clara da s7)
    const aimed = aimIdx;
    aimIdx = -1;
    // (cenógrafo, §167.1: o clarão da mira puxa para o frio; a madeira clareada por igual caía no vermelho de brasa da paleta)
    for (const f of frases) if (f.state === 'pe') aimed === f.i ? f.mat.color.setRGB(1.22, 1.3, 1.42) : f.mat.color.setScalar(1);
    // ── a balança e o julgamento ──
    bal.load = panLoad();
    bal.update(dt);
    if (fase === 'livre' && !solved) {
      const side = bal.dieSide();
      // (depois de um erro, o dado que ficou na bacia volta para a mão antes de qualquer julgamento novo: sem isso, o escuro repunha a sala e o
      // dado, ainda ali, mandava a Casa pesar de novo, sozinho)
      const ready = !releaseDie && frases.every((f) => f.state !== 'fogo') && side !== 0 && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          readT = 0;
          ft = 0;
          bal.dieFrozen = side;
          // (L2, DESIGN.md §159) só sim ou não: a balança só destrava quando a Casa aceita tudo (assentada e, das tábuas de pé, exatamente as da lei
          // dizendo a verdade); errada, nada pende, nada conta, nada acende: um instante parada, e a recusa
          if (bal.target() === 0 && verdadeiras().length === SALA.lei.k) {
            fase = 'pesa';
            bal.show = true;
            bal.unlock();
          } else {
            fase = 'erro';
            failT = SALA.tempo.pesa;
          }
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > SALA.tempo.pesa && bal.settled) {
        fase = 'certo';
        solved = true;
        ft = 0;
        // (a lisa acende também para quem não a esfregou: a Casa mostra o que ela garantia)
        lisa.reveal();
        lisaV.fill(1);
        ctx.sfx('piece');
        ctx.sfx('door');
        door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        // (L3: a recusa; fora da sala, o motor repõe sem escuro. A lisa esfregada continua lida: o reset tira o progresso, não o conhecimento)
        ctx.recusa();
      }
    }
    // ── as escritas: só depois do sim (a lei, as duas tábuas que dizem a verdade e IGUAL acendem); antes, nada acende ──
    const ease = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, v: number, floor = 0.62) => {
      p.fire = (p.fire ?? 0) + (v - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(floor + (1 - floor) * Math.min(1, p.fire));
    };
    lei.panels.forEach((p) => ease(p, solved ? 1 : 0));
    if (solved && !volta?.acordada) for (const f of verdadeiras()) f.ins.panels.forEach((p) => ease(p, 1));
    // a lisa (frotagem): escura no giz; acesa em ouro quando a Casa aceita
    lisa.panels.forEach((p) => {
      p.fire = (p.fire ?? 0) + ((solved ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(FROT + 0.5 * p.fire);
      p.mat.emissive.setHex(0xffb040);
      p.mat.emissiveIntensity = 0.55 * p.fire;
    });
    ease(conf, solved ? 1 : 0, 0.5);
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
    volta?.update(dt, t);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__arquivo = {
      state: () => ({
        fase,
        solved,
        door: +doorK.toFixed(2),
        theta: +bal.theta.toFixed(3),
        locked: bal.locked,
        load: bal.load,
        dieSide: bal.dieSide(),
        verdade: verdadeiras().map((f) => f.i),
        lisa: lisaV.map((v) => +v.toFixed(2)),
        ensino: ensinoV.map((v) => +v.toFixed(2)),
        ala: alaLit,
        frases: frases.map((f) => f.state),
        ...(volta ? { volta: volta.estado() } : {}),
      }),
      frase: (i: number) => frasC(frases[i]).toArray(),
      pan: (side: -1 | 1) => [bal.panX(side), bal.panY(side), BA.z + SALA.dado_z],
      lisa: () => [LI.x, LI.y, MO.z + 0.05],
      ensino: () => [enFace - 0.01, tabY, EN.z],
      ignite: (i: number) => armed() && frases[i].state === 'pe' && ignite(frases[i]),
      SALA,
    };

  // O CORREDOR DA PORTA ALTA (a arte, §136.1; `links[].dress`): a antessala do Arquivo. As tábuas começam antes da sala: de um lado, um parapeito
  // baixo de pedra com pilhas de tábuas em cima (as que não couberam); do outro, tábuas encostadas na parede, no chão. Longe do arco do meio do
  // corredor (`decorate`), e com 1,5 m livres entre os dois. Coordenadas do MUNDO; o dado não sai da sala (`clampDie`), então nada aqui é dele
  const dressLink = (pts: [number, number][], y: number): CorridorDress => ({
    build({ kit: ck, pts: P, w }) {
      const [ax, az] = P[0];
      const [bx, bz] = P[P.length - 1];
      const L = Math.hypot(bx - ax, bz - az);
      const dx = (bx - ax) / L;
      const dz = (bz - az) / L;
      const at = (t: number, side: number, off: number): [number, number] => [ax + dx * t - dz * side * off, az + dz * t + dx * side * off];
      const alongX = Math.abs(dx) > 0.5;
      // uma caixa ao longo do corredor (`len` no sentido dele, `dep` para a parede)
      const piece = (t: number, side: number, off: number, len: number, hh: number, dep: number, y0: number, mat: THREE.Material, solid = false) => {
        const [x, z] = at(t, side, off);
        const m = alongX ? stoneBox(len, hh, dep, mat, x, y0 + hh / 2, z) : stoneBox(dep, hh, len, mat, x, y0 + hh / 2, z);
        m.userData.merge = true;
        ck.group.add(m);
        if (solid) ck.solid(new THREE.Box3(V(x - (alongX ? len : dep) / 2, y0, z - (alongX ? dep : len) / 2), V(x + (alongX ? len : dep) / 2, y0 + hh, z + (alongX ? dep : len) / 2)), { floor: y });
        return m;
      };
      const ledgeM = ck.slab;
      const lay = lambert(tabletTexture('layer'), 0xffffff);
      const spi = lambert(tabletTexture('spine'), 0xffffff);
      const fac = lambert(tabletTexture('face'), 0xffffff);
      fac.color.setScalar(1.45); // (na penumbra do corredor, encostadas na parede, sumiam nela)
      const half = w / 2;
      const T0 = Math.min(0.7, L * 0.15);
      const T1 = Math.max(T0 + 0.8, L * 0.42);
      // o parapeito de pedra (0,26 m de fundo) e o que está em cima dele
      const LD = 0.26;
      piece((T0 + T1) / 2, 1, half - LD / 2, T1 - T0, 0.42, LD, y, ledgeM, true);
      let s = 5;
      const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      let t = T0 + 0.06;
      while (t < T1 - 0.2) {
        const len = Math.min(T1 - 0.06 - t, 0.3 + r() * 0.25);
        if (r() < 0.6) piece(t + len / 2, 1, half - 0.13, len, (2 + Math.floor(r() * 4)) * 0.055, 0.22, y + 0.42, lay);
        else piece(t + len / 2, 1, half - 0.13, len, 0.3 + r() * 0.12, 0.2, y + 0.42, spi);
        t += len + 0.04 + r() * 0.08;
      }
      // do outro lado, depois do arco: tábuas encostadas na parede, no chão, de frente para quem passa (o topo deitado para a parede)
      const T2 = Math.max(T1 + 1.0, L * 0.6);
      t = T2;
      while (t < L - 0.55) {
        const len = 0.34 + r() * 0.14;
        const hh = 0.42 + r() * 0.14;
        const th = 0.16 + r() * 0.08;
        const m = piece(t + len / 2, -1, half - 0.06 - (hh / 2) * Math.sin(th), len, hh, 0.05, y - 0.02, fac);
        // (o topo para a parede: a parede daquele lado fica em (dz, -dx))
        if (alongX) m.rotation.x = -Math.sign(dx) * th;
        else m.rotation.z = -Math.sign(dz) * th;
        t += len + 0.03;
      }
      if (T2 < L - 0.55) {
        const [x0, z0] = at(T2, -1, half - 0.08);
        const [x1, z1] = at(Math.min(t, L - 0.4), -1, half - 0.08);
        ck.solid(new THREE.Box3(V(Math.min(x0, x1) - 0.08, y, Math.min(z0, z1) - 0.08), V(Math.max(x0, x1) + 0.08, y + 0.55, Math.max(z0, z1) + 0.08)), { floor: y });
      }
      ck.wear([at(0, 0, 0), at(L, 0, 0)], 0.8, y);
      void pts;
    },
  });

  return {
    chapter: 2,
    name: 'O Arquivo Alto',
    // (textos.md §3; narrador, 30/11: o que se vê ao entrar, sem tocar no puzzle. "Tablets"/"tablas", as das leis de pedra)
    subtitle: T('Tábuas até o teto.', 'Tablets to the ceiling.', 'Tablas hasta el techo.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    // (DESIGN.md §136) a entrada vem da porta alta da Biblioteca (o fim da passarela de cima), não da porta da sala anterior na lista (a s9, que
    // leva ao vão alto): o motor faz o corredor desta ligação, e esta sala é a dona dele
    linkedEntry: true,
    cortaVizinhas: ['A Biblioteca'], // i18n-ok (das costas da estela, a Biblioteca inteira era desenhada atrás da parede: 738 desenhos; docs/cap6/peso.md)
    links: [{ id: 'bib-arquivo', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 0, dz: 1 }, y: 0, own: true, dress: dressLink }], // (da face de dentro, como os corredores da fila: o corredor cobre a espessura da parede)
    // (a arte, §136.1) pela grade no chão, a Balança do capítulo 1 lá embaixo (a caixa é a boca da grade e o poço)
    views: [{ room: 'A Balança', box: [GRADE.x0, -GRADE.fundo - 0.1, GRADE.z0, GRADE.x1, 0.05, GRADE.z1] }], // i18n-ok (o nome da sala é chave)
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 8, far: 30 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...bal.boxes, ...frases.map((f) => f.box), ...(volta ? volta.boxes : [])],
    sockets: [...bal.sockets, { x: P23.x, y: sockY + 0.08, z: P23.z, r: 0.25, autoAim: false }], // (§184: o soquete da p23 é segredo)
    interactables: volta ? [...interactables, ...volta.interactables] : interactables,
    ...(volta ? { nao: true, riscaveis: () => volta.riscaveis() } : {}),
    ambience: { size: 0.7 },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...bal.rects, ...(volta ? volta.rects() : [])],
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      if (armed())
        for (const f of frases) {
          if (f.state !== 'pe') continue;
          const c = frasC(f);
          const tt = (c.x - o.x) * dir.x + (c.y - o.y) * dir.y + (c.z - o.z) * dir.z;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + dir.x * tt - c.x, o.y + dir.y * tt - c.y, o.z + dir.z * tt - c.z);
          if (lat > Math.max(f.w, f.h) / 2 + 0.05) continue;
          if (lat < bt) {
            bt = lat;
            bi = f.i;
            best = c;
          }
        }
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready() || !armed()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const f of frases) {
        if (f.state !== 'pe' || (lock >= 0 && lock !== f.i)) continue;
        const c = frasC(f);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      }
      return best;
    },
    clampDie(p, vel, e, R) {
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -RX + R) {
        p.x = -RX + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > RX - R) {
        p.x = RX - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R) {
        p.z = Z0 + R;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
      // o toque do Fogo numa tábua, a cada passo (a regra da s8, DESIGN.md §133.2)
      const d = ctx.die;
      if (volta && d.face === 3 && d.thrown) volta.toqueFogo(p, R);
      if (touch < 0 && d.face === 3 && d.thrown && gate.ready())
        for (const f of frases) {
          if (f.state !== 'pe' || (lock >= 0 && lock !== f.i)) continue;
          if (inZone(f, p.x, p.y, p.z, R)) {
            touch = f.i;
            break;
          }
        }
    },
    groundY: () => 0,
    dieFloor: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso numa bacia fica (é ele que manda pesar); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && bal.dieSide() !== 0,
    bonus: () => alaLit && (taken || !leaf),
    // a saída pela porta da esquerda, depois de a Casa aceitar (era o fim da demonstração, §136; desde o Mirante, §137, o motor só pergunta à
    // última sala da lista)
    exitReached: () => solved && ctx.player.pos.x < -RX - 1.2 && Math.abs(ctx.player.pos.z - SALA.porta.z) < 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    recomecar,
    estado: () => ({ fase, frases: frases.map((f) => f.state), solved, ...(volta ? { volta: volta.estado() } : {}) }),
    reset() {
      if (volta && solved && (volta.acordada || volta.aberta)) return volta.recomeca(); // (nenhum puzzle resolvido se desfaz: o recomeçar é só da volta)
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      releaseDie = false;
    },
    skip() {
      // resolvida: as seis tábuas da solução queimadas (as duas GRANDES e quatro pequenas da esquerda), a balança no meio, a lisa lida, a lei e
      // IGUAL CONFIRMADO acesos e a porta aberta
      frases.forEach(standUp);
      for (const i of SALA.solucao.queimar) turnToAsh(frases[i]);
      bal.load = panLoad();
      bal.dieFrozen = SALA.solucao.lado === 'dir' ? 1 : -1; // (o dado pesou na direita)
      bal.force(0, false);
      bal.show = true;
      lisa.reveal();
      lisaV.fill(1);
      fase = 'certo';
      solved = true;
      ft = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
      volta?.salvo();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
