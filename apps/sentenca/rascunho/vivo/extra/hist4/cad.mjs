import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:300,height:200}});p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log(e.message));
await p.goto('http://127.0.0.1:5388/conversas/conto4-a.png');
await p.goto('http://127.0.0.1:5388/?vitrine=conto&h=1&lang=pt',{waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
const u=await p.evaluate(async()=>{const m=await import('/src/book/pages.ts');const {diary,diaryStore}=await import('/src/story/diary.ts');
 diary.hearParts(['a','b','c','d','e'].map(k=>'conto4-'+k));
 const d=diaryStore.get();const L=m.layout(d);const PW=m.PW??0,PH=m.PH??0;
 const o=document.createElement('canvas');o.width=(PW*2+4)*3;o.height=(PH+4)*2;const g=o.getContext('2d');g.fillStyle='#f0cf94';g.fillRect(0,0,o.width,o.height);
 for(let r=0;r<2;r++){for(let k=0;k<6;k++){for(const [s,side] of ['L','R'].entries()){const c=document.createElement('canvas');c.width=PW;c.height=PH;m.renderPage(c.getContext('2d'),side,{spread:L.convAt+k,convSel:null},d,L);if(r)g.drawImage(c,(k%3)*(PW*2+4)+s*PW,Math.floor(k/3)*(PH+4));}} await new Promise(f=>setTimeout(f,3000));}
 return [o.toDataURL(),JSON.stringify(L),PW,PH]});
console.log(u.slice(1).join(' '));(await import('node:fs')).writeFileSync('jogo/caderno.png',Buffer.from(u[0].split(',')[1],'base64'));await b.close();
