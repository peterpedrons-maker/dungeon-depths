const g=14,R=.22,B=[[-7,2,-5.4,10.1,2.5,-4.2],[7.84,2.5,-5.06,8.36,4.5,-4.54],[9.29,2.5,-5.06,9.81,4.5,-4.54]],C=[9.2,2.5,-5.15,9.9,4.5,-4.45];
const d2=(b,c)=>{let q=0;for(let a=0;a<3;a++)q+=(c[a]-Math.max(b[a],Math.min(b[a+3],c[a])))**2;return q};
const eye=[8.3,1.6,-6.2],M=[9.55,3.5,-4.8];const L=Math.hypot(...M.map((v,i)=>v-eye[i]));
for(const k of [.5,.05]){const p0=eye.map((v,i)=>v+(M[i]-v)/L*k);p0[1]=Math.min(p0[1],eye[1])-.1;
 let melhor=null;for(const y of [2.6,3,3.5,4.1,4.4])for(const [x,z] of [[9.55,-4.8],[9.2,-5.15],[9.25,-5.1],[9.85,-5.1]])for(let sp=6;sp<13;sp+=.25)for(const al of [0,1]){
  const X=Math.hypot(x-p0[0],z-p0[2]),Y=y-p0[1],v2=sp*sp,D=v2*v2-g*(g*X*X+2*Y*v2);if(D<0)continue;const th=Math.atan((v2+(al?1:-1)*Math.sqrt(D))/(g*X));let vy=sp*Math.sin(th);const vh=sp*Math.cos(th),c=[...p0];
  for(let i=0;i<400;i++){vy-=g/120;c[0]+=vh*(x-p0[0])/X/120;c[1]+=vy/120;c[2]+=vh*(z-p0[2])/X/120;if(d2(C,c)<R*R){melhor??=[k,y,x,z,sp,al,c.map(v=>+v.toFixed(2)),+Math.hypot(vh,vy).toFixed(1)];(globalThis.n??={})[k]=(n[k]??0)+1;break}if(c[1]<0||B.some(b=>d2(b,c)<(R*.96)**2))break}}
 console.log(k,p0.map(v=>v.toFixed(2)).join(),melhor,globalThis.n?.[k]??0)}
