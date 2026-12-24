// uso: node prova.mjs <prefixo> [lista]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, lista] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=bocafechada&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.waitForTimeout(6000);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.evaluate(() => window.__mdd.noHud?.(true));
const i = await p.evaluate(() => window.__mdd.state().room);
const poe = (k, c) => p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i + k, ...c]);

const compara = () => p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; const S = T.scene;
  r.render = function (sc, cam) { o.call(this, sc, cam); const rt = this.getRenderTarget(); if (sc !== S || !rt) return; r.render = o;
    const le = () => { const n = rt.width * rt.height * 4; const ty = rt.texture.type; const a = ty === 1016 ? new Uint16Array(n) : ty === 1015 ? new Float32Array(n) : new Uint8Array(n); r.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, a); return a; };
    const de = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) n++; return n; };
    const outra = () => { r.clear(); const c0 = r.info.render.calls; o.call(r, sc, cam); return r.info.render.calls - c0; };
    const A = le(); const ca = outra(); const ctl = de(A, le()); const W = []; S.traverse((g) => { if (g.name === 'pelaPorta' && !g.visible) W.push(g); }); let tot = 0; S.traverse((g) => { if (g.name === 'pelaPorta') tot++; });
    for (const g of W) { g.visible = true; g.updateMatrixWorld(true); } const cb = outra(); const B = le(); const dif = de(A, B); for (const g of W) g.visible = false;
    const quem = []; if (dif) { const fora = []; for (let k = 0; k < A.length; k += 4) if (A[k] !== B[k] || A[k + 1] !== B[k + 1] || A[k + 2] !== B[k + 2]) fora.push([(k / 4) % rt.width, Math.floor(k / 4 / rt.width), [A[k], A[k + 1], A[k + 2]].join('/') + '>' + [B[k], B[k + 1], B[k + 2]].join('/')]);
      for (const g of W) { g.visible = true; outra(); const d = de(A, le()); g.visible = false; if (d) { const b = g.children[0]; const bb = window.__caixa(b); quem.push([b.type, b.name, d, bb].join(' ')); } } quem.push(JSON.stringify(fora)); }
    let luz = 0; for (let k = 0; k < A.length; k += 4) if (A[k] > 0) luz++;
    ok({ quem, escondidas: W.length, de: tot, dif, controle: ctl, desenhos: [cb, ca], px: rt.width * rt.height, luz, tipo: rt.texture.type }); }; }));
await p.evaluate(() => { window.__caixa = (o) => { const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; o.traverse((q) => { if (!q.geometry) return; q.geometry.computeBoundingBox(); const b = q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld); m[0] = Math.min(m[0], b.min.x - 28); m[1] = Math.min(m[1], b.min.y + 132); m[2] = Math.min(m[2], b.min.z - 93); m[3] = Math.max(m[3], b.max.x - 28); m[4] = Math.max(m[4], b.max.y + 132); m[5] = Math.max(m[5], b.max.z - 93); }); return m.map((v) => v.toFixed(2)).join(','); }; });
let ruim = 0, pior = 0, n = 0, soma = 0;
const cena = process.argv[3] ?? 'varre';
const passos = [];
const alvo = [0, 0.6 + 1.6, 6];
if (cena === 'varre') {
  for (let z = -17; z <= -0.4; z += 1.6) for (const x of [-7, -4.6, -2.3, -0.8, 0, 0.8, 2.3, 4.6, 7]) passos.push([0, [x, z, 0, 1.8, 1, z > -2.1 ? 1 : 0]]);
} else if (cena === 'sorte') {
  let q = +(process.env.SEM || 7); const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 170; k++) { const z = -17.6 + r() * 17.4; const x = (z > -2.1 ? 3.6 : 15.4) * (r() - 0.5); passos.push([0, [x, z, -1 + 2 * r(), 0.6 + 2.6 * r(), 0.3, z > -2.1 ? 1 : 0]]); }
} else if (cena === 'corredor') {
  for (let z = 0.1; z < 3.9; z += 0.3) for (const x of [-0.6, 0, 0.6]) passos.push([0, [x, z, -x, 2.4, 14, 1]]);
} else if (cena === 'tres') {
  passos.push([0, [6.5, -15.5, 0, 2.2, 0, 0]], [0, [0, -0.3, 0, 2.2, 8, 1]], [-1, [-2, -16.6, -1.6, 1.5, -6, 0]], [0, [0, -9, 0, 2.2, 0, 0]]);
} else if (cena === 'pontos') {
  for (const c of [[4.6,-4.2,0],[7,-4.2,0],[-4.6,-2.6,0],[-4.6,-1,1],[-2.3,-1,1],[-.8,-1,1]]) passos.push([0,[c[0],c[1],0,1.8,1,c[2]]]);
} else if (cena !== 'andando') {
  // andando: da s3, pela porta e pelo corredor, até dentro da s2; nas duas beiras do vão e no meio
  for (const lado of [-0.6, 0, 0.6]) { for (let z = -2.4; z <= -0.05; z += 0.12) passos.push([0, [lado, z, lado * -1.5, 2.4, 8, z > -2.1 ? 1 : 0]]); for (let z = -21.9; z <= -16; z += 0.2) passos.push([-1, [-2 + lado, z, -2 - lado * 1.5, 1.8, -8, 0]]); }
}
for (const [k, c] of passos) {
  await poe(k, c); await p.waitForTimeout(+(process.env.ESP || 120));
  const d = await compara(); (globalThis.M ??= []).push([d.desenhos[1], d.desenhos[0], k, ...c]); n++; soma += d.dif; pior = Math.max(pior, d.dif);
  if (d.dif || d.controle || (n % 12 === 1) || cena === 'tres') console.log(k, c.map((v) => v.toFixed(1)).join(','), JSON.stringify(d));
}
if (cena === 'andando') {
  for (const [k, c] of [process.env.IDA ? [0, [0.3, -1.9, 0, 2.4, 8, 1]] : [-1, [-2.2, -15.6, -2, 1.7, -30, 0]]]) {
    await poe(k, c); await p.waitForTimeout(600); await p.keyboard.down('w');
    const z = []; for (let q = 0; q < 26; q++) { const d = await compara(); n++; soma += d.dif; pior = Math.max(pior, d.dif); const w = await p.evaluate(() => [window.__mdd.state().room, +window.__mdd.three().camera.position.z.toFixed(2)]); if (d.dif) console.log(JSON.stringify(d).slice(0, 400)); console.log(w.join(':') + '/' + d.escondidas + (d.dif ? '!' + d.dif : '')); }
    await p.keyboard.up('w'); console.log(z.join(' '));
  }
}
console.log('mais pesadas (depois, antes)', JSON.stringify((globalThis.M ?? []).filter((m) => m[1] < 2000).sort((a, b) => b[0] - a[0]).slice(0, 5)));
console.log('posicoes', n, 'pixels diferentes no total', soma, 'pior', pior);
await b.close();
