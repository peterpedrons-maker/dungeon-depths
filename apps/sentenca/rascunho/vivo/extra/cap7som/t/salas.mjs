// node salas.mjs saida [solos] : a faixa das três salas, com o motor de verdade e os ares de rooms/c7som.ts
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { M, grava } from '../nwa/motor.mjs';
const out = process.argv[2]; const solos = process.argv[3] === 'solos'; mkdirSync(out, { recursive: true });
const window = globalThis;
const pedidos = await (async () => {
  const { S7 } = M; const src = (f) => readFileSync(`/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/${f}.ts`, 'utf8');
  const SALA = JSON.parse(src('c7descida').match(/export const SALA = ([\s\S]*?); \/\/ fim da SALA/)[1]); const TEMPO7 = Function('return ' + src('c7juizArte').match(/TEMPO7 = (\{.*?\});/)[1])();
  const D = { SALA }, J = { TEMPO7 };
  const S = D.SALA; const P = { x: 0, y: 1.6, z: -2 };
  const ctx = { player: { pos: P }, here: () => true, flag: () => false };
  const onde = (x, z) => (z > S.ida.z0 + 0.5 ? 'patamar' : z < S.ida.z1 + 0.05 ? 'meia' : x > -1.6 ? 'ida' : 'volta');
  const ar = S7.arDaDescida(ctx, S, onde);
  const base = (o) => ({ chapter: 7, semMusica: true, quiet: true, wind: 0, drip: 0, dripPan: 0, calm: false, paused: false, ...o });
  window.P = {};
  const inicio = [[0, 'vol', 0.8, 1, 0.8], [0, 'scene', 'game']];
  if (solos) {
    const seco = [...inicio, [0, 'ambient', base({ size: 0.5, quarto: { windTone: 0 } })]];
    const giz = [...inicio, [0, 'ambient', base({ size: 0.3, quarto: { windTone: 0, giz: 1 } })]];
    window.P.passos = { secs: 5, dry: true, ops: [...seco, [1, 'steps', 'stair', 6, 0.5]] };
    window.P.passosgiz = { secs: 8, dry: true, ops: [...giz, [4, 'steps', 'stair', 6, 0.5]] };
    for (const [k, n, key] of [['bate', 'ecoFala', 'bate'], ...['c7poco', 'c7apaga_0', 'c7lembra_1', 'c7lembra_2', 'c7lembra_3', 'c7lembra_4', 'c7lembra_5', 'c7bloco_0', 'c7bloco_9', 'c7coisa_porta', 'c7coisa_mesa', 'c7coisa_livro', 'c7coisa_sino', 'c7coisa_placa', 'c7coisa_pedra', 'c7coisa_prender', 'c7coisa_lei', 'c7linha_0', 'c7le_5', 'c7segue', 'c7entra', 'c7abre', 'c7luz', 'c7traco', 'c7desbota', 'c7manga', 'c7mao_1', 'c7mao_2'].map((q) => [q, 'lugar4', q])])
      window.P[k] = { secs: 7, dry: true, ops: [...seco, [0.5, 'play', n, 1, key, 0]] };
    return Object.keys(window.P);
  }
  const ops = [...inicio]; const marcas = []; let t = 0;
  const amb = (at, o) => ops.push([at, 'ambient', base(o)]);
  const poe = (at, k, v = 1, pan = 0) => ops.push([at, 'play', 'lugar4', v, k, pan]);
  const m = (s) => marcas.push([+t.toFixed(1), s]);
  // o patamar
  m('o patamar: a coluna de luz; ele conta os passos'); amb(0, { size: 0.6, quarto: ar.quarto, fontes: { sopro: { v: 0.3, pan: -0.5, lp: 3000 } } });
  poe(2, 'c7poco', 0.8, -0.5);
  for (let i = 0; i < 9; i++) ops.push([4.5 + i * 0.5, 'steps', 'stone', 1, 0], [4.62 + i * 0.5, 'play', 'ecoFala', 0.8, 'bate', 0.5]);
  ops.push([9, 'steps', 'stone', 1, 0]); t = 9.5; m('mais um passo, e ele não conta; apaga a cabeça');
  poe(11.4, 'c7apaga_0', 0.8, 0.45); poe(12.4, 'c7apaga_1', 0.8, 0.45); poe(13, 'c6baixa', 0.8, 0.45);
  // a ida: 59 m em 20 s
  t = 16; m('a ida: a Casa lembra-se, um capítulo por trecho, e no sexto nada');
  for (let i = 0; i <= 40; i++) { P.x = 2; P.z = S.ida.z0 - 0.1 - (59 * i) / 41; amb(t + i / 2, { size: 0.36, quarto: ar.quarto, drip: 0, fontes: {} }); ops.push([t + i / 2, 'steps', 'stair', 1, 0]); }
  for (let k = 1; k <= 6; k++) poe(t + ((k - 1) * 20) / 6 + 0.3, `c7lembra_${k}`, 1, k % 2 ? 0.4 : -0.4);
  // a volta: 41 m em 20 s
  t = 37; m('a volta: a pedra solta-se, oito coisas viram a palavra que são, e o passo vira giz');
  for (let i = 0; i <= 40; i++) { P.x = -5; P.z = S.volta.z0 + 0.1 + i; amb(t + i / 2, { size: 0.36, quarto: ar.quarto, fontes: {} }); ops.push([t + i / 2, 'steps', 'stair', 1, 0]); }
  for (let j = 0; j * 1.3 < 40; j++) poe(t + (j * 1.3) / 2 + 0.2, `c7bloco_${Math.round(9 * Math.min(1, (j * 1.3) / 36.9))}`, 1, j % 2 ? 0.45 : -0.45);
  ['porta', 'mesa', 'livro', 'sino', 'placa', 'pedra', 'prender', 'lei'].forEach((c, i) => poe(t + (2 + 4.2 * i) / 2, `c7coisa_${c}`, 1, i % 2 ? 0.4 : -0.4));
  // o branco, o escuro, a concha
  let fase = 'branco'; const aj = S7.arDoJuiz(ctx, () => fase); P.z = 20;
  t = 58; m('tudo branco; e de repente nada, só os passos'); amb(t, { size: 0.2, quarto: aj.quarto }); ops.push([t + 0.2, 'steps', 'stone', 4, 0.5]);
  fase = 'escuro'; t = 61; amb(t, { size: 0.2, quarto: aj.quarto }); ops.push([t + 0.6, 'steps', 'stone', 3, 0.6]);
  fase = 'concha'; P.z = 5; t = 64.5; m('a luz volta: a sala enorme'); poe(t, 'c7luz'); amb(t, { size: 1, quarto: aj.quarto, fontes: { sopro: { v: 0.2, pan: 0, lp: 3000 } } }); ops.push([t + 1.5, 'steps', 'stone', 8, 0.5]);
  // as linhas (a cena de verdade, com o relógio dela): a 1ª, a 2ª, a 3ª... e a 7ª
  t = 73; m('as sete linhas passam, uma a uma, e a voz as lê; a parede abre-se');
  const T = J.TEMPO7; const F = []; let agora = 0;
  const cx = { ...ctx, sfx: (n, k, p) => F.push([agora, k, Math.max(-0.7, Math.min(0.7, p.x / 24))]) };
  const L = S7.somDasLinhas(cx, T); const saida = { x: 23, y: 1.6, z: 0 };
  for (let u = 0; u < 34; u += 0.05) { agora = u; for (let i = 0; i < 7; i++) { const w = u - i * T.passo; if (w > 0 && w < T.vem + T.para + T.vai) L.linha(i, w, w > T.vem + T.para + 0.75 * T.vai, saida); } if (u > 6 * T.passo + T.vem + T.para + T.vai - 0.35) L.abre(saida); }
  for (const [u, k, pan] of F) poe(t + u, k, 1, pan);
  // a parede
  t = 111; m('a parede lisa: o giz dele; a parede lê, e a frase desbota');
  amb(t, { size: 0.42, quarto: S7.arDaParede.quarto, fontes: {} }); ops.push([t + 0.5, 'steps', 'stone', 4, 0.5]);
  [['c5gizPonto', 3.4], ['c7traco', 4], ['c5gizPonto', 4.8], ['c7traco', 5.4], ['c7traco', 6]].forEach(([k, s]) => poe(t + s, k, 0.9));
  for (let i = 0; i < 6; i++) poe(t + 8.5 + 0.45 * i, 'c5murmura', 1);
  poe(t + 8.5 + 2.7 + 1, 'c7desbota');
  t = 127; m('a PERGUNTA: a manga desce, a mão fecha-se no giz dele, apaga, e solta');
  [['c7traco', 0], ['c5gizPonto', 0.8], ['c5gizPonto', 1.5]].forEach(([k, s]) => poe(t + s, k, 0.9)); poe(t + 1.75, 'c7mao_1');
  t = 137; m('fim');
  window.P.salas = { secs: 138, ops };
  window.marcas = marcas; return ['salas'];
})();
if (!solos) writeFileSync(`${out}/marcas.json`, JSON.stringify(window.marcas));
const so = process.argv[4]?.split(',');
for (const k of pedidos) { if (so && !so.includes(k)) continue; await grava(`${out}/${k}.wav`, window.P[k]); }
console.log('PRONTO'); process.exit(0);
