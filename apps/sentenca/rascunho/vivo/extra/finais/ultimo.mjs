// o fim do último plano: salta para o segundo N dele e deixa correr até aos créditos
import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const pg = await br.newPage({ viewport: { width: 320, height: 180 } });
  pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
  pg.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd?.fimPreparo?.()?.acabou, null, { timeout: 600000 });
  const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1);
  await pg.evaluate(() => { window.__mdd.fimVem('lancar'); });
  await pg.waitForFunction(() => window.__mdd.fimPreparo().acabou, null, { timeout: 600000 });
  console.log(T(), 'preparado', JSON.stringify(await pg.evaluate(() => { const p = window.__mdd.fimPreparo(); return [p.ms, p.quadros, p.maior]; })));
  await pg.evaluate(() => { window.__mdd.fimJa('lancar'); });
  await pg.waitForFunction(() => window.__mdd.fim()?.i >= 0, null, { timeout: 100000 }); console.log(T(), 'plano 1');
  await pg.evaluate(() => window.__mdd.fim(undefined, 12, 8, false));
  for (let k = 0; k < 60; k++) { await pg.waitForTimeout(1000); const e = await pg.evaluate(() => { const e = window.__mdd.fim(); return e && [e.plano, e.t]; }); console.log(T(), JSON.stringify(e)); if (!e || e[0] === 'fim') break; }
  await pg.waitForTimeout(4000); await pg.screenshot({ path: 'ultimo.png', timeout: 180000 });
  await pg.waitForTimeout(8000); await pg.screenshot({ path: 'ultimo2.png', timeout: 180000 });
} catch (e) { console.log('FALHOU', e.message.slice(0, 300)); }
await br.close();
