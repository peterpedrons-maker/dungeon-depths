// uso: node fsempre.mjs <pre> [vistas]   (envs: VW VH IRP TOQUE)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, quais = 'frente,frenteSem,vem,volta,leste,perto'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 720) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${process.env.IRP ?? 'vistacansada'}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(5000);
await p.evaluate(() => window.__mdd.noHud?.(true));
if (!process.env.HUD) await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
// [x, z, olha x, y, z, pés]
const V = {
  frente: [-1.4, -20.15, -2.95, 3.22, -20.15, 2], leste: [-2.6, -20.15, -1.05, 3.22, -20.15, 2], perto: [-1.9, -20.3, -2.95, 3.1, -20.3, 2],
  vem: [-2, -23.6, -2.1, 3.2, -19, 2], volta: [-2, -17.2, -2.1, 3.2, -21.5, 2], meio: [-1.75, -21.9, -2.95, 3.1, -19.9, 2],
};
for (const q of quais.split(',')) {
  const sem = q.endsWith('Sem'); const c = V[sem ? q.slice(0, -3) : q];
  await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, ...c]);
  await p.evaluate(([i, sem]) => { const T = window.__mdd.three(); const g = T.rooms[i].group; const B = new T.camera.position.constructor(); window.__esc?.forEach((o) => (o.visible = true)); window.__esc = []; if (!sem) return; g.traverse((o) => { if (!o.isMesh || !o.visible) return; o.getWorldPosition(B); g.worldToLocal(B); if (B.z < -18.9 && B.z > -21.4 && B.y > 3.6 && B.y < 4.2 && (o.renderOrder === 1)) { o.visible = false; window.__esc.push(o); } }); console.log(window.__esc.length); }, [i, sem]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `sempre/${pre}_${q}.png`, timeout: 180000 });
  console.log(q, JSON.stringify(await p.evaluate(() => { const T = window.__mdd.three(); return { cam: T.camera.position.toArray().map((v) => +v.toFixed(2)), esc: window.__esc.length, cor: window.__mdd.state().room }; })));
}
await b.close();
