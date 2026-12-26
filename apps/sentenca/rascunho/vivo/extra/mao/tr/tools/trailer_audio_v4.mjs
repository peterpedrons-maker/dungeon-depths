// A TRILHA DO TRAILER, VERSÃO 4 (docs/TRAILER_ROTEIRO.md, «Versão 4»): o GRAVADOR das camadas que saem do próprio motor de som do jogo
// (a música do jogo de verdade, composta na hora pela classe Sfx, e os efeitos do jogo pelas mesmas funções que as salas chamam).
// Quem decide o que gravar, e mistura, é tools/trailer_audio_v4.py: ele escreve um JSON {camada: {secs, ops, seed, dry}} e chama este arquivo.
//   node tools/trailer_audio_v4.mjs <camadas.json> <pasta de saída>     (sobe um vite na porta 5311 se TRAILER_URL não responder)
// Cada camada é um `__mdd.renderAudio` (src/scene/audioRender.ts) num OfflineAudioContext; o sorteio do motor usa uma semente fixa por
// camada: gravar de novo dá a mesma faixa.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(new URL('../package.json', import.meta.url));
const { chromium } = require('playwright');
const APP = fileURLToPath(new URL('..', import.meta.url));
const SPEC = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3].replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5311/';

async function up(url) {
  try {
    return (await fetch(url)).ok;
  } catch {
    return false;
  }
}
let vite = null;
if (!(await up(URL0))) {
  const port = new URL(URL0).port || '5311';
  vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: APP, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up(URL0)); i++) await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
});
try {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  await ctx.addInitScript(() => {
    let s = 0x5e47e2a;
    window.__semente = (n) => (s = n);
    Math.random = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.goto(URL0 + '?intro=0&titulo=0&splash=0&lang=en', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__mdd, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; // (a gravação não precisa da imagem)
  });
  for (const [name, L] of Object.entries(SPEC)) {
    const t0 = Date.now();
    const b64 = await page.evaluate(([secs, ops, seed, dry]) => (window.__semente(seed), window.__mdd.renderAudio(secs, ops, dry)), [L.secs, L.ops, L.seed, L.dry ?? true]);
    writeFileSync(OUT + name + '.wav', Buffer.from(b64, 'base64'));
    console.log('camada', name, L.ops.length, 'operações', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
} finally {
  await browser.close();
  if (vite) process.kill(-vite.pid);
}
