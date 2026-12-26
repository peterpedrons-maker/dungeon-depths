// node tempos.mjs saida [solos k1,k2] : descida + Juiz + mão, aos tempos da arte
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { M, grava } from '../nwa/motor.mjs';
const out = process.argv[2]; const solos = process.argv[3] === 'solos'; mkdirSync(out, { recursive: true });
const { S7 } = M; const src = (f) => readFileSync(`/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/${f}.ts`, 'utf8');
const S = JSON.parse(src('c7descida').match(/export const SALA = ([\s\S]*?); \/\/ fim da SALA/)[1]); const T = Function('return ' + src('c7juizArte').match(/TEMPO7 = (\{.*?\});/)[1])();
const P = { x: 2, y: 1.6, z: -2, distanceTo: () => 3 };
const F = []; let agora = 0; let cam = { x: 0 };
const ctx = { player: { pos: P }, here: () => true, flag: () => false, sfx: (n, k, p, v) => F.push([agora, k, v * Math.max(0.25, 1 - Math.hypot(p.x - P.x, p.z - P.z) / 40), Math.max(-0.8, Math.min(0.8, (p.x - P.x) * cam.s / 6))]) };
cam.s = 1;
const onde = (x, z) => (z > S.ida.z0 + 0.5 ? 'patamar' : z < S.ida.z1 + 0.05 ? 'meia' : x > -1.6 ? 'ida' : 'volta');
const base = (o) => ({ chapter: 7, semMusica: true, quiet: true, wind: 0, drip: 0, dripPan: 0, calm: false, paused: false, fontes: {}, ...o });
const inicio = [[0, 'vol', 0.8, 1, 0.8], [0, 'scene', 'game']];
if (solos) {
  const ops = [...inicio, [0, 'ambient', base({ size: 0.5, quarto: { windTone: 0 } })]];
  for (const k of process.argv[4].split(',')) await grava(`${out}/${k}.wav`, { secs: 7, dry: true, ops: [...ops, [0.5, 'play', 'lugar4', 1, k, 0]] });
  process.exit(0);
}
const ops = [...inicio]; const marcas = []; let t = 0;
const amb = (at, o) => ops.push([at, 'ambient', base(o)]);
const poe = (at, k, v = 1, pan = 0, n = 'lugar4') => ops.push([at, 'play', n, v, k, pan]);
const m = (s) => marcas.push([+t.toFixed(1), s]);
const despeja = (t0) => { for (const [u, k, v, pan] of F.splice(0)) poe(t0 + u, k, v, pan); };
const ar = S7.arDaDescida(ctx, S, onde);
// ── patamar
m('patamar'); amb(0, { size: 0.6, quarto: ar.quarto, fontes: { sopro: { v: 0.3, pan: -0.5, lp: 3000 } } });
poe(0.8, 'c7risca_145', 0.85, 0.5);
poe(2.4, 'c7poco', 0.8, -0.5);
for (let i = 0; i < 10; i++) ops.push([3.2 + i * 0.44, 'steps', 'stone', 1, 0], [3.34 + i * 0.44, 'play', 'ecoFala', 0.8, 'bate', 0.5]);
ops.push([7.6, 'steps', 'stone', 1, 0]);
const f0 = 8.2; t = f0; m('baixa a cabeça e apaga');
poe(f0 + 0.7, 'c6baixa', 0.8, 0.45); poe(f0 + 2, 'c7apaga_2', 0.8, 0.45); poe(f0 + 2.45, 'c7apaga_0', 0.8, 0.45); poe(f0 + 2.95, 'c7apaga_2', 0.8, 0.45); poe(f0 + 3.4, 'c7apaga_1', 0.8, 0.45); poe(f0 + 4, 'c6baixa', 0.8, 0.45);
// ── a ida: o braseiro e a mureta
t = 14.5; m('ida: braseiro'); P.z = S.ida.z0 - 3; amb(t, { size: 0.36, quarto: ar.quarto });
for (let i = 0; i < 8; i++) { ops.push([t + i * 0.6, 'steps', 'stair', 1, 0]); const d = Math.abs(i - 4); ops.push([t + i * 0.6, 'fire', 0.75 / (1 + 0.25 * d * d), -0.6 + 0.02 * i]); }
ops.push([t + 5, 'fire', 0, 0]);
t = 20.5; m('ida: o tema ao longe'); ops.push([t, 'esc', 'longe', 11]); for (let i = 0; i < 7; i++) ops.push([t + 6.5 + i * 0.7, 'steps', 'stair', 1, 0]);
// ── a volta inteira, 41 m a 3 m/s, com o relógio e as contas da sala
t = 34; m('volta');
{
  cam.s = -1; P.x = -5; const LW = S.volta.z1 - S.volta.z0; const LUG = [5, 9.2, 13.4, 17.6, 21.8, 26, 30.2, 34.4]; const ids = ['porta', 'mesa', 'livro', 'sino', 'placa', 'pedra', 'prender', 'lei'];
  const cx = (S.volta.x[0] + S.volta.x[1]) / 2;
  const som = S7.somDaDescida(ctx, S, onde, () => 0, LUG.map((u, i) => ({ id: ids[i], u, x: cx + (i % 2 ? 2.2 : -2.2), y: 0, z: S.volta.z0 + u })));
  let G = 0; const dt = 0.05; let passo = 0; let aq = 0; P.z = S.volta.z0 + 0.1;
  for (agora = 0; P.z < S.volta.z1; agora += dt) {
    P.z += 3 * dt; G += (P.z - S.volta.z0 - G) * Math.min(1, dt * 1.6); som(G);
    if ((passo -= dt) <= 0) (passo = 0.52), ops.push([t + agora, 'steps', 'stair', 1, 0]);
    if ((aq -= dt) <= 0) (aq = 0.4), amb(t + agora, { size: 0.36, quarto: ar.quarto });
  }
  t += agora; const fim = t; despeja(34); void LW;
  // a garganta, e o corte
  let fase = 'branco'; const aj = S7.arDoJuiz(ctx, () => fase); agora = 0; m('garganta: o branco cheio');
  for (let z = 29; z > 21.2; z -= 1.5) { P.z = z; amb(t, { size: 0.2, quarto: aj.quarto }); ops.push([t, 'steps', 'stone', 1, 0]); t += 0.52; }
  amb(t, { size: 0.2, quarto: aj.quarto }); ops.push([t + 0.3, 'steps', 'stone', 1, 0]); t += T.branco; fase = 'escuro'; m('escuro'); poe(t, 'c7corta'); amb(t, { size: 0.2, quarto: aj.quarto }); for (let i = 0; i < 4; i++) ops.push([t + 0.5 + i * 0.75, 'steps', 'stone', 1, 0]);
  t += 3.4; fase = 'concha'; P.z = 5; m('a luz volta'); poe(t, 'c7luz'); amb(t, { size: 1, quarto: aj.quarto, fontes: { sopro: { v: 0.2, pan: 0, lp: 3000 } } }); for (let i = 0; i < 5; i++) ops.push([t + 0.6 + i * 0.5, 'steps', 'stone', 1, 0]);
  // duas linhas do começo, e a última com a parede (o relógio da cena; do meio salta-se)
  t += T.volta + T.nada; m('linhas 1 e 2, e a 7'); cam.s = 1; P.x = 0; P.z = 0;
  const nn = [0, 1, 2, 3, 4, 5, 6].map((i) => { S7.somDasLinhas(ctx, { passo: 6, vem: 4, toda: Array(7).fill(5), parte: Array(7).fill(9) }).linha(i, 4.01, false, P); return +F.splice(0).find((q) => /c7le/.test(q[1]))[1].split('_')[1]; });
  console.log('simbolos', nn.join(' '));
  const toda = nn.map((n) => T.vem + n * T.simbolo); const parte = toda.map((v) => v + T.inteira + T.apaga); const quais = [0, 1, 6];
  const tq = [toda[0], toda[1], toda[6]]; const pq = [parte[0], parte[1], parte[6]];
  const saida = { x: 23, y: 1.6, z: 0 }; const L = quais.map(() => null); const Lx = S7.somDasLinhas(ctx, { passo: T.passo, vem: T.vem, toda: [tq[0], tq[1], 0, 0, 0, tq[1], tq[2]], parte: [pq[0], pq[1], 0, 0, 0, 0, pq[2]] }); void L;
  const fimL = 2 * T.passo + pq[2] + T.vai;
  for (agora = 0; agora < fimL + 0.5; agora += 0.05) { quais.forEach((i, n) => { const w = agora - n * T.passo; if (w > 0 && w < pq[n] + T.vai) Lx.linha(i, w, w > pq[n] + 0.85 * T.vai, saida); }); if (agora > fimL - 0.35) Lx.abre(saida); }
  despeja(t); t += fimL - 0.35; m('a parede abre'); t += T.abre + T.pensa + 3; m('a cadeira'); poe(t, 'c7cadeira', 0.9);
  void fim;
}
// ── a mão
t += 6; m('a mão, 1ª vez'); amb(t - 0.6, { size: 0.42, quarto: S7.arDaParede.quarto });
[['c7traco', 0.4], ['c5gizPonto', 1.2], ['c5gizPonto', 1.9]].forEach(([k, s]) => poe(t + s, k, 0.9));
const pes = (at) => { [0, 1, 2].forEach((i) => poe(at + 0.03 + i * 0.2, i % 2 ? 'c7corre_r' : 'c7corre_l', 1, -0.3 + 0.12 * i)); poe(at + 0.55, 'c7debruca', 1, 0); };
t += 2.15; poe(t, 'c7mao_1'); pes(t);
t += 9; m('a mão, 2ª vez'); [['c7traco', 0], ['c5gizPonto', 0.8], ['c5gizPonto', 2.3]].forEach(([k, s]) => poe(t + s, k, 0.9)); poe(t + 0.85, 'c7manga'); pes(t + 0.85); poe(t + 2.55, 'c7mao_2');
t += 8; m('fim');
writeFileSync(`${out}/marcas.json`, JSON.stringify(marcas)); console.log(marcas.map((q) => q.join(' ')).join('\n'));
await grava(`${out}/tempos.wav`, { secs: t + 0.5, ops }); writeFileSync(`${out}/tempos.wav.json`, JSON.stringify(marcas)); console.log('PRONTO'); process.exit(0);
