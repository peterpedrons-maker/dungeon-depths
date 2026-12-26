// uso: node foto.mjs <saida> final/plano:seg plano:seg ... [--w=640 --h=360 --cols=4]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const D = '/tmp/claude-0/s/744101831698/scratchpad/finais/';
const a = process.argv.slice(2), op = Object.fromEntries(a.filter((x) => x.startsWith('--')).map((x) => x.slice(2).split('=')));
const [saida, ...ps] = a.filter((x) => !x.startsWith('--'));
const w = +(op.w ?? 640), h = +(op.h ?? 360);
const br = await chromium.launch({ executablePath: op.exe, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const logs = [];
try {
  const pg = await br.newPage({ viewport: { width: w, height: h }, hasTouch: !!op.touch });
  pg.setDefaultTimeout(180000);
  pg.on('pageerror', (e) => logs.push('ERRO ' + e.message.slice(0, 300)));
  pg.on('console', (m) => m.type() === 'error' && logs.push('console ' + m.text().slice(0, 300)));
  const t0 = Date.now();
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd?.fim && window.__mdd.state?.(), null, { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd.fimPreparo?.()?.acabou, null, { timeout: 900000 });
  console.log('jogo', Date.now() - t0);
  for (const f of ps) {
    const [fim, modo] = f.split(':');
    await pg.evaluate((f) => { window.__v = []; void window.__mdd.fimJa(f); }, fim);
    let ult = '', pulou = false; const t1 = Date.now();
    while (Date.now() - t1 < 420000) {
      await pg.waitForTimeout(400);
      const e = await pg.evaluate(() => window.__mdd.fim());
      if (!e || e.i < 0) continue;
      if (e.plano !== ult) console.log(fim, ((Date.now() - t1) / 1000).toFixed(1), (ult = e.plano));
      if (modo === 'pula' && !pulou && e.i === 2) { pulou = true; await pg.keyboard.down('Space'); await pg.waitForTimeout(2500); await pg.keyboard.up('Space'); }
      if (e.plano === 'fim') break;
    }
    await pg.waitForTimeout(3000);
    await pg.screenshot({ path: `${D}${saida}_${fim}.png`, timeout: 180000 });
  }
} catch (e) { console.log('FALHOU', e.message.slice(0, 500)); }
fs.writeFileSync(`${D}${saida}.fim`, '');
await br.close();
console.log(logs.slice(0, 12).join('\n'));
