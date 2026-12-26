import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const { PNG } = (() => { try { return createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('pngjs'); } catch { return {}; } })();
import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=passocurto&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(2500);
await p.evaluate(() => window.__mdd.noHud(true));
await p.addStyleTag({ content: '#root *{visibility:hidden!important} #root canvas{visibility:visible!important}' });
console.log(await p.evaluate(() => { const T = window.__mdd.three(); const i = window.__mdd.state().room; T.rooms[i].skip(); window.__P = []; window.__G = T.rooms[i + 1].group; window.__G.traverse((o) => { if (o.isMesh && o.material.uniforms?.uAt) window.__P.push(o); }); return [T.rooms[i + 1].name, window.__P.length]; }));
await p.waitForTimeout(3000);
const POSES = [[2, -10, 1, 1.5, -13],[5.6, -10.9, 3.5, 1.45, -13]];

const px = async (x, y) => { const s = (await p.screenshot({ clip: { x, y, width: 3, height: 3 }, timeout: 120000 })).toString('base64'); return s; };
for (const [n, [x, z, a, y, c], alvo] of [['linha', POSES[0], [625, 215]], ['ponto', POSES[1], [919, 159]]]) {
  await p.evaluate(([x, z, a, y, c]) => { const m = window.__mdd; m.placeIn(m.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0); }, [x, z, a, y, c]);
  await p.waitForTimeout(1200);
  // o pixel na tela: lê-se da imagem inteira, no navegador
  const le = async () => { const u = 'data:image/png;base64,' + (await p.screenshot({ timeout: 120000 })).toString('base64'); return p.evaluate(async ([u, A]) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 960; c.height = 540; const g = c.getContext('2d'); g.drawImage(i, 0, 0); let m = 255; const d = g.getImageData(A[0] - 7, A[1] - 7, 15, 15).data; for (let k = 0; k < d.length; k += 4) m = Math.min(m, d[k]); return m; }, [u, alvo]); };
  console.log(n, 'antes', await le());
  const N = await p.evaluate(() => { window.__K = window.__G.children.filter((o) => o.visible); return window.__K.length; });
  let [a0, b0] = [0, N];
  await p.evaluate(() => window.__K.forEach((o) => (o.visible = false))); await p.waitForTimeout(500);
  console.log('tudo escondido', await le(), N);
  while (b0 - a0 > 1) {
    const m = (a0 + b0) >> 1;
    await p.evaluate(([a, m]) => window.__K.forEach((o, i) => (o.visible = i >= a && i < m)), [a0, m]); await p.waitForTimeout(500);
    const v = await le();
    if (v < 90) b0 = m; else a0 = m;
  }
  await p.evaluate((a) => window.__K.forEach((o, i) => (o.visible = i === a)), a0); await p.waitForTimeout(500);
  console.log(n, a0, await le(), await p.evaluate((a) => { const o = window.__K[a]; const G = o.geometry; G?.computeBoundingBox?.(); return [o.type, o.material?.type, G?.attributes.position.count, JSON.stringify(G?.boundingBox), JSON.stringify(o.material?.userData)]; }, a0));
  await p.evaluate(() => window.__K.forEach((o) => (o.visible = true)));
}
await b.close();
