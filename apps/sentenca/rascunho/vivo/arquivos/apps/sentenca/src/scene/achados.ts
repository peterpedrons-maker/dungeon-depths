// OS ACHADOS DO CAPÍTULO 2 (docs/cap2/textos.md §4 e docs/cap2/arte.md): os RELEVOS que ensinam as palavras novas antes de elas serem lidas
// (HISTORIA.md K2), e o DADO DE PEDRA (os dados que pousaram, a folha p21).
// OS RELEVOS são UMA SÉRIE: o mesmo vulto de condenado, o mesmo traço, a mesma tábua de pedra lavrada, para o jogador reconhecer a família
// ("o que alguém fez", CRIME; "o que se paga", PENA; "quem pesa um no outro", JULGAR). O vulto é o MESMO dos murais do capítulo 1 (cabeça
// quadrada, corpo de traço, o sulco escuro com a cal por cima: respiro1, respiro2, a Escadaria), só que talhado numa TÁBUA da Casa, que se
// apoia na parede (a pedra dela aparece entre os traços), e não num painel chapado.
// Regras: a tábua NÃO tem moldura em volta da palavra (moldura talhada é a marca de CONFIRMADO, gramática de puzzle); o traço é cal fosca,
// nunca dourado nem brilhante; fica longe de braseiro, placa e soquete, e a luz que a faz legível é a da sala (tocha a 1,6 m ou mais).
// As PALAVRAS embaixo da figura são do narrador: a sala as passa em `words` (nada de texto fixo aqui).
import * as THREE from 'three';
import { drawGlyph } from '../book/font';
import { glyphsOf } from '../story/lexicon';
import type { Kit } from './kit';
import { EM_PE, type Pose } from '../ui/conto/vivo';
import { braseiroCheio, chaoCheio, chapa, dePontos, falaCheia, gente, massa, tabuaCheia, tubo, vara, type Alguem } from './muralgente';
import { braseiro, muralCanvas, texturaDe, type CMassa, type MItem } from './muralgiz';
import type { Batch, PesoMats } from './peso';
import type { Box } from './types';

type Pt = [number, number];
const SULCO = '#15110f';
const CAL = '#e9e1cc'; // (a mesma cal dos relevos do capítulo 1)

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── OS DESENHOS (DESIGN.md §229): refeitos no traço do mural do Contador (`muralgiz.ts`: o boneco de ampulheta com pose, o braseiro da Casa, a
// tábua de escrita), talhados e caiados como antes (o sulco embaixo do traço; a pedra da tábua aparece entre os traços). Cada um mostra O MESMO
// de antes, nas MESMAS posições: as salas talham os rótulos e o E por cima, medindo pelo desenho de 160 × 100 (os pratos a 50/160 do meio).
// A caixa é de 64 × 40 unidades (0,4 unidade por px do desenho antigo), a 3 px por unidade: 192 × 120 px, a mesma proporção. ──
const BW = 64;
const BH = 40;
const PPU = 3;
// um glifo da língua talhado no relevo (a marca BOATO em cima da fala): o sulco e a cal, pequeno; (cx, cy) e o tamanho em unidades da caixa
function carveGlyph(g: CanvasRenderingContext2D, id: string, cx: number, cy: number, size: number) {
  const def = glyphsOf(id)[0];
  if (!def) return;
  drawGlyph(g, def, cx * PPU + 1, cy * PPU + 1, size * PPU, SULCO);
  drawGlyph(g, def, cx * PPU, cy * PPU, size * PPU, CAL);
}
// a cena do CRIME (um vulto fala, a marca BOATO em cima da fala, os outros dois apontam para ele), de pé em `foot`, com o do meio em `cx` e
// `h` de altura; devolve também onde vai a marca BOATO (talhada por cima, depois do giz)
function crimeScene(cx: number, foot: number, h: number, spread: number, mini?: Partial<Alguem>): { items: MItem[]; boato: [number, number, number] } {
  const mouthY = foot - h * 0.9;
  // os que apontam, um de cada lado, o braço esticado para ele
  const aponta = (x: number, d: 1 | -1, r: Alguem) => {
    const mao = [x + d * h * 0.42, foot - h * 0.71, -d];
    return gente(x, foot, h * 0.87, { ...EM_PE, be: [-13, 6], bd: [13, -6], inc: 2 * d, cab: 2 * d }, { rosto: d, ...r, ...(d > 0 ? { pegaD: mao, dedoD: true } : { pegaE: mao, dedoE: true }), ...mini });
  };
  return {
    items: [
      aponta(cx - spread, 1, { saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.48 }),
      aponta(cx + spread * 1.12, -1, { saia: 0.12, listras: 1, cabelo: 'curto', barba: true, cheio: 0.48 }),
      gente(cx, foot, h, { le: [-9, -4], ld: [10, 2], be: [-15, 8], bd: [16, 52], inc: 2 }, { rosto: 1, saia: 0.12, listras: 2, cabelo: 'curto', cheio: 0.74, pasmo: 0.7, ...mini }),
      falaCheia(cx + h * 0.15, mouthY + (mini ? 0 : 0.6), 1, h / 24),
    ],
    boato: [cx + h * 0.38, mouthY - h * 0.25, h * 0.56],
  };
}

export type AchadoKind = 'crime' | 'pena' | 'julgar' | 'e' | 'fazer' | 'esta' | 'esteve';
const AW = 160;
const AH = 100;
const cache = new Map<string, THREE.CanvasTexture>();
// o desenho de um achado (192 × 120 px, na proporção 160 × 100 de sempre; fundo transparente: a pedra da tábua aparece entre os traços)
export function achadoTexture(kind: AchadoKind) {
  const hit = cache.get(kind);
  if (hit) return hit;
  let items: MItem[] = [];
  let after: (g: CanvasRenderingContext2D) => void = () => {};
  if (kind === 'crime') {
    // A TÁBUA MAIS VELHA (s10): a cena grande, e a rachadura que a atravessa (só o sulco, sem cal: é a pedra que partiu)
    const sc = crimeScene(29.5, 36.6, 25, 17.5);
    items = [chaoCheio(5, 59, 36.4), ...sc.items];
    after = (g) => {
      carveGlyph(g, 'boato', ...sc.boato);
      g.fillStyle = SULCO;
      let x = Math.round(118 * 1.2);
      for (let y = 0; y < BH * PPU; y++) {
        if ((y * 7) % 5 === 0) x += (y * 13) % 3 === 0 ? -1 : 1;
        g.fillRect(x, y, y < 72 ? 2 : 1, 1);
      }
    };
  } else if (kind === 'pena') {
    // A BALANÇA GRANDE (s11): os pratos nivelados em cima do travessão. No da esquerda, o vulto curvado com a PEDRA nas costas (PENA); no da
    // direita, a tábua do CRIME, pequena, de pé no prato. (Os pratos a 12 e a 52: a sala talha `pena` e `crime` embaixo deles, e `igual` no meio)
    const mini = crimeScene(51.4, 20.8, 8.4, 4.1, { det: 13, fio: 0.34, cabeca: 1.12 });
    const paga: Pose = { le: [-26, -44], ld: [30, -22], be: [0, 0], bd: [0, 0], inc: -40, cab: 12 };
    items = [
      { v: [...massa([chapa([[25.6, 38.9], [29.6, 37], [34.4, 37], [38.4, 38.9]], 0), tubo([[32, 37.6, 0.8], [32, 25, 0.8]])], 0.7)] }, // a base, o poste
      vara([[5.6, 24], [58.4, 24]], 1.5, 0.9), // o travessão, nivelado
      { v: massa([chapa([[29.4, 27], [32, 22.4], [34.6, 27]], 0)], 0.97) }, // o fiel
      ...[12, 52].flatMap((px): CMassa[] => [vara([[px, 24], [px, 22]], 1.1, 0.8), { v: massa([chapa([[px - 8.2, 19.2], [px - 6.2, 22.5], [px + 6.2, 22.5], [px + 8.2, 19.2], [px + 6.6, 20.6], [px - 6.6, 20.6]], 0)], 0.86) }]),
      // o que paga: curvado para a esquerda, os joelhos dobrados, as mãos atrás a segurar a pedra nas costas (a massa é o que se lê de longe)
      gente(13, 21.2, 16, paga, { rosto: -1, saia: 0.1, cabelo: 'curto', cheio: 0.5, det: 23.5, fio: 0.4, pegaE: [12, 12.2, 1], pegaD: [15.4, 12.6, 1] }),
      { v: [...massa([chapa([[11, 8], [12.2, 3.6], [17.4, 1.8], [21, 4.6], [20.8, 9.4], [17.4, 12.2], [13.2, 11.6]], 0)], 0.72), { p: [[12.4, 4], [15.6, 5.8], [20.6, 4.9]], apaga: true, e: 0.4 }, { p: [[15.6, 5.8], [16.6, 11.8]], apaga: true, e: 0.4 }] },
      // a tábua do crime, de pé no prato: o campo escuro, e a cena nele
      { v: [...massa([chapa([[44.4, 21], [44.4, 5.6], [46.2, 4], [57.6, 4], [59.4, 5.6], [59.4, 21]], 0)], 0.8), { f: [[45.4, 20.6], [45.4, 6], [46.6, 5], [57.2, 5], [58.4, 6], [58.4, 20.6]], k: 0 }, { f: [[45.7, 20.6], [45.7, 6.2], [46.8, 5.3], [57, 5.3], [58.1, 6.2], [58.1, 20.6]], k: 0.2 }] },
      ...mini.items,
    ];
    after = (g) => carveGlyph(g, 'boato', mini.boato[0] + 0.6, mini.boato[1] + 0.4, mini.boato[2]);
  } else if (kind === 'e') {
    // O E (s4, a Casa das Máquinas; puzzles.md §s4): em cima, DOIS braseiros acesos, e entre eles o lugar do glifo E (a sala o talha por
    // cima, com `kit.inscribe`, para ele ir ao caderno quando o jogador olha); embaixo, separados por um friso, DOIS PARES menores, cada um
    // com o meio liso, sem o E: à esquerda um aceso e um apagado, à direita dois apagados. Lido de cima para baixo: os dois acesos = E; um só,
    // não; e dois IGUAIS também não (o par apagado mata a leitura «E = mesmo estado», que abria uma 2ª resposta na s7). Os dois braseiros de
    // cada par têm o mesmo tamanho de propósito: tamanho diferente puxaria GRANDE/PEQUENO, e a fileira de cima (iguais) passaria a ler como
    // «E = mesmo tamanho». De longe, o que separa aceso de apagado são as línguas de fogo (o apagado tem só os carvões, sem fumaça).
    items = [
      { p: [[4, 20.4], [60, 20.4]] }, // o friso
      ...braseiro(12, 18.6, 9.2, 6.6),
      ...braseiro(52, 18.6, 9.2, 6.6),
      // (os pares em 15,2 e 48,8; cada braseiro a 6 do meio do par)
      ...braseiro(15.2 - 6, 37.4, 7.6, 6.2),
      ...braseiro(15.2 + 6, 37.4, 7.6, 0),
      ...braseiro(48.8 - 6, 37.4, 7.6, 0),
      ...braseiro(48.8 + 6, 37.4, 7.6, 0),
    ];
  } else if (kind === 'fazer') {
    // FAZER (s9, o alto do elevador; docs/PENSAMENTOS_CAP1-3.md §4): um braseiro aceso no meio e um vulto de cada lado, virados para ele. O da
    // esquerda FALA (os três riscos da boca, o desenho da estela dos Banhos Secos e da tábua do CRIME; os braços caídos); o da direita FAZ (a
    // boca fechada, o braço estendido para o fogo, como os do relevo do pátio dos Nichos). Um fogo só para os dois. (Os vultos a 12 e a 52: a
    // sala talha `dizer` e `fazer` embaixo deles, e `igual` no meio)
    const h = 28;
    items = [
      chaoCheio(3, 61, 37.4),
      braseiroCheio(32, 37.6, 12.5, 11.5),
      gente(12, 37.6, h, { ...EM_PE, be: [-13, 4], bd: [12, 10] }, { rosto: 1, saia: 0.12, listras: 2, cabelo: 'curto', barba: true, cheio: 0.48, pasmo: 0.7 }),
      falaCheia(17, 13, 1, 1.15),
      gente(52, 37.6, h, { le: [-11, -2], ld: [9, 4], be: [0, 0], bd: [13, -6], inc: -6 }, { rosto: -1, saia: 0.27, listras: 2, cabelo: 'tranca', cheio: 0.66, pegaE: [40.4, 19.6, 1] }),
    ];
  } else if (kind === 'esta' || kind === 'esteve') {
    // MEMÓRIA (cap. 5, s9; docs/cap5/textos.md §12.2): o mesmo banco duas vezes. Num, o vulto sentado, inteiro; no outro, o banco vazio, e o vulto só em
    // pontos fundos, sem traço, no mesmo lugar. (A sala talha a frase embaixo de cada um: muda uma coisa no desenho e uma na frase)
    const h = 34;
    const [x, gy] = [29, 37.6];
    const vulto = gente(x, gy, h, { le: [80, 2], ld: [86, 6], be: [0, 0], bd: [0, 0], inc: 3, cab: 5 }, { rosto: 1, saia: 0.11, listras: 1, cabelo: 'curto', cheio: 0.5, ombros: 0.86, pegaE: [37, 25.6, -1], pegaD: [39.4, 25.2, -1] });
    const banco = [vara([[22.5, 30], [22.5, 37]], 1.7, 0.6), vara([[42, 30], [42, 37]], 1.7, 0.6), vara([[18.6, 29.2], [45.6, 29.2]], 1.9, 0.86)];
    items = [chaoCheio(8, 56, 37.2), ...banco, kind === 'esta' ? vulto : dePontos(vulto, x, gy, h, 1.95, 0.5)];
  } else {
    // JULGAR (s18): a balança cujo poste e travessão SÃO o glifo (a cruz com um ponto em cada ponta). Num prato, um vulto de pé; no outro,
    // uma tábua de sentença (riscos de escrita). Atrás, um Contável feito de pontos, com a mão no poste
    // o Contável, atrás do poste (à direita, mais baixo, meio encoberto pelo travessão), feito de pontos, com o braço até o poste
    const contavel = gente(39.8, 37.2, 15.6, { le: [-10, -4], ld: [10, 4], be: [0, 0], bd: [12, 6], inc: -3 }, { saia: 0.12, det: 23.5, pegaE: [32.6, 28.6, 1] });
    items = [
      { v: massa([tubo([[32, 4.8, 0.75], [32, 36.4, 0.75]]), tubo([[11.2, 20, 0.75], [52.8, 20, 0.75]]), tubo([[27, 37.7, 0.7], [37, 37.7, 0.7]])], 0.6) }, // o poste, o travessão, a base
      ...[16, 48].flatMap((px): CMassa[] => [vara([[px, 19.6], [px, 18]], 1.1, 0.8), { v: massa([chapa([[px - 6.6, 15.4], [px - 4.8, 18.7], [px + 4.8, 18.7], [px + 6.6, 15.4], [px + 5.2, 16.8], [px - 5.2, 16.8]], 0)], 0.86) }]),
      gente(16, 17.6, 15.4, EM_PE, { rosto: 0, saia: 0.12, listras: 1, cabelo: 'curto', cheio: 0.5, det: 14, fio: 0.34 }),
      tabuaCheia(43.6, 52.4, 17.4, 14.4, [1, 1, 0.8]),
      dePontos(contavel, 39.8, 37.2, 15.6, 1.05, 0.36, 23.5),
      // os quatro pontos das pontas da cruz
      ...([[32, 4], [10.4, 20], [53.6, 20], [32, 36.8]] as const).map(([x, y]): CMassa => ({ v: [{ dot: [x, y, 1.65], t: -2 }, { dot: [x, y, 1.15] }] })),
    ];
  }
  const cv = muralCanvas(items, { w: BW, h: BH, ppu: PPU, seed: 31 + kind.length * 7 + kind.charCodeAt(0), fundo: 'nada', sulco: true, tone: 1, traco: 3, campo: kind === 'e' ? 0 : 0.6 });
  after(cv.getContext('2d')!);
  const t = texturaDe(cv, true);
  cache.set(kind, t);
  return t;
}

// A TÁBUA DO ACHADO, encostada numa parede: pedra lavrada (a mesma das vigas: é coisa da Casa) com a capa por cima, o relevo na face e, se a
// sala pedir, a frase embaixo (as palavras vêm da sala). (x, y, z) = o meio do DESENHO, na face da parede; (nx, nz) = para onde a parede olha;
// `w` = a largura do desenho (a altura sai da proporção 160 × 100).
// Devolve a inscrição (ou null), a caixa do dado e o retângulo do jogador.
export function achadoRelief(
  kit: Kit,
  b: Batch,
  m: PesoMats,
  kind: AchadoKind,
  o: { x: number; y: number; z: number; nx: number; nz: number; w?: number; words?: string[]; wordSize?: number; age?: number; seed?: number; tone?: number },
) {
  const w = o.w ?? 1.7;
  const h = (w * AH) / AW;
  const D = 0.12; // (a tábua sai 12 cm da parede)
  const ry = Math.atan2(o.nx, o.nz);
  const words = o.words ?? [];
  const lab = words.length ? (o.wordSize ?? 0.26) + 0.24 : 0;
  const y0 = o.y - h / 2 - 0.12 - lab;
  const y1 = o.y + h / 2 + 0.12;
  const W = w + 0.28;
  // (a tábua e a capa no lote; girar uma caixa de pedra pela normal: W no comprimento da parede, D para fora)
  const along = (sx: number, sd: number) => (o.nx ? [sd, sx] : [sx, sd]) as [number, number];
  const [tw, td] = along(W, D);
  b.stone(tw, y1 - y0, td, m.dressed, o.x + (o.nx * D) / 2, (y0 + y1) / 2, o.z + (o.nz * D) / 2);
  const [cw, cd] = along(W + 0.16, D + 0.12);
  b.stone(cw, 0.12, cd, m.dressed, o.x + (o.nx * (D + 0.12)) / 2, y1 + 0.06, o.z + (o.nz * (D + 0.12)) / 2);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    // (`tone`: quanto da luz a cal reflete; numa sala clara ou perto de uma chama, a cal inteira pegava o laranja e o brilho do pós-processo e lia
    // como escrita acesa: a sala baixa o tom, como a palavra apagada da balança, §127.1)
    new THREE.MeshLambertMaterial({ map: achadoTexture(kind), color: new THREE.Color(o.tone ?? 1, o.tone ?? 1, o.tone ?? 1), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
  );
  face.position.set(o.x + o.nx * (D + 0.004), o.y, o.z + o.nz * (D + 0.004));
  face.rotation.y = ry;
  kit.group.add(face);
  const ins = words.length
    ? kit.inscribe({ words, x: o.x + o.nx * (D + 0.005), y: o.y - h / 2 - 0.1 - (o.wordSize ?? 0.26) / 2, z: o.z + o.nz * (D + 0.005), nx: o.nx, nz: o.nz, size: o.wordSize ?? 0.26, age: o.age ?? 0.35, seed: o.seed ?? 211 })
    : null;
  const hx = o.nx ? D + 0.12 : W / 2 + 0.08;
  const hz = o.nx ? W / 2 + 0.08 : D + 0.12;
  const cx = o.x + (o.nx * hx) / 2;
  const cz = o.z + (o.nz * hz) / 2;
  const ex = o.nx ? hx / 2 : hx;
  const ez = o.nx ? hz : hz / 2;
  const box: Box = { min: new THREE.Vector3(cx - ex, y0, cz - ez), max: new THREE.Vector3(cx + ex, y1 + 0.12, cz + ez) };
  return { ins, box, rect: [cx - ex, cz - ez, cx + ex, cz + ez] as [number, number, number, number] };
}

// O DADO DE PEDRA (os dados que pousaram; a folha p21 fica ao lado de um): do tamanho do dado do jogador, de pedra clara e gasta, com os
// pontos fundos e SEM ROSTO ("frio, sem rosto"). Um pouco torto no chão (o chão é que é torto). Faces opostas somam sete, como as do dado.
let dieMats: THREE.MeshLambertMaterial[] | null = null;
export function stoneDie(kit: Kit, x: number, y: number, z: number, ry = 0, size = 0.3) {
  if (!dieMats) {
    const P: Record<number, Pt[]> = { 1: [[8, 8]], 2: [[4, 4], [12, 12]], 3: [[4, 4], [8, 8], [12, 12]], 4: [[4, 4], [12, 4], [4, 12], [12, 12]], 5: [[4, 4], [12, 4], [8, 8], [4, 12], [12, 12]], 6: [[4, 4], [12, 4], [4, 8], [12, 8], [4, 12], [12, 12]] };
    const face = (n: number, seed: number) =>
      new THREE.MeshLambertMaterial({
        map: canvasTex(16, 16, (g) => {
          g.fillStyle = '#8a918a';
          g.fillRect(0, 0, 16, 16);
          // gasto: lascas e poros, e a quina escura (a sujeira que entra nos cantos)
          for (let i = 0; i < 14; i++) {
            g.fillStyle = (i + seed) % 3 ? '#767e78' : '#a0a69e';
            g.fillRect((i * 7 + seed * 5) % 16, (i * 11 + seed * 3) % 16, 1, 1);
          }
          g.strokeStyle = '#3e4440';
          g.strokeRect(0.5, 0.5, 15, 15);
          for (const [px, py] of P[n]) {
            g.fillStyle = '#121615';
            g.fillRect(px - 1, py - 1, 3, 3);
            g.fillStyle = '#5a615c'; // (a borda de baixo do furo pega luz)
            g.fillRect(px - 1, py + 2, 3, 1);
          }
        }),
      });
    dieMats = [face(3, 1), face(4, 2), face(5, 3), face(2, 4), face(1, 5), face(6, 6)];
  }
  const d = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), dieMats);
  d.position.set(x, y + size / 2 - 0.01, z);
  d.rotation.set(0.04, ry, -0.03);
  d.castShadow = true;
  kit.add(d, false);
  kit.contact(x, z, size * 2.2, size * 2.2, y);
  return d;
}
