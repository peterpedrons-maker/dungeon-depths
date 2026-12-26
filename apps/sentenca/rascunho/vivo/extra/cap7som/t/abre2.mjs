import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export async function abre(q, vp = { width: 640, height: 360 }) {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage({ viewport: vp }); const er = [];
  p.on('pageerror', (e) => er.push(e.message));
  await p.addInitScript(() => { window.__toca = []; void import('/src/scene/audio.ts').then(({ Sfx }) => { for (const k of ['play', 'fire']) { const f = Sfx.prototype[k]; Sfx.prototype[k] = function (...a) { if (k === 'fire') { window.__fogo = Math.max(window.__fogo ?? 0, a[0]); window.__agora = a; } else window.__toca.push([performance.now() / 1000, a[2] ?? a[0]]); return f.apply(this, a); }; } }); });
  await p.goto(`http://127.0.0.1:5321/?${q}&splash=0&titulo=0&intro=0&lang=pt`);
  await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 600000 });
  await p.addStyleTag({ content: '.clicktoplay{display:none!important}' });
  const t0 = Date.now(); while (Date.now() - t0 < 200000) { if ((await p.evaluate(() => window.__mdd?.boot?.()))?.live) break; await p.mouse.click(160, 90); await p.keyboard.press('Shift'); await p.waitForTimeout(2000); }
  console.log('pronto', Math.round((Date.now() - t0) / 1000));
  return { b, p, er };
}
