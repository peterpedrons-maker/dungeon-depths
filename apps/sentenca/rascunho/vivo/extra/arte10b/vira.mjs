// node vira.mjs saida.png '{"nome":{pose extra + _fora,_hx,...}}'
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [out, cfg]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const p=await b.newPage({viewport:{width:1500,height:900}});
p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>console.log(m.text().slice(0,300)));
await p.route('**/vazio.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#222;color:#fff;font:12px monospace"></body>'}));
await p.goto('http://127.0.0.1:5321/vazio.html');
await p.evaluate(async(cfg)=>{
 const src=await (await fetch('/src/scene/scribeRig.ts')).text(); const dep=src.match(/["']([^"']*\/three\.js[^"']*)["']/)[1];
 const T=await import(dep); const R=await import(src.match(/x^/)?'':'/src/scene/scribeRig.ts');
 const W=250,H=230; const g=new T.WebGLRenderer({preserveDrawingBuffer:true}); g.setSize(W,H); g.outputColorSpace=T.SRGBColorSpace;
 for(const [nome,o] of Object.entries(cfg)){
  const s=new T.Scene(); s.background=new T.Color('#5a4030');
  const ped=new T.MeshLambertMaterial({color:'#b07a5a'}); const bx=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),ped);m.position.set(x,y,z);s.add(m)};
  bx(.65,.46,4,.325,.23,0); bx(.25,1.16,4,.6,.58,0); bx(8,.02,8,0,-.01,0);
  s.add(new T.HemisphereLight('#a8a0c8','#302838',1.6)); const L=new T.PointLight('#ffc496',30); L.position.set(-3.6,1.1,.8); s.add(L);
  const k=R.makeScribeRig({fog:false,colo:true}); s.add(k.group); await k.ready; k.setKey?.(true); k.setAlpha(1);
  const hx=o._hx??.2, fora=o._fora??.7; k.group.position.set(hx,.46-.78*.92,0); k.group.scale.setScalar(.92); k.group.rotation.y=-(Math.PI/2+fora);
  const pose={sit:1,colo:{coxa:.5,abre:.8,pes:[.24,.52],largo:[.4,.54,.44],barra:0,recosta:.1},banco:[.46,hx/Math.cos(fora)],hold:1,rest:1,grip:.6,restAt:[.17,1.1,.4],holdAt:[-.15,1.1,.38],headPitch:.1,...o};
  const F=o._fps||60; let t=0; for(let i=0;i<2.5*F;i++){t+=1/F;k.animate(1/F,t,pose)} for(let i=0;i<(o._n||0)*F;i++){t+=1/F;k.group.position.z+=(o._v||0)/F;k.animate(1/F,t,pose)} const gz=k.group.position.z;
  const linha=document.createElement('div'); linha.append(nome,document.createElement('br')); 
  const c=new T.PerspectiveCamera(38,W/H,.05,30); const yaw=-(Math.PI/2+fora);
  for(const [a,d,y] of [[0,2.6,1.6],[-.7,2.6,1.6],[.7,2.6,1.6],[1.1,2.6,1.6],[-.35,4,1.6]]){ c.position.set(hx+Math.sin(yaw+a)*d,y,gz+Math.cos(yaw+a)*d); c.lookAt(hx,.65,gz); g.render(s,c); const im=new Image(); im.src=g.domElement.toDataURL(); im.style.cssText='width:290px;image-rendering:pixelated'; linha.append(im)}
  document.body.append(linha);
 }
},JSON.parse(cfg));
await p.waitForTimeout(400); await p.screenshot({path:out,fullPage:true}); await b.close();
