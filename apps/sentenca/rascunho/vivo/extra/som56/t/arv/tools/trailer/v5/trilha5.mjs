// A TRILHA DO TRAILER, VERSÃO 5 (docs/TRAILER_ROTEIRO.md, «Versão 5»): o GRAVADOR. Toca o motor de som do PRÓPRIO JOGO (a classe Sfx de
// src/scene/audio.ts, os mesmos arquivos e a mesma música composta na hora) num OfflineAudioContext, com semente fixa: gravar de novo dá a
// mesma faixa. Quem decide o que gravar e mistura é trilha5.py: ele escreve um JSON {camada: {secs, seed, music, dry, tick, ops}} e chama
// este arquivo.
//   node tools/trailer/v5/trilha5.mjs <camadas.json> <pasta de saída>
// (sobe um vite sem recarga na porta 5313 se TRAILER_URL não responder; Chromium em CHROME)
// Cada operação é [t (s), método, [argumentos]]: QUALQUER método da Sfx (os públicos, que as salas chamam: play, step, glyph, fire, ambient,
// tick...; e os de dentro, que o próprio motor usa: sample, note, fxNote), chamado no instante t como o jogo chamaria; 'set' muda campos do
// motor (por exemplo, nextBreath = 1e9: a Casa não "respira" por sorteio no meio de uma camada). t <= 0: antes de a gravação começar.
// `tick` (s) = o motor recebe tick() nesse passo, como no jogo (0 = os tick() vêm nas operações: as gravações dos clipes já os têm).
// `music` = a música do jogo ligada (as camadas de efeitos são gravadas com ela desligada); `dry` = sem o "ar" da sala (o laço grave de vento).
// Sai <camada>.wav (estéreo, 48 kHz, ponto flutuante de 32 bits: nada é cortado aqui) e <camada>.notas.json (as notas que o motor tocou,
// para a mistura saber onde cada acorde da música começa).
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
const APP = fileURLToPath(new URL('../../../', import.meta.url));
const SPEC = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3].replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5313/';

async function up(url) {
  try {
    return (await fetch(url)).ok;
  } catch {
    return false;
  }
}
let vite = null;
if (!(await up(URL0))) {
  const port = new URL(URL0).port || '5313';
  vite = spawn('npx', ['vite', '--config', 'vite.nohmr.config.ts', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: APP, stdio: 'ignore', detached: true });
  for (let i = 0; i < 240 && !(await up(URL0)); i++) await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
});
try {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  // o acaso do motor (qual gravação de passo, de estalo, a harpa da música) vem de uma semente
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
  await page.waitForFunction(() => window.__mdd, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  // (a gravação não precisa da imagem, e nada mais na página pode puxar números do sorteio no meio de uma camada)
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const top = window.setTimeout(() => 0, 0);
    for (let i = 0; i <= top + 1000; i++) {
      window.clearTimeout(i);
      window.clearInterval(i);
    }
    window.setTimeout = () => 0;
    window.setInterval = () => 0;
  });
  for (const [name, L] of Object.entries(SPEC)) {
    const t0 = Date.now();
    const info = await page.evaluate(async ([L]) => {
      const m = await import('/src/scene/audio.ts');
      const sr = 48000;
      const n = Math.ceil(L.secs * sr);
      const oac = new OfflineAudioContext(2, n, sr);
      window.__semente(L.seed);
      const s = new m.Sfx();
      await s.init(oac, false);
      window.__semente(L.seed + 1);
      s.setVolumes(0.8, L.music ? 0.6 : 0, 0.8); // (os volumes padrão do jogo; sem música = o modo "só efeitos")
      if (L.dry) s.toneG = null; // (o ganho dele nasce em zero e ninguém mais o sobe)
      // o que o motor tocou (as notas e os acordes da música), para a mistura
      const notas = [];
      const P = Object.getPrototypeOf(s);
      for (const k of ['note', 'scheduleChord', 'scheduleCoda', 'harpPhrase', 'flutePhrase', 'startPhrase']) {
        const f = P[k];
        s[k] = function (...a) {
          notas.push([+oac.currentTime.toFixed(4), k, k === 'note' ? [a[0], a[1], +a[2].toFixed(4), a[3]] : k === 'scheduleChord' ? [a[0].root, +a[1].toFixed(4), a[2]] : k === 'scheduleCoda' ? [+a[0].toFixed(4)] : []]);
          return f.apply(this, a);
        };
      }
      const call = (o) => {
        try {
          if (o[1] === 'set') Object.assign(s, o[2][0]);
          else s[o[1]](...(o[2] ?? []));
        } catch (e) {
          console.warn('som', o[1], e?.message);
        }
      };
      const ops = L.ops.slice();
      if (L.tick > 0) for (let t = L.tick; t < L.secs - 0.01; t += L.tick) ops.push([t, 'tick', [L.tick], 1]);
      // (a ordem: no mesmo instante, primeiro o que a camada pede, depois o tick)
      ops.sort((a, b) => a[0] - b[0] || (a[3] ?? 0) - (b[3] ?? 0));
      const at = new Map();
      for (const o of ops) {
        if (o[0] <= 0) {
          call(o);
          continue;
        }
        if (o[0] >= L.secs - 0.01) continue;
        const q = Math.round((o[0] * sr) / 128) * 128; // (o quantum do contexto: 2,7 ms)
        if (!at.has(q)) at.set(q, []);
        at.get(q).push(o);
      }
      for (const [q, list] of at) void oac.suspend(q / sr).then(() => {
        list.forEach(call);
        void oac.resume();
      });
      const buf = await oac.startRendering();
      window.__buf = [buf.getChannelData(0), buf.getChannelData(1)];
      let pk = 0;
      for (const c of window.__buf) for (let i = 0; i < c.length; i++) pk = Math.max(pk, Math.abs(c[i]));
      return { n: buf.length, pk, notas };
    }, [L]);
    // o WAV em ponto flutuante, em pedaços (uma string só estouraria a memória)
    const n = info.n;
    const data = Buffer.alloc(n * 8);
    const CH = 1 << 20;
    for (let i0 = 0; i0 < n; i0 += CH) {
      const b64 = await page.evaluate(([i0, CH]) => {
        const [l, r] = window.__buf;
        const m = Math.min(CH, l.length - i0);
        const f = new Float32Array(m * 2);
        for (let i = 0; i < m; i++) {
          f[2 * i] = l[i0 + i];
          f[2 * i + 1] = r[i0 + i];
        }
        const bytes = new Uint8Array(f.buffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return btoa(bin);
      }, [i0, CH]);
      Buffer.from(b64, 'base64').copy(data, i0 * 8);
    }
    const h = Buffer.alloc(58);
    h.write('RIFF', 0);
    h.writeUInt32LE(50 + data.length, 4);
    h.write('WAVEfmt ', 8);
    h.writeUInt32LE(18, 16);
    h.writeUInt16LE(3, 20); // (IEEE float)
    h.writeUInt16LE(2, 22);
    h.writeUInt32LE(48000, 24);
    h.writeUInt32LE(48000 * 8, 28);
    h.writeUInt16LE(8, 32);
    h.writeUInt16LE(32, 34);
    h.writeUInt16LE(0, 36);
    h.write('fact', 38);
    h.writeUInt32LE(4, 42);
    h.writeUInt32LE(n, 46);
    h.write('data', 50);
    h.writeUInt32LE(data.length, 54);
    writeFileSync(OUT + name + '.wav', Buffer.concat([h, data]));
    writeFileSync(OUT + name + '.notas.json', JSON.stringify(info.notas));
    await page.evaluate(() => (window.__buf = null));
    console.log('camada', name, L.ops.length, 'operações, pico', info.pk.toFixed(3), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
} finally {
  await browser.close();
  if (vite) process.kill(-vite.pid);
}
