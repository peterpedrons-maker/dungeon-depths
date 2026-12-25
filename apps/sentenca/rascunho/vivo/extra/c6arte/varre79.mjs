// uso: node prova.mjs <prefixo> [lista]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, lista] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 540) } })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
if (process.env.QUAL !== '0') await p.addInitScript(([q, s]) => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: q, shadows: s })), [process.env.QUAL ?? 'alta', process.env.SOMB ?? 'medias']);
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${process.env.IRP ?? 'corrente'}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(6000);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.evaluate(() => window.__mdd.noHud?.(true));
const i = await p.evaluate(() => window.__mdd.state().room);
const poe = (k, c) => p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i + k, ...c]);

const compara = () => p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; const S = T.scene;
  r.render = function (sc, cam) { o.call(this, sc, cam); const rt = this.getRenderTarget(); if (sc !== S || !rt) return; r.render = o;
    const le = () => { const n = rt.width * rt.height * 4; const ty = rt.texture.type; const a = ty === 1016 ? new Uint16Array(n) : ty === 1015 ? new Float32Array(n) : new Uint8Array(n); r.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, a); return a; };
    const de = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) n++; return n; };
    const luzes = []; S.traverse((g) => { if (g.isLight && g.castShadow) luzes.push(g); });
    const outra = (so) => { for (const l of luzes) l.shadow.needsUpdate = !so; r.shadowMap.needsUpdate = !so; r.setRenderTarget(rt); r.clear(); const c0 = r.info.render.calls; o.call(r, sc, cam); return r.info.render.calls - c0; };
    globalThis.__sombras = luzes.filter((l) => l.intensity > 0).length;
    outra(); const A = le(); outra(); const ctl = de(A, le()); const ca = outra(true); const W = []; S.traverse((g) => { if (g.name === 'pelaPorta' && !g.visible) W.push(g); }); const L = []; S.traverse((g) => { if (g.isMesh && g.layers.mask === 0) L.push(g); }); let tot = 0; S.traverse((g) => { if (g.name === 'pelaPorta') tot++; });
    for (const g of W) { g.visible = true; g.updateMatrixWorld(true); } for (const g of L) g.layers.enable(0); const cb = outra(true); outra(); const B = le(); const dif = de(A, B); for (const g of W) g.visible = false; for (const g of L) g.layers.disable(0);
    const quem = []; if (dif) { const fora = []; for (let k = 0; k < A.length; k += 4) if (A[k] !== B[k] || A[k + 1] !== B[k + 1] || A[k + 2] !== B[k + 2]) fora.push([(k / 4) % rt.width, Math.floor(k / 4 / rt.width), [A[k], A[k + 1], A[k + 2]].join('/') + '>' + [B[k], B[k + 1], B[k + 2]].join('/')]);
      const nomes = new Map(T.rooms.map((q) => [q.group, q.name])); const sala = (o) => { while (o && !nomes.has(o)) o = o.parent; return nomes.get(o); };
      for (const g of L) { g.layers.enable(0); outra(); const d = de(A, le()); g.layers.disable(0); if (d) quem.push(['CAMADA', sala(g), g.renderOrder, d, window.__caixa(g), g.getWorldPosition(new T.camera.position.constructor()).toArray().map((v) => v.toFixed(2))].join(' ')); }
      for (const g of W) { g.visible = true; outra(); const d = de(A, le()); g.visible = false; if (d) { const b = g.children[0]; const bb = window.__caixa(b); quem.push([sala(g), b.type, b.name, d, bb, [b.children.length, b.geometry?.attributes.position.count, b.material?.type, b.material?.name].join('/')].join(' ')); } } quem.push(JSON.stringify(fora)); }
    let arv = 0; { const pais = []; S.traverse((g) => { if (g.name === 'pelaPorta') pais.push(g); });
      const ordem = new Map(); for (const g of pais) if (!ordem.has(g.parent)) ordem.set(g.parent, [...g.parent.children]);
      const volta = pais.map((g) => [g, [...g.children], g.parent]); for (const [g, f, pai] of volta) { if (!g.visible) continue; const i = pai.children.indexOf(g); pai.children.splice(i, 1, ...f); for (const o of f) o.parent = pai; }
      outra(); arv = de(A, le()); for (const [g, f, pai] of [...volta].reverse()) for (const o of f) o.parent = g; for (const [pai, l] of ordem) pai.children = l; }
    let luz = 0; for (let k = 0; k < A.length; k += 4) if (A[k] > 0) luz++;
    ok({ sombras: globalThis.__sombras, arvore: arv, quem, escondidas: W.length, costas: L.length, de: tot, dif, controle: ctl, desenhos: [cb, ca], px: rt.width * rt.height, luz, tipo: rt.texture.type }); }; }));
await p.evaluate(() => { window.__caixa = (o) => { const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; o.traverse((q) => { if (!q.geometry) return; q.geometry.computeBoundingBox(); const b = q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld); m[0] = Math.min(m[0], b.min.x - 28); m[1] = Math.min(m[1], b.min.y + 132); m[2] = Math.min(m[2], b.min.z - 93); m[3] = Math.max(m[3], b.max.x - 28); m[4] = Math.max(m[4], b.max.y + 132); m[5] = Math.max(m[5], b.max.z - 93); }); return m.map((v) => v.toFixed(2)).join(','); }; });
let ruim = 0, pior = 0, n = 0, soma = 0;
const cena = process.argv[3] ?? 'varre';
const passos = [];
if (process.env.SO) for (const q of process.env.SO.split(' ')) passos.push([0, q.split(',').map(Number)]);

if (process.env.ANDA) { // (risca a lâmina de verdade, com o dado: a gente que espera diante dela começa a andar)
  const [x, z, a, y, c] = process.env.ANDA.split(',').map(Number);
  await p.evaluate(([i, x, z, a, y, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0), [i, x, z, a, y, c]);
  await p.keyboard.press('6'); await p.waitForTimeout(500); await p.evaluate(() => window.__mdd.act());
  await p.waitForFunction(() => window.__mdd.nao().dado, null, { timeout: 30000 }).catch(() => console.log('nao cravou'));
  console.log('riscada', JSON.stringify(await p.evaluate(() => window.__mdd.nao().dado))); }
if (process.env.ABERTA) { await p.evaluate((n) => window.__mdd.skipRoom(n), i); await p.waitForTimeout(+(process.env.ABRE || 3500)); }
if (cena === 'dela') { for (let x = -5.9; x <= 6; x += 1.7) for (const z of [-19, -16.8, -14, -11, -8.6, -5, -2]) passos.push([0, [x, z, -8, x < -4.6 && z < -12 ? 3 : 2.4, -14, x < -4.55 && z < -12.7 && z > -15.3 ? 2 : 0]]); }
else if (cena === 'do') { for (let x = -6.4; x <= 6.6; x += 1.6) for (const z of [-16.8, -13, -10, -7.4, -4.6, -1.5]) passos.push([-1, [x, z, 9, 1.8, -10, x < -4.2 && z > -7 ? 1 : 0]]); }
else if (cena === 'vao') { for (const l of [-0.6, 0, 0.6]) { for (let x = 4.5; x <= 7.6; x += 0.25) passos.push([-1, [x, -10 + l, 12, 1.8, -10 - l, 0]]); for (let x = -4.8; x >= -7.4; x -= 0.25) passos.push([0, [x, -14 + l, -12, 3, -14 - l, 2]]); } }
// a s7 vista da s6 (k = 0) e a s8 vista da s7: pela porta do sul
if (cena === 's7') { for (let x = -4.2; x <= 5.2; x += 1.3) for (const z of [-17, -13, -9, -6, -3.5, -1.6]) passos.push([0, [x, z, -0.25 - (x + 0.25) * 0.4, 1.8, 6, 0]]); for (const l of [-0.6, 0, 0.6]) for (let z = -0.6; z <= 3.4; z += 0.4) passos.push([0, [-0.25 + l, z, -0.25 - l * 2, 1.5, 9, 0]]); }
if (cena === 's8') { for (let x = -5; x <= 3.6; x += 1.3) for (const z of [-15.8, -12, -9, -6, -3.5, -1.6]) passos.push([0, [x, z, 0.25 - (x - 0.25) * 0.4, 1.8, 6, 0]]); for (const l of [-0.6, 0, 0.6]) for (let z = -0.6; z <= 3.4; z += 0.4) passos.push([0, [0.25 + l, z, 0.25 - l * 2, 1.5, 9, 0]]); }
if (cena === 'volta') { for (let x = -3; x <= 6; x += 1.5) for (const z of [-18.9, -16.6, -13.5, -11.2, -8, -4.5]) passos.push([0, [x, z, 0.5 + (x - 0.5) * -0.3, 2.6, -26, x > -0.9 && x < 1.9 && z < -18.5 ? 1 : 0]]); for (const l of [-0.6, 0, 0.6]) for (let z = -19.4; z >= -23.4; z -= 0.4) passos.push([0, [0.5 + l, z, 0.5 - l * 2, 2.6, -30, 1]]); }
// a s6 vista da s7 e do corredor 7-8 (sala da s7); e por dentro, com tudo como está
if (cena === 's6fora') { for (let x = -4.8; x <= 3.8; x += 1.25) for (const z of [-15.8, -13.2, -10, -7, -4, -1.5]) passos.push([0, [x, z, 0.25 + (x - 0.25) * -0.3, 2.8, -26, x > -1.2 && x < 1.7 && z < -14 ? 2 : 0]]); for (const l of [-0.6, 0, 0.6]) { for (let z = -16.6; z >= -19.6; z -= 0.5) passos.push([0, [0.25 + l, z, 0.25 - l * 2, 3, -40, 2]]); for (let z = 0.4; z <= 3.6; z += 0.4) passos.push([0, [0.25 + l, z, 0.25 - l * 2, 2, -30, 0]]); } }
if (cena === 's6dentro') { for (let x = -5.6; x <= 5.4; x += 1.85) for (const z of [-18, -14, -10, -6, -2]) for (const v of [-1, 1]) passos.push([0, [x, z, x * 0.3 + v, 1.8, z + v * 9, x < -4.6 && z === -14 ? 2 : 0]]); }
// posições e olhares sorteados na s7 e nos dois corredores, sempre para o norte
if (cena === 'sorte') { let q = +(process.env.SEM || 1) * 7919; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const N = +(process.env.NP || 120); for (let k = 0; k < N; k++) { const t = r(); const [x, z, f] = t < 0.7 ? [-5.6 + r() * 10, -15.6 + r() * 15, 0] : t < 0.85 ? [-0.45 + r() * 1.4, -16.4 - r() * 5, 2] : [-0.45 + r() * 1.4, 0.4 + r() * 3.4, 0]; const g = (r() - 0.5) * 1.5; passos.push([0, [x, z, x + Math.sin(g) * 20, 1.6 + f + (r() - 0.35) * 5, z - Math.cos(g) * 20, x > -1.2 && x < 1.7 && z < -14 ? 2 : f]]); } }
// o corredor entre a s6 e a s7, inteiro, e as duas portas
if (cena === 'corr67') for (let z = -0.8; z <= 7.2; z += 0.5) for (const l of [-0.65, 0, 0.65]) for (const g of [0, 0.55, -0.55]) passos.push([0, [-0.25 + l, z, -0.25 + l + Math.sin(g) * 20, 2.2, z - Math.cos(g) * 20, 0]]);
// acabada de resolver, com a gente ainda a andar: da s7 e dos corredores (sala seguinte)
if (cena === 's6anda') for (const z of [-15.6, -18.6, -12, 2.2, -17.2, -8, 0.8, -19.4, -4]) for (const l of [0, 0.5, -0.5]) passos.push([1, [0.25 + l, z, 0.25 - l * 2, z > 0 || z > -14 ? 2.2 : 3.4, -40, z < -14 ? 2 : 0]]);
if (cena === 's2varre') { for (let z = -17; z <= -0.4; z += 1.85) for (const x of [-7, -4.6, -2.3, 0, 2.3, 4.6, 7]) passos.push([0, [x, z, 0, 1.8, 1, z > -2.1 ? 1 : 0]]); for (let z = 0.1; z < 3.9; z += 0.5) for (const x of [-0.6, 0, 0.6]) passos.push([0, [x, z, -x, 2.4, 14, 1]]); }
// a s9 vista da s8 (pela porta do sul, x 6,5: IRP=lanofundo) e da s10 (IRP=malcontado); a s10 vista da s9 (IRP=vistacansada ABERTA=1)
if (cena === 's9de8') { for (let x = -5; x <= 8; x += 1.9) for (const z of [-14, -10, -6.5, -3.5, -1.5]) passos.push([0, [x, z, 6.5 - (x - 6.5) * 0.4, 1.8, 6, 0]]); for (const l of [-0.6, 0, 0.6]) for (let z = -0.6; z <= 3.4; z += 0.5) passos.push([0, [6.5 + l, z, 6.5 - l * 2, 1.2, 9, 0]]); }
if (cena === 's9de10') { for (let x = -6; x <= 7; x += 1.7) for (const [z, f] of [[-9.9, 1], [-7.4, 0], [-3, 0], [-1, 0]]) if (f === 0 || x > -5) passos.push([0, [x, z, 14, 2.2, -10 - (z + 10) * 0.4, f]]); for (const l of [-0.6, 0, 0.6]) for (let x = 7.4; x <= 11.4; x += 0.5) passos.push([0, [x, -10 + l, 20, 2.4, -10 - l * 2, 1]]); }
if (cena === 's8de9') { for (let x = -7; x <= 7; x += 1.75) for (const z of [-15.5, -12, -8.5, -5, -1.5]) passos.push([0, [x, z, -2 - (x + 2) * 0.3, 3, -26, 0]]); for (const l of [-0.6, 0, 0.6]) for (let z = -17.2; z >= -21.6; z -= 0.5) passos.push([0, [-2 + l, z, -2 - l * 2, 3.2, -30, 2]]); }
if (cena === 's10de9') { for (let x = -7; x <= 7; x += 1.9) for (const z of [-15, -12, -9, -6, -2]) passos.push([0, [x, z, -14, 1.8, -10 - (z + 10) * 0.4, 0]]); for (const l of [-0.6, 0, 0.6]) for (let x = -7.2; x >= -11.4; x -= 0.5) passos.push([0, [x, -10 + l, -20, 1.6, -10 - l * 2, 0]]); }
for (const [k, c] of passos) {
  await poe(k, c); await p.waitForTimeout(+(process.env.ESP || 120));
  const d = await compara(); (globalThis.M ??= []).push([d.desenhos[1], d.desenhos[0], k, ...c]); (globalThis.AND ??= []).push(await p.evaluate(() => window.__c6corrente?.().gente.filter((g) => g.anda).length ?? -1)); n++; soma += d.dif + d.arvore; pior = Math.max(pior, d.dif);
  if (d.dif || d.arvore || d.controle || (n === 1) ) console.log(k, c.map((v) => v.toFixed(1)).join(','), JSON.stringify(d));
}
console.log('mais pesadas (depois, antes)', JSON.stringify((globalThis.M ?? []).filter((m) => m[1] < 2000).sort((a, b) => b[0] - a[0]).slice(0, 5)));
for (const [nome, f] of [['dentro da sala', (z) => z > -15.9 && z < 0], ['corredor do norte', (z) => z <= -15.9], ['corredor do sul', (z) => z >= 0]]) { const l = (globalThis.M ?? []).filter((m) => m[1] < 2000 && f(m[4])).sort((a, b) => b[0] - a[0]); if (l.length) console.log(nome, l.length, 'pior', l[0].slice(0, 2).join(' (sem o corte, ') + ')', 'antes, no maximo', Math.max(...l.map((m) => m[1])), 'acima de 200:', l.filter((m) => m[0] > 200).length); }
console.log('posicoes', n, 'pixels diferentes no total', soma, 'pior', pior);
console.log('ecos a andar em cada posicao', (globalThis.AND ?? []).join(' '));
await b.close();
