// O CONGELAMENTO DA GEMA (DESIGN.md §144): a cena da gema, o caderno e a folha nova num celular emulado, com a CPU freada.
// Confere o que não pode voltar:
//  · a 1ª gema (a da Cisterna, a cena inteira) termina em segundos de RELÓGIO, por mais lento que o aparelho esteja (antes, a 3 quadros por
//    segundo, ela passava de 30 s com o jogador travado);
//  · o contexto gráfico do caderno não monta material nenhum no meio da cena da gema nem ao abrir o caderno (é tudo montado no carregamento);
//  · com o caderno aberto e na cena da gema, o mundo atrás é redesenhado menos vezes que o caderno;
//  · o GUARDA: com o tempo do jogo parado à força (como se o quadro quebrasse antes de chegar na cena), a cena é encerrada pelo relógio e o
//    jogador volta a mexer.
// Relata o pior quadro, o pior intervalo entre quadros, a memória e as texturas na placa. (O Chromium daqui desenha na CPU, SwiftShader: os
// milissegundos absolutos são muito piores que num celular de verdade; o que vale são as contagens e os limites de relógio.)
// Precisa do servidor de desenvolvimento no ar: npx vite --config vite.nohmr.config.ts --host 127.0.0.1 --port 5241
// Uso: node tools/verify_gema.mjs [--url http://127.0.0.1:5241/] [--cpu 4] [--pc]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const URL0 = opt('--url', process.env.GEMA_URL ?? 'http://127.0.0.1:5241/');
const RATE = +opt('--cpu', '4');
const PC = args.includes('--pc');
let chromium, devices;
try {
  ({ chromium, devices } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium, devices } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--enable-precise-memory-info'] });
const d = devices['Pixel 7'];
const context = await browser.newContext(PC ? { viewport: { width: 1280, height: 720 } } : { ...d, viewport: { width: d.viewport.height, height: d.viewport.width } }); // (celular deitado, com toque)
const page = await context.newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
await page.addInitScript(() => {
  localStorage.clear();
  localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true }, burned: {} }));
  // conta os materiais montados em cada contexto gráfico
  const W = (window.__vg = { ctx: new Map(), links: [] });
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) {
    const c = gc.call(this, type, ...a);
    if (c && /webgl/.test(type) && !W.ctx.has(c)) W.ctx.set(c, W.ctx.size);
    return c;
  };
  const lp = WebGL2RenderingContext.prototype.linkProgram;
  WebGL2RenderingContext.prototype.linkProgram = function (p) {
    W.links.push([performance.now(), W.ctx.get(this)]);
    return lp.call(this, p);
  };
});
await page.goto(`${URL0}?titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
await page.waitForTimeout(10000);
await page.evaluate(() => window.__mdd.goto(4)); // Os Nichos e a Cisterna
await page.waitForTimeout(5000);
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
await page.waitForTimeout(2000);

let fails = 0;
const check = (ok, msg) => {
  console.log(`  ${ok ? 'ok ' : 'FALHOU'} ${msg}`);
  if (!ok) fails++;
};
const bookLinks = (t0) => page.evaluate((t) => window.__vg.links.filter(([at, c]) => at >= t && c === 1).length, t0);
const now = () => page.evaluate(() => performance.now());
const heap = () => page.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1));
const wait = async (cond, maxMs) => {
  const t = Date.now();
  while (Date.now() - t < maxMs) {
    if (await page.evaluate(cond)) return (Date.now() - t) / 1000;
    await page.waitForTimeout(200);
  }
  return null;
};
const free = () => !window.__mdd.gemState().active && window.__mdd.gemState().book <= 0 && !window.__mdd.quiz().why.busy;
const stats = async (label) => {
  const s = await page.evaluate(() => window.__mdd.cineStats(true));
  const g = await page.evaluate(() => window.__mdd.gfx());
  console.log(`  ${label}: pior quadro ${s.worstFrame} ms, pior intervalo ${s.worstGap} ms, ${s.slow} quadros lentos; desenhos: mundo ${s.worldDraws}, caderno ${s.bookDraws}; heap ${await heap()} MB; texturas na placa: jogo ${g.game.tex}, caderno ${g.book.tex}${g.vram ? ` (orçamento do celular: ${g.vram.dropped} tiradas)` : ''}`);
  return s;
};

console.log(`aparelho: ${PC ? 'PC 1280×720' : 'Pixel 7 deitado, toque'}, CPU ${RATE}x mais lenta`);
console.log('\n1ª gema (Cisterna, a cena inteira, partida continuada: o caderno nunca apareceu nesta sessão)');
await page.evaluate(() => window.__mdd.cineStats(true));
let t0 = await now();
await page.evaluate(() => window.__mdd.gem('cisterna', true));
let took = await wait(free, 30000);
check(took !== null && took < 14, `a cena terminou e o jogador voltou a mexer em ${took ?? '>30'} s de relógio (limite 14 s)`);
check((await bookLinks(t0)) === 0, `nenhum material montado no contexto do caderno durante a cena (${await bookLinks(t0)})`);
let s = await stats('gema 1');
check(s.worldDraws < s.bookDraws, 'o mundo foi redesenhado menos vezes que o caderno');
check(s.aborted.length === 0, `sem precisar do guarda (${s.aborted.join(', ') || 'nenhum'})`);

console.log('\n2ª gema (curta)');
await page.waitForTimeout(1500);
took = (await page.evaluate(() => window.__mdd.gem('papel', false)), await wait(free, 30000));
check(took !== null && took < 10, `terminou em ${took ?? '>30'} s (limite 10 s)`);
await stats('gema 2');

console.log('\nabrir o caderno (J) e guardar');
await page.waitForTimeout(1500);
t0 = await now();
await page.evaluate(() => window.__mdd.diary(true));
took = await wait(() => window.__mdd.gemState().book >= 0.99, 15000);
check(took !== null && took < 5, `aberto em ${took ?? '>15'} s`);
await page.waitForTimeout(1500);
await page.evaluate(() => window.__mdd.diary(false));
took = await wait(() => window.__mdd.gemState().book <= 0, 15000);
check(took !== null && took < 5, `guardado em ${took ?? '>15'} s`);
check((await bookLinks(t0)) === 0, 'nenhum material montado no contexto do caderno');
await stats('caderno');

console.log('\nfolha nova (o caderno abre direto nela)');
await page.waitForTimeout(1500);
await page.evaluate(() => {
  window.__mdd.addPage('p8');
  window.__mdd.diary(true);
});
took = await wait(() => window.__mdd.gemState().book >= 0.99, 15000);
check(took !== null && took < 5, `aberto na folha em ${took ?? '>15'} s`);
await page.evaluate(() => window.__mdd.diary(false));
await wait(() => window.__mdd.gemState().book <= 0, 15000);
await stats('folha nova');

console.log('\no GUARDA: o tempo do jogo parado à força no meio da 3ª gema');
await page.waitForTimeout(1500);
await page.evaluate(() => {
  window.__mdd.gem('c6', false);
  globalThis.__timeScale = 0;
});
await page.waitForTimeout(1500);
took = await wait(() => !window.__mdd.gemState().active, 30000);
await page.evaluate(() => (globalThis.__timeScale = 1));
// (quem encerra é a própria cena, pelo relógio, ou o guarda do motor, fora do quadro: os dois valem; o limite das gemas seguintes é 9 s)
check(took !== null && took + 1.5 < 12, `a cena foi encerrada pelo relógio ${took === null ? '>30' : (took + 1.5).toFixed(1)} s depois de começar (limite 9 s + folga)`);
check(await page.evaluate(() => window.__mdd.gemState().gems.includes('c6')), 'a gema ficou guardada no caderno');
took = await wait(free, 15000);
check(took !== null, 'o jogador voltou a mexer');

await browser.close();
console.log(fails ? `\n${fails} FALHA(S)` : '\ntudo certo');
process.exit(fails ? 1 : 0);
