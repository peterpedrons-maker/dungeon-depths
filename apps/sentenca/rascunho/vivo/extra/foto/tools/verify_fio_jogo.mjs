// «O Fio de Fogo» JOGADA (DESIGN.md §322): as três lousas do balcão são um caminho, e a grade da escada só afunda com as três escritas.
// Confere: as lousas 2 e 3 dormem até o fogo da anterior chegar; a grade segura quem anda contra ela e deixa passar depois; a Casa recusar no chão não
// fecha a grade; recomeçar a sala fecha; e quem já está lá embaixo (um salvo de antes) não fica preso.
// Uso: node tools/verify_fio_jogo.mjs [http://127.0.0.1:5321/] [pasta das fotos]
import { createRequire } from 'module';
import { execSync } from 'child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const U = process.argv[2] ?? 'http://127.0.0.1:5321/';
const FOTOS = process.argv[3];
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true })).newPage();
let ok = true;
const check = (c, m) => (console.log(`  ${c ? '✓' : '✗'} ${m}`), (ok = ok && !!c));
p.on('pageerror', (e) => check(false, 'erro na página: ' + e.message));
await p.goto(`${U}?ir=ofiodefogo&titulo=0&intro=0&splash=0&aviso=0&lang=pt`);
await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play' && window.__fio; } catch { return false; } }, null, { timeout: 100000 });
await p.waitForTimeout(2500);
const fio = () => p.evaluate(() => window.__fio());
const vai = async (x, z, yaw, pitch, y) => { await p.evaluate((a) => window.__mdd.placeIn(window.__mdd.state().room, ...a), [x, z, yaw, pitch, y]); await p.waitForTimeout(500); };
const foto = async (n) => FOTOS && p.screenshot({ path: `${FOTOS}/fio_${n}.png` });
const ate = async (f, ms = 15000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
const face3 = () => p.evaluate(() => window.__mdd.face(3));
await face3();
const naMao = async () => {
  if ((await p.evaluate(() => window.__mdd.state().dieState)) !== 'hand') await p.evaluate(() => window.__mdd.act()); // (chamar de volta)
  await ate(() => window.__mdd.state().dieState === 'hand', 8000);
};
// põe o dado na casa `c` da lousa que está em (lado, z): de pé a 1,5 m, de frente
const poe = async (lado, z, c) => {
  const d = 1.5;
  const x = lado < 0 ? -6.5 + d : 6.5 - d;
  const u = ((c % 3) - 1) * 0.42; // à direita de quem lê
  const zz = lado < 0 ? z - u : z + u;
  await naMao();
  await vai(x, zz, lado < 0 ? Math.PI / 2 : -Math.PI / 2, Math.atan2((1 - Math.floor(c / 3)) * 0.42 - 0.15, d), 3);
  await p.evaluate(() => window.__mdd.put());
};
const anda = async (ms) => { await p.keyboard.down('KeyW'); await p.waitForTimeout(ms); await p.keyboard.up('KeyW'); await p.waitForTimeout(300); };
const onde = () => p.evaluate(() => window.__mdd.state());
let s = await fio();
check(s.grade === 0 && s.caminho.every((v) => v === 0), 'começo: a grade fechada e nenhum fogo no caminho');
await vai(5.75, -6.5, 0, -0.2, 3);
await foto('grade');
const a0 = await onde();
await anda(2500);
const a1 = await onde();
console.log('   ', JSON.stringify(a0).slice(0, 200), JSON.stringify(a1).slice(0, 200));
await poe(1, -5.3, 1);
await p.waitForTimeout(3000);
check((await fio()).boards[2][0].length === 0, 'a 3ª lousa dorme: o dado de Fogo nela não acende nada');
await poe(-1, -3.7, 1);
check(await ate(() => window.__fio().boards[0][2]), 'a 1ª lousa: o de cima acende o de baixo, e fica acesa');
await vai(-3.2, -4.4, 1.3, -0.2, 3);
await foto('caminho1');
check(await ate(() => window.__fio().caminho[0] === 1), 'o fogo chega à 2ª lousa');
await poe(-1, -5.9, 4);
check(await ate(() => window.__fio().boards[1][2]), 'a 2ª lousa: o do meio escreve TRÊS');
await vai(0, -3.6, -0.3, -0.35, 3);
await p.waitForTimeout(600);
await foto('caminho2');
check(await ate(() => window.__fio().caminho[1] === 1), 'o fogo atravessa o balcão até a 3ª lousa');
await poe(1, -5.3, 1);
check(await ate(() => window.__fio().boards[2][2]), 'a 3ª lousa: ACENDER');
await vai(3.6, -4.6, -0.95, -0.15, 3);
await foto('caminho3');
check(await ate(() => window.__fio().grade === 1), 'o fogo acende o lampião e a grade afunda');
await foto('aberta');
await vai(5.75, -6.5, 0, -0.2, 3);
await anda(3500);
const a2 = await onde();
console.log('   ', JSON.stringify(a2).slice(0, 200));
const alt = (o) => o.feet ?? o.y ?? o.pos?.y ?? o.pos?.[1];
check(alt(a1) > alt(a2) + 1, `a grade segurou antes (${(+alt(a1)).toFixed(2)}) e agora a escada desce (${(+alt(a2)).toFixed(2)})`);
await p.evaluate(() => window.__mdd.recusa(window.__mdd.state().room));
await p.waitForTimeout(4500);
check((await fio()).grade === 1, 'a Casa recusa no chão: a grade continua aberta');
await vai(0, 1, 0, 0, 0);
await p.evaluate(() => window.__mdd.reset?.());
await p.waitForTimeout(2500);
s = await fio();
check(s.grade === 0 && !s.boards.some((q) => q[2]), 'recomeçar a sala: tudo fecha e apaga');
await vai(0, -14, 0, 0, 0);
check(await ate(() => window.__fio().grade === 1, 5000), 'quem já está no chão de baixo com a sala por resolver: a grade não o prende');
await b.close();
console.log(ok ? '\nOK: as três lousas abrem o caminho, e ninguém fica preso.' : '\nFALHOU.');
process.exit(ok ? 0 : 1);
