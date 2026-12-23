// resolve a sala com os objetos no lugar, com ações de verdade: node jogar.mjs c|m|p
import { abre } from './base.mjs';
const so = process.argv[2]; const P = await abre(so === 'p' ? 'pedramaisvelha' : 'vestibulo'); const { ev, w, page, poe, erros } = P;
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const i = nomes.findIndex((n) => n?.includes({ c: 'Cinzas', m: 'Todos Contra Mim', p: 'A Pedra Mais Velha' }[so]));
await ev((i) => { window.__mdd.three().rooms[i].semPergunta = () => true; window.__mdd.goto(i); }, i); await w(2500);
const olha = (x, y, z, tx, ty, tz) => poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z)));
const st = () => ev(() => window.__mdd.state()); const put = () => ev(() => window.__mdd.put()); const act = () => ev(() => window.__mdd.act());
const face = async (n) => { await ev((n) => { window.__mdd.tool('die'); window.__mdd.face(n); }, n); await w(700); };
const recolhe = async (f) => { if (f) await face(f); if ((await st()).dieState !== 'hand') await put(); for (let k = 0; k < 60 && (await st()).dieState !== 'hand'; k++) await w(150); await w(500); };
const s = () => ev((k) => { const v = window[k]; return v.estado ? v.estado() : v(); }, { c: '__cinzas', m: '__todos', p: '__pedra' }[so]);
const diz = async (t) => console.log(t, JSON.stringify(await s()).slice(0, 700));
// quem está na mira: um passo ao lado do alvo, no lado livre
const junto = async (x, y, z, d = 1.25, lado = [0, 1]) => olha(x + lado[0] * d, 0, z + lado[1] * d, x, y, z);
await diz('0');
if (so === 'c') {
  const B = { A: [-6, -8.5], B: [7.4, -3], C: [2, -6.5], D: [-7.4, -3.5], E: [-2.6, -2.5], F: [6.2, -9.5] };
  const fogo = async (n) => { await face(3); await junto(B[n][0], 1.05, B[n][1]); await put(); await w(2600); await diz('Fogo em ' + n); };
  await fogo('E'); await recolhe(1); await diz('eco em E'); await fogo('C'); await recolhe(1); await diz('eco em C'); await fogo('A'); await recolhe(3); await diz('recolhido A com Fogo');
  await fogo('E'); await recolhe(1); await diz('eco em E'); await fogo('C');
  await olha(0, 0, -11.9, 0, 1.4, -13.5); await w(500); await page.keyboard.press('KeyE'); await w(6000); await diz('porta');
}
if (so === 'm') {
  const PL = { A: [2.2, -10.35], B: [4.35, -12.95], C: [3.55, -16.65], F: [1.3, -17.8], G: [-4.3, -11] };
  const L0 = await s(); console.log('lugares', JSON.stringify(L0.lugares ?? L0).slice(0, 900));
  for (const n of ['C', 'F', 'B', 'A', 'G']) {
    let ok = false;
    for (const l of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { await face(2); await olha(PL[n][0] + l[0] * 1.3, 0, PL[n][1] + l[1] * 1.3, PL[n][0], 0.05, PL[n][1]); await put(); await w(2600); if ((await s()).placas.length) { ok = true; break; } await recolhe(2); }
    await diz(n + ' Peso ' + ok); await recolhe(1); await face(3); await junto(-2.05, 1.05, -15.7, 1.25, [0, -1]); await put(); await w(3000); await diz(n + ' Fogo no QUATRO'); await recolhe(3); await w(1500); await diz(n + ' depois');
  }
  await olha(-4.9, 0, -14.1, -7, 1.5, -14.1); await ev(() => window.__mdd.tool('chalk')); await w(500);
  await ev((i) => { const m = window.__mdd; const Q = (u, v) => { const g = m.w(i, -6.979, 1.5 + v, -14.1 + u); return m.ndc(g[0], g[1], g[2]); }; for (const a of [-0.15, 0.15]) for (const b of [-0.15, 0.15]) m.stroke([Q(a - 0.012, b), Q(a + 0.012, b), Q(a, b + 0.012)]); }, i);
  await w(1500); await diz('giz'); await page.screenshot({ path: 'bruto/jogar_m_giz.png' });
  await ev(() => window.__mdd.tool('die')); await olha(-5.2, 0, -17, -7, 1.4, -17); await w(500); await page.keyboard.press('KeyE'); await w(7000); await diz('porta');
}
if (so === 'p') {
  const T = () => ev(() => window.__mdd.troca()); const ids = (await s()).ids; console.log('casas', JSON.stringify((await T()).casas));
  // onde está cada palavra (a malha do painel): pelo número da ordem na pedra e nos registros, lido da cena
  const RX = { R1: [1.78, 2.0], R2: [1.78, 1.3], R3: [5.72, 2.0], R4: [5.72, 1.3] };
  const pos = JSON.parse(process.env.POS ?? 'null') ?? await ev(({ i, ids }) => { const r = window.__mdd.three().rooms[i]; const p = r.trocaCasas ?? r.casas ?? []; const L = typeof p === 'function' ? p() : p; const o = {}; for (const c of L) { const q = c.ponto; if (q) o[c.id] = [q.x, q.y, q.z]; } return o; }, { i, ids });
  console.log('pos', JSON.stringify(pos).slice(-160));
  const toca = async (id) => { const [x, y, z] = pos[id]; await face(4); for (let k = 0; k < 4; k++) { const a = await T(); if (z > -1) await olha(3.75 + (x < 3.75 ? -1.2 : 1.2), 0, -3.4, x, y, z); else if (id === 'B') await olha(k % 2 ? -5.6 : -7.4, 0, k % 2 ? -10.4 : -8.7, x, y, z); else if (id === 'L') await olha(-11.05, 0, -6.4 - k * 0.3, x, y, z); else await olha(-5.4, 0, -8 + (k % 2) * 0.3, x, y, z); await act(); await w(2600); const b = await T(); const ok = a.marca ? b.n > a.n : b.marca?.casa === id; console.log(' ', ok ? 'ok' : 'errou', id, 'marca', b.marca?.casa ?? '-', 'n', b.n); if ((await st()).dieState !== 'hand') await recolhe(); if (ok) return; } };
  for (const [a, b] of [['P:0', 'R1:0'], ['R2:0', 'R3:0'], ['R3:2', 'R4:2']]) { await toca(a); await toca(b); }
  await diz('trocadas'); await olha(3.75, 0, -2, 3.75, 1.5, 0); await w(500); await page.keyboard.press('KeyE'); await w(7000); await diz('porta'); await page.screenshot({ path: 'bruto/jogar_p_fim.png' });
  await toca('B'); await toca('L'); await diz('depois (o fogo no nicho)');
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await P.browser.close();
