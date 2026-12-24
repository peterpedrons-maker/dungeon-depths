// Verifica O DESLIZAR NO JOGO (src/scene/engine/entao.ts), na sala de teste (?vitrine=entao), com o teclado e a mira de verdade. PEDE SERVIDOR:
//   npx vite --config vite.nohmr.config.ts --port 5321 --strictPort   e   node tools/verify_entao_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>]
// (só no desenvolvimento: usa `__mdd` e `__lab`). A regra em si é conferida sem navegador por tools/verify_entao.mjs.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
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
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const erros = [];
// as duas partes correm ao mesmo tempo, cada uma na sua página
async function abre() {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, giz: true, caderno: true, fogo: true, peso: true, eco: true, troca: true, deslizar: true, passagem1: true }, burned: {} }));
  });
  await page.goto(`${URL0}?vitrine=entao&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__lab && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(800);
  const ent = () => page.evaluate(() => window.__mdd.entao());
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const tecla = (k) => page.keyboard.press(k);
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/entao_${n}.png` });
  // o jogador em (x, z), olhando para o ponto (a, b, c) da sala
  const EYE = await page.evaluate(() => window.__mdd.EYE ?? 1.6);
  const vai = (x, z, a, b, c) =>
    page.evaluate(
      ([x, z, a, b, c, eye]) => {
        const d = Math.hypot(a - x, c - z);
        window.__mdd.placeIn(0, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - eye, d));
      },
      [x, z, a, b, c, EYE],
    );
  const ids = async () => (await ent()).dado?.ids.join(' ') ?? '';

  return { page, ent, ate, tecla, foto, vai, ids };
}
async function parte1() {
  const { ent, ate, tecla, foto, vai, ids, page } = await abre();
  // 1. posto numa parada, fica
  await tecla('5');
  await vai(-4, -2.2, -4, 0, -3.8);
  await page.waitForTimeout(400);
  await tecla('g');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join() === 'L'), 'o dado posto na parada L assenta nela e começa o rastro');
  const T0 = (await ent()).T;
  await ate((t) => window.__mdd.entao().T > t + 2.6, T0);
  ok((await ids()) === 'L', 'e fica: o recolher automático (1,8 s) não o leva');

  // 2. o empurrão pela mira
  await vai(-4, -2.2, 0, 0.1, -4);
  ok(await ate(() => window.__mdd.entao().mira === 'M'), 'a mira no marco M o escolhe');
  ok(await ate(() => window.__mdd.inv().prompt === 'Empurrar'), 'e mostra o aviso «Empurrar»');
  await foto('mira');
  await tecla('e');
  await ate(() => !!window.__mdd.entao().deslizando);
  await foto('desliza');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M'), 'E: o dado desliza até M');
  let e = await ent();
  ok(Math.abs(e.dado.ds[0] - Math.hypot(4, 0.2)) < 0.02, `o trecho mede ${e.dado.ds[0]} m`);

  // 3. por baixo da grade
  await vai(1.2, -4.6, 0, 0.1, -11.2);
  ok(await ate(() => window.__mdd.entao().mira === 'B'), 'através da grade, a mira acha a parada do braseiro');
  await tecla('e');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M B'), 'o dado passa pela fresta da grade');
  await foto('rastro');

  // 4. a cadeia: a alavanca, e o braseiro longe
  const t1 = await page.evaluate(() => {
    window.__lab.puxa();
    return window.__mdd.entao().T;
  });
  await ate((t) => window.__mdd.entao().T > t + 1.0, t1);
  await foto('pulso');
  ok((await ent()).disparos === 0, 'o pulso corre (nada disparou ainda)');
  ok(await ate(() => window.__mdd.entao().paradas.B.ligada === true), 'puxar a alavanca acende o braseiro do outro lado');
  const dt = (await ent()).T - t1;
  const esperado = (Math.hypot(4, 0.2) + 7.2) / 2.5;
  ok(dt > esperado - 0.05 && dt < esperado + 0.6, `no tempo do rastro: ${dt.toFixed(2)} s (a conta: ${esperado.toFixed(2)} s)`);
  await foto('aceso');

  // 5. recolher apaga
  await vai(1.2, -4.6, 5, 1.5, -4);
  await page.waitForTimeout(400);
  await tecla('e');
  ok(await ate(() => window.__mdd.entao().dado === null), 'sem mira numa parada, E recolhe e o rastro se apaga');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');

}
async function parte2() {
  const { ent, ate, tecla, foto, vai, ids, page } = await abre();
  // 6. o bloco no caminho
  await tecla('5');
  await vai(-4, -2.2, -4, 0, -3.8);
  await page.waitForTimeout(400);
  await tecla('g');
  await ate(() => window.__mdd.entao().dado?.ids.join() === 'L');
  await page.evaluate(() => window.__mdd.entaoEmpurra('N'));
  await page.waitForTimeout(500);
  ok((await ids()) === 'L', 'com um bloco no caminho, o dado não sai');
  ok(await page.evaluate(() => window.__mdd.entaoEmpurra('P')), 'empurrado para P, que fica atrás de M...');
  ok(await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M'), '...para em M, a primeira do caminho');

  // 7. o eco segura o rastro; o laço
  await page.evaluate(() => window.__mdd.entaoEmpurra('P'));
  await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M P');
  await page.evaluate(() => window.__mdd.entaoEmpurra('M'));
  await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M P M');
  await page.evaluate(() => window.__mdd.entaoEmpurra('P'));
  await ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'L M P M P');
  await tecla('1');
  await vai(1.2, -3, 5, 1.5, -4);
  await page.waitForTimeout(400);
  await tecla('e');
  ok(await ate(() => window.__mdd.entao().eco?.ids.join(' ') === 'L M P M P' && window.__mdd.entao().dado === null), 'recolhido com o DE NOVO na mão, o eco segura o rastro inteiro');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const d0 = (await ent()).disparos;
  const t2 = await page.evaluate(() => {
    window.__lab.bate();
    return window.__mdd.entao().T;
  });
  await ate((t) => window.__mdd.entao().T > t + 10, t2, 60000);
  await foto('laco');
  const d1 = (await ent()).disparos;
  ok(d1 - d0 >= 3 && d1 - d0 <= 5, `P volta nela mesma por M: um relógio (${d1 - d0} baques em 10 s; a volta tem 2,4 s)`);

  // 8. a placa com peso segura
  await tecla('2');
  await vai(3, -2.2, 3, 0, -4);
  await page.waitForTimeout(400);
  await tecla('g');
  await ate(() => window.__mdd.entao().paradas.P.ligada === true);
  const T3 = (await ent()).T;
  await ate((t) => window.__mdd.entao().T > t + 4, T3);
  const d2 = (await ent()).disparos;
  await ate((t) => window.__mdd.entao().T > t + 8, T3);
  ok((await ent()).disparos === d2, 'com o Peso na placa, a cadeia para nela');
  await tecla('r');
  ok(await ate(() => !window.__mdd.entao().eco && window.__mdd.entao().disparos === 0), 'recomeçar a sala apaga tudo');
}
await Promise.all([parte1(), parte2()]);
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
