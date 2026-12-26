import { b, abre } from './comum.mjs';
const tel = process.argv[2] === 'tel';
const { p, i, vai } = tel ? await abre(740, 340, undefined, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 }) : await abre(960, 540);
await p.addStyleTag({ content: '.clicktoplay,.hint,.toast{display:none!important}' });
const f = async (n, a) => { await vai(...a); await p.waitForTimeout(1200); await p.screenshot({ path: `${tel ? 't' : 'p'}_${n}.png`, timeout: 120000 }); console.log(n, await p.evaluate(() => window.__mdd.perf().calls)); };
await f('lance1', [3.6, -0.95, 0.3, 1.8, -8.8, 1.875]);
await f('arco2', [6.4, -2.3, 0.3, 1.8, -8.8, 2.925]);
if (!tel) await f('entrada', [0.3, -0.9, 0.3, 2.2, -8.8, 1]);
await b.close();
