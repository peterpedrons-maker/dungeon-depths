import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
const R='/home/user/dungeon-depths/apps/sentenca/';
const v=await import(R+'tools/verify_escrivao_mao.mjs'); const {CENAS}=await import(R+'tools/escrivao_cenas.mjs');
const {carrega}=await import(R+'tools/verify_escrivao_pano.mjs');
v.poeThree(T); const M=await carrega(R); 
const [nome,l,ts]=[process.argv[2],process.argv[3],process.argv[4].split(',').map(Number)];
const k=Object.keys(CENAS).find(n=>n.includes(nome)); const c=CENAS[k]; const sc=M.makeScribeRig({}); await sc.ready; const esc=c.esc??.92; sc.group.scale.setScalar(esc);
let m; sc.group.traverse(o=>o.isSkinnedMesh&&(m??=o)); const S={x:0,y:0,z:0,yaw:0,pose:{}};
for(let i=1;i<=c.dur*60;i++){const t=i/60;c.f(S,t,1/60);sc.group.position.set(S.x,S.y,S.z);sc.group.rotation.y=S.yaw;sc.animate(1/60,t,S.pose);sc.group.updateMatrixWorld(true);
 if(ts.some(x=>Math.abs(x-t)<1e-6+1/121)){const f=n=>{let o;sc.group.traverse(b=>b.name.replace(":","")===n&&(o??=b));if(!o)return n+"?";const p=sc.group.worldToLocal(new T.Vector3().setFromMatrixPosition(o.matrixWorld));return p.toArray().map(x=>+x.toFixed(3)).join(' ')};
 const L=l==='E'?'Left':'Right',q=l==='E'?'L':'R';console.log(t.toFixed(2),'ombro',f(`mixamorig${L}Arm`),'| cot',f(`mixamorig${L}ForeArm`),'| pulso',f(`mixamorig${L}Hand`),'| i0',f(`mao_${q}_00`),'| i2',f(`mao_${q}_02`),'| a2',f(`mao_${q}_22`),'| pol',f(`mao_${q}_p0`),f(`mao_${q}_p2`),'| hand',sc.hand.position.toArray().map(x=>+x.toFixed(3)).join(' '),'| rest',JSON.stringify(S.pose.restAt),'hold',JSON.stringify(S.pose.holdAt),'laje',S.pose.ledgeY)}}
process.exit(0)
