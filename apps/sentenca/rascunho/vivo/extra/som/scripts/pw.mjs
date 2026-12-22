import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const URL0 = 'http://127.0.0.1:5317/';
export async function abre(q = '?intro=0&titulo=0&splash=0&lang=pt', vp = { width: 480, height: 270 }) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push('console: ' + m.text().slice(0, 200)));
  await page.goto(URL0 + q, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__mdd, null, { timeout: 60000 });
  return { browser, page, erros };
}
export const grava = (f, b64) => writeFileSync(f, Buffer.from(b64, 'base64'));
