import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const D = process.argv[2], velho = process.argv[3] === 'velho', K = process.argv[4];
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 }, hasTouch: true, isMobile: true });
p.on('pageerror', (e) => console.log('ERRO', e.message));
if (velho) await p.route(/c6pescoco\.ts/, async (r) => { const x = await r.fetch(); const t = await x.text(); const N = [[0,0,-8,-6.8,-14.2,-15.8,8,-14.2],[1,3,6.8,8,-14.6,-16,8,-14.6],[2,3,6.8,8,-13.8,-12.4,8,-13.8]]; const u = t.replace(/"lances":\s*\[[\d\s.,\-[\]]*?\]\s*\]/, '"lances": ' + JSON.stringify(N)); console.log('trocou', u !== t); await r.fulfill({ response: x, body: u }); });
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 60000 });
await p.waitForTimeout(9000);
const Y = (k) => 3.65 + 3.67 * k;
const V = velho ? { v_l13: [5.9, -15.8, 2, 8.4, 1.3, -12.2], v_topo: [6.2, -16, 2, 7.4, 1, -12.4], v_l1: [5.95, -12.4, 1, 8.6, 1.6, -15.2] } : { n_l13: [5.9, -12.4, 2, 8.6, 1.3, -15.2], n_topo: [6.2, -16, 2, 7.4, 1, -12.4], n_l1: [5.95, -12.4, 1, 8.6, 1.6, -15.2] };
for (const [n, [x, z, k, a, h, c]] of Object.entries(V)) {
  await p.evaluate(([x, z, f, a, h, c]) => { const M = window.__mdd; M.placeIn(M.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(h - 1.6, Math.hypot(a - x, c - z)), f); }, [x, z, Y(k), a, h, c]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${D}/${n}.png`, clip: { x: 0, y: 0, width: 850, height: 540 } });
}
await b.close();
