globalThis.__ENV = { BASE_URL: '/', DEV: false, MODE: 'x' };
globalThis.Request = class { constructor(u) { this.url = u; } }; globalThis.fetch = () => new Promise(() => {}); globalThis.ProgressEvent ??= class {}; process.on('unhandledRejection', () => {});
import { execFileSync } from 'node:child_process';
globalThis.window ??= globalThis; globalThis.self ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
let ult; globalThis.document ??= { createElement: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i) { ult = i; } }), style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const M = await import('./m1.mjs'); const V = M.THREE.Vector3;
const c = M.makeContadorConta({ origin: new V(), u: new V(1, 0, 0), n: new V(0, 0, 1), esc: 1, tooth: () => 1 });
const tex = c.mesh.material.map; const { data, width: W, height: H } = tex.image;
const png = (d, w, h, f, e) => execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-background', '#1a1822', '-flatten', '-filter', 'point', '-resize', `${e}%`, f], { input: Buffer.from(d.buffer, d.byteOffset, d.byteLength) });
c.numero([0], -9); let t = 0; const q = [];
const mede = () => { let a = [1e9, 1e9, -1, -1]; const px = (x, y) => data[(y * W + x) * 4 + 3] > 0; let r = [1e9, 1e9, -1, -1]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px(x, y)) { if (y < 72) r = [Math.min(r[0], x), Math.min(r[1], y), Math.max(r[2], x), Math.max(r[3], y)]; } return r; };
for (const [g, dt, m] of [['calmo', 0, 'ja'], ['abre', 0.05, 'ja'], [null, 0.8], ['fecha', 0.06, 'ja'], [null, 1], ['calmo', 0.3], [null, 1.5]]) { if (g) c.gesto(g, t, m); t += dt; c.paint(t); console.log(g, t.toFixed(2), 'alto do desenho', mede().join()); png(data, W, H, `m_${q.length}.png`, 300); q.push(`m_${q.length}.png`); }
execFileSync('montage', [...q, '-tile', '7x', '-geometry', '+3+3', 'mao.png']);
const cv = M.muralCanvas(M.muralBanco(), { w: M.MURAL5_W, h: M.MURAL5_H, ppu: 1.7, seed: 1705, fundo: 'nada', tone: 1, traco: 2 }); png(ult.data, ult.width, ult.height, 'banco.png', 500);
M.muralCanvas(M.muralPergunta(), { w: M.MURAL4_W, h: M.MURAL4_H, ppu: 1.7, seed: 1704, fundo: 'nada', tone: 1, traco: 2 }); png(ult.data, ult.width, ult.height, 'perg.png', 500);
execFileSync('montage', ['perg.png', 'banco.png', '-background', '#333', '-geometry', '+4+4', 'muro_des.png']);
