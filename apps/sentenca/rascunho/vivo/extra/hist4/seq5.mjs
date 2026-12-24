// node pinta.mjs <pacote.mjs> <saida.png|dir/> <h|pro> <plano@t,t> ...   LARG=640 ALT=360 COL=2 ESC=1
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i) { this.ult = i; } };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const [pac, saida, h, ...ps] = ['./novo5.mjs', './fv/', '4', process.argv[2] + '@' + process.argv[3]];
const M = await import(pac);
const W = +(process.env.LARG ?? 640), H = +(process.env.ALT ?? 360);
const planos = h === 'pro' ? M.PLANOS : M.CONTOS[h].planos;
const tela = M.makeTela(); tela.resize(W, H);
const png = (f) => execFileSync('convert', ['-size', `${W}x${H}`, '-depth', '8', 'rgba:-', '-scale', `${(+(process.env.ESC ?? 1)) * 100}%`, f], { input: Buffer.from(ctx.ult.data.buffer), maxBuffer: 1e9 });
const fs_ = []; const dir = saida.endsWith('/') ? saida : fs.mkdtempSync('/tmp/claude-0/s/744101831698/scratchpad/hist4/q-') + '/'; fs.mkdirSync(dir, { recursive: true });
for (const x of ps) { const [k, ts] = x.split('@'); const n = planos.findIndex((p, i) => (p.nr ?? i + 1) === +k);
  for (const t of ts.split(',').map(Number)) { const t0 = performance.now(); const passo = Math.floor(t * 12 + 1e-6); tela.pinta(planos[n].f(t, passo), passo); const ms = performance.now() - t0; if (process.env.MS) console.log(k, t, ms.toFixed(0) + ' ms');
    const f = `${dir}p${String(k).padStart(2, '0')}_${String(Math.round(t * 24)).padStart(4, '0')}.png`; png(f); fs_.push(f); } }
if (!saida.endsWith('/')) { execFileSync('montage', [...fs_, '-tile', `${process.env.COL ?? 2}x`, '-filter', 'point', '-geometry', '+4+4', '-background', '#222', saida]); fs.rmSync(dir, { recursive: true }); }
