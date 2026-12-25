// Ninguém flutua: em cada figura e em cada quadro de andar, parado e na luta, o ponto mais baixo do desenho fica na linha do chão (quem voa fica de fora); e, andando, o pé do chão quase não escorrega. Uso (com o jogo no ar): node tools/pisa.cjs [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let ruim = 0; await p.goto(process.argv[2] ?? 'http://127.0.0.1:5198/');
  const r = await p.evaluate(async () => {
    const C = 96, VOA = [20, 21, 39, 51, 63, 71], doLado = (l) => (l > 39 ? l + 20 : l > 33 ? l + 14 : l + 6), pega = async (n) => { const i = new Image(); i.src = n + '.png'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
    const baixo = (F, c, l) => { for (let j = C - 1; j >= 0; j--) for (let i = 0; i < C; i++) if (F.d[((l * C + j) * F.w + c * C + i) * 4 + 3] > 127) return j; return -1; }, mal = [], fol = ['gente', 'feitos1', 'feitos2', 'feitos3', 'mato', 'mato2', 'mato3', 'gente2', 'mato4', 'gente3', 'mato5', 'feitos4']; let n = 0;
    for (const [k, nome] of fol.entries()) { const F = await pega(nome); for (let f = 0; f < F.h / C / 8; f++) { const fig = k * 6 + f; if (VOA.includes(fig)) continue; for (let d = 0; d < 8; d++) { const q = Array.from({ length: 13 }, (_, c) => baixo(F, c, f * 8 + d)), a = Math.min(...q), z = Math.max(...q); n++; if (a < 79 || z - a > 7) mal.push(`fig ${fig} lado ${d}: de ${a} a ${z}`); } } }
    const A = await pega('acoes'); for (let l = 0; l < A.h / C; l++) { if (VOA.includes(doLado(l))) continue; const q = [0, 1, 2, 3, 4, 5, 6, 7, 8, 24, 25, 26, 27, 34, 35].map((c) => baixo(A, c, l)); n++; if (Math.min(...q) < 79) mal.push(`luta, fig ${doLado(l)}: ${Math.min(...q)}`); } return { mal, n };
  });
  for (const m of r.mal) { ruim++; console.log('RUIM', m); } console.log(r.n, 'filas de quadros conferidas'); await b.close(); if (ruim) process.exit(1);
})().catch((e) => { console.error('PAROU', e.message.slice(0, 300)); process.exit(1); });
