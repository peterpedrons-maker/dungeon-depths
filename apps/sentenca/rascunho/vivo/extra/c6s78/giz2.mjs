// O GIZ NAS CASAS DE «LÁ NO FUNDO» (cap. 6, s8; na tela «Roupa no Varal»), com o mouse, o toque e o controle: entrada de verdade (o ponteiro, o dedo, o analógico com o gatilho),
// de onde se fica para escrever, com a mão a tremer. Cada casa tem de ler o símbolo que se quis. PEDE SERVIDOR.
// Uso: node tools/verify_c6_giz.mjs [--url http://127.0.0.1:5321/] [--so mouse|toque|controle] [--fotos <pasta>]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
let chromium;
try {
  ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const raw = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', 'utf8'));
const g = (id) => (Array.isArray(raw) ? raw : raw.words).find((w) => w.id === id).g;
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const [S, F] = [0.13, 0.22];
const cel = (i) => [((i % 3) - 1) * S, (1 - Math.floor(i / 3)) * S];
// os traços de um símbolo, como a mão os faz: a moldura, as linhas, os pontos (um toque curto)
const MOLD = { U: [[-F, F], [-F, -F], [F, -F], [F, F]], N: [[-F, -F], [-F, F], [F, F], [F, -F]] };
const tracos = (q) => [...(q.F ? [MOLD[q.F]] : []), ...(q.l ?? []).map(([a, b]) => [cel(a), cel(b)]), ...q.p.map((i) => [cel(i), [cel(i)[0] + 0.012, cel(i)[1]]])];
let s = 7;
const treme = (mm) => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * mm * 0.001;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });

async function escreve(tipo) {
  const toque = tipo === 'toque';
  const cx = await browser.newContext(toque ? { viewport: { width: 740, height: 340 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 320, height: 180 } });
  const page = await cx.newPage();
  await page.addInitScript(() => {
    const ler = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : ler.call(this, k); };
    window.__pad = { on: false, b: new Array(16).fill(0), a: [0, 0, 0, 0] };
    navigator.getGamepads = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.a, buttons: window.__pad.b.map((v) => ({ pressed: v > 0, touched: v > 0, value: v })) }] : []);
  });
  await page.goto(`${URL0}?cap6=1&ir=lanofundo&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6fundo, null, { timeout: 240000 });
  const ate = (f, arg, ms = 20000) => page.waitForFunction(f, arg, { timeout: ms, polling: 60 }).then(() => true, () => false);
  const quadros = (n) => page.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
  const i = await page.evaluate(() => window.__mdd.state().room);
  const casas = await page.evaluate(() => window.__c6fundo().casas);
  const vai = (k) => page.evaluate(([i, c]) => {
    const [x, z] = [c.c[0], c.c[2] - 1.5];
    window.__mdd.placeIn(i, x, z, Math.PI, Math.atan2(c.c[1] - 1.6, 1.5), 0);
  }, [i, casas[k]]);
  // onde o ponto [u, v] da casa `k` está na tela (−1 a 1), e quantos radianos vale daqui até o meio dela
  const onde = (k, [u, v]) => page.evaluate(([i, c, u, v]) => {
    const n = window.__mdd.ndc(...window.__mdd.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u));
    const cam = window.__mdd.three().camera;
    const t = Math.tan((cam.fov * Math.PI) / 360);
    return { n, a: [Math.atan(n[0] * t * cam.aspect), Math.atan(n[1] * t)] };
  }, [i, casas[k], u, v]);
  const cdp = await cx.newCDPSession(page);
  const { width: W, height: H } = page.viewportSize();
  const px = (n) => [((n[0] + 1) / 2) * W, ((1 - n[1]) / 2) * H];
  let rato = [W / 2, H / 2];
  // leva a mira (ou o dedo) até o ponto; `risca` = com o giz na pedra
  const preso = () => page.evaluate(() => !!document.pointerLockElement);
  const leva = async (k, p) => {
    if (toque) {
      const [x, y] = px((await onde(k, p)).n);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] });
      return quadros(1);
    }
    for (let t = 0; t < (tipo === 'mouse' ? 3 : 60); t++) {
      const { n, a } = await onde(k, p);
      if (tipo === 'mouse' && !(await preso())) {
        rato = px(n);
        await page.mouse.move(...rato);
        return quadros(1);
      }
      if (Math.hypot(...a) < 0.006) break;
      if (tipo === 'mouse') {
        // (com o mouse preso, o que conta é quanto ele andou: o acontecimento vai direto, senão a janela de teste o cortava na beira)
        await page.evaluate(([x, y]) => window.__mdd.three().renderer.domElement.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', pointerId: 1, movementX: x, movementY: y })), [a[0] / 0.0022, -a[1] / 0.0022]);
      } else await page.evaluate((v) => void (window.__pad.a = [0, 0, ...v]), a.map((v, q) => (q ? -1 : 1) * Math.sign(v) * Math.min(0.75, Math.max(0.22, Math.sqrt(Math.abs(v)) * 1.5)) * (Math.abs(v) > 0.004 ? 1 : 0)));
      await quadros(2); // (o quadro do jogo tem de passar entre uma medida e outra)
    }
    if (tipo === 'controle') await page.evaluate(() => void (window.__pad.a = [0, 0, 0, 0]));
    await quadros(2);
  };
  const giz = async (on, k, p) => {
    if (toque) {
      const [x, y] = px((await onde(k, p)).n);
      await cdp.send('Input.dispatchTouchEvent', on ? { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] } : { type: 'touchEnd', touchPoints: [] });
    } else if (tipo === 'mouse') {
      // (com o mouse preso, o botão também vai direto: o ponteiro virtual do navegador de teste salta para onde estava antes, e virava o olhar)
      if (await preso()) await page.evaluate((t) => window.__mdd.three().renderer.domElement.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'mouse', pointerId: 1, button: 0 })), on ? 'pointerdown' : 'pointerup');
      else await (on ? page.mouse.down() : page.mouse.up());
    }
    else await page.evaluate((v) => void (window.__pad.b[7] = v), on ? 1 : 0);
    await quadros(2);
  };
  // o giz na mão, pelo botão de cada um
  if (tipo === 'controle') {
    await page.evaluate(() => { window.__pad.on = true; window.dispatchEvent(new Event('gamepadconnected')); });
    await quadros(5);
  }
  await page.evaluate(([i]) => window.__mdd.placeIn(i, -5.4, -4.4, Math.atan2(1.9, -1.9), 0, 0), [i]);
  const T0 = Date.now(); const obs = []; const iv = setInterval(async () => { try { obs.push(((Date.now() - T0) / 1000).toFixed(0) + 's ' + (await page.evaluate(() => { const q = window.__c6fundo(); const b = window.__mdd.boot(); return [q.parou, q.dela.toFixed(2), b.drawn, b.models, b.ready, window.__mdd.quiz().why.busy].join(' '); }))); } catch {} }, 8000);
  ok(await ate(() => window.__c6fundo().parou, null, 240000), `${tipo}: a 3 m dela, ela para de escrever em ${((Date.now() - T0) / 1000).toFixed(0)} s`); clearInterval(iv); console.log(obs.join(' | '));
  await vai(0);
  if (tipo === 'mouse') {
    await page.mouse.click(W / 2, H / 2); // (o primeiro clique só prende o mouse, como no jogo)
    ok(await ate(() => !!document.pointerLockElement, null, 8000), 'mouse: o primeiro clique prende o mouse');
    await vai(0);
    await page.keyboard.press('Tab');
  } else if (tipo === 'controle') {
    await page.evaluate(() => void (window.__pad.b[2] = 1));
    await quadros(3);
    await page.evaluate(() => void (window.__pad.b[2] = 0));
  } else {
    const b = await page.locator('.soap-swap').first().boundingBox({ timeout: 15000 }).catch(() => null);
    if (b) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  }
  ok(await ate(() => window.__mdd.state().tool === 'chalk', null, 8000), `${tipo}: o giz vem à mão pelo botão dele`);
  const FRASE = opt('--frase')?.split(',') ?? ['voce', 'igual', 'vida'];
  for (let k = 0; k < FRASE.length; k++) {
    let leu = false;
    for (let vez = 0; vez < 2 && !leu; vez++) {
      await vai(k);
      await quadros(4);
      for (const t of tracos(g(FRASE[k]))) {
        const pts = t.map(([u, v]) => [u + treme(9), v + treme(9)]);
        if (!toque) await leva(k, pts[0]);
        await giz(true, k, pts[0]);
        for (let q = 1; q < pts.length; q++) {
          const n = Math.max(1, Math.round(Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]) / 0.07));
          for (let j = 1; j <= n; j++) await leva(k, [0, 1].map((e) => pts[q - 1][e] + ((pts[q][e] - pts[q - 1][e]) * j) / n));
        }
        await giz(false, k, pts.at(-1));
      }
      leu = await ate(([k, w]) => window.__c6fundo().lidas[k] === w, [k, FRASE[k]], 5000);
      if (!leu) {
        if (opt('--fotos')) await page.screenshot({ path: `${opt('--fotos')}/giz_${tipo}_falha.png`, timeout: 120000 });
        console.log(`  (${tipo}: na ${vez + 1}ª vez, a casa ${k + 1} leu «${await page.evaluate((k) => window.__c6fundo().lidas[k], k)}»)`);
        if (process.env.DIZ) console.log(JSON.stringify(await page.evaluate((k) => window.__c6fundoGiz()[k], k)));
        await page.evaluate(() => window.__c6fundoLimpa());
        if (k) break;
      }
    }
    ok(leu, `${tipo}: a casa ${k + 1} lê ${FRASE[k]}`);
    if (!leu) break;
  }
  if (opt('--fotos')) await page.screenshot({ path: `${opt('--fotos')}/giz_${tipo}.png`, timeout: 120000 });
  // e ela responde: a quem se afasta um passo da pedra
  await page.evaluate(([i]) => window.__mdd.placeIn(i, -4.6, -4.5, Math.atan2(2.7, -2), 0, 0), [i]);
  ok(await ate(() => { const q = window.__c6fundo(); return !q.ocupada && q.naParede === 'devolve'; }, null, 60000), `${tipo}: ela lê, e responde na pedra`);
  await cx.close();
}
for (const t of ['mouse', 'toque', 'controle']) if (!opt('--so') || opt('--so') === t) await escreve(t);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
