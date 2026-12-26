// a sala da parede, escrita e lida, e logo a seguir o corte: node sala.mjs id...
import { createRequire } from 'node:module';
import fs from 'node:fs';
const R = '/home/user/dungeon-depths/apps/sentenca/';
const { chromium } = createRequire(R)('playwright');
const { desenhar } = await import(R + 'src/scene/gizPontos.js'); const { CASA7 } = await import(R + 'src/scene/paredeMedidas.js');
const LEX = JSON.parse(fs.readFileSync(R + 'src/story/lexicon.json')); const L = Array.isArray(LEX) ? LEX : LEX.words ?? Object.values(LEX).find(Array.isArray);
const g = (id) => L.find((w) => w.id === id).g;
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  for (const id of process.argv.slice(2)) {
    const pg = await br.newPage({ viewport: { width: 640, height: 360 } });
    pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
    await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
    await pg.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede && window.__mdd.progs().warm === 'done', null, { timeout: 600000 });
    if (id === 'lancar') await pg.evaluate(() => window.__mdd.gemas?.(21));
    const i = await pg.evaluate(() => window.__mdd.state().room);
    const quadros = (n) => pg.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
    const vai = (x, y, d) => pg.evaluate(([i, x, y, d]) => window.__mdd.placeIn(i, x, -14 + d, 0, Math.atan2(y - 1.6, d), 0), [i, x, y, d]);
    await pg.evaluate(() => window.__mdd.tool('chalk'));
    const casas = (await pg.evaluate(() => window.__c7parede())).casas;
    console.log('casa de cima', casas[0]);
    if (id !== 'lancar') {
      const c = casas[0]; await vai(c[0], c[1], 1.6); await quadros(6);
      const pts = desenhar(g(id), CASA7.s, CASA7.f, 0.0, Math.random).map(([u, v]) => [c[0] + u, c[1] + v]);
      const tr = []; pts.forEach((p, j) => (j && Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) < 0.05 ? tr.at(-1).push(p) : tr.push([p])));
      for (const t of tr) { const n = await pg.evaluate(([i, t]) => t.map(([x, y]) => window.__mdd.ndc(...window.__mdd.w(i, x, y, -13.97))), [i, t]); await pg.evaluate((n) => window.__mdd.stroke(n), n); }
      await quadros(8);
      console.log(JSON.stringify((await pg.evaluate(() => window.__c7parede())).lidas[0]));
    }
    await vai(0.05, 1.4, 2.7); await pg.evaluate(() => window.__mdd.tool('die')); 
    if (id !== 'lancar') await pg.waitForFunction(() => window.__c7parede().halos.every((h) => h >= 0.99), null, { timeout: 300000 }).catch(() => console.log('não leu'));
    await pg.addStyleTag({ content: 'body *:not(:has(canvas)):not(canvas) { visibility: hidden !important; }' });
    await pg.screenshot({ path: `sala_${id}.png`, timeout: 180000 });
    const t0 = Date.now(); let ult = '';
    while (id !== 'lancar' && Date.now() - t0 < 120000) { const e = await pg.evaluate(() => { const e = window.__mdd.fim(); return [e?.plano, e?.i, e?.t]; }); if (e[0] !== ult) console.log(((Date.now() - t0) / 1000).toFixed(1), (ult = e[0])); if (e[1] >= 0) break; await pg.waitForTimeout(100); }
    await pg.close();
  }
} catch (e) { console.log('FALHOU', e.message.slice(0, 400)); }
await br.close();
