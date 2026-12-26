// a bancada: o corpo de verdade no Node, com um desenhador por software
import { rolldown } from '/home/user/dungeon-depths/apps/sentenca/node_modules/rolldown/dist/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
export const R = process.env.RAIZ || '/home/user/dungeon-depths/apps/sentenca';
const ctx = new Proxy({}, { get: (_, k) => (k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray((c ?? a) * (d ?? b) * 4) }) : () => ({ addColorStop() {}, width: 0 })), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }), createElementNS: () => { const o = {}; return { width: 512, height: 256, addEventListener: (n, f) => (o[n] = f), removeEventListener() {}, set src(_v) { setTimeout(() => o.load?.call(this, {}), 0); } }; } };
globalThis.self = globalThis; globalThis.location = { search: '', pathname: '/', href: 'http://x/', hash: '' }; globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.document.addEventListener = () => {}; globalThis.document.documentElement = { style: {}, lang: 'pt' }; globalThis.devicePixelRatio = 1; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = () => 0; globalThis.Image = class {}; globalThis.Audio = class {}; globalThis.ProgressEvent ??= class { constructor(t) { this.type = t; } };
globalThis.fetch = async (r) => new Response(readFileSync(R + '/public' + new URL(typeof r === 'string' ? r : r.url, 'http://x/').pathname), { status: 200 });
export async function modulo(extra = '') {
  writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/mao/ent.ts', `export * from '${R}/src/scene/scribeRig';\n${process.env.RAIZ ? '' : `export { FORMAS, distancia } from '${R}/src/scene/scribeMao';`}\nexport * as THREE from '${R}/node_modules/three/build/three.module.js';\n${extra}`);
  const b = await rolldown({ input: '/tmp/claude-0/s/744101831698/scratchpad/mao/ent.ts', platform: 'browser', logLevel: 'silent', resolve: { alias: { three: R + '/node_modules/three' } } });
  const cod = (await b.generate({ format: 'esm', inlineDynamicImports: true })).output[0].code.replaceAll('import.meta.env', '({"BASE_URL":"http://x/","DEV":false,"MODE":"test"})');
  const f = `/tmp/claude-0/s/744101831698/scratchpad/mao/rig_${process.pid}.mjs`; writeFileSync(f, cod); return import(f);
}
const TW = 512, TH = 256, tex = readFileSync('/tmp/claude-0/s/744101831698/scratchpad/mao8/tex0.rgba');
export function malhas(sc) { let x = null, k = null; sc.group.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') x ??= o; }); return x; }
export function pele(sc, x) { sc.group.updateMatrixWorld(true); x.skeleton.update(); const N = x.geometry.attributes.position.count, X = new Float32Array(N * 3), V = new x.position.constructor(); for (let i = 0; i < N; i++) { x.getVertexPosition(i, V).applyMatrix4(x.matrixWorld); X.set([V.x, V.y, V.z], i * 3); } return X; }
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// caixas: [x0,y0,z0,x1,y1,z1,tom]; olho, alvo, fov vertical
export function desenha(X, geo, caixas, olho, alvo, fov, W, H, extra = []) {
  const f = nrm(alvo.map((v, i) => v - olho[i])), r = nrm(cr(f, [0, 1, 0])), u = cr(r, f), k = H / 2 / Math.tan((fov * Math.PI) / 360);
  const im = Buffer.alloc(W * H * 3, 14), zb = new Float32Array(W * H).fill(1e9);
  const pj = (p) => { const d = [p[0] - olho[0], p[1] - olho[1], p[2] - olho[2]]; const z = dt3(d, f); return [W / 2 + (dt3(d, r) * k) / z, H / 2 - (dt3(d, u) * k) / z, z]; };
  const L = nrm([0.15, 0.55, 0.9]);
  const tri = (P, cor, desv = 0) => {
    // recorta pelo plano perto
    const Q = P.map(pj); if (Q.some((q) => q[2] < 0.05)) return;
    const [a, b, c] = Q, A = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(A) < 1e-6) return;
    for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= Math.min(H - 1, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= Math.min(W - 1, Math.max(a[0], b[0], c[0])); x++) {
      const w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / A, w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / A, w0 = 1 - w1 - w2; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = 1 / (w0 / a[2] + w1 / b[2] + w2 / c[2]) - desv, p = y * W + x; if (z >= zb[p]) continue; const q = cor((w1 * z) / b[2], (w2 * z) / c[2], A > 0); if (!q) continue; zb[p] = z; im[p * 3] = q[0]; im[p * 3 + 1] = q[1]; im[p * 3 + 2] = q[2];
    }
  };
  const quad = (a, b, c, d, t) => { const n = nrm(cr(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i]))); const l = t * (0.45 + 0.55 * Math.abs(dt3(n, L)));
    const N = 14; const lp = (p, q, s) => p.map((v, i) => v + (q[i] - v) * s); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const g = (s, v) => lp(lp(a, b, s), lp(d, c, s), v); const v = [g(i / N, j / N), g((i + 1) / N, j / N), g((i + 1) / N, (j + 1) / N), g(i / N, (j + 1) / N)]; tri([v[0], v[1], v[2]], () => [l, l, l * 1.03]); tri([v[0], v[2], v[3]], () => [l, l, l * 1.03]); } };
  for (const [x0, y0, z0, x1, y1, z1, t] of caixas) { const v = (i, j, k2) => [i ? x1 : x0, j ? y1 : y0, k2 ? z1 : z0]; quad(v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1), t); quad(v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0), t); quad(v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1), t); quad(v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1), t); quad(v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1), t); }
  const tomA = geo.attributes._mao; const uv = geo.attributes.uv, ix = geo.index, cam = (geo.attributes._camada ?? geo.attributes._CAMADA).array;
  for (let i = 0; i < ix.count; i += 3) {
    const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)], P = t.map((a) => [X[a * 3], X[a * 3 + 1], X[a * 3 + 2]]);
    const n = nrm(cr(P[1].map((v, q) => v - P[0][q]), P[2].map((v, q) => v - P[0][q]))); const l = 0.35 + 0.95 * Math.max(0, dt3(n, L)); const UV = t.map((a) => [uv.getX(a), uv.getY(a)]);
    const des = (cam[t[0]] < 0 ? 0 : cam[t[0]]) * 0.01;
    tri(P, (w1, w2, ccw) => { const w0 = 1 - w1 - w2, U = w0 * UV[0][0] + w1 * UV[1][0] + w2 * UV[2][0], V = w0 * UV[0][1] + w1 * UV[1][1] + w2 * UV[2][1]; const o = (Math.min(TH - 1, Math.max(0, Math.floor(V * TH))) * TW + Math.min(TW - 1, Math.max(0, Math.floor(U * TW)))) * 4; if (tex[o + 3] < 5) return null; const tm = tomA ? 1 + w0 * tomA.getX(t[0]) + w1 * tomA.getX(t[1]) + w2 * tomA.getX(t[2]) : 1; const g = (ccw ? 0.16 : 1) * (l + 0.25) * tm; return [Math.min(255, tex[o] * g * 1.7), Math.min(255, tex[o + 1] * g * 1.7), Math.min(255, tex[o + 2] * g * 1.7)]; }, des);
  }
  for (const [P, c] of extra) tri(P, () => c);
  return { W, H, im };
}
export function folha(quadros, cols, sai, rot = []) {
  const W = quadros[0].W, H = quadros[0].H, ro = Math.ceil(quadros.length / cols), T = Buffer.alloc(W * cols * H * ro * 3);
  quadros.forEach((q, i) => { for (let y = 0; y < H; y++) q.im.copy(T, ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W) * 3, y * W * 3, (y + 1) * W * 3); });
  const ppm = sai.replace('.png', '.ppm'); writeFileSync(ppm, Buffer.concat([Buffer.from(`P6 ${W * cols} ${H * ro} 255\n`), T]));
  execFileSync('python3', ['-c', `from PIL import Image,ImageDraw;import json,sys;I=Image.open(${JSON.stringify(ppm)});d=ImageDraw.Draw(I);[d.text((${W}*(i%${cols})+4,${H}*(i//${cols})+3),t,fill=(255,220,80)) for i,t in enumerate(json.loads(sys.argv[1]))];I.save(${JSON.stringify(sai)})`, JSON.stringify(rot)]);
}
