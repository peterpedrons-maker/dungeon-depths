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
import { drawGlyph } from '/home/user/dungeon-depths/apps/sentenca/src/book/font';
import { glyphsOf } from '/home/user/dungeon-depths/apps/sentenca/src/story/lexicon';
import type { Kit } from '/home/user/dungeon-depths/apps/sentenca/src/scene/kit';
import { braseiro, circle, fala, ground, hatch, muralCanvas, person, tabua, type CItem } from './muralgiz';
import type { Batch, PesoMats } from '/home/user/dungeon-depths/apps/sentenca/src/scene/peso';
import type { Box } from '/home/user/dungeon-depths/apps/sentenca/src/scene/types';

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
function crimeScene(cx: number, foot: number, h: number, spread: number): { items: CItem[]; boato: [number, number, number] } {
  const mouthY = foot - h * 0.9;
  return {
    items: [
      ...person(cx, foot, h, { la: [16, 6], ra: [46, 70] }),
      ...fala(cx + h * 0.13, mouthY, 1, h / 24),
      // os que apontam, um de cada lado, o braço esticado para ele
      ...person(cx - spread, foot, h * 0.87, { la: [14, 6], ra: [82, 84], skirt: true }),
      ...person(cx + spread * 1.12, foot, h * 0.87, { la: [84, 80], ra: [14, 6] }),
    ],
    boato: [cx + h * 0.38, mouthY - h * 0.25, h * 0.56],
  };
}

// uma figura miúda: tudo no traço fino (no traço comum, um vulto de 12 unidades vira borrão)
const fino = (items: CItem[]): CItem[] => items.map((it) => ('p' in it ? { ...it, w: 1 as const } : it));

export type AchadoKind = 'crime' | 'pena' | 'julgar' | 'e' | 'fazer' | 'esta' | 'esteve';
const AW = 160;
const AH = 100;
const cache = new Map<string, THREE.CanvasTexture>();
// o desenho de um achado (192 × 120 px, na proporção 160 × 100 de sempre; fundo transparente: a pedra da tábua aparece entre os traços)
export function achadoTexture(kind: AchadoKind) {
  const hit = cache.get(kind);
  if (hit) return hit;
  let items: CItem[] = [];
  let after: (g: CanvasRenderingContext2D) => void = () => {};
  if (kind === 'crime') {
    // A TÁBUA MAIS VELHA (s10): a cena grande, e a rachadura que a atravessa (só o sulco, sem cal: é a pedra que partiu)
    const sc = crimeScene(29.5, 36.6, 25, 17.5);
    items = [...ground(5, 59, 36.6), ...sc.items];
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
    const pedra: number[][] = [[5.6, 9.4], [13.6, 6.6], [16.2, 13.4], [8.2, 16.2]];
    const mini = crimeScene(51.4, 20.8, 8.4, 4.1);
    items = [
      { p: [[26.4, 38.6], [29.8, 37.4], [34.2, 37.4], [37.6, 38.6]], w: 3 }, // a base
      { p: [[32, 37.4], [32, 26.4]], w: 3 }, // o poste
      { p: [[29.6, 26.6], [32, 23], [34.4, 26.6], [29.6, 26.6]] }, // o fiel
      { p: [[5.6, 24], [58.4, 24]], w: 3 }, // o travessão, nivelado
      { dot: [5.6, 24, 0.7] },
      { dot: [58.4, 24, 0.7] },
      ...[12, 52].flatMap((px): CItem[] => [{ p: [[px, 24], [px, 22.4]] }, { p: [[px - 8, 19.4], [px - 6.2, 22.2], [px + 6.2, 22.2], [px + 8, 19.4]], c: true, w: 3 }]),
      // o que paga: curvado para a esquerda, os joelhos dobrados, a pedra nas costas (um bloco riscado: a massa é o que se lê de longe)
      ...fino(person(13.2, 21.6, 13, { lean: -34, la: [70, 150], ra: [20, 30], ll: [34, -20], rl: [30, -24] })),
      { p: [...pedra, pedra[0]], w: 3 },
      ...hatch(pedra, 2.3, 58, 0.6),
      // a tábua do crime, de pé no prato
      { p: [[44.6, 21.8], [44.6, 6.6], [46, 5.2], [57.6, 5.2], [59, 6.6], [59, 21.8]], w: 3 },
      ...fino(mini.items),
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
    items = [
      ...ground(3, 61, 37.6),
      ...braseiro(32, 37.6, 12, 11.5),
      ...person(12, 37.6, 25, { la: [14, 6], ra: [16, 6] }),
      ...fala(15.6, 15, 1, 1.25),
      ...person(52, 37.6, 25, { lean: -6, la: [70, 86], ra: [14, 6] }),
    ];
  } else if (kind === 'esta' || kind === 'esteve') {
    // MEMÓRIA (cap. 5, s9; docs/cap5/textos.md §12.2): o mesmo banco duas vezes. Num, o vulto sentado, inteiro; no outro, o banco vazio, e o vulto só em
    // pontos fundos, sem traço, no mesmo lugar. (A sala talha a frase embaixo de cada um: muda uma coisa no desenho e uma na frase)
    const banco: CItem[] = [{ p: [[19, 27], [45, 27]], w: 3 }, { p: [[22, 27], [22, 37]], w: 3 }, { p: [[42, 27], [42, 37]], w: 3 }];
    const vulto: number[][][] = [circle(30, 8.4, 2.6, 2.9, 9), [[30, 11.4], [30, 13.4]], [[25.8, 13.4], [34.2, 13.4], [30, 20], [25.8, 13.4]], [[30, 20], [26.8, 25.4], [33.2, 25.4], [30, 20]], [[34.2, 13.4], [36.4, 18.6], [39, 23.4]], [[25.8, 13.4], [25, 19], [29, 23.4]], [[32.6, 25.4], [39.4, 25.6], [39.8, 37], [42, 37]], [[30.4, 25.4], [36, 25.8], [36.2, 37], [38.2, 37]]];
    const pontos = vulto.flatMap((l): CItem[] => {
      const o: CItem[] = [];
      let falta = 0;
      for (let i = 0; i + 1 < l.length; i++) {
        const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]);
        for (; falta <= d; falta += 2.3) o.push({ dot: [l[i][0] + ((l[i + 1][0] - l[i][0]) * falta) / d, l[i][1] + ((l[i + 1][1] - l[i][1]) * falta) / d, 0.45] });
        falta -= d;
      }
      return o;
    });
    items = [...ground(8, 56, 37.2), ...banco, ...(kind === 'esta' ? vulto.map((p): CItem => ({ p, w: 2 })) : pontos)];
  } else {
    // JULGAR (s18): a balança cujo poste e travessão SÃO o glifo (a cruz com um ponto em cada ponta). Num prato, um vulto de pé; no outro,
    // uma tábua de sentença (riscos de escrita). Atrás, um Contável feito de pontos, com a mão no poste
    const C: Pt[] = [];
    for (const [x, y] of [[100, 58], [104, 58], [100, 62], [104, 62]] as Pt[]) C.push([x, y]);
    for (let y = 67; y <= 79; y += 4) C.push([102, y]);
    for (const [x, y] of [[99, 83], [96, 87], [93, 91], [105, 83], [108, 87], [111, 91]] as Pt[]) C.push([x, y]);
    for (const [x, y] of [[98, 69], [94, 70], [90, 71], [86, 72]] as Pt[]) C.push([x, y]);
    items = [
      { p: [[32, 4.8], [32, 36]], w: 3 }, // o poste
      { p: [[11.2, 20], [52.8, 20]], w: 3 }, // o travessão
      { p: [[27.2, 37.6], [36.8, 37.6]], w: 3 }, // a base
      // os quatro pontos das pontas da cruz
      { dot: [32, 4, 1.05] },
      { dot: [10.4, 20, 1.05] },
      { dot: [53.6, 20, 1.05] },
      { dot: [32, 36.8, 1.05] },
      ...[16, 48].flatMap((px): CItem[] => [{ p: [[px, 20], [px, 18.4]] }, { p: [[px - 6.2, 15.8], [px - 4.8, 18.4], [px + 4.8, 18.4], [px + 6.2, 15.8]], c: true, w: 3 }]),
      ...fino(person(16, 17.8, 12.6, { la: [24, 10], ra: [24, 10] })),
      ...tabua(43.8, 52.2, 17.8, 12.6, 3),
      // o Contável, atrás do poste (à direita, mais baixo, meio encoberto pelo travessão): cabeça, tronco, pernas e o braço até o poste
      ...C.map(([x, y]): CItem => ({ dot: [x * 0.4, y * 0.4, 0.42] })),
    ];
  }
  const cv = muralCanvas(items, { w: BW, h: BH, ppu: PPU, seed: 31 + kind.length * 7 + kind.charCodeAt(0), fundo: 'nada', sulco: true, tone: 1, traco: 3 });
  after(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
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
