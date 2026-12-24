const n=6;
const corre=(f,B,ord,o)=>{const t=Array(n).fill(-1),pil=Array.from({length:n},()=>[]),est=Array(n).fill(0);
 for(let k=0;k<ord.length;k++){const x=ord[k];if(pil[x].length)return null;t[x]=k;est[x]=2;const y=f[x];if(y>=0){const T=k+.5;if(t[y]>=0&&est[y]===2&&T<t[y]+B[y]&&!pil[y].length)est[y]=1;pil[y].push(x);}}
 return est.map((e,i)=>(o===1&&e===1?2:e)+':'+(o===2?[...pil[i]].sort():pil[i]).join('')).join('|');};
const seqs=[];(function r(a){if(a.length)seqs.push(a);for(let x=0;x<n;x++)if(!a.includes(x))r([...a,x]);})([]);
const S6=seqs.filter(s=>s.length===6),S5=seqs.filter(s=>s.length===5);
const rnd=k=>Math.floor(Math.random()*k);
const conta=(f,B,alvo,o)=>{let c=0;for(const q of seqs)if(corre(f,B,q,o)===alvo)c++;return c;};
const out=[];const t0=Date.now();let c=0;const seen=new Set();
while(Date.now()-t0<56000){c++;
 // canonico: a resposta = 0,1,2,3,4 (a 5 nunca ardeu), depois se renomeia
 const f=Array.from({length:n},(_,i)=>{let y=rnd(n+1)-1;return y===i?-1:y});const B=Array.from({length:n},()=>2+rnd(2));
 const usados=f.slice(0,5).filter(y=>y>=0).length;if(usados<4)continue;
 const s=[0,1,2,3,4];const r=corre(f,B,s);if(!r)continue;const p=r.split('|');
 if(p[5]==='0:'||p[5][0]!=='0')continue; // a que nao ardeu tem pedra
 if(f[5]<0)continue; // e a corda dela ficou inteira
 const meias=p.map((x,i)=>x[0]==='1'?i:-1).filter(i=>i>=0);if(!meias.length||!meias.some(i=>B[i]===3))continue;
 if(!p.some(x=>x.length>3))continue; // uma pilha de duas
 const k=f+'/'+B;if(seen.has(k))continue;seen.add(k);
 if(conta(f,B,r)!==1)continue;
 const todos=S6.filter(q=>corre(f,B,q)!==null);const cheios=todos.filter(q=>corre(f,B,q).split('|').every(x=>x[0]==='2'));
 const semPedraMeia=todos.length;
 out.push({f:f.join(),B:B.join(),r,meias:meias.length,todos:todos.length,cheios:cheios.length,ch:cheios.slice(0,2).map(x=>x.join('')),sm:conta(f,B,corre(f,B,s,1),1),sp:conta(f,B,corre(f,B,s,2),2),B2:conta(f,Array(n).fill(2),r),B3:conta(f,Array(n).fill(3),r)});
}
console.log(c,seen.size,out.length);
const h={};for(const o of out)h['todos'+o.todos+' cheios'+o.cheios]=(h['todos'+o.todos+' cheios'+o.cheios]||0)+1;console.log(Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,15));
const b=out.filter(o=>o.todos>=1&&o.todos<=4);console.log(b.length);
b.sort((x,y)=>((x.sm>1)+(x.sp>1)+(x.B2!==1)+(x.B3!==1)<(y.sm>1)+(y.sp>1)+(y.B2!==1)+(y.B3!==1)?1:-1)||(x.todos-y.todos));
for(const o of b.slice(0,40))console.log(JSON.stringify(o));
