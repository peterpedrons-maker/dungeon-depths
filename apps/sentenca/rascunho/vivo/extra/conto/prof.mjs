import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage(); await p.goto('http://127.0.0.1:5321/src/ui/conto/vivo.ts');
console.log(await p.evaluate(async (ks) => {
  const V = await import('/src/ui/conto/vivo.ts');
  const L = (await import('/src/ui/conto/contosvivos.ts')).CONTOS[1].planos; const P = (await import('/src/ui/conto/prologovivo.ts')).PLANOS;
  const W = 640, H = 360, tone = new Int8Array(W * H), q = { bx: 320 - 60 * 5.333, by: 180 - 25 * 5.333, sc: 5.3333, cheia: true };
  const out = [];
  for (const k of ks) { const pl = k[0] === 'p' ? P[+k.slice(1) - 1] : L[+k - 1]; const c = pl.f(2, 24); const T = (g) => { V.pintaVivo(tone, W, H, { g }, q, 24); const a = performance.now(); for (let n = 0; n < 8; n++) V.pintaVivo(tone, W, H, { g }, q, 24); return ((performance.now() - a) / 8).toFixed(1); };
    out.push(k + ' tudo ' + T(c.g) + ' | ' + c.g.map((g) => { const f = g.i.filter((i) => 'f' in i), t = g.i.filter((i) => 'p' in i); return `${g.i.length}it ${T([g])} (f${f.length} ${T([{ ...g, i: f }])}, p${t.length} ${T([{ ...g, i: t }])})`; }).join(' | ')); }
  return out.join('\n'); }, process.argv.slice(2)));
await b.close();
