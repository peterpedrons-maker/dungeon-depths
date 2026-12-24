const L=5,OPS='AIDTE';
function roda(prog){const c=[0,0,0,0,0];let k=0,n=0,dead=false,v=0,over=0,tr=[];
 const run=m=>{for(let i=0;i<m&&!dead;i++){n++;if(n>400){dead=true;return;}const o=prog[i];
 if(o==='A'){c[k]++;if(c[k]===6){c[k]=0;over++;}}else if(o==='I'){if(k===0||c[k]===c[k-1])v++;if(k>0)c[k]=c[k-1];}
 else if(o==='T'){if(k===0||c[k]===c[k-1])v++;if(k>0){const t=c[k];c[k]=c[k-1];c[k-1]=t;}}
 else if(o==='E'){k++;if(k>=L)dead=true;}else run(i);}};run(prog.length);return{c,k,dead,n,v,over};}
const N=+process.argv[2];const M=new Map();const tot=5**N;
for(let x=0;x<tot;x++){let p='',y=x;for(let i=0;i<N;i++){p+=OPS[y%5];y=(y/5)|0;}const r=roda(p);if(r.dead)continue;const key=r.c.join('');const e=M.get(key);if(e)e.q++;else M.set(key,{q:1,p,r});}
const u=[...M].filter(([k,e])=>e.q===1&&new Set(e.p).size===5&&e.r.over===0);
console.log(N,u.length);u.sort((a,b)=>a[1].r.v-b[1].r.v);for(const[k,e]of u.slice(0,40))console.log(k,e.p,'n',e.r.n,'vazio',e.r.v,'k',e.r.k);
