// A PLAQUINHA DA FACE (DESIGN.md §218 e §318): a pedra do dado com a moldura na COR da face e o DESENHO do que ela faz (faceicon.ts), pintada
// uma vez por face (nada por quadro). Pedido do Pedro (27/12): antes era o glifo pequeno, e um losango igual para todas enquanto a palavra não
// tinha sido vista (a face 6 nunca saía dele). O glifo continua pintado no dado da mão; aqui, a figura. Sem número e sem nome (§147).
import { FACES } from '../faces';
import { FACE_ICONS } from './faceicon';

type RGB = [number, number, number];
const hex = (c: string): RGB => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const css = (c: RGB, k = 1) => `rgb(${Math.min(255, Math.round(c[0] * k))},${Math.min(255, Math.round(c[1] * k))},${Math.min(255, Math.round(c[2] * k))})`;
const BODY: RGB = [42, 33, 64]; // a obsidiana do dado (dietex.ts)
const INK = '#05040a';
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x: number, y: number) => (BAY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export const CHIP = 32; // o lado da plaquinha, em pixels de arte
const ICON = 24;

const cache = new Map<string, string>();
// a plaquinha da face `n` (PNG em memória). `on` = a escolhida; as outras da fileira ficam apagadas (a figura quase sem cor, a moldura escura)
export function chipImage(n: number, on: boolean): string {
  const key = `${n}|${on ? 1 : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const S = CHIP;
  const L = S - 1;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  const col = hex(FACES[n - 1]?.color ?? '#ffffff');
  const rim: RGB = on ? col : [col[0] * 0.34 + 34, col[1] * 0.34 + 30, col[2] * 0.34 + 34];
  // a pedra: o contorno escuro (lê em cima de qualquer fundo), a moldura na cor da face (clara em cima e à esquerda), o sulco e o corpo com grão
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const ex = Math.min(x, L - x);
      const ey = Math.min(y, L - y);
      if (ex + ey < 2) continue;
      const e = Math.min(ex, ey);
      if (e === 0 || ex + ey === 2) px(x, y, INK);
      else if (e === 1) px(x, y, css(rim, x === 1 || y === 1 ? 1.12 : 0.66));
      else if (e === 2) px(x, y, x === 2 || y === 2 ? css(BODY, 0.45) : css(BODY, 0.8));
      else px(x, y, css(BODY, (on ? 1 : 0.68) * (1.1 - 0.3 * (y / S) + (bay(x, y) < 0.12 ? 0.1 : 0) - (bay(x + 2, y + 1) < 0.08 ? 0.1 : 0))));
    }
  const ic = FACE_ICONS[n];
  const o = (S - ICON) / 2;
  if (ic)
    ic.rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        let c = hex(ic.pal[ch]);
        if (!on) {
          const g = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * 0.62;
          c = [c[0] * 0.3 + g * 0.6, c[1] * 0.3 + g * 0.6, c[2] * 0.3 + g * 0.6];
        }
        px(x + o, y + o, css(c));
      }),
    );
  const url = cv.toDataURL();
  cache.set(key, url);
  return url;
}

// o HALO do destaque da troca: um quadrado de luz pontilhada na cor da face, mais forte junto da plaquinha e sumindo para fora (Bayer 4 x 4,
// o mesmo pontilhado do jogo), com `HALO_M` pixels para cada lado
export const HALO_M = 10;
const haloCache = new Map<number, string>();
export function haloImage(n: number): string {
  const hit = haloCache.get(n);
  if (hit) return hit;
  const col = hex(FACES[n - 1]?.color ?? '#ffffff');
  const W = CHIP + 2 * HALO_M;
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
  haloCache.set(n, url);
  return url;
}
