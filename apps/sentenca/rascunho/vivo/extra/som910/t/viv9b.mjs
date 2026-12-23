import {abre} from './viv.mjs';
setTimeout(()=>{console.log('TEMPO');process.exit(1)},340000).unref();
const o=await abre('bemencerado',['nota5']); const {p,i,vai,ate,espera,fase}=o;
fase('0 os tambores rolam'); await vai(-0.4,-14.9,-.6,-5,0,2); console.log('rolam',await ate(()=>window.__c5encerado().volta<0,60000));
const S=await p.evaluate(()=>window.__c5encerado().SALA); const P=id=>S.paradas.find(q=>q.id===id).p;
const rastro=async ids=>{const [x,z]=P(ids[0]); await vai(-5,-11.6,x,z,-.6); await p.waitForTimeout(500); await p.keyboard.press('5'); await p.keyboard.press('g'); if(await ate(id=>window.__mdd.entao().dado?.ids.join()===id,20000,ids[0])<0)return false; for(let k=1;k<ids.length;k++){await p.evaluate(id=>window.__mdd.entaoEmpurra(id),ids[k]); if(await ate(s=>window.__mdd.entao().dado?.ids.join(' ')===s,20000,ids.slice(0,k+1).join(' '))<0)return false}return true};
const puxa=async()=>{await vai(-5.7,-10.9,-4.95,-10,-.4); await ate(()=>window.__mdd.inv().prompt==='Puxar a alavanca',25000); await p.keyboard.press('e'); return ate(()=>window.__c5encerado().puxada,8000)};
fase('1 o rastro'); console.log('rastro',await rastro(process.argv[2]==='segredo'?S.segredo:S.solucao));
fase('2 a alavanca e o relogio'); console.log('puxa',await puxa());
if(process.argv[2]==='segredo'){console.log('nicho',await ate(()=>window.__c5encerado().nicho,90000)); fase('3 a laje do nicho'); await espera(2500); fase('4 recolhe o dado: a luz morre e a alavanca sobe'); await vai(-1,-11.5,-2,-10,-.6); await p.waitForTimeout(400); await p.keyboard.press('e'); console.log('volta',await ate(()=>!window.__c5encerado().puxada,40000)); await espera(1500);}
else{console.log('resolvida',await ate(()=>window.__c5encerado().resolvida,90000)); fase('3 a porta'); await espera(3000);}
o.diz(); console.log('amb',JSON.stringify((await p.evaluate(()=>window.__mdd.audio())).amb).slice(0,300)); console.log('ERROS',o.erros.length,o.erros.slice(0,3)); await o.b.close(); process.exit(0);
