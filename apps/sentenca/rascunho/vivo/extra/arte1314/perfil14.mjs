import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=cinzafria&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot().mode === 'play', null, { timeout: 200000 });
await p.evaluate(() => {  window.__mdd.setFlag('nota5'); });
await p.waitForTimeout(6000);
console.log(await p.evaluate(() => {
  const m = window.__mdd; const i = m.state().room; const nomes = m.rooms(); const s0 = window.__c5cinza ? 0 : 0;
  let g = window.__mdd.cena?.() ?? null; while (g.parent) g = g.parent;
  const conta = {}; let liga = false;
  const nomeSala = (o) => { let q = o, ant = o; while (q.parent && q.parent !== g) { ant = q; q = q.parent; } return g.children.indexOf(q); };
  g.traverse((o) => { if (!o.material) return; const v = o.onBeforeRender; o.onBeforeRender = function (...a) { if (liga) { const cam = a[2]; const mt = a[4]; const k = [nomeSala(o), o.name || (o.parent?.name ?? ''), o.type, o.geometry?.type, mt.type, cam.type + (cam.parent ? '' : '*'), o.geometry?.index?.count ?? o.geometry?.attributes?.position?.count].join(' | '); conta[k] = (conta[k] ?? 0) + 1; } return v?.apply(this, a); }; });
  return new Promise((k) => setTimeout(() => { liga = true; requestAnimationFrame(() => requestAnimationFrame(() => { liga = false; const e = Object.entries(conta).sort((a, b) => b[1] - a[1]); const sal = {}; for (const [k, v] of Object.entries(conta)) { const q = k.split(' | ')[0]; sal[q] = (sal[q] ?? 0) + v; } k(JSON.stringify(sal) + ' ' + m.drawn?.() + ' sala ' + i + ' ' + JSON.stringify(nomes).slice(0, 900) + '\n' + e.length + ' ' + e.reduce((s, x) => s + x[1], 0) + '\n' + e.slice(0, 25).map(([k, v]) => v + '  ' + k).join('\n')); })); }, 2500));
}));
await b.close();
