// fotos de todas as salas de uma metade, da entrada (2 vistas), para escolher os planos do trailer
import { execSync } from 'child_process'; import { createRequire } from 'module';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [ir, tag, parte, de] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.addInitScript(() => localStorage.setItem('mdd-instalar','nunca'));
await p.goto(`http://127.0.0.1:5321/?ir=${ir}&titulo=0&intro=0&splash=0&aviso=0&lang=pt`);
await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 110000 });
await p.addStyleTag({ content: '#root>*:not(:has(canvas)){visibility:hidden}' });
await p.evaluate(() => { window.__semMira = true; window.__mdd.noHud(true); });
const R = await p.evaluate(() => window.__mdd.rooms().map((r, i) => ({ n: r.n, i, viva: !window.__mdd.three().rooms[i].fantasma })));
const M = await p.evaluate(() => window.__mdd.metade());
console.log(JSON.stringify(M).slice(0, 200));
const vivas = R.filter((r) => r.i >= 99 && r.i <= 111);
let k = 0;
for (const r of vivas) {
  if (k++ % +parte !== +de) continue;
  try {
    const ok = await p.evaluate((i) => { window.__mdd.goto(i); return window.__mdd.state().room === i; }, r.i);
    if (!ok) continue;
    await p.waitForTimeout(900);
    const nome = r.n.replace(/^Sala \d+ · /, '');
    const f = `scout/${tag}_${String(r.i).padStart(3, '0')}_${nome.normalize('NFD').replace(/[^A-Za-z]/g, '')}`;
    await p.screenshot({ path: f + '_a.jpg', type: 'jpeg', quality: 85 });
  } catch (e) { console.log('erro', r.n, e.message.slice(0, 80)); }
}
console.log(tag, 'fim', k); await b.close();
