import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const { SALA } = lerSala('c5quemvemla'); const L=SALA.lugares;
const RODA=[[0,0],[.6,.35],[-.55,.4],[.35,-.6],[-.45,-.55]];
const IDS=Object.keys(L);
export const dseg=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1]];const k=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2||1)));return Math.hypot(p[0]-a[0]-k*d[0],p[1]-a[1]-k*d[1])};
// distancia segmento-retangulo por amostra
const dr=(a,b,r)=>{let m=9;for(let i=0;i<=160;i++){const x=a[0]+(b[0]-a[0])*i/160,z=a[1]+(b[1]-a[1])*i/160;m=Math.min(m,Math.hypot(Math.max(r[0]-x,0,x-r[2]),Math.max(r[1]-z,0,z-r[3])))}return m};
const W=+(process.argv[2]||1.5),WF=+(process.argv[3]||1.95),D=.3;
const obj={};
for(const l of IDS){const [x,z,nx,nz]=L[l].pedra;const w=(L[l].fixa?WF:W)/2;obj['pedra'+l]=nz?[x-w,z-D/2,x+w,z+D/2]:[x-D/2,z-w,x+D/2,z+w]}
for(const l of [1,3,4]){const [x,z]=L[l].p;obj['banco'+l]=[x-.23,z-.23,x+.23,z+.23]}
const A=SALA.alavanca;obj.alav=[A[0]-.2,A[1]-.2,A[0]+.2,A[1]+.2];
const B=SALA.biombo;obj.biombo=[B.x-.1,B.z0,B.x+.4,B.z1];const m=SALA.dela.muro;obj.muro=m;
const uso=['1-4','4-2','5-3','3-0','2-0'];
for(const [n,r] of Object.entries(obj)){const o=[];for(const a of IDS)for(const b of IDS)if(a!==b){let m=9,m0=dr(L[a].p,L[b].p,r);for(const u of RODA)for(const v of RODA)m=Math.min(m,dr([L[a].p[0]+u[0],L[a].p[1]+u[1]],[L[b].p[0]+v[0],L[b].p[1]+v[1]],r));if(m<.25)o.push(`${a}-${b}${uso.includes(a+'-'+b)?'*':''}:${m0.toFixed(2)}/${m.toFixed(2)}`)}console.log(n,r.map(v=>+v.toFixed(2)).join(),'|',o.join('  '))}
