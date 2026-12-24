import {abre,F,D} from './praca.mjs';
const {b,page,vai}=await abre([...F,'conto1','conto2','conto3','conto4','cidade6'],{w:1280,h:720});
await page.addStyleTag({content:'#root *{visibility:hidden!important} #root canvas{visibility:visible!important}'});
const t=async(n)=>{await page.waitForTimeout(1500);await page.screenshot({path:D+n+'.png'});console.log(n)};
await vai(3.6,-51.2,9.45,2.6,-51.3);await t('praca_quatro_desenhos');
await page.evaluate(()=>{window.__conta.para=true;window.__conta.dedo(true)});await vai(5.4,-51.4,9.45,2.0,-51.4);await t('dedo');
await b.close();
