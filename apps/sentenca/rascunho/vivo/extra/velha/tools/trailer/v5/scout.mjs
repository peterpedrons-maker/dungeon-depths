// reconhecimento: abre uma sala (pela chave do ?ir=) e imprime o que interessa; fotos de pontos dados (x z yaw pitch, locais)
// node scout.mjs <chave> [x,z,yaw,pitch ...]
import { open, probe, unpause } from './lib5.mjs';
const [key, ...views] = process.argv.slice(2);
const { browser, page, ev, step } = await open({ url: `?cap3=1&ir=${key}&titulo=0&splash=0&lang=en` });
await ev(() => window.__vtStart());
await step(30);
await unpause(page);
await ev(() => { window.__semMira = true; window.__semGiz = true; });
const info = await ev(() => { const m = window.__mdd; const st = m.state(); const r = m.rooms()[st.room]; return { i: st.room, r, sockets: m.sockets(st.room), it: m.interactables(), where: m.where(st.room) }; });
console.log(JSON.stringify(info));
let k = 0;
for (const v of views) {
  const [x, z, y, p] = v.split(',').map(Number);
  await ev(([i, x, z, y, p]) => window.__mdd.placeIn(i, x, z, y, p), [info.i, x, z, y, p]);
  await step(6);
  await probe(page, `${key}_${k++}`);
}
await browser.close();
