// node secreto.mjs <saida> [so]  : o final secreto inteiro, com os tempos de finais/lancarTempos.ts, e os créditos
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { grava } from '../cap7som/nwa/motor.mjs';
const [, , out] = process.argv; mkdirSync(out, { recursive: true });
const src = readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/finais/lancarTempos.ts', 'utf8').replace(/\/\/.*/g, '');
const val = (n) => Function('return ' + src.match(new RegExp(`export const ${n} = ([\\s\\S]*?)( as const)?;`))[1])();
const PL = val('PLANOS'), LUG = val('LUGARES'), BAT = val('BATIDAS'), PAR = val('PAREDES'), SOL = val('SOLTA'), PAROU = val('PAROU');
const ops = [[0, 'ambient', { wind: 0, size: 0.42, drip: 0, dripPan: 0, calm: false, paused: false, semMusica: true, quiet: true, chapter: 7 }]]; const mk = []; let t = 0.5; const S = (at, k, v = 1) => ops.push([at, 'final', 'lancar', k, v]);
S(t, 'comeca');
const D = {
  le: [[0.7, 'le'], [1.5, 'le', 1.1]], salta: [[0.5, 'mexe'], [2.2, 'salta'], [3.1, 'encaixa']], caderno: [], cubo: [[0, 'dobra']], mao: [[1.6, 'mao.fecha'], [5, 'mao.lanca']], ar: LUG.slice(1).map((x, i) => [x, 'ar.lugar', i + 1]),
  cai: [...BAT.map((x, i) => [x, 'cai', i]), [BAT[0], 'parte'], [PAROU, 'para']], cala: [], trinca: [[0.5, 'trinca', 1], [1.5, 'trinca', 2], [2.4, 'trinca', 3], [3.2, 'trinca', 4], [3.9, 'cairdado'], [5.4, 'racha']], abre: PAR.map((x, i) => [x, 'parede', i]), fora: [], folha: [],
};
for (const [n, d] of PL) { mk.push([+t.toFixed(2), n]); if (n === 'caderno' || n === 'fora') S(t + 0.001, n); for (const [e, k, v] of D[n]) S(t + e, k, v ?? 1); t += d; }
S(t, 'creditos'); t += 1; const R = +(process.env.ROLO ?? 36.5); S(t, 'rolo', R); mk.push([t, 'creditos']); t += R; S(t, 'fim'); mk.push([t, 'fim']); t += 3;
await grava(`${out}/secreto.wav`, { secs: t, ops }); writeFileSync(`${out}/secreto.wav.json`, JSON.stringify(mk)); console.log('PRONTO', t); process.exit(0);
