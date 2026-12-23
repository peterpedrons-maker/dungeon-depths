import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const A='/home/user/dungeon-depths/apps/sentenca/';
const { desenhar } = await import(A+'src/scene/gizPontos.js'); const { simbolos } = await import(A+'src/scene/sofaRegra.js');
const raw=JSON.parse(readFileSync(A+'src/story/lexicon.json')); export const LEX=raw.words||raw;
export async function abre({w=960,h=540,flags=['nota5','licenca5dado','licenca5'],q=''}={}){
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:w,height:h}});
 p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>m.type()==='error'&&!/404|ERR_/.test(m.text())&&console.log('console',m.text().slice(0,200)));
 await p.goto('http://127.0.0.1:5321/?cap5=1&ir=encosta&titulo=0&intro=0&splash=0&lang=pt'+q);
 await p.waitForFunction(()=>window.__mdd&&window.__c5sofa,null,{timeout:50000});
 await p.evaluate(f=>f.forEach(x=>window.__mdd.setFlag(x)),flags); await p.evaluate(()=>new Promise(k=>{const t0=performance.now();let a=t0,n=0;const f=()=>{const t=performance.now();n=t-a<450?n+1:0;a=t;n>=8||t-t0>40000?k():requestAnimationFrame(f)};requestAnimationFrame(f)}));
 p.setDefaultTimeout(60000); const i=await p.evaluate(()=>window.__mdd.state().room);
 await p.addStyleTag({content:'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'}); await p.evaluate(()=>window.__mdd.noHud(true)); const est=()=>p.evaluate(()=>{const {casas,...r}=window.__c5sofa();return r});
 const vai=(x,z,ax,az,pi=0)=>p.evaluate(([i,x,z,y,pi])=>window.__mdd.placeIn(i,x,z,y,pi),[i,x,z,Math.atan2(-(ax-x),-(az-z)),pi]);
 const risca=(k,pts)=>p.evaluate(([i,k,pts])=>{const c=window.__c5sofa().casas[k];for(const [u,v] of pts){const q=window.__mdd.w(i,c.c[0]+c.r[0]*u,c.c[1]+v,c.c[2]+c.r[2]*u);window.__mdd.stroke([window.__mdd.ndc(...q)]);}},[i,k,pts]);
 const escreve=async(frase,de=0)=>{const s=frase.split(' ').flatMap(w=>simbolos(w,LEX)); for(let n=0;n<s.length;n++) await risca(de+n,desenhar(LEX.find(w=>w.id===s[n]).g,.13,.22,.003)); return s.length};
 const ate=async(f,ms=20000)=>{const t=Date.now(); while(Date.now()-t<ms){if(f(await est()))return (Date.now()-t)/1000; await p.waitForTimeout(80)} return -1};
 return {b,p,i,est,vai,risca,escreve,ate};
}
