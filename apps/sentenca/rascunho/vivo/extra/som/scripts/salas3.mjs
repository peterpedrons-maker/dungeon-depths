// node salas3.mjs : as tres salas ao vivo: volume de cada laco por posicao, e os raros (o relogio da pagina e adiantado)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const quais = (process.argv[2] ?? 's15,s16,s17').split(',');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); b.close(); process.exit(1); }, 540000).unref();
const page = await (await b.newContext({ viewport: { width: 480, height: 270 }, hasTouch: true, isMobile: true })).newPage(); const er = [];
page.on('pageerror', (e) => er.push(e.message)); page.on('framenavigated', (f) => f === page.mainFrame() && console.log('(navegou)'));
page.on('console', (m) => m.type() === 'error' && !/WebGL|GPU stall/.test(m.text()) && er.push('console: ' + m.text().slice(0, 200)));
await page.addInitScript(() => { const o = performance.now.bind(performance); window.__pula = 0; performance.now = () => o() + window.__pula; });
await page.goto('http://127.0.0.1:5317/?cap4=1&ir=embaixodorio&splash=0&titulo=0&intro=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
const ev = (f, a) => page.evaluate(f, a), w = (ms) => page.waitForTimeout(ms);
for (let k = 0; k < 70; k++) { await w(2500); const x = await ev(() => window.__mdd.boot()); if (!x.live) { await page.touchscreen.tap(240, 60); } else if (x.ready && x.audio >= 1) break; }
console.log('boot', JSON.stringify(await ev(() => window.__mdd.boot())), await ev(() => window.__mdd.audio().state));
const nomes = await ev(() => window.__mdd.rooms().map((r) => r.n)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const P = {
  s15: ['Embaixo do Rio', [['ao lado do barril', -1.5, -8.9], ['no meio, diante dele', 1.4, -8.9], ['no meio, ao sul', 1.4, -2.5], ['no patamar', 0.8, -14.6], ['no rego, ao sul', -2.9, -2.4], ['junto do pote', -1.4, -4.9]]],
  s16: ['Céu Pequeno', [['a corrente do meio', -1.5, -8.5], ['diante das rodas', 1.8, -13], ['embaixo do pano', -1.8, -19.3], ['o norte', 0.3, -25]]],
  s17: ['Quatro Linhas', [['ao lado da fonte', -6.4, -19.4], ['a entrada', -3.7, -20.6], ['no meio do salao', 0, -17.5], ['diante da porta', 0, -14.3], ['no altar', 0, -6.4]]],
};
for (const s of quais) {
  const [nome, ps] = P[s]; const i = ix(nome); console.log('\n==', nome, i);
  await ev((i) => window.__mdd.goto(i), i); await w(2500);
  for (const [q, x, z] of ps) {
    await ev(([i, x, z]) => window.__mdd.placeIn(i, x, z, 0, 0), [i, x, z]); await w(4500);
    const n0 = await ev(() => window.__mdd.audio().logN);
    const a = await ev(() => { const a = window.__mdd.audio().amb; return { menu: a.paused, c4: a.c4, calm: a.calm, drip: a.drip, y: window.__mdd.state().y }; });
    // os raros: adianta o relogio duas vezes (a 1a acorda todos os que estao ao alcance)
    const nat = await ev(() => window.__mdd.audio().log.slice(-8));
    await ev(() => (window.__pula += 210000)); await w(2500);
    const l = await ev((n) => { const a = window.__mdd.audio(); return a.log.slice(-Math.min(50, a.logN - n)); }, n0);
    console.log(q, JSON.stringify(a), '\n    antes', nat.join(' '), '\n    raros+', l.join(' '));
  }
}
console.log('ERROS', er.length, er.slice(0, 5)); await b.close(); process.exit(0);
