import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const ids = process.argv.slice(2);
for (const id of ids) {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  try {
    const pg = await br.newPage({ viewport: { width: 640, height: 360 } });
    pg.on('console', (m) => /MEDE/.test(m.text()) && console.log(m.text()));
    pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
    await pg.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
    await pg.waitForFunction(() => window.__mdd?.fim && window.__mdd.state?.(), null, { timeout: 180000 });
    await pg.waitForTimeout(8000);
    const cdp = await pg.context().newCDPSession(pg);
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.start');
    const t0 = Date.now();
    const m0 = await cdp.send('Performance.enable').then(() => cdp.send('Performance.getMetrics'));
    await Promise.all([pg.waitForEvent('console', { predicate: (m) => /MEDE/.test(m.text()), timeout: 600000 }), pg.evaluate((f) => void window.__mdd.fim(f), id)]);
    const { profile } = await cdp.send('Profiler.stop');
    const g = (m, k) => m.metrics.find((x) => x.name === k)?.value ?? 0;
    const m1 = await cdp.send('Performance.getMetrics');
    // o tempo próprio por função
    const self = new Map(); const dt = profile.timeDeltas; const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
    profile.samples.forEach((s, i) => { const n = nodes.get(s); const k = n.callFrame.functionName + ' ' + n.callFrame.url.split('/').pop().split('?')[0]; self.set(k, (self.get(k) ?? 0) + dt[i] / 1000); });
    console.log(id, 'relogio', Date.now() - t0, 'script', Math.round(1000 * (g(m1, 'ScriptDuration') - g(m0, 'ScriptDuration'))), 'heapMB', Math.round(g(m0, 'JSHeapUsedSize') / 1e6), Math.round(g(m1, 'JSHeapUsedSize') / 1e6));
    console.log([...self].sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => Math.round(v) + ' ' + k).join('\n'));
  } catch (e) { console.log('FALHOU', id, e.message.slice(0, 200)); }
  await br.close();
}
