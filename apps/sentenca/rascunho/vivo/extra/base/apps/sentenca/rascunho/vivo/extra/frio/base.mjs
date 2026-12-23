import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
let chromium;
try { ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
export async function abre(q, w = 640, h = 360) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const page = await b.newPage({ viewport: { width: w, height: h } });
  const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'warning' && m.text().includes('[ir]') && erros.push(m.text()));
  await page.goto('http://127.0.0.1:5321/?' + q + '&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 }).catch((e) => erros.push('boot ' + e.message));
  await page.waitForTimeout(1500);
  return { b, page, erros };
}
