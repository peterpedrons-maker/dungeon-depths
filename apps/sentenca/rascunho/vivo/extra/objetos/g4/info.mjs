// node info.mjs <rotulo>: planta (footprint), sprites (tochas), colisao, das três salas
import { abre } from './base.mjs'; import { writeFileSync } from 'node:fs';
const { browser, w, ev } = await abre(process.argv[3] === 'p' ? 'pedramaisvelha' : 'vestibulo'); const out = {};
for (const [k, s] of (process.argv[3] === 'p' ? [['p', 'A Pedra Mais Velha']] : [['c', 'Cinzas'], ['m', 'Todos Contra Mim']])) {
  const i = await ev((s) => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes(s)), s);
  await ev((i) => window.__mdd.goto(i), i); await w(2500);
  out[k] = await ev((i) => { const t = window.__mdd.three(), g = t.rooms[i].group; const S = []; g.traverse((o) => { if (o.isSprite && o.parent === g) S.push(o.position.toArray().map((v) => +v.toFixed(2)).join(',')); });
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; const M = g.matrixWorld.clone();
    g.traverse((o) => { if (!o.isMesh || !o.visible) return; for (let p = o; p; p = p.parent) if (p.userData.noPlan || p.userData.corridor) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); ['x', 'y', 'z'].forEach((e, q) => { mn[q] = Math.min(mn[q], b.min[e]); mx[q] = Math.max(mx[q], b.max[e]); }); });
    return { i, mn: mn.map((v) => +v.toFixed(3)), mx: mx.map((v) => +v.toFixed(3)), sprites: S, filhos: g.children.length }; }, i);
  for (const G of [0.5, 0.25]) { const r = await ev(([i, G]) => window.__mdd.colisao(i, { G }), [i, G]); (out[k].col ??= []).push({ G, cells: r.cells, jogador: r.player, dado: r.die.length, dadoOnde: r.die.slice(0, 4) }); }
  console.log(process.argv[2], k, JSON.stringify(out[k]));
}
writeFileSync(`info_${process.argv[2]}_${process.argv[3] ?? 'cm'}.json`, JSON.stringify(out)); await browser.close();
