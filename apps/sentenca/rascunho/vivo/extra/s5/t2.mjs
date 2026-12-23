import { abre } from './lib.mjs';
const cel=process.argv[2]==='cel';
const { b,page,i,ate,vai,erros,foto }=cel?await abre(844,390,'ferrugem',{hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'}):await abre();
await vai(0,-5.6,0,1.1,-4.3); await page.waitForTimeout(700);
if(cel){ const el=await page.getByText('AGIR').first().boundingBox().catch(()=>null); console.log('botao',el); if(el) await page.touchscreen.tap(el.x+el.width/2,el.y+el.height/2); else {await foto('cel0'); await page.keyboard.press('e');} }
else await page.keyboard.press('e');
console.log(await ate(()=>window.__mdd.painel().k>=1),await page.evaluate(()=>window.__mdd.painel()));
await page.waitForTimeout(12000);
const T=await page.evaluate(()=>[0,1,8].map(k=>window.__mdd.painel().tela(k))); console.log('teclas px',JSON.stringify(T));
await foto(cel?'cel':'pc');
const toca=async k=>{await page.waitForTimeout(300);const [x,y]=await page.evaluate(k=>window.__mdd.painel().tela(k),k); cel?await page.touchscreen.tap(x,y):await page.mouse.click(x,y); await page.waitForTimeout(500)};
for(const k of [3,6,0]) await toca(k);
console.log(JSON.stringify(await page.evaluate(()=>window.__c5ferro().frase)));
await foto((cel?'cel':'pc')+'_frase');
await toca(8); console.log('gira',await ate(()=>window.__c5ferro().movendo));
await foto((cel?'cel':'pc')+'_anda');
console.log(await ate(()=>!window.__c5ferro().movendo&&window.__c5ferro().gasto===1),await page.evaluate(()=>window.__c5ferro().ordem));
console.log(erros.slice(0,4)); await b.close();
