import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const [w, h, cel] of [[844, 390, true], [740, 360, true], [960, 540, false]]) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 1 });
  const p = await cx.newPage();
  await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); }; });
  await p.goto('http://127.0.0.1:5321/?cap6=1&ir=amaisnova&titulo=0&intro=0&splash=0&lang=es', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__c6dela && window.__mdd.boot().mode === 'play', null, { timeout: 180000 });
  await p.waitForTimeout(4000);
  // o pior caso: a mira 14,9 graus acima do pé da última linha, a 4 m
  await p.evaluate(() => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Mais Nova')); const t = window.__c6dela().SALA; const y = t.tabua.y0 - 6 * t.tabua.passo - 0.08 - t.tabua.letra / 2; const d = 4; window.__mdd.placeIn(i, 1.4 - d, -6, -Math.PI / 2, Math.atan2(y - 1.6, d) + (14.5 * Math.PI) / 180, 0); });
  const ok = await p.waitForFunction(() => document.querySelector('.dlg'), null, { timeout: 90000 }).then(() => 1, () => 0);
  await p.waitForTimeout(3000);
  console.log(w, h, ok, JSON.stringify(await p.evaluate(() => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Mais Nova')); const t = window.__c6dela().SALA; const y = t.tabua.y0 - 6 * t.tabua.passo - 0.08 - t.tabua.letra / 2; const v = window.__mdd.ndc(...window.__mdd.w(i, 1.4, y, -6)); const r = document.querySelector('.dlg')?.getBoundingClientRect(); return { caixa: r && +(r.top / innerHeight).toFixed(3), linha: +((1 - v[1]) / 2).toFixed(3) }; })));
  await p.screenshot({ path: `${process.argv[2]}/cel_${w}.png` });
  if (!cel) {
    // a foto da tábua, de perto, com o texto já fora da tela
    await p.waitForFunction(() => !document.querySelector('.dlg'), null, { timeout: 60000 }).catch(() => p.keyboard.press('Enter'));
    await p.evaluate(() => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Mais Nova')); window.__mdd.placeIn(i, -2.3, -6, -Math.PI / 2, Math.atan2(2.45 - 1.6, 3.7), 0); });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: process.argv[2] + '/../../c6/tabua.png' });
  }
  await cx.close();
}
await b.close();
