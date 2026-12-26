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
  await pg.waitForTimeout(4000);
  console.log('jogo', Date.now() - t0);
  const out = [];
  let atual = '';
  for (const p of ps) {
    const [fim, r] = p.split('/');
    const [n, s] = r.split(':');
    if (fim !== atual) {
      const t1 = Date.now();
      atual = fim;
      await pg.evaluate((f) => void window.__mdd.fim(f), fim);
      await pg.waitForFunction((f) => { const s = window.__mdd.fim(); return s && s.id === f && s.i >= 0; }, fim, { timeout: 600000 });
      console.log('final', fim, Date.now() - t1);
    }
    const i = await pg.evaluate(([n, s]) => { const m = window.__mdd; const e = m.fim(); const i = /^\d+$/.test(n) ? +n : e.planos.findIndex((x) => x[0] === n); m.fim(undefined, i, +s, true); return i; }, [n, s ?? '0.1']);
    await pg.waitForFunction((i) => window.__mdd.fim()?.i === i, i, { timeout: 600000 });
    await pg.waitForTimeout(+(op.espera ?? 700));
    const f = `${D}${saida}_${out.length}.png`;
    await pg.screenshot({ path: f, timeout: 180000 });
    const e = await pg.evaluate(() => window.__mdd.fim());
    fs.writeFileSync(`${D}${saida}.json`, JSON.stringify([...out, [f, '']]));
    out.push([f, `${fim} ${n} ${s} -> ${e?.plano} ${e?.t}`]);
    console.log(i, out.at(-1)[1]);
  }
  fs.writeFileSync(`${D}${saida}.json`, JSON.stringify(out));
} catch (e) { console.log('FALHOU', e.message.slice(0, 500)); }
fs.writeFileSync(`${D}${saida}.fim`, '');
await br.close();
console.log(logs.slice(0, 12).join('\n'));
