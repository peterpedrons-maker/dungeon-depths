export function nova(a: ArrayLike<number>, w: number, h: number): Uint8ClampedArray {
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
  // (as colunas todas juntas, linha a linha: a mesma conta, na ordem em que a memória está; §317)
  const S = new Float64Array(w);
  for (let k = -R; k <= R; k++) {
    const l = (((k % h) + h) % h) * w;
    for (let x = 0; x < w; x++) S[x] += t[l + x];
  }
  for (let y = 0; y < h; y++) {
    const l = y * w;
    const l1 = ((y + R + 1) % h) * w;
    const l0 = ((y - R + h) % h) * w;
    for (let x = 0; x < w; x++) {
      const i = (l + x) * 4;
      const v = a[l + x];
      o[i] = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * 255);
      o[i + 1] = Math.round((S[x] / D) * 255);
      o[i + 2] = o[i];
      o[i + 3] = 255;
      S[x] += t[l1 + x] - t[l0 + x];
    }
  }
  return o;
}
