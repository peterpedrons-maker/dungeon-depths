import { abre } from '../../conto/abre.mjs';
const ids = (process.argv[2] ?? 'conf').split(',');
const { b, p, er } = await abre('cap7=1&ir=paredelisa', { width: 480, height: 270 });
await p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__toca = []; const f = Sfx.prototype.final; Sfx.prototype.final = function (...a) { window.__sfx = this; window.__toca.push(`${(performance.now() / 1000).toFixed(1)} ${a[0]}.${a[1]}${a[1] === 'rolo' ? '=' + a[2].toFixed(1) : ''}`); return f.apply(this, a); }; });
const L = async (q) => console.log(q, (await p.evaluate(() => window.__toca.splice(0))).join(' | '), '| ar', JSON.stringify(await p.evaluate(() => { const s = window.__sfx, f = s?.f7; return f && { wind: f.ar.wind, tone: f.ar.quarto?.windTone, fila: f.fila.length, soa: f.soa.length, inst: Object.keys(s.inst).length, raw: [...s.rawInst].map(([n, r]) => n + r.size).join(','), pede: [...s.f7Pede].length, pront: [s.filesDone, s.filesTotal], resp: s.buf.has('c7_respira'), fundo: !!s.fundo7, gm: s.gm.st }; })));
const rolo = [];
for (const id of ids) {
  await p.evaluate((id) => window.__mdd.fim(id), id);
  await p.waitForFunction(() => window.__toca?.length > 0, null, { timeout: 200000 }).catch(async (e) => { console.log('NAO COMECOU', er, await p.evaluate(() => [typeof window.__toca, JSON.stringify(window.__mdd.fim?.())?.slice(0, 200)])); throw e; }); await p.waitForTimeout(12000); await L(id + ' começo');
  const e = await p.evaluate(() => window.__mdd.fim()); console.log(JSON.stringify(e).slice(0, 200));
  // o pulo, como o jogador o dá
  await p.evaluate(() => window.__sfx.final(window.__mdd.fim().id, 'pula', 1)); const n = e.planos.length - 1; await p.evaluate((n) => window.__mdd.fim(undefined, n), n); await p.waitForTimeout(6000); await L(id + ' último plano');
  await p.evaluate(([n, d]) => window.__mdd.fim(undefined, n, d - 1), [n, e.planos[n][1]]);
  await p.waitForFunction(() => window.__toca.some((x) => /rolo/.test(x)), null, { timeout: 60000 }); await L(id + ' créditos'); await p.waitForTimeout(4000); await L(id + ' créditos +4 s');
  if (id === ids[0]) for (const [w, h] of []) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(600); rolo.push(await p.evaluate(() => { const el = document.querySelector('.final-rolo'); const ui = parseFloat(getComputedStyle(el).getPropertyValue('--ui')) || 1; return `${innerWidth}x${innerHeight} ui ${ui} alt ${el.offsetHeight} = ${((innerHeight + el.offsetHeight) / 22 / ui).toFixed(1)} s`; })); }
  if (id === ids[0]) console.log('ROLO', rolo.join(' ; '));
  await p.keyboard.down('Space'); await p.waitForFunction(() => window.__toca.some((x) => /glifo|\.fim/.test(x)), null, { timeout: 90000 }); await p.keyboard.up('Space');
  await p.waitForTimeout(9000); await L(id + ' fim');
  if (ids.length > 1) break;
}
console.log('erros', er, 'FIM'); await b.close();
