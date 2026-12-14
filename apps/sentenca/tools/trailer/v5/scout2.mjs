// reconhecimento de várias salas numa sessão só: node scout2.mjs <i> [x,z,yaw,pitch ...] -- <i> ...
import { open, probe, unpause, noQuiz } from './lib5.mjs';
const groups = process.argv.slice(2).join(' ').split(' -- ').map((g) => g.trim().split(/\s+/));
const { browser, page, ev, step } = await open({ url: `?cap3=1&ir=vertigem&titulo=0&splash=0&lang=en` });
await ev(() => window.__vtStart());
await step(30);
await unpause(page);
await ev(() => { window.__semMira = true; window.__semGiz = true; });
await noQuiz(ev);
for (const [is, ...views] of groups) {
  const i = +is;
  await ev((i) => window.__mdd.goto(i), i);
  await step(30);
  // (o Escrivão de qualquer sala fora do quadro: o rig dele, a malha com esqueleto, some)
  const hid = await ev((i) => { const R = window.__mdd.three().rooms[i]; let n = 0; R.group.traverse((o) => { if (o.isSkinnedMesh) { let q = o; while (q.parent && q.parent !== R.group) q = q.parent; q.visible = false; n++; } }); return n; }, i);
  console.log('escondidos', hid);
  await unpause(page);
  const info = await ev((i) => { const m = window.__mdd; const r = m.rooms()[i]; return { i, n: r.n, sx: r.sx, sz: r.sz, sy: r.sy, door: r.door, sockets: m.sockets(i), it: m.interactables(), fp: m.footprints()[i] }; }, i);
  console.log(JSON.stringify(info));
  let k = 0;
  for (const v of views) {
    const [x, z, y, p] = v.split(',').map(Number);
    await ev(([i, x, z, y, p]) => window.__mdd.placeIn(i, x, z, y, p), [i, x, z, y, p]);
    await step(8);
    await probe(page, `s${i}_${k++}`);
  }
}
await browser.close();
