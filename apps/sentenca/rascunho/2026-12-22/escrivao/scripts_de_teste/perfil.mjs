import { carrega, repouso } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/'); const g = await m.preloadScribeRig(); const {X}=await repouso(m);
let mesh; g.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name!=='Chave')mesh??=o});
const P=mesh.geometry.attributes._pano; const G={};
for(let i=0;i<P.count;i++){const k=P.getX(i); const a=Math.atan2(X[i*3],X[i*3+2])*180/Math.PI; const r=Math.hypot(X[i*3],X[i*3+2]); for(const [n,c] of [['frente',0],['lado',90],['costas',180]]) if(Math.abs(Math.abs(a)-c)<14&&(k==4||k==9||k==10&&X[i*3+1]<1.75)) (G[n+k]??=new Set()).add((Math.round(r*100)+'').padStart(2,'0')+':'+(X[i*3+1]*100).toFixed(0));}
for(const k in G)console.log(k,[...G[k]].sort().join(' '));
