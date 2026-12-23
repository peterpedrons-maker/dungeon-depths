// Joga as três lutas clicando nos botões (com `npm run dev` no ar): node tools/joga.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), er = [], URL = 'http://127.0.0.1:5198/';
  const abre = async (o) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', (e) => er.push(e.message)); p.on('console', (m) => m.type() === 'error' && er.push(m.text())); await p.goto(URL); await p.waitForFunction('window.vila?.estado', null, { timeout: 20000 }); return p; };
  const p = await abre({ viewport: { width: 1040, height: 1080 } }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/j0.png' });
  // 1) anda com o teclado até encostar no Emaranho
  await p.locator('#tela').focus(); for (let i = 0; i < 60 && !(await p.evaluate(() => vila.luta.aberta)); i++) { const k = await p.evaluate(() => { const a = vila.todos[0], e = vila.extras()[0], dx = e.x - a.x, dy = e.y - a.y, u = dx + dy, v = dy - dx; return [Math.abs(u) > .3 ? (u > 0 ? 'ArrowRight' : 'ArrowLeft') : null, Math.abs(v) > .3 ? (v > 0 ? 'ArrowUp' : 'ArrowDown') : null].filter(Boolean); }); for (const q of k) await p.keyboard.down(q); await p.waitForTimeout(120); for (const q of k) await p.keyboard.up(q); }
  console.log('encostou andando:', await p.evaluate(() => vila.luta.aberta));
  await p.locator('.menu button').first().waitFor(); await p.screenshot({ path: '/tmp/j1.png' });
  const vistos = {}; let foto = 2;
  const joga = async (nome, erra) => { let errou = false, n = 0; await p.evaluate(() => { vila.luta.vel = 14; });
    while (n++ < 260) { if (!(await p.evaluate(() => vila.luta.aberta))) break; const bs = p.locator('.menu button:not(:disabled)'); if (!(await bs.count())) { await p.waitForTimeout(15); continue; }
      const t = await bs.locator('strong').allTextContents(), m = await p.locator('.msg').textContent(); let k = 0;
      if (m.startsWith('Quem era ele')) { if (!vistos.conserto) { vistos.conserto = 1; await p.screenshot({ path: '/tmp/j_conserto.png' }); } const certo = await p.evaluate(() => ({ emaranho: 'A manta', toco: 'A cadeira', chaleirao: 'A chaleira' })[vila.luta.luta.ini.id]); k = erra && !errou ? t.findIndex((x) => !x.startsWith(certo) && !x.startsWith('Ainda')) : t.findIndex((x) => x.startsWith(certo)); if (erra && !errou) { errou = true; vistos.errou = 1; } }
      else if (m.includes('Qual sai')) { vistos.trocaGolpe = (vistos.trocaGolpe ?? 0) + 1; if (vistos.trocaGolpe === 1) await p.screenshot({ path: '/tmp/j_aprende.png' }); k = 0; }
      else if (m.startsWith('Quem entra')) k = 0;
      else if (t.includes('Consertar')) k = t.indexOf('Consertar');
      else if (t.includes('Segunda Queima!')) { k = 0; vistos.queima = (vistos.queima ?? 0) + 1; }
      else if (t.includes('Fugir')) { const s = await bs.locator('small').allTextContents(); const v = s.map((x) => (x.includes('VAI RACHAR') || !x.includes('força') ? 0 : Number(x.match(/força (\d+)/)[1]) * (x.includes('forte!') ? 1.5 : x.includes('fraco') ? .67 : 1))); k = v.indexOf(Math.max(...v)); }
      await bs.nth(k).click().catch(() => {}); if (vistos.queima === 1 && !vistos.fq) { vistos.fq = 1; await p.evaluate(() => { vila.luta.vel = 1; }); await p.waitForTimeout(3900); await p.screenshot({ path: '/tmp/j_queima.png' }); await p.evaluate(() => { vila.luta.vel = 14; }); } }
    await p.waitForTimeout(120); console.log(nome, await p.evaluate(() => JSON.stringify([vila.estado.feitos, vila.estado.time.map((f) => [f.id, f.nivel, f.golpes.length, f.rachas])])), 'passos', n); };
  await joga('Emaranho', true); await p.screenshot({ path: '/tmp/j2.png' });
  await p.evaluate(() => vila.comeca(vila.extras().find((e) => e.mau === 'toco'))); await joga('Toco');
  // golpe forte fotografado no meio, e uma rachadura de propósito
  await p.evaluate(() => vila.comeca(vila.extras().find((e) => e.mau === 'chaleirao'))); await joga('Chaleirão');
  console.log('aconteceu:', JSON.stringify(vistos));
  await p.reload(); await p.waitForFunction('window.vila?.estado'); console.log('guardou:', await p.evaluate(() => JSON.stringify([vila.estado.feitos, vila.estado.time[0].nivel])), '·', await p.locator('#meta').textContent());
  // Brás cola as rachaduras; Recomeçar apaga
  await p.evaluate(() => { vila.estado.time[0].rachas = 2; const a = vila.todos[0], q = vila.todos[2]; a.x = q.x + 1; a.y = q.y; a.z = q.z; }); await p.locator('#bras').click({ timeout: 4000 }); console.log('Brás:', await p.evaluate(() => [vila.estado.time[0].rachas, vila.estado.time[0].emendas])); await p.locator('#zera').click(); await p.locator('#zera').click(); console.log('recomeçou:', await p.evaluate(() => JSON.stringify([vila.estado.feitos, vila.estado.time[0].nivel, vila.extras().length])));
  // celular
  const m = await abre({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await m.evaluate(() => vila.comeca(vila.extras()[1])); await m.locator('.menu button').first().waitFor({ timeout: 9000 }); await m.screenshot({ path: '/tmp/jm.png' }); console.log('celular largura', await m.evaluate(() => document.documentElement.scrollWidth)); await m.locator('.menu button').nth(1).tap(); await m.waitForTimeout(700); await m.screenshot({ path: '/tmp/jm2.png' });
  console.log('erros', er); await b.close();
})();
