import { abre } from './abre.mjs';
const [sala, ...fl] = process.argv.slice(2);
const { b, p, er } = await abre('cap4=1&ir=' + sala, { width: 320, height: 180 });
const log = () => p.evaluate(() => window.__mdd.audio().log.filter((x) => x === 'sino').length);
await p.evaluate(() => { window.__mdd.setFlag('portas'); const m = window.__mdd; m.three().rooms[m.state().room].skip(); }); for (let i = 0; i < 4; i++) { await p.waitForTimeout(4000); console.log('sinos', await log(), JSON.stringify(await p.evaluate(() => ({ r: window.__mdd.rooms()[window.__mdd.state().room].n })))); } await p.screenshot({ path: 's11.png' });
console.log(er); await b.close();
