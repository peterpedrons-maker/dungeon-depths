// O TOQUE E O CONTROLE nas salas de puzzle do capítulo 6 (?cap6=1), por simulação: um celular (toque de verdade nos botões da tela) e um controle (o Gamepad API
// imitado), mirando TORTO de propósito, e a auto-mira tem de levar o dado ao alvo. Os alvos pequenos: a pedra do alto (s1), a prateleira e a pedra da TRÊS (s2), o NÃO
// de dentro da palavra e a lousa (s3). PEDE SERVIDOR. Uso: node tools/verify_c6_maos.mjs [--url http://127.0.0.1:5321/] [--so toque|controle] [--sala 'Vista Cansada']
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
// [sala, o que se risca, de onde (x, z, a altura dos pés), o ponto do alvo]
const ALVOS = [
  ['Papel em Pé', 'peso', [-4.7, -6.4, 0], [-4.7, 5.45, -1.65]],
  ['Por um Triz', 'Q1', [-1.4, -4.4, 0], [1.05, 6.75, -8.97]],
  ['Por um Triz', 'peso3', [5.8, -6, 0], [3.5, 0.75, -7.1]],
  ['Boca Fechada', 'f1b.nao', [-4.6, -3, 0], [-8, 2.0, -3.21]],
  ['Boca Fechada', 'f3a.nao', [5.7, -13.6, 0], [5.36, 2.95, -18]],
  ['Corrente de Ar', 'V', [-5, -14, 2], [-3.6, 2.6, -14]],
  ['Corrente de Ar', 'L3', [3, -5.4, 0], [3, 1.9, -8]],
  ['Letra Miúda', 'abre.nao', [-3.2, -2.81, 0], [-7.49, 3.75, -2.81]],
  ['Letra Miúda', 'poe.nao', [-3.2, -3.66, 0], [-7.49, 1.27, -3.66]],
  ['Letra Miúda', 'fecha', [-3.2, -1.8, 0], [-7.49, 1.89, -1.8]],
  ['Vista Cansada', 'f3', [1.9, -3, 0], [-1, 1.2, -3]],
  ['Mal Contado', 'S', [0.5, -4.2, 0], [0.5, 0.1, -1.5]],
  ['Mal Contado', '_r3.2', [-3.35, -1.6, 0], [-3.35, 0.05, -4.4]],
  ['Pescoço Duro', 'l01', [2.6, -14.2, 3.65], [-5.6, 5.25, -14.2]],
  ['Pescoço Duro', 'l11', [-7.4, -15.98, 7.32], [-5.6, 8.9, -15.6]], // (de onde o lance acaba; uma vez só: riscada, a laje pousa-lhe em cima, e ela já não volta)
  ['Papel de Seda', 's2', [3.4, -9.0, 0], [3.4, 1.4, -6.4]],
  ['Papel de Seda', 's5', [-2.6, -3.8, 0], [-2.6, 1.4, -6.4]],
];
async function maos(tipo) {
  const toque = tipo === 'toque';
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 320, height: 180 } });
  const page = await cx.newPage();
  await page.addInitScript(() => {
    const g = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); };
    window.__pad = { on: false, b: new Array(16).fill(0), ax: [0, 0, 0, 0] };
    const real = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.ax, buttons: window.__pad.b.map((v) => ({ pressed: v > 0, touched: v > 0, value: v })) }] : []);
    navigator.getGamepads = real;
  });
  await page.goto(`${URL0}?cap6=1&ir=papelempe&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6boca, null, { timeout: 240000 });
  const ate = (f, arg, ms = 40000) => page.waitForFunction(f, arg, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const NB = { a: 0, b: 1, rt: 7, up: 12, down: 13, left: 14, right: 15 };
  const quadros = (n) => page.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
  const botao = async (b) => {
    await page.evaluate((i) => void (window.__pad.b[i] = 1), NB[b]);
    await quadros(3);
    await page.evaluate((i) => void (window.__pad.b[i] = 0), NB[b]);
    await quadros(3);
  };
  if (!toque) {
    await page.evaluate(() => { window.__pad.on = true; window.dispatchEvent(new Event('gamepadconnected')); });
    await quadros(5);
  }
  const arremessa = async () => {
    if (!toque) return botao('rt');
    const b = await page.locator('.touchbtns .btn-throw').boundingBox({ timeout: 30000 });
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  };
  const olha = (sala, [x, z, f], [a, b, c], torto = 0) => page.evaluate(([sala, x, z, f, a, b, c, t]) => {
    const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith(sala));
    window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)) + (t * Math.PI) / 180, Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f);
  }, [sala, x, z, f, a, b, c, torto]);
  // empurra o analógico (ou o dedo, na metade esquerda da tela) para a frente até `cond`
  const cdp = toque ? await cx.newCDPSession(page) : null;
  const emFrente = async (cond, arg, ms) => {
    const v = page.viewportSize();
    const pt = (y) => [{ x: v.width * 0.2, y }];
    if (toque) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(v.height * 0.7) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(v.height * 0.7 - 70) });
    } else await page.evaluate(() => void (window.__pad.ax = [0, -1, 0, 0]));
    const r = await ate(cond, arg, ms);
    if (toque) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await page.evaluate(() => void (window.__pad.ax = [0, 0, 0, 0]));
    return r;
  };
  // as salas sem puzzle, de ponta a ponta: a folha da s13 e a cena da s14 (docs/cap6/puzzles.md §§14 e 15)
  const limiar = async () => {
    await olha('Nem Ninguém', [-4.6, -6, 0], [-5.84, 0.13, -6]);
    ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha'), `${tipo}: a folha da s13 oferece-se`);
    if (toque) await arremessa();
    else await botao('a');
    ok(await ate(() => window.__c6nem().fase === 'le'), `${tipo}: pega-se, e o caderno abre`);
    await page.waitForTimeout(2500);
    if (toque) await page.evaluate(() => window.__mdd.diary(false));
    else await botao('b');
    ok(await ate(() => window.__c6nem().fase === 'aberta'), `${tipo}: ${toque ? 'fechado ele' : 'B fecha-o'}, e a porta desce`);
    await page.waitForTimeout(1200);
    await olha('Nem Ninguém', [-4.4, -6, 0], [-12, 1.6, -6]);
    ok(await emFrente(() => window.__mdd.rooms()[window.__mdd.state().room].n.endsWith('Passo Curto'), null, 40000), `${tipo}: passa-se para a s14`);
    await olha('Passo Curto', [6.2, -9.6, 0], [3.5, 1.6, -13]);
    ok(await emFrente(() => window.__c6passo().f !== 'espera', null, 40000), `${tipo}: anda-se até ele, e a cena começa`);
    ok(await ate(() => window.__c6passo().f === 'fala', null, 60000), `${tipo}: ele escreve`);
    for (let k = 0; k < 20 && (await page.evaluate(() => window.__c6passo().f === 'fala')); k++) {
      if (toque) await page.touchscreen.tap(page.viewportSize().width / 2, page.viewportSize().height * 0.6);
      else await botao('a');
      await page.waitForTimeout(500);
    }
    ok(await page.evaluate(() => window.__mdd.flags().limiar6 === true), `${tipo}: ${toque ? 'um toque passa' : 'A passa'} a frase`);
    ok(await ate(() => window.__c6passo().f === 'lado', null, 60000), `${tipo}: e ele sai do caminho`);
    await olha('Passo Curto', [0.3, -10, 0], [0.3, 1.6, -15.5]);
    const z0 = await page.evaluate(() => window.__mdd.state().z);
    ok(await emFrente((z) => Math.abs(window.__mdd.state().z - z) > 4.4, z0, 30000), `${tipo}: anda-se até à saída`);
    await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 15000);
  };
  // o desvio: um pouco menos que o cone da auto-mira (9° no toque, 6° no resto)
  const torto = toque ? 7.5 : 5;
  if (!opt('--sala') || opt('--sala') === 'Passo Curto') {
    await limiar();
    if (opt('--sala')) return void (await cx.close());
  }
  for (const [sala, id, de, p] of ALVOS.filter(([s]) => !opt('--sala') || s === opt('--sala'))) {
    await ate(() => window.__mdd.quiz().why.dieState === 'hand');
    await page.evaluate(() => window.__mdd.face(6));
    if (sala === 'Letra Miúda') { // (ali, a Casa lê o quadro uma vez antes de deixar riscar)
      await olha(sala, de, p, 0);
      await ate(() => window.__c6letra().leituras > 0, null, 150000);
    }
    let foi = false;
    for (const t of [torto, -torto]) {
      await olha(sala, de, p, t);
      await quadros(14);
      await arremessa();
      foi = await ate((id) => window.__mdd.nao().dado?.id === id, id, 15000);
      if (foi) break;
      await page.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand' && window.__mdd.act());
      await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 15000);
    }
    ok(foi, `${tipo}: ${sala}, mirando ${torto}° ao lado, o dado se crava em ${id}`);
    if (foi) await arremessa(); // (o mesmo botão recolhe)
    ok(await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 15000), `${tipo}: e o mesmo botão o recolhe`);
  }
  // a s12: a Troca numa palavra e noutra, e nos dois fogos
  if (!opt('--sala') || opt('--sala') === 'Papel de Seda') {
    await page.evaluate(() => window.__mdd.face(4));
    for (const [a, b, de, p, de2, p2] of [['s1e', 's4e', [5.4, -8.8, 0], [5.4, 1.5, -6.4], [-0.6, -8.8, 0], [-0.6, 1.5, -6.4]], ['fogo_e', 'fogo_f', [2.4, -11.4, 0], [2.4, 1.1, -9.3], [2.4, -1.2, 0], [2.4, 1.1, -3.3]]]) {
      const n = await page.evaluate(() => window.__mdd.troca().feitas);
      await olha('Papel de Seda', de, p, torto);
      await quadros(14);
      await arremessa();
      ok(await ate((a) => window.__mdd.troca().marca?.casa === a, a, 15000), `${tipo}: Papel de Seda, a ${torto}° ao lado, marca-se ${a}`);
      await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 15000);
      await olha('Papel de Seda', de2, p2, -torto);
      await quadros(14);
      await arremessa();
      ok(await ate((n) => window.__mdd.troca().feitas > n, n, 15000), `${tipo}: e troca-se com ${b}`);
      await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 15000);
    }
    if (opt('--sala')) return void (await cx.close());
  }
  // a s15: a pedra da porta (a lousa), a estela, o 2º arco dos dois lados, a lamparina, e o chão polido através do 1º arco (docs/cap6/puzzles.md §16)
  if (!opt('--sala') || opt('--sala') === 'Vinte Passos') {
    const V = 'Vinte Passos';
    const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 20000);
    const usa = async (f, de, p, t) => {
      await naMao();
      await page.evaluate((f) => window.__mdd.face(f), f);
      await olha(V, de, p, t);
      await quadros(14);
      await arremessa();
    };
    await usa(3, [0.6, -1.0, 1], [1.42, 1.75, -2.12], torto);
    ok(await ate(() => window.__c6vinte().lamparina, null, 20000), `${tipo}: ${V}, a ${torto}° ao lado, o Fogo na lamparina`);
    await usa(4, [-3, -5.6, 0], [-3.1, 1.02, -8.2], torto);
    ok(await ate(() => window.__mdd.troca().marca?.casa === 'est_1', null, 20000), `${tipo}: marca-se FOGO na estela`);
    await usa(4, [6.6, -0.5, 2.75], [6.95, 5.45, -1.8], -torto);
    ok(await ate(() => window.__c6vinte().d2 === 'trocar tempo fogo', null, 20000), `${tipo}: e troca-se com SINO, no 2º arco`);
    await usa(6, [6.3, -3.6, 3.6], [6.2, 5.45, -1.95], torto);
    ok(await ate(() => window.__mdd.nao().dado?.id === 'd2', null, 20000), `${tipo}: o NÃO nele, de quem desce`);
    await arremessa();
    // o Peso, pela lousa
    await naMao();
    await page.evaluate(() => window.__mdd.face(2));
    await olha(V, [0.3, -6.6, 0], [0.3, 1.2, -8.4]);
    ok(await ate(() => window.__mdd.inv().prompt === 'Tocar a porta', null, 15000), `${tipo}: de frente para a porta, a ação é tocar nela`);
    if (toque) await arremessa();
    else await botao('a');
    await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 20000);
    await page.waitForTimeout(600);
    const [cx15, cy15] = await page.evaluate(() => window.__mdd.painel().tela(5));
    if (toque) {
      const outra = await page.evaluate(() => { const a = window.__mdd.painel(); const [p, q] = [a.tela(5), a.tela(6)]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });
      ok(outra >= 44, `toque: entre duas pedras da porta, ${outra.toFixed(0)} px de dedo`);
      await page.touchscreen.tap(cx15, cy15);
    } else {
      await botao('down');
      for (let k = 0; k < 8 && (await page.evaluate(() => window.__mdd.painel().foco)) !== 5; k++) await botao(k < 4 ? 'left' : 'right');
      await botao('a');
    }
    ok(await ate(() => window.__c6vinte().presas.join() === 'dizer', null, 20000), `${tipo}: o Peso pousa em DIZER`);
    ok(await ate(() => window.__mdd.painel().k === 0, null, 15000), `${tipo}: a lousa fecha-se sozinha`);
    await quadros(6);
    await arremessa();
    ok(await naMao(), `${tipo}: e o mesmo botão recolhe-o`);
    // o passo 9: de fora do 1º arco, pôr e empurrar (posto pelo gancho, que o botão de posicionar é o de sempre; o empurrão é o de verdade)
    await page.evaluate(() => window.__mdd.face(5));
    await olha(V, [2.45, -0.95, 1], [1.4, 1, -0.9], torto);
    await quadros(14);
    await page.evaluate(() => window.__mdd.put());
    ok(await ate(() => window.__mdd.entao().dado?.ids.join() === 'a1', null, 15000), `${tipo}: através do 1º arco, o ENTÃO posto`);
    await olha(V, [2.45, -0.95, 1], [-0.75, 1, -0.9], torto);
    ok(await ate(() => window.__mdd.entao().mira === 'lon', null, 15000), `${tipo}: a mira acha o arco de longe`);
    await quadros(6);
    if (toque) await arremessa();
    else await botao('a');
    ok(await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'a1 lon', null, 15000), `${tipo}: e empurra-se`);
    if (opt('--sala')) return void (await cx.close());
  }
  // a s9: empurrar um biombo, e um furo na lousa da gema
  await olha('Vista Cansada', [-5, -15, 0], [-5, 1.3, -13.5]);
  await ate(() => window.__mdd.inv().prompt === 'Empurrar');
  const b9 = await page.evaluate(() => window.__c6vista().biombos);
  if (toque) await arremessa();
  else await botao('a');
  ok(await ate((b) => window.__c6vista().biombos !== b, b9), `${tipo}: Vista Cansada, o biombo corre`);
  await olha('Vista Cansada', [4.6, -1.5, 0], [4.6, 1.35, 0]);
  await ate(() => /lousa/i.test(window.__mdd.inv().prompt ?? ''));
  if (toque) await arremessa();
  else await botao('a');
  ok(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1), `${tipo}: a lousa da gema abre`);
  const furos9 = () => page.evaluate(() => window.__c6vista().furos.flat().length);
  if (toque) {
    const [x, y] = await page.evaluate(() => window.__mdd.painel().tela(4));
    await page.touchscreen.tap(x, y);
    ok(await ate(() => window.__c6vista().furos[0].includes(4)), 'toque: um toque abre o furo tocado');
    const s = await page.locator('button.main[aria-label]').first().boundingBox({ timeout: 30000 });
    await page.touchscreen.tap(s.x + s.width / 2, s.y + s.height / 2);
  } else {
    await botao('down');
    await botao('right');
    await botao('a');
    ok(await ate(() => window.__c6vista().furos.flat().length === 1), `controle: o direcional anda de furo em furo e A abre-o (${await furos9()})`);
    await botao('b');
  }
  ok(await ate(() => window.__mdd.painel().k === 0), `${tipo}: e sai-se dela`);
  if (opt('--sala')) return void (await cx.close());
  // a lousa da s3: entrar, tocar uma casa, sair
  await olha('Boca Fechada', [6, -4.3, 0], [8, 1.6, -4.3]);
  await ate(() => /lousa/i.test(window.__mdd.inv().prompt ?? ''));
  if (toque) await arremessa();
  else await botao('a');
  ok(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1), `${tipo}: a lousa abre`);
  if (toque) {
    const [x, y] = await page.evaluate(() => window.__mdd.painel().tela(0));
    await page.touchscreen.tap(x, y);
    ok(await ate(() => window.__c6boca().onde[0] === '1'), 'toque: um toque leva a MESA para a sala UM');
  } else {
    const antes = await page.evaluate(() => window.__c6boca().onde);
    await botao('up');
    await botao('up');
    await botao('left');
    await botao('a');
    await botao('down');
    await botao('a');
    const dep = await page.evaluate(() => window.__c6boca().onde);
    ok([...dep].filter((c, i) => c !== antes[i]).length >= 1, `controle: o direcional anda de casa em casa e A move as pedras (${antes} → ${dep})`);
    await botao('b');
    ok(await ate(() => window.__mdd.painel().k === 0), 'controle: B sai');
  }
  await cx.close();
}
for (const t of ['toque', 'controle']) if (!opt('--so') || opt('--so') === t) await maos(t);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
