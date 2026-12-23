import { empurrao } from '/home/user/dungeon-depths/apps/sentenca/src/scene/entaoRegra.js';
import { dados, desliza } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const R=0.22,P=(id,x,z,tipo='marco',y=0)=>({id,x,y,z,tipo});
const r=dados(5);let c=0,tot=0;
for(let k=0;k<4000;k++){
 const paradas=[];while(paradas.length<7){const p=P('abcdefg'[paradas.length],Math.round(r()*20)/2,Math.round(r()*20)/2,'marco',r()<0.1?0.5:0);if(!paradas.some(q=>q.x===p.x&&q.z===p.z))paradas.push(p)}
 const polido=Array.from({length:4},()=>{const[x,z]=[r()*6-1,r()*6-1];return[x,z,x+3+r()*6,z+3+r()*6,0]});
 const solidos=Array.from({length:3},()=>{const[x,z]=[r()*10,r()*10];return[x,r()<0.3?0.5:0,z,x+0.3+r(),2,z+0.3+r()]});
 const S={R,paradas,polido,solidos};
 for(const[a,b]of[['a','b'],['b','c'],['d','e'],['f','g']]){
  const j=empurrao(paradas,polido,solidos,a,b,R),m=desliza(S,a,b);
  if((!j&&!m)||(j&&m&&j.id===m.id&&Math.abs(j.m-m.m)<1e-6))continue;
  tot++; const F=d=>desliza({...S,R:R+d/0.95,polido:polido.map(([x0,z0,x1,z1,y])=>[x0+d,z0+d,x1-d,z1-d,y])},a,b)?.id??null;console.log('folga+',F(0.012),'folga-',F(-0.012));if(c++<30){console.log(k,a,b,'jogo',j,'modelo',m);console.log('  ',paradas.map(p=>`${p.id}(${p.x},${p.z},${p.y})`).join(' '));console.log('  pol',polido.map(p=>p.map(v=>+v.toFixed(2)).join(',')).join(' | '));console.log('  sol',solidos.map(p=>p.map(v=>+v.toFixed(2)).join(',')).join(' | '))}
 }}
console.log('total',tot);
