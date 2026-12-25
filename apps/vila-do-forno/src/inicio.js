// Carrega as imagens, prepara a profundidade e a água de cada lugar e liga o jogo
import { ligaMundo } from './mundo.js';
import { CASAS } from './casas.js';
import { usaFolha } from './efeitos.js';
const img = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('faltou ' + s)); i.src = s; });
const pix = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(i, 0, 0); return k.getImageData(0, 0, i.width, i.height).data; };
const LUG = { vila: [1080, 1020, 5, (x, y, z) => { const canal = x > 6.05 && x < 7.55; return Math.abs(z + 1) < 0.035 || (canal && ((Math.abs(z + 0.42) < 0.04 && y < 8.4) || (Math.abs(z - 2.05) < 0.05 && y > 9))); }], estrada: [1800, 1140, 0, (x, y, z) => Math.abs(z + 0.72) < 0.035], nogueiral: [1800, 1140, 1, (x, y, z) => Math.abs(z + 0.72) < 0.035], raizes: [1800, 1140, 0, () => false], brejo: [1800, 1140, 0, (x, y, z) => z < -0.235 && z > -0.31], torre: [1800, 1140, 1, (x, y, z) => [3.1, 1.1, -0.9].some((h) => Math.abs(z - h) < 0.04)], candeia: [1800, 1140, 1, (x, y, z) => Math.abs(z + 0.72) < 0.035] };
for (const n of Object.keys(CASAS)) LUG[n] = [800, 800, 0.9, () => false];
const lugar = async (n) => {
  const [W, H, CY, molha] = LUG[n], [i, p, d] = await Promise.all([img(n + '.png'), img(n + '_fundo.png'), fetch(n + '.json').then((r) => r.json())]), dd = pix(p), z = new Float32Array(W * H); // a água em listas simples, com o começo de cada linha: só se percorre o que está na tela
  for (let k = 0; k < W * H; k++) z[k] = 60 + ((dd[k * 4] * 256 + dd[k * 4 + 1]) / 65535) * 80;
  const medeAgua = (z) => { // também se mede de novo quando um andar da Torre seca
    const alt_ = (k) => 0.8660254 * ((H / 2 - ((k / W) | 0)) / 36 + CY) + 0.5 * (100 - z[k]), plano = (k) => n !== 'torre' || [-4 * W, 4 * W].some((d) => k + d >= 0 && k + d < W * H && Math.abs(alt_(k + d) - alt_(k)) < 0.03); // na Torre, a parede também passa pela altura da água: água é o que é plano
    const px = [], xs = [], ys = [], linha = new Int32Array(H + 1); for (let k = 0; k < W * H; k++) { const sx = k % W, sy = (k / W) | 0, sv = (H / 2 - sy) / 36 + CY, q = 100 - z[k], h = 0.8660254 * sv + 0.5 * q, v = 0.5 * sv - 0.8660254 * q, u = (sx - W / 2) / 36, x = (u - v) / Math.SQRT2, y = (u + v) / Math.SQRT2; if (!sx) linha[sy] = px.length; if (molha(x, y, h) && plano(k)) { px.push(sx); xs.push(x); ys.push(y); } }
    linha[H] = px.length; return { px: Int16Array.from(px), xs: Float32Array.from(xs), ys: Float32Array.from(ys), linha }; }, agua = medeAgua(z);
  if (CASAS[n]) { const cor = pix(i); return { W, cor, vivo: cor.slice(), z, zv: z, tc: cor, tz: z, pecas: [], agua, obst: [], a: d.a, b: d.b, redonda: d.redonda, porta: d.porta, caixas: d.caixas }; } // dentro de casa nada some: só há paredes no fundo
  // o chão sem nada alto (`tras`) e as peças altas, cada uma com cor e profundidade: a que fica na frente de alguém some, e o que há atrás dela aparece inteiro
  const [ti, tp, pi, pp] = await Promise.all([img(n + '_tras.png'), img(n + '_tras_fundo.png'), img(n + '_pecas.png'), img(n + '_pecas_fundo.png')]), tc = pix(ti), td = pix(tp), tz = new Float32Array(W * H), prof = (a, k) => 60 + ((a[k * 4] * 256 + a[k * 4 + 1]) / 65535) * 80; for (let k = 0; k < W * H; k++) if (td[k * 4 + 2] > 128) tz[k] = prof(td, k);
  const pc = pix(pi), pd = pix(pp), LA = pi.width, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pecas = d.pecas.map(([x, y, w, h, ax, ay, z0, pe, nome]) => {
    const cor = new Uint8Array(w * h * 3), zp = new Float32Array(w * h), lim = new Uint8Array(w * h); // lim: em que passo (1 a 8) o pixel some; 255 = é o pé, nunca some
    for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) { const a = (ay + q) * LA + ax + p, k = q * w + p; if (pd[a * 4 + 2] < 128) continue; zp[k] = prof(pd, a); for (let c = 0; c < 3; c++) cor[k * 3 + c] = pc[a * 4 + c]; const b = B[(((y + q) & 3) << 2) | ((x + p) & 3)], alt = 0.8660254 * ((H / 2 - y - q) / 36 + CY) + 0.5 * (100 - zp[k]) - z0; lim[k] = pe && alt < pe + (b / 16) * 0.3 ? 255 : 1 + (b >> 1); }
    for (let k = 0; k < w * h; k++) { const a = (ay + ((k / w) | 0)) * LA + ax + (k % w); if (zp[k] && pd[a * 4 + 2] < 220) { let v = 255; for (const n of [-w - 1, -w, 1 - w, -1, 1, w - 1, w, w + 1]) if (lim[k + n] && lim[k + n] < v) v = lim[k + n]; lim[k] = v; } } // a linha do contorno some junto com o que ela contorna
    return { x, y, w, h, cor, z: zp, lim, nome, viz: [], q: 0, n: 0, t: 0 };
  });
  for (const a of pecas) a.viz = pecas.filter((b) => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h);
  const cor = pix(i), r = { W, cor, vivo: cor.slice(), z, zv: z.slice(), tc, tz, pecas, agua, medeAgua, obst: d.obst, obst0: d.obst, lumes: d.lumes ?? undefined }; if (d.chao) { const c = await img(n + '_chao.png'), m = pix(c), a = new Uint8Array(c.width * c.height); for (let k = 0; k < a.length; k++) a[k] = m[k * 4]; r.chao = { w: c.width, h: c.height, d: a }; }
  if (!location.search.includes('semsolido')) { const c = await img(n + '_solido.png'), m = pix(c), a = new Uint8Array(c.width * c.height); for (let k = 0; k < a.length; k++) a[k] = m[k * 4] > 127 ? 1 : 0; r.solido = { w: c.width, h: c.height, d: a }; } // tudo o que parece sólido é sólido (tools/solidos.cjs)
  return r;
};
// os lugares longe do começo só se carregam quando a viagem chega perto deles
const guardados = {}, busca = (n) => (guardados[n] ??= lugar(n).catch((e) => { delete guardados[n]; throw e; }));
busca.larga = (n) => { delete guardados[n]; };
// uma folha de sprites vira um índice por pixel e uma paleta: leve na memória, e dá para trocar as tintas do herói
const indexa = (im) => { const d = pix(im), w = im.width, ix = new Uint16Array(w * im.height), pal = [0, 0, 0], m = new Map(); for (let k = 0; k < ix.length; k++) { if (d[k * 4 + 3] < 128) continue; const c = (d[k * 4] << 16) | (d[k * 4 + 1] << 8) | d[k * 4 + 2]; let n = m.get(c); if (!n) { n = pal.length / 3; m.set(c, n); pal.push(c >> 16, (c >> 8) & 255, c & 255); } ix[k] = n; } return { w, ix, pal: Float32Array.from(pal) }; };
try {
  const [vila, estrada, retratos, tintas, fx, , ...fs] = await Promise.all([lugar('vila'), lugar('estrada'), img('retratos.png'), fetch('tintas.json').then((r) => r.json()), img('efeitos.png'), document.fonts?.load('20px "Jersey 15"').catch(() => 0), ...['gente', 'feitos1', 'feitos2', 'feitos3', 'mato', 'mato2', 'mato3', 'gente2', 'mato4', 'gente3', 'mato5', 'feitos4', 'acoes2', 'festa', 'acoes'].map((n) => img(n + '.png'))]);
  usaFolha(fx); const folhas = []; for (const f of fs) { folhas.push(indexa(f)); await new Promise((r) => setTimeout(r)); }
  document.getElementById('erro').remove(); globalThis.vila = ligaMundo({ bg: { vila, estrada }, busca, folhas, retratos, tintas });
} catch (e) { const p = document.getElementById('erro'); if (p) p.textContent = 'Não consegui carregar o jogo. Recarregue a página.'; console.error(e); }
