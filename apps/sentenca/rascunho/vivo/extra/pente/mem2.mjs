// memória numa sessão comprida: voltas A<->B, e em cada metade todas as salas, o caderno e a pausa. Mede DEPOIS de recolher o lixo.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [voltas='4', porSala='150'] = process.argv.slice(2);
const b = await chromium.launch({ channel:'chromium', args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio','--enable-precise-memory-info'] });
const p = await b.newPage({ viewport:{width:640,height:360} }); p.on('pageerror',e=>console.log('✗',e.message));
const cdp = await p.context().newCDPSession(p); await cdp.send('HeapProfiler.enable');
await p.goto('http://127.0.0.1:5322/dungeon-depths/sentenca/?cap7=1&ir=paredelisa&splash=0&lang=pt');
await p.waitForFunction(()=>globalThis.__mdd?.boot?.().mode==='play',null,{timeout:240000}); await p.waitForTimeout(4000);
const rss=()=>{ let t=0,g=0; for (const l of execSync('ps -eo rss,args').toString().split('\n')) if(l.includes('--type=renderer')&&l.includes(String(process.pid))) t+=+l.trim().split(' ')[0]; return Math.round(t/1024); };
const mede = async (n) => { await p.evaluate(()=>{ for(const k of Object.keys(globalThis)) if(k.startsWith('__')&&k!=='__mdd'&&typeof globalThis[k]==='function') { try{ delete globalThis[k]; }catch{} } }); await cdp.send('HeapProfiler.collectGarbage'); const h=await cdp.send('Runtime.getHeapUsage'); const d=await cdp.send('Memory.getDOMCounters');
  const m=await p.evaluate(()=>{ const M=__mdd, r=M.three?.().renderer ?? null; let t=null; try{t=M.texMem()}catch(e){} return { met:M.metade(), geo:r?.info.memory.geometries, tex:r?.info.memory.textures, prog:r?.info.programs?.length, t: typeof t==='object'&&t? Object.fromEntries(Object.entries(t).filter(([k,v])=>typeof v!=='object').slice(0,5)):t }; });
  console.log(n.padEnd(22), `JS ${(h.usedSize/1048576).toFixed(0)} MB + fora ${((h.backingStorageSize??0)/1048576).toFixed(0)}`, `nós ${d.nodes} ouvintes ${d.jsEventListeners}`, JSON.stringify(m).slice(0,230)); };
await mede('B chegou');
const anda = async () => p.evaluate(async (ms)=>{ const M=__mdd; const n=M.rooms().length; for(let i=0;i<n;i++){ try{ M.goto(i);}catch{} await new Promise(r=>setTimeout(r,ms)); } }, +porSala);
const livro = async (n) => p.evaluate(async (n)=>{ for(let i=0;i<n;i++){ __mdd.diary(true); await new Promise(r=>setTimeout(r,900)); __mdd.diary(false); await new Promise(r=>setTimeout(r,900)); } }, n);
for (let v=0; v<+voltas; v++) for (const alvo of [0,1]) {
  const t0=Date.now();
  await p.evaluate((a)=>__mdd.viajar(a), alvo);
  await p.waitForFunction((a)=>{const m=__mdd.metade(); return m.metade===a && !m.trocando && __mdd.cine().holds===0 || (m.metade===a && m.trocando===undefined && __mdd.cine().holds===0)}, alvo, {timeout:240000, polling:300});
  await p.waitForTimeout(1500); await mede(`volta ${v+1} -> ${'AB'[alvo]} ${((Date.now()-t0)/1000).toFixed(0)}s`);
  if (false) { await anda(); await livro(3); await mede('  salas + caderno'); }
}
console.log('FIM'); await b.close();
