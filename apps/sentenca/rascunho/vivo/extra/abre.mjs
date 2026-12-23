import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export async function abre(q, vp = { width: 640, height: 360 }) {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage({ viewport: vp }); const er = [];
  p.on('pageerror', (e) => er.push(e.message));
  await p.goto(`http://127.0.0.1:5321/?${q}&splash=0&titulo=0&intro=0&lang=pt`);
  await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 200000 });
  await p.addStyleTag({ content: '.clicktoplay{display:none!important}' });
  const t0 = Date.now(); while (Date.now() - t0 < 200000) { if ((await p.evaluate(() => window.__mdd?.boot?.()))?.live) break; await p.mouse.click(160, 90); await p.keyboard.press('Shift'); await p.waitForTimeout(2000); }
  console.log('pronto', Math.round((Date.now() - t0) / 1000));
  return { b, p, er };
}
