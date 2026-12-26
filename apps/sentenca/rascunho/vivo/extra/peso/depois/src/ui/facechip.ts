// A PLAQUINHA DA FACE (DESIGN.md §218): a face de cima do dado vista de frente, pintada pixel a pixel uma vez por face e tamanho (nada por
// quadro). A obsidiana com o filete de ouro do dado (dietex.ts) e o GLIFO da face na cor dela, cada face com o seu material, para não depender
// só da cor (o Fogo e o Peso são os dois quentes):
//  · Fogo (ACENDER): o glifo em brasa, com o halo pontilhado de quem está aceso;
//  · Peso (IGUAL): o glifo em ouro fosco e pesado, sem halo, com a sombra mais funda (afundado na pedra);
//  · Eco (DE NOVO): o glifo e, atrás dele, a cópia apagada deslocada (o eco);
//  · a face sem palavra vista: a marca apagada do dado (o losango riscado de leve), como no dado.
// Sem número e sem nome (§147). O halo do destaque (a troca) é outra peça, pintada uma vez por cor.
import { FACES } from '../faces';
import { faceWord } from '../story/faceglyph';
import { diaryStore } from '../story/diary';
import { LEX } from '../story/lexicon';
import { drawGlyph } from '../book/font';

type RGB = [number, number, number];
const hex = (c: string): RGB => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const css = (c: RGB, k = 1) => `rgb(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))})`;
const BODY: RGB = [42, 33, 64]; // a obsidiana do dado (dietex.ts)
const GOLD: RGB = [212, 172, 78];
const INK = '#05040a';
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x: number, y: number) => (BAY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// a máscara (0/1) do glifo da face, desenhado em S x S, centrado em (c, c)
function glyphMask(n: number, S: number): Uint8Array | null {
  const w = faceWord(n, diaryStore.get());
  const g = w ? LEX[w]?.g : undefined;
  if (!g) return null;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  // sem moldura, o glifo ocupa só a grade 3 x 3 do meio: pode crescer (no dado, o mesmo vale). Fica com uma margem de ~5 pixels até a borda
  const size = g.F ? S * 0.66 : S * 0.86;
  const c = Math.floor((S - 1) / 2);
  drawGlyph(ctx, g, c, c, size, '#fff');
  const d = ctx.getImageData(0, 0, S, S).data;
  const m0 = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) m0[i] = d[i * 4 + 3] > 100 ? 1 : 0;
  // o traço de 1 pixel some no celular: engrossa para 2 (para a direita e para baixo), como o sulco talhado do dado
  const m = new Uint8Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) m[y * S + x] = m0[y * S + x] || (x > 0 && m0[y * S + x - 1]) || (y > 0 && m0[(y - 1) * S + x]) ? 1 : 0;
  return m;
}

const cache = new Map<string, string>();
// a plaquinha da face `n` em S x S pixels de arte (devolve a imagem pronta, PNG em memória). `sig` muda quando o glifo da face muda (a palavra vista)
export function chipImage(n: number, S: number): string {
  const f = FACES[n - 1];
  const mask = glyphMask(n, S);
  const key = `${n}|${S}|${f?.color}|${mask ? 'g' : 'b'}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  const L = S - 1;
  const cut = (x: number, y: number) => {
    // os cantos arredondados do dado (dois pixels tirados em cada um)
    const ex = Math.min(x, L - x);
    const ey = Math.min(y, L - y);
    return ex + ey < 2;
  };
  // 1) a pedra: o contorno escuro (lê em cima de qualquer fundo), o chanfro claro em cima/à esquerda e escuro embaixo/à direita, o corpo com
  // um grão pontilhado leve e um pouco mais claro em cima (a luz da mão vem de cima)
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      if (cut(x, y)) continue;
      const edge = Math.min(x, y, L - x, L - y);
      const nearCut = cut(x - 1, y) || cut(x + 1, y) || cut(x, y - 1) || cut(x, y + 1);
      if (edge === 0 || (edge === 1 && nearCut)) px(x, y, INK);
      else if (edge === 1) px(x, y, x === 1 || y === 1 ? (y === L - 1 || x === L - 1 ? css(BODY, 1.1) : css(BODY, 1.75)) : css(BODY, 0.55));
      else {
        const k = 1.12 - 0.22 * (y / S) + (bay(x, y) < 0.12 ? 0.12 : 0) - (bay(x + 2, y + 1) < 0.08 ? 0.1 : 0);
        px(x, y, css(BODY, k));
      }
    }
  // 2) o filete de ouro do dado, aqui na própria beirada (um pixel para dentro do contorno): claro em cima/à esquerda, escuro embaixo/à direita,
  // com o cravo claro em cada canto. (Um filete mais para dentro, como no dado, brigava com o glifo nesse tamanho)
  const a = 1;
  const b = L - 1;
  for (let t = a + 1; t < b; t++) {
    px(t, a, css(GOLD, 1.12));
    px(a, t, css(GOLD, 0.98));
    px(t, b, css(GOLD, 0.58));
    px(b, t, css(GOLD, 0.66));
    if (t > a + 1 && t < b - 1) {
      px(t, a + 1, css(BODY, 0.5)); // (o sulco por dentro, em cima e à esquerda)
      px(a + 1, t, css(BODY, 0.5));
    }
  }
  for (const [x, y] of [[a + 1, a + 1], [b - 1, a + 1], [a + 1, b - 1], [b - 1, b - 1]]) px(x, y, css(GOLD, 1.5));
  // 3) a marca da face
  const col = hex(f?.color ?? '#ffffff');
  const kind = n === 3 ? 'fire' : n === 2 ? 'weight' : n === 1 ? 'echo' : 'base';
  if (!mask) {
    // a marca apagada do dado: o losango riscado de leve (a palavra ainda não foi vista), aqui na cor da face, fraca (no dado as faces sem
    // palavra só se distinguem pelos pontinhos; na plaquinha, que não mostra número, a cor é o que separa uma da outra)
    const c = Math.floor(S / 2);
    const r = Math.round(S * 0.22);
    for (let t = -r; t <= r; t++) {
      const h = r - Math.abs(t);
      for (const yy of [c - h, c + h]) {
        px(c + t + 1, yy + 1, INK);
        px(c + t, yy, css(col, 0.72));
      }
    }
  } else {
    const at = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S && mask[y * S + x] === 1;
    const inner = (x: number, y: number) => x > a + 1 && y > a + 1 && x < b - 1 && y < b - 1;
    if (kind === 'echo') {
      // o eco: a cópia apagada, três pixels para cima e para a esquerda, só nos pixels alternados (uma imagem que se repete mais fraca)
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) if (at(x + 3, y + 3) && !at(x, y) && inner(x, y) && (x + y) % 2 === 0) px(x, y, css(col, 0.5));
    }
    if (kind === 'fire') {
      // o halo de quem está aceso: os vizinhos do traço, pontilhados, num vermelho de brasa
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          if (at(x, y) || !inner(x, y)) continue;
          const nb = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
          if (nb && (x + y) % 2 === 0) px(x, y, css(col, 0.55));
        }
    }
    // a sombra do sulco (o Peso afunda mais: dois pixels)
    const deep = kind === 'weight' ? 2 : 1;
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        if (!at(x, y)) continue;
        for (let d = 1; d <= deep; d++) if (!at(x + d, y + d) && inner(x + d, y + d)) px(x + d, y + d, INK);
      }
    // o traço: no Fogo, o miolo mais claro (amarelo de chama) e a beirada na cor; no Peso, ouro fosco (o alto do traço um pouco mais claro); no
    // Eco e nas outras, a cor da face
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        if (!at(x, y)) continue;
        let c: string;
        if (kind === 'fire') {
          c = !at(x, y - 1) || !at(x - 1, y) ? 'rgb(255,222,130)' : css(col, 1.05); // (a beirada de cima e da esquerda em amarelo de chama)
        } else if (kind === 'weight') c = at(x, y - 1) ? css(col, 0.78) : css(col, 1.02);
        else c = css(col, 1);
        px(x, y, c);
      }
  }
  const url = cv.toDataURL();
  cache.set(key, url);
  return url;
}

// o HALO do destaque da troca: um quadrado de luz pontilhada na cor da face, mais forte junto da plaquinha e sumindo para fora (Bayer 4 x 4,
// o mesmo pontilhado do jogo). `S` é o lado da plaquinha; o halo tem `S + 2 * M` pixels de lado
export const HALO_M = 10;
const haloCache = new Map<string, string>();
export function haloImage(n: number, S: number): string {
  const col = hex(FACES[n - 1]?.color ?? '#ffffff');
  const key = `${n}|${S}`;
  const hit = haloCache.get(key);
  if (hit) return hit;
  const W = S + 2 * HALO_M;
  const cv = document.createElement('canvas');
  cv.width = cv.height = W;
  const ctx = cv.getContext('2d')!;
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const dx = Math.max(0, HALO_M - x, x - (W - 1 - HALO_M));
      const dy = Math.max(0, HALO_M - y, y - (W - 1 - HALO_M));
      const d = Math.hypot(dx, dy);
      if (d <= 0 || d > HALO_M) continue;
      const k = 1 - d / HALO_M;
      if (bay(x, y) > Math.pow(k, 1.3) * 1.05) continue;
      ctx.fillStyle = css(col, 0.8 + 0.6 * k);
      ctx.fillRect(x, y, 1, 1);
    }
  const url = cv.toDataURL();
  haloCache.set(key, url);
  return url;
}
