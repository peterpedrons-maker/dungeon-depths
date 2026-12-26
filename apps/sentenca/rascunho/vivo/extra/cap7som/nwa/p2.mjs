import { OfflineAudioContext } from 'node-web-audio-api';
const c = new OfflineAudioContext(2, 48000*2, 48000); const g = c.createGain(); const o = c.createOscillator(); o.connect(g).connect(c.destination); o.start();
let n = 0; const ps = [];
for (let i = 1; i < 187; i++) ps.push(c.suspend(i * 512 / 48000).then(() => { n++; g.gain.value = i % 2; return c.resume(); }).catch((e) => { if (n < 3) console.log(i, e, e.cause); }));
const b = await c.startRendering(); console.log(n, b.length);
