import { abre } from './lib.mjs';
const P = await abre('embaixodorio'); const { page, ev, w, R, st, W, T, olha, anda, rota, face, joga, aviso, conta, shot, jogo, espera, quadros } = P;
const L = { L1: -12.4, L2: -10.65, L3: -8.9, L4: -7.15, L5: -5.4, L6: -3.65, L7: -1.9 };
await rota([[-0.2, -14.6], [-0.2, -12.2]]);
await face(4);
const res = {};
for (const [x, z] of [[-0.6, -11.6], [1.4, -10.0], [-1.7, -8.6], [0.2, -4.3], [-0.9, -2.0], [1.6, -1.5]]) {
  await anda(x, z); const p = await W(); const linha = [];
  for (const id of Object.keys(L)) {
    if (Math.hypot(3 - p.x, L[id] - p.z) > 11.5) continue;
    const e = 2 + Math.random();
    const r = await joga([3, 0.75, L[id]], e); const t = await T();
    linha.push(`${id}(${Math.hypot(3 - p.x, L[id] - p.z).toFixed(1)}m,${r.mag ? 'ímã' : '-'})=${t.marca?.casa === id ? 'ok' : t.marca ? 'VIZINHO ' + t.marca.casa : 'nada'}`);
    if (r.estado === 'rest') { linha.push('caiu ' + JSON.stringify((await ev(([i, d]) => d, [R, r.die])))); }
    await page.keyboard.press('e'); await P.mao(); await quadros(2);
    if ((await T()).marca) { await page.keyboard.press('e'); await quadros(2); }
  }
  console.log(JSON.stringify(p), linha.join(' | '));
}
// as faces 3 e 2 para o oeste (barril, cavalete, sacos, rego): onde cai e se volta
for (const f of [2, 3]) for (const to of [[-2.5, 0.6, -9.7], [-2.4, 0.3, -13.4], [-2.2, 0.7, -5.85], [-3.0, 0.1, -2.0], [-1.75, 1, -3.4], [2.7, 0.1, -15.6]]) {
  await face(f); await anda(0, -8); const r = await joga(to, 0);
  await jogo(0.5); const s = await st(); await page.keyboard.press('e'); const v = await P.mao();
  console.log('face', f, 'para', JSON.stringify(to), '→', r.estado, JSON.stringify(s.die), 'voltou', v);
}
console.log(P.erros); await P.browser.close(); console.log('FIM');
