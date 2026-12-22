// o SOM DO JOGO de cada clipe (o trailer de 14/12): refaz, num OfflineAudioContext, as chamadas que o jogo fez ao motor de som durante a gravação
// (só as de fora, d = 0: play, step, bounce, fire, ambient, tick...), nos mesmos instantes, com a música desligada (setVolumes(1, 0, 1)): sai um WAV
// de 48 kHz do tamanho do clipe (o geral 3 dB abaixo do jogo), e o clipe com o som (`<nome>_som.mp4`). As escolhas ao acaso do motor (qual gravação de passo, de estalo) podem
// sair outras; os tempos são os da imagem. node som5.mjs [planos...]   (sem nomes: todos os planos_*.json e a abertura)
import { open, OUT } from './lib5.mjs';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { execFileSync } from 'child_process';
const only = process.argv.slice(2);
const PRE = 3; // (s) o som começa 3 s antes do clipe: os laços (fogo, vento, corrente) já chegam soando
const FORA = new Set(['scene', 'leaveTitle', 'titleMusic', 'gameMusic', 'listMusic', 'musicTest', 'silence', 'prepare', 'unlock', 'init', 'suspend', 'setMode', 'setVolumes', 'decode', 'debug', 'music']);
// sons tirados de um clipe: no C2 (a ponte, logo depois da Varanda) o giz do Escrivão riscando do outro lado da fenda e o risco voltando no pilar
// (ele não aparece no plano; o som dele não entra)
const TIRA = { C2: new Set(['giz']) };
const jobs = [];
for (const f of readdirSync(OUT)) {
  const m = f.match(/^planos_([A-Z]\d+[a-z]?)\.json$/);
  if (!m || (only.length && !only.includes(m[1]))) continue;
  const d = JSON.parse(readFileSync(OUT + f, 'utf8'));
  const tira = TIRA[m[1]] ?? new Set();
  jobs.push({ name: m[1], dur: d.dur, snd: d.snd.filter((s) => s[3] === 0 && !FORA.has(s[1]) && !(s[1] === 'play' && tira.has(s[2][0])) && s[0] < d.dur + 0.01).map((s) => [s[0] + PRE, s[1], s[2]]) });
}
// a abertura: A1 e A2 saem do mesmo registro (os tempos são do relógio do jogo; cada clipe começa em a1Start / a2T0)
if (existsSync(OUT + 'abertura5_normal.json') && (!only.length || only.some((n) => n === 'A1' || n === 'A2'))) {
  const d = JSON.parse(readFileSync(OUT + 'abertura5_normal.json', 'utf8'));
  // (o registro da abertura é o 1º, sem a profundidade das chamadas: dele saem só as gravações que tocaram, `sample` e `fxNote`, com os mesmos
  // parâmetros; sem os laços contínuos)
  const legado = d.snd.length && d.snd[0].length < 4;
  const ok = (s) => (legado ? s[1] === 'sample' || s[1] === 'fxNote' : s[3] === 0 && !FORA.has(s[1]));
  const cut = (t0, dur) => d.snd.filter((s) => ok(s) && s[0] >= t0 - PRE && s[0] < t0 + dur + 0.01).map((s) => [s[0] - t0 + PRE, s[1], s[2]]);
  const durOf = (n) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT + `clips/${n}.mp4`]).toString().trim();
  if (!only.length || only.includes('A1')) jobs.push({ name: 'A1', dur: durOf('A1'), snd: cut(d.a1Start, durOf('A1')) });
  if (!only.length || only.includes('A2')) jobs.push({ name: 'A2', dur: durOf('A2'), snd: cut(d.a2T0, durOf('A2')) });
}
const { browser, ev } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en' });
for (const j of jobs) {
  const b64 = await ev(async ([ops, secs, pre]) => {
    const m = await import('/src/scene/audio.ts');
    const sr = 48000;
    const oac = new OfflineAudioContext(2, Math.ceil((secs + pre) * sr), sr);
    const s = new m.Sfx();
    await s.init(oac, false);
    s.setVolumes(0.7, 0, 1); // (a música desligada; o geral 3 dB abaixo: a porta e o resolvido juntos chegavam a 0 dB)
    const call = (o) => { try { s[o[1]]?.(...o[2]); } catch (e) { console.warn('som', o[1], e?.message); } };
    const at = new Map();
    for (const o of ops) {
      if (o[0] <= 0) { call(o); continue; }
      if (o[0] >= secs + pre - 0.01) continue;
      const q = Math.round((o[0] * sr) / 128) * 128; // (o quantum do contexto)
      if (!at.has(q)) at.set(q, []);
      at.get(q).push(o);
    }
    for (const [q, list] of at) void oac.suspend(q / sr).then(() => { list.forEach(call); void oac.resume(); });
    const buf = await oac.startRendering();
    // o WAV, sem os segundos de antes (16 bits, estéreo)
    const n0 = Math.round(pre * sr), n = buf.length - n0, ch = 2;
    const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const w = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true);
    out.setUint16(22, ch, true); out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true);
    out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * ch * 2, true);
    const data = [buf.getChannelData(0), buf.getChannelData(1)];
    let o = 44;
    for (let i = n0; i < buf.length; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, data[c][i])); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    const bytes = new Uint8Array(out.buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }, [j.snd, j.dur, PRE]);
  const wav = OUT + `clips/${j.name}.wav`;
  writeFileSync(wav, Buffer.from(b64, 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', OUT + `clips/${j.name}.mp4`, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', OUT + `clips/${j.name}_som.mp4`]);
  console.log('ok som', j.name, j.snd.length, 'chamadas');
}
await browser.close();
