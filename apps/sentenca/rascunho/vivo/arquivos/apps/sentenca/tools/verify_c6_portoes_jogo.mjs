// OS DOIS PORTÕES DE FECHAR DO CAPÍTULO 3, JOGADOS com o teclado (docs/cap6/puzzles.md §19). PEDE SERVIDOR (sem HMR).
//  pe       do fundo do poço: fechado, não passa; riscado, abre; o dado na mão, fecha; preso pelo trinco; a escada inteira a pé; o do alto; a ponte; o mapa
//  ponte    da ponte para baixo, sem usar o trinco: o portão espera por quem está no vão, fecha atrás, e de dentro abre-se outra vez
//  salvo    guardado no meio da escada com os dois fechados: volta-se ao mesmo degrau, e sai-se; e com os dois presos, continuam abertos
//  sem      com a chave e sem o NÃO: os dois fechados, e o dado de outra face não os abre
//  maos     no toque e no controle, com a mira torta
//  igual    (--antes URL) sem a chave, as duas salas são, peça por peça, as de outra versão do jogo servida nessa URL
// Uso: node tools/verify_c6_portoes_jogo.mjs [--url http://127.0.0.1:5321/] [--so pe|ponte|salvo|sem|maos|igual] [--fotos pasta] [--antes URL]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { difere, impressao } from './arquivo_impressao.mjs';
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const URL0 = arg('--url') ?? 'http://127.0.0.1:5321/';
const SO = arg('--so');
const FOTOS = arg('--fotos');
let falhas = 0;
const ok = (c, m) => (console.log(`${c ? '✓' : '✗'} ${m}`), c || falhas++, c);
const POCO = 'Sempre Embaixo da Luz';
const VAR = 'A Varanda';
const erros = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const QUIZ = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
const SEM = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas', 'peso', 'gema', 'cap1', 'eco', 'passagem1', 'corredor1', 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'deslizar', 'argola', 'ecoTut'];
const COM = [...SEM, 'atravessar', 'cap5', 'fim5', 'abismo5', 'cap6abre', 'cidade6'];

async function abre({ q = 'cap6=1&ir=escada3&', meta = null, flags = COM, url = URL0, toque = false } = {}) {
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: FOTOS ? { width: 640, height: 360 } : { width: 256, height: 144 } });
  const page = await cx.newPage();
  page.setDefaultTimeout(150000);
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(([meta, prog, diario, quiz, fotos]) => {
    window.__pad = { on: false, b: new Array(16).fill(0), ax: [0, 0, 0, 0] };
    navigator.getGamepads = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.ax, buttons: window.__pad.b.map((v) => ({ pressed: v > 0, touched: v > 0, value: v })) }] : []);
    const g = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? quiz : g.call(this, k); };
    if (!fotos) localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'baixa', shadows: 'desligadas', pixel: 'grosso' }));
    if (!meta || localStorage.getItem('teste-posto')) return;
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', prog], ['mdd-slot1-diary', diario]]) localStorage.setItem(k, v);
  }, [
    meta && JSON.stringify({ yaw: 0, solvedHere: true, bonus: [], gems: 0, time: 100, chapter: 6, duro: true, done: [], metade: 0, face: 6, at: 1, ...meta }),
    JSON.stringify({ flags: Object.fromEntries(flags.map((k) => [k, true])), burned: {} }),
    JSON.stringify({ gems: [], rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · ${meta?.roomName ?? POCO}`), strokes: [], stamps: [], pages: ['p33'] }),
    QUIZ,
    !!FOTOS,
  ]);
  const pronto = async () => {
    await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.nao, null, { timeout: 300000 });
    await page.waitForTimeout(3000);
  };
  await page.goto(`${url}?${q}titulo=0&splash=0&lang=pt${meta ? '' : '&intro=0'}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await pronto();
  if (FOTOS) await page.addStyleTag({ content: '.clicktoplay { display: none !important }' });
  const ate = (f, a, ms = 40000) => page.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const olha = (n, a, b, c) => page.evaluate(([n, a, b, c]) => {
    const M = window.__mdd;
    const w = M.localToWorld(M.rooms().findIndex((r) => r.n.endsWith(n)), a, b, c);
    const s = M.state();
    M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), Math.atan2(w[1] - 1.6 - s.y, Math.hypot(w[0] - s.x, w[2] - s.z)));
  }, [n, a, b, c]);
  const poe = (n, x, z, feet) => page.evaluate(([n, x, z, f]) => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.endsWith(n)), x, z, 0, 0, f), [n, x, z, feet]);
  // onde ele está, nas coordenadas do poço
  const onde = () => page.evaluate((n) => { const M = window.__mdd; const s = M.state(); const l = M.worldToLocal(M.rooms().findIndex((r) => r.n.endsWith(n)), s.x, s.y, s.z); return { sala: M.rooms()[s.room].n.replace(/^Sala \d+ · /, ''), p: l.map((v) => +v.toFixed(2)) }; }, POCO);
  // anda com a tecla W, com o rosto virado para cada ponto do caminho (nas coordenadas do poço); devolve se chegou, e o que viu no caminho
  const anda = async (pts, ms = 60000) => {
    await page.evaluate(([n, pts]) => {
      const M = window.__mdd;
      const i = M.rooms().findIndex((r) => r.n.endsWith(n));
      const w = window.__anda = { k: 0, fim: false, salas: [], quedas: 0, y: [] };
      const t = () => {
        if (window.__anda !== w) return;
        const s = M.state();
        const nome = M.rooms()[s.room].n.replace(/^Sala \d+ · /, '');
        if (w.salas.at(-1) !== nome) w.salas.push(nome);
        const y = M.worldToLocal(i, s.x, s.y, s.z)[1];
        if (w.y.length && w.y.at(-1) - y > 0.6) w.quedas++;
        w.y.push(y);
        const [x, z] = pts[w.k];
        const p = M.localToWorld(i, x, 0, z);
        if (Math.hypot(p[0] - s.x, p[2] - s.z) < 0.3 && ++w.k >= pts.length) { w.fim = true; return; }
        M.look(Math.atan2(-(p[0] - s.x), -(p[2] - s.z)), -0.1);
        requestAnimationFrame(t);
      };
      t();
    }, [POCO, pts]);
    await page.keyboard.down('w');
    const foi = await ate(() => window.__anda.fim, null, ms);
    await page.keyboard.up('w');
    const r = await page.evaluate(() => { const { k, salas, quedas, y } = window.__anda; window.__anda = null; return { k, salas, quedas, y: y.at(-1), max: Math.max(...y), min: Math.min(...y) }; });
    await page.waitForTimeout(300);
    return { foi, ...r };
  };
  const face = async (f) => { await page.keyboard.press(String(f)); await page.waitForTimeout(400); };
  const act = () => page.evaluate(() => window.__mdd.act());
  // (com o G: ao pé do trinco, o toque e o E prendem o portão, que é o que o aviso diz)
  const recolhe = async () => { if (await page.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand')) await page.keyboard.press('g'); return naMao(); };
  const PAL = { pe: [-4.03, 3.22, [-2.87, -2.53]], alto: [-3.7, 18.62, [-0.25, 0.03]] };
  const risca = async (id, torto = 0) => {
    const [x, y, f] = PAL[id];
    for (let k = 0; k < 3; k++) {
      await naMao();
      await face(6);
      const z = (await onde()).p[2] < (f[0] + f[1]) / 2 ? f[0] : f[1];
      await olha(POCO, x + torto, y + torto, z);
      await page.waitForTimeout(400);
      await act();
      if (await ate((id) => window.__mdd.nao().dado?.id === `fechar-${id}`, id, 15000)) return true;
      console.log('  (outra vez; ficou', JSON.stringify(await page.evaluate(() => [window.__mdd.nao().dado, window.__mdd.quiz().why.dieState])), ')');
      await recolhe();
    }
    return false;
  };
  const portao = (id) => page.evaluate((id) => window.__portoes[id](), id);
  const abriu = (id, sim = true) => ate(([id, s]) => { const p = window.__portoes[id](); return s ? p.k === 1 : p.k === 0; }, [id, sim], 15000);
  const foto = async (n) => { if (!FOTOS) return; await page.evaluate(() => window.__mdd.noHud(true)); await page.waitForTimeout(900); await page.screenshot({ path: `${FOTOS}/${n}.png`, timeout: 150000 }).catch(() => console.log('  (sem foto)')); await page.evaluate(() => window.__mdd.noHud(false)); };
  const marcos = () => page.evaluate(() => window.__mdd.flags());
  return { cx, page, pronto, ate, naMao, olha, poe, onde, anda, face, act, recolhe, risca, portao, abriu, foto, marcos };
}
const quer = (n) => (SO ? SO.split(',').includes(n) : n !== 'igual');
const arco = (t0, t1, r = 4.8) => { const n = Math.ceil(Math.abs(t1 - t0) / 9); return Array.from({ length: n + 1 }, (_, k) => { const t = ((t0 + ((t1 - t0) * k) / n) * Math.PI) / 180; return [r * Math.cos(t), -3.5 + r * Math.sin(t)]; }); };
const SOBE = [[-4.75, -3.1], ...arco(528, 162), [-4.55, -1.2]];
const DESCE = [...arco(158, 526), [-4.75, -2.3]];

if (quer('pe')) {
  console.log('── do pé para o alto ──');
  const p = await abre();
  await p.foto('pe_fechado');
  let a = await p.anda([[-4.75, -3.2], [-4.75, -1.8]], 6000);
  ok(!a.foi && (await p.onde()).p[2] < -2.9, 'fechado, o portão do pé não deixa passar');
  await p.poe(POCO, -4.75, -4.1, 2);
  ok(await p.risca('pe'), 'do patamar da porta, o NÃO crava-se em FECHAR');
  ok(await p.abriu('pe'), 'e o portão abre');
  await p.foto('pe_aberto');
  await p.recolhe();
  ok(await p.abriu('pe', false), 'com o dado na mão, fecha');
  ok(!(await p.page.evaluate(() => window.__mdd.interactables().some((i) => i.on && /Prender/.test(i.l.pt)))), 'de fora, o trinco não se oferece');
  await p.risca('pe');
  await p.abriu('pe');
  a = await p.anda([[-4.75, -3.1], [-4.7, -2.0]], 20000);
  ok(a.foi && a.y > 2.1, `entra na escada (os pés a ${a.y?.toFixed(2)})`);
  await p.olha(POCO, -5.1, 3.0, -2.4);
  await p.page.waitForTimeout(400);
  ok(await p.ate(() => window.__mdd.inv().prompt === 'Prender o portão', null, 5000), 'de dentro, o trinco oferece-se');
  if (falhas) console.log(JSON.stringify(await p.page.evaluate(() => [window.__mdd.interactables(), window.__mdd.inv(), window.__mdd.hud(), window.__portoes.pe(), window.__mdd.quiz().why])), await p.onde());
  await p.foto('pe_trinco');
  await p.page.keyboard.press('e');
  ok(await p.ate(() => window.__mdd.flags().escada3pe, null, 5000), 'e prende-o');
  await p.recolhe();
  await p.page.waitForTimeout(1500);
  ok((await p.portao('pe')).k === 1, 'com o dado na mão, continua aberto');
  a = await p.anda(SOBE.slice(2), 120000);
  ok(a.foi && a.quedas === 0 && Math.abs(a.y - 18) < 0.05, `sobe a escada inteira a pé, sem cair, até ao patamar da ponte (${a.y?.toFixed(2)}; ponto ${a.k})`);
  ok(a.salas.join(' > ') === `${POCO} > ${VAR}`, `a sala muda uma vez só, no patamar (${a.salas.join(' > ')})`);
  await p.foto('alto_dentro');
  a = await p.anda([[-4.5, 0.9]], 5000);
  ok(!a.foi && (await p.onde()).p[2] < -0.3, 'o portão do alto está fechado');
  await p.poe(VAR, -21.6, -44.9, 0);
  ok((await p.risca('alto')) && (await p.abriu('alto')), 'riscado do patamar, abre');
  await p.olha(POCO, -5.08, 18.7, -0.37);
  ok(await p.ate(() => window.__mdd.inv().prompt === 'Prender o portão', null, 5000), 'e o trinco dele oferece-se');
  ok(!(await p.page.evaluate(() => window.__mdd.mapa().links?.some?.((l) => JSON.stringify(l).includes('escada3')))), 'o caminho ainda não está no mapa');
  const n0 = await p.page.evaluate(() => JSON.stringify(window.__mdd.mapa()).length);
  await p.page.keyboard.press('e');
  ok(await p.ate(() => window.__mdd.flags().escada3alto && window.__mdd.flags().escada3, null, 5000), 'os dois presos');
  await p.page.waitForTimeout(500);
  ok((await p.page.evaluate(() => JSON.stringify(window.__mdd.mapa()).length)) > n0, 'e o caminho entra no mapa');
  await p.recolhe();
  a = await p.anda([[-4.5, -0.9], [-4.5, 0.9]], 15000);
  ok(a.foi && Math.abs(a.y - 18) < 0.05, 'sai para a ponte');
  await p.foto('alto_aberto');
  a = await p.anda([[-4.5, -0.9], ...DESCE, [-4.75, -3.6]], 120000);
  ok(a.foi && a.quedas === 0 && Math.abs(a.y - 2) < 0.05, `e desce tudo outra vez, até ao patamar da porta (${a.y?.toFixed(2)}; ponto ${a.k})`);
  await p.cx.close();
}
if (quer('ponte')) {
  console.log('── da ponte para baixo, sem o trinco ──');
  const p = await abre({ q: 'cap6=1&ir=ponte3&' });
  await p.foto('alto_fechado');
  let a = await p.anda([[-4.5, 0.9], [-4.5, -0.9]], 6000);
  ok(!a.foi && (await p.onde()).p[2] > 0.2, 'fechado, o portão do alto não deixa passar');
  await p.poe(VAR, -21.3, -42.6, 0);
  ok((await p.risca('alto')) && (await p.abriu('alto')), 'da ponte, o NÃO crava-se em FECHAR, e abre');
  await p.poe(VAR, -21.5, -44.05, 0);
  await p.recolhe();
  await p.page.waitForTimeout(1500);
  let s = await p.portao('alto');
  ok(s.estado === 'espera' && s.k === 1, `com ele no vão e o dado na mão, o portão espera (${s.estado})`);
  a = await p.anda([[-4.5, -1.1], ...arco(158, 200)], 20000);
  ok(a.foi && a.y < 17.5, 'desce uns degraus');
  ok(await p.abriu('alto', false), 'e o portão fecha-se atrás dele');
  a = await p.anda([...arco(198, 160), [-4.5, -1.1]], 20000);
  ok(a.foi && (await p.onde()).sala === VAR, 'volta ao patamar');
  ok((await p.risca('alto')) && (await p.abriu('alto')), 'e de dentro abre-o outra vez');
  a = await p.anda([[-4.6, -1.1], ...arco(158, 166)], 15000);
  await p.page.waitForTimeout(800);
  s = await p.portao('alto');
  ok((await p.onde()).sala === POCO && !s.preso && s.k < 1, 'descer com o dado cravado trá-lo de volta à mão, como em toda sala, e o portão fecha');
  ok((await p.risca('alto')) && (await p.abriu('alto')), 'dos últimos degraus também se risca');
  await p.olha(POCO, -5.08, 18.7, -0.37);
  ok(await p.ate(() => window.__mdd.inv().prompt === 'Prender o portão', null, 5000), 'e dali se chega ao trinco');
  await p.recolhe();
  ok((await p.abriu('alto', false)) && !(await p.portao('alto')).preso, 'com o dado na mão, fecha');
  a = await p.anda(DESCE.slice(1), 120000);
  ok(a.foi && a.quedas === 0 && a.y < 2.6, `desce a escada inteira com os dois fechados (${a.y?.toFixed(2)})`);
  ok((await p.risca('pe')) && (await p.abriu('pe')), 'e o do pé abre-se de dentro');
  await p.foto('pe_dentro');
  a = await p.anda([[-4.75, -3.6]], 15000);
  ok(a.foi && Math.abs(a.y - 2) < 0.05, 'e sai-se para a porta');
  await p.cx.close();
}
if (quer('salvo')) {
  console.log('── guardado ──');
  for (const [nome, flags] of [['com os dois fechados', COM], ['com os dois presos', [...COM, 'escada3pe', 'escada3alto', 'escada3']]]) {
    const i = 57;
    const p = await abre({ q: 'cap6=1&', flags, meta: { room: i, roomName: `Sala 58 · ${POCO}`, x: 4.8, z: -3.5, feet: 2 + (15.76 / 66) * Math.ceil((531 - 360) / (375 / 66)) } });
    const o = await p.onde();
    ok(o.sala === POCO && Math.abs(o.p[0] - 4.8) < 0.3 && o.p[1] > 8 && o.p[1] < 10, `${nome}: volta ao mesmo degrau, a meio da escada (${o.p.join('; ')})`);
    const [pe, al] = [await p.portao('pe'), await p.portao('alto')];
    if (flags === COM) {
      ok(pe.k === 0 && al.k === 0, '  e os portões estão fechados');
      const a = await p.anda([...arco(369, 526), [-4.75, -2.3]], 60000);
      ok(a.foi && (await p.risca('pe')) && (await p.abriu('pe')), '  desce, e abre o do pé de dentro');
    } else {
      ok(pe.k === 1 && al.k === 1, '  e os portões estão abertos');
      const a = await p.anda([...arco(351, 162), [-4.55, -1.2], [-4.5, 0.9]], 60000);
      ok(a.foi && Math.abs(a.y - 18) < 0.05, '  sobe, e sai para a ponte sem tocar em nada');
      await p.page.evaluate(() => window.__mdd.save());
      await p.page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
      await p.pronto();
      const o2 = await p.onde();
      ok(o2.sala === VAR && Math.abs(o2.p[1] - 18) < 0.05 && (await p.portao('alto')).k === 1, '  e, guardado e recarregado, está na ponte com o portão aberto');
    }
    await p.cx.close();
  }
}
if (quer('sem')) {
  console.log('── com a chave e sem o NÃO ──');
  const p = await abre({ q: 'cap6=1&', flags: SEM, meta: { room: 57, roomName: `Sala 58 · ${POCO}`, x: -4.75, z: -4.1, feet: 2, face: 4 } });
  await p.face(6);
  ok((await p.page.evaluate(() => window.__mdd.state().face)) !== 6, 'a face 6 não se escolhe');
  for (const f of [3, 2, 1, 4, 5]) {
    await p.naMao();
    await p.face(f);
    await p.olha(POCO, -4.03, 3.32, -2.87);
    await p.page.waitForTimeout(300);
    await p.act();
    await p.page.waitForTimeout(2500);
    if ((await p.portao('pe')).aberto) ok(false, `a face ${f} abriu o portão`);
    await p.recolhe();
  }
  ok(!(await p.portao('pe')).aberto && !(await p.portao('alto')).aberto, 'nenhuma das outras faces abre o portão');
  await p.cx.close();
}
if (quer('maos')) {
  console.log('── no toque e no controle, com a mira torta ──');
  for (const [nome, toque] of [['toque', true], ['controle', false]]) {
    const p = await abre({ toque });
    if (!toque) await p.page.evaluate(() => { window.__pad.on = true; window.__pad.b[12] = 1; });
    await p.page.waitForTimeout(500);
    if (!toque) await p.page.evaluate(() => { window.__pad.b[12] = 0; });
    ok((await p.risca('pe', 0.14)) && (await p.abriu('pe')), `${nome}: do patamar da porta, com a mira 20 cm ao lado, o NÃO crava-se`);
    await p.recolhe();
    await p.poe(VAR, -21.3, -42.6, 0);
    ok((await p.risca('alto', 0.12)) && (await p.abriu('alto')), `${nome}: e da ponte também`);
    await p.cx.close();
  }
}
if (quer('igual')) {
  console.log('── sem a chave, as duas salas são as de antes ──');
  const antes = arg('--antes');
  for (const [ir, nome] of [['sempreembaixo', POCO], ['avaranda', VAR]]) {
    const l = [];
    for (const url of [antes, URL0]) { const p = await abre({ q: `ir=${ir}&`, url }); l.push(await impressao(p.page, nome)); await p.cx.close(); }
    const d = difere(...l);
    ok(!d.length, `${nome}: ${l[0].length} peças, caixas e interações iguais${d.length ? `\n    ${d.slice(0, 6).map((x) => x.slice(0, 300)).join('\n    ')}` : ''}`);
  }
}
if (erros.length) ok(false, `erros na página: ${[...new Set(erros)].slice(0, 3).join(' | ')}`);
await browser.close();
console.log(falhas ? `\nFALHOU (${falhas})` : '\nOK');
process.exit(falhas ? 1 : 0);
