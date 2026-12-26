import { modulo, malhas, pele, desenha, folha } from '../mao8/banca.mjs';
const M = await modulo(); const sc = M.makeScribeRig({}); await sc.ready; const x = malhas(sc);
for (let i = 0; i < 60; i++) sc.animate(1/60, i/60, {}); const X = pele(sc, x);
const q = [];
for (const [px, nome] of [[-0.33, 'D'], [0.33, 'E']]) for (const [ox, oz] of [[0, 1], [Math.sign(px), 0.05], [-0, -1]]) q.push(desenha(X, x.geometry, [], [px + ox * 0.8, 0.8, 0.05 + oz * 0.8], [px, 0.72, 0.05], 26, 300, 300));
folha(q, 3, '/tmp/claude-0/s/744101831698/scratchpad/mao/v0.png', ['direita, de frente','direita, de fora','direita, de tras','esquerda, de frente','esquerda, de fora','esquerda, de tras']);
process.exit(0);
