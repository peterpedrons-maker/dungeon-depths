// O MAPA DAS DUAS METADES (DESIGN.md §275): o jogo monta só a metade do mundo em que o jogador está; o mapa do caderno mostra as duas. Este
// programa abre cada metade e grava em `src/scene/mapa_metades.json` a caixa, a forma, os andares e os furos de cada sala e o caminho de cada
// corredor. Rode de novo quando uma sala mudar de lugar ou de tamanho, ou quando entrar sala nova.
// Precisa do servidor: npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5317
// Uso: node tools/bake_mapa.mjs [--url http://127.0.0.1:5317/] [--confere]
//   --confere: não grava; falha se o arquivo estiver diferente do mundo de agora, ou se os furos não forem 21
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5317/';
const CONFERE = args.includes('--confere');
const ARQ = new URL('../src/scene/mapa_metades.json', import.meta.url);
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const novo = [];
for (const metade of [0, 1]) {
  const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto(`${URL0}?cap4=1&ir=${metade ? 'pedrasolta' : 'alousa'}&titulo=0&intro=0&splash=0&lang=pt`);
  await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 180000 });
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => window.__mdd.mapaCru());
  novo.push(JSON.parse(JSON.stringify(m, (_k, v) => (typeof v === 'number' ? +v.toFixed(2) : v))));
  console.log(`metade ${metade}: ${m.salas.length} salas, ${m.paths.length} caminhos, ${m.salas.reduce((n, r) => n + (r.holes?.length ?? 0), 0)} furos`);
  await p.close();
}
await b.close();
const furos = novo.flatMap((m) => m.salas).reduce((n, r) => n + (r.holes?.length ?? 0), 0);
const texto = `[\n${novo.map((m) => `{"salas":[\n${m.salas.map((r) => JSON.stringify(r)).join(',\n')}\n],"paths":[\n${m.paths.map((r) => JSON.stringify(r)).join(',\n')}\n]}`).join(',\n')}\n]\n`;
if (CONFERE) {
  const igual = readFileSync(ARQ, 'utf8') === texto;
  console.log(igual && furos === 21 ? 'OK: o mapa das duas metades está em dia, com os 21 furos' : `FALHOU: ${igual ? '' : 'o mapa mudou desde a última gravação (rode sem --confere); '}${furos} furos`);
  process.exit(igual && furos === 21 ? 0 : 1);
}
writeFileSync(ARQ, texto);
console.log('gravado;', furos, 'furos no total');
