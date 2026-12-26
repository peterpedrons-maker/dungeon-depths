// node rend.mjs pedidos.json pasta : grava cada {secs, ops, dry} com o motor de verdade (OfflineAudioContext)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const S = JSON.parse(readFileSync(process.argv[2])); const out = process.argv[3]; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 110000).unref();
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto('http://127.0.0.1:5321/?intro=0&titulo=0&splash=0&lang=pt&vitrine=entao', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.__mdd?.renderAudio, null, { timeout: 60000 });
await page.waitForTimeout(1000); await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
for (const [k, s] of Object.entries(S)) { const t0 = Date.now(); const w = await page.evaluate(([a, o, d]) => { let r = 7; Math.random = () => ((r = (r * 16807) % 2147483647) / 2147483647); return window.__mdd.renderAudio(a, o, d); }, [s.secs, s.ops, !!s.dry]); writeFileSync(`${out}/${k}.wav`, Buffer.from(w, 'base64')); console.log(k, s.secs, Date.now() - t0, 'ms'); }
console.log('ERROS', erros.length, erros.slice(0, 4)); await b.close(); process.exit(0);
