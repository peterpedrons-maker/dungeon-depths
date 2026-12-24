// Quem passa atrás de algo alto fica atrás, e abre-se um buraco para ver? Uso: node tools/buraco.cjs [url]. As fotos saem em /tmp/b_*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), er = []; p.on('pageerror', (e) => er.push(e.message)); let ruim = 0;
  await p.goto(process.argv[2] ?? 'http://127.0.0.1:5198/'); await p.waitForFunction('window.vila?.eu');
  for (const lugar of ['estrada', 'vila']) {
    await p.evaluate((l) => localStorage.setItem('vila-do-forno-v3', JSON.stringify({ heroi: { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, time: ['cobalto', 'capim', 'tamico'].map((id) => ({ id, nivel: 3, xp: 0, golpes: ['arranhao'], vida: null })), itens: {}, moedas: 0, lugar: l, pos: null, vitorias: 0, tempo: 0 })), lugar);
    await p.reload(); await p.waitForFunction('window.vila?.eu'); await p.locator('#menu button', { hasText: 'Continuar' }).click(); await p.waitForFunction('vila.livre');
    // acha sozinho três lugares onde se fica bem escondido, longe um do outro
    const ls = await p.evaluate(() => { vila.folga = 9999; const M = vila.LUGARES[vila.estado.lugar], r = [], a = { x: vila.eu.x, y: vila.eu.y, z: vila.eu.z, r: 0.25 }, v = new Map([['0,0', a]]), f = [[0, 0]]; while (f.length) { const [i, j] = f.pop(), o = v.get(i + ',' + j); for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i + s + ',' + (j + t); if (v.has(k)) continue; const x = a.x + (i + s) * 0.3, y = a.y + (j + t) * 0.3, z = vila.pode(o, x, y); if (z === null) continue; v.set(k, { x, y, z, r: 0.25 }); f.push([i + s, j + t]); } } const c = [...v.values()].map((o) => [vila.tapado(o.x, o.y, o.z), o]).filter(([n, o]) => { if (n < 5) return false; const [px, py] = vila.proj(o.x, o.y, o.z); return px > 200 && px < M.W - 200 && py > 170 && py < M.H - 120; }); for (const [, o] of c) if (r.length < 3 && r.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > 7)) r.push(o); return r.map((o) => [o.x, o.y]); });
    for (const [i, l] of ls.entries()) { await p.evaluate(([x, y]) => vila.poe(x, y), l); await p.waitForTimeout(900); await p.locator('#tela').screenshot({ path: `/tmp/b_${lugar}${i}.png` }); const f = await p.evaluate(() => vila.eu.furo); if (!(f > 0.95)) { ruim++; console.log('não abriu em', lugar, l); } }
    console.log(lugar, 'escondidos testados:', ls.length); if (ls.length < 2) ruim++;
  }
  console.log('erros', er); await b.close(); if (ruim || er.length) process.exit(1);
})().catch((e) => { console.error('PAROU', e.message.split('\n')[0]); process.exit(1); });
