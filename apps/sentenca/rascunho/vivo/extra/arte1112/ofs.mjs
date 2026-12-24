import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const { SALA } = lerSala('c5quemvemla'); const L=SALA.lugares;const IDS=Object.keys(L);
console.log(JSON.stringify(L),SALA.alavanca,JSON.stringify(SALA.biombo));
const RODA=[[0,0],[.6,.35],[-.55,.4],[.35,-.6],[-.45,-.55]];
const dr=(a,b,r)=>{let m=9;for(let i=0;i<=200;i++){const x=a[0]+(b[0]-a[0])*i/200,z=a[1]+(b[1]-a[1])*i/200;m=Math.min(m,Math.hypot(Math.max(r[0]-x,0,x-r[2]),Math.max(r[1]-z,0,z-r[3])))}return m};
const D=.3;const conta=(r,mostra)=>{let n=0,mm=9;const o=[];for(const a of IDS)for(const d of IDS)if(a!==d)RODA.forEach((u,i)=>RODA.forEach((v,j)=>{const m=dr([L[a].p[0]+u[0],L[a].p[1]+u[1]],[L[d].p[0]+v[0],L[d].p[1]+v[1]],r);mm=Math.min(mm,m);if(m<.16){n++;o.push(a+i+'>'+d+j)}}));if(mostra)console.log(o.join(' '));return [n,mm.toFixed(2)]};
const pd=(x,z,nx,nz,w=1.5)=>nz?[x-w/2,z-D/2,x+w/2,z+D/2]:[x-D/2,z-w/2,x+D/2,z+w/2];
for(const l of IDS){const [x,z,nx,nz]=L[l].pedra;console.log('pedra',l,conta(pd(x,z,nx,nz,L[l].fixa?1.95:1.5),1))}
const [ax,az]=SALA.alavanca;console.log('alav',conta([ax-.2,az-.2,ax+.2,az+.2],1));
const [x4,z4,nx,nz]=L[4].pedra;const res=[];for(let dx=-1.2;dx<=1.2;dx+=.1)for(let dz=-1;dz<=1;dz+=.1){const q=conta(pd(x4+dx,z4+dz,nx,nz));res.push([q[0],+q[1],Math.hypot(dx,dz),dx.toFixed(1),dz.toFixed(1)])}
res.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);console.log('p4',res.slice(0,6).map(r=>r.join(' ')).join(' | '));
const ra=[];for(let dx=-1.2;dx<=1.2;dx+=.1)for(let dz=-1;dz<=1;dz+=.1){const q=conta([ax+dx-.2,az+dz-.2,ax+dx+.2,az+dz+.2]);ra.push([q[0],+q[1],Math.hypot(dx,dz),dx.toFixed(1),dz.toFixed(1)])}
ra.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);console.log('alav',ra.slice(0,6).map(r=>r.join(' ')).join(' | '));
console.log('paradas',JSON.stringify(SALA.paradas));
const rb=[];for(let x=-6;x<=5;x+=.1)for(let z=-12;z<=-6;z+=.1){const h=.17;const q=conta([x-h,z-h,x+h,z+h]);const pp=Math.min(...SALA.paradas.map(p=>Math.hypot(p.p[0]-x,p.p[1]-z)));if(q[0]<=0&&pp>1.2)rb.push([Math.hypot(x-ax,z-az).toFixed(2),x.toFixed(1),z.toFixed(1),q[1],pp.toFixed(1)])}
rb.sort((a,b)=>a[0]-b[0]);console.log(rb.slice(0,14).map(r=>r.join(' ')).join(' | '));
