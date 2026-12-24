import {abre} from './viv.mjs';
setTimeout(()=>{console.log('TEMPO');process.exit(1)},100000).unref();
const o=await abre('encosta',['nota5','licenca5dado','licenca5','sofa5']);
for(const [x,z] of [[-5,-8],[1,-6],[3.4,-5],[6.6,-9.4]]){await o.vai(x,z,4.7,-5,0);await o.p.waitForTimeout(3500);console.log(x,z,JSON.stringify((await o.p.evaluate(()=>window.__mdd.audio().amb)).fire))}
console.log('ERROS',o.erros.length);await o.b.close();process.exit(0);
