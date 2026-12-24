import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const D='/tmp/claude-0/s/744101831698/scratchpad/hist4/jogo/';
export async function abre(flags,{url='http://127.0.0.1:5388/',busca='cap6=1',w=640,h=360,x=-4,z=-50.5,yaw=-Math.PI/2}={}){
  const b=await chromium.launch({executablePath:process.env.CH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']}).catch(()=>chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']}));
  const cx=await b.newContext({viewport:{width:w,height:h}});const page=await cx.newPage();page.setDefaultTimeout(200000);page.on('pageerror',e=>console.log('ERRO',e.message));
  await page.addInitScript(([meta,prog,diario,quiz])=>{ if(localStorage.getItem('tp'))return; localStorage.setItem('tp','1');localStorage.setItem('mdd-slot','1');localStorage.setItem('mdd-slot1-meta',meta);localStorage.setItem('mdd-slot1-progress',prog);localStorage.setItem('mdd-slot1-diary',diario);localStorage.setItem('mdd-slot1-quiz',quiz);},[
   JSON.stringify({room:70,roomName:'Os Que Ficaram',x,z,feet:0,yaw,solvedHere:false,bonus:[],gems:0,time:100,chapter:4,duro:true,done:[],metade:1,fora:[],face:5,at:1}),
   JSON.stringify({flags:Object.fromEntries(flags.map(k=>[k,true])),burned:{}}),
   JSON.stringify({gems:[],rooms:Array.from({length:130},(_,k)=>`Sala ${k+1} · Os Que Ficaram`),strokes:[],stamps:[],pages:[]}),
   JSON.stringify(Object.fromEntries(Array.from({length:40},(_,k)=>[`q${k}`,{tries:1,ok:true,wait:false}])))]);
  await page.goto(`${url}?${busca}&titulo=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded',timeout:180000});
  for(let k=0;;k++){await page.waitForTimeout(3000);const e=await page.evaluate(()=>[window.__mdd?.boot?.().mode,window.__mdd?.rooms?.()[window.__mdd?.state?.()?.room]?.n,window.__mdd?.boot?.().models]).catch(e=>[e.message.slice(0,60)]);console.log(k,e.join(' '));if(e[0]==='play'&&/Ficaram/.test(e[1]))break;if(k>70)throw 1}
  await page.waitForTimeout(4000);
  const i=await page.evaluate(()=>window.__mdd.state().room);
  const vai=(x,z,a,b,c,feet=0)=>page.evaluate(([i,x,z,a,b,c,feet])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-feet,Math.hypot(a-x,c-z)),feet),[i,x,z,a,b,c,feet]);
  return {b,cx,page,i,vai};
}
export const F=['intro','caiu','dado','caderno','giz','fogo','dois','tres','peso','eco','passagem1','passagem2','cap3','troca','passagem3','cap4','fim4','cap5abre','deslizar','portas','sino5','beira5','atravessar','cap5','fim5','abismo5','cap6abre','dela6'];
