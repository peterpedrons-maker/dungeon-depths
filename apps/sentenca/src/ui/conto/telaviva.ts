// A TELA CHEIA DO PRÓLOGO VIVO (pedido do Pedro, 22/12: «como se tivesse entrado na tela, tudo feito em giz», com BALÕES de glifos no lugar da
// legenda; DESIGN.md §261). Recebe uma cena (vivo.ts) e a pinta sobre a noite: o azul em faixas pontilhadas, o giz claro e o velho, a luz de vela
// das janelas e a luz fria da estrela, o clarão; e, por cima, os balões de papel.
// OS GLIFOS DO BALÃO são desenhados aqui, em pixels INTEIROS (o Pedro: «eles têm que ficar bem alinhados»): a célula da grade tem um número par de
// pixels, os traços e os pontos têm largura ímpar (o meio cai num pixel), e cada glifo é centrado na mesma linha pelo que ele de fato ocupa (e não
// pela grade 3 × 3, que deixava os de poucos pontos subidos ou de lado). O vão entre dois glifos é o vão entre as tintas deles, sempre o mesmo.
import { bayer, hash } from '../../scene/chalkdraw';
import { glyphsOf, type GlyphDef } from '../../story/lexicon';
import { pintaVivo, type VBalao, type VCena } from './vivo';

type RGB = [number, number, number];
// o tom → a cor (−1 pó, 0..3 claro, 4 velho, 5 meio velho, 6 luz de vela, 7 a luz fria da estrela, 8 brasa, 9 o branco do clarão)
const COR: Record<number, RGB> = { [-1]: [138, 138, 158], 0: [186, 184, 198], 1: [212, 209, 214], 2: [234, 230, 224], 3: [252, 249, 242], 4: [66, 70, 104], 5: [112, 115, 154], 6: [255, 180, 88], 7: [150, 236, 216], 8: [226, 110, 52], 9: [255, 253, 248], 10: [158, 154, 158] }; // (10: o papel do balão refletido na água, na 3ª história do Contador)
// a noite, de cima para baixo
const NOITE: RGB[] = [[8, 9, 20], [12, 14, 30], [18, 20, 42], [26, 28, 56], [36, 36, 66]];
// O DIA (os filmes do Contador): o mesmo papel, um pouco mais claro e mais quente, sem o azul da noite; o giz velho e o meio velho ficam cor de poeira
const DIA: RGB[] = [[45, 44, 58], [51, 48, 61], [58, 53, 63], [65, 58, 64], [71, 63, 66]];
const COR_DIA: Record<number, RGB> = { [-1]: [160, 150, 148], 4: [113, 104, 110], 5: [160, 149, 146], 0: [201, 194, 190], 1: [219, 213, 207] };
const meio = (a: RGB, b: RGB, u: number): RGB => [Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u), Math.round(a[2] + (b[2] - a[2]) * u)];
const RAMPA: RGB[] = [...NOITE, [60, 62, 100], [112, 114, 152], [176, 178, 202], [232, 230, 236]]; // (e, com o clarão, até o branco)

// ── um glifo em pixels inteiros ── `u` = o passo da grade (par); (cx, cy) = o meio da TINTA dele
interface Tinta {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
const raio = (g: GlyphDef, u: number, i: number) => Math.max(1, Math.round(u * (g.big.includes(i) ? 0.38 : g.s ? 0.2 : 0.27)));
const traco = (u: number) => (u >= 7 ? 1 : 0); // (meia largura: 3 px ou 1 px)
export function tintaDe(g: GlyphDef, u: number): Tinta {
  const t: Tinta = { x0: 99, y0: 99, x1: -99, y1: -99 };
  const junta = (x: number, y: number, r: number) => {
    t.x0 = Math.min(t.x0, x - r);
    t.y0 = Math.min(t.y0, y - r);
    t.x1 = Math.max(t.x1, x + r);
    t.y1 = Math.max(t.y1, y + r);
  };
  const h = Math.round(u * 1.65);
  if (g.F) junta(-h, -h, traco(u)), junta(h, h, traco(u));
  for (const i of [...g.p, ...g.ring]) junta(((i % 3) - 1) * u, (Math.floor(i / 3) - 1) * u, g.ring.includes(i) ? Math.round(u * 0.42) : raio(g, u, i));
  for (const [a, b] of g.l) for (const i of [a, b]) junta(((i % 3) - 1) * u, (Math.floor(i / 3) - 1) * u, traco(u));
  return t;
}
export function glifoPx(put: (x: number, y: number) => void, g: GlyphDef, cx: number, cy: number, u: number) {
  const t = tintaDe(g, u);
  const ox = Math.round(cx - (t.x0 + t.x1) / 2);
  const oy = Math.round(cy - (t.y0 + t.y1) / 2);
  const lw = traco(u);
  const cel = (i: number): [number, number] => [ox + ((i % 3) - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
  const quad = (x: number, y: number, r: number) => {
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) put(x + a, y + b);
  };
  const linha = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) quad(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), lw);
  };
  const h = Math.round(u * 1.65);
  const [L, R, T, B] = [ox - h, ox + h, oy - h, oy + h];
  const F = g.F ?? '';
  if (F === 'full' || F === 'N' || F === 'R' || F === 'L') linha(L, T, R, T);
  if (F === 'full' || F === 'U' || F === 'R' || F === 'L') linha(L, B, R, B);
  if (F === 'full' || F === 'U' || F === 'N' || F === 'R' || F === 'V') linha(L, T, L, B);
  if (F === 'full' || F === 'U' || F === 'N' || F === 'L' || F === 'V') linha(R, T, R, B);
  for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
  const disco = (x: number, y: number, r: number, dentro = -1) => {
    for (let b = -r; b <= r; b++)
      for (let a = -r; a <= r; a++) {
        const d = a * a + b * b;
        if (d <= r * r + r * 0.8 && d > (dentro < 0 ? -1 : dentro * dentro)) put(x + a, y + b);
      }
  };
  for (const i of g.p) disco(...cel(i), raio(g, u, i));
  for (const i of g.ring) disco(...cel(i), Math.round(u * 0.42), Math.round(u * 0.42) - 2);
}

// UM BALÃO COMO FOLHA (sem tela): as mesmas medidas de `balao`, para quem precisa dele espelhado (o reflexo no canal, na 3ª história do Contador).
// `d`: 0 nada, 1 papel, 2 a sombra do papel, 3 a tinta do glifo; (x, y) a partir do meio do balão; `rabo` = o rabicho, para baixo: [quanto desce, em pixels; a inclinação]
export interface Folha {
  w: number;
  h: number;
  cx: number;
  cy: number;
  d: Uint8Array;
}
export function folhaBalao(ws: string[], H: number, s: number, rabo: [number, number] = [0, 0]): Folha {
  const u = Math.max(4, 2 * Math.round((H / 92) * (H < 260 ? 1.3 : 1) * s));
  const gl: { d: GlyphDef; t: Tinta; x: number }[] = [];
  let w = 0;
  ws.forEach((id, i) => glyphsOf(id).forEach((d, j) => {
    if (i || j) w += Math.round(u * (j ? 0.75 : 1.7));
    const t = tintaDe(d, u);
    gl.push({ d, t, x: w });
    w += t.x1 - t.x0 + 1;
  }));
  const alt = Math.round(u * 1.65) * 2 + 1 + 2 * traco(u);
  const pad = Math.round(u * 0.95);
  const bw = w + pad * 2;
  const bh = alt + pad * 2;
  const comp = Math.round(Math.min(rabo[0], u * 3.4));
  const F: Folha = { w: bw + 2, h: bh + comp + 2, cx: (bw >> 1) + 1, cy: (bh >> 1) + 1, d: new Uint8Array((bw + 2) * (bh + comp + 2)) };
  const put = (x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < F.w && y < F.h) F.d[y * F.w + x] = v; };
  const canto = Math.max(2, Math.round(u * 0.5));
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const ex = Math.max(canto - x, x - (bw - 1 - canto), 0);
    const ey = Math.max(canto - y, y - (bh - 1 - canto), 0);
    if (ex * ex + ey * ey <= canto * canto + 0.5) put(x + 1, y + 1, y > bh - 1 - Math.round(u * 0.35) ? 2 : 1);
  }
  if (comp > 2) for (let i = -2; i <= comp; i++) { const m = u * 0.8 * (1 - Math.max(0, i) / comp); const c = F.cx + rabo[1] * i; for (let x = Math.round(c - m); x <= Math.round(c + m); x++) put(x, bh + i, 1); }
  const x0 = F.cx - Math.floor(w / 2);
  for (const m of gl) glifoPx((x, y) => put(x, y, 3), m.d, x0 + m.x + (m.t.x1 - m.t.x0) / 2, F.cy, u);
  return F;
}

export function makeTela() {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d')!;
  let W = 0;
  let H = 0;
  let img: ImageData | null = null;
  let tone = new Int8Array(0);
  let fundo = new Float32Array(0); // (a claridade da noite em cada pixel, já com o pontilhado)
  let q = { bx: 0, by: 0, sc: 1, cheia: true };

  const resize = (w: number, h: number) => {
    if (w === W && h === H) return;
    W = canvas.width = w;
    H = canvas.height = h;
    img = g.createImageData(W, H);
    tone = new Int8Array(W * H);
    // (a cena tem 120 × 67,5 unidades em volta de y = 25; numa tela mais alta ou mais larga, enche e corta a sobra)
    // (numa tela comprida, como a do celular deitado, abre um pouco para os lados e desce, para os pés não ficarem de fora)
    const larga = W / H > 1.85;
    const sc = Math.max(W / (larga ? 127 : 120), H / 67.5);
    q = { bx: W / 2 - 60 * sc, by: H / 2 - (larga ? 27 : 25) * sc, sc, cheia: true };
    fundo = new Float32Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const dx = (x / W - 0.5) * 2;
        const dy = (y / H - 0.5) * 2;
        fundo[y * W + x] = (y / H) * 3.9 + bayer(x, y) * 0.95 - 0.4 + (hash(x >> 1, y >> 1) - 0.5) * 0.22 - 0.8 * Math.max(0, dx * dx + dy * dy - 0.9);
      }
  };

  const balao = (b: VBalao, put: (x: number, y: number, c: RGB) => void) => {
    const k = b.k ?? 1;
    if (k <= 0) return;
    const u = Math.max(4, 2 * Math.round((H / 92) * (H < 260 ? 1.3 : 1) * (b.s ?? 1))); // (par: o meio de cada célula cai num pixel; no celular, maior)
    const X = (x: number) => q.bx + x * q.sc;
    const Y = (y: number) => q.by + y * q.sc;
    // as medidas: a tinta de cada glifo, o vão dentro da palavra e entre as palavras
    const vao = Math.round(u * 0.75);
    const entre = Math.round(u * 1.7);
    const gl: { d: GlyphDef; t: Tinta; x: number }[] = [];
    let w = 0;
    b.w.forEach((id, i) =>
      glyphsOf(id).forEach((d, j) => {
        if (i || j) w += j ? vao : entre;
        const t = tintaDe(d, u);
        gl.push({ d, t, x: w });
        w += t.x1 - t.x0 + 1;
      }),
    );
    const alt = Math.round(u * 1.65) * 2 + 1 + 2 * traco(u); // (a altura de um glifo com moldura: igual para todos os balões)
    const pad = Math.round(u * 0.95);
    const pop = k < 1 ? 0.55 + 0.55 * k : 1; // (nasce pequeno, passa um pouco e assenta)
    const bw = Math.round((w + pad * 2) * pop);
    const bh = Math.round((alt + pad * 2) * pop);
    const cx = Math.round(b.livre ? X(b.x) : Math.max(bw / 2 + 5, Math.min(W - bw / 2 - 5, X(b.x))));
    const cy = Math.round(b.livre ? Y(b.y) : Math.max(bh / 2 + 5, Math.min(H - bh / 2 - 5, Y(b.y))));
    const L = cx - (bw >> 1);
    const T = cy - (bh >> 1);
    const tx = X(b.tx);
    const ty = Y(b.ty);
    const baixo = ty > cy;
    const canto = Math.max(2, Math.round(u * 0.5));
    const papel: RGB = b.frio ? [206, 208, 222] : [232, 218, 184];
    const sombra: RGB = b.frio ? [178, 180, 200] : [208, 188, 146];
    const borda: RGB = [22, 14, 14];
    const caixa = (o: number, c: (x: number, y: number) => RGB) => {
      for (let y = T - o; y < T + bh + o; y++)
        for (let x = L - o; x < L + bw + o; x++) {
          const ex = Math.max(L + canto - x, x - (L + bw - 1 - canto), 0);
          const ey = Math.max(T + canto - y, y - (T + bh - 1 - canto), 0);
          if (ex * ex + ey * ey <= (canto + o) * (canto + o) + 0.5) put(x, y, c(x, y));
        }
    };
    // o rabicho: um triângulo do lado do balão até perto de quem fala
    const rx = Math.max(L + canto + u, Math.min(L + bw - canto - u, cx + (tx - cx) * 0.55));
    const ry = baixo ? T + bh - 1 : T;
    const comp = Math.min(Math.abs(ty - ry), u * 3.4) * pop;
    const rabo = (o: number, c: RGB) => {
      const n = Math.round(comp) + o;
      const dir = Math.max(-0.9, Math.min(0.9, (tx - rx) / Math.max(6, Math.abs(ty - ry))));
      for (let i = o ? 0 : -2; i <= n; i++) {
        const f = Math.max(0, i / Math.max(1, comp));
        const m = Math.max(0, u * 0.8 * (1 - f)) + o;
        const yy = baixo ? ry + i : ry - i;
        for (let x = Math.round(rx + dir * i - m); x <= Math.round(rx + dir * i + m); x++) put(x, yy, c);
      }
    };
    const O = Math.max(1, Math.round(H / 200));
    if (b.some) { const p0 = put; const so = b.some; put = (x, y, c) => { if (bayer(x, y) >= so((x - q.bx) / q.sc, (y - q.by) / q.sc)) p0(x, y, c); }; }
    if (b.fio) {
      const ps = b.fio.map(([x, y]) => [X(x), Y(y)]);
      const l = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]));
      const tot = l.reduce((a, v) => a + v, 0) || 1;
      const tira = (o: number, c: RGB) => { let ac = 0; l.forEach((d, i) => { for (let s = 0; s <= d; s += 0.7) { const f = (ac + s) / tot; const m = Math.max(0.5, u * 0.62 * (1 - f) ** 0.8) + o; const x0 = ps[i][0] + ((ps[i + 1][0] - ps[i][0]) * s) / (d || 1); const y0 = ps[i][1] + ((ps[i + 1][1] - ps[i][1]) * s) / (d || 1); for (let y = Math.round(y0 - m); y <= Math.round(y0 + m); y++) { const w = Math.sqrt(Math.max(0, m * m - (y - y0) ** 2)); for (let x = Math.round(x0 - w); x <= Math.round(x0 + w); x++) put(x, y, c); } } ac += d; }); };
      caixa(O, () => borda);
      tira(O, borda);
      tira(0, papel);
    } else {
    caixa(O, () => borda);
    rabo(O, borda);
    }
    caixa(0, (x, y) => (y > T + bh - 1 - Math.round(u * 0.35) || hash(x, y) < 0.05 ? sombra : papel));
    if (!b.fio) rabo(0, papel);
    if (k < 0.7) return;
    const x0 = cx - Math.floor(w / 2);
    const n = b.n ?? 99; // (quantos glifos já foram ditos)
    gl.forEach((m, i) => i < n && glifoPx((x, y) => put(x, y, [44, 27, 20]), m.d, x0 + m.x + (m.t.x1 - m.t.x0) / 2, cy, u));
  };

  return {
    canvas,
    resize,
    escala: () => q,
    // `veu` 0..1: o preto pontilhado por cima
    pinta(cena: VCena, passo: number, veu = 0) {
      if (!img) return;
      const d = img.data;
      pintaVivo(tone, W, H, cena, q, passo);
      const luz = Math.max(0, Math.min(1, cena.luz ?? 0));
      const neg = luz > 0.86; // (o instante do clarão: a noite vira dia e o risco fica escuro)
      const esc = cena.escuro ?? 0;
      const dia = cena.dia ?? 0;
      const RA = dia > 0 ? RAMPA.map((c, k) => (k < 5 ? meio(c, DIA[k], dia) : c)) : RAMPA;
      const CO = dia > 0 ? { ...COR, ...Object.fromEntries(Object.entries(COR_DIA).map(([k, c]) => [k, meio(COR[+k], c, dia)])) } : COR;
      // (as cores já prontas em 32 bits; e os halos só se procuram se há luz de vela ou luz fria no quadro)
      const d32 = new Uint32Array(d.buffer);
      const p32 = (c: RGB) => (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
      const RA32 = RA.map(p32);
      const CO32: number[] = [];
      for (let t = -1; t <= 10; t++) CO32[t + 1] = p32(neg && t !== 7 && t !== 9 ? NOITE[t === 4 || t === 5 ? 4 : 1] : CO[t]);
      const VEU = p32([5, 4, 10]);
      const VELA = p32([92, 56, 48]);
      const FRIA = p32([44, 88, 96]);
      let halo = false;
      for (let i = 0, n = W * H; i < n && !halo; i++) halo = tone[i] === 6 || tone[i] === 7;
      const mais = -esc * 4 + luz * 8;
      for (let i = 0, y = 0; y < H; y++)
        for (let x = 0; x < W; x++, i++) {
          const t = tone[i];
          if (veu > 0 && bayer(x, y) < veu) d32[i] = VEU;
          else if (t > -2) d32[i] = CO32[t + 1];
          else {
            const f = fundo[i];
            let c = RA32[Math.max(0, Math.min(8, Math.floor((f < 0 ? 0 : f > 4.9 ? 4.9 : f) + mais)))];
            // o halo da luz de vela e o da luz fria: o ar em volta delas
            if (halo && x > 4 && y > 4 && x < W - 4 && y < H - 4) {
              let v = 0;
              let e = 0;
              for (const j of [i + 2, i - 2, i + 2 * W, i - 2 * W, i + 4 + W, i - 4 - W, i + 1 + 4 * W, i - 1 - 4 * W]) {
                const s = tone[j];
                if (s === 6) v++;
                else if (s === 7) e++;
              }
              if (v && bayer(x, y) < v * 0.15) c = VELA;
              else if (e && bayer(x, y) < e * 0.17) c = FRIA;
            }
            d32[i] = c;
          }
        }
      const put = (x: number, y: number, c: RGB) => {
        if (x < 0 || y < 0 || x >= W || y >= H || (veu > 0 && bayer(x, y) < veu)) return;
        const o = (y * W + x) * 4;
        d[o] = c[0];
        d[o + 1] = c[1];
        d[o + 2] = c[2];
      };
      for (const b of cena.b ?? []) balao(b, put);
      g.putImageData(img, 0, 0);
    },
  };
}
export type Tela = ReturnType<typeof makeTela>;
