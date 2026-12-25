const seed0=+process.argv[2]||1, secs=+process.argv[3]||50;
let s=seed0*7919; const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[ri(0,a.length-1)];
const XW=-7.95, ZW=[-1.6,-3.5,-5.4,-7.4,-12.1,-14.0,-15.9]; // ACENDER FOGO ENTÃO NUNCA | ABRIR PORTA CONF
const OFF=[0.33,0.1,-0.1,-0.33],OFF2=[0.64,0.08,-0.08,-0.64];
const PTS=[];ZW.forEach((z,i)=>{for(const o of i===3?OFF2:OFF)PTS.push(z+o)});
const PAT=[-3.4,-18,-0.6,-16],DEG=[-0.6,-18,0.6,-16.0];
const hit=(b,ax,az,bx,bz)=>{let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const[p,d,lo,hi]of[[ax,dx,b[0],b[2]],[az,dz,b[1],b[3]]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi)return false}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true};
const NP=PTS.length;
const mask=(b,f)=>{let m=0;for(let i=0;i<NP;i++)if(hit(b,f[0],f[1],XW,PTS[i]))m|=1<<i;return m};
const disc=(p,r,f)=>{let m=0;for(let i=0;i<NP;i++){const dx=XW-f[0],dz=PTS[i]-f[1],l=dx*dx+dz*dz;const u=Math.max(0,Math.min(1,((p[0]-f[0])*dx+(p[1]-f[1])*dz)/l));if(Math.hypot(p[0]-f[0]-dx*u,p[1]-f[1]-dz*u)<r)m|=1<<i}return m};
const POS=[[-7.3,-10],[-6.6,-10],[-7.2,-9.4],[-7.2,-10.6],[-6.5,-9.5],[-6.5,-10.5]];
const over=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
const W=w=>0xF<<(w*4), ALL=(1<<28)-1;
const NAO=3<<12, SEMPRE=12<<12, REST=W(4)|W(5)|W(6), DARK=SEMPRE|REST;
// o que se diz: 'ok' | 'plain' | 'sul' | ''
const diz=q=>{ if(q&REST)return 0; const sul=!(q&W(0))||!(q&W(1))||!(q&W(2)); const nao=!(q&NAO), sem=!(q&SEMPRE); if(nao)return 0; if(sul)return 3; return sem?1:2 };
const estrito=q=>!(q&DARK)&&(q&NAO)===NAO&&(q&(W(0)|W(1)|W(2)))===(W(0)|W(1)|W(2));
function gera(){
  const g={f:[],c:[],l:[],p:[]};const occ=[[...PAT],[-0.6,-18,4.4,-16],[-8,-11.4,-6.0,-8.6]];
  const livre=(b,m)=>b[0]>=-7.0&&b[2]<=7.2&&b[1]>=-17.4&&b[3]<=-0.6&&!occ.some(o=>over(o,b,m));
  const poe=(mk,m)=>{for(let k=0;k<80;k++){const b=mk();if(b&&livre(b.b,m)){occ.push(b.b);return b}}return null};
  const fg=()=>{const x=ri(-12,13)/2,z=-ri(2,32)/2;return{b:[x-.4,z-.4,x+.4,z+.4],v:[x,z]}};
  for(let i=0;i<4;i++){const r=poe(fg,1.0);if(!r)return null;g.f.push(r.v)}
  {const r=poe(fg,1.0);if(!r)return null;g.c.push(r.v)}
  for(let i=0;i<2;i++){const r=poe(()=>{const x=ri(-12,12)/2,z=-ri(2,32)/2,L=pick([2.5,3,3.5,4]),v=R()<.6;const b=v?[x-.07,z-L/2,x+.07,z+L/2]:[x-L/2,z-.07,x+L/2,z+.07];return{b,v:b}},.85);if(!r)return null;g.l.push(r.v)}
  for(let i=0;i<3;i++){const r=poe(()=>{const n=pick([4,5]),st=1.5,w=pick([1.4,1.6,1.8]);const v=R()<.7;const x=ri(-12,12)/2,z=-ri(2,32)/2;const T=(n-1)*st+w;const b=v?[x-.15,z-T/2,x+.15,z+T/2]:[x-T/2,z-.15,x+T/2,z+.15];const stops=[];for(let k=0;k<n;k++){const a=-T/2+k*st;stops.push(v?[x-.15,z+a,x+.15,z+a+w]:[x+a,z-.15,x+a+w,z+.15])}return{b,v:{stops,v}}},.85);if(!r)return null;g.p.push(r.v)}
  return g;
}
export function avalia(g){
  const F=[...g.f,...g.c],nf=F.length,n4=g.f.length;
  const fix=F.map(f=>mask(PAT,f)|mask(DEG,f)),L=g.l.map(l=>F.map(f=>mask(l,f))),P=g.p.map(p=>p.stops.map(b=>F.map(f=>mask(b,f)))),J=POS.map(p=>F.map(f=>disc(p,.26,f)));
  let sol=[],meio=0,plain=0,sul=0,semEu=[],estados=0,esc=0;const claros=[];const a=new Int32Array(nf);
  for(let i=0;i<P[0].length;i++)for(let j=0;j<P[1].length;j++)for(let k=0;k<P[2].length;k++)
   for(let lm=0;lm<4;lm++){
    for(let f=0;f<nf;f++)a[f]=ALL&~(fix[f]|P[0][i][f]|P[1][j][f]|P[2][k][f]|(lm&1?0:L[0][f])|(lm&2?0:L[1][f]));
    const nl=(lm&1)+(lm>>1);
    for(let c=0;c<2;c++){const on=c?nf:n4;
     for(let x=-1;x<on;x++)for(let y=x<0?-1:x+1;y<=on;y++){ // y===on: só um
       if(x<0&&y>-1)break; const nr=x<0?0:y===on?1:2; if(nr+nl>2)continue;
       estados++;let u=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)u|=a[f];
       if(!c){for(let w=0;w<7;w++)if(!(u&W(w)))esc|=1<<w; if(!lm&&x<0&&u===ALL)claros.push([i,j,k]);}
       const d0=diz(u);if(d0===2)plain++;if(d0===3)sul++;
       if(((u&REST)!==0)&&POS.length){ // a sombra dele ainda pode tapar o resto
       }
       let ok=0,es=0,nn=0;for(let p=0;p<POS.length;p++){let q=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)q|=a[f]&~J[p][f];const d=diz(q);if(d===1){ok++;if(estrito(q))es++}else if(d===2)plain++;else if(d===3)sul++;if(!(q&(DARK|NAO)))nn++}
       if(ok){sol.push([i,j,k,lm,c,x,y===on?-1:y,ok,es]);}
       else if(d0===1&&nn===POS.length)semEu.push([i,j,k,lm,c,x,y===on?-1:y]); else if(d0===1)meio++;
     }}}
  return{sol,plain,sul,meio,semEu,estados,claros,legiveis:[...Array(7)].filter((_,w)=>esc&(1<<w)).length};
}
const nota=r=>{const b=r.sol.filter(x=>x[8]===POS.length);if(!b.length)return -100+(r.sol.length?15+Math.max(...r.sol.map(x=>x[7]+x[8]*2)):0)+Math.min(5,r.semEu.length)*3;
 const z=b[0];const dist=Math.max(-9,...r.claros.map(a=>a.filter((v,i)=>v!==z[i]).length*8+a.reduce((t,v,i)=>t+Math.min(2,Math.abs(v-z[i])),0)));
 const irmao=r.semEu.some(q=>q.slice(0,4).every((v,i)=>v===z[i])&&q[4]!==z[4]&&q[5]===z[5]&&q[6]===z[6]);
 return 100-(r.sol.length-1)*4-Math.min(30,r.plain)*2-Math.min(30,r.sul)*2-r.meio*3+Math.min(4,r.semEu.length)*3+(r.semEu.length?25:0)+(irmao?45:0)+((z[3]===1||z[3]===2)?16:0)+(z[4]?20:0)+(z[5]>=0?10:0)+r.legiveis*3+dist*1.2};
let best=null;const T0=Date.now();let it=0;
const mut=g=>{const h=JSON.parse(JSON.stringify(g));const n=gera();if(!n)return null;const key=['f','c','l','p','f'][ri(0,4)];const i=ri(0,h[key].length-1);h[key][i]=n[key][ri(0,n[key].length-1)];
  if(R()<.3&&key!=='p'){const o=g[key][i];const d=[pick([-.5,0,.5]),pick([-.5,0,.5])];h[key][i]=o.length===2?[o[0]+d[0],o[1]+d[1]]:[o[0]+d[0],o[1]+d[1],o[2]+d[0],o[3]+d[1]]}
  const fb=v=>[v[0]-.4,v[1]-.4,v[0]+.4,v[1]+.4];const bs=[...h.f.map(fb),...h.c.map(fb),...h.l,...h.p.map(p=>{const a=p.stops[0],b=p.stops.at(-1);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]})];
  const fixos=[PAT,[-0.6,-18,4.4,-16],[-8,-11.4,-6,-8.6]];
  for(let a=0;a<bs.length;a++){if(bs[a][0]<-7||bs[a][2]>7.2||bs[a][1]<-17.4||bs[a][3]>-.6||fixos.some(o=>over(o,bs[a],.85)))return null;for(let b=a+1;b<bs.length;b++)if(over(bs[a],bs[b],.85))return null}return h};
let cur=null,cn=-1e9,parado=0;const guarda=[];
while(Date.now()-T0<secs*1000){it++;
  if(!cur||parado>15000){if(cur)guarda.push({n:cn});const g=gera();if(!g)continue;cur=g;cn=nota(avalia(g));parado=0;continue}
  const h=mut(cur);if(!h)continue;const r=avalia(h),n=nota(r);parado++;
  if(n>=cn||R()<Math.exp((n-cn)/2.5)){if(n>cn)parado=0;cur=h;cn=n}
  if(!best||n>best.n)best={n,g:h,r:{...r,semEu:r.semEu.slice(0,6),nEu:r.semEu.length,claros:r.claros.length}};
}
const rd=o=>JSON.stringify(JSON.parse(JSON.stringify(o),(k,v)=>typeof v==='number'?Math.round(v*100)/100:v));
console.log(it,guarda.map(g=>g.n.toFixed(0)).join(' '));console.log(rd(best));
