import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5322/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:60000});
await p.evaluate(()=>{const i=window.__mdd.rooms().findIndex(r=>JSON.stringify(r).includes('Água Parada'));window.__mdd.placeIn(i,0.2,-15.2,-Math.PI*0.68,0.05,1);});
await p.waitForFunction(()=>window.__c5agua().f==='solta',null,{timeout:80000});
await p.evaluate(()=>{window.__mx=0;const f=()=>{const e=window.__c5agua();if(e.f==='solta')window.__mx=e.t;requestAnimationFrame(f)};f()});await p.keyboard.down('Space');
await p.waitForFunction(()=>window.__c5agua().f==='chao',null,{timeout:20000,polling:50});
// o tempo dentro da fase não aparece depois da troca: compara com a posição (a folha pousa de uma vez) e com o relógio
console.log('pulou?',await p.evaluate(()=>'saiu com t='+window.__mx.toFixed(2)+' de 5.60; '+JSON.stringify(window.__c5agua())));
await p.keyboard.up('Space');
await b.close();
