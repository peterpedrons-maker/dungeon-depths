// uma aparição dele no jogo: node aparece.mjs <nome> [fps]   → fotos/ap_<nome>.png
import { abre, passos, OUT } from './lab.mjs'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync } from 'node:fs';
const J = 'jogo';
const LISTA = {
  nichos: { ix: 0, ir: 'osnichoseacisterna', lugar: async (P, i) => { const z = await P.ev(([i]) => window.__mdd.rooms()[i], [i]); }, poe: [-6.2, 0, null, Math.PI / 2, 0], fotos: [[1.5, J], [1, J], [1, 'zoom'], [0.8, J], [0.8, 'zoom'], [0.8, J], [0.6, 'zoom'], [0.2, [2.6, 1.3, 2]]] },
  escritorio: { ix: 1, q: 'x=1', goto: 'A Biblioteca', perto: [0, 2.6], fotos: [[2, J], [0.3, [2.4, 1.5, 1.7]], [0.4, [3.6, 1.5, 1.7]], [0.4, [4.6, 1.4, 1.7]], [0.4, [1.4, 1.4, 1.7]]] },
  galeria: { ix: 3, ir: 'agaleriadoscondenados', poe: [0, 0, -11, 0, 0], fotos: [[2, J], [0.3, [0.7, 1.3, 1.6]], [0.4, [-0.8, 1.3, 1.6]], [0.4, [2.4, 1.4, 1.8]]], depois: { poe: [-1, 0, -15, 0.4, 0], fotos: [[0.2, [2.2, 1.4, 1.9]], [0.2, [2.2, 1.4, 1.9]], [0.2, [2.2, 1.4, 1.9]], [0.2, [2.2, 1.4, 1.9]]] } },
  cestos: { ix: 4, ir: 'abalancaquefala', perto: [0, 5], fotos: [[1, J]], segue: [14, 0.5, 0, 'zoom'] },
  varanda: { ix: 5, ir: "avaranda", perto: [13, 0], fotos: [[2, 'zoom']], segue: [26, 1, 0, 'zoom'] },
  sempre: { ix: 6, ir: 'sempreembaixodaluz', antes: () => { window.__sempreVoz = 1; }, poe: [0, 0, -6.9, Math.PI, 0.9], fotos: [[8.2, J]], segue: [17, 1, 0, 'zoom'] },
  giz: { ix: 2, q: 'x=1', goto: 'A Biblioteca', alto: 8.8, perto: [0, 4.6], fotos: [[1, J], [0.3, [1.5, 1.4, 1.7]], [0.3, [-1.5, 1.4, 1.7]]], segue: [40, 2, 0, [1.3, 1.4, 1.9]], fala: true },
  poco: { q: 'intro=poco', poe: [0, 0, 'porta', 0, 0], fotos: [[1, J]], porta: true, segue: [44, 1, 0, 'corte'] },
};
const nome = process.argv[2], fps = +(process.argv[3] ?? 60), cel = process.argv[4] === 'cel', C = LISTA[nome];
const P = await abre('x', C.q ?? 'ir=' + C.ir, cel ? { w: 844, h: 390, touch: true } : { w: 800, h: 450 }); const { ev, page } = P; await page.waitForFunction((k) => { let n = 0; window.__mdd.three().scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) n++; }); return n >= k; }, C.ix === undefined ? 0 : 7, { timeout: 60000 }); await page.waitForTimeout(1500); if (C.goto) { await ev((n) => window.__mdd.goto(window.__mdd.rooms().findIndex((r) => r.n.includes(n))), C.goto); await page.waitForTimeout(1500); }
const i = await ev(() => window.__mdd.state().room); console.log('sala', i);
await ev(() => {
  window.__mdd.noHud(true); window.__limpa(); window.__clk.manual(); const T = window.__mdd.three();
  const hs = []; T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) hs.push(o); }); window.__ele = () => { if (window.__ix !== undefined) return { o: hs[window.__ix] }; let a = null; T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name) && !hs.includes(o)) a = o; }); return a && { o: a }; };
  const ren = T.renderer.render.bind(T.renderer); T.renderer.render = (s, c) => { if (window.__cam === 'corte' && s === T.scene && c === T.camera) { const f0 = c.fov; c.fov = f0 * 0.4; c.updateProjectionMatrix(); ren(s, c); c.fov = f0; c.updateProjectionMatrix(); return; } if (window.__cam && s === T.scene && c === T.camera) { const [a, y, d] = window.__cam, e = window.__ele(); if (e && window.__cam === 'zoom') { const m = e.o.matrixWorld.elements; const D = Math.hypot(m[12] - c.position.x, m[13] - c.position.y, m[14] - c.position.z); const f0 = c.fov; c.fov = Math.min(70, (2 * Math.atan(1.25 / D) * 180) / Math.PI); c.updateProjectionMatrix(); c.lookAt(m[12], m[13] + 0.1, m[14]); c.updateMatrixWorld(true); ren(s, c); c.fov = f0; return; } if (e) { const g = new T.scene.matrixWorld.constructor(); const m = e.o.matrixWorld.elements; const p = [m[12], m[13], m[14]]; let q = e.o; while (!/Armature|Scene/.test(q.parent?.name ?? '') && q.parent && q.parent.type !== 'Scene' && q.isBone) q = q.parent; const w = q.matrixWorld.elements; const yaw = Math.atan2(w[8], w[10]); const alto = p[1] - 0.95 * Math.hypot(w[4], w[5], w[6]); c.position.set(p[0] + Math.sin(yaw + a) * d, alto + y, p[2] + Math.cos(yaw + a) * d); c.fov = 62; c.updateProjectionMatrix(); c.lookAt(p[0], alto + 1.1, p[2]); c.updateMatrixWorld(true); } } return ren(s, c); };
});
const onde = () => ev((i) => { const T = window.__mdd.three(); let L = []; T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) { const e = o.matrixWorld.elements; L.push([e[12], e[13], e[14]].map((v) => +v.toFixed(2))); } }); const a = window.__mdd.localToWorld(i, 0, 0, 0), b = window.__mdd.localToWorld(i, 1, 0, 0), c = window.__mdd.localToWorld(i, 0, 0, 1); return { L, a, b, c }; }, i);
const loc = (O, p) => { const d = [p[0] - O.a[0], p[1] - O.a[1], p[2] - O.a[2]], u = [O.b[0] - O.a[0], O.b[2] - O.a[2]], v = [O.c[0] - O.a[0], O.c[2] - O.a[2]]; return [d[0] * u[0] + d[2] * u[1], d[1], d[0] * v[0] + d[2] * v[1]].map((q) => +q.toFixed(2)); };
const poe = async (c) => { const L = await ev(([i, x, y, z, yaw, p]) => { const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [i, ...c]); };
const O = await onde(); const ELES = O.L.map((p) => loc(O, p)); console.log('eles', JSON.stringify(ELES));
if (process.argv.includes('onde')) { await P.browser.close(); process.exit(); }
const alvo = ELES[C.ix ?? 0]; await ev((k) => { window.__ix = k; }, C.ix);
if (nome === 'nichos') { C.poe[2] = -7.15; }
if (C.poe) { const c = C.poe.slice(); if (c[2] === 'porta') c[2] = (await ev((i) => window.__mdd.rooms()[i].door, i)) + 1.3; if (c[2] === null) c[2] = alvo[2]; if (c[3] === null) c[3] = Math.atan2(-(alvo[0] - c[0]), -(alvo[2] - c[2])); await poe(c); }
if (C.perto) await poe([alvo[0] + C.perto[0], C.alto ?? 0, alvo[2] + C.perto[1], Math.atan2(C.perto[0], C.perto[1]), 0]);
if (C.antes) await ev(C.antes);
const d = `${OUT}/f/ap_${nome}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); let n = 0;
const anda = async (s) => passos(P, Math.max(2, Math.round(s * fps)), 1000 / fps);
const foto = async (cam) => { await ev((c) => { window.__cam = c === 'jogo' ? null : c; }, cam); await passos(P, 2, 1000 / fps); await page.screenshot({ timeout: 150000, path: `${d}/${String(n++).padStart(2, '0')}.png` }); };
const roda = async (F) => { for (const [s, c] of F) { await anda(s); await foto(c); } };
await roda(C.fotos); if (C.depois) { await poe(C.depois.poe); await roda(C.depois.fotos); }
if (C.porta) { for (let k = 0; k < 14; k++) { await page.keyboard.press('e'); await page.waitForTimeout(500); await anda(0.5); const o = await ev(() => window.__mdd.opening()); console.log(k, JSON.stringify(o).slice(0, 160)); if (o.ph) break; } console.log(JSON.stringify(await ev(() => window.__mdd.state()))); } if (C.segue) for (let t = 0; t < C.segue[0]; t += C.segue[1]) { await anda(C.segue[1]); await foto(C.segue[3]); if (C.porta && n % 6 === 0) console.log(JSON.stringify(await ev(() => window.__mdd.opening())).slice(0, 200)); if (C.fala || C.porta) { await page.keyboard.press('e'); } }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${d}/%02d.png`, '-vf', `scale=480:-1:flags=neighbor,tile=5x${Math.ceil(n / 5)}`, '-frames:v', '1', `${OUT}/ap_${nome}${cel ? '_cel' : ''}.png`]);
console.log(nome, fps, 'fotos', n, 'erros', P.erros); await P.browser.close();
