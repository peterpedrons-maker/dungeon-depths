import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const DIR = '/tmp/claude-0/s/744101831698/scratchpad/creditos/';
const dom = (await (await fetch('http://127.0.0.1:5321/src/boot.tsx')).text()).match(/"([^"]*react-dom_client[^"]*)"/)[1];
const react = (await (await fetch('http://127.0.0.1:5321/src/ui/final/FinalScreen.tsx')).text()).match(/"([^"]*deps\/react\.js[^"]*)"/)[1];
const suf = process.argv[2] ?? '';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--disable-gpu'] });
for (const [w, h] of [[1280, 720], [1920, 1080], [844, 390]]) for (const roll of [true, false]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: h < 500, isMobile: h < 500 });
  p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
  await p.route('**/teste.html*', (r) => r.fulfill({ contentType: 'text/html', body: '<html><head><meta name="viewport" content="width=device-width"></head><body><div id="root" style="position:absolute;inset:0;background:#14121c"></div></body></html>' }));
  await p.goto('http://127.0.0.1:5321/teste.html');
  await p.evaluate(async ([dom, react, roll]) => {
    window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (x) => x;
    await import('/src/index.css');
    const [R, D, M, C] = await Promise.all([import(react), import(dom), import('/src/ui/Menus.tsx'), import('/src/story/config.ts')]);
    C.config.set('lang', 'pt');
    (D.createRoot ?? D.default.createRoot)(document.getElementById('root')).render((R.createElement ?? R.default.createElement)(M.Credits, { onBack() {}, snd() {}, roll }));
  }, [dom, react, roll]);
  await p.waitForTimeout(600);
  if (roll) for (const [k, s] of [[0, 7], [1, 13], [2, 19]]) {
    await p.evaluate((s) => document.getAnimations().forEach((a) => { if (a.animationName === 'roll') { a.pause(); a.currentTime = s * 1000; } }), s);
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${DIR}l_${w}_roll${k}${suf}.png` });
  } else { for (let i=0;i<8;i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(60); } await p.waitForTimeout(400); await p.screenshot({ path: `${DIR}l_${w}_z${suf}.png` }); }
  await p.close();
}
await b.close();
