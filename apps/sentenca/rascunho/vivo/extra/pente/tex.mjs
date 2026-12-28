import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [q]=process.argv.slice(2);
const b = await chromium.launch({ channel:'chromium', args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport:{width:640,height:360} });
await p.goto('http://127.0.0.1:5322/dungeon-depths/sentenca/?'+q+'&splash=0&lang=pt&titulo=0&intro=0');
await p.waitForFunction(()=>globalThis.__mdd?.boot?.().mode==='play',null,{timeout:240000}); await p.waitForTimeout(6000);
console.log(await p.evaluate(()=>{ const M=__mdd; const t=M.texMem(); const R=M.three(); const seen=new Map(); 
 R.rooms.forEach((r)=>r.group.traverse((o)=>{ const m=o.material; if(!m) return; for(const mt of Array.isArray(m)?m:[m]) for(const [k,v] of Object.entries(mt)) if(v?.isTexture&&!seen.has(v)){ const im=v.image; const mb=(im?.width||0)*(im?.height||0)*4*(v.generateMipmaps?1.33:1)/1048576; seen.set(v,{mb,w:im?.width,h:im?.height,r:r.name,k,o:o.name,ty:im?.constructor?.name, up: !!R.renderer.properties.get(v).__webglTexture, mt:mt.type}); } }));
 const L=[...seen.values()]; const g={}; for(const x of L){ const k=`${x.w}x${x.h} ${x.ty} ${x.k}`; (g[k]??={n:0,mb:0,up:0,r:new Set()}); g[k].n++; g[k].mb+=x.mb; if(x.up)g[k].up+=x.mb; g[k].r.add(x.r);} 
 return JSON.stringify({tot:t.total,sobe:L.filter(x=>x.up).reduce((a,x)=>a+x.mb,0).toFixed(0), per:t.per.sort((a,b)=>b[1]-a[1]).slice(0,14), g:Object.entries(g).sort((a,b)=>b[1].mb-a[1].mb).slice(0,16).map(([k,v])=>[k,v.n,+v.mb.toFixed(0),+v.up.toFixed(0),[...v.r].slice(0,2).join('/')])},null,0).replace(/\],\[/g,'],\n['); }));
await b.close();
