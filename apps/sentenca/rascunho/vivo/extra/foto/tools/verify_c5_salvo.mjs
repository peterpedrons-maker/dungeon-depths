// O JOGO SALVO E RECARREGADO no fim do capítulo 5 (s15 «Quase Sem Som», s16 «Cinco Linhas»: docs/cap5/puzzles.md §16.10). Põe um salvo no aparelho, como o
// jogo o grava, carrega, joga um pouco, salva pelo próprio jogo, recarrega a página e confere o que voltou. Precisa do servidor (sem HMR).
// Uso: node tools/verify_c5_salvo.mjs [--url http://127.0.0.1:5321/] [--so <parte do nome de um caso>]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const URL0 = arg('--url') ?? 'http://127.0.0.1:5321/';
const SO = arg('--so');
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) falhas++; return c; };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const F4 = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'peso', 'eco', 'passagem1', 'passagem2', 'cap3', 'troca', 'passagem3', 'cap4', 'fim4', 'deslizar'];
const F6 = [...F4, 'atravessar', 'cap5'];

async function caso(nome, { sala, x, z, feet, yaw = 0, resolvida = false, flags = F4, gems = [], done = [] }, f) {
  if (SO && !nome.includes(SO)) return;
  const cx = await browser.newContext({ viewport: { width: 320, height: 180 } });
  const page = await cx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && /\[salvo\]/.test(m.text()) && erros.push(m.text()));
  await page.addInitScript(([meta, prog, diario, quiz]) => {
    if (localStorage.getItem('teste-posto')) return;
    localStorage.setItem('teste-posto', '1');
    localStorage.setItem('mdd-slot', '1');
    localStorage.setItem('mdd-slot1-meta', meta);
    localStorage.setItem('mdd-slot1-progress', prog);
    localStorage.setItem('mdd-slot1-diary', diario);
    localStorage.setItem('mdd-slot1-quiz', quiz);
  }, [
    JSON.stringify({ room: 93, roomName: sala, x, z, feet, yaw, solvedHere: resolvida, bonus: [], gems: gems.length, time: 100, chapter: 5, duro: true, done, metade: 1, fora: [], face: 3, at: 1 }),
    JSON.stringify({ flags: Object.fromEntries(flags.map((k) => [k, true])), burned: {} }),
    // (o caderno guarda a sala visitada com o número dela na tela, que é automático: todos os números servem)
    JSON.stringify({ gems, rooms: [sala, ...done].flatMap((n) => Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · ${n}`)), strokes: [], stamps: [] }),
    JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))),
  ]);
  const ate = (g, a, ms = 30000) => page.waitForFunction(g, a, { timeout: ms * 4, polling: 400 }).then(() => true, () => page.evaluate(g, a).then((x) => !!x, () => false)); // (a página parada a montar imagens: pergunta outra vez no fim)
  const pronto = async () => {
    await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
  };
  const est = () =>
    page.evaluate(() => {
      const s = window.__mdd.state();
      const q = (h) => { if (!window[h]) return null; const { SALA, altarD, pedra, ...r } = window[h](); return r; };
      const i = s.room;
      const o = window.__mdd.w(i, 0, 0, 0);
      const j = window.__mdd.rooms().findIndex((r) => r.n.includes('Cinco Linhas'));
      const p = window.__mdd.w(j, 0, 0, 0);
      return { sala: window.__mdd.rooms()[i].n.replace(/^Sala \d+ · /, ''), x: +(s.x - o[0]).toFixed(2), z: +(s.z - o[2]).toFixed(2), x16: +(s.x - p[0]).toFixed(2), z16: +(s.z - p[2]).toFixed(2), pes: +window.__mdd.feet().toFixed(2), quase: q('__c5quase'), cinco: q('__c5cinco') };
    });
  const recarrega = async () => {
    const antes = await page.evaluate(() => window.__mdd.meta().at);
    await page.evaluate(() => window.__mdd.save());
    await ate((a) => window.__mdd.meta().at > a, antes, 10000);
    const m = await page.evaluate(() => { const { thumb, ...r } = window.__mdd.meta(); return r; });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await pronto();
    return m;
  };
  const poe = (n, x, z, yaw, feet) => page.evaluate(([n, x, z, yaw, feet]) => window.__mdd.placeIn(window.__mdd.rooms().findIndex((r) => r.n.includes(n)), x, z, yaw, 0, feet), [n, x, z, yaw, feet]);
  try {
    await page.goto(`${URL0}?cap6=0&titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
    await pronto();
    console.log(`── ${nome} ──`);
    await f({ page, ate, est, recarrega, poe, nome });
  } catch (e) {
    ok(false, `${nome}: ${e.message.split('\n')[0]}`);
  }
  ok(!erros.length, `${nome}: sem erros no navegador ${erros.join(' | ').slice(0, 300)}`);
  await cx.close();
}
const perto = (a, b, d = 0.4) => Math.abs(a - b) < d;
const S15 = 'Quase Sem Som';
const S16 = 'Cinco Linhas';
const fica = (e, sala, x, z, pes, m) => ok(e.sala === sala && perto(e.x, x) && perto(e.z, z) && perto(e.pes, pes, 0.3), `${m} (${e.sala} ${e.x} ${e.z}, pés ${e.pes})`);

await caso('s15 no meio, com a gema', { sala: S15, x: 3, z: -8, feet: 0, gems: ['c11'] }, async ({ page, ate, est, recarrega }) => {
  const e0 = await est();
  fica(e0, S15, 3, -8, 0, 'carrega no lugar');
  ok(e0.quase.nicho.pega && e0.quase.nicho.aberto && !e0.quase.porta, 'a gema já pega: o nicho aberto e vazio; a porta fechada');
  const zero = [e0.quase.cima, e0.quase.baixo].join();
  await page.evaluate(() => window.__mdd.face(4));
  await page.evaluate(() => window.__mdd.placeIn(window.__mdd.state().room, 5, -12, -Math.PI / 2, -0.2, 0));
  await ate(() => window.__mdd.inv().prompt === 'Tocar a parede');
  await page.keyboard.press('e');
  await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1);
  for (const k of [0, 4]) {
    const c = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
    await page.mouse.click(...c);
    await ate((k) => (k ? !window.__mdd.troca().marca : !!window.__mdd.troca().marca), k, 9000);
    await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  }
  ok([(await est()).quase.cima, (await est()).quase.baixo].join() !== zero, 'uma troca feita');
  await recarrega();
  const e = await est();
  ok([e.quase.cima, e.quase.baixo].join() === zero && [e.quase.ve.cima, e.quase.ve.baixo].join() === zero, 'recarregada, a sala volta ao começo nos dois mundos (o salvo não guarda o meio de um puzzle)');
  fica(e, S15, 5, -12, 0, 'e o jogador onde estava');
});
await caso('s15 resolvida', { sala: S15, x: -0.2, z: -20, feet: 0, resolvida: true }, async ({ est, recarrega }) => {
  for (const v of ['carregada', 'recarregada']) {
    if (v === 'recarregada') await recarrega();
    const e = await est();
    fica(e, S15, -0.2, -20, 0, v);
    ok(e.quase.porta === 1 && e.quase.cima.startsWith('41520') && e.quase.baixo.startsWith('05314') && e.quase.ve.cima === e.quase.cima && e.quase.ve.baixo === e.quase.baixo && !e.quase.nicho.aberto, 'a porta aberta, as duas linhas certas, o nicho da gema ainda fechado');
  }
});
await caso('s16 no meio', { sala: S16, x: -3, z: -6.7, feet: -4 }, async ({ page, ate, est, recarrega }) => {
  const e0 = await est();
  fica(e0, S16, -3, -6.7, -4, 'carrega no lugar');
  await page.evaluate(() => { window.__mdd.face(3); window.__mdd.placeIn(window.__mdd.state().room, -3, -6.7, 0, -0.88, -4); });
  await page.waitForTimeout(2500); // (numa máquina lenta, a mira só vira no quadro seguinte)
  await page.keyboard.press('g');
  ok(await ate(() => window.__c5cinco().placas[0] !== '_', null, 12000), 'uma placa escrita');
  await page.keyboard.press('g');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await page.evaluate(() => window.__mdd.placeIn(window.__mdd.state().room, 0.4, -4.1, 0, -0.3, -4));
  await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5cinco().chamas[0] > 0, null, 12000), 'a luz a ler, uma chama na porta: salva-se aí');
  await recarrega();
  const e = await est();
  ok(e.cinco.fase === 'quieta' && !/[a-z]/.test(e.cinco.placas) && e.cinco.chamas.join('') === '00000' && !e.cinco.laje && !e.cinco.saida, 'recarregada, a sala volta ao começo');
  fica(e, S16, 0.4, -4.1, -4, 'e o jogador onde estava');
});
await caso('s16 resolvida, antes do altar', { sala: S16, x: -5.9, z: -11, feet: 0, yaw: Math.PI / 2, resolvida: true }, async ({ page, ate, est, recarrega }) => {
  const e0 = await est();
  fica(e0, S16, -5.9, -11, 0, 'carrega diante do altar');
  ok(e0.cinco.laje === 1 && e0.cinco.altar === 'cracked' && !e0.cinco.saida, 'a laje no chão, a pedra rachada, a porta do oeste fechada');
  ok(await ate(() => window.__mdd.inv().prompt === 'Empurrar a pedra', null, 15000), '«Empurrar a pedra»');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5cinco().altar === 'open', null, 30000), 'o nicho se abre: salva-se no meio do ritual');
  await recarrega();
  const e = await est();
  ok(e.cinco.altar === 'cracked' && e.cinco.laje === 1 && !e.cinco.saida, 'recarregada, o ritual recomeça da pedra rachada');
  const t0 = Date.now();
  while (Date.now() - t0 < 150000 && !(await page.evaluate(() => window.__c5cinco().altar === 'done' && window.__c5cinco().saida >= 1))) {
    const p = await page.evaluate(() => window.__mdd.inv().prompt);
    if (await page.evaluate(() => window.__mdd.state().book ?? false)) await page.keyboard.press('j');
    else await page.keyboard.press(p ? 'e' : 'Enter');
    await page.waitForTimeout(700);
  }
  ok(await page.evaluate(() => window.__mdd.flags().atravessar === true && window.__c5cinco().saida >= 1), 'e vai até o fim: a face 6, a porta aberta');
  await recarrega();
  const e2 = await est();
  ok(e2.cinco.altar === 'done' && e2.cinco.saida === 1 && e2.cinco.laje === 1, 'recarregada com a face 6: o altar aberto e vazio, as duas portas abertas');
  ok((await page.evaluate(() => window.__mdd.face?.length !== undefined && window.__mdd.flags().atravessar)) === true, 'a face 6 continua do jogador');
});
for (const [onde, y] of [['embaixo', 0], ['no meio da subida', 11.3], ['quase no alto', 21], ['no alto', 24]])
  await caso(`no elevador, ${onde}`, { sala: S16, x: -14, z: -2.4, feet: y, yaw: Math.PI / 2, resolvida: true, flags: y === 24 ? [...F6, 'fim5'] : F6 }, async ({ page, ate, est }) => {
    const e0 = await est();
    ok(e0.sala === S16 && perto(e0.x, -14) && perto(e0.z, -2.4) && Math.abs(e0.pes - e0.cinco.cabine) < 0.3 && e0.pes > y - 0.5, `carrega em cima da laje, na altura salva (pés ${e0.pes}, laje ${e0.cinco.cabine})`);
    ok(await ate((y) => (y === 24 ? window.__c5cinco().cabine < 23 : window.__c5cinco().cabine > y + 1), y, 70000), y === 24 ? 'e ela desce com quem ficou em cima' : 'e ela segue para o alto');
    const e1 = await est();
    ok(Math.abs(e1.pes - e1.cinco.cabine) < 0.6, `com o jogador em cima (pés ${e1.pes}, laje ${e1.cinco.cabine})`);
    if (y === 21) {
      await ate(() => window.__c5cinco().cabine >= 24, null, 30000);
      await page.evaluate(() => window.__mdd.look(Math.PI / 2, 0));
      await page.keyboard.down('w');
      ok(await ate(() => !!document.querySelector('.done'), null, 30000), 'no alto, a tela «continua», uma vez');
      await page.keyboard.up('w');
    }
  });
await caso('na soleira do alto', { sala: S16, x: -15.6, z: -1.95, feet: 24, yaw: Math.PI / 2, resolvida: true, flags: [...F6, 'fim5'] }, async ({ est }) => {
  const e = await est();
  fica(e, S16, -15.6, -1.95, 24, 'carrega na soleira, sem cair');
});
await caso('no corredor da beira', { sala: 'Frio nos Pés', x: -1, z: 4.1, feet: 0, yaw: -Math.PI / 2, resolvida: true, flags: [...F6, 'fim5'], done: ['A Beira', S15, S16] }, async ({ page, ate, est, recarrega }) => {
  for (const v of ['carregado', 'recarregado']) {
    if (v === 'recarregado') {
      const m = await recarrega();
      ok(m.done.includes(S16) && m.done.includes(S15), `o salvo guarda as salas de diante resolvidas (${m.done.join(', ')})`);
    }
    const e = await est();
    fica(e, 'Frio nos Pés', -1, 4.1, 0, v);
    ok(e.cinco.resolvida && e.cinco.laje === 1 && e.cinco.saida === 1 && e.cinco.altar === 'done', 'a s16 lá embaixo continua resolvida');
  }
  await page.keyboard.down('w');
  ok(await ate(() => window.__c5cinco().cabine >= 23.9, null, 60000), 'a boca aberta, e o elevador sobe para buscar');
  ok(await ate(() => { const j = window.__mdd.rooms().findIndex((r) => r.n.includes('Cinco Linhas')); return window.__mdd.state().x - window.__mdd.w(j, 0, 0, 0)[0] > -14.4; }, null, 20000), 'e entra-se nele a pé, sem cair');
  await page.keyboard.up('w');
  ok((await est()).pes > 20, 'no alto');
});
// ─── QUEM JÁ TINHA ACABADO O CAPÍTULO 4 (com a tela «continua» já vista) segue de onde parou: o portão do cais sobe, e entra-se a pé no 5
await caso('o jogo de quem acabou o capítulo 4: do cais ao capítulo 5', { sala: 'Os Que Ficaram', x: 5.3, z: -6, feet: -6, yaw: Math.PI, flags: F4, done: ['Quatro Linhas'] }, async ({ page, est, ate }) => {
  const e0 = await est();
  ok(e0.sala === 'Os Que Ficaram' && Math.abs(e0.pes + 6) < 0.3, `carrega no cais de baixo (${e0.sala}, pés ${e0.pes})`);
  // (pela calçada do leste, a água fica à direita; depois a passarela, para o oeste, até a frente do portão)
  const no = () => page.evaluate(() => { const s = window.__mdd.state(); const o = window.__mdd.w(s.room, 0, 0, 0); return [s.x - o[0], s.z - o[2], s.room]; });
  const anda = async (yaw, chega) => {
    await page.evaluate((y) => window.__mdd.look(y, 0), yaw);
    await page.keyboard.down('w');
    for (let ant = [1e9, 1e9], parado = Date.now(); ; await page.waitForTimeout(60)) {
      const q = await no();
      if (chega(q)) break;
      if (Math.hypot(q[0] - ant[0], q[1] - ant[1]) > 0.05) [ant, parado] = [q, Date.now()];
      else if (Date.now() - parado > 15000) { ok(false, `preso em ${q.map((v) => v.toFixed(2)).join(' ')}`); break; }
    }
    await page.keyboard.up('w');
  };
  const eu = (await no())[2];
  await anda(Math.PI, (q) => q[1] > -1.3);
  await anda(Math.PI / 2, (q) => q[0] < 2.8);
  await page.evaluate(() => window.__mdd.look(Math.PI, 0));
  await page.keyboard.down('w');
  ok(await ate((k) => window.__mdd.state().room !== k && window.__mdd.rooms()[window.__mdd.state().room].n.includes('Pedra Molhada'), eu, 60000), 'o portão sobe, e entra-se a pé no capítulo 5');
  await page.waitForTimeout(1500);
  await page.keyboard.up('w');
  const e = await est();
  ok(e.sala === 'Pedra Molhada' && Math.abs(e.pes) < 1.2, `de pé na primeira sala dele (${e.sala}, pés ${e.pes})`);
});
await browser.close();
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nOK');
process.exit(falhas ? 1 : 0);
