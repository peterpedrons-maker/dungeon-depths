// O DESEMPENHO SALA POR SALA (DESIGN.md §144, pedido do Pedro): a guarda contra engasgos daqui em diante.
// Um celular médio emulado (Pixel 7 deitado, com toque, CPU freada 4x) passa pelas salas do capítulo 1 como quem joga: chega pela entrada,
// olha em volta devagar (uma volta inteira) e anda um pouco. Para cada sala mede:
//  · o TRABALHO do quadro (o JavaScript do quadro inteiro, `__probe`, o que pesa na CPU do celular): mediana, p95, p99 e o pior;
//  · o intervalo entre quadros (aqui ele mede o SwiftShader, que desenha na CPU: só serve para comparar antes e depois);
//  · tarefas longas e pausas do coletor de lixo (quedas da memória de JS de mais de 1 MB);
//  · chamadas de desenho, triângulos, luzes reais acesas, luzes com sombra, materiais montados e texturas subidas NO MEIO DO JOGO;
//  · a memória da placa nos dois contextos (texturas e alvos de desenho).
// Falha quando uma sala passa do orçamento (padrão: trabalho p95 ≤ 25 ms, pior ≤ 60 ms; nenhum material montado depois de chegar; até 900
// chamadas de desenho). Os orçamentos mudam com --p95, --pior, --calls.
// Precisa do servidor de desenvolvimento: npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5241
// Uso: node tools/verify_desempenho.mjs [--url ...] [--cpu 4] [--salas 1-24] [--pc] [--json saida.json]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const URL0 = opt('--url', process.env.DESEMPENHO_URL ?? 'http://127.0.0.1:5241/');
const RATE = +opt('--cpu', '4');
const PC = args.includes('--pc');
const BUD = { p95: +opt('--p95', '25'), worst: +opt('--pior', '60'), calls: +opt('--calls', '900') };
const [S0, S1] = (opt('--salas', '1-24')).split('-').map(Number);
const JSON_OUT = opt('--json', null);
const EXTRA = opt('--query', '');
let chromium, devices;
try {
  ({ chromium, devices } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium, devices } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--enable-precise-memory-info'] });
const d = devices['Pixel 7'];
const context = await browser.newContext(PC ? { viewport: { width: 1280, height: 720 } } : { ...d, viewport: { width: d.viewport.height, height: d.viewport.width } });
const page = await context.newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
await page.addInitScript(() => {
  localStorage.clear();
  localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true }, burned: {} }));
  // a memória da placa: cada textura e cada alvo de desenho, pelo tamanho que ocupa (com os mipmaps), por contexto
  const M = (window.__vm = { ctx: new Map(), tex: [], rb: [], links: [], uploads: [], heap: [] });
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) {
    const c = gc.call(this, type, ...a);
    if (c && /webgl/.test(type) && !M.ctx.has(c)) {
      const id = M.ctx.size;
      M.ctx.set(c, id);
      M.tex[id] = new Map();
      M.rb[id] = new Map();
      c.__bound = {};
      c.__rb = null;
    }
    return c;
  };
  const P = WebGL2RenderingContext.prototype;
  const wrap = (n, f) => {
    const o = P[n];
    P[n] = function (...a) {
      return f.call(this, o, a);
    };
  };
  wrap('bindTexture', function (o, a) {
    if (this.__bound) this.__bound[a[0]] = a[1];
    return o.apply(this, a);
  });
  wrap('deleteTexture', function (o, a) {
    M.tex[M.ctx.get(this)]?.delete(a[0]);
    return o.apply(this, a);
  });
  const mip = (w, h, levels) => {
    let b = 0;
    for (let l = 0; l < Math.max(1, Math.floor(levels)); l++) {
      b += Math.max(1, w) * Math.max(1, h) * 4;
      w >>= 1;
      h >>= 1;
    }
    return b;
  };
  wrap('texStorage2D', function (o, a) {
    const t = this.__bound?.[a[0]];
    if (t) M.tex[M.ctx.get(this)].set(t, mip(a[3], a[4], a[1]) * (a[0] === this.TEXTURE_CUBE_MAP ? 6 : 1));
    M.uploads.push([performance.now(), M.ctx.get(this)]);
    return o.apply(this, a);
  });
  wrap('texImage2D', function (o, a) {
    const t = this.__bound?.[a[0]];
    if (t && a[1] === 0) {
      const src = a.length === 6 ? a[5] : null;
      const w = src ? src.width : a[3];
      const h = src ? src.height : a[4];
      if (w && h) M.tex[M.ctx.get(this)].set(t, w * h * 4);
    }
    M.uploads.push([performance.now(), M.ctx.get(this)]);
    return o.apply(this, a);
  });
  wrap('bindRenderbuffer', function (o, a) {
    this.__rb = a[1];
    return o.apply(this, a);
  });
  wrap('renderbufferStorage', function (o, a) {
    if (this.__rb) M.rb[M.ctx.get(this)].set(this.__rb, a[2] * a[3] * 4);
    return o.apply(this, a);
  });
  wrap('renderbufferStorageMultisample', function (o, a) {
    if (this.__rb) M.rb[M.ctx.get(this)].set(this.__rb, a[3] * a[4] * 4 * a[1]);
    return o.apply(this, a);
  });
  wrap('linkProgram', function (o, a) {
    M.links.push([performance.now(), M.ctx.get(this)]);
    return o.apply(this, a);
  });
  M.mem = () =>
    [...M.ctx.entries()].map(([c, id]) => {
      let t = 0;
      M.tex[id].forEach((b) => (t += b));
      let r = 0;
      M.rb[id].forEach((b) => (r += b));
      const fb = c.drawingBufferWidth * c.drawingBufferHeight * 8; // (a imagem da tela e a profundidade)
      return { tex: M.tex[id].size, texMB: +(t / 1e6).toFixed(1), rtMB: +((r + fb) / 1e6).toFixed(1) };
    });
  // tarefas longas e a memória de JS a cada quadro (uma queda de mais de 1 MB = o coletor de lixo passou)
  M.lt = [];
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => M.lt.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true });
  } catch {}
  M.frames = [];
  let last = 0;
  const tick = (t) => {
    if (last) M.frames.push([t, t - last, performance.memory ? performance.memory.usedJSHeapSize : 0]);
    last = t;
    if (M.frames.length > 30000) M.frames.splice(0, 10000);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
await page.goto(`${URL0}?titulo=0&intro=0&splash=0&lang=pt${EXTRA}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
// espera a placa ficar pronta (as texturas da fila)
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(2000);
  if (await page.evaluate(() => window.__mdd.gfx().texQueue === 0 && window.__mdd.gfx().game.tex > 50)) break;
}
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
const names = await page.evaluate(() => window.__mdd.rooms().map((r) => r.n));
const pct = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor((a.length - 1) * p))] : 0);
const win = (t0, t1) =>
  page.evaluate(
    ([a, b]) => {
      const M = window.__vm;
      const pr = (window.__probe ?? []).filter((x) => x.t0 === undefined || true);
      const fr = M.frames.filter((f) => f[0] >= a && f[0] <= b);
      let gc = 0;
      let gcMB = 0;
      for (let i = 1; i < fr.length; i++) {
        const dd = fr[i - 1][2] - fr[i][2];
        if (dd > 1e6) {
          gc++;
          gcMB += dd / 1e6;
        }
      }
      return {
        gaps: fr.map((f) => f[1]).sort((x, y) => x - y),
        lt: M.lt.filter((l) => l[0] >= a && l[0] <= b).map((l) => Math.round(l[1])),
        links: M.links.filter((l) => l[0] >= a && l[0] <= b).length,
        uploads: M.uploads.filter((l) => l[0] >= a && l[0] <= b && l[1] === 0).length,
        gc,
        gcMB: +gcMB.toFixed(1),
        n: pr.length,
      };
    },
    [t0, t1],
  );
const rows = [];
let fails = 0;
console.log(`aparelho: ${PC ? 'PC 1280×720' : 'Pixel 7 deitado, toque'}, CPU ${RATE}x; orçamento: trabalho p95 ≤ ${BUD.p95} ms, pior ≤ ${BUD.worst} ms, 0 materiais montados jogando, ≤ ${BUD.calls} chamadas`);
console.log('memória da placa no começo:', JSON.stringify(await page.evaluate(() => window.__vm.mem())));
console.log('\nsala'.padEnd(36) + ' chegar: pior  mat tex │ jogar: p50  p95  p99 pior │ interv. p95 pior │ longas gc(MB) │ chamadas  tri(k) luzes sombra │ placa MB');
for (let i = S0 - 1; i < Math.min(S1, names.length); i++) {
  // chegar
  await page.evaluate(() => (window.__probe.length = 0));
  const a0 = await page.evaluate(() => performance.now());
  await page.evaluate((k) => window.__mdd.goto(k), i);
  await page.waitForTimeout(2500);
  const a1 = await page.evaluate(() => performance.now());
  const arrive = await win(a0, a1);
  const arriveWork = await page.evaluate(() => Math.max(0, ...window.__probe.map((p) => p.total ?? 0)));
  // jogar: uma volta inteira devagar olhando em volta, e uns passos para a frente
  await page.evaluate(() => (window.__probe.length = 0));
  const b0 = await page.evaluate(() => performance.now());
  const work = [];
  let calls = 0;
  let tris = 0;
  let lights = 0;
  let shadows = 0;
  for (let k = 0; k <= 24; k++) {
    await page.evaluate(([r, y]) => window.__mdd.lookIn(r, y, -0.1), [i, (k / 24) * Math.PI * 2]);
    await page.waitForTimeout(180);
    const p = await page.evaluate(() => {
      const { scene } = window.__mdd.three();
      let l = 0;
      let s = 0;
      scene.traverseVisible((o) => {
        if (o.isLight && !o.isAmbientLight && !o.isHemisphereLight && o.intensity > 0) {
          l++;
          if (o.castShadow) s++;
        }
      });
      return { ...window.__mdd.perf(), l, s };
    });
    calls = Math.max(calls, p.calls);
    tris = Math.max(tris, p.tris);
    lights = Math.max(lights, p.l);
    shadows = Math.max(shadows, p.s);
  }
  await page.keyboard.down('w');
  await page.waitForTimeout(1500);
  await page.keyboard.up('w');
  await page.waitForTimeout(300);
  const b1 = await page.evaluate(() => performance.now());
  const play = await win(b0, b1);
  work.push(...(await page.evaluate(() => window.__probe.map((p) => p.total ?? 0))));
  work.sort((x, y) => x - y);
  const mem = await page.evaluate(() => window.__vm.mem());
  const r = {
    sala: i + 1,
    nome: names[i],
    chegarPior: Math.round(arriveWork),
    chegarMat: arrive.links,
    chegarTex: arrive.uploads,
    p50: +pct(work, 0.5).toFixed(1),
    p95: +pct(work, 0.95).toFixed(1),
    p99: +pct(work, 0.99).toFixed(1),
    pior: Math.round(work[work.length - 1] ?? 0),
    gapP95: Math.round(pct(play.gaps, 0.95)),
    gapPior: Math.round(play.gaps[play.gaps.length - 1] ?? 0),
    longas: play.lt.length,
    gc: play.gc,
    gcMB: play.gcMB,
    jogarMat: play.links,
    jogarTex: play.uploads,
    calls,
    tris: Math.round(tris / 1000),
    lights,
    shadows,
    placaMB: mem.map((m) => +(m.texMB + m.rtMB).toFixed(0)),
    quadros: work.length,
  };
  const over = [];
  if (r.p95 > BUD.p95) over.push(`p95 ${r.p95}`);
  if (r.pior > BUD.worst) over.push(`pior ${r.pior}`);
  if (r.jogarMat > 0) over.push(`${r.jogarMat} materiais jogando`);
  if (r.calls > BUD.calls) over.push(`${r.calls} chamadas`);
  r.estouro = over;
  if (over.length) fails++;
  rows.push(r);
  console.log(
    `${String(i + 1).padStart(2)} ${names[i].slice(0, 32).padEnd(32)}  ${String(r.chegarPior).padStart(5)} ${String(r.chegarMat).padStart(4)} ${String(r.chegarTex).padStart(3)} │ ${String(r.p50).padStart(9)} ${String(r.p95).padStart(4)} ${String(r.p99).padStart(4)} ${String(r.pior).padStart(4)} │ ${String(r.gapP95).padStart(11)} ${String(r.gapPior).padStart(4)} │ ${String(r.longas).padStart(6)} ${String(r.gc).padStart(2)}(${r.gcMB}) │ ${String(r.calls).padStart(8)} ${String(r.tris).padStart(6)} ${String(r.lights).padStart(5)} ${String(r.shadows).padStart(6)} │ ${r.placaMB.join('+')}${over.length ? '   ESTOUROU: ' + over.join(', ') : ''}`,
  );
}
console.log('\nmemória da placa no fim:', JSON.stringify(await page.evaluate(() => window.__vm.mem())));
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1));
await browser.close();
console.log(fails ? `\n${fails} sala(s) passaram do orçamento` : '\ntodas as salas dentro do orçamento');
process.exit(fails ? 1 : 0);
