import { abre } from '../../trilha/base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe } = P;
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const V = ix('Vestíbulo'), C = ix('Chama Curta'), B = ix('Banhos');
const mira = async (i, de, bowl) => { const [x, y, z] = de; await poe(i, x, y, z, Math.atan2(-(bowl[0] - x), -(bowl[2] - z)), Math.atan2(bowl[1] + 0.35 - (y + 1.6), Math.hypot(bowl[0] - x, bowl[2] - z))); };
const joga = async (i, de, bowl, esp = 1500) => { for (let k = 0; k < 20 && (await ev(() => window.__mdd.state().dieState)) !== 'hand'; k++) { if (k % 4 === 0) await ev(() => window.__mdd.state().dieState !== 'returning' && window.__mdd.act()); await w(250); } await mira(i, de, bowl); await ev(() => window.__mdd.act()); await w(esp); };
await ev(() => window.__mdd.face(3));
const an = async (i, nome, pts) => { await poe(i, ...pts[0], 0); await w(300); let ok = true; for (const [x, y, z] of pts.slice(1)) { let ch = false; await page.keyboard.down('KeyW'); for (let t = 0; t < 90; t++) { const d = await ev(([i, x, y, z]) => { const m = window.__mdd, s = m.state(), g = m.localToWorld(i, x, y, z); const r = m.three().rooms[i].group; const q = m.three().camera.position.clone().applyMatrix4(r.matrixWorld.clone().invert()); m.lookIn(i, Math.atan2(-(x - q.x), -(z - q.z)), -0.05); return Math.hypot(q.x - x, q.z - z); }, [i, x, y, z]); if (d < 0.45) { ch = true; break; } await w(110); } await page.keyboard.up('KeyW'); if (!ch) { ok = false; console.log('  parou antes de', x, z); break; } } console.log('ANDANDO', nome, ok ? 'chegou' : 'NÃO CHEGOU'); };

await ev((i) => window.__mdd.goto(i), B); await w(1500);
await an(B, 'cai na funda pela borda e sobe a rampa', [[2, 1.2, -13], [4.2, 0, -13], [5.2, 0, -10.8], [5.2, 1.2, -7.4]]);
await an(B, 'cai na rasa e sobe', [[-5, 1.2, -6.4], [-5, 0.6, -10.8], [-5, 1.2, -6.4]]);
await an(B, 'cai na média e sobe', [[-2, 1.2, -18], [-6, 0.3, -18], [-2, 1.2, -18.4]]);
await an(B, 'sai pela porta', [[0, 2.7, 1.2], [0, 1.2, -6.5], [8.3, 1.2, -6.5]]);
console.log('ERROS', P.erros.length); await P.browser.close();
