// Na luta, dá para ver todo mundo? Começa uma luta com cada grupo de cada lugar e mede quanto de cada bicho o cenário tapa. Uso (com o jogo no ar): node tools/visao.cjs [url] [em pé]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pe = process.argv.includes('pe'), er = []; let pior = 0, ruins = 0;
  const T = [['cobalto', 'lazuli'], ['lumari', 'luzerna'], ['bolota', 'carvalhao']].map(([id, forma]) => ({ id, forma, nivel: 17, xp: 0, golpes: ['arranhao'], treino: [3, 3, 3, 3, 4], pontos: 0, vida: null }));
  await Promise.all(['estrada', 'nogueiral', 'raizes', 'brejo', 'candeia', 'torre'].filter((l) => !process.argv.some((a) => a.startsWith('so=')) || process.argv.includes('so=' + l)).map(async (lugar) => {
    const p = await (await b.newContext(pe ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => er.push(lugar + ': ' + e.message)); await p.goto(process.argv.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:5198/');
    await p.evaluate(({ T, lugar }) => localStorage.setItem('vila-do-forno-v3', JSON.stringify({ heroi: { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, time: T, itens: {}, moedas: 0, lugar, pos: null, vitorias: 9, tempo: 99, tronco: true, forno: true, torre: { p1: true, lata: true, p2: true, p3: true }, barco: { pediu: true, pronto: true }, brejo: { p1: true, p2: true, p3: true }, raizes: { aberta: true, p1: true, p2: true, p3: true } })), { T, lugar }); await p.reload(); await p.waitForFunction('window.vila?.eu', null, { timeout: 60000 });
    await p.locator('#menu button', { hasText: 'Continuar' }).first().click(); await p.waitForFunction('vila.livre'); const n = await p.evaluate(() => vila.grupos.filter((g) => !g.chefe).length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((i) => { vila.nasce(); const g = vila.grupos[i]; vila.eu.x = g.casa[0]; vila.eu.y = g.casa[1]; vila.luta.vel = 3; globalThis.gr = g; void vila.encontra(g); }, i); await p.locator('#menu.golpes button').first().waitFor(); await p.evaluate(() => { vila.luta.vel = 1; }); await p.waitForTimeout(550);
      const vao = await p.evaluate(() => { const x = (b) => vila.proj(b.x, b.y, b.z)[0], n = vila.parceiros.map(x), d = gr.m.map(x); return Math.round(Math.min(...d) - Math.max(...n)); }); if (vao < 70) { ruins++; console.log(lugar, i, 'os times estão misturados, vão de', vao, '← RUIM'); } // cada time no seu lado, com espaço no meio
      const r = await p.evaluate(() => [...vila.parceiros, ...gr.m, vila.eu].map((a) => Math.round((a.tapa ?? 0) * 100))), m = Math.max(...r.slice(0, 6)); pior = Math.max(pior, m); if (m > 12) { ruins++; await p.screenshot({ path: `/tmp/o_${lugar}${i}.png` }); } console.log(lugar.padEnd(10), i, 'tapado %:', r.slice(0, 3).join(' '), '|', r.slice(3, 6).join(' '), '| herói', r[6], m > 12 ? '  ← RUIM' : '');
      await p.evaluate(() => { vila.luta.vel = 6; }); await p.locator('#menu button', { hasText: 'Sair da luta' }).click(); await p.waitForFunction('vila.livre');
    }
  }));
  console.log(`o pior: ${pior}% · lutas com alguém tapado: ${ruins}`); console.log('erros', er); await b.close(); if (er.length || ruins) process.exit(1);
})().catch((e) => { console.error('PAROU', e.message.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
