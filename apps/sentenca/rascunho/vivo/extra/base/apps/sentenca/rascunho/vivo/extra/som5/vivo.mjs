// as duas salas no jogo com o som ligado: o que toca, em que ordem, em cada passo
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 170000).unref();
const sala = process.argv[2], est = sala === 'escorregao' ? '__c5escorregao' : '__c5molhada';
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 28 && window.__mdd.boot().audio >= 1, null, { timeout: 60000 }).catch(() => console.log('som incompleto'));
await page.waitForTimeout(2500);
const A = () => page.evaluate(() => window.__mdd.audio());
const a0 = await A(); console.log('estado', a0.state, JSON.stringify(a0.amb.c4), 'cap', a0.amb.chapter);
const S = await page.evaluate((e) => window[e]().SALA, est); const i = await page.evaluate(() => window.__mdd.state().room);
const P = (id) => S.paradas.find((p) => p.id === id).p;
const vai = (x, z, a, c, h = 0) => page.evaluate(([i, x, z, a, c, h]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(h - 1.6, Math.hypot(a - x, c - z))), [i, x, z, a, c, h]);
let n0 = 0; const nota = async (t) => { const r = await A(); console.log(t, '|', r.log.slice(-Math.min(60, r.logN - n0)).filter((x) => !/^(drip|step_|crackle|fire|boom)/.test(x)).join(' ') || '(nada)', '| laços', JSON.stringify(r.amb.c4)); n0 = r.logN; };
const ate = (f, a) => page.waitForFunction(f, a, { timeout: 30000, polling: 30 }).then(() => true, () => (console.log('não veio'), false));
const ids = (sala === 'escorregao' ? S.solucao[1] : S.solucao[0]); const [x, z] = P(ids[0]);
await vai(sala === 'escorregao' ? x + 2.05 : -1, sala === 'escorregao' ? -8.1 : -12.4, x, z); await page.waitForTimeout(400); n0 = (await A()).logN;
await page.keyboard.press('5'); await page.keyboard.press('g');
await ate((id) => window.__mdd.entao().dado?.ids.join() === id, ids[0]); await nota('pousa');
for (let k = 1; k < ids.length; k++) {
  await page.evaluate((id) => window.__mdd.entaoEmpurra(id), ids[k]);
  if (k === 1) { await ate(() => (window.__mdd.entao().deslizando?.feito ?? 0) > 0.6); await nota('no meio do 1º empurrão'); }
  await ate((s) => window.__mdd.entao().dado?.ids.join(' ') === s, ids.slice(0, k + 1).join(' '));
}
await nota('os empurrões'); await page.waitForTimeout(700); await nota('parado');
await vai(S.alavanca[0], S.alavanca[1] - (sala === 'escorregao' ? -1.2 : 1.2), S.alavanca[0], S.alavanca[1], 0.8); await page.waitForTimeout(400); n0 = (await A()).logN;
await page.keyboard.press('e'); await ate((e) => window[e]().puxada, est); await page.waitForTimeout(500); await nota('alavanca');
await ate((e) => window[e]().historia.length >= 3, est); await page.waitForTimeout(300); await nota('a cadeia');
await page.waitForTimeout(1500); await nota('depois');
if (sala !== 'escorregao') { await vai(-5.65, -10.2, -5.65, -9, 1.2); await page.waitForTimeout(400); n0 = (await A()).logN; await page.keyboard.press('e'); await ate((e) => window[e]().porta >= 1, est); await nota('a porta'); }
else { await page.keyboard.press('r'); await vai(S.alavanca[0], -7.5, 0, 3, 1.6); await page.waitForTimeout(400); await page.keyboard.press('e'); await page.waitForTimeout(1500); await nota('recolher'); }
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
