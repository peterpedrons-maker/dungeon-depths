import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=malcontado&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6vista && window.__c6conta, null, { timeout: 240000 });
await p.waitForTimeout(12000);
const onde = () => p.evaluate(() => { const s = window.__mdd.state(); return `${window.__mdd.rooms()[s.room]?.n} x ${s.x.toFixed(1)} y ${(window.__mdd.feet?.() ?? 0)} z ${s.z.toFixed(1)}`; });
const anda = async (rot, sala, x, z, a, c, f, seg) => {
  await p.evaluate(([sala, x, z, a, c, f]) => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith(sala)); window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), 0, f); }, [sala, x, z, a, c, f]);
  await p.waitForTimeout(500);
  console.log(rot, 'de', await onde());
  await p.keyboard.down('w');
  for (let k = 0; k < seg; k++) { await p.waitForTimeout(1500); console.log('   ', await onde()); }
  await p.keyboard.up('w');
};
await anda('s10 para trás (até a porta fechada da s9)', 'Mal Contado', 7, -10, 20, -10, 1, 4);
await anda('s9 para trás (até a s8)', 'Vista Cansada', -2, -17, -2, -40, 2, 6);
await anda('s8 para a frente (pela saída)', 'Lá no Fundo', 6.5, -1.3, 6.5, 8, 0, 5);
await b.close(); console.log('fim');
