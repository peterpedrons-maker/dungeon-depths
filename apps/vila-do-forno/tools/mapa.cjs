// Abre a aba Mapa em três momentos da viagem (e com tudo aberto). Uso: node tools/mapa.cjs [url]. As fotos saem em /tmp/w_*.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), er = [], U = process.argv[2] ?? 'http://127.0.0.1:5198/'; let ruim = 0;
  const vez = async (nome, foi, lugar, quantas, tela, zoom) => {
    const p = await (await b.newContext(tela ?? { viewport: { width: 1280, height: 900 } })).newPage(); p.setDefaultTimeout(15000); p.on('pageerror', (e) => er.push(e.message)); await p.goto(U); await p.waitForFunction('window.vila?.eu', null, { timeout: 25000 });
    await p.evaluate(({ foi, lugar }) => localStorage.setItem('vila-do-forno-v3', JSON.stringify({ heroi: { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, time: ['cobalto', 'capim', 'tamico'].map((id) => ({ id, nivel: 6, xp: 0, golpes: ['arranhao'], vida: null })), itens: {}, moedas: 0, lugar, pos: null, vitorias: 3, tempo: 0, foi: Object.fromEntries(foi.map((k) => [k, 1])) })), { foi, lugar });
    await p.reload(); await p.waitForFunction('window.vila?.eu', null, { timeout: 25000 }); await p.locator('#menu button', { hasText: 'Continuar' }).click(); await p.waitForFunction('vila.livre'); await p.keyboard.press('m'); await p.locator('#janela nav button', { hasText: 'Mapa' }).click(); await p.waitForTimeout(3400);
    await p.evaluate(() => document.querySelector('.mapa').toDataURL('image/png')).then((d) => require('fs').writeFileSync(`/tmp/w_${nome}.png`, Buffer.from(d.split(',')[1], 'base64'))); await p.screenshot({ path: `/tmp/w_${nome}_tela.png` });
    const r = await p.evaluate(() => ({ abertas: document.querySelectorAll('.regioes button[data-v=sim]').length, fechadas: document.querySelectorAll('.regioes button[data-v=nao]').length, visto: Object.keys(vila.estado.visto).length, largo: document.documentElement.scrollWidth <= innerWidth })); console.log(nome, JSON.stringify(r)); if (r.abertas !== quantas || !r.largo) ruim++;
    for (const [i, z] of (zoom ?? []).entries()) { await p.locator('.regioes button', { hasText: z }).first().click(); await p.waitForTimeout(1300); await p.evaluate(() => document.querySelector('.mapa').toDataURL('image/png')).then((d) => require('fs').writeFileSync(`/tmp/w_${nome}_z${i}.png`, Buffer.from(d.split(',')[1], 'base64'))); }
    await p.locator('.regioes button').last().click(); await p.keyboard.press('Escape'); await p.waitForFunction('vila.livre'); await p.close();
  };
  await Promise.all([vez('comeco', ['vila'], 'vila', 1), vez('mata', ['vila', 'estrada', 'nogueiral'], 'nogueiral', 2, null, ['Nogueiral']), vez('tudo', ['tudo', 'vila', 'estrada', 'nogueiral'], 'vila', 12, null, ['Costa', 'Vidraça', 'Alta', 'Ventania', 'Breu', 'Primeira', 'Corália', 'Candeia', 'Bigorna', 'Nogueiral', 'Forno-Mãe']), vez('celular', ['vila', 'estrada'], 'estrada', 1, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })]);
  console.log('erros', er); await b.close(); if (er.length || ruim) process.exit(1);
})().catch((e) => { console.error('PAROU', e.message.split('\n')[0]); process.exit(1); });
