// A GEMA 4 DO CAPÍTULO 6 JOGADA (docs/cap6/gema4.md, docs/cap6/puzzles.md): a volta a «O Arquivo Alto» com o NÃO. PEDE SERVIDOR (sem HMR).
//  igual    a sala do capítulo 2 é a mesma, peça por peça, com e sem ?cap6=1, para quem não tem o NÃO (por resolver e resolvida); e nela o NÃO nem existe
//  volta    com arremessos e teclado: as doze de pé e a porta aberta; o que quica; a armadilha e a recusa; a solução; a tábua do nicho; a gema
//  meio     sair a meio: tudo de pé outra vez, sem recusa
//  salvo    aceite e não apanhada, salva e recarregada; depois apanhada e recarregada
//  tabua    aceite noutra visita; a tábua do nicho queimada com o Fogo
//  maos     no toque e no controle, com a mira torta
//  caminho  a volta a pé, da s12 e da s5 ao Arquivo, com o tempo do jogo (a passo, sem correr)
// Uso: node tools/verify_c6_gema4_jogo.mjs [--url http://127.0.0.1:5321/] [--so igual|volta|meio|salvo|tabua|maos|caminho] [--fotos pasta] [--de vistacansada] (caminho: começa noutra sala)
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
const SALA = 'O Arquivo Alto';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const erros = [];
const QUIZ = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
const SEM = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas', 'peso', 'gema', 'cap1', 'eco', 'passagem1', 'corredor1', 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'cap5abre', 'deslizar'];
const COM = [...SEM, 'atravessar', 'cap5', 'fim5', 'abismo5', 'cap6abre', 'dela6', 'cidade6'];

async function abre({ q = '', meta = null, flags = COM, gems = [], tela = null, toque = false, fora = [] } = {}) {
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: tela ?? (FOTOS ? { width: 640, height: 360 } : { width: 320, height: 180 }) });
  const page = await cx.newPage();
  page.setDefaultTimeout(150000);
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(([meta, prog, diario, quiz]) => {
    window.__pad = { on: false, b: new Array(16).fill(0), ax: [0, 0, 0, 0] };
    navigator.getGamepads = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.ax, buttons: window.__pad.b.map((v) => ({ pressed: v > 0, touched: v > 0, value: v })) }] : []);
    const g = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? quiz : g.call(this, k); };
    if (!meta || localStorage.getItem('teste-posto')) return;
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', prog], ['mdd-slot1-diary', diario]]) localStorage.setItem(k, v);
  }, [
    meta && JSON.stringify({ feet: 0, yaw: 0, solvedHere: true, bonus: [], gems: gems.length, time: 100, chapter: 6, duro: true, done: [], metade: 0, fora, face: 6, at: 1, ...meta }),
    JSON.stringify({ flags: Object.fromEntries(flags.map((k) => [k, true])), burned: {} }),
    JSON.stringify({ gems, rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · ${meta?.roomName ?? SALA}`), strokes: [], stamps: [], pages: ['p23', 'p45'] }),
    QUIZ,
  ]);
  const pronto = async () => {
    await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.nao && window.__mdd.progs().warm === 'done', null, { timeout: 240000 }); // (a placa de vídeo a frio parava o jogo dezenas de segundos no 1.º arremesso)
    await page.waitForTimeout(3000);
  };
  await page.goto(`${URL0}?${q}titulo=0&splash=0&lang=pt${meta ? '' : '&intro=0'}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await pronto();
  if (FOTOS) await page.addStyleTag({ content: '.clicktoplay { display: none !important }' });
  const ate = (f, a, ms = 40000) => page.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const vai = (x, z, a, b, c, torto = 0) => page.evaluate(([n, x, z, a, b, c, t]) => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.endsWith(n)), x, z, Math.atan2(-(a - x), -(c - z)) + (t * Math.PI) / 180, Math.atan2(b - 1.6, Math.hypot(a - x, c - z)), 0), [SALA, x, z, a, b, c, torto]);
  const foto = async (n) => { if (!FOTOS) return; await page.waitForTimeout(700); await page.screenshot({ path: `${FOTOS}/g4_${n}.png`, timeout: 150000 }).catch(() => console.log('  (sem foto:', `${n})`)); };
  const st = () => page.evaluate(() => window.__arquivo.state());
  const face = async (f) => { await page.keyboard.press(String(f)); await page.waitForTimeout(400); };
  const act = () => page.evaluate(() => window.__mdd.act());
  const recolhe = async () => { if (await page.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand')) await act(); return naMao(); };
  let F = null;
  const alvo = async (i) => (F ??= await page.evaluate(() => [...Array(12)].map((_, k) => window.__arquivo.frase(k))))[i];
  const queima = async (...is) => {
    for (const i of is) {
      const [x, y, z] = await alvo(i);
      let foi = false;
      for (let k = 0; k < 3 && !foi; k++) { // (num computador cheio, um toque no botão pode cair com o dado ainda a chegar)
        await naMao();
        await face(3);
        await vai(x, -6.5, x, y, z);
        await page.waitForTimeout(300);
        await act();
        foi = (await ate((i) => window.__arquivo.state().frases[i] !== 'pe', i, 15000)) && (await ate((i) => window.__arquivo.state().frases[i] === 'cinza', i, 90000)); // (a arder já não se atira outra vez: o dado passava pelo lugar vazio e queimava a do lado)
        if (!foi && (await page.evaluate((i) => window.__arquivo.state().frases[i] !== 'pe', i))) foi = await ate((i) => window.__arquivo.state().frases[i] === 'cinza', i, 90000); // (já arde: outro arremesso passava pelo lugar dela e queimava a do lado)
      if (!foi) console.log(`  (o Fogo na ${i}: outra vez; ficou ${JSON.stringify(await page.evaluate(() => { const s = window.__arquivo.state(); const q = window.__mdd.quiz().why; return [s.frases.map((f) => f[0]).join(''), q.dieState, q.talk, window.__mdd.nao().dado?.id ?? null, window.__mdd.meta()?.face ?? null]; }))})`);
      }
      if (!foi) return ok(false, `a tábua ${i} não ardeu`);
    }
    return true;
  };
  const crava = async (id, de, p) => { await naMao(); await face(6); await vai(...de, ...p); await page.waitForTimeout(300); await act(); return ate((id) => window.__mdd.nao().dado?.id === id, id, 15000); };
  const risca = async (i) => {
    const p = await alvo(i);
    for (let k = 0; k < 3; k++) {
      if (await crava(`t${i}`, [p[0], -6.5], p)) return true;
      console.log(`  (o NÃO na ${i}: outra vez; ficou ${JSON.stringify(await page.evaluate(() => window.__mdd.nao().dado?.id ?? window.__mdd.quiz().why.dieState))})`);
      await recolhe();
    }
    return ok(false, `o NÃO não entrou na tábua ${i}`);
  };
  const pesa = async (lado) => { await naMao(); await face(2); await page.evaluate((l) => { const q = window.__arquivo.pan(l); window.__mdd.drop(q[0], q[1] + 0.5, q[2]); }, lado); };
  const laje = (n) => ate((n) => window.__arquivo.state().volta?.laje >= n, n, 40000);
  const recusas = () => page.evaluate(() => window.__mdd.recusas().n);
  return { cx, page, pronto, ate, naMao, vai, foto, st, face, act, recolhe, queima, crava, risca, pesa, laje, recusas };
}
const quer = (n) => !SO || SO === n;
const LINK = 'cap6=1&ir=arquivo6&';

if (quer('igual')) {
  console.log('── sem o NÃO, a sala é a mesma ──');
  const tira = async (q, skip) => {
    const p = await abre({ q });
    if (skip) { await p.page.evaluate((n) => window.__mdd.three().rooms.find((r) => r.name.endsWith(n)).skip(), SALA); await p.page.waitForTimeout(3500); }
    const l = await impressao(p.page, SALA);
    // o dado da face 6, posto na mão de quem ainda não a tem, é um dado comum: não se crava em tábua nenhuma
    if (q.startsWith('cap6') && skip) ok(!(await p.page.evaluate((n) => { const r = window.__mdd.three().rooms.find((x) => x.name.endsWith(n)); return r.nao || r.riscaveis || r.estado().volta; }, SALA)), 'com a chave e sem a face: nada se risca, e a volta não existe');
    await p.cx.close();
    return l;
  };
  for (const [nome, skip] of [['por resolver', false], ['resolvida', true]]) {
    const [a, b] = [await tira('cap6=0&ir=oarquivoalto&', skip), await tira('cap6=1&ir=oarquivoalto&', skip)];
    const d = difere(a, b);
    ok(!d.length, `${nome}: ${a.length} peças, caixas e interações iguais, com e sem a chave${d.length ? `\n    ${d.slice(0, 6).join('\n    ')}` : ''}`);
  }
}

const abreNicho = async (p) => {
  ok(await p.crava('tampa', [-0.3, -13], [-0.3, 1.4, -10.6]), 'nas costas da estela, o NÃO entra na tábua que fecha o nicho');
  await p.vai(-0.3, -11.8, -0.3, 1.4, -10.6);
  return ok(await p.ate(() => window.__mdd.inv().prompt === 'Pegar a gema'), 'e a gema alcança-se');
};
const TRES = async (p) => {
  for (const [n, cinza, nao] of [[1, [1], 0], [2, [2, 3], 8], [3, [7], 0]]) {
    await p.queima(...cinza);
    await p.risca(nao);
    if (ok(await p.laje(n), `descanso ${n}: a laje desce um entalhe`)) { const u = (await p.st()).volta.descansos.at(-1); if (u.r !== nao) console.log('  (o descanso:', `${JSON.stringify(u)})`); }
    await p.recolhe();
  }
};
if (quer('volta')) {
  console.log('── a volta, com o NÃO ──');
  const p = await abre({ q: LINK });
  const s = await p.st();
  ok(s.solved && s.door === 1 && s.volta.acordada && s.frases.every((f) => f === 'pe'), 'a s10 continua resolvida e com a porta aberta; as doze tábuas estão de pé');
  await p.foto('chega');
  await p.naMao();
  const q0 = await p.page.evaluate(() => window.__mdd.nao().quica);
  let quicou = false;
  for (let k = 0; k < 3 && !quicou; k++) { // (como nos outros arremessos: num computador cheio, um toque pode cair com o dado ainda a chegar)
    await p.naMao();
    await p.face(6);
    await p.vai(-4.5, -8.3, -3.4, 1.55, -10); // (ao lado da balança: da frente dela, as tábuas ficam no caminho)
    await p.page.waitForTimeout(400);
    await p.act();
    quicou = await p.ate((n) => window.__mdd.nao().quica > n, q0, 15000);
    if (!quicou) { console.log('  (o NÃO na lisa: outra vez; ficou', JSON.stringify(await p.page.evaluate(() => { const q = window.__mdd.quiz().why; return [q?.dieState, q?.face, window.__mdd.nao(), window.__mdd.inv?.().prompt]; })), ')'); await p.foto('lisa'); await p.recolhe(); }
  }
  ok(quicou, 'na lisa, que termina em CONFIRMADO, o dado do NÃO quica');
  await p.recolhe();
  // repetir sem cinza nova: nada
  await p.risca(0);
  await p.page.waitForTimeout(2500);
  ok((await p.st()).volta.entalhes === 0, 'um descanso sem cinza nenhuma não move a laje');
  await p.recolhe();
  // a armadilha: o 2.º descanso certo com uma pequena da direita, e daí não se chega ao quarto
  await p.queima(1);
  await p.risca(0);
  await p.laje(1);
  await p.recolhe();
  await p.risca(3);
  await p.page.waitForTimeout(2500);
  ok((await p.st()).volta.entalhes === 1, 'o mesmo descanso com outra tábua também não');
  await p.recolhe();
  await p.queima(3, 8);
  await p.risca(4);
  await p.laje(2);
  await p.recolhe();
  await p.queima(7);
  await p.risca(0);
  await p.laje(3);
  await p.recolhe();
  const r0 = await p.recusas();
  await p.queima(5);
  await p.pesa(1);
  ok(await p.laje(4), 'quatro descansos com um errado: a laje desce os quatro na mesma');
  ok(await p.ate((n) => window.__mdd.recusas().n > n, r0, 60000), 'e só então a Casa recusa');
  await p.page.waitForTimeout(3500);
  const d = await p.st();
  ok(d.solved && d.door === 1 && d.frases.every((f) => f === 'pe') && d.volta.laje === 0, 'as doze de pé, a laje no alto, e a porta da s10 aberta como estava');
  await TRES(p);
  await p.vai(-0.3, -6.4, -0.3, 2.4, -10);
  await p.foto('tres');
  const r1 = await p.recusas();
  await p.queima(5, 6);
  await p.pesa(1);
  ok(await p.ate(() => window.__arquivo.state().volta.aberta, null, 60000), 'descanso 4, a resposta velha: a Casa aceita');
  ok((await p.recusas()) === r1, 'sem recusa');
  await p.recolhe();
  await p.vai(-0.3, -13, -0.3, 1.4, -10.6);
  await p.foto('tabua');
  await abreNicho(p);
  await p.foto('gema');
  await p.page.keyboard.press('e');
  ok(await p.ate(() => window.__mdd.gemState().gems.includes('arquivo'), null, 15000), 'a gema 4 é do jogador');
  await p.page.waitForTimeout(6000);
  const f = await p.st();
  ok(f.volta.vista && f.frases.map((x) => x[0]).join('') === 'pcccpcccpppp' && f.door === 1, 'e ficam as seis cinzas da resposta velha, com a porta aberta');
  await p.cx.close();
}
if (quer('meio')) {
  console.log('── sair a meio ──');
  const p = await abre({ q: LINK });
  await p.queima(1);
  await p.risca(0);
  ok(await p.laje(1), 'um descanso feito');
  const r0 = await p.recusas();
  await p.recolhe();
  await p.page.evaluate(() => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.endsWith('O Mirante dos Pesos')), 0, -2, 0, 0));
  ok(await p.ate(() => { const s = window.__arquivo.state(); return s.frases.every((f) => f === 'pe') && s.volta.laje === 0; }), 'fora da sala, as doze voltam a pôr-se de pé e a laje sobe');
  ok((await p.recusas()) === r0 && (await p.st()).door === 1, 'sem recusa, e com a porta aberta');
  await p.cx.close();
}
if (quer('salvo')) {
  console.log('── salvar e carregar ──');
  // (o dado da mão pode estar noutra face: o jogo salvo começa com a 6)
  const i = await (async () => { const p = await abre({ q: LINK }); const n = await p.page.evaluate(() => window.__mdd.state().room); await p.cx.close(); return n; })();
  const p = await abre({ q: 'cap6=1&', meta: { room: i, roomName: SALA, x: 0, z: 0.5 } });
  ok((await p.st()).volta?.acordada === true, 'um jogo salvo na sala, com o NÃO: a volta está lá');
  await TRES(p);
  await p.queima(5, 6);
  await p.page.evaluate(() => setInterval(() => { const v = window.__arquivo.state().volta; if (v.descansos.length === 4) window.__quatro = JSON.stringify(v.descansos); }, 50));
  await p.pesa(1);
  if (!ok(await p.ate(() => window.__arquivo.state().volta.aberta, null, 60000), 'aceite')) console.log('  os quatro:', await p.page.evaluate(() => window.__quatro));
  await p.recolhe();
  const salvaE = async () => {
    const at = await p.page.evaluate(() => window.__mdd.meta().at);
    await p.page.waitForFunction((t) => (window.__mdd.save(), window.__mdd.meta().at > t), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 'o jogo não salvou'));
    await p.page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
    await p.pronto();
  };
  await salvaE();
  const a = (await p.st()).volta;
  ok(a.aberta && a.laje === 4 && !a.vista, 'salvo antes de apanhar a gema: a laje continua em baixo, não se refaz nada');
  await abreNicho(p);
  await p.page.keyboard.press('e');
  ok(await p.ate(() => window.__mdd.gemState().gems.includes('arquivo'), null, 15000), 'apanhada');
  await p.page.waitForTimeout(6000);
  await salvaE();
  const b = await p.st();
  ok(b.volta.vista && b.door === 1 && b.frases.filter((f) => f === 'cinza').length === 6, 'salvo depois: a gema fica, o nicho fica aberto e vazio, as seis cinzas no lugar');
  await p.cx.close();
}
if (quer('tabua')) {
  console.log('── a tábua do nicho, com o Fogo ──');
  const i = 34;
  const p = await abre({ q: 'cap6=1&', meta: { room: i, roomName: SALA, x: 0, z: 0.5 }, flags: [...COM, 'arquivo6'] });
  ok((await p.st()).volta?.aberta === true, 'aceite noutra visita: a laje em baixo');
  await p.naMao();
  await p.face(3);
  await p.vai(-0.3, -13, -0.3, 1.4, -10.6, 3);
  await p.page.waitForTimeout(500);
  await p.act();
  if (!(await p.ate(() => window.__mdd.quiz().why.dieState !== 'hand', null, 4000))) console.log('  (o dado não saiu da mão: outra vez)', await p.page.evaluate(() => (window.__mdd.act(), JSON.stringify([window.__mdd.inv().prompt, window.__mdd.quiz().why]))));
  ok(await p.ate(() => window.__arquivo.state().volta.tampa, null, 60000), 'o Fogo queima-a, com a mira 3 graus torta');
  await p.recolhe();
  await p.vai(-0.3, -11.8, -0.3, 1.4, -10.6);
  ok(await p.ate(() => window.__mdd.inv().prompt === 'Pegar a gema'), 'e a gema alcança-se');
  await p.cx.close();
}
if (quer('maos')) {
  for (const tipo of ['toque', 'controle']) {
    console.log(`── ${tipo} ──`);
    const toque = tipo === 'toque';
    const p = await abre({ q: LINK, toque });
    if (!toque) await p.page.evaluate(() => { window.__pad.on = true; window.dispatchEvent(new Event('gamepadconnected')); });
    await p.page.waitForTimeout(800);
    const solta = async () => {
      if (toque) { const b = await p.page.locator('.touchbtns .btn-throw').boundingBox({ timeout: 60000 }); return p.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); }
      await p.page.evaluate(() => void (window.__pad.b[7] = 1));
      await p.page.waitForTimeout(250);
      await p.page.evaluate(() => void (window.__pad.b[7] = 0));
    };
    let bons = 0;
    const casos = [[0, 3], [4, -3], [8, 3], [11, -3]];
    for (const [i, torto] of casos) {
      await p.recolhe();
      await p.page.evaluate(() => window.__mdd.face(6));
      const [x, y, z] = await p.page.evaluate((i) => window.__arquivo.frase(i), i);
      await p.vai(x, -6.5, x, y, z, torto);
      await p.page.waitForTimeout(700);
      await solta();
      if (await p.ate((i) => window.__mdd.nao().dado?.id === `t${i}`, i, 15000)) bons++;
    }
    ok(bons === casos.length, `${tipo}: a mira 3 graus torta, e o NÃO entra na tábua certa (${bons} de ${casos.length})`);
    await p.cx.close();
  }
}

// ── O CAMINHO DE VOLTA, A PÉ ──
if (quer('caminho')) {
  console.log('── o caminho de volta, a pé (a tecla W, a passo, sem correr) ──');
  const SO_BIB = arg('--de') === 'biblioteca'; // (só o último trecho, da porta da cabine ao Arquivo)
  const tela = { width: 200, height: 112 };
  // (um jogo salvo de verdade: a metade de cima resolvida e guardada pelo nome (`fora`), como a viagem 3→4 a deixa. Com `?ir=` numa sala de baixo ela vem por resolver, e a volta dorme com razão)
  const salvo = async () => {
    const a = await abre({ q: LINK, tela });
    const fora = await a.page.evaluate(() => window.__mdd.rooms().map((r) => r.n.replace(/^Sala \d+ · /, '')).filter(Boolean));
    await a.cx.close();
    const b = await abre({ q: `cap6=1&ir=${arg('--de') ?? 'papeldeseda'}&`, tela });
    const meta = await b.page.evaluate(() => { const M = window.__mdd; const s = M.state(); const [x, , z] = M.worldToLocal(s.room, s.x, 0, s.z); return { room: s.room, roomName: M.rooms()[s.room].n.replace(/^Sala \d+ · /, ''), x, z, metade: 1, solvedHere: false }; });
    await b.cx.close();
    ok(fora.includes(SALA) && meta.roomName, `o jogo salvo: em «${meta.roomName}», com ${fora.length} salas resolvidas em cima`);
    return abre({ q: 'cap6=1&', meta, fora, tela });
  };
  const p = SO_BIB ? await abre({ q: LINK, tela }) : await salvo();
  const { page, ate } = p;
  await page.evaluate(() => {
    const M = window.__mdd;
    const T = M.three();
    window.__tempo = 0;
    // o tempo do jogo: o dt que a sala do jogador recebe
    window.__conta = () => T.rooms.forEach((r, i) => { if (!r || r.__c) return; r.__c = 1; const u = r.update.bind(r); r.update = (dt, t) => { if (M.state().room === i) window.__tempo += dt; u(dt, t); }; });
    window.__conta();
    const PR = 0.3;
    // o caminho dentro da sala, de onde ele está a (x, z), nas colisões dela agora
    window.__plano = (gx, gz, gy) => window.__malha(gx, gz, gy, 0.2);
    window.__malha = (gx, gz, gy, C) => {
      const s = M.state();
      const i = s.room;
      const r = T.rooms[i];
      const [x0, , z0] = M.worldToLocal(i, s.x, 0, s.z);
      const f0 = M.feet();
      const RS = new Map();
      const rects = (f) => { const k = Math.round(f * 4); if (!RS.has(k)) RS.set(k, r.rects(f).filter((q) => !(q[4] !== undefined && f >= q[4] - 0.3) && !(q[5] !== undefined && f < q[5] - 0.5))); return RS.get(k); };
      const livre = (x, z, f, mais = 0.02) => !rects(f).some((q) => { const dx = x - Math.max(q[0], Math.min(q[2], x)); const dz = z - Math.max(q[1], Math.min(q[3], z)); return dx * dx + dz * dz < (PR + (C < 0.2 ? 0.005 : mais)) ** 2; });
      const key = (a, b, f) => `${a},${b},${Math.round(f * 2)}`;
      const ini = { a: 0, b: 0, x: x0, z: z0, f: f0, g: 0, de: null };
      const abertos = [ini];
      const visto = new Map([[key(0, 0, f0), 0]]);
      let fim = null;
      let perto = 1e9;
      let melhor = ini;
      const h = (n) => Math.hypot(n.x - gx, n.z - gz);
      while (abertos.length && visto.size < 90000) {
        let m = 0;
        for (let k = 1; k < abertos.length; k++) if (abertos[k].g + h(abertos[k]) < abertos[m].g + h(abertos[m])) m = k;
        const n = abertos.splice(m, 1)[0];
        if (h(n) < perto) [perto, melhor] = [h(n), n];
        if (h(n) < 0.2 && (gy === undefined || Math.abs(n.f - gy) < 0.6)) { fim = n; break; }
        for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const [a, b] = [n.a + da, n.b + db];
          const [x, z] = [x0 + a * C, z0 + b * C];
          const f = r.groundY(x, z, n.f);
          if (f - n.f > 0.4 || n.f - f > 0.36 || !livre(x, z, f)) continue; // (nem salto, nem queda)
          const g = n.g + C * Math.hypot(da, db) * (livre(x, z, f, 0.2) ? 1 : 2.5); // (pelo meio dos degraus e das portas)
          const k = key(a, b, f);
          if ((visto.get(k) ?? 1e9) <= g) continue;
          visto.set(k, g);
          abertos.push({ a, b, x, z, f, g, de: n });
        }
      }
      if (!fim) return { falta: +perto.toFixed(2), casas: visto.size, onde: [melhor.x, melhor.z, melhor.f].map((v) => +v.toFixed(2)), barra: rects(melhor.f).filter((q) => melhor.x > q[0] - 0.6 && melhor.x < q[2] + 0.6 && melhor.z > q[1] - 0.6 && melhor.z < q[3] + 0.6), sala: r.name, de: [x0, z0, f0].map((v) => +v.toFixed(2)), a: [gx, gz] };
      const ps = [];
      for (let n = fim; n; n = n.de) ps.unshift(n);
      // (endireita: fica só o que é preciso para não encostar)
      const reta = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z); let f = a.f; for (let t = 0.1; t <= d; t += 0.1) { const [x, z] = [a.x + ((b.x - a.x) * t) / d, a.z + ((b.z - a.z) * t) / d]; const nf = r.groundY(x, z, f); if (Math.abs(nf - f) > 0.02 || !livre(x, z, nf, 0.12)) return false; f = nf; } return Math.abs(f - b.f) < 0.3; };
      const out = [ps[0]];
      for (let k = 0; k < ps.length - 1; ) { let j = Math.min(ps.length - 1, k + 60); while (j > k + 1 && !reta(ps[k], ps[j])) j--; out.push(ps[j]); k = j; }
      return { f: fim.f, pts: out.slice(1).map((n) => { const w = M.localToWorld(i, n.x, 0, n.z); return [w[0], w[2]]; }), m: +fim.g.toFixed(1) };
    };
    // segue uma lista de pontos do mundo, virando a cara para o próximo (a tecla W está em baixo)
    window.__segue = (pts, para) => new Promise((fim) => {
      let k = 0;
      let [ux, uz, preso, t0] = [0, 0, 0, window.__tempo];
      const passo = () => {
        const s = M.state();
        if (para && window.eval(para)) return fim({ ok: true, em: k });
        while (k < pts.length && Math.hypot(pts[k][0] - s.x, pts[k][1] - s.z) < 0.28) k++;
        if (k >= pts.length) return fim({ ok: true });
        if (Math.hypot(s.x - ux, s.z - uz) > 0.15) [ux, uz, preso, t0] = [s.x, s.z, 0, window.__tempo];
        else if (window.__tempo - t0 > 4 || ++preso > 1500) return fim({ ok: false, em: k, de: pts.length, sala: M.rooms()[s.room].n, x: +s.x.toFixed(2), z: +s.z.toFixed(2), pes: M.feet(), alvo: pts[k].map((v) => +v.toFixed(2)), quiz: M.quiz().ph, barra: M.rectsNear(s.x, s.z, 0.35), local: M.worldToLocal(s.room, s.x, 0, s.z).map((v) => +v.toFixed(2)), corre: +(window.__tempo - t0).toFixed(1), quadros: preso });
        M.look(Math.atan2(-(pts[k][0] - s.x), -(pts[k][1] - s.z)), 0);
        requestAnimationFrame(passo);
      };
      passo();
    });
  });
  const segue = async (pts, para) => { await page.keyboard.down('w'); const r = await page.evaluate(([p, q]) => window.__segue(p, q), [pts, para]); await page.keyboard.up('w'); return r; };
  const sala = () => page.evaluate(() => window.__mdd.rooms()[window.__mdd.state().room].n.replace(/^Sala \d+ · /, ''));
  // dentro da sala, até um ponto local dela
  const ateLocal = async (x, z, y) => {
    // (com a imagem lenta, o passo é comprido e pode falhar um degrau: vê onde os pés ficaram e replaneia)
    let s = null;
    for (let k = 0; k < 6; k++) {
      const r = await page.evaluate(([x, z, y]) => window.__plano(x, z, y), [x, z, y ?? undefined]);
      if (r.falta !== undefined) return ok(false, `  não há caminho em ${JSON.stringify(r)}`);
      s = await segue(r.pts);
      if (s.ok && Math.abs((await page.evaluate(() => window.__mdd.feet())) - r.f) < 0.4) return true;
    }
    return ok(false, `  ficou preso ${JSON.stringify(s)}`);
  };
  const local = (x, z) => page.evaluate(([x, z]) => { const w = window.__mdd.localToWorld(window.__mdd.state().room, x, 0, z); return [w[0], w[2]]; }, [x, z]);
  // sai para trás: à entrada da sala, pelo corredor, até dentro da anterior
  const paraTras = async (nome) => {
    const de = await sala();
    const t0 = await page.evaluate(() => window.__tempo);
    const e = await page.evaluate(() => { const r = window.__mdd.three().rooms[window.__mdd.state().room]; const o = r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 }; return [o.x + o.dx * 0.7, o.z + o.dz * 0.7, r.entranceY]; });
    if (!(await ateLocal(...e))) return false;
    const pts = await page.evaluate((nome) => {
      const M = window.__mdd;
      const i = M.state().room;
      const k = M.rooms().findIndex((r) => r.n.endsWith(nome));
      const c = M.connectors().find((q) => (q.from === k && q.to === i) || (q.from === i && q.to === k));
      if (!c) return null;
      const s = M.state();
      const ps = Math.hypot(c.pts[0][0] - s.x, c.pts[0][1] - s.z) < Math.hypot(c.pts.at(-1)[0] - s.x, c.pts.at(-1)[1] - s.z) ? c.pts : [...c.pts].reverse();
      const r = M.three().rooms[k];
      const o = r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 };
      const w = M.localToWorld(k, o.x - o.dx * 0.9, 0, o.z - o.dz * 0.9);
      return [...ps, [w[0], w[2]]];
    }, nome);
    if (!pts) return ok(false, `  não há corredor de ${de} a ${nome}`);
    const s = await segue(pts);
    const aqui = await sala();
    const t = (await page.evaluate(() => window.__tempo)) - t0;
    return ok(s.ok && aqui === nome, `${de} → ${nome}, para trás: ${t.toFixed(0)} s${s.ok ? '' : ` ${JSON.stringify(s)}`}`);
  };
  let [t0, t5, tv, viagem] = [0, 0, 0, 0];
  if (!SO_BIB) {
  await page.evaluate(() => { const M = window.__mdd; M.three().rooms[M.state().room].skip(); });
  await page.waitForTimeout(3000);
  t0 = await page.evaluate(() => window.__tempo);
  let foi = true;
  const TRAS = ['Pescoço Duro', 'Mal Contado', 'Vista Cansada', 'Lá no Fundo', 'Letra Miúda', 'Corrente de Ar', 'Retrato'];
  for (const n of TRAS.slice(TRAS.indexOf(await sala()) + 1)) if (!(foi = await paraTras(n))) break;
  t5 = await page.evaluate(() => window.__tempo);
  if (foi) console.log(`  da ${arg('--de') ?? 's12'} à porta da s5: ${(t5 - t0).toFixed(0)} s`);
  else await page.evaluate(() => { const M = window.__mdd; const i = M.rooms().findIndex((r) => r.n.endsWith('Retrato')); M.placeIn(i, 0, -10, 0, 0); });
  // a laje do elevador da cidade
  const alto = await page.evaluate(() => window.__c6retrato().SALA.elevador.alto);
  ok(await ateLocal(-14.75, -16), 's5: até à laje do elevador, a pé');
  ok(await ate((y) => window.__c6retrato().cabine >= y && window.__c6retrato().vai === 0, alto, 240000), 's5: ela sobe com ele até à cidade');
  const cais = await Promise.all([local(-20, -16), local(-26, -16), local(-26, -19)]);
  const c = await segue(cais);
  ok(c.ok && (await sala()) === 'Os Que Ficaram', `à cidade ${c.ok ? '' : JSON.stringify(c)}`);
  const cab = await page.evaluate(() => { const r = window.__mdd.three().rooms[window.__mdd.state().room]; return r.cabines[0]; });
  ok(await ateLocal(cab.x + cab.dx * 2.6, cab.z + cab.dz * 2.6, cab.y), 'pela cidade, a pé, à cabine da Biblioteca');
  await page.evaluate(([x, z]) => { const M = window.__mdd; const s = M.state(); const w = M.localToWorld(s.room, x, 0, z); M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), 0); }, [cab.x, cab.z]);
  ok(await ate(() => window.__mdd.inv().prompt === 'Entrar na cabine', null, 20000), 'a cabine oferece-se');
  tv = await page.evaluate(() => window.__tempo);
  await page.keyboard.press('e');
  // (o tempo da viagem, no relógio do jogo: cada imagem vale no máximo 0,05 s)
  await page.evaluate(() => { window.__viagem = 0; let u = performance.now(); const q = () => { const n = performance.now(); if (window.__mdd.viagemEstado()) window.__viagem += Math.min(0.05, (n - u) / 1000); u = n; requestAnimationFrame(q); }; q(); });
  const fim = Date.now() + 600000; // (a metade a montar-se, num computador cheio)
  while (Date.now() < fim) { const v = await page.evaluate(() => [window.__mdd.viagemEstado(), window.__mdd.metade().metade, window.__viagem]); viagem = v[2]; if (v[1] === 0 && !v[0]?.fase) break; await page.waitForTimeout(200); }
  ok((await sala()) === 'A Biblioteca', `a viagem até à Biblioteca (${viagem ? `${viagem.toFixed(0)} s` : JSON.stringify(await page.evaluate(() => window.__mdd.viagemEstado()))})`);
  await page.waitForTimeout(2500);
  console.log(`  da s5 à cabine: ${(tv - t5).toFixed(0)} s; a viagem: ${viagem.toFixed(0)} s`);
  } else {
    await page.evaluate(() => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Biblioteca')), -4.6, -24.5, 0, 0));
    await page.waitForTimeout(1500);
  }
  await page.evaluate(() => window.__conta());
  const tb = await page.evaluate(() => window.__tempo);
  // o Átrio, a porta nova, o poço da s9
  // PENDENTE: a porta nova só abre por quem vem do lado da s9 e não se guarda; a cabine monta a metade de novo, e ela está fechada. O resto mede-se com o gancho dela.
  const fechada = await page.evaluate(() => { const M = window.__mdd; const r = M.three().rooms[M.state().room]; return r.rects(0).some((q) => Math.abs(q[0] - 6) < 0.05 && q[1] < -0.05 && q[3] > -0.05 && q[4] === 3.5 && q[2] - q[0] < 0.5); });
  if (fechada) { console.log('! a porta nova do Átrio está FECHADA para quem chega pela cabine (biblioteca.ts); abre-se aqui com __bibNova, só para medir o resto'); await page.evaluate(() => window.__bibNova(1)); await page.waitForTimeout(1500); }
  const lig = (id) => page.evaluate((id) => { const M = window.__mdd; const T = M.three().rooms; const out = {}; for (const [n, k] of [['A Biblioteca', 'bib'], ['A Volta à Biblioteca', 'ele'], ['O Arquivo Alto', 'arq']]) { const i = M.rooms().findIndex((r) => r.n.endsWith(n)); const l = (T[i].links ?? []).find((q) => q.id === id); if (l) out[k] = { i, x: l.at.x, z: l.at.z, dx: l.at.dx, dz: l.at.dz, y: l.y ?? 0 }; } return out; }, id);
  const onde = () => page.evaluate(() => { const M = window.__mdd; const s = M.state(); return { sala: M.rooms()[s.room].n, local: M.worldToLocal(s.room, s.x, 0, s.z).map((v) => +v.toFixed(2)), pes: M.feet(), barra: M.rectsNear(s.x, s.z, 0.3).map((q) => q.local ?? q.mundo) }; });
  const passa = async (id, de, para, nome, lado = 0) => {
    const l = await lig(id);
    const a = l[de];
    const b = l[para];
    if (!a || !b) return ok(false, `  a ligação ${id} ${JSON.stringify(l)}`);
    // (cada ponta aponta para fora da sala dela, ou para dentro: serve o lado que se pisa)
    // (malha fina se a grossa não acha: a estante do giz, na passarela, deixa 66 cm para um corpo de 60)
    const dentro = async (o) => { for (const [s, C] of [[-1, 0.2], [1, 0.2], [-1, 0.05]]) { const r = await page.evaluate(([x, z, y, C]) => window.__malha(x, z, y, C), [o.x + s * o.dx * 0.9, o.z + s * o.dz * 0.9, o.y, C]); if (r.pts) return r; } return null; };
    const r = await dentro(a);
    if (!r) return ok(false, `  ${nome}: não há caminho até à ligação ${id} ${JSON.stringify(await onde())}`);
    const s1 = await segue(r.pts);
    // (as paredes das alas da Biblioteca, sem altura, tapam parte dos dois vãos de cima: a porta alta passa-se encostado ao lado do fundo)
    const pts = await page.evaluate(([a, b]) => { const M = window.__mdd; const c = M.connectors().find((q) => (q.from === a.i && q.to === b.i && Math.abs(q.y - (M.localToWorld(a.i, 0, a.y, 0)[1])) < 0.6) || (q.from === b.i && q.to === a.i && Math.abs(q.y - (M.localToWorld(a.i, 0, a.y, 0)[1])) < 0.6)); if (!c) return null; const s = M.state(); return Math.hypot(c.pts[0][0] - s.x, c.pts[0][1] - s.z) < Math.hypot(c.pts.at(-1)[0] - s.x, c.pts.at(-1)[1] - s.z) ? c.pts : [...c.pts].reverse(); }, [a, b]);
    if (!pts) return ok(false, `  ${nome}: sem corredor ${id}`);
    const u = pts.at(-1);
    const v = pts.at(-2);
    const L = Math.hypot(u[0] - v[0], u[1] - v[1]);
    const s2 = await segue([...pts, [u[0] + ((u[0] - v[0]) / L) * 0.9, u[1] + ((u[1] - v[1]) / L) * 0.9]].map(([x, z]) => [x, z + lado]), `window.__mdd.state().room === ${b.i} && window.__mdd.connectors().length > 0`);
    return ok(s1.ok && s2.ok, `${nome}${s1.ok && s2.ok ? '' : ` ${JSON.stringify([s1, s2])}`}`);
  };
  if (process.argv.includes('--alto')) { // (só a passarela alta)
    const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('A Biblioteca')));
    await page.evaluate((i) => window.__mdd.placeIn(i, 5.23, -1.95, 0, 0, 8.8), i);
    await page.waitForTimeout(1500);
    ok(await passa('bib-arquivo', 'bib', 'arq', 'pela porta alta ao Arquivo', -0.5), `no Arquivo: ${await sala()}`);
    await browser.close();
    process.exit(0);
  }
  const certo = await passa('bib-terreo', 'bib', 'ele', 'pelo Átrio à porta nova, e ao patamar do poço da s9');
  if (certo) {
    const S9 = await page.evaluate(() => ({ x: 1.2, z0: -13.9 }));
    const roda = async (y, dentro) => { if (!dentro) await ateLocal(S9.x, S9.z0 + 1.1, y); await page.evaluate(() => { const M = window.__mdd; const s = M.state(); const w = M.localToWorld(s.room, 1.2, 0, -13.9); M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), -0.2); }); const q = await ate(() => /manivela/i.test(window.__mdd.inv().prompt ?? ''), null, 15000); await page.keyboard.press('e'); return q; };
    if (!(await page.evaluate(() => window.__plano(-0.2, -12.2, 6.5).pts))) ok(await roda(6.5), 'a manivela do patamar chama a gaiola');
    ok((await page.waitForFunction(() => { const r = window.__plano(-0.2, -12.2, 6.5); return !!r.pts; }, null, { timeout: 150000, polling: 1500 }).then(() => true, () => false)) && (await ateLocal(-0.2, -12.2, 6.5)), 'ela desce, e entra-se');
    ok(await roda(6.5, true), 'e, de dentro, leva-o ao alto');
    ok(await ate(() => window.__mdd.feet() > 15.2, null, 120000), 'no 2.º andar da Biblioteca');
    await page.waitForTimeout(1500);
    ok(await passa('bib-alto', 'ele', 'bib', 'pela galeria à passarela alta'), 'à passarela alta');
    ok((await passa('bib-arquivo', 'bib', 'arq', 'pela porta alta ao Arquivo', -0.5)) && (await sala()) === SALA, 'e está no Arquivo');
    const t9 = await page.evaluate(() => window.__tempo);
    const da5 = tv - t5 + viagem + (t9 - tb);
    console.log(`  da Biblioteca ao Arquivo: ${(t9 - tb).toFixed(0)} s`);
    if (!SO_BIB) console.log(`  DA S5: ${(da5 / 60).toFixed(1)} min; DA S12: ${((da5 + t5 - t0) / 60).toFixed(1)} min (a passo; a correr, 1,35 vezes menos no que se anda)`);
    ok((await p.st()).volta?.acordada === true, 'e, vindo assim, a volta está à espera dele');
  }
  await p.cx.close();
}
ok(!erros.length, `sem erros no navegador ${erros.slice(0, 3).join(' | ').slice(0, 300)}`);
await browser.close();
console.log(falhas ? `\nFALHOU: ${falhas}` : '\nOK');
process.exit(falhas ? 1 : 0);
