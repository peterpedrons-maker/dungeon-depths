// Desenha as capas da loja sem o nome, 1 pixel do arquivo = 1 pixel da arte. Servidor 5321 no ar: node tools/loja/capa.mjs <pasta> [nomes...] ; depois capa.py
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { CAPAS } from './capas.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dir, ...so] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('erro', m.text().slice(0, 300)));
await p.goto('http://127.0.0.1:5321/tools/loja/capa.html');
await p.waitForFunction(() => window.pronta, null, { timeout: 60000 });
for (const [n, o] of Object.entries(CAPAS)) {
  if (so.length && !so.includes(n)) continue;
  const u = await p.evaluate((o) => window.capa(o), o);
  writeFileSync(`${dir}/${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log('ok', n, o.W + 'x' + o.H);
}
await b.close();
