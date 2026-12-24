import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'node:fs';
const A='/home/user/dungeon-depths/apps/sentenca/';
const { desenhar } = await import(A+'src/scene/gizPontos.js'); const { simbolos } = await import(A+'src/scene/sofaRegra.js');
const raw=JSON.parse(readFileSync(A+'src/story/lexicon.json')); const LEX=raw.words||raw;
export async function abre(ir,flags=[]){
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--mute-audio']});
 const p=await b.newPage({viewport:{width:256,height:144}}); const erros=[]; p.on('pageerror',e=>erros.push(e.message));
 await p.addInitScript(()=>{const g=Storage.prototype.getItem;const r=JSON.stringify(Object.fromEntries(Array.from({length:40},(_,k)=>[`q${k}`,{tries:1,ok:true,wait:false}])));Storage.prototype.getItem=function(k){return /quiz/.test(k)?r:g.call(this,k)}});
 await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:90000}); await p.keyboard.press('Shift');
 await p.evaluate(f=>f.forEach(x=>window.__mdd.setFlag(x)),flags);
 const i=await p.evaluate(()=>window.__mdd.state().room);
 console.log('som', await p.waitForFunction(()=>window.__mdd.audio().amb.c4.n>=49,null,{timeout:60000}).then(()=>'pronto',()=>'incompleto'), JSON.stringify((await p.evaluate(()=>window.__mdd.audio().amb.c4))), 'sala', i);
 const T0=Date.now(); let n0=await p.evaluate(()=>window.__mdd.audio().logN);
 // conta os sons enquanto `f` anda
 const conta={}; let nome='';
 const olha=async()=>{const r=await p.evaluate(()=>{const a=window.__mdd.audio();return{log:a.log,n:a.logN,c4:a.amb.c4,m:a.music?.esc??window.__mdd.music?.()?.esc}});const nv=r.n===n0?[]:r.log.slice(-Math.min(r.log.length,r.n-n0));n0=r.n;const C=conta[nome]??={};for(const k of nv){const q=String(k.name??k);C[q]=(C[q]??0)+1}for(const k of ['assento','polida','luz'])if(r.c4[k])C['laco:'+k]=(C['laco:'+k]??0)+1;if(r.m)C['tema:'+(r.m.modo??'')]=(C['tema:'+(r.m.modo??'')]??0)+1;};
 const fase=(n)=>{nome=n}; const diz=()=>{for(const [k,v] of Object.entries(conta))console.log(k,'|',Object.entries(v).filter(([q])=>!/^step|crackle|fire/.test(q)).map(([q,n])=>q+' '+n).join(', '))};
 const ate=async(f,ms=30000,arg)=>{const t=Date.now();while(Date.now()-t<ms){await olha();if(await p.evaluate(f,arg))return (Date.now()-t)/1000;await p.waitForTimeout(100)}return -1};
 const espera=async ms=>{const t=Date.now();while(Date.now()-t<ms){await olha();await p.waitForTimeout(100)}};
 const vai=(x,z,ax,az,pi=0,feet)=>p.evaluate(([i,x,z,y,pi,f])=>window.__mdd.placeIn(i,x,z,y,pi,f),[i,x,z,Math.atan2(-(ax-x),-(az-z)),pi,feet]);
 const risca=(k,pts)=>p.evaluate(([i,k,pts])=>{const c=window.__c5sofa().casas[k];for(const [u,v] of pts){const q=window.__mdd.w(i,c.c[0]+c.r[0]*u,c.c[1]+v,c.c[2]+c.r[2]*u);window.__mdd.stroke([window.__mdd.ndc(...q)]);}},[i,k,pts]);
 const escreve=async(frase,de=0)=>{const s=frase.split(' ').flatMap(w=>simbolos(w,LEX));for(let n=0;n<s.length;n++)await risca(de+n,desenhar(LEX.find(w=>w.id===s[n]).g,.13,.22,.003));return s.length};
 return {b,p,i,erros,fase,diz,ate,espera,vai,risca,escreve,olha};
}
