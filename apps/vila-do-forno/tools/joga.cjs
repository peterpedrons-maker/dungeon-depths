// Joga pelos botões (com `npm run dev` no ar): node tools/joga.cjs [url] [parte: comeco | lutas | nogueiral | celular]
const { chromium } = require('playwright');
const URL = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5198/', PARTE = process.argv.find((a) => ['comeco', 'lutas', 'nogueiral', 'celular'].includes(a)) ?? 'comeco', F = '/tmp/v_';
const main = async () => {
  const b = await chromium.launch(), er = [];
  const abre = async (o) => { const p = await (await b.newContext(o)).newPage(); globalThis.tudo = { p, er }; p.setDefaultTimeout(9000); p.on('pageerror', (e) => er.push(e.message)); p.on('console', (m) => m.type() === 'error' && er.push(m.text())); p.on('response', (r) => r.status() >= 400 && er.push(r.status() + ' ' + r.url())); await p.goto(URL); await p.waitForFunction('window.vila?.eu', null, { timeout: 25000 }); return p; };
  const bot = (p, t) => p.locator('#menu button', { hasText: t }).first();
  const novo = async (p, time, foto, menino) => { // do menu até sair com o time
    await bot(p, 'Novo jogo').click(); if (menino) { await p.locator('#janela button', { hasText: 'Menino' }).click(); await p.locator('[aria-label="Cabelo ruivo"]').click(); await p.locator('[aria-label="Roupa azul"]').click(); await p.locator('[aria-label="Pele 1"]').click(); await p.locator('#nome').fill('Pedro'); } if (foto) { await p.waitForTimeout(500); await p.screenshot({ path: F + 'criar.png' }); }
    await p.locator('#janela button', { hasText: 'Começar' }).click();
    if (foto) { for (let i = 0; i < 40; i++) { await p.locator('#menu.times button, #menu.cena button').first().waitFor({ timeout: 24000 }); if (await p.locator('#menu.times').count()) break; await bot(p, 'Continuar').click(); if ([0, 4, 12].includes(i)) { await p.waitForTimeout(1500); await p.screenshot({ path: F + `cena${i}.png` }); } } } else await bot(p, 'Pular').click({ timeout: 25000 });
    await p.locator('#menu.times button').first().waitFor({ timeout: 25000 }); await bot(p, time).click(); await p.waitForTimeout(foto ? 900 : 50); if (foto) await p.screenshot({ path: F + 'times.png' }); await bot(p, 'Levar').click(); await bot(p, 'Pular').click({ timeout: 25000 }); await p.waitForFunction('vila.livre');
  };
  const embarca = async (p) => { await p.evaluate(() => { vila.estado.ivo = 1; vila.poe(15.4, -5.4); }); await bot(p, 'Pegar o barco').click(); await bot(p, 'Embarcar').click(); await p.waitForFunction('vila.livre'); };
  const luta = async (p, modo, foto) => { // clica até a luta acabar; modo: bem | fraco | foge
    let n = 0, evo = 0; const fim = Date.now() + 50000; await p.locator('#menu button').first().waitFor();
    if (modo === 'bem') await p.evaluate(() => { const L = vila.luta.L; if (L?.u[0].nivel > 4) for (const u of L.u) if (!u.nosso) u.vida = Math.ceil(u.vida / 2); }); // este robô só bate forte, e assim se perde: a folga é para o teste ver o caminho todo (a dificuldade é com o simula.mjs)
    while (Date.now() < fim && (await p.evaluate(() => vila.modo === 'luta'))) {
      const cl = await p.evaluate(({ modo }) => { // escolhe como quem lê a tela
        if (vila.modo !== 'luta') return null; const bs = [...document.querySelectorAll('#menu button')], ok = bs.filter((x) => !x.disabled), t = (x) => x.querySelector('strong').firstChild.textContent; if (!ok.length) return null; const m = document.getElementById('menu').className, nome = document.getElementById('msg').textContent; let x;
        if (modo === 'foge' && (x = ok.find((q) => t(q) === 'Sair da luta'))) { x.click(); return 'fugiu'; }
        if (m === 'golpes') { const at = ok.filter((q) => q.dataset.e && /\d/.test(q.querySelector('small')?.textContent ?? '')); x = modo === 'fraco' ? ok.find((q) => t(q) === 'Proteger') : at.sort((a, b) => Number(b.querySelector('small').textContent.match(/\d+/)[0]) * (/três|×3/.test(b.textContent) ? 2 : 1) - Number(a.querySelector('small').textContent.match(/\d+/)[0]) * (/três|×3/.test(a.textContent) ? 2 : 1))[0]; }
        else if (m === 'alvo') x = ok.find((q) => /forte contra/.test(q.textContent)) ?? ok[0]; else x = ok[0];
        x.click(); return m + '|' + nome + '|' + t(x);
      }, { modo });
      if (!cl) { await p.waitForTimeout(12); continue; } if (/treinar|pronto para evoluir/.test(cl) && !globalThis['f' + cl.slice(0, 9)]) globalThis['f' + cl.slice(0, 9)] = 1; n++; if (/evoluiu/.test(cl)) evo++;
      if (foto && n === 3) { await p.evaluate(() => { vila.vel = 1; }); await p.waitForTimeout(900); await p.screenshot({ path: F + foto + '_golpe.png' }); await p.evaluate(() => { vila.vel = 14; }); }
    }
    await p.waitForFunction('vila.livre', null, { timeout: 9000 }); return [n, evo];
  };
  const vai = async (p, i) => { await p.evaluate((k) => { const g = vila.grupos[k], a = g.m[0]; vila.folga = 0; vila.poe(a.x, a.y); }, i); await p.waitForFunction("vila.modo === 'luta'"); }, olha = (p) => p.evaluate(() => JSON.stringify([vila.estado.lugar, vila.estado.moedas, vila.grupos.length, vila.estado.time.map((f) => [f.id, f.nivel, f.vida, f.forma])]));

  if (PARTE === 'comeco') {
    const p = await abre({ viewport: { width: 1280, height: 800 } }); await p.waitForTimeout(700); await p.screenshot({ path: F + 'menu.png' });
    await novo(p, 'Defensivo', true); console.log('time:', await olha(p));
    // anda de verdade com o teclado
    const de = await p.evaluate(() => [vila.eu.x, vila.eu.y]); await p.keyboard.down('ArrowDown'); await p.waitForTimeout(900); await p.keyboard.up('ArrowDown'); console.log('andou', await p.evaluate((d) => Math.hypot(vila.eu.x - d[0], vila.eu.y - d[1]).toFixed(1), de)); await p.waitForTimeout(400); await p.screenshot({ path: F + 'time.png' });
    await embarca(p); await p.waitForTimeout(700); await p.screenshot({ path: F + 'estrada.png' });
    // dá para chegar a pé a cada grupo e à placa?
    console.log('a pé:', await p.evaluate(() => { const L = vila.LUGARES.estrada, q = 0.25, a = { x: vila.eu.x, y: vila.eu.y, z: vila.eu.z, r: 0.34 }, v = new Map([['0,0', a]]), f = [[0, 0]]; while (f.length) { const [i, j] = f.pop(), o = v.get(i + ',' + j); for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i + s + ',' + (j + t); if (v.has(k)) continue; const x = a.x + (i + s) * q, y = a.y + (j + t) * q, z = vila.pode(o, x, y); if (z === null) continue; v.set(k, { x, y, z, r: 0.34 }); f.push([i + s, j + t]); } } const P = [...v.values()], perto = (x, y) => Math.min(...P.map((o) => Math.hypot(o.x - x, o.y - y))); return JSON.stringify({ pontos: P.length, longe: L.trechos.flatMap((t) => t.onde.map((o) => [t.fundo, ...o, +perto(...vila.xy(...o)).toFixed(1)])).filter((o) => o[3] > 0.6), placa: +perto(...L.tronco).toFixed(1), lampiao: +perto(...L.lampiao).toFixed(1), barco: +perto(...L.barco).toFixed(1) }); }));
    console.log('postos da luta:', await p.evaluate(() => vila.grupos.map((g) => { const a = vila.arena3x3(...g.casa); return `${g.trecho} ruins ${a.ruins} longe ${Math.hypot(a.c[0] - g.casa[0], a.c[1] - g.casa[1]).toFixed(1)} tapados ${a.ps.reduce((s, x) => s + vila.tapado(...x), 0)}`; }).join(' · ')));
    await p.evaluate(() => { const g = vila.grupos[0].m[0]; vila.folga = 9; vila.poe(g.x + 2.6, g.y - 2.2); }); await p.waitForTimeout(900); await p.screenshot({ path: F + 'grupo.png' });
    await vai(p, 0); await p.locator('#menu.golpes').waitFor(); await p.waitForTimeout(300); await p.screenshot({ path: F + 'luta.png' }); await p.locator('#menu button:not(:disabled) .custo:not(.mais)').first().waitFor(); await p.evaluate(() => { const b = [...document.querySelectorAll('#menu button:not(:disabled)')].find((x) => /Dano/.test(x.textContent) && !/três|×3/.test(x.textContent)); b.click(); }); await p.locator('#menu.alvo').waitFor(); await p.waitForTimeout(250); await p.screenshot({ path: F + 'alvo.png' });
    await p.evaluate(() => { vila.vel = 14; }); console.log('luta', await luta(p, 'bem'), await olha(p));
    await p.reload(); await p.waitForFunction('window.vila?.eu'); await bot(p, 'Continuar').click(); await p.waitForFunction('vila.livre'); console.log('guardou:', await olha(p));
  }
  if (PARTE === 'lutas') {
    const p = await abre({ viewport: { width: 1280, height: 800 } }); await novo(p, 'Ofensivo', false, true); await embarca(p); await p.evaluate(() => { vila.vel = 14; });
    await vai(p, 1); console.log('fugir', await luta(p, 'foge'), await olha(p));
    await p.evaluate(() => { for (const f of vila.estado.time) f.vida = 1; }); await vai(p, 6); console.log('perder', await luta(p, 'fraco'), await olha(p));
    await p.evaluate(() => { vila.estado.moedas = 40; }); await p.evaluate(() => vila.poe(-0.6, -4.1)); await bot(p, 'Falar com Tomé').click(); await bot(p, 'Fruta').click(); await bot(p, 'Até logo').click(); await p.waitForFunction('vila.livre'); console.log('loja', await p.evaluate(() => JSON.stringify([vila.estado.moedas, vila.estado.itens])));
    await embarca(p); // no barreiro e na mata, com o time mais forte, até evoluir
    await p.evaluate(() => { const R = vila.estado.time; for (const f of R) { f.nivel = 5; f.vida = null; f.treino = [1, 1, 0, 1, 1]; f.golpes = { cobalto: ['arranhao', 'respingo', 'passo', 'presa', 'chuva'], trisco: ['tapa', 'estalo', 'careta', 'corrente', 'salto'], vitral: ['bicada', 'leque', 'espelho', 'pena', 'roda'] }[f.id]; } });
    await vai(p, 5); console.log('barreiro', await luta(p, 'bem', 'barreiro'), await olha(p));
    await p.evaluate(() => { for (const f of vila.estado.time) { f.nivel = 7; f.xp = 295; f.vida = null; f.treino = { vitral: [1, 0, 0, 1, 4], cobalto: [0, 0, 0, 4, 2], trisco: [0, 1, 0, 4, 1] }[f.id]; f.pontos = 0; f.lutas = 14; f.laco = 45; f.cansou = 2; } }); await p.waitForFunction('vila.livre'); await p.keyboard.press('m'); await p.locator('#janela nav button', { hasText: 'Caminhos' }).click(); await p.locator('.trio-abas button').nth(1).click(); await p.screenshot({ path: F + 'caminhos.png' }); await p.keyboard.press('Escape'); await p.waitForFunction('vila.livre'); const i = await p.evaluate(() => vila.grupos.findIndex((g) => g.trecho === 'mata')); await vai(p, i); console.log('mata', await luta(p, 'bem', 'mata'), await olha(p));
    if (await p.evaluate(() => vila.estado.lugar === 'estrada')) { await p.waitForTimeout(600); await p.screenshot({ path: F + 'evoluidos.png' }); await vai(p, i); console.log('mata 2', await luta(p, 'bem', 'evoluidos'), await olha(p)); }
    if (await p.evaluate(() => vila.estado.lugar === 'estrada')) { await p.evaluate(() => vila.poe(...vila.xy(-15.6, -16.6))); await bot(p, 'Descansar').click(); await bot(p, 'Descansar').click(); await p.waitForFunction('vila.livre'); console.log('descansou', await olha(p)); await p.keyboard.press('m'); await p.waitForTimeout(150); await p.screenshot({ path: F + 'menu_time.png' }); for (const a of ['Caminhos', 'Mochila', 'Personagem', 'Elementos']) { await p.locator('#janela nav button', { hasText: a }).click(); await p.screenshot({ path: F + `menu_${a}.png` }); } await p.keyboard.press('Escape'); await p.waitForFunction('vila.livre'); }
  }
  if (PARTE === 'nogueiral') { // os seis bichos da mata, em duas lutas inteiras, com um time de nível 11
    const p = await abre({ viewport: { width: 1280, height: 800 } }); await novo(p, 'Equilibrado', false); await embarca(p);
    for (const [k, ids] of [['galhim', 'caranoz', 'sapumelo'], ['galhardo', 'quebranoz', 'bicatoco']].entries()) {
      await p.evaluate(({ ids, k }) => { vila.vel = 14; for (const f of vila.estado.time) { f.nivel = 11; f.xp = 0; f.vida = null; f.pontos = 0; f.treino = [2, 3, 2, 1, 2]; } const FIG = { galhim: 30, galhardo: 31, caranoz: 32, quebranoz: 33, sapumelo: 34, bicatoco: 35 }, g = vila.grupos.filter((x) => x.trecho === 'tronco')[k]; g.ids = ids; g.m.forEach((b, i) => { b.fig = FIG[ids[i]]; }); }, { ids, k });
      const i = await p.evaluate((k) => vila.grupos.indexOf(vila.grupos.filter((x) => x.trecho === 'tronco')[k]), k ? 1 : 0); await vai(p, i); console.log(ids.join(', '), await luta(p, 'bem', 'nog' + k), await olha(p)); if (await p.evaluate(() => vila.estado.lugar === 'vila')) break;
    }
  }
  if (PARTE === 'celular') {
    for (const [n, w, h] of [['em pé', 390, 844], ['deitado', 844, 390]]) {
      const p = await abre({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), k = n === 'deitado' ? 'cd_' : 'cp_'; await p.waitForTimeout(500); await p.screenshot({ path: F + k + 'menu.png' }); await novo(p, 'Equilibrado');
      const c = await p.locator('#tela').boundingBox(), de = await p.evaluate(() => [vila.eu.x, vila.eu.y]), cdp = await p.context().newCDPSession(p), toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await toque('touchStart', c.width * 0.25, c.height * 0.55); await toque('touchMove', c.width * 0.25 + 60, c.height * 0.55 + 14); await p.waitForTimeout(700); await toque('touchEnd'); console.log(n, 'quadros por segundo', await p.evaluate(() => new Promise((ok) => { let k = 0; const t0 = performance.now(), f = () => { k++; if (performance.now() - t0 > 1500) ok(Math.round((k * 1000) / (performance.now() - t0))); else requestAnimationFrame(f); }; f(); }))); console.log(n, 'andou no toque', await p.evaluate((d) => Math.hypot(vila.eu.x - d[0], vila.eu.y - d[1]).toFixed(1), de)); await p.screenshot({ path: F + k + 'vila.png' });
      await embarca(p); await vai(p, 0); await p.locator('#menu.golpes').waitFor(); await p.waitForTimeout(400); await p.screenshot({ path: F + k + 'luta.png' }); await p.evaluate(() => { vila.vel = 14; }); console.log(n, 'luta', await luta(p, 'bem'), await olha(p), 'largura', await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]));
    }
  }
  console.log('erros', er); await b.close(); if (er.length) process.exit(1);
};
main().catch(async (e) => { console.error('erros da página:', globalThis.tudo?.er); await globalThis.tudo?.p.screenshot({ path: '/tmp/v_parou.png' }).catch(() => {}); console.error('na tela:', await globalThis.tudo?.p.evaluate(() => document.getElementById('msg').textContent + ' | ' + document.getElementById('menu').innerText + ' | ' + vila?.modo).catch(() => '')); console.error('PAROU:', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
