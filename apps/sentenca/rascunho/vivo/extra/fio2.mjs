import { createRequire } from 'module';
import { execSync } from 'child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const U = 'http://127.0.0.1:5321/';
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const cx = await b.newContext({ viewport: { width: 640, height: 360 } });
const p = await cx.newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
const abre = async (q) => { await p.goto(U + q); await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play' && window.__fio; } catch { return false; } }, null, { timeout: 100000 }); await p.waitForTimeout(2500); };
const ate = async (f, ms = 15000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
const fio = () => p.evaluate(() => { const f = window.__fio(); return JSON.stringify({ g: f.grade, c: f.caminho, lit: f.lit, used: f.used, solved: f.solved, sec: f.secret, b: f.boards.map((x) => x[2]) }); });
const st = () => p.evaluate(() => { const s = window.__mdd.state(); return [s.room, +s.x.toFixed(2), s.y, +s.z.toFixed(2), s.dieState].join(' '); });
const vai = async (x, z, yaw, pitch, y) => { await p.evaluate((a) => window.__mdd.placeIn(window.__mdd.state().room, ...a), [x, z, yaw, pitch, y]); await p.waitForTimeout(400); };
const mao = () => ate(() => window.__mdd.state().dieState === 'hand', 12000);
const solta = async (x, y, z) => { await mao(); await p.evaluate((a) => window.__mdd.drop(...a), [x, y, z]); };
const bowl = (i) => p.evaluate((i) => window.__fio().bowls[i], i);
const cel = (k, i) => p.evaluate(([k, i]) => window.__fio().cells(k)[i], [k, i]);
const casa = async (k, i) => { const c = await cel(k, i); await solta(c[0] + (k < 2 ? 0.12 : -0.12), c[1], c[2]); };
await abre('?ir=ofiodefogo&titulo=0&intro=0&splash=0&aviso=0&lang=pt');
const FASE = process.argv[2] ?? 'tudo';
await p.evaluate(() => window.__mdd.face(3));
// 1: arremessos de verdade do balcão num braseiro (mira na mão)
await vai(-0.6, -7.0, 0, 0, 3);
let melhor = null;
for (const pit of [-0.05, -0.15, -0.25, -0.35, -0.45]) { await mao(); await vai(1.8, -7.05, 0, pit, 3); const a = await fio(); await p.evaluate(() => window.__mdd.act()); await p.waitForTimeout(1800); const f = await fio(); console.log('arremesso do balcão pitch', pit, f); if (JSON.parse(f).lit.length) { melhor = pit; break; } }
await p.evaluate(() => window.__mdd.reset()); await p.waitForTimeout(800);
// 2: porta resolvida do balcão antes das lousas
await vai(0, -5, 0, 0, 3);
for (const i of [2, 6]) { const w = await bowl(i); await solta(w[0], w[1] + 0.35, w[2]); await p.waitForTimeout(1500); }
console.log('porta resolvida do balcão:', await ate(() => window.__fio().solved), await fio());
await casa(0, 1); console.log(' lousa1', await ate(() => window.__fio().caminho[0] === 1));
await casa(1, 4); console.log(' lousa2', await ate(() => window.__fio().caminho[1] === 1));
await casa(2, 1); console.log(' lousa3 e grade', await ate(() => window.__fio().grade === 1), await fio());
// 3: S10 antes das lousas
await p.evaluate(() => window.__mdd.reset()); await p.waitForTimeout(800);
await vai(-3, -5, 0, 0, 3);
const s = await p.evaluate(() => window.__fio().sock); await solta(s[0], s[1] + 0.1, s[2]); console.log('S10 aceso', await ate(() => window.__fio().secret));
{ const w = await bowl(2); await solta(w[0], w[1] + 0.35, w[2]); } await p.waitForTimeout(6000); console.log(' nicho abriu (segredo desliga, chão limpo):', await fio());
await mao();
// S10 errado -> recusa no balcão com a grade fechada
await solta(s[0], s[1] + 0.1, s[2]); await ate(() => window.__fio().secret);
{ const w = await bowl(0); await solta(w[0], w[1] + 0.35, w[2]); } await p.waitForTimeout(9000); console.log(' S10 errado, recusa:', await fio(), await st());
await casa(0, 1); console.log(' lousa1 depois da recusa', await ate(() => window.__fio().caminho[0] === 1));
// 4: dado atrás da grade / na escada / na verga / no vão enquanto a grade desce
await p.evaluate(() => window.__mdd.reset()); await p.waitForTimeout(800); await vai(5.7, -6, 0, 0, 3);
for (const q of [[5.7, 3.4, -7.95], [5.7, 1.2, -11], [5.7, 5.7, -7.48], [5.7, 3.5, -7.48], [3, 0.5, -8]]) { await solta(...q); await p.waitForTimeout(300); const r = await mao(); console.log('dado em', q.join(), 'volta:', r); }
await vai(5.7, -7.06, 0, -0.1, 3); await p.evaluate(() => window.__mdd.act()); await p.waitForTimeout(500);
console.log('colado na grade, arremesso: z local máx', await p.evaluate(() => JSON.stringify(window.__mdd.state().die)), 'volta', await mao());
// 5: dentro do vão da grade fechada (salvo ali)
for (const z of [-7.42, -7.55, -7.8, -8.1]) { await vai(5.7, z, 0, 0, 3); await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW'); await p.waitForTimeout(2500); console.log('começa em z', z, '->', await st(), await fio()); await p.evaluate(() => window.__mdd.reset()); await p.waitForTimeout(600); }
// 6: salvos
await p.evaluate(() => window.__mdd.save()); await p.waitForTimeout(1500);
console.log('chaves', await p.evaluate(() => JSON.stringify(Object.keys(localStorage))), await p.evaluate(() => (localStorage['mdd-slot1-meta'] || '').replace(/"thumb":"[^"]*"/, '')));
await b.close();
