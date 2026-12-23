import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:480,height:270}});
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd&&window.__c5agua,null,{timeout:60000});
const i=await p.evaluate(()=>window.__mdd.state().room);
await p.evaluate(i=>window.__mdd.placeIn(i,.2,-15.2,0,0,0),i);
console.log(await p.evaluate(()=>Object.keys(window.__mdd.three()).join()));
const pts=[];const t0=Date.now();let k=-1;
while(Date.now()-t0<60000){const s=await p.evaluate(()=>window.__c5agua());if(s.f==='chao')break;
 if(s.f==='solta'&&s.t>1.9&&s.t-k>.12){k=s.t;pts.push([+s.t.toFixed(2),...s.papel]);}await p.waitForTimeout(25);}
const r=await p.evaluate(async(pts)=>{const T=window.__mdd.three();const THREE=await import("/@id/three");const R=new THREE.Raycaster();const out=[];
 let papel=null,g=null;T.scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===.24&&o.geometry.parameters.height===.33&&o.material.emissiveIntensity===.5)papel=o;});
 g=papel.parent;for(const [t,x,y,z] of pts){const w=g.localToWorld(new THREE.Vector3(x,y+1.5,z));R.set(w,new THREE.Vector3(0,-1,0));R.far=4;R.camera=T.camera;
 const h=R.intersectObject(g,true).filter(a=>a.object!==papel&&a.object.visible)[0];out.push([t,x.toFixed(2),y.toFixed(2),z.toFixed(2),h?(y+1.5-h.distance-y).toFixed(3):'-'].join(' '));}return out;},pts).catch(e=>[e.message]);
console.log(r.join('\n'));await b.close();
