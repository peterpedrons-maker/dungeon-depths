import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__c5abismo && window.__mdd?.boot().mode === 'play', null, { timeout: 90000 });
await p.evaluate(() => { window.__c5abismo.acende(true); window.__cenaK = 0; window.__mdd.setFlag('nota5'); });
await p.waitForTimeout(6000);
console.log(await p.evaluate(() => {
  const m = window.__mdd; const i = m.state().room; m.placeIn(i, 8, -1.55, Math.atan2(-(11.9 - 8), 4.75), 0, 11);
  let g = window.__c5abismo.ab.partes.rocha; while (g.parent) g = g.parent;
  const conta = {}; let liga = false;
  const nomeSala = (o) => { let q = o, ant = o; while (q.parent && q.parent !== g) { ant = q; q = q.parent; } return g.children.indexOf(q); };
  g.traverse((o) => { if (!o.material) return; const v = o.onBeforeRender; o.onBeforeRender = function (...a) { if (liga) { const cam = a[2]; const mt = a[4]; const k = [nomeSala(o), o.name || (o.parent?.name ?? ''), o.type, o.geometry?.type, mt.type, cam.type + (cam.parent ? '' : '*'), o.geometry?.index?.count ?? o.geometry?.attributes?.position?.count].join(' | '); conta[k] = (conta[k] ?? 0) + 1; } return v?.apply(this, a); }; });
  return new Promise((k) => setTimeout(() => { liga = true; requestAnimationFrame(() => requestAnimationFrame(() => { liga = false; const e = Object.entries(conta).sort((a, b) => b[1] - a[1]); k(e.length + ' ' + e.reduce((s, x) => s + x[1], 0) + '\n' + e.slice(0, 70).map(([k, v]) => v + '  ' + k).join('\n')); })); }, 2500));
}));
await b.close();
