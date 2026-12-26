// uso: node cena14.mjs <pre>  (VW VH TOQUE): a cena da s14 em quatro quadros, e o pó; s13 aberta
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const pre = process.argv[2]; const so = process.argv[3];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 540) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 500)));
const abre = async (sala) => {
  await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => window.__mdd.noHud(true));
  await p.addStyleTag({ content: '#root *{visibility:hidden!important} #root canvas{visibility:visible!important}' });
};
const vai = (x, z, a, y, c) => p.evaluate(([x, z, a, y, c]) => { const m = window.__mdd; m.placeIn(m.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0); }, [x, z, a, y, c]);
const foto = async (n) => { await p.screenshot({ path: `${pre}_${n}.png`, timeout: 120000 }); console.log(n, JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok([r.info.render.calls - a, r.info.render.triangles - t]); }; })))); };
const ate = (f, ms = 60000) => p.waitForFunction(f, null, { timeout: ms, polling: 100 });
if (so !== '14') {
  await abre('nemninguem');
  await vai(-4.6, -6, -5.84, 0.13, -6); await p.waitForTimeout(900);
  await p.evaluate(() => window.__mdd.noHud(false)); await ate(() => window.__mdd.inv().prompt).catch(() => {}); await p.keyboard.press('e'); await p.waitForTimeout(300);
  await ate(() => window.__c6nem().fase === 'le'); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__mdd.diary(false); window.__mdd.noHud(true); });
  await vai(-2.2, -5.3, -5.9, 1.1, -6.05);
  await ate(() => window.__c6nem().porta > 0.4).catch(() => {}); await foto('desce');
  await ate(() => window.__c6nem().fase === 'aberta'); await p.waitForTimeout(1500);
  await foto('aberta');
  await vai(1.5, -4.4, -6, 1.2, -6); await p.waitForTimeout(900); await foto('aberta2');
}
if (so !== '13') {
  await abre('passocurto');
  await vai(5.15, -11.3, 3.5, 1.35, -13);
  await ate(() => window.__c6passo().f === 'fala', 90000);
  await p.waitForTimeout(2200); await foto('escreve');
  for (let k = 0; k < 40 && (await p.evaluate(() => window.__c6passo().f)) === 'fala'; k++) { await p.keyboard.press('e'); await p.waitForTimeout(400); }
  await ate(() => window.__c6passo().f === 'lado', 90000);
  await vai(4.4, -10.8, 1.7, 1.2, -15.2); await p.waitForTimeout(1200); await foto('encosta');
  await vai(5.6, -10.9, 3.5, 1.45, -13); await p.waitForTimeout(900); await foto('livre');
  await p.evaluate(() => { const m = window.__mdd; m.placeIn(m.state().room, -6, -2, 0.0, 0, 0); });
  await p.evaluate(() => window.__mdd.goto(window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Nem Ninguém')))); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__mdd.goto(window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Passo Curto')))); await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => window.__c6passo().f));
  await vai(4.6, -11.6, 3.5, 0, -13); await p.waitForTimeout(1200); await foto('po');
}
await b.close();
