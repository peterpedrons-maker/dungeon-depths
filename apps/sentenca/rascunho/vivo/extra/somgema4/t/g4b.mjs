// A GEMA 4 DO CAPÍTULO 5 JOGADA (docs/cap5/puzzles.md §17), e a sala do capítulo 1 jogada inteira COM e SEM a chave: «O Fogo que Corre» tem de ser a mesma
// para quem não tem a face 5. Precisa do servidor (sem HMR). Uso: node tools/verify_c5_gema4_jogo.mjs [--url http://127.0.0.1:5321/] [--so antiga|sem|volta|salvo] [--fotos pasta]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
let chromium;
try { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const URL0 = arg('--url') ?? 'http://127.0.0.1:5321/';
const SO = arg('--so');
const FOTOS = arg('--fotos');
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; return c; };
const SALA = 'O Fogo que Corre';
const X = [-5, 0, 5];
const DZ = [4.2, 9.2, 14.2];
const HY = [0.25, 0.55, 0.25, 1.85, 1.0, 1.0, 1.85, 1.4, 0.25];
const Z0 = -18;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const CAP1 = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres'];
const DEPOIS = [...CAP1, 'peso', 'eco', 'passagem1', 'passagem2', 'cap3', 'troca', 'passagem3', 'cap4', 'fim4', 'deslizar'];

async function abre(chave, flags, resolvida, gems = []) {
  const cx = await browser.newContext({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  const page = await cx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(() => { window.__cont = []; let n0 = 0; const t0 = performance.now(); setInterval(() => { const a = window.__mdd?.audio?.(); if (!a) return; const nv = a.logN === n0 ? [] : a.log.slice(-Math.min(a.log.length, a.logN - n0)); n0 = a.logN; const T = Math.round((performance.now() - t0) / 100) / 10; for (const k of nv) window.__cont.push([T, String(k.name ?? k.n ?? k)]); window.__c4n = a.amb.c4?.n; for (const l of Object.keys(a.amb.c4 ?? {})) if (l !== 'n' && a.amb.c4[l] > 0.01) window.__cont.push([T, 'laco:' + l, a.amb.c4[l]]); }, 60); });
  await page.addInitScript(([meta, prog, diario, quiz]) => {
    if (localStorage.getItem('teste-posto')) return;
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', prog], ['mdd-slot1-diary', diario], ['mdd-slot1-quiz', quiz]]) localStorage.setItem(k, v);
  }, [
    JSON.stringify({ room: 19, roomName: SALA, x: 2.6, z: 0.6, feet: 0, yaw: 0, solvedHere: resolvida, bonus: [], gems: gems.length, time: 100, chapter: 5, duro: true, done: [], metade: 0, fora: [], face: 3, at: 1 }),
    JSON.stringify({ flags: Object.fromEntries(flags.map((k) => [k, true])), burned: {} }),
    JSON.stringify({ gems, rooms: [SALA], strokes: [], stamps: [] }),
    JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))),
  ]);
  await page.goto(`${URL0}?${chave ? 'cap5=1&' : ''}titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  if (process.argv.includes('--console')) page.on('console', (m) => /error|warn/.test(m.type()) && console.log('   [console]', m.text().slice(0, 300)));
  page.on('crash', () => console.log('  (a página caiu: falta de memória?)'));
  const pronto = async () => {
    await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 }).catch(async () => console.log('  (não chegou a jogar)', JSON.stringify(await page.evaluate(() => window.__mdd?.boot?.() ?? document.body.innerText.slice(0, 200))).slice(0, 600), erros.join(' | ')));
    await page.waitForTimeout(3000);
    await page.keyboard.press('Shift'); await page.mouse.click(160, 90); await page.waitForTimeout(6000);
    console.log('AUDIO', JSON.stringify(await page.evaluate(() => { const a = window.__mdd.audio(); return { n: a.logN, c4: a.amb.c4 }; })));
  };
  await pronto();
  if (FOTOS) await page.addStyleTag({ content: '.clicktoplay { display: none !important }' });
  const ate = (f, a, ms = 40000) => page.waitForFunction(f, a, { timeout: ms * 4, polling: 40 }).then(() => true, () => page.evaluate(f, a).then((x) => !!x, () => false)); // (a página parada a montar imagens: pergunta outra vez no fim)
  const lit = () => page.evaluate((n) => window.__fires[n]().lit.map((b, i) => (b ? i : '')).join(''), SALA);
  const solto = () => ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 30000);
  // o dado de Fogo na tigela do braseiro i
  const acende = async (i) => {
    await solto();
    await page.evaluate(([x, y, z]) => { window.__mdd.face(3); window.__mdd.drop(x, y, z); }, [X[i % 3], HY[i] + (i === 4 ? 0.95 : 1.3), Z0 + DZ[(i / 3) | 0]]);
    return ate(([n, i]) => window.__fires[n]().lit[i], [SALA, i], 8000);
  };
  const vai = (x, z, a, b, c) => page.evaluate(([n, x, z, a, b, c]) => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.includes(n)), x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6, Math.hypot(a - x, c - z)), 0), [SALA, x, z, a, b, c]);
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/g4_${n}.png`, timeout: 90000 }).catch(() => console.log('  (sem foto:', n + ')'));
  return { cx, page, erros, ate, lit, solto, acende, vai, foto, pronto };
}
const resolvida = (p) => p.page.evaluate((n) => window.__fires[n]().solved, SALA);

// o puzzle do capítulo 1, como ele sempre foi: a recusa, e a solução (o centro; quando ele começa a morrer, o canto da frente à esquerda)
async function antiga(nome, chave, flags) {
  const p = await abre(chave, flags, false);
  console.log(`── a sala do capítulo 1, ${nome} ──`);
  const nada = await p.page.evaluate((n) => { const r = window.__mdd.rooms().findIndex((q) => q.n.includes(n)); return { sala: window.__mdd.state().room === r, paradas: Object.keys(window.__mdd.entao().paradas).length }; }, SALA);
  ok(nada.sala && !nada.paradas, 'carrega na sala, sem nenhuma parada do Deslizar');
  const n0 = await p.page.evaluate(() => window.__mdd.recusas().n);
  ok(await p.acende(4), 'fogo no centro, só ele');
  ok(await p.ate((n) => window.__mdd.recusas().n > n, n0, 60000), 'tudo se apaga: a Casa recusa');
  await p.page.waitForTimeout(3500);
  ok(await p.acende(4), 'fogo no centro outra vez');
  await p.ate((n) => { const f = window.__fires[n]().lit; return f[0] && f[2] && f[8]; }, SALA, 30000);
  ok(await p.acende(6), 'os três cantos acesos: fogo no canto da frente à esquerda');
  ok(await p.ate((n) => window.__fires[n]().solved, SALA, 30000), 'a porta abre');
  await p.page.waitForTimeout(9000);
  const l = await p.lit();
  // (o 7 pega depois: a canaleta do 6, que já corria quando a porta abriu, chega ao fim. É o jogo publicado, igual com e sem a chave)
  ok(l === '02678', `resolvida, os quatro cantos ficam acesos, e só a canaleta que já corria ainda chega (${l})`);
  ok(!p.erros.length, `sem erros no navegador ${p.erros.join(' | ').slice(0, 200)}`);
  { const c = await p.page.evaluate(() => [window.__cont, window.__c4n]); const G = {}; for (const [, n, v] of c[0]) { if (/^step_|crackle/.test(n)) continue; const g = (G[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } console.log('SONS c4n=' + c[1], Object.entries(G).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); }
  await p.cx.close();
}

if (!SO || SO === 'antiga') { await antiga('sem a chave', false, CAP1); await antiga('com a chave, sem a face 5', true, CAP1); }
if (!SO || SO === 'sem') {
  const p = await abre(true, DEPOIS.filter((f) => f !== 'deslizar'), true);
  console.log('── já resolvida, com a chave, sem a face 5 ──');
  await p.acende(7);
  await p.page.waitForTimeout(1500);
  const e = await p.page.evaluate(() => ({ par: Object.keys(window.__mdd.entao().paradas).length }));
  ok((await p.lit()) === '' && !e.par, 'nada pega, nada desliza: a sala está como o capítulo 1 a deixou');
  await p.vai(0, -3, 0, 2.6, 2);
  await p.page.waitForTimeout(1200);
  await p.foto('sem');
  { const c = await p.page.evaluate(() => [window.__cont, window.__c4n]); const G = {}; for (const [, n, v] of c[0]) { if (/^step_|crackle/.test(n)) continue; const g = (G[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } console.log('SONS c4n=' + c[1], Object.entries(G).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); }
  await p.cx.close();
}
if (!SO || SO === 'volta') {
  const p = await abre(true, DEPOIS, true);
  console.log('── a volta, com a face 5 ──');
  const { page, ate, vai, foto } = p;
  ok(await resolvida(p), 'a sala continua resolvida, a porta aberta');
  await vai(0, -3.4, 0, 2.6, 2);
  await page.waitForTimeout(1500);
  await foto('frase');
  // o rastro pelo gesto do jogo: a face 5 posta na 1ª parada, e empurrada pela mira
  const olha = async (de, para) => { const [x, z] = [X[para % 3], Z0 + DZ[(para / 3) | 0] + 0.86]; await vai(de[0], de[1], x, HY[para] + 0.12, z); };
  const rastro = async (ids) => {
    await p.solto();
    await page.evaluate(() => window.__mdd.face(5));
    await page.evaluate(([x, y, z]) => window.__mdd.drop(x, y, z), [X[ids[0] % 3], HY[ids[0]] + 0.3, Z0 + DZ[(ids[0] / 3) | 0] + 0.86]);
    if (!(await ate((id) => window.__mdd.entao().dado?.ids.join() === id, `${ids[0]}`, 12000))) return `não assentou ${JSON.stringify(await page.evaluate(() => [window.__mdd.entao(), window.__mdd.quiz().why.dieState]))}`;
    for (let k = 1; k < ids.length; k++) {
      await olha([0, 0.4], ids[k]);
      if (!(await ate((id) => window.__mdd.entao().mira === id, `${ids[k]}`, 6000))) return `a mira não acha o ${ids[k]} da entrada`;
      await page.keyboard.press('e');
      if (!(await ate((s) => window.__mdd.entao().dado?.ids.join(' ') === s, ids.slice(0, k + 1).join(' '), 25000))) return `não chegou ao ${ids[k]}`;
    }
    return '';
  };
  const eco = async () => { await page.evaluate(() => window.__mdd.face(1)); await vai(0, 0.4, 0, 1.6, -18); await page.keyboard.press('g'); return ate(() => !!window.__mdd.entao().eco, null, 12000); };
  const m1 = await rastro([8, 5]);
  ok(!m1, `o dado sobe uma canaleta (8→5) ${m1}`);
  await foto('sobe');
  ok(await eco(), 'o eco segura o rastro');
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  await p.acende(8);
  ok(await ate((n) => window.__fires[n]().lit[5], SALA, 15000), 'fogo no 8: a luz sobe e o 5 pega (o fogo nunca tinha subido)');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 60000), 'tudo se apaga: a Casa recusa');
  await page.waitForTimeout(3500);
  ok((await resolvida(p)) && !(await p.lit()) && !(await page.evaluate(() => window.__mdd.entao().eco)), 'e refaz só os braseiros e o rastro: a porta fica aberta');
  const m2 = await rastro([7, 6, 7, 3, 7, 8, 5]);
  ok(!m2, `o rastro 7→6→7→3→7→8→5, empurrado da entrada pela mira ${m2}`);
  ok(await eco(), 'o eco segura o rastro');
  await foto('rastro');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await p.acende(7), 'fogo no 7');
  let mais = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 40000 && mais < 9) { mais = Math.max(mais, (await p.lit()).length); await page.waitForTimeout(60); }
  ok(mais === 9, `os nove acesos no mesmo instante (${mais})`);
  await foto('nove');
  await p.solto();
  await vai(3.6, 0.2, 3.6, 1.35, 2);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema', null, 15000), 'o nicho ao lado da entrada se abre: a gema se alcança');
  await foto('gema');
  await page.keyboard.press('e');
  ok(await ate(() => window.__mdd.gemState().gems.includes('seguir'), null, 10000), 'a gema 4 é do jogador');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n, 'sem recusa');
  await page.waitForTimeout(6000);
  { const c = await p.page.evaluate(() => [window.__cont, window.__c4n]); const G = {}; for (const [, n, v] of c[0]) { if (/^step_|crackle/.test(n)) continue; const g = (G[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } console.log('SONS c4n=' + c[1], Object.entries(G).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); }
  await page.evaluate(() => window.__mdd.save());
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await p.pronto();
  ok((await page.evaluate(() => window.__mdd.gemState().gems.includes('seguir'))) && (await resolvida(p)), 'salvo e recarregado: a gema fica, a sala resolvida');
  ok(!p.erros.length, `sem erros no navegador ${p.erros.join(' | ').slice(0, 200)}`);
  { const c = await p.page.evaluate(() => [window.__cont, window.__c4n]); const G = {}; for (const [, n, v] of c[0]) { if (/^step_|crackle/.test(n)) continue; const g = (G[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } console.log('SONS c4n=' + c[1], Object.entries(G).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); }
  await p.cx.close();
}
if (!SO || SO === 'salvo') {
  const p = await abre(true, DEPOIS, true, ['seguir']);
  console.log('── a gema já pega, carregada e recarregada ──');
  for (const v of ['carregada', 'recarregada']) {
    if (v === 'recarregada') {
      await p.page.evaluate(() => window.__mdd.save());
      await p.page.waitForTimeout(3000);
      await p.page.reload({ waitUntil: 'domcontentloaded' });
      await p.pronto();
    }
    ok((await p.page.evaluate(() => window.__mdd.gemState().gems.includes('seguir'))) && (await resolvida(p)), `${v}: a gema fica, a sala resolvida`);
    await p.vai(3.6, 0.2, 3.6, 1.35, 2);
    await p.page.waitForTimeout(3000);
    ok((await p.page.evaluate(() => window.__mdd.inv().prompt)) === null, `${v}: o nicho aberto e vazio, nada a pegar`);
  }
  ok(!p.erros.length, `sem erros no navegador ${p.erros.join(' | ').slice(0, 200)}`);
  { const c = await p.page.evaluate(() => [window.__cont, window.__c4n]); const G = {}; for (const [, n, v] of c[0]) { if (/^step_|crackle/.test(n)) continue; const g = (G[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } console.log('SONS c4n=' + c[1], Object.entries(G).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); }
  await p.cx.close();
}
await browser.close();
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nOK');
process.exit(falhas ? 1 : 0);
