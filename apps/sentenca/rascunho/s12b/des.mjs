import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36' }); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.route(/engine\/debug\.ts/, async (r) => { const x = await r.fetch(); const t = await x.text(); const u = t.replace(/perf: \(\) =>/, 'cxCru: () => cx, perf: () =>'); if (u === t) console.log('SEM TROCA'); await r.fulfill({ response: x, body: u }); });
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=papeldeseda&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 }); await p.waitForTimeout(6000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Papel de Seda')));
const PT = { entra: [0, -12.6, 0, 1.6, -6.4, 1], ca: [1.4, -11.4, 1.4, 2.5, -6.4, 0], la: [1.4, -1.2, 1.4, 2.5, -6.4, 0], la1: [4.4, -3.6, 4.4, 1.5, -6.4, 0], canto: [-7, -0.8, 5, 1.6, -13, 0], cantoL: [7.2, -0.7, -6, 1.6, -12, 0], cantoN: [-7, -12.7, 6, 1.6, -1, 0] };
for (const [n, [x, z, a, y, c, f]] of Object.entries(PT)) {
  await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, c, f]);
  await p.waitForTimeout(2200);
  const r = await p.evaluate(async (det) => {
    const cx = window.__mdd.cxCru(); const g = cx.renderer; const espera = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(f))));
    let mx = 0, mn = 1e9; for (let k = 0; k < 12; k++) { await espera(); const q = window.__mdd.perf().calls; mx = Math.max(mx, q); mn = Math.min(mn, q); }
    const s = g.shadowMap.autoUpdate, en = g.shadowMap.enabled;
    const T = cx.camera.position.constructor; const M = cx.camera.matrixWorldInverse.constructor;
    const conta = {}; let tot = 0;
    const pr = new M().multiplyMatrices(cx.camera.projectionMatrix, cx.camera.matrixWorldInverse).elements;
    // o tronco da câmera, à mão
    const pl = [[3,0,1],[3,0,-1],[3,1,1],[3,1,-1],[3,2,1],[3,2,-1]].map(([a, k, sg]) => { const v = [0,1,2,3].map((c) => pr[c * 4 + a] + sg * pr[c * 4 + k]); const l = Math.hypot(v[0], v[1], v[2]); return v.map((q) => q / l); });
    const ve = (o) => { if (!o.frustumCulled) return true; const ge = o.geometry; if (!ge.boundingSphere) ge.computeBoundingSphere(); const c = ge.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); const r = ge.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); return pl.every((q) => q[0] * c.x + q[1] * c.y + q[2] * c.z + q[3] > -r); };
    const nome = (o) => { let q = o; while (q) { const k = cx.rooms.findIndex((r) => r.group === q); if (k >= 0) return 'sala ' + (cx.rooms[k].name ?? k); q = q.parent; } return 'fora das salas'; };
    const lista = [];
    cx.scene.traverseVisible((o) => { if (!(o.isMesh || o.isPoints || o.isSprite || o.isLine) || !ve(o) || !o.layers.test(cx.camera.layers)) return; const m = Array.isArray(o.material) ? o.material : [o.material]; const n = Array.isArray(o.material) ? Math.max(1, o.geometry.groups.length) : 1; tot += n; const w = nome(o); conta[w] = (conta[w] ?? 0) + n; if (w.includes('Papel de Seda')) lista.push([w.slice(5, 12), o.type, o.geometry?.type, m[0].type, m[0].color?.getHexString?.(), m[0].transparent, o.castShadow, o.position.toArray().map((q) => +q.toFixed(1)).join()].join(' ')); });
    let luz = []; cx.scene.traverseVisible((o) => { if (o.isLight && o.castShadow) luz.push([nome(o), o.type, o.shadow.autoUpdate, o.intensity.toFixed(1)].join(' ')); });
    const ag = {}; for (const l of lista) { const k = l.replace(/ [-\d.,]+$/, ''); ag[k] = (ag[k] ?? 0) + 1; }
    return { mn, mx, vistos: tot, conta, luz, sombra: [en, s], ag: Object.entries(ag).sort((a, b) => b[1] - a[1]).slice(0, 50) };
  }, true);
  console.log(n, r.mn, r.mx, 'vistos', r.vistos, JSON.stringify(r.conta), n === 'cantoL' ? JSON.stringify(r.luz) + JSON.stringify(r.sombra) + '\n' + r.ag.map((q) => q[1] + ' × ' + q[0]).join('\n') : '');
}
await b.close();
