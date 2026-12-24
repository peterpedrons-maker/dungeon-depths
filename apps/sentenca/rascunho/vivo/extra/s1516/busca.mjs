// ops: A acender, I igual (copia a de cima), D de novo (repete tudo o que veio antes), T trocar com a de cima, E entao (proxima linha)
const L=5; const OPS='AIDTE';
export function roda(prog,start=[0,0,0,0,0]){ const c=start.slice(); let k=0, n=0, dead=false, vazio=0;
  const run=(m)=>{ for(let i=0;i<m&&!dead;i++){ n++; if(n>400){dead=true;return;} const o=prog[i];
    if(o==='A')c[k]=(c[k]+1)%6; else if(o==='I'){ if(k===0||c[k]===c[k-1])vazio++; if(k>0)c[k]=c[k-1]; } else if(o==='T'){ if(k===0||c[k]===c[k-1])vazio++; if(k>0){[c[k],c[k-1]]=[c[k-1],c[k]];} }
    else if(o==='E'){ k++; if(k>=L)dead=true; } else run(i); } };
  run(prog.length); return {c,k,dead,n,vazio}; }
if(process.argv[2]){
const N=+process.argv[2]; const M=new Map(); const tot=5**N;
for(let x=0;x<tot;x++){ let p='',y=x; for(let i=0;i<N;i++){p+=OPS[y%5];y=(y/5)|0;} const r=roda(p); if(r.dead)continue; const key=r.c.join('')+(process.argv[3]==='fim'?r.k:''); const e=M.get(key); if(e){e.q++; if(e.q<4)e.ps.push(p);} else M.set(key,{q:1,ps:[p],n:r.n,v:r.vazio}); }
const u=[...M].filter(([k,e])=>e.q===1); console.log(N,'finais',M.size,'unicos',u.length);
const bons=u.filter(([k,e])=>new Set(e.ps[0]).size===5&&e.v===0); console.log('unicos com as 5 faces e sem passo vazio',bons.length);
bons.sort((a,b)=>b[1].n-a[1].n); for(const [k,e] of bons.slice(0,60))console.log(k,e.ps[0],e.n);
}
