// node video.mjs <id> : veredito + créditos + fecho (a tela dos finais sozinha), quadro a quadro, 24 por segundo, e o registro dos sons
import { createRequire } from 'node:module'; import { execSync, spawn } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const id = process.argv[2], max = +(process.argv[3] ?? 99999), F = 24, D = '/tmp/claude-0/s/744101831698/scratchpad/creditos/';
const U = 'http://127.0.0.1:5321/';
const dom = (await (await fetch(U + 'src/boot.tsx')).text()).match(/"([^"]*react-dom_client[^"]*)"/)[1];
const react = (await (await fetch(U + 'src/ui/final/FinalScreen.tsx')).text()).match(/"([^"]*deps\/react\.js[^"]*)"/)[1];
const b = await chromium.launch({ args: ['--disable-gpu'] });
const cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await cx.addInitScript({ content: readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/trailer/vt.js', 'utf8') });
const p = await cx.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
await p.route('**/teste.html*', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="background:#000"><div id="root"></div></body>' }));
await p.goto(U + 'teste.html?lang=pt');
await p.evaluate(async ([id, dom, react]) => {
  window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (x) => x; await import('/src/index.css');
  const [R, Dm, S, Fs, C] = await Promise.all([import(react), import(dom), import('/src/story/final.ts'), import('/src/ui/final/FinalScreen.tsx'), import('/src/story/config.ts')]);
  C.config.set('lang', 'pt'); await document.fonts.ready; window.log = []; window.__q = 0; window.acabou = false;
  window.__vtStart();
  S.finalStore.set({ id, marca: [], som: (k, v) => window.log.push([window.__q, k, v]) });
  (Dm.createRoot ?? Dm.default.createRoot)(document.getElementById('root')).render((R.createElement ?? R.default.createElement)(Fs.default, { id, fim: () => { window.acabou = true; } }));
}, [id, dom, react]);
await p.addStyleTag({ content: '[class*=skip], [class*=pular], [class*=prompt] { display: none !important }' });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(F), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', `${D}${id}_mudo.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now(); let f = 0;
for (; f < Math.min(max, 100 * F); f++) {
  const fim = await p.evaluate(([ms, s]) => { window.__q = s; window.__vtStep(ms); return window.acabou; }, [1000 / F, f / F]);
  const im = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!ff.stdin.write(im)) await new Promise((r) => ff.stdin.once('drain', r));
  if (fim) break;
}
writeFileSync(`${D}${id}_log.json`, JSON.stringify({ secs: f / F, log: await p.evaluate(() => window.log) }));
await new Promise((r) => { ff.on('close', r); ff.stdin.end(); });
console.log(id, f, 'quadros', (f / F).toFixed(1), 's; levou', Math.round((Date.now() - t0) / 1000), 's'); await b.close();
