// node grava_puzzle.mjs <plano> [<plano>…] [prova=8]  — prova=N: só N fotos espalhadas (OUT/probe), sem vídeo
import { grava } from './lib.mjs';
import { PLANOS_PUZZLE as PLANOS } from './planos_puzzle.mjs';
const a = process.argv.slice(2);
const prova = +(a.find((x) => x.startsWith('prova='))?.slice(6) ?? 0);
const T0 = Date.now();
for (const n of a.filter((x) => !x.includes('='))) {
  if (!PLANOS[n]) { console.log('plano?', Object.keys(PLANOS).join(' ')); continue; }
  try { await grava(n, PLANOS[n], { prova }); } catch (e) { console.log('FALHOU', n, e.message.slice(0, 400)); }
  console.log(n, ((Date.now() - T0) / 1000).toFixed(0) + ' s');
}
