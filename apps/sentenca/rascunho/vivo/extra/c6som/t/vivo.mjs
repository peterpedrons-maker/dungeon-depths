// AS SALAS DO CAPÍTULO 6 NO JOGO (?cap6=1): o portão do abismo, a solução de cada sala com o teclado e o arremesso de verdade (engine/nao.ts), a porta que
// abre, e erros que a Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c6_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>] [--sala portao|papelempe|porumtriz|salvo]. A prova da resposta única é dos
// verificadores de cada sala (tools/verify_c6_*.mjs).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
const SO = opt('--sala');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0; let T1 = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const erros = [];
async function abre(busca, nome) {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  // (as perguntas do dado já respondidas: numa sala parada, uma delas abriria no meio do teste e seguraria as teclas)
  await page.addInitScript(() => {
    const st = AudioBufferSourceNode.prototype.start; window.__toca = [];
    const cn = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (this instanceof AudioBufferSourceNode) this.__d = d; return cn.call(this, d, ...r); };
    const D = [[0.0, {}], [3.08, { 0: 'crava', 0.45: 'some', 1.05: 'volta', 1.8: 'espera', 2.4: 'conf', 2.75: 'nua' }], [5.14, { 0: 'calha', 0.95: 'corre', 1.95: 'pousa', 2.45: 'cai', 3.1: 'cunha', 3.9: 'grande' }], [3.5, { 0: 'portao' }]];
    AudioBufferSourceNode.prototype.start = function (t, off = 0, dur) {
      for (const [d, m] of D) if (this.buffer && Math.abs(this.buffer.duration - d) < 0.05 && m[off]) window.__toca.push(`${(performance.now() / 1000).toFixed(1)} ${m[off]}@${this.playbackRate.value.toFixed(2)}`);
      if (this.__d?.gain) (window.__g ??= []).push(+this.__d.gain.value.toFixed(3));
      return st.call(this, t, off, dur);
    };
    const g = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); };
  });
  const pronta = async () => {
    await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
    await page.evaluate(() => new Promise((pronto) => {
      const t0 = performance.now();
      let ant = t0, bons = 0;
      const f = () => {
        const t = performance.now();
        bons = t - ant < 350 ? bons + 1 : 0;
        ant = t;
        if (bons >= 12 || t - t0 > 45000) pronto();
        else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
  };
  await page.goto(`${URL0}?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await pronta();
  await page.keyboard.press('Shift');
  T1 = Date.now();
  setTimeout(async () => { console.log('TEMPO'); console.log((await page.evaluate(() => window.__toca)).join(' | ')); process.exit(1); }, 57000).unref();
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c, feet = 0) => page.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - feet, Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png` });
  const face = async (f) => {
    await page.keyboard.press(String(f));
    await page.waitForTimeout(450);
  };
  // de (x, z), olhando para (a, b, c): arremessa o NÃO; devolve se ele se cravou em `id`
  const risca = async (id, x, z, a, b, c, feet) => {
    await naMao();
    await face(6);
    await vai(x, z, a, b, c, feet);
    await page.waitForTimeout(350);
    await page.evaluate(() => window.__mdd.act());
    return ate((id) => window.__mdd.nao().dado?.id === id, id, 12000);
  };
  const recolhe = async (f) => {
    await face(f);
    await page.evaluate(() => window.__mdd.act());
    return naMao();
  };
  // anda com a tecla W de (x, z) para (a, c), até passar de `m` metros
  const anda = async (x, z, a, c, m, ms = 15000) => {
    await vai(x, z, a, 1.6, c);
    const p0 = await page.evaluate(() => { const s = window.__mdd.state(); return [s.x, s.z]; });
    await page.keyboard.down('w');
    const foi = await ate(([p, m]) => { const s = window.__mdd.state(); return Math.hypot(s.x - p[0], s.z - p[1]) > m; }, [p0, m], ms);
    await page.keyboard.up('w');
    return foi;
  };
  const tenta = async (x, z) => {
    await vai(x, z + 1.1, x, 1.3, z);
    await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
    await page.keyboard.press('e');
  };
  return { page, i, ate, vai, naMao, foto, face, risca, recolhe, anda, tenta, pronta };
}


const fim = async (page) => { await page.waitForTimeout(700); console.log('segundos', ((Date.now() - T1) / 1000).toFixed(0)); console.log((await page.evaluate(() => window.__toca)).join(' | ')); const a = await page.evaluate(() => window.__mdd.audio()); console.log(JSON.stringify(a).slice(0, 900)); console.log('ERROS', erros.length, erros.slice(0, 3)); await browser.close(); process.exit(0); };
if (SO === 's1') {
  const { page, ate, vai, risca, recolhe, naMao, face } = await abre('cap6=1&ir=papelempe', 'Papel em Pé');
  ok(await risca('A', 6.1, -15, 3, 3.5, -15, 2), 'crava na lamina A');
  await vai(3, -12, 0, 1.6, -12); await page.waitForTimeout(400); await recolhe(6); await page.waitForTimeout(500);
  console.log('com alguem dentro:', JSON.stringify(await page.evaluate(() => window.__mdd.nao().estados)));
  await vai(-5, -4.5, -7, 3.5, -5); await page.waitForTimeout(1500);
  await face(6); await page.evaluate(() => window.__mdd.act()); await page.waitForTimeout(1600); console.log('lisa: dado', JSON.stringify(await page.evaluate(() => window.__mdd.nao().dado))); await recolhe(6);
  ok(await risca('peso', -4.7, -6.4, -4.7, 5.45, -1.65), 'crava na pedra'); await page.waitForTimeout(400); await recolhe(1);
  await fim(page);
}
if (SO === 's2') {
  const { page, ate, vai, risca, recolhe, naMao, face } = await abre('cap6=1&ir=porumtriz', 'Por um Triz');
  const e = (s) => ate((s) => { const t = window.__c6triz(); return t.quietas && `${t.s},${t.b}` === s; }, s, 20000);
  await naMao(); await face(2); await vai(6.7, -5.9, 6.7, 0.05, -7.6); await page.waitForTimeout(300); await page.keyboard.press('g');
  ok(await ate(() => window.__c6triz().placas[0] === true, null, 9000), 'peso na UM'); await page.waitForTimeout(700);
  await vai(6.7, -5.9, 6.7, 1.6, 0); await recolhe(1);
  ok(await risca('Q1', -1.4, -4.4, 1.05, 6.75, -8.97), 'Q1'); ok(await e('topo,Q2'), 'topo'); await recolhe(6);
  ok(await risca('L', -2, -6, -2, 1.6, -10.25), 'L'); ok(await e('vao,Q2'), 'vao'); await recolhe(6);
  ok(await risca('Q2', -1.4, -3.6, 1.05, 8.65, -8.97), 'Q2'); ok(await e('vao,Q1'), 'grande em Q1'); 
  await fim(page);
}
if (SO === 's3') {
  const { page, ate, vai, risca, recolhe, naMao, face } = await abre('cap6=1&ir=porumtriz', 'Por um Triz');
  const e = (s) => ate((s) => { const t = window.__c6triz(); return t.quietas && `${t.s},${t.b}` === s; }, s, 20000);
  ok(await risca('Q1', -1.4, -4.4, 1.05, 6.75, -8.97), 'Q1'); ok(await e('p2,Q2'), 'pequena na DOIS'); await recolhe(1);
  ok(await risca('Q2', -1.4, -3.6, 1.05, 8.65, -8.97), 'Q2'); ok(await e('p2,p2'), 'grande na DOIS'); await recolhe(6);
  await naMao(); await face(6); await vai(-2, -14.5, -2, 4.15, -18); await page.waitForTimeout(300); await page.evaluate(() => window.__mdd.act()); await page.waitForTimeout(1500);
  console.log(JSON.stringify(await page.evaluate(() => window.__mdd.nao())));
  await fim(page);
}

if (SO === 's4' || SO === 's5') {
  const { page, vai } = SO === 's4' ? await abre('cap6=1&ir=porumtriz', 'Por um Triz') : await abre('cap6=1&ir=papelempe', 'Papel em Pé');
  await vai(SO === 's4' ? -3 : 1, SO === 's4' ? -5.5 : -12.6, 0, 1.4, 0);
  await page.waitForTimeout(18000);
  const a = await page.evaluate(() => window.__mdd.audio()); console.log(a.log.join(' ')); await fim(page);
}
if (SO === 's6') {
  const { page, vai } = await abre('cap6=1&ir=abismo', 'O Abismo');
  await vai(-9.6, -6, -20, 1.6, -6, -0.5); await page.waitForTimeout(500);
  await page.keyboard.down('w'); await page.waitForTimeout(1500); await page.keyboard.up('w'); await page.waitForTimeout(4500);
  console.log(JSON.stringify(await page.evaluate(() => window.__mdd.state())).slice(0, 200)); await fim(page);
}

if (SO === 's7') {
  const { page, i, ate, vai, face, naMao } = await abre('cap6=1&ir=papelempe', 'Papel em Pé');
  const am = async (n) => { const a = await page.evaluate(() => { const a = window.__mdd.audio(); return [a.amb.chapter, a.amb.semMusica, a.music.st, window.__mdd.state().room]; }); console.log(n, JSON.stringify(a)); };
  await am('sala 1');
  await vai(6.1, -15, 3, 3.5, -15, 2); await naMao(); await face(6); await page.evaluate(() => { window.__g = []; window.__mdd.act(); });
  await ate(() => window.__mdd.nao().dado?.id === 'A', null, 9000); await page.waitForTimeout(400);
  await page.evaluate(() => { window.__g = []; window.__mdd.act(); }); await page.waitForTimeout(300); console.log('ganhos ao recolher da lamina', JSON.stringify(await page.evaluate(() => window.__g)));
  await naMao(); await face(5); await page.evaluate(() => window.__mdd.act()); await page.waitForTimeout(700); await page.evaluate(() => { window.__g = []; window.__mdd.act(); }); await page.waitForTimeout(300); console.log('ganhos ao recolher outra face', JSON.stringify(await page.evaluate(() => window.__g)));
  await ate(() => window.__mdd.flags?.().cap6abre === true, null, 12000); await page.waitForTimeout(6000);
  console.log('nota', (await page.evaluate(() => window.__mdd.audio().log)).filter((n) => /bass|cello/.test(n)).join(' '), JSON.stringify(await page.evaluate(() => window.__g)));
  for (const x of [8.4, 10, 12]) { await vai(x, -15, x + 5, 3, -15, 2); await page.waitForTimeout(500); await am('x ' + x); }
  await fim(page);
}
