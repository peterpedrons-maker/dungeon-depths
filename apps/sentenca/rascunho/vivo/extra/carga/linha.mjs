// a linha do tempo da abertura: node linha.mjs <porta> <query> [segundos]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [porta, q, max = '60'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } });
p.on('console', (m) => /placa de v|mundo aos/.test(m.text()) && console.log('   ', ((Date.now() - t0) / 1000).toFixed(1), m.text().slice(0, 160)));
const t0 = Date.now();
await p.goto(`http://127.0.0.1:${porta}/?${q}`, { waitUntil: 'domcontentloaded' });
let ant = '';
while (Date.now() - t0 < +max * 1000) {
  const s = await p.evaluate(() => { if (!window.__mdd?.boot) return 'sem cena'; const o = window.__mdd.boot(); return `${o.mode} drawn=${Math.min(9, o.drawn)} mod=${o.models} som=${o.audio} warm=${window.__mdd.progs().warm} ${o.resto ? o.resto.fase + ' ' + o.resto.quanto.toFixed(1) + ' jobs' + Math.min(1, o.resto.jobs) : ''} ${document.querySelector('.loadscr') ? 'BARRA' : ''}${document.querySelector('.title-scr') ? ' TITULO' : ''}`; });
  if (s !== ant) { console.log(((Date.now() - t0) / 1000).toFixed(1), s); ant = s; }
  if (/pronto.*TITULO/.test(s) && !/BARRA/.test(s)) break;
  await new Promise((r) => setTimeout(r, 200));
}
await b.close();
