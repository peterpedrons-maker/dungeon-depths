// AS SALAS DO CAPÍTULO 6 NO JOGO (?cap6=1): o portão do abismo, a solução de cada sala com o teclado e o arremesso de verdade (engine/nao.ts), a porta que
// abre, e erros que a Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c6_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>] [--sala portao|papelempe|porumtriz|bocafechada|amaisnova|altar|salvo]. A prova da resposta única é dos
// verificadores de cada sala (tools/verify_c6_*.mjs).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
const SO = opt('--sala');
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
const erros = [];
async function abre(busca, nome) {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  // (as perguntas do dado já respondidas: numa sala parada, uma delas abriria no meio do teste e seguraria as teclas)
  await page.addInitScript(() => {
    const g = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); };
  });
  const pronta = async () => {
    await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
    await page.evaluate(() => new Promise((pronto) => {
      const t0 = performance.now();
      let ant = t0, bons = 0;
      const f = () => {
        const t = performance.now();
        bons = t - ant < 350 ? bons + 1 : 0;
        ant = t;
        if (bons >= 12 || t - t0 > 45000) pronto();
        else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }));
  };
  globalThis.PG = page;
  await page.route(/audioCap6\.ts/, async (r) => { const x = await r.fetch(); let b = await x.text();
    const log = (e) => `(globalThis.__k ??= []).push([+(performance.now()/1000).toFixed(1), ${e}]);`;
    b = b.replace(/(export function cap6\([^)]*\)\s*\{)/, `$1${log('key')}`).replace(/(export function lugar6\([^)]*\)\s*\{)/, `$1${log('key')}`).replace(/(export function nao\([^)]*\)\s*\{)/, `$1${log("'nao:'+ev")}`);
    await r.fulfill({ response: x, body: b }); });
  await page.route(/c6bocafechada\.ts/, async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('cada: [35, 80]', 'cada: [1, 2]') }); });
  await page.goto(`${URL0}?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await pronta();
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c, feet = 0) => page.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - feet, Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png` });
  const face = async (f) => {
    await page.keyboard.press(String(f));
    await page.waitForTimeout(450);
  };
  // de (x, z), olhando para (a, b, c): arremessa o NÃO; devolve se ele se cravou em `id`
  const risca = async (id, x, z, a, b, c, feet) => {
    await naMao();
    await face(6);
    await vai(x, z, a, b, c, feet);
    await page.waitForTimeout(350);
    await page.evaluate(() => window.__mdd.act());
    return ate((id) => window.__mdd.nao().dado?.id === id, id, 12000);
  };
  const recolhe = async (f) => {
    await face(f);
    await page.evaluate(() => window.__mdd.act());
    return naMao();
  };
  // anda com a tecla W de (x, z) para (a, c), até passar de `m` metros
  const anda = async (x, z, a, c, m, ms = 15000) => {
    await vai(x, z, a, 1.6, c);
    const p0 = await page.evaluate(() => { const s = window.__mdd.state(); return [s.x, s.z]; });
    await page.keyboard.down('w');
    const foi = await ate(([p, m]) => { const s = window.__mdd.state(); return Math.hypot(s.x - p[0], s.z - p[1]) > m; }, [p0, m], ms);
    await page.keyboard.up('w');
    return foi;
  };
  const tenta = async (x, z) => {
    await vai(x, z + 1.1, x, 1.3, z);
    await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
    await page.keyboard.press('e');
  };
  return { page, i, ate, vai, naMao, foto, face, risca, recolhe, anda, tenta, pronta };
}

async function papelempe() {
  const { page, ate, vai, foto, risca, recolhe, anda, tenta, naMao, pronta } = await abre('cap6=1&ir=papelempe', 'Papel em Pé');
  await foto('s1_entrada');
  ok(await page.evaluate(() => !window.__c6papel().aceita && window.__c6papel().placa), 's1: no começo a pedra segura a placa');
  ok(await risca('A', 6.1, -15, 3, 3.5, -15, 2), 's1: do patamar, o dado se crava na primeira lâmina');
  await foto('s1_cravado');
  ok(await anda(4.4, -12, 0, -12, 3), 's1: atravessa-se a lâmina andando');
  await recolhe(6);
  // O ERRO: riscar a frase da porta
  ok(await risca('porta', 0, -13, 0, 3.55, -18), 's1: na frase da porta, sem marca, ele também se crava');
  await foto('s1_porta');
  await tenta(0, -18);
  ok(await ate(() => { const n = window.__mdd.nao(); return !n.dado && !n.estados.length; }), 's1: a Casa recusa, e nada mais está riscado');
  await naMao();
  await page.waitForTimeout(3500);
  ok(await page.evaluate(() => window.__c6papel().resolvida === false), 's1: a porta continua fechada');
  // A CERTA
  ok(await risca('A', 4.4, -7.5, 3, 1.6, -7.5), 's1: a primeira lâmina de novo');
  ok(await anda(4.4, -7.5, 0, -7.5, 3), 's1: para a cela do meio');
  await recolhe(6);
  ok(await risca('C', 1, -4.5, -2, 1.6, -4.5), 's1: a lâmina do oeste');
  ok(await anda(-0.8, -4.5, -5, -4.5, 2.6), 's1: para a cela da pedra');
  await recolhe(6);
  await vai(-6.2, -2.5, -25, 0.4, -2.5);
  await page.waitForTimeout(500);
  await foto('s1_fresta');
  ok(await risca('peso', -4.7, -6.4, -4.7, 5.45, -1.65), 's1: do chão, o dado se crava na pedra do alto');
  ok(await ate(() => !window.__c6papel().placa), 's1: a pedra deixa de pesar, e a placa sobe');
  await foto('s1_pedra');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'peso' && !window.__c6papel().placa), 's1: recolhido com o DE NOVO, o eco a segura');
  ok(await risca('C', -5, -4.5, -2, 1.6, -4.5), 's1: a lâmina do oeste, para sair');
  await anda(-3.2, -4.5, 1, -4.5, 2.6);
  await recolhe(6);
  ok(await risca('B', 0.5, -6, 0.5, 1.6, -9), 's1: a lâmina do norte');
  ok(await anda(0.5, -7.8, 0.5, -14, 3), 's1: para a cela da porta');
  await recolhe(6);
  await tenta(0, -18);
  ok(await ate(() => window.__c6papel().resolvida && window.__c6papel().porta >= 1), 's1: a porta abre');
  await foto('s1_aberta');
  ok(await anda(0, -16.6, 0, -30, 3.5), 's1: e passa-se por ela');
  // o cartão do capítulo, e o jogo carregado
  ok(await page.evaluate(() => window.__mdd.flags?.().cap6abre === true), 's1: o cartão do capítulo já passou, uma vez');
}

async function porumtriz() {
  const { page, ate, vai, foto, face, risca, recolhe, anda, tenta, naMao } = await abre('cap6=1&ir=porumtriz', 'Por um Triz');
  const e = (s) => ate((s) => { const t = window.__c6triz(); return t.quietas && `${t.s},${t.b}` === s; }, s, 20000);
  const peso = async () => {
    await naMao();
    await face(2);
    await vai(6.7, -5.9, 6.7, 0.05, -7.6);
    await page.waitForTimeout(400);
    await page.keyboard.press('g');
    return ate(() => window.__c6triz().placas[0] === true, null, 12000);
  };
  const Q1 = [-1.4, -4.4, 1.05, 6.75, -8.97];
  const Q2 = [-1.4, -3.6, 1.05, 8.65, -8.97];
  const VAO = [-2, -6, -2, 1.6, -10.25];
  await foto('s2_entrada');
  ok(await e('Q1,Q2'), 's2: as duas pedras nas prateleiras');
  // O ERRO: a prateleira de baixo sem peso na UM; a pequena vai para a DOIS e não a afunda
  ok(await risca('Q1', ...Q1), 's2: do chão, o dado se crava na prateleira de baixo');
  ok(await e('p2,Q2'), 's2: sem peso na UM, a pequena corre para a placa DOIS');
  ok(await page.evaluate(() => !window.__c6triz().placas[1]), 's2: e não a afunda');
  await foto('s2_erro');
  await recolhe(6);
  ok(await risca('L', ...VAO), 's2: a lâmina do vão');
  ok(await anda(-3, -8.4, -3, -14, 3.6), 's2: passa-se por ela');
  await recolhe(6);
  await tenta(-2, -18);
  ok(await e('Q1,Q2'), 's2: a Casa recusa, e as pedras voltam para as prateleiras');
  await page.waitForTimeout(3500);
  // A CERTA
  ok(await peso(), 's2: o Peso na placa UM (G)');
  await vai(6.7, -5.9, 6.7, 1.6, 0);
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao && window.__c6triz().placas[0]), 's2: o eco do Peso a segura');
  ok(await risca('Q1', ...Q1), 's2: a prateleira de baixo');
  ok(await e('topo,Q2'), 's2: a pequena corre para cima da lâmina do vão');
  await foto('s2_topo');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'Q1' && !window.__c6triz().placas[0]), 's2: o eco passa para a prateleira, e a placa UM sobe');
  ok(await risca('L', ...VAO), 's2: a lâmina do vão');
  ok(await e('vao,Q2'), 's2: a pequena cai no vão');
  await recolhe(6);
  await page.waitForTimeout(900);
  ok(await page.evaluate(() => window.__mdd.nao().estados[0]?.coisas.L === 'espera'), 's2: recolhido o dado, a lâmina não volta em cima dela');
  await foto('s2_vao');
  ok(await risca('Q2', ...Q2), 's2: a prateleira de cima');
  ok(await e('vao,p2'), 's2: a grande desce as duas e cai na placa DOIS');
  ok(await ate(() => window.__c6triz().placas[1]), 's2: que afunda');
  await recolhe(6);
  await vai(4.4, -3.6, 3.9, 1.2, -10);
  await page.waitForTimeout(500);
  await foto('s2_dois');
  ok(await risca('peso3', 5.8, -6, 3.5, 0.75, -7.1), 's2: dentro da alcova, a pedra da TRÊS');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'peso3' && !window.__c6triz().placas[2]), 's2: o eco a segura riscada, e a TRÊS sobe');
  ok(await peso(), 's2: o Peso na UM, com o dado');
  await foto('s2_certa');
  ok(await anda(-3, -8.4, -3, -14, 3.6), 's2: passa-se ao lado da pedra, sem mão nenhuma na lâmina');
  ok(await page.evaluate(() => window.__c6triz().aceita), 's2: as três placas como a porta diz');
  await tenta(-2, -18);
  ok(await ate(() => window.__c6triz().resolvida && window.__c6triz().porta >= 1), 's2: a porta abre');
  await foto('s2_aberta');
}
async function bocafechada() {
  const { page, i, ate, vai, foto, risca, recolhe, naMao } = await abre('cap6=1&ir=bocafechada', 'Boca Fechada');
  const e = () => page.evaluate(() => window.__c6boca());
  const tenta = async () => {
    await vai(6.7, -9, 8, 1.3, -9);
    await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 15000);
    await page.keyboard.press('e');
  };
  // a lousa, pelo teclado e pelo clique, como quem joga: E entra, clica-se na casa, Esc sai
  const lousa = async (certa) => {
    await vai(6, -4.3, 8, 1.6, -4.3);
    await ate(() => /lousa/i.test(window.__mdd.inv().prompt ?? ''), null, 15000);
    await page.keyboard.press('e');
    ok(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1), 's3: a lousa abre em painel, com o dado e o eco longe');
    await foto('s3_lousa');
    for (const [lin, col] of certa.entries()) {
      const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), lin * 3 + col - 1);
      await page.mouse.click(x, y);
      await ate(([l, c]) => window.__c6boca().onde[l] === String(c), [lin, col], 5000);
    }
    await page.keyboard.press('e');
    await ate(() => window.__mdd.painel().k === 0);
  };
  await foto('s3_entrada');
  // o relevo: riscado o NÃO de SEM, a palavra diz COM, e as figuras se juntam
  ok(await risca('mural_sem.nao', -1.45, -14, -1.8, 1.25, -18), 's3: no relevo, o dado se crava no NÃO de SEM');
  ok(await ate(() => window.__c6boca().figuras[0] < 0), 's3: e as duas figuras se juntam');
  await foto('s3_relevo');
  await recolhe(6);
  ok(await ate(() => window.__c6boca().figuras[0] > 0.6), 's3: recolhido, elas se separam');
  // O ERRO: tudo certo na lousa, e o dado ainda cravado no NÃO (ele o usa só para riscar)
  ok(await risca('f3a.nao', 5.7, -13.6, 5.36, 2.95, -18), 's3: na sala TRÊS, o NÃO de MESA SEM CHAVE');
  ok((await e()).ditas[6] === 'mesa com chave' && (await e()).dado === 3, `s3: a frase diz outra coisa (${(await e()).ditas[6]}), e o DADO está na sala TRÊS`);
  await foto('s3_cravado');
  await lousa([2, 2, 3, 1]);
  ok((await e()).onde === '2231' && !(await e()).aceita, `s3: a lousa (${(await e()).onde})`);
  await tenta();
  ok(await ate(() => { const n = window.__mdd.nao(); return !n.dado && !n.eco && window.__c6boca().onde === '3112'; }), 's3: com o dado cravado, a Casa recusa, e tudo volta');
  await naMao();
  await page.waitForTimeout(3500);
  // A CERTA: o eco segura o NÃO, e o dado fica no chão da sala DOIS, sem riscar nada
  ok(await risca('f3a.nao', 5.7, -13.6, 5.36, 2.95, -18), 's3: o NÃO de MESA SEM CHAVE');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'f3a.nao'), 's3: que fica com o eco');
  await vai(-5.7, -13.6, -5.7, 0, -15.4);
  await page.waitForTimeout(400);
  await page.keyboard.press('g');
  ok(await ate(() => window.__mdd.quiz().why.dieState === 'rest' && window.__c6boca().dado === 2), 's3: o dado, posto no chão da sala DOIS, conta nela');
  await page.waitForTimeout(6000);
  ok((await e()).dado === 2, 's3: e fica lá, sem voltar sozinho para a mão');
  await foto('s3_largado');
  await lousa([2, 2, 3, 1]);
  {
    const [x, n] = [await e(), await page.evaluate(() => { const n = window.__mdd.nao(); return { eco: n.eco?.id, dado: n.dado?.id, estado: window.__mdd.quiz().why.dieState }; })];
    ok(x.aceita && n.eco === 'f3a.nao', `s3: as três salas dizem a verdade (${JSON.stringify({ onde: x.onde, dado: x.dado, ditas: x.ditas, ...n })})`);
  }
  await tenta();
  ok(await ate(() => window.__c6boca().resolvida && window.__c6boca().porta >= 1), 's3: a porta abre');
  await foto('s3_aberta');
}

async function amaisnova() {
  const { page, i, ate, vai, foto, anda } = await abre('cap6=1&ir=amaisnova', 'A Mais Nova');
  await foto('s4_entrada');
  ok(await page.evaluate(() => !window.__c6dela().pensou), 's4: na entrada ele ainda não pensou nada');
  const q0 = await page.evaluate(() => window.__mdd.nao().quica);
  await vai(-3.6, -6, 1.4, 1.81, -6.6); // (as palavras gastas, a 5 m: a distância de quem lê a tábua inteira)
  await page.keyboard.press('6');
  await page.waitForTimeout(600);
  await page.evaluate(() => window.__mdd.act());
  ok(await ate((q) => window.__mdd.nao().quica > q && !window.__mdd.nao().dado, q0), 's4: na linha gasta, o dado quica como nas outras');
  ok(await ate(() => window.__c6dela().pensou && window.__mdd.flags().dela6 === true), 's4: e ele pensa, uma vez (o marco se salva)');
  await ate(() => !!document.querySelector('.dlg'));
  await page.waitForTimeout(2500);
  await foto('s4_pensou');
  // a caixa do pensamento e a última linha: a linha inteira fica acima dela
  const [topo, linha] = await page.evaluate((i) => {
    const { SALA } = window.__c6dela();
    const t = SALA.tabua;
    const y = t.y0 - (SALA.linhas.length + 1) * t.passo - 0.08 - t.letra / 2;
    const v = window.__mdd.ndc(...window.__mdd.w(i, t.caixa[0], y, (t.caixa[2] + t.caixa[5]) / 2));
    return [document.querySelector('.dlg').getBoundingClientRect().top / innerHeight, (1 - v[1]) / 2];
  }, i);
  ok(linha < topo, `s4: a última linha acaba a ${(linha * 100).toFixed(0)}% da tela, e a caixa começa a ${(topo * 100).toFixed(0)}%`);
  ok(await anda(4.4, -4, 9, -4, 2.4), 's4: a saída está aberta');
}
// jogando, sem marco posto à mão: a frase da s16, o altar, a face 6 na mão, o elevador (sem a tela «continua», que só há sem o capítulo 6) e, da porta da s14, a pé
// pelo lago, o portão e a s1. (Da s16 à porta da s14 são salas do capítulo 5 já resolvidas: vai-se de um salto, porque `ir` não as resolve.)
async function altar() {
  const { page, i, ate, vai, foto } = await abre('cap6=1&ir=cincolinhas', 'Cinco Linhas');
  const S = await page.evaluate(() => window.__c5cinco().SALA);
  const F = S.chao;
  const px = (k) => S.placas.x0 + k * S.placas.passo;
  const FACE = { acender: 3, igual: 2, denovo: 1, trocar: 4, seguir: 5 };
  ok(!(await page.evaluate(() => window.__mdd.flags().atravessar)), 'altar: no começo, ainda sem o NÃO');
  for (const [k, w] of S.solucao.entries()) {
    await ate(() => window.__mdd.quiz().why.dieState === 'hand');
    await vai(px(k), S.placas.z + 1.3, px(k), F, S.placas.z, F);
    await page.keyboard.press(String(FACE[w]));
    await page.waitForTimeout(150);
    await page.keyboard.press('g');
    if (!(await ate(([k, w]) => window.__c5cinco().placas.split(' ')[k] === w, [k, w], 20000))) ok(false, `altar: a placa ${k} não ficou com ${w}`);
    await page.keyboard.press('g');
  }
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await vai(S.alavanca[0], S.alavanca[1] + 1.1, 1.6, F + 1.2, -14, F);
  await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5cinco().resolvida && window.__c5cinco().laje >= 1, null, 90000), 'altar: as cinco linhas são verdade');
  await vai(-5.9, -11, -8, 0.7, -11, 0);
  const t0 = Date.now();
  while (Date.now() - t0 < 240000 && !(await page.evaluate(() => window.__c5cinco().altar === 'done' && window.__c5cinco().saida >= 1))) {
    const [livro, p] = await page.evaluate(() => [window.__mdd.state().book ?? false, window.__mdd.inv().prompt]);
    await page.keyboard.press(livro ? 'j' : p ? 'e' : 'Enter');
    await page.waitForTimeout(700);
  }
  ok(await page.evaluate(() => window.__c5cinco().altar === 'done' && window.__mdd.flags().atravessar === true), 'altar: o ritual acaba, e o NÃO está no dado');
  await vai(-13.9, -2.75, -20, 1.6, -2.75, 0);
  ok(await ate(() => window.__c5cinco().cabine >= 24, null, 120000), 'altar: o elevador sobe 24 m');
  await vai(-13.9, -1.95, -24, 25.6, -1.95, 24);
  await page.keyboard.down('w');
  await ate((i) => window.__mdd.state().x < window.__mdd.w(i, -18, 0, 0)[0], i, 20000);
  await page.keyboard.up('w');
  ok(await page.evaluate(() => !document.querySelector('.done') && window.__mdd.flags().fim5 === true), 'altar: no alto, nenhuma tela «continua»: o jogo segue');
  // o caminho a pé, da porta da s14 (o lado do abismo) ao portão
  const ab = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('O Abismo')));
  await page.evaluate((a) => window.__mdd.placeIn(a, 11, -12, Math.PI / 2, 0, 0), ab);
  await page.waitForTimeout(3000);
  await page.keyboard.down('w');
  let onde = '';
  for (const [x, z] of [[9, -9], [6, -4.6], [0, -4.4], [-6, -4.8], [-9.6, -6], [-14.5, -6]]) {
    const foi = await page.evaluate(([a, x, z]) => new Promise((fim) => {
      const w = window.__mdd.w(a, x, 0, z), t0 = performance.now();
      const f = () => {
        const s = window.__mdd.state(), dx = w[0] - s.x, dz = w[2] - s.z;
        if (Math.hypot(dx, dz) < 0.6 || window.__mdd.rooms()[s.room].n.endsWith('Papel em Pé')) return fim(true);
        if (performance.now() - t0 > 30000) return fim(false);
        window.__mdd.look(Math.atan2(-dx, -dz), 0);
        requestAnimationFrame(f);
      };
      f();
    }), [ab, x, z]);
    if (!foi) { onde = ` (parou a caminho de ${x}; ${z})`; break; }
  }
  await foto('altar_portao');
  ok(!onde, `altar: da porta da s14 ao portão, a pé pelo lago${onde}`);
  await page.evaluate(() => window.__mdd.look(Math.PI / 2, 0));
  ok(await ate(() => window.__mdd.rooms()[window.__mdd.state().room].n.endsWith('Papel em Pé'), null, 40000), 'altar: a grade sobe, e chega-se à s1, sem recarregar o jogo');
  await page.keyboard.up('w');
  await page.close();
}
// o portão PEQUENO do abismo: com o NÃO no dado, a grade sobe, e o corredor dá na s1; sem a chave, a pedra de sempre
async function portao() {
  const L = [-9.6, -6, -0.5];
  for (const [busca, abre6, t] of [['cap5=1&ir=abismo', false, 'sem a chave do capítulo 6'], ['cap6=1&ir=pedramolhada', false, 'com a chave, mas sem o NÃO no dado'], ['cap6=1&ir=abismo', true]]) {
    const { page, ate, vai, foto } = await abre(busca, 'O Abismo');
    const e = () => page.evaluate(() => { const s = window.__mdd.state(); return { sala: window.__mdd.rooms()[s.room].n, x: s.x, y: s.y, z: s.z }; });
    await vai(L[0], L[1], -20, 1.6, L[1], L[2]);
    await page.waitForTimeout(3500);
    await foto(`portao_${abre6 ? 'com' : t.slice(0, 3)}`);
    const de = await e();
    await page.keyboard.down('w');
    if (!abre6) {
      await page.waitForTimeout(6000);
      const a = await e();
      ok(a.sala === de.sala && Math.hypot(a.x - de.x, a.z - de.z) < 4, `portão: ${t}, a boca continua fechada (andou ${Math.hypot(a.x - de.x, a.z - de.z).toFixed(1)} m)`);
    } else {
      ok(await ate(() => window.__mdd.rooms()[window.__mdd.state().room].n.endsWith('Papel em Pé'), null, 30000), 'portão: a grade sobe, e o corredor dá em «Papel em Pé»');
      const a = await e();
      ok(Math.abs(a.y + 128) < 0.3, `portão: chega-se no patamar da s1, a ${a.y.toFixed(1)}`);
      await foto('portao_chega');
    }
    await page.keyboard.up('w');
    await page.close();
  }
}
// o jogo salvo: a s2 resolvida volta com a porta aberta, a pequena no vão e a lâmina à espera dela; a s1 no meio volta ao começo, sem nada riscado
async function salvo() {
  const F = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'peso', 'eco', 'passagem1', 'passagem2', 'cap3', 'troca', 'passagem3', 'cap4', 'fim4', 'deslizar', 'atravessar', 'cap5', 'fim5', 'abismo5', 'cap6abre'];
  for (const [sala, x, z, resolvida] of [['Por um Triz', -2, -14, true], ['Papel em Pé', 0.5, -4.5, false]]) {
    const cx = await browser.newContext({ viewport: { width: 320, height: 180 } });
    const page = await cx.newPage();
    page.on('pageerror', (e) => erros.push(e.message));
    await page.addInitScript(([meta, prog, diario, quiz]) => {
      if (localStorage.getItem('teste-posto')) return;
      localStorage.setItem('teste-posto', '1');
      localStorage.setItem('mdd-slot', '1');
      localStorage.setItem('mdd-slot1-meta', meta);
      localStorage.setItem('mdd-slot1-progress', prog);
      localStorage.setItem('mdd-slot1-diary', diario);
      localStorage.setItem('mdd-slot1-quiz', quiz);
    }, [
      JSON.stringify({ room: 95, roomName: sala, x, z, feet: 0, yaw: 0, solvedHere: resolvida, bonus: [], gems: 0, time: 100, chapter: 6, duro: true, done: resolvida ? ['Papel em Pé'] : [], metade: 1, fora: [], face: 6, at: 1 }),
      JSON.stringify({ flags: Object.fromEntries(F.map((k) => [k, true])), burned: {} }),
      JSON.stringify({ gems: [], rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · ${sala}`), strokes: [], stamps: [] }),
      JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))),
    ]);
    const pronto = async () => {
      // (pelo estado, não por segundos: com a máquina cheia um quadro leva mais de um segundo)
      await page.waitForFunction((s) => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__mdd.rooms()[window.__mdd.state().room]?.n.endsWith(s) && window.__mdd.quiz().why.dieState === 'hand', sala, { timeout: 180000 });
      if (resolvida) await page.waitForFunction(() => window.__c6triz().porta >= 1 && window.__c6triz().quietas && window.__mdd.nao().estados.length, null, { timeout: 60000 }).catch(() => {});
    };
    const est = () => page.evaluate(() => {
      const s = window.__mdd.state();
      const t = window.__c6triz?.();
      const p = window.__c6papel?.();
      return { sala: window.__mdd.rooms()[s.room].n.replace(/^Sala \d+ · /, ''), nao: window.__mdd.nao(), triz: t && [t.s, t.b, t.resolvida, t.porta], papel: p && [p.placa, p.resolvida], L: window.__mdd.nao().estados.find((e) => e.coisas.L)?.coisas.L };
    });
    const confere = (e, q) => {
      if (resolvida) ok(e.sala === sala && e.triz.join() === 'vao,p2,true,1' && e.L === 'espera', `salvo: ${q}, a s2 resolvida: a porta aberta, a pequena no vão, e a lâmina espera (${e.sala}: ${e.triz}, ${e.L})`);
      else ok(e.sala === sala && e.papel.join() === 'true,false' && !e.nao.estados.length && !e.nao.dado && !e.nao.eco, `salvo: ${q}, a s1 por resolver: tudo no lugar, nada riscado (${e.sala}: ${e.papel})`);
    };
    await page.goto(`${URL0}?cap6=1&titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await pronto();
    confere(await est(), 'carregado');
    // risca alguma coisa, salva pelo jogo e recarrega: a riscada não se salva
    await page.keyboard.press('6');
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__mdd.act());
    await page.waitForFunction(() => window.__mdd.nao().dado || window.__mdd.quiz().why.dieState === 'rest', null, { timeout: 30000 }).catch(() => {});
    const at = await page.evaluate(() => window.__mdd.meta().at);
    // (o jogo recusa salvar no meio de uma coisa: pede de novo até ele salvar)
    await page.waitForFunction((a) => (window.__mdd.save(), window.__mdd.meta().at > a), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 'salvo: o jogo não salvou'));
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
    await pronto();
    confere(await est(), 'salvo e recarregado');
    await cx.close();
  }
}
const TODAS = { portao, papelempe, porumtriz, bocafechada, amaisnova, altar, salvo };
if (SO) await TODAS[SO]();
else for (const f of Object.values(TODAS)) await f(); // (uma por vez: cada página monta a metade inteira do mundo)
console.log('CHAVES', (await PG.evaluate(() => globalThis.__k ?? [])).map((k) => k.join(' ')).join(' | '));
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
