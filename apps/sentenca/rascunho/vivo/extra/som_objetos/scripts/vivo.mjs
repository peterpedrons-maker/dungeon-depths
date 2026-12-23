// as oito salas ao vivo: cada raro toca na sala certa, de que lugar, com que volume; o ambiente ali (para a medida e a faixa)
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); b.close(); process.exit(1); }, 900000).unref();
const page = await (await b.newContext({ viewport: { width: 480, height: 270 }, hasTouch: true, isMobile: true })).newPage(); const er = [];
page.on('pageerror', (e) => er.push(e.message)); page.on('framenavigated', (f) => f === page.mainFrame() && console.log('(navegou)'));
page.on('console', (m) => m.type() === 'error' && !/WebGL|GPU stall/.test(m.text()) && er.push('console: ' + m.text().slice(0, 200)));
await page.addInitScript(() => { const o = performance.now.bind(performance); window.__pula = 0; performance.now = () => o() + window.__pula;
  const W = window.WebSocket; window.WebSocket = function (u, p) { if (String(p).includes('vite')) return { addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 0 }; return new W(u, p); }; });
await page.goto(`http://127.0.0.1:5317/?cap4=1&ir=${process.argv[3] ?? 'contrapeso'}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
const ev = (f, a) => page.evaluate(f, a), w = (ms) => page.waitForTimeout(ms);
await ev(async () => {
  const u = performance.getEntriesByType('resource').map((r) => r.name).find((n) => /\/scene\/audio\.ts/.test(n)); const { Sfx } = await import(u); window.__r = []; window.__amb = {};
  const p = Sfx.prototype.play, a = Sfx.prototype.ambient, f = Sfx.prototype.fire;
  Sfx.prototype.play = function (n, v, k, pan) { const n0 = this.logN; p.call(this, n, v, k, pan); if (n !== 'lugar4') (window.__o ??= []).push(n + (k ? ':' + k : '') + '@' + this.ac?.currentTime?.toFixed(1)); else window.__r.push({ k, v: +v.toFixed(3), pan: +(pan ?? 0).toFixed(2), tocou: this.logN > n0, t: +this.ac?.currentTime?.toFixed(1), com: this.log.slice(-(this.logN - n0) || 999) }); };
  Sfx.prototype.ambient = function (s) { window.__amb = s; return a.call(this, s); }; Sfx.prototype.fire = function (l, q) { window.__fogo = [l, q]; return f.call(this, l, q); };
});
for (let k = 0; k < 70; k++) { await w(2500); const x = await ev(() => window.__mdd.boot()); if (!x.live) await page.touchscreen.tap(240, 60); else if (x.ready && x.audio >= 1) break; }
console.log('boot', JSON.stringify(await ev(() => window.__mdd.boot())), await ev(() => window.__mdd.audio().state));
const NOVAS = ['varal', 'cortina', 'graxa', 'lonaObra', 'andaime', 'lonaAbrigo', 'carroca', 'capas', 'gotaPote', 'cinza', 'avental', 'poteGrande'];
console.log('quem tem os sons novos:', JSON.stringify(await ev((N) => window.__mdd.three().rooms.map((r, i) => [i, r?.name, (r?.ambience?.raros ?? []).map((q) => q.som).filter((s) => N.includes(s))]).filter((x) => x[2].length), NOVAS)));
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name ?? null));
const P = {
  28: ['varal', [['diante do varal', 0.5, 0, -6.8, 'varal'], ['na borda do poço', 6, 0, -4, 'varal']]],
  29: ['cortina', [['diante da cortina', 14.6, -7.6, -15.6, 'cortina'], ['junto da tina', 0.4, -7.6, -5.4, 'graxa'], ['no meio do salão', 8, -7.6, -10, null]]],
  37: ['lonaObra', [['embaixo do andaime', -2.2, 0, -14.6, 'lonaObra'], ['no meio da sala', 0, 0, -9, null]]],
  45: ['lonaAbrigo', [['diante do abrigo', -10.4, 0, -8.4, 'lonaAbrigo'], ['junto da carroça', -7.4, 0, -1.9, 'carroca'], ['perto da ponte', 0, 0, -5, null]]],
  46: ['capas', [['diante da régua', -5.6, 0, 0, 'capas'], ['junto do pote', 0.2, 0, -6.4, 'gotaPote'], ['no meio', -3, 0, -9, null]]],
  56: ['cinza', [['(espera as falas da entrada)', 0, 0, -7, null], ['de novo', 0, 0, -5, null], ['diante do monte', 3, 0, -10, 'cinza'], ['diante da armação', -6.2, 0, -6, 'avental'], ['no meio', 0, 0, -7, null]]],
  61: ['capas', [['diante da régua', 4.3, 0, 0.3, 'capas'], ['do lado de dentro', 0, 0, -8, null]]],
  70: ['poteGrande', [['junto do pote', 10.6, 0, -3.9, 'poteGrande'], ['diante do arco', 2, 0, -9, null]]],
};
const out = {}; const quais = (process.argv[2] ?? Object.keys(P).join()).split(',');
for (const s of quais) {
  const [chave, ps] = P[s]; const i = await ev((c) => window.__mdd.three().rooms.findIndex((r, i) => (r?.ambience?.raros ?? []).some((q) => q.som === c[0]) && (c[1] !== 61 || /Contra Mim/.test(r.name)) && (c[1] !== 46 || /Visita/.test(r.name))), [chave, +s]);
  console.log(`\n== ${s} ${nomes[i]} (${i})`); if (i < 0) continue; await ev((i) => window.__mdd.goto(i), i); await w(3500);
  for (const [q, x, y, z, foco] of ps) {
    await ev(([i, x, y, z]) => window.__mdd.placeIn(i, x, z, 0, 0, y), [i, x, y, z]); await w(q === 'de novo' ? 20000 : 8500);
    const st = await ev((i) => { const s = window.__mdd.state(); window.__r = []; return { sala: s.room, p: window.__mdd.worldToLocal(i, ...window.__mdd.three().camera.position.toArray()).map((v) => +v.toFixed(2)), amb: window.__amb, fogo: window.__fogo, m: window.__mdd.boot().mode }; }, i);
    const passos = []; for (let k = 0; k < 2; k++) { await ev(() => (window.__pula += 210000)); await w(1500); passos.push(await ev(() => window.__r.splice(0))); await w(1000); }
    out[`${s} ${q}`] = { ...st, foco, passos }; console.log('   outros:', (await ev(() => (window.__o ?? []).splice(0))).join(' '), 't', passos.flat().map((r) => r.t).join()); console.log(q, 'olho', JSON.stringify(st.p), st.m, 'calmo', st.amb.calm, 'fogo', st.fogo?.map((v) => +v.toFixed(2)).join('/'), 'vento', st.amb.wind.toFixed(2), 'gota', st.amb.drip.toFixed(2));
    console.log('   ', passos.map((p) => p.map((r) => `${r.k} v=${r.v} lado=${r.pan}${r.tocou ? '' : ' (CALADO)'} [${r.com.join(' ')}]`).join('; ') || '-').join('\n    '));
  }
}
{ // o silêncio de 6 s depois de um gesto (trocar de face), e a volta
  const i = await ev(() => window.__mdd.state().room); const [x, y, z] = P[quais.at(-1)][1].find((q) => q[4]).slice(1, 4);
  await ev(([i, x, y, z]) => window.__mdd.placeIn(i, x, z, 0, 0, y), [i, x, y, z]); await w(9000);
  await ev(() => { window.__r = []; window.__mdd.sfxPlay('swap'); window.__pula += 210000; }); await w(1500); console.log('logo depois de um gesto:', JSON.stringify(await ev(() => window.__r.splice(0).map((r) => [r.k, r.tocou]))));
  await w(7000); await ev(() => (window.__pula += 210000)); await w(1500); console.log('9 s depois:', JSON.stringify(await ev(() => window.__r.map((r) => [r.k, r.tocou]))));
}
if (!process.argv[2]) { // e não tocam nas outras: a 47 e três vizinhas
  for (const n of ['Sem Resposta', 'Vestíbulo', 'Prensa', 'Céu Pequeno']) { const i = nomes.findIndex((x) => x?.includes(n)); if (i < 0) { console.log(n, 'fora'); continue; } await ev((i) => window.__mdd.goto(i), i); await w(9000); await ev(() => { window.__r = []; window.__pula += 210000; }); await w(1500); console.log('outra:', nomes[i], JSON.stringify(await ev(() => window.__r.map((r) => r.k)))); }
}
writeFileSync(`vivo_${process.argv[2] ?? 'tudo'}.json`, JSON.stringify(out)); console.log('ERROS', er.length, er.slice(0, 5)); await b.close(); process.exit(0);
