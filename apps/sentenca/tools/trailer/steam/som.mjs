// o SOM DO JOGO de cada plano da Steam: refaz as chamadas que o jogo fez ao motor de som durante a gravação (../v5/som5.mjs), sem a música.
// node tools/trailer/steam/som.mjs [pasta…] : cada pasta tem som/<plano>.json; sai clips/<plano>.wav ao lado do vídeo
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { createRequire } from 'module';
import { OUT, URL0 } from './lib.mjs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright');
const PRE = 3;
const FORA = new Set(['scene', 'leaveTitle', 'titleMusic', 'gameMusic', 'listMusic', 'musicTest', 'silence', 'prepare', 'unlock', 'init', 'suspend', 'setMode', 'setVolumes', 'decode', 'debug', 'music']);
const pastas = process.argv.slice(2).length ? process.argv.slice(2).map((p) => p.replace(/\/?$/, '/')) : [OUT];
const jobs = pastas.flatMap((p) => readdirSync(p + 'som').filter((f) => f.endsWith('.json')).map((f) => {
  const d = JSON.parse(readFileSync(p + 'som/' + f, 'utf8'));
  // o traço do teste (__mdd.stroke) não passa pela mão, e por isso não soa: aqui entra a chamada que o jogo faz a cada quadro com o giz na parede
  if (d.plano === 'giz_escreve') for (let t = 0.12; t < 1.95; t += 1 / 60) d.snd.push([t, 'scratch', [t < 1.56 || t > 1.78 ? (t < 1.88 ? 1 : 0) : 0, false], 0]);
  return { saida: `${p}clips/${d.plano}.wav`, nome: d.plano, dur: d.dur, snd: d.snd.filter((s) => s[3] === 0 && !FORA.has(s[1]) && s[0] < d.dur).map((s) => [s[0] + PRE, s[1], s[2]]) };
}));
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--mute-audio'] });
const page = await b.newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
await page.goto(URL0 + 'tools/trailer/steam/som.html'); // (uma página vazia: só o motor de som, sem o jogo)
for (const j of jobs) {
  const b64 = await page.evaluate(async ([ops, secs, pre]) => {
    const m = await import('/src/scene/audio.ts');
    const sr = 48000, oac = new OfflineAudioContext(2, Math.ceil((secs + pre) * sr), sr), s = new m.Sfx();
    s.tudoJa = true;
    await s.init(oac, false);
    s.setVolumes(0.7, 0, 1);
    const call = (o) => { try { s[o[1]]?.(...o[2]); } catch (e) { console.warn('som', o[1], e?.message); } };
    const at = new Map();
    for (const o of ops) {
      if (o[0] <= 0) { call(o); continue; }
      const q = Math.round((o[0] * sr) / 128) * 128;
      if (!at.has(q)) at.set(q, []);
      at.get(q).push(o);
    }
    for (const [q, l] of at) void oac.suspend(q / sr).then(() => { l.forEach(call); void oac.resume(); });
    const buf = await oac.startRendering(), n0 = Math.round(pre * sr), n = buf.length - n0;
    const o = new Int16Array(n * 2), A = buf.getChannelData(0), B = buf.getChannelData(1);
    for (let i = 0; i < n; i++) { o[2 * i] = Math.max(-1, Math.min(1, A[i + n0])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, B[i + n0])) * 32767; }
    const y = new Uint8Array(o.buffer); let t = '';
    for (let i = 0; i < y.length; i += 0x8000) t += String.fromCharCode(...y.subarray(i, i + 0x8000));
    return btoa(t);
  }, [j.snd, j.dur, PRE]);
  const pcm = Buffer.from(b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(j.saida, Buffer.concat([h, pcm]));
  console.log('ok som', j.nome, j.snd.length);
}
await b.close();
