// node finais.mjs <saida> <conf|nao|denovo|lancar> [creditos|cena] [dry]
import { mkdirSync, writeFileSync } from 'node:fs';
import { grava } from '../nwa/motor.mjs';
const [, , out, id, que = 'cena', dry] = process.argv; mkdirSync(out, { recursive: true });
// [plano, dur, [[em, deixa, força?]...]]
const P = {
  conf: [['juiz', 3.4, [[0.55, 'confirmado']]], ['dado', 6, []], ['pousa', 6, [[0, 'marca'], [2.2, 'degrau'], [3.5, 'pedra']]], ['giz', 7, [[2.68, 'giz']]], ['sombras', 7, [[0, 'passos']]], ['volta', 7.5, [[0, 'volta']]], ['museu', 9, [[6.1, 'clique']]], ['braseiro', 16, [[0, 'fogo'], [1, 'cinza'], [11, 'conta']]]],
  nao: [['juiz', 3.4, [[0.45, 'boato'], [2, 'apagam']]], ['risco', 4.4, [[0, 'risco']]], ['atravessa', 6, [[0, 'atravessa']]], ['dado', 7, [[4.6, 'apaga']]], ['manto', 10.5, [[0.5, 'desfaz'], [5.5, 'manto']]], ['chave', 3.6, [[1.5, 'chave']]], ['sobe', 10.5, [[0, 'sobe']]], ['boca', 6, [[0, 'fora']]], ['caderno', 15, [[0, 'vento'], [1, 'folha'], [4.4, 'folha', 0.8]]]],
  denovo: [['juiz', 3, []], ['dado', 4.8, []], ['escreve', 2.9, [[0, 'escreve']]], ['boca', 2.6, [[0, 'linhas']]], ['paratras', 3, [[0, 'paratras']]], ['giz', 5, [[1.42, 'giz'], [3.8, 'pega']]], ['cai', 5, [[0, 'cai']]], ['poco', 6, [[0, 'baque']]], ['capuz', 10, []], ['perguntas', 8, []], ['lanca', 12.5, [[1.05, 'sacode'], [3.5, 'lanca'], [7.6, 'bate'], [8.1, 'rola'], [11.3, 'corta']]]],
  lancar: [['le', 4.4, [[0.7, 'le'], [1.6, 'le', 1.1]]], ['salta', 6, [[0.5, 'mexe'], [2.5, 'salta'], [3.45, 'encaixa']]], ['giz', 5, [[2.15, 'parte']]], ['juiz', 4.4, []], ['conta', 2.8, [[0.5, 'po']]], ['portas', 6, [[0, 'portas']]], ['caderno', 5, [[0, 'caderno']]], ['cubo', 8, [[0, 'dobra'], [4.1, 'racha'], [5.1, 'fundo']]], ['rola', 12.6, [[1, 'batida', 1], [2.75, 'batida', 0.95], [4.7, 'batida', 0.9], [6.3, 'batida', 0.85], [9.15, 'batida', 1], [9.75, 'silencio']]], ['ponto', 5, []], ['queda', 6, [[0, 'queda']]], ['acorda', 5.6, [[0, 'respira']]], ['folha', 16, []]],
}[id];
const ops = [[0, 'ambient', { wind: 0, size: 0.42, drip: 0, dripPan: 0, calm: false, paused: false, semMusica: true, quiet: true, chapter: 7 }]]; const marcas = []; let t = 0.5;
if (que === 'cena') { ops.push([t, 'final', id, 'comeca']); for (const [n, d, S] of P) { marcas.push([+t.toFixed(2), n]); for (const [e, k, v] of S) ops.push([t + e, 'final', id, k, v ?? 1]); t += d; } ops.push([t, 'final', id, 'creditos']); marcas.push([t, 'fim']); t += id === 'conf' ? 7 : 5; }
else {
  const R = +(process.env.ROLO ?? 92), corre = +(process.env.CORRE ?? 1e9); ops.push([t, 'final', id, 'comeca'], [t + 0.05, 'final', id, 'creditos'], [t + 1, 'final', id, 'rolo', R]); const g = t + 1 + Math.min(R, corre); marcas.push([t + 1, 'rolo'], [g, 'glifo']);
  if (id !== 'lancar') { ops.push([g, 'final', id, 'glifo']); [1.2, 2.2, 3.1].forEach((d, k) => ops.push([g + d, 'final', id, 'palavra' + k])); t = g + 13; } else { ops.push([g, 'final', id, 'fim']); t = g + 3; }
}
const f = `${out}/${id}_${que}.wav`; await grava(f, { secs: t, ops, dry: dry === 'dry' }); writeFileSync(f + '.json', JSON.stringify(marcas)); console.log('PRONTO', f, t.toFixed(1)); process.exit(0);
