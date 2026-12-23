import { abre } from './lib.mjs';
const { b,page,i,ate,vai,erros,foto }=await abre(640,360);
const P=()=>page.evaluate(()=>{const m=window.__mdd;const c=m.three().camera;return JSON.stringify({room:m.state().room,feet:m.feet(),cam:c.position.toArray().map(v=>+v.toFixed(2)),rot:+c.rotation.y.toFixed(2),painel:m.painel().on,mode:m.boot().mode,rect:m.rooms().length})});
await vai(3,-8,8,1.4,-4);
const S=await page.evaluate(()=>window.__c5ferro().SALA); const n=id=>S.calhas.find(c=>c.id===id).n;
for(const [s,p,r] of S.solucao){ await page.evaluate(q=>q.forEach(k=>window.__c5ferro().toca(k)),[n(s),p,n(r),'manivela']); await ate(()=>!window.__c5ferro().movendo); }
await page.evaluate(()=>window.__c5ferro().solta()); console.log('resolvida',await ate(()=>window.__c5ferro().porta>=1),await P());
await page.evaluate(i=>window.__mdd.placeIn(i,-9.5,-2.25,Math.PI/2,0),i-1); await page.waitForTimeout(900); console.log(await P()); await foto('t5a');
await page.keyboard.down('w'); for(let k=0;k<9;k++){await page.waitForTimeout(1000);console.log(await P())} await page.keyboard.up('w'); await foto('t5b');
await b.close();
