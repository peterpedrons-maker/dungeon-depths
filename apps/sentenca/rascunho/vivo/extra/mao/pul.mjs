// os ângulos do pulso, o cotovelo procurado. node pul.mjs cena E|D t0 t1 passo
import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
const R='/home/user/dungeon-depths/apps/sentenca/';import {readFileSync} from 'node:fs';
const v=await import(R+'tools/verify_escrivao_mao.mjs');const {CENAS}=await import(R+'tools/escrivao_cenas.mjs');const {carrega}=await import(R+'tools/verify_escrivao_pano.mjs');
const [n,l,a,b,p]=process.argv.slice(2);const M=await carrega(R);const c=Object.entries(CENAS).find(([x])=>x.includes(n))[1];const sc=M.makeScribeRig({});await sc.ready;const e=c.esc??.92;sc.group.scale.setScalar(e);const S={x:0,y:0,z:0,yaw:0,pose:{}};
const w=n=>{let o;sc.group.traverse(b=>b.name.replace(':','')===n&&(o??=b));return sc.group.worldToLocal(new T.Vector3().setFromMatrixPosition(o.matrixWorld)).toArray().map(x=>x.toFixed(3)).join(' ')};
for(let i=1;i<=b*60;i++){const t=i/60;c.f(S,t,1/60);sc.group.position.set(S.x,S.y,S.z);sc.group.rotation.y=S.yaw;sc.animate(1/60,t,S.pose);sc.group.updateMatrixWorld(true);
 if(t>=+a&&i%(+p||3)===0){const P=sc.pulsos?.()[l];const L=l==='L'?'Left':'Right';const g=x=>(x*57.3).toFixed(0).padStart(4);console.log(t.toFixed(2),'cot',w(`mixamorig${L}ForeArm`),'pulso',w(`mixamorig${L}Hand`),'ponta',w(`mao_${l}_12`),P?`dobra ${g(P.dobra.x)} lado ${g(P.lado.x)} giro ${g(P.giro.x)} fi ${g(P.cotovelo.x)} quer ${P.A.map(g)}`:'')}}
process.exit(0)
