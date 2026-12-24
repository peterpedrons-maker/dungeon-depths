import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const { SALA } = lerSala('c5quemvemla'); const L=SALA.lugares;const IDS=Object.keys(L);
const RODA=[[0,0],[.6,.35],[-.55,.4],[.35,-.6],[-.45,-.55]];
const ds=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1]];const k=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2||1)));return Math.hypot(p[0]-a[0]-k*d[0],p[1]-a[1]-k*d[1])};
const cam=[];for(const a of IDS)for(const b of IDS)if(a<b)for(const u of RODA)for(const v of RODA)cam.push([[L[a].p[0]+u[0],L[a].p[1]+u[1]],[L[b].p[0]+v[0],L[b].p[1]+v[1]]]);
export const dCam=(p)=>Math.min(...cam.map(([a,b])=>ds(p,a,b)));
const cam0=[];for(const a of IDS)for(const b of IDS)if(a<b)cam0.push([L[a].p,L[b].p]);
export const dCam0=(p)=>Math.min(...cam0.map(([a,b])=>ds(p,a,b)));
const P=Object.fromEntries(SALA.paradas.map(p=>[p.id,p.p]));
export const dFx=(p)=>Math.min(...SALA.faixas.map(([a,b])=>ds(p,P[a],P[b])))-.45;
const pedras=IDS.map(l=>L[l].pedra);
if(process.argv[2]==='mapa'){ // . livre de tudo (r .35) ; o = só fora do caminho central; # caminho ; = faixa ; P pedra
 console.log('      '+Array.from({length:37},(_,i)=>{const x=-9+i*.5;return x%2===0?String(Math.abs(x)):' '}).join(''));
 for(let z=0;z>=-22;z-=.5){let s=z.toFixed(1).padStart(5)+' ';for(let x=-9;x<=9;x+=.5){const p=[x,z];s+=pedras.some(q=>q[3]?Math.abs(x-q[0])<1&&Math.abs(z-q[1])<.3:Math.abs(z-q[1])<.8&&Math.abs(x-q[0])<.3)?'P':dFx(p)<.05?'=':dCam(p)>.4?'.':dCam0(p)>.4?'o':'#'}console.log(s)}
}
if(process.argv[2]==='banco'){
 for(const [n,l,r,mx] of [['a','1',.19,1.5],['c','3',.19,1.5],['d','4',.19,1.5]]){const [px,pz]=L[l].p;const o=[];for(let dx=-mx;dx<=mx;dx+=.05)for(let dz=-mx;dz<=mx;dz+=.05){const p=[px+dx,pz+dz];const m=dCam(p)-r;const sp=Math.min(...pedras.map(q=>q[3]?Math.hypot(Math.max(0,Math.abs(p[0]-q[0])-.98),Math.max(0,Math.abs(p[1]-q[1])-.2)):Math.hypot(Math.max(0,Math.abs(p[1]-q[1])-.8),Math.max(0,Math.abs(p[0]-q[0])-.2))));if(m>.16&&sp>.35)o.push([Math.hypot(dx,dz),dx.toFixed(2),dz.toFixed(2),m.toFixed(2)])}o.sort((a,b)=>a[0]-b[0]);console.log(n,o.slice(0,8).map(q=>q.map((v,i)=>i?v:v.toFixed(2)).join(' ')).join(' | '))}
 const o=[];for(let x=-3;x<=3;x+=.05)for(let z=-11;z<=-5;z+=.05){const p=[x,z];const m=dCam(p)-.24;if(m>.16&&dFx(p)>.3)o.push([Math.hypot(x,z+8),x.toFixed(2),z.toFixed(2),m.toFixed(2),dFx(p).toFixed(2)])}
 o.sort((a,b)=>a[0]-b[0]);console.log('alav',o.slice(0,14).map(q=>q.map((v,i)=>i?v:v.toFixed(2)).join(' ')).join(' | '));
}
if(process.argv[2]==='alav'){const o=[];for(let x=-2.6;x<=2.6;x+=.05)for(let z=-10.6;z<=-5.4;z+=.05){const p=[x,z];if(dFx(p)<.25)continue;const d=Math.hypot(x,z+8);if(d>2.1)continue;let n=0,m=9;for(const [a,b] of cam){const q=ds(p,a,b)-.2;if(q<.16)n++;m=Math.min(m,q)}o.push([n,d,x.toFixed(2),z.toFixed(2),m.toFixed(2)])}o.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);console.log(cam.length,o.slice(0,16).map(q=>`${q[0]} d${q[1].toFixed(2)} (${q[2]},${q[3]}) m${q[4]}`).join(' | '))}
