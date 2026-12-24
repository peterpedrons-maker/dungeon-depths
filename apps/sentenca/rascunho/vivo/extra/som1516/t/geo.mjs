import { abre } from './viv.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
setTimeout(()=>process.exit(1),110000).unref();
const s=await abre('abismo',['nota5']);
const g=await s.p.evaluate(()=>{const o=[];for(let q=0;q<=66;q+=1){const n=window.__c5abismo.noS(q);o.push([q,+n.p.x.toFixed(1),+n.p.y.toFixed(1),+n.p.z.toFixed(1),+n.curva.toFixed(2),+n.giro.toFixed(2)])}return o});
console.log(JSON.stringify(g)); writeFileSync('geo.json',JSON.stringify(g));
const A='/home/user/dungeon-depths/apps/sentenca/public/audio/inst/',B='../inst_antes/';
for(const f of ['celesta/72','marimba/55','pizzicato_strings/60','timpani/48','tubular_bells/84','harpsichord/51','cello/36']){const d=async p=>s.p.evaluate(async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const x=await new OfflineAudioContext(1,1,48000).decodeAudioData(u.buffer);const y=x.getChannelData(0);return [x.duration,Array.from(y.slice(3000,3004))]},readFileSync(p+f+'.mp3').toString('base64'));console.log(f,JSON.stringify(await d(B)),JSON.stringify(await d(A)))}
console.log('erros',s.erros); await s.b.close(); process.exit(0);
