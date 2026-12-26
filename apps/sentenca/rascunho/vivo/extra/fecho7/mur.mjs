// node mur.mjs <pasta> <id> <largura px> <altura px> <s de créditos> k1 k2 ...
import { execFileSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
globalThis.__ENV = { BASE_URL: '/', DEV: true, MODE: 'x' };
const [, , dir, id, LW, LH, DUR, ...ks] = process.argv;
globalThis.window ??= globalThis; globalThis.self ??= globalThis; globalThis.innerWidth = +LW; globalThis.innerHeight = +LH; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const mkc = () => { const c = { width: 1, height: 1, style: {}, getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i) { c.img = i; } }) }; return c; };
globalThis.document ??= { createElement: mkc, documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const { criaMural } = await import('./m2.mjs'); mkdirSync(dir, { recursive: true });
const tela = mkc(); const m = criaMural(tela, id); const fs = [];
for (const k of ks.map(Number)) {
  const T = k * +DUR; globalThis.__muralMs = [];
  for (let j = 24; j >= 0; j--) { const q0 = performance.now(); m.quadro(50.001 + T - j / 12, Math.max(0, k - j / 12 / +DUR)); globalThis.__muralMs.push(performance.now() - q0); } // os 2 s antes, para medir
  const a = [...globalThis.__muralMs].sort((x, y) => x - y); const { data, width: w, height: h } = tela.img;
  const f = `${dir}/${id}_${LW}_${String(Math.round(k * 1000)).padStart(4, '0')}.png`;
  execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-filter', 'point', '-resize', `${w >= 500 ? 200 : 300}%`, f], { input: Buffer.from(data.buffer, data.byteOffset, data.byteLength) }); fs.push(f);
  console.log(id, k, `${w}x${h}`, 'ms med', a[a.length >> 1].toFixed(0), 'max', a.at(-1).toFixed(0));
}
execFileSync('montage', [...fs, '-tile', '2x', '-geometry', '+4+4', `${dir}/folha_${id}_${LW}.png`]); m.solta();
