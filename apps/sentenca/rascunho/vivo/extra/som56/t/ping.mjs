import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 80000).unref();
const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()));
await p.goto('http://127.0.0.1:5321/?ir=aguaparada&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 70000 }); console.log('jogo abre'); await b.close(); process.exit(0);
