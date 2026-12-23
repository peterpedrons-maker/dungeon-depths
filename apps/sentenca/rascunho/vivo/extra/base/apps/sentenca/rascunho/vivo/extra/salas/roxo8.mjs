// a mancha roxa: aparece com o jogo como é (sem esconder nada)? e que objeto a desenha?
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); page.on('pageerror', (e) => console.log('ERRO', e.message));
const ev = (f, a) => page.evaluate(f, a), w = (ms) => page.waitForTimeout(ms);
await page.goto('http://127.0.0.1:5317/?cap4=1&ir=quatrolinhas&splash=0&titulo=0&intro=0&lang=pt', { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 240000 });
await w(2000);
const [x, y, z, tx, ty, tz] = [-3.4, 0, -11.2, 2.5, -5.0, -20];
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await ev(([x, y, z, yaw, p]) => { const i = window.__mdd.state().room; const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z))]);
const cubo = () => ev(() => { const { scene } = window.__mdd.three(); const l = []; scene.traverseVisible((o) => { if (o.isMesh && o.material.color?.getHexString?.() === 'b18cff') l.push([o.geometry.type, o.material.opacity]); }); return JSON.stringify(l); });
await w(1500); console.log('dado na mão:', await cubo()); await page.screenshot({ path: 'jogo/roxo_v8_dado.png', timeout: 90000 });
await ev(() => { window.__semMira = true; }); await w(1000); console.log('sem a marca:', await cubo()); await page.screenshot({ path: 'jogo/roxo_v8_sem.png', timeout: 90000 });
await b.close();
