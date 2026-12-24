import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage();
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__c5abismo && window.__mdd?.boot().mode === 'play', null, { timeout: 90000 });
console.log(await p.evaluate(() => { const f=(v)=>[v.x,v.y,v.z].map(a=>+a.toFixed(2)).join(','); const o=[];for (const s of [0,1,2,3,4,5,6,6.6,7,8,9,10.6,12,14,16.4,18,21]) {const q=window.__c5abismo.noS(s);o.push(s+' p '+f(q.p)+' lat '+f(q.lat)+' giro '+q.giro.toFixed(2));} const m=window.__mdd; return o.join('\n')+'\n'+JSON.stringify(m.state()).slice(0,300)+JSON.stringify(m.feet()); }));
await b.close();
