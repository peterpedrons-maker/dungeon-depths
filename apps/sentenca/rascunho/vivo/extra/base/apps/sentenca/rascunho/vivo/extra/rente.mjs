import { desliza, salaDe, lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const {SALA:B}=lerSala('c5escorregao');const S=salaDe(B);S.solidos.push([5.35,0,-15,6.45,1.5,-13]);
const mais={...S,R:S.R+0.05,polido:S.polido.map(([a,b,c,d,y])=>[a+0.05,b+0.05,c-0.05,d-0.05,y])};
for(const a of S.paradas)for(const b of S.paradas){if(a===b)continue;const m=desliza(S,a.id,b.id),n=desliza(mais,a.id,b.id);if((m?.id)!==(n?.id))console.log('forma',a.id,b.id,m?.id,n?.id);
 const D=Math.hypot(b.x-a.x,b.z-a.z);if(m)for(const c of S.paradas)if(c!==a&&c!==b){const l=Math.abs((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/D;if(Math.abs(l-0.3)<0.05){const s=((c.x-a.x)*(b.x-a.x)+(c.z-a.z)*(b.z-a.z))/D;console.log('lado',a.id,b.id,'->',m.id,'c',c.id,l.toFixed(3),'s',s.toFixed(2),'de',D.toFixed(2))}}}
