// provas dos finais: node prova.mjs "id=conf quente=1 lenta=1 quebra=fora pula=0.5 max=60" ...   (um navegador por prova)
import { createRequire } from 'node:module';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/');
const { chromium } = req('playwright');
const QUEBRA = { fora: ['finais/fora.ts', 'function* lugarFora(palco) {'], juiz: ['finais/lugares.ts', 'function* lugarJuiz(palco) {'], museu: ['finais/conf.ts', 'function* fazMuseu(palco) {'], plano: ['finais/nao.ts', 'const seg = '], arquivo: ['finais/nao.ts', null] };
for (const linha of process.argv.slice(2)) {
  const o = Object.fromEntries(linha.split(' ').map((x) => x.split('=')));
  console.log('\n══ ' + linha);
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  try {
    const pg = await br.newPage({ viewport: { width: 480, height: 270 } });
    pg.on('pageerror', (e) => console.log('  ERRO', e.message.slice(0, 200)));
    pg.on('console', (m) => m.type() === 'error' && console.log('  >', m.text().slice(0, 160)));
    if (o.quebra) {
      const [arq, alvo] = QUEBRA[o.quebra];
      await pg.route((u) => u.pathname.endsWith(arq), async (r) => {
        if (!alvo) return r.abort();
        const x = await r.fetch(); let b = await x.text();
        if (!b.includes(alvo)) console.log('  (não achei onde quebrar)');
        b = b.replace(alvo, alvo.endsWith('{') ? alvo + "\nthrow new Error('de propósito');" : `throw new Error('de propósito'); ${alvo}`);
        await r.fulfill({ response: x, body: b });
      });
    }
    await pg.addInitScript(() => {
      const de = WebGL2RenderingContext.prototype.getProgramParameter;
      window.__lenta = false;
      const mortos = new WeakSet(); const link = WebGL2RenderingContext.prototype.linkProgram;
      WebGL2RenderingContext.prototype.linkProgram = function (p) { if (window.__lenta) mortos.add(p); return link.call(this, p); };
      WebGL2RenderingContext.prototype.getProgramParameter = function (p, k) { return k === 0x91b1 && mortos.has(p) ? false : de.call(this, p, k); };
    });
    await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
    await pg.waitForFunction(() => window.__mdd?.fimJa && window.__mdd.state?.(), null, { timeout: 300000 });
    if (o.quente === '1') await pg.waitForFunction(() => window.__mdd.progs().warm === 'done', null, { timeout: 600000 });
    if (o.quente === '2') { let ok = false; for (let k = 0; k < 90 && !ok; k++) { await pg.waitForTimeout(8000); const e = await pg.evaluate(() => { const p = window.__mdd.fimPreparo(); window.__k = (window.__k ?? 0); return { w: window.__mdd.progs().warm, acabou: p?.acabou, onde: p?.onde, faz: p?.faz, ms: p?.ms, mode: window.__mdd.boot?.().mode, quadros: p?.quadros }; }); ok = !!e.acabou; if (k % 6 === 5 || ok) console.log('   espera', k * 8, JSON.stringify(e)); } }
    const base = await pg.evaluate(([id, l]) => { window.__lenta = l; window.__mdd.fimJa(id); return performance.now(); }, [o.id, !!o.lenta]);
    let ult = '', pulou = false, vazio = 0;
    const max = +(o.max ?? 200) * 1000; const t0 = Date.now();
    while (Date.now() - t0 < max) {
      await pg.waitForTimeout(200);
      const e = await pg.evaluate(() => { const e = window.__mdd.fim(); const p = window.__mdd.fimPreparo(); return { ...e, planos: 0, agora: performance.now(), faltam: p?.faltam, prontos: p?.prontos, falhou: p?.falhou, prog: p?.placa?.programas }; });
      if (e.plano !== ult) console.log(((e.agora - base) / 1000).toFixed(1).padStart(6), (ult = e.plano), `faltam ${e.faltam} prontos ${e.prontos} programas ${e.prog}${e.falhou ? ' FALHOU' : ''}`);
      if (o.pula && !pulou && e.i >= 0 && e.i >= Math.floor(+o.pula)) { pulou = true; await pg.waitForTimeout(400); await pg.keyboard.down('Space'); await pg.waitForTimeout(2600); await pg.keyboard.up('Space'); console.log('       (segurou para pular)'); }
      if (o.foto && !vazio && e.i === 0 && e.t > +o.foto) { vazio = 1; await pg.screenshot({ path: `prova_${o.id}_${o.nome ?? 'x'}.png`, timeout: 180000 }); console.log('       foto', e.t); }
      if (e.plano === 'fim') break;
    }
    if (ult === 'fim') {
      await pg.waitForFunction(() => /SENTEN|Cinco|Escrit|jogo/i.test(document.querySelector('[class*=final], [class*=Final], .fim')?.textContent ?? document.body.innerText), null, { timeout: 60000 }).then(() => console.log('       créditos na tela'), () => console.log('       SEM CRÉDITOS'));
      await pg.waitForTimeout(3000); await pg.screenshot({ path: `prova_${o.id}_${o.nome ?? 'x'}_fim.png`, timeout: 180000 });
    }
  } catch (e) { console.log('FALHOU', e.message.slice(0, 300)); }
  await br.close();
}
