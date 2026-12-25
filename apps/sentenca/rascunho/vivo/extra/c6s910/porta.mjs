import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const [ir, sala, x, z, a] of [['vistacansada', 'Vista Cansada', -7, -10, -20]]) {
  const p = await b.newPage({ viewport: { width: 320, height: 180 } });
  await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6vista, null, { timeout: 240000 });
  await p.waitForTimeout(8000);
  await p.evaluate(([sala, x, z, a]) => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith(sala)); window.__mdd.placeIn(i, x, z, a > x ? -Math.PI / 2 : Math.PI / 2, 0, sala === 'Mal Contado' ? 1 : 0); }, [sala, x, z, a]);
  await p.waitForTimeout(400);
  await p.keyboard.down('w'); await p.waitForTimeout(5000); await p.keyboard.up('w');
  console.log(ir, await p.evaluate(() => JSON.stringify([window.__c6vista().resolvida, window.__c6vista().porta, window.__mdd.state().x])));
  await p.close();
}
await b.close();
