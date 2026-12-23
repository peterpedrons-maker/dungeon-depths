// o tema ao vivo: node vivo.mjs <query> <roteiro,roteiro> [gravar]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [q, quais, rec] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
const erros = []; page.on('framenavigated', (f) => f === page.mainFrame() && console.log('(navegou)')); page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/WebGL|GPU stall/.test(m.text()) && erros.push('console: ' + m.text().slice(0, 160)));
await page.addInitScript((abre) => {
  localStorage.clear(); if (abre) localStorage.setItem = () => {};
  localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, giz: true, caderno: true, fogo: true, dois: true, tres: true, escrivao: true, selo: true, brasas: true, peso: true, gema: true, cap1: true, passagem1: true, corredor1: true } }));
  const c = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...r) {
    if (d === this.context.destination && !(this.context instanceof OfflineAudioContext)) {
      const k = this.context; if (!k.__saida) { k.__saida = k.createMediaStreamDestination(); window.__saida = k.__saida; (window.__cs ??= []).push(k); }
      c.call(this, k.__saida);
    }
    return c.call(this, d, ...r);
  };
  window.__grava = () => { const m = new MediaRecorder(window.__saida.stream, { audioBitsPerSecond: 256000 }); const ps = []; m.ondataavailable = (e) => ps.push(e.data); m.start(); window.__para = () => new Promise((ok) => { m.onstop = async () => { const u = new Uint8Array(await new Blob(ps).arrayBuffer()); let s = ''; for (const x of u) s += String.fromCharCode(x); ok(btoa(s)); }; m.stop(); }); };
}, !!process.env.ABRE);
await page.goto('http://127.0.0.1:5317/?' + (process.env.ABRE ? '' : 'intro=0&') + 'titulo=0&splash=0&lang=pt&' + q, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
for (let k = 0; k < 60; k++) { await page.waitForTimeout(3000); const b = await page.evaluate(() => window.__mdd.boot()); if (!b.live) { await page.mouse.click(160, 90); await page.keyboard.press('Shift'); } else if (b.ready && b.audio >= 1) break; }
const w = (ms) => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a);
console.log('boot', JSON.stringify(await ev(() => [window.__mdd.boot(), window.__mdd.audio().state])));
const nomes = await ev(() => window.__mdd.rooms().map((r) => r.n)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const poe = (i, x, y, z, yaw, pitch = 0) => ev(([i, x, y, z, yaw, pitch]) => { const m = window.__mdd, p = m.localToWorld(i, x, y, z), a = m.localToWorld(i, x - Math.sin(yaw), y, z - Math.cos(yaw)); m.place(p[0], p[2], Math.atan2(-(a[0] - p[0]), -(a[2] - p[2])), pitch, p[1]); }, [i, x, y, z, yaw, pitch]);
// segue por `s` segundos: imprime a cada mudança de estado
const segue = async (nome, s, durante) => {
  const t0 = Date.now(); let ant = '', on = 0, tot = 0, maxV = 0, minR = 1;
  while (Date.now() - t0 < s * 1000) {
    const e = await ev(() => window.__mdd.music().esc); tot++; if (e.on) on++;
    const v = +(typeof e.vol === 'number' ? e.vol : 0); maxV = Math.max(maxV, v); minR = Math.min(minR, e.recuo ?? 1);
    const k = `${e.on}|${e.modo}|${e.trecho}`; if (k !== ant) { console.log(nome, ((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(e)); ant = k; }
    if (durante) await durante((Date.now() - t0) / 1000);
    await w(150);
  }
  console.log(nome, 'FIM', JSON.stringify(await ev(() => window.__mdd.music().esc)), `ligado ${on}/${tot}, vol max ${maxV}, recuo min ${minR}`);
};
const fps = await ev(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 4000) ok(+(n / 4).toFixed(1)); else requestAnimationFrame(f); }; f(); })); console.log('quadros/s', fps);
const R = {
  balanca: async () => { const i = ix('Balança que Fala'); await ev((i) => window.__mdd.goto(i), i); await w(500); await segue('balanca', 22); console.log(JSON.stringify(await ev(() => window.__cestos?.state?.()?.escrivao))); },
  galeria: async () => { const i = ix('Galeria'); console.log(nomes[i]); await ev((i) => window.__mdd.goto(i), i); await w(300); await poe(i, 0, 0, -5, 0); await segue('galeria', 9); await poe(i, 0, 0, -15, 0); await segue('galeria perto', 9); },
nichos: async () => { const i = ix('Nichos'); await ev((i) => window.__mdd.goto(i), i); await poe(i, -5.9, 0, -7, Math.PI / 2); await segue('nichos', 45); },
  biblioteca: async () => { const i = ix('Biblioteca'); await ev((i) => window.__mdd.goto(i), i); await w(300); await poe(i, 4, 0, -17, 0); await segue('escritorio', 8); await poe(i, 4, 0, -17, Math.PI); await segue('de costas', 5); },
  varanda: async () => { const i = ix('Varanda'); await ev((i) => window.__mdd.goto(i), i); await w(300); await poe(i, 0, 0, -3, 0); await segue('varanda', 40); },
sempre: async () => { const i = ix('Sempre Embaixo'); await ev((i) => { window.__mdd.goto(i); globalThis.__sempreVoz = true; }, i); await segue('sempre', 75); console.log(JSON.stringify(await ev(() => window.__sempre?.())).slice(0, 300)); },
semnome: async () => { const i = (await ev(() => window.__mdd.state())).room; await poe(i, 3.2, 0, -5, -Math.PI / 2); await segue('semnome', 60); console.log(JSON.stringify(await ev(() => window.__semnome())).slice(0, 300)); },
  portao: async () => {
    const i = ix('Chama Curta'); await ev((i) => window.__mdd.goto(i), i); await w(2500);
    const mira = async (b, dz, dp) => { const X = b[0] > 0 ? b[0] - 0.5 : b[0] + 0.5; const Z = b[2] + dz; await poe(i, X, 0, Z, Math.atan2(-(b[0] - X), -(b[2] - Z)), Math.atan2(b[1] + dp - 1.6, Math.hypot(b[0] - X, dz))); await w(300); await ev(() => window.__mdd.act()); await w(1800); };
    const st = () => ev(() => ({ ...window.__chama(), n: window.__mdd.audio().logN, log: window.__mdd.audio().log }));
    await ev(() => { window.__mdd.tool('die'); window.__mdd.face(3); }); await w(900);
    const s0 = await st(); console.log('gb', JSON.stringify(s0.gb), 'gate', s0.gate); let vez = 0;
    for (const dp of [0.15, 0.3, 0.05, 0.45]) { await mira(s0.gb[0], 2.2, dp); const s = await st(); console.log('arremesso', dp, 'gate', s.gate, 'ferro', s.log.filter((x) => x === 'latch_open').length); if (s.gate > 0) { vez = 1; break; } for (let k = 0; k < 40 && (await ev(() => window.__mdd.state().dieState)) !== 'hand'; k++) { if (k % 8 === 0) await ev(() => window.__mdd.put()); await w(200); } }
    if (vez) { let ult = -1; const t0 = Date.now(); while (Date.now() - t0 < 40000) { const s = await st(); const g = Math.round(s.gate * 10); if (g !== ult) { console.log(((Date.now() - t0) / 1000).toFixed(1), 'gate', s.gate, 'latch_open no log', s.log.filter((x) => x === 'latch_open').length); ult = g; } if (s.gate < 0.03 && Date.now() - t0 > 6000) break; await w(250); } console.log('log', JSON.stringify((await st()).log.slice(-16))); }
  },
  museu: async () => {
    await w(2000); const m0 = await ev(() => window.__museu()); console.log(JSON.stringify(m0).slice(0, 500));
    const ids = m0.em.map((_, k) => 'm' + k);
    const i = (await ev(() => window.__mdd.state())).room; await poe(i, m0.pos[0][0] - m0.pos[0][3] * 0, 0, m0.pos[0][2] + 1.4, 0); await w(500);
    let n0 = 0; fora: for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) { n0 = await ev(() => window.__mdd.audio().logN); const r = await ev(([a, b]) => { const x = window.__mdd.trocaToque(a); if (x !== 'marca') return [x]; const y = window.__mdd.trocaToque(b); if (y !== 'troca') window.__mdd.trocaRecolher(); return [x, y]; }, [ids[a], ids[b]]); if (r[1] === 'troca') { console.log('trocou', a, b); break fora; } } await w(4500);
    console.log('log', JSON.stringify(await ev((n) => { const a = window.__mdd.audio(); return [a.logN - n, a.log.slice(-Math.min(40, a.logN - n))]; }, n0)), JSON.stringify((await ev(() => window.__museu())).em));
  },
abertura: async () => { await w(2500); const it = (await ev(() => window.__mdd.interactables())); const p = it[0]?.p ?? [0, 1, -8.8]; const i = 0; await poe(i, p[0], 0, p[2] + 1.3, 0); await w(500);
    for (let k = 0; k < 3; k++) { await ev(() => window.__mdd.interact()); await w(1200); }
    let c = 0; await segue('abertura', 75, async (t) => { if (t > c * 3) { c++; const d = await ev(() => { const m = window.__mdd; return JSON.stringify([m.state().dieState, m.inv()]); }); if (c % 5 === 0) console.log('  ', t.toFixed(0), d); await page.keyboard.press('Enter'); } }); },
  nada: async () => { for (const s of ['Levadiças', 'Encharcada', 'Todos Contra']) { const i = ix(s); if (i < 0) { console.log('sem', s); continue; } await ev((i) => window.__mdd.goto(i), i); await segue(s, 5); } },
};
if (rec) await ev(() => window.__grava());
for (const k of quais.split(',')) await R[k]().catch((e) => console.log('FALHOU', k, e.message.slice(0, 200)));
if (rec) writeFileSync(rec, Buffer.from(await ev(() => window.__para()), 'base64'));
console.log('ERROS', erros.length, erros.slice(0, 4)); await b.close();
