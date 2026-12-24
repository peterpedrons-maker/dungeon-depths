import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=amaisnova&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => window.__c6dela && window.__mdd.boot().mode === 'play', null, { timeout: 180000 });
await p.waitForTimeout(6000);
await p.addStyleTag({ content: '*{visibility:hidden!important} canvas{visibility:visible!important}' });
const de = async (d, y, dz, nome) => {
  await p.evaluate(([d, y, dz]) => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Mais Nova')); window.__mdd.placeIn(i, 1.4 - d, -6 + dz, -Math.PI / 2, Math.atan2(y - 1.6, d), 0); }, [d, y, dz]);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${process.argv[2]}/${nome}.png`, timeout: 120000 });
};
await de(5.6, 1.1, 0, 'longe');
await de(4.2, 1.2, 0, 'meio');
await de(2.0, 1.2, 0, 'perto');
await b.close();
