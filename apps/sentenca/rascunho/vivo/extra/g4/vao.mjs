import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await (await b.newContext({viewport:{width:200,height:112}})).newPage(); p.setDefaultTimeout(150000);
await p.goto(`http://127.0.0.1:5321/?${process.argv[2] ?? ''}titulo=0&splash=0&lang=pt&intro=0`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.boot&&window.__mdd.boot().mode==='play',null,{timeout:150000}); await p.waitForTimeout(3000);
for (const [n,x,z,yaw,f] of [['A Biblioteca',5.2,-1.95,-Math.PI/2,8.8]]) {
 await p.evaluate(([n,x,z,yaw,f])=>{const M=window.__mdd;const i=M.rooms().findIndex(r=>r.n.endsWith(n));M.placeIn(i,x,z,yaw,0,f);},[n,x,z,yaw,f]);
 await p.waitForTimeout(800);
 const st=()=>p.evaluate(()=>{const M=window.__mdd,s=M.state();const i=M.rooms().findIndex(r=>r.n.endsWith('A Biblioteca'));return {sala:M.rooms()[s.room].n,lib:M.worldToLocal(i,s.x,0,s.z).map(v=>+v.toFixed(2)),pes:M.feet(),barra:M.rectsNear(s.x,s.z,.35).map(q=>JSON.stringify(q)).slice(0,6)}});
 console.log('antes',JSON.stringify(await st()));
 await p.keyboard.down('w'); await p.waitForTimeout(5000); await p.keyboard.up('w');
 console.log('para leste (da Biblioteca à s9)',JSON.stringify(await st()));
}
await b.close();
