// node ve.mjs <saida.png> <h> <plano@t,t,t> ... : quadros do filme, sem abrir a cidade (a vitrine). Planos a partir de 1.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const [saida, h, ...ps] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5321}/?vitrine=conto&h=${h}&splash=0&titulo=0&intro=0&lang=pt`);
await p.waitForFunction(() => window.__contoPlano, null, { timeout: 60000 });
await p.evaluate(() => (window.__contoManual = { pending: 0 }));
await p.addStyleTag({ content: '.clicktoplay{display:none!important}' });
const dir = fs.mkdtempSync('/tmp/claude-0/s/744101831698/scratchpad/conto/q-'); const fs_ = [];
for (const x of ps) { const [k, ts] = x.split('@'); for (const t of ts.split(',')) {
  await p.evaluate(([k, t]) => window.__contoPlano(k, t), [+k - 1, +t]); await p.waitForTimeout(260);
  const f = `${dir}/${String(fs_.length).padStart(3, '0')}.png`;
  fs.writeFileSync(f, Buffer.from((await p.evaluate(() => document.querySelector('.conto canvas').toDataURL())).split(',')[1], 'base64')); fs_.push(f);
} }
await b.close();
execFileSync('montage', [...fs_, '-tile', process.env.COL ? `${process.env.COL}x` : '2x', '-filter', 'point', '-geometry', '640x360+4+4', '-background', '#222', saida]);
fs.rmSync(dir, { recursive: true });
