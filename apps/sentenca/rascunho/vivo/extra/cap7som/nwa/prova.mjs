import { M, grava } from './motor.mjs';
const t0 = Date.now();
await grava('/tmp/claude-0/s/744101831698/scratchpad/cap7som/nwa/prova.wav', { secs: 8, dry: true, ops: [[0, 'vol', 0.8, 1, 0.8], [0, 'ambient', { chapter: 6, size: 0.8, semMusica: true, quiet: true }], [0, 'scene', 'game'], [1, 'play', 'sino', 0.55, 'a1', 0.3], [5, 'steps', 'stone', 3, 0.5]] });
console.log('ok', Date.now() - t0); process.exit(0);
