export function alturaCanais(a: ArrayLike<number>, w: number, h: number): Uint8ClampedArray {
  const R = Math.max(2, Math.round((MEIO ? 6 : 12) * Math.min(1, w / 192)));
  const D = 2 * R + 1;
  const t = new Float32Array(w * h);
  const o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const l = y * w;
    let s = 0;
    for (let k = -R; k <= R; k++) s += a[l + ((k % w) + w) % w];
    for (let x = 0; x < w; x++) {
      t[l + x] = s / D;
      s += a[l + ((x + R + 1) % w)] - a[l + ((x - R + w) % w)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -R; k <= R; k++) s += t[(((k % h) + h) % h) * w + x];
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4;
      o[i] = Math.round(Math.max(0, Math.min(1, a[y * w + x])) * 255);
      o[i + 1] = Math.round((s / D) * 255);
      o[i + 2] = o[i];
      o[i + 3] = 255;
      s += t[((y + R + 1) % h) * w + x] - t[((y - R + h) % h) * w + x];
    }
  }
  return o;
}
