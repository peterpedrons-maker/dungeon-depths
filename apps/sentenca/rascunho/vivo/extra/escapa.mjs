import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); const p=await b.newPage(); p.on('pageerror',e=>console.log('ERRO',e.message));
await p.route('**/vazia.html',r=>r.fulfill({contentType:'text/html',body:'<script type=module>import R from "/@react-refresh";R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>t=>t;window.ok=1</script><div id=a></div><div id=b></div>'}));
await p.goto('http://127.0.0.1:5330/vazia.html'); await p.waitForFunction(()=>window.ok);
console.log(JSON.stringify(await p.evaluate(async()=>{
 let T=0; const fila=[]; performance.now=()=>T; window.requestAnimationFrame=f=>fila.push(f); window.cancelAnimationFrame=()=>{};
 const pega=async(u)=>{const m=await import(u);return m.default??m};
 const src=await (await fetch('/src/ui/Escapa.tsx')).text(); const rd=src.match(/from "([^"]*react[^"]*jsx-dev-runtime[^"]*)"/)[1].replace('react_jsx-dev-runtime','react-dom_client');
 const re=src.match(/from "([^"]*deps\/react\.js[^"]*)"/)[1]; const React=await pega(re); const {createRoot}=await pega(rd);
 const N=(await import('/src/ui/Escapa.tsx')).Escapa, V=(await import('/src/ui/EscapaVelha.tsx')).Escapa; const out={};
 for(const w of ['cuidado','careful']){ T=0; fila.length=0; const ra=createRoot(document.getElementById('a')),rb=createRoot(document.getElementById('b')); const pr={palavra:w,tinta:'#321',altura:50,mostrar:true};
  ra.render(React.createElement(N,pr)); rb.render(React.createElement(V,pr)); await new Promise(k=>setTimeout(k,300)); const ds=[]; let tinta=0;
  for(T=50;T<4200;T+=250){const q=fila.splice(0); q.forEach(f=>f(T)); await new Promise(k=>setTimeout(k,5)); const c=['a','b'].map(i=>{const v=document.querySelector('#'+i+' canvas');return v.getContext('2d').getImageData(0,0,v.width,v.height)}); let d=c[0].data.length===c[1].data.length?0:-1; if(!d)for(let i=0;i<c[0].data.length;i++){d+=c[0].data[i]!==c[1].data[i];tinta+=c[0].data[i]>0} ds.push(d)}
  out[w]={diferentes:ds,tinta}; ra.unmount(); rb.unmount(); }
 return out;}))); await b.close();
