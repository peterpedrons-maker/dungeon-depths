// busca da s7: seis pedras com frase «PEGAR PEDRA a ENTÃO IR b»; ordem na parede; a casa = null
// b: 0..5, 'A' antes, 'D' depois, 'P' porta
const rnd=(()=>{let s=+process.argv[2]||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
const pick=a=>a[Math.floor(rnd()*a.length)];
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const N=+process.argv[4]||6;
function viz(ord,pos,at,mask,d){ // vizinha que ainda está na parede
  let i=pos[at]+(d==='D'?1:-1);
  for(;i>=0&&i<ord.length;i+=d==='D'?1:-1) if(mask>>ord[i]&1) return ord[i];
  return -1;
}
export function corre(P,opt={}){ // enumera todas as histórias; devolve {tot, ok:[...]}
  const {ord,ini,q,F}=P; const pos=[];ord.forEach((x,i)=>pos[x]=i);
  let tot=0;const ok=[];const nos={n:0};
  const full=(1<<ord.length)-1;
  const anda=(at,mask,n,hist)=>{
    nos.n++;
    const [a,b]=F[at];
    const as=a===null?ord:[a]; const bs=b===null?[...ord,'A','D']:[b];
    let viveu=false;
    for(const x of as){
      if(!(mask>>x&1)) {continue;}
      if(opt.semSi&&x===at) continue;
      const m2=mask&~(1<<x);
      const vis=new Set();
      for(const y of bs){
        let to;
        if(y==='P') to='P';
        else if(y==='A'||y==='D'){ to=opt.fixo?(ord[pos[at]+(y==='D'?1:-1)]??-1):opt.num?(y==='D'?at+1:at-1):viz(ord,pos,at,m2,y); if(to<0||to>=ord.length) continue; }
        else to=y;
        if(vis.has(to)) continue; vis.add(to);
        const h=[...hist,[at,x,to]];
        if(to==='P'){tot++; viveu=true; if(n+1===q&&(!opt.todas||h.length===opt.todas)) ok.push(h); continue;}
        if(!(m2>>to&1)) {continue;}
        viveu=true; anda(to,m2,n+1,h);
      }
    }
    if(!viveu) tot++;
  };
  anda(ini,full,0,[]);
  return {tot,ok,nos:nos.n};
}
if(process.argv[3]){
const best=[];
const T=+process.argv[3];
let uni=0;
for(let t=0;t<T;t++){
  const ord=sh([...Array(N).keys()]);
  const nc=6+Math.floor(rnd()*3); // casas
  const F=[...Array(N)].map(()=>[pick([...Array(N).keys()]), rnd()<0.45?pick(['A','D']):pick([...Array(N).keys()])]);
  const pp=Math.floor(rnd()*N); F[pp][1]='P';
  const slots=sh([...Array(2*N).keys()].filter(k=>k!==pp*2+1)).slice(0,nc);
  for(const s of slots) F[s>>1][s&1]=null;
  const P={ord,ini:pick(ord),q:pick(N===6?[4,5]:[5,6]),F};
  const r=corre(P); if(r.ok.length!==1) continue; uni++;
  const h=r.ok[0];
  const auto=h.filter(([a,x])=>a===x).length;
  const lidas=new Set(h.map(x=>x[0]));
  const sac=h.filter(([a,x])=>!lidas.has(x)).length;
  // pulo: um IR ANTES/DEPOIS que passa por cima de uma vaga
  const pos=[];ord.forEach((x,i)=>pos[x]=i);
  let pulo=0;for(const [a,x,to] of h) if(['A','D'].includes(F[a][1])&&to!=='P'&&Math.abs(pos[a]-pos[to])>1) pulo++;
  const casasUsadas=h.reduce((s,[a])=>s+(F[a][0]===null)+(F[a][1]===null),0);
  const nota=Math.log10(r.tot)*3+pulo*1.2+(auto===1?1.5:0)+(sac?1:0)+casasUsadas*0.3+h.length*0.5;
  best.push({nota,tot:r.tot,nos:r.nos,P,h,auto,sac,pulo,casasUsadas});
  best.sort((a,b)=>b.nota-a.nota); best.length=Math.min(best.length,8);
}
console.log('unicas',uni,'de',T);
for(const b of best) console.log(b.nota.toFixed(1),'tot',b.tot,'nos',b.nos,'auto',b.auto,'sac',b.sac,'pulo',b.pulo,'casas',b.casasUsadas,'q',b.P.q,'ini',b.P.ini,'ord',b.P.ord.join(''),'F',b.P.F.map((f,i)=>i+':'+f.map(x=>x===null?'_':x).join('>')).join(' '),'SOL',b.h.map(x=>x.join('')).join(' '));
}
