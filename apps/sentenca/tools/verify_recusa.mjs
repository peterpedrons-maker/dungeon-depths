// A LEI L3 NO MOTOR (DESIGN.md §159; docs/DIFICULDADE.md §6): o erro reseta a sala. Para CADA sala que declara `estado()` (com ?cap2=1, que liga as
// leis novas nos dois capítulos), pede uma recusa da Casa (`__mdd.recusa`, o mesmo caminho do julgamento que falha) e confere:
//  · o escuro chega (a luz cai a quase nada) e a mensagem do reset aparece NA TELA (nenhum aviso a esconde), dizendo só que a Casa recusou;
//  · no escuro a sala inteira volta ao estado do começo (`estado()` igual ao gravado logo depois de montá-la: o `recomecar` não esquece nada);
//  · o dado volta para a mão.
// E, com o capítulo 1 SEM a chave (sem ?cap2=1 e sem ?duro=1): a Lei Pequena erra como sempre errou (a ordem errada apaga no 2º braseiro e os
// braseiros ficam frios; nenhuma recusa), com ações de verdade (andar, mirar, posicionar o dado de Fogo no braseiro); e o fim do capítulo 1 duro
// (DESIGN.md §163: o Claustro, a Memória e o Tribunal) não existe sem a chave.
// Precisa do servidor de desenvolvimento no ar. Uso: node tools/verify_recusa.mjs [--url http://127.0.0.1:5199/]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const URL0 = (() => {
  const i = args.indexOf('--url');
  return i >= 0 ? args[i + 1] : 'http://127.0.0.1:5199/';
})();
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = false;
const check = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fail = true;
};
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
async function open(q) {
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true, peso: true, giz: true, passagem1: true }, burned: {} }));
  });
  await page.goto(`${URL0}?intro=0&titulo=0&splash=0&lang=pt${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  // o vigia: a mensagem visível na tela (não só no texto da página) e o escuro
  await page.evaluate(() => {
    window.__vig = { msg: 0, dark: 0 };
    setInterval(() => {
      const el = [...document.querySelectorAll('.caption b')].find((b) => b.textContent.includes('A Casa recusou'));
      if (el && el.getBoundingClientRect().height > 0) window.__vig.msg++;
      if (window.__mdd.darkLevel() > 0.9) window.__vig.dark++;
    }, 100);
  });
  return { page, erros, ev: (f, a) => page.evaluate(f, a) };
}

// ── 1) todas as salas com estado, com as leis novas ──
{
  const { page, erros, ev } = await open('&cap2=1');
  const rooms = await ev(() => window.__mdd.rooms().map((r) => r.n));
  let n = 0;
  for (let i = 0; i < rooms.length; i++) {
    if ((await ev((i) => window.__mdd.estado(i), i)) === null) continue;
    n++;
    await ev((i) => window.__mdd.goto(i), i);
    await page.waitForTimeout(2500); // (as falas da 1ª visita: o escuro espera a conversa)
    await ev(() => (window.__vig = { msg: 0, dark: 0 }));
    const r0 = (await ev(() => window.__mdd.recusas())).n;
    await ev((i) => window.__mdd.recusa(i), i);
    let r = null;
    for (let k = 0; k < 60; k++) {
      await page.waitForTimeout(150);
      r = await ev(() => window.__mdd.recusas());
      if (r.n > r0 && (await ev(() => window.__mdd.darkLevel())) < 0.3) break;
    }
    const v = await ev(() => window.__vig);
    const st = await ev(() => window.__mdd.state());
    const ok = r.n === r0 + 1 && r.sala === i && !r.difere && v.dark > 0 && v.msg > 0 && st.dieState === 'hand';
    check(ok, `${rooms[i]}: escuro ${v.dark > 0 ? 'sim' : 'NÃO'}, mensagem ${v.msg > 0 ? 'sim' : 'NÃO'}, volta ao começo ${r.difere ? 'NÃO' : 'sim'}, dado na mão ${st.dieState === 'hand' ? 'sim' : 'NÃO'}`);
    if (r.difere) console.log(`    antes ${r.antes}\n    depois ${r.depois}`);
  }
  check(n >= 25, `${n} salas declaram o estado do puzzle (as de puzzle dos dois capítulos)`);
  check(erros.length === 0, `nenhum erro na página${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
  await page.context().close();
}

// ── 2) o capítulo 1 sem a chave fica como era ──
{
  const { page, erros, ev } = await open('');
  const NAME = 'A Lei Pequena';
  const i = (await ev(() => window.__mdd.rooms())).findIndex((r) => r.n.includes(NAME));
  await ev((i) => window.__mdd.goto(i), i);
  await page.waitForTimeout(800);
  await ev((i) => window.__mdd.placeIn(i, 0, -10.0, 0, -0.2, 3.0), i);
  await ev(() => window.__mdd.face(3));
  await page.waitForTimeout(2500);
  const socks = (await ev((n) => window.__fires[n](), NAME)).sock;
  const look = async (p) => {
    const w = await ev((i) => window.__mdd.where(i), i);
    const feet = await ev(() => window.__mdd.feet());
    await ev(([i, y, pp]) => window.__mdd.lookIn(i, y, pp), [i, Math.atan2(-(p[0] - w.x), -(p[2] - w.z)), Math.atan2(p[1] - feet - 1.6, Math.hypot(p[0] - w.x, p[2] - w.z))]);
    await page.waitForTimeout(250);
  };
  const lit = [];
  for (const b of [0, 1]) {
    // andar até perto do braseiro (a tecla W) e posicionar o dado nele (a tecla G: a mira no pé, o encaixe na bacia)
    for (let k = 0; k < 60; k++) {
      const w = await ev((i) => window.__mdd.where(i), i);
      const dx = socks[b][0] * 0.55 - w.x;
      const dz = socks[b][2] + 0.9 - w.z;
      if (Math.hypot(dx, dz) < 0.35) break;
      await ev(([i, y]) => window.__mdd.lookIn(i, y, -0.25), [i, Math.atan2(-dx, -dz)]);
      await page.keyboard.down('w');
      await page.waitForTimeout(Math.min(260, 60 + Math.hypot(dx, dz) * 120));
      await page.keyboard.up('w');
    }
    await look([socks[b][0], 3.02, socks[b][2]]);
    await page.keyboard.press('g');
    for (let k = 0; k < 60 && (await ev(() => window.__mdd.state().dieState)) !== 'hand'; k++) await page.waitForTimeout(150);
    await page.waitForTimeout(1800);
    lit.push(await ev((n) => window.__fires[n](), NAME));
  }
  const r = await ev(() => window.__mdd.recusas());
  check(lit[0].lit[0] && !lit[1].lit.some(Boolean) && lit[1].cold > 0 && r.n === 0, `sem a chave, a Lei Pequena erra como antes: UM acende; DOIS (fora da ordem) apaga tudo e os braseiros ficam frios (${lit[1].cold} s); nenhuma recusa`);
  // (DESIGN.md §163) o fim do capítulo 1 duro só existe com a chave: sem ela, o Claustro, a Memória e o Tribunal são os publicados
  const rooms = (await ev(() => window.__mdd.rooms())).map((r) => r.n);
  const pub = {};
  for (const [n, k] of [['O Claustro do Vento', 'claustro'], ['A Memória da Casa', 'memoria'], ['O Tribunal dos Rumores', 'tribunal']]) {
    const j = rooms.findIndex((r) => r.includes(n));
    await ev((j) => window.__mdd.goto(j), j);
    await page.waitForTimeout(900);
    pub[k] = await ev((n) => window.__fires[n](), n);
  }
  check(pub.claustro.lit.length === 5 && pub.memoria.lit.length === 4 && pub.tribunal.lit.length === 5 && pub.tribunal.lines.length === 0, `sem a chave, o fim do capítulo 1 é o publicado: o Claustro com ${pub.claustro.lit.length} braseiros, a Memória com ${pub.memoria.lit.length}, o Tribunal com ${pub.tribunal.lit.length} e ${pub.tribunal.lines.length} frases acendíveis (com ?duro=1: 6, 7, e 7 boatos que se acendem)`);
  check(erros.length === 0, `nenhum erro na página${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
  await page.context().close();
}
await browser.close();
console.log(fail ? '\nFALHOU' : '\nOK: a recusa da Casa leva toda sala de puzzle ao começo, no escuro, com a mensagem e o dado na mão; sem a chave, o capítulo 1 não mudou.');
process.exit(fail ? 1 : 0);
