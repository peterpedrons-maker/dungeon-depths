// quanto custa desenhar a cena (ms por quadro, desenho por software), por vista: node ms.mjs <porta> <qual> vistas…
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [porta, sala, quais] = process.argv.slice(2);
const V = JSON.parse(readFileSync(new URL('../vistas910.json', import.meta.url), 'utf8'))[sala];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
await p.addInitScript(() => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'media', shadows: 'baixas', imageAuto: 1 })));
await p.goto(`http://127.0.0.1:${porta}/?cap6=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(6000);
for (const q of quais.split(',')) {
  await p.evaluate(([x, z, a, y, c, f]) => window.__mdd.placeIn(window.__mdd.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), V[q].slice(0, 6));
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render;
    r.render = function (sc, cam) { o.call(this, sc, cam); const rt = this.getRenderTarget(); if (sc !== T.scene || !rt) return; r.render = o;
      const u = new Uint16Array(4), le = () => r.readRenderTargetPixels(rt, 0, 0, 1, 1, u);
      const mede = (sombra) => { const ts = []; for (let k = 0; k < 14; k++) { if (sombra) { sc.traverse((l) => { if (l.isLight && l.castShadow) l.shadow.needsUpdate = true; }); r.shadowMap.needsUpdate = true; } r.setRenderTarget(rt); r.clear(); const t = performance.now(); o.call(r, sc, cam); le(); ts.push(performance.now() - t); } return ts.sort((a, b) => a - b)[4]; };
      le(); const c0 = r.info.render.calls; o.call(r, sc, cam); const c = r.info.render.calls - c0;
      const q9 = window.__c6sombra?.quantos.value; let sem = 0; if (q9) { const x = q9.x; q9.x = 0; sem = +mede(false).toFixed(1); q9.x = x; }
      if (window.__velha) { for (const m of window.__velha) m.visible = false; sem = +mede(false).toFixed(1); for (const m of window.__velha) m.visible = true; }
      ok({ semFogos: sem, px: [rt.width, rt.height], desenhos: c, ms: +mede(false).toFixed(1), comSombra: +mede(true).toFixed(1), luzesComSombra: (() => { let n = 0; sc.traverse((l) => { if (l.isLight && l.castShadow && l.intensity > 0) n++; }); return n; })() }); }; }));
  console.log(porta, q, JSON.stringify(r));
}
await b.close();
