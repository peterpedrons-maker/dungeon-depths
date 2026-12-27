// uso: node foto.mjs id w h t1,t2,... [cols] [sufixo] [lang]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [id, w, h, ts, suf = '', lang = 'pt', autor = ''] = process.argv.slice(2);
const DIR = '/tmp/claude-0/s/744101831698/scratchpad/creditos/';
const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--disable-gpu'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
p.on('console', (m) => m.type() === 'error' && console.log('c:', m.text().slice(0, 300)));
p.route('**/zzz',()=>{});await p.route('**/teste.html*', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#333"><canvas id=c style="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated"></canvas></body>' }));
await p.route('**/FinalScreen.tsx?teste', async (r) => { const x = await r.fetch({ url: 'http://127.0.0.1:5321/src/ui/final/FinalScreen.tsx' }); let t = await x.text(); if (autor) t = t.replace(/const AUTOR = (""|'')/, 'const AUTOR = "Joana d\'Ávila Conceição"').replace(/const TESTADORES = \[\]/, 'const TESTADORES = ["Zé Magalhães","Íris Yang","Bento Quixadá","Wanda K. Júnior","Xavier Ñandú","Gil"]'); await r.fulfill({ contentType: 'text/javascript', body: t + '\nexport { PAGS as TESTE_PAGS, ROLO_S as TESTE_ROLO };' }); });
await p.route('**/final/murais.ts*', async (r) => { const x = await r.fetch(); await r.fulfill({ contentType: 'text/javascript', body: (await x.text()).replaceAll('-6.6,', '10,').replaceAll('y: [10, 13]', 'y: [10, 30]') }); });
await p.goto('http://127.0.0.1:5321/teste.html?lang=' + lang);
const info = await p.evaluate(async ([id, lang, autor]) => {
  window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (x) => x;
  const T = await import('/src/ui/final/FinalScreen.tsx?teste');
  const M = await import('/src/ui/final/mural.ts'); (await import('/src/story/config.ts')).config.set('lang', lang);
  let P = T.TESTE_PAGS, tot = T.TESTE_ROLO;
  if (!P) return 'sem pags';
  window.__muralToca = {};
  window.M = M; window.P = P; window.tot = tot;
  window.novo = () => { window.m?.solta(); window.m = M.criaMural(document.getElementById('c'), id, P, tot); window.k = 0; };
  window.novo();
  return { tot, pags: P.map((q) => [q.ini, q.fim]) };
}, [id, lang, autor]);
console.log(JSON.stringify(info));
const R = await p.evaluate(async () => { const ms=[]; for (let k=1; k<tot*12; k++) { const a=performance.now(); window.m.quadro(++window.k, k/12); ms.push(performance.now()-a); if (k%40===0) await new Promise(r=>setTimeout(r)); } const s=ms.slice().sort((a,b)=>a-b); return {n:ms.length, meio:s[s.length>>1], p95:s[Math.floor(s.length*.95)], max:s[s.length-1], picos:ms.map((x,i)=>[i/12,x]).filter(q=>q[1]>70).map(q=>q.map(z=>+z.toFixed(1)).join(":")).join(" "), toca:window.__muralToca}; }); console.log(id,w,lang,JSON.stringify(R)); await b.close(); process.exit(0);
const files = [];
for (const t of ts.split(',').map(Number)) {
  await p.evaluate((t) => { if (window.k === 0) window.m.quadro(++window.k, 0); window.m.quadro(++window.k, t); }, t);
  const f = `${DIR}f_${id}_${w}_${t}${suf}.png`;
  await p.screenshot({ path: f });
  files.push(f);
}
console.log('toca', JSON.stringify(await p.evaluate(() => window.__muralToca)), 'ms', JSON.stringify(await p.evaluate(() => (window.__muralMs || []).map((x) => Math.round(x)))));
await b.close();
fs.writeFileSync(DIR + 'ultimas.txt', files.join('\n'));
