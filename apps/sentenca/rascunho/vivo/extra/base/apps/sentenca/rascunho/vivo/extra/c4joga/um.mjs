// UM TIRO DE CADA: node um.mjs <ir> <face> '<casa>:x,z,y;...' [n]: põe o jogador no ponto, mira na casa com erro (n vezes) e diz o que barra cada arco
import { abre } from './lib.mjs';
const [, , ir, FACE, L, N = '2'] = process.argv;
const P = await abre(ir); const { page, ev, R, st, T, olha, face, quadros, jogo, espera } = P;
await face(+FACE);
for (const it of L.split(';')) {
  const [id, q] = it.split(':'); const [x, z, y] = q.split(',').map(Number);
  for (let k = 0; k < +N; k++) {
    await ev(([i, x, z, y]) => window.__mdd.placeIn(i, x, z, 0, 0, y), [R, x, z, y]); await quadros(3);
    const p = await ev(async ([i, id]) => (await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/engine/troca.ts')))).trocaAlvos(i).find((c) => c.id === id).ponto.toArray(), [R, id]);
    await olha(p, 2.5); await jogo(0.12);
    const m = await ev((i) => { const g = window.__mdd.painel().magnet; return g ? window.__mdd.worldToLocal(i, g[0], g[1], g[2]).map((v) => +v.toFixed(2)) : null; }, R);
    await ev(() => { window.__J.die = []; }); await page.keyboard.press(' ');
    await espera(() => window.__mdd.state().dieState !== 'hand', null, 4000);
    await espera(() => ['hand', 'rest'].includes(window.__mdd.state().dieState), null, 40000); await quadros(1);
    const mk = (await T())?.marca?.casa ?? null; const s = await st();
    const tr = await ev((i) => window.__J.die.slice(0, 40).map((d) => d.map((v) => (+v).toFixed(1)).join(',')).join(' '), R);
    console.log(mk === id ? 'ok  ' : 'ERRO', id, p.map((v) => v.toFixed(1)).join(), 'de', q, 'ímã', JSON.stringify(m), 'marca', mk, mk === id ? '' : '\n     ' + tr);
    if (mk !== id && m) console.log(await ev(([i, m, first]) => {
      const D = window.__mdd, g = 14, RD = 0.22, w = D.where(i), ey = D.feet() + 1.6;
      const dx = m[0] - w.x, dy0 = m[1] - ey, dz = m[2] - w.z, L = Math.hypot(dx, dy0, dz);
      const h2 = Math.hypot(dx, dz); const p0 = [w.x + dx / L * 0.6 - dz / h2 * 0.3, ey - 0.26, w.z + dz / L * 0.6 + dx / h2 * 0.3];
      const X = Math.hypot(m[0] - p0[0], m[2] - p0[2]), Y = m[1] - p0[1], ux = (m[0] - p0[0]) / X, uz = (m[2] - p0[2]) / X;
      const vMin = 1.03 * Math.sqrt(g * (Y + Math.hypot(X, Y))); const out = ['      p0 ' + p0.map((v) => v.toFixed(2))];
      for (const [nm, sp, al] of [['10b', 10, 0], ['10a', 10, 1], ['m1a', vMin, 1], ['m1b', vMin, 0], ['m1.12a', vMin * 1.12, 1], ['m1.12b', vMin * 1.12, 0], ['m1.3a', vMin * 1.3, 1], ['m1.3b', vMin * 1.3, 0]]) {
        const v2 = sp * sp, disc = v2 * v2 - g * (g * X * X + 2 * Y * v2); if (disc < 0) { out.push('      ' + nm + ' nao chega'); continue; }
        const th = Math.atan((v2 + (al ? 1 : -1) * Math.sqrt(disc)) / (g * X)); let vy = sp * Math.sin(th); const vh = sp * Math.cos(th); const c = [...p0]; let r = 'fim';
        for (let k = 0; k < 200; k++) { vy -= g / 60; c[0] += vh * ux / 60; c[1] += vy / 60; c[2] += vh * uz / 60; if (Math.hypot(c[0] - m[0], c[1] - m[1], c[2] - m[2]) < 0.6) { r = 'chega perto'; break; } if (c[1] < -0.1) { r = 'chao'; break; }
          if (k > 1) { const b = D.boxesNear(i, c[0], c[1], c[2], RD).find((b) => { const f = b.flat ? b.flat() : b; let q = 0; for (let a = 0; a < 3; a++) q += (c[a] - Math.max(f[a], Math.min(f[a + 3], c[a]))) ** 2; return q < (RD * 0.96) ** 2; }); if (b) { r = 'bate em ' + b.map((v) => (+v).toFixed(2)) + ' em ' + c.map((v) => v.toFixed(2)); break; } } }
        out.push('      ' + nm + ' ' + r);
      }
      return out.join('\n');
    }, [R, m, null]));
    if (s.dieState !== 'hand') { await page.keyboard.press('e'); await P.mao(); }
    if (mk) await ev(() => window.__mdd.trocaRecolher());
  }
}
await P.browser.close();
