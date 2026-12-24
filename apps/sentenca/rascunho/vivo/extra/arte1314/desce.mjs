// uso: node desce.mjs prefixo x,z,ax,ay,az (abismo) t1 t2 ...   (a resposta certa na lousa, solta com o Fogo, e fotos nesses segundos da descida)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, vista, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto('http://127.0.0.1:5321/?cap5=1&ir=parapeito&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__c5parapeito && window.__mdd?.boot().mode === 'play', null, { timeout: 90000 });
const i = await page.evaluate(() => window.__mdd.state().room);
const ate = (f, a, ms = 20000) => page.waitForFunction(f, a, { timeout: ms, polling: 30 }).then(() => true, () => false);
const vai = (x, z, ax, ay, az, pes = 0) => page.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f || undefined), [i, x, z, ax, ay, az, pes]);
const S = await page.evaluate(() => window.__c5parapeito().SALA);
const [AX, AY, AZ] = S.do_abismo;
const aperta = async (r) => { if (!(await ate((r) => window.__mdd.inv().prompt === r, r))) return console.log('sem', r), false; await page.keyboard.press('e'); return true; };
await vai(S.lousa.x, S.lousa.y > 2 ? -10.2 : -1.9, S.lousa.x, S.lousa.y, S.lousa.y > 2 ? -12 : 0, S.lousa.y > 2 ? 1 : 0);
await aperta('Tocar a lousa'); await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1);
for (let k = 0; k < S.resposta.length; k++) for (let n = 0; n < 2; n++) {
  const tem = (await page.evaluate(() => window.__c5parapeito().palavras))[k];
  if (tem === S.resposta[k]) break;
  const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
  await page.mouse.click(x, y); await ate(([k, t]) => window.__c5parapeito().palavras[k] !== t, [k, tem], 8000);
}
await page.keyboard.press('e'); await ate(() => window.__mdd.painel().k === 0);
await page.evaluate(() => window.__mdd.face(3));
await vai(S.pulpito.fresta[0] + AX, 1.35 + AZ, S.pulpito.fresta[0] + AX, S.pulpito.fresta[1] + AY, S.galeria.z0 + AZ, S.pulpito.y + AY);
await aperta('Soltar o dado'); await ate(() => window.__c5parapeito().descendo);
const [x, z, ax, ay, az] = vista.split(',').map(Number);
await vai(x + AX, z + AZ, ax + AX, ay + AY, az + AZ);
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true));
for (const t of ts) {
  await ate((t) => (window.__c5parapeito().t ?? 99) >= t, +t, 60000);
  await page.screenshot({ path: `${pre}_${t}.png` });
  console.log(t, JSON.stringify(await page.evaluate(() => { const c = window.__c5parapeito(); return [c.t, c.dado, c.acesos, window.__mdd.perf().calls, window.__mdd.perf().tris]; })));
}
await b.close();
