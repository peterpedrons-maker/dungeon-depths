import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=ferrugem&splash=0&titulo=0&intro=0&lang=pt');
await p.waitForFunction(() => window.__c5ferro, null, { timeout: 100000 });
console.log(await p.evaluate(() => JSON.stringify(window.__c5ferro().tris)));
await b.close();
