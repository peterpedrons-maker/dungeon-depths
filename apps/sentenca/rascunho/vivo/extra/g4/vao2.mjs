// do alto da s9, a pé, pelo vão alto, várias vezes e com o jogo de sempre (sem a chave): onde muda a sala, e onde ele acaba
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await (await b.newContext({viewport:{width:200,height:112}})).newPage(); p.setDefaultTimeout(150000);
await p.goto(`http://127.0.0.1:5321/?${process.argv[2] ?? ''}titulo=0&splash=0&lang=pt&intro=0`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.boot&&window.__mdd.boot().mode==='play',null,{timeout:150000}); await p.waitForTimeout(3000);
await p.evaluate(()=>window.__mdd.three().rooms.find(r=>r.name.endsWith('A Volta à Biblioteca')).skip());
await p.waitForTimeout(2500);
for (const dz of [0,-0.4,0.4,0,0.2]) {
  await p.evaluate((dz)=>{const M=window.__mdd;const i=M.rooms().findIndex(r=>r.n.endsWith('A Volta à Biblioteca'));M.placeIn(i,1.2,-8.6+dz,-Math.PI/2,0,15.3);window.__t=[];
    const q=()=>{const s=M.state(),l=M.rooms().findIndex(r=>r.n.endsWith('A Biblioteca'));const w=M.worldToLocal(l,s.x,0,s.z);window.__t.push([s.room===l?'BIB':s.room,+w[0].toFixed(2),+w[2].toFixed(2),M.feet()]);if(window.__t.length<400)requestAnimationFrame(q)};q();
  },dz);
  // a direção: para a Biblioteca
  const yaw=await p.evaluate(()=>{const M=window.__mdd;const l=M.rooms().findIndex(r=>r.n.endsWith('A Biblioteca'));const w=M.localToWorld(l,5,0,-1.95);const s=M.state();const y=Math.atan2(-(w[0]-s.x),-(w[2]-s.z));M.look(y,0);return y});
  await p.keyboard.down('w'); await p.waitForTimeout(9000); await p.keyboard.up('w');
  const t=await p.evaluate(()=>window.__t); const k=t.findIndex(v=>v[0]==='BIB');
  console.log('dz',dz,'começo',t[0],'antes',t[k-1],'muda',t[k],'depois',t[k+3],'fim',t.at(-1));
}
await b.close();
