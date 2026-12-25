import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const q of ['', 'ir=vistacansada&']) {
  const p = await b.newPage({ viewport: { width: 320, height: 180 } });
  const er = []; p.on('pageerror', (e) => er.push(e.message));
  await p.goto(`http://127.0.0.1:5321/?${q}titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await p.waitForFunction(() => window.__mdd && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
  await p.waitForTimeout(6000);
  console.log(q || '(nada)', JSON.stringify(await p.evaluate(() => { const r = window.__mdd.rooms(); return { salas: r.length, cap6: r.filter((x) => /Vista Cansada|Mal Contado|Papel em Pé/.test(x.n)).length, sala: r[window.__mdd.state().room]?.n }; })), 'erros:', er.length, er[0] ?? '');
  await p.close();
}
await b.close();
