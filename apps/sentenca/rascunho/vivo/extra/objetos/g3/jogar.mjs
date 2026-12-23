// resolve a sala com os objetos no lugar, com ações de verdade: node jogar.mjs v|t|s
import { abre } from './base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe, erros } = P; const so = process.argv[2];
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const i = nomes.findIndex((n) => n?.includes({ v: 'Vertigem', t: 'Temos Visita', s: 'Sem Resposta' }[so]));
await ev((i) => { window.__mdd.three().rooms[i].semPergunta = () => true; window.__mdd.goto(i); }, i); await w(2500);
const olha = (x, y, z, tx, ty, tz) => poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z)));
const st = () => ev(() => window.__mdd.state()); const put = () => ev(() => window.__mdd.put());
const face = async (n) => { await ev((n) => { window.__mdd.tool('die'); window.__mdd.face(n); }, n); await w(700); };
const recolhe = async (eco) => { if (eco) await face(1); if ((await st()).dieState !== 'hand') await put(); for (let k = 0; k < 60 && (await st()).dieState !== 'hand'; k++) await w(150); await w(500); };
const s = () => ev((k) => window[k](), { v: '__vertigem', t: '__visita', s: '__semResposta' }[so]);
const ate = async (g, ms = 15000) => { const t0 = Date.now(); for (;;) { const q = await s(); if (g(q)) return; if (Date.now() - t0 > ms) return console.log('  (esgotou)'); await w(80); } };
const diz = async (t) => console.log(t, JSON.stringify(await s()));
const onde = () => ev((i) => { const m = window.__mdd.three(); const q = m.camera.position.clone().applyMatrix4(m.rooms[i].group.matrixWorld.clone().invert()); return [q.x, q.y - 1.6, q.z].map((v) => +v.toFixed(2)); }, i);
const anda = async (pts) => { for (const [x, z] of pts) { await page.keyboard.down('KeyW'); let ok = false; for (let t = 0; t < 120; t++) { const d = await ev(([i, x, z]) => { const m = window.__mdd, r = m.three().rooms[i].group, q = m.three().camera.position.clone().applyMatrix4(r.matrixWorld.clone().invert()); m.lookIn(i, Math.atan2(-(x - q.x), -(z - q.z)), -0.05); return Math.hypot(q.x - x, q.z - z); }, [i, x, z]); if (d < 0.4) { ok = true; break; } await w(90); } await page.keyboard.up('KeyW'); if (!ok) console.log('  parou antes de', x, z, JSON.stringify(await onde())); } };
if (so === 'v') {
  await diz('0'); await face(2); await olha(-0.6, 0, -8.9, -0.6, 0.05, -10.3); await put(); await w(3500); await diz('1 Peso em B');
  await recolhe(true); await diz('2 eco em B'); await face(2); await olha(-0.8, 0, -5.5, 0.6, 0.05, -5.5); await put(); await w(6000); await diz('3 Peso em A');
  await poe(i, 2.4, 0, -5.5, -Math.PI / 2); await anda([[5.4, -5.5], [9.4, -5.5]]); console.log('  do outro lado', JSON.stringify(await onde()));
  await recolhe(false); await face(2); await olha(12.4, 0, -8.2, 12.4, 0.05, -9.6); await put(); await w(6000); await diz('6 Peso em C');
  await anda([[12.6, -5.5], [15.4, -5.5]]); await w(1500); console.log('  saiu', JSON.stringify(await onde())); await diz('7');
}
if (so === 't') {
  await face(2); await olha(-1, 0, -11.2, -1, 0.1, -12.6); await put(); await w(3500); await diz('1 Peso em PH'); await recolhe(true); await diz('2 eco em PH');
  await poe(i, 0.6, 0, -1.5, -Math.PI / 2); await anda([[4.2, -1.5], [6.6, -1.9], [6.6, -4.6], [5.6, -7.4]]); console.log('  dentro', JSON.stringify(await onde()));
  await face(3); await olha(5.3, 0, -7.6, 6, 1.05, -9); await put(); await w(3500); await diz('4 Fogo em FE');
  await anda([[6.6, -4.6], [6.6, -1.9], [4.2, -1.5], [0.4, -1.6]]); console.log('  fora', JSON.stringify(await onde())); await recolhe(true); await w(2500); await diz('6 eco em FE');
  await page.screenshot({ path: 'bruto/jogar_t_luz0.png' }); await olha(-1.5, 0, -9.9, -8, 2.6, -9); await w(1500); await page.screenshot({ path: 'bruto/jogar_t_luz.png' });
  await face(2); await olha(-4.9, 0, -9, -6.3, 0.05, -9); await put(); await w(7000); await diz('7 Peso em J');
}
if (so === 's') {
  for (const [r, c] of [[0, 1], [2, 0], [2, 1], [2, 3], [4, 1], [4, 3]]) { const x = (c - 2) * 1.35, z = -9 - (r - 2) * 1.35; await face(2); let ok = false; for (const [dx, dz] of [[0, 1.2], [-1.2, 0], [0, -1.2], [1.2, 0]]) { await olha(x + dx, 0, z + dz, x, 0.05, z); await put(); await w(2200); const n = (await s()).travadas.length; await recolhe(false); if ((await s()).travadas.length > 0) { ok = n; break; } } console.log('laje', r, c, JSON.stringify((await s()).travadas), ok); }
  await diz('3 travadas'); await face(2); await olha(-1, 0, -13.6, -1, 0.05, -14.9); await put(); await w(7000); await diz('4 Peso em J');
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await P.browser.close();
