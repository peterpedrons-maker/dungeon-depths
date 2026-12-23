import { abre } from '../../trilha/base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const V = ix('Vestíbulo'), C = ix('Chama Curta'), B = ix('Banhos');
const mira = async (i, de, bowl) => { const [x, y, z] = de; await poe(i, x, y, z, Math.atan2(-(bowl[0] - x), -(bowl[2] - z)), Math.atan2(bowl[1] + 0.35 - (y + 1.6), Math.hypot(bowl[0] - x, bowl[2] - z))); };
const joga = async (i, de, bowl, esp = 1500) => { for (let k = 0; k < 20 && (await ev(() => window.__mdd.state().dieState)) !== 'hand'; k++) { if (k % 4 === 0) await ev(() => window.__mdd.state().dieState !== 'returning' && window.__mdd.act()); await w(250); } await mira(i, de, bowl); await ev(() => window.__mdd.act()); await w(esp); };
await ev(() => window.__mdd.face(3));
const an = async (i, nome, pts) => { await poe(i, ...pts[0], 0); await w(300); let ok = true; for (const [x, y, z] of pts.slice(1)) { let ch = false; await page.keyboard.down('KeyW'); for (let t = 0; t < 90; t++) { const d = await ev(([i, x, y, z]) => { const m = window.__mdd, s = m.state(), g = m.localToWorld(i, x, y, z); const r = m.three().rooms[i].group; const q = m.three().camera.position.clone().applyMatrix4(r.matrixWorld.clone().invert()); m.lookIn(i, Math.atan2(-(x - q.x), -(z - q.z)), -0.05); return Math.hypot(q.x - x, q.z - z); }, [i, x, y, z]); if (d < 0.45) { ch = true; break; } await w(110); } await page.keyboard.up('KeyW'); if (!ch) { ok = false; console.log('  parou antes de', x, z); break; } } console.log('ANDANDO', nome, ok ? 'chegou' : 'NÃO CHEGOU'); };
// Vestíbulo: andar até o fundo, por dentro da fila, e até a porta; dois braseiros abrem
await ev((i) => window.__mdd.goto(i), V); await w(1500);
await an(V, 'vestíbulo, pelo meio', [[0, 0, 1.2], [0, 0, -6], [0, 0, -13.5], [2.4, 0, -8], [3.4, 0, -2.2]]);
await an(V, 'vestíbulo, por dentro da fila', [[-1.4, 0, 1.2], [-3.4, 0, 0.6], [-3.45, 0, -2.5], [-3.3, 0, -4.9], [-1, 0, -6]]);
for (const [x, z] of [[-3.7, -11.2], [3.7, -5]]) await joga(V, [x * 0.35, 0, z + 2.6], [x, 1.1, z], 2600);
console.log('VESTÍBULO resolvido:', await ev((i) => window.__mdd.three().rooms[i].isSolved(), V));
// A Chama Curta: o portão, os quatro
await ev((i) => window.__mdd.goto(i), C); await w(1500);
let s = await ev(() => window.__chama());
await joga(C, [-2, 0, -1.6], s.gb[0], 1600); console.log('portão', (await ev(() => window.__chama())).gate);
await joga(C, [-1, 0, -9], s.bowls[0], 1500); await joga(C, [1.2, 0, -22], s.bowls[1], 1500); console.log('grande e médio', JSON.stringify((await ev(() => window.__chama())).lit));
for (let k = 0; k < 20 && (await ev(() => window.__mdd.state().dieState)) !== 'hand'; k++) { if (k % 4 === 0) await ev(() => window.__mdd.state().dieState !== 'returning' && window.__mdd.act()); await w(200); }
await mira(C, [2.2, 0, -7.6], s.bowls[2]); for (let k = 0; k < 60; k++) { if ((await ev(() => window.__chama().lit[3]))) break; await w(100); } await ev(() => window.__mdd.act()); await w(1800);
console.log('A CHAMA CURTA', JSON.stringify(await ev(() => { const c = window.__chama(); return [c.lit, c.solved]; })));
await an(C, 'corredor, da grade ao fundo pela direita', [[0, 0, -6], [3.6, 0, -8.5], [3.6, 0, -12], [1.3, 0, -14.5], [3.4, 0, -17], [3.6, 0, -21.5], [0, 0, -26.4]]);
await an(C, 'corredor, pela esquerda', [[0, 0, -6], [-3.4, 0, -7.6], [-3.6, 0, -9.4], [-1.4, 0, -13], [-1.9, 0, -19], [0, 0, -26.4]]);
// Os Banhos
await ev((i) => window.__mdd.goto(i), B); await w(1500);
await an(B, 'banhos, da entrada à porta', [[0, 2.7, 1.2], [0, 1.2, -6.5], [6, 1.2, -6.5], [8.3, 1.2, -6.5]]);
await an(B, 'banhos, volta pela fonte e câmara do oeste', [[0, 1.2, -6.5], [-2.1, 1.2, -11], [-2, 1.2, -13.6], [0, 1.2, -21.5], [2.1, 1.2, -14], [2, 1.2, -9]]);
await an(B, 'banhos, corredor do oeste até a câmara', [[-8.35, 1.2, -6.6], [-8.35, 1.2, -13.5], [-10.4, 1.2, -13.6], [-11.5, 1.2, -13.4]]);
await an(B, 'banhos, vestiário', [[-3.9, 1.2, -6.4], [-7.6, 1.2, -5], [-7.6, 1.2, -2.3]]);
await an(B, 'banhos, câmara do leste', [[8.3, 1.2, -19], [8.4, 1.2, -21], [11.4, 1.2, -21]]);
const b = await ev(() => window.__banhos());
for (const k of [0, 1]) await joga(B, [5.2, 0, -10.2], b.bowls[k], 2200); await w(3500); console.log('BANHOS dois acesos:', JSON.stringify(await ev(() => { const q = window.__banhos(); return [q.lit, q.solved, q.banner]; })));
await joga(B, [0, 1.2, -9.2], b.bannerAt, 5000); console.log('estandarte queimado:', (await ev(() => window.__banhos())).banner);
console.log('ERROS', P.erros.length, P.erros.slice(0, 3)); await P.browser.close();
