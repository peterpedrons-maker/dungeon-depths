// sonda: abre uma URL, anda alguns quadros e tira uma foto (node probe.mjs '<url>' nome [i x z yaw pitch])
import { open, probe, unpause } from './lib5.mjs';
const [url, name, ...rest] = process.argv.slice(2);
const flags = { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true };
const { browser, page, ev, step } = await open({ url, progress: url.includes('cap3') ? null : { flags, burned: {} } });
await ev(() => window.__vtStart());
await step(30);
await unpause(page);
if (rest.length) await ev((a) => window.__mdd.placeIn(...a.map(Number)), rest);
await ev(() => { window.__semMira = true; });
await step(24);
await probe(page, name);
console.log(JSON.stringify(await ev(() => ({ st: window.__mdd.state(), r: window.__mdd.rooms()[window.__mdd.state().room] }))));
await browser.close();
