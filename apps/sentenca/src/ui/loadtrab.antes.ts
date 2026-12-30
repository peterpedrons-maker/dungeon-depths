// (o primeiro a entrar na linha separada da tela de carregamento, ui/loadtrab.ts) O pouco de página de que os desenhos precisam: um canvas.
// Não é o do navegador: ler um canvas dele, mesmo aqui, espera pela placa de vídeo, e a placa está a montar os materiais das salas (era assim que a tela parava segundos com o resto).
// São só pontos na memória e as poucas contas que ui/loadart.ts e scene/dietex.ts pedem (retângulos em pontos inteiros e colagens). O que faltar dá erro, e o motor volta a pintar a tela.
type Cor = [number, number, number, number];
const cores = new Map<string, Cor>();
const corDe = (s: string): Cor => {
  let c = cores.get(s);
  if (c) return c;
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    const h = m[1].length < 6 ? [...m[1]].map((x) => x + x).join('') : m[1];
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    c = [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  } else if ((m = /^rgba?\(([^)]+)\)$/.exec(s))) {
    const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    c = [v[0], v[1], v[2], v[3] ?? 1];
  }
  if (!c || c.some(Number.isNaN)) throw new Error('cor: ' + s); // i18n-ok
  if (cores.size > 4000) cores.clear();
  cores.set(s, c);
  return c;
};
class Folha {
  private w = 300;
  private h = 150;
  d = new Uint8ClampedArray(300 * 150 * 4);
  private c = new Traco(this);
  get width() {
    return this.w;
  }
  set width(v: number) {
    this.w = v;
    this.d = new Uint8ClampedArray(this.w * this.h * 4);
  }
  get height() {
    return this.h;
  }
  set height(v: number) {
    this.h = v;
    this.d = new Uint8ClampedArray(this.w * this.h * 4);
  }
  getContext(t: string) {
    if (t !== '2d') throw new Error(t);
    return this.c;
  }
}
class Traco {
  fillStyle = '#000000';
  imageSmoothingEnabled = true;
  constructor(readonly canvas: Folha) {}
  // um ponto por cima do que está lá
  private poe(d: Uint8ClampedArray, o: number, r: number, g: number, b: number, a: number) {
    if (a <= 0) return;
    const b0 = d[o + 3] / 255;
    if (a >= 1 || b0 <= 0) {
      d[o] = r;
      d[o + 1] = g;
      d[o + 2] = b;
      d[o + 3] = a * 255;
      return;
    }
    const s = a + b0 * (1 - a);
    const k = (b0 * (1 - a)) / s;
    const f = a / s;
    d[o] = r * f + d[o] * k;
    d[o + 1] = g * f + d[o + 1] * k;
    d[o + 2] = b * f + d[o + 2] * k;
    d[o + 3] = s * 255;
  }
  private area(x: number, y: number, w: number, h: number) {
    if ((x | 0) !== x || (y | 0) !== y || (w | 0) !== w || (h | 0) !== h) throw new Error('meio ponto'); // i18n-ok
    if (w < 0) (x += w), (w = -w);
    if (h < 0) (y += h), (h = -h);
    return [Math.max(0, x), Math.max(0, y), Math.min(this.canvas.width, x + w), Math.min(this.canvas.height, y + h)];
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const [x0, y0, x1, y1] = this.area(x, y, w, h);
    const [r, g, b, a] = corDe(this.fillStyle);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.poe(this.canvas.d, (j * this.canvas.width + i) * 4, r, g, b, a);
  }
  clearRect(x: number, y: number, w: number, h: number) {
    const [x0, y0, x1, y1] = this.area(x, y, w, h);
    for (let j = y0; j < y1; j++) this.canvas.d.fill(0, (j * this.canvas.width + x0) * 4, (j * this.canvas.width + Math.max(x0, x1)) * 4);
  }
  drawImage(f: Folha, x: number, y: number, mais?: number) {
    if (!(f instanceof Folha) || mais !== undefined) throw new Error('colagem'); // i18n-ok
    const [x0, y0, x1, y1] = this.area(x, y, f.width, f.height);
    for (let j = y0; j < y1; j++)
      for (let i = x0; i < x1; i++) {
        const q = ((j - y) * f.width + (i - x)) * 4;
        this.poe(this.canvas.d, (j * this.canvas.width + i) * 4, f.d[q], f.d[q + 1], f.d[q + 2], f.d[q + 3] / 255);
      }
  }
  createImageData(w: number, h: number) {
    return new ImageData(w, h);
  }
  getImageData(x: number, y: number, w: number, h: number) {
    const im = new ImageData(w, h);
    const [x0, y0, x1, y1] = this.area(x, y, w, h);
    for (let j = y0; j < y1; j++) im.data.set(this.canvas.d.subarray((j * this.canvas.width + x0) * 4, (j * this.canvas.width + x1) * 4), ((j - y) * w + (x0 - x)) * 4);
    return im;
  }
  putImageData(im: ImageData, x: number, y: number) {
    const [x0, y0, x1, y1] = this.area(x, y, im.width, im.height);
    for (let j = y0; j < y1; j++) this.canvas.d.set(im.data.subarray(((j - y) * im.width + (x0 - x)) * 4, ((j - y) * im.width + (x1 - x)) * 4), (j * this.canvas.width + x0) * 4);
  }
}
(globalThis as unknown as { document?: unknown }).document ??= {
  createElement: (t: string) => {
    if (t !== 'canvas') throw new Error(t);
    return new Folha();
  },
};
export {};
