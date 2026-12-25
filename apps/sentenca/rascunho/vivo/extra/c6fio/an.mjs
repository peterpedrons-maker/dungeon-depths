import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
import { tapa, simbolos } from '/home/user/dungeon-depths/apps/sentenca/src/scene/sombraRegra.js';
export const S = lerSala6('c6vistacansada');
export const PAT = S.patamar.rect, DEG = S.patamar.degraus, dp = (DEG.xLow - PAT[2]) / DEG.n;
export const FIXAS = [PAT, ...Array.from({length:DEG.n},(_, k)=>({r:[PAT[2]+k*dp,PAT[1],PAT[2]+(k+1)*dp,PAT[3]],y:S.patamar.y-((k+1)*S.patamar.y)/(DEG.n+1)})).filter(d=>d.y>=1.45).map(d=>d.r)];
export const LAM = S.laminas.map(l=>l.eixo==='x'?[l.c-0.07,l.de,l.c+0.07,l.ate]:[l.de,l.c-0.07,l.ate,l.c+0.07]);
export const frio = S.fogos.findIndex(f=>!f.aceso);
// sombra exata de uma caixa na parede x=wx: [z0,z1] ou null
export function sombra(r,f,wx){
  const d=Math.sign(wx-f[0]); const xs=[r[0],r[2]].map(x=>(x-f[0])*d).sort((a,b)=>a-b);
  const D=Math.abs(wx-f[0]); if(xs[1]<=1e-6||xs[0]>=D) return null;
  const pr=[]; for(const x of [Math.max(xs[0],1e-6),Math.min(xs[1],D)]) for(const z of [r[1],r[3]]) pr.push(f[1]+(z-f[1])*D/x);
  return [Math.min(...pr),Math.max(...pr)];
}
export const cfgs=(()=>{const o=[];const idx=S.biombos.reduce((a,b)=>a.flatMap(v=>b.paradas.map((_,i)=>[...v,i])),[[]]);
for(const b of idx)for(const c of [false,true]){const al=[...LAM.map((_,i)=>`l${i}`),...S.fogos.map((_,i)=>`f${i}`).filter((_,i)=>c||i!==frio)];
for(const r of [[],...al.map(a=>[a]),...al.flatMap((a,i)=>al.slice(i+1).map(q=>[a,q]))]) o.push({b,c,r});}return o;})();
export function claros(k,wx,A,B,T=S){ // intervalos à luz em [A,B]
  const cx=[...FIXAS,...LAM.filter((_,i)=>!k.r.includes(`l${i}`)),...k.b.map((v,i)=>T.biombos[i].paradas[v])];
  let lit=[];
  T.fogos.forEach((f,i)=>{ if((i===frio&&!k.c)||k.r.includes(`f${i}`))return;
    const sh=cx.map(r=>sombra(r,f.p,wx)).filter(Boolean).sort((a,b)=>a[0]-b[0]); let z=A;
    for(const [a,b] of sh){ if(a>z) lit.push([z,Math.min(a,B),f.id]); z=Math.max(z,b); if(z>=B)break;} if(z<B)lit.push([z,B,f.id]);});
  lit=lit.filter(q=>q[1]>q[0]).sort((a,b)=>a[0]-b[0]); const u=[]; for(const q of lit){const l=u[u.length-1]; if(l&&q[0]<=l[1]){l[1]=Math.max(l[1],q[1]); if(!l[2].includes(q[2]))l[2]+='+'+q[2];} else u.push([...q]);} return u;
}
export const nome=k=>`${k.b.map(v=>v+1).join('-')}${k.c?' frio':''} ${k.r.map(q=>q[0]==='l'?S.laminas[+q[1]].id:S.fogos[+q[1]].id).join('+')}`;
