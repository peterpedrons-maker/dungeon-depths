// node foto.mjs <prefixo> <vistas|todas|cena> [cel] ; env QUAL, HUD=1
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , pref, quais = 'todas', cel = ''] = process.argv;
const D = '/tmp/claude-0/s/744101831698/scratchpad/s6arte/bruto/';
const V = {
  // x, z, pés, olha para (a, b, c)
  chega: [-9.2, -3, 3, 8.9, 3.4, -6.6], entrada: [-7.6, -3, 3, 8.9, 2.6, -6.6], beira: [-7, -1.4, 3, 6, 0, -9], sacsul: [-7.4, -2.4, 3, 2, 1.6, -18],
  escada: [-8.9, -9, 1.6, 6, 2.4, -6], margem: [0.2, -15.2, 1, 8.9, 4.6, -6.6], folha: [0.2, -15.2, 1, 1.4, 1, -15.6], para: [1.4, -14.4, 1, 8.9, 3.6, -6.6], lingua: [3, -14, 1, 8, 2.4, -9.5],
  norte: [0, -14, 1, 0, 4, 0], volta: [6, -15.6, 1, -10, 4.5, -3], porta: [1, -13.8, 1, 2, 2.4, -18], leste: [4, -14, 1, -10, 3, -6], alto: [-1, -14.4, 1, 3, 11, -6], oeste: [2, -13.6, 1, 10, 3, -4], sul_e: [-4, -13.6, 1, -10, 2, -18], sul_o: [3, -13.6, 1, 10, 2, -18], argola: [2.6, -13.5, 1, 4.1, 4.6, -2], cuia: [-3, -14.7, 1, -3, 1, -13.5], chao: [-8.6, -12.4, 1, 1, 1, -16.5], sac: [-7.4, -4.4, 3, -10, 4.2, -2], agua: [0, -13.6, 1, 2, 0.6, -8],
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const context = await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
if (process.env.QUAL) await context.addInitScript((q) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: q === 'baixa' ? 'desligadas' : 'altas' })), process.env.QUAL);
const page = await context.newPage();
page.on('pageerror', (e) => (console.log('ERRO', e.message), process.exit(1)));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|ERROR: /.test(t)) console.log('SHADER', t.slice(0, 1500)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=aguaparada&splash=0&titulo=0&intro=0&lang=pt${process.env.EXTRA ?? ''}`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await page.waitForTimeout(3500);
console.log('abriu', Date.now() - t0);
if (!process.env.HUD) { await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await page.evaluate(() => window.__mdd.noHud?.(true)); }
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Água Parada')));
const poe = ([x, z, f, a, b, c], s = i) => page.evaluate(([i, x, z, f, a, b, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [s, x, z, f, a, b, c]);
const tira = async (n) => { await page.screenshot({ path: `${D}${pref}_${n}.png`, timeout: 90000 }); const p = await page.evaluate(() => window.__mdd.perf()); console.log(n, p.calls, p.tris); };
await page.evaluate((i) => { const r = window.__mdd.resolve; if (r) r(i); }, i - 1).catch(() => 0);
const fase = (f, ms = 60000) => page.waitForFunction((f) => window.__c5agua().f === f, f, { timeout: ms, polling: 30 });

const J=(f,a)=>page.evaluate(f,a); const st=()=>J(()=>{const s=window.__mdd.state();const p=s.pos??s.p;return JSON.stringify({s:s,feet:window.__mdd.feet(),inv:window.__mdd.inv()})});
console.log((await st()).slice(0,900));
const anda=async(n,ms)=>{await page.keyboard.down('w');await page.waitForTimeout(ms);await page.keyboard.up('w');console.log(n,(await st()).slice(0,330));};
// volta a pe: s6 -> varanda -> s5
await poe([-8.6,-3,3,-14,4.6,-3]); await page.waitForTimeout(700); console.log('s6',(await st()).slice(0,200));
await anda('a',5000);
const vira=(a,c)=>J(([a,c,r])=>{const s=window.__mdd.state();const L=window.__mdd.worldToLocal(r,s.x,s.y,s.z);window.__mdd.placeIn(r,L[0],L[2],Math.atan2(-(a-L[0]),-(c-L[2])),0,0);return JSON.stringify(L)},[a,c,i-1]);
console.log(await vira(10.2,-20)); await anda('norte',9000); console.log(await vira(-20,-4)); await anda('leste->s5',6000);console.log(await vira(-20,-4));
await J(()=>0);
// o dado por cima do peitoril, tres rumos
for (const [n,q] of [['pilar',[10.6,1.7,0,20,1.2,1.7]],['dentro',[9.8,-3,0,9.8,0.6,7]]]) {
  await poe(q,i-1); await page.waitForTimeout(600); await J(()=>window.__mdd.act()); 
  for (const t of [900,2500,3500]) { await page.waitForTimeout(t); console.log(n, await J(()=>{const s=window.__mdd.state();return JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k])=>/die|has|room|pos|face/i.test(k)))).slice(0,400)})); }
}
await browser.close();
