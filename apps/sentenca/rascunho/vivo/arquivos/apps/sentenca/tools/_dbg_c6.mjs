// AS SALAS DO CAPÍTULO 6 NO JOGO (?cap6=1): o portão do abismo, a solução de cada sala com o teclado e o arremesso de verdade (engine/nao.ts), a porta que
// abre, e erros que a Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c6_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>] [--sala portao|papelempe|porumtriz|bocafechada|amaisnova|retrato|corrente|letramiuda|fundo|vistacansada|malcontado|pescoco|papeldeseda|nemninguem|passocurto|vintepassos|vintefim|passossalvo|conto4|conto5|altar|salvo]. A prova da resposta única é dos
// verificadores de cada sala (tools/verify_c6_*.mjs).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { desenhar } from '../src/scene/gizPontos.js';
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
  await page.goto(`${URL0}?${busca}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await pronta();
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c, feet = 0) => page.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - feet, Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png`, timeout: 120000 });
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
    return ate((id) => window.__mdd.nao().dado?.id === id, id, 30000); // (num computador cheio, o voo demora)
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
  for (const [busca, abre6, t] of [['cap6=0&ir=abismo', false, 'sem a chave do capítulo 6'], ['cap6=1&ir=pedramolhada', false, 'com a chave, mas sem o NÃO no dado'], ['cap6=1&ir=abismo', true]]) {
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
// a s5, um respiro: a folha e o pensamento, a saída aberta, e o ELEVADOR DA CIDADE: a pé, para cima e para baixo; o caminho do cais, que ele abre para sempre; e o jogo salvo
const MARCOS = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'peso', 'eco', 'passagem1', 'passagem2', 'cap3', 'troca', 'passagem3', 'cap4', 'fim4', 'cap5abre', 'deslizar', 'atravessar', 'cap5', 'fim5', 'abismo5', 'cap6abre', 'dela6'];
async function salva(sala, meta, marcos, busca = 'cap6=1', folhas = ['p45']) {
  const cx = await browser.newContext({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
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
    JSON.stringify({ roomName: sala, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 100, chapter: 6, duro: true, done: ['Papel em Pé'], metade: 1, fora: [], face: 6, at: 1, ...meta }),
    JSON.stringify({ flags: Object.fromEntries(marcos.map((k) => [k, true])), burned: {} }),
    JSON.stringify({ gems: [], rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · ${sala}`), strokes: [], stamps: [], pages: folhas }),
    JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))),
  ]);
  const pronto = () => page.waitForFunction((s) => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__mdd.rooms()[window.__mdd.state().room]?.n.endsWith(s) && window.__mdd.quiz().why.dieState === 'hand', sala, { timeout: 180000 });
  await page.goto(`${URL0}?${busca}&titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await pronto();
  const ate = (f, arg, ms = 60000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  return { page, cx, pronto, ate };
}
async function retrato() {
  const { page, i, ate, vai, foto, anda, risca, recolhe } = await abre('cap6=1&ir=retrato', 'Retrato');
  const e = () => page.evaluate(() => window.__c6retrato());
  const S = (await e()).SALA;
  const [y0, y1] = [S.elevador.baixo, S.elevador.alto];
  await foto('s5_entrada');
  // a folha, ao pé do mural, e o pensamento depois de ela ser lida
  await vai(S.folha.p[0], S.folha.p[1] + 1, S.folha.p[0], 0.2, S.folha.p[1]);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha'), 's5: a folha, ao pé do mural');
  await foto('s5_mural');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6retrato().tomada), 's5: ela se pega');
  await page.waitForTimeout(1200);
  ok(!(await e()).pensou, 's5: antes de ela ser lida, ele não pensa nada');
  await page.keyboard.press('j');
  ok(await ate(() => window.__c6retrato().lendo), 's5: o caderno abre na folha');
  await page.waitForTimeout(800);
  await page.keyboard.press('j');
  ok(await ate(() => window.__c6retrato().pensou && window.__mdd.flags().vida6 === true), 's5: fechado o caderno, o pensamento, uma vez');
  // as duas que se riscam
  for (const l of S.laminas) {
    const m = (l.de + l.ate) / 2;
    ok(await risca(l.id, m, l.c - 2.2, m, l.nivel, l.c), `s5: a lâmina ${l.palavras.join(' ')} se risca`);
    await recolhe(6);
  }
  ok(await anda(5.4, -10, 11, -10, 2.4), 's5: a saída está aberta');
  // O ELEVADOR, a pé: do terraço à laje, e ela sobe
  const pes = () => page.evaluate(() => window.__mdd.feet());
  // a pé, com o W, virando-se para cada ponto (local desta sala)
  const rota = async (...pts) => {
    await page.keyboard.down('w');
    let foi = true;
    for (const [x, z] of pts)
      foi &&= await page.evaluate(([i, x, z]) => new Promise((fim) => {
        const w = window.__mdd.w(i, x, 0, z), t0 = performance.now();
        const f = () => {
          const s = window.__mdd.state(), dx = w[0] - s.x, dz = w[2] - s.z;
          if (Math.hypot(dx, dz) < 0.45) return fim(true);
          if (performance.now() - t0 > 60000) return fim(false);
          window.__mdd.look(Math.atan2(-dx, -dz), 0);
          requestAnimationFrame(f);
        };
        f();
      }), [i, x, z]);
    await page.keyboard.up('w');
    return foi;
  };
  const sala = () => page.evaluate(() => window.__mdd.rooms()[window.__mdd.state().room].n);
  ok(!(await page.evaluate(() => window.__mdd.flags().cidade6 === true)), 's5: o caminho da cidade ainda está fechado');
  await vai(-5.6, -16, -20, y0 + 1.6, -16, y0);
  await foto('s5_elevador');
  ok(await rota([-14.75, -16]), 's5: do terraço à laje do elevador, a pé');
  const dbg = async (n) => console.log(n, new Date().toTimeString().slice(0, 8), JSON.stringify(await page.evaluate((i) => { const s = window.__mdd.state(), o = window.__mdd.w(i, 0, 0, 0), c = window.__c6retrato(); window.__q ??= (() => { let n = 0; const f = () => { n++; requestAnimationFrame(f); }; f(); return () => n; })(); return { cab: c.cabine, vai: c.vai, x: s.x - o[0], z: s.z - o[2], pes: window.__mdd.feet(), sala: s.room, i, modo: window.__mdd.boot().mode, q: window.__q(), menu: document.querySelector('.menu,.board')?.className, s }; }, i)));
  for (let k = 0; k < 8; k++) { await dbg('DBG'); await page.waitForTimeout(3000); }
  ok(await ate((y) => window.__c6retrato().cabine > y + 2, y0), 's5: a laje sobe com ele');
  await foto('s5_sobe');
  ok(await ate((y) => window.__c6retrato().cabine >= y && window.__c6retrato().vai === 0, y1, 120000), `s5: ${y1 - y0} m acima, ela para`);
  ok(Math.abs((await pes()) - (S.planta.nivel + y1)) < 0.1 || Math.abs((await pes()) - y1) < 0.1, `s5: e ele está no alto (${(await pes()).toFixed(1)})`);
  ok(await page.evaluate(() => window.__mdd.flags().cidade6 === true), 's5: o caminho da cidade abriu, e o marco se salva');
  await page.waitForTimeout(3000);
  ok((await e()).cabine === y1, 's5: parado em cima, ela não desce sozinha');
  // pelo corredor do alto ao do cais, e à cidade
  ok(await rota([-20, -16], [-26, -16]), 's5: pelo corredor do alto, a pé, ao corredor do cais');
  await foto('s5_cais');
  ok((await rota([-26, -19])) && (await sala()).endsWith('Os Que Ficaram'), 's5: e à cidade');
  await page.evaluate(() => window.__mdd.look(Math.PI, 0));
  await foto('s5_cidade');
  // e de volta: da cidade ao elevador, e para baixo
  ok(await rota([-26, -16]), 's5: da cidade ao corredor, outra vez');
  await page.evaluate(() => window.__mdd.look(-Math.PI / 2, 0));
  await page.waitForTimeout(500);
  await foto('s5_boca');
  ok(await rota([-20, -16], [-14.75, -16]), 's5: pela boca, à laje');
  ok(await ate((y) => window.__c6retrato().cabine <= y && window.__c6retrato().vai === 0, y0, 120000), 's5: ela desce com ele');
  ok(await rota([-6, -16]), 's5: e sai-se no terraço, a pé');
  // ela vem buscar quem espera no outro andar
  await vai(-17.2, -16, -10, y1 + 1.6, -16, y1);
  ok(await ate((y) => window.__c6retrato().cabine >= y, y1, 120000), 's5: quem espera no alto a chama');
  await vai(-11.8, -16, -20, y0 + 1.6, -16, y0);
  await page.waitForTimeout(400);
  ok(!(await anda(-11.8, -16, -20, -16, 1.6, 2500)), 's5: com a laje longe, não se entra no poço');
  ok(await ate((y) => window.__c6retrato().cabine <= y, y0, 120000), 's5: e quem espera embaixo, também');
  await page.close();
  // O JOGO SALVO: em cima da laje, no meio da viagem; e na cidade, com o caminho aberto
  {
    const { page: p, cx, pronto, ate: a } = await salva('Retrato', { room: i, x: -14.75, z: -16, feet: 18 }, [...MARCOS, 'cidade6', 'vida6']);
    const f0 = await p.evaluate(() => [window.__c6retrato().cabine, window.__mdd.feet()]);
    ok(f0[0] >= 17.5, `s5: salvo no meio da viagem, volta em cima da laje (a ${f0[0].toFixed(1)} m)`);
    ok(await a((y) => window.__c6retrato().cabine >= y, y1, 120000), 's5: e ela segue até o alto');
    const at = await p.evaluate(() => window.__mdd.meta().at);
    await p.waitForFunction((t) => (window.__mdd.save(), window.__mdd.meta().at > t), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 's5: o jogo não salvou'));
    await p.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
    await pronto();
    ok(await p.evaluate((y) => window.__c6retrato().cabine >= y - 0.1 && window.__mdd.flags().cidade6 === true, y1), 's5: salvo no alto e recarregado: a laje está com ele, e o caminho, aberto');
    await cx.close();
  }
}
// a 4ª história do Contador, «Perguntar Não Ofende» (docs/cap6/historia4.md): o alto do elevador, as quatro badaladas, a praça reunida, «Ouvir», o filme pulado, o dedo
// e o passo atrás, o desenho no muro, as folhas no caderno, e o jogo recarregado; e, sem a chave do capítulo 6, nada disto. As outras três, chamadas como antes
async function conto4() {
  const DELAS = [...MARCOS, 'vida6', 'portas', 'conto1', 'conto2', 'sino5', 'beira5', 'conto3'];
  const pensa = (p) => p.evaluate(() => /O sino não tinha|Estão todos/.test(document.body.innerText));
  const { page, cx, pronto, ate } = await salva('Retrato', { room: 98, x: -14.75, z: -16, feet: 26 }, DELAS);
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png`, timeout: 120000 });
  const hist = () => page.evaluate(() => window.__historia.estado());
  const sinos = () => page.evaluate(() => (window.__sinos ?? []).join(', '));
  // quem chama quem: o marco de cada uma e a ordem (a 3ª, se ainda não foi ouvida, vem antes da 4ª)
  const ordem = await page.evaluate(async () => {
    const { conto } = await import('/src/story/conto.ts');
    const { progressStore } = await import('/src/story/progress.ts');
    const s0 = progressStore.get();
    const quem = (...f) => (progressStore.set({ ...s0, flags: Object.fromEntries(f.map((k) => [k, true])) }), conto.pendente());
    const r = [quem(), quem('portas'), quem('portas', 'conto1'), quem('portas', 'conto1', 'deslizar'), quem('portas', 'conto1', 'deslizar', 'conto2'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'cidade6'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'conto3', 'cidade6'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'conto3', 'cidade6', 'conto4')];
    progressStore.set(s0);
    return JSON.stringify(r);
  });
  ok(ordem === '[null,1,null,2,null,3,3,4,null]', `conto4: cada história, chamada pelo marco dela, e na ordem ${ordem}`);
  ok(await ate(() => window.__c6retrato().cabine >= 36 && window.__mdd.flags().cidade6 === true, null, 120000), 'conto4: o elevador chega ao alto, e o caminho da cidade abre');
  ok(await ate(() => (window.__sinos ?? []).length === 1, null, 60000) && (await sinos()) === 'a4 fora', `conto4: o sino chama, quatro vezes, de longe (${await sinos()})`);
  await page.waitForTimeout(6000);
  ok((await sinos()) === 'a4 fora' && !(await pensa(page)), 'conto4: uma vez só, e ele não pensa nada');
  const cid = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Os Que Ficaram')));
  const vai = (x, z, a, b, c, f = 0) => page.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [cid, x, z, a, b, c, f]);
  await vai(-2, -28, -2, 1.6, -40);
  ok(await ate(() => window.__historia.estado().f === 'reunidos' && window.__historia.estado().n === 4, null, 60000), 'conto4: na cidade, a roda já está formada');
  ok(await ate(() => (window.__sinos ?? []).length === 2, null, 60000) && (await sinos()) === 'a4 fora, a4 praca', `conto4: e o sino da praça toca outra vez (${await sinos()})`);
  const [mx, mz] = [9.45, -50.5];
  await vai(mx - 7.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__historia.estado().f === 'livre', null, 60000), 'conto4: ao chegar perto, o olhar pela roda, e ele fica livre');
  await page.waitForTimeout(1500);
  ok(!(await pensa(page)), 'conto4: nenhum pensamento');
  await foto('conto4_reunidos');
  await vai(mx - 2.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__mdd.inv().prompt === 'Ouvir'), 'conto4: «Ouvir»');
  const raio = (await hist()).raio;
  await page.keyboard.press('e');
  ok(await ate(() => window.__historia.estado().f === 'filme'), 'conto4: o filme');
  await page.waitForTimeout(5000);
  await foto('conto4_filme');
  await vai(mx - 6.6, mz - 0.9, mx, 1.6, mz - 0.6);
  await page.keyboard.press('Escape');
  ok(await ate(() => window.__historia.estado().f === 'dispersa' && window.__mdd.flags().conto4 === true), 'conto4: pulado com Esc, o marco fica');
  await foto('conto4_dedo');
  ok(await ate(() => window.__historia.estado().t > 2, null, 60000), 'conto4: de volta à praça');
  await foto('conto4_passo');
  const r2 = (await hist()).raio;
  ok(r2.every((r, k) => r - raio[k] > 0.08 && r - raio[k] < 0.42), `conto4: cada um deu um passo atrás (${r2.map((r, k) => (r - raio[k]).toFixed(2)).join(' ')})`);
  ok(await ate(() => window.__historia.estado().f === 'nada', null, 120000), 'conto4: e foram embora; ele volta à conta dele');
  const muro = (p) => p.evaluate(() => window.__cidade().riscos.join());
  ok((await muro(page)) === 'true,true,true,true,false', 'conto4: os quatro desenhos no muro, e o quinto ainda não');
  await foto('conto4_muro');
  const folhas = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem('mdd-slot1-diary')).convs ?? []).filter((k) => k.startsWith('conto4-')).join(' '));
  ok((await folhas(page)) === 'conto4-a conto4-b conto4-c conto4-d conto4-e', `conto4: as cinco folhas no caderno (${await folhas(page)})`);
  ok(await page.evaluate(async () => (await Promise.all(['a', 'b', 'c', 'd', 'e'].map((k) => new Promise((f) => { const i = new Image(); i.onload = () => f(i.width === 100); i.onerror = () => f(false); i.src = `conversas/conto4-${k}.png`; })))).every(Boolean)), 'conto4: e as cinco gravuras');
  const at = await page.evaluate(() => window.__mdd.meta().at);
  await page.waitForFunction((t) => (window.__mdd.save(), window.__mdd.meta().at > t), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 'conto4: o jogo não salvou'));
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__cidade, null, { timeout: 180000 });
  await page.waitForTimeout(4000);
  ok((await hist()).f === 'nada' && (await muro(page)) === 'true,true,true,true,false' && !(await sinos()), 'conto4: recarregado, o muro com os quatro, e nada chama outra vez');
  await cx.close();
  // sem a chave do capítulo 6, o mesmo jogo salvo: a cidade como estava
  const q = await salva('Os Que Ficaram', { room: 70, x: -2, z: -28, chapter: 4, face: 5 }, [...DELAS, 'cidade6', 'conto4'], 'cap6=0');
  ok(await q.page.evaluate(async () => (await import('/src/story/conto.ts')).conto.pendente()) === null && (await muro(q.page)) === 'true,true,true', 'conto4: sem a chave, nem o desenho de quem já a ouviu');
  await q.cx.close();
  const q1 = await salva('Os Que Ficaram', { room: 70, x: -2, z: -28, chapter: 4, face: 5 }, [...DELAS, 'cidade6'], 'cap6=0');
  await q1.page.waitForTimeout(6000);
  ok((await q1.page.evaluate(() => window.__historia.estado().f)) === 'nada' && !(await q1.page.evaluate(() => window.__sinos)) && (await muro(q1.page)) === 'true,true,true', 'conto4: sem a chave, nem sino, nem roda, nem desenho');
  await q1.cx.close();
}
// a 5ª, «Tamanho Único» (docs/cap6/historia5.md §4 e §11): só chama depois de a 4ª ter sido vista E de ele ter saído da cidade; cinco badaladas; a mão pequena que se fecha; ninguém dá um passo
// atrás; o quinto desenho; as quatro folhas; e o jogo recarregado
async function conto5() {
  const DELAS = [...MARCOS, 'vida6', 'portas', 'conto1', 'conto2', 'sino5', 'beira5', 'conto3', 'cidade6', 'conto4'];
  const { page, cx, ate } = await salva('Retrato', { room: 98, x: -14.75, z: -16, feet: 26 }, DELAS);
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png`, timeout: 120000 });
  const hist = () => page.evaluate(() => window.__historia.estado());
  const sinos = () => page.evaluate(() => (window.__sinos ?? []).join(', '));
  const muro = (p) => p.evaluate(() => window.__cidade().riscos.join());
  await page.waitForTimeout(5000);
  ok(!(await sinos()) && (await muro(page)) === 'true,true,true,true,false', 'conto5: sem o marco da s6, nada chama, e o muro tem quatro');
  // a espera: a 5ª nunca vem colada à 4ª
  const espera = await page.evaluate(async () => {
    const { conto } = await import('/src/story/conto.ts');
    const { progressStore } = await import('/src/story/progress.ts');
    const s0 = progressStore.get();
    const f = (...k) => progressStore.set({ ...s0, flags: { ...s0.flags, ...Object.fromEntries(k) } });
    const r = [];
    f(['visita6', true], ['conto4', false], ['cidade6', false]);
    r.push(conto.pendente()); // (sem a 4ª)
    f(['visita6', true], ['conto4', false]);
    r.push(conto.pendente()); // (a 4ª primeiro)
    conto.play(4, () => {});
    conto.end();
    r.push(conto.pendente()); // (acabada de ver, na praça)
    conto.saiuDaCidade();
    r.push(conto.pendente());
    progressStore.set(s0);
    return JSON.stringify(r);
  });
  ok(espera === '[null,4,null,5]', `conto5: depois da 4ª e de sair da cidade, e só então (${espera})`);
  await page.evaluate(async () => (await import('/src/story/progress.ts')).progress.set('visita6'));
  ok(await ate(() => (window.__sinos ?? []).length === 1, null, 60000) && (await sinos()) === 'a5 fora', `conto5: o sino chama, cinco vezes, de longe (${await sinos()})`);
  const cid = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Os Que Ficaram')));
  const vai = (x, z, a, b, c, f = 0) => page.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [cid, x, z, a, b, c, f]);
  await vai(-2, -28, -2, 1.6, -40);
  ok(await ate(() => window.__historia.estado().f === 'reunidos' && window.__historia.estado().n === 5, null, 60000), 'conto5: na cidade, a roda já está formada');
  ok(await ate(() => (window.__sinos ?? []).length === 2, null, 60000) && (await sinos()) === 'a5 fora, a5 praca', `conto5: e o sino da praça toca outra vez (${await sinos()})`);
  const [mx, mz] = [9.45, -50.5];
  await vai(mx - 7.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__historia.estado().f === 'livre', null, 60000), 'conto5: ele fica livre');
  await vai(mx - 2.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__mdd.inv().prompt === 'Ouvir'), 'conto5: «Ouvir»');
  const raio = (await hist()).raio;
  await page.keyboard.press('e');
  ok(await ate(() => window.__historia.estado().f === 'filme'), 'conto5: o filme');
  await page.waitForTimeout(5000);
  await foto('conto5_filme');
  await vai(mx - 5, mz - 1.6, mx, 1.5, mz - 1.6);
  await page.keyboard.press('Escape');
  ok(await ate(() => window.__historia.estado().f === 'dispersa' && window.__mdd.flags().conto5 === true), 'conto5: pulado com Esc, o marco fica');
  await foto('conto5_mao');
  ok(await ate(() => window.__historia.estado().t > 1.6, null, 60000), 'conto5: de volta à praça');
  await foto('conto5_fecha');
  ok(await ate(() => window.__historia.estado().t > 2.2, null, 60000), 'conto5: a mão fechou-se');
  const r2 = (await hist()).raio;
  ok(r2.filter((r, k) => Math.abs(r - raio[k]) < 0.08).length >= 5, `conto5: ninguém dá o passo atrás da 4ª (${r2.map((r, k) => (r - raio[k]).toFixed(2)).join(' ')})`);
  for (const [k, s] of [['a', 5], ['b', 8]]) { await ate((s) => window.__historia.estado().t > s || window.__historia.estado().f === 'nada', s, 60000); await foto(`conto5_volta_${k}`); }
  ok(await ate(() => window.__historia.estado().f === 'nada', null, 120000), 'conto5: e foram embora');
  ok((await muro(page)) === 'true,true,true,true,true', 'conto5: os cinco desenhos no muro');
  await foto('conto5_muro');
  await vai(mx - 2.6, mz - 2.3, mx, 1.5, mz - 2.3);
  await page.waitForTimeout(1500);
  await foto('conto5_banco');
  const folhas = await page.evaluate(() => (JSON.parse(localStorage.getItem('mdd-slot1-diary')).convs ?? []).filter((k) => k.startsWith('conto5-')).join(' '));
  ok(folhas === 'conto5-a conto5-b conto5-c conto5-d', `conto5: as quatro folhas no caderno (${folhas})`);
  ok(await page.evaluate(async () => (await Promise.all(['a', 'b', 'c', 'd'].map((k) => new Promise((f) => { const i = new Image(); i.onload = () => f(i.width === 100); i.onerror = () => f(false); i.src = `conversas/conto5-${k}.png`; })))).every(Boolean)), 'conto5: e as quatro gravuras');
  const at = await page.evaluate(() => window.__mdd.meta().at);
  await page.waitForFunction((t) => (window.__mdd.save(), window.__mdd.meta().at > t), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 'conto5: o jogo não salvou'));
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__cidade, null, { timeout: 180000 });
  await page.waitForTimeout(4000);
  ok((await hist()).f === 'nada' && (await muro(page)) === 'true,true,true,true,true' && !(await sinos()), 'conto5: recarregado, o muro com os cinco, e nada chama outra vez');
  await cx.close();
}
// a s6: a pressa que falta (a Casa recusa e cada um volta ao lugar), a resposta, a porta; e o segredo, que não toca nela
async function corrente() {
  const { page, i, ate, vai, foto, risca, recolhe, anda, tenta, naMao } = await abre('cap6=1&ir=corrente', 'Corrente de Ar');
  const e = () => page.evaluate(() => window.__c6corrente());
  const S = (await e()).SALA;
  const parados = () => ate(() => window.__c6corrente().gente.every((g) => !g.anda), null, 90000);
  const junto = async () => (await e()).gente.map((g) => g.junto ?? '-').join(' ');
  await foto('s6_entrada');
  ok(await parados(), 's6: os seis esperam');
  const COMECO = JSON.stringify((await e()).gente);
  ok(await risca('V', -5, -14, -3.6, 2.6, -14, 2), 's6: do patamar, o dado se crava na comprida');
  ok(await anda(-4.4, -10.5, 2, -10.5, 1.8), 's6: e passa-se por ela');
  await recolhe(6);
  // O ERRO: a 1 aberta sem pressa; todos passam, dão a volta e voltam
  ok(await risca('L1', 3, -13.4, 3, 1.9, -16), 's6: a 1');
  await page.waitForFunction(() => window.__c6corrente().gente.filter((g) => 'ace'.includes(g.q)).every((g) => g.d > 0 && g.z > -15.5), null, { timeout: 60000 }).catch(() => ok(false, 's6: ninguém voltou'));
  await recolhe(6);
  ok(await parados(), 's6: os três passaram, deram a volta na parede do fundo e voltaram');
  ok(await risca('V', -2.4, -3, -3.6, 1.9, -3), 's6: a comprida, por dentro');
  await tenta(S.mundo.saida.x, 0).catch(() => {});
  await vai(S.mundo.saida.x, -1.1, S.mundo.saida.x, 1.3, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
  await page.keyboard.press('e');
  ok(await ate((c) => { const n = window.__mdd.nao(); return !n.dado && !n.eco && JSON.stringify(window.__c6corrente().gente) === c; }, COMECO, 40000), 's6: a Casa recusa, e cada um volta ao seu lugar');
  await naMao();
  await page.waitForTimeout(3500);
  // A RESPOSTA
  const DE = { L1: [3, -13.4, -16], L2: [3, -9.4, -12], L3: [3, -5.4, -8], L4: [-2, -1.6, -4] };
  const lance = async (L, espera) => {
    const [x, z, c] = DE[L];
    if (!(await risca(L, x, z, x, 1.9, c))) return false;
    if (espera) await ate(espera, null, 60000);
    await recolhe(6);
    return parados();
  };
  const passou = (...qs) => new Function(`return ${JSON.stringify(qs)}.every(([q, z, s]) => { const g = window.__c6corrente().gente.find((x) => x.q === q); return g.junto || (g.z - z) * s > 0; })`);
  ok(await lance('L1'), 's6: a 1, e recolhe logo');
  ok((await e()).gente.filter((g) => 'ace'.includes(g.q)).every((g) => g.z < -16 && g.d > 0), 's6: os três ficam presos do outro lado, à espera');
  await foto('s6_presos');
  ok(await lance('L2', passou(['b', -13, -1])), 's6: a 2: o do oeste sobe até a 1');
  ok(await lance('L1', passou(['a', -99, 1], ['c', -13.5, 1], ['e', -13.5, 1])), 's6: a 1 outra vez');
  ok((await junto()) === 'L1 L1 - - - -', `s6: dois se acham no lugar dela, e ela não volta (${await junto()})`);
  await foto('s6_par');
  ok(await lance('L3', passou(['d', -9, -1], ['f', -7.5, 1])), 's6: a 3, e recolhe antes de o do leste voltar');
  ok(await lance('L2', passou(['c', -99, 1], ['e', -10, 1])), 's6: a 2');
  ok((await junto()) === 'L1 L1 L2 L2 - -', `s6: outro par (${await junto()})`);
  ok(await lance('L3', passou(['e', -99, 1])), 's6: a 3');
  ok((await junto()) === 'L1 L1 L2 L2 L3 L3', `s6: e o terceiro (${await junto()})`);
  await foto('s6_tres');
  const n0 = await page.evaluate(() => window.__mdd.recusas?.().n ?? 0);
  ok(await risca('L4', -2, -1.6, -2, 1.9, -4), 's6: a 4');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'L4'), 's6: que fica com o eco');
  ok(await risca('V', -2.4, -2, -3.6, 1.9, -2), 's6: e a comprida, com o dado');
  ok((await e()).aceita, 's6: as cinco abertas');
  await vai(S.mundo.saida.x, -1.1, S.mundo.saida.x, 1.3, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6corrente().resolvida && window.__c6corrente().porta >= 1), 's6: a porta abre');
  ok((await page.evaluate(() => window.__mdd.recusas?.().n ?? 0)) === n0 && (await page.evaluate(() => window.__mdd.flags().visita6 === true)), 's6: sem recusa; o marco do sino fica posto, e nada toca');
  await foto('s6_aberta');
  ok(await anda(S.mundo.saida.x, -1.3, S.mundo.saida.x, 8, 2.4), 's6: e passa-se por ela');
  await recolhe(6);
  // (resolvida, nada mais prende ninguém: as cinco ficam abertas)
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => window.__mdd.nao().estados.some((q) => ['V', 'L1', 'L2', 'L3', 'L4'].every((k) => k in q.coisas))), 's6: recolhido o dado, as cinco continuam abertas');
  await segredo({ page, i, ate, vai, foto, naMao });
  await page.close();
  // O JOGO SALVO com a sala resolvida: a porta aberta, os três pares nos lugares deles, as cinco abertas
  const { page: p, cx, ate: a } = await salva('Corrente de Ar', { room: i, x: -5, z: -6, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6']);
  ok(await a(() => window.__c6corrente().porta >= 1 && window.__c6corrente().gente.map((g) => g.junto).join(' ') === 'L1 L1 L2 L2 L3 L3' && window.__mdd.nao().estados.some((q) => ['V', 'L1', 'L2', 'L3', 'L4'].every((k) => k in q.coisas))), 's6: salva resolvida, volta com a porta aberta, os três pares e as cinco abertas');
  await cx.close();
}
async function segredo({ page, i, ate, vai, foto, naMao }) {
  await naMao();
  const { casas } = await page.evaluate(() => window.__c6corrente());
  const pontos = async (k, ps) => {
    const c = casas[k];
    await vai(c.c[0], c.c[2] + 0.8, c.c[0], c.c[1], c.c[2]);
    await page.evaluate(() => window.__mdd.tool('chalk'));
    await page.waitForTimeout(500);
    for (const p of ps) await page.evaluate(([i, c, u, v]) => window.__mdd.stroke([window.__mdd.ndc(...window.__mdd.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u))]), [i, c, ((p % 3) - 1) * 0.13, (1 - Math.floor(p / 3)) * 0.13]);
  };
  await pontos(0, [3, 4, 5]);
  await foto('s6_avesso');
  ok(await ate(() => window.__c6corrente().lidas[0] === 'menos'), 's6, segredo: a 1ª casa lê MENOS');
  ok(!(await page.evaluate(() => window.__c6corrente().segredo)), 's6, segredo: só ela não abre nada');
  await pontos(1, [4]);
  ok(await ate(() => window.__c6corrente().segredo, null, 20000), `s6, segredo: TODOS MENOS UM IR, e o nicho se abre (${(await page.evaluate(() => window.__c6corrente().lidas)).join(' ')})`);
  await page.waitForTimeout(3500);
  await vai(-5.2, -1.35, -6.25, 1.1, -1.35);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema'), 's6, segredo: a gema');
  await foto('s6_gema');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6corrente().gema, null, 30000), 's6, segredo: é do jogador');
}
// s7, «Letra Miúda»: a leitura que a Casa faz sozinha, o quadro parado durante a leitura, o par óbvio que falha, a recusa, e a solução inteira com arremessos de verdade
async function letramiuda() {
  const { page, i, ate, foto, vai, risca, recolhe, anda, naMao } = await abre('cap6=1&ir=letramiuda', 'Letra Miúda');
  const e = () => page.evaluate(() => window.__c6letra());
  const S = (await e()).SALA;
  const POCO = 'const P = () => window.__c6letra().mundo.pocos.map((p) => (p.porta ? "a" : "f") + (p.cima ? "C" : "") + (p.placa ? "P" : "")).join(" ")';
  const pocos = () => page.evaluate(`(() => { ${POCO}; return P(); })()`);
  const Y = Object.fromEntries(S.leis.map((l, k) => [l.id, S.quadro.ys[k]]));
  // onde está a coisa: a 1ª palavra da lei, ou o NÃO dela
  const alvo = (id) => page.evaluate((id) => window.__mdd.rooms && window.__c6letraAlvos()[id], id);
  const risque = async (id) => {
    const a = await alvo(id);
    return risca(id, -3.2, a[2], a[0], a[1], a[2]);
  };
  const puxa = async () => {
    const n = (await e()).leituras;
    await vai(S.alavanca[0] + 1.05, S.alavanca[1], S.alavanca[0], 1, S.alavanca[1]);
    await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 12000);
    await page.keyboard.press('e');
    await ate(() => window.__c6letra().lendo);
    await vai(1.6, -9, -7, 2.4, -6.5); // (longe da alavanca: ali, a ação do dado é puxar)
    return ate((n) => window.__c6letra().leituras > n, n, 180000); // (num computador cheio, o jogo anda devagar)
  };
  await foto('s7_entrada');
  ok((await e()).leituras === 0 && (await pocos()) === 'fC f fC', 's7: do patamar, a máquina está parada');
  await vai(1.6, -9, -7, 2.4, -6.5);
  ok(await ate(() => window.__c6letra().lendo?.i === 2 && window.__c6letra().mundo.tampa, null, 60000), 's7: no chão, a Casa lê o quadro uma vez, sozinha; a portinhola do quadro abre');
  await foto('s7_leitura');
  ok(await ate(() => window.__c6letra().leituras === 1, null, 60000) && (await pocos()) === 'fC f fC' && !(await e()).mundo.tampa, 's7: e tudo acaba como estava');
  // O PAR ÓBVIO: calar a de QUEBRAR; a outra está debaixo da portinhola fechada
  ok(await risque('quebra'), 's7: o dado se crava na de QUEBRAR');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'quebra'), 's7: que fica com o eco');
  await naMao();
  ok(!(await risca('queima', -3.2, S.quadro.z, -7.5, Y.queima, S.quadro.z)), 's7: a que está debaixo da portinhola fechada não se risca');
  await recolhe(6); // (o dado quica na portinhola e pode cravar-se na linha de baixo)
  ok(await puxa() && (await pocos()) === 'fCP f fCP', `s7: com uma calada, dois poços se enchem (${await pocos()}); o do fogo, não`);
  await vai(S.mundo.saida.x, -1.1, S.mundo.saida.x, 1.3, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
  await page.keyboard.press('e');
  ok(await ate(() => { const n = window.__mdd.nao(); const m = window.__c6letra().mundo; return !n.dado && !n.eco && m.pocos.every((p) => !p.placa) && m.pocos[0].cima; }, null, 40000), 's7: a Casa recusa, e a máquina volta ao começo');
  await naMao();
  await page.waitForTimeout(3500);
  // A RESPOSTA
  ok(await risque('fecha'), 's7: 1ª leitura: a de FECHAR');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'fecha'), 's7: com o eco');
  ok(await risque('abre.nao'), 's7: e o NÃO de dentro da de ABRIR, com o dado');
  await puxa();
  ok((await pocos()) === 'fC a fC', `s7: a do fogo abre, e fica (${await pocos()})`);
  await recolhe(6);
  ok(await risque('poe.nao'), 's7: 2ª leitura: o dado passa para o NÃO da de COLOCAR; a de FECHAR continua com o eco');
  // com a leitura correndo, o dado recolhido não devolve a palavra
  await vai(S.alavanca[0] + 1.05, S.alavanca[1], S.alavanca[0], 1, S.alavanca[1]);
  await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 12000);
  await page.keyboard.press('e');
  await ate(() => window.__c6letra().lendo);
  await vai(1.6, -9, -7, 2.4, -6.5);
  await page.keyboard.press('6');
  await page.evaluate(() => window.__mdd.act());
  await naMao();
  const meio = await page.evaluate(() => ({ lendo: !!window.__c6letra().lendo, r: window.__c6letra().riscos }));
  ok(!meio.lendo || meio.r.poe === 'n', `s7: recolhido no meio da leitura, o que estava riscado só volta no fim (${JSON.stringify(meio)})`);
  await ate(() => !window.__c6letra().lendo, null, 180000);
  ok((await pocos()) === 'a aP a' && (await e()).mundo.tampa, `s7: a pedra do poço do fogo, na placa; e a portinhola do quadro, aberta (${await pocos()})`);
  await foto('s7_meio');
  ok(await ate(() => !window.__c6letra().riscos.poe, null, 8000), 's7: acabada a leitura, a palavra volta');
  ok(await risque('quebra'), 's7: 3ª leitura: as duas de QUEBRAR');
  await recolhe(1);
  ok(await ate(() => window.__mdd.nao().eco?.id === 'quebra'), 's7: uma com o eco');
  ok(await risque('queima'), 's7: a outra, pela portinhola aberta, com o dado');
  await puxa();
  ok((await pocos()) === 'fC fP fC' && !(await e()).mundo.tampa, `s7: (${await pocos()}); a portinhola fechou por cima do dado`);
  ok((await page.evaluate(() => window.__c6letra().riscos.queima)) === 'x', 's7: que continua cravado');
  await puxa();
  ok((await pocos()) === 'fCP fP fCP' && (await e()).aceita, `s7: 4ª leitura, sem mexer em nada: as três placas cheias (${await pocos()})`);
  await foto('s7_cheia');
  const n0 = await page.evaluate(() => window.__mdd.recusas?.().n ?? 0);
  await vai(S.mundo.saida.x, -1.1, S.mundo.saida.x, 1.3, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6letra().resolvida && window.__c6letra().porta >= 1), 's7: a porta abre');
  ok((await page.evaluate(() => window.__mdd.recusas?.().n ?? 0)) === n0, 's7: sem recusa');
  await recolhe(6);
  ok(await anda(S.mundo.saida.x, -1.3, S.mundo.saida.x, 8, 2.4), 's7: e passa-se por ela');
  await page.close();
  const { cx, ate: a } = await salva('Letra Miúda', { room: i, x: 0, z: -6, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6']);
  ok(await a(() => window.__c6letra().porta >= 1 && window.__c6letra().aceita && !window.__c6letra().lendo), 's7: salva resolvida, volta com a porta aberta e as três placas cheias; a Casa não lê mais nada');
  await cx.close();
}

// s8, «Lá no Fundo» («Roupa no Varal»): a cena do Contador inteira (com quem sai no meio), a conversa a giz com ela, o ponto, a sala vazia na volta, e o jogo salvo no meio
async function fundo() {
  const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
  const g = (id) => (Array.isArray(LEX) ? LEX : LEX.words).find((w) => w.id === id).g;
  const { page, i, ate, vai, foto, anda, naMao, face } = await abre('cap6=1&ir=lanofundo', 'Lá no Fundo');
  const e = () => page.evaluate(() => window.__c6fundo());
  const flag = (f, ms = 60000) => ate((f) => window.__mdd.flags()[f] === true, f, ms);
  await foto('s8_entrada');
  ok((await e()).presente && !(await e()).frase.some(Boolean), 's8: os dois estão lá, e ele ainda não disse nada');
  // ELE: a frase; sai no meio; volta; os dedos; o gesto sem que se olhe; de novo; e o olhar
  const DIANTE = [3.7, -17.6, 4.1, 1.6, -14.7];
  await vai(...DIANTE);
  ok(await flag('conta6frase'), 's8: a 6 m e com ele na tela, a cabeça vira palavra, e a frase fica');
  ok((await e()).frase.every(Boolean), 's8: as quatro riscadas na pedra');
  await vai(0.5, -19.3, -3, 1.6, -25);
  await page.waitForTimeout(9000);
  ok(!(await page.evaluate(() => window.__mdd.flags().conta6dedos)), 's8: longe do olhar dele, ele para, e a conta espera');
  await vai(...DIANTE);
  ok(await flag('conta6numero'), 's8: o 1º pensamento');
  ok(await flag('conta6dedos'), 's8: de volta, segue da conta: os cinco dedos, o peito, a mão que se fecha');
  // (olhando para o lado contrário do vão)
  await vai(3.4, -17.4, 6.6, 1.6, -14.7);
  ok(await ate(() => window.__c6fundo().aponta, null, 30000), 's8: aponta');
  ok(await ate(() => !window.__c6fundo().aponta, null, 40000) && !(await page.evaluate(() => window.__mdd.flags().conta6)), 's8: ninguém olhou: baixa o braço');
  await vai(-6, -15.5, -9, 1.6, -15.5);
  await page.waitForTimeout(2500);
  await vai(...DIANTE);
  ok(await ate(() => window.__c6fundo().aponta, null, 40000), 's8: volta-se a ele, e aponta outra vez, sem a conta');
  await foto('s8_aponta');
  await vai(3.4, -17.4, -7.35, 1, -2.5);
  ok(await flag('conta6', 20000), 's8: olha-se para o fundo, e ela está lá');
  await foto('s8_vao');
  ok(await flag('varal6fundo'), 's8: o 2º pensamento');
  // O DADO quica nela
  await naMao();
  await face(6);
  await vai(-6, -7.5, -7.3, 0.8, -2.6);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__mdd.act());
  await page.waitForTimeout(3500);
  ok(await page.evaluate(() => !window.__mdd.nao().dado), 's8: o dado quica nela');
  await page.evaluate(() => window.__mdd.act());
  await naMao();
  // ELA
  await vai(-5.4, -4.4, -7.3, 1, -2.5);
  ok(await flag('varal6', 30000) && (await e()).parou, 's8: a 3 m, para de escrever');
  await foto('s8_ela');
  const casas = (await e()).casas;
  const limpa = () => page.evaluate(() => window.__c6fundoLimpa());
  const escreve = async (ws) => {
    await limpa();
    await page.evaluate(() => window.__mdd.tool('chalk'));
    for (let k = 0; k < ws.length; k++) {
      const c = casas[k];
      await vai(c.c[0], c.c[2] - 1.4, c.c[0], c.c[1], c.c[2]);
      await page.waitForTimeout(450);
      await page.evaluate(([i, c, pts]) => {
        for (const [u, v] of pts) window.__mdd.stroke([window.__mdd.ndc(...window.__mdd.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u))]);
      }, [i, c, desenhar(g(ws[k]), 0.13, 0.22)]);
      ok(await ate(([k, w]) => window.__c6fundo().lidas[k] === w, [k, ws[k]], 8000), `s8: a casa ${k + 1} lê ${ws[k]}`);
    }
    await vai(-4.6, -4.5, -7.3, 1, -2.5);
  };
  const resposta = (r) => ate((r) => { const q = window.__c6fundo(); return !q.ocupada && q.naParede === r; }, r, 60000);
  await escreve(['voce', 'igual', 'vida']);
  ok(await resposta('devolve'), 's8: VOCÊ VIVER: ela devolve a pergunta');
  await foto('s8_devolve');
  await escreve(['voce', 'ver', 'mem']);
  ok(await resposta('esquece'), 's8: VOCÊ LEMBRAR: EU ESQUECER');
  await foto('s8_esquece');
  await escreve(['voce', 'nome']);
  ok(await ate(() => window.__c6fundo().ocupada, null, 20000) && (await resposta('esquece')), 's8: VOCÊ NOME: lê, a mão fica no ar, e nada se escreve');
  // O PONTO
  await vai(-5.2, -8.2, -6.95, 1.3, -1.97);
  ok(await flag('varal6ponto', 40000) && (await e()).ponto, 's8: afasta-se, e a palavra que ela começa vira um ponto');
  ok(await flag('varal6soponto', 30000), 's8: o 3º pensamento');
  await foto('s8_ponto');
  ok(await ate(() => !window.__c6fundo().parou, null, 20000), 's8: e ela volta às fileiras');
  // A SAÍDA, aberta; e a volta
  ok(await anda(6.5, -1.3, 6.5, 8, 2.4), 's8: a saída está aberta');
  await page.evaluate((i) => window.__mdd.goto(i - 1), i);
  ok(await flag('varal6fim', 20000), 's8: com ele fora da sala, os dois se vão');
  await vai(-5.4, -6.5, -7, 1, -2);
  await page.waitForTimeout(1500);
  const f = await e();
  ok(!f.presente && f.ponto && f.frase.every(Boolean) && f.naParede === 'esquece', 's8: de volta: a frase dele, o ponto e a última resposta; ninguém');
  await foto('s8_vazia');
  ok(await anda(-7.35, -4.4, -7.35, -1, 1.6), 's8: e passa-se por onde ela estava');
  await page.close();
  // SALVO NO MEIO: a frase feita, a conta por fazer
  const { page: p, cx, ate: a } = await salva('Lá no Fundo', { room: i, x: 0.5, z: -16 }, [...MARCOS, 'cidade6', 'vida6', 'visita6', 'conta6frase', 'conta6numero']);
  ok(await a(() => { const q = window.__c6fundo(); return q.presente && q.frase.every(Boolean); }), 's8: salvo depois da frase, ela está na pedra');
  await p.evaluate((i) => window.__mdd.placeIn(i, 3.7, -17.6, Math.PI, 0, 0), i);
  ok(await a(() => window.__mdd.flags().conta6dedos === true, null, 240000), 's8: e ele segue da conta, sem repetir a frase');
  await cx.close();
}

// s9, «Vista Cansada»: a parede vazia à luz, a sombra do corpo, a frase como foi escrita (recusada), a certa, e a gema da constelação C12
async function vistacansada() {
  const { page, i, ate, vai, foto, risca, recolhe, anda, naMao, face } = await abre('cap6=1&ir=vistacansada', 'Vista Cansada');
  const e = () => page.evaluate(() => window.__c6vista());
  const S = JSON.parse(readFileSync(new URL('../src/scene/rooms/c6vistacansada.ts', import.meta.url), 'utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
  // (a resposta; as paradas a contar de 0; cada coisa riscada, com o lugar de onde se arremessa)
  const R = { biombos: [2, 0, 0], frio: [5.5, -11.4], riscados: [['v1', [1.6, -11.5]], ['f1', [-2, -10.4]]], gema: { biombos: [2, 1, 0], riscados: [['f2', [-2, -8.6]], ['f4', [5.6, -4]]], ve: [4.6, -10.6, -12.6] } };
  await foto('s9_entrada');
  // o achado de SEMPRE, no corredor que vem da s8: lê-se de quem chega
  await vai(-2, -22.6, -2.4, 3.4, -18, 2);
  ok(await ate((i) => window.__mdd.inscriptions()[i].some((q) => q.w === 'sempre' && q.read), i), 's9: no corredor, SEMPRE lê-se');
  await vai(-2.4, -9, -8, 1.5, -9);
  await page.waitForTimeout(600);
  await foto('s9_parede');
  ok(!(await e()).semMim.length, `s9: no começo a parede não diz nada (${(await e()).semMim})`);
  // empurra o biombo `i` até a parada `n`, sempre da ponta de trás
  const empurra = async (i, n) => {
    for (let k = 0; k < 6; k++) {
      const o = +(await e()).biombos[i];
      if (o === n) return true;
      const r = S.biombos[i].paradas[o];
      const v = r[2] - r[0] < r[3] - r[1];
      const q = S.biombos[i].paradas[o + Math.sign(n - o)];
      const s = Math.sign(v ? q[1] - r[1] : q[0] - r[0]);
      const [cx, cz] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
      const [px, pz] = v ? [cx, s > 0 ? r[1] - 0.6 : r[3] + 0.6] : [s > 0 ? r[0] - 0.6 : r[2] + 0.6, cz];
      await vai(px, pz, cx, 1.3, cz);
      if (!(await ate(() => window.__mdd.inv().prompt === 'Empurrar', null, 8000))) return false;
      await page.keyboard.press('e');
      if (!(await ate(([i, o]) => window.__c6vista().biombos[i] !== String(o), [i, o], 8000))) return false;
      await page.waitForTimeout(1300);
    }
    return false;
  };
  const centro = (id) => {
    const f = S.fogos.find((q) => q.id === id);
    if (f) return [f.p[0], 1.2, f.p[1]];
    const l = S.laminas.find((q) => q.id === id);
    return l.eixo === 'x' ? [l.c, 1.8, (l.de + l.ate) / 2] : [(l.de + l.ate) / 2, 1.8, l.c];
  };
  const riscar = async (id, de) => {
    const c = centro(id);
    return risca(id, de[0], de[1], c[0], c[1], c[2]);
  };
  const argola = async () => {
    await vai(-7, S.mundo.saida.z, -8, 1.3, S.mundo.saida.z);
    await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
  };
  // O ERRO: a argola com a parede como está
  await argola();
  await empurra(0, R.biombos[0]);
  await argola();
  await page.keyboard.press('e');
  const ini = S.biombos.map((b) => b.comeca).join('');
  ok(await ate((c) => window.__c6vista().biombos === c, ini), 's9: a Casa recusa, e os biombos voltam ao lugar');
  await naMao();
  await page.waitForTimeout(3500);
  // A CERTA
  for (let i = 0; i < S.biombos.length; i++) ok(await empurra(i, R.biombos[i]), `s9: o biombo ${i + 1} na parada ${R.biombos[i] + 1}`);
  if (R.frio) {
    const f = centro('frio');
    await face(3);
    await vai(R.frio[0], R.frio[1], ...f);
    await page.waitForTimeout(350);
    await page.evaluate(() => window.__mdd.act());
    ok(await ate(() => window.__c6vista().fogos.endsWith('1')), 's9: o braseiro frio aceso com o Fogo');
    await naMao(); // (o do Fogo volta sozinho)
  }
  ok(await riscar(R.riscados[0][0], R.riscados[0][1]), `s9: riscado ${R.riscados[0][0]}`);
  await recolhe(1);
  ok(await ate((id) => window.__mdd.nao().eco?.id === id, R.riscados[0][0]), 's9: que fica com o eco');
  ok(await riscar(R.riscados[1][0], R.riscados[1][1]), `s9: e ${R.riscados[1][0]}, com o dado`);
  await argola();
  ok((await e()).aceita, `s9: diante da porta, a parede diz ${(await e()).dita.join(' ').toUpperCase()}`);
  await foto('s9_porta');
  await vai(-3.2, S.mundo.saida.z + 2.4, -8, 1.5, S.mundo.saida.z);
  await page.waitForTimeout(500);
  await foto('s9_frase');
  await argola();
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6vista().resolvida && window.__c6vista().porta >= 1), 's9: a porta abre');
  ok(await anda(-7.2, S.mundo.saida.z, -14, S.mundo.saida.z, 2.4), 's9: passa-se por ela');
  // A GEMA: os biombos e os fogos onde o 1º grupo se lê; e a lousa
  ok(await ate(() => window.__c6vista().fogos.endsWith('0')), 's9: aberta a porta, o frio se apaga');
  await recolhe(6);
  for (let i = 0; i < S.biombos.length; i++) await empurra(i, R.gema.biombos[i]);
  ok(await riscar(R.gema.riscados[0][0], R.gema.riscados[0][1]), `s9: riscado ${R.gema.riscados[0][0]}`);
  if (R.gema.riscados[1]) {
    await recolhe(1);
    ok(await riscar(R.gema.riscados[1][0], R.gema.riscados[1][1]), `s9: e ${R.gema.riscados[1][0]}`);
  }
  await vai(R.gema.ve[0], R.gema.ve[1], 8, S.c12.y, R.gema.ve[2]);
  await page.waitForTimeout(600);
  await foto('s9_c12');
  await vai(S.c12.lousa.x, -1.5, S.c12.lousa.x, S.c12.lousa.y, 0);
  await ate(() => /lousa/i.test(window.__mdd.inv().prompt ?? ''));
  await page.keyboard.press('e');
  ok(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1), 's9: a lousa abre em painel');
  for (const [g, q] of S.c12.grupos.entries())
    for (const k of q.pontos) {
      const [x, y] = await page.evaluate((n) => window.__mdd.painel().tela(n), g * 9 + k);
      await page.mouse.click(x, y);
      ok(await ate(([g, k]) => window.__c6vista().furos[g].includes(k), [g, k], 8000), `s9: o furo ${k + 1} da ${g + 1}ª palavra`);
    }
  await foto('s9_lousa');
  ok(await ate(() => window.__c6vista().segredo), 's9: os dois pontilhados certos: o nicho abre');
  ok(await ate(() => window.__mdd.painel().k === 0), 's9: e o painel fecha-se sozinho');
  await vai(S.c12.nicho[0], -1.5, S.c12.nicho[0], 1.45, 0);
  ok(await ate(() => /gema/i.test(window.__mdd.inv().prompt ?? '')), 's9: a gema');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6vista().gema), 's9: que se pega');
  await page.close();
  const { page: p, cx, ate: q } = await salva('Vista Cansada', { room: i, x: -5, z: -6, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6']);
  ok(await q((c) => window.__c6vista().porta >= 1 && window.__c6vista().biombos === c && window.__c6vista().arde === '11110', ini), 's9, salva já resolvida: a porta aberta, e o resto como no começo');
  await cx.close();
}

// s10, «Mal Contado»: a máquina trabalha sozinha, um corte por engano que a Casa recusa, e a certa (com o sino riscado para respirar entre as batidas)
async function malcontado() {
  const { page, i, ate, vai, foto, risca, recolhe, anda, naMao } = await abre('cap6=1&ir=malcontado', 'Mal Contado');
  const e = () => page.evaluate(() => window.__c6conta());
  const S = JSON.parse(readFileSync(new URL('../src/scene/rooms/c6malcontado.ts', import.meta.url), 'utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
  const P = Object.fromEntries([['S', S.sino.p], ...S.marcos.map((m) => [m.id, m.p]), ...S.bracos.map((b) => [b.id, b.p])]);
  // o trecho k do rastro r (0 = leste, 1 = oeste): de pé ao lado dele, olhando para o meio
  const corta = (r, k) => {
    const [a, b] = [P[S.rastros[r][k]], P[S.rastros[r][k + 1]]];
    const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const deitado = Math.abs(a[1] - b[1]) < 0.1;
    return risca(`_r${r + 2}.${k}`, deitado ? x : x + (r ? 1.6 : -1.2), deitado ? Math.min(-0.5, z + 1.7) : z, x, 0.05, z); // i18n-ok (um id)
  };
  const sino = () => risca('S', 0.5, -3.3, P.S[0], 0.08, P.S[1]);
  const espera = async (c, m) => ok(await ate((c) => window.__c6conta().conta === c && !window.__c6conta().viajam, c, 60000), `s10: ${m} (${(await e()).conta})`);
  const segura = async (id) => {
    await recolhe(1);
    ok(await ate((id) => window.__mdd.nao().eco?.id === id, id), `s10: o eco segura ${id}`);
  };
  await foto('s10_entrada');
  await espera('2040', 'a máquina trabalha sozinha');
  await foto('s10_patio');
  // O ERRO: com as contas erradas, a Casa recusa, e tudo volta
  await vai(-7, -15, -8, 1.3, -15);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir');
  await page.keyboard.press('e');
  await espera('4130', 'a Casa recusa, e a conta volta ao começo');
  await naMao();
  await page.waitForTimeout(3500); // (o escuro da recusa)
  // A CERTA. O leste cortado na raiz (o eco), e o oeste depois da 2ª placa (o dado)
  ok(await sino(), 's10: o sino riscado: nada corre');
  await segura('S');
  const n10 = await e();
  ok(n10.conta === '4130', 's10: com o sino riscado, nenhuma pedra anda');
  ok(await corta(0, 0), 's10: o rastro do leste cortado na raiz');
  await segura('_r2.0');
  ok(await corta(1, 3), 's10: o do oeste, depois da 2ª placa');
  await foto('s10_cortes');
  await espera('3230', 'uma pedra do 1º cocho para o 2º, e mais nada');
  await recolhe(6);
  await espera('1340', 'o oeste inteiro');
  // agora o contrário: o oeste cortado na raiz, e o leste depois da 1ª placa
  ok(await corta(1, 0), 's10: o rastro do oeste cortado na raiz');
  await segura('_r3.0');
  ok(await corta(0, 2), 's10: o do leste, depois da 1ª placa');
  await espera('1331', 'a 1ª placa do leste');
  await espera('1322', 'e outra vez');
  await recolhe(6);
  await espera('1123', 'o leste inteiro: cada cocho diz a verdade');
  ok((await e()).aceita, 's10: a conta bate');
  await vai(-7, -15, -8, 1.3, -15);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir');
  await foto('s10_porta');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6conta().resolvida && window.__c6conta().porta >= 1), 's10: a porta abre');
  await page.waitForTimeout(13000);
  ok((await e()).conta === '1123', 's10: e a máquina para');
  ok(await anda(-7.2, -15, -14, -15, 2.4), 's10: passa-se por ela');
  await page.close();
  const { page: p, cx, ate: q } = await salva('Mal Contado', { room: i, x: -7, z: -12, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6']);
  ok(await q(() => window.__c6conta().porta >= 1 && window.__c6conta().conta === '1123'), 's10, salva já resolvida: a porta aberta, e a conta certa');
  await cx.close();
}
// s11, «Pescoço Duro»: um engano e a recusa, a subida certa, a corrente, a boca do abismo por dentro (descer ao lago e voltar), e o salto até à porta
async function pescoco() {
  const { page, i, ate, vai, foto, risca, recolhe, naMao } = await abre('cap6=1&ir=pescoco', 'Pescoço Duro');
  const Y = (k) => 3.65 + k * 3.67;
  const Z = -14.2;
  const e = () => page.evaluate(() => window.__c6pescoco());
  let [ox, oz] = [0, 0]; // (a origem da sala no mundo)
  const onde = async () => { const o = await page.evaluate(() => { const s = window.__mdd.state(); return { x: s.x, z: s.z, pes: window.__mdd.feet() }; }); return { x: +(o.x - ox).toFixed(2), z: +(o.z - oz).toFixed(2), pes: o.pes }; };
  const lajes = async (c, m) => ok(await ate((c) => window.__c6pescoco().lajes === c && window.__c6pescoco().quieta, c, 20000), `s11: ${m} (${(await e()).lajes})`);
  // anda com o W de (x, z) para (a, c) até à condição sobre { x, z, pes } locais
  const ate3 = async (x, z, pes, a, c, cond, m) => {
    await vai(x, z, a, pes + 1.6, c, pes);
    if (!ox) {
      const o = await onde();
      [ox, oz] = [o.x - x, o.z - z];
    }
    await page.keyboard.down('w');
    const foi = await ate(({ cond, o }) => { const w = window.__mdd.state(); return new Function('x', 'z', 'pes', `return ${cond}`)(w.x - o[0], w.z - o[1], window.__mdd.feet()); }, { cond, o: [ox, oz] }, 15000);
    await page.keyboard.up('w');
    await page.waitForTimeout(500);
    ok(foi, `s11: ${m} (${JSON.stringify(await onde())})`);
  };
  await foto('s11_entrada');
  await vai(0, -3, 0, 14, -14, 0);
  await page.waitForTimeout(400);
  await foto('s11_debaixo');
  // O ENGANO: a parede da frente, a da direita
  await ate3(-5.8, -11.2, 0, 3, -11.2, 'pes > 3.6', 'a subida da frente');
  await ate3(2.8, -11, Y(0), 2.8, -14, 'z < -13', 'entra-se no castelo');
  ok(await risca('l03', 2.5, Z, 5.6, Y(0) + 1.6, Z, Y(0)), 's11: o engano: a lâmina da direita');
  await lajes('200000', 'a laje de cima perde a ponta e fica escada');
  await foto('s11_engano');
  await naMao();
  await vai(0, -1.6, 0, 1.3, 0, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir');
  await page.keyboard.press('e');
  await lajes('000000', 'a Casa recusa, e o castelo volta a ficar em pé');
  await naMao();
  await page.waitForTimeout(3500);
  // A CERTA
  ok(await risca('l01', 3, Z, -5.6, Y(0) + 1.6, Z, Y(0)), 's11: por baixo do arco, a lâmina do oeste');
  await ate3(-4.8, Z, Y(0), -8, Z, 'x < -6', 'passa-se por ela');
  await recolhe(6);
  await ate3(-7.4, -12.4, Y(0), -7.4, -18, `pes > ${Y(1) - 0.05}`, 'o lance da rocha');
  ok(await risca('l11', -6.3, Z, -5.6, Y(1) + 1.6, Z, Y(1)), 's11: a lâmina do 1º andar');
  await lajes('010000', 'a laje desce a ponta do oeste');
  await foto('s11_escada');
  await recolhe(6);
  await ate3(-6, Z, Y(1), 3, Z, `x > -0.6`, 'sobe-se por ela');
  await foto('s11_alto1');
  ok(await risca('l21', -0.8, Z, -5.6, Y(2) + 1.6, Z, Y(2) - 0.5), 's11: do alto dela, a lâmina de lá');
  await lajes('013000', 'a laje de cima, sem pé nem chão, parte-se');
  await recolhe(6);
  ok(await risca('l22', -0.9, Z, 0, Y(2) + 1.6, Z, Y(2) - 0.55), 's11: a lâmina do meio');
  await ate3(-0.9, Z, Y(2) - 0.55, 4, Z, `x > 0.6 && pes < ${Y(1) + 0.05}`, 'passa-se, e cai-se um andar');
  await recolhe(6);
  await lajes('013000', 'a lâmina do meio volta');
  ok(await risca('l13', 3, Z, 5.6, Y(1) + 1.6, Z, Y(1)), 's11: a lâmina do leste');
  await ate3(4.8, Z, Y(1), 9, Z, 'x > 6', 'para a coluna do leste');
  await recolhe(6);
  await ate3(7.4, -12.4, Y(1), 7.4, -18, `pes > ${Y(2) - 0.05}`, 'o lance de baixo');
  await ate3(7.4, -12.4, Y(2), 7.4, -18, `pes > ${Y(3) - 0.05}`, 'o de cima');
  ok(await risca('l33', 6.3, Z, 5.6, Y(3) + 1.6, Z, Y(3)), 's11: a lâmina do 3º andar');
  await lajes('013020', 'a laje do leste fica escada');
  await recolhe(6);
  await ate3(6, Z, Y(3), -3, Z, 'x < 0.7', 'sobe-se por ela');
  ok(await risca('l42', 0.9, Z, 0, Y(4) + 1.6, Z, Y(4) - 0.55), 's11: a do 4º');
  await lajes('013022', 'a última laje desce, e é a última escada');
  await recolhe(6);
  await ate3(0.8, Z, Y(4) - 0.5, -8, Z, `x < -6 && pes > ${Y(5) - 0.05}`, 'o alto');
  await foto('s11_alto');
  await vai(-6.4, -12.6, -6.9, Y(5) + 0.8, -0.75, Y(5));
  await page.waitForTimeout(500);
  await foto('s11_mesa');
  await vai(-7, -13.4, -8, Y(5) + 1.25, -13.4, Y(5));
  await ate(() => window.__mdd.inv().prompt === 'Puxar a corrente');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6pescoco().resolvida && window.__c6pescoco().porta >= 1), 's11: a corrente abre a porta cá de baixo');
  // A BOCA
  await vai(-6.5, -17.2, 0, Y(5) + 1.6, -17.4, Y(5));
  await page.waitForTimeout(400);
  await foto('s11_dentro');
  ok(await risca('boca', -1, -16.8, -1, Y(5) + 1.6, -18, Y(5)), 's11: a lâmina da boca');
  await page.waitForTimeout(3000);
  await foto('s11_boca');
  await naMao();
  ok(await ate(() => window.__c6pescoco().boca === true), 's11: fica aberta');
  await vai(-1, -17, -1, Y(5) + 1.4, -30, Y(5));
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().room !== i && window.__mdd.feet() < 0.2, i, 25000), `s11: desce-se por ela ao lago do abismo (${JSON.stringify(await onde())})`);
  await page.keyboard.up('w');
  await page.waitForTimeout(600);
  await foto('s11_lago');
  // A VOLTA, e o salto para o poço
  await page.evaluate(() => { const s = window.__mdd.state(); window.__mdd.look(0, 0); return s; });
  await page.keyboard.down('s');
  ok(await ate((i) => window.__mdd.state().room === i && window.__mdd.feet() > 21.9, i, 25000), 's11: e volta-se por ela');
  await page.keyboard.up('s');
  await ate3(-6.2, -12.6, Y(5), -4.6, 0, 'pes < 0.1', 'do alto salta-se para o poço, sem mal nenhum');
  await ate3(0, -1.6, 0, 0, 5, 'z > 1.5', 'e a porta passa-se');
  await page.close();
  const { page: p, cx, ate: q } = await salva('Pescoço Duro', { room: i, x: 0, z: -4, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6', 'boca6']);
  ok(await q(() => { const s = window.__c6pescoco(); return s.porta >= 1 && s.lajes === '013022' && s.boca && window.__mdd.nao().estados.some((x) => x.coisas.l11 && x.coisas.l33 && x.coisas.l42 && x.coisas.boca); }), 's11, salva já resolvida: a porta aberta, as três escadas no lugar, e a boca aberta');
  await cx.close();
}
// s12, «Papel de Seda»: as somas do começo, a recusa que devolve as palavras e os fogos, o segredo (os dois fogos, a mesma frase dos dois lados), a solução, a saída, e a sala salva
async function papeldeseda() {
  const { page, i, ate, vai, naMao, foto, face, risca, recolhe, anda } = await abre('cap6=1&ir=papeldeseda', 'Papel de Seda');
  const X = { s1: 5.4, s2: 3.4, s3: 1.4, s4: -0.6, s5: -2.6 };
  const Z = -6.4;
  const e = () => page.evaluate(() => window.__c6seda());
  const toca = async (casa) => {
    await naMao();
    const n0 = await page.evaluate(() => JSON.stringify([window.__c6seda().folhas, window.__c6seda().fogos]));
    await face(4);
    if (casa.startsWith('fogo')) await vai(2.4, casa === 'fogo_e' ? -11.2 : -1.6, 2.4, 1.2, casa === 'fogo_e' ? -9.3 : -3.3);
    else await vai(X[casa.slice(0, 2)], Z + (casa.at(-1) === 'e' ? -2.2 : 2.2), X[casa.slice(0, 2)], 1.5, Z);
    await page.waitForTimeout(350);
    await page.evaluate(() => window.__mdd.act());
    await ate(() => window.__mdd.quiz().why.dieState !== 'hand', null, 4000);
    await naMao();
    return n0;
  };
  const troca = async (a, b, m) => {
    await toca(a);
    const n0 = await toca(b);
    ok(await ate((n) => JSON.stringify([window.__c6seda().folhas, window.__c6seda().fogos]) !== n, n0, 6000), `s12: ${m} (${(await e()).folhas})`);
  };
  const corta = async (s, m) => ok(await risca(s, X[s], Z - 2.4, X[s], 1.4, Z), `s12: ${m}`);
  const puxa = async () => {
    await vai(-6.9, -6.5, -8, 1.3, -6.5);
    await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
    await page.keyboard.press('e');
  };
  await foto('s12_entrada');
  ok(await risca('entra', 0, -12.8, 0, 1.7, -11.78, 1), 's12: a folha baixa do patamar');
  ok(await anda(0, -12.6, 0, -8, 1.6), 's12: atravessa-se');
  await recolhe(6);
  await vai(1.4, -11, 1.4, 2.2, Z);
  await page.waitForTimeout(500);
  await foto('s12_de_ca');
  await vai(1.4, -1.2, 1.4, 2.2, Z);
  await page.waitForTimeout(500);
  await foto('s12_de_la');
  { const s = await e(); ok(s.e === 'dado n2 n4 mesa n1' && s.f === 'n1 ? n5 ? livro', `s12: a tinta de cá, a soma de lá (${s.e} / ${s.f})`); }
  // O ENGANO: a argola logo, com uma troca feita
  await troca('s1f', 's4f', 'trocam-se duas palavras da mesma família');
  await puxa();
  ok(await ate(() => window.__c6seda().folhas === 'dado|livro n2|sala n4|n3 mesa|pedra n1|n1' && !window.__c6seda().resolvida), 's12: a Casa recusa, e as palavras voltam');
  await naMao();
  await page.waitForTimeout(3500);
  // O SEGREDO: um|quatro e dois|três nas pontas, uma soma qualquer no meio, os dois fogos
  await troca('s3f', 's5f', 'um e quatro na mesma folha');
  await troca('s2e', 's5e', 'dois e três na outra');
  await troca('s4e', 's2f', 'e no meio uma soma que é palavra');
  await naMao();
  await face(3);
  await vai(2.4, -1.6, 2.4, 1.2, -3.3);
  await page.waitForTimeout(350);
  await page.evaluate(() => window.__mdd.act());
  ok(await ate(() => window.__c6seda().fogos === '11'), 's12: o Fogo acende o do fundo');
  await recolhe(3);
  // O ATALHO QUE NÃO HÁ: o eco numa, o dado noutra, e o corpo dentro de uma terceira
  await corta('s4', 'o eco vai para a quarta');
  await recolhe(1);
  await corta('s2', 'e o dado para a segunda');
  await vai(3.8, -6.15, 5, 1.4, Z);
  await recolhe(6);
  ok(await ate(() => window.__c6seda().espera === '01000'), 's12: quem está dentro não a deixa voltar');
  await vai(3.8, -6.15, 4.95, 1.4, -6.36);
  await page.waitForTimeout(350);
  await page.evaluate(() => window.__mdd.act());
  ok(await ate(() => window.__c6seda().fora === '11010'), 's12: três folhas caladas, com o corpo numa');
  await page.waitForTimeout(2500);
  { const s = await e(); ok(s.e === 'n5 n5' && s.f === 'n5 n5' && !s.segredo, `s12: ${s.e} dos dois lados, e o nicho não abre`); }
  await vai(1, -1.2, 0, 2, Z);
  ok(await ate(() => window.__c6seda().fora === '10010'), 's12: sai-se dela, e ela volta');
  await naMao().catch(() => 0);
  await recolhe(6);
  await corta('s1', 'risca-se a primeira');
  await recolhe(1);
  await corta('s2', 'e a segunda, com o eco na outra');
  ok(await ate(() => window.__c6seda().segredo), `s12: TODOS VER IGUAL: o nicho abre (${(await e()).e} / ${(await e()).f})`);
  await vai(1, -1.2, 0, 2, Z);
  await foto('s12_segredo');
  await vai(-5.6, -1.5, -5.6, 1.4, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema', null, 15000), 's12: a gema à mão');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6seda().gema), 's12: a gema');
  await page.waitForTimeout(3000);
  // A CERTA (a recusa põe tudo no começo)
  await puxa();
  ok(await ate(() => window.__c6seda().folhas === 'dado|livro n2|sala n4|n3 mesa|pedra n1|n1' && window.__c6seda().fogos === '10'), 's12: a recusa devolve as palavras e os fogos');
  await naMao();
  await page.waitForTimeout(3500);
  await troca('s1f', 's4e', 'o livro e a mesa');
  await troca('s1e', 's2f', 'a sala à frente da mesa');
  await troca('s2f', 's4f', 'o dado atrás do livro, e a pedra na folha que sobra');
  await troca('s3f', 's2e', 'o dois atrás');
  await troca('s3e', 's2e', 'do três');
  await troca('fogo_e', 'fogo_f', 'o fogo passa para o fundo');
  await corta('s2', 'a primeira que sobra');
  await recolhe(1);
  await corta('s5', 'a outra');
  { const s = await e(); ok(s.e === 'sala n5 livro' && s.f === 'dado n2 mesa' && s.aceita, `s12: de cá ${s.e}, de lá ${s.f}`); }
  await vai(1.4, -11, 1.4, 2.4, Z);
  await page.waitForTimeout(500);
  await foto('s12_certa_ca');
  await vai(1.4, -1.2, 1.4, 2.4, Z);
  await page.waitForTimeout(500);
  await foto('s12_certa_la');
  await puxa();
  ok(await ate(() => window.__c6seda().resolvida && window.__c6seda().porta >= 1), 's12: a porta abre');
  ok(await anda(-7, -6.5, -12, -6.5, 1.8), 's12: e passa-se');
  await page.close();
  const { page: p, cx, ate: q } = await salva('Papel de Seda', { room: i, x: -5, z: -9, solvedHere: true }, [...MARCOS, 'cidade6', 'vida6', 'visita6', 'boca6']);
  ok(await q(() => window.__c6seda().porta >= 1 && window.__c6seda().resolvida), 's12, salva já resolvida: a porta aberta');
  await cx.close();
}
// A SALA 13, «Nem Ninguém» (respiro): a porta fechada, a folha encostada nela, o caderno que abre sozinho, a porta que desce; o marco que esvazia a s8, também para quem passou direto por
// ela; a pé até à s14; e o jogo guardado com a folha no caderno: porta aberta
async function nemninguem() {
  const { page, i, ate, vai, foto, naMao } = await abre('cap6=1&ir=nemninguem', 'Nem Ninguém');
  const e = () => page.evaluate(() => window.__c6nem());
  const [p12, p14, p8] = await page.evaluate(() => ['Papel de Seda', 'Passo Curto', 'Lá no Fundo'].map((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n))));
  await foto('s13_entrada');
  ok(await ate(() => window.__mdd.flags().varal6fim === true, null, 60000), 's13: ao entrar, o marco que leva os dois da s8');
  ok((await e()).folha && (await e()).porta === 0, 's13: a porta fechada, e a folha encostada nela');
  await vai(-5, -6, -12, 1.6, -6);
  await page.keyboard.down('w');
  await page.waitForTimeout(2500);
  await page.keyboard.up('w');
  ok((await page.evaluate(() => window.__mdd.state().room)) === i, 's13: sem a folha, não se passa');
  await vai(-4.6, -6, -5.84, 0.13, -6);
  await foto('s13_folha');
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha', null, 15000), 's13: a folha oferece-se a quem chega');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6nem().fase === 'le' && document.querySelector('canvas') && window.__c6nem().tem, null, 20000), 's13: pega-se, e o caderno abre sozinho');
  await page.waitForTimeout(3500);
  await foto('s13_caderno');
  ok((await e()).fase === 'le' && (await e()).porta === 0, 's13: com o caderno aberto, a porta espera');
  await page.evaluate(() => window.__mdd.diary(false));
  ok(await ate(() => window.__c6nem().porta > 0.3 && window.__c6nem().porta < 0.9, null, 20000), 's13: fechado o caderno, a porta desce');
  await foto('s13_porta');
  ok(await ate(() => window.__c6nem().fase === 'aberta', null, 20000), 's13: e fica aberta');
  await page.waitForTimeout(800);
  // de vários pontos, com a porta aberta: lá adiante, ninguém (a conta exata: verify_c6_limiar.mjs)
  await vai(-4.2, -6.9, -10, 1.5, -5.2);
  await page.waitForTimeout(1500);
  await foto('s13_vao');
  // a s8, para quem não a viu: vazia
  await page.evaluate((i) => window.__mdd.goto(i), p8);
  ok(await ate(() => window.__c6fundo && !window.__c6fundo().presente, null, 30000), 's8: depois da s13, vazia');
  // o dado arremessado na folha de outra vez não interessa; a pé, da s13 à s12, e da s13 à s14
  await naMao();
  await vai(5.2, -3, 12, 1.6, -3);
  await page.keyboard.down('w');
  ok(await ate((p) => window.__mdd.state().room === p, p12, 30000), 's13: pela porta de entrada chega-se à s12');
  await page.keyboard.up('w');
  await vai(-4.4, -6, -12, 1.6, -6);
  ok((await e()).fase === 'aberta' && !(await e()).folha, 's13: na volta, vazia e aberta');
  await page.keyboard.down('w');
  ok(await ate((p) => window.__mdd.state().room === p, p14, 30000), 's13: e pela saída, à s14');
  await page.keyboard.up('w');
  await page.close();
  // guardado a meio, com a folha já no caderno
  const { page: p, cx, ate: a } = await salva('Nem Ninguém', { room: i, x: -4.6, z: -6 }, [...MARCOS, 'varal6fim'], 'cap6=1', ['p45', 'p46']);
  ok(await a(() => window.__c6nem().fase === 'aberta' && !window.__c6nem().folha, null, 20000), 's13: guardado com o caderno por fechar, volta-se à porta aberta');
  await cx.close();
}

// A SALA 14, «Passo Curto» (cena): quem chega a passo, a correr, com o dado longe, quem recua a meio, quem sai da sala, quem não para, quem fica no caminho dele, e quem fecha o jogo antes e depois
async function passocurto() {
  const fase = (page) => page.evaluate(() => window.__c6passo());
  const tem = (page, f) => page.evaluate((f) => window.__mdd.flags()[f] === true, f);
  // carrega em avançar até a frase acabar
  const le = async (page) => {
    for (let k = 0; k < 40 && (await fase(page)).f === 'fala'; k++) {
      await page.keyboard.press('e');
      await page.waitForTimeout(500);
    }
    return tem(page, 'limiar6');
  };
  const menor = (page) => page.evaluate(() => window.__min);
  // a menor distância entre os dois corpos, medida quadro a quadro
  const vigia = (page, i) => page.evaluate((i) => {
    const [a, b] = [window.__mdd.w(i, 0, 0, 0), window.__mdd.w(i, 1, 0, 0)];
    const [ux, uz] = [b[0] - a[0], b[2] - a[2]];
    window.__c6local = () => {
      const s = window.__mdd.state();
      const [dx, dz] = [s.x - a[0], s.z - a[2]];
      return [dx * ux + dz * uz, -dx * uz + dz * ux];
    };
    window.__min = 99;
    window.__fases = [];
    const s = () => {
      const q = window.__c6passo();
      const l = window.__c6local();
      if (q.f !== window.__fases.at(-1)) window.__fases.push(q.f);
      if (q.f !== 'fim') window.__min = Math.min(window.__min, Math.hypot(l[0] - q.x, l[1] - q.z));
      requestAnimationFrame(s);
    };
    requestAnimationFrame(s);
  }, i);
  const { page, i, ate, vai, foto, naMao, face } = await abre('cap6=1&ir=passocurto&tema14=1', 'Passo Curto');
  const p13 = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Nem Ninguém')));
  await vigia(page, i);
  const S = (await fase(page)).SALA;
  const [ex, ez] = S.ele.espera;
  const teclas = async (de, para, ks, cond, arg, ms) => {
    await vai(de[0], de[1], para[0], 1.6, para[1]);
    for (const t of ks) await page.keyboard.down(t);
    const r = await ate(cond, arg, ms);
    for (const t of ks) await page.keyboard.up(t);
    return r;
  };
  await foto('s14_entrada');
  await page.waitForTimeout(1200);
  ok((await fase(page)).f === 'espera' && !(await fase(page)).tema, 's14: da entrada, ele espera de pé, no caminho, em silêncio');
  await vai(6.4, -9.5, 5.4, 1.6, -9.5);
  await page.waitForTimeout(400);
  const eu = await page.evaluate(() => window.__c6local());
  ok(Math.hypot(eu[0] - 6.4, eu[1] + 9.5) < 0.3, 's14: (a régua da distância está certa)');
  // O DADO quica nele; e fica LONGE da mão, com a cena a seguir na mesma
  await naMao();
  await face(6);
  await vai(5.2, -10.6, ex, 1.2, ez);
  await page.evaluate(() => window.__mdd.act());
  await page.waitForTimeout(1500);
  ok(await ate(() => window.__mdd.quiz().why.dieState === 'rest' && !window.__mdd.nao().dado, null, 30000), 's14: o dado quica nele, e não se crava');
  await page.evaluate(() => window.__mdd.act());
  await naMao();
  await vai(4, -4, 6.6, 0.4, -1);
  await page.evaluate(() => window.__mdd.act());
  await ate(() => window.__mdd.quiz().why.dieState === 'rest', null, 30000);
  ok(await teclas([6.2, -9.6], [ex, ez], ['w'], () => window.__c6passo().f !== 'espera', null, 30000), 's14: chega-se a passo, e a cena começa');
  ok(await ate(() => window.__mdd.flags().limiar6viu === true, null, 20000), 's14: o pensamento');
  await foto('s14_pensa');
  // RECUAR A MEIO
  await vai(-5, -4, -5, 1.6, 0);
  await page.waitForTimeout(12000);
  ok(!(await tem(page, 'limiar6')) && (await fase(page)).f !== 'fala', 's14: quem recua a meio não perde nada: ele espera');
  await page.evaluate((p) => window.__mdd.goto(p), p13);
  await page.waitForTimeout(1500);
  ok((await fase(page)).f === 'espera', 's14: quem sai da sala antes da frase encontra tudo à espera');
  // A CORRER, contra ele: a cena apanha-o, e ele não se atravessa
  ok(await teclas([6.2, -10.2], [ex, ez], ['Shift', 'w'], () => window.__c6passo().f === 'fala', null, 40000), 's14: a correr contra ele, com o dado longe: escreve');
  await foto('s14_frase');
  ok((await menor(page)) > 0.45, `s14: ninguém o atravessa (o mais perto: ${(await menor(page)).toFixed(2)} m)`);
  ok(!(await fase(page)).tema, 's14: até aqui, nenhuma música');
  ok(await le(page), 's14: a frase, lida, fica marcada');
  ok(await ate(() => window.__c6passo().tema, null, 8000), 's14: o tema (ligado) entra quando a mão desce');
  // NO CAMINHO DELE: ele para, e vai para a outra parede
  await vai(3.2, -14.4, ex, 1.6, ez);
  ok(await ate(() => window.__c6passo().f === 'lado', null, 90000), 's14: com o jogador no lugar dele, sai do caminho na mesma');
  const f1 = await fase(page);
  ok(f1.alvo === 1 && Math.hypot(f1.x - S.ele.lados[1][0], f1.z - S.ele.lados[1][1]) < 0.06, 's14: até à outra parede');
  ok((await menor(page)) > 0.45, `s14: sem tocar em ninguém (${(await menor(page)).toFixed(2)} m)`);
  await vai(0.3, -11.6, f1.x, 1.5, f1.z);
  await page.waitForTimeout(800);
  await foto('s14_lado');
  ok(await teclas([0.3, -11.6], [0.3, -15.5], ['w'], () => window.__c6local()[1] < -14.7, null, 15000), 's14: o caminho até à saída está livre');
  await teclas([f1.x, -12.6], [f1.x, f1.z], ['Shift', 'w'], () => false, null, 2500);
  ok((await menor(page)) > 0.45, `s14: encostado, também não se atravessa (${(await menor(page)).toFixed(2)} m)`);
  await page.evaluate((p) => window.__mdd.goto(p), p13);
  ok(await ate(() => window.__mdd.flags().limiar6foi === true && window.__c6passo().f === 'fim', null, 15000), 's14: sai-se da sala, e ele já não está');
  await vai(6.2, -9.6, ex, 0.2, ez);
  await page.waitForTimeout(2500);
  ok((await fase(page)).f === 'fim' && !(await fase(page)).tema, 's14: de volta, vazia: nem ele, nem a frase, nem o tema');
  await foto('s14_vazia');
  await page.close();
  // QUEM NÃO PARA: em corrida, por fora, até à soleira. E FECHAR O JOGO: antes da frase (o jogo guarda a sala como «resolvida»), depois dela, e depois de ele ir
  for (const [marcos, meta, quer, diz] of [
    [[], { x: -3.4, z: -10 }, 'soleira', ''],
    [['limiar6viu'], { x: 4.6, z: -10.4 }, 'fala', 'fechado antes da frase, ao voltar ele ainda a escreve'],
    [['limiar6viu', 'limiar6'], { x: 3.1, z: -14.0 }, 'lado', 'fechado depois da frase, ele já está à parede'],
    [['limiar6viu', 'limiar6', 'limiar6foi'], { x: 4.6, z: -10.4 }, 'fim', 'fechado depois de ele ir, não volta'],
  ]) {
    const { page: p, cx, ate: a } = await salva('Passo Curto', { room: i, solvedHere: true, ...meta }, [...MARCOS, 'varal6fim', ...marcos]);
    if (quer === 'soleira') {
      await vigia(p, i);
      await p.evaluate(([i]) => window.__mdd.placeIn(i, -2.6, -11, Math.atan2(-2.9, 4.5), 0, 0), [i]);
      await p.keyboard.down('Shift');
      await p.keyboard.down('w');
      ok(await a(() => window.__c6passo().atalho, null, 300000), 's14: quem corre por fora até à saída encontra a pergunta na soleira');
      ok(await a(() => window.__fases.includes('fala'), null, 300000), `s14: e ele escreve (${await p.evaluate(() => window.__fases.join(' '))})`);
      await p.keyboard.up('w');
      await p.keyboard.up('Shift');
      ok((await le(p)) && !(await tem(p, 'limiar6viu')) && !(await fase(p)).preso, 's14: lida, o jogador está solto; e o pensamento, nesse caso, não vem');
      ok(await p.evaluate(() => Object.keys(localStorage).some((k) => localStorage[k].includes('limiar-a'))), 's14: a fala fica nas Conversas');
      // OS DOIS LADOS TAPADOS: o eco do dado no lugar dele na parede, o jogador no outro caminho (o dado parado volta sozinho para a mão; o eco fica)
      await p.evaluate((i) => {
        window.__mdd.placeIn(i, 0.6, -13.9, Math.PI / 2, 0, 0);
        window.__semVolta = true;
        window.__mdd.drop(3.1, 0.3, -14.3);
      }, i);
      await a(() => window.__mdd.state().dieState === 'rest', null, 30000);
      await p.evaluate(() => { window.__mdd.face(1); window.__mdd.act(); });
      ok(await a(() => window.__mdd.state().dieState === 'hand' && window.__c6passo().eco, null, 30000), 's14: (o eco fica no lugar dele)');
      ok(await a(() => window.__c6passo().barrado > 4, null, 120000), 's14: com o eco num lado e o jogador no outro, ele espera');
      const x0 = await fase(p);
      await a(() => window.__c6passo().barrado > 8, null, 120000);
      const x1 = await fase(p);
      ok(Math.hypot(x1.x - x0.x, x1.z - x0.z) < 0.02 && (await menor(p)) > 0.45, 's14: parado, sem andar de um lado para o outro nem tocar em ninguém');
      await p.evaluate((i) => window.__mdd.placeIn(i, 0.3, -11, 0, 0, 0), i);
      ok(await a(() => window.__c6passo().f === 'lado', null, 120000) && (await fase(p)).alvo === 1, 's14: o jogador afasta-se, e ele segue para a parede livre');
    } else {
      ok(await a((q) => window.__c6passo().f === q, quer, 300000), `s14: ${diz}`); // (num computador cheio, os primeiros 6 s de jogo já levaram 112 s de relógio)
      if (quer === 'lado') ok((await fase(p)).alvo === 1, 's14: (à outra parede: o jogador estava no lugar dele)');
    }
    await cx.close();
  }
}

// s15, «Vinte Passos»: subir e descer sem nada (a laje cede, e mais nada); uma recusa; o Peso arremessado, que cai; a solução inteira, a andar; o altar que não dá nada, os vinte
// lances, o cartão, a s1 pela fresta larga, a tela do fim; e o jogo guardado
async function vintepassos(soFim) {
  const { page, i, ate, vai, naMao, foto, face, recolhe, pronta } = await abre('cap7=0&ir=vintepassos', 'Vinte Passos');
  const S = JSON.parse(readFileSync(new URL('../src/scene/rooms/c6vintepassos.ts', import.meta.url), 'utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
  const v = () => page.evaluate(() => { const { SALA, ...o } = window.__c6vinte(); return { ...o, pes: window.__mdd.feet() }; });
  const [COMECO, CERTA] = ['escuro ir fogo vir sino dizer tempo', 'fogo ir escuro vir sino dizer tempo'];
  // a pé, com a tecla W: a cada quadro vira-se para o ponto seguinte
  const segue = async (rota, ms = 120000, onde = i) => {
    await page.evaluate(([rota, i]) => {
      const m = window.__mdd;
      const sala = m.rooms()[i];
      let k = 0;
      window.__segue = { k: 0, fim: false };
      window.__parar = () => (k = 1e9);
      const f = () => {
        if (k >= rota.length) return void (window.__segue.fim = true);
        const [x, z] = window.__local(i);
        const [a, c] = rota[k];
        if (Math.hypot(a - x, c - z) < 0.22) window.__segue.k = ++k;
        else window.__vira(i, x, z, a, c);
        requestAnimationFrame(f);
      };
      f();
    }, [rota, onde]);
    await page.keyboard.down('w');
    const foi = await ate(() => window.__segue.fim, null, ms);
    await page.keyboard.up('w');
    if (!foi) console.log('   parou em', await page.evaluate((i) => [window.__segue.k, ...window.__local(i), window.__mdd.feet()], onde));
    await page.evaluate(() => window.__parar());
    return foi;
  };
  const LIB = () => {
    window.__local = (i) => { const s = window.__mdd.state(), r = window.__mdd.rooms()[i]; return [s.x - r.x, s.z - r.z]; };
    window.__vira = (i, x, z, a, c) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), -0.12, window.__mdd.feet());
  };
  await page.evaluate(LIB);
  if (FOTOS) await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
  const quieta = () => ate(() => window.__c6vinte().fila === 0, null, 30000);
  const SOBE1 = [[0.9, -0.95], [2.35, -0.95]];
  const SOBE2 = [[5.0, -0.95], [6.4, -0.95], [6.4, -2.9]];
  const DESCE2 = [[6.4, -0.95]];
  const DESCE1 = [[5.0, -0.95], [2.4, -0.95], [0.9, -0.95]];
  const fim = () => depoisDaPorta({ page, i, ate, vai, foto, naMao, segue, v, S, LIB, pronta });
  if (soFim === true) {
    await page.evaluate(() => window.__mdd.three().rooms[window.__mdd.state().room].skip());
    return fim();
  }
  await foto('s15_entrada');
  let e = await v();
  ok(e.porta === COMECO && !e.resolvida, `s15: ao chegar, a porta diz «${e.porta}»`);
  // A EXPERIÊNCIA DE GRAÇA
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await segue([...SOBE1, ...SOBE2]) && (await quieta()), 's15: sobe-se a pé, da laje ao segundo lance');
  e = await v();
  ok(e.porta === 'escuro ir fogo vir tempo dizer sino' && e.p === 2, `s15: o 2º arco trocou duas pedras (${e.porta})`);
  await vai(6.35, -2.9, 0.3, 1.5, -8.8, (await v()).pes);
  await page.waitForTimeout(600);
  await foto('s15_da_escada');
  ok(await segue([...DESCE2, ...DESCE1]) && (await quieta()), 's15: e desce-se');
  await page.waitForTimeout(700);
  e = await v();
  ok(e.porta === COMECO && !e.resolvida && e.laje > 0.5 && (await page.evaluate(() => window.__mdd.recusas().n)) === n, 's15: a porta voltou ao começo; a laje cede, e mais nada');
  // O PESO ARREMESSADO
  await naMao();
  await face(2);
  await vai(-0.42, -5.2, -0.42, S.pedras.y[0], -8.4);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__mdd.act());
  await page.waitForTimeout(1500);
  ok((await v()).presas.length === 0, 's15: o Peso arremessado à porta bate nela e cai');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 20000);
  // A SOLUÇÃO, DUAS VEZES: a primeira sem o Peso (a recusa), a segunda inteira
  const mira = async (x, z, a, b, c, pes) => {
    await vai(x, z, a, b, c, pes);
    await page.waitForTimeout(400);
  };
  const lanca = () => page.evaluate(() => window.__mdd.act());
  const empurra = async (de) => {
    await naMao();
    await face(5);
    await mira(...de, S.paradas.a1[0], 1, S.paradas.a1[1], 1);
    await page.keyboard.press('g');
    if (!(await ate(() => window.__mdd.entao().dado?.ids.join() === 'a1', null, 15000))) return false;
    await mira(...de, S.paradas.lon[0], 1, S.paradas.lon[1], 1);
    await ate(() => window.__mdd.entao().mira === 'lon', null, 8000);
    await lanca(); // (o empurrão de verdade: olhar para onde ele vai, e agir)
    return ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'a1 lon', null, 15000);
  };
  const acende = async () => {
    await naMao();
    await face(3);
    await mira(0.6, -1.0, S.lamparina[0], 1.75, S.lamparina[1], 1);
    await lanca();
    const foi = await ate(() => window.__c6vinte().lamparina, null, 20000);
    await naMao();
    return foi;
  };
  ok(await acende(), 's15: o Fogo acende a lamparina');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  await vai(0.3, -1.6, 0.9, 1.6, -1, 1);
  ok(await segue(SOBE1) && (await quieta()), 's15: passa-se o 1º arco aceso');
  ok((await v()).porta === 'escuro ir fogo vir sino tempo dizer', `s15: ele troca DIZER e TEMPO (${(await v()).porta})`);
  await page.evaluate(() => window.__mdd.placeIn(window.__mdd.state().room, 2.4, -0.95, 0, 0, 1));
  // (riscar a lamparina para a descida se calar é com o NÃO; aqui, por um rastro, a porta desce errada)
  ok(await empurra([2.45, -0.95]), 's15: do outro lado do arco, o ENTÃO põe-se e empurra-se através dele');
  ok(await segue([[0.9, -0.95]]), 's15: e desce-se');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 30000), 's15: a porta diz outra coisa: a Casa recusa');
  ok(await ate((c) => { const q = window.__c6vinte(); return q.porta === c && !q.lamparina; }, COMECO, 20000), 's15: e tudo volta ao começo');
  await naMao();
  await page.waitForTimeout(3500);
  // 1. o Peso em DIZER, e o eco no lugar dele
  const t0 = Date.now();
  await face(2);
  await mira(0.3, -6.6, 0.3, 1.2, -8.4, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Tocar a porta', null, 15000), 's15: de frente para a porta, a ação é tocar nela');
  await page.keyboard.press('e');
  await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 20000);
  await page.waitForTimeout(500);
  await foto('s15_lousa');
  const [cx, cy] = await page.evaluate(() => window.__mdd.painel().tela(5));
  await page.mouse.click(cx, cy);
  ok(await ate(() => window.__c6vinte().presas.join() === 'dizer', null, 15000), 's15: 1. um clique na pedra, e o Peso pousa em DIZER');
  ok(await ate(() => window.__mdd.painel().k === 0, null, 15000), 's15: a lousa fecha-se sozinha');
  await page.waitForTimeout(2500);
  ok((await v()).presas.join() === 'dizer', 's15: e lá fica (não volta sozinho)');
  await recolhe(1);
  ok(await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__c6vinte().presas.join() === 'dizer', null, 15000), 's15: recolhido com o DE NOVO, o eco fica a pesar');
  // 2. a Troca na estela
  await face(4);
  await mira(S.estela.x, -6, S.estela.x, S.estela.nivel, S.estela.z, 0);
  await foto('s15_estela');
  const palavra = async (id, x, z, a, b, c, pes) => { await mira(x, z, a, b, c, pes); await lanca(); return id; };
  await palavra('est_1', S.estela.x + 0.1, -6, S.estela.x + 0.1, S.estela.nivel, S.estela.z, 0);
  ok(await ate(() => window.__mdd.troca().marca?.casa === 'est_1', null, 20000), 's15: 2. a Troca marca FOGO na estela');
  await naMao();
  // 3. o Fogo; 4. o ENTÃO; 5. o 1º arco
  ok(await acende(), 's15: 3. o Fogo na lamparina');
  ok(await empurra([0.5, -1.3]), 's15: 4. o ENTÃO, do 1º arco ao entaipado');
  await vai(0.3, -1.6, 0.9, 1.6, -1, 1);
  ok(await segue(SOBE1) && (await quieta()), 's15: 5. passa-se o 1º arco');
  ok((await v()).porta === 'tempo ir fogo vir sino dizer escuro', `s15: DIZER fica, e o arco de longe fala: ${(await v()).porta}`);
  await recolhe(5);
  // 6. a Troca no 2º arco
  await face(4);
  await palavra('d2_2', 6.6, -0.6, 6.95, 5.45, -1.8, 2.75);
  ok(await ate(() => window.__c6vinte().d2 === 'trocar tempo fogo', null, 20000), `s15: 6. o 2º arco diz agora «${(await v()).d2}»`);
  await naMao();
  await page.waitForTimeout(700);
  await mira(6.2, -0.4, 6.2, 5.3, -1.9, 2.75);
  await foto('s15_d2');
  // 7. o 2º arco
  ok(await segue([[6.4, -0.95], [6.4, -2.9]]) && (await quieta()), 's15: 7. passa-se por baixo dele');
  ok((await v()).porta === 'fogo ir tempo vir sino dizer escuro', `s15: ${(await v()).porta}`);
  // 8. o NÃO
  await face(6);
  await mira(6.3, -3.6, 6.2, 5.45, -1.95, (await v()).pes);
  await lanca();
  ok(await ate(() => window.__mdd.nao().dado?.id === 'd2', null, 20000), 's15: 8. o NÃO no 2º arco, de quem desce');
  ok(await segue([[6.4, -2.6], [6.4, -0.95], [5, -0.95], [2.45, -0.95]]) && (await quieta()), 's15: desce-se por baixo dele');
  ok((await v()).porta === 'fogo ir tempo vir sino dizer escuro', 's15: calado, não troca nada');
  await recolhe(6);
  // 9. o ENTÃO outra vez, através do 1º arco
  ok(await empurra([2.45, -0.95]), 's15: 9. o ENTÃO outra vez, sem passar o arco');
  await mira(2.45, -0.95, -0.75, 1, -0.95, 1);
  await foto('s15_passo9');
  // 10
  ok(await segue([[0.9, -0.95]]), 's15: 10. passa-se o 1º arco');
  ok(await ate((c) => window.__c6vinte().resolvida && window.__c6vinte().porta === c, CERTA, 30000), `s15: a porta diz «${CERTA}», e abre (${Math.round((Date.now() - t0) / 1000)} s de relógio neste computador)`);
  ok(await ate(() => window.__c6vinte().desce >= 1, null, 30000), 's15: a folha desce');
  await recolhe(5); // (o ENTÃO ficou no arco de longe)
  await fim();
}
// só o fim, com a porta já aberta (mais curto)
const vintefim = () => vintepassos(true);
// do altar à s1, e a tela
async function depoisDaPorta({ page, i, ate, vai, foto, naMao, segue, v, S, LIB, pronta }) {
  await vai(0.3, -7, 0.3, 1.6, -12, 0);
  ok(await segue([[0.3, -11], [-0.9, -12.9]]), 's15: passa-se a porta, até ao altar');
  await naMao();
  await page.evaluate(() => window.__mdd.face(5));
  await vai(-1.7, S.altar.z, S.altar.x0 + 0.4, S.altar.h, S.altar.z, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Empurrar a pedra', null, 40000), 's15: o altar racha só agora, e a pedra empurra-se');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c6vinte().altar.lida, null, 60000), 's15: a frase a giz, lida');
  await foto('s15_altar');
  ok(await ate(() => /dado/i.test(window.__mdd.inv().prompt ?? ''), null, 20000), `s15: o altar pede o dado (${await page.evaluate(() => window.__mdd.inv().prompt)})`);
  const f0 = await page.evaluate(() => window.__mdd.state().face);
  await page.keyboard.press('e');
  ok(await ate(() => window.__mdd.flags().cap6 === true, null, 90000), 's15: o dado entra e sai: o marco');
  ok((await page.evaluate(() => window.__mdd.state().face)) === f0, `s15: volta com a mesma face (${f0})`);
  ok(await ate(() => window.__c6vinte().fora > 0, null, 60000), 's15: a primeira fileira sai');
  await page.waitForTimeout(1200);
  await foto('s15_fileiras');
  ok(await ate(() => window.__c6vinte().fora >= 20 && window.__c6vinte().abre >= 1, null, 120000), 's15: as vinte, a fresta larga e a porta da luz');
  ok((await v()).cartaoT < 0, 's15: o cartão ainda não');
  await vai(-3, -11, -3, 2, -10, 0);
  await foto('s15_lances');
  ok(await segue([[-1.6, -9.95], [-3, -9.95], [-6.4, -9.95], [-6.5, -12], [-6.5, -15.2]]), 's15: sobem-se os lances do oeste');
  ok((await v()).cartaoT >= 0, 's15: e, ao andar, vem o cartão');
  const seis = (await v()).pes;
  ok(Math.abs(seis - 6) < 0.35, `s15: no canto, a ${seis.toFixed(2)} m`);
  ok(await segue([[-5, -15.25], [6.4, -15.25], [6.5, -13.5]], 180000), 's15: e os do norte, por cima da porta da luz');
  ok(Math.abs((await v()).pes - 15) < 0.1, `s15: até à fresta, a ${(await v()).pes} m`);
  await vai(6.2, -13.5, 12, 16.4, -13.5, 15);
  await page.waitForTimeout(500);
  await foto('s15_fresta');
  const s1 = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Papel em Pé')));
  await page.keyboard.down('w');
  await page.evaluate(() => { const m = window.__mdd; window.__fim = 0; const r = m.rooms()[m.state().room]; void r; });
  ok(await ate((k) => window.__mdd.state().room === k, s1, 60000), 's15: pela fresta chega-se à s1');
  await page.waitForTimeout(1500);
  await page.keyboard.up('w');
  const la = await page.evaluate((k) => [...window.__local(k), window.__mdd.feet()], s1);
  ok(la[0] > -7 && Math.abs(la[2]) < 0.05, `s1: de pé no chão dela (${la.map((q) => q.toFixed(2)).join(', ')})`);
  await vai.call(null, 0, 0, 0, 0, 0).catch(() => 0);
  await page.evaluate((k) => window.__mdd.placeIn(k, -1.5, -4, Math.atan2(5.5, -1.5), 0, 0), s1);
  await page.waitForTimeout(600);
  await foto('s1_larga');
  // a porta da luz
  await vai(3.8, -13.6, 3.8, 1.6, -17, 0);
  await foto('s15_luz');
  await ate(() => window.__c6vinte().cartaoT > 11.7, null, 60000);
  ok(!(await page.evaluate(() => !!window.__mdd.flags().fim6)), 's15: a tela do fim ainda não');
  await page.keyboard.down('w');
  ok(await ate(() => window.__mdd.flags().fim6 === true, null, 60000), 's15: atrás da porta da luz, a tela «continua»');
  await page.keyboard.up('w');
  await page.waitForTimeout(1500);
  await foto('s15_continua');
  ok(/cap[ií]tulo sete/i.test(await page.evaluate(() => document.body.innerText)), 's15: «Continua no capítulo sete»');
  // guardado e carregado
  await page.close();
  await passossalvo(i);
}
// a s15 guardada: na escada, por resolver (a descida desfaz a subida); com a porta aberta, antes do altar; e depois dele
async function passossalvo(room) {
  if (room === undefined) {
    const { page, i } = await abre('cap7=0&ir=vintepassos', 'Vinte Passos');
    room = i;
    await page.close();
  }
  const M6 = [...MARCOS, 'boca6', 'vida6', 'cidade6', 'visita6', 'varal6fim', 'limiar6viu', 'limiar6', 'limiar6foi'];
  const v = (p) => p.evaluate(() => { const { SALA, ...o } = window.__c6vinte(); return { ...o, pes: window.__mdd.feet(), s1: window.__mdd.flags().cap6 === true }; });
  {
    const { page, cx, ate } = await salva('Vinte Passos', { room, x: 6.4, z: -3, feet: 3.45 }, M6);
    const e = await v(page);
    ok(!e.resolvida && e.pes > 2.7 && e.p === 2 && e.porta === 'escuro ir fogo vir tempo dizer sino', `s15, guardada no meio da escada: a porta está como a subida a deixa (${e.porta})`);
    await page.evaluate(() => { window.__q = window.__mdd.recusas().n; });
    const i = await page.evaluate(() => window.__mdd.state().room);
    for (const [x, z] of [[6.4, -2.3], [6.4, -1.5], [5.6, -0.95], [4.6, -0.95], [3.6, -0.95], [2.6, -0.95], [1.5, -0.95], [0.9, -0.95]]) {
      await page.evaluate(([i, x, z]) => window.__mdd.placeIn(i, x, z, 0, 0), [i, x, z]);
      await page.waitForTimeout(700);
    }
    ok(await ate(() => window.__c6vinte().p === 0 && window.__c6vinte().fila === 0 && window.__c6vinte().porta === 'escuro ir fogo vir sino dizer tempo', null, 30000), 's15: e a descida põe-na no começo');
    await page.waitForTimeout(1200);
    ok(await page.evaluate(() => window.__mdd.recusas().n === window.__q), 's15: sem recusa');
    await cx.close();
  }
  for (const [marcos, diz] of [[M6, 'antes do altar'], [[...M6, 'cap6', 'fim6'], 'depois do altar']]) {
    const { page, cx, ate } = await salva('Vinte Passos', { room, x: 0.3, z: -6, solvedHere: true, done: ['Papel em Pé', 'Vinte Passos'] }, marcos);
    await ate(() => window.__c6vinte().desce >= 1, null, 20000);
    await page.waitForTimeout(1500);
    const e = await v(page);
    const [fora, abre] = marcos.includes('cap6') ? [20, 1] : [0, 0];
    ok(e.resolvida && e.desce >= 1 && e.fora === fora && e.abre === abre && e.cartaoT < 0, `s15, guardada ${diz}: a porta no chão, ${fora} lances, a fresta ${abre ? 'larga' : 'estreita'}, sem cartão`);
    await cx.close();
  }
  // e guardada na s1, depois do altar: a fresta larga, e a pé para a s15
  {
    const { page, cx, ate } = await salva('Papel em Pé', { room: room - 14, x: -4.5, z: -2.5, solvedHere: true, done: ['Papel em Pé', 'Vinte Passos'] }, [...M6, 'cap6', 'fim6']);
    await page.waitForTimeout(2500);
    if (FOTOS) await page.setViewportSize({ width: 640, height: 360 });
    await page.evaluate((i) => window.__mdd.placeIn(i, -3.6, -2.5, Math.PI / 2, 0.25, 0), room - 14);
    await page.waitForTimeout(1500);
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/c6_s1_volta.png`, timeout: 120000 });
    await page.evaluate((i) => window.__mdd.placeIn(i, -4.5, -2.5, Math.PI / 2, 0, 0), room - 14);
    await page.keyboard.down('w');
    // (o prazo conta o que ele ANDA, não o relógio: num computador cheio, um minuto não dava para os 30 m; parado 20 s é que é preso)
    const anda1 = async () => {
      const t0 = Date.now();
      for (let ant = [1e9, 1e9], parado = Date.now(); ; ) {
        if (await ate((k) => window.__mdd.state().room === k, room, 3000)) return true;
        const q = await page.evaluate(() => { const o = window.__mdd.state(); return [o.x, o.z, o.room, window.__mdd.feet()]; });
        if (Math.hypot(q[0] - ant[0], q[1] - ant[1]) > 0.1) [ant, parado] = [q, Date.now()];
        else if (Date.now() - parado > 20000) return console.log(`  (preso em ${q.map((x) => x.toFixed(2)).join(' ')} ao fim de ${Math.round((Date.now() - t0) / 1000)} s)`), false;
      }
    };
    ok(await anda1(), 's1, guardada depois do altar: pela fresta larga volta-se à s15');
    await page.waitForTimeout(1200);
    await page.keyboard.up('w');
    ok(Math.abs((await v(page)).pes - 15) < 0.1, 's15: de pé no último patamar');
    await cx.close();
  }
}

const TODAS = { portao, papelempe, porumtriz, bocafechada, amaisnova, retrato, corrente, letramiuda, fundo, vistacansada, malcontado, pescoco, papeldeseda, nemninguem, passocurto, vintepassos, conto4, conto5, altar, salvo };
if (SO) await { ...TODAS, vintefim, passossalvo }[SO]();
else
  for (const f of Object.values(TODAS)) {
    await f(); // (uma por vez: cada página monta a metade inteira do mundo)
    for (const cx of browser.contexts()) for (const p of cx.pages()) await p.close(); // (e fecha-se no fim: com todas abertas, a memória da máquina acabava)
  }
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
