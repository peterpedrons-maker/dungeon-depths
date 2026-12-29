// A BATERIA DO JOGO LIGADO (ROTEIRO, «antes do lançamento»), uma parte por processo. Pede um servidor (SERVIDOR=...) e os salvos do `bateria_salvos.mjs --colhe <pasta>`.
//   node tools/bateria_jogo.mjs memoria <pasta> [voltas]   uma sessão só, dando voltas pelas duas metades com o caderno, o dado e as faces: a memória para de crescer?
//   node tools/bateria_jogo.mjs trocas <pasta>             idioma, qualidade, sombras, pixel e tamanho da letra mudados no meio do jogo, e a janela mudando de tamanho
//   node tools/bateria_jogo.mjs controle <pasta>           um controle de mentira: anda, olha, arremessa, vira a face, caderno, pausa e menus, sem teclado nem mouse
//   node tools/bateria_jogo.mjs telas <pasta>              a tela inicial, a pausa e as janelas em cada resolução: nada cortado, nenhuma letra miúda demais
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [parte, pasta, n = '6'] = process.argv.slice(2);
const BASE = process.env.SERVIDOR ?? 'http://127.0.0.1:5321';
const salvos = JSON.parse(readFileSync(path.join(pasta, 'salvos.json'), 'utf8'));
const salvo = (sala) => salvos.find((s) => s.pedida.endsWith(sala)).d;
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--js-flags=--expose-gc'] });
const t0 = Date.now();
let ruins = 0;
const ok = (c, t) => (console.log(`${c ? '✓' : '✗'} ${((Date.now() - t0) / 1000).toFixed(0)}s ${t}`), c || ruins++);
async function abre(dados, { w = 480, h = 270, titulo = false, cfg = {}, antes } = {}) {
  const cx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await cx.newPage();
  const falhas = [];
  p.on('pageerror', (e) => falhas.push('erro: ' + e.message.slice(0, 200)));
  p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && falhas.push('console: ' + m.text().slice(0, 260)));
  p.on('crash', () => falhas.push('A PÁGINA CAIU'));
  if (antes) await p.addInitScript(antes);
  await p.route('**/vazia.html', (r) => r.fulfill({ contentType: 'text/html', body: '<title>vazia</title>' }));
  await p.goto(BASE + '/vazia.html');
  await p.evaluate(
    ([d, c, play]) => {
      localStorage.clear();
      for (const [a, v] of Object.entries(d)) if (v !== null) localStorage.setItem(a, v);
      localStorage.setItem('mdd-config-v1', JSON.stringify({ lang: 'pt', langChosen: true, quality: 'baixa', shadows: 'desligadas', pixel: 'grosso', fullscreen: false, ...c }));
      if (play) sessionStorage.setItem('mdd-play', '1');
    },
    [dados, cfg, !titulo]
  );
  await p.goto(BASE + (titulo ? '/?splash=0&aviso=0' : '/?titulo=0&splash=0&aviso=0'));
  if (!titulo) {
    await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' || /Clique para começar|Click to|Haz clic/i.test(document.body.innerText), null, { timeout: 120000, polling: 200 });
    await p.mouse.click(w / 2, h / 2);
    await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 90000, polling: 200 });
    await p.waitForTimeout(2000);
  }
  return { p, cx, falhas };
}

if (parte === 'memoria') {
  const { p, cx, falhas } = await abre(salvo('A Lousa'));
  const cdp = await cx.newCDPSession(p);
  const pid = () => {
    // (a memória de verdade: a do processo da página, pelo sistema)
    const l = execSync('ps -eo rss,args').toString().split('\n').filter((x) => x.includes('--type=renderer') && x.includes('chrome'));
    return Math.round(Math.max(0, ...l.map((x) => +x.trim().split(' ')[0])) / 1024);
  };
  const mede = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    await p.waitForTimeout(400);
    await cdp.send('HeapProfiler.collectGarbage');
    const g = await p.evaluate(() => window.__mdd.gfx());
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    const { nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters');
    return { js: +(usedSize / 2 ** 20).toFixed(1), geo: g.game.geo, tex: g.game.tex, progs: g.game.progs, livro: g.book.tex, nos: nodes, ouvintes: jsEventListeners, processo: pid() };
  };
  const vs = [];
  for (let v = 0; v < +n; v++) {
    for (const metade of [0, 1]) {
      const agora = await p.evaluate(() => window.__mdd.metade().metade);
      if (agora !== metade) {
        await p.evaluate((m) => void window.__mdd.viajar(m), metade);
        await p.waitForFunction((m) => { const x = window.__mdd.metade(); return x.metade === m && !x.trocando; }, metade, { timeout: 120000, polling: 300 });
        await p.waitForTimeout(1500);
      }
      // (as mesmas salas em toda volta: a primeira volta enche, as outras não podem crescer)
      await p.evaluate(async () => {
        const M = window.__mdd, esp = (ms) => new Promise((f) => setTimeout(f, ms)), R = M.three().rooms;
        const tec = async (c, ms = 60) => { window.dispatchEvent(new KeyboardEvent('keydown', { key: c, bubbles: true })); await esp(ms); window.dispatchEvent(new KeyboardEvent('keyup', { key: c, bubbles: true })); };
        const reais = M.rooms().map((_r, i) => i).filter((i) => !R[i].fantasma);
        for (let k = 0; k < reais.length; k += 6) {
          M.goto(reais[k]); await esp(500);
          await tec(String(1 + (k % 6))); await esp(150);
          M.act(); await esp(700); await tec('r'); await esp(150);
          await tec('w', 500);
        }
        for (let k = 0; k < 2; k++) { M.diary(true); await esp(1500); M.diary(false); await esp(1000); }
        M.reset(); await esp(400);
      });
    }
    const m = await mede();
    vs.push(m);
    console.log(`volta ${v + 1} (${((Date.now() - t0) / 60000).toFixed(1)} min): ${JSON.stringify(m)}${falhas.length ? ' ' + falhas.length + ' erro(s)' : ''}`);
  }
  const a = vs[Math.min(1, vs.length - 1)], z = vs.at(-1), voltas = vs.length - 2;
  if (voltas > 0) {
    // (uma volta é atravessar o mundo inteiro duas vezes; num jogo de verdade são poucas: até 6 MB por volta não pesa. Antes das correções do DESIGN §336 eram 14)
    ok((z.js - a.js) / voltas < 6, `a memória do jogo: ${a.js} → ${z.js} MB em ${voltas} voltas`);
    for (const k of ['geo', 'tex', 'progs', 'livro']) ok(z[k] - a[k] <= Math.max(4, a[k] * 0.02), `${k}: ${a[k]} → ${z[k]}`);
    ok(z.nos - a.nos < 400 && z.ouvintes - a.ouvintes < 60, `a página: ${a.nos} → ${z.nos} nós, ${a.ouvintes} → ${z.ouvintes} ouvintes`);
    ok(z.processo - a.processo < 250, `o processo: ${a.processo} → ${z.processo} MB`);
  }
  ok(!falhas.length, 'nenhum erro' + (falhas.length ? ': ' + [...new Set(falhas)].slice(0, 5).join(' | ') : ''));
}

if (parte === 'trocas') {
  for (const sala of ['A Lousa', 'O Pátio Partido']) {
    const { p, cx, falhas } = await abre(salvo(sala));
    const st = () => p.evaluate(() => { const s = window.__mdd.state(); return [s.room, +s.x.toFixed(2), +s.z.toFixed(2), s.face, window.__mdd.boot().mode].join(); });
    const antes = await st();
    const cor = () => p.evaluate(() => new Promise((f) => requestAnimationFrame(() => setTimeout(() => {
      const M = window.__mdd, c = M.three().renderer?.domElement ?? document.querySelector('canvas'), d = document.createElement('canvas'); d.width = 48; d.height = 27;
      requestAnimationFrame(() => { const g = d.getContext('2d'); g.drawImage(c, 0, 0, 48, 27); const x = g.getImageData(0, 0, 48, 27).data; let s = 0; for (let i = 0; i < x.length; i += 4) s += x[i] + x[i + 1] + x[i + 2]; f(Math.round(s / (48 * 27 * 3))); });
    }, 0))));
    for (const [k, vals] of [['lang', ['en', 'es', 'pt']], ['quality', ['media', 'alta', 'baixa']], ['shadows', ['altas', 'baixas', 'desligadas']], ['pixel', ['fino', 'medio', 'grosso']], ['uiSize', [80, 160, 100]], ['fov', [70, 110, 95]], ['highContrast', [true, false]]])
      for (const v of vals) { await p.evaluate(([a, c]) => window.__mdd.cfg(a, c), [k, v]); await p.waitForTimeout(700); }
    for (const [w, h] of [[1280, 720], [400, 700], [800, 450], [480, 270]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700); }
    const luz = await cor().catch(() => -1);
    ok((await st()) === antes, `${sala}: depois de todas as trocas, o mesmo lugar e a mesma face (${antes})`);
    ok(!falhas.length, `${sala}: nenhum erro${falhas.length ? ': ' + [...new Set(falhas)].slice(0, 4).join(' | ') : ''} (luz média ${luz})`);
    await cx.close();
  }
}

if (parte === 'controle') {
  const { p, falhas } = await abre(salvo('A Lousa'), {
    w: 960, h: 540,
    antes: () => {
      const bt = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
      window.PAD = { ax: [0, 0, 0, 0], bt, on: true };
      navigator.getGamepads = () => (window.PAD.on ? [{ index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.PAD.ax, buttons: bt }, null, null, null] : [null, null, null, null]);
    },
  });
  const N = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, view: 8, menu: 9, up: 12, down: 13, left: 14, right: 15 };
  const aperta = async (q, ms = 180, dep = 450) => {
    await p.evaluate((i) => Object.assign(window.PAD.bt[i], { pressed: true, value: 1 }), N[q]); await p.waitForTimeout(ms);
    await p.evaluate((i) => Object.assign(window.PAD.bt[i], { pressed: false, value: 0 }), N[q]); await p.waitForTimeout(dep);
  };
  const eixo = async (ax, ms) => { await p.evaluate((a) => (window.PAD.ax = a), ax); await p.waitForTimeout(ms); await p.evaluate(() => (window.PAD.ax = [0, 0, 0, 0])); await p.waitForTimeout(250); };
  const st = () => p.evaluate(() => ({ ...window.__mdd.state(), yaw: window.__mdd.yaw(), menu: !!document.querySelector('.mnu-veil'), foco: document.activeElement?.textContent ?? '', pad: document.documentElement.dataset.pad }));
  await aperta('a'); // (o primeiro botão acorda o controle)
  let s = await st();
  ok(s.pad === '1', 'o jogo mostra os botões do controle');
  let q = s;
  let foi = 0;
  for (const a of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { q = await st(); await eixo([...a, 0, 0], 900); s = await st(); foi = Math.max(foi, Math.hypot(s.x - q.x, s.z - q.z)); }
  ok(foi > 0.4, `o analógico esquerdo anda (${foi.toFixed(1)} m)`);
  q = await st(); await eixo([0, 0, 1, 0], 700); s = await st();
  ok(Math.abs(s.yaw - q.yaw) > 0.2, `o direito olha (${Math.abs(s.yaw - q.yaw).toFixed(2)})`);
  q = await st(); await aperta('rb'); s = await st();
  ok(s.face !== q.face, `RB vira a face (${q.face} → ${s.face})`);
  await aperta('lb'); ok((await st()).face === q.face, 'e LB volta');
  await aperta('rt', 200, 250); s = await st();
  ok(s.dieState !== 'hand', `RT arremessa (${s.dieState})`);
  for (let k = 0; k < 8 && (await st()).dieState !== 'hand'; k++) await aperta('rt', 150, 900);
  ok((await st()).dieState === 'hand', 'e RT chama o dado de volta');
  await aperta('menu', 180, 900); s = await st();
  ok(s.menu && /Continuar/.test(s.foco), `Menu pausa, com «${s.foco.trim()}» escolhido`);
  await aperta('down'); await aperta('down'); s = await st();
  ok(/Configurações/.test(s.foco), `o direcional anda no menu («${s.foco.trim()}»)`);
  await aperta('a', 180, 900);
  ok(await p.locator('.tabs').count().then((c) => c > 0), 'A entra nas Configurações');
  const aba = () => p.evaluate(() => document.querySelector('.tabs [aria-selected="true"], .tabs .on')?.textContent ?? '');
  const a0 = await aba(); await aperta('rb'); const a1 = await aba();
  ok(a0 !== a1, `RB troca de aba («${a0}» → «${a1}»)`);
  await aperta('b', 180, 700); await aperta('b', 180, 900); s = await st();
  ok(!s.menu, 'B volta, e volta ao jogo');
  await aperta('y', 180, 2200);
  ok(await p.evaluate(() => document.querySelector('canvas.book, .book-canvas, canvas:nth-of-type(2)') !== null && window.__mdd.gfx().bookCanvas !== 'none'), 'Y abre o caderno');
  await aperta('rb', 180, 1200); await aperta('lb', 180, 1200);
  await aperta('b', 180, 2000);
  ok(await p.evaluate(() => window.__mdd.gfx().bookCanvas === 'none'), 'e B fecha');
  // (a pilha acaba no meio do jogo)
  await p.evaluate(() => (window.PAD.ax = [0, -1, 0, 0])); await p.waitForTimeout(300); await p.evaluate(() => (window.PAD.on = false)); await p.waitForTimeout(900);
  q = await st(); await p.waitForTimeout(700); s = await st();
  ok(Math.hypot(s.x - q.x, s.z - q.z) < 0.05, 'o controle desligado no meio do passo: o jogador para');
  ok(!falhas.length, 'nenhum erro' + (falhas.length ? ': ' + [...new Set(falhas)].slice(0, 4).join(' | ') : ''));
}

if (parte === 'telas') {
  const TAM = [[1280, 720], [1280, 800], [1366, 768], [1600, 900], [1920, 1080], [1920, 1200], [2560, 1080], [2560, 1440], [3840, 2160], [960, 540], [1024, 768]];
  const { p, falhas } = await abre(salvo('A Lousa'), { titulo: true, w: 1280, h: 720 });
  await p.getByRole('button', { name: 'Continuar', exact: true }).first().waitFor({ timeout: 120000 });
  await p.waitForTimeout(1200);
  const olha = (nome) => p.evaluate((nm) => {
    const W = innerWidth, H = innerHeight, mal = [];
    const vis = (e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
    for (const q of document.querySelectorAll('.board, .title-stone, .title-list, .logo, .title-logo')) { if (!vis(q)) continue; const r = q.getBoundingClientRect(); if (r.width && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) mal.push(`${q.className} sai da tela (${[r.left, r.top, r.right, r.bottom].map(Math.round)})`); }
    let menor = 99, qual = '';
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || !e || /STYLE|SCRIPT/.test(e.tagName)) continue; const r = e.getBoundingClientRect(); if (!r.width || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < menor) { menor = f; qual = w.currentNode.textContent.trim().slice(0, 30); } }
    for (const e of document.querySelectorAll('.board button, .title-list button, .plq, .chip, .rune')) { if (!vis(e)) continue; if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') mal.push(`«${e.textContent.trim().slice(0, 24)}» não cabe na tecla`); }
    if (menor < 9) mal.push(`letra de ${menor}px («${qual}»)`);
    return mal.map((m) => `${nm}: ${m}`);
  }, nome);
  const pr = path.join(pasta, 'telas'); execSync(`mkdir -p ${pr}`);
  for (const lang of ['pt', 'en', 'es']) {
    await p.evaluate((l) => window.__mdd.cfg('lang', l), lang);
    const nomes = { pt: ['Configurações', 'Conquistas', 'Carregar jogo', 'Novo jogo'], en: ['Settings', 'Achievements', 'Load game', 'New game'], es: ['Ajustes', 'Logros', 'Cargar partida', 'Nueva partida'] }[lang];
    const mal = [];
    const tams = lang === 'pt' ? TAM : TAM.slice(0, 2).concat([[1920, 1080], [960, 540]]);
    const roda = async (nome) => { for (const [w, h] of tams) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350); mal.push(...(await olha(`${nome} ${w}×${h}`))); if (lang === 'pt' && (w === 1024 || w === 2560)) await p.screenshot({ path: path.join(pr, `${nome}_${w}x${h}.png`), timeout: 30000 }).catch(() => {}); } };
    await roda('inicial');
    for (const nm of nomes) {
      await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(300);
      const bt = p.getByRole('button', { name: nm, exact: false }).first();
      if (!(await bt.count())) { mal.push(`não achei «${nm}»`); continue; }
      await bt.click(); await p.waitForTimeout(700);
      const abas = await p.locator('.tabs button').count();
      if (abas > 1) for (let k = 0; k < abas; k++) { await p.setViewportSize({ width: 1280, height: 720 }); await p.locator('.tabs button').nth(k).click(); await p.waitForTimeout(250); await roda(`${nm}/${k}`); }
      else await roda(nm);
      await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    }
    ok(!mal.length, `${lang}: as telas do menu em ${tams.length} resoluções${mal.length ? ': ' + mal.length + ' problema(s)\n   ' + mal.slice(0, 25).join('\n   ') : ''}`);
  }
  ok(!falhas.length, 'nenhum erro' + (falhas.length ? ': ' + [...new Set(falhas)].slice(0, 4).join(' | ') : ''));
}
console.log(ruins ? `${ruins} FALHA(S)` : 'TUDO CERTO');
await b.close();
process.exit(ruins ? 1 : 0);
