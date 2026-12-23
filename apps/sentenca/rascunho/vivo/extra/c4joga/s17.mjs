import { abre } from './lib.mjs';
const P = await abre('quatrolinhas'); const { page, ev, w, R, st, W, T, olha, anda, rota, face, joga, aviso, conta, shot, jogo, espera, quadros } = P;
const D = () => ev(() => window.__porta4());
const FZ = -13.04, F = -8;
const C = { T1: [0.04, F + 2.95], B1: [-0.58, F + 2.95], G1: [0.04, F + 2.33], T2: [-0.58, F + 2.33], T3: [0.04, F + 1.71], G2: [-0.58, F + 1.71], B2: [0.04, F + 1.09], T4: [-0.58, F + 1.09] };
const E = +(process.env.ERRO ?? 2.5); let tiros = 0, err = 0;
const recolhe = async () => { if ((await st()).dieState === 'rest') { await page.keyboard.press('e'); await P.mao(); } };
console.log('começo', JSON.stringify(await W()), JSON.stringify(await st())); await shot('s17_0');
const bras = (await ev((i) => window.__mdd.painel().todos(i).filter((q) => q[3] === 3 && q[4]).map((q) => window.__mdd.worldToLocal(i, q[0], q[1], q[2])), R)); console.log('braseiros', JSON.stringify(bras));
const acende = async (k) => {
  await face(3);
  for (let q = 0; q < 4; q++) { const to = bras.find((b) => (k ? b[0] < 0 : b[0] > 0)); const p = await W(); const r = await joga([to[0], to[1] - 0.2, to[2]], E); tiros++; await jogo(0.3); const l = (await D()).luz;
    console.log(`  ${l[k] ? 'ok  ' : 'ERRO'} braseiro ${k} a ${Math.hypot(to[0] - p.x, to[2] - p.z).toFixed(1)} m; ímã ${JSON.stringify(r.mag)}; ${r.estado} ${JSON.stringify(r.die)}`); await recolhe(); if (l[k]) return; err++; }
};
const toca = async (id) => {
  await face(4);
  for (let q = 0; q < 5; q++) { const a = await T(); const p = await W(); const r = await joga([C[id][0], C[id][1], FZ], E); const b = await T(); tiros++;
    const ok = a.marca ? b.n > a.n && b.casas[id] === a.casas[a.marca.casa] : b.marca?.casa === id;
    console.log(`  ${ok ? 'ok  ' : 'ERRO'} ${id} a ${Math.hypot(C[id][0] - p.x, FZ - p.z).toFixed(1)} m; ímã ${JSON.stringify(r.mag)}; marca ${b.marca?.casa ?? '-'}; n ${b.n}; ${r.estado}; aviso ${r.prompt}`);
    if (ok) return; err++; await recolhe(); if (b.marca && !a.marca) { await page.keyboard.press('e'); await quadros(3); } }
};
const painel = async (idxs, nome) => { // [B1, B2, T1, T2, T3, T4]
  await olha([-0.2, F + 2.0, FZ], E); await jogo(0.2); console.log('  aviso', await aviso());
  await page.keyboard.press('e'); const ok = await espera(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 15000);
  if (!ok) { console.log('  !! painel não abriu'); return; }
  if (nome) await shot(nome);
  for (const i of idxs) { const xy = await ev((i) => window.__mdd.painel().tela(i), i); await page.mouse.click(xy[0] + 6, xy[1] - 5); tiros++; await jogo(0.35); await P.mao(); await quadros(2); }
  await page.keyboard.press('Escape'); await espera(() => !window.__mdd.painel().room || window.__mdd.painel().room < 0, null, 10000); await jogo(0.2);
};
const giz = async (id, pts, e = +(process.env.EG ?? 0.8)) => {
  if ((await st()).tool !== 'chalk') { await page.keyboard.press('Tab'); await quadros(3); }
  const c = (await D()).casas[id];
  for (const i of pts) {
    const to = [c.c[0] + c.r[0] * ((i % 3) - 1) * 0.13, c.c[1] + (1 - Math.floor(i / 3)) * 0.13, c.c[2]];
    await olha(to, e); await page.mouse.move(400, 225); await page.mouse.down(); await quadros(3); await page.mouse.up(); await quadros(2);
  }
  const g = (await D()).giz[id]; const ok = JSON.stringify([...g].sort()) === JSON.stringify([...pts].sort());
  console.log(`  ${ok ? 'ok  ' : 'ERRO'} giz ${id}: ${JSON.stringify(g)}`); if (!ok) err++;
  return ok;
};
const tenta = async () => {
  await anda(1.7, -14.6, 0.25); await olha([1.86, F + 1.3, FZ], E); await jogo(0.2); const a = await aviso(); console.log('  aviso', a, JSON.stringify(await W())); await page.keyboard.press('e');
};
const ENT = [[-3.6, -19.6], [-0.2, -17.2]];
// ── o erro típico: acender os dois, contar as pedras das ombreiras (DOIS PEDRA), CINCO no resto a olho ──
if (!process.env.SOSOL) {
  await rota(ENT); await olha([0, F + 2.4, FZ], 0); await shot('s17_1');
  await acende(0); await acende(1); await shot('s17_luz');
  await anda(-0.2, -15.2); await painel([0, 0, 0, 0, 0], 's17_painel'); await giz('G1', [0, 8]);
  console.log(JSON.stringify((await D()).linhas), JSON.stringify((await D()).verdade)); await shot('s17_erro');
  const n0 = (await ev(() => window.__mdd.recusas())).n;
  await tenta(); await espera((n) => window.__mdd.recusas().n > n, n0, 60000); await jogo(0.6); await shot('s17_recusa'); await jogo(3.5);
  const rc = await ev(() => window.__mdd.recusas()); const d = await D(); console.log('recusa n', rc.n, 'difere', rc.difere, 'jogador', JSON.stringify(await W()), JSON.stringify({ t: d.t, gira: d.gira, giz: d.giz, luz: d.luz }), 'marcas de giz', (await st()).marks, JSON.stringify((await ev(() => window.__J.textos)).filter((t) => /recus/i.test(t)).slice(-1)));
}
// ── a solução ──
const c0 = await conta(); tiros = 0; err = 0;
await rota(ENT);
if (process.env.LEV) {
  await face(4); let n = 0, bom = 0;
  for (const [x, z] of [[-0.2, -19], [2.4, -18.4], [-3.2, -16.6], [0.2, -16.4], [1.2, -14.5]]) { await anda(x, z); const l = [];
    for (const id of ['T1', 'T2', 'T3', 'T4']) { const p = await W(); const r = await joga([C[id][0], C[id][1], FZ], 2.5); const m = (await T()).marca?.casa; n++; if (r.prompt) { await page.keyboard.press('Escape'); await jogo(0.8); l.push(id + ' abriu o painel: ' + r.prompt); await recolhe(); continue; } m === id ? bom++ : l.push(`${id}→${m ?? 'nada'} (${r.mag ? 'ímã' : '-'} ${r.estado} ${JSON.stringify(r.die)})`); await recolhe(); if (m) { await page.keyboard.press('e'); await quadros(2); } }
    console.log(JSON.stringify(await W()), l.join(' | ') || 'todos'); }
  console.log('números:', bom, 'de', n);
  for (const f of [2, 3]) for (const to of [[-7.5, -7, -19], [7.5, -7, -19], [-7.8, -7, -16], [4, -7, -21.6], [-2.2, -7.6, -16.5]]) { await face(f); await anda(0, -17.5); const r = await joga(to, 0); await page.keyboard.press('e'); console.log('face', f, JSON.stringify(to), r.estado, JSON.stringify(r.die), 'voltou', await P.mao()); }
}
await acende(0); await acende(1);
if (process.env.POR === 'painel') { await anda(-0.2, -15.2); await face(4); await painel([2, 4, 3, 5, 0, 0, 0, 0, 1, 1, 1, 1], 's17_painel2'); }
else { for (const [a, b] of [['T1', 'T3'], ['T2', 'T4']]) { await toca(a); await toca(b); } await anda(-0.2, -15.2); await painel([0, 0, 0, 0, 1, 1, 1, 1], 's17_painel2'); }
let d = await D(); console.log(JSON.stringify(d.t), JSON.stringify(d.gira));
await anda(-0.2, -14.3, 0.25); for (const g of ['G1', 'G2']) for (let k = 0; k < 4 && !(await giz(g, [0, 4, 8])); k++) { await page.keyboard.press('x'); await quadros(3); console.log('   apagou tudo', JSON.stringify((await D()).giz)); if (g === 'G2') await giz('G1', [0, 4, 8]); } await shot('s17_giz');
d = await D(); console.log(JSON.stringify(d.linhas), JSON.stringify(d.verdade), JSON.stringify(d.luz));
await tenta(); await espera(() => window.__porta4().resolvida, null, 15000); await espera(() => window.__porta4().laje >= 1, null, 60000);
const c1 = await conta(); console.log('RESOLVIDA', (await D()).resolvida, 'laje', (await D()).laje, 'tiros/toques', tiros, 'erros', err, 'andou', (c1.passo - c0.passo).toFixed(1), 'm, tempo de jogo', (c1.t - c0.t).toFixed(1), 's'); await shot('s17_aberta');
if ((await st()).tool === 'chalk') { await page.keyboard.press('Tab'); await quadros(3); }
await rota([[0, -14.2], [0, -8], [0, -1.9], [-3, -1.6], [-6.2, -5]]);
console.log('no alto', JSON.stringify(await W()), 'pés', await ev(() => window.__mdd.feet()), JSON.stringify((await D()).altar));
for (let k = 0; k < 40; k++) {
  await olha([-7.9, 1.0, -5], 0); await jogo(1.2);
  const a = await aviso(); const D1 = await D(); const txt = (await ev(() => window.__J.textos)).slice(-1)[0];
  console.log('  altar', k, 'aviso', a, JSON.stringify(D1.altar), 'saída', D1.saida, JSON.stringify(txt).slice(0, 160), JSON.stringify(await W()));
  if (k === 3) await shot('s17_altar');
  if (a) { await page.keyboard.press('e'); await jogo(1); } else if (txt) { await page.keyboard.press(' '); await jogo(0.5); }
  if (D1.saida >= 1) break;
}
const c2 = await conta(); console.log('do salão ao altar aberto', (c2.t - c1.t).toFixed(0), 's de jogo, andou', (c2.passo - c1.passo).toFixed(1)); await shot('s17_saida');
for (let k = 0; k < 30; k++) { const q = await ev(() => window.__mdd.quiz()); const tx = (await ev(() => window.__J.textos)).slice(-1)[0]; if (q.ph === 'idle' && k > 3) break; console.log('  pergunta', q.ph, JSON.stringify(tx)); if (/não sei/.test(tx)) await page.keyboard.press('1'); await jogo(1); }
await rota([[-4, -1.6], [0, -1.3], [4, -1.5], [4.6, -6], [6.8, -11]]);
await page.keyboard.down('w'); let sala = R; for (let k = 0; k < 60; k++) { await ev((i) => { const q = window.__mdd.where(i); window.__mdd.lookIn(i, Math.atan2(-1, -(-11 - q.z)), 0); }, R); sala = (await st()).room; if (sala !== R) break; await jogo(0.2); } await page.keyboard.up('w'); await jogo(1); await shot('s17_cidade');
console.log('saiu para a sala', sala, await ev((i) => window.__mdd.rooms()[i].n, sala), JSON.stringify(await ev(() => window.__mdd.flags())).slice(0, 300), JSON.stringify((await ev(() => window.__J.textos)).slice(-2)), P.erros);
await P.browser.close(); console.log('FIM');
