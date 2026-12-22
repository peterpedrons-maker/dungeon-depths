// ONDE A TERRA PODE FICAR NO PÉ DAS PAREDES (DESIGN.md §267): passa por todas as salas e corredores montados e grava `src/scene/pe.json`
// (as regras: src/scene/pebake.ts; quem usa: src/scene/pe.ts). Rode de novo quando a FORMA de uma sala mudar (paredes, chão, coisa nova no pé da parede).
// Precisa do servidor: npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5317
// Uso: node tools/bake_pe.mjs [--url http://127.0.0.1:5317/] [--metade 0|1] [--confere]
//   --metade: só uma metade do mundo (0 = capítulos 1 a 3, 1 = capítulo 4 em diante); o resto do arquivo fica como está
//   --confere: não grava; falha se o arquivo estiver diferente do mundo de agora
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5317/';
const CONFERE = args.includes('--confere');
const ARQ = new URL('../src/scene/pe.json', import.meta.url);
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const novo = {};
for (const metade of opt('--metade') ? [+opt('--metade')] : [0, 1]) {
  const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto(`${URL0}?cap4=1&ir=${metade ? 'pedrasolta' : 'alousa'}&titulo=0&intro=0&splash=0&lang=pt`);
  await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 180000 });
  await p.waitForTimeout(4000); // (os modelos chegam depois)
  const ch = await p.evaluate(() => window.__mdd.chavesPe());
  let n = 0;
  for (let i = 0; i < ch.salas.length; i++) {
    if (!ch.salas[i]) continue;
    const t = await p.evaluate((i) => window.__mdd.assaPe(i), i);
    if (t.length) novo[ch.salas[i]] = t.flat();
    n += t.length;
    console.log(ch.salas[i].padEnd(34), String(t.length).padStart(4), 'trechos', t.reduce((s, r) => s + Math.hypot(r[3] - r[1], r[4] - r[2]), 0).toFixed(0).padStart(4), 'm');
  }
  for (let k = 0; k < ch.corredores.length; k++) {
    const t = await p.evaluate((k) => window.__mdd.assaPeCorredor(k), k);
    if (t.length) novo[ch.corredores[k]] = t.flat();
    n += t.length;
  }
  console.log(`metade ${metade}: ${n} trechos, ${ch.corredores.length} corredores`);
  await p.close();
}
await b.close();
const velho = JSON.parse(readFileSync(ARQ, 'utf8'));
if (CONFERE) {
  const dif = Object.keys(novo).filter((k) => JSON.stringify(novo[k]) !== JSON.stringify(velho[k]));
  console.log(dif.length ? `FALHOU: ${dif.length} lugares mudaram desde a última gravação (rode sem --confere):\n  ${dif.join('\n  ')}` : 'OK: o pé das paredes está em dia');
  process.exit(dif.length ? 1 : 0);
}
const tudo = { ...velho, ...novo };
writeFileSync(ARQ, `{\n${Object.keys(tudo).sort().map((k) => `${JSON.stringify(k)}:[${tudo[k].join(',')}]`).join(',\n')}\n}\n`);
console.log('gravado', Object.keys(tudo).length, 'lugares');
