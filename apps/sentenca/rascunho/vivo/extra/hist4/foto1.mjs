import {abre,F,D} from './praca.mjs';
const {b,page,vai}=await abre([...F,'conto1','conto2','conto3','conto4','cidade6'],{w:1280,h:720});
await page.addStyleTag({content:'#root *{visibility:hidden!important} #root canvas{visibility:visible!important}'});
await page.evaluate(()=>{window.__conta.para=true});await vai(5.3,-51.5,9.45,2.05,-51.5);await page.waitForTimeout(1500);await page.screenshot({path:D+'praca_quatro_desenhos.png'});console.log('ok');
await b.close();
