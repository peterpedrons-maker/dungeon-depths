// poço: bits door(1=aberta) up down fire -> 0..15
const D=1,U=2,B=4,F=8;
const cai=(w)=>((w&D)&&(w&U)? ((w&~U)|B):w); // pedra a mais rola fora
const cond={T:()=>1,CF:w=>w&F,SF:w=>!(w&F),CP:w=>w&(U|B),SP:w=>!(w&(U|B))};
const inv={SF:'CF',SP:'CP'};
const act={A:w=>cai(w|D),FE:w=>w&~D,Q:w=>w&~(U|B),QU:w=>w&~U,QB:w=>w&~B,L:w=>w|F,C:w=>(w&U)?w:cai(w|U)};
export const LIB=[];
for(const v of ['A','FE'])for(const c of ['T','CF','SF','CP','SP'])LIB.push([v,c]);
for(const c of ['T','CF','SF'])LIB.push(['Q',c]);
LIB.push(['QU','T'],['QB','T']);
for(const c of ['T','CP','SP'])LIB.push(['L',c]);
for(const c of ['T','CF','SF'])LIB.push(['C',c]);
export const tab=([v,c])=>{const t=new Uint8Array(16);for(let w=0;w<16;w++)t[w]=cond[c](w)?act[v](w):w;return t;};
const TAB=new Map();const T=l=>{const k=l.join();if(!TAB.has(k))TAB.set(k,tab(l));return TAB.get(k);};
export function configs(board){ // lista de alvos
  const al=[];board.forEach((l,i)=>{al.push([i,'x']);if(inv[l[1]])al.push([i,'n']);});
  const cs=[[]];for(let i=0;i<al.length;i++){cs.push([al[i]]);for(let j=i+1;j<al.length;j++)if(al[i][0]!==al[j][0])cs.push([al[i],al[j]]);}
  return cs;}
export function prog(board,cfg){const t=new Uint8Array(16);for(let w0=0;w0<16;w0++){let w=w0;board.forEach((l,i)=>{const r=cfg.find(c=>c[0]===i);if(r&&r[1]==='x')return;w=T(r?[l[0],inv[l[1]]]:l)[w];});t[w0]=w;}return t;}
export const G={P:w=>w&B,PF:w=>(w&B)&&(w&F),PC:w=>(w&B)&&!(w&D),PFC:w=>(w&B)&&(w&F)&&!(w&D),UF:w=>(w&U)&&(w&F),PA:w=>(w&B)&&(w&D)};
export const name=l=>l.join('.');
// bfs com contagem de caminhos
export function bfs(board,s0,goal,cs=configs(board),ps=cs.map(c=>prog(board,c))){
  const n=s0.length;const enc=s=>s.reduce((a,x)=>a*16+x,0);
  const seen=new Map([[enc(s0),0]]);let fr=[[s0,1,[]]];let d=0;
  const ok=s=>s.every(w=>goal(w));
  if(ok(s0))return{d:0};
  while(fr.length){d++;const nx=new Map();let win=0,ex=[];
    for(const [s,c,path] of fr)for(let k=0;k<ps.length;k++){const t=s.map(w=>ps[k][w]);const e=enc(t);
      if(ok(t)){win+=c;if(ex.length<40)ex.push([...path,k]);continue;}
      if(seen.has(e)&&seen.get(e)<d)continue;seen.set(e,d);
      const q=nx.get(e);if(q)q[1]+=c;else nx.set(e,[t,c,[...path,k]]);}
    if(win)return{d,win,ex,cs,ps,n:seen.size};
    fr=[...nx.values()];if(d>9)return null;}
  return null;}
export const show=w=>((w&D)?'o':'c')+((w&U)?'U':'')+((w&B)?'B':'')+((w&F)?'*':'');
