import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
let chromium;
try { ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
export const erros = [];
export async function abre(q, nome, w = 640, h = 360) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push('C ' + m.text().slice(0, 300)));
  await page.goto(`http://127.0.0.1:5321/?${q}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd && window.__mdd.boot().mode === 'play', null, { timeout: 90000 }).catch((e) => console.log('nao abriu', erros));
  await page.waitForTimeout(5000);
  const i = nome ? await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome) : 0;
  const vai = (x, z, a, b, c, feet) => page.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - (feet ?? 0), Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
  return { browser, page, i, vai, foto: async (n) => { await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.querySelector('canvas') && e.tagName !== 'CANVAS' && !/STYLE|SCRIPT/.test(e.tagName)) e.style.visibility = 'hidden'; }); return page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/c6s12/f/${n}.png` }); } };
}
