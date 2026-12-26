// A PAREDE LISA, JOGADA (cap. 7, s3; docs/cap7/textos.md §4): escreve-se a giz, à mão livre e na lousa-painel (mouse, toque, controle), e vê-se o que a parede faz. PEDE SERVIDOR.
// Uso: node tools/verify_c7_jogo.mjs [--url http://127.0.0.1:5321/] [--so conf|nao|denovo|lancar|pergunta|desbota] [--fotos <pasta>]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { CASA7 } from '/home/user/dungeon-depths/apps/sentenca/src/scene/paredeMedidas.js';
import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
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
const raw = JSON.parse(readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', import.meta.url), 'utf8'));
const g = (id) => (Array.isArray(raw) ? raw : raw.words).find((w) => w.id === id).g;
const GEMAS = [...readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/gems.ts', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)', chapter/g)].map((m) => m[1]);
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
  return c;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
let semente = 11;
const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

async function abre({ gemas = [], marcos = [], toque = false } = {}) {
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: FOTOS ? { width: 640, height: 360 } : { width: 320, height: 180 } });
  const page = await cx.newPage();
  page.on('pageerror', (e) => ok(false, 'erro na página: ' + e.message.slice(0, 200)));
  await page.addInitScript(([gemas, marcos]) => {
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
  await page.goto(`${URL0}?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  await page.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); const f = Sfx.prototype.play; window.__toca = []; Sfx.prototype.play = function (...a) { if (a[2]) window.__toca.push(a[2]); return f.apply(this, a); }; });
  const T0 = setInterval(() => page.evaluate(() => window.__toca.splice(0).join(' ')).then((x) => x && console.log('  som', x), () => clearInterval(T0)), 1500);
  const i = await page.evaluate(() => window.__mdd.state().room);
  const est = () => page.evaluate(() => window.__c7parede());
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 50 }).then(() => true, () => false);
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
    return ate(() => window.__c7parede().nascidas === 1);
  };
  const foto = async (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c7_${n}.png`, timeout: 120000 });
  // da hora em que ele baixa o giz: quanto a parede leva em cada parte (no relógio do jogo da página)
  const mede = () => page.evaluate(() => {
    window.__tempos = [];
    let f = '';
    const t0 = performance.now();
    const r = () => {
      const q = window.__c7parede();
      const k = q.fase + (q.fase === 'le' && Math.min(...q.halos) > 0.74 ? '' : '');
      if (k !== f) window.__tempos.push([(f = k), Math.round(performance.now() - t0)]);
      requestAnimationFrame(r);
    };
    r();
  });
  return { cx, page, i, est, quadros, ate, vai, giz, ndc, risca, encosta, foto, mede };
}
const fimDe = (id) => [(id) => window.__mdd.fim()?.id === id, id, 60000];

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
    await j.giz(false);
    ok(await j.ate(() => window.__c7parede().fase === 'le', null, 5000), 'ele baixa o giz: a parede lê');
    ok(await j.ate(...fimDe('conf')), 'o final CUMPRIR começa');
    await j.cx.close();
  },
  // NÃO, na lousa-painel, com o mouse; sair do painel é baixar o giz
  async nao() {
    const j = await abre();
    await j.giz(true);
    const c = (await j.est()).casas[0];
    await j.vai(c[0], c[1]);
    await j.page.waitForTimeout(600);
    await j.page.keyboard.press('e');
    ok(await j.ate(() => window.__c7parede().aberta === 0, null, 10000), 'com o giz na mão e a mira na casa, E abre a lousa-painel');
    await j.page.waitForTimeout(1200);
    const cov = (k) => [c[0] + ((k % 3) - 1) * CASA7.s, c[1] + (1 - Math.floor(k / 3)) * CASA7.s];
    const q = g('atravessar');
    const { width: W, height: H } = j.page.viewportSize();
    const clica = async (k) => {
      const [n] = await j.ndc([cov(k)]);
      await j.page.mouse.click(((n[0] + 1) / 2) * W, ((1 - n[1]) / 2) * H);
      await j.quadros(3);
    };
    const [[a, b], [d, e]] = q.l;
    await clica(a), await clica(b), await clica(b); // (duas vezes na mesma: larga o fio, com o ponto dela)
    await clica(d), await clica(e);
    ok(await j.ate(() => window.__c7parede().lidas[0] === 'atravessar', null, 5000), 'ligadas as covinhas, a casa lê NÃO');
    await j.foto('nao_painel');
    ok((await j.est()).fase === 'livre', 'com o painel aberto, a parede espera');
    await j.page.keyboard.press('e');
    ok(await j.ate(...fimDe('nao')), 'fechado o painel, a parede lê, e o final ABSOLVER começa');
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
      const cov = (k) => [c[0] + ((k % 3) - 1) * CASA7.s, c[1] + (1 - Math.floor(k / 3)) * CASA7.s];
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
        ok(await j.ate(() => window.__mdd.state().tool === 'chalk', null, 5000), 'controle: X traz o giz');
        await j.page.waitForTimeout(500);
        await bt(0); // A: Escrever
        ok(await j.ate(() => window.__c7parede().aberta === 0, null, 10000), 'controle: A abre a lousa-painel');
        await j.page.waitForTimeout(1500);
        // o anel começa no meio (a covinha 4)
        let [x, y] = [1, 1];
        await bt(12), await bt(13); // (o primeiro toque no direcional acorda o anel)
        const foco = async (k) => {
          const [tx, ty] = [k % 3, Math.floor(k / 3)];
          while (y !== ty) await bt(y < ty ? 13 : 12), (y += y < ty ? 1 : -1);
          while (x !== tx) await bt(x < tx ? 15 : 14), (x += x < tx ? 1 : -1);
        };
        for (const k of passos) await foco(k), await bt(0);
        const leu = await j.ate(() => window.__c7parede().lidas[0] === 'denovo', null, 5000);
        ok(leu, 'controle: com o direcional e A, a casa lê DE NOVO' + (leu ? '' : ' ' + JSON.stringify((await j.est()).lig)));
        await bt(1); // B: sai
      } else {
        await j.giz(true);
        await j.vai(c[0], c[1]);
        await j.page.waitForTimeout(800);
        await j.page.evaluate(() => window.__mdd.act());
        ok(await j.ate(() => window.__c7parede().aberta === 0, null, 10000), 'toque: AGIR abre a lousa-painel');
        await j.page.waitForTimeout(1500);
        const { width: W, height: H } = j.page.viewportSize();
        for (const k of passos) {
          const [n] = await j.ndc([cov(k)]);
          await j.page.touchscreen.tap(((n[0] + 1) / 2) * W, ((1 - n[1]) / 2) * H);
          await j.quadros(3);
        }
        await j.foto('denovo_toque');
        const leu = await j.ate(() => window.__c7parede().lidas[0] === 'denovo', null, 5000);
        ok(leu, 'toque: com o dedo, a casa lê DE NOVO' + (leu ? '' : ' ' + JSON.stringify((await j.est()).lig)));
        await j.page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Voltar')?.click());
      }
      ok(await j.ate(...fimDe('denovo')), `${como}: fechado o painel, o final REPETIR começa`);
      await j.cx.close();
    }
  },
  // LANÇAR CASA (e com CONFIRMADO por hábito), com as 21; e sem uma delas, desbota
  async lancar() {
    for (const [n, frase, quer] of [[GEMAS.length - 1, ['ir', 'dado', 'sala', 'muitos'], 'desbota'], [GEMAS.length, ['ir', 'dado', 'sala', 'muitos', 'conf'], 'lancar']]) {
      const j = await abre({ gemas: GEMAS.slice(0, n) });
      await j.giz(true);
      ok(await j.encosta(-1.7, 0.7), 'onde o giz encosta, nasce uma casa');
      for (let k = 0; k < frase.length; k++) {
        await j.risca(k + 1, frase[k]);
        const q = await j.est();
        if (!ok(q.lidas[k + 1] === frase[k] && q.nascidas === k + 2, `a casa ${k + 1} lê ${frase[k]}, e há mais uma à frente (${q.nascidas})`)) console.log(JSON.stringify(q.lidas), q.soltos);
      }
      await j.vai(0, 1.1, 3);
      await j.page.waitForTimeout(400);
      await j.foto('lancar');
      await j.giz(false);
      if (quer === 'lancar') ok(await j.ate(...fimDe('lancar')), `com as ${n} gemas, e CONFIRMADO por hábito: o final começa`);
      else {
        ok(await j.ate(() => window.__c7parede().fase === 'cai', null, 30000), `com ${n} gemas, a mesma frase desbota`);
        ok(await j.ate(() => { const q = window.__c7parede(); return q.fase === 'livre' && !q.nascidas && !q.graos; }, null, 30000), 'e a parede fica lisa');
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
      await j.risca(k, 'perg');
      const t0 = Date.now();
      ok(await j.ate(() => window.__c7parede().fase === 'mao' || window.__c7parede().ultimo === 'pergunta', null, 8000), 'com o giz ainda na mão, a mão dela desce');
      ok(await j.ate(() => window.__c7parede().fase === 'livre', null, 30000), 'e abre os dedos');
      const q = await j.est();
      ok(q.lidas[k] === null && !q.graos, 'a casa fica vazia');
      return Date.now() - t0;
    };
    const a = await vez(0);
    const m = await j.page.evaluate(() => document.body.innerText.includes('Não pesa nada'));
    const b = await vez(0);
    ok(b < a - 1500, `a segunda é mais curta (${(a / 1000).toFixed(1)} s, depois ${(b / 1000).toFixed(1)} s, com o tempo de reparar)`);
    console.log(`  (o pensamento ainda na tela no fim da primeira: ${m})`);
    ok(await j.encosta(-1.5, 0.7), 'embaixo, a fila nasce');
    await vez(1);
    await j.risca(0, 'denovo');
    ok((await j.est()).lidas[0] === 'denovo', 'logo a seguir pode escrever outra coisa');
    await j.cx.close();
  },
  // DESBOTAR: outra marca, um risco solto, afastar-se um passo, sair a meio; e o dado quica com o NÃO
  async desbota() {
    const j = await abre({ marcos: ['fimconf'] });
    const lisa = () => j.ate(() => { const q = window.__c7parede(); return q.fase === 'livre' && !q.graos && !q.pend && q.lidas.every((x) => x === null) && !q.soltos; }, null, 30000);
    const tempo = async () => {
      const t = await j.page.evaluate(() => window.__tempos);
      const le = t.findIndex((q) => q[0] === 'le');
      return t[le + 1] && t[le + 2] ? [t[le + 1][1] - t[le][1], t[le + 2][1] - t[le + 1][1]] : null;
    };
    await j.giz(true);
    await j.risca(0, 'boato');
    ok((await j.est()).lidas[0] === 'boato', 'a casa lê BOATO');
    await j.mede();
    const c = (await j.est()).casas[0];
    await j.vai(c[0], 1.6, 2.8);
    ok(await j.ate(() => window.__c7parede().fase === 'cai', null, 30000), 'com o giz na mão, afastar-se um passo também faz a parede ler; BOATO desbota');
    await j.foto('desbota');
    ok(await lisa(), 'a casa volta a estar vazia');
    const t1 = await tempo();
    await j.giz(true);
    await j.risca(0, 'mem');
    await j.mede();
    await j.giz(false);
    await j.ate(() => window.__c7parede().fase === 'cai', null, 30000);
    ok(await lisa(), 'MEMÓRIA desbota');
    const t2 = await tempo();
    ok(t1 && t2 && Math.abs(t1[1] - t2[1]) < 700, `no mesmo tempo (a cair: ${t1?.[1]} e ${t2?.[1]} ms)`);
    // um risco solto, ao lado da frase
    await j.giz(true);
    await j.vai(-4.5, 1.7);
    await j.quadros(5);
    await j.page.evaluate((n) => window.__mdd.stroke(n), await j.ndc([[-4.8, 1.6], [-4.7, 1.7], [-4.6, 1.8], [-4.4, 1.6]]));
    ok(await j.ate(() => window.__c7parede().soltos > 3, null, 5000), 'um risco solto fica na pedra');
    await j.giz(false);
    ok(await lisa(), 'e desbota');
    // sair a meio
    await j.giz(true);
    await j.risca(0, 'conf');
    await j.page.evaluate((i) => window.__mdd.placeIn(i - 1, 0, 0, 0, 0, 0), j.i);
    ok(await lisa(), 'quem escreve e sai sem baixar o giz: desbota atrás dele');
    ok(await j.page.evaluate(() => !window.__mdd.fim()), 'e não há final');
    // o dado, com o NÃO, na casa e na frase
    await j.giz(false);
    for (const [x, y] of [[c[0], c[1]], [-1.2, 1.62]]) {
      await j.vai(x, y, 2.5);
      await j.page.waitForTimeout(500);
      await j.page.keyboard.press('6');
      await j.page.waitForTimeout(400);
      await j.page.evaluate(() => window.__mdd.act()); // (arremessa)
      const voou = await j.ate(() => window.__mdd.state().dieState !== 'hand', null, 8000);
      const parou = await j.ate(() => window.__mdd.state().dieState === 'rest', null, 40000);
      const d = await j.page.evaluate((i) => ({ y: window.__mdd.state().die[1] - window.__mdd.w(i, 0, 0, -13)[1], cravado: window.__nao?.().dado ?? null, face: window.__mdd.state().face }), j.i);
      ok(voou && parou && !d.cravado && d.y < 0.6 && d.face === 6, `o dado, com o NÃO, quica e cai ao chão (${JSON.stringify(d)})`);
      await j.page.evaluate(() => window.__mdd.act()); // (recolhe)
      await j.ate(() => window.__mdd.state().dieState === 'hand', null, 20000);
    }
    ok(await j.page.evaluate(() => { let v = null; window.__mdd.three().scene.traverse((o) => o.name === 'monte-conf' && (v = o.visible)); return v; }), 'com um final já visto, há um montinho de pó');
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
