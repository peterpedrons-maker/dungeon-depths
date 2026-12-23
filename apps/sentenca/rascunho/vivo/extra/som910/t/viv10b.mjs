import {abre} from './viv.mjs';
setTimeout(()=>{console.log('TEMPO');process.exit(1)},130000).unref();
const o=await abre('encosta',['nota5','licenca5dado','licenca5','sofa5']); const {p,vai,ate,espera,fase,escreve}=o;
fase('0 entrada'); await vai(-1.5,-9.2,9,-8.5,-.03); console.log('pronto',await ate(()=>window.__c5sofa().pronto,30000));
fase('1 '+process.argv[2]); await vai(7.1,-9.6,9,-9.6,-.02); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(500);
await escreve(process.argv[2]); console.log('leu',await ate(()=>window.__c5sofa().ocupado,20000),'acabou',await ate(()=>!window.__c5sofa().ocupado&&!window.__c5sofa().pend,45000)); await espera(800);
if(process.argv[3]){fase('2 vai embora: a palavra'); await vai(2.6,-8.4,9,-7.4,-.04); console.log('palavra',await ate(()=>window.__c5sofa().escreveu&&!window.__c5sofa().ocupado,45000));}
o.diz(); console.log('ERROS',o.erros.length,o.erros.slice(0,3)); await o.b.close(); process.exit(0);
