import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] }).catch(()=>chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}));
const p = await (await b.newContext({viewport:{width:200,height:112}})).newPage(); p.setDefaultTimeout(150000);
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=arquivo6&titulo=0&splash=0&lang=pt&intro=0',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.boot&&window.__mdd.boot().mode==='play',null,{timeout:150000}); await p.waitForTimeout(3000);
console.log(JSON.stringify(await p.evaluate(()=>{const M=window.__mdd,R=M.rooms(),T=M.three().rooms,C=M.connectors();
 const L=(q)=>q.slice(1).reduce((s,v,k)=>s+Math.hypot(v[0]-q[k][0],v[1]-q[k][1]),0);
 const bi=R.findIndex(r=>r.n.endsWith('A Biblioteca')),ar=R.findIndex(r=>r.n.endsWith('O Arquivo Alto'));
 const out=[];let tot=0;
 for(let i=bi;i<ar;i++){const r=T[i];const c=C.find(q=>q.from===i&&q.to===i+1);const cl=c?L(c.pts):null;let d=null;if(r&&i>bi){const e=r.entry??{x:0,z:r.entranceZ},o=r.exit??{x:0,z:r.doorZ};d=Math.hypot(e.x-o.x,e.z-o.z);}tot+=(cl??0)+(d??0);out.push([i,R[i].n,d&&+d.toFixed(0),cl&&+cl.toFixed(0)]);}
 return {tot,min:tot/4.2/60,liga:C.filter(q=>Math.abs(q.from-q.to)!==1).map(q=>[R[q.from].n,R[q.to].n]),out,nova:M.three().rooms[bi].rects(0).filter(q=>Math.abs(q[0]-6)<.05)};}),null,0).replace(/\],\[/g,'],\n['));
await b.close();
