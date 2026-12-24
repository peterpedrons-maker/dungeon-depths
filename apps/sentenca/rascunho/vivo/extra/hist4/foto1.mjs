import {abre,F,D} from './praca.mjs';
const {b,page,vai}=await abre([...F,'conto1','conto2','conto3','conto4','cidade6']);
await vai(0,-50.5,9.45,1.9,-50.5);await page.waitForTimeout(2500);await page.screenshot({path:D+'a.png'});
await vai(4.2,-50.5,9.45,2.0,-51.0);await page.waitForTimeout(1500);await page.screenshot({path:D+'b.png'});
await b.close();
