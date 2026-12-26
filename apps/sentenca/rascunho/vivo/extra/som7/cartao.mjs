// node cartao.mjs <saida> <conf|nao|denovo> [rolo] : o preto, o cartão, os créditos e o último glifo, com os tempos do jogo
import { mkdirSync, writeFileSync } from 'node:fs';
import { grava } from '../cap7som/nwa/motor.mjs';
const [, , out, id, rolo = '36.5'] = process.argv; mkdirSync(out, { recursive: true }); const R = +rolo;
const CART = 11.45; const ops = [[0, 'ambient', { wind: 0, size: 0.42, drip: 0, dripPan: 0, calm: false, paused: false, semMusica: true, quiet: true, chapter: 7 }], [0.3, 'final', id, 'comeca'], [0.4, 'final', id, 'creditos']];
const v = 1.4, r = v + CART, g = r + R; ops.push([v, 'final', id, 'veredito', CART], [r, 'final', id, 'rolo', R], [g, 'final', id, 'glifo']);
[1.2, 2.3, 4.35].forEach((d, k) => ops.push([g + d, 'final', id, 'palavra' + k])); const T = g + 15;
const f = `${out}/${id}.wav`; await grava(f, { secs: T, ops }); writeFileSync(f + '.json', JSON.stringify([[0, 'preto'], [v, 'cartao'], [v + 1.5, 'VOCE'], [v + 2.6, 'COND'], [v + 4.65, 'DELE'], [r - 3.36, 'porta'], [r, 'creditos'], [g, 'glifo']])); console.log('PRONTO', id); process.exit(0);
