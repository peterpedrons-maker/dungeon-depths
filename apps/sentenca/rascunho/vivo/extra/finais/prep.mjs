// os números do preparo: node prep.mjs id [porta] : parado na parede lisa, depois fimVem, depois fim
import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const ids = process.argv.slice(2);
for (const id of ids) {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  try {
    const pg = await br.newPage({ viewport: { width: 320, height: 180 } });
    pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
    pg.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
    await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
    await pg.waitForFunction(() => window.__mdd?.fimPreparo, null, { timeout: 180000 });
    await pg.waitForFunction(() => window.__mdd.fimPreparo()?.acabou, null, { timeout: 600000 });
    const a = await pg.evaluate(() => window.__mdd.fimPreparo());
    console.log('COMUM', JSON.stringify(a));
    await pg.evaluate((i) => { window.__t0 = performance.now(); window.__mdd.fimVem(i); }, id);
    const quando = await pg.evaluate((i) => new Promise((r) => { const n0 = window.__mdd.fimPreparo().quadros; window.__mdd.fim; const f = () => { const p = window.__mdd.fimPreparo(); if (p.prontos >= 1) r({ quadrosAtePlano1: p.quadros - n0, ms: p.ms }); else requestAnimationFrame(f); }; f(); }), id);
    console.log('PRONTO1', JSON.stringify(quando));
    await pg.waitForFunction(() => window.__mdd.fimPreparo()?.acabou, null, { timeout: 900000 });
    const b = await pg.evaluate(() => window.__mdd.fimPreparo());
    console.log(id, JSON.stringify(b));
  } catch (e) { console.log('FALHOU', id, e.message.slice(0, 300)); }
  await br.close();
}
