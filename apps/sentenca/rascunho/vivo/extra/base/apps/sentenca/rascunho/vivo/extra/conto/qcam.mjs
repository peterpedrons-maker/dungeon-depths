// node q.mjs out.png [MODO=c1|pro] plano@t,t ...   env: COL, CEL=1 (celular), CUSTO=1, HASH=1, LEG=1 (tarja)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import fs from 'node:fs';
const [saida, modo, ...ps] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => m.type() === 'error' && !/Failed to load/.test(m.text()) && console.log('C', m.text()));
await p.goto('http://127.0.0.1:5321/src/ui/conto/vivo.ts');
const cel = !!process.env.CEL, col = +(process.env.COL ?? 2);
const r = await p.evaluate(async ({ modo, ps, cel, col, custo, hash, leg, z, cam }) => {
  const { makeTela } = await import('/src/ui/conto/telaviva.ts');
  const L = modo === 'pro' ? (await import('/src/ui/conto/prologovivo.ts')).PLANOS : (await import('/src/ui/conto/contosvivos.ts')).CONTOS[1].planos;
  const W = cel ? 422 : 640, H = cel ? 195 : 360;
  const t = makeTela(); t.resize(W, H);
  const out = []; const info = []; if (globalThis.TESTE = (z>0) && hash===false && cam) { for (const q of ps) { globalThis.CC = Math.floor(+q); globalThis.TT = (+q % 1) > 0.2 ? 7.6 : 5; t.pinta(L[8].f(globalThis.TT, 60), 60); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(t.canvas, 0, 0); out.push(c);} ps = []; }
  if (hash) { for (let k = 0; k < L.length; k++) for (const u of [0, 0.13, 0.3, 0.5, 0.71, 0.9, 0.99]) { const s = L[k].d * u; const q = Math.floor(s * 12 + 1e-6); t.pinta(L[k].f(s, q), q); const d = t.canvas.getContext('2d').getImageData(0, 0, W, H).data; let h = 5381; for (let i = 0; i < d.length; i++) h = ((h * 33) ^ d[i]) | 0; info.push(k + 1 + '@' + u + ' ' + h); } return { info }; }
  if (custo) { for (const x of ps) { const k = +x - 1; const N = Math.round(L[k].d * 6); let m = 0, mx = 0; t.pinta(L[k].f(0, 0), 0); let cena = 0; for (let n = 0; n < N; n++) { const s = n / 6; const q = Math.floor(s * 12 + 1e-6); const a = performance.now(); const c = L[k].f(s, q); const b1 = performance.now(); t.pinta(c, q); const e = performance.now() - a; cena += b1 - a; m += e; mx = Math.max(mx, e); } info.push(`${x}: ${(m / N).toFixed(1)} ms (cena ${(cena / N).toFixed(1)}), max ${mx.toFixed(1)}`); } return { info }; }
  for (const x of ps) { const [k, ts] = x.split('@'); for (const s of ts.split(',').map(Number)) { const q = Math.floor(s * 12 + 1e-6); const a = performance.now(); t.pinta(L[+k - 1].f(s, q), q); info.push(`${k}@${s} ${(performance.now() - a).toFixed(0)}`); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(t.canvas, 0, 0); if (leg) { g.fillStyle = 'rgba(5,4,10,0.75)'; const e = t.escala(); g.fillRect(0, e.by + 49 * e.sc, W, H); } out.push(c); } }
  const sh = document.createElement('canvas'); const rows = Math.ceil(out.length / col); sh.width = col * (W * z + 4); sh.height = rows * (H * z + 4); const g = sh.getContext('2d'); g.imageSmoothingEnabled = z < 1; g.fillStyle = '#444'; g.fillRect(0, 0, sh.width, sh.height);
  out.forEach((c, i) => g.drawImage(c, (i % col) * (W * z + 4) + 2, Math.floor(i / col) * (H * z + 4) + 2, W * z, H * z));
  return { info, png: sh.toDataURL().split(',')[1] };
}, { modo, ps, cel, col, custo: !!process.env.CUSTO, hash: !!process.env.HASH, leg: !!process.env.LEG, cam: true, z: +(process.env.Z ?? 1) });
if (process.env.HASH) fs.writeFileSync(saida, r.info.join('\n')); else if (process.env.CUSTO) console.log(r.info.join('\n'));
if (r.png) fs.writeFileSync(saida, Buffer.from(r.png, 'base64'));
await b.close();
