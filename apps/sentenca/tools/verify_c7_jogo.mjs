// A PAREDE LISA, JOGADA (cap. 7, s3; docs/cap7/textos.md §4): escreve-se a giz, à mão livre e na lousa-painel (mouse, toque, controle), e vê-se o que a parede faz. PEDE SERVIDOR.
// Uso: node tools/verify_c7_jogo.mjs [--url http://127.0.0.1:5321/] [--so conf|nao|denovo|lancar|pergunta|desbota|dedo|rato|lousa|semquerer|semquererdedo|volta|recarrega] [--fotos <pasta>]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { CASA7 } from '../src/scene/paredeMedidas.js';
import { desenhar } from '../src/scene/gizPontos.js';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const raw = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const g = (id) => (Array.isArray(raw) ? raw : raw.words).find((w) => w.id === id).g;
const GEMAS = [...readFileSync(new URL('../src/story/gems.ts', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)', chapter/g)].map((m) => m[1]);
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
  return c;
};
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--js-flags=--optimize-for-size --max-old-space-size=1400'] });
let semente = 11;
const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

// (um jogo SALVO de verdade, no fim do capítulo 6, à entrada da parede: o que os marcos do link de teste não provam)
const MARCOS = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas', 'peso', 'gema', 'cap1', 'eco', 'passagem1', 'corredor1', 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'cap5abre', 'deslizar', 'abismo5', 'atravessar', 'cap5', 'fim5', 'cap6abre', 'dela6', 'cidade6', 'varal6fim', 'limiar6viu', 'limiar6', 'limiar6foi', 'cap6', 'fim6', 'cap7abre', 'contou7', 'mureta7', 'juiz7'];
async function abre({ gemas = [], marcos = [], toque = false, salvo = false, titulo = false, link = '' } = {}) {
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: FOTOS ? { width: 640, height: 360 } : { width: 480, height: 270 } });
  const page = await cx.newPage();
  page.on('pageerror', (e) => ok(false, 'erro na página: ' + e.message.slice(0, 200)));
  // O RATO PRESO É IMITADO: com ele preso de verdade, o Chromium sem janela manda a si próprio movimentos de zero sem parar, e, enquanto a página está ocupada, eles amontoam-se até à morte
  // dela (3 GB em 20 s, numa página VAZIA; não é do jogo). O jogo só vê o que o navegador lhe diz: o elemento preso, o aviso, e o `movementX/Y` de cada movimento
  await page.addInitScript((fotos) => {
    let preso = null;
    if (!fotos && !localStorage.getItem('mdd-config-v1')) localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'baixa', shadows: 'desligadas', pixel: 'grosso' })); // (a «Mínima» do menu: o teste não olha para a luz)
    const muda = (e) => { if (e !== preso) (preso = e), setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); };
    Object.defineProperty(document, 'pointerLockElement', { get: () => preso, configurable: true });
    HTMLElement.prototype.requestPointerLock = function () { return navigator.userActivation?.hasBeenActive ? (muda(this), Promise.resolve()) : Promise.reject(new DOMException('sem gesto', 'NotAllowedError')); };
    document.exitPointerLock = () => muda(null);
  }, !!FOTOS);
  if (salvo) await page.addInitScript(([meta, prog, diario]) => {
    const ler = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : ler.call(this, k); };
    if (localStorage.getItem('teste-posto')) return;
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', prog], ['mdd-slot1-diary', diario]]) localStorage.setItem(k, v);
  }, [
    JSON.stringify({ room: 0, roomName: 'Sala 1 · A Parede Lisa', x: 0, z: -3, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: gemas.length, time: 100, chapter: 7, duro: true, done: [], metade: 1, fora: [], face: 6, at: 1 }),
    JSON.stringify({ flags: Object.fromEntries(MARCOS.map((m) => [m, true])), burned: {} }),
    JSON.stringify({ gems: gemas, rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · A Parede Lisa`), strokes: [], stamps: [], pages: ['p23'] }),
  ]);
  else await page.addInitScript(([gemas, marcos]) => {
    const ler = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) {
      if (/quiz/.test(k)) return r;
      if (/diary/.test(k)) return JSON.stringify({ gems: gemas, rooms: [], strokes: [], stamps: [], pages: [] });
      if (/progress/.test(k)) return JSON.stringify({ flags: Object.fromEntries(marcos.map((m) => [m, true])), burned: {} });
      return ler.call(this, k);
    };
    window.__pad = { on: false, b: new Array(16).fill(0), a: [0, 0, 0, 0] };
    navigator.getGamepads = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.a, buttons: window.__pad.b.map((v) => ({ pressed: v > 0.5, touched: v > 0, value: v })) }] : []);
  }, [gemas, marcos]);
  await page.goto(`${URL0}?cap7=1&${salvo ? (titulo ? '' : 'titulo=0&') : 'ir=paredelisa&titulo=0&intro=0&'}splash=0&lang=pt${link}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  const joga = async () => {
    await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 400000 });
    await page.waitForTimeout(1500);
    await page.requestGC?.().catch(() => {}); // (a memória que sobrou do carregamento)
  };
  if (!titulo) await joga();
  let i = titulo ? -1 : await page.evaluate(() => window.__mdd.state().room);
  const est = () => page.evaluate(() => window.__c7parede());
  if (process.argv.includes('--conta')) {
    // (para achar onde ele pára: o estado, de 10 em 10 s)
    const t0 = Date.now();
    const h = setInterval(() => page.evaluate(() => JSON.stringify({ m: window.__mdd?.boot?.() ?? null, fim: window.__mdd?.fim?.() && window.__mdd.fim().i, t: document.body.innerText.replace(/\s+/g, ' ').slice(0, 120) })).then((x) => console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)}s ${x.slice(0, 260)}`), () => {}), 10000);
    page.on('close', () => clearInterval(h));
  }
  const ate = (f, arg, ms = 120000) => page.waitForFunction(f, arg, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const vai = (x, y, d = 1.6) => page.evaluate(([i, x, y, d]) => window.__mdd.placeIn(i, x, -14 + d, 0, Math.atan2(y - 1.6, d), 0), [i, x, y, d]);
  // (por quadros e não por tempo: numa máquina cheia passam poucos)
  const quadros = (n) => page.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
  const giz = (on) => page.evaluate((on) => window.__mdd.tool(on ? 'chalk' : 'die'), on);
  const ndc = (pts) => page.evaluate(([i, pts]) => pts.map(([x, y]) => window.__mdd.ndc(...window.__mdd.w(i, x, y, -13.97))), [i, pts]);
  // à mão livre: os traços da palavra, com a mão a tremer e a casa um pouco fora do sítio
  const risca = async (k, id) => {
    const c = (await est()).casas[k];
    await vai(c[0], c[1]);
    await quadros(5);
    const [dx, dy] = [(acaso() - 0.5) * 0.03, (acaso() - 0.5) * 0.03];
    const pts = desenhar(g(id), CASA7.s, CASA7.f, 0.006, acaso).map(([u, v]) => [c[0] + u + dx, c[1] + v + dy]);
    // (cada ponta solta é outro risco: o desenho vem numa lista só)
    const tracos = [];
    pts.forEach((p, j) => (j && Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) < 0.05 ? tracos.at(-1).push(p) : tracos.push([p])));
    for (const t of tracos) {
      const n = await ndc(t);
      await page.evaluate((n) => window.__mdd.stroke(n), n);
    }
    await page.waitForTimeout(300);
    await quadros(8);
  };
  // embaixo: encostar o giz na pedra lisa, e a fila nasce
  const encosta = async (x, y) => {
    await vai(x, y);
    await quadros(5);
    const n = await ndc([[x, y], [x + 0.03, y]]);
    await page.evaluate((n) => window.__mdd.stroke(n), n);
    const nasceu = await ate(() => window.__c7parede().nascidas === 1, null, 120000);
    if (!nasceu) console.log('  ', JSON.stringify(await est()));
    return nasceu;
  };
  // (só o jogo, sem as placas por cima)
  const foto = async (n) => {
    if (!FOTOS) return;
    const st = await page.addStyleTag({ content: 'body *:not(:has(canvas)):not(canvas) { visibility: hidden !important; }' });
    await page.screenshot({ path: `${FOTOS}/c7_${n}.png`, timeout: 120000 });
    await st.evaluate((e) => e.remove());
  };
  const aviso = () => ate(() => window.__mdd.hud().prompt, null, 120000); // (o aviso de ação na tela)
  // «Gravar», com a tecla de agir: é a única coisa que faz a parede ler
  const grava = async () => {
    const ha = await ate(() => window.__mdd.hud().prompt === 'Gravar', null, 120000);
    if (!ha) ok(false, 'o aviso «Gravar» não veio: ' + (await page.evaluate(() => JSON.stringify([window.__mdd.hud().prompt, window.__c7parede().fase, window.__c7parede().lidas]))));
    await page.keyboard.press('e');
  };
  return { grava, cx, page, i, est, quadros, ate, vai, giz, ndc, risca, encosta, foto, aviso, joga, reve: (n) => void (i = n) };
}
const fimDe = (id) => [(id) => window.__mdd.fim()?.id === id, id, 300000]; // (numa máquina cheia o relógio do jogo anda devagar)

// as linhas seguidas (0-2, 2-6, 6-8) numa passada só, como a mão faz
const juntas = (ls) => ls.reduce((a, [p, q]) => (a.length && a.at(-1).at(-1) === p ? (a.at(-1).push(q), a) : [...a, [p, q]]), []);
const CASOS = {
  // CONFIRMADO, à mão livre; a parede espera enquanto o giz está na mão
  async conf() {
    const j = await abre();
    ok(await j.page.evaluate(() => !!window.__mdd.flags().parede7), 'ao entrar, o marco `parede7`');
    await j.giz(true);
    await j.risca(0, 'conf');
    ok((await j.est()).lidas[0] === 'conf', 'à mão livre, a casa lê CONFIRMADO');
    await j.page.waitForTimeout(3000);
    ok((await j.est()).fase === 'livre', 'com o giz na mão, a parede espera');
    await j.foto('conf');
    if (fail) console.log('  ', JSON.stringify(await j.est()));
    // guardar o giz, recuar para ler, atirar o dado e recolhê-lo: nada disso responde
    await j.giz(false);
    await j.vai(0, 1.6, 4);
    await j.page.waitForTimeout(3000);
    const q = await j.est();
    ok(q.fase === 'livre' && q.lidas[0] === 'conf' && q.pend, 'guardado o giz e quatro metros atrás, a frase continua à espera');
    await j.vai(0, 1.6, 2);
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar'), 'perto da parede, com o dado na mão, o aviso «Gravar»');
    await j.page.keyboard.press('Space');
    ok(await j.ate(() => window.__mdd.state().dieState !== 'hand'), 'o Espaço atira o dado, não grava');
    ok(await j.ate(() => window.__mdd.state().dieState === 'rest' && window.__mdd.hud().prompt !== 'Gravar'), 'com o dado lá fora, a tecla de agir é a de o recolher');
    await j.page.keyboard.press('e');
    ok(await j.ate(() => window.__mdd.state().dieState === 'hand'), 'e recolhe-o');
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas[0] === 'conf', 'e a frase continua à espera');
    await j.grava();
    ok(await j.ate(() => window.__c7parede().fase === 'le' || window.__mdd.fim(), null, 120000), '«Gravar», e a parede lê');
    ok(await j.ate(...fimDe('conf')), 'o final CUMPRIR começa');
    await j.cx.close();
  },
  // NÃO, na lousa-painel, com o mouse: sair dela não responde; «Gravar», fora dela, sim
  async nao() {
    const j = await abre();
    await j.giz(true);
    const c = (await j.est()).casas[0];
    await j.vai(c[0], c[1]);
    ok(await j.aviso(), 'com o giz na mão e a mira na casa, o aviso «Escrever»');
    await j.page.keyboard.press('e');
    ok(await j.ate(() => window.__c7parede().aberta === 0, null, 120000), 'E abre a lousa-painel');
    await j.ate(() => window.__mdd.painel().k >= 1);
    const q = g('atravessar');
    const clica = async (k) => {
      await j.page.mouse.click(...(await j.page.evaluate((k) => window.__mdd.painel().tela(k), k)));
      await j.quadros(4);
    };
    const [[a, b], [d, e]] = q.l;
    await clica(a), await clica(b), await clica(b); // (duas vezes na mesma: larga o fio, com o ponto dela)
    await clica(d), await clica(e);
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'atravessar', null, 120000), 'ligadas as covinhas, a casa lê NÃO');
    await j.foto('nao_painel');
    ok((await j.est()).fase === 'livre', 'com o painel aberto, a parede espera');
    await j.page.keyboard.press('e');
    await j.ate(() => window.__c7parede().aberta === -1);
    await j.page.waitForTimeout(3000);
    ok((await j.est()).fase === 'livre', 'sair da lousa não responde: a parede espera');
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'o aviso passa a «Gravar»');
    await j.page.keyboard.press('e');
    ok(await j.ate(...fimDe('nao')), 'gravado, a parede lê, e o final ABSOLVER começa');
    await j.cx.close();
  },
  // DE NOVO, no painel com o controle; e no painel com o dedo
  async denovo() {
    for (const como of ['controle', 'toque']) {
      const j = await abre({ toque: como === 'toque' });
      const c = (await j.est()).casas[0];
      const q = g('denovo');
      // a ordem dos toques: as linhas em sequência (0-2, 2-6, 6-8)
      const passos = [q.l[0][0], ...q.l.map((l) => l[1])];
      if (como === 'controle') {
        const bt = async (b) => {
          await j.page.evaluate((b) => void (window.__pad.b[b] = 1), b);
          await j.quadros(3);
          await j.page.evaluate((b) => void (window.__pad.b[b] = 0), b);
          await j.quadros(3);
        };
        await j.page.evaluate(() => { window.__pad.on = true; window.dispatchEvent(new Event('gamepadconnected')); });
        await j.page.waitForTimeout(400);
        await j.vai(c[0], c[1]);
        await bt(2); // X: o giz
        ok(await j.ate(() => window.__mdd.state().tool === 'chalk', null, 120000), 'controle: X traz o giz');
        await j.aviso();
        await bt(0); // A: Escrever
        ok(await j.ate(() => window.__c7parede().aberta === 0, null, 120000), 'controle: A abre a lousa-painel');
        await j.ate(() => window.__mdd.painel().k >= 1);
        // (a olhar para o anel, como quem joga: anda uma covinha, vê onde está, anda outra)
        const onde = () => j.page.evaluate(() => window.__mdd.painel().foco);
        const foco = async (k) => {
          for (let v = 0; v < 30; v++) {
            const f = await onde();
            if (f === k) return;
            if (f < 0 || f > 8) await bt(f === 9 ? 13 : f === 10 ? 14 : f === 11 ? 12 : 15);
            else if (Math.floor(f / 3) !== Math.floor(k / 3)) await bt(f < k ? 13 : 12);
            else await bt(f < k ? 15 : 14);
          }
        };
        for (const k of passos) await foco(k), await bt(0);
        const leu = await j.ate(() => window.__c7parede().lidas[0] === 'denovo', null, 120000);
        ok(leu, 'controle: com o direcional e A, a casa lê DE NOVO' + (leu ? '' : ' ' + JSON.stringify((await j.est()).ligs)));
        await bt(2); // X: grava
      } else {
        // (Pedro, 26/12: «no celular, clicar na lousa para ativar ela não funciona»: aqui toca-se SEMPRE na tela, nunca na função) o botão, o próprio aviso e a lousa, com o giz e com o dado
        const aberta = () => j.ate(() => window.__c7parede().aberta === 0 && window.__mdd.painel().k >= 1, null, 120000);
        const sai = async () => {
          const v = await j.page.locator('.touchbtns button[aria-label="Voltar"]').first().boundingBox({ timeout: 60000 });
          await j.page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2);
          await j.ate(() => window.__c7parede().aberta === -1 && !window.__mdd.painel().k);
        };
        const noMeio = async (sel) => {
          const v = await j.page.locator(sel).first().boundingBox({ timeout: 60000 });
          await j.page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2);
        };
        await j.vai(c[0], c[1]);
        await j.quadros(6);
        const { width: W, height: H } = j.page.viewportSize();
        const naLousa = async () => {
          const [[x, y]] = await j.ndc([[c[0] + 0.05, c[1] - 0.05]]);
          await j.page.touchscreen.tap(((x + 1) / 2) * W, ((1 - y) / 2) * H);
        };
        await naLousa();
        ok(await aberta(), 'toque: com o dado na mão, tocar na lousa abre-a');
        ok((await j.page.evaluate(() => window.__mdd.state().tool)) === 'chalk', 'e o giz vem à mão');
        await sai();
        await j.aviso();
        await naLousa();
        ok(await aberta(), 'toque: com o giz na mão, tocar na lousa abre-a');
        ok((await j.est()).ligs[0].linhas.length + (await j.est()).ligs[0].pontos.length === 0, 'e o toque não deixou risco nenhum');
        await sai();
        await j.aviso();
        await j.foto('toque_aviso');
        await noMeio('.touchbtns button.main');
        ok(await aberta(), 'toque: com o giz na mão, o botão AGIR abre a lousa');
        await sai();
        await j.aviso();
        await noMeio('.prompt');
        ok(await aberta(), 'toque: o próprio aviso «Escrever» também');
        for (const k of passos) {
          await j.page.touchscreen.tap(...(await j.page.evaluate((k) => window.__mdd.painel().tela(k), k)));
          await j.quadros(4);
        }
        await j.foto('denovo_toque');
        const leu = await j.ate(() => window.__c7parede().lidas[0] === 'denovo', null, 120000);
        ok(leu, 'toque: com o dedo, a casa lê DE NOVO' + (leu ? '' : ' ' + JSON.stringify((await j.est()).ligs)));
        const v = await j.page.locator('.touchbtns button[aria-label="Gravar"]').first().boundingBox({ timeout: 60000 });
        await j.page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2);
      }
      ok(await j.ate(...fimDe('denovo')), `${como}: «Gravar», e o final REPETIR começa`);
      await j.cx.close();
    }
  },
  // LANÇAR CASA (e com CONFIRMADO por hábito), com as 21; e LANÇAR sem uma delas, desbota
  async lancar() {
    for (const [n, frase, quer] of [[GEMAS.length - 1, ['ir', 'dado'], 'desbota'], [GEMAS.length, ['ir', 'dado', 'sala', 'muitos', 'conf'], 'lancar']]) {
      const j = await abre({ gemas: GEMAS.slice(0, n) });
      await j.giz(true);
      if (n < GEMAS.length) ok((await j.est()).nascidas === 0 && (await j.encosta(-1.7, 0.7)), 'sem as 21, a pedra de baixo é lisa; onde o giz encosta, nasce uma casa');
      else ok((await j.est()).nascidas === 2, 'com as 21, duas casas já esperam embaixo');
      for (let k = 0; k < frase.length; k++) {
        await j.risca(k + 1, frase[k]);
        const q = await j.est();
        if (!ok(q.lidas[k + 1] === frase[k] && q.nascidas === Math.max(k + 2, n < GEMAS.length ? 0 : 2), `a casa ${k + 1} lê ${frase[k]}, e há mais uma à frente (${q.nascidas})`)) console.log(JSON.stringify(q.lidas), q.soltos);
      }
      await j.vai(0, 1.1, 3);
      await j.page.waitForTimeout(400);
      await j.foto('lancar');
      await j.grava();
      if (quer === 'lancar') ok(await j.ate(...fimDe('lancar')), `com as ${n} gemas, e CONFIRMADO por hábito: o final começa`);
      else {
        ok(await j.ate(() => window.__c7parede().fase === 'cai', null, 120000), `com ${n} gemas, a mesma frase desbota`);
        ok(await j.ate(() => { const q = window.__c7parede(); return q.fase === 'livre' && !q.nascidas && !q.graos; }, null, 120000), 'e a parede fica lisa');
        ok(await j.page.evaluate(() => !window.__mdd.fim()), 'sem final nenhum');
      }
      await j.cx.close();
    }
  },
  // A PERGUNTA: antes de ele baixar o giz; a primeira vez com o pensamento, a segunda mais curta
  async pergunta() {
    const j = await abre();
    await j.giz(true);
    const vez = async (k) => {
      const n = (await j.est()).maos;
      await j.risca(k, 'perg');
      const t0 = Date.now();
      ok(await j.ate((n) => window.__c7parede().maos === n + 1, n, 120000), 'com o giz ainda na mão, a mão dela desce');
      if (!n) ok(await j.ate(() => document.body.innerText.includes('Não pesa nada'), null, 120000), 'da primeira vez, o pensamento');
      ok(await j.ate(() => window.__c7parede().fase === 'livre', null, 120000), 'e abre os dedos');
      const q = await j.est();
      ok(q.lidas[k] === null && !q.graos, 'a casa fica vazia');
      return Date.now() - t0;
    };
    const a = await vez(0);
    ok(await j.page.evaluate(() => !!window.__mdd.flags().pergunta7), 'e o marco `pergunta7`');
    const b = await vez(0);
    ok(b < a - 1500, `a segunda é mais curta (${(a / 1000).toFixed(1)} s, depois ${(b / 1000).toFixed(1)} s, com o tempo de reparar)`);
    ok(await j.encosta(-1.5, 0.7), 'embaixo, a fila nasce');
    await vez(1);
    await j.risca(0, 'denovo');
    if (!ok((await j.est()).lidas[0] === 'denovo', 'logo a seguir pode escrever outra coisa')) (await j.foto('pergunta'), console.log(JSON.stringify(await j.est())));
    // DE NOVO em cima, com «Gravar» à vista, e a PERGUNTA embaixo: a tecla no mesmo instante em que ela se fecha, e com a mão dela no giz, não grava o que sobra
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar'), 'com DE NOVO em cima, «Gravar» está à vista');
    ok(await j.encosta(-1.5, 0.7), 'embaixo, outra casa');
    const c = (await j.est()).casas[1];
    await j.vai(c[0], c[1] + 0.5, 1.9); // (a mira por cima da casa, na pedra: o aviso é «Gravar», e a casa está na tela)
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar'), 'e «Gravar» continua à vista');
    const ts = desenhar(g('perg'), CASA7.s, CASA7.f).map(([u, v]) => [c[0] + u, c[1] + v]).reduce((a, p) => (a.length && Math.hypot(p[0] - a.at(-1).at(-1)[0], p[1] - a.at(-1).at(-1)[1]) < 0.05 ? a.at(-1).push(p) : a.push([p]), a), []);
    const ns = [];
    for (const t of ts) ns.push(await j.ndc(t));
    const r = await j.page.evaluate(async (ns) => {
      const E = () => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { key: 'e', code: 'KeyE', bubbles: true })); };
      const quadro = () => new Promise((f) => requestAnimationFrame(f));
      const antes = window.__mdd.hud().prompt;
      const n = window.__c7parede().maos;
      for (const t of ns) window.__mdd.stroke(t);
      E();
      const t0 = performance.now();
      while (window.__c7parede().maos === n && performance.now() - t0 < 120000) await quadro();
      let visto = 0;
      while (window.__c7parede().fase === 'mao' && performance.now() - t0 < 240000) E(), await quadro(), window.__c7parede().fase === 'mao' && window.__mdd.hud().prompt === 'Gravar' && visto++;
      return { antes, maos: window.__c7parede().maos - n, visto };
    }, ns);
    ok(r.maos === 1 && r.antes === 'Gravar', `a tecla no instante em que a PERGUNTA se fecha: a mão dela desce (o aviso era ${r.antes})`);
    ok(r.visto <= 1, `com a mão dela no giz, «Gravar» não está à vista (${r.visto})`);
    await j.page.waitForTimeout(3000);
    const w = await j.est();
    ok(w.fase === 'livre' && w.lidas[0] === 'denovo' && w.lidas.slice(1).every((x) => x === null) && !(await j.page.evaluate(() => window.__mdd.fim())), `ela apagou só a PERGUNTA; DE NOVO fica, à espera (${w.fase}, ${w.lidas.slice(0, 3)})`);
    await j.grava();
    ok(await j.ate(...fimDe('denovo')), 'e só «Gravar», outra vez, dá o final');
    await j.cx.close();
  },
  // DESBOTAR: outra marca, um risco solto, recuar um passo, sair a meio; e o dado quica com o NÃO
  async desbota() {
    const j = await abre();
    const lisa = () => j.ate(() => { const q = window.__c7parede(); return q.fase === 'livre' && !q.graos && !q.pend && q.lidas.every((x) => x === null) && !q.soltos; }, null, 120000);
    // (no relógio da sala) quanto levou a ler, e quanto a cair
    const tempo = async () => {
      const t = (await j.est()).tempos.slice(-3);
      return t.map((q) => q[0]).join() === 'le,cai,lisa' ? [t[1][1] - t[0][1], t[2][1] - t[1][1]] : [0, 0];
    };
    await j.giz(true);
    await j.risca(0, 'boato');
    ok((await j.est()).lidas[0] === 'boato', 'a casa lê BOATO');
    const c = (await j.est()).casas[0];
    await j.vai(c[0], 1.6, 2.8);
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas[0] === 'boato', 'um passo atrás, com o giz na mão: a parede espera');
    await j.grava();
    ok(await j.ate(() => window.__c7parede().fase === 'cai', null, 120000), '«Gravar», e BOATO desbota');
    await j.foto('desbota');
    ok(await lisa(), 'a casa volta a estar vazia');
    const t1 = await tempo();
    await j.giz(true);
    await j.risca(0, 'mem');
    await j.grava();
    await j.ate(() => window.__c7parede().fase === 'cai', null, 120000);
    ok(await lisa(), 'MEMÓRIA desbota');
    const t2 = await tempo();
    const dif = Math.max(Math.abs(t1[0] - t2[0]), Math.abs(t1[1] - t2[1]));
    ok(t1[0] > 2 && dif < 0.6, `no mesmo tempo (a ler e o segundo de nada: ${t1[0].toFixed(1)} e ${t2[0].toFixed(1)} s; a cair: ${t1[1].toFixed(1)} e ${t2[1].toFixed(1)} s)`);
    // um risco solto, ao lado da frase
    await j.giz(true);
    await j.vai(-4.5, 1.7);
    await j.quadros(5);
    await j.page.evaluate((n) => window.__mdd.stroke(n), await j.ndc([[-4.8, 1.6], [-4.7, 1.7], [-4.6, 1.8], [-4.4, 1.6]]));
    ok(await j.ate(() => window.__c7parede().soltos > 3, null, 120000), 'um risco solto fica na pedra');
    await j.grava();
    ok(await lisa(), 'e desbota');
    // sair a meio
    await j.giz(true);
    await j.risca(0, 'conf');
    await j.page.evaluate((i) => window.__mdd.placeIn(i - 1, 0, 0, 0, 0, 0), j.i);
    ok(await lisa(), 'quem escreve e sai sem gravar: desbota atrás dele');
    ok(await j.page.evaluate(() => !window.__mdd.fim()), 'e não há final');
    // o dado, com o NÃO, na casa e na frase
    await j.giz(false);
    // (na casa, de mais longe: a menos de 3,2 m, com a mira nela, a ação abre a lousa, também com o dado na mão)
    for (const [x, y, longe] of [[c[0], c[1], 3.9], [-1.2, 1.62, 2.5]]) {
      await j.vai(x, y, longe);
      await j.page.waitForTimeout(500);
      await j.page.keyboard.press('6');
      await j.page.waitForTimeout(400);
      await j.page.evaluate(() => window.__mdd.act()); // (arremessa)
      const voou = await j.ate(() => window.__mdd.state().dieState !== 'hand', null, 120000);
      const parou = await j.ate(() => window.__mdd.state().dieState === 'rest', null, 120000);
      const d = await j.page.evaluate(() => ({ y: window.__mdd.state().die[1], cravado: window.__nao?.().dado ?? null, face: window.__mdd.state().face }));
      ok(voou && parou && !d.cravado && d.y < 0.6 && d.face === 6, `o dado, com o NÃO, quica e cai ao chão (${JSON.stringify(d)})`);
      await j.page.evaluate(() => window.__mdd.act()); // (recolhe)
      await j.ate(() => window.__mdd.state().dieState === 'hand', null, 120000);
    }
    // (o link de teste recomeça os marcos: dá-se o do final, sai-se e entra-se)
    await j.page.evaluate(async () => (await import('/src/story/progress.ts')).progress.set('fimconf'));
    await j.page.evaluate((i) => window.__mdd.placeIn(i - 1, 0, 0, 0, 0, 0), j.i);
    await j.quadros(4);
    await j.vai(0, 1.6, 4);
    await j.quadros(4);
    ok(await j.page.evaluate(() => { let v = null; window.__mdd.three().scene.traverse((o) => o.name === 'monte-conf' && (v = o.visible)); return v; }), 'com um final já visto, há um montinho de pó');
    await j.cx.close();
  },
  // O DEDO (o giz contínuo de verdade, a arrastar): embaixo, o risco pára onde a casa nasce; na casa, a mão levanta-se entre os traços e a parede espera; guardar o giz não responde: responde o aviso «Gravar»
  async dedo() {
    const j = await abre({ toque: true });
    const cdp = await j.cx.newCDPSession(j.page);
    const { width: W, height: H } = j.page.viewportSize();
    const arrasta = async (pts) => {
      const n = (await j.ndc(pts)).map(([x, y]) => ({ x: ((x + 1) / 2) * W, y: ((1 - y) / 2) * H, id: 1 }));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [n[0]] });
      await j.quadros(2);
      for (const p of n.slice(1)) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] });
        await j.quadros(1);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await j.quadros(3);
    };
    const linha = ([x0, y0], [x1, y1]) => Array.from({ length: 9 }, (_, k) => [x0 + ((x1 - x0) * k) / 8, y0 + ((y1 - y0) * k) / 8]);
    await j.giz(true);
    await j.vai(-1.5, 0.8);
    await j.quadros(6);
    await arrasta(linha([-1.5, 0.75], [-1.0, 0.75]));
    ok(await j.ate(() => window.__c7parede().nascidas === 1), 'dedo: onde o giz encosta, nasce uma casa');
    const q0 = await j.est();
    ok(q0.lidas[1] === null && !q0.soltos && !q0.pend, 'e o risco que a fez nascer pára ali: a casa nasce vazia');
    const c = q0.casas[0];
    await j.vai(c[0], c[1], 1.5);
    await j.quadros(6);
    const s = CASA7.s;
    await arrasta(linha([c[0] - s, c[1] + 0.012], [c[0] + s, c[1] - 0.012]));
    await arrasta(Array.from({ length: 12 }, (_, k) => [c[0] + 0.004 + 0.022 * Math.cos(k), c[1] + 0.022 * Math.sin(k)]));
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'conf'), 'uma linha e um rabisco no meio, com o dedo: a casa lê CONFIRMADO');
    await j.foto('dedo');
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre', 'com o giz na mão e o dedo no ar, a parede espera');
    const b = await j.page.locator('.soap-swap').first().boundingBox({ timeout: 60000 });
    await j.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    ok(await j.ate(() => window.__mdd.state().tool === 'die'), 'o botão dele guarda o giz');
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas[0] === 'conf', 'guardado o giz, a frase continua à espera');
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar'), 'e o aviso «Gravar» está à vista');
    const at = j.page.locator('.touchbtns .btn-throw').first();
    ok((await at.innerText()).trim() !== 'Gravar' && /remessar|hrow/i.test((await at.getAttribute('aria-label')) ?? ''), `o botão de baixo continua a ser o de arremessar (${await at.getAttribute('aria-label')})`);
    const p = await j.page.locator('.prompt').first().boundingBox({ timeout: 60000 });
    await j.page.touchscreen.tap(p.x + p.width / 2, p.y + p.height / 2);
    ok(await j.ate(...fimDe('conf')), 'tocar nele: a parede lê, e o final começa');
    await j.cx.close();
  },
  // LANÇAR casa a casa na lousa-painel, com o link que dá as 21 (&gemas=21): sair de uma lousa de baixo não faz a parede ler o que ainda está a meio
  async lousa() {
    const j = await abre({ link: '&gemas=21' });
    ok((await j.est()).gemas === true, 'o link dá as 21 gemas');
    await j.giz(true);
    ok((await j.est()).nascidas === 2, 'duas casas já esperam embaixo');
    const L = [9, 10, 11, 12];
    const dois = (l) => l.flatMap((k) => [k, k]);
    const passos = [['ir', [3, 1, 5, 5, 1, 7]], ['dado', [...L, ...dois([0, 2, 4, 6, 8])]]];
    // uma lousa só, com as duas casas: abre-se por qualquer uma, e o giz passa de uma à outra
    const c = (await j.est()).casas[2];
    await j.vai(c[0], c[1]);
    await j.aviso();
    await j.page.keyboard.press('e');
    if (!ok(await j.ate(() => window.__c7parede().aberta === 2 && window.__c7parede().vis.join() === '1,2'), 'E abre a lousa com as duas casas')) return void console.log(JSON.stringify(await j.est()));
    await j.ate(() => window.__mdd.painel().k >= 1);
    const toca = async (n, k) => {
      const p = await j.page.evaluate((k) => window.__mdd.painel().tela(k), n * 13 + k);
      if (!(p[0] > 8 && p[1] > 8 && p[0] < j.page.viewportSize().width - 8 && p[1] < j.page.viewportSize().height - 8)) ok(false, `o ponto ${k} da casa ${n + 1} cabe na tela (${p.map(Math.round)})`);
      await j.page.mouse.click(...p);
      await j.quadros(3);
    };
    for (const [n, [id, ks]] of passos.entries()) {
      for (const k of ks) await toca(n, k);
      const leu = await j.ate(([k, id]) => window.__c7parede().lidas[k] === id, [n + 1, id], 20000);
      ok(leu, `a casa ${n + 1} lê ${id}` + (leu ? '' : ' ' + JSON.stringify((await j.est()).ligs)));
    }
    await j.foto('lousa_painel');
    // sair e voltar não perde nada nem responde
    await j.page.keyboard.press('e');
    await j.ate(() => window.__c7parede().aberta === -1);
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas.slice(1, 3).join() === 'ir,dado', 'fechada a lousa, a parede espera, com as duas palavras');
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'e o aviso é «Gravar»');
    await j.foto('lousa');
    await j.page.keyboard.press('e');
    ok(await j.ate(...fimDe('lancar')), '«Gravar», e o final secreto começa');
    await j.cx.close();
  },
  // O RATO PRESO, a arrastar o giz de verdade, como no PC: o olhar anda com ele. DE NOVO na casa de cima; depois LANÇAR embaixo, com as 21 e sem CONFIRMADO
  async rato() {
    for (const [frase, gemas, id] of [[['denovo'], [], 'denovo'], [['ir', 'dado'], GEMAS, 'lancar']]) {
      const j = await abre({ gemas });
      const { width: W, height: H } = j.page.viewportSize();
      await j.vai(0, 1.6);
      await j.page.mouse.click(W / 2, H / 2);
      if (!ok(await j.ate(() => !!document.pointerLockElement), 'o primeiro clique prende o rato')) return;
      await j.page.keyboard.press('Tab');
      ok(await j.ate(() => window.__mdd.state().tool === 'chalk'), 'Tab: o giz na mão');
      const manda = (tipo, x = 0, y = 0) => j.page.evaluate(([t, x, y]) => window.__mdd.three().renderer.domElement.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'mouse', pointerId: 1, button: 0, movementX: x, movementY: y })), [tipo, x, y]);
      // leva o meio da tela até ao ponto da parede (o rato anda o que falta, até lá chegar)
      const leva = async ([x, y]) => {
        for (let t = 0; t < 12; t++) {
          const [n] = await j.ndc([[x, y]]);
          const [a, b] = await j.page.evaluate(([n]) => { const c = window.__mdd.three().camera; const t = Math.tan((c.fov * Math.PI) / 360); return [Math.atan(n[0] * t * c.aspect), Math.atan(n[1] * t)]; }, [n]);
          if (Math.hypot(a, b) < 0.005) return;
          await manda('pointermove', a / 0.0022, -b / 0.0022);
          await j.quadros(2);
        }
      };
      const traco = async (pts) => {
        await leva(pts[0]);
        await manda('pointerdown');
        await j.quadros(2);
        for (let q = 1; q < pts.length; q++) {
          const [[ax, ay], [bx, by]] = [pts[q - 1], pts[q]];
          const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.08));
          for (let k = 1; k <= n; k++) await leva([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
        }
        await manda('pointerup');
        await j.quadros(3);
      };
      const { s: S, f: F } = CASA7;
      const cel = (k) => [((k % 3) - 1) * S, (1 - Math.floor(k / 3)) * S];
      const treme = () => (acaso() - 0.5) * 0.016;
      const escreve = async (k, w) => {
        const c = (await j.est()).casas[k];
        await j.vai(c[0], c[1], 1.6);
        await j.quadros(4);
        const q = g(w);
        const quadro = (r) => [[-r, r], [r, r], [r, -r], [-r, -r], [-r, r]];
        const ts = [...(q.F === 'full' ? [quadro(F)] : []), ...juntas(q.l ?? []).map((l) => l.map(cel))];
        const pontas = new Set((q.l ?? []).flat());
        for (const p of q.p) if (!pontas.has(p)) ts.push([cel(p), [cel(p)[0] + 0.018, cel(p)[1] + 0.012], [cel(p)[0] - 0.012, cel(p)[1] - 0.012]]);
        for (const t of ts) await traco(t.map(([u, v]) => [c[0] + u + treme(), c[1] + v + treme()]));
        const leu = await j.ate(([k, w]) => window.__c7parede().lidas[k] === w, [k, w], 20000);
        ok(leu, `rato: a casa ${k ? `${k} da fila` : 'de cima'} lê ${w}` + (leu ? '' : ` (leu «${(await j.est()).lidas[k]}»)`));
      };
      if (frase.length === 1) await escreve(0, frase[0]);
      else {
        for (let k = 0; k < frase.length; k++) await escreve(k + 1, frase[k]);
      }
      await j.foto(`rato_${id}`);
      ok((await j.est()).fase === 'livre', 'com o giz na mão, a parede espera');
      await j.page.keyboard.press('Tab');
      await j.page.waitForTimeout(2000);
      ok((await j.est()).fase === 'livre', 'guardado o giz, também');
      await j.grava();
      ok(await j.ate(...fimDe(id)), `«Gravar», e o final começa (${id}${gemas.length ? `, com as ${gemas.length} e sem CONFIRMADO` : ''})`);
      await j.cx.close();
    }
  },
  // SEM QUERER, no PC: E, E a fechar a lousa; o caderno a meio da frase; um cisco na casa de cima; e quem volta com a 21ª gema
  async semquerer() {
    const j = await abre({ gemas: GEMAS.slice(0, -1) });
    const NAO = [1, 7, 7, 2, 6];
    const abreLousa = async () => {
      const c = (await j.est()).casas[0];
      await j.vai(c[0], c[1]);
      await j.aviso();
      await j.page.keyboard.press('e');
      const foi = await j.ate(() => window.__c7parede().aberta === 0 && window.__mdd.painel().k >= 1);
      return foi;
    };
    await j.giz(true);
    ok(await abreLousa(), 'a lousa abre-se');
    for (const k of NAO) {
      await j.page.mouse.click(...(await j.page.evaluate((k) => window.__mdd.painel().tela(k), k)));
      await j.quadros(4);
    }
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'atravessar'), 'NÃO, na casa de cima');
    // cinco E seguidos, um a cada quadro ou dois, até a câmera voltar ao lugar e um pouco depois: nenhum grava
    const r = await j.page.evaluate(async () => {
      const e = (t) => window.dispatchEvent(new KeyboardEvent(t, { key: 'e', code: 'KeyE', bubbles: true }));
      const quadro = () => new Promise((f) => requestAnimationFrame(f));
      e('keydown'), e('keyup');
      const v = [];
      const t0 = performance.now();
      while (window.__mdd.painel().k > 0 && performance.now() - t0 < 60000) await quadro();
      for (let n = 0; n < 2; n++) e('keydown'), e('keyup'), await quadro(), v.push([window.__c7parede().fase, window.__mdd.hud().prompt]);
      return v;
    });
    ok(r.every(([f, p]) => f === 'livre' && p !== 'Gravar'), `E, E, E ao fechar a lousa não grava (${JSON.stringify(r)})`);
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'um instante depois, o aviso «Gravar»');
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas[0] === 'atravessar', 'e a parede continua à espera');
    // o caderno a meio da frase (para ver como se escreve uma palavra)
    await j.page.keyboard.press('j');
    ok(await j.ate(() => window.__mdd.gemState().book), 'o caderno abre-se');
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre', 'com o caderno na mão, a parede espera');
    await j.page.keyboard.press('j');
    ok(await j.ate(() => !window.__mdd.gemState().book), 'e fecha-se');
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas[0] === 'atravessar', 'fechado o caderno, também');
    // sai, junta a que falta, e volta: as duas casas esperam
    await j.page.evaluate((i) => window.__mdd.placeIn(i - 1, 0, 0, 0, 0, 0), j.i);
    await j.quadros(6);
    await j.page.evaluate(async (g) => (await import('/src/story/diary.ts')).diary.addGem(g), GEMAS.at(-1));
    await j.vai(0, 1.6, 3);
    await j.quadros(6);
    const q = await j.est();
    ok(q.gemas && q.nascidas === 2 && q.lidas.every((x) => x === null), `quem volta com a 21ª encontra as duas casas, vazias (${q.nascidas})`);
    // um toque só na casa de cima não estraga LANÇAR embaixo
    await j.giz(true);
    const c = q.casas[0];
    await j.vai(c[0], c[1]);
    await j.quadros(5);
    await j.page.evaluate((n) => window.__mdd.stroke(n), await j.ndc([[c[0] + 0.12, c[1] - 0.1]]));
    await j.quadros(12);
    await j.risca(1, 'ir');
    await j.risca(2, 'dado');
    const w = await j.est();
    ok(w.lidas[0] === null && w.lidas[1] === 'ir' && w.lidas[2] === 'dado', `um toque na casa de cima, e LANÇAR embaixo (${w.lidas.slice(0, 3)})`);
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'o aviso «Gravar»');
    await j.page.keyboard.press('e');
    ok(await j.ate(...fimDe('lancar')), 'e o final secreto começa');
    await j.cx.close();
  },
  // SEM QUERER, no dedo: dois toques em «Voltar» não gravam; tocar num símbolo feito reabre a casa, e troca-se
  async semquererdedo() {
    const j = await abre({ toque: true });
    const { width: W, height: H } = j.page.viewportSize();
    const c = (await j.est()).casas[0];
    const naLousa = async () => {
      const [[x, y]] = await j.ndc([[c[0] + 0.05, c[1] - 0.05]]);
      await j.page.touchscreen.tap(((x + 1) / 2) * W, ((1 - y) / 2) * H);
      return j.ate(() => window.__c7parede().aberta === 0 && window.__mdd.painel().k >= 1);
    };
    const toca = async (ks) => {
      for (const k of ks) await j.page.touchscreen.tap(...(await j.page.evaluate((k) => window.__mdd.painel().tela(k), k))), await j.quadros(4);
    };
    await j.vai(c[0], c[1]);
    await j.quadros(6);
    ok(await naLousa(), 'dedo: a lousa abre-se');
    await toca([1, 7, 7, 2, 6]);
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'atravessar'), 'NÃO');
    const v = await j.page.locator('.touchbtns button[aria-label="Voltar"]').first().boundingBox({ timeout: 60000 });
    const [vx, vy] = [v.x + v.width / 2, v.y + v.height / 2];
    // o segundo toque, logo que a lousa se fecha, no que estiver nesse sítio da tela
    const r = await j.page.evaluate(async ([x, y]) => {
      const toque = () => document.elementFromPoint(x, y)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 5, clientX: x, clientY: y }));
      const solta = () => document.elementFromPoint(x, y)?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 5, clientX: x, clientY: y }));
      toque(), solta();
      const t0 = performance.now();
      while (window.__mdd.painel().k > 0 && performance.now() - t0 < 60000) await new Promise((f) => requestAnimationFrame(f));
      const e = document.elementFromPoint(x, y);
      toque(), solta();
      return [e?.closest('button')?.getAttribute('aria-label') ?? null, window.__c7parede().fase];
    }, [vx, vy]);
    await j.quadros(4);
    ok(r[0] !== 'Gravar' && (await j.est()).fase === 'livre', `dois toques em «Voltar» não gravam (no lugar dele: ${r[0]})`);
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'um instante depois, «Gravar»');
    ok((await j.est()).lidas[0] === 'atravessar', 'e o NÃO continua lá');
    const f = await j.page.locator('.touchbtns button[aria-label="Gravar"]').first().boundingBox({ timeout: 60000 });
    ok(f.y + f.height < v.y - v.height * 0.9, `fora da lousa, «Gravar» também fica longe do sítio de «Voltar» (${Math.round(v.y - f.y - f.height)} px)`);
    if (FOTOS) await j.page.screenshot({ path: `${FOTOS}/c7_foradalousa.png`, timeout: 120000 });
    ok(await naLousa(), 'tocar no símbolo feito reabre a casa');
    await toca([1, 7, 7, 2, 6, 6, 7, 7, 6, 6]);
    ok(await j.ate(() => window.__c7parede().lidas[0] === null), 'os mesmos toques apagam-no');
    await toca([0, 2, 6, 8]);
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'denovo'), 'e escreve-se DE NOVO');
    const b = await j.page.locator('.touchbtns button[aria-label="Gravar"]').first().boundingBox({ timeout: 60000 });
    ok(v.y - (b.y + b.height) >= v.height, `entre «Gravar» e «Voltar» cabe um botão inteiro (${Math.round(v.y - b.y - b.height)} px, para ${Math.round(v.height)})`);
    if (FOTOS) await j.page.screenshot({ path: `${FOTOS}/c7_semquererdedo.png`, timeout: 120000 });
    await j.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    ok(await j.ate(...fimDe('denovo')), '«Gravar», e o final começa');
    await j.cx.close();
  },
  // A VOLTA: um jogo salvo de verdade. Cada final, pulado com a tecla; o cartão, os créditos; «Continuar»: a parede com a casa vazia, os montinhos dos finais vistos, e mais nada mudado; e o seguinte
  async volta() {
    const j = await abre({ salvo: true, titulo: true, gemas: GEMAS });
    const continua = async () => {
      if (!(await j.ate(() => window.__mdd?.boot && window.__mdd.boot().mode === 'title', null, 300000)))
        return void ok(false, 'a tela inicial não chegou: ' + (await Promise.race([j.page.evaluate(() => JSON.stringify({ boot: window.__mdd?.boot?.() ?? null, texto: document.body.innerText.slice(0, 300), erro: localStorage['mdd-erro'], guarda: localStorage['mdd-bootguard'], url: location.href, pronto: document.readyState, visto: document.visibilityState })), new Promise((f) => setTimeout(() => f('a página não responde'), 20000))])));
      const b = j.page.getByRole('button', { name: 'Continuar' }).first();
      await b.waitFor({ state: 'visible', timeout: 400000 });
      for (let k = 0; k < 8; k++) {
        await b.click({ timeout: 60000, force: true }).catch(() => {});
        if (await j.ate(() => window.__mdd?.boot && window.__mdd.boot().mode !== 'title', null, 30000)) break;
      }
      await j.joga();
    };
    const salvo = () => j.page.evaluate(() => ({ meta: JSON.parse(localStorage['mdd-slot1-meta']), prog: JSON.parse(localStorage['mdd-slot1-progress']), diario: JSON.parse(localStorage['mdd-slot1-diary']) }));
    const montes = () => j.page.evaluate(() => { const v = {}; window.__mdd.rooms(); window.__mdd.three().scene.traverse((o) => { if (/^monte-/.test(o.name)) v[o.name.slice(6)] = o.visible; }); return Object.keys(v).filter((k) => v[k]).sort(); });
    await continua();
    const sala = () => j.page.evaluate(() => window.__mdd.rooms()[window.__mdd.state().room].n.replace(/^Sala \d+ · /, ''));
    ok((await sala()) === 'A Parede Lisa', '«Continuar» de um jogo salvo: diante da parede');
    const vistos = [];
    for (const id of (opt('--finais') ?? 'conf,nao,denovo,lancar').split(',')) {
      await j.quadros(20);
      const antes = await salvo();
      j.reve(await j.page.evaluate(() => window.__mdd.state().room));
      await j.giz(true);
      if (id === 'lancar') {
        for (const [k, w] of ['ir', 'dado', 'sala', 'muitos'].entries()) await j.risca(k + 1, w);
      } else await j.risca(0, { conf: 'conf', nao: 'atravessar', denovo: 'denovo' }[id]);
      await j.grava();
      ok(await j.ate(...fimDe(id)), `${id}: o final começa`);
      await j.ate(() => window.__mdd.fim()?.i >= 1, null, 300000);
      const p0 = await j.page.evaluate(() => window.__mdd.fim());
      ok(await j.page.evaluate((id) => !window.__mdd.flags()['fim' + id], id), `${id}: a meio (${p0?.plano}), ainda não está visto`);
      // segurar para pular
      const pulou = await (async () => {
        for (let k = 0; k < 4; k++) {
          await j.page.keyboard.down('Space');
          const foi = await j.ate(() => { const q = window.__mdd.fim(); return q && q.i >= q.planos.length - 1; }, null, 60000);
          await j.page.keyboard.up('Space');
          if (foi) return true;
        }
        return false;
      })();
      ok(pulou, `${id}: segurar para pular leva ao último plano`);
      ok(await j.page.evaluate((id) => !!window.__mdd.flags()['fim' + id], id), `${id}: e ele fica visto`);
      ok(await j.ate(() => !!document.querySelector('.final-tela'), null, 400000), `${id}: o fecho, por cima`);
      await j.page.evaluate(() => (window.__velha = true));
      await j.page.keyboard.down('Space'); // (segurar apressa os créditos)
      ok(await j.page.waitForFunction(() => !window.__velha, null, { timeout: 500000, polling: 500 }).then(() => true, () => false), `${id}: depois dos créditos, a tela inicial`);
      await j.page.keyboard.up('Space');
      await continua();
      vistos.push(id);
      await j.quadros(10);
      const q = await j.est();
      ok((await sala()) === 'A Parede Lisa' && q.fase === 'livre' && q.lidas.every((x) => x === null) && q.nascidas === (q.gemas ? 2 : 0) && !q.soltos && !q.graos && q.halos.every((h) => !h), `${id}: «Continuar» volta à parede, com a casa vazia`);
      const m = await montes();
      ok(m.join() === [...vistos].sort().join(), `${id}: os montinhos são os dos finais vistos (${m.join(', ')})`);
      const depois = await salvo();
      const novos = Object.keys(depois.prog.flags).filter((k) => depois.prog.flags[k] && !antes.prog.flags[k]);
      const perdidos = Object.keys(antes.prog.flags).filter((k) => antes.prog.flags[k] && !depois.prog.flags[k]);
      ok(novos.join() === `fim${id}` && !perdidos.length, `${id}: nos marcos, só \`fim${id}\` é novo (${novos.join(', ')}${perdidos.length ? '; perdidos: ' + perdidos.join(', ') : ''})`);
      const muda = ['gems', 'rooms', 'pages', 'stamps', 'strokes'].filter((k) => JSON.stringify(antes.diario[k]) !== JSON.stringify(depois.diario[k]));
      // (o 1º `antes` é o jogo salvo que este teste inventou, com o número da sala e a lista `bonus` por fazer: o jogo escreve-os ao salvar. Do 2º final em diante compara-se tudo)
      const nu = (m, k) => JSON.stringify(k === 'roomName' ? m[k].replace(/^Sala \d+ · /, '') : m[k]);
      const metaMuda = ['roomName', 'gems', 'chapter', 'metade', 'face', 'fora', 'done', ...(vistos.length > 1 ? ['bonus'] : [])].filter((k) => nu(antes.meta, k) !== nu(depois.meta, k));
      ok(!muda.length && !metaMuda.length, `${id}: o caderno, as gemas, a face e o lugar são os mesmos${muda.length || metaMuda.length ? ` (mudou: ${[...muda, ...metaMuda].map((k) => `${k} ${JSON.stringify(antes.meta[k] ?? antes.diario[k])?.slice(0, 80)} → ${JSON.stringify(depois.meta[k] ?? depois.diario[k])?.slice(0, 80)}`).join('; ')})` : ''}`);
    }
    await j.cx.close();
  },
  // RECARREGAR: com a frase a meio, e com um final a meio (antes do último plano): a parede lisa, e nada visto
  async recarrega() {
    const j = await abre({ salvo: true, gemas: GEMAS });
    j.reve(await j.page.evaluate(() => window.__mdd.state().room));
    const lisa = async (que) => {
      await j.page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
      await j.joga();
      await j.quadros(20);
      const q = await j.est();
      const c = await j.page.evaluate(() => [window.__mdd.chalkCount(), Object.keys(window.__mdd.flags()).filter((k) => /^fim(conf|nao|denovo|lancar)$/.test(k)), window.__mdd.rooms()[window.__mdd.state().room].n, window.__mdd.fim()]);
      ok(/A Parede Lisa/.test(c[2]) && q.fase === 'livre' && q.lidas.every((x) => x === null) && q.nascidas === (q.gemas ? 2 : 0) && !q.pend && !c[0], `${que}: ele está diante da parede, lisa, sem giz (${c[2]}, ${c[0]} pontos)`);
      ok(!c[1].length && !c[3], `${que}: e nenhum final fica visto (${c[1].join()})`);
    };
    await j.giz(true);
    await j.risca(0, 'conf');
    ok((await j.est()).nascidas === 2, 'com as 21, as duas casas de baixo esperam');
    await j.risca(1, 'ir');
    const q = await j.est();
    ok(q.lidas[0] === 'conf' && q.lidas[1] === 'ir', 'CONFIRMADO em cima e IR embaixo, com o giz na mão');
    await lisa('recarregar com a frase a meio');
    await j.giz(true);
    await j.risca(0, 'conf');
    ok((await j.est()).lidas[0] === 'conf', 'e escreve-se outra vez');
    await j.grava();
    await j.ate(...fimDe('conf'));
    await j.ate(() => window.__mdd.fim()?.i >= 1, null, 300000);
    await lisa('recarregar com o final a meio');
    await j.cx.close();
  },
};
const so = opt('--so');
for (const [n, f] of Object.entries(CASOS)) {
  if (so && so !== n) continue;
  console.log(`— ${n}`);
  await f();
}
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
