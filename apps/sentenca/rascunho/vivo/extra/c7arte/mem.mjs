// a memória na parede: 80 s parado, e depois 40 s a escrever-se nada (texturas, geometrias, heap)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
const c = await p.context().newCDPSession(p); await c.send('Performance.enable');
await p.goto(`http://127.0.0.1:5349/?cap7=1&ir=${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
const { execSync } = await import('node:child_process');
for (let k = 0; k < 7; k++) {
  await p.waitForTimeout(12000);
  const m = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const r = await p.evaluate(() => { const i = window.__mdd.three().renderer.info; return [i.memory.textures, i.memory.geometries, i.programs.length]; });
  const rss = execSync("ps -eo rss,args | grep '[t]ype=' | sort -n | tail -2 | awk '{printf \"%s%s \", int($1/1024), ($0 ~ /renderer/ ? \"R\" : \"G\")}'").toString();
  console.log(k * 12 + 12, 's texturas/geometrias/programas', r.join('/'), 'heap', Math.round(m.JSHeapUsedSize / 1e6), 'rss MB', rss);
}
await b.close();
