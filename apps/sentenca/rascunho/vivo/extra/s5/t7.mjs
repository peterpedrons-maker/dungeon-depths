import { abre } from './lib.mjs';
const { b,page,i,ate }=await abre(320,180,'abeira');
const P=()=>page.evaluate(i=>{const m=window.__mdd;const c=m.three();const r=c.rooms[i];const v=c.camera.position.clone();r.group.worldToLocal(v);return v.toArray().map(q=>+q.toFixed(2)).concat(m.feet())},i);
for(const [x,yaw,n] of [[-9.4,Math.PI/2,'oeste'],[-8.6,-Math.PI/2,'leste']]) for(const z of [-5.0,-5.2,-5.35,-5.6]){
 await page.evaluate(([i,x,z,y])=>window.__mdd.placeIn(i,x,z,y,0,2.5),[i,x,z,yaw]); await page.waitForTimeout(350); const a=await P();
 await page.keyboard.down('w'); await page.waitForTimeout(900); await page.keyboard.up('w'); console.log(n,z,JSON.stringify(a),'->',JSON.stringify(await P()));}
await b.close();
