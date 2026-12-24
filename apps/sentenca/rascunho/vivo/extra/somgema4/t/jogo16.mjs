// AS SALAS DO CAPÍTULO 5 NO JOGO (?cap5=1): a solução de cada uma posta com o motor de verdade (engine/entao.ts) e a porta que abre; um erro que a
// Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c5_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>] [--sala pedramolhada|escorregao|frionospes|ferrugem|aguaparada|bocaseca|comlicenca|bemencerado|quemvemla|parapeito|abismo|cinzafria|quasesemsom|cincolinhas]. A prova de solução única é dos tools/verify_c5_<sala>.mjs.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
import { comeca, troca, LUGARES } from '/home/user/dungeon-depths/apps/sentenca/src/scene/espelhoRegra.js';
import { desenharAnel } from '/home/user/dungeon-depths/apps/sentenca/src/scene/nofundoConta.js';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
const SO = opt('--sala');
const NOME = { pedramolhada: 'Pedra Molhada', escorregao: 'Escorregão', frionospes: 'Frio nos Pés', ferrugem: 'Ferrugem', aguaparada: 'Água Parada', bocaseca: 'Boca Seca', comlicenca: 'Com Licença', bemencerado: 'Bem Encerado', quemvemla: 'Quem Vem Lá', parapeito: 'Parapeito', cinzafria: 'Cinza Fria', quasesemsom: 'Quase Sem Som', cincolinhas: 'Cinco Linhas' };
let chromium;
try {
  ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const erros = []; const PAGS = [];
async function abre(ir, semPerguntas) {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message)); PAGS.push(page);
  await page.addInitScript(() => { window.__cont = []; let n0 = 0; const t0 = performance.now(); setInterval(() => { const a = window.__mdd?.audio?.(); if (!a) return; let f = ''; try { const e = window.__c5cinco?.(); f = window.__mdd.state().room + ':' + (e && e.cabine > 0 && e.cabine < 24 ? 'sobe' : '') + (window.__c5abismo?.indo() ? 'desce' : '') + (window.__c5abismo?.cena().f ?? '') + ' ' + (e?.fase ?? ''); } catch {} const nv = a.logN === n0 ? [] : a.log.slice(-Math.min(a.log.length, a.logN - n0)); n0 = a.logN; const T = Math.round((performance.now() - t0) / 100) / 10; for (const k of nv) window.__cont.push([T, f, String(k.name ?? k.n ?? k)]); for (const l of ['trilho', 'orbe', 'elev', 'polida', 'corpo', 'rego', 'ar', 'assento', 'calha', 'queda', 'sopro']) if (a.amb.c4?.[l] > 0.01) window.__cont.push([T, f, 'laco:' + l, a.amb.c4[l]]); if (a.amb.fire > 0.02) window.__cont.push([T, f, 'laco:fogo', a.amb.fire]); }, 60); });
  // (as perguntas do dado já respondidas: numa sala parada, a do corredor de trás abre no meio do teste e segura as teclas)
  if (semPerguntas)
    await page.addInitScript(() => {
      const g = Storage.prototype.getItem;
      const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
      Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); };
    });
  await page.goto(`${URL0}?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
  // (sem placa de vídeo, a sala leva até 20 s montando os materiais: só começa com a imagem firme, senão os prazos abaixo estouram sozinhos)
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
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), NOME[ir]);
  const ate = (f, arg, ms = 40000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c, feet) =>
    page.evaluate(
      ([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - (feet ?? 0), Math.hypot(a - x, c - z)), feet),
      [i, x, z, a, b, c, feet],
    );
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/${ir}_${n}.png` });
  // põe o dado na primeira parada e o empurra pelas outras, uma por uma
  const rastro = async (ids, P, de) => {
    const [x, z] = P(ids[0]);
    await vai(de[0], de[1], x, 0, z);
    await page.waitForTimeout(400);
    await page.keyboard.press('5');
    await page.keyboard.press('g');
    if (!(await ate((id) => window.__mdd.entao().dado?.ids.join() === id, ids[0]))) return false;
    for (let k = 1; k < ids.length; k++) {
      await page.evaluate((id) => window.__mdd.entaoEmpurra(id), ids[k]);
      if (!(await ate((s) => window.__mdd.entao().dado?.ids.join(' ') === s, ids.slice(0, k + 1).join(' ')))) return false;
    }
    return true;
  };
  return { page, i, ate, vai, foto, rastro };
}

async function s1() {
  const { page, ate, vai, foto, rastro } = await abre('pedramolhada');
  const S = await page.evaluate(() => window.__c5molhada().SALA);
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  await foto('entrada');
  await vai(-1, -12.5, 0, 0.3, -5);
  await page.waitForTimeout(700);
  await foto('grade');
  // o erro: a rota curta, pelo braseiro que já arde
  ok(await rastro(['L', 'N', 'B3', 'X', 'm3', 'B5', 'm1', 'B1'], P, [-1, -12.4]), 's1: o rastro da rota curta fica posto');
  await page.evaluate(() => window.__c5molhada().puxa());
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__mdd.entaoAconteceu?.('L'));
  await ate(() => window.__c5molhada().historia.includes('B3'));
  const T = await page.evaluate(() => window.__mdd.entao().T);
  await ate((t) => window.__mdd.entao().T > t + 9, T);
  ok((await page.evaluate(() => window.__c5molhada().historia.join())) === 'B3', 's1: a luz morre no braseiro que já arde');
  await vai(-5.65, -10.2, -5.65, 1.2, -9);
  await page.waitForTimeout(400);
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5molhada().puxada === false && window.__c5molhada().historia.length === 0), 's1: a Casa recusa e tudo volta ao começo');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await page.waitForTimeout(2500);
  // a certa
  ok(await rastro(S.solucao[0], P, [-1, -12.4]), 's1: o rastro da solução');
  await foto('rastro');
  await vai(-2.85, -12.2, -2.85, 0.8, -11);
  await page.waitForTimeout(400);
  ok(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca'), 's1: perto da alavanca, a ação é puxar (e não recolher o dado)');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5molhada().puxada), 's1: E puxa');
  await vai(-1, -12.5, 0, 0.3, -5);
  await ate(() => window.__c5molhada().historia.length >= 2);
  await foto('luz');
  ok(await ate(() => window.__c5molhada().historia.join() === 'B3,B5,B1'), 's1: a luz acende TRÊS, CINCO, UM');
  await vai(-5.65, -10.2, -5.65, 1.2, -9);
  await page.waitForTimeout(400);
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5molhada().resolvida && window.__c5molhada().porta >= 1), 's1: o portão sobe');
  await foto('aberto');
}
async function s2() {
  const { page, ate, vai, foto, rastro } = await abre('escorregao');
  const S = await page.evaluate(() => window.__c5escorregao().SALA);
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  const [lx, lz] = S.alavanca;
  const de = [lx + 1.2, lz + 0.9];
  await foto('entrada');
  await vai(3, -9, -3, 0.5, -9);
  await page.waitForTimeout(700);
  await foto('oeste');
  await vai(-3, -9, 5, 0.5, -14);
  await page.waitForTimeout(700);
  await foto('leste');
  ok(await rastro(S.solucao[0], P, de), 's2: o rastro do braço do norte');
  await page.waitForTimeout(300);
  await page.keyboard.press('1');
  await vai(de[0], de[1], de[0], 1.6, de[1] + 5);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  ok(await ate((s) => window.__mdd.entao().eco?.ids.join(' ') === s, S.solucao[0].join(' ')), 's2: o eco segura o rastro do norte');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  ok(await rastro(S.solucao[1], P, de), 's2: o rastro do braço do sul, com o dado');
  await vai(lx, lz + 1.2, lx, 0.8, lz);
  ok(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca'), 's2: perto da alavanca, a ação é puxar');
  await foto('rastros');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5escorregao().aceita, null, 60000), 's2: a luz escreve PEGAR PEDRA E ABRIR PORTA');
  await foto('luz');
  const z = S.mundo.saida.z;
  await vai(S.caixa.X1 - 3.4, z, S.caixa.X1, 1.3, z); // (a pedra está na frente da porta)
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5escorregao().resolvida && window.__c5escorregao().porta >= 1), 's2: a porta abre');
  await foto('aberta');
}
// a s3: o erro (o peso primeiro), a solução inteira, e o segredo depois da porta aberta
async function s3() {
  const { page, ate, vai, foto, rastro } = await abre('frionospes');
  const S = await page.evaluate(() => window.__c5frio().SALA);
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  const E = () => page.evaluate(() => { const { SALA, ...r } = window.__c5frio(); return r; });
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const de = [1, -11.4];
  const noPrato = async () => {
    await page.keyboard.press('2');
    const y = await page.evaluate(() => { const { SALA: s, k } = window.__c5frio(); return s.balanca.alto + s.balanca.curso * k; }); // (o prato da PENA, na altura em que está)
    await vai(S.balanca.pena, -3.6, S.balanca.pena, y, S.balanca.lugarDoDado);
    await page.waitForTimeout(500);
    await page.keyboard.press('g');
  };
  const puxa = async () => {
    await vai(S.corrente[0], S.corrente[1] - 1.2, S.corrente[0], 1.2, S.corrente[1]);
    ok(await ate(() => window.__mdd.inv().prompt === 'Puxar a corrente', null, 8000), 's3: perto da corrente, a ação é puxar');
    await page.keyboard.press('e');
    ok(await ate(() => window.__c5frio().puxada, null, 5000), 's3: E puxa');
  };
  const recolhe = async (face, x, z) => {
    await page.keyboard.press(face);
    await vai(x, z, x, 1.7, z - 5);
    await page.waitForTimeout(500);
    await page.keyboard.press('e');
  };
  await foto('entrada');
  await vai(-1, -13, -1, 2.6, 0);
  await page.waitForTimeout(700);
  await foto('balanca');
  // o erro: o peso primeiro
  const antes = await page.evaluate(() => window.__mdd.recusas().n);
  await noPrato();
  ok(await ate((n) => window.__mdd.recusas().n > n, antes), 's3: o peso primeiro: o prato encosta'); // (conta a recusa: o instante do toque é curto demais para se ver de fora)
  ok(await ate(() => !window.__c5frio().tocou && window.__c5frio().diferenca === 0, null, 20000), 's3: a Casa recusa e tudo volta ao começo');
  await naMao();
  await page.waitForTimeout(2500);
  // a certa
  ok(await rastro(S.solucao.corrida1, P, de), 's3: o rastro da 1ª corrida');
  await puxa();
  ok(await ate(() => window.__c5frio().diferenca === 1, null, 15000), 's3: cai CRIME UM, e a balança pende um');
  await recolhe('2', 1, -11);
  await naMao();
  ok(await ate(() => !window.__c5frio().puxada, null, 5000), 's3: sem o rastro, a corrente sobe');
  await noPrato();
  ok(await ate(() => window.__c5frio().diferenca === -1, null, 15000), 's3: o dado de Peso no prato da PENA');
  await page.waitForTimeout(600);
  await recolhe('1', S.balanca.pena, -3.6);
  await naMao();
  await page.waitForTimeout(500);
  ok((await E()).diferenca === -1 && !(await E()).tocou, 's3: recolhido com DE NOVO, o eco fica pesando');
  ok(await rastro(S.solucao.corrida2, P, de), 's3: o traço da 2ª corrida (14 empurrões)');
  await foto('traco');
  await puxa();
  await vai(-1, -13, -1, 2.6, 0);
  ok(await ate(() => window.__c5frio().caidos.length === 4, null, 20000), 's3: CRIME CINCO, PENA DOIS e PENA UM caem juntas');
  await foto('juntas');
  ok(await ate(() => window.__c5frio().caidos.length === 6 && window.__c5frio().diferenca === 0, null, 20000), 's3: CRIME DOIS e PENA TRÊS, e a balança nivela');
  await vai(S.mundo.saida.x, -1.6, S.mundo.saida.x, 1.3, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000);
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5frio().resolvida && window.__c5frio().porta >= 1, null, 20000), 's3: a porta abre');
  await foto('aberta');
  // o segredo, depois da porta: o rastro da placa ao pino do vão, o eco, o peso na placa
  await recolhe('5', 1, -11);
  await naMao();
  const pl = P('PL');
  await vai(-5.6, -17, pl[0], 0, pl[1]);
  await page.waitForTimeout(500);
  await foto('canto');
  await page.keyboard.press('g');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join() === 'PL', null, 15000), 's3: o dado de ENTÃO na placa');
  await vai(pl[0], -17.6, P('P0')[0], 0.1, P('P0')[1]);
  ok(await ate(() => window.__mdd.entao().mira === 'P0', null, 8000), 's3: de trás da placa a mira acha o pino no vão');
  await foto('vao');
  await page.keyboard.press('e');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join() === 'PL,P0', null, 15000), 's3: empurrado para dentro do vão');
  await recolhe('1', -5.6, -17);
  ok(await ate(() => window.__mdd.entao().eco?.ids.join() === 'PL,P0', null, 8000), 's3: o eco segura o rastro do segredo');
  await naMao();
  await page.keyboard.press('2');
  await vai(-5.6, -17, pl[0], 0, pl[1]);
  await page.waitForTimeout(500);
  await page.keyboard.press('g');
  ok(await ate(() => window.__c5frio().caidos.includes('P0'), null, 15000), 's3: o peso faz a placa acontecer, e o sétimo cacho cai');
  await vai(-6.4, -4.6, -8, 1.3, -4.6);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema', null, 15000), 's3: nivelada sem o dado, o nicho abre');
  await foto('nicho');
}
// a s5: soltar as bolas na torre do começo (a recusa); as quatro frases pelas teclas; a porta; a portinhola; a máquina depois de resolvida; a chegada da s4
async function s5() {
  const { page, i, ate, vai, foto } = await abre('ferrugem');
  const S = await page.evaluate(() => window.__c5ferro().SALA);
  const E = () => page.evaluate(() => { const { SALA, ...r } = window.__c5ferro(); return r; });
  const [lx, lz] = S.alavanca;
  const naBancada = async () => {
    await vai(0, S.bancada.z0 - 0.7, 0, 1.0, S.bancada.z0 + 0.4);
    ok(await ate(() => window.__mdd.inv().prompt === 'Tocar o painel', null, 25000), 's5: diante da bancada, a ação é tocar o painel');
    await page.keyboard.press('e');
    await ate(() => window.__mdd.painel().k >= 1, null, 25000);
  };
  const toca = async (id) => {
    const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), S.bancada.teclas.indexOf(id));
    await page.mouse.click(x, y);
  };
  const n = (id) => S.calhas.find((c) => c.id === id).n;
  const diz = async (s, p, r) => {
    const q = [n(s), p, n(r)];
    for (let k = 0; k < 3; k++) {
      await toca(q[k]);
      await ate(([k, w]) => window.__c5ferro().frase[k] === w, [k, q[k]], 20000);
    }
    const antes = (await E()).ordem;
    await toca('manivela');
    const foi = await ate((o) => window.__c5ferro().ordem !== o, antes, 20000);
    await ate(() => !window.__c5ferro().movendo, null, 20000);
    return foi;
  };
  const solta = async () => {
    await vai(lx, lz - 1.1, lx, 0.8, lz);
    ok(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 25000), 's5: perto da alavanca, a ação é puxar');
    await page.keyboard.press('e');
    ok(await ate(() => window.__c5ferro().puxada, null, 20000), 's5: E puxa');
  };
  const sai = async () => {
    await page.keyboard.press('e');
    await ate(() => !window.__mdd.painel().on && window.__mdd.painel().k === 0 && window.__mdd.painel().room === -1, null, 25000); // (a câmera de volta: antes disso, ela ainda manda no olhar)
  };
  const comeco = S.comeco.join('');
  await foto('entrada');
  // o erro: uma frase e a alavanca
  await naBancada();
  ok(await diz(...S.solucao[0]), 's5: TRÊS ACIMA ZERO põe a calha TRÊS logo acima da ZERO');
  ok((await E()).ordem === 'bcfgdae' && (await E()).gasto === 1, 's5: e o contrapeso desce um dente');
  await foto('frase');
  await sai();
  const antes = await page.evaluate(() => window.__mdd.recusas().n);
  await solta();
  ok(await ate((n) => window.__mdd.recusas().n > n, antes, 40000), 's5: as bolas fora das taças: a Casa recusa');
  ok(await ate((c) => window.__c5ferro().ordem === c && window.__c5ferro().gasto === 0 && !window.__c5ferro().puxada, comeco, 20000), 's5: a torre, os dentes e a alavanca voltam ao começo');
  await page.waitForTimeout(2500);
  // a certa
  await naBancada();
  for (const f of S.solucao) await diz(...f);
  ok((await E()).ordem === 'abcdefg' && (await E()).gasto === S.dentes, 's5: as quatro frases da solução, pelas teclas');
  // sem dentes, a manivela não gira mais
  for (const id of ['n0', 'acima', 'n5', 'manivela']) await toca(id), await page.waitForTimeout(250);
  ok((await E()).ordem === 'abcdefg', 's5: com o contrapeso no chão, a quinta frase não anda');
  await foto('certa');
  await sai();
  ok(await ate(() => window.__c5ferro().portinhola > 0.99, null, 25000), 's5: a portinhola do segredo está em cima');
  await vai(S.portinhola.x, -2.2, S.portinhola.x, 0.3, 0.3);
  await page.waitForTimeout(700);
  await foto('portinhola');
  await vai(S.portinhola.x, -1.4, S.portinhola.x, 0.05, 0.34);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha', null, 25000), 's5: diante do vão, a ação é pegar a folha');
  await page.keyboard.press('e');
  ok(await page.evaluate(async () => { const { diaryStore } = await import('/src/story/diary.ts'); for (let k = 0; k < 60; k++) { if (diaryStore.get().pages?.includes('p41')) return true; await new Promise((r) => setTimeout(r, 100)); } return false; }), 's5: e a p41 entra no caderno');
  await page.waitForTimeout(2500);
  await solta();
  await vai(0, -9, 0, 3.6, 0);
  await page.waitForTimeout(2500);
  await foto('bolas');
  ok(await ate(() => window.__c5ferro().resolvida && window.__c5ferro().porta >= 1, null, 60000), 's5: as três bolas nas taças, e a porta abre');
  await vai(3, S.mundo.saida.z - 1, S.caixa.X1, 1.4, S.mundo.saida.z);
  await page.waitForTimeout(700);
  await foto('aberta');
  // a volta: a máquina ainda obedece, sem gastar dentes, e a porta não fecha
  await naBancada();
  ok(await diz('c', 'abaixo', 'e'), 's5: resolvida, ela ainda cumpre uma frase');
  ok((await E()).resolvida && (await E()).porta === 1 && (await E()).gasto === S.dentes, 's5: e nada mais muda: a porta aberta, os dentes como estavam');
  await sai();
  // da beira até aqui, a pé: pela porta do oeste da s4, pelo corredor, até o patamar
  await page.evaluate(([b]) => window.__mdd.placeIn(b, -9.5, -2.25, Math.PI / 2, 0), [i - 1]);
  await page.waitForTimeout(800);
  await page.keyboard.down('w');
  const veio = await ate((i) => window.__mdd.state().room === i, i, 40000);
  await page.keyboard.up('w');
  ok(veio, 's5: da beira, andando em frente pela porta do oeste, chega-se ao patamar');
  await foto('chegada');
}
// ÁGUA PARADA (docs/cap5/textos.md §7): a cena da nota inteira; pular a queda da folha; e o jogo fechado no meio, em cada um dos três marcos
async function s6() {
  const { page, i, ate, vai, foto } = await abre('aguaparada');
  const fase = (f, ms = 60000) => ate((f) => window.__c5agua().f === f, f, ms);
  const recarrega = () => page.evaluate(() => window.__c5agua().recarrega());
  const margem = () => vai(0.2, -15.2, 8.9, 5, -6.6, 1);
  await foto('entrada');
  await margem();
  ok(await fase('tenta', 80000), 's6: na margem, ele tenta ler a folha');
  ok(await fase('solta'), 's6: e a solta');
  await page.keyboard.down('Space');
  ok(await fase('chao', 20000), 's6: a folha para na margem (a queda se pode pular)');
  await page.keyboard.up('Space');
  await recarrega();
  ok(await fase('chao', 20000), 's6: fechar o jogo com a folha no chão: ela continua lá');
  await vai(0.2, -15.2, 1.4, 1, -15.6, 1); // (olhando para ela: com os olhos nele, no alto, o aviso não aparece)
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha', null, 25000), 's6: «Pegar a folha»');
  await foto('folha');
  await page.keyboard.press('e');
  ok(await fase('le', 20000), 's6: pegar abre o caderno');
  ok(await ate(() => window.__mdd.newPage() === null, null, 60000), 's6: a folha entra no lugar dela');
  await foto('caderno');
  await page.evaluate(() => window.__mdd.diary(false));
  ok(await fase('volta', 20000), 's6: o caderno fecha');
  await recarrega();
  await vai(-8.5, -3, 8.9, 5, -6.6, 3);
  await page.waitForTimeout(2500);
  ok((await page.evaluate(() => window.__c5agua().f)) === 'volta', 's6: com o jogador longe, ele espera para perguntar');
  await margem();
  ok(await fase('pergunta', 40000), 's6: de volta à margem, a pergunta');
  await ate(() => document.querySelectorAll('.dlg-tile').length === 3, null, 20000);
  await foto('pergunta');
  ok(await fase('cala', 30000), 's6: a pergunta passa sozinha');
  ok(await fase('letra', 40000), 's6: ele vai embora pela fenda');
  ok(await ate(() => window.__c5agua().doorK >= 1, null, 60000), 's6: os dois pensamentos, e a porta abre');
  const fl = await page.evaluate(() => window.__mdd.flags());
  ok(fl.nota5 && fl.nota5caiu, 's6: os marcos ficam salvos');
  await recarrega();
  ok(await fase('fim', 20000), 's6: depois de tudo, a laje vazia e nada se repete');
  // da s5 até aqui, a pé: pela porta do chão, pelo corredor (que vira duas vezes), até a sacada
  await page.evaluate((b) => window.__mdd.placeIn(b, 6.8, -4, -Math.PI / 2, 0), i - 1);
  const onde = () => page.evaluate(() => { const s = window.__mdd.state(); return [s.room, s.x, s.z]; });
  const [, x0, z0] = await onde();
  let veio = false;
  for (const yaw of [-Math.PI / 2, Math.PI, Math.PI / 2]) {
    const [, x, z] = await onde();
    await page.evaluate(([b, x, z, y]) => window.__mdd.placeIn(b, x, z, y, 0), [i - 1, 6.8 + x - x0, -4 + z - z0, yaw]);
    await page.waitForTimeout(400);
    await page.keyboard.down('w');
    for (let k = 0, u = ''; k < 40 && !veio; k++) {
      await page.waitForTimeout(500);
      const s = await onde();
      veio = s[0] === i;
      if (k > 2 && String(s) === u) break;
      u = String(s);
    }
    await page.keyboard.up('w');
  }
  ok(veio, 's6: do Ferro-Velho, andando, chega-se à sacada');
  await foto('chegada');
}
// BOCA SECA: o achado de IR; as casas em branco (a recusa); uma resposta que chega à porta com o peso errado (a recusa apaga o giz e devolve as pedras); a certa
const LEX = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', 'utf8'));
const glifo = (id) => (Array.isArray(LEX) ? LEX : (LEX.words ?? Object.values(LEX).find(Array.isArray))).find((w) => w.id === id).g;
async function s7() {
  const { page, i, ate, vai, foto } = await abre('bocaseca');
  const S = await page.evaluate(() => window.__c5boca().SALA);
  const casas = await page.evaluate(() => window.__c5boca().casas);
  // risca a palavra na casa com o giz do motor, ponto por ponto, pela mira da tela
  const risca = async (id, w) => {
    const c = casas[id];
    const pts = w === 'n0' ? desenharAnel(c.S) : desenhar(glifo(w), c.S, c.F);
    const d = 1.5;
    const pe = id === 'ir' ? S.patamar.y : 0;
    await vai(c.c[0] + c.n[0] * d, c.c[2] + c.n[2] * d, c.c[0], c.c[1], c.c[2], pe);
    await page.evaluate(() => window.__mdd.tool('chalk'));
    await page.waitForTimeout(500);
    await page.evaluate(([i, c, pts]) => {
      for (const [u, v] of pts) {
        const q = window.__mdd.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u);
        window.__mdd.stroke([window.__mdd.ndc(...q)]);
      }
    }, [i, c, pts]);
    ok(await ate(([id, w]) => (id === 'ir' ? window.__c5boca().ir.palavra : window.__c5boca().casas[id].palavra) === w, [id, w], 8000), `s7: a casa ${id} lê ${w}`);
  };
  const bate = async () => {
    await vai(S.caixa.X1 - 1.5, S.mundo.saida.z, S.caixa.X1, 1.2, S.mundo.saida.z);
    ok(await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000), 's7: diante da porta, a ação é tentar abrir');
    await page.keyboard.press('e');
  };
  await foto('entrada');
  await risca('ir', 'n2');
  await foto('ir');
  ok(await ate((z) => window.__c5boca().ir.z >= z, S.achado.placas[1].z - 0.3, 20000), 's7: IR DOIS: a luz se afasta até a placa DOIS');
  await foto('foi');
  ok(await ate((z) => window.__c5boca().ir.z === z && window.__c5boca().ir.k >= 1, S.achado.z0, 20000), 's7: e a chama nova acende no lugar dela');
  await vai(0, -8, 8, 1.8, -8);
  await page.waitForTimeout(700);
  await foto('pedras');
  const recusa = async (m) => {
    const antes = await page.evaluate(() => window.__mdd.recusas().n);
    await bate();
    ok(await ate((n) => window.__mdd.recusas().n > n, antes, 60000), m);
    ok(await ate(() => { const e = window.__c5boca(); return e.luz === 'parada' && !e.erguidas.length && e.giz.every((x) => !x) && e.k === 1; }, null, 20000), 's7: as pedras, a luz e o giz voltam ao começo');
    await page.waitForTimeout(2500);
  };
  await recusa('s7: com as casas vazias, a luz morre e a Casa recusa');
  await risca('n0.a', 'n1');
  await risca('n0.b', 'porta');
  await recusa('s7: a luz chega à porta com uma pedra só no alto, e a Casa recusa');
  for (const [n, [a, b]] of Object.entries(S.solucao)) {
    if (casas[`${n}.a`]) await risca(`${n}.a`, a);
    if (casas[`${n}.b`]) await risca(`${n}.b`, b);
  }
  await foto('escrita');
  await bate();
  await vai(0, -8, 8, 2.6, -9);
  await ate(() => window.__c5boca().erguidas.length >= 2, null, 30000);
  await foto('corrida');
  ok(await ate(() => window.__c5boca().erguidas.length === 5, null, 60000), 's7: cinco pedras sobem');
  ok(await ate(() => window.__c5boca().resolvida && window.__c5boca().porta >= 1, null, 30000), 's7: a luz chega à porta, e ela abre');
  await foto('aberta');
  // do corredor da s6 até o patamar, a pé (a porta de trás está aberta)
  await page.evaluate((i) => window.__mdd.placeIn(i, -2, -17, 0, 0, 2), i);
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  const foi = await ate((i) => window.__mdd.state().room === i - 1, i, 30000);
  await page.keyboard.up('w');
  ok(foi, 's7: do patamar, andando para o norte, chega-se à Água Parada');
}
// COM LICENÇA: a grande não sai com a mão; bater na porta fechada (a recusa devolve as pedras); os dez empurrões; a porta sai do vão e se passa por ele
async function s8() {
  const { page, i, ate, vai, foto } = await abre('comlicenca', true);
  const S = await page.evaluate(() => window.__c5licenca().SALA);
  const { T, X, Z } = { T: S.tabuleiro, X: (c) => S.tabuleiro.x0 + c * S.tabuleiro.casa, Z: (r) => S.tabuleiro.z0 - r * S.tabuleiro.casa };
  const D = { L: [1, 0], O: [-1, 0], N: [0, 1], S: [0, -1] };
  const E = () => page.evaluate(() => { const { SALA, ...r } = window.__c5licenca(); return r; });
  const encosta = async (id, d) => {
    const [, , c, r] = /(\w)(\d)(\d)/.exec((await E()).pedras.split(' ').find((p) => p[0] === id)).map((x, k) => (k > 1 ? +x : x));
    await vai(X(c) - D[d][0] * 1.4, Z(r) + D[d][1] * 1.4, X(c), 0.7, Z(r));
    return ate(() => window.__mdd.inv().prompt === 'Empurrar', null, 25000);
  };
  const para = () => ate(() => !window.__c5licenca().movendo, null, 20000);
  const comeco = (await E()).pedras;
  await foto('entrada');
  await vai(-5.6, -13.2, 1, 0.4, -5);
  await page.waitForTimeout(700);
  await foto('tabuleiro');
  ok(await encosta('H', 'N'), 's8: encostado na grande, a ação é empurrar');
  await page.keyboard.press('e');
  await page.waitForTimeout(500);
  ok((await E()).pedras === comeco, 's8: e a mão não a move');
  // o dado parado no caminho vai em cima da pedra que passa
  await vai(X(4), -13.2, X(4), 0, Z(7));
  await page.evaluate(([x, z]) => window.__mdd.drop(x, 0.3, z), [X(4), Z(7)]);
  await page.waitForTimeout(1200);
  ok(await encosta('A', 'O'), 's8: encostado numa baixa, a ação é empurrar');
  await page.keyboard.press('e');
  await para();
  ok((await E()).pedras.startsWith('A27 B56 G07'), 's8: A para o oeste: ela para na grande, e a grande segue');
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => { const q = window.__mdd.quiz().why.dieState; return q === 'rest' || q === 'hand'; }), 's8: o dado no caminho não prende a pedra nem se perde');
  await foto('primeiro');
  // bater na porta com a pedra no vão
  const antes = await page.evaluate(() => window.__mdd.recusas().n);
  await vai(X(4), -2.3, X(4), 1.2, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 8000), 's8: diante da porta, a ação é tentar abrir');
  await foto('porta');
  await page.keyboard.press('e');
  ok(await ate((n) => window.__mdd.recusas().n > n, antes, 20000), 's8: a pedra está no vão: a Casa recusa');
  ok(await ate((c) => window.__c5licenca().pedras === c, comeco, 20000), 's8: e as pedras voltam ao começo');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await page.waitForTimeout(2500);
  for (const m of S.solucao) {
    const foi = await encosta(m[0], m[1]);
    const a = (await E()).pedras;
    await page.keyboard.press('e');
    const andou = await ate((a) => window.__c5licenca().pedras !== a, a, 8000);
    await para();
    ok(foi && andou, `s8: ${m}: ${(await E()).pedras}`);
    if (m === 'BO') await foto('meio');
  }
  ok(await ate(() => window.__c5licenca().resolvida && window.__c5licenca().porta >= 1, null, 20000), 's8: a pedra da porta sai do vão');
  await vai(X(4) - 0.2, -3.6, X(4), 1.2, 0);
  await page.waitForTimeout(600);
  await foto('aberta');
  await page.keyboard.down('w');
  const z = await ate((i) => { const s = window.__mdd.state(); const w = window.__mdd.w(i, 0, 0, 0.6); return s.z > w[2]; }, i, 20000);
  await page.keyboard.up('w');
  ok(z, 's8: e passa-se por ele, a pé');
  // da s7 até aqui, a pé, de volta
  await page.evaluate((i) => window.__mdd.placeIn(i, -6.9, -2, Math.PI / 2, 0, 1), i);
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  const foi = await ate((i) => window.__mdd.state().room === i - 1, i, 30000);
  await page.keyboard.up('w');
  ok(foi, 's8: do patamar, andando para o oeste, chega-se à Boca Seca');
}
// BEM ENCERADO: os tambores mostram a memória e a perdem; um caminho curto morre num tambor (recusa); a resposta abre a porta; passa-se por ela
async function s9() {
  const { page, i, ate, vai, foto, rastro } = await abre('bemencerado', true);
  const S = await page.evaluate(() => window.__c5encerado().SALA);
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  const E = () => page.evaluate(() => { const { SALA, ...r } = window.__c5encerado(); return r; });
  await vai(-0.4, -14.9, -0.6, 1.6, -5, 2);
  await page.waitForTimeout(300);
  await foto('memoria');
  const quer = Object.fromEntries(S.paradas.filter((p) => p.corpo).map((p) => [p.id, p.memoria]));
  ok(await ate(() => window.__c5encerado().volta < 0, null, 60000), 's9: os tambores param no começo');
  await page.waitForTimeout(500);
  await foto('entrada');
  const puxa = async () => {
    await vai(-5.7, -10.9, -4.95, 1, -10);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 25000))) return false;
    await page.keyboard.press('e');
    return ate(() => window.__c5encerado().puxada, null, 8000);
  };
  ok(await rastro(['L', 'a', 'A', 'B'], P, [-5, -11.6]), 's9: o rastro curto fica posto');
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await puxa(), 's9: a alavanca desce');
  // com o relógio andando o dado não se empurra
  await page.evaluate(() => window.__mdd.entaoEmpurra('b'));
  await page.waitForTimeout(400);
  ok((await page.evaluate(() => window.__mdd.entao().dado?.ids.join(' '))) === 'L a A B', 's9: e o dado fica preso');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 40000), 's9: a luz se apaga: a Casa recusa');
  ok(await ate((q) => { const e = window.__c5encerado(); return e.volta >= 0 && JSON.stringify(e.agora) === q; }, JSON.stringify(quer), 40000), 's9: quando a luz volta, os tambores mostram o que a estela guarda');
  ok(await ate(() => !window.__c5encerado().puxada && window.__c5encerado().volta < 0, null, 40000), 's9: e o perdem: a alavanca está em cima e eles, no começo');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await page.waitForTimeout(1500);
  if (process.argv.includes('--segredo')) {
    await page.evaluate(() => window.__mdd.setFlag('nota5'));
    ok(await rastro(S.segredo, P, [-5, -11.6]), 's9: o rastro do segredo');
    ok(await puxa(), 's9: a alavanca');
    ok(await ate(() => window.__c5encerado().nicho, null, 100000), 's9: QUATRO nos quatro, e a laje desce');
    await vai(-2, -12.9, -2, 0.5, -14.6);
    await page.waitForTimeout(3000);
    await foto('nicho');
    return;
  }
  ok(await rastro(S.solucao, P, [-5, -11.6]), 's9: o rastro da resposta');
  await vai(0.2, -12.6, 0.6, 1.0, -6);
  await page.waitForTimeout(400);
  await foto('rastro');
  ok(await puxa(), 's9: a alavanca');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  await vai(0.2, -12.6, 0.6, 1.0, -6);
  await page.waitForTimeout(3000);
  await foto('anda');
  ok(await ate(() => window.__c5encerado().resolvida, null, 100000), 's9: a luz chega ao fecho com os tambores certos');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n && JSON.stringify((await E()).agora) === JSON.stringify(quer), 's9: sem recusa, e eles dizem o que a estela diz');
  ok(await ate(() => window.__c5encerado().porta >= 1, null, 30000), 's9: a porta abre');
  await vai(5.6, -9.4, 8, 1.6, -9.7);
  await page.waitForTimeout(500);
  await foto('relevos');
  await vai(6.6, -8, 9, 1.4, -8);
  await page.keyboard.down('w');
  const x = await ate((i) => window.__mdd.state().x > window.__mdd.w(i, 8.5, 0, 0)[0], i, 20000);
  await page.keyboard.up('w');
  ok(x, 's9: e passa-se por ela, a pé');
  await page.evaluate((i) => window.__mdd.placeIn(i, 0, -16.4, 0, 0, 2), i);
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  const foi = await ate((i) => window.__mdd.state().room === i - 1, i, 30000);
  await page.keyboard.up('w');
  ok(foi, 's9: do patamar, andando para o norte, chega-se à Com Licença');
}
async function s11() {
  const { page, i, ate, vai, foto, rastro } = await abre('quemvemla', true);
  const S = await page.evaluate(() => window.__c5quem().SALA);
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  const quem = () => page.evaluate(() => { const { SALA, ...r } = window.__c5quem(); return r; });
  await vai(-8.1, -1.6, -2.9, 1.5, -1.6, 2);
  await page.waitForTimeout(3200);
  await foto('achado');
  await vai(-8.1, -2.4, 1, 0.6, -10, 2);
  await page.waitForTimeout(500);
  await foto('entrada');
  const puxa = async () => {
    await vai(S.alavanca[0] - 0.2, S.alavanca[1] - 0.75, S.alavanca[0], 0.9, S.alavanca[1]);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 25000))) return false;
    await page.keyboard.press('e');
    return ate(() => window.__c5quem().puxada, null, 8000);
  };
  // uma troca de verdade: o dado da face 4 numa palavra e noutra, pela lousa-painel (E de frente para a pedra, um clique na palavra)
  const toca = async (l, k) => {
    const [x, z, nx, nz] = S.lugares[l].pedra;
    // (a pedra de antes fica aberta depois do toque: sai-se dela como o jogador)
    if (await page.evaluate(() => window.__mdd.painel().on)) await page.keyboard.press('e');
    await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__mdd.painel().k === 0, null, 15000);
    await vai(x + nx * 1.7, z + nz * 1.7, x, 1.0, z);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Tocar a pedra', null, 15000))) return false;
    await page.keyboard.press('e');
    if (!(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 15000))) return false;
    const [cx, cy] = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
    await page.mouse.click(cx, cy);
    return true;
  };
  const maos = async (a, b, k, quer) => {
    await page.evaluate(() => window.__mdd.face(4));
    if (!(await toca(a, k)) || !(await ate(() => !!window.__mdd.troca().marca, null, 12000))) return false;
    return (await toca(b, k)) && ate((q) => window.__c5quem().pedras[q[0]][q[1]] === q[2], [a, k, quer], 12000);
  };
  // o erro: as palavras do começo, um rastro curto
  ok(await rastro(['L', 'P', 'L', 'R', 'A'], P, [-1.6, -9.6]), 's11: um rastro curto fica posto');
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await puxa(), 's11: a alavanca desce');
  await page.evaluate(() => window.__mdd.entaoEmpurra('O'));
  await page.waitForTimeout(400);
  ok((await page.evaluate(() => window.__mdd.entao().dado?.ids.join(' '))) === 'L P L R A', 's11: e o dado fica preso');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 90000), 's11: nada mais se move: a Casa recusa');
  ok(await ate((q) => { const e = window.__c5quem(); return !e.puxada && JSON.stringify(e.onde) === q && e.lidas.length === 0; }, JSON.stringify(S.gente), 40000), 's11: e cada um volta ao seu lugar');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await page.waitForTimeout(1500);
  // a resposta
  const R = S.solucao.pedras;
  ok(await maos('4', '2', 1, 'n1'), 's11: com a face 4, o número da pedra 4 troca com o da 2 (4 VIR 1 · 2 IR 5)');
  ok(await maos('2', '5', 1, 'n4'), 's11: o da 2 com o da 5 (2 IR 4 · 5 VIR 5)');
  ok(await maos('5', '1', 1, 'n3'), 's11: o da 5 com o da 1 (5 VIR 3 · 1 VIR 5)');
  ok(await maos('5', '2', 0, 'ir'), 's11: o verbo da 5 com o da 2');
  const agora = (await quem()).pedras;
  ok(Object.entries(R).every(([l, d]) => agora[l].join() === d.join()), `s11: as pedras dizem a resposta (${Object.entries(R).map(([l, d]) => `${l} ${d.join(' ')}`).join(' · ')})`);
  await foto('pedra');
  if (await page.evaluate(() => window.__mdd.painel().on)) await page.keyboard.press('e');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__mdd.painel().k === 0);
  ok(await rastro(S.solucao.rastro, P, [-1.6, -9.6]), 's11: o rastro da resposta');
  ok(await puxa(), 's11: a alavanca');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  await vai(-3, -11, 3, 1.0, -11);
  await ate(() => window.__c5quem().lidas.length >= 2, null, 60000);
  await foto('anda');
  await vai(-2.4, -15.4, -7, 1.6, -18.4);
  ok(await ate(() => window.__c5quem().resolvida, null, 150000), 's11: os cinco diante da porta');
  await foto('todos');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n, 's11: sem recusa');
  ok(await ate(() => window.__c5quem().porta >= 1, null, 30000), 's11: a porta abre');
  await vai(-6.6, -18, -9, 1.4, -18);
  await page.keyboard.down('w');
  const x = await ate((i) => window.__mdd.state().x < window.__mdd.w(i, -9.6, 0, 0)[0], i, 25000);
  await page.keyboard.up('w');
  ok(x, 's11: e passa-se por ela, a pé');
  // ela, ao fundo (só depois da nota)
  await page.evaluate(() => window.__mdd.setFlag('nota5'));
  await vai(4.2, -19.6, S.dela.p[0], 1.1, S.dela.p[1]);
  await page.waitForTimeout(2600);
  await foto('dela');
  await vai(0, -10, -6, 1, -10);
  ok(await ate(() => window.__c5quem().dela.saiu, null, 8000), 's11: depois da nota ela está lá, e o marco do pensamento conta quando sai da vista');
  await vai(-7.2 - 0.9, -2, -9, 3.4, -2, 2);
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  const foi = await ate((i) => window.__mdd.state().room === i - 1, i, 30000);
  await page.keyboard.up('w');
  ok(foi, 's11: do patamar, andando para o oeste, chega-se ao Sofá');
}
async function s12() {
  const { page, i, ate, vai, foto } = await abre('parapeito', true);
  const S = await page.evaluate(() => window.__c5parapeito().SALA);
  const [AX, AY, AZ] = S.do_abismo;
  const q = () => page.evaluate(() => { const { SALA, ...r } = window.__c5parapeito(); return r; });
  await page.waitForTimeout(600);
  await foto('entrada');
  const aperta = async (rotulo) => {
    if (!(await ate((r) => window.__mdd.inv().prompt === r, rotulo, 15000))) return false;
    await page.keyboard.press('e');
    return true;
  };
  // a lousa: E entra nela, um clique por casa (vazia → ACIMA → ABAIXO), E sai
  const escreve = async (L, qual, quer, nome) => {
    const nz = L.y > 2 ? 1 : -1;
    await vai(L.x, nz > 0 ? -10.2 : -1.9, L.x, L.y, nz > 0 ? -12 : 0, nz > 0 ? 1 : 0);
    if (!(await aperta('Tocar a lousa')) || !(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 15000))) return false;
    for (let k = 0; k < quer.length; k++)
      for (let n = 0; n < 2; n++) {
        const tem = (await page.evaluate((c) => window.__c5parapeito()[c], qual))[k];
        if (tem === quer[k]) break;
        const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
        await page.mouse.click(x, y);
        if (!(await ate(([c, k, t]) => window.__c5parapeito()[c][k] !== t, [qual, k, tem], 8000))) return false;
      }
    if (nome) await foto(nome);
    await page.keyboard.press('e');
    await ate(() => window.__mdd.painel().k === 0, null, 10000);
    return (await page.evaluate((c) => window.__c5parapeito()[c].join(), qual)) === quer.join();
  };
  const janela = () => vai(3.2 + AX, 0.95 + AZ, -12 + AX, 8 + AY, -9 + AZ);
  const solta = async () => {
    await ate(() => window.__mdd.quiz().why.dieState === 'hand');
    await page.evaluate(() => window.__mdd.face(3));
    await vai(S.pulpito.fresta[0] + AX, 1.35 + AZ, S.pulpito.fresta[0] + AX, S.pulpito.fresta[1] + AY, S.galeria.z0 + AZ, S.pulpito.y + AY);
    return (await aperta('Soltar o dado')) && ate(() => window.__c5parapeito().descendo, null, 8000);
  };
  // a calha pequena
  ok(await escreve(S.lousinha, 'pequena', S.ensaio, 'lousinha'), 's12: a lousa pequena se escreve casa por casa (ACIMA ABAIXO)');
  await page.evaluate(() => window.__mdd.face(3));
  await vai(5.7, -10.4, 5.5, 2.2, -11.7, 1);
  await page.waitForTimeout(700);
  ok(await aperta('Soltar o dado'), 's12: do patamar, solta-se o dado na calha pequena');
  await vai(3.4, -7, 1.6, 1.4, -12);
  await ate(() => window.__c5parapeito().t > 1.6);
  await foto('calha');
  ok(await ate(() => window.__c5parapeito().ensaiou && window.__c5parapeito().arco >= 1), 's12: ele acende o braseiro, e o arco se abre');
  // a pé: pelo arco, e a escada inteira até o púlpito
  await vai(-5.5, -10.6, -5.5, 1.6, -14);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().z < window.__mdd.w(i, 0, 0, -13.2)[2], i, 25000), 's12: passa-se pelo arco a pé');
  await page.keyboard.up('w');
  await vai(6.75 + AX, 2.95 + AZ, -1 + AX, 6, 2.95 + AZ);
  await page.keyboard.down('w');
  ok(await ate((y) => window.__mdd.feet() > y, S.pulpito.y + AY - 0.1, 40000), 's12: e sobe-se a escada até o púlpito');
  await page.keyboard.up('w');
  await foto('pulpito');
  await janela();
  await page.waitForTimeout(600);
  await foto('janela');
  // o erro: tudo ACIMA
  ok(await escreve(S.lousa, 'palavras', Array(11).fill('acima')), 's12: a lousa de onze se escreve');
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await solta(), 's12: do púlpito, solta-se o dado no abismo');
  await janela();
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 90000), 's12: tudo ACIMA: a Casa recusa');
  await page.waitForTimeout(800);
  let e = await q();
  ok(e.palavras.every((p) => !p) && e.acesos.every((a) => !a) && !e.resolvida && e.ensaiou, 's12: e a lousa volta vazia (a calha pequena fica feita)');
  ok(!(await page.evaluate(() => window.__mdd.recusas().difere ?? false)), 's12: a sala voltou ao estado do começo');
  // o que se escreveu fica quando se sai para olhar
  ok(await escreve(S.lousa, 'palavras', S.resposta, 'lousa'), 's12: a resposta na lousa');
  await page.evaluate((i) => window.__mdd.placeIn(i - 1, -6, -18, Math.PI / 2, 0), i);
  await ate((i) => window.__mdd.state().room === i - 1, i, 20000);
  await page.waitForTimeout(1200);
  ok((await q()).palavras.join() === S.resposta.join(), 's12: quem sai da sala encontra escrito o que escreveu');
  // a certa
  n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await solta(), 's12: a descida certa');
  await janela();
  await ate(() => window.__c5parapeito().t > 9.2, null, 60000);
  await foto('descida');
  ok((await q()).acesos.join() === 'true,true,false,false', 's12: aos 9 s ardem os dois primeiros braseiros');
  ok(await ate(() => window.__c5parapeito().resolvida, null, 90000), 's12: os quatro acesos: a sala se resolve');
  await foto('quatro');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n && (await q()).acesos.every(Boolean), 's12: sem recusa, e os quatro continuam a arder');
  ok(await ate(() => window.__c5parapeito().boca >= 1, null, 30000), 's12: a boca do tobogã se abre');
  await vai(6.2 + AX, 2.0 + AZ, 8 + AX, 1.2, 0 + AZ);
  await page.waitForTimeout(500);
  await foto('boca');
  // o segredo: UM braseiro só (depois de resolvida também dá)
  ok(await escreve(S.lousa, 'palavras', S.segredo), 's12: a outra descida: a oitava palavra trocada');
  ok(await solta(), 's12: solta-se outra vez');
  ok(await ate(() => window.__c5parapeito().vao >= 1, null, 90000), 's12: um braseiro só: o vão pequeno se abre');
  ok((await q()).acesos.every(Boolean) && (await page.evaluate(() => window.__mdd.recusas().n)) === n, 's12: sem recusa, e os quatro voltam a arder');
  await vai(S.pulpito.x1 + 1.0 + AX, S.vao.z + AZ, S.pulpito.x1 + AX, S.vao.y + 0.3 + AY, S.vao.z + AZ);
  await page.waitForTimeout(500);
  await foto('vao');
  ok((await aperta('Pegar a folha')) && (await ate(() => window.__c5parapeito().tomada, null, 8000)), 's12: a folha p43');
}
// CINZA FRIA: o achado; um erro (a ordem dos nomes); a ordem do fogo que passou; o vão da folha
async function s14() {
  const { page, i, ate, vai, foto, rastro } = await abre('cinzafria', true);
  const q = () => page.evaluate(() => { const { SALA, casasXYZ, ...r } = window.__c5cinza(); return r; });
  const { S, casas } = await page.evaluate(() => ({ S: window.__c5cinza().SALA, casas: window.__c5cinza().casasXYZ }));
  const P = (id) => S.paradas.find((p) => p.id === id).p;
  // (o jogo começa já no patamar: sai-se de perto, até tudo se apagar, e volta-se)
  await vai(3, -3, -5.9, 2, -10.2, 0);
  await ate(() => { const a = window.__c5cinza().achado; return a.palavra < 0.05 && a.fogo < 0.05; }, null, 20000);
  await vai(-7.6, -10, -5.9, 1.9, -10.2, 1);
  ok(await ate(() => { const a = window.__c5cinza().achado; return a.palavra > 0.8 && a.fogo < 0.1; }, null, 20000), 's14: no patamar, a palavra FOGO acende primeiro');
  ok(await ate(() => window.__c5cinza().achado.fogo > 0.8, null, 20000), 's14: e só então o fogo pega');
  await page.waitForTimeout(400);
  await foto('achado');
  await vai(-6.0, -9.2, 1.2, 0.2, -10.8, 1);
  await page.waitForTimeout(700);
  await foto('entrada');
  // a pé: do patamar ao chão pela escada
  await vai(-6.6, -8.6, -6.6, 1, -3, 1);
  await page.keyboard.down('w');
  ok(await ate(() => window.__mdd.feet() < 0.05, null, 25000), 's14: desce-se a escada a pé');
  await page.keyboard.up('w');
  const risca = async (k, w) => {
    const c = casas[k];
    const pts = w === 'n0' ? desenharAnel(c.S) : desenhar(glifo(w), c.S, c.F);
    await vai(c.c[0], c.c[2] - 1.5, c.c[0], c.c[1], c.c[2]);
    await page.evaluate(() => window.__mdd.tool('chalk'));
    await page.waitForTimeout(450);
    await page.evaluate(([i, c, pts]) => {
      for (const [u, v] of pts) window.__mdd.stroke([window.__mdd.ndc(...window.__mdd.w(i, c.c[0] + c.r[0] * u, c.c[1] + v, c.c[2] + c.r[2] * u))]);
    }, [i, c, pts]);
    return ate(([k, w]) => window.__c5cinza().casas[k] === w, [k, w], 8000);
  };
  // o rastro, seguro pelo eco; depois, o dado de Fogo na tigela
  const mao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 20000);
  const poeRastro = async () => {
    await page.evaluate(() => window.__mdd.tool('die'));
    await mao();
    if (!(await rastro(['S', 'M', 'F'], P, [0.4, -3.2]))) return false;
    await page.waitForTimeout(300);
    await vai(-0.6, -8.8, P('F')[0], 0.2, P('F')[1]);
    await page.keyboard.press('1');
    await page.waitForTimeout(500);
    await page.keyboard.press('g');
    return mao();
  };
  const acende = async () => {
    await mao();
    await page.keyboard.press('3');
    const [x, z, y] = S.frase.tigela;
    await vai(x, z - 1.7, x, y, z);
    await page.waitForTimeout(500);
    await page.evaluate(([x, y, z]) => window.__mdd.drop(x, y + 0.35, z), [x, y, z]);
    return ate(() => window.__c5cinza().fase !== 'quieta', null, 15000);
  };
  const escreve = async (o) => {
    let bem = true;
    for (let k = 0; k < o.length; k++) bem = (await risca(k, o[k])) && bem;
    return bem;
  };
  // a frase sem caminho para a luz: arde, e nada acontece
  ok(await risca(0, 'n3'), 's14: a primeira casa lê TRÊS');
  await page.evaluate(() => window.__mdd.tool('die'));
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await acende(), 's14: o dado de Fogo na tigela: a frase arde');
  ok((await ate(() => window.__c5cinza().fase === 'quieta', null, 20000)) && (await page.evaluate(() => window.__mdd.recusas().n)) === n && (await q()).casas[0] === 'n3', 's14: sem rastro ela se apaga, nada se julga, e o giz fica');
  // o erro
  const M0 = (await q()).marcas;
  ok(await escreve(['n3', 'n1', 'n5', 'n0', 'n4']), 's14: a frase com outra ordem');
  await foto('frase');
  ok(await poeRastro(), 's14: o rastro de SENTENÇA a FOGO, seguro pelo eco');
  await foto('rastro');
  ok(await acende(), 's14: a frase arde');
  ok(await ate(() => window.__c5cinza().fase === 'volta', null, 30000), 's14: a luz chega ao FOGO');
  await vai(-6.0, -9.0, 1.2, 1.2, -10.8, 1);
  await ate(() => window.__c5cinza().fase === 'corre', null, 30000);
  await ate(() => window.__c5cinza().tf > 5.2, null, 60000);
  await foto('corre');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 90000), 's14: as marcas são outras: a Casa recusa');
  ok(await ate((m) => { const e = window.__c5cinza(); return e.fase === 'quieta' && e.marcas === m && e.casas.every((c) => !c); }, M0, 20000), 's14: a cinza de antes volta, e a parede fica limpa');
  ok(!(await page.evaluate(() => window.__mdd.recusas().difere ?? false)), 's14: a sala voltou ao estado do começo');
  await page.waitForTimeout(2500);
  // a resposta
  n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await escreve(S.antes), 's14: a ordem do fogo que passou');
  ok(await poeRastro(), 's14: o rastro outra vez');
  ok(await acende(), 's14: a frase arde');
  ok(await ate(() => window.__c5cinza().resolvida, null, 120000), 's14: o fogo deixa as mesmas marcas: resolvida');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n && (await q()).marcas === M0, 's14: sem recusa');
  ok(await ate(() => window.__c5cinza().porta >= 1, null, 30000), 's14: a porta abre');
  await vai(6.4, S.mundo.saida.z, 8, 1.4, S.mundo.saida.z);
  await foto('porta');
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().x > window.__mdd.w(i, 8.6, 0, 0)[0], i, 25000), 's14: e passa-se por ela, a pé');
  await page.keyboard.up('w');
  // o vão: as seis
  await page.evaluate(() => window.__c5cinzaLimpa());
  ok(await escreve(S.todas[0]), 's14: as seis, na ordem em que nenhuma pedra tapa a lenha');
  ok(await page.evaluate(() => window.__mdd.entao().eco?.ids.join(' ') === 'S M F'), 's14: o eco ainda segura o rastro da porta');
  await page.evaluate(() => window.__mdd.tool('die'));
  ok(await acende(), 's14: a frase arde');
  ok(await ate(() => window.__c5cinza().vao >= 1, null, 120000), 's14: ardem as seis: o vão pequeno se abre');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n, 's14: sem recusa');
  ok(await ate((m) => window.__c5cinza().marcas === m, M0, 20000), 's14: e a cinza de antes volta');
  await vai(S.vao.x, -1.2, S.vao.x, S.vao.y + 0.3, 0);
  await page.waitForTimeout(700);
  await foto('vao');
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a folha', null, 15000), 's14: a folha p44 se alcança');
}
// O ABISMO: pela boca da s12, a pé; a descida (o Escrivão, o Contador, a chegada); a porta do fundo; a volta pela beirada; salvar no meio; o desvio
async function s13() {
  const { page, i: i12, ate, vai: vai12, foto } = await abre('parapeito', true);
  const i = i12 + 1;
  const vai = (x, z, a, b, c, feet) => page.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - feet, Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
  const S12 = await page.evaluate(() => window.__c5parapeito().SALA);
  const [AX, , AZ] = S12.do_abismo;
  const S = await page.evaluate(() => window.__c5abismo.SALA);
  const no = (s) => page.evaluate((s) => { const o = window.__c5abismo.noS(s); return { p: o.p.toArray(), lat: o.lat.toArray(), giro: o.giro }; }, s);
  const onde = () => page.evaluate((i) => { const s = window.__mdd.state(); const o = window.__mdd.w(i, 0, 0, 0); return { x: s.x - o[0], z: s.z - o[2], pes: window.__mdd.feet(), sala: s.room }; }, i);
  await page.evaluate(() => window.__mdd.setFlag('nota5'));
  // antes de a s12 se resolver, a boca não deixa passar; de fora, nada da s13 se vê
  await vai12(8 + AX, 1.6 + AZ, 8 + AX, 1.4, -4 + AZ);
  await page.keyboard.down('w');
  await page.waitForTimeout(2500);
  await page.keyboard.up('w');
  ok((await onde()).sala === i12, 's13: com a boca fechada, não se passa');
  await page.evaluate((i) => window.__mdd.skipRoom(i), i12);
  await page.waitForTimeout(600);
  await vai12(8 + AX, 1.6 + AZ, 8 + AX, 1.4, -4 + AZ);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().room === i, i, 20000), 's13: com a boca aberta, entra-se no abismo a pé');
  await page.keyboard.up('w');
  ok(await ate(() => ['espera', 'olha'].includes(window.__c5abismo.cena().f), null, 8000), 's13: o Escrivão está na primeira curva');
  // sem tocar em mais nada depois de pisar no fundo da calha
  const a = await no(1.2);
  await vai(a.p[0], a.p[2], (await no(4)).p[0], 10.6 + 1, (await no(4)).p[2], 11);
  await page.waitForTimeout(3500);
  await foto('frente');
  await page.keyboard.down('w');
  ok(await ate(() => !!window.__c5abismo.indo(), null, 15000), 's13: quem pisa no fundo da calha escorrega');
  await page.keyboard.up('w');
  const med = await page.evaluate(() => new Promise((fim) => {
    const t0 = performance.now();
    const r = { quadros: 0, voltou: false, perto: 99, yaw: 0 };
    let s0 = 0, y0 = window.__mdd.state().yaw;
    const f = () => {
      const d = window.__c5abismo.indo();
      if (!d || performance.now() - t0 > 90000) return fim({ ...r, s: s0, seg: (performance.now() - t0) / 1000 });
      if (d.s < s0 - 1e-6) r.voltou = true;
      s0 = d.s;
      const c = window.__c5abismo.cena();
      if (c.f === 'vai') r.perto = Math.min(r.perto, c.s - d.s);
      r.quadros++;
      requestAnimationFrame(f);
    };
    f();
  }));
  ok(!med.voltou && med.s > 61, `s13: sem tocar em nada, desce até o fim (${med.s.toFixed(0)} m em ${med.seg.toFixed(0)} s nesta máquina)`);
  ok(med.perto > 2.2, `s13: o Escrivão vai sempre na frente (o mais perto: ${med.perto.toFixed(1)} m)`);
  ok(await ate(() => window.__c5abismo.cena().f === 'fim', null, 15000), 's13: ele e o Contador já se foram');
  await foto('lago');
  let e = await onde();
  ok(Math.abs(e.x) < 4 && Math.abs(e.z + 11) < 2 && e.pes < 2, 's13: e fica-se de pé, junto do lago');
  // a porta do fundo
  await vai(8.4, -12, 12, 1.5, -12, 0);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().room === i + 1, i, 25000), 's13: pela porta do fundo chega-se a pé à Cinza Fria');
  await page.keyboard.up('w');
  await page.evaluate((i) => window.__mdd.placeIn(i + 1, -7.4, -10, Math.PI / 2, 0, 1), i);
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().room === i, i, 25000), 's13: e volta-se dela');
  await page.waitForTimeout(700);
  await page.keyboard.up('w');
  // a volta: de baixo, pelo fundo, não se sobe; pela beirada, sim
  const f1 = await no(65.4);
  const f0 = await no(62.5);
  await vai(f1.p[0], f1.p[2], f0.p[0], f0.p[1] + 1.5, f0.p[2], f1.p[1] + 0.1);
  await page.keyboard.down('w');
  await page.waitForTimeout(3500);
  await page.keyboard.up('w');
  e = await onde();
  ok(!(await page.evaluate(() => window.__c5abismo.indo())) && e.pes < 2.6, 's13: de baixo, pelo fundo da calha, não se sobe');
  // (anda-se pela beirada com o rosto para onde ela vai, de trecho em trecho, sem sair dela)
  let bem = true;
  const m0 = await no(63.4);
  await vai(m0.p[0] + m0.lat[0] * 1.3, m0.p[2] + m0.lat[2] * 1.3, f0.p[0] + f0.lat[0] * 1.3, f0.p[1] + 1.5, f0.p[2] + f0.lat[2] * 1.3, m0.p[1] + 0.72);
  await page.keyboard.down('w');
  for (let s = 61; s >= 0.5 && bem; s -= 1.5) {
    const q = await no(s);
    const alvo = s > 1.6 ? [q.p[0] + q.lat[0] * 1.32, q.p[2] + q.lat[2] * 1.32] : [8, 0.4];
    bem = await page.evaluate(([i, x, z]) => new Promise((fim) => {
      const t0 = performance.now();
      const o = window.__mdd.w(i, 0, 0, 0);
      const f = () => {
        const s = window.__mdd.state();
        const [dx, dz] = [x - (s.x - o[0]), z - (s.z - o[2])];
        if (Math.hypot(dx, dz) < 0.45 || s.room !== i) return fim(true);
        if (window.__c5abismo.indo() || performance.now() - t0 > 12000) return fim(false);
        window.__mdd.look(Math.atan2(-dx, -dz), -0.2);
        requestAnimationFrame(f);
      };
      f();
    }), [i, ...alvo]);
    if (!bem) console.log(`  (parou perto de s = ${s}: ${JSON.stringify(await onde())})`);
  }
  await page.keyboard.up('w');
  ok(bem, 's13: a pé, pela beirada, sobe-se do lago até a boca');
  await vai(8, -0.4, 8, 12.4, 4, 11);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().room === i - 1, i, 15000), 's13: e volta-se à sala da janela');
  await page.keyboard.up('w');
  // o desvio: a tranca pela lousa-painel, um erro e a resposta
  const [tx, ty, tz] = S.desvio.tranca;
  const pes = ty - 1.12;
  const poe = async (quer) => {
    await vai(-11.7, tz, tx, ty, tz, pes);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Tocar a lousa', null, 20000))) return false;
    await page.keyboard.press('e');
    if (!(await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 15000))) return false;
    for (let k = 0; k < 4; k++)
      for (let n = 0; n < 7; n++) {
        const tem = (await page.evaluate(() => window.__c5abismo.tranca().linhas.flat()))[k];
        if (tem === quer[k]) break;
        const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
        await page.mouse.click(x, y);
        if (!(await ate(([k, t]) => window.__c5abismo.tranca().linhas.flat()[k] !== t, [k, tem], 8000))) return false;
      }
    await foto('tranca');
    await page.keyboard.press('e');
    return ate(() => window.__mdd.painel().k === 0, null, 10000);
  };
  const tenta = async () => {
    await vai(-11.7, S.desvio.nicho[2], tx, ty - 0.35, S.desvio.nicho[2], pes);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 15000))) return false;
    await page.keyboard.press('e');
    return true;
  };
  ok(await poe([null, 5, 1, 0]), 's13: as quatro casas da tranca se escrevem na lousa-painel');
  const n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await tenta(), 's13: diante do nicho, a ação é tentar abrir');
  ok((await ate((n) => window.__mdd.recusas().n > n, n, 15000)) && (await ate(() => window.__c5abismo.tranca().linhas.flat().every((x) => x === null), null, 15000)), 's13: trocadas, a Casa recusa e as casas voltam vazias');
  await page.waitForTimeout(2500);
  ok((await poe([1, 0, null, 5])) && (await tenta()), 's13: UM ZERO em cima, CINCO embaixo');
  ok(await ate(() => window.__c5abismo.tranca().aberta, null, 8000), 's13: o nicho se abre');
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema', null, 15000), 's13: e a gema se alcança');
  await foto('gema');
  // salvar no meio: o jogo volta no meio da calha e continua a descer
  const m = await no(33);
  await page.evaluate(([i, x, z, g, y]) => window.__mdd.placeIn(i, x, z, g, 0, y), [i, m.p[0], m.p[2], m.giro, m.p[1]]);
  ok((await ate(() => !!window.__c5abismo.indo(), null, 8000)) && (await ate(() => !window.__c5abismo.indo(), null, 60000)) && (await onde()).pes < 2, 's13: posto no meio da calha (um jogo salvo ali), ele continua a descer e chega');
}
// QUASE SEM SOM: a entrada; o erro (a parede certa e o reflexo fiel a ela); as trocas pela lousa-painel, clicando em cima e no reflexo; a C11 e a gema; a porta
// a resposta da §15, troca por troca: primeiro a linha de cima (pelo nicho x entra o DOIS), depois a do reflexo, só pelo nicho y
export function trocas15(S) {
  const e = comeca(S);
  const de = (h) => Object.keys(h).sort((a, b) => h[b] - h[a]).map(Number);
  const [A, B] = [de(S.lanternas.cima), de(S.lanternas.baixo)];
  const cima = [];
  const baixo = [];
  const faz = (l, a, b) => { l.push([a, b]); troca(e, a, b); };
  A.forEach((n, k) => { if (e.cima[k] !== n) faz(cima, String(k), LUGARES.find((l) => e.cima[l] === n)); });
  for (;;) {
    const errada = B.findIndex((n, k) => e.baixo[k] !== n);
    if (errada < 0) break;
    const vai = B.indexOf(e.baixo.y);
    faz(baixo, 'y', String(vai >= 0 ? vai : errada));
  }
  return { cima, baixo };
}
async function s15() {
  const { page, i, ate, vai, foto, rastro } = await abre('quasesemsom', true);
  const q = () => page.evaluate(() => { const { SALA, ...r } = window.__c5quase(); return r; });
  const S = await page.evaluate(() => window.__c5quase().SALA);
  await vai(-6, -14, 6, 0.4, -12, 1);
  await page.waitForTimeout(900);
  await foto('entrada');
  const E0 = await q();
  ok(E0.ve.cima === E0.cima && E0.ve.baixo === E0.baixo && E0.cima[0] !== E0.baixo[0], 's15: as pedras mostram o começo nos dois mundos');
  // do patamar ao chão, a pé
  await page.evaluate((i) => window.__mdd.placeIn(i, -5.9, -13.6, Math.PI, 0, 1), i);
  await page.keyboard.down('w');
  ok(await ate(() => window.__mdd.feet() < 0.05, null, 25000), 's15: desce-se a escada a pé');
  await page.keyboard.up('w');
  const painel = async () => {
    if (await page.evaluate(() => window.__mdd.painel().on)) return true;
    let pronto = false;
    for (let k = 0; k < 4 && !pronto; k++) {
      await vai(5.0, -12, 7.1, 1.0, -12); // (depois da gema, a cena dela segura o jogador uns segundos)
      pronto = await ate(() => window.__mdd.inv().prompt === 'Tocar a parede', null, 12000);
    }
    if (!pronto) return false;
    await page.keyboard.press('e');
    return ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 15000);
  };
  const sai = async () => {
    if (await page.evaluate(() => window.__mdd.painel().on)) await page.keyboard.press('e');
    return ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__mdd.painel().k === 0, null, 15000);
  };
  // um toque na casa (`re` = na imagem dela, no chão)
  const toca = async (l, re, espera) => {
    if (!(await painel())) return false;
    await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
    const [cx, cy] = await page.evaluate((k) => window.__mdd.painel().tela(k), LUGARES.indexOf(l) + (re ? 7 : 0));
    await page.mouse.click(cx, cy);
    return espera();
  };
  let m = comeca(S);
  const poe = async (ps, re) => {
    for (const [a, b] of ps) {
      if (!(await toca(a, re, () => ate((a) => window.__mdd.troca().marca?.casa === a, a, 12000)))) return false;
      troca(m, a, b);
      const quer = [LUGARES.map((l) => m.cima[l] ?? '_').join(''), LUGARES.map((l) => m.baixo[l] ?? '_').join('')];
      if (!(await toca(b, re, () => ate(([c, d]) => { const e = window.__c5quase(); return e.cima === c && e.baixo === d && e.ve.cima === c && e.ve.baixo === d; }, quer, 12000)))) return false;
    }
    return true;
  };
  const tenta = async () => {
    await sai();
    await vai(-0.2, -20.4, -0.2, 1.4, -22);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Tentar abrir', null, 20000))) return false;
    await page.keyboard.press('e');
    return true;
  };
  await page.evaluate(() => window.__mdd.face(4));
  const R = trocas15(S);
  ok(await poe(R.cima, false), `s15: a linha de cima, pela lousa-painel (${R.cima.map((p) => p.join('↔')).join(' ')})`);
  await foto('painel');
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await tenta(), 's15: «Tentar abrir», só com a parede certa');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 20000), 's15: a Casa recusa');
  ok(await ate(([a, b]) => { const e = window.__c5quase(); return e.cima === a && e.baixo === b && e.ve.cima === a && e.ve.baixo === b; }, [E0.cima, E0.baixo], 20000), 's15: e os dois mundos voltam ao começo');
  ok(!(await page.evaluate(() => window.__mdd.recusas().difere ?? false)), 's15: a sala voltou ao estado do começo');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__mdd.inv().prompt !== undefined);
  await page.waitForTimeout(1500);
  // a gema: o losango em volta da estrela sozinha
  const P = (id) => { const [mx, mz] = S.c11.meio; const k = +id; return [mx + ((k % 3) - 1) * S.c11.passo, mz + (Math.floor(k / 3) - 1) * S.c11.passo]; };
  await vai(-1, -5.4, -1, -3, -5.5);
  await page.waitForTimeout(700);
  await foto('c11');
  ok(await rastro(['1', '3', '7'], P, [-1, -8.4]), 's15: três anéis ligados');
  await page.waitForTimeout(1200);
  ok(!(await q()).nicho.aberto, 's15: o nicho não se abre');
  await page.keyboard.press('g');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
  ok(await rastro(['1', '3', '7', '5', '1'], P, [-1, -8.4]), 's15: o rastro do losango');
  ok(await ate(() => window.__c5quase().nicho.aberto, null, 15000), 's15: VER: o nicho se abre');
  await page.keyboard.press('g');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
  await page.waitForTimeout(2500);
  await vai(-1, -1.5, -1, 1.3, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Pegar a gema', null, 15000), 's15: a gema se alcança');
  await foto('gema');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5quase().nicho.pega, null, 8000), 's15: a gema 3 é do jogador');
  await page.waitForTimeout(6000);
  // a resposta: em cima clicando em cima; o reflexo, clicando no reflexo
  await page.evaluate(() => window.__mdd.face(4));
  m = comeca(S); // (a Casa recusou: a conta do teste volta ao começo com a sala)
  ok(await poe(R.cima, false), 's15: a linha de cima outra vez');
  ok(await poe(R.baixo, true), `s15: a do reflexo, só pelo nicho y, clicando na imagem (${R.baixo.map((p) => p.join('↔')).join(' ')})`);
  await foto('resposta');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await tenta(), 's15: «Tentar abrir»');
  ok(await ate(() => window.__c5quase().porta >= 1, null, 30000), 's15: a porta abre');
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n, 's15: sem recusa');
  await page.evaluate((i) => window.__mdd.placeIn(i, -0.2, -20, 0, 0, 0), i);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().z < window.__mdd.w(i, 0, 0, -22.6)[2], i, 25000), 's15: e passa-se por ela, a pé');
  await page.keyboard.up('w');
}
// CINCO LINHAS: a entrada a pé; uma placa lisa e uma frase errada, que a Casa recusa; a resposta; o altar e a face 6; a porta do oeste, o cartão, o elevador de
// pedra a pé, a tela «continua» no alto, o corredor até a beira, e a volta: o elevador vem buscar
async function s16() {
  const { page, i, ate, vai, foto } = await abre('cincolinhas', true);
  const q = () => page.evaluate(() => { const { SALA, ...r } = window.__c5cinco(); return r; });
  const S = await page.evaluate(() => window.__c5cinco().SALA);
  const F = S.chao;
  const px = (k) => S.placas.x0 + k * S.placas.passo;
  const FACE = { acender: 3, igual: 2, denovo: 1, trocar: 4, seguir: 5 };
  const pes = () => page.evaluate(() => window.__mdd.feet());
  await page.waitForTimeout(600);
  await foto('entrada');
  await page.evaluate((i) => window.__mdd.placeIn(i, 0.8, -1.2, -Math.PI / 2, 0, -2), i);
  await page.keyboard.down('w');
  ok(await ate((f) => window.__mdd.feet() < f + 0.05, F, 25000), 's16: desce-se a escada a pé');
  await page.keyboard.up('w');
  const poe = async (k, w) => {
    await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
    await vai(px(k), S.placas.z + 1.3, px(k), F, S.placas.z, F);
    await page.keyboard.press(String(FACE[w]));
    await page.waitForTimeout(150);
    await page.keyboard.press('g');
    const deu = await ate(([k, w]) => window.__c5cinco().placas.split(' ')[k] === w, [k, w], 12000);
    await page.keyboard.press('g');
    return deu;
  };
  const puxa = async () => {
    await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 12000);
    await vai(S.alavanca[0], S.alavanca[1] + 1.1, 1.6, F + 1.2, -14, F);
    if (!(await ate(() => window.__mdd.inv().prompt === 'Puxar a alavanca', null, 15000))) return false;
    await page.keyboard.press('e');
    return ate(() => window.__c5cinco().fase !== 'quieta', null, 8000);
  };
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  const recusou = async (m) => {
    ok(await ate((n) => window.__mdd.recusas().n > n, n, 60000), m);
    n++;
    ok(await ate(() => { const e = window.__c5cinco(); return e.fase === 'quieta' && !/[a-z]/.test(e.placas) && e.chamas.every((c) => !c); }, null, 20000), 's16: as placas ficam lisas e as chamas se apagam');
    ok(!(await page.evaluate(() => window.__mdd.recusas().difere ?? false)), 's16: a sala voltou ao estado do começo');
    await page.waitForTimeout(2500);
  };
  ok((await poe(0, 'acender')) && (await poe(0, 'igual')) && (await poe(0, 'acender')), 's16: a placa guarda a face de cima, e a última que ficou nela');
  ok(await puxa(), 's16: a alavanca');
  ok(await ate(() => window.__c5cinco().chamas[0] === 1, null, 15000), 's16: ACENDER: uma chama na 1ª linha');
  await recusou('s16: a luz morre na placa lisa: a Casa recusa');
  // a frase quase certa: IGUAL antes de EM VEZ DE
  const quase = [...S.solucao.slice(0, 6), 'igual', 'trocar'];
  let bem = true;
  for (let k = 0; k < 8; k++) bem = (await poe(k, quase[k])) && bem;
  ok(bem, 's16: oito placas escritas');
  ok(await puxa(), 's16: a alavanca');
  await recusou('s16: a frase com as duas últimas trocadas: recusa');
  bem = true;
  for (let k = 0; k < 8; k++) bem = (await poe(k, S.solucao[k])) && bem;
  ok(bem, `s16: a resposta (${S.solucao.join(' ')})`);
  await vai(1.6, -4.4, 2.6, F + 1.0, -11, F);
  await page.waitForTimeout(500);
  await foto('placas');
  ok(await puxa(), 's16: a alavanca');
  await vai(3.4, -8.9, 3.9, F + 1.8, -14, F);
  await ate(() => window.__c5cinco().passo >= 14, null, 30000);
  await foto('corre');
  ok(await ate(() => window.__c5cinco().resolvida, null, 60000), 's16: as cinco linhas são verdade');
  ok((await q()).chamas.join('') === S.pede.join(''), `s16: as chamas dizem ${S.pede.join(' ')}`);
  ok((await page.evaluate(() => window.__mdd.recusas().n)) === n, 's16: sem recusa');
  ok(await ate(() => window.__c5cinco().laje >= 1, null, 20000), 's16: a laje desce');
  // pela porta e pela escada, a pé
  await page.evaluate(([i, f]) => window.__mdd.placeIn(i, 4, -12.6, 0, 0, f), [i, F]);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().z < window.__mdd.w(i, 0, 0, -17.4)[2], i, 25000), 's16: passa-se pela porta, a pé');
  await page.keyboard.up('w');
  await page.evaluate(([i, f]) => window.__mdd.placeIn(i, 3.4, -18, Math.PI / 2, 0, f), [i, F]);
  await page.keyboard.down('w');
  ok(await ate(() => window.__mdd.feet() > -0.05, null, 30000), 's16: sobe-se a escada até o altar');
  await page.keyboard.up('w');
  await vai(-5.9, -11, -8, 0.7, -11, 0);
  ok(await ate(() => window.__c5cinco().altar === 'cracked', null, 30000), 's16: a pedra do altar racha');
  await foto('altar');
  ok(await ate(() => window.__mdd.inv().prompt === 'Empurrar a pedra', null, 20000), 's16: «Empurrar a pedra»');
  await page.keyboard.press('e');
  ok(await ate(() => window.__c5cinco().altar === 'open', null, 30000), 's16: o nicho se abre: a linha 5 e o ATRAVESSAR');
  await page.waitForTimeout(2500);
  await foto('linha5');
  await ate(() => !!window.__mdd.inv().prompt, null, 30000);
  console.log('  (o altar pede: ' + (await page.evaluate(() => window.__mdd.inv().prompt)) + ')');
  // o ritual, até o fim: AGIR sempre que houver o que fazer, e o caderno que se fecha
  const t0 = Date.now();
  while (Date.now() - t0 < 150000 && !(await page.evaluate(() => window.__c5cinco().altar === 'done' && window.__c5cinco().saida >= 1))) {
    const p = await page.evaluate(() => window.__mdd.inv().prompt);
    const livro = await page.evaluate(() => window.__mdd.state().book ?? false);
    if (livro) await page.keyboard.press('j');
    else if (p) await page.keyboard.press('e');
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
  }
  ok((await q()).altar === 'done' && (await page.evaluate(() => window.__mdd.flag?.('atravessar') ?? true)), 's16: o ritual acaba');
  ok(await ate(() => window.__c5cinco().saida >= 1, null, 30000), 's16: a porta do oeste se abre');
  await foto('saida');
  // o elevador, a pé
  await page.evaluate((i) => window.__mdd.placeIn(i, -7.4, -2.75, Math.PI / 2, 0, 0), i);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().x < window.__mdd.w(i, -13.8, 0, 0)[0], i, 30000), 's16: da porta à laje do elevador, a pé');
  await page.keyboard.up('w');
  ok(await ate(() => window.__c5cinco().cabine > 1, null, 20000), 's16: a laje sobe');
  await foto('cabine');
  ok(await ate(() => window.__c5cinco().cabine >= 24, null, 90000), 's16: 24 m acima');
  await page.evaluate((i) => window.__mdd.placeIn(i, -13.9, -1.95, Math.PI / 2, 0, 24), i);
  await page.waitForTimeout(600);
  await foto('emcima');
  await page.keyboard.down('w');
  ok(await ate(() => !!document.querySelector('.done'), null, 30000), 's16: a tela «continua», uma vez');
  await page.keyboard.up('w');
  await page.waitForTimeout(800);
  await foto('continua');
  ok((await pes()) > 23.5, 's16: no alto');
  await page.getByText('Continuar explorando').click();
  ok(await ate(() => !document.querySelector('.done'), null, 10000), 's16: «Continuar explorando»: o jogo segue');
  // o corredor 3→4 (x 74 na planta, 20,2 m a oeste da origem da sala), e por ele à beira, a pé
  const olha = (yaw) => page.evaluate((y) => window.__mdd.look(y, 0), yaw);
  await olha(Math.PI / 2);
  await page.keyboard.down('w');
  ok(await ate((i) => window.__mdd.state().x < window.__mdd.w(i, -20.05, 0, 0)[0], i, 25000), 's16: do elevador ao corredor da beira');
  await page.keyboard.up('w');
  await foto('corredor');
  await olha(Math.PI);
  await page.keyboard.down('w');
  await ate((i) => window.__mdd.state().z > window.__mdd.w(i, 0, 0, -0.4)[2], i, 20000); // (o corredor dobra para o oeste)
  await olha(Math.PI / 2);
  ok(await ate(() => window.__mdd.rooms()[window.__mdd.state().room]?.n.includes('A Beira'), null, 60000), 's16: e chega-se à beira');
  await page.keyboard.up('w');
// e a volta: o elevador, lá no alto, desce para buscar quem espera embaixo
  await page.evaluate((i) => window.__mdd.placeIn(i, -11.2, -2.75, Math.PI / 2, 0, 0), i);
  ok(await ate(() => window.__c5cinco().cabine === 0, null, 90000), 's16: o elevador desce para buscar quem espera embaixo');
}
const FAZ = { pedramolhada: s1, escorregao: s2, frionospes: s3, ferrugem: s5, aguaparada: s6, bocaseca: s7, comlicenca: s8, bemencerado: s9, quemvemla: s11, parapeito: s12, abismo: s13, cinzafria: s14, quasesemsom: s15, cincolinhas: s16 };
if (SO) await FAZ[SO]();
else {
  await Promise.all([s1(), s2()]);
  await s3();
  await Promise.all([s5(), s6()]);
  await s7();
  await s8();
  await s9();
  await s11();
  await s12();
  await s13();
  await s14();
  await s15();
  await s16();
}
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
for (const p of PAGS) { const c = await p.evaluate(() => window.__cont); const G = {}; for (const [, f, n, v] of c) { if (/^step_|crackle/.test(n)) continue; const g = ((G[f] ??= {})[n] ??= [0, 0]); g[0]++; g[1] = Math.max(g[1], v ?? 0); } for (const [f, q] of Object.entries(G)) console.log(f, '|', Object.entries(q).map(([a, b]) => a + ' ' + b[0] + (b[1] ? ' max ' + b[1].toFixed(2) : '')).join(', ')); console.log(JSON.stringify(await p.evaluate(() => { const a = window.__mdd.audio(); return [a.log.slice(-2), a.amb]; })).slice(0, 700)); }
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
