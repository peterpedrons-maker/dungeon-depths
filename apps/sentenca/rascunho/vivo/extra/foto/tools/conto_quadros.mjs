// OS QUADROS DOS FILMES DO CONTADOR (src/ui/conto/contosvivos.ts), numa folha só, sem jogar até a praça (`?vitrine=conto&h=1|2|3|4`; precisa do servidor de
// desenvolvimento: PORTA=5321). Planos a partir de 1.   Uso: node tools/conto_quadros.mjs <saida.png> <h> <plano@t,t,t> ...   (COL=3 muda as colunas)
// Na 3ª e na 4ª história o número é o do ROTEIRO (`nr` na lista), enquanto elas não estão inteiras. TAM=960x540 muda o tamanho de cada quadro na folha.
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
const nrs = await p.evaluate(async (h) => (await import('/src/ui/conto/contosvivos.ts')).CONTOS[h].planos.map((x, i) => x.nr ?? i + 1), +h);
const dir = fs.mkdtempSync('/tmp/conto-q-'); const fs_ = [];
for (const x of ps) { const [k, ts] = x.split('@'); for (const t of ts.split(',')) {
  await p.evaluate(([k, t]) => window.__contoPlano(k, t), [nrs.indexOf(+k), +t]); await p.waitForTimeout(260);
  const f = `${dir}/${String(fs_.length).padStart(3, '0')}.png`;
  fs.writeFileSync(f, Buffer.from((await p.evaluate(() => document.querySelector('.conto canvas').toDataURL())).split(',')[1], 'base64')); fs_.push(f);
} }
await b.close();
execFileSync('montage', [...fs_, '-tile', process.env.COL ? `${process.env.COL}x` : '2x', '-filter', 'point', '-geometry', `${process.env.TAM ?? '640x360'}+4+4`, '-background', '#222', saida]);
fs.rmSync(dir, { recursive: true });
