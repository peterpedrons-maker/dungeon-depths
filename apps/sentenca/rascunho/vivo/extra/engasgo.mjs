import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
for (const ir of process.argv.slice(2)) {
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:640,height:360}}); const t00=Date.now();
await p.goto('http://127.0.0.1:5330/?cap5=1&titulo=0&intro=0&splash=0&lang=pt&ir='+ir);
await p.waitForFunction(()=>window.__mdd?.state?.().room>0&&window.__mdd.boot().mode==='play',null,{timeout:50000});
const t1=Date.now()-t00;
const r=await p.evaluate(async()=>{const d=[];let a=performance.now();const t0=a;await new Promise(ok=>{const f=()=>{const n=performance.now();d.push(Math.round(n-a));a=n;n-t0>16000?ok():requestAnimationFrame(f)};requestAnimationFrame(f)});return {quadros:d.length,longos:d.map((x,i)=>[i,x]).filter(x=>x[1]>400).slice(0,12),prog:window.__mdd.three?.()?.info?.programs?.length}});
console.log(ir,'pronto em',t1,JSON.stringify(r)); await b.close(); }
