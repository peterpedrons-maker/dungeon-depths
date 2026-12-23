import { abre } from './lib.mjs';
const { b,page,i,ate,vai,erros,foto }=await abre(640,360);
await page.evaluate(()=>{const B=Array.from({length:17},()=>({pressed:false,touched:false,value:0}));window.__gp={id:'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:B,timestamp:1};navigator.getGamepads=()=>[window.__gp,null,null,null];const e=new Event('gamepadconnected');e.gamepad=window.__gp;window.dispatchEvent(e)});
const bt=async k=>{await page.evaluate(k=>{const g=window.__gp;g.buttons[k]={pressed:true,touched:true,value:1};g.timestamp++},k);await page.waitForTimeout(260);await page.evaluate(k=>{const g=window.__gp;g.buttons[k]={pressed:false,touched:false,value:0};g.timestamp++},k);await page.waitForTimeout(260)};
await vai(0,-5.65,0,1,-4.55); await ate(()=>window.__mdd.inv().prompt==='Tocar o painel');
for(const k of [2,0,3,1]){await bt(k); if(await ate(()=>window.__mdd.painel().on,null,1500)){console.log('abriu com o botao',k);break}}
await ate(()=>window.__mdd.painel().k>=1);
const foco=()=>page.evaluate(()=>window.__mdd.painel().foco);
const ir=async alvo=>{for(let t=0;t<14;t++){const f=await foco();if(f===alvo)return true;await bt(f<alvo?15:14)}return false};
for(const a of [3,6,0,8]){console.log('foco',a,await ir(a));await bt(0);console.log(JSON.stringify(await page.evaluate(()=>window.__c5ferro().frase)))}
console.log(await ate(()=>window.__c5ferro().ordem==='bcfgdae'),erros.slice(0,2)); await foto('controle'); await b.close();
