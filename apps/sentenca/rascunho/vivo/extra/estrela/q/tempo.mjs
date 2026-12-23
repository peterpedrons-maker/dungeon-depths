import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--mute-audio'] });
const p = await br.newPage(); await p.goto('http://127.0.0.1:5321/tools-vazio.html').catch(()=>{}); await p.setContent('<html><body></body></html>');
console.log(await p.evaluate(async () => {
  const { makeTela } = await import('http://127.0.0.1:5321/src/ui/conto/telaviva.ts');
  const m = await import('http://127.0.0.1:5321/src/ui/conto/contosvivos.ts');
  const T = makeTela(); T.resize(640, 360); const o = [];
  for (const h of [2, 3]) m.CONTOS[h].planos.forEach((pl, k) => { if (h === 2 && ![2, 8, 10, 12, 14].includes(k)) return; let c = 0, d = 0, mx = 0; for (let i = 0; i < 30; i++) { const t = (pl.d * i) / 30; const a = performance.now(); const s = pl.f(t, 0); const b = performance.now(); T.pinta(s, Math.floor(t * 12)); const e = performance.now(); if (i > 5) { c += b - a; d += e - b; mx = Math.max(mx, e - a); } } o.push(`${h}/${k + 1} cena ${(c / 24).toFixed(0)} pinta ${(d / 24).toFixed(0)} max ${mx.toFixed(0)}`); });
  return o.join('\n');
})); await br.close();
