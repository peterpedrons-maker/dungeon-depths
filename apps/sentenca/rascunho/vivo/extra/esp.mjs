import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const S = '/tmp/claude-0/s/744101831698/scratchpad/fotos';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const fix of [false, true]) {
  const page = await b.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', (e) => console.log('ERRO', e.message));
  let m = 0;
  if (fix) await page.route(/\/rooms\/c5quasesemsom\.ts/, async (r) => {
    const q = await r.fetch(); let t = await q.text();
    t = t.replace(/import \{ trocaPalavras \}/, (x) => (m++, 'import { trocaPalavras, makeInscription }'));
    t = t.replace(/for \(const o of \[\.\.\.kit\.group\.children\]\) espelha\(o, esp\);/, (x) => (m++, `{ const tit = makeInscription(kit.group, { words: ['espelho'], x: X0 + 0.025, y: PAT.y + 3.25, z: SALA.mundo.entrada.z, nx: 1, nz: 0, size: 0.5, age: 0.2, seed: 990, chalk: true }, []); tit.chalk = tit.autos = true; kit.inscriptions.push(tit); } ${x}`));
    await r.fulfill({ response: q, body: t });
  });
  await page.goto('http://127.0.0.1:5321/?cap5=1&ir=quasesemsom&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 110000 });
  await page.waitForTimeout(12000);
  const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Quase Sem Som')));
  console.log(fix, m, i, JSON.stringify(await page.evaluate((i) => window.__mdd.inscriptions()[i].filter((x) => x.w === 'espelho'), i)));
  await page.mouse.click(320, 180);
  await page.evaluate(() => window.__mdd.noHud?.(true));
  for (const [k, x, p] of [['cima', -2.6, 0.45], ['baixo', -1.5, -0.75]]) {
    await page.evaluate(([i, x, p]) => window.__mdd.placeIn(i, x, -14, Math.PI / 2, p, 0), [i, x, p]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${S}/esp_${fix ? 'com' : 'sem'}_${k}.png` });
  }
  await page.close();
}
await b.close();
