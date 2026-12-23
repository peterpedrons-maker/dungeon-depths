// pinta cada plano do prólogo e das histórias em N instantes e guarda o hash da tela
import { createRequire } from 'node:module';
import fs from 'node:fs';
import crypto from 'node:crypto';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [saida, qual, a='0', b='99'] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--mute-audio'] });
const p = await br.newPage({ viewport: { width: 400, height: 300 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/tools-vazio.html').catch(()=>{});
await p.setContent('<html><body></body></html>');
const r = await p.evaluate(async ([qual,a,b]) => {
  const { makeTela } = await import('http://127.0.0.1:5321/src/ui/conto/telaviva.ts');
  let pls;
  if (qual === 'p') { const m = await import('http://127.0.0.1:5321/src/ui/conto/prologovivo.ts'); pls = Object.values(m).find((v) => Array.isArray(v) && v[0]?.f); }
  else { const m = await import('http://127.0.0.1:5321/src/ui/conto/contosvivos.ts'); pls = [...m.CONTOS[qual].planos, { d: 1, f: m.CONTOS[qual].fim }]; }
  const T = makeTela(); T.resize(640, 360);
  const out = {};
  for (let k = +a; k < Math.min(pls.length, +b); k++) for (let i = 0; i < 7; i++) {
    const t = (pls[k].d * (i + 0.5)) / 7; const passo = Math.floor(t * 12);
    T.pinta(pls[k].f(t, passo), passo);
    const d = T.canvas.getContext('2d').getImageData(0, 0, 640, 360).data;
    const h = await crypto.subtle?.digest('SHA-1', d);
    let v = 0; if (h) v = Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, '0')).join(''); else { let x = 2166136261; for (let j = 0; j < d.length; j++) { x ^= d[j]; x = Math.imul(x, 16777619); } v = (x >>> 0).toString(16); }
    out[`${qual}/${k}/${i}`] = v;
  }
  return { n: pls.length, out };
}, [qual,a,b]);
await br.close();
const j = fs.existsSync(saida) ? JSON.parse(fs.readFileSync(saida)) : {};
Object.assign(j, r.out); fs.writeFileSync(saida, JSON.stringify(j));
console.log(qual, r.n, Object.keys(r.out).length, new Set(Object.values(r.out)).size);
