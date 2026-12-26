import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const pg = await (await b.newContext({ viewport: { width: 256, height: 144 } })).newPage();
await pg.goto('http://127.0.0.1:5321/?cap6=1&ir=ponte3&titulo=0&splash=0&lang=pt&intro=0', { waitUntil: 'domcontentloaded', timeout: 180000 });
await pg.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__portoes, null, { timeout: 90000 });
await pg.waitForTimeout(3000);
for (const [x, z] of [[-3.7, 0.9], [-4.2, 0.35], [-4.2, -0.55]]) {
  await pg.evaluate(([x, z]) => { const M = window.__mdd; M.placeIn(48, x - 17, z - 44, 0, 0, 0); const w = M.localToWorld(57, -3.7, 18.62, z < -0.1 ? -0.25 : 0.03), s = M.state(); M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), Math.atan2(w[1] - 1.6 - s.y, Math.hypot(w[0] - s.x, w[2] - s.z))); }, [x, z]);
  await pg.waitForTimeout(800);
  console.log(JSON.stringify(await pg.evaluate(() => { const M = window.__mdd; const R = M.three().rooms[48]; const ins = R.inscriptions.filter((i) => i.words.includes('fechar')).map((i) => [i.center.toArray(), i.panels.map((p) => [R.surfaces.includes(p.mesh), p.mesh.visible, p.mesh.layers.mask])]); return [M.aimProbe(), M.state().face, ins, Object.keys(M.painel()), M.pick?.toString().slice(0, 200)]; })));
}
await b.close();
