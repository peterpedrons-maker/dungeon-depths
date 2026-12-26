import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--mute-audio'] }); const p = await b.newPage();
await p.route('**/vazia.html', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await p.goto('http://127.0.0.1:5321/vazia.html');
const u = await p.evaluate(async () => { const { drawGemBoard: d, BOARD_W: W, BOARD_H: H } = await import('/src/book/bookart.ts'); const A = [0, 0.03, 0.06, 0.09, 0.045, -0.022]; const o = document.createElement('canvas'); o.width = A.length * W * 2; o.height = H * 2; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; const c = document.createElement('canvas'); c.width = W; c.height = H; const t0 = performance.now(); A.forEach((a, i) => { d(c.getContext('2d'), 21, 20, 1, a); x.drawImage(c, i * W * 2, 0, W * 2, H * 2); }); return [o.toDataURL(), performance.now() - t0]; });
writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/aceno/d.png', Buffer.from(u[0].split(',')[1], 'base64')); console.log(u[1]); await b.close();
