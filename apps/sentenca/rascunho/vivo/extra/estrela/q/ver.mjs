import { createRequire } from 'node:module';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [saida, nr, ts, col='2', crop=''] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--mute-audio'] });
const p = await br.newPage({ viewport: { width: 400, height: 300 } });
await p.goto('http://127.0.0.1:5321/tools-vazio.html').catch(()=>{});
await p.setContent('<html><body></body></html>');
p.on('pageerror', (e) => console.log('ERRO', e.message));
const r = await p.evaluate(async ([nr, ts, W, H]) => {
  const { makeTela } = await import('http://127.0.0.1:5321/src/ui/conto/telaviva.ts');
  const m = await import('http://127.0.0.1:5321/src/ui/conto/contosvivos.ts');
  const pl = m.CONTOS[3].planos.find((x) => x.nr === +nr);
  const T = makeTela(); T.resize(W, H); const o = []; const ms = [];
  for (const t of ts) { const ps = Math.floor(t * 12 + 1e-6); const a = performance.now(); T.pinta(pl.f(t, ps), ps); ms.push(Math.round(performance.now() - a)); o.push(T.canvas.toDataURL().split(',')[1]); }
  return { o, ms };
}, [nr, ts.split(',').map(Number), +(process.env.W ?? 640), +(process.env.H ?? 360)]);
await br.close();
console.log('ms', r.ms.join(' '));
const fsn = r.o.map((d, i) => { const f = `f_${process.pid}_${i}.png`; fs.writeFileSync(f, Buffer.from(d, 'base64')); return f; });
execFileSync('montage', [...fsn, ...(crop ? ['-crop', crop, '+repage'] : []), '-tile', `${col}x`, '-filter', 'point', '-geometry', process.env.G ?? '960x540+4+4', '-background', '#222', saida]);
fsn.forEach((f) => fs.unlinkSync(f));
