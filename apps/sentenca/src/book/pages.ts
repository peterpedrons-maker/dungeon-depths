import { FACES } from '../faces';
import type { DiaryState, Stroke } from '../story/diary';
import { TEXTS } from '../story/texts';
import { ADV, drawCentered, drawGlyph, drawStrokes, drawText, drawWord, INK_TIP, LINE, plot, textWidth, wrap, type InkPlan } from './font';
import { CELL_H, CELL_W, getWorld, onFloor, shortRoom, type MapRoom } from '../story/worldmap';
import { T, tx } from '../i18n';
import { ROOM_NAMES, roomTitle } from '../story/roomnames';
import { faceWord } from '../story/faceglyph';
import { heardParts, quadro, type Conv } from '../story/conversas';
import { chapter } from '../story/chapters';

// o que o caderno escreve por conta própria (títulos, índice) e a letra DELA nas páginas vazias, nos três idiomas (src/i18n.ts). As páginas são
// estreitas (16 letras por linha): as traduções foram medidas para caber
// os andares do mapa: térreo (T) e subsolo (S); em inglês G(round) e B(asement), em espanhol B(aja) e S(ótano)
const FLOORS: Record<string, ReturnType<typeof T>> = { T: T('T', 'G', 'B'), S: T('S', 'B', 'S'), F: T('S2', 'B2', 'S2'), G: T('S3', 'B3', 'S3'), H: T('S4', 'B4', 'S4'), K: T('S5', 'B5', 'S5'), L: T('S6', 'B6', 'S6'), M: T('S7', 'B7', 'S7'), '2': T('2', '2', '2') };
const floorLabel = (k: string) => (FLOORS[k] ? tx(FLOORS[k]) : k);

const P = {
  notebook: T('CADERNO', 'NOTEBOOK', 'CUADERNO'),
  saw: T('O que eu vi.', 'What I saw.', 'Lo que vi.'),
  think: T('O que eu acho.', 'What I think.', 'Lo que creo.'),
  index: T('ÍNDICE', 'INDEX', 'ÍNDICE'),
  hers: T('Dela', 'Hers', 'De ella'),
  leaves: T('Folhas', 'Pages', 'Hojas'),
  symbols: T('Símbolos', 'Symbols', 'Símbolos'),
  faces: T('Faces', 'Faces', 'Caras'),
  texts: T('Textos', 'Texts', 'Textos'),
  map: T('Mapa', 'Map', 'Mapa'),
  notes: T('Notas', 'Notes', 'Notas'),
  gems: T('Gemas', 'Gems', 'Gemas'),
  // as CONVERSAS (DESIGN.md §232): o que o Escrivão e o dado disseram, lugar por lugar
  talks: T('Conversas', 'Talks', 'Charlas'),
  TALKS: T('CONVERSAS', 'TALKS', 'CHARLAS'),
  // a CÓPIA a lápis da frase que ele estava lendo (DESIGN.md §101)
  copy: T('Cópia', 'Copy', 'Copia'),
  COPY: T('CÓPIA', 'COPY', 'COPIA'),
  wall: T('parede', 'wall', 'pared'),
  chalk: T('a giz', 'in chalk', 'a tiza'),
  fromTalk: T('da conversa', 'from a talk', 'de una charla'),
  tapSym: T('toque num símbolo', 'tap a symbol', 'toca un símbolo'),
  toNote: T('para anotar', 'to take notes', 'para anotar'),
  putAway: T('Guardar', 'Put away', 'Guardar'),
  SYMBOLS: T('SÍMBOLOS', 'SYMBOLS', 'SÍMBOLOS'),
  sawLow: T('o que eu vi', 'what I saw', 'lo que vi'),
  seenIn: T('VI EM', 'SEEN IN', 'LO VI EN'),
  aPlace: T('um lugar', 'a place', 'un lugar'),
  whatI: T('O QUE EU ACHO QUE', 'WHAT I THINK', 'LO QUE CREO QUE'),
  means: T('SIGNIFICA', 'IT MEANS', 'SIGNIFICA'),
  thinkDots: T('o que eu acho…', 'what I think…', 'lo que creo…'),
  sawDot: T('o que eu vi.', 'what I saw.', 'lo que vi.'),
  thinkDot: T('o que eu acho.', 'what I think.', 'lo que creo.'),
  FACES: T('FACES', 'FACES', 'CARAS'),
  TEXTS: T('TEXTOS', 'TEXTS', 'TEXTOS'),
  whole: T('frases inteiras, quando eu achar', 'whole sentences, when I find them', 'frases enteras, cuando las encuentre'),
  by: T('de', 'by', 'de'),
  NOTES: T('ANOTAÇÕES', 'NOTES', 'APUNTES'),
};
import { glyphsOf, LEX } from '../story/lexicon';
import { HER_NOTES, HER_PAGES as HER_ALL, HER_RELATO } from '../story/herpages';
import { ROOM_AUTOS } from '../story/autos';
import { CAMINHO } from '../scene/plan';
// (só as folhas que já existem no jogo: as que ainda não foram escritas não aparecem como buracos nem contam no índice)
const HER_PAGES = HER_ALL.filter((p) => p.body.length > 0);

// Páginas do diário, desenhadas em pixels no próprio papel (nada de interface por cima do livro).
export const PW = 132;
export const PH = 176;
const INK = '#3a2214';
const INK2 = '#7a5030';
const INK_LEVE = '#5c3b24'; // a tinta dos símbolos que não estão escolhidos na lista
const RED = '#a8321a';
const GOLD = '#a87a28';
const STAMP_BLUE = '#2c4a7a';
const HILITE = '#f6d9a0';
const SKY = '#eef1ea'; // o céu visto por um furo do teto (no mapa)
const SEPIA = '#8a5a34'; // a tinta DELA (a que veio antes): sépia desbotada
const PENCIL = 'rgba(70,58,48,0.2)';
const LAPIS = '#4f4a48'; // o lápis DELE (o grafite, na folha «Autos»)
const PER_PAGE = 12;
export const NOTE_MAX = 58;
// canetas do mapa (escrita livre); a última é a borracha
export const PENS = [
  { name: 'Tinta', color: '#2a1a12' },
  { name: 'Vermelho', color: RED },
  { name: 'Azul', color: '#2c4a7a' },
  { name: 'Borracha', color: INK2 },
  { name: 'Carimbo', color: STAMP_BLUE },
];
export const ERASER_PEN = 3;
export const STAMP_PEN = 4; // ferramenta "carimbo": põe no mapa um símbolo já avistado
export const FREE_MAX = 440;
export const TRAY_N = 4; // quantos símbolos cabem na bandeja de uma vez

// tamanho (em px do papel) de um carimbo: símbolos compostos ficam mais largos para continuar legíveis
export function stampBox(id: string): { w: number; h: number } {
  const n = Math.max(1, Math.min(3, glyphsOf(id).length));
  return { w: 11 * n, h: 11 };
}
// símbolo escolhido pra carimbar (por padrão, o último avistado) e a primeira posição da bandeja
export function stampChoice(view: View, d: DiaryState): number {
  const n = d.order.length;
  return view.stamp >= 0 && view.stamp < n ? view.stamp : n - 1;
}
export function trayStart(view: View, d: DiaryState): number {
  return Math.max(0, Math.min(view.trayAt, d.order.length - TRAY_N));
}

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
  id: string;
}

export interface View {
  spread: number;
  sel: string | null; // símbolo escolhido
  pen: number; // caneta escolhida no mapa
  floor: number | null; // andar do mapa (null = o andar onde o jogador está)
  stamp: number; // índice (na ordem de avistados) do símbolo escolhido pro carimbo; -1 = o último
  trayAt: number; // primeiro símbolo mostrado na bandeja de carimbos
  live: Stroke | null; // traço que está sendo desenhado agora
  editing: 'note' | 'free' | null;
  hover: string | null;
  caret: boolean;
  pulse?: boolean; // modo guiado: o campo de anotação pisca, pedindo uma palavra
  guide?: string | null; // o tutorial do caderno: a região (id) que pisca em ouro, mostrando onde tocar (DESIGN.md §75)
  blink?: boolean;
  hereOff?: boolean; // o "aqui" do mapa pisca devagar: na fase apagada ele não é pintado
  convSel?: { s: number; i: number } | null; // numa CONVERSA (§232): o símbolo tocado (a folha e o índice na fala); a direita vira o lugar de anotar
  copySel?: number | null; // na CÓPIA: o símbolo tocado (índice na frase copiada); a página da direita vira o lugar de anotar ele
  notaK?: number | null; // a NOTA entrando no buraco dela (cap. 5, docs/cap5/textos.md §7.2): 0 = só o buraco, 1 = no lugar; null = sempre foi assim
  inkCard?: number | null; // a face nova que está entrando a tinta (DESIGN.md §149): a página sai SEM o cartão dela (quem o desenha é o book3d)
}
// a moldura dourada que pisca em volta de onde o tutorial pede para tocar
function guideFrame(ctx: CanvasRenderingContext2D, regs: Region[], view: View) {
  if (!view.guide || !view.blink) return;
  const r = regs.find((g) => g.id === view.guide);
  if (!r) return;
  const x = Math.round(r.x) - 2;
  const y = Math.round(r.y) - 2;
  const w = Math.round(r.w) + 4;
  const h = Math.round(r.h) + 4;
  ctx.fillStyle = '#c8962e';
  for (const k of [0, 1]) {
    ctx.fillRect(x + k, y + k, w - 2 * k, 1);
    ctx.fillRect(x + k, y + h - 1 - k, w - 2 * k, 1);
    ctx.fillRect(x + k, y + k, 1, h - 2 * k);
    ctx.fillRect(x + w - 1 - k, y + k, 1, h - 2 * k);
  }
}

export interface Layout {
  total: number;
  dictN: number;
  facesAt: number;
  textsAt: number;
  textsN: number;
  herAt: number; // as páginas dela: o RELATO (logo depois do índice, é o que se lê primeiro) e as folhas arrancadas
  herN: number;
  dictAt: number; // os símbolos
  mapAt: number;
  notesAt: number;
  gemsAt: number; // o FIM do caderno: a guarda solta à esquerda e, à direita, a parte dura da capa de trás com o dado aberto (as gemas)
  copyAt: number; // a CÓPIA (a última frase copiada, DESIGN.md §101), logo depois do índice; -1 = ainda nenhuma
  convAt: number; // as CONVERSAS (§232), depois dos textos: a lista dos lugares (`convListN` folhas) e uma folha por trecho de fala; -1 = nenhuma ouvida
  convListN: number;
  autosAt: number; // a folha «Autos» (cap. 5, s6), logo antes do mapa; -1 = ainda não veio
  autosN: number;
  convN: number; // quantas folhas a seção ocupa (a lista + os trechos)
}

// A FOLHA «AUTOS» (docs/cap5/textos.md §7.5): à esquerda os nomes DELA, em sépia; à direita, na mesma linha, o título que ele copiou da porta, a
// lápis. Só as salas visitadas, na ordem do caminho; o título só se ele o olhou (a regra do mapa). Uma linha em branco separa os capítulos
const AUTOS_L = 10; // linhas por folha
const AUTOS_H = 13;
function autosRows(d: DiaryState): ({ txt: string; word?: string } | null)[] {
  const nu = (n: string) => n.replace(/^Sala \d+ · /, ''); // i18n-ok (a chave da sala)
  const foi = new Set(d.rooms.map(nu));
  const lidos = new Set((d.autos ?? []).map(nu));
  const out: ({ txt: string; word?: string } | null)[] = [];
  for (const cap of CAMINHO) {
    const aqui = cap.filter((n) => foi.has(n) && ROOM_NAMES[n]);
    if (!aqui.length) continue;
    // (a linha em branco não abre folha: no alto de uma folha nova, o corte já separa)
    if (out.length % AUTOS_L) out.push(null);
    for (const nome of aqui) {
      // (um nome comprido toma duas linhas, sem se partir entre duas folhas)
      const ls = wrap(shortRoom(tx(ROOM_NAMES[nome])), CH - 1);
      while ((out.length % AUTOS_L) + ls.length > AUTOS_L) out.push(null);
      ls.forEach((l, i) => out.push({ txt: i ? ` ${l}` : l, word: !i && lidos.has(nome) ? ROOM_AUTOS[nome] : undefined }));
    }
  }
  return out;
}
function renderAutos(ctx: CanvasRenderingContext2D, side: 'L' | 'R', x0: number, pg: number, d: DiaryState) {
  ruled(ctx, x0, 18, AUTOS_L, AUTOS_H);
  autosRows(d)
    .slice(pg * AUTOS_L, (pg + 1) * AUTOS_L)
    .forEach((r, i) => {
      if (!r) return;
      const y = 18 + i * AUTOS_H;
      if (side === 'L') drawText(ctx, r.txt, x0, y, SEPIA);
      else if (r.word && LEX[r.word]) {
        const b = stampBox(r.word);
        drawWord(ctx, r.word, x0 + 4, y - 2, b.w, b.h, LAPIS);
      }
    });
}

export function layout(d: DiaryState): Layout {
  // a ordem do caderno é a dela: o índice, o RELATO e as folhas que ela escreveu, os símbolos, as faces, os textos, o mapa e as notas. A CÓPIA
  // (a última frase que o jogador copiou) fica entre o índice e o relato: é o que ele acabou de fazer
  const copyAt = d.copy?.lines.length ? 1 : -1;
  const herAt = copyAt > 0 ? 2 : 1;
  const herN = Math.ceil((HER_RELATO.length + HER_PAGES.length) / 2);
  const dictAt = herAt + herN;
  const dictN = Math.max(1, Math.ceil(d.order.length / PER_PAGE));
  const facesAt = dictAt + dictN;
  const textsAt = facesAt + 1;
  const textsN = d.texts.length; // (28/12: sem texto nenhum não há seção; o jogo pôs tudo nas folhas dela, nos Autos e nas Conversas)
  // as CONVERSAS (§232) entram depois dos textos, e só quando há alguma ouvida (o caderno de antes da 1ª fala não tem a seção)
  const nParts = heardParts(d.convs).length;
  const convListN = nParts ? Math.max(1, Math.ceil(convRows(d).length / (CONV_LIST_L + CONV_LIST_R))) : 0;
  const convN = nParts ? convListN + nParts : 0;
  const convAt = nParts ? textsAt + textsN : -1;
  const autosN = d.folhaAutos ? Math.max(1, Math.ceil(autosRows(d).length / AUTOS_L)) : 0;
  const autosAt = autosN ? textsAt + textsN + convN : -1;
  const mapAt = textsAt + textsN + convN + autosN;
  const notesAt = mapAt + 1;
  const gemsAt = notesAt + 1;
  return { total: gemsAt + 1, dictN, dictAt, facesAt, textsAt, textsN, herAt, herN, mapAt, notesAt, gemsAt, copyAt, convAt, convListN, convN, autosAt, autosN };
}
// em que folha (spread) do dicionário fica um símbolo
export function symbolSpread(id: string, d: DiaryState): number {
  const i = d.order.indexOf(id);
  return layout(d).dictAt + Math.max(0, Math.floor(i / PER_PAGE));
}

// ── papel envelhecido (desenhado uma vez por lado) ──────────────────────
function rngf(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const papers: Record<string, HTMLCanvasElement> = {};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
// ruído suave (manchas largas do papel)
function smooth(seed: number, cell: number) {
  const r = rngf(seed);
  const gw = Math.ceil(PW / cell) + 2;
  const gh = Math.ceil(PH / cell) + 2;
  const g = Array.from({ length: gw * gh }, () => r());
  return (x: number, y: number) => {
    // fora da folha, dá a volta (nunca lê fora da grade)
    const fx = (((x % PW) + PW) % PW) / cell;
    const fy = (((y % PH) + PH) % PH) / cell;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const a = g[y0 * gw + x0];
    const b = g[y0 * gw + x0 + 1];
    const c = g[(y0 + 1) * gw + x0];
    const d = g[(y0 + 1) * gw + x0 + 1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
// papel envelhecido: fibras, manchas de umidade, pintas de mofo (foxing), beirada gasta e a sombra do lombo.
// `v` = variação da folha (0 = limpa; 1..3 = uma marca de uso diferente: anel de caneca, borrão de tinta, rabisco na margem)
function paper(side: 'L' | 'R', v = 0): HTMLCanvasElement {
  const key = side + v;
  const cached = papers[key];
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = PW;
  c.height = PH;
  const ctx = c.getContext('2d')!;
  const r = rngf(side === 'L' ? 41 : 42);
  const big = smooth(side === 'L' ? 7 : 8, 22);
  const mid = smooth(side === 'L' ? 9 : 10, 7);
  const stain = smooth(side === 'L' ? 13 : 14, 40);
  // as fibras do papel: fios curtos e tortos, uns mais claros e outros mais escuros (antes era uma grade diagonal: cara de gerado)
  const fib = new Float32Array(PW * PH);
  for (let i = 0; i < 190; i++) {
    let x = r() * PW;
    let y = r() * PH;
    let a = (r() - 0.5) * 1.2 + (r() < 0.3 ? Math.PI / 2 : 0);
    const len = 2 + r() * 6;
    const sg = (r() < 0.55 ? -1 : 1) * (0.022 + r() * 0.026);
    for (let k = 0; k < len; k++) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      if (xi >= 0 && yi >= 0 && xi < PW && yi < PH) fib[yi * PW + xi] += sg;
      a += (r() - 0.5) * 0.6;
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  // pintas de mofo (foxing): manchinhas redondas e moles, castanho-ferrugem, com um miolo mais escuro (nunca um ponto quadrado: não pode
  // parecer pedaço de glifo). Guardadas num mapa e misturadas no laço dos pixels
  const fox = new Float32Array(PW * PH);
  for (let i = 0; i < 6; i++) {
    const cx = r() * PW;
    const cy = r() * PH;
    const R = 0.8 + r() * 2.2;
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy) + (r() - 0.5) * 0.8;
        const X = Math.round(cx + dx);
        const Y = Math.round(cy + dy);
        if (d > R + 2.4 || X < 0 || Y < 0 || X >= PW || Y >= PH) continue;
        const a = d < R * 0.5 ? 0.26 : d < R ? 0.16 : 0.07 * (R + 2.4 - d);
        fox[Y * PW + X] = 1 - (1 - fox[Y * PW + X]) * (1 - a);
      }
  }
  const img = ctx.createImageData(PW, PH);
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      const dSpine = side === 'L' ? PW - 1 - x : x;
      const dEdge = side === 'L' ? x : PW - 1 - x;
      let k = 0.925 + 0.065 * big(x, y) + 0.04 * mid(x, y) + (r() - 0.5) * 0.045 + fib[y * PW + x];
      // sombra do lombo, suave (o papel afunda para dentro)
      if (dSpine < 22) k *= 0.6 + 0.4 * Math.pow(dSpine / 22, 0.7);
      else if (dSpine < 30) k *= 1.02; // a curva do papel pega um pouco de luz
      // beirada gasta: mais escura e mais AMARELA (o papel oxida de fora para dentro), irregular
      const de = Math.min(dEdge, y, PH - 1 - y);
      let yel = 0;
      if (de < 11) {
        const wob = 2.5 + 2 * mid(y * 0.7, x * 0.3);
        if (de < wob + 6) {
          const t = 1 - Math.min(1, de / (wob + 6));
          k *= 1 - 0.17 * t;
          yel = t;
        }
      }
      // a MANCHA DE ÁGUA: o caderno molhou pelo canto de baixo, do lado de fora (a mesma mancha atravessa todas as folhas), com a MARCA DA
      // MARÉ (a borda mais escura de quando a água secou)
      const s0 = 0.45 * (y / PH) ** 2 + (dEdge < 60 ? ((60 - dEdge) / 60) * 0.3 : 0);
      const sv = s0 > 0.22 ? stain(x, y) * 0.6 + s0 : 0; // (longe do canto molhado a mancha nunca chega: nem se calcula)
      if (sv > 0.82) {
        k *= 0.965;
        yel = Math.max(yel, 0.25);
        if (sv < 0.84) {
          k *= 0.93;
          yel = Math.max(yel, 0.6);
        }
      }
      const o = (y * PW + x) * 4;
      const f = fox[y * PW + x];
      img.data[o] = Math.min(255, 238 * k) * (1 - f) + 150 * f;
      img.data[o + 1] = Math.min(255, 196 * k * (1 - 0.04 * yel)) * (1 - f) + 84 * f;
      img.data[o + 2] = Math.min(255, 138 * k * (1 - 0.14 * yel)) * (1 - f) + 42 * f;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(122,80,48,0.2)' : 'rgba(255,236,190,0.28)';
    ctx.fillRect(Math.floor(r() * PW), Math.floor(r() * PH), 1, 1);
  }
  // marcas de uso, cada uma num canto que o texto não usa
  const rv = rngf(91 + v * 7 + (side === 'L' ? 0 : 3));
  if (v === 1) {
    // anel de caneca (meio fora da folha, no canto de baixo de fora)
    const cx = side === 'L' ? 4 : PW - 5;
    const cy = PH - 18;
    for (let a = 0; a < 260; a++) {
      const ang = (a / 260) * Math.PI * 2;
      const rr = 15 + Math.sin(ang * 3) * 0.6;
      ctx.fillStyle = `rgba(120,64,28,${0.12 + 0.12 * Math.max(0, Math.sin(ang + 1))})`;
      ctx.fillRect(Math.round(cx + Math.cos(ang) * rr), Math.round(cy + Math.sin(ang) * rr), 1, 1);
    }
  } else if (v === 2) {
    // borrão de tinta com respingos (no canto de cima de fora)
    const cx = side === 'L' ? 9 : PW - 10;
    const cy = 7;
    for (let k = 0; k < 26; k++) {
      const a = rv() * Math.PI * 2;
      const d = rv() * rv() * 4;
      ctx.fillStyle = 'rgba(42,26,18,0.7)';
      ctx.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 1, 1);
    }
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = 'rgba(42,26,18,0.55)';
      ctx.fillRect(Math.round(cx + (rv() - 0.5) * 14), Math.round(cy + rv() * 8), 1, 1);
    }
  } else if (v === 3 && side === 'R') {
    // rabisco na margem de baixo: um dadinho desenhado à mão
    ctx.fillStyle = 'rgba(90,58,34,0.55)';
    const x = 24;
    const y = PH - 25;
    const L = (a: number, b: number, c2: number, d: number) => plot(ctx, x + a, y + b, x + c2, y + d, 1);
    L(0, 3, 6, 0); L(6, 0, 12, 3); L(0, 3, 6, 6); L(6, 6, 12, 3); L(0, 3, 0, 10); L(6, 6, 6, 13); L(12, 3, 12, 10); L(0, 10, 6, 13); L(6, 13, 12, 10);
    ctx.fillRect(x + 6, y + 2, 1, 1);
    ctx.fillRect(x + 2, y + 6, 1, 1);
    ctx.fillRect(x + 4, y + 9, 1, 1);
    ctx.fillRect(x + 9, y + 6, 1, 1);
  } else if (v === 3) {
    // uma chaminha rabiscada
    ctx.fillStyle = 'rgba(90,58,34,0.5)';
    const x = 92;
    const y = PH - 27;
    plot(ctx, x + 3, y, x + 1, y + 5, 1);
    plot(ctx, x + 1, y + 5, x + 3, y + 9, 1);
    plot(ctx, x + 3, y + 9, x + 6, y + 7, 1);
    plot(ctx, x + 6, y + 7, x + 5, y + 3, 1);
    plot(ctx, x + 5, y + 3, x + 3, y, 1);
    plot(ctx, x + 3, y + 5, x + 4, y + 8, 1);
  }
  papers[key] = c;
  return c;
}

// moldura: filete duplo, cantos com um nó de volutas e um losango no meio de cima e de baixo
function corner(ctx: CanvasRenderingContext2D, x: number, y: number, sx: 1 | -1, sy: 1 | -1) {
  ctx.fillStyle = INK;
  ctx.fillRect(x - 1, y - 1, 3, 3);
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(x, y, 1, 1);
  ctx.fillStyle = INK2;
  // duas volutas que saem do canto, uma para cada lado
  for (const [a, b] of [[3, 0], [4, 0], [5, 1], [5, 2], [4, 3], [0, 3], [0, 4], [1, 5], [2, 5], [3, 4]]) ctx.fillRect(x + a * sx, y + b * sy, 1, 1);
  ctx.fillRect(x + 2 * sx, y + 2 * sy, 1, 1);
}
const PAPER_BG = '#e3bb84';
function diamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, color = INK2) {
  ctx.fillStyle = color;
  ctx.fillRect(cx, cy - 2, 1, 1);
  ctx.fillRect(cx - 1, cy - 1, 3, 1);
  ctx.fillRect(cx - 2, cy, 5, 1);
  ctx.fillRect(cx - 1, cy + 1, 3, 1);
  ctx.fillRect(cx, cy + 2, 1, 1);
}
function frame(ctx: CanvasRenderingContext2D, side: 'L' | 'R') {
  const x0 = side === 'L' ? 6 : 10;
  const x1 = side === 'L' ? PW - 10 : PW - 6;
  ctx.fillStyle = INK2;
  ctx.fillRect(x0, 6, x1 - x0, 1);
  ctx.fillRect(x0, PH - 7, x1 - x0, 1);
  ctx.fillRect(x0, 6, 1, PH - 12);
  ctx.fillRect(x1 - 1, 6, 1, PH - 12);
  // o filete de dentro é pontilhado (mais leve)
  ctx.fillStyle = 'rgba(122,80,48,0.75)';
  for (let x = x0 + 3; x < x1 - 3; x += 2) {
    ctx.fillRect(x, 8, 1, 1);
    ctx.fillRect(x, PH - 9, 1, 1);
  }
  for (let y = 9; y < PH - 9; y += 2) {
    ctx.fillRect(x0 + 2, y, 1, 1);
    ctx.fillRect(x1 - 3, y, 1, 1);
  }
  corner(ctx, x0, 6, 1, 1);
  corner(ctx, x1 - 1, 6, -1, 1);
  corner(ctx, x0, PH - 7, 1, -1);
  corner(ctx, x1 - 1, PH - 7, -1, -1);
  const mx = Math.round((x0 + x1) / 2);
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(mx - 4, 5, 9, 3);
  ctx.fillRect(mx - 4, PH - 8, 9, 3);
  diamond(ctx, mx, 6, INK2);
  diamond(ctx, mx, PH - 7, INK2);
}

const X0 = (side: 'L' | 'R') => (side === 'L' ? 13 : 19);
const CW = 100; // largura útil (≈ 16 caracteres)
const CH = Math.floor(CW / ADV);

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1, color: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const w = i < 3 ? i + 1 : 5 - i;
    const cx = dir === 1 ? x : x + 3 - w;
    ctx.fillRect(cx, y + i, w, 1);
  }
}

function heading(ctx: CanvasRenderingContext2D, text: string, side: 'L' | 'R', y = 14) {
  const cx = X0(side) + CW / 2;
  drawCentered(ctx, text, cx, y, INK);
  rule(ctx, Math.round(cx), y + 13, CW / 2 - 8);
}
// fio com um losango no meio e, nas pontas, um rabicho de pena em onda (aberto: nada de argola nem de ponto na ponta, que é coisa de glifo)
function rule(ctx: CanvasRenderingContext2D, cx: number, y: number, half: number) {
  ctx.fillStyle = INK2;
  ctx.fillRect(cx - half + 5, y, 2 * half - 10, 1);
  // os caracóis: saem do fio, sobem e voltam por baixo (o da direita é o espelho)
  const curl: [number, number][] = [[0, 0], [-1, -1], [-2, -1], [-3, 0], [-4, 1], [-5, 1], [-6, 0]];
  for (const [dx, dy] of curl) {
    ctx.fillRect(cx - half + 5 + dx, y + dy, 1, 1);
    ctx.fillRect(cx + half - 6 - dx, y + dy, 1, 1);
  }
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(cx - 4, y, 9, 1);
  diamond(ctx, cx, y, INK);
  ctx.fillStyle = INK2;
  ctx.fillRect(cx - 6, y, 1, 1);
  ctx.fillRect(cx + 6, y, 1, 1);
}
// as pautas do caderno (as folhas onde se escreve corrido: o relato dela, os textos, as notas): um fio azul-acinzentado desbotado embaixo de
// cada linha, fraco, para o texto continuar sendo a coisa mais escura da folha
const RULING = 'rgba(96,108,128,0.2)';
function ruled(ctx: CanvasRenderingContext2D, x0: number, y0: number, n: number, passo = LINE) {
  ctx.fillStyle = RULING;
  for (let i = 0; i < n; i++) ctx.fillRect(x0 - 2, y0 + i * passo + 9, CW + 2, 1);
}

function chrome(ctx: CanvasRenderingContext2D, side: 'L' | 'R', spread: number, lay: Layout, out: Region[], torn = false) {
  if (!torn) {
    frame(ctx, side);
    const num = String(2 * spread + (side === 'L' ? 1 : 2));
    const ncx = PW / 2 + (side === 'L' ? -3 : 3);
    drawCentered(ctx, num, ncx, PH - 20, INK2);
    const nw = textWidth(num) / 2 + 4;
    ctx.fillStyle = INK2;
    ctx.fillRect(Math.round(ncx - nw - 3), PH - 15, 3, 1);
    ctx.fillRect(Math.round(ncx + nw), PH - 15, 3, 1);
  }
  if (side === 'L' && spread > 0) {
    arrow(ctx, 14, PH - 19, -1, INK);
    out.push({ x: 8, y: PH - 24, w: 16, h: 14, id: 'prev' });
    // índice (três linhas)
    ctx.fillStyle = INK;
    for (let i = 0; i < 3; i++) ctx.fillRect(30, PH - 19 + i * 2, 7, 1);
    out.push({ x: 26, y: PH - 24, w: 16, h: 14, id: 'goto:0' });
  }
  if (side === 'R' && spread < lay.total - 1) {
    arrow(ctx, PW - 20, PH - 19, 1, INK);
    out.push({ x: PW - 26, y: PH - 24, w: 16, h: 14, id: 'next' });
  }
}

const lines = (ctx: CanvasRenderingContext2D, ls: string[], x: number, y: number, color: string, max: number) => {
  ls.slice(0, max).forEach((l, i) => drawText(ctx, l, x, y + i * LINE, color));
};

// o rabisco torto de braseiro que ela fez ao lado de BRASEIRO (sépia, mão tremida)
function herBrazier(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = SEPIA;
  plot(ctx, x + 6, y + 18, x + 7, y + 11, 1);
  plot(ctx, x + 7, y + 11, x + 13, y + 10, 1);
  plot(ctx, x + 13, y + 10, x + 14, y + 18, 1);
  plot(ctx, x + 2, y + 6, x + 6, y + 11, 1);
  plot(ctx, x + 6, y + 11, x + 15, y + 10, 1);
  plot(ctx, x + 15, y + 10, x + 19, y + 5, 1);
  plot(ctx, x + 19, y + 5, x + 3, y + 6, 1);
  plot(ctx, x + 8, y + 5, x + 9, y + 1, 1);
  plot(ctx, x + 9, y + 1, x + 11, y + 4, 1);
  plot(ctx, x + 11, y + 4, x + 13, y, 1);
  plot(ctx, x + 13, y, x + 14, y + 5, 1);
}
// fita adesiva velha prendendo uma folha que voltou para o lugar
function tape(ctx: CanvasRenderingContext2D, side: 'L' | 'R') {
  const x = side === 'L' ? PW - 22 : 6;
  for (const y of [10, PH - 20]) {
    ctx.fillStyle = 'rgba(232,210,140,0.55)';
    ctx.fillRect(x, y, 16, 7);
    ctx.fillStyle = 'rgba(150,110,50,0.35)';
    ctx.fillRect(x, y, 16, 1);
    ctx.fillRect(x, y + 6, 16, 1);
  }
}
// A NOTA (HISTORIA.md E5): o último parágrafo desbota linha a linha, e falta uma letra só, o «t» de letra/letter, com um fantasma no lugar
function notaDela(ctx: CanvasRenderingContext2D, body: string[], x: number) {
  let y = 18;
  body.forEach((p, i) => {
    if (i > 0) y += LINE;
    const ls = wrap(p, CH);
    ls.forEach((l, j) => {
      const fim = i === body.length - 1;
      ctx.globalAlpha = fim && ls.length > 1 ? 1 - (0.6 * j) / (ls.length - 1) : 1;
      const m = fim ? /letter|letra/.exec(l) : null;
      const at = m ? m.index + (m[0] === 'letter' ? 3 : 2) : -1;
      const cs = [...l];
      drawText(ctx, at < 0 ? l : cs.map((c, n) => (n === at ? ' ' : c)).join(''), x, y, SEPIA);
      if (at >= 0) {
        ctx.globalAlpha = 0.12;
        drawText(ctx, ' '.repeat(at) + cs[at], x, y, SEPIA);
      }
      y += LINE;
    });
  });
  ctx.globalAlpha = 1;
}
// uma folha arrancada: só sobrou um toco rasgado junto do lombo; o resto é a folha de baixo, na sombra
function tornPage(ctx: CanvasRenderingContext2D, side: 'L' | 'R', k: number) {
  const r = rngf(500 + k);
  ctx.fillStyle = 'rgba(70,40,20,0.3)';
  ctx.fillRect(0, 0, PW, PH);
  // o toco: papel claro com a beirada rasgada
  let w = 8;
  for (let y = 0; y < PH; y++) {
    w = Math.max(4, Math.min(13, w + (r() < 0.5 ? -1 : 1) * (r() < 0.6 ? 1 : 0)));
    const x0 = side === 'L' ? PW - w : 0;
    ctx.drawImage(paper(side), x0, y, w, 1, x0, y, w, 1);
    ctx.fillStyle = 'rgba(255,240,200,0.5)'; // a fibra branca do rasgo
    ctx.fillRect(side === 'L' ? x0 : w - 1, y, 1, 1);
    ctx.fillStyle = 'rgba(40,20,8,0.35)'; // a sombra do toco na folha de baixo
    ctx.fillRect(side === 'L' ? x0 - 1 : w, y, 1, 1);
  }
}
// DESGASTE (só visual, sem significado): cada folha tem um pouco de uso. Nada parece glifo: tudo curvo e de mão, nada de pontos em grade ou
// molduras retas. Fica nas beiradas e nos cantos de fora, longe do texto.
function wear(ctx: CanvasRenderingContext2D, side: 'L' | 'R', spread: number) {
  const r = rngf(900 + spread * 13 + (side === 'L' ? 1 : 2));
  const outX = (dx: number) => (side === 'L' ? dx : PW - 1 - dx); // x a partir da beirada de fora
  // borda chamuscada (escura e irregular) na beirada de fora
  if (r() < 0.22) {
    for (let y = 0; y < PH; y++) {
      const d = 1 + Math.floor(2.5 * (0.5 + 0.5 * Math.sin(y * 0.21 + spread)) + r() * 2);
      for (let i = 0; i < d; i++) {
        ctx.fillStyle = `rgba(40,20,8,${0.55 - i * 0.12})`;
        ctx.fillRect(outX(i), y, 1, 1);
      }
    }
  }
  // canto dobrado (em cima ou embaixo, na beirada de fora)
  if (r() < 0.3) {
    const top = r() < 0.5;
    const S = 9;
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S - j; i++) {
        const y = top ? j : PH - 1 - j;
        ctx.fillStyle = i + j === S - 1 ? 'rgba(90,55,25,0.6)' : 'rgba(110,70,35,0.22)';
        ctx.fillRect(outX(i), y, 1, 1);
      }
  }
  // fuligem: uma mancha larga e fraca
  if (r() < 0.35) {
    const cx = outX(4 + r() * 8); // junto da beirada de fora (longe do texto)
    const cy = 30 + r() * (PH - 60);
    const R = 8 + r() * 8;
    for (let k = 0; k < 140; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * R;
      ctx.fillStyle = 'rgba(40,30,25,0.06)';
      ctx.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.7), 2, 2);
    }
  }
  // dedo sujo: arcos concêntricos fracos perto da beirada de baixo, do lado de fora
  if (r() < 0.25) {
    const cx = outX(14 + Math.floor(r() * 8));
    const cy = PH - 34 - Math.floor(r() * 30);
    for (let ring = 2; ring < 6; ring++)
      for (let a = 0.3; a < Math.PI * 1.7; a += 0.35) {
        ctx.fillStyle = 'rgba(80,55,35,0.1)';
        ctx.fillRect(Math.round(cx + Math.cos(a) * ring), Math.round(cy + Math.sin(a) * ring * 1.3), 1, 1);
      }
  }
  // um rabisco a lápis no canto de cima de fora: espiral, onda, uma pedra ou uma mão (ou uma palavra riscada)
  const pick = r();
  const ox = side === 'L' ? 11 : PW - 25;
  const oy = 11;
  ctx.fillStyle = PENCIL;
  const curve = (pts: [number, number][]) => {
    for (let i = 1; i < pts.length; i++) plot(ctx, ox + pts[i - 1][0], oy + pts[i - 1][1], ox + pts[i][0], oy + pts[i][1], 1);
  };
  if (pick < 0.18) {
    const pts: [number, number][] = [];
    for (let a = 0; a < Math.PI * 5; a += 0.5) pts.push([7 + Math.cos(a) * a * 0.45, 6 + Math.sin(a) * a * 0.45]);
    curve(pts);
  } else if (pick < 0.34) {
    const pts: [number, number][] = [];
    for (let x = 0; x <= 14; x += 1) pts.push([x, 5 + Math.sin(x * 0.9) * 2.5]);
    curve(pts);
  } else if (pick < 0.48) {
    curve([[2, 9], [1, 5], [4, 2], [9, 1], [13, 4], [13, 9], [9, 11], [4, 11], [2, 9]]); // uma pedra
  } else if (pick < 0.6) {
    curve([[3, 13], [2, 7], [3, 3], [4, 7], [5, 1], [6, 7], [7, 1], [8, 7], [9, 2], [10, 8], [12, 6], [11, 11], [8, 14], [3, 13]]); // uma mão
  } else if (pick < 0.78) {
    // uma "palavra" escrita à mão e riscada (só curvas, não é glifo)
    ctx.fillStyle = 'rgba(122,80,48,0.32)';
    const pts: [number, number][] = [];
    for (let x = 0; x <= 14; x++) pts.push([x, 6 + Math.sin(x * 1.7) * 1.6 + (x % 4 === 0 ? -1 : 0)]);
    curve(pts);
    curve([[-1, 7], [15, 5]]);
  }
}

// a face no caderno (DESIGN.md §147): um cartãozinho colado no papel; uma interrogação até a face ter glifo (liberada e com a palavra já
// vista), depois o glifo dela a tinta
const PENCIL_LINE = 'rgba(122,80,48,0.55)';
export const FACE_CARD = 28; // o lado do cartãozinho de uma face (px da página)
// onde fica o cartão da face n (as faces 1 a 3 na página da esquerda, 4 a 6 na da direita)
export function faceCardRect(n: number): { side: 'L' | 'R'; x: number; y: number } {
  const k = FACES.findIndex((f) => f.n === n);
  const side = k < 3 ? 'L' : 'R';
  return { side, x: X0(side), y: (side === 'L' ? 34 : 22) + (k % 3) * 40 };
}
// o fundo do cartão: a sombrinha (está colado no papel), o papel dele e a borda (cheia quando tem glifo; tracejada na interrogação)
function cardBase(ctx: CanvasRenderingContext2D, x: number, y: number, solid: boolean) {
  const S = FACE_CARD;
  ctx.fillStyle = solid ? HILITE : 'rgba(250,226,180,0.45)';
  ctx.fillRect(x, y, S, S);
  ctx.fillStyle = solid ? INK : INK2;
  for (let i = 0; i < S; i++) {
    if (solid || i % 3 !== 1) {
      ctx.fillRect(x + i, y, 1, 1);
      ctx.fillRect(x + i, y + S - 1, 1, 1);
      ctx.fillRect(x, y + i, 1, 1);
      ctx.fillRect(x + S - 1, y + i, 1, 1);
    }
  }
}
function cardShadow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(90,50,20,0.22)';
  ctx.fillRect(x + 1, y + FACE_CARD, FACE_CARD, 1);
  ctx.fillRect(x + FACE_CARD, y + 1, 1, FACE_CARD);
}
function faceCard(ctx: CanvasRenderingContext2D, x: number, y: number, word: string | null) {
  const S = FACE_CARD;
  cardShadow(ctx, x, y);
  cardBase(ctx, x, y, !!word);
  if (word) drawWord(ctx, word, x + 2, y + 2, S - 4, S - 4, INK);
  else drawCentered(ctx, '?', x + S / 2, y + 7, SEPIA, 2);
}
// A FACE NOVA ENTRA A TINTA (DESIGN.md §149): um quadro do cartão no instante t (s, 0..INK_DUR). A interrogação some enquanto o cartão
// assenta (0 a 0,35 s) e o glifo se escreve traço por traço, na ordem da escrita (0,25 a 1,1 s), com o trecho recém-escrito preto-azulado (tinta
// molhada) e uma gota na ponta da pena; no fim, seca no tom da tinta de sempre. Desenha só o cartão (quem chama repõe o papel embaixo antes),
// sem alocar nada: o `plan` é feito uma vez (`wordStrokes`), no mesmo lugar em que `drawWord` desenharia a palavra.
export const INK_DUR = 1.2;
const WET = '#1f1d33'; // a tinta ferrogálica sai preto-azulada da pena e seca parda (a INK)
// o cartão da interrogação, sem sombra, num canvas próprio (FACE_CARD x FACE_CARD, fundo transparente): feito uma vez, para a tinta
export function drawQCard(ctx: CanvasRenderingContext2D) {
  cardBase(ctx, 0, 0, false);
  drawCentered(ctx, '?', FACE_CARD / 2, 7, SEPIA, 2);
}
export function drawInkCard(ctx: CanvasRenderingContext2D, x: number, y: number, plan: InkPlan, t: number, q: CanvasImageSource) {
  const a = Math.min(1, Math.max(0, t / 0.35));
  cardShadow(ctx, x, y);
  ctx.globalAlpha = a;
  cardBase(ctx, x, y, true);
  if (a < 1) {
    ctx.globalAlpha = 1 - a;
    ctx.drawImage(q, x, y);
  }
  ctx.globalAlpha = 1;
  const f = Math.min(1, Math.max(0, (t - 0.25) / 0.85));
  if (f <= 0) return;
  drawStrokes(ctx, plan, 0, f, INK);
  const wet = t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.1); // (seca nos últimos 0,1 s)
  if (wet > 0) {
    ctx.globalAlpha = wet;
    drawStrokes(ctx, plan, Math.max(0, f - 0.2), f, WET);
    ctx.globalAlpha = 1;
    if (f < 1) {
      // a gota na ponta da pena (2 x 2: o traço tem 1 px)
      ctx.fillStyle = WET;
      ctx.fillRect(Math.round(INK_TIP.x) - 1, Math.round(INK_TIP.y) - 1, 2, 2);
    }
  }
}
// os ícones do índice (8x8, a pena de quem escreve à mão)
function indexIcon(ctx: CanvasRenderingContext2D, i: number, x: number, y: number) {
  ctx.fillStyle = INK2;
  const P = (pts: number[][]) => pts.forEach(([a, b]) => ctx.fillRect(x + a, y + b, 1, 1));
  if (i === 0) P([[3, 1], [2, 3], [4, 3], [1, 5], [5, 5], [0, 7], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [2, 2], [4, 2], [1, 6], [5, 6], [1, 4], [5, 4], [0, 6], [6, 6]]); // ACENDER (o triângulo)
  else if (i === 1) {
    for (let k = 0; k < 7; k++) P([[k, 1], [k, 7], [0, 1 + k], [6, 1 + k]]);
    P([[2, 3], [4, 5], [3, 4]]);
  } else if (i === 2) {
    // pergaminho enrolado
    for (let k = 1; k < 6; k++) P([[k, 1], [k, 7]]);
    P([[0, 2], [0, 3], [6, 5], [6, 6], [1, 2], [5, 6]]);
    for (let k = 2; k < 7; k++) P([[1, k], [5, k - 1]]);
    P([[2, 3], [3, 3], [2, 5], [4, 5]]);
  } else if (i === 3) {
    // folha arrancada: a beirada rasgada
    P([[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [2, 7], [3, 7], [5, 2], [6, 3], [5, 4], [6, 5], [5, 6], [4, 7]]);
    ctx.fillStyle = SEPIA;
    P([[3, 3], [3, 5]]);
  } else if (i === 4) {
    // mapa dobrado com um X
    P([[0, 1], [0, 7], [2, 2], [2, 8], [4, 1], [4, 7], [6, 2], [6, 8], [1, 1], [3, 2], [5, 1], [1, 7], [3, 8], [5, 7]]);
    for (let k = 2; k < 7; k++) P([[0, k], [6, k + 1]]);
    ctx.fillStyle = RED;
    P([[2, 4], [4, 6], [3, 5], [4, 4], [2, 6]]);
  } else if (i === 6) {
    // gema lapidada (a coroa e a ponta; nada de losango)
    P([[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 2], [6, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [1, 4], [5, 4], [2, 5], [4, 5], [3, 6]]);
    ctx.fillStyle = '#2a7a9a';
    P([[2, 2], [3, 4], [3, 5]]);
  } else if (i === 7) {
    // balão de fala (as conversas)
    for (let k = 1; k < 6; k++) P([[k, 1], [k, 5]]);
    P([[0, 2], [0, 3], [0, 4], [6, 2], [6, 3], [6, 4], [2, 6], [1, 7], [2, 3], [4, 3]]);
  } else {
    // pena
    for (let k = 0; k < 7; k++) P([[6 - k, 1 + k]]);
    P([[5, 1], [6, 2], [4, 2], [6, 3], [3, 3], [5, 4], [2, 4], [4, 5]]);
  }
}
// guarda (o avesso da capa): papel vinho escuro com um padrão miúdo de losangos e pontinhos dourados, IMPRESSO e já apagado (a tinta pegou
// desigual e gastou: some em manchas), e a etiqueta do dono colada: DIÁRIO, o dado e as duas linhas. A dobra do couro cobre as beiradas.
// O fundo é desenhado uma vez só (antes era refeito pixel a pixel a cada redesenho da folha do índice)
let endBase: HTMLCanvasElement | null = null;
function endpaperBase(): HTMLCanvasElement {
  if (endBase) return endBase;
  const c = document.createElement('canvas');
  c.width = PW;
  c.height = PH;
  const g = c.getContext('2d')!;
  const img = g.createImageData(PW, PH);
  const n = smooth(77, 18);
  const fade = smooth(78, 13);
  const rr = rngf(79);
  for (let y = 0; y < PH; y++)
    for (let x = 0; x < PW; x++) {
      const dSpine = PW - 1 - x;
      const k = (0.88 + 0.12 * n(x, y) + (rr() - 0.5) * 0.05) * (dSpine < 18 ? 0.6 + (0.4 * dSpine) / 18 : 1);
      // o padrão: a cada 12 px um losango vazado, e um ponto no meio de cada vão; a impressão falha em manchas e pixel a pixel
      const gx = ((x % 12) + 12) % 12;
      const gy = ((y % 12) + 12) % 12;
      const dd = Math.abs(gx - 6) + Math.abs(gy - 6);
      const ink = clamp01(fade(x, y) * 1.5 - 0.1) * (rr() < 0.12 ? 0.4 : 1);
      const p = dd === 3 || (gx === 0 && gy === 0) ? ink : 0;
      const o = (y * PW + x) * 4;
      img.data[o] = (88 + (150 - 88) * p) * k;
      img.data[o + 1] = (34 + (108 - 34) * p) * k;
      img.data[o + 2] = (28 + (62 - 28) * p) * k;
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  // a dobra do couro por cima das beiradas da guarda (com o couro esfolado na quina e a cola que escureceu a beirada do papel)
  g.fillStyle = 'rgba(16,4,2,0.35)';
  g.fillRect(4, 5, PW - 4, 2);
  g.fillRect(4, PH - 6, PW - 4, 1);
  g.fillRect(5, 4, 2, PH - 8);
  g.fillStyle = '#5a2216';
  g.fillRect(0, 0, PW, 4);
  g.fillRect(0, PH - 4, PW, 4);
  g.fillRect(0, 0, 4, PH);
  g.fillStyle = 'rgba(142,90,58,0.45)';
  for (const [x, y, w, h] of [[0, 0, 3, 2], [0, 0, 2, 3], [0, PH - 2, 3, 2], [0, PH - 3, 2, 3]]) g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,190,150,0.25)';
  g.fillRect(4, 4, PW - 4, 1);
  g.fillRect(4, 4, 1, PH - 8);
  endBase = c;
  return c;
}
function endpaper(ctx: CanvasRenderingContext2D, label = true) {
  ctx.drawImage(endpaperBase(), 0, 0);
  if (!label) return;
  // a etiqueta colada (papel claro, moldura dupla, levemente torta não: reta e limpa, para ler)
  // (CUADERNO e NOTEBOOK têm 8 letras: a etiqueta alarga 6 pixels e o passo das letras aperta 1)
  const nb = tx(P.notebook);
  const long = textWidth(nb, 2) > 86;
  const lx = long ? 14 : 17;
  const ly = 22;
  const lw = long ? 100 : 94;
  const lh = 132;
  ctx.drawImage(paper('L'), 20, 20, lw, lh, lx, ly, lw, lh);
  ctx.fillStyle = 'rgba(10,6,10,0.4)';
  ctx.fillRect(lx + 2, ly + lh, lw, 2);
  ctx.fillRect(lx + lw, ly + 2, 2, lh);
  ctx.fillStyle = INK2;
  ctx.fillRect(lx + 3, ly + 3, lw - 6, 1);
  ctx.fillRect(lx + 3, ly + lh - 4, lw - 6, 1);
  ctx.fillRect(lx + 3, ly + 3, 1, lh - 6);
  ctx.fillRect(lx + lw - 4, ly + 3, 1, lh - 6);
  for (let x = lx + 6; x < lx + lw - 6; x += 2) {
    ctx.fillRect(x, ly + 5, 1, 1);
    ctx.fillRect(x, ly + lh - 6, 1, 1);
  }
  const cx = lx + lw / 2;
  drawCentered(ctx, nb, cx, ly + 12, INK, 2, long ? ADV * 2 - 1 : ADV * 2);
  rule(ctx, Math.round(cx), ly + 36, 32);
  drawGlyph(ctx, LEX.dado.g!, Math.round(cx), ly + 70, 50, INK);
  drawCentered(ctx, tx(P.saw), cx, ly + 102, INK2);
  drawCentered(ctx, tx(P.think), cx, ly + 114, INK2);
}

// o papel de uma folha sem nada escrito (as folhas do meio de um maço virando de uma vez, book3d.ts)
export const blankPaper = (side: 'L' | 'R') => paper(side, 0);
// gera de antemão, UM pedaço por chamada, os papéis (cada folha com a sua marca de uso) e a guarda; o livro chama quando o navegador está à
// toa, para a 1ª virada até cada folha não pagar o papel dela no meio da animação. Devolve se ainda falta algum
export function warmPaper(): boolean {
  for (const side of ['L', 'R'] as const)
    for (let v = 0; v < 4; v++)
      if (!papers[side + v]) {
        paper(side, v);
        return true;
      }
  if (!endBase) {
    endpaperBase();
    return true;
  }
  return false;
}

// a linha das folhas dela no índice, ANTES de o personagem ler o relato (ele ainda não sabe de quem é o caderno); depois, "Dela"
export const HER_ROW_BEFORE = P.leaves;
// (saves de antes desta regra: quem já escreveu sobre BRASEIRO no tutorial já leu o relato)
const herKnown = (d: DiaryState) => d.herKnown ?? !!(d.notes?.brasa ?? '').trim();

// o lugar de ANOTAR um símbolo (a página da direita dos Símbolos e da Cópia): o símbolo grande, onde foi visto, a anotação dela (sépia, se
// houver) e as linhas do jogador
function noteEditor(ctx: CanvasRenderingContext2D, x0: number, cur: string, d: DiaryState, view: View, regions: Region[]) {
  const cx = x0 + CW / 2;
  drawWord(ctx, cur, x0 + 8, 14, CW - 16, 36, INK); // o símbolo direto no papel, sem caixa
  heading(ctx, tx(P.seenIn), 'R', 54);
  drawCentered(ctx, d.seen[cur]?.room ? shortRoom(roomTitle(d.seen[cur].room)) : tx(P.aPlace), cx, 71, INK);
  drawCentered(ctx, tx(P.whatI), cx, 85, INK);
  drawCentered(ctx, tx(P.means), cx, 95, INK);
  ctx.fillStyle = INK2;
  ctx.fillRect(x0 + 10, 106, CW - 20, 1);
  ctx.fillRect(Math.round(cx) - 1, 105, 3, 3);
  // a anotação DELA (tinta sépia, não se apaga): a 1ª linha, com o rabisco ao lado
  const her = HER_NOTES[cur];
  let by = 110;
  let nl = 4;
  if (her) {
    drawText(ctx, tx(her.text), Math.min(x0 + 1, Math.round(cx - textWidth(tx(her.text)) / 2)), by, SEPIA); // (a mais comprida, centrada: passava da margem)
    if (her.doodle === 'brasa') herBrazier(ctx, x0 + CW - 26, by - 4);
    by += LINE + 4;
    nl = 3;
  }
  // área de anotação pautada (a do jogador)
  const editing = view.editing === 'note';
  ctx.fillStyle = editing ? RED : 'rgba(122,80,48,0.45)';
  for (let i = 0; i < nl; i++) ctx.fillRect(x0, by + i * LINE + 9, CW, 1);
  if (view.pulse) {
    // modo guiado: o campo pisca em dourado pedindo uma palavra
    ctx.fillStyle = GOLD;
    ctx.fillRect(x0 - 2, by - 3, CW + 4, 1);
    ctx.fillRect(x0 - 2, by + nl * LINE + 2, CW + 4, 1);
    ctx.fillRect(x0 - 2, by - 3, 1, nl * LINE + 6);
    ctx.fillRect(x0 + CW + 1, by - 3, 1, nl * LINE + 6);
  }
  const note = d.notes[cur] ?? '';
  const txt = note + (editing && view.caret ? '_' : '');
  if (!note && !editing) drawText(ctx, tx(P.thinkDots), x0 + 1, by, INK2);
  lines(ctx, wrap(txt, CH), x0 + 1, by, INK, nl);
  regions.push({ x: x0 - 2, y: by - 2, w: CW + 4, h: nl * LINE + 4, id: 'edit:note' });
}

// O círculo de tinta à volta do escolhido: uma volta de caneta que começa em cima à direita, treme um pouco e passa do ponto onde começou (redondo e vermelho: nunca se confunde com a moldura
// de um símbolo, que é quadrada e da tinta da escrita)
function circulo(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, n = 0) {
  ctx.fillStyle = 'rgba(250,226,180,0.4)'; // (o papel um pouco mais claro por dentro)
  for (let y = -ry + 1; y < ry; y++) {
    const w = Math.floor(rx * Math.sqrt(1 - (y / ry) ** 2)) - 1;
    ctx.fillRect(Math.round(cx - w), Math.round(cy + y), 2 * w + 1, 1);
  }
  ctx.fillStyle = RED;
  const N = 150;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = -0.95 + u * (Math.PI * 2 + 0.42);
    const k = 1 + 0.028 * Math.sin(a * 2 + n * 1.7) - 0.07 * (u - 0.5); // (a volta fecha um pouco por dentro de onde começou)
    const x = Math.round(cx + Math.cos(a) * rx * k);
    const y = Math.round(cy + Math.sin(a) * ry * k);
    ctx.fillRect(x, y, u > 0.12 && u < 0.86 && Math.abs(Math.cos(a)) > 0.45 ? 2 : 1, u > 0.2 && u < 0.8 && Math.sin(a) > 0.2 ? 2 : 1);
  }
}

// as casas de uma frase copiada (a Cópia e as Conversas): o símbolo, a anotação dele embaixo (a última linha, cortada no que cabe; nada anotado
// = um pontilhado esperando) e a região de toque (`csel:` na Cópia, `vsel:` nas Conversas)
function phraseCells(ctx: CanvasRenderingContext2D, side: 'L' | 'R', x0: number, cells: { id: string; side: 'L' | 'R'; row: number; col: number }[], sel: number | null, d: DiaryState, regions: Region[], tag: string) {
  cells.forEach((c, i) => {
    if (c.side !== side) return;
    const cx = x0 + c.col * 52;
    const cy = c.row;
    if (!c.id) {
      // a LACUNA da escrita: um quadrado vazio, como na pedra (nunca preenchido com o que estiver aceso)
      ctx.fillStyle = INK;
      ctx.fillRect(cx + 16, cy + 1, 16, 1);
      ctx.fillRect(cx + 16, cy + 16, 16, 1);
      ctx.fillRect(cx + 16, cy + 1, 1, 16);
      ctx.fillRect(cx + 31, cy + 1, 1, 16);
      return;
    }
    if (sel === i) {
      circulo(ctx, cx + 23.5, cy + 9.5, glyphsOf(c.id).length > 1 ? 25 : 17, 13, i);
    }
    drawWord(ctx, c.id, cx + 3, cy, 42, 20, INK);
    // a anotação dele, a lápis, cortada no que cabe (8 letras)
    const raw = (d.notes[c.id] ?? '').split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? '';
    if (raw) {
      const t = raw.length > 8 ? `${raw.slice(0, 7).trimEnd()}…` : raw;
      drawCentered(ctx, t, cx + 24, cy + 22, INK);
    } else {
      ctx.fillStyle = INK2;
      for (let px = cx + 10; px < cx + 39; px += 3) ctx.fillRect(px, cy + 29, 1, 1);
    }
    regions.push({ x: cx - 1, y: cy - 1, w: 50, h: 34, id: `${tag}:${i}` });
  });
}

// A CÓPIA (DESIGN.md §101): a frase que o jogador estava lendo quando abriu o caderno (ou as falas da última conversa), copiada a lápis, com a
// anotação DELE embaixo de cada símbolo (a última linha; nada anotado = um pontilhado esperando). Cada frase começa numa fileira nova, dois
// símbolos por fileira: três fileiras na página da esquerda e quatro na da direita. Tocar num símbolo faz a página da direita virar o lugar
// de anotar ele (tocar de novo volta para a cópia).
const COPY_ROWS_L = [46, 80, 114];
const COPY_ROWS_R = [16, 52, 88, 124];
export function copyCells(d: DiaryState): { id: string; side: 'L' | 'R'; row: number; col: number }[] {
  const out: { id: string; side: 'L' | 'R'; row: number; col: number }[] = [];
  let r = 0;
  const cap = COPY_ROWS_L.length + COPY_ROWS_R.length;
  for (const line of d.copy?.lines ?? []) {
    for (let k = 0; k < line.length && r < cap; k += 2, r++) {
      for (let c = 0; c < 2 && k + c < line.length; c++) {
        const L = r < COPY_ROWS_L.length;
        out.push({ id: line[k + c], side: L ? 'L' : 'R', row: L ? COPY_ROWS_L[r] : COPY_ROWS_R[r - COPY_ROWS_L.length], col: c });
      }
    }
  }
  return out;
}
function renderCopy(ctx: CanvasRenderingContext2D, side: 'L' | 'R', x0: number, d: DiaryState, view: View, regions: Region[]) {
  const cells = copyCells(d);
  const sel = view.copySel != null && cells[view.copySel] ? view.copySel : null;
  if (side === 'L') {
    heading(ctx, tx(P.COPY), side);
    // de onde ele copiou ("parede, Sala 24" cabe nos 16 caracteres da linha)
    // (a giz: o giz é a pista de que a frase é boato, a cópia não pode perder isso)
    const from = d.copy!.from === 'parede' ? `${tx(d.copy!.chalk ? P.chalk : P.wall)}, ${shortRoom(roomTitle(d.copy!.room || ''))}` : tx(P.fromTalk);
    drawCentered(ctx, from.length > 16 ? `${from.slice(0, 15)}…` : from, x0 + CW / 2, 31, INK2);
  }
  if (side === 'R' && sel !== null) {
    noteEditor(ctx, x0, cells[sel].id, d, view, regions);
    return;
  }
  phraseCells(ctx, side, x0, cells, sel, d, regions, 'csel');
  // (cópia curta: a página da direita fica livre, com um lembrete a lápis de que dá para anotar ali)
  if (side === 'R' && sel === null && !cells.some((c) => c.side === 'R')) {
    drawCentered(ctx, tx(P.tapSym), x0 + CW / 2, 70, INK2);
    drawCentered(ctx, tx(P.toNote), x0 + CW / 2, 80, INK2);
  }
}

// AS CONVERSAS (DESIGN.md §232; story/conversas.ts). A LISTA: os lugares, por capítulo (o número do capítulo em glifo e o nome dele), cada linha
// leva à 1ª folha daquela conversa. Cada TRECHO DE FALA numa folha dupla: à esquerda o nome do lugar, o QUADRO do momento (colado como uma
// gravura, em tons de tinta) e as duas primeiras fileiras das falas; à direita, o resto. Embaixo de cada símbolo, a anotação DELE (a de agora:
// a folha «melhora» sozinha conforme ele aprende); tocar num símbolo faz a página da direita virar o lugar de anotar ele, como na Cópia.
const CONV_LIST_L = 10; // linhas da lista na página da esquerda (embaixo do título) e na da direita
const CONV_LIST_R = 11;
const CONV_ROWS_L = [81, 115];
const CONV_ROWS_R = [16, 52, 88, 124];
const QUADRO = { y: 25, w: 100, h: 50 };
// o título de uma conversa: o nome da sala (como a tela o mostra) ou o título próprio dela (o prólogo)
const convTitle = (c: Conv) => (c.titulo ? tx(c.titulo) : shortRoom(roomTitle(c.lugar)));
// as linhas da lista: um separador por capítulo (to = -1) e uma linha por conversa (to = quantas folhas até a 1ª dela, contadas dos trechos)
function convRows(d: DiaryState): { cap: number; lugar: string; n: number; to: number }[] {
  const out: { cap: number; lugar: string; n: number; to: number }[] = [];
  let cap = 0;
  heardParts(d.convs).forEach((h, k) => {
    if (h.conv.cap !== cap) out.push({ cap: (cap = h.conv.cap), lugar: '', n: 0, to: -1 });
    if (h.first) out.push({ cap, lugar: convTitle(h.conv), n: 1, to: k });
    else out[out.length - 1].n++;
  });
  return out;
}
// as casas (símbolo a símbolo) de um trecho: cada fala começa numa fileira nova, dois símbolos por fileira
export function convCells(falas: string[][]): { id: string; side: 'L' | 'R'; row: number; col: number }[] {
  const out: { id: string; side: 'L' | 'R'; row: number; col: number }[] = [];
  let r = 0;
  const cap = CONV_ROWS_L.length + CONV_ROWS_R.length;
  for (const line of falas) {
    for (let k = 0; k < line.length && r < cap; k += 2, r++) {
      for (let c = 0; c < 2 && k + c < line.length; c++) {
        const L = r < CONV_ROWS_L.length;
        out.push({ id: line[k + c], side: L ? 'L' : 'R', row: L ? CONV_ROWS_L[r] : CONV_ROWS_R[r - CONV_ROWS_L.length], col: c });
      }
    }
  }
  return out;
}
// o trecho de fala de uma folha da seção (null = é uma folha da lista)
export function convPartAt(spread: number, d: DiaryState, lay: Layout) {
  const k = spread - lay.convAt - lay.convListN;
  return lay.convAt > 0 && k >= 0 ? (heardParts(d.convs)[k] ?? null) : null;
}
function renderConv(ctx: CanvasRenderingContext2D, side: 'L' | 'R', x0: number, d: DiaryState, view: View, lay: Layout, regions: Region[]) {
  const s = view.spread;
  const heard = heardParts(d.convs);
  if (s < lay.convAt + lay.convListN) {
    // ── a lista dos lugares ──
    const pg = s - lay.convAt;
    const per = CONV_LIST_L + CONV_LIST_R;
    const rows = convRows(d).slice(pg * per, pg * per + per);
    const mine = side === 'L' ? rows.slice(0, CONV_LIST_L) : rows.slice(CONV_LIST_L);
    if (side === 'L') heading(ctx, tx(P.TALKS), side);
    mine.forEach((r, i) => {
      const y = (side === 'L' ? 34 : 18) + i * 12;
      if (r.to < 0) {
        // o capítulo: o número em glifo e o nome
        const def = chapter(r.cap);
        let gx = x0 + 1;
        (def?.num ?? (r.cap === 0 ? ['n0'] : [])).forEach((g) => {
          drawWord(ctx, g, gx, y - 1, 9, 10, INK2);
          gx += 10;
        });
        if (def) drawText(ctx, tx(def.title), gx + 3, y, INK2);
        ctx.fillStyle = INK2;
        const a = gx + 3 + textWidth(def ? tx(def.title) : '') + 4;
        if (a < x0 + CW - 2) ctx.fillRect(a, y + 5, x0 + CW - 2 - a, 1);
        return;
      }
      const label = r.lugar.length > 13 ? `${r.lugar.slice(0, 12).trimEnd()}…` : r.lugar;
      const n = String(r.n);
      drawText(ctx, label, x0 + 6, y, INK);
      drawText(ctx, n, x0 + CW - textWidth(n) - 2, y, INK2);
      ctx.fillStyle = INK2;
      for (let px = x0 + 6 + textWidth(label) + 4; px < x0 + CW - textWidth(n) - 6; px += 3) ctx.fillRect(px, y + 9, 1, 1);
      regions.push({ x: x0 - 2, y: y - 2, w: CW + 4, h: 12, id: `goto:${lay.convAt + lay.convListN + r.to}` });
    });
    return;
  }
  // ── um trecho de fala ──
  const k = s - lay.convAt - lay.convListN;
  const h = heard[k];
  if (!h) return;
  const cells = convCells(h.part.falas);
  const sel = view.convSel && view.convSel.s === s && cells[view.convSel.i] ? view.convSel.i : null;
  if (side === 'L') {
    const full = convTitle(h.conv);
    // (um título comprido, como o da 3ª e o da 4ª história do Contador, vai em duas linhas, partido na palavra mais perto do meio; o quadro começa em y = 25)
    const palavras = full.split(' ');
    const partes = palavras.slice(1).map((_, i) => [palavras.slice(0, i + 1).join(' '), palavras.slice(i + 1).join(' ')]);
    const duas = full.length > 16 ? partes.sort((p, q) => Math.max(p[0].length, p[1].length) - Math.max(q[0].length, q[1].length))[0] : undefined;
    if (duas && Math.max(duas[0].length, duas[1].length) <= 16) duas.forEach((l, i) => drawCentered(ctx, l, x0 + CW / 2, 3 + i * 10, INK2));
    else drawCentered(ctx, full.length > 16 ? `${full.slice(0, 15).trimEnd()}…` : full, x0 + CW / 2, 12, INK2);
    // o quadro: uma gravura colada (a sombra do papel embaixo e à direita, o fio de tinta em volta)
    const img = quadro(h.part.id);
    if (heard[k + 1]) quadro(heard[k + 1].part.id); // (a da folha seguinte já vem vindo)
    ctx.fillStyle = 'rgba(90,50,20,0.22)';
    ctx.fillRect(x0 + 1, QUADRO.y + QUADRO.h + 1, QUADRO.w + 1, 1);
    ctx.fillRect(x0 + QUADRO.w + 1, QUADRO.y + 1, 1, QUADRO.h + 1);
    ctx.fillStyle = 'rgba(90,50,20,0.14)';
    ctx.fillRect(x0, QUADRO.y, QUADRO.w, QUADRO.h);
    if (img) ctx.drawImage(img, x0, QUADRO.y, QUADRO.w, QUADRO.h);
    ctx.fillStyle = INK2;
    ctx.fillRect(x0 - 1, QUADRO.y - 1, QUADRO.w + 2, 1);
    ctx.fillRect(x0 - 1, QUADRO.y + QUADRO.h, QUADRO.w + 2, 1);
    ctx.fillRect(x0 - 1, QUADRO.y - 1, 1, QUADRO.h + 2);
    ctx.fillRect(x0 + QUADRO.w, QUADRO.y - 1, 1, QUADRO.h + 2);
  }
  if (side === 'R' && sel !== null) {
    noteEditor(ctx, x0, cells[sel].id, d, view, regions);
    return;
  }
  phraseCells(ctx, side, x0, cells, sel, d, regions, 'vsel');
  if (side === 'R' && sel === null && !cells.some((c) => c.side === 'R')) {
    drawCentered(ctx, tx(P.tapSym), x0 + CW / 2, 70, INK2);
    drawCentered(ctx, tx(P.toNote), x0 + CW / 2, 80, INK2);
  }
}

// leva a lista de regiões a sério: dá para clicar em quase tudo que está escrito
export function renderPage(ctx: CanvasRenderingContext2D, side: 'L' | 'R', view: View, d: DiaryState, lay: Layout): Region[] {
  if (view.spread === lay.mapAt) return renderMapHalf(ctx, side, view, d, lay);
  ctx.clearRect(0, 0, PW, PH);
  const regions: Region[] = [];
  const x0 = X0(side);
  const s = view.spread;
  if (s === 0 && side === 'L') {
    // a contracapa por dentro: papel marmorizado (guarda) com a etiqueta do dono colada
    endpaper(ctx);
    return regions;
  }
  if (s === lay.gemsAt) {
    // o fim do caderno: à esquerda a guarda solta (o mesmo papel vinho, sem etiqueta), com a seta e o índice em ouro gasto para voltar;
    // à direita, a parte dura da capa de trás (desenhada à parte: book/bookart.ts, drawGemBoard)
    endpaper(ctx, false);
    if (side === 'L') {
      arrow(ctx, 14, PH - 19, -1, GOLD);
      regions.push({ x: 8, y: PH - 24, w: 16, h: 14, id: 'prev' });
      ctx.fillStyle = GOLD;
      for (let i = 0; i < 3; i++) ctx.fillRect(30, PH - 19 + i * 2, 7, 1);
      regions.push({ x: 26, y: PH - 24, w: 16, h: 14, id: 'goto:0' });
      const hv = regions.find((r) => r.id === view.hover);
      if (hv) {
        ctx.fillStyle = HILITE;
        ctx.fillRect(hv.x, hv.y + hv.h - 1, hv.w, 1);
      }
    }
    return regions;
  }
  ctx.drawImage(paper(side, s === 0 ? 0 : (s * 5 + (side === 'L' ? 0 : 2)) % 4), 0, 0); // cada folha com a sua marca de uso (ou nenhuma)
  const HR = HER_RELATO.length;
  const hk = s >= lay.herAt && s < lay.dictAt ? (s - lay.herAt) * 2 + (side === 'L' ? 0 : 1) : -1;
  const torn = hk >= HR && hk - HR < HER_PAGES.length && (!(d.pages ?? []).includes(HER_PAGES[hk - HR].id) || (HER_PAGES[hk - HR].id === 'nota' && (view.notaK ?? 1) < 1));
  if (!torn && s > 0) wear(ctx, side, s); // o caderno é usado: rasuras, fuligem, cantos dobrados, lápis apagado
  chrome(ctx, side, view.spread, lay, regions, torn);

  if (s === 0) {
    {
      drawCentered(ctx, tx(P.index), PW / 2 + 4, 18, INK, 2);
      rule(ctx, Math.round(x0 + CW / 2), 40, CW / 2 - 6);
      // [rótulo, contagem, folha, ícone]
      const rows: [string, string, number, number][] = [
        // (a NOTA, a 1ª folha depois do relato, só cai no cap. 5: até ser achada, não entra na contagem; o buraco dela fica à vista)
        [tx(herKnown(d) ? P.hers : HER_ROW_BEFORE), `${(d.pages ?? []).length}/${HER_PAGES.length - ((d.pages ?? []).includes('nota') ? 0 : 1)}`, lay.herAt, 3],
        [tx(P.symbols), `${d.order.length}`, lay.dictAt, 0],
        [tx(P.faces), `${FACES.filter((f) => f.unlocked).length}/6`, lay.facesAt, 1],
        ...(lay.textsN ? ([[tx(P.texts), `${d.texts.length}`, lay.textsAt, 2]] as [string, string, number, number][]) : []),
        ...(lay.convAt > 0 ? ([[tx(P.talks), `${convRows(d).filter((r) => r.to >= 0).length}`, lay.convAt, 7]] as [string, string, number, number][]) : []),
        [tx(P.map), `${d.rooms.length}`, lay.mapAt, 4],
        [tx(P.notes), '', lay.notesAt, 5],
        [tx(P.gems), `${(d.gems ?? []).length}/21`, lay.gemsAt, 6],
      ];
      if (lay.copyAt > 0) rows.unshift([tx(P.copy), '', lay.copyAt, 2]);
      const step = rows.length > 8 ? 10 : rows.length > 7 ? 11 : 12;
      rows.forEach(([label, n, to, ico], i) => {
        const y = 46 + i * step;
        indexIcon(ctx, ico, x0 + 1, y);
        drawText(ctx, label, x0 + 12, y, INK);
        if (n) drawText(ctx, n, x0 + CW - textWidth(n) - 2, y, INK2);
        // pontilhado
        ctx.fillStyle = INK2;
        const a = x0 + 12 + textWidth(label) + 4;
        const b = x0 + CW - textWidth(n) - 6;
        for (let px = a; px < b; px += 3) ctx.fillRect(px, y + 9, 1, 1);
        regions.push({ x: x0 - 2, y: y - 2, w: CW + 4, h: 12, id: `goto:${to}` });
      });
      ctx.fillStyle = INK2;
      ctx.fillRect(x0 + 8, 137, CW - 16, 1);
      diamond(ctx, Math.round(x0 + CW / 2), 137, INK2);
      drawCentered(ctx, tx(P.putAway), x0 + CW / 2, 141, INK2);
      regions.push({ x: x0, y: 139, w: CW, h: 13, id: 'close' });
    }
  } else if (s >= lay.dictAt && s < lay.facesAt) {
    const page = s - lay.dictAt;
    const items = d.order.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    const cur = view.sel && d.seen[view.sel] ? view.sel : (d.order[0] ?? null);
    if (side === 'L') {
      heading(ctx, tx(P.SYMBOLS), side);
      if (!items.length) {
        lines(ctx, wrap(tx(P.sawLow), CH), x0, 44, SEPIA, 10); // (a letra dela: o caderno não explica nada)
      } else {
        items.forEach((id, i) => {
          const cx = x0 + (i % 3) * 35;
          const cy = 34 + Math.floor(i / 3) * 28;
          // (Pedro, 27/12) sem casinha em volta: a moldura é PARTE do símbolo (o □ das coisas; os números não têm), e uma caixa à volta de todos confundia. O escolhido leva um círculo a
          // tinta vermelha, feito à mão; os outros ficam um pouco mais claros
          if (cur === id) circulo(ctx, cx + 15.5, cy + 11.5, 17, 13, i);
          drawWord(ctx, id, cx + 4, cy + 2, 24, 19, cur === id ? INK : INK_LEVE);
          // já tem anotação dele: um visto da mesma caneta vermelha, no canto (vermelho = o que ELE marcou; a tinta escura = a língua, para nada parecer parte do símbolo)
          if (cur !== id && d.notes[id]?.trim()) {
            ctx.fillStyle = RED;
            for (const [vx, vy] of [[0, 3], [1, 4], [2, 5], [3, 4], [3, 3], [4, 2], [5, 1], [5, 0], [6, -1]]) ctx.fillRect(cx + 27 + vx, cy + 20 + vy, 1, 1);
          }
          regions.push({ x: cx, y: cy, w: 32, h: 26, id: `sel:${id}` });
        });
      }
    } else if (cur) {
      noteEditor(ctx, x0, cur, d, view, regions);
    } else {
      lines(ctx, wrap(tx(P.sawDot), CH), x0, 30, SEPIA, 2);
      lines(ctx, wrap(tx(P.thinkDot), CH), x0, 44, SEPIA, 2);
    }
  } else if (s === lay.copyAt && d.copy) {
    renderCopy(ctx, side, x0, d, view, regions);
  } else if (lay.convAt > 0 && s >= lay.convAt && s < lay.convAt + lay.convN) {
    renderConv(ctx, side, x0, d, view, lay, regions);
  } else if (lay.autosAt > 0 && s >= lay.autosAt && s < lay.autosAt + lay.autosN) {
    renderAutos(ctx, side, x0, s - lay.autosAt, d);
  } else if (s === lay.facesAt) {
    // as faces (DESIGN.md §147), sem número nem nome: todas começam numa interrogação; a face que o dado ganhou (e cuja palavra ele já viu)
    // vira o GLIFO dela, a tinta, e ao lado vai o que ELE anotou para essa palavra no dicionário (a última linha: as respostas às perguntas
    // do dado entram embaixo); nada anotado = a linha a lápis esperando. Tocar numa face com glifo abre a palavra no dicionário.
    if (side === 'L') heading(ctx, tx(P.FACES), side);
    const list = side === 'L' ? FACES.slice(0, 3) : FACES.slice(3, 6);
    list.forEach((f, i) => {
      const y = (side === 'L' ? 34 : 22) + i * 40;
      const w = faceWord(f.n, d);
      if (!(w && view.inkCard === f.n)) faceCard(ctx, x0, y, w); // (a que entra a tinta é desenhada à parte, por cima do papel)
      if (!w) return;
      const tx0 = x0 + 36;
      const note = (d.notes[w] ?? '').split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? '';
      const per = Math.floor((x0 + CW - tx0) / ADV);
      if (note) {
        const ls = wrap(note, per);
        const two = ls.slice(0, 2);
        if (ls.length > 2) two[1] = `${two[1].slice(0, per - 1).trimEnd()}…`;
        two.forEach((l, k) => drawText(ctx, l, tx0, y + (two.length === 1 ? 9 : 4) + k * LINE, INK));
      } else {
        ctx.fillStyle = PENCIL_LINE;
        for (let px = tx0; px < x0 + CW - 2; px += 2) ctx.fillRect(px, y + 19, 1, 1);
      }
      regions.push({ x: x0 - 2, y: y - 2, w: CW + 4, h: 32, id: `word:${w}` });
    });
  } else if (s >= lay.herAt && s < lay.dictAt) {
    // as páginas DELA: o relato (as duas primeiras, para no meio da frase) e, depois, as folhas arrancadas (buracos até serem achadas)
    const k = (s - lay.herAt) * 2 + (side === 'L' ? 0 : 1);
    if (k < HER_RELATO.length) {
      ruled(ctx, x0, 18, 13);
      lines(ctx, HER_RELATO[k].flatMap((p) => ['', ...wrap(tx(p), CH)]).slice(1), x0, 18, SEPIA, 13);
    } else if (k - HER_RELATO.length < HER_PAGES.length) {
      const pg = HER_PAGES[k - HER_RELATO.length];
      if (pg.id === 'nota' && (d.pages ?? []).includes('nota')) {
        const e = view.notaK ?? 1;
        if (e < 1) tornPage(ctx, side, k);
        if (e > 0) {
          // a folha escorrega da beirada de fora para o lombo; no fim, a fita a prende
          ctx.save();
          const fora = Math.round((1 - e) * PW);
          ctx.translate(side === 'L' ? -fora : fora, 0);
          if (e < 1) ctx.drawImage(paper(side), 0, 0);
          ruled(ctx, x0, 18, 13);
          notaDela(ctx, pg.body.map((p) => tx(p)), x0);
          ctx.restore();
          if (e >= 1) tape(ctx, side);
        }
      } else if ((d.pages ?? []).includes(pg.id)) {
        ruled(ctx, x0, 18, 13);
        tape(ctx, side);
        lines(ctx, pg.body.flatMap((p) => ['', ...wrap(tx(p), CH)]).slice(1), x0, 18, SEPIA, 13);
      } else tornPage(ctx, side, k);
    }
  } else if (s >= lay.textsAt && s < lay.mapAt) {
    const entry = d.texts.length ? TEXTS[d.texts[s - lay.textsAt]] : null;
    if (!entry) {
      if (side === 'L') {
        heading(ctx, tx(P.TEXTS), side);
        lines(ctx, wrap(tx(P.whole), CH), x0, 44, SEPIA, 10);
      }
    } else {
      const all = [tx(entry.title), `${tx(P.by)} ${tx(entry.by)}`, '', ...entry.body.flatMap((p) => ['', ...wrap(tx(p), CH)])];
      const wrapped = all.flatMap((l, i) => (i < 2 ? wrap(l, CH) : [l]));
      const cap = Math.floor((PH - 46) / LINE);
      const part = wrapped.slice(side === 'L' ? 0 : cap, side === 'L' ? cap : cap * 2);
      ruled(ctx, x0, 16, cap);
      part.forEach((l, i) => drawText(ctx, l, x0, 16 + i * LINE, side === 'L' && i === 0 ? INK : side === 'L' && i === 1 ? INK2 : INK));
    }
  } else {
    // notas livres: o texto continua da página da esquerda para a da direita
    const editing = view.editing === 'free';
    const all = wrap(d.free + (editing && view.caret ? '_' : ''), CH);
    if (side === 'L') {
      heading(ctx, tx(P.NOTES), side);
      lines(ctx, all.length || editing ? all : wrap('...', CH), x0, 34, all.length || editing ? INK : INK2, 12);
      ruled(ctx, x0, 34, 12);
      regions.push({ x: x0 - 2, y: 30, w: CW + 4, h: 124, id: 'edit:free' });
    } else {
      lines(ctx, all.slice(12), x0, 16, INK, 13);
      ruled(ctx, x0, 16, 13);
      regions.push({ x: x0 - 2, y: 12, w: CW + 4, h: 140, id: 'edit:free' });
    }
  }

  guideFrame(ctx, regions, view);
  // realce da região sob o dedo/mouse
  const hv = regions.find((r) => r.id === view.hover);
  if (hv && !hv.id.startsWith('edit:')) {
    ctx.fillStyle = RED;
    ctx.fillRect(hv.x, hv.y + hv.h - 1, hv.w, 1);
  }
  return regions;
}

// ══ o mapa: ocupa as DUAS páginas, na horizontal ══════════════════════════
const named = (key: string, list: string[]) => list.some((n) => n === key || n.startsWith(`${key} `));

export function currentFloor(view: View, d: DiaryState): number {
  if (view.floor !== null) return view.floor;
  const w = getWorld();
  return w.rooms.find((r) => d.here && named(r.key, [d.here]))?.floor ?? 0;
}

export const MAP_AREA = { x: 10, y: 22, w: 2 * PW - 20, h: 128 };
export const mapOrigin = () => {
  const w = getWorld();
  if (w.px) return { ox: MAP_AREA.x + Math.round((MAP_AREA.w - w.px.pw) / 2), oy: MAP_AREA.y + Math.round((MAP_AREA.h - w.px.ph) / 2) };
  return { ox: Math.round((2 * PW - w.cols * CELL_W) / 2), oy: 24 };
};

let memo: { d: DiaryState; sig: string; cvs: HTMLCanvasElement; regs: Region[]; note: HereNote | null } | null = null;

function drawStroke(ctx: CanvasRenderingContext2D, st: Stroke) {
  ctx.fillStyle = (PENS[st.c] ?? PENS[0]).color;
  if (st.p.length === 2) ctx.fillRect(Math.round(st.p[0] / 2), Math.round(st.p[1] / 2), 1, 1);
  for (let i = 2; i < st.p.length; i += 2) plot(ctx, st.p[i - 2] / 2, st.p[i - 1] / 2, st.p[i] / 2, st.p[i + 1 - 0] / 2, 1);
}

function drawRoom(ctx: CanvasRenderingContext2D, r: MapRoom, ox: number, oy: number, here: boolean, px = false) {
  // (mapa em pixels: a sala do tamanho dela; em células: a grade de sempre)
  if (px && r.parts?.length) {
    // a forma de verdade: a união dos retângulos, com o contorno só por fora
    const P = r.parts.map((q) => [Math.round(ox + q.x), Math.round(oy + q.y), Math.round(ox + q.x + q.w), Math.round(oy + q.y + q.h)]);
    const x0 = Math.min(...P.map((q) => q[0]));
    const y0 = Math.min(...P.map((q) => q[1]));
    const W = Math.max(...P.map((q) => q[2])) - x0 + 1;
    const H = Math.max(...P.map((q) => q[3])) - y0 + 1;
    const m = new Uint8Array(W * H);
    for (const [a, b, c, d] of P) for (let y = b; y < d; y++) for (let x = a; x < c; x++) m[(y - y0) * W + (x - x0)] = 1;
    const at = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    ctx.fillStyle = here ? '#f0cf86' : HILITE;
    for (const [a, b, c, d] of P) ctx.fillRect(a, b, c - a, d - b);
    ctx.fillStyle = INK;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) && (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1))) ctx.fillRect(x0 + x, y0 + y, 1, 1);
    drawHoles(ctx, r, ox, oy);
    return;
  }
  const rx = px ? Math.round(ox + r.x) : ox + r.x * CELL_W;
  const ry = px ? Math.round(oy + r.y) : oy + r.y * CELL_H;
  const rw = px ? Math.max(3, Math.round(ox + r.x + r.w) - rx) : r.w * CELL_W;
  const rh = px ? Math.max(3, Math.round(oy + r.y + r.h) - ry) : r.h * CELL_H;
  ctx.fillStyle = here ? '#f0cf86' : HILITE;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = r.kind === 'boss' ? RED : INK;
  ctx.fillRect(rx, ry, rw, 1);
  ctx.fillRect(rx, ry + rh - 1, rw, 1);
  ctx.fillRect(rx, ry, 1, rh);
  ctx.fillRect(rx + rw - 1, ry, 1, rh);
  if (r.kind === 'boss') {
    ctx.fillRect(rx + 2, ry + 2, rw - 4, 1);
    ctx.fillRect(rx + 2, ry + rh - 3, rw - 4, 1);
  }
  const cx = rx + Math.floor(rw / 2);
  const cy = ry + Math.floor(rh / 2);
  ctx.fillStyle = INK2;
  if (r.kind === 'stage') ctx.fillRect(rx + 3, cy, rw - 6, 1);
  if (r.kind === 'round') {
    ctx.fillRect(cx - 3, cy - 3, 7, 1);
    ctx.fillRect(cx - 3, cy + 3, 7, 1);
    ctx.fillRect(cx - 4, cy - 2, 1, 5);
    ctx.fillRect(cx + 4, cy - 2, 1, 5);
  }
  if (r.kind === 'save') {
    ctx.fillStyle = GOLD;
    ctx.fillRect(cx - 1, cy - 1, 3, 3);
  }
  // escadas: triângulos pequenos nos cantos
  ctx.fillStyle = INK;
  (r.stairs ?? []).forEach((st, i) => {
    const tx = rx + 3 + i * 8;
    const ty = ry + 3;
    for (let k = 0; k < 4; k++) {
      const w = st === 'up' ? 1 + 2 * k : 1 + 2 * (3 - k);
      const x = st === 'up' ? tx + 3 - k : tx + k;
      ctx.fillRect(x, ty + k, w, 1);
    }
  });
  if (px) drawHoles(ctx, r, ox, oy);
}

// OS FUROS no mapa (DESIGN.md §73, passo 4): cada furo redondo de luz do teto vira um círculo pequeno (5 px, mais ou menos o tamanho dele com o
// aro), de tinta, com o céu claro dentro. Um por sala; os de um grupo de salas formam uma face do dado (no capítulo 1: 1, 2 e 3)
function drawHoles(ctx: CanvasRenderingContext2D, r: MapRoom, ox: number, oy: number) {
  for (const h of r.holes ?? []) {
    const x = Math.round(ox + h.x);
    const y = Math.round(oy + h.y);
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1, y - 2, 3, 1);
    ctx.fillRect(x - 1, y + 2, 3, 1);
    ctx.fillRect(x - 2, y - 1, 1, 3);
    ctx.fillRect(x + 2, y - 1, 1, 3);
    ctx.fillStyle = SKY;
    ctx.fillRect(x - 1, y - 1, 3, 3);
  }
}

// O POÇO DE UM FURO num andar de cima (DESIGN.md §125): o mesmo aro do furo, sem o céu dentro (o furo é de uma sala mais embaixo; por ali só
// passa o poço dele, até o céu). É o que deixa as faces inteiras na aba de cima: no 2º andar, as quatro juntas.
function drawShaft(ctx: CanvasRenderingContext2D, fx: number, fy: number) {
  const x = Math.round(fx);
  const y = Math.round(fy);
  ctx.fillStyle = INK;
  ctx.fillRect(x - 1, y - 2, 3, 1);
  ctx.fillRect(x - 1, y + 2, 3, 1);
  ctx.fillRect(x - 2, y - 1, 1, 3);
  ctx.fillRect(x + 2, y - 1, 1, 3);
}

// "AQUI" (pedido do Pedro): escrito em vermelho FORA da sala, num pedaço vazio do papel, com uma seta CURVA até ela (a seta reta é palavra
// da língua da Casa: INTERFACE.md §6), e PISCANDO devagar (o vermelho é também uma caneta do jogador: o que pisca é do caderno, não dele).
// Nada por cima da sala, nem do furo de luz. O lugar: o mais perto da sala onde a palavra fica só em papel (não cobre sala, corredor nem a dobra
// do livro) e a seta passa por cima do mínimo possível. Sem lugar nenhum (não acontece no capítulo 1), um quadradinho no meio da sala.
// Aqui só se CALCULA (pixels da seta e onde vai a palavra); quem mostra a página pinta (`paintHereNote`), na fase acesa do piscar.
interface HereNote {
  pix: [number, number][]; // a seta (ou o quadradinho)
  text: { s: string; x: number; y: number } | null;
}
function placeHereNote(cx: CanvasRenderingContext2D, r: MapRoom, ox: number, oy: number, px: boolean): HereNote {
  // a caixa da sala no papel ([x0, y0, x1, y1), com o contorno)
  let bx0: number, by0: number, bx1: number, by1: number;
  if (px && r.parts?.length) {
    const P = r.parts.map((q) => [Math.round(ox + q.x), Math.round(oy + q.y), Math.round(ox + q.x + q.w) + 1, Math.round(oy + q.y + q.h) + 1]);
    [bx0, by0, bx1, by1] = [Math.min(...P.map((q) => q[0])), Math.min(...P.map((q) => q[1])), Math.max(...P.map((q) => q[2])), Math.max(...P.map((q) => q[3]))];
  } else if (px) {
    bx0 = Math.round(ox + r.x);
    by0 = Math.round(oy + r.y);
    bx1 = bx0 + Math.max(3, Math.round(ox + r.x + r.w) - bx0);
    by1 = by0 + Math.max(3, Math.round(oy + r.y + r.h) - by0);
  } else {
    bx0 = ox + r.x * CELL_W;
    by0 = oy + r.y * CELL_H;
    bx1 = bx0 + r.w * CELL_W;
    by1 = by0 + r.h * CELL_H;
  }
  const W = cx.canvas.width;
  const img = cx.getImageData(0, 0, W, cx.canvas.height).data;
  const DRAWN = new Set([INK, INK2, HILITE, '#f0cf86', SKY, RED, GOLD].map((h) => parseInt(h.slice(1), 16)));
  const A = MAP_AREA;
  // ocupado: fora da área do mapa, na dobra do livro, ou sala/corredor/tinta já desenhados
  const busy = (x: number, y: number) => {
    if (x < A.x || y < A.y || x >= A.x + A.w || y >= A.y + A.h || Math.abs(x - PW + 0.5) < 4) return true;
    const o = (y * W + x) * 4;
    return DRAWN.has((img[o] << 16) | (img[o + 1] << 8) | img[o + 2]);
  };
  const freeRect = (x0: number, y0: number, w: number, h: number) => {
    for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) if (busy(x, y)) return false;
    return true;
  };
  // a seta: uma curva (Bézier) de S a E
  const curve = (S: [number, number], E: [number, number]) => {
    const dx = E[0] - S[0];
    const dy = E[1] - S[1];
    const len = Math.hypot(dx, dy) || 1;
    const C: [number, number] = [(S[0] + E[0]) / 2 - (dy / len) * len * 0.28, (S[1] + E[1]) / 2 + (dx / len) * len * 0.28];
    const pts: [number, number][] = [];
    const n = Math.ceil(len * 3);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = Math.round((1 - t) * (1 - t) * S[0] + 2 * (1 - t) * t * C[0] + t * t * E[0]);
      const y = Math.round((1 - t) * (1 - t) * S[1] + 2 * (1 - t) * t * C[1] + t * t * E[1]);
      const last = pts[pts.length - 1];
      if (!last || last[0] !== x || last[1] !== y) pts.push([x, y]);
    }
    return pts;
  };
  const WORD = tx(T('aqui', 'here', 'aquí'));
  const tw = textWidth(WORD) - 1;
  const th = 8;
  const mx = (bx0 + bx1) / 2;
  const my = (by0 + by1) / 2;
  let best: { lx: number; ly: number; pts: [number, number][]; cost: number } | null = null;
  for (const side of ['E', 'W', 'S', 'N'] as const) {
    const vert = side === 'N' || side === 'S';
    const span = vert ? tw + 6 : th + 10;
    for (let gap = 9; gap <= 46; gap += 2) {
      for (let sl = -span; sl <= span; sl += 2) {
        let lx: number, ly: number, S: [number, number], E: [number, number];
        if (vert) {
          lx = Math.round(mx - tw / 2 + sl);
          ly = side === 'N' ? by0 - gap - th : by1 + gap;
          S = [lx + Math.round(tw / 2), side === 'N' ? ly + th + 1 : ly - 2];
          E = [Math.max(bx0 + 3, Math.min(bx1 - 4, S[0])), side === 'N' ? by0 - 2 : by1 + 1];
        } else {
          lx = side === 'W' ? bx0 - gap - tw : bx1 + gap;
          ly = Math.round(my - th / 2 + sl);
          S = [side === 'W' ? lx + tw + 1 : lx - 2, ly + Math.round(th / 2)];
          E = [side === 'W' ? bx0 - 2 : bx1 + 1, Math.max(by0 + 3, Math.min(by1 - 4, S[1]))];
        }
        let cost = gap * 2 + Math.abs(sl) * 0.6 + (vert ? 3 : 0);
        if (best && cost >= best.cost) continue;
        if (!freeRect(lx, ly, tw, th)) continue;
        const pts = curve(S, E);
        if (pts.length < 5) continue;
        cost += 6 * pts.filter(([x, y]) => busy(x, y)).length; // (cada ponto da seta por cima de sala ou corredor)
        if (best && cost >= best.cost) continue;
        best = { lx, ly, pts, cost };
      }
    }
  }
  if (!best) {
    const x = Math.floor(mx);
    const y = Math.floor(my);
    const pix: [number, number][] = [];
    for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) pix.push([x + i, y + j]);
    return { pix, text: null };
  }
  // a ponta: dois riscos curtos voltando da ponta, abertos para os lados
  const pix = [...best.pts];
  const [ex, ey] = pix[pix.length - 1];
  const [qx, qy] = pix[Math.max(0, pix.length - 4)];
  const dl = Math.hypot(ex - qx, ey - qy) || 1;
  const ux = (ex - qx) / dl;
  const uy = (ey - qy) / dl;
  for (const k of [1, 2]) for (const sg of [-1, 1]) pix.push([Math.round(ex - ux * k + sg * uy * k), Math.round(ey - uy * k - sg * ux * k)]);
  return { pix, text: { s: WORD, x: best.lx, y: best.ly - 2 } };
}
// pinta o "aqui" (dx: o deslocamento da página: a da direita começa em PW)
function paintHereNote(ctx: CanvasRenderingContext2D, n: HereNote, dx: number) {
  ctx.fillStyle = RED;
  for (const [x, y] of n.pix) ctx.fillRect(x + dx, y, 1, 1);
  if (n.text) drawText(ctx, n.text.s, n.text.x + dx, n.text.y, RED);
}

function buildMap(view: View, d: DiaryState, lay: Layout): { cvs: HTMLCanvasElement; regs: Region[]; note: HereNote | null } {
  void lay;
  const cvs = document.createElement('canvas');
  cvs.width = 2 * PW;
  cvs.height = PH;
  const cx = cvs.getContext('2d')!;
  cx.drawImage(paper('L'), 0, 0);
  cx.drawImage(paper('R'), PW, 0);
  const regs: Region[] = [];
  const W2 = 2 * PW;
  // uma moldura só, para as duas páginas
  cx.fillStyle = INK2;
  cx.fillRect(6, 6, W2 - 12, 1);
  cx.fillRect(6, PH - 7, W2 - 12, 1);
  cx.fillRect(6, 6, 1, PH - 12);
  cx.fillRect(W2 - 7, 6, 1, PH - 12);
  cx.fillStyle = 'rgba(122,80,48,0.75)';
  for (let x = 9; x < W2 - 9; x += 2) {
    cx.fillRect(x, 8, 1, 1);
    cx.fillRect(x, PH - 9, 1, 1);
  }
  for (let y = 9; y < PH - 9; y += 2) {
    cx.fillRect(8, y, 1, 1);
    cx.fillRect(W2 - 9, y, 1, 1);
  }
  corner(cx, 6, 6, 1, 1);
  corner(cx, W2 - 7, 6, -1, 1);
  corner(cx, 6, PH - 7, 1, -1);
  corner(cx, W2 - 7, PH - 7, -1, -1);

  const w = getWorld();
  const fl = currentFloor(view, d);
  const { ox, oy } = mapOrigin();
  regs.push({ x: MAP_AREA.x, y: MAP_AREA.y, w: MAP_AREA.w, h: MAP_AREA.h, id: 'map' });

  // abas dos andares (a chave é 'T'/'S'/'F'/'2': térreo, subsolo, subsolo fundo, 2º andar; só o rótulo muda com o idioma), na ordem do prédio
  // (`tabs`: de cima para baixo), cada uma com o índice dela de sempre
  (w.tabs ?? w.floors.map((_, i) => i)).forEach((i, slot) => {
    const key = w.floors[i];
    const label = floorLabel(key);
    const bx = 14 + slot * 22;
    const on = i === fl;
    if (on) {
      cx.fillStyle = HILITE;
      cx.fillRect(bx, 11, 19, 11);
    }
    cx.fillStyle = on ? INK : INK2;
    cx.fillRect(bx, 11, 19, 1);
    cx.fillRect(bx, 21, 19, 1);
    cx.fillRect(bx, 11, 1, 11);
    cx.fillRect(bx + 18, 11, 1, 11);
    drawText(cx, label, bx + 4, 10, on ? INK : INK2);
    regs.push({ x: bx, y: 11, w: 19, h: 11, id: `floor:${i}` });
  });
  const visited = (key: string) => named(key, d.rooms);
  const roomsHere = w.rooms.filter((r) => onFloor(r, fl));
  const byKey = new Map(w.rooms.map((r) => [r.key, r]));
  // passagens (se uma ponta foi visitada, a passagem aparece)
  if (w.px) {
    // o mundo de verdade: os corredores pelo caminho deles, na largura deles (contorno e miolo)
    for (const l of w.links) {
      if ((l.floor ?? 0) !== fl || (!visited(l.a) && !visited(l.b)) || !l.pts) continue;
      const P = l.pts.map(([x, y]) => [Math.round(ox + x), Math.round(oy + y)] as [number, number]);
      for (const [col, g] of [[INK2, 2], [HILITE, 1]] as [string, number][]) {
        cx.fillStyle = col;
        for (let i = 1; i < P.length; i++) {
          const [x0, y0] = P[i - 1];
          const [x1, y1] = P[i];
          cx.fillRect(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.abs(x1 - x0) + 2 * g + 1, Math.abs(y1 - y0) + 2 * g + 1);
        }
      }
    }
  }
  for (const l of w.px ? [] : w.links) {
    const a = byKey.get(l.a)!;
    const b = byKey.get(l.b)!;
    if (a.floor !== fl || (!visited(a.key) && !visited(b.key))) continue;
    const pts = l.path.map(([x, y]) => [ox + x * CELL_W + CELL_W / 2, oy + y * CELL_H + CELL_H / 2] as [number, number]);
    cx.fillStyle = INK2;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      cx.fillRect(Math.floor(Math.min(x0, x1)) - 1, Math.floor(Math.min(y0, y1)) - 1, Math.abs(x1 - x0) + 3, Math.abs(y1 - y0) + 3);
    }
    cx.fillStyle = HILITE;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      cx.fillRect(Math.floor(Math.min(x0, x1)), Math.floor(Math.min(y0, y1)), Math.abs(x1 - x0) + 1, Math.abs(y1 - y0) + 1);
    }
    // portas nas pontas (vermelha = trancada)
    cx.fillStyle = l.locked ? RED : INK;
    for (const [c, room] of [[l.path[0], a], [l.path[l.path.length - 1], b]] as [[number, number], MapRoom][]) {
      const px = ox + c[0] * CELL_W;
      const py = oy + c[1] * CELL_H;
      const horiz = c[0] >= room.x + room.w || c[0] < room.x;
      if (horiz) cx.fillRect(c[0] >= room.x + room.w ? px - 1 : px + CELL_W - 1, py, 2, CELL_H);
      else cx.fillRect(px, c[1] >= room.y + room.h ? py - 1 : py + CELL_H - 1, CELL_W, 2);
    }
  }
  for (const r of roomsHere) if (visited(r.key)) drawRoom(cx, r, ox, oy, !!d.here && named(r.key, [d.here]), !!w.px);
  // (§275) os furos por cima de tudo: no mesmo andar, uma sala que passa por cima de outra tapava o furo dela, e a face ficava com ponto a menos
  if (w.px) for (const r of roomsHere) if (visited(r.key)) drawHoles(cx, r, ox, oy);
  for (const sh of w.shafts ?? []) if (sh.floors.includes(fl) && visited(sh.key)) drawShaft(cx, ox + sh.x, oy + sh.y);
  // OS TÍTULOS DOS AUTOS já lidos (HISTORIA.md, parte D): o glifo pequeno no meio da sala, em sépia, sem legenda nenhuma
  for (const r of roomsHere) {
    if (!visited(r.key) || !named(r.key, d.autos ?? [])) continue;
    const full = d.rooms.find((n) => n === r.key || n.startsWith(`${r.key} `)) ?? r.key; // (a chave do mapa é "Sala N"; o nome guardado, "Sala N · Nome")
    const word = ROOM_AUTOS[full.replace(/^Sala \d+ · /, '')];
    if (!word || !LEX[word]) continue;
    const box = r.parts?.length && w.px
      ? r.parts.reduce((b, q) => ({ x0: Math.min(b.x0, q.x), y0: Math.min(b.y0, q.y), x1: Math.max(b.x1, q.x + q.w), y1: Math.max(b.y1, q.y + q.h) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity })
      : w.px
        ? { x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y + r.h }
        : { x0: r.x * CELL_W, y0: r.y * CELL_H, x1: (r.x + r.w) * CELL_W, y1: (r.y + r.h) * CELL_H };
    const b = stampBox(word);
    if (box.x1 - box.x0 < b.w + 2 || box.y1 - box.y0 < b.h + 2) continue; // (sala pequena demais no papel)
    drawWord(cx, word, Math.round(ox + (box.x0 + box.x1) / 2 - b.w / 2), Math.round(oy + (box.y0 + box.y1) / 2 - b.h / 2), b.w, b.h, SEPIA);
  }
  if (w.px) {
    // as bocas dos corredores: o miolo do corredor passa por cima do contorno da sala (a porta aberta)
    cx.fillStyle = HILITE;
    for (const l of w.links) {
      if ((l.floor ?? 0) !== fl || !l.pts || l.pts.length < 2) continue;
      for (const [end, key] of [[0, l.a], [l.pts.length - 1, l.b]] as [number, string][]) {
        if (!visited(key)) continue;
        const [x, y] = l.pts[end];
        cx.fillRect(Math.round(ox + x) - 1, Math.round(oy + y) - 1, 3, 3);
      }
    }
  }
  // o "aqui", por fora da sala: só o lugar (depois das salas e dos corredores: ele procura papel vazio); quem mostra a página o pinta, piscando
  const hereRoom = d.here ? roomsHere.find((r) => visited(r.key) && named(r.key, [d.here!])) : undefined;
  const note = hereRoom ? placeHereNote(cx, hereRoom, ox, oy, !!w.px) : null;
  if (!roomsHere.some((r) => visited(r.key))) drawCentered(cx, '...', PW, 78, SEPIA);

  // o que o jogador escreveu à mão
  d.strokes.forEach((st) => st.f === fl && drawStroke(cx, st));
  if (view.live && view.live.f === fl) drawStroke(cx, view.live);
  // carimbos (símbolos já avistados)
  d.stamps.forEach((st) => {
    if (st.f !== fl || !LEX[st.id]) return;
    const b = stampBox(st.id);
    drawWord(cx, st.id, Math.round(st.x - b.w / 2), Math.round(st.y - b.h / 2), b.w, b.h, STAMP_BLUE);
  });

  // rodapé pequeno: canetas e onde você está
  PENS.forEach((p, i) => {
    const bx = 50 + i * 15;
    const on = view.pen === i;
    if (on) {
      cx.fillStyle = HILITE;
      cx.fillRect(bx - 1, PH - 23, 13, 12);
    }
    cx.fillStyle = on ? INK : INK2;
    cx.fillRect(bx - 1, PH - 23, 13, 1);
    cx.fillRect(bx - 1, PH - 12, 13, 1);
    cx.fillRect(bx - 1, PH - 23, 1, 12);
    cx.fillRect(bx + 11, PH - 23, 1, 12);
    if (i === STAMP_PEN) {
      // ícone de carimbo: cabo e base
      cx.fillStyle = p.color;
      cx.fillRect(bx + 4, PH - 21, 3, 4);
      cx.fillRect(bx + 2, PH - 17, 7, 2);
      cx.fillRect(bx + 1, PH - 14, 9, 1);
    } else if (i < ERASER_PEN) {
      cx.fillStyle = p.color;
      cx.fillRect(bx + 2, PH - 20, 7, 6);
    } else {
      cx.fillStyle = INK2;
      for (let k = 0; k < 5; k++) {
        cx.fillRect(bx + 3 + k, PH - 20 + k, 1, 1);
        cx.fillRect(bx + 7 - k, PH - 20 + k, 1, 1);
      }
    }
    regs.push({ x: bx - 1, y: PH - 23, w: 13, h: 12, id: `pen:${i}` });
  });
  const here = d.here ? `${shortRoom(roomTitle(d.here))} - ${floorLabel(w.floors[w.rooms.find((r) => named(r.key, [d.here]))?.floor ?? 0] ?? '')}` : '';
  if (view.pen === STAMP_PEN) {
    // bandeja: só os símbolos que o jogador já avistou (◄ quatro de cada vez ►)
    const n = d.order.length;
    if (!n) {
      drawText(cx, '...', PW + 14, PH - 22, SEPIA);
    } else {
      const first = trayStart(view, d);
      const sel = stampChoice(view, d);
      const ty = PH - 24;
      arrow(cx, PW + 12, ty + 5, -1, first > 0 ? INK : INK2);
      regs.push({ x: PW + 8, y: ty, w: 10, h: 14, id: 'stampnav:-1' });
      for (let k = 0; k < TRAY_N && first + k < n; k++) {
        const i = first + k;
        const x = PW + 20 + k * 19;
        if (i === sel) {
          // (o escolhido: um risco vermelho por baixo; nada de caixa, que se confundia com a moldura do símbolo)
          cx.fillStyle = RED;
          cx.fillRect(x + 2, ty + 13, 14, 1);
          cx.fillRect(x + 3, ty + 14, 14, 1);
        }
        drawWord(cx, d.order[i], x + 2, ty + 2, 14, 10, STAMP_BLUE);
        regs.push({ x, y: ty, w: 18, h: 14, id: `stamp:${i}` });
      }
      arrow(cx, PW + 20 + TRAY_N * 19 + 5, ty + 5, 1, first + TRAY_N < n ? INK : INK2);
      regs.push({ x: PW + 20 + TRAY_N * 19, y: ty, w: 10, h: 14, id: 'stampnav:1' });
    }
  } else if (here) drawText(cx, here, PW + 20, PH - 22, INK2);
  // setas (pé da página)
  arrow(cx, 14, PH - 19, -1, INK);
  regs.push({ x: 8, y: PH - 24, w: 16, h: 14, id: 'prev' });
  cx.fillStyle = INK;
  for (let i = 0; i < 3; i++) cx.fillRect(30, PH - 19 + i * 2, 7, 1);
  regs.push({ x: 26, y: PH - 24, w: 16, h: 14, id: 'goto:0' });
  arrow(cx, W2 - 20, PH - 19, 1, INK);
  regs.push({ x: W2 - 26, y: PH - 24, w: 16, h: 14, id: 'next' });
  const hv = regs.find((r) => r.id === view.hover);
  if (hv && hv.id !== 'map') {
    cx.fillStyle = RED;
    cx.fillRect(hv.x, hv.y + hv.h - 1, hv.w, 1);
  }
  return { cvs, regs, note };
}

// (testes) o mapa inteiro, as duas páginas, num canvas: `floor` = o andar; todas as salas `rooms` como visitadas
export function mapPreview(d: DiaryState, floor: number): HTMLCanvasElement {
  const view: View = { spread: 0, sel: null, pen: 0, floor, stamp: -1, trayAt: 0, live: null, editing: null, hover: null, caret: false };
  const m = buildMap(view, d, layout(d));
  if (m.note) paintHereNote(m.cvs.getContext('2d')!, m.note, 0);
  return m.cvs;
}

function renderMapHalf(ctx: CanvasRenderingContext2D, side: 'L' | 'R', view: View, d: DiaryState, lay: Layout): Region[] {
  const sig = [view.floor, view.pen, view.stamp, view.trayAt, view.hover, view.live ? view.live.p.length : -1, getWorld().rooms.length].join('|');
  if (!memo || memo.d !== d || memo.sig !== sig) memo = { d, sig, ...buildMap(view, d, lay) };
  const off = side === 'L' ? 0 : PW;
  ctx.clearRect(0, 0, PW, PH);
  ctx.drawImage(memo.cvs, off, 0, PW, PH, 0, 0, PW, PH);
  if (memo.note && !view.hereOff) paintHereNote(ctx, memo.note, -off);
  const out: Region[] = [];
  for (const r of memo.regs) {
    const x0 = Math.max(r.x, off);
    const x1 = Math.min(r.x + r.w, off + PW);
    if (x1 > x0) out.push({ ...r, x: x0 - off, w: x1 - x0 });
  }
  guideFrame(ctx, out, view);
  return out;
}
