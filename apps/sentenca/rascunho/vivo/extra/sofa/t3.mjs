import {abre} from './base.mjs'; import {createRequire} from 'node:module';
// uso: t3.mjs <caso> ; cada caso num navegador só
const caso=process.argv[2]; const o=await abre({w:800,h:450,flags:['nota5','licenca5dado','licenca5','sofa5',...(caso==='palavra'?[]:[])]}); const {p,est,vai,ate}=o;
const marcos=()=>p.evaluate(()=>Object.keys(window.__mdd.flags()).filter(k=>/^sofa/.test(k)&&window.__mdd.flags()[k]).join(' '));
const olho=(ms,f)=>new Promise(async ok=>{const t=Date.now();let u='';while(Date.now()-t<ms){const e=await est();const k=JSON.stringify([e.lidas.map(x=>x??'-').join(),e.ocupado,e.naParede,e.ajuda,e.presente]);if(k!==u){u=k;console.log(caso,((Date.now()-t)/1000).toFixed(1),k,'z',e.z.toFixed(1))}if(f(e))break;await p.waitForTimeout(200)}ok()});
await vai(7.1,-9.6,9,-9.6,-.02); console.log(caso,'pronto',await ate(e=>e.pronto,25000)); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(300);
if(caso==='lembrar'){await o.escreve('voce lembrar');await olho(30000,e=>e.naParede&&!e.ocupado);await vai(6,-8,9,-7.2,-.05);await p.waitForTimeout(600);await p.screenshot({path:'lembrar.png'});}
if(caso==='letras'){const L=[[[-.1,.15],[-.1,-.15],[.1,-.15]],[[-.1,-.15],[0,.15],[.1,-.15]]];for(let k=0;k<2;k++){const pts=[];for(let j=1;j<L[k].length;j++)for(let t=0;t<=1;t+=.05)pts.push([L[k][j-1][0]+(L[k][j][0]-L[k][j-1][0])*t,L[k][j-1][1]+(L[k][j][1]-L[k][j-1][1])*t]);await o.risca(k,pts)}await olho(60000,e=>e.ajuda===null);}
if(caso==='palavra'){await o.escreve('voce quem');await olho(24000,e=>e.naParede&&!e.ocupado);await vai(-3,-9,9,-7,-.05);await olho(20000,()=>false);await p.screenshot({path:'palavra1.png'});await vai(6,-7.6,9,-7,-.12);await olho(5000,()=>false);await p.screenshot({path:'palavra2.png'});}
if(caso==='sai'){await p.waitForTimeout(500);await vai(8.2,-16,12,-16,0);await olho(12000,e=>!e.presente);}
console.log(caso,'marcos',await marcos(),'pensa',await p.evaluate(()=>window.__mdd.state().thought??'')); await o.b.close();
