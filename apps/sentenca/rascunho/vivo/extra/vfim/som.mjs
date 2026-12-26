// node som.mjs <id> : o som do final, do registro da filmagem (o mesmo motor de som do jogo, fora do navegador)
import { readFileSync } from 'node:fs'; import { grava } from '../cap7som/nwa/motor.mjs';
const id = process.argv[2], D = '/tmp/claude-0/s/744101831698/scratchpad/vfim/'; const { secs, log } = JSON.parse(readFileSync(`${D}${id}_log.json`));
const PRE = 1; // (o `comeca` vai antes, para os sons estarem carregados)
const ops = [[0, 'ambient', { wind: 0, size: 0.42, drip: 0, dripPan: 0, calm: false, paused: false, semMusica: true, quiet: true, chapter: 7 }]];
for (const [t, k, ...a] of log) k === 'final' ? ops.push([a[1] === 'comeca' ? t + 0.2 : t + PRE, 'final', a[0], a[1], a[2] ?? 1]) : ops.push([t + PRE, 'play', a[0], a[1] ?? 1, a[2] ?? undefined, a[3] ?? 0]);
await grava(`${D}${id}.wav`, { secs: secs + PRE + 0.5, ops }); console.log('PRONTO', secs); process.exit(0);
