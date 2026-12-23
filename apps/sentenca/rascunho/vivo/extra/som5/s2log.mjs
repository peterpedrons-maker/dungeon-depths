// AS SALAS DO CAPÍTULO 5 NO JOGO (?cap5=1): a solução de cada uma posta com o motor de verdade (engine/entao.ts) e a porta que abre; um erro que a
// Casa recusa. PEDE SERVIDOR: npx vite --config vite.nohmr.config.ts --port 5321 --strictPort
// Uso: node tools/verify_c5_jogo.mjs [--url http://127.0.0.1:5321/] [--fotos <pasta>]. A prova de solução única é dos tools/verify_c5_<sala>.mjs.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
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
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const erros = [];
async function abre(ir) {
  const page = await browser.newPage({ viewport: { width: FOTOS ? 640 : 320, height: FOTOS ? 360 : 180 } });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(`${URL0}?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), ir === 'pedramolhada' ? 'Pedra Molhada' : 'Escorregão');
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
  ok(await rastro(S.solucao[0].slice(0,3), P, de), 'x'); await page.waitForTimeout(400); await page.evaluate(() => window.__mdd.entaoEmpurra('b1')); await page.waitForTimeout(700); console.log('LOG nao', (await page.evaluate(() => window.__mdd.audio().log.slice(-5))).join(' ')); await page.keyboard.press('g'); await page.waitForTimeout(500); console.log('LOG apaga', (await page.evaluate(() => window.__mdd.audio().log.slice(-5))).join(' ')); await ate(() => window.__mdd.quiz().why.dieState === 'hand'); await page.waitForTimeout(500);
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
  await foto('aberta'); await page.waitForTimeout(500); console.log('LOG porta s2', (await page.evaluate(() => window.__mdd.audio().log.slice(-26))).join(' '));
}
await s2();
ok(erros.length === 0, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
