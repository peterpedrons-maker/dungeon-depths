import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); const q = process.argv[2], novo = process.argv[3];
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.addInitScript(() => { window.__n = 0; window.__m = []; const G = WebGL2RenderingContext.prototype; const o = G.linkProgram; G.linkProgram = function (s) { window.__n++; return o.call(this, s); }; let u = ''; setInterval(() => { const m = window.__mdd?.boot?.().mode; if (m !== u) { u = m; window.__m.push([m, Math.round(performance.now() / 1000), window.__n]); } }, 100); });
await p.goto(`http://127.0.0.1:5321/?${q}`); const t0 = Date.now(); let ped = 0;
while (Date.now() - t0 < 150000) { await p.waitForTimeout(1500); const m = await p.evaluate(() => window.__mdd?.boot?.().mode).catch(() => ''); if (m === 'title') { const g = p.getByText(/Novo jogo|Continuar/).first(); if (await g.isVisible().catch(() => false)) { await g.click({ timeout: 3000 }).then(() => ped++).catch(() => {}); } } if (m === 'play' || m === 'intro' || m === 'cine') break; }
const a = await p.evaluate(() => [window.__n, window.__mdd.boot().mode]); await p.waitForTimeout(12000);
console.log(q, JSON.stringify(await p.evaluate(() => window.__m)), 'ao entrar', JSON.stringify(a), '12 s depois', await p.evaluate(() => window.__n), 'cliques', ped); await b.close();
