// CAPÍTULO 2 · SALA 10 · O ARQUIVO ALTO (docs/cap2/puzzles.md, ficha s10, 3ª rodada; nível 6; `tools/verify_c2_arquivo.mjs`; DESIGN.md §136).
// Fogo + Peso + giz. A TORÇÃO da Balança Acesa (s7), no 2º andar, por cima da Sala de Aula e da Balança do capítulo 1: entra-se pela porta alta
// da Biblioteca (o fim da passarela de cima da direita, DOOR_BIB2 da planta) e sai-se pela parede da esquerda, para o norte (o Mirante, s11).
// A mesma máquina da s7 (`pesoRoberval.ts`: os pratos por cima, travada pelo ferrolho; braseiros PENDURADOS por cordas que descem até a boca
// deles: o dado de Fogo acende um, a corda queima e ele CAI na areia da bacia, ainda aceso). As quatro torções:
//   1. os tamanhos se MISTURAM: à esquerda UM e DOIS são GRANDES e TRÊS é PEQUENO; à direita QUATRO e CINCO são PEQUENOS. O peso se lê no
//      tamanho (PEQUENO 1, GRANDE 2); o número no corpo é o NOME;
//   2. a porta NÃO diz quantos: só «IGUAL CONFIRMADO», na cartela da balança (quantos caem sai da conta);
//   3. a confirmada está numa tábua LISA, ao lado da moldura: só aparece ESFREGANDO o giz em cima («ACENDER BRASEIRO TRÊS CONFIRMADO»);
//   4. o dado de Peso vai no OUTRO prato (o hábito da s7, a esquerda, não fica no meio).
// Na moldura: «DOIS BOATO IGUAL VERDADE CONFIRMADO» (a lei do Tribunal) e quatro boatos. O dado de Peso parado numa bacia manda a Casa pesar
// (com tudo o que se acendeu já na areia). Pendeu: MAIS e MENOS, e o escuro. No meio: a Casa conta os boatos verdadeiros daquele conjunto, um por
// um; se a lei não vale, o DOIS dela pulsa; se a lisa não vale, a moldura dela pulsa; e o escuro, que repõe tudo.
// Solução (o verificador prova): esfregar o giz na lisa, acender DOIS, TRÊS e QUATRO e pôr o dado de Peso na bacia da DIREITA (2 + 1 = 1 + 2).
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
import { PLANTA_ON, planDoors } from '../plan';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import type { CorridorDress } from '../connector';
import { T, type Tx } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

const ROPE = 0x9c937a; // (a corda de cânhamo, cinza-palha, a mesma da s7)
// A GRADE NO CHÃO (a arte, DESIGN.md §136.1; a oportunidade da planta, docs/cap2/planta.md): o Arquivo fica em cima da Balança do capítulo 1, e a
// balança nova bem em cima da velha (girada 90°). Por uma grade de ferro na frente do prato da direita se vê, 3,8 m abaixo do poço, o prato da
// direita da velha e os pesos caídos nele (o teto dela tem o mesmo furo: `GRADE_ARQ` em balanca.ts). Pisa-se por cima; o dado para nela. Fora
// do bloco SALA: não é do puzzle (a balança, a moldura e a lisa ficam como estão; o lugar de leitura fica 25 cm à esquerda dela)
const GRADE = { x0: -0.05, x1: 1.15, z0: -6.9, z1: -5.7, fundo: 3.8 };

// ── A SALA (tools/verify_c2_arquivo.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z). `lado` -1 = a bacia da esquerda; `dx` = do centro da bacia;
// `dz` = a linha dos braseiros, atrás do centro da bacia (a metade da frente fica para o dado, em `dado_z`); `pendura` = o pé dos pendurados.
// `lisa` = a tábua lisa (à esquerda da moldura, no mesmo plano); `ensino` = a tábua meio esfregada da estante perto da entrada (`pre` palavras
// já à mostra); `tabuas` = as tábuas legíveis da estante da direita; `crime` = a tábua mais velha; `p23` = o soquete frio da ala escura.
// prettier-ignore
const SALA = {"sala":{"RX":7,"Z1":2,"Z0":-16,"TETO":4.5},"porta":{"lado":"L","z":-10},"balanca":{"x":-0.3,"z":-8.5,"arm":1.65,"panR":1.1,"panY":0.8,"thmax":0.11,"cartela":1.05},"braseiros":[{"nome":"n1","lado":-1,"tam":"G","dx":-0.62},{"nome":"n2","lado":-1,"tam":"G","dx":0},{"nome":"n3","lado":-1,"tam":"P","dx":0.52},{"nome":"n4","lado":1,"tam":"P","dx":-0.36},{"nome":"n5","lado":1,"tam":"P","dx":0.36}],"dz":-0.28,"dado_z":0.5,"pendura":2.25,"aro":0.16,"aroG":0.2,"tam":{"P":{"r":0.17,"h":0.24,"peso":1},"G":{"r":0.28,"h":0.4,"peso":2}},"dado":2,"fiel":["igual","conf"],"lisa":{"e":[2],"w":["acender","brasa","n3","conf"],"x":-3.3,"y":1.55,"size":0.2,"w_":1.75,"h_":0.6},"boatos":[{"e":[0],"w":["acender","brasa","n1","boato"]},{"e":[0,3],"w":["n1","e","n4","boato"]},{"e":[1,2],"w":["n2","e","n3","boato"]},{"e":[2,3],"w":["n3","e","n4","boato"]}],"lei":{"k":2,"w":["n2","boato","igual","verdade","conf"]},"moldura":{"x":-0.3,"z":-10.05,"lei":2.33,"leiSize":0.27,"linhas":[1.96,1.62],"col":0.95,"size":0.22,"w":3.9,"h":2.75,"d":0.25},"chamaCaida":{"P":0.2,"G":0.28},"leitura":[-0.3,-6.6],"frente":0.5,"solucao":{"set":["n2","n3","n4"],"lado":"dir"},"tempo":{"corda":0.8,"queda":0.45,"leitura":0.6,"pesa":1.4,"conta":0.75},"queima":{"folga":0.12,"corda":0.06},"estante":{"x":6.42,"d":0.55,"z0":-15.45,"z1":1.2,"tabua":1.4,"fundo":2.0},"tabuas":{"zs":[-2.3,-3.15,-4.0],"w":0.78,"h":0.5,"size":0.08},"ensino":{"z":-1.45,"pre":2},"crime":{"x":4.6,"z":-13.6,"ped":0.45,"w":1.25,"h":1.45,"size":0.13,"y":1.0},"p23":{"x":-4.28,"z":-13.05,"y":1.0,"r":0.35,"ala":[-7,-4,-16,-13.2]}}; // fim da SALA

type PState = 'hang' | 'lit' | 'fall' | 'down';
interface Pend {
  i: number;
  x: number;
  z: number;
  r: number;
  h: number;
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  glow: THREE.Sprite;
  light: Emitter;
  coal: THREE.MeshLambertMaterial;
  label: Inscription;
  state: PState;
  waitHand: boolean; // (acabou de acender: a corda só começa a queimar com o dado de volta na mão, o fim da cena do dado queimando)
  t: number;
  y: number;
  vy: number;
  box: Box;
}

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

  // ══ A BALANÇA (a da s7, com bacias maiores: três braseiros, dois deles GRANDES, cabem atrás e o dado na frente) ══
  const bal = makeRoberval(kit, ctx, B, M, { x: BA.x, z: BA.z, arm: BA.arm, panR: BA.panR, panY: BA.panY, thmax: BA.thmax, cartela: BA.cartela, dadoZ: SALA.dado_z, words: SALA.fiel, seed: 881 });
  const conf = bal.words.cartela.panels[1];

  // ══ A MOLDURA (atrás da balança): a lei em cima, os quatro boatos em duas colunas; à esquerda, no mesmo plano, a TÁBUA LISA ══
  const mz = MO.z - MO.d / 2;
  B.stone(MO.w, MO.h, MO.d, M.dressed, MO.x, MO.h / 2, mz);
  B.stone(MO.w + 0.12, 0.08, MO.d + 0.1, M.dressed, MO.x, MO.h + 0.04, mz);
  boxes.push({ min: V(MO.x - MO.w / 2, 0, MO.z - MO.d), max: V(MO.x + MO.w / 2, MO.h + 0.08, MO.z) });
  // (o jogador não passa entre a balança e a moldura: um bloco só, da frente da moldura até o fundo dos pratos)
  rects.push([MO.x - MO.w / 2, MO.z - MO.d, MO.x + MO.w / 2, BA.z - BA.panR, MO.h + 0.1]);
  const WZ = MO.z + 0.012;
  const lei = kit.inscribe({ words: SALA.lei.w, x: MO.x, y: MO.lei, z: WZ, nx: 0, nz: 1, size: MO.leiSize, age: 0.12, seed: 891, plaque: true });
  const boatos = SALA.boatos.map((b, k) =>
    kit.inscribe({ words: b.w, x: MO.x + (k % 2 ? 1 : -1) * MO.col, y: MO.linhas[Math.floor(k / 2)], z: WZ, nx: 0, nz: 1, size: MO.size, age: 0.18, seed: 893 + k * 2, lead: true }),
  );
  {
    // o pé da estela e o divisor entre as colunas (o da s7)
    B.stone(MO.w + 0.24, 0.2, MO.d + 0.32, M.dressed, MO.x, 0.1, mz);
    boxes.push({ min: V(MO.x - MO.w / 2 - 0.12, 0, MO.z - MO.d - 0.16), max: V(MO.x + MO.w / 2 + 0.12, 0.2, MO.z + 0.16) });
    const bb = (ins: Inscription) => {
      const b = new THREE.Box3();
      for (const p of ins.panels) b.expandByObject(p.mesh);
      return b;
    };
    const divX = (bb(boatos[0]).max.x + bb(boatos[1]).min.x - MO.size * 1.4) / 2;
    const top = bb(lei).min.y - 0.05;
    const bot = bb(boatos[2]).min.y - 0.03;
    B.add(placed(new THREE.BoxGeometry(0.05, top - bot, 0.07), lambert(null, 0x8e8c80), divX, (top + bot) / 2, MO.z + 0.035));
    boxes.push({ min: V(divX - 0.025, bot, MO.z), max: V(divX + 0.025, top, MO.z + 0.07) });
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

  // ══ OS BRASEIROS PENDURADOS (os da s7: a bacia de ferro, as três tiras, as correntinhas, a argola; a corda desce até a travessa nas brasas) ══
  const bowlGeo = new Map<string, { dark: THREE.BufferGeometry; frame: THREE.BufferGeometry; coal: THREE.BufferGeometry }>();
  const bowlOf = (tam: 'P' | 'G') => {
    const hit = bowlGeo.get(tam);
    if (hit) return hit;
    const { r, h } = SALA.tam[tam];
    const prof = [[0.001, 0.1], [0.64, 0.1], [0.85, 0.19], [0.97, 0.32], [1, 0.42], [1, 0.86], [1.14, 1], [1.07, 1], [0.95, 0.9]].map(([u, v]) => new THREE.Vector2(u * r, v * h));
    const dark = mergeGeometries([lean(new THREE.LatheGeometry(prof, 14))])!;
    const fr: THREE.BufferGeometry[] = [];
    const t = 0.02 + r * 0.05;
    const ringY = h + (tam === 'G' ? 0.22 : 0.18);
    fr.push(lean(new THREE.TorusGeometry(1.11 * r, t * 0.55, 4, 16).rotateX(Math.PI / 2).translate(0, h, 0)));
    fr.push(lean(new THREE.BoxGeometry(2.0 * r, t * 0.8, t * 0.8).translate(0, h * 0.97, 0)));
    fr.push(lean(new THREE.TorusGeometry(0.03 + t * 0.4, t * 0.45, 4, 8).translate(0, ringY + 0.02, 0)));
    const up = new THREE.Vector3(0, 1, 0);
    const strap = (a: THREE.Vector3, b: THREE.Vector3, w: number) => {
      const d = b.clone().sub(a);
      const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize());
      fr.push(lean(new THREE.BoxGeometry(w, d.length(), w * 0.75).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)));
    };
    for (const deg of [62, -62, 180]) {
      const rad = (deg * Math.PI) / 180;
      const [sx, sz] = [Math.sin(rad), Math.cos(rad)];
      const R0 = r + t * 0.35;
      const R1 = 1.12 * r;
      const P = (rr: number, y: number) => new THREE.Vector3(sx * rr, y, sz * rr);
      strap(P(R0 + t * 1.4, 0), P(R0, 0.34 * h), t * 1.25);
      strap(P(R0, 0.34 * h), P(R0, 0.86 * h), t);
      fr.push(lean(chainGeometry([P(R1, h + 0.01), new THREE.Vector3(sx * 0.03, ringY, sz * 0.03)], 0.05, 0.007 + r * 0.02)));
      fr.push(lean(new THREE.BoxGeometry(t * 2.4, t * 0.6, t * 2.4).translate(sx * (R0 + t * 1.5), t * 0.3, sz * (R0 + t * 1.5))));
    }
    const co: THREE.BufferGeometry[] = [lean(new THREE.CircleGeometry(1.0 * r, 12).rotateX(-Math.PI / 2).translate(0, h * 0.93, 0))];
    for (let k = 0; k < 5; k++) co.push(lean(new THREE.DodecahedronGeometry(r * (0.26 + 0.05 * (k % 2))).translate(Math.cos(k * 1.4) * r * 0.5, h - 0.015, Math.sin(k * 1.4) * r * 0.5)));
    const out = { dark, frame: mergeGeometries(fr)!, coal: mergeGeometries(co)! };
    bowlGeo.set(tam, out);
    return out;
  };
  const ropeGeo = new THREE.BoxGeometry(0.035, 1, 0.035);
  const BZ = BA.z + SALA.dz; // (a linha dos braseiros)
  const pend: Pend[] = SALA.braseiros.map((b, i) => {
    const S = SALA.tam[b.tam as 'P' | 'G'];
    const x = BA.x + b.lado * BA.arm + b.dx;
    const z = BZ;
    const g = new THREE.Group();
    g.position.set(x, SALA.pendura, z);
    kit.group.add(g);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.userData.noCollide = true; // (pendurado acima da cabeça; caído, a caixa `box` responde por ele)
      g.add(m);
      return m;
    };
    const geo = bowlOf(b.tam as 'P' | 'G');
    add(geo.dark, M.ironDark);
    add(geo.frame, M.iron);
    const coal = new THREE.MeshLambertMaterial({ color: 0x1c1516, emissive: 0x000000 });
    add(geo.coal, coal);
    // o NOME no corpo: os pontos do número talhados no ferro, com cal (no GRANDE, maiores: ele é o dobro)
    const label = kit.inscribe({ words: [b.nome], x, y: SALA.pendura + S.h * 0.5, z: z + S.r + 0.012, nx: 0, nz: 1, size: b.tam === 'G' ? SALA.aroG : SALA.aro, age: 0.12, seed: 911 + i * 3 });
    for (const p of label.panels) g.attach(p.mesh);
    const ropeMat = new THREE.MeshLambertMaterial({ color: ROPE });
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true;
    kit.group.add(rope);
    B.add(placed(new THREE.BoxGeometry(0.1, 0.035, 0.12), M.ironDark, x, RH - 0.055, z));
    const eye = placed(new THREE.TorusGeometry(0.035, 0.012, 4, 8), M.iron, x, RH - 0.1, z);
    eye.rotation.y = Math.PI / 2;
    B.add(eye);
    const fw = S.r * 2.8;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(fw, fw * (FLAME_H / FLAME_W), 1);
    flame.position.set(0, S.h - 0.03, 0);
    flame.visible = false;
    g.add(flame);
    const glow = kit.flameGlow(0, S.h + 0.2, 0, S.r * 7);
    g.add(glow);
    glow.visible = false;
    const light = kit.light(x, SALA.pendura + S.h + 0.3, z + 0.3, 0xff8a2a, 0);
    light.range = 6;
    const pb: Box = { min: V(x - S.r, -50, z - S.r), max: V(x + S.r, -50, z + S.r) };
    return { i, x, z, r: S.r, h: S.h, g, rope, ropeMat, flame, glow, light, coal, label, state: 'hang' as PState, waitHand: false, t: 0, y: 0, vy: 0, box: pb };
  });
  // a régua de ferro embaixo do teto, de onde pendem as cordas (uma de cada lado do poste)
  for (const sd of [-1, 1]) {
    const xs = pend.filter((p) => SALA.braseiros[p.i].lado === sd).map((p) => p.x);
    const x0 = Math.min(...xs) - 0.45;
    const x1 = Math.max(...xs) + 0.45;
    B.add(placed(new THREE.BoxGeometry(x1 - x0, 0.04, 0.14), M.iron, (x0 + x1) / 2, RH - 0.02, BZ));
    kit.solid(new THREE.Box3(V(x0, RH - 0.15, BZ - 0.07), V(x1, RH, BZ + 0.07)), { rect: false });
  }
  const isLit = (p: Pend) => p.state !== 'hang';
  const setRope = (p: Pend, len: number) => {
    p.rope.visible = len > 0.01;
    p.rope.scale.y = Math.max(0.01, len);
    p.rope.position.set(p.x, RH - len / 2, p.z);
  };
  const ropeFull = (p: Pend) => RH - (SALA.pendura + p.h * 0.75);
  const hang = (p: Pend) => {
    p.state = 'hang';
    p.waitHand = false;
    p.t = 0;
    p.y = 0;
    p.vy = 0;
    p.g.position.y = SALA.pendura;
    p.ropeMat.color.setHex(ROPE);
    setRope(p, ropeFull(p));
    p.box.min.y = p.box.max.y = -50;
  };
  pend.forEach(hang);
  const sandAt = (p: Pend) => bal.panY(SALA.braseiros[p.i].lado as -1 | 1);
  const panLoad = (): [number, number] => {
    const l: [number, number] = [0, 0];
    for (const p of pend) if (p.state === 'down') l[SALA.braseiros[p.i].lado < 0 ? 0 : 1] += SALA.tam[SALA.braseiros[p.i].tam as 'P' | 'G'].peso;
    return l;
  };
  // A ZONA DO FOGO (a lição da s8, DESIGN.md §133.2): o dado de Fogo acende o braseiro quando encosta nele OU na corda dele (o fogo desce pela
  // corda até as brasas, onde ela está amarrada). Conferida a cada passo da física, em `clampDie`
  const QZ = SALA.queima;
  const inZone = (p: Pend, x: number, y: number, z: number, R: number) => {
    const hd = Math.hypot(x - p.x, z - p.z);
    const y0 = p.g.position.y;
    if (y >= y0 - QZ.folga && y <= y0 + p.h + QZ.folga && hd < p.r + QZ.folga + R * 0.5) return true; // a cesta
    return y > y0 + p.h && y < RH && hd < QZ.corda + R; // a corda
  };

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
  const LAMP = V(ES.x - 1.1, RH - 0.04, EN.z + 0.15);
  const lampPivot = new THREE.Group();
  lampPivot.position.copy(LAMP);
  kit.group.add(lampPivot);
  const lampLight = kit.light(LAMP.x, LAMP.y - 1.38, LAMP.z, 0xffe8cc, 11);
  lampLight.range = 5.5;
  let lampFlame: THREE.Sprite;
  {
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, x: number, y: number, z: number) => parts.push(lean(g.translate(x, y, z)));
    put(chainGeometry([V(0, 0, 0), V(0, -0.95, 0)], 0.08, 0.012), 0, 0, 0);
    put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), 0, -0.98, 0);
    put(new THREE.ConeGeometry(0.12, 0.08, 4).rotateY(Math.PI / 4), 0, -1.04, 0); // o chapéu
    put(new THREE.BoxGeometry(0.18, 0.02, 0.18), 0, -1.09, 0);
    for (const [cx, cz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) put(new THREE.BoxGeometry(0.018, 0.18, 0.018), cx, -1.19, cz);
    put(new THREE.BoxGeometry(0.18, 0.025, 0.18), 0, -1.29, 0); // a base
    const cage = new THREE.Mesh(mergeGeometries(parts)!, new THREE.MeshBasicMaterial({ color: 0x16181c }));
    cage.userData.noShadow = true;
    cage.userData.noCollide = true; // (a 3 m do chão, pendurado: ninguém alcança; o dado bate no teto de sempre antes)
    lampPivot.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.15), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }));
    glass.position.y = -1.19;
    glass.userData.noShadow = glass.userData.noCollide = true;
    lampPivot.add(glass);
    lampFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    lampFlame.scale.set(0.1, 0.09, 1);
    lampFlame.position.set(0, -1.22, 0);
    lampPivot.add(lampFlame);
    lampPivot.add(kit.flameGlow(0, -1.2, 0, 0.7, 0xffc880));
    kit.decal(0.5, 0.5, 'arq-fuligem-lamp', () => canvasTex(16, 16, (g) => {
      const gr = g.createRadialGradient(8, 8, 1, 8, 8, 8);
      gr.addColorStop(0, 'rgba(8,8,8,0.55)');
      gr.addColorStop(1, 'rgba(8,8,8,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 16, 16);
    }), LAMP.x, RH - 0.006, LAMP.z, Math.PI / 2, 0).userData.merge = true; // (a fuligem no teto, em cima dele)
  }

  // ══ A VERGA (a arte, §136.1): vigas de pedra lavrada de uma parede à outra, sobre mísulas na da esquerda e assentadas na cornija das estantes
  // na da direita; o fundo delas a 3,95 m, acima de tudo o que o dado alcança num arremesso (o mais alto passa a ~3 m: o verificador), e longe da
  // régua dos braseiros (z -8,8). A do fundo assenta na estante da ala. Uma rachou, e levou o estribo ══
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
  type Fase = 'livre' | 'pesa' | 'conta' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0;
  let readT = 0;
  let failT = -1;
  let pulseLei = false; // o DOIS da lei pulsando (a Casa contou e a lei não valeu)
  let pulseLisa = false; // a moldura da lisa pulsando (a confirmada não aconteceu)
  let verdade: number[] = [];
  let shown = 0;
  let solved = false;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let touch = -1; // (o braseiro em que o dado de Fogo encostou, anotado num passo da física)
  let prevState = ctx.die.state;
  let thought = false;
  let rubRev = -1;
  const lisaV = lisa.panels.map(() => 0);
  const ensinoV = ensino.panels.map((_, k) => (k < EN.pre ? 1 : 0));
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre';
  const bowlC = (p: Pend) => V(p.x, p.g.position.y + p.h / 2, p.z);
  const holdsB = (k: number) => SALA.boatos[k].e.every((i) => isLit(pend[i]));
  const lisaTrue = () => LI.e.every((i) => isLit(pend[i]));
  const ignite = (p: Pend) => {
    p.state = 'lit';
    p.waitHand = true;
    p.t = 0;
    ctx.sfx('ignite', `arquivo${p.i}`);
  };
  const resetAll = () => {
    pend.forEach(hang);
    bal.reset();
    readT = 0;
    failT = -1;
    pulseLei = pulseLisa = false;
    verdade = [];
    shown = 0;
    fase = 'livre';
    ft = 0;
  };
  const fail = (t: number, why: Tx) => {
    fase = 'erro';
    failT = t;
    ctx.sfx('error');
    ctx.caption(T('A Casa não aceitou', 'The House did not accept it', 'La Casa no lo aceptó'), why, '#cfc6e8');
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
    // (a arte, §136.1) o lampião do canto de leitura: a chama, um balanço mínimo (o ar do corredor da porta alta) e a luz que anda com ele
    {
      lampFlame.material.map = kit.frame(t * 8 + 3);
      const sw = 0.025 * Math.sin(t * 0.9) + 0.012 * Math.sin(t * 2.3 + 1);
      lampPivot.rotation.set(sw * 0.6, 0, sw);
      lampLight.pos.set(LAMP.x + Math.sin(sw) * 1.22, LAMP.y - 1.38, LAMP.z - Math.sin(sw * 0.6) * 1.22);
      lampLight.intensity = 11 * (0.95 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
    }
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      touch = -1;
      releaseDie = false;
      for (const p of pend) p.waitHand = false;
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
    // ── o dado de Fogo num braseiro pendurado (o toque anotado em `clampDie`, ou o dado parado encostado) ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      let hit = touch;
      if (hit < 0) for (const p of pend) if (p.state === 'hang' && (lock < 0 || lock === p.i) && inZone(p, d.pos.x, d.pos.y, d.pos.z, d.R)) hit = p.i;
      if (hit >= 0 && gate.take()) {
        if (armed() && pend[hit].state === 'hang') ignite(pend[hit]);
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
    // ── a corda queimando, a queda, o pouso na areia ──
    for (const p of pend) {
      if (p.state === 'lit') {
        if (!p.waitHand && !ctx.paused()) p.t += dt;
        const k = Math.min(1, p.t / SALA.tempo.corda);
        p.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : p.waitHand ? ROPE : 0x5a4630);
        if (k >= 1) {
          p.state = 'fall';
          p.vy = 0;
          setRope(p, ropeFull(p) * 0.45);
        }
      } else if (p.state === 'fall') {
        p.vy -= 14 * dt;
        p.y += p.vy * dt;
        const floor = sandAt(p) - SALA.pendura;
        if (p.y <= floor) {
          p.y = floor;
          p.state = 'down';
          ctx.sfx('weightDown');
        }
      }
      if (p.state === 'down') p.y = sandAt(p) - SALA.pendura;
      p.g.position.y = SALA.pendura + p.y;
      if (p.state === 'down') {
        p.box.min.y = p.g.position.y;
        p.box.max.y = p.g.position.y + p.h;
      }
      const on = isLit(p);
      p.flame.visible = on;
      p.glow.visible = on;
      p.coal.emissive.setHex(on ? 0x6a1c08 : 0x000000);
      if (on) {
        const low = p.state === 'down';
        const tam = SALA.braseiros[p.i].tam as 'P' | 'G';
        const fw = p.r * (low ? 1.7 : 2.8);
        p.flame.scale.set(fw, low ? SALA.chamaCaida[tam] : fw * (FLAME_H / FLAME_W), 1);
        p.glow.scale.setScalar(p.r * (low ? 4 : 7));
        p.flame.material.map = kit.frame(t * 9 + p.i * 2, true);
        p.glow.material.opacity = 0.26 + 0.05 * Math.sin(t * 13 + p.i);
      }
      p.light.intensity = on ? (p.r > 0.2 ? 12 : 8) * (0.92 + 0.08 * Math.sin(t * 11 + p.i * 3)) : 0;
      p.light.pos.set(p.x, p.g.position.y + p.h + 0.3, p.z + 0.3);
    }
    const aimed = aimIdx;
    aimIdx = -1;
    for (const p of pend) if (p.state === 'hang') p.ropeMat.color.setHex(aimed === p.i ? 0xe0b878 : ROPE);
    // ── a balança e o julgamento ──
    bal.load = panLoad();
    bal.update(dt);
    if (fase === 'livre' && !solved) {
      const side = bal.dieSide();
      // (depois de um erro, o dado que ficou na bacia volta para a mão antes de qualquer julgamento novo: sem isso, o escuro repunha a sala e o
      // dado, ainda ali, mandava a Casa pesar de novo, sozinho; a s7 não tinha isso porque pedia três ignições)
      const ready = !releaseDie && pend.every((p) => p.state === 'hang' || p.state === 'down') && side !== 0 && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          readT = 0;
          fase = 'pesa';
          ft = 0;
          bal.dieFrozen = side;
          bal.show = true;
          bal.unlock();
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > SALA.tempo.pesa && bal.settled) {
        if (bal.target() !== 0) fail(2.4, T('A balança pendeu.', 'The scale tipped.', 'La balanza se inclinó.'));
        else {
          fase = 'conta';
          ft = 0;
          verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
          shown = 0;
        }
      }
    } else if (fase === 'conta') {
      ft += dt;
      const C = SALA.tempo.conta;
      while (shown < verdade.length && ft > C * (shown + 1)) {
        shown++;
        ctx.sfx('spread');
      }
      if (ft > C * (verdade.length + 1) + 0.3) {
        const leiOk = verdade.length === SALA.lei.k;
        const lisaOk = lisaTrue();
        if (leiOk && lisaOk) {
          fase = 'certo';
          solved = true;
          // (a confirmada acende também para quem não a esfregou: a Casa mostra o que ela garantia)
          lisa.reveal();
          lisaV.fill(1);
          ctx.sfx('piece');
          ctx.sfx('door');
          door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
        } else {
          pulseLei = !leiOk;
          pulseLisa = !lisaOk;
          // (a confirmada que não aconteceu vem antes: CONFIRMADO é o que a Casa garante. As legendas são da família de «O fogo escreveu
          // outra coisa.» (s6) e «A Casa contou outra coisa.» (s7): dizem qual conta falhou, não o que a tábua diz; narrador, 30/11)
          fail(2.6, lisaOk ? T('A Casa contou outra coisa.', 'The House counted something else.', 'La Casa contó otra cosa.') : T('A Casa confirmou outra coisa.', 'The House confirmed something else.', 'La Casa confirmó otra cosa.'));
        }
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99;
        // (o escuro só com o jogador aqui, DESIGN.md §133.2; quem saiu da sala no meio do erro encontra tudo reposto)
        if (ctx.here())
          ctx.blackout(2.5, () => {
            resetAll();
            releaseDie = true;
            ctx.sfx('rise');
          });
        else {
          resetAll();
          releaseDie = true;
        }
      }
    }
    // ── as escritas ──
    const ease = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, v: number, floor = 0.62) => {
      p.fire = (p.fire ?? 0) + (v - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(floor + (1 - floor) * Math.min(1, p.fire));
    };
    boatos.forEach((ins, k) => {
      const on = (fase === 'conta' || fase === 'erro' || fase === 'certo') && verdade.slice(0, shown).includes(k) ? 1 : 0;
      for (const p of ins.panels) ease(p, on);
    });
    const pz = 0.5 + 0.5 * Math.sin(clock * 9);
    lei.panels.forEach((p, j) => ease(p, solved ? 1 : pulseLei && j === 0 ? pz : 0));
    // a lisa (frotagem): escura no giz; pulsa no erro; acesa em ouro quando a Casa aceita
    lisa.panels.forEach((p) => {
      p.fire = (p.fire ?? 0) + ((solved ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(FROT + (pulseLisa ? 0.5 * pz : 0) + 0.5 * p.fire);
      p.mat.emissive.setHex(0xffb040);
      p.mat.emissiveIntensity = 0.55 * p.fire;
    });
    for (const m of lisa.extras) m.color.setScalar(pulseLisa ? 0.6 + 0.4 * pz : 1);
    ease(conf, solved ? 1 : 0, 0.5);
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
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
        verdade,
        shown,
        lisa: lisaV.map((v) => +v.toFixed(2)),
        ensino: ensinoV.map((v) => +v.toFixed(2)),
        ala: alaLit,
        pend: pend.map((p) => `${SALA.braseiros[p.i].nome}:${p.state}`),
      }),
      bowl: (i: number) => bowlC(pend[i]).toArray(),
      pan: (side: -1 | 1) => [bal.panX(side), bal.panY(side), BA.z + SALA.dado_z],
      lisa: () => [LI.x, LI.y, MO.z + 0.05],
      ensino: () => [enFace - 0.01, tabY, EN.z],
      ignite: (i: number) => armed() && pend[i].state === 'hang' && ignite(pend[i]),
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
    links: [{ id: 'bib-arquivo', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 0, dz: 1 }, y: 0, own: true, dress: dressLink }], // (da face de dentro, como os corredores da fila: o corredor cobre a espessura da parede)
    // (a arte, §136.1) pela grade no chão, a Balança do capítulo 1 lá embaixo (a caixa é a boca da grade e o poço)
    views: [{ room: 'A Balança', box: [GRADE.x0, -GRADE.fundo - 0.1, GRADE.z0, GRADE.x1, 0.05, GRADE.z1] }], // i18n-ok (o nome da sala é chave)
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#0b0a0a', near: 8, far: 30 },
    ambient: { color: 0x6c6a70, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...bal.boxes, ...pend.map((p) => p.box)],
    sockets: [...bal.sockets, { x: P23.x, y: sockY + 0.08, z: P23.z, r: 0.25 }],
    interactables,
    ambience: { size: 0.7 },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...bal.rects],
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      if (armed())
        for (const p of pend) {
          if (p.state !== 'hang') continue;
          const c = bowlC(p);
          const tt = (c.x - o.x) * dir.x + (c.y - o.y) * dir.y + (c.z - o.z) * dir.z;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + dir.x * tt - c.x, o.y + dir.y * tt - c.y, o.z + dir.z * tt - c.z);
          if (lat > p.r + 0.12) continue;
          if (lat < bt) {
            bt = lat;
            bi = p.i;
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
      for (const q of pend) {
        if (q.state !== 'hang' || (lock >= 0 && lock !== q.i)) continue;
        const c = bowlC(q);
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
      // o toque do Fogo num braseiro pendurado ou na corda dele, a cada passo (DESIGN.md §133.2)
      const d = ctx.die;
      if (touch < 0 && d.face === 3 && d.thrown && gate.ready())
        for (const q of pend) {
          if (q.state !== 'hang' || (lock >= 0 && lock !== q.i)) continue;
          if (inZone(q, p.x, p.y, p.z, R)) {
            touch = q.i;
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
    reset() {
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
      releaseDie = false;
    },
    skip() {
      // resolvida: DOIS, TRÊS e QUATRO acesos nas bacias, a balança no meio, a lisa lida, a lei e IGUAL CONFIRMADO acesos e a porta aberta
      for (const p of pend) {
        if (!SALA.solucao.set.includes(SALA.braseiros[p.i].nome)) continue;
        p.state = 'down';
        setRope(p, ropeFull(p) * 0.45);
        p.ropeMat.color.setHex(0x2a2018);
      }
      bal.load = panLoad();
      bal.dieFrozen = 1; // (o dado pesou na direita)
      bal.force(0, false);
      bal.show = true;
      lisa.reveal();
      lisaV.fill(1);
      verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
      shown = verdade.length;
      fase = 'certo';
      solved = true;
      ft = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
