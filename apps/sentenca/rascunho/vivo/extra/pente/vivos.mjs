// que salas velhas continuam vivas depois de desmontadas? (WeakRef no grupo de cada sala)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel:'chromium', args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport:{width:320,height:180} }); p.on('pageerror',e=>console.log('✗',e.message));
const cdp = await p.context().newCDPSession(p); await cdp.send('HeapProfiler.enable');
await p.goto('http://127.0.0.1:'+(process.argv[3]??5322)+'/dungeon-depths/sentenca/?cap7=1&ir=paredelisa&splash=0&lang=pt&titulo=0&intro=0');
await p.waitForFunction(()=>globalThis.__mdd?.boot?.().mode==='play',null,{timeout:240000}); await p.waitForTimeout(2000);
await p.evaluate(()=>{ globalThis._refs=[]; });
const marca=(g)=>p.evaluate((g)=>{ const R=__mdd.three(); R.rooms.forEach((r,i)=>{ if(r.group.children.length){ _refs.push({g,n:r.name,w:new WeakRef(r.group),r:new WeakRef(r)}); } }); return _refs.length; },g);
const limpa=()=>p.evaluate(()=>{ for(const k of Object.keys(globalThis)) if(k.startsWith('__')&&k!=='__mdd') try{ delete globalThis[k]; }catch{} });
const vivos=async()=>{ await limpa(); for(let i=0;i<3;i++){ await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(400);} return p.evaluate(()=>{ const at=new Set(__mdd.three().rooms.map(r=>r.group)); const o={}; for(const x of _refs){ const g=x.w.deref(); if(g&&!at.has(g)) (o[x.g]??=[]).push(x.n.replace(/^Sala (\d+) · /,'$1 ')+(x.r.deref()?'*':'')); } return Object.fromEntries(Object.entries(o).map(([k,v])=>[k+' '+v.length,v])); }); };
const vai=async(a)=>{ await p.evaluate((a)=>__mdd.viajar(a),a); await p.waitForFunction((a)=>{const m=__mdd.metade(); return m.metade===a&&!m.trocando&&__mdd.cine().holds===0},a,{timeout:240000,polling:300}); await p.waitForTimeout(800); };
await marca('B1'); await vai(0); console.log('em A1:', JSON.stringify(await vivos()));
await marca('A1'); await vai(1); console.log('em B2:', JSON.stringify(await vivos()));
await marca('B2'); await vai(0); console.log('em A2:', JSON.stringify(await vivos()));
if(process.argv[2]){ await p.evaluate(()=>{ const at=new Set(__mdd.three().rooms.map(r=>r.group)); for(const x of _refs){ const g=x.w.deref(); if(g&&!at.has(g)){ g.__velha=x.g+' '+x.n; } } _refs=null; }); const fs=await import('node:fs'); const f=fs.createWriteStream(process.argv[2]); cdp.on('HeapProfiler.addHeapSnapshotChunk',({chunk})=>f.write(chunk)); await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false}); await new Promise(r=>f.end(r)); console.log('foto ok'); }
await b.close();
