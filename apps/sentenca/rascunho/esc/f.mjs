import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const D = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 }, hasTouch: true, isMobile: true });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 60000 });
await p.waitForTimeout(3000);
const Y = (k) => 3.65 + 3.67 * k;
const V = { lance0_frente: [-6.9, -12.32, 0, -7.4, 1.5, -15.8], lance0_lado: [-5.95, -12.4, 0, -7.4, 1.7, -14.9], lance1_frente: [6.9, -12.32, 1, 7.4, 1.5, -15.8], lance1_lado: [5.95, -12.4, 1, 7.4, 1.7, -14.9], lance2_frente: [6.9, -12.32, 2, 7.4, 1.5, -15.8], lance2_lado: [5.95, -12.4, 2, 7.4, 1.7, -14.9], alto1_buraco: [-6.1, -12.6, 1, -7.4, 0, -15] };
for (const [n, [x, z, k, a, h, c]] of Object.entries(V)) {
  await p.evaluate(([x, z, f, a, h, c]) => { const M = window.__mdd; M.placeIn(M.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(h - 1.6, Math.hypot(a - x, c - z)), f); }, [x, z, Y(k), a, h, c]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${D}/${n}.png` });
}
await b.close();
