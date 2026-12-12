import { open, probe } from './lib.mjs';
const which = process.argv[2];
const { browser, page, ev, step } = await open({ url: `?vitrine=${which}&lang=en&titulo=0&splash=0&intro=0` });
await ev(() => { window.__vtStart(); window.__mdd.noHud?.(true); });
const t0 = Date.now();
await step(30);
console.log('30 steps ms', Date.now() - t0);
const est = await ev(() => (window.__estilo ? window.__estilo() : null));
console.log(JSON.stringify(est));
console.log(JSON.stringify(await ev(() => ({ loop: window.__ecoConversaLoop, times: window.__ecoConversaTimes, cl: window.__contadorLoop, cp: window.__contadorPerto, st: window.__mdd.state() }))));
if (est) for (const [k, c] of Object.entries(est)) { await ev((c) => (window.__trailerCam = c), c); await step(2); await probe(page, `${which}_${k}`); }
else await probe(page, which);
await browser.close();
