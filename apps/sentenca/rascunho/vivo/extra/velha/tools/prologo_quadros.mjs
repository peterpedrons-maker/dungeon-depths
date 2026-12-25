// OS QUADROS DO PRÓLOGO PARA O CADERNO (DESIGN.md §261): pinta quatro momentos do filme a giz (ui/conto/telaviva.ts) em 214×120, sem a cidade atrás (numa
// gravura de 100×50 ela vira chuvisco), e os grava em <pasta>/pro-1..4.png (1280×720). Depois:
//   node tools/conversas_quadros.mjs --de <pasta> --so pro-1,pro-2,pro-3,pro-4
// Uso (com o servidor de desenvolvimento no ar): node tools/prologo_quadros.mjs <pasta> [http://127.0.0.1:5317]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [PASTA = '.', URL0 = 'http://127.0.0.1:5317'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.route('**/vazio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' })); await p.goto(`${URL0}/vazio.html`);
const u = await p.evaluate(async () => { const T = await import('/src/ui/conto/telaviva.ts'); const L = await import('/src/ui/conto/leiviva.ts'); const N = await import('/src/ui/conto/noiteviva.ts'); const B = await import('/src/ui/conto/boatoviva.ts');
  const t = T.makeTela(); t.resize(214, 120); const out = [];
  const so = (c, n, bs, casa) => ({ ...c, g: [{ i: c.g[0].i.filter((q, k) => 'dot' in q && k % 3 === 0) }, ...(casa ? c.g.slice(casa, casa + 1) : []), ...c.g.slice(n)], b: c.b.map((x, k) => ({ ...x, k: 1, n: 99, s: (x.s ?? 1) * bs })) });
  const a = so(L.briga(2.6), 4, 1.7); a.b[0].x = 40; a.b[1].x = 80; for (const x of a.b) x.y = 8;
  const v = so(N.vejam(2.6), 5, 1.5, 2); v.g.splice(1, 0, N.vejam(2.6).g[1]);
  const m = so(B.boca2(2.4), 4, 1); m.b = [{ w: ['alguem', 'acender', 'casa'], x: 58, y: 0, tx: 32, ty: 14, s: 1.5, k: 1 }];
  const c = so(B.cerco(3.4), 3, 1.25); c.b = c.b.filter((_, k) => k !== 4 && k !== 5);
  for (const s of [a, v, m, c]) { t.pinta(s, 3); const o = document.createElement('canvas'); o.width = 1280; o.height = 720; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t.canvas, 0, 0, 1284, 720); out.push(o.toDataURL('image/png')); } return out; });
u.forEach((x, i) => fs.writeFileSync(`${PASTA}/pro-${i + 1}.png`, Buffer.from(x.split(',')[1], 'base64'))); await b.close();
