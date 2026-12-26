// O QUE CADA DESENHO PÕE NA TELA, sem placa de vídeo: pinta de verdade, em JS, só a fundura e o dono de cada ponto
const W = 640, H = 360; const Z = new Float32Array(W * H); const D = new Int32Array(W * H);
let vx = new Float64Array(3 * 200000);
function mul(a, b) { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; }
const NEAR = 0.02;
// pinta um triângulo já no espaço de corte; modo 0 = escreve; 1 = só conta os pontos que passam na fundura
function tri(ax, ay, aw, bx, by, bw, cx, cy, cw, lado, dono, modo) {
  if (aw < NEAR || bw < NEAR || cw < NEAR) { // corte no plano de perto
    const P = [[ax, ay, aw], [bx, by, bw], [cx, cy, cw]]; const o = [];
    for (let i = 0; i < 3; i++) { const p = P[i], q = P[(i + 1) % 3]; if (p[2] >= NEAR) o.push(p); if ((p[2] >= NEAR) !== (q[2] >= NEAR)) { const t = (NEAR - p[2]) / (q[2] - p[2]); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR]); } }
    let n = 0; for (let i = 2; i < o.length; i++) n += tri(...o[0], ...o[i - 1], ...o[i], lado, dono, modo); return n;
  }
  const ia = 1 / aw, ib = 1 / bw, ic = 1 / cw; const X = W / 2, Y = H / 2;
  const x0 = (ax * ia + 1) * X, y0 = (1 - ay * ia) * Y, x1 = (bx * ib + 1) * X, y1 = (1 - by * ib) * Y, x2 = (cx * ic + 1) * X, y2 = (1 - cy * ic) * Y;
  let ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); // (na tela, y para baixo: a frente é negativa)
  if (ar === 0 || (lado === 0 && ar > 0) || (lado === 1 && ar < 0)) return 0;
  const mx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), Mx = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), my = Math.max(0, Math.floor(Math.min(y0, y1, y2))), My = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
  if (mx > Mx || my > My) return 0; const k = 1 / ar; let n = 0;
  const e0x = (y1 - y2) * k, e0y = (x2 - x1) * k, e1x = (y2 - y0) * k, e1y = (x0 - x2) * k;
  for (let y = my; y <= My; y++) { const py = y + 0.5; let a = (mx + 0.5 - x1) * e0x + (py - y1) * e0y, b = (mx + 0.5 - x2) * e1x + (py - y2) * e1y; let j = y * W + mx;
    for (let x = mx; x <= Mx; x++, j++, a += e0x, b += e1x) { const c = 1 - a - b; if (a < 0 || b < 0 || c < 0) continue; const z = a * ia + b * ib + c * ic; // 1/w
      if (modo === 0) { if (z > Z[j]) { Z[j] = z; D[j] = dono; } } else if (z >= Z[j] * 0.995) n++; } }
  return n;
}
function malha(q, dono, modo) {
  const [ob, m, , , gr, g, cam] = q; const pos = g.attributes.position; if (!pos) return 0; const VP = mul(cam.projectionMatrix.elements, cam.matrixWorldInverse.elements);
  const lado = m.side ?? 0; const idx = g.index; let n = 0; const dr = g.drawRange; let ini = Math.max(0, dr.start), fim = Math.min(idx ? idx.count : pos.count, dr.start + dr.count); if (gr) { ini = Math.max(ini, gr.start); fim = Math.min(fim, gr.start + gr.count); }
  const N = ob.isInstancedMesh ? ob.count : 1; const pc = pos.count; if (vx.length < pc * 3) vx = new Float64Array(pc * 4);
  const A = pos.array, st = pos.isInterleavedBufferAttribute ? pos.data.stride : pos.itemSize, of = pos.isInterleavedBufferAttribute ? pos.offset : 0; const arr = pos.isInterleavedBufferAttribute ? pos.data.array : A;
  for (let i = 0; i < N; i++) {
    let M = ob.matrixWorld.elements; if (ob.isInstancedMesh) M = mul(M, ob.instanceMatrix.array.subarray(i * 16, i * 16 + 16)); const T = mul(VP, M);
    let l = lado; const det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]); if (det < 0 && l !== 2) l = 1 - l;
    for (let k = 0; k < pc; k++) { const x = arr[k * st + of], y = arr[k * st + of + 1], z = arr[k * st + of + 2]; vx[k * 3] = T[0] * x + T[4] * y + T[8] * z + T[12]; vx[k * 3 + 1] = T[1] * x + T[5] * y + T[9] * z + T[13]; vx[k * 3 + 2] = T[3] * x + T[7] * y + T[11] * z + T[15]; }
    for (let k = ini; k + 2 < fim; k += 3) { const a = (idx ? idx.array[k] : k) * 3, b = (idx ? idx.array[k + 1] : k + 1) * 3, c = (idx ? idx.array[k + 2] : k + 2) * 3; const aw = vx[a + 2], bw = vx[b + 2], cw = vx[c + 2]; if (aw < NEAR && bw < NEAR && cw < NEAR) continue;
      const ax = vx[a], bx = vx[b], cx = vx[c]; if ((ax > aw && bx > bw && cx > cw) || (ax < -aw && bx < -bw && cx < -cw)) continue; const ay = vx[a + 1], by = vx[b + 1], cy = vx[c + 1]; if ((ay > aw && by > bw && cy > cw) || (ay < -aw && by < -bw && cy < -cw)) continue;
      n += tri(ax, ay, aw, bx, by, bw, cx, cy, cw, l, dono, modo); }
  }
  return n;
}
function pontos(q) { const [ob, m, , , , g, cam] = q; const T = mul(mul(cam.projectionMatrix.elements, cam.matrixWorldInverse.elements), ob.matrixWorld.elements); let n = 0;
  const testa = (x, y, w, r) => { if (w < NEAR) return; const X = Math.round((x / w + 1) * W / 2), Y = Math.round((1 - y / w) * H / 2); for (let j = Math.max(0, Y - r); j <= Math.min(H - 1, Y + r); j++) for (let i = Math.max(0, X - r); i <= Math.min(W - 1, X + r); i++) if (1 / w >= Z[j * W + i] * 0.995) n++; };
  if (ob.isSprite) { const M = ob.matrixWorld.elements; const s = Math.max(Math.hypot(M[0], M[1], M[2]), Math.hypot(M[4], M[5], M[6])); const w = T[15]; testa(T[12], T[13], w, Math.min(200, Math.ceil(((s * 0.7) / Math.max(w, 0.05)) * H))); return n; }
  const p = g.attributes.position; for (let k = 0; k < Math.min(p.count, g.drawRange.count); k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); testa(T[0] * x + T[4] * y + T[8] * z + T[12], T[1] * x + T[5] * y + T[9] * z + T[13], T[3] * x + T[7] * y + T[11] * z + T[15], 6); } return n; }
// a lista de desenhos de um quadro -> os pontos de cada um
export { Z, D, W as LARG, H as ALT };
export function olha(L) {
  Z.fill(0); D.fill(-1); const px = new Float64Array(L.length); const depois = [];
  const opaco = (m) => !m.transparent && !(m.alphaTest > 0) && m.depthWrite !== false && m.depthTest !== false;
  for (let i = 0; i < L.length; i++) { const [ob, m] = L[i]; if (!ob.isMesh || !opaco(m) || ob.isSkinnedMesh) { depois.push(i); continue; } malha(L[i], i, 0); }
  for (let j = 0; j < D.length; j++) if (D[j] >= 0) px[D[j]]++;
  for (const i of depois) { const [ob, m] = L[i]; px[i] = m.depthTest === false ? 1 : ob.isSprite || ob.isPoints ? pontos(L[i]) : !ob.geometry ? 1 : ob.isMesh ? (ob.isSkinnedMesh ? 1 : malha(L[i], i, 1)) : 1; }
  return px;
}
import { createRequire as cr } from 'node:module'; import { writeFileSync as wf } from 'node:fs';
export function pinta(nome, cor) { const { createCanvas } = cr('/opt/node-tools/node_modules/x.js')('@napi-rs/canvas'); const c = createCanvas(W, H), g = c.getContext('2d'); const im = g.createImageData(W, H); for (let j = 0; j < D.length; j++) { const [r, gg, b] = D[j] < 0 ? [0, 0, 0] : cor(D[j]); const s = Math.max(0.25, Math.min(1, 0.25 + Z[j] * 2.5)); im.data.set([r * s, gg * s, b * s, 255], j * 4); } g.putImageData(im, 0, 0); wf(nome, c.toBuffer('image/png')); }
