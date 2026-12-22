import { abre } from './lib.mjs';
import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/troca_modelo.mjs';
import { rodasRegra } from '/home/user/dungeon-depths/apps/sentenca/src/scene/rodas.js';
const { SALA } = lerSala('c4ceupequeno', 'c4ceupequeno.ts'); const RG = rodasRegra(SALA);
const alvo = (id) => [4.02, RG.pos[id][1], RG.pos[id][0]];
const P = await abre('ceupequeno', { cel: !!process.env.CEL }); const { page, ev, w, R, st, W, T, olha, anda, rota, face, joga, aviso, conta, shot, jogo, espera, quadros } = P;
const F = () => ev(() => window.__rodas());
const S = (o) => Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}:${v}`).join(' ');
console.log('começo', JSON.stringify(await W()), S((await F()).em)); await shot('s16_0');
let tiros = 0, err = 0; const E = +(process.env.ERRO ?? 2.5);
const ONDE = [+(process.env.PX ?? 0.2), +(process.env.PZ ?? -13.8)];
const recolhe = async () => { if ((await st()).dieState === 'rest') { await page.keyboard.press('e'); await P.mao(); } };
const toca = async (id) => {
  await face(4);
  for (let k = 0; k < 5; k++) {
    const a = await T(); const r = await joga(alvo(id), E); const b = await T(); tiros++;
    const p = await W(); const d = Math.hypot(4 - p.x, RG.pos[id][0] - p.z).toFixed(1);
    const ok = a.marca ? b.n > a.n && b.casas[id] === a.casas[a.marca.casa] : b.marca?.casa === id;
    console.log(`  ${ok ? 'ok  ' : 'ERRO'} ${id} (y ${RG.pos[id][1].toFixed(1)}) a ${d} m; ímã ${JSON.stringify(r.mag)}; marca ${b.marca?.casa ?? '-'}; n ${b.n}; dado ${r.estado}; aviso ${r.prompt}`);
    if (ok) return true; err++; await recolhe();
    if (b.marca && !a.marca) { await page.keyboard.press('e'); await quadros(3); }
  }
};
const queima = async (id) => {
  await face(3);
  for (let k = 0; k < 4; k++) {
    const a = await F(); const r = await joga(alvo(id), E); tiros++; await jogo(0.3); const b = await F();
    const foi = Object.keys(a.em).filter((q) => a.em[q] && !b.em[q]);
    console.log(`  ${foi.length === 1 && foi[0] === id ? 'ok  ' : 'ERRO'} fogo em ${id}: queimou ${foi}; ímã ${JSON.stringify(r.mag)}; dado ${r.estado} ${JSON.stringify(r.die)}`);
    await recolhe(); if (foi.includes(id)) return; err++;
  }
};
const peso = async () => {
  await face(2);
  for (let k = 0; k < 4; k++) {
    const r = await joga([2.9, 1.05, -21.4], E); tiros++; await jogo(0.4); const f = await F();
    console.log(`  ${f.pesa ? 'ok  ' : 'ERRO'} peso no prato: pesa ${f.pesa}; ímã ${JSON.stringify(r.mag)}; dado ${r.estado} ${JSON.stringify(r.die)}`);
    if (f.pesa) break; err++; await recolhe();
  }
  await face(1); await page.keyboard.press('e'); await P.mao(); await jogo(0.3);
  console.log('  eco', JSON.stringify(await ev(() => window.__eco())), 'pesa', (await F()).pesa);
};
const corda = async () => {
  const n0 = (await ev(() => window.__mdd.recusas())).n;
  await face(3);
  for (let k = 0; k < 4; k++) {
    const r = await joga([3.85, 2.05, -21.4], E); tiros++; await quadros(2); const f = await F();
    console.log(`  ${!f.corda ? 'ok  ' : 'ERRO'} fogo na corda; ímã ${JSON.stringify(r.mag)}; dado ${r.estado} ${JSON.stringify(r.die)} t ${f.t} n recusas ${(await ev(() => window.__mdd.recusas())).n}`);
    if (!f.corda || f.t >= 0 || (await ev(() => window.__mdd.recusas())).n > n0) return; err++; await recolhe();
  }
};
// ── o erro típico: queima só a do meio, põe a ponte direta (13 → 22: três em linha viram a tranca ao contrário), peso, corda ──
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], ONDE]);
console.log('na máquina', JSON.stringify(await W())); await olha([4, 2.6, -14], 0); await shot('s16_1');
if (!process.env.SOSOL) {
  await queima('22'); await toca('13'); await toca('22'); await shot('s16_troca');
  await rota([[0.6, -20.3]]); await olha([3.2, 1.6, -21.4], 0); await shot('s16_prato');
  await peso(); await corda();
  await espera(() => window.__mdd.recusas().n > 0, null, 60000); await jogo(0.7); await shot('s16_recusa'); await jogo(3.5);
  const rc = await ev(() => window.__mdd.recusas()); console.log('recusa n', rc.n, 'difere', rc.difere, 'jogador', JSON.stringify(await W()), S((await F()).em), 'corda', (await F()).corda, 'eco', JSON.stringify(await ev(() => window.__eco())), JSON.stringify((await ev(() => window.__J.textos)).filter((t) => /recus/i.test(t)).slice(-1)));
  await shot('s16_depois');
}
// ── a solução ──
const c0 = await conta(); tiros = 0; err = 0;
if (!process.env.SOSOL) await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4], ONDE]);
await queima('22'); await queima('34');
for (const [a, b] of [['01', '12'], ['10', '34'], ['13', '35'], ['40', '43']]) { await toca(a); await toca(b); }
console.log(S((await F()).em), 'anda', (await F()).anda); await shot('s16_pronta');
await rota([[0.6, -20.3]]); await peso(); await corda();
await jogo(1.5); await shot('s16_anda');
await espera(() => window.__rodas().resolvida && window.__rodas().porta > 0.95, null, 60000);
const c1 = await conta(); console.log('RESOLVIDA', (await F()).resolvida, 'porta', (await F()).porta, 'tiros', tiros, 'erros', err, 'andou', (c1.passo - c0.passo).toFixed(1), 'm; tempo de jogo', (c1.t - c0.t).toFixed(1), 's');
await rota([[-0.8, -8.0], [-1.4, -2.4], [0.1, -1.2]]); await olha([0.1, 1.6, 0], 0); await shot('s16_porta');
const prox = await P.atravessa(); const c2 = await conta(); console.log('passou a porta: sala', prox, 'de', R, JSON.stringify(await W()), 'total andado', (c2.passo - c0.passo).toFixed(1), P.erros);
await P.browser.close(); console.log('FIM');
