import {abre} from './base.mjs'; const o=await abre({w:1280,h:720}); const {p,vai,ate}=o; const f=n=>p.screenshot({path:process.env.S+'/cega10/'+n+'.png'});
await vai(-3,-8,9,-9,-.03); await p.waitForTimeout(900); await f('1_de_longe');
await vai(5.6,-9.4,9,-9.4,-.02); await p.waitForTimeout(700); await f('2_chegando');
console.log('pronto',await ate(e=>e.pronto,25000)); await p.waitForTimeout(1200); await vai(6,-9,9,-8,-.04); await p.waitForTimeout(700); await f('3_depois'); await p.waitForTimeout(3000); await vai(5.2,-9.6,9,-9,-.02); await p.waitForTimeout(600); await f('4_depois_de_novo'); await o.b.close();
