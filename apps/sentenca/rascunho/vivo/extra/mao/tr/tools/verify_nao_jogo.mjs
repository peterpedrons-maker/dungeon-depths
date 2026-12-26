// Verifica O ATRAVESSAR NO JOGO (src/scene/engine/nao.ts), na sala de teste (?vitrine=nao), com o teclado, a mira e o arremesso de verdade. PEDE SERVIDOR:
//   npx vite --config vite.nohmr.config.ts --port 5321 --strictPort   e   node tools/verify_nao_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>]
// (só no desenvolvimento: usa `__mdd`, `__nao` e `__lab`). A regra em si é conferida sem navegador por tools/verify_nao.mjs.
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
async function abre() {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, giz: true, caderno: true, fogo: true, peso: true, eco: true, troca: true, deslizar: true, atravessar: true, passagem1: true }, burned: {} }));
  });
  await page.goto(`${URL0}?vitrine=nao&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__nao && window.__lab && window.__mdd?.boot().mode === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  const ate = (f, arg, ms = 30000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
  const vai = (x, z, a, b, c) => page.evaluate(([x, z, a, b, c]) => window.__mdd.placeIn(0, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6, Math.hypot(a - x, c - z))), [x, z, a, b, c]);
  const naMao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
  const nao = () => page.evaluate(() => window.__nao());
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/nao_${n}.png` });
  // arremessa a face `f` de (x, z) para o ponto
  const atira = async (f, x, z, a, b, c) => {
    await naMao();
    await vai(x, z, a, b, c);
    await page.keyboard.press(String(f));
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__mdd.act());
  };
  // recolhe com a face `f` na mão, olhando para longe das coisas
  const recolhe = async (f) => {
    await page.keyboard.press(String(f));
    await page.waitForTimeout(250);
    await page.evaluate(() => window.__mdd.act());
    return naMao();
  };
  const riscado = (id) => ate((id) => window.__nao().dado?.id === id, id, 12000);
  const est = (id) => page.evaluate((id) => window.__nao().estados[0]?.coisas[id] ?? 'e', id);
  return { page, ate, vai, naMao, nao, foto, atira, recolhe, riscado, est };
}
async function parte1() {
  const { page, ate, vai, nao, foto, atira, recolhe, riscado, est } = await abre();
  // 1. arremessado na frase: crava, e ela não é
  await atira(6, -4, -2.6, -4, 1.4, -6);
  ok(await riscado('frase'), 'arremessado, o dado se crava na lâmina com frase');
  ok(await ate(() => window.__lab.frase() === false), 'e ela deixa de ser');
  const T = await page.evaluate(() => performance.now());
  await page.waitForTimeout(4000);
  ok((await nao()).dado?.id === 'frase', `cravado, ele não volta sozinho para a mão (${Math.round((await page.evaluate(() => performance.now())) - T) / 1000} s)`);
  await foto('cravado');
  // 2. atravessar andando, com a tecla (e na lisa, ao lado, não)
  const anda = async (x) => {
    await vai(x, -4.8, x, 1.6, -9);
    const z0 = await page.evaluate(() => window.__mdd.state().z);
    await page.keyboard.down('w');
    await page.waitForTimeout(2000);
    await page.keyboard.up('w');
    return z0 - (await page.evaluate(() => window.__mdd.state().z));
  };
  const [pela, contra] = [await anda(-4), await anda(4)];
  ok(pela > 2, `andando, o jogador passa pela lâmina riscada (${pela.toFixed(1)} m)`);
  ok(contra < 0.95, `e não pela lisa (${contra.toFixed(1)} m: para nela)`);
  // 3. parado dentro dela, recolhido o dado, ela espera
  await vai(-4, -6, -4, 1.6, -9);
  await recolhe(6);
  ok((await est('frase')) === 'espera', 'com o jogador dentro, recolhido o dado, ela espera');
  await foto('espera');
  await vai(-4, -8, -4, 1.6, -9);
  ok(await ate(() => window.__lab.frase() === true), 'saindo dele, ela volta a ser');
  // 4. a confirmada e a lisa: quica
  await atira(6, 0, -2.6, 0, 1.4, -6);
  await ate(() => window.__nao().quica > 0, null, 8000);
  await page.waitForTimeout(1500);
  let n = await nao();
  ok(n.quica > 0 && !n.dado, 'na CONFIRMADA o dado quica');
  const q = n.quica;
  await atira(6, 4, -2.6, 4, 1.4, -6);
  await page.waitForTimeout(3500);
  n = await nao();
  ok(!n.dado && n.quica === q && !n.estados.length, 'na lisa, também, e sem faísca: não há o que riscar');
  // 5. posto com a mão (G)
  await ate(() => window.__mdd.quiz().why.dieState === 'hand');
  await vai(-4, -4.6, -4, 1.4, -6);
  await page.keyboard.press('6');
  await page.waitForTimeout(500);
  await page.keyboard.press('g');
  ok(await riscado('frase'), 'posto com a mão (G) na lâmina, crava também');
  await recolhe(6);
  ok(await ate(() => window.__lab.frase() === true), 'recolhido, ela volta a ser');
}
async function parte2() {
  const { page, ate, vai, nao, foto, atira, recolhe, riscado, est } = await abre();
  // 6. o peso de uma pedra (o efeito de uma face)
  ok(await page.evaluate(() => window.__lab.placa()), 'a pedra segura a placa embaixo');
  await atira(6, 4, -7.4, 4, 0.6, -10);
  ok((await riscado('peso')) && (await ate(() => window.__lab.placa() === false)), 'riscada, ela não pesa: a placa sobe');
  // 7. o eco segura a riscada; o dado risca outra
  await recolhe(1);
  ok(await ate(() => window.__nao().eco?.id === 'peso' && !window.__lab.placa()), 'recolhido com o DE NOVO na mão, o eco segura a riscada');
  await foto('eco');
  await atira(6, -4, -8.4, -4, 1.4, -6);
  ok(await riscado('frase'), 'e o dado risca outra coisa');
  ok((await est('peso')) === 'nao' && (await est('frase')) === 'nao', 'as duas não são, ao mesmo tempo');
  await recolhe(6);
  ok(await ate(() => window.__lab.frase() === true && !window.__lab.placa()), 'o dado volta, a do eco fica');
  // 8. negar o eco: ele não faz, sem se desfazer
  const e = await page.evaluate(() => window.__mdd.nao && window.__nao().eco);
  ok(!!e, 'o eco está no lugar');
  await atira(6, 4, -7.4, 4, 0.7, -9.6);
  ok(await riscado('_eco'), 'o dado se crava no eco');
  ok(await ate(() => window.__lab.placa() === true), 'o eco riscado não risca: a pedra pesa de novo');
  await recolhe(6);
  ok(await ate(() => window.__lab.placa() === false), 'tirado o dado, o eco volta a riscar');
  // 9. o que caiu, fica: a pedra segura a lâmina aberta
  await atira(6, -4, -2.8, -4, 3.3, -6);
  ok(await riscado('prateleira'), 'o dado se crava na prateleira, no alto');
  ok(await ate(() => window.__lab.pedra() < 3.05), 'a pedra desce para cima da lâmina');
  await recolhe(6);
  ok(await page.evaluate(() => window.__lab.pedra() < 3.05), 'recolhido o dado, a prateleira volta e a pedra não sobe');
  await atira(6, -4, -2.6, -4, 1.4, -6);
  await riscado('frase');
  ok(await ate(() => window.__lab.pedra() < 0.05), 'riscada a lâmina, a pedra cai no vão dela');
  await recolhe(6);
  await page.waitForTimeout(1200);
  ok((await est('frase')) === 'espera' && !(await page.evaluate(() => window.__lab.frase())), 'e, com a pedra dentro, a lâmina não volta');
  await foto('pedra');
  // 10. o fogo riscado apaga e não acende; e volta como estava
  await page.evaluate(() => window.__lab.braz.light(true, true));
  await atira(6, -4, -8.4, -4, 1.25, -11);
  ok((await riscado('fogo')) && (await ate(() => !window.__lab.braz.lit)), 'o fogo riscado apaga');
  await recolhe(6);
  ok(await ate(() => window.__lab.braz.lit), 'recolhido o dado, ele arde de novo');
  // 11. a recusa leva tudo
  await atira(6, 0, -8, 4, 0.6, -10);
  await vai(0, -12.6, 0, 1.3, -14);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  ok(await ate(() => { const n = window.__nao(); return !n.dado && !n.eco && !n.estados.length && window.__lab.frase() && window.__lab.placa(); }), 'a recusa: nada mais está riscado, e tudo volta ao lugar');
}
await Promise.all([parte1(), parte2()]);
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
