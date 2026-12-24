// uso: node tira.mjs sala prefixo passos...   passo: nome:x,z,ax,ay,az[,pes] | js:expr | t:ms | F:nome | R:id:x,z,ax,ay,az[,pes] (arremessa o NAO) | C:face (recolhe)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, pre, ...r] = process.argv.slice(2);
const cel = r[0] === 'cel' ? r.shift() : '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const ct = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +(process.env.W || 960), height: +(process.env.H || 540) } });
if (process.env.QUAL) await ct.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: 'desligadas' })), process.env.QUAL);
const p = await ct.newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
p.on('console', (m) => (m.type() === 'error' || /Shader|VALIDATE/.test(m.text())) && !/404|ERR_/.test(m.text()) && console.log('console', m.text().slice(0, 1200)));
const T0 = Date.now();
await p.goto(`http://127.0.0.1:5321/?${process.env.BUSCA ?? 'cap6=1'}&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.evaluate(() => { window.__mdd.setFlag('cap6abre'); window.__c5abismo?.acende?.(true); });
await p.evaluate(() => new Promise((k) => { const t0 = performance.now(); let a = t0, n = 0; const f = () => { const t = performance.now(); n = t - a < 450 ? n + 1 : 0; a = t; n >= 6 || t - t0 > 15000 ? k() : requestAnimationFrame(f); }; requestAnimationFrame(f); }));
if (!process.env.HUD) { await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await p.evaluate(() => window.__mdd.state().room);
console.log('pronto', ((Date.now() - T0) / 1000).toFixed(1) + 's', 'sala', i);
const tira = async (n) => { await p.screenshot({ path: `${pre}_${n}.png`, timeout: 140000 }); const f = await p.evaluate(() => window.__mdd.perf()); console.log(n, f.calls, (f.tris / 1000).toFixed(1) + 'k'); };
const poe = (c) => { const v = c.split(","); const s = v.length > 6 ? +v.pop() : i; const [x, z, ax, ay, az, pes = 0] = v.map(Number); return p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [s, x, z, ax, ay, az, pes]); };
const mao = () => p.waitForFunction(() => window.__mdd.quiz().why.dieState === 'hand', null, { timeout: 15000, polling: 30 }).catch(() => console.log('dado nao voltou'));
for (const v of r) {
  if (v.startsWith('js:')) { console.log(JSON.stringify(await p.evaluate(v.slice(3)))); continue; }
  if (v.startsWith('t:')) { await p.waitForTimeout(+v.slice(2)); continue; }
  if (v.startsWith('D:')) { const [, n, c] = v.split(':'); if (c) { await poe(c); await p.waitForTimeout(700); }
    console.log(n, JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.renderBufferDirect; const m = {}; const nomes = new Map(T.rooms.map((q) => [q.group, q.name])); let q = 0;
      r.renderBufferDirect = function (cam, sc, geo, mat, obj, g) { let a = obj, nome = ''; while (a) { if (nomes.has(a)) { nome = nomes.get(a); break; } if (a.parent === T.scene) { nome = a.userData.connector ? 'corredor' : 'cena'; break; } a = a.parent; } nome ||= cam.type; const k = nome + '|' + (mat.type || '').replace('Mesh', '').replace('Material', '') + (cam.type === 'PerspectiveCamera' && cam.fov === 90 ? '|sombra' : ''); m[k] = (m[k] || 0) + 1; return o.apply(this, arguments); };
      requestAnimationFrame(() => requestAnimationFrame(() => { r.renderBufferDirect = o; ok(Object.fromEntries(Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 14))); })); })))); continue; }
  if (v.startsWith('E:')) { const [, n, k, dx, dz] = v.split(':'); const q = await p.waitForFunction((k) => { const T = window.__mdd.three(); const g = T.rooms[window.__mdd.state().room].group; const e = []; g.traverse((o) => o.name === 'ecoRalo' && e.push(o)); const o = e[+k]; return o && o.visible && o.position.x > -5.5 && o.position.x < 5.5 ? [o.position.x, o.position.z, o.rotation.y] : null; }, k, { timeout: 60000 }).then((h) => h.jsonValue()).catch(() => null); if (!q) { console.log(n, 'sem eco'); continue; } await poe([q[0] + +dx, q[1] + +dz, q[0], 1.15, q[1]].join(',')); await p.waitForTimeout(300); console.log(q.map((x) => x.toFixed(1)).join()); await tira(n); continue; }
  if (v.startsWith('F:')) { await tira(v.slice(2)); continue; }
  if (v.startsWith('R:')) { const [, id, c] = v.split(':'); await mao(); await p.keyboard.press('6'); await p.waitForTimeout(350); await poe(c); await p.waitForTimeout(300); await p.evaluate(() => window.__mdd.act()); await p.waitForFunction((id) => window.__mdd.nao().dado?.id === id, id, { timeout: 9000, polling: 30 }).catch(() => console.log('nao cravou', id)); continue; }
  if (v.startsWith('C:')) { await p.keyboard.press(v.slice(2)); await p.waitForTimeout(350); await p.evaluate(() => window.__mdd.act()); await mao(); continue; }
  const [n, c] = v.split(':');
  await poe(c); await p.waitForTimeout(+(process.env.ESP || 900)); await tira(n);
}
await b.close();
