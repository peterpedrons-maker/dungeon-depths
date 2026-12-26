// uso: node f910.mjs <pasta/pre> <sala> v1,v2…   vistas no ficheiro vistas11.json: { nome: [x,z, olha x,y,z, pés, antes?] }
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, sala, quais] = process.argv.slice(2);
const V = JSON.parse(readFileSync(new URL('./vistas11.json', import.meta.url), 'utf8'))[sala];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 540) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 600)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 260)));
await p.goto(`http://127.0.0.1:${process.env.PORTA || 5321}/?cap6=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3500);
await p.evaluate(() => window.__mdd.noHud?.(true));
if (!process.env.HUD) await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
for (const q of quais.split(',')) {
  const c = V[q]; if (!c) { console.log('sem vista', q); continue; }
  if (typeof c[6] === 'object' && c[6]) {
    // [{ js, risca: [id, x, z, a, b, c, pés?], eco }]
    for (const o of c[6]) {
      if (o.js) { await p.evaluate((s) => new Function('i', s)(window.__mdd.state().room), o.js); await p.waitForTimeout(o.ms ?? 700); }
      if (o.risca) {
        const [id, x, z, a, y, cc, f = 0] = o.risca;
        await p.waitForFunction(() => window.__mdd.quiz().why.dieState === 'hand', null, { timeout: 30000 }).catch(async () => console.log('mao?', JSON.stringify(await p.evaluate(() => [window.__mdd.quiz().why, window.__mdd.nao(), window.__mdd.state()]))));
        await p.keyboard.press(String(o.face ?? 6)); await p.waitForTimeout(500);
        await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, cc, f]);
        await p.waitForTimeout(400); await p.evaluate(() => window.__mdd.act());
        if (!o.face) await p.waitForFunction((id) => window.__mdd.nao().dado?.id === id, id, { timeout: 40000 }).catch(() => console.log('nao riscou', id));
        else await p.waitForTimeout(2500);
        await p.waitForTimeout(1200);
      }
      if (o.recolhe) { await p.keyboard.press(String(o.recolhe)); await p.waitForTimeout(500); await p.evaluate(() => window.__mdd.act()); await p.waitForFunction(() => window.__mdd.quiz().why.dieState === 'hand', null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(600); }
    }
  } else if (c[6]) { await p.evaluate((s) => new Function('i', s)(window.__mdd.state().room), c[6]); await p.waitForTimeout(c[7] ?? 800); }
  await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [q.startsWith('mureta') ? await p.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Biblioteca'))) : i, ...c.slice(0, 6)]);
  await p.waitForTimeout(+(process.env.ESP || 1300));
  await p.screenshot({ path: `${pre}_${q}.png`, timeout: 180000 });
  console.log(q, JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok([r.info.render.calls - a, r.info.render.triangles - t]); }; }))));
}
if (process.env.QUEM) console.log(JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { if (s !== T.scene) return o.call(this, s, c); r.render = o; const conta = () => { const a = r.info.render.calls; o.call(r, s, c); return r.info.render.calls - a; }; const out = {}; const su = r.shadowMap.autoUpdate; const luz = []; s.traverse((l) => l.isLight && l.castShadow && l.visible && l.intensity > 0 && luz.push(l.type)); out.luzes = luz.join(); out.primeira = conta(); r.shadowMap.enabled = false; out.tudo = conta(); const v = window.__mdd.three().rooms; v.forEach((q, i) => { if (!q.group.visible) return; q.group.visible = false; const n = conta(); q.group.visible = true; if (out.tudo - n) out[q.name] = out.tudo - n; }); const gs = window.__volta?.g; if (gs) { const w = gs.visible; gs.visible = false; out.volta = out.tudo - conta(); gs.visible = w; } r.shadowMap.enabled = true; ok(out); }; }))));
await b.close();
