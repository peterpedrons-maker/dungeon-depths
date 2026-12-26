// pede o final assim que o jogo existe e segue, segundo a segundo, o que espera: node traca.mjs id segundos [perfil]
import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const [id, dur = 240, perfil = '', W = 640, H = 360] = process.argv.slice(2);
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const pg = await br.newPage({ viewport: { width: +W, height: +H } });
  pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
  pg.on('console', (m) => (m.type() === 'error' || /placa de v/.test(m.text())) && console.log('  >', m.text().slice(0, 200)));
  await pg.addInitScript(() => {
    window.__q = { n: 0, max: 0, ult: 0 };
    const f = (t) => { const q = window.__q; const n = performance.now(); if (q.ult && n - q.ult > q.max) q.max = n - q.ult; q.ult = n; q.n++; requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd?.fim && window.__mdd.state?.(), null, { timeout: 300000, polling: 50 });
  if (process.env.QUENTE) await pg.waitForFunction(() => window.__mdd.progs().warm === 'done', null, { timeout: 900000, polling: 500 });
  const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1);
  let cdp; if (perfil) { cdp = await pg.context().newCDPSession(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  await pg.evaluate((f) => { window.__q.max = 0; (window.__mdd.fimJa ?? window.__mdd.fim)(f); }, id);
  console.log(T(), 'pedido', id);
  let ult = '';
  while (Date.now() - t0 < +dur * 1000) {
    await pg.waitForTimeout(500);
    const e = await pg.evaluate(() => { const m = window.__mdd; const e = m.fim(); const p = m.fimPreparo?.() ?? {}; const q = { ...window.__q }; window.__q.max = 0; return { plano: e?.plano, i: e?.i, t: e?.t, onde: p.onde, faz: p.faz, prontos: p.prontos, atras: p.faltam, pr: p.pressa, fl: p.falhou, par: p.acabou, ms: p.ms, prog: p.placa?.programas, w: m.progs?.().warm, n: q.n, max: Math.round(q.max) }; });
    console.log(T(), JSON.stringify(e));
    if ((e.plano === 'fim' && e.i > 0) || (perfil === 'ate1' && e.i >= 0)) break;
    ult = e.plano;
  }
  if (cdp) {
    const { profile } = await cdp.send('Profiler.stop');
    const self = new Map(); const nodes = new Map(profile.nodes.map((n) => [n.id, n])); const pai = new Map(); profile.nodes.forEach((n) => n.children?.forEach((c) => pai.set(c, n.id)));
    const tot = new Map();
    profile.samples.forEach((s, i) => { const d = profile.timeDeltas[i] / 1000; const vis = new Set(); for (let k = s, j = 0; k !== undefined; k = pai.get(k), j++) { const c = nodes.get(k).callFrame; const nome = c.functionName + ' ' + c.url.split('/').pop().split('?')[0]; if (!j) self.set(nome, (self.get(nome) ?? 0) + d); if (!vis.has(nome)) { vis.add(nome); tot.set(nome, (tot.get(nome) ?? 0) + d); } } });
    const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => Math.round(v) + ' ' + k).join('\n');
    console.log('PRÓPRIO\n' + top(self, 10) + '\nTOTAL\n' + top(tot, 45));
  }
} catch (e) { console.log('FALHOU', e.message.slice(0, 300)); }
await br.close();
