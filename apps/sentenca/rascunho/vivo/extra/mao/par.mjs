// a Parede Lisa, quadro a quadro. node par.mjs R|L x y primeira t0 t1 passo
import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
const R='/home/user/dungeon-depths/apps/sentenca/';const {carrega}=await import(R+'tools/verify_escrivao_pano.mjs');
const [l,x,y,pr,a,b,p]=process.argv.slice(2);const M=await carrega(R,'src/scene/rooms/maoDela.ts');const g=new T.Group();const ela=M.elaNaMureta(g,{z:0,topo:2.1,x:.15,x0:-6,x1:6,pisa(){}});const sc=ela.rig;await sc.ready;const V=sc.group.position.constructor;
const w=n=>{let o;sc.group.traverse(b=>b.name.replace(':','')===n&&(o??=b));return sc.group.worldToLocal(new T.Vector3().setFromMatrixPosition(o.matrixWorld)).toArray().map(x=>x.toFixed(3)).join(' ')};
let pose;const an=sc.animate;sc.animate=(d,t,q)=>{pose=q;an(d,t,q)};let foi=false,ant;
for(let i=1;i<=b*60;i++){const t=i/60;if(t>1&&!foi)foi=true,ela.cena.fecha(new V(+x,+y,.004),pr==='1',{apaga(){},fala(){}},()=>{});ela.move(1/60,t,new V(+x+.6,1.6,2));sc.group.updateMatrixWorld(true);
 const P=sc.pulsos()[l],q=P.R.clone();const s=ant?2*Math.acos(Math.min(1,Math.abs(q.dot(ant))))*57.3*60:0;ant=q;
 if(t>=+a&&i%(+p||1)===0){const L=l==='L'?'Left':'Right';const f=x=>(x*57.3).toFixed(0).padStart(4);console.log(t.toFixed(3),'x',sc.group.position.x.toFixed(2),'yaw',f(sc.group.rotation.y),'omb',w(`mixamorig${L}Arm`),'cot',w(`mixamorig${L}ForeArm`),'pulso',w(`mixamorig${L}Hand`),`d ${f(P.dobra.x)} l ${f(P.lado.x)} g ${f(P.giro.x)} fi ${f(P.cotovelo.x)} q ${P.A.map(f)} s ${s.toFixed(0)} lean ${pose.lean.toFixed(2)} walk ${pose.walk.toFixed(2)} b ${JSON.stringify(ela.estado().mao)} peso ${pose.punho.peso.toFixed(2)}`)}}
process.exit(0)
