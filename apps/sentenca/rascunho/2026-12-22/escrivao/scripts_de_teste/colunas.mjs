import { carrega, CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const [,, cena, T, cols='0,3,5,6,7,8,9,10,12'] = process.argv;
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/');
const sc = m.makeScribeRig({ wind: 0 }); await sc.ready; sc.group.scale.setScalar(.92);
const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; let t=0; sc.group.updateMatrixWorld(true); sc.animate(1/60,0,{});
for (let i=1;i<=T*60;i++){ const a=i/60; while(t<a-1e-9){const h=Math.min(1/720,a-t);t+=h;S.pose={};CENAS[cena].f(S,t,h);} sc.group.position.set(S.x,S.y,S.z); sc.group.rotation.y=S.yaw; sc.animate(1/60,t,S.pose); }
const p = sc.tecido(); const f=(F,c)=>{for(let j=0;j<F.M;j++){const k=(j*F.N+c)*3;process.stdout.write(`(${[0,1,2].map(q=>(F.x[k+q]*100).toFixed(0)).join(',')}|${(F.n[k+1]).toFixed(1)}) `);}console.log();};
console.log('banco',S.pose.banco,'z',S.z);
for(const c of cols.split(',').map(Number)){console.log('col',c);process.stdout.write(' A ');f(p.A,c);process.stdout.write(' B ');f(p.B,c);}
