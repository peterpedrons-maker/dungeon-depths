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
import type { Batch, PesoMats } from './peso';
import type { Box } from './types';

export type Pt = [number, number];
const SULCO = '#15110f';
const CAL = '#e9e1cc'; // (a mesma cal dos relevos do capítulo 1)

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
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

// o talho: o sulco escuro (deslocado um pixel para baixo e para a direita: a sombra do corte) e a cal por cima
export function carve(g: CanvasRenderingContext2D, paths: Pt[][], w = 2) {
  for (const [color, lw, d] of [[SULCO, w + 2, 1], [CAL, w, 0]] as [string, number, number][]) {
    g.strokeStyle = color;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const p of paths) {
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x + d, y + d) : g.moveTo(x + d, y + d)));
      g.stroke();
    }
  }
}
// um BLOCO talhado (uma pedra carregada): o fundo rebaixado, escuro, e a borda de cal
function block(g: CanvasRenderingContext2D, pts: Pt[]) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = '#3a3630';
  g.fill();
  carve(g, [[...pts, pts[0]]], 2);
}
// pontos talhados (o Contável é feito de pontos, como os ecos e o Contador: DIRECAO_DE_ARTE.md §10)
function dots(g: CanvasRenderingContext2D, pts: Pt[], s = 2) {
  for (const [color, d, e] of [[SULCO, 1, 1], [CAL, 0, 0]] as [string, number, number][]) {
    g.fillStyle = color;
    for (const [x, y] of pts) g.fillRect(Math.round(x - s / 2) + d, Math.round(y - s / 2) + d, s + e, s + e);
  }
}
// um glifo da língua talhado no relevo (a marca BOATO em cima da fala): o sulco e a cal, pequeno
export function carveGlyph(g: CanvasRenderingContext2D, id: string, cx: number, cy: number, size: number) {
  const def = glyphsOf(id)[0];
  if (!def) return;
  drawGlyph(g, def, cx + 1, cy + 1, size, SULCO);
  drawGlyph(g, def, cx, cy, size, CAL);
}

// O VULTO (o condenado da série): de pé em (x, pé), escala s (1 = 38 px de altura, como nos murais do capítulo 1). `arm`: para onde vai a mão,
// relativa ao ombro (pode ser mais de um braço); `lean`: o tronco inclinado (px no ombro)
export function vulto(x: number, foot: number, s = 1, o: { arm?: Pt[]; lean?: number } = {}): Pt[][] {
  const k = (v: number) => v * s;
  const head = foot - k(38);
  const lean = o.lean ?? 0;
  const sh: Pt = [x + lean * 0.7, foot - k(31)];
  const hip: Pt = [x, foot - k(12)];
  const hs = k(3);
  const hx = x + lean;
  const out: Pt[][] = [
    [[hx - hs, head], [hx + hs, head], [hx + hs, head + 2 * hs], [hx - hs, head + 2 * hs], [hx - hs, head]],
    [[hx, head + 2 * hs], hip],
    [hip, [x - k(5), foot]],
    [hip, [x + k(5), foot]],
  ];
  for (const [ax, ay] of o.arm ?? []) out.push([sh, [sh[0] + k(ax), sh[1] + k(ay)]]);
  return out;
}
// a fala: três traços curtos que saem da boca para o lado `dir`
const fala = (x: number, y: number, dir: number, s = 1): Pt[][] => [
  [[x, y - 3 * s], [x + dir * 7 * s, y - 6 * s]],
  [[x, y], [x + dir * 8 * s, y]],
  [[x, y + 3 * s], [x + dir * 7 * s, y + 6 * s]],
];
// a cena do CRIME (um vulto fala, a marca BOATO em cima da fala, os outros apontam para ele), num retângulo (x0, y0)-(x1, y1) do desenho
function crimeScene(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w = 2) {
  const W = x1 - x0;
  const H = y1 - y0;
  const s = H / 60;
  const foot = y1 - 2 * s;
  const cx = x0 + W * 0.44;
  carve(g, vulto(cx, foot, s * 1.15, { arm: [[7, 4]] }), w);
  const mouthY = foot - 38 * s * 1.15 + 4 * s;
  carve(g, fala(cx + 5 * s, mouthY, 1, s), Math.max(1, w - 1));
  carveGlyph(g, 'boato', cx + 15 * s, mouthY - 13 * s, 30 * s);
  // os que apontam (um de cada lado; o da direita, mais perto, aponta por cima da fala)
  carve(g, vulto(x0 + W * 0.12, foot, s, { arm: [[13, 3]] }), w);
  carve(g, vulto(x0 + W * 0.86, foot, s, { arm: [[-14, 1]] }), w);
}

// um BRASEIRO talhado (o do relevo do E, s4): o pé, a haste, a bacia e a borda; aceso, três línguas de fogo saem da borda (o traço é cal fosca,
// como todo o relevo: nada de dourado, que é a gramática da escrita acesa); apagado, só os carvões na bacia, sem fumaça (fumaça leria como aceso)
function brazierCarving(g: CanvasRenderingContext2D, cx: number, base: number, lit: boolean, s = 1) {
  const k = (v: number) => v * s;
  carve(g, [
    [[cx - k(8), base], [cx + k(8), base]],
    [[cx, base], [cx, base - k(7)]],
    [[cx - k(12), base - k(15)], [cx - k(7), base - k(7)], [cx + k(7), base - k(7)], [cx + k(12), base - k(15)]],
    [[cx - k(13), base - k(15)], [cx + k(13), base - k(15)]],
  ]);
  if (lit) {
    carve(g, [
      [[cx - k(7), base - k(16)], [cx - k(9), base - k(21)], [cx - k(5), base - k(26)]],
      [[cx, base - k(16)], [cx - k(2), base - k(23)], [cx + k(1), base - k(31)]],
      [[cx + k(7), base - k(16)], [cx + k(9), base - k(21)], [cx + k(5), base - k(25)]],
    ]);
  } else dots(g, [[cx - k(6), base - k(17)], [cx - k(1), base - k(18)], [cx + k(4), base - k(17)], [cx + k(8), base - k(17)]], 2);
}

export type AchadoKind = 'crime' | 'pena' | 'julgar' | 'e';
const AW = 160;
const AH = 100;
const cache = new Map<string, THREE.CanvasTexture>();
// o desenho de um achado (160 × 100 px, fundo transparente: a pedra da tábua aparece entre os traços)
export function achadoTexture(kind: AchadoKind) {
  const hit = cache.get(kind);
  if (hit) return hit;
  const t = canvasTex(AW, AH, (g) => {
    g.clearRect(0, 0, AW, AH);
    if (kind === 'crime') {
      // A TÁBUA MAIS VELHA (s10): a cena grande, e a rachadura que a atravessa (só o sulco, sem cal: é a pedra que partiu)
      crimeScene(g, 14, 8, 150, 94, 2);
      g.fillStyle = SULCO;
      let x = 118;
      for (let y = 0; y < AH; y++) {
        if ((y * 7) % 5 === 0) x += (y * 13) % 3 === 0 ? -1 : 1;
        g.fillRect(x, y, y < 60 ? 2 : 1, 1);
      }
    } else if (kind === 'pena') {
      // A BALANÇA GRANDE (s11): pratos nivelados em cima do travessão. No da esquerda, o vulto curvado com a pedra nas costas (PENA); no da
      // direita, a tábua do CRIME, pequena, de pé no prato
      carve(g, [[[66, 96], [94, 96]], [[80, 96], [80, 66]], [[74, 66], [86, 66], [80, 59], [74, 66]], [[14, 60], [146, 60]]], 3);
      for (const px of [30, 130]) carve(g, [[[px, 60], [px, 55]], [[px - 19, 48], [px - 15, 55], [px + 15, 55], [px + 19, 48]]], 2);
      // o que paga: curvado para a esquerda, os joelhos dobrados, a PEDRA nas costas (um bloco cheio, escuro, de borda talhada: a massa é o
      // que se lê de longe; só o contorno virava uma letra) e a mão segurando a quina dela
      block(g, [[21, 19], [41, 15], [44, 33], [24, 36]]);
      carve(g, [
        [[18, 36], [34, 41]],
        [[12, 33], [18, 33], [18, 39], [12, 39], [12, 33]],
        [[34, 41], [38, 47], [35, 53]],
        [[34, 41], [29, 47], [27, 53]],
        [[22, 37], [21, 30], [23, 27]],
      ]);
      // a tábua do crime, de pé no prato
      carve(g, [[[115, 15], [145, 15], [145, 52], [115, 52], [115, 15]]], 2);
      crimeScene(g, 117, 20, 143, 50, 1);
    } else if (kind === 'e') {
      // O E (s4, a Casa das Máquinas; puzzles.md §s4): em cima, DOIS braseiros acesos, e entre eles o lugar do glifo E (a sala o talha por
      // cima, com `kit.inscribe`, para ele ir ao caderno quando o jogador olha); embaixo, separados por um friso, DOIS PARES menores, cada um
      // com o meio liso, sem o E: à esquerda um aceso e um apagado, à direita dois apagados. Lido de cima para baixo: os dois acesos = E; um só,
      // não; e dois IGUAIS também não (o par apagado mata a leitura «E = mesmo estado», que abria uma 2ª resposta na s7). Os dois braseiros de
      // cada par têm o mesmo tamanho de propósito: tamanho diferente puxaria GRANDE/PEQUENO, e a fileira de cima (iguais) passaria a ler como
      // «E = mesmo tamanho».
      carve(g, [[[10, 51], [150, 51]]], 1);
      brazierCarving(g, 30, 45, true);
      brazierCarving(g, 130, 45, true);
      // (0,78: o maior que cabe; de longe, da entrada do patamar, o que separa aceso de apagado são as línguas de fogo, e elas somem antes do resto)
      const S = 0.78;
      const PAR = 15; // (cada braseiro a 15 px do meio do par: ~10 px de pedra lisa entre os dois e ~34 px entre os pares; os pares em x 38 e 122)
      for (const [mx, a, b] of [[38, true, false], [122, false, false]] as [number, boolean, boolean][]) {
        brazierCarving(g, mx - PAR, 92, a, S);
        brazierCarving(g, mx + PAR, 92, b, S);
      }
    } else {
      // JULGAR (s18): a balança cujo poste e travessão SÃO o glifo (a cruz com um ponto em cada ponta). Num prato, um vulto de pé; no outro,
      // uma tábua de sentença (riscos de escrita). Atrás, um Contável feito de pontos, com a mão no poste
      carve(g, [[[80, 12], [80, 90]], [[28, 50], [132, 50]], [[68, 94], [92, 94]]], 3);
      dots(g, [[80, 10], [26, 50], [134, 50], [80, 92]], 5);
      for (const px of [40, 120]) carve(g, [[[px, 50], [px, 46]], [[px - 15, 40], [px - 12, 46], [px + 12, 46], [px + 15, 40]]], 2);
      carve(g, vulto(40, 44, 0.78, { arm: [[-6, 9], [6, 9]] }));
      carve(g, [[[110, 14], [130, 14], [130, 44], [110, 44], [110, 14]]], 2);
      carve(g, [[[114, 21], [126, 21]], [[114, 27], [126, 27]], [[114, 33], [123, 33]]], 1);
      // o Contável, atrás do poste (à direita, mais baixo, meio encoberto pelo travessão): cabeça, tronco, pernas e o braço até o poste
      const C: Pt[] = [];
      for (const [x, y] of [[100, 58], [104, 58], [100, 62], [104, 62]] as Pt[]) C.push([x, y]);
      for (let y = 67; y <= 79; y += 4) C.push([102, y]);
      for (const [x, y] of [[99, 83], [96, 87], [93, 91], [105, 83], [108, 87], [111, 91]] as Pt[]) C.push([x, y]);
      for (const [x, y] of [[98, 69], [94, 70], [90, 71], [86, 72]] as Pt[]) C.push([x, y]);
      dots(g, C, 2);
    }
  });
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
