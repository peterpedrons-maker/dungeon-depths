// node zz.mjs out.png c2 plano@t_x_y_w ...  recortes ampliados (x,y,w em px de 640x360)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import fs from 'node:fs';
const [saida, modo, ...ps] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/src/ui/conto/vivo.ts');
const r = await p.evaluate(async ({ modo, ps }) => {
  const { makeTela } = await import('/src/ui/conto/telaviva.ts');
  const L = (await import('/src/ui/conto/contosvivos.ts')).CONTOS[modo === 'c2' ? 2 : 1].planos;
  const t = makeTela(); t.resize(640, 360); const N = 480;
  const sh = document.createElement('canvas'); const col = Math.min(3, ps.length); sh.width = col * N; sh.height = Math.ceil(ps.length / col) * N; const g = sh.getContext('2d'); g.imageSmoothingEnabled = false;
  ps.forEach((x, i) => { const [k, r] = x.split('@'); const [s, a, b, w] = r.split('_').map(Number); const q = Math.floor(s * 12 + 1e-6); t.pinta(L[+k - 1].f(s, q), q); g.drawImage(t.canvas, a, b, w, w, (i % col) * N, Math.floor(i / col) * N, N - 4, N - 4); });
  return sh.toDataURL().split(',')[1];
}, { modo, ps });
fs.writeFileSync(saida, Buffer.from(r, 'base64')); await b.close();
