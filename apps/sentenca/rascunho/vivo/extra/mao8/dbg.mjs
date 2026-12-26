import { modulo, malhas, pele } from './banca.mjs';
const m = await modulo(); const r=[];
for (const dedos of [false,true]) { const sc=m.makeScribeRig({dedos}); await sc.ready; r.push(sc.tecido()); }
const cmp=(a,b,k,d)=>{ if(d>6)return; if(ArrayBuffer.isView(a)){ let n=0,mx=0; for(let i=0;i<a.length;i++){const e=Math.abs(a[i]-b[i]); if(!(e<1e-4)){n++;mx=Math.max(mx,e);}} if(n||a.length!==b.length)console.log(k,a.length,b.length,n,mx); return;} if(a&&typeof a==='object'&&!a.isObject3D&&!a.isBufferAttribute) for(const q of Object.keys(a)) cmp(a[q],b[q],k+'.'+q,d+1); else if(typeof a==='number'&&Math.abs(a-b)>1e-4) console.log(k,a,b); };
cmp(r[0],r[1],'p',0);
