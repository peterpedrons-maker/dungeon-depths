import { readFileSync, writeFileSync } from 'node:fs';
import { cai, manda } from '/home/user/dungeon-depths/apps/sentenca/src/scene/torreRegra.js';
const src = readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5ferrovelho.ts', 'utf8');
const S = JSON.parse(src.match(/\nconst SALA = ([\s\S]*?); \/\/ fim da SALA/)[1]);
const TR = S.torre, cx = (c) => 3 - c, slot = (i) => TR.y0 - i * TR.passo;
const O = [0, -5.6, Math.PI];
const pan = (x, z) => { const dx = x - O[0], dz = z - O[1], d = Math.hypot(dx, dz); return +Math.max(-1, Math.min(1, (dx * Math.cos(O[2]) - dz * Math.sin(O[2])) / d)).toFixed(2); };
export const ops = [], marcas = [];
const op = (t, k, v, x, z = TR.z) => ops.push([+t.toFixed(3), 'play', 'cap5', v, k, pan(x, z)]);
const TX = (id) => (S.bancada.teclas.indexOf(id) - 4) * -S.bancada.passo;
export function voa(ordem, T) {
  let fim = 0; const res = [];
  S.bolas.forEach((b, k) => {
    const { por, col } = cai(S.calhas, ordem, b); let t = 0.35 + k * 1.1; let p = [cx(b.col), TR.bocal];
    op(T + t - 0.14, 'garra', 1, p[0]);
    const vai = (q, queda) => { const d = queda ? 1.15 * Math.sqrt(Math.max(0.02, p[1] - q[1]) / 4.9) : Math.hypot(p[0] - q[0], p[1] - q[1]) / 2.1; const a = [t, p]; t += d; p = q; return [...a, d]; };
    for (const h of por) {
      const c = S.calhas.find((q) => q.id === h.id), L = Math.abs(c.baixo - c.alto), alt = (col) => slot(h.i) - TR.desce * Math.abs(col - c.alto) / L;
      vai([cx(h.de), alt(h.de) + b.r], true); op(T + t, (c.vao ? 'grade' : 'chapa') + b.tam, 1, p[0]);
      const pt = cx(h.para) + Math.sign(cx(h.de) - cx(h.para)) * 0.35;
      const [t0, a, d] = vai([pt, slot(h.i) - TR.desce + b.r], false);
      for (let u = 0; u < d; u += 1 / 30) op(T + t0 + u, `rola${b.tam}${'cgl'[c.vao]}`, 1, a[0] + (pt - a[0]) * (u / d));
      vai([cx(h.para), slot(h.i) - TR.desce + b.r - 0.12], false);
    }
    const boa = col === b.taca, x = cx(col);
    if (boa) { vai([x, TR.taca + 0.05], true); op(T + t, 'taca' + b.tam, 1, x); op(T + t, 'tranca', 1, 7.9, S.mundo.saida.z); }
    else {
      const o = S.bolas.find((q) => q.taca === col);
      if (o && o.r < b.r) { vai([x, TR.taca], true); op(T + t, 'aro' + b.tam, 1, x); } else { vai([x, 0.27 + b.r], true); op(T + t, 'sucata' + b.tam, 1, x); }
      t += 0.42; op(T + t, 'sucata' + b.tam, 0.55, x);
    }
    res.push([b.id, por.length, boa]); fim = Math.max(fim, t);
  });
  return [fim + 0.7, res];
}
const amb = (calm = true) => ['ambient', { wind: 0, size: 0.7, drip: 0, dripPan: 0, calm, paused: false, chapter: 5, quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [9, 24], dripFar: 0.8, windTone: 0.6, verbLP: 6000, nearK: 1.1 }, fontes: { queda: { v: 0.05, pan: -0.9, lp: 340 } } }];
const m = (t, x) => marcas.push([+t.toFixed(1), x]);
function frase(T, [s, p, r], ult = 1) {
  [s, p, r].forEach((k, i) => op(T + i * 0.55, 'tecla', 1, TX(k), -4.3));
  const C = T + 1.95; op(C, 'calhaAnda', 1, 0); op(C, 'portinhola', 1, -6.75, 0); op(C + 0.96, 'dente', 1, S.contrapeso.x, S.contrapeso.z); op(C + 1.862, 'calhaAssenta', 1, 0); op(C + 2.4, 'teclaSobe', 1, 0, -4.3);
  return C + 2.8;
}
let ordem = [...S.comeco]; const id = (n) => S.calhas.find((c) => c.n === n).id;
const alto = [];
{ // a faixa
  ops.push([0, 'vol', 1, 0, 1], [0, ...amb()], [0.6, 'steps', 'stone', 4, 0.55]); m(0, 'passos, a sala parada');
  ops.push([4.2, 'play', 'lugar4', 1, 'c5ferro', -0.6]); m(4.2, 'o ferro cede sozinho');
  let t = 7; m(t, 'três teclas'); m(t + 1.95, 'a manivela: a calha anda; o contrapeso cai um dente (à direita)'); m(t + 3.8, 'a calha assenta; as teclas sobem');
  t = frase(t, ['n3', 'acima', 'n0']);
  op(t, 'tecla', 1, TX('n2'), -4.3); op(t + 0.7, 'emperra', 1, TX('manivela'), -4.3); m(t, 'uma tecla só, e a manivela não gira'); t += 1.9;
  m(t, 'a alavanca: a torre errada (o começo)'); op(t, 'alavanca', 1, S.alavanca[0], S.alavanca[1]);
  let [f, r] = voa(S.comeco, t); m(t + 0.3, 'as três bolas ' + JSON.stringify(r)); ops.push([t + f, 'play', 'error'], [t + f + 0.02, 'play', 'dark']); m(t + f, 'a recusa de sempre'); t += f + 3.2;
  for (const [a, p, b] of S.solucao) ordem = manda(ordem, a, p, b);
  m(t, 'outra vez, com a torre certa: a alavanca'); op(t, 'alavanca', 1, S.alavanca[0], S.alavanca[1]);
  [f, r] = voa(ordem, t); m(t + 0.3, 'as três bolas ' + JSON.stringify(r)); ops.push([t + f, 'play', 'door']); m(t + f, 'a porta de sempre'); t += f + 7;
  ops.push([t - 1.6, 'play', 'lugar4', 1, 'c5ferro', 0.5]); t += 1;
  writeFileSync('d5.json', JSON.stringify({ sala5: { secs: Math.ceil(t), ops } })); console.log(Math.ceil(t), marcas.map((q) => q.join(' ')).join('\n'));
}
