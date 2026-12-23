import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
const U='http://127.0.0.1:5321';
await p.route('**/vazio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' })); await p.goto(`${U}/vazio.html`);
const u = await p.evaluate(async () => { const T = await import('/src/ui/conto/telaviva.ts'); const P = await import('/src/ui/conto/prologovivo.ts');
  const t = T.makeTela(); t.resize(1280,720); const L=P.PLANOS; const out=[];
  // plano (de 1), tempo
  for (const [k,s] of [[1,7.5],[2,2],[12,0.6],[13,0.1],[13,3.6],[15,3],[22,2.5],[29,4.6],[30,1.5],[30,5]]) { t.pinta(L[k-1].f(s,3),3); const o=document.createElement('canvas'); o.width=640;o.height=360; const g=o.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(t.canvas,0,0,640,360); out.push(o.toDataURL('image/png')); } return out; });
u.forEach((x,i)=>fs.writeFileSync(`${process.argv[2]}/p${String(i).padStart(2,'0')}.png`,Buffer.from(x.split(',')[1],'base64'))); await b.close();
