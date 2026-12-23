// node rend.mjs pedidos.json pasta [--mundo] : grava cada {secs, ops, dry} com o motor de verdade, com o sorteio semeado
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const S = JSON.parse(readFileSync(process.argv[2])); const out = process.argv[3]; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 110000).unref();
const page = await b.newPage(); const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.route('**/vazia', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await page.goto('http://127.0.0.1:5321/vazia');
for (const [k, s] of Object.entries(S)) {
  const t0 = Date.now();
  const w = await page.evaluate(async ([secs, ops, dry]) => { const { renderAudio } = await import('/src/scene/audioRender.ts'); let a = 7; Math.random = () => ((a = (a * 1664525 + 1013904223) >>> 0), a / 4294967296); return renderAudio(secs, ops, 48000, dry); }, [s.secs, s.ops, !!s.dry]);
  writeFileSync(`${out}/${k}.wav`, Buffer.from(w, 'base64')); console.log(k, s.secs, Date.now() - t0, 'ms');
}
console.log('ERROS', erros.length, erros.slice(0, 4)); await b.close(); process.exit(0);
