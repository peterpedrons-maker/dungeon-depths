// node port.mjs <prefixo> [so]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [pre, so] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } });
page.setDefaultTimeout(200000);
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap6=1&ir=escada3&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.nao, null, { timeout: 280000 });
await page.waitForTimeout(3000);
await page.addStyleTag({ content: '.clicktoplay { display: none !important }' });
const POCO = 'Sempre Embaixo da Luz';
// (coordenadas do poço): onde, pés, para onde
const T = (g, r = 4.75) => [r * Math.cos(g * Math.PI / 180), -3.5 + r * Math.sin(g * Math.PI / 180)];
const H = (g) => 2 + (15.76 / 66) * Math.ceil((531 - g) / (375 / 66));
const V = {
  zz_perto_pe: [POCO, -4.62, -1.75, 2.24, -5.08, 3.05, -2.4],
  zz_perto_alto: ['A Varanda', -4.6, -0.62, 18, -5.08, 18.8, -0.37],
  alto_desce: ['A Varanda', -4.55, -0.75, 18, -5.0, 18.4, -3.2],
  alto_fresta: ['A Varanda', -4.4, -0.9, 18, -5.5, 19.4, -2.2],
  alto_trinco: ['A Varanda', -4.35, -1.15, 18, -5.08, 18.75, -0.37],
  alto_deg: [POCO, ...T(166), H(166), -5.3, 19.6, -1.2],
  meio_desce: [POCO, ...T(270), H(270), ...((p) => [p[0], H(300) + 0.7, p[1]])(T(310, 4.5))],
  meio_sobe: [POCO, ...T(300), H(300), ...((p) => [p[0], H(265) + 0.9, p[1]])(T(262, 4.5))],
  baixo: [POCO, 1.2, -1.2, 0, -3.2, 7.5, -7],
  pe_fora: [POCO, -4.75, -4.3, 2, -4.4, 3.0, -2.7],
  pe_trinco: [POCO, -4.45, -1.5, 2.24, -5.1, 3.0, -2.4],
  pe_palavra: [POCO, ...T(512), H(512), -4.03, 3.22, -2.53],
};
for (const [n, [s, x, z, f, tx, ty, tz]] of Object.entries(V)) {
  if (so && !so.split(',').includes(n)) continue;
  await page.evaluate(([s, P, x, z, f, tx, ty, tz]) => {
    const M = window.__mdd, ix = (n) => M.rooms().findIndex((r) => r.n.endsWith(n)), i = ix(s), p = ix(P);
    const w = M.localToWorld(p, x, f, z), l = M.worldToLocal(i, w[0], w[1], w[2]);
    M.placeIn(i, l[0], l[2], 0, 0, l[1]);
    const q = M.localToWorld(p, tx, ty, tz);
    M.look(Math.atan2(-(q[0] - w[0]), -(q[2] - w[2])), Math.atan2(q[1] - 1.6 - w[1], Math.hypot(q[0] - w[0], q[2] - w[2])));
    M.noHud(true);
  }, [s, POCO, x, z, f, tx, ty, tz]);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/rec/${pre}_${n}.png`, timeout: 180000 });
}
if (so?.includes('zz')) {
  await page.evaluate(() => { const T = window.__mdd.three(); for (const r of T.rooms) r.group.traverse?.((o) => o.userData.lingua && (o.userData.lingua())); });
}
await b.close();
