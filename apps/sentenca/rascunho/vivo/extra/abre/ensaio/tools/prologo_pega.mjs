// A PEGA DO DADO no prólogo (DESIGN.md §265; ui/conto/maoviva.ts `DE_LADO`): node tools/prologo_pega.mjs [sementes, ex.: 3,4]
// acha a pega: polegar, indicador e médio encostam no dado sem entrar nele; os outros dois dobram sem encostar
const G=Math.PI/180, C=(g)=>Math.cos(g*G), S=(g)=>Math.sin(g*G);
const vez=(m,v)=>[0,1,2].map(r=>m[0][r]*v[0]+m[1][r]*v[1]+m[2][r]*v[2]);
const J=(a,b)=>[vez(a,b[0]),vez(a,b[1]),vez(a,b[2])];
const gx=g=>[[1,0,0],[0,C(g),S(g)],[0,-S(g),C(g)]], gy=g=>[[C(g),0,-S(g)],[0,1,0],[S(g),0,C(g)]], gz=g=>[[C(g),S(g),0],[-S(g),C(g),0],[0,0,1]];
const giro=(a,b,c=0)=>J(gx(a),J(gz(c),gy(b)));
const T=(m)=>[0,1,2].map(c=>[0,1,2].map(r=>m[r][c])); // transposta
const BASE=[[0.345,-0.03,0],[0.118,0.03,0.02],[-0.115,0,0.015],[-0.335,-0.1,0]], OSSO=[[0.46,0.28,0.2],[0.5,0.32,0.21],[0.46,0.3,0.21],[0.36,0.21,0.18]], GR=[0.124,0.128,0.121,0.104];
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u), dd=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const dedo=(i,[a1,a2,a3,ab])=>{const p=[BASE[i]];let g=0;[a1,a2,a3].forEach((d,k)=>{g+=d;const c=p[k],l=OSSO[i][k]-(k===2?GR[i]*.55:0);p.push([c[0]+S(ab)*C(g)*l,c[1]+C(g)*C(ab)*l,c[2]+S(g)*l]);});return p;};
const ca=(q,h)=>{const d=q.map(x=>Math.abs(x)-h);return Math.hypot(...d.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...d));};
const segdist=(a,b,c,d)=>{let m=9;for(let u=0;u<=1;u+=.25)for(let v=0;v<=1;v+=.25)m=Math.min(m,dd(mix(a,b,u),mix(c,d,v)));return m;};
function acha(M,D,h,seed,ini){
  const R=J(T(M),D); const Ri=T(R); const loc=(q,p)=>vez(Ri,[q[0]-p[0],q[1]-p[1],q[2]-p[2]]);
  const base=[0.29,-0.66,0.1];
  const custo=(x,det)=>{
    const p=x.slice(0,3), F=[0,1,2,3].map(i=>x.slice(3+i*4,7+i*4)), P=[x.slice(19,22),x.slice(22,25),x.slice(25,28)];
    let e=0; const o={pen:0,toque:[]};
    const ds=F.map((f,i)=>dedo(i,f));
    const rs=[1.12,1.03,.93,.82];
    const all=ds.map((d,i)=>({p:d,r:rs.map(k=>k*GR[i])})); all.push({p:[base,...P],r:[.17,.148,.138,.122]});
    all.forEach((d,i)=>{ for(let k=0;k<3;k++)for(let u=0;u<1.001;u+=.125){const q=mix(d.p[k],d.p[k+1],u),r=(d.r[k]+(d.r[k+1]-d.r[k])*u)+.012;const s=ca(loc(q,p),h)-r;if(s<0){e+=60*s*s+1.2*-s;o.pen=Math.max(o.pen,-s-.012);}}
      const t=d.p[3],s=ca(loc(t,p),h)-d.r[3]-.004; if(i<2||i===4){e+=14*s*s;o.toque.push(+s.toFixed(3));} });
    // a palma
    for(let a=-.4;a<=.4;a+=.2)for(let b=-.8;b<=.02;b+=.2){const s=ca(loc([a,b,.17],p),h);if(s<.03){e+=20*(.03-s)**2+ (.03-s);o.pen=Math.max(o.pen,-s);}}
    // o polegar de um lado, os dedos do outro
    const dp=mix(ds[0][3],ds[1][3],.5), m=mix(dp,P[2],.5); e+=3.2*dd(m,p)**2;
    // os ossos do polegar não esticam
    e+=30*((dd(base,P[0])-.45)**2+(dd(P[0],P[1])-.43)**2+(dd(P[1],P[2])-.34)**2);
    const v1=P[0].map((c,k)=>c-base[k]),v2=P[1].map((c,k)=>c-P[0][k]),v3=P[2].map((c,k)=>c-P[1][k]);const cs=(a,b)=>(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/Math.hypot(...a)/Math.hypot(...b);
    e+=1.6*Math.max(0,.62-cs(v1,v2))**2*4+1.6*Math.max(0,.8-cs(v2,v3))**2*4;
    // dedo não entra em dedo
    for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)for(let a=0;a<3;a++)for(let b=0;b<3;b++){const s=segdist(all[i].p[a],all[i].p[a+1],all[j].p[b],all[j].p[b+1])-(i<3&&j===i+1&&a===0&&b===0?.17:(all[i].r[a+1]+all[j].r[b+1])*.92);if(s<0)e+=25*s*s;}
    // o jeito natural: perto do começo; a ponta dobra uns 60% do meio; os vizinhos dobram parecido
    F.forEach((f,i)=>{f.forEach((v,k)=>{const n=ini[3+i*4+k];e+=(k===3?.0016:.00006)*(v-n)**2;});e+=.0002*(f[2]-.6*f[1])**2;for(const v of f.slice(0,3))if(v<4)e+=.002*(v-4)**2;if(f[0]>88)e+=.002*(f[0]-88)**2;if(f[1]>105)e+=.002*(f[1]-105)**2;});
    e+=.00012*(F[0][0]-F[1][0])**2+.00012*(F[0][1]-F[1][1])**2;
    // (o polegar toca a metade de baixo da face, para as pintas e o topo ficarem à vista)
    const l=loc(P[2],p);e+=.9*(Math.max(0,l[1]/h+.25))**2;
    if(det)return{e,...o,l:l.map(c=>+(c/h).toFixed(2))};return e;};
  let s=seed;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;}; let best=[...ini],bc=custo(best),cur=best,cc=bc;const N=26000;
  for(let n=0;n<N;n++){const T0=.05*(1-n/N)**2+1e-6,k=1-.93*n/N;const y=[...cur];const c=1+Math.floor(rnd()*3);for(let q=0;q<c;q++){const i=Math.floor(rnd()*28);y[i]+=(rnd()+rnd()-1)*(i<3||i>18?.16:(i-3)%4===3?5:26)*k;}
    const e=custo(y);if(e<cc||rnd()<Math.exp((cc-e)/T0)){cur=y;cc=e;if(e<bc){best=y;bc=e;}}}
  return{x:best,c:custo(best,true)};}
const ini=[.2,.38,.62, 38,46,26,1, 42,48,28,0, 66,72,40,-2, 74,84,46,-4, .54,-.42,.4, .5,-.2,.82, .34,.1,1.02];
const seeds=process.argv[2]??'3,4';const [M,D,h]=[J(gz(40),J(gy(-58),gx(-6))),giro(27,-32),.36];
let m=null;for(const s of seeds.split(',')){const r=acha(M,D,h,+s*7919,ini);if(!m||r.c.e<m.c.e)m=r;}
const f=(a)=>'['+a.map(v=>+v.toFixed(3)).join(', ')+']';const x=m.x;
console.log(JSON.stringify(m.c));console.log(' p',f(x.slice(0,3)));console.log(' dedos ['+[0,1,2,3].map(i=>'['+x.slice(3+i*4,7+i*4).map(v=>+v.toFixed(1)).join(', ')+']').join(', ')+']');console.log(' pol ['+[19,22,25].map(i=>f(x.slice(i,i+3))).join(', ')+']');
