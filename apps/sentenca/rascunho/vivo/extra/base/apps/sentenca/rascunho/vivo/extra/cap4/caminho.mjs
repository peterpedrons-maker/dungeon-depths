import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const PORT = process.argv[3] || 5321, S = '/tmp/claude-0/s/744101831698/scratchpad/cap4';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const base = ['intro','prologo','dado','giz','caiu','caderno','fogo','dois','tres','escrivao','selo','brasas','peso','gema','cap1','passagem1','corredor1','eco','cap2','passagem2','ecoTut'];
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
async function abre(flags, meta, q = '') {
  const c = await b.newContext({ viewport: { width: 480, height: 270 } });
  const p = await c.newPage(); p.er = []; p.on('pageerror', (e) => p.er.push(e.message));
  await p.addInitScript(({ flags, meta }) => {
    if (!localStorage.getItem('teste')) {
      localStorage.setItem('teste', '1');
      localStorage.setItem('mdd-slot', '1');
      localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: Object.fromEntries(flags.map((f) => [f, true])), burned: {} }));
      localStorage.setItem('mdd-slot1-meta', JSON.stringify({ room: 0, yaw: 0, feet: 0, solvedHere: true, bonus: [], gems: 0, time: 9000, chapter: 2, duro: true, done: [], at: Date.now(), ...meta }));
    }
    if (!location.search.includes('tela=1')) sessionStorage.setItem('mdd-play', '1');
  }, { flags, meta });
  p.url0 = `http://127.0.0.1:${PORT}/?splash=0&lang=pt${q}`;
  await p.goto(p.url0); if (!q.includes('tela=1')) await pronto(p); return p;
}
async function pronto(p) {
  await p.waitForFunction(() => { const b = window.__mdd?.boot?.(); return b?.ready && b.models === 1 && b.audio === 1; }, null, { timeout: 200000 });
  for (let i = 0; i < 20; i++) { if (await p.evaluate(() => window.__mdd.boot().mode === 'play')) break; await p.mouse.click(240, 135); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
  await p.waitForFunction(() => window.__mdd.boot().mode === 'play' && window.__mdd.boot().veil < 0.2, null, { timeout: 60000 });
  await p.addStyleTag({ content: '.clicktoplay{display:none!important}' }); await p.waitForTimeout(1500);
}
const est = (p) => p.evaluate(() => { const m = window.__mdd, s = m.state(); return { sala: m.rooms()[s.room]?.n, x: +s.x.toFixed(1), y: +s.y.toFixed(1), z: +s.z.toFixed(1), metade: m.metade().metade, complete: s.complete, holds: m.cine().holds, face: s.face, flags: Object.keys(m.flags?.() ?? {}).length }; });
const pl = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('mdd-slot1-progress')).flags);
const vai = (p, x, z, feet) => p.evaluate(([x, z, f]) => { const m = window.__mdd, r = m.state().room; const w = m.localToWorld(r, x, 0, z); const q = Array.isArray(w) ? w : [w.x, w.y, w.z]; m.place(q[0], q[2], 0, 0, f === null ? undefined : q[1] + f); return q; }, [x, z, feet ?? null]);
const caso = process.argv[2];
if (caso === 'velho') {
  const p = await abre([...base, 'cap3', 'troca'], { roomName: 'Todos Contra Mim', x: 0, z: -10, face: 4 });
  log('abriu', JSON.stringify(await est(p)));
  log('foi', JSON.stringify(await vai(p, Number(process.argv[4]), Number(process.argv[5]))));
  await p.waitForTimeout(4000); log(JSON.stringify(await est(p)), JSON.stringify(await p.evaluate(() => window.__mdd.passageState())));
  await p.waitForFunction(() => window.__mdd.metade().metade === 1 && !window.__mdd.metade().trocando, null, { timeout: 400000 }).catch(() => log('sem troca'));
  log('na metade de baixo', JSON.stringify(await est(p)));
  await p.waitForFunction(() => window.__mdd.cine().holds === 0, null, { timeout: 400000 }).catch(() => log('preso'));
  await p.waitForTimeout(3000); log('chegou', JSON.stringify(await est(p)), Object.keys(await pl(p)).slice(-4).join());
  await p.evaluate(() => window.__mdd.save()); await p.waitForTimeout(3000);
  log('salvo', JSON.stringify(await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('mdd-slot1-meta')); delete m.thumb; m.fora = m.fora?.length; m.done = m.done?.length; return m; })));
  await p.goto(p.url0); await pronto(p); log('recarregou', JSON.stringify(await est(p))); await p.screenshot({ path: `${S}/recarga.png` });
  log('erros', p.er.join(' | ') || 'nenhum');
}
if (caso === 'fim') {
  const p = await abre([...base, 'cap3', 'troca', 'passagem3', 'deslizar', 'cap4', 'conto1', 'conto2', 'c4_dado', 'c4_entregou'], { roomName: 'Os Que Ficaram', metade: 1, x: 0, z: -40, face: 5 });
  log('abriu', JSON.stringify(await est(p)));
  await p.waitForFunction(() => window.__mdd.state().complete, null, { timeout: 60000 }).catch(() => log('não veio'));
  await p.waitForTimeout(1500); log('tela', JSON.stringify(await est(p)), await p.locator('.done').innerText().catch(() => '-')); await p.screenshot({ path: `${S}/fim.png` });
  await p.getByText('Continuar explorando').click(); await p.waitForTimeout(2500);
  const a = await est(p); await p.keyboard.down('w'); await p.waitForTimeout(3000); await p.keyboard.up('w'); log('segue', JSON.stringify(a), JSON.stringify(await est(p)), 'telas', await p.locator('.done').count());
  await p.waitForTimeout(8000); log('não volta', await p.locator('.done').count(), 'erros', p.er.join(' | ') || 'nenhum');
}
if (caso === 'cais') {
  const p = await abre([...base, 'cap3', 'troca', 'passagem3', 'deslizar', 'cap4', 'conto1'], { roomName: 'Os Que Ficaram', metade: 1, x: 5.6, z: -5, feet: -6, face: 5 });
  await p.waitForTimeout(3000); log('cais, longe do portão', JSON.stringify(await est(p)));
  log(JSON.stringify(await vai(p, 5.2, -1.6, -6))); await p.waitForTimeout(4000); log('no portão', JSON.stringify(await est(p)), 'telas', await p.locator('.done').count(), 'erros', p.er.join(' | ') || 'nenhum');
}
if (caso === 'cedo') { const p = await abre(['intro','prologo','dado','giz','caiu','caderno','fogo'], { roomName: 'A Lousa', x: 0, z: -4, chapter: 1, solvedHere: false, face: 1 }); log('cedo', JSON.stringify(await est(p)), 'erros', p.er.join(' | ') || 'nenhum'); }
if (caso === 'novo') {
  const c = await b.newContext({ viewport: { width: 480, height: 270 } }); const p = await c.newPage(); p.er = []; p.on('pageerror', (e) => p.er.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('mdd-play', '1')); await p.goto(`http://127.0.0.1:${PORT}/?splash=0&lang=pt`);
  await p.waitForFunction(() => { const b = window.__mdd?.boot?.(); return b?.ready && b.models === 1 && b.audio === 1; }, null, { timeout: 90000 });
  for (let i = 0; i < 6; i++) { await p.mouse.click(240, 135); await p.waitForTimeout(1500); } await p.waitForTimeout(6000);
  await p.screenshot({ path: `${S}/novo.png` }); log('novo', JSON.stringify(await p.evaluate(() => ({ ...window.__mdd.boot(), ...window.__mdd.cine() }))), JSON.stringify(await est(p)), 'erros', p.er.join(' | ') || 'nenhum');
}
if (caso === 'tela') {
  const p = await abre([...base, 'cap3', 'troca', 'passagem3'], { roomName: 'A Nave', metade: 1, x: 0, z: -8, face: 4, chapter: 4 }, '&tela=1');
  await p.waitForFunction(() => { const b = window.__mdd?.boot?.(); return b?.models === 1 && b.audio === 1; }, null, { timeout: 200000 }); await p.waitForTimeout(6000);
  await p.screenshot({ path: `${S}/tela1.png` }); for (let i = 0; i < 4; i++) { await p.mouse.click(240, 200); await p.waitForTimeout(1500); }
  await p.waitForTimeout(3000); await p.screenshot({ path: `${S}/tela2.png` }); log(JSON.stringify(await est(p)), JSON.stringify(await p.evaluate(() => window.__mdd.boot())), await p.evaluate(() => document.body.innerText.replace(/\n+/g, ' | ').slice(0, 300)), 'erros', p.er.join(' | ') || 'nenhum');
}
await b.close();
