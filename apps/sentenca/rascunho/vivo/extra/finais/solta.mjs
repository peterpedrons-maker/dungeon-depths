// a parede prepara; ele volta para trás: a memória volta? e prep denovo com o tamanho das imagens; e o plano 1 no quadro do pedido
import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const pg = await br.newPage({ viewport: { width: 320, height: 180 } });
  pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
  pg.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  const fim = () => pg.waitForFunction(() => window.__mdd.fimPreparo()?.acabou, null, { timeout: 900000 });
  const P = async (n) => { const p = await pg.evaluate(() => { const p = window.__mdd.fimPreparo(); if (p) delete p.lentas; return p; }); console.log(n, JSON.stringify(p)); return p; };
  await pg.waitForFunction(() => window.__mdd?.fimPreparo, null, { timeout: 180000 });
  await fim(); await P('comum');
  const salas = await pg.evaluate(() => { const s = window.__mdd.state(); return { r: s.room ?? s.curRoom, n: window.__mdd.rooms().length }; }); console.log(JSON.stringify(salas));
  await pg.evaluate(() => { const r = window.__mdd.rooms(); const i = r.findIndex((x) => /Contada|Descida|Cont/i.test(x.name ?? x)); window.__i = i; });
  const nomes = await pg.evaluate(() => window.__mdd.rooms().map((x) => x.name ?? x).slice(-4)); console.log(nomes.join(' | '));
  await pg.evaluate(() => window.__mdd.goto(window.__mdd.rooms().length - 3));
  await pg.waitForFunction(() => window.__mdd.fimPreparo() === null, null, { timeout: 200000 }); console.log('largou a obra');
  await pg.evaluate(() => window.__mdd.goto(window.__mdd.rooms().length - 1));
  await fim(); await P('comum outra vez');
  await pg.evaluate(() => window.__mdd.fimVem('denovo'));
  await fim(); await P('denovo');
  const q = await pg.evaluate(() => new Promise((r) => { let n = 0; window.__mdd.fim2; const m = window.__mdd; const antes = m.fimPreparo().quadros; m.fimJa('denovo'); const f = () => { n++; const e = m.fim(); if (e && e.i >= 0) r({ quadros: n, plano: e.plano }); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log('do pedido ao plano 1', JSON.stringify(q));
} catch (e) { console.log('FALHOU', e.message.slice(0, 300)); }
await br.close();
