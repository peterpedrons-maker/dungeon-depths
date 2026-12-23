// node rend.mjs pedidos.json pasta : grava cada {secs, ops, dry} com o motor de verdade (OfflineAudioContext)
import { abre, grava } from '/tmp/claude-0/s/744101831698/scratchpad/som/scripts/pw.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
const S = JSON.parse(readFileSync(process.argv[2])); const out = process.argv[3]; mkdirSync(out, { recursive: true });
const t0 = Date.now(); const { browser, page, erros } = await abre('?intro=0&titulo=0&splash=0&lang=pt&ir=vestibulo');
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 560000).unref();
console.log('abriu', Date.now() - t0);
await page.waitForTimeout(1500); await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
for (const [k, s] of Object.entries(S)) { const b = await page.evaluate(([a, o, d]) => window.__mdd.renderAudio(a, o, d), [s.secs, s.ops, !!s.dry]); grava(`${out}/${k}.wav`, b); console.log(k, s.secs, Date.now() - t0); }
console.log('ERROS', erros.length, erros.slice(0, 4)); await browser.close(); process.exit(0);
