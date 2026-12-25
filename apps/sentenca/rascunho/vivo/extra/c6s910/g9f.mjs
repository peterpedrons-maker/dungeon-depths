const seed0=+process.argv[2]||1, secs=+process.argv[3]||50;
let s=seed0*7919; const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[ri(0,a.length-1)];
const XW=-7.93,LE=.7;
// 0 ACENDER 1 FOGO 2 ENTÃO 3 NÃO 4 SEMPRE 5 ABRIR 6 PORTA 7 CONF
const SZ=[-1.6,-3.5,-5.4,-7.4+LE/2,-7.4-LE/2,-12.1,-14,-15.9];
const PTS=SZ.flatMap(z=>[.329,.11,-.11,-.329].map(o=>z+o));
const DG=2.8/9*0+ (3.4+0.6)/9; const DEG=[-0.6,-18,-0.6+DG*2,-16];const PAT=[-3.4,-18,-0.6,-16];
const hit=(b,ax,az,bx,bz)=>{let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const[p,d,lo,hi]of[[ax,dx,b[0],b[2]],[az,dz,b[1],b[3]]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi)return false}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true};
const cache=new Map();
const mask=(b,f)=>{const k=b.join()+'|'+f.join();let m=cache.get(k);if(m!==undefined)return m;m=0;for(let i=0;i<32;i++)if(hit(b,f[0],f[1],XW,PTS[i]))m|=1<<i;if(cache.size>4e5)cache.clear();cache.set(k,m);return m};
const POS=[];for(let x=-7.68;x<=-6.4;x+=.3)for(let z=-11.6;z<=-8.4;z+=.3)if(Math.hypot(x+8,z+10)<=1.6)POS.push([x,z]);
const jc=new Map();
const corpo=f=>{const k=f.join();let r=jc.get(k);if(r)return r;r=POS.map(p=>{let m=0;for(let i=0;i<32;i++){const dx=XW-f[0],dz=PTS[i]-f[1],l=dx*dx+dz*dz,u=Math.max(0,Math.min(1,((p[0]-f[0])*dx+(p[1]-f[1])*dz)/l));if(Math.hypot(p[0]-f[0]-dx*u,p[1]-f[1]-dz*u)<.26)m|=1<<i}return m});r.max=r.reduce((a,b)=>a|b,0);jc.set(k,r);return r};
const W=i=>0xF<<(i*4);const REST=W(5)|W(6)|W(7),SEM=W(4),NAO=W(3),SUL=[W(0),W(1),W(2)];
const over=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
// 1 certa · 2 plain · 3 com palavra do sul · 4 com NUNCA · 0 nada
const diz=q=>{if(q&REST)return 0;const nao=!(q&NAO),sem=!(q&SEM);if(nao&&sem)return 4;const sul=SUL.some(w=>!(q&w));if(nao)return 0;if(sul)return sem?3:0;return sem?1:2};
const firme=q=>(q&NAO)!==0&&[...SUL,NAO].every(w=>{let n=0,m=(q&w)>>>0;while(m){n+=m&1;m>>>=1}return n>=2});
const FB=v=>[v[0]-.4,v[1]-.4,v[0]+.4,v[1]+.4];
const mkF=()=>[ri(-12,13)/2,-ri(2,32)/2];
const mkL=()=>{const x=ri(-12,12)/2,z=-ri(2,32)/2,L=pick([2.5,3,3.5,4]);return R()<.6?[x-.07,z-L/2,x+.07,z+L/2]:[x-L/2,z-.07,x+L/2,z+.07]};
const mkP=()=>{const n=pick([4,5]),w=pick([1.4,1.6,1.8]),v=R()<.7,x=ri(-12,12)/2,z=-ri(2,32)/2,T=(n-1)*1.5+w;return Array.from({length:n},(_,k)=>{const a=-T/2+k*1.5;return v?[x-.15,z+a,x+.15,z+a+w]:[x+a,z-.15,x+a+w,z+.15]})};
const PB=p=>{const a=p[0],b=p.at(-1);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]};
const FX=[PAT,[-.6,-18,4.4,-16],[-8,-11.7,-6.2,-8.3],[6,-.9,8,0],[3.4,-1.4,5.8,0]];
const ok=g=>{const bs=[...g.f.map(FB),...g.c.map(FB),...g.l,...g.p.map(PB)];for(let i=0;i<bs.length;i++){const b=bs[i];if(b[0]<-7||b[2]>7.2||b[1]<-17.4||b[3]>-.6||FX.some(o=>over(o,b,.8)))return false;for(let j=0;j<i;j++)if(over(b,bs[j],.85))return false}return true};
const gera=()=>{for(let k=0;k<4e4;k++){const g={f:[],c:[],l:[],p:[]};let bad=false;for(const[key,n,mk]of[['p',3,mkP],['l',2,mkL],['f',4,mkF],['c',1,mkF]]){for(let i=0;i<n&&!bad;i++){let t=0;for(;;){g[key].push(mk());if(ok(g))break;g[key].pop();if(++t>60){bad=true;break}}}if(bad)break}if(!bad)return g}return null};
export function avalia(g){
  const F=[...g.f,...g.c],J=F.map(corpo),fix=F.map(f=>mask(PAT,f)|mask(DEG,f)),L=g.l.map(l=>F.map(f=>mask(l,f))),P=g.p.map(p=>p.map(b=>F.map(f=>mask(b,f))));
  const sol=[];let plain=0,sul=0,nunca=0,esc=0,estados=0,quase=0;const claros=[],a=new Int32Array(5);
  for(let i=0;i<P[0].length;i++)for(let j=0;j<P[1].length;j++)for(let k=0;k<P[2].length;k++)for(let lm=0;lm<4;lm++){
    for(let f=0;f<5;f++)a[f]=~(fix[f]|P[0][i][f]|P[1][j][f]|P[2][k][f]|(lm&1?0:L[0][f])|(lm&2?0:L[1][f]));
    const nl=(lm&1)+(lm>>1);
    for(let c=0;c<2;c++){const on=4+c;for(let x=-1;x<on;x++)for(let y=x<0?on:x+1;y<=on;y++){
      const nr=x<0?0:y===on?1:2;if(nr+nl>2)continue;estados++;
      let u=0,v=0;for(let f=0;f<on;f++)if(f!==x&&f!==y){u|=a[f];v|=a[f]&~J[f].max}
      if(!c)for(let w=0;w<8;w++)if(!(u&W(w)))esc|=1<<w;
      if(!c&&!lm&&x<0&&u===-1)claros.push([i,j,k]);
      const d0=diz(u);if(d0===4)nunca++;
      if(v&REST)continue;
      let n1=0,nf=0;for(let p=0;p<POS.length;p++){let q=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)q|=a[f]&~J[f][p];const d=diz(q);if(d===1){n1++;if(firme(q))nf++}else if(d===2)plain++;else if(d===3)sul++}
      if(d0===2)plain+=5;if(d0===3)sul+=5;if(d0===1&&!n1)quase++;
      if(n1)sol.push([i,j,k,lm,c,x,y===on?-1:y,n1,nf]);
    }}}
  return{sol,plain,sul,nunca,quase,estados,claros,leg:[...Array(8)].filter((_,w)=>esc&(1<<w)).length};
}
// a constelação: o leste
const EX=7.93,LG=3.3*.45;
const gemas=(g,z0)=>{const F=[...g.f,...g.c];const tap=(b,f)=>{let m=0;for(let i=0;i<7;i++)if(hit(b,f[0],f[1],EX,z0+LG*(i/6-.5)*.94))m|=1<<i;return m};
  const fix=F.map(f=>tap(PAT,f)|tap(DEG,f)),L=g.l.map(l=>F.map(f=>tap(l,f))),P=g.p.map(p=>p.map(b=>F.map(f=>tap(b,f))));const out=new Set();
  for(let i=0;i<P[0].length;i++)for(let j=0;j<P[1].length;j++)for(let k=0;k<P[2].length;k++)for(let lm=0;lm<4;lm++)for(let c=0;c<2;c++){const on=4+c;for(let x=-1;x<on;x++)for(let y=x<0?on:x+1;y<=on;y++){const nr=x<0?0:y===on?1:2;if(nr+(lm&1)+(lm>>1)>2)continue;let u=0;for(let f=0;f<on;f++)if(f!==x&&f!==y)u|=127&~(fix[f]|P[0][i][f]|P[1][j][f]|P[2][k][f]|(lm&1?0:L[0][f])|(lm&2?0:L[1][f]));if(!u)out.add([i,j,k,lm,c,x,y===on?-1:y].join())}}return out};
const ZG=[];for(let z=-2;z>=-14.6;z-=.7)ZG.push(+z.toFixed(1));
const acha=(g,z)=>{const kz=z.slice(0,7).join();const r=ZG.map(q=>({z:q,s:gemas(g,q)})).filter(o=>o.s.size>=8&&!o.s.has(kz)).sort((a,b)=>a.s.size-b.s.size);for(const a of r)for(const b of r)if(Math.abs(a.z-b.z)>=2.6){return[a,b].map(o=>[o.z,o.s.size])}return null};
const nota=r=>{const b=r.sol.find(x=>x[8]===POS.length)??r.sol.slice().sort((p,q)=>(q[7]+q[8])-(p[7]+p[8]))[0];if(!b)return -100+Math.min(6,r.nunca)*3+r.leg*3+Math.min(20,r.quase)-Math.min(20,r.plain)*.3;
 const dist=r.claros.length?Math.max(...r.claros.map(a=>a.filter((v,i)=>v!==b[i]).length*8+a.reduce((t,v,i)=>t+Math.min(2,Math.abs(v-b[i])),0))):-15;
 const nr=(b[5]>=0)+(b[6]>=0),nl=(b[3]&1)+(b[3]>>1);
 return (b[7]+b[8]*2)/POS.length*33-(r.sol.length-1)*5-Math.min(40,r.plain)*1.5-Math.min(40,r.sul)*1.5+(nl===1?14:0)+(b[4]?14:0)+(nr===1?8:0)+(nr+nl===2?10:0)+Math.min(8,r.nunca)*.5+r.leg*3+dist*1.2};
let best=null,cur=null,cn=-1e9,parado=0,it=0;const T0=Date.now(),fins=[];
const mut=g=>{const h=JSON.parse(JSON.stringify(g));const key=pick(['f','c','l','p','f','p']);const i=ri(0,h[key].length-1);const q=h[key][i];
  if(R()<.45){const d=[pick([-.5,0,.5]),pick([-.5,0,.5])];const mv=o=>o.length===2?[o[0]+d[0],o[1]+d[1]]:[o[0]+d[0],o[1]+d[1],o[2]+d[0],o[3]+d[1]];h[key][i]=key==='p'?q.map(mv):mv(q)}
  else h[key][i]=key==='p'?mkP():key==='l'?mkL():mkF();return ok(h)?h:null};
const rd=o=>JSON.stringify(o,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v);
while(Date.now()-T0<secs*1000){it++;
  if(!cur||parado>7000){if(cur)fins.push(cn.toFixed(0));cur=gera();if(!cur)continue;cn=nota(avalia(cur));parado=0;continue}
  parado++;const h=mut(cur);if(!h)continue;const r=avalia(h),n=nota(r);
  if(n>=cn||R()<Math.exp((n-cn)/2)){if(n>cn)parado=0;cur=h;cn=n;
    const z=r.sol[0];if(r.sol.length===1&&z[8]===POS.length&&!r.plain&&!r.sul&&r.leg===8&&r.claros.length){const gm=acha(h,z);const nn=n+(gm?30:0);if(!best||nn>best.n){best={n:nn,g:h,sol:z,nunca:r.nunca,claros:r.claros,gm,estados:r.estados};console.log(rd(best))}}}
}
console.log('#fim',it,fins.join(' '));
