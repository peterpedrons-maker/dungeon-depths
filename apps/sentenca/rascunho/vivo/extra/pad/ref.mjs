import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1400 } });
await p.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#445">' }));
await p.goto('http://127.0.0.1:5321/blank.html');
const inf = await p.evaluate(async () => {
  const D = await import('/src/scene/dietex.ts'); const B = await import('/src/book/bookart.ts');
  const add = (c, k, s = '') => { const i = document.createElement('canvas'); i.width = c.width * k; i.height = c.height * k; const x = i.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, i.width, i.height); i.style.cssText = 'margin:4px;' + s; document.body.append(i); };
  for (const e of ['neutro', 'alegria', 'curioso', 'desconfia', 'medo', 'triste']) add(D.dieRostoCanvas(3, '#ff9a3c', false, 0, { ex: 0, ey: 0, by: 0, closed: false, expr: e }).face, 4);
  add(D.dieFaceCanvas(3, '#ff9a3c'), 4);
  const o = [];
  for (const f of ['diaryCoverArt', 'diaryLeatherArt', 'diarySpineArt', 'diaryEdgeArt']) { const c = B[f]().image; o.push([f, c.width, c.height]); add(c, Math.min(4, Math.max(1, Math.floor(560 / c.height)))); }
  const g = document.createElement('canvas'); g.width = B.BOARD_W; g.height = B.BOARD_H; B.drawGemBoard(g.getContext('2d'), 9); add(g, 3);
  return o;
});
console.log(JSON.stringify(inf)); await p.screenshot({ path: 'pad/ref.png', fullPage: true }); await b.close();
