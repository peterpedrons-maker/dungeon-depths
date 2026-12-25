import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3500);
await p.evaluate(() => window.__mdd.noHud?.(true));
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
const vai = (x, z, a, y, c, f) => p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, c, f]);
const L = (l, ja) => p.evaluate(([l, ja]) => window.__c6pescocoPoe(l, ja), [l, ja]);
const { writeFileSync } = await import('node:fs');
const queda = async (nome, antes, depois, v, quais) => {
  await L(antes, true); await vai(...v); await p.waitForTimeout(1500);
  const fs = await p.evaluate(([d, nq]) => new Promise((ok) => {
    const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    const out = []; let n = 0; const t0 = performance.now();
    window.__c6pescocoPoe(d, false);
    const f = () => { out.push([Math.round(performance.now() - t0), c.toDataURL('image/png')]); if (++n < nq) requestAnimationFrame(f); else ok(out); };
    requestAnimationFrame(f);
  }), [depois, quais]);
  console.log(nome, fs.map((x) => x[0]).join(' '));
  fs.forEach((x, k) => writeFileSync(`s11/${nome}_${k}.png`, Buffer.from(x[1].split(',')[1], 'base64')));
};
await queda('qf', [0, 1, 0, 0, 0, 0], [0, 1, 3, 0, 0, 0], [-2, -4, -2.6, 9.5, -14, 0], 16);
await queda('qp', [0, 1, 0, 0, 0, 0], [0, 1, 3, 0, 0, 0], [-0.9, -12.7, -4, 10.2, -15, 7.32], 16);
await b.close();
