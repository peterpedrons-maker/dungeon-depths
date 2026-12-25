// procura a geometria da s9: fogos, lâminas, biombos
const seed0=+process.argv[2]||1, secs=+process.argv[3]||50;
let s=seed0*7919; const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[ri(0,a.length-1)];
const XW=-7.95, ZW=[-1.6,-3.5,-5.4,-7.6,-11.9,-13.5,-15.1,-16.7];
const OFF=[0.36,0.1,-0.1,-0.36];
const PTS=[];for(const z of ZW)for(const o of OFF)PTS.push(z+o);
const PAT=[-3.4,-18,-0.6,-16];const DEG=[-0.6,-18,0.6,-16.0];
const hit=(b,ax,az,bx,bz)=>{let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const[p,d,lo,hi]of[[ax,dx,b[0],b[2]],[az,dz,b[1],b[3]]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi)return false}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true};
const mask=(b,f)=>{let m=0;for(let i=0;i<32;i++)if(hit(b,f[0],f[1],XW,PTS[i]))m|=1<<i;return m>>>0};
const disc=(p,r,f)=>{let m=0;for(let i=0;i<32;i++){const dx=XW-f[0],dz=PTS[i]-f[1],l=dx*dx+dz*dz;const u=Math.max(0,Math.min(1,((p[0]-f[0])*dx+(p[1]-f[1])*dz)/l));if(Math.hypot(p[0]-f[0]-dx*u,p[1]-f[1]-dz*u)<r)m|=1<<i}return m>>>0};
const POS=[[-7.3,-10],[-6.6,-10],[-7.2,-9.3],[-7.2,-10.7],[-6.5,-9.4],[-6.5,-10.6]];
const over=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
const bit=(w,k)=>1<<(w*4+k);
const W=w=>(0xF<<(w*4))>>>0;
const DARK=(bit(4,2)|bit(4,3)|W(5)|W(6)|W(7))>>>0, NAO=(bit(4,0)|bit(4,1))>>>0, DARK2=(W(5)|W(6)|W(7))>>>0;
function gera(){
  const g={f:[],c:[],l:[],p:[],q:[]};const occ=[[...PAT],[-0.6,-18,4.4,-16],[-8,-11.2,-6.2,-8.8]];
  const livre=(b,m)=>b[0]>=-7.2&&b[2]<=7.4&&b[1]>=-17.4&&b[3]<=-0.6&&!occ.some(o=>over(o,b,m));
  const poe=(mk,m)=>{for(let k=0;k<80;k++){const b=mk();if(b&&livre(b.b,m)){occ.push(b.b);return b}}return null};
  for(let i=0;i<4;i++){const r=poe(()=>{const x=ri(-12,14)/2,z=-ri(2,32)/2;return{b:[x-.4,z-.4,x+.4,z+.4],v:[x,z]}},1.0);if(!r)return null;g.f.push(r.v)}
  for(let i=0;i<1;i++){const r=poe(()=>{const x=ri(-12,14)/2,z=-ri(2,32)/2;return{b:[x-.4,z-.4,x+.4,z+.4],v:[x,z]}},1.0);if(!r)return null;g.c.push(r.v)}
  for(let i=0;i<2;i++){const r=poe(()=>{const x=ri(-12,12)/2,z=-ri(2,32)/2,L=pick([2,2.5,3,3.5,4]),v=R()<.6;const b=v?[x-.07,z-L/2,x+.07,z+L/2]:[x-L/2,z-.07,x+L/2,z+.07];return{b,v:b}},.8);if(!r)return null;g.l.push(r.v)}
  for(let i=0;i<3;i++){const r=poe(()=>{const n=pick([4,5]),st=pick([1.5,1.6]),w=pick([1.4,1.6,1.8]);const v=R()<.7;const x=ri(-12,12)/2,z=-ri(2,32)/2;const T=(n-1)*st+w;const b=v?[x-.15,z-T/2,x+.15,z+T/2]:[x-T/2,z-.15,x+T/2,z+.15];const stops=[];for(let k=0;k<n;k++){const a=-T/2+k*st;stops.push(v?[x-.15,z+a,x+.15,z+a+w]:[x+a,z-.15,x+a+w,z+.15])}return{b,v:{stops,v}}},.8);if(!r)return null;g.p.push(r.v)}
  return g;
}
function avalia(g,full=false){
  const F=[...g.f,...g.c],nf=F.length;
  const fix=F.map(f=>(mask(PAT,f)|mask(DEG,f))>>>0);
  const L=g.l.map(l=>F.map(f=>mask(l,f)));
  const P=g.p.map(p=>p.stops.map(b=>F.map(f=>mask(b,f))));
  const J=POS.map(p=>F.map(f=>disc(p,.26,f)));
  let lim=0,sul=0,sol=[],plain=0,semEu=0,estados=0,semEuL=[];
  const a=new Uint32Array(nf);
  const usaP=P.map(()=>0);
  for(let i=0;i<P[0].length;i++)for(let j=0;j<P[1].length;j++)for(let k=0;k<P[2].length;k++)
   for(let lm=0;lm<4;lm++){
    for(let f=0;f<nf;f++)a[f]=~(fix[f]|P[0][i][f]|P[1][j][f]|P[2][k][f]|(lm&1?0:L[0][f])|(lm&2?0:L[1][f]))>>>0;
    const nl=(lm&1)+(lm>>1);
    for(let c=0;c<2;c++){
     const on=c?nf:g.f.length;
     // riscar até 2-nl fogos acesos
     for(let x=-1;x<on;x++)for(let y=x<0?-1:x;y<on;y++){
       const nr=x<0&&y<0?0:x<0?1:x===y?1:2; if(x>=0&&x===y)continue; if(nr+nl>2)continue;
       estados++;
       let u=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)u|=a[f];u>>>=0;
       // sem ninguém
       if(!(u&DARK2)){ if((u&W(4))===W(4)>>>0)plain++; }
       let okA=!(u&DARK)&&(u&NAO)>>>0===NAO;
       let ok=0,pl=0,su=0;
       if(!(u&DARK&~0)||true){for(let p=0;p<POS.length;p++){let q=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)q|=a[f]&~J[p][f];q>>>=0;
         if(!(q&DARK)&&(q&NAO)>>>0===NAO&&[0,1,2,3].every(w=>(q&W(w))!==0)){ok++;if([0,1,2,3].every(w=>((q&W(w))>>>0)===W(w)))lim++}else if(!(q&DARK)&&(q&NAO)>>>0===NAO)su++;
         if(!(q&DARK2)&&(q&W(4))>>>0===W(4)>>>0)pl++;}}
       if(ok)sol.push([i,j,k,lm,c,x,y,ok]);if(su)sul++;
       if(pl)plain++;
       if(okA&&!ok){semEu++;semEuL.push([i,j,k,lm,c,x,y])}
     }}}
  return{sol,plain,semEu,estados,semEuL,lim,sul,...extra(g,L,P,fix)};
}
function extra(g,L,P,fix){ // cada palavra se pode ler sozinha com o frio apagado? e um começo em que nada se diz
  const n=g.f.length;let esc=0;const claros=[];
  for(let i=0;i<P[0].length;i++)for(let j=0;j<P[1].length;j++)for(let k=0;k<P[2].length;k++){
    const u=[];for(let f=0;f<n;f++)u.push(~(fix[f]|P[0][i][f]|P[1][j][f]|P[2][k][f]|L[0][f]|L[1][f])>>>0);
    let t=0;for(const q of u)t|=q;t>>>=0;let nd=0;for(let w=0;w<8;w++)if((t&W(w))>>>0!==W(w))nd++;
    if(!nd)claros.push([i,j,k]);
    for(let x=0;x<n;x++)for(let y=x;y<n;y++){let q=0;for(let f=0;f<n;f++)if(f!==x&&f!==y)q|=u[f];for(let w=0;w<8;w++)if(!((q>>>0)&W(w)))esc|=1<<w}
  }
  return{legiveis:[...Array(8)].filter((_,w)=>esc&(1<<w)).length,claros};
}
const nota=r=>{const c=r.sol.filter(x=>x[7]===POS.length).length;const n=r.sol.length;if(!c)return -100-0+ (n?20:0)+ -r.plain*.01;const z=r.sol.find(x=>x[7]===POS.length);
 const dist=Math.max(0,...r.claros.map(a=>a.filter((v,i)=>v!==z[i]).length*10+a.reduce((t,v,i)=>t+Math.min(2,Math.abs(v-z[i])),0)));
 return 100-(n-1)*3-r.plain*2-r.sul*3+Math.min(4,r.semEu)*4+(z[3]===1||z[3]===2?25:0)+(z[4]?25:0)+((z[5]>=0||z[6]>=0)?15:0)+(r.lim===6?15:0)+r.legiveis*3+dist*1.2};
let best=null;const T0=Date.now();let it=0;
const mut=g=>{const h=JSON.parse(JSON.stringify(g));const n=gera();if(!n)return null;const k=ri(0,4);const key=['f','c','l','p','f'][k];const i=ri(0,h[key].length-1);h[key][i]=n[key][ri(0,n[key].length-1)];
  const bs=[...h.f.map(v=>[v[0]-.4,v[1]-.4,v[0]+.4,v[1]+.4]),...h.c.map(v=>[v[0]-.4,v[1]-.4,v[0]+.4,v[1]+.4]),...h.l,...h.p.map(p=>{const a=p.stops[0],b=p.stops.at(-1);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]})];
  for(let a=0;a<bs.length;a++)for(let b=a+1;b<bs.length;b++)if(over(bs[a],bs[b],.8))return null;return h};
let cur=null,cn=-1e9;
while(Date.now()-T0<secs*1000){
  it++;
  if(!cur||R()<.002){const g=gera();if(!g)continue;cur=g;cn=nota(avalia(g));continue}
  const h=mut(cur);if(!h)continue;const r=avalia(h);const n=nota(r);
  if(n>=cn||R()<Math.exp((n-cn)/2)){cur=h;cn=n}
  if(!best||n>best.n){best={n,g:h,r:{sol:r.sol,plain:r.plain,semEu:r.semEu,estados:r.estados,semEuL:r.semEuL.slice(0,6),lim:r.lim,sul:r.sul,leg:r.legiveis,claros:r.claros.length,c0:r.claros.slice(0,200)}};}
}
console.log(it,JSON.stringify(best));
