import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
await p.addInitScript(() => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'alta', shadows: 'medias' })));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${process.env.IRP}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(5000);
const i = await p.evaluate(() => window.__mdd.state().room);
await p.evaluate((n) => window.__mdd.skipRoom(n), i); await p.waitForTimeout(3500);
for (const c of process.argv.slice(2)) { const [x, z, a, y, cc, f] = c.split(',').map(Number);
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, cc, f]);
  await p.waitForTimeout(1200);
  console.log(c, JSON.stringify(await p.evaluate(() => { const T = window.__mdd.three(); const V = T.camera.position.constructor; const luz = []; T.scene.traverse((g) => { if (g.isLight && g.castShadow && g.intensity > 0) luz.push([...g.position.toArray().map((v) => +v.toFixed(1)), +g.intensity.toFixed(1), g.distance]); });
    const n = {}; for (const q of T.rooms) q.group.traverse((o) => { if (o.isMesh && o.castShadow) { let w = o, dentro = false; while (w) { if (w.name === 'pelaPorta') dentro = true; w = w.parent; } const k = q.name + (dentro ? ' cortavel' : ' solta'); n[k] = (n[k] || 0) + 1; } });
    return { cam: T.camera.position.toArray().map((v) => +v.toFixed(1)), luz, n }; })));
}
await b.close();
