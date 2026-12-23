import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [h, a, b] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--mute-audio'] });
const p = await br.newPage(); await p.goto('http://127.0.0.1:5321/tools-vazio.html').catch(()=>{}); await p.setContent('<html><body></body></html>');
console.log(await p.evaluate(async ([h, a, b]) => {
  const L = async (u) => { const T = (await import(u + '/src/ui/conto/telaviva.ts')).makeTela(); T.resize(640, 360); let pls;
    if (h === 'p') { const m = await import(u + '/src/ui/conto/prologovivo.ts'); pls = Object.values(m).find((v) => Array.isArray(v) && v[0]?.f); }
    else { const m = await import(u + '/src/ui/conto/contosvivos.ts'); pls = [...m.CONTOS[h].planos, { d: 1, f: m.CONTOS[h].fim }]; }
    return { T, pls }; };
  const A = await L('http://127.0.0.1:5388'), B = await L('http://127.0.0.1:5321'); let n = 0, dif = []; const t0 = performance.now(); let k = +a;
  const px = (S, k, t, q) => { S.T.pinta(S.pls[k].f(t, q), q); return new Uint32Array(S.T.canvas.getContext('2d').getImageData(0, 0, 640, 360).data.buffer); };
  for (; k < Math.min(A.pls.length, +b); k++) { if (performance.now() - t0 > 48000) break;
    for (let q = 0; q < Math.floor(A.pls[k].d * 12); q++) { const t = q / 12 + 0.001; const x = px(A, k, t, q), y = px(B, k, t, q); n++; let d = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++; if (d) dif.push(`${k}@${q}:${d}`); } }
  return JSON.stringify({ h, de: +a, ate: k, planos: [A.pls.length, B.pls.length], quadros: n, dif: dif.length, ex: dif.slice(0, 5) });
}, [h, a, b])); await br.close();
