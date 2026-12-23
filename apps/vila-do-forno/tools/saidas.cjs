// As outras saídas da luta: fugir, perder e vencer quebrando. Uso: node tools/saidas.cjs [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), er = [], p = await b.newPage({ viewport: { width: 1040, height: 1080 } });
  p.on('pageerror', (e) => er.push(e.message)); p.on('console', (m) => m.type() === 'error' && er.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && er.push(r.status() + ' ' + r.url()));
  await p.goto(process.argv[2] ?? 'http://127.0.0.1:5198/'); await p.waitForFunction('window.vila?.estado', null, { timeout: 20000 });
  const joga = async (id, escolhe) => {
    await p.evaluate((i) => { vila.comeca(vila.extras().find((e) => e.mau === i)); vila.luta.vel = 14; }, id);
    const fim = Date.now() + 25000; let ult = '';
    while (Date.now() < fim && (await p.evaluate(() => vila.luta.aberta))) {
      ult = (await p.locator('.msg').textContent().catch(() => ult)) || ult;
      const bs = p.locator('.menu button:not(:disabled)'); if (!(await bs.count())) { await p.waitForTimeout(15); continue; }
      const t = await bs.locator('strong').allTextContents(); await bs.nth(Math.max(0, escolhe(t))).click({ timeout: 1000 }).catch(() => {});
    }
    await p.waitForTimeout(150);
    console.log(id, await p.evaluate(() => JSON.stringify({ aberta: vila.luta.aberta, feitos: vila.estado.feitos, inimigos: vila.extras().filter((e) => e.mau).length, time: vila.estado.time.map((f) => [f.id, f.nivel, f.rachas, f.vida]) })), '|', ult);
  };
  await joga('emaranho', (t) => t.indexOf('Fugir'));
  await joga('chaleirao', (t) => (t.includes('Fugir') ? 0 : 0));
  await p.screenshot({ path: '/tmp/s_perdeu.png' });
  await p.evaluate(() => { for (const f of vila.estado.time) f.rachas = 0; });
  await joga('emaranho', (t) => (t.includes('Fugir') ? 1 : 0));
  await p.screenshot({ path: '/tmp/s_quebrou.png' });
  console.log('erros', er); await b.close();
})();
