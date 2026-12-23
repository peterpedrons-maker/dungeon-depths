import { abre } from './abre.mjs';
const [sala, ...fl] = process.argv.slice(2);
const { b, p, er } = await abre('cap4=1&ir=' + sala, { width: 320, height: 180 });
const log = () => p.evaluate(() => window.__mdd.audio().log.filter((x) => x === 'sino').length);
for (const f of fl) { await p.evaluate((f) => window.__mdd.setFlag(f), f); await p.waitForTimeout(14000); console.log(sala, 'depois de', f, 'sinos', await log()); }
console.log(er); await b.close();
