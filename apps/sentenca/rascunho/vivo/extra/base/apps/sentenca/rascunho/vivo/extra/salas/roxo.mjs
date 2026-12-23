// a mancha roxa: aparece com o jogo como é (sem esconder nada)? e que objeto a desenha?
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); page.on('pageerror', (e) => console.log('ERRO', e.message));
const ev = (f, a) => page.evaluate(f, a), w = (ms) => page.waitForTimeout(ms);
await page.goto('http://127.0.0.1:5317/?cap4=1&ir=quatrolinhas&splash=0&titulo=0&intro=0&lang=pt', { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 240000 });
await w(2000);
const [x, y, z, tx, ty, tz] = [-5.4, -8, -18.6, -8.2, -6.9, -19.9];
await ev(([x, y, z, yaw, p]) => { const i = window.__mdd.state().room; const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z))]);
await w(1500); console.log(JSON.stringify(await ev(() => window.__mdd.state())));
await page.screenshot({ path: 'jogo/roxo_1_jogo.png', timeout: 90000 });
await ev(() => { const t = window.__mdd.three(), r = t.renderer, o = r.render.bind(r); window.__volta = () => { r.render = o; }; window.__cenas = new Set(); r.render = (s, c) => { window.__cenas.add(s.uuid + ' ' + c.type + ' ' + (s === t.scene)); if (s !== t.scene && c.isPerspectiveCamera) return; o(s, c); }; });
await w(1500); await page.screenshot({ path: 'jogo/roxo_2_semmao.png', timeout: 90000 });
console.log([...(await ev(() => [...window.__cenas]))].join('\n'));
// o que há na cena a menos de 2,5 m do olho, à frente
console.log(await ev(() => { const { scene, camera } = window.__mdd.three(); const out = []; const c = camera.position.clone(); const p = c.clone(); scene.traverseVisible((o) => { if (!(o.isMesh || o.isSprite || o.isPoints)) return; o.getWorldPosition(p); const d = p.distanceTo(c); if (d < 2.5) { const cam = p.clone().project(camera); out.push(`${o.type} ${o.name} ${o.material.type} ${o.material.color?.getHexString?.() ?? ''} ${o.geometry?.type} d${d.toFixed(2)} tela ${cam.x.toFixed(2)},${cam.y.toFixed(2)} pai ${o.parent?.type} ${o.parent?.name} rO${o.renderOrder}`); } }); return out.join('\n'); }));
await ev(() => window.__volta()); await b.close();
