// O peso das skills: toca as mais cheias no computador e num celular simulado (processador 4 vezes mais lento) e mede cada quadro. Uso (com o jogo no ar): node tools/peso.cjs [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), er = []; let ruim = 0;
  for (const [nome, op, freio] of [['pc', { viewport: { width: 1280, height: 800 } }, 1], ['celular', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 4]]) {
    const c = await b.newContext(op), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => er.push(e.message)); await p.goto(process.argv[2] ?? 'http://127.0.0.1:5198/');
    await p.evaluate(() => localStorage.setItem('vila-do-forno-v3', JSON.stringify({ heroi: { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, time: ['vitral', 'cobalto', 'capim'].map((id) => ({ id, nivel: 6, xp: 0, golpes: ['bicada'], vida: null })), itens: {}, moedas: 0, lugar: 'estrada', pos: null, ivo: 1, vitorias: 3, tempo: 99, foi: { vila: 1 } }))); await p.reload(); await p.waitForFunction('window.vila?.eu'); await p.locator('#menu button', { hasText: 'Continuar' }).click(); await p.waitForFunction('vila.livre'); await p.evaluate(() => { void vila.encontra(vila.grupos[1]); }); await p.locator('#menu.golpes button').first().waitFor();
    const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: freio });
    const r = await p.evaluate(async () => {
      const R = await import('/src/regras.js'), { luta } = vila, mede = async (f) => { const q = []; let u = performance.now(), vai = true; const passo = () => { const n = performance.now(); q.push(n - u); u = n; if (vai) requestAnimationFrame(passo); }; requestAnimationFrame(passo); await f(); vai = false; q.shift(); const o = [...q].sort((a, c) => a - c); return { fps: Math.round(1000 / (q.reduce((a, c) => a + c, 0) / q.length)), p95: Math.round(o[Math.floor(o.length * 0.95)]), pior: Math.round(o.at(-1)) }; }, r = { parado: await mede(() => new Promise((ok) => setTimeout(ok, 1200))) };
      for (const id of ['fornalha', 'temporal', 'cascata', 'arrepio', 'fogueira', 'fornalha']) { const x = R.GOLPES[id]; r[r[id] ? id + ' de novo' : id] = await mede(() => luta.conta([{ tipo: 'golpe', k: 1, id, nome: x.nome, alvos: [3, 4, 5] }, ...[3, 4, 5].map((k) => ({ tipo: 'dano', k, n: 9, vida: luta.L.u[k].vida, el: x.el, forte: true }))])); }
      return r;
    });
    for (const [k, v] of Object.entries(r)) console.log(nome.padEnd(8), k.padEnd(17), v.fps, 'quadros/s · 95% até', v.p95, 'ms · pior', v.pior, 'ms'); const so = Object.entries(r).filter(([k]) => k !== 'parado').map(([, v]) => v.fps); const media = so.reduce((a, c) => a + c, 0) / so.length; if (media < (freio > 1 ? 19 : 50)) { ruim++; console.log('RUIM', nome, 'pesado demais, média', Math.round(media)); } await c.close();
  }
  console.log('erros', er); await b.close(); if (ruim || er.length) process.exit(1);
})().catch((e) => { console.error('PAROU', e.message.slice(0, 400)); process.exit(1); });
