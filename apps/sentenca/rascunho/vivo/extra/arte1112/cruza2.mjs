import { createRequire } from 'node:module';
import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const { SALA } = lerSala('c5quemvemla'); const L=SALA.lugares; const IDS=Object.keys(L);
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
const p = await b.newPage();
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=quemvemla&titulo=0&intro=0&splash=0&lang=pt',{waitUntil:'domcontentloaded'});
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
const bx = await p.evaluate(()=>{const i=window.__mdd.state().room; return window.__mdd.boxesNear(i,0,1,-9,60)});
await b.close();
const c=bx.filter(q=>q[4]>0.35&&q[1]<1.6);
console.log('caixas',bx.length,'na altura do corpo',c.length);
const RODA=[[0,0],[.6,.35],[-.55,.4],[.35,-.6],[-.45,-.55]]; const F=.16;
const dr=(a,b,r)=>{let m=9;for(let i=0;i<=200;i++){const x=a[0]+(b[0]-a[0])*i/200,z=a[1]+(b[1]-a[1])*i/200;m=Math.min(m,Math.hypot(Math.max(r[0]-x,0,x-r[3]),Math.max(r[2]-z,0,z-r[5])))}return m};
const ruim=new Map();
for(const a of IDS)for(const d of IDS)if(a!==d)for(const u of RODA)for(const v of RODA)for(const r of c){const m=dr([L[a].p[0]+u[0],L[a].p[1]+u[1]],[L[d].p[0]+v[0],L[d].p[1]+v[1]],r);if(m<F){const k=r.map(x=>x.toFixed(2)).join(',');const e=ruim.get(k)??{n:0,q:new Set(),m:9,c:0};e.n++;e.q.add(a+'-'+d);e.m=Math.min(e.m,m);if(!u[0]&&!v[0])e.c++;ruim.set(k,e)}}
for(const [k,e] of ruim)console.log(k,'min',e.m.toFixed(2),'vagas',e.n,'centro',e.c,[...e.q].join(' '));
