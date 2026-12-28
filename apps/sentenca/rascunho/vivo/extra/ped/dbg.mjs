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
const ate = async (f, ms = 40000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
const face3 = () => p.evaluate(() => window.__mdd.face(3));
const Z0 = await p.evaluate(() => { const r = window.__mdd.state(); return r.room; });
await face3();
// põe o dado na casa `c` da lousa que está em (lado, z): de pé a 1,5 m, de frente
const poe = async (lado, z, c) => {
  const d = 1.5;
  const x = lado < 0 ? -6.5 + d : 6.5 - d;
  const u = ((c % 3) - 1) * 0.42; // à direita de quem lê
  const zz = lado < 0 ? z - u : z + u;
  await p.evaluate(() => window.__mdd.act?.());
  await vai(x, zz, lado < 0 ? Math.PI / 2 : -Math.PI / 2, Math.atan2((1 - Math.floor(c / 3)) * 0.42 - 0.15, d), 3);
  await p.evaluate(() => window.__mdd.put());
};
const anda = async (ms) => { await p.keyboard.down('KeyW'); await p.waitForTimeout(ms); await p.keyboard.up('KeyW'); await p.waitForTimeout(300); };
const onde = () => p.evaluate(() => window.__mdd.state());

await poe(-1,-3.7,1);
for (let k=0;k<5;k++){ console.log(await p.evaluate(()=>{const s=window.__mdd.state(); return JSON.stringify([s.dieState,s.die,s.x,s.y,s.z,window.__fio()]).slice(0,330)})); if(k==1) await p.screenshot({path:'/tmp/claude-0/s/744101831698/scratchpad/ped/dbg.png'}); await p.waitForTimeout(700); }
await b.close();