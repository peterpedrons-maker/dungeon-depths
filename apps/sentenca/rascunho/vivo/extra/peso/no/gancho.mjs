export function gancho() {
  const M = window.__mdd, T = M.three(), r = T.renderer, S = T.scene;
  const G = (window.__G = { mundo: [0, 0], sombra: [0, 0], n: 0, quem: null });
  let dentro = 0;
  const sm = r.shadowMap.render;
  r.shadowMap.render = function (l, s, c) { const a = r.info.render.calls, t = r.info.render.triangles; const q = G.quem; G.quem = null; sm.call(this, l, s, c); G.quem = q; if (s === S) { G.sombra[0] += r.info.render.calls - a; G.sombra[1] += r.info.render.triangles - t; } };
  const o = r.render;
  r.render = function (s, c) {
    if (s !== S || dentro) return o.call(this, s, c);
    dentro++; const a = r.info.render.calls, t = r.info.render.triangles; const [sa, st] = G.sombra;
    try { o.call(this, s, c); } finally { dentro--; }
    G.mundo[0] += r.info.render.calls - a - (G.sombra[0] - sa); G.mundo[1] += r.info.render.triangles - t - (G.sombra[1] - st);
  };
  const reset = r.info.reset.bind(r.info);
  r.info.reset = () => { G.ult = { mundo: G.mundo, sombra: G.sombra }; G.mundo = [0, 0]; G.sombra = [0, 0]; G.n++; G.fim?.(); reset(); };
  const bd = r.renderBufferDirect;
  r.renderBufferDirect = function (cam, s, g, m, ob, gr) { const a = r.info.render.calls, t = r.info.render.triangles; bd.call(this, cam, s, g, m, ob, gr); if (G.quem) G.quem.push([ob, m, r.info.render.calls - a, r.info.render.triangles - t, gr, g, cam]); };
  // espera n quadros desenhados inteiros e devolve o último
  window.__quadros = (n) => new Promise((ok) => { let k = 0, sm = [0, 0]; G.fim = () => { if (k > 0 && G.ult.sombra[0] > sm[0]) sm = G.ult.sombra; if (++k > n) { G.fim = null; ok({ m: G.ult.mundo, s: sm }); } }; });
  window.__salaDe = (o2) => { const nomes = window.__nomes ?? (window.__nomes = new Map(T.rooms.map((q) => [q.group, q.name]))); const cam = []; while (o2 && !nomes.has(o2)) { cam.push(o2); o2 = o2.parent; } return [o2 ? nomes.get(o2) : 'FORA', cam]; };
  // os pontos aonde se chega andando
  window.__chao = (i, passo) => {
    const R = T.rooms[i], F = M.footprints()[i], g = 0.25, PR = 0.3; const cache = new Map();
    const livre = (x, z, y) => { const k = Math.round(y * 4); let rs = cache.get(k); if (!rs) cache.set(k, (rs = R.rects(y))); for (const q of rs) { if (q[4] !== undefined && y >= q[4] - 0.3) continue; if (q[5] !== undefined && y < q[5] - 0.5) continue; if (Math.hypot(x - Math.max(q[0], Math.min(q[2], x)), z - Math.max(q[1], Math.min(q[3], z))) < PR - 1e-6) return false; } return true; };
    const cid = /Os Que Ficaram/.test(R.name) ? [[-9.5, -76, 9.5, -44], [-2.5, -44, 7.5, -10], [-2.5, -10, 7.5, 0]] : null; const s = R.start, f = [[Math.round(s.x / g), Math.round(s.z / g), R.entranceY ?? 0]], v = new Set(), pts = [];
    while (f.length && v.size < 60000) { const [a, b, y] = f.shift(); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (a + da) * g, z = (b + db) * g; if (x < F.x0 + 0.2 || x > F.x1 - 0.2 || z < F.z0 + 0.2 || z > F.z1 - 0.2 || !livre(x, z, y) || (cid && !cid.some((q) => x > q[0] && x < q[2] && z > q[1] && z < q[3]))) continue; const h = R.groundY(x, z, y); if (y - h > 1.2) continue; const ch = `${a + da},${b + db},${Math.round(h * 2)}`; if (v.has(ch)) continue; v.add(ch); f.push([a + da, b + db, h]); pts.push([x, z, h]); } }
    // (os mais afastados uns dos outros)
    const e = [[s.x, s.z, R.entranceY ?? 0]]; const d = pts.map((q) => Math.hypot(q[0] - e[0][0], q[1] - e[0][1], (q[2] - e[0][2]) * 1.5));
    while (e.length < 40 && pts.length) { let k = 0; for (let j = 1; j < d.length; j++) if (d[j] > d[k]) k = j; if (d[k] < passo) break; e.push(pts[k]); for (let j = 0; j < d.length; j++) d[j] = Math.min(d[j], Math.hypot(pts[j][0] - pts[k][0], pts[j][1] - pts[k][1], (pts[j][2] - pts[k][2]) * 1.5)); }
    return e.map((q) => q.map((w) => +w.toFixed(2)));
  };
  window.__tex = (gs) => { const v = new Set(); let b = 0; for (const g of gs) g.traverse((o3) => { const m = o3.material; if (!m) return; for (const mt of Array.isArray(m) ? m : [m]) { const l = Object.values(mt); if (mt.uniforms) for (const u of Object.values(mt.uniforms)) l.push(u?.value); for (const tx of l) { if (!tx?.isTexture || v.has(tx.source ?? tx)) continue; v.add(tx.source ?? tx); const im = tx.image; if (im?.width) b += im.width * im.height * 4 * (tx.generateMipmaps ? 1.33 : 1) * (im.depth || 1); } } }); return [v.size, +(b / 1048576).toFixed(1)]; };

  // os pontos do corredor entre a porta da sala i e a entrada da seguinte: [x, z, y do chão] no mundo
  window.__corredor = (i) => { const q = M.paths()[i]; return q ? window.__caminho([[q.door[0], q.door[2]], ...q.pts, [q.ent[0], q.ent[2]]], q.door[1], q.ent[1]) : []; };
  window.__caminho = (l, y0, y1) => { const o = []; let tot = 0; for (let k = 1; k < l.length; k++) tot += Math.hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]); let s = 0; for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]]; const n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < 0.05) continue; const [ux, uz] = [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; for (let d = 0; d <= n; d += 0.8) for (const w of [0, 0.55, -0.55]) o.push([a[0] + ux * d - uz * w, a[1] + uz * d + ux * w, y0 + ((y1 - y0) * (s + d)) / tot]); s += n; } return o.length > 60 ? o.filter((_, k) => k % Math.ceil(o.length / 60) === 0) : o; };
}
