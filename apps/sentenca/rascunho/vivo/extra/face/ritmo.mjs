import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); const [url, sala='corrente'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0,200)));
await p.goto(`${url}?ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`);
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 60000 }); await p.waitForTimeout(4000);
await p.evaluate(() => { window.__q = []; let a = performance.now(); const f = () => { const t = performance.now(); window.__q.push([t, t - a]); a = t; requestAnimationFrame(f); }; f(); });
for (const k of ['0','1','2','4','6']) { if (k !== '0') await p.keyboard.press(k); const t0 = Date.now(); await p.waitForTimeout(3500);
  console.log(k, JSON.stringify(await p.evaluate(() => { const q = window.__q.splice(0).map((x) => x[1]); return { quadros: q.length, media: Math.round(q.reduce((a, c) => a + c, 0) / q.length), pior: Math.round(Math.max(...q)) }; })), Date.now() - t0); }
await b.close();
