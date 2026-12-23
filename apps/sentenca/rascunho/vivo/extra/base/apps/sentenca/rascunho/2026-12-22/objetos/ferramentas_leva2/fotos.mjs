// uso: node fotos.mjs <antes|depois> [salas] [vistas,...] [cel]
import { abre } from '../../trilha/base.mjs';
import { VISTAS } from './vistas.mjs';
const [, , fase, so = 'm,d,l', quais = '', cel = ''] = process.argv;
import { chromium as _c } from './pw.mjs';
if (fase.startsWith('antes')) { const o = _c.launch.bind(_c); _c.launch = async (...a) => { const b = await o(...a); const nc = b.newContext.bind(b); b.newContext = async (...q) => { const c = await nc(...q); await c.route('**/cap2Props.ts*', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export const propsContrapeso=()=>{},propsMaquinas=()=>{},propsLacuna=()=>{};' })); return c; }; return b; }; }
const { browser, page, w, ev, poe } = await abre('vestibulo');
if (cel) await page.setViewportSize({ width: 844, height: 390 });
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await ev(() => {
  const t = window.__mdd.three(); const r = t.renderer; const orig = r.render.bind(r); window.__c = { cena: 0, tot: 0, tri: 0 };
  r.render = (s, c) => { if (s !== t.scene && c.isPerspectiveCamera) return; if (s !== t.scene) return orig(s, c);
    r.info.autoReset = true; const g = r.getContext(); let n = 0; const de = g.drawElements, da = g.drawArrays, di = g.drawElementsInstanced, dai = g.drawArraysInstanced;
    g.drawElements = function (...a) { n++; return de.apply(g, a); }; g.drawArrays = function (...a) { n++; return da.apply(g, a); }; g.drawElementsInstanced = function (...a) { n++; return di.apply(g, a); }; g.drawArraysInstanced = function (...a) { n++; return dai.apply(g, a); };
    orig(s, c); g.drawElements = de; g.drawArrays = da; g.drawElementsInstanced = di; g.drawArraysInstanced = dai;
    window.__c.cena = r.info.render.calls; window.__c.tri = r.info.render.triangles; window.__c.tot = Math.max(window.__c.tot, n); };
});
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name));
console.log(nomes.length, JSON.stringify(nomes.slice(24,40)));
const S = { m: 'O Contrapeso', d: 'A Casa das Máquinas', l: 'A Lacuna' };
for (const k of so.split(',')) {
  const i = nomes.findIndex((n) => n && n.includes(S[k]));
  await ev((i) => window.__mdd.goto(i), i); await ev(() => window.__mdd.tool('chalk')).catch(()=>{}); await w(2500);
  for (const [n, v] of Object.entries(VISTAS[k])) {
    if (quais && !quais.split(',').includes(n)) continue;
    const [x, y, z, tx, ty, tz] = v;
    const d = Math.hypot(tx - x, tz - z);
    await ev(([a, b, c]) => { document.activeElement?.blur?.(); }, [0, 0, 0]);
    await poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), d));
    await w(900); await ev(() => (window.__c.tot = 0)); await w(1200);
    const c = await ev(async () => { const c = { ...window.__c }; const t = window.__mdd.three(); const L = []; t.scene.traverse((o) => { if (o.name === 'props' && o.visible) L.push(o); }); L.forEach((o) => (o.visible = false)); await new Promise((r) => setTimeout(r, 700)); c.sem = window.__c.cena; L.forEach((o) => (o.visible = true)); await new Promise((r) => setTimeout(r, 700)); c.dep = window.__c.cena; return c; });
    await page.screenshot({ path: `bruto/${fase}_${k}${n}${cel ? '_cel' : ''}.png` });
    console.log(fase, k + n, 'cena', c.cena, 'sem props', c.sem, 'de novo', c.dep, 'comsombra', c.tot, 'tri', c.tri);
  }
}
await browser.close();
