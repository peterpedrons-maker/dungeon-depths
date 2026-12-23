import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage();
await p.goto('http://127.0.0.1:5321/src/ui/conto/vivo.ts');
const r = await p.evaluate(async () => { const { makeTela } = await import('/src/ui/conto/telaviva.ts'); const C = (await import('/src/ui/conto/contosvivos.ts')).CONTOS[2]; const t = makeTela(); t.resize(640, 360); t.pinta(C.fim(), 0); return { d: C.dur, u: t.canvas.toDataURL().split(',')[1] }; });
console.log(r.d); fs.writeFileSync('fim.png', Buffer.from(r.u, 'base64')); await b.close();
