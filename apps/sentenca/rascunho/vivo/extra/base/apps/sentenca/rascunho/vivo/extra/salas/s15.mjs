import { abre } from './lib.mjs';
const P = await abre('embaixodorio'); const { page, ev, w, R, st, W, T, olha, anda, rota, face, joga, aviso, conta, shot, jogo, espera, quadros } = P;
const F = () => ev(() => window.__fila());
console.log('começo', JSON.stringify(await W()), JSON.stringify(await st()), JSON.stringify(await conta()));
await shot('s15_0');
await olha([3, 1.5, -7], 0); await shot('s15_1');
await rota([[-0.2, -14.6], [-0.2, -12.2]]);
console.log('no pé da escada', JSON.stringify(await W()));
await rota([[-0.2, -7.15]]);
await olha([3.7, 2, -7.15], 0); await shot('s15_2');
const L = { L1: -12.4, L2: -10.65, L3: -8.9, L4: -7.15, L5: -5.4, L6: -3.65, L7: -1.9 };
await face(4);
let tiros = 0, err = 0;
const toca = async (id, e = 2.5) => {
  for (let k = 0; k < 5; k++) {
    const a = await T(); const r = await joga([3, 0.75, L[id]], e); const b = await T(); tiros++;
    const p = await W(); const d = Math.hypot(3 - p.x, L[id] - p.z).toFixed(1);
    const ok = a.marca ? b.n > a.n && JSON.stringify(b.casas) !== JSON.stringify(a.casas) && b.casas[id] === a.casas[a.marca.casa] : b.marca?.casa === id;
    console.log(`  ${ok ? 'ok  ' : 'ERRO'} ${id} a ${d} m; ímã ${JSON.stringify(r.mag)}; marca ${b.marca?.casa ?? '-'}; n ${b.n}; dado ${r.estado} ${r.estado === 'rest' ? JSON.stringify(r.die) : ''} aviso ${r.prompt}`);
    if (ok) return true;
    err++;
    if (r.estado === 'rest') { await page.keyboard.press('e'); await P.mao(); }
    if (b.marca && b.marca.casa !== id && !a.marca) { await page.keyboard.press('e'); await quadros(3); console.log('   marca errada desfeita:', JSON.stringify((await T()).marca)); }
  }
  return false;
};
// ── o erro típico: troca dois e tenta abrir ──
await toca('L1'); await toca('L6');
await shot('s15_troca');
console.log('vozes', JSON.stringify((await F()).vozes));
await rota([[-0.2, -1.3]]);
await olha([-0.2, 1.3, 0], 2.5); console.log('aviso na porta:', await aviso(), JSON.stringify(await W()));
const r0 = await ev(() => window.__mdd.recusas());
await page.keyboard.press('e');
await espera((n) => window.__mdd.recusas().n > n, r0.n, 60000);
await jogo(1.0); await shot('s15_recusa'); await jogo(3);
console.log('recusa', JSON.stringify(await ev(() => window.__mdd.recusas())), JSON.stringify((await F()).em), 'jogador', JSON.stringify(await W()), JSON.stringify((await ev(() => window.__J.textos)).filter((t) => /recus/i.test(t)).slice(-1)));
await shot('s15_depois');
// ── a solução, sabendo: do meio da galeria ──
const c0 = await conta(); tiros = 0; err = 0;
await rota([[-0.2, -14.6], [-0.2, -12.2], [-0.2, -7.15]]);
for (const [a, b] of [['L1', 'L6'], ['L2', 'L6'], ['L3', 'L7'], ['L4', 'L5'], ['L5', 'L6'], ['L5', 'L7']]) { await toca(a); await toca(b); console.log(' ', JSON.stringify((await F()).em)); }
await jogo(3); await shot('s15_pronta');
await rota([[-0.2, -1.3]]);
await olha([-0.2, 1.3, 0], 2.5); console.log('aviso', await aviso());
await page.keyboard.press('e');
await espera(() => window.__fila().resolvida, null, 20000);
await jogo(2.2); await shot('s15_aberta');
const c1 = await conta();
console.log('RESOLVIDA', (await F()).resolvida, 'tiros', tiros, 'erros', err, 'passos', (c1.passo - c0.passo).toFixed(1), 'm, tempo de jogo', (c1.t - c0.t).toFixed(1), 's');
const prox = await P.atravessa(); console.log('passou a porta: sala', (await st()).room, 'de', R, P.erros);
await P.browser.close(); console.log('FIM');
