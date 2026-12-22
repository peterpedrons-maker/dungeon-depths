// uma aparição dele no jogo: node aparece.mjs <nome> [fps]   → fotos/ap_<nome>.png
import { abre, passos, OUT } from './lab.mjs'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync } from 'node:fs';
const J = 'jogo';
const LISTA = {
  nichos: { ir: 'osnichoseacisterna', lugar: async (P, i) => { const z = await P.ev(([i]) => window.__mdd.rooms()[i], [i]); }, poe: [-6.2, 0, null, Math.PI / 2, 0], fotos: [[1.5, J], [1, J], [1, J], [0.8, J], [0.8, J], [0.8, J], [0.2, [0.3, 1.3, 2]], [0.2, [2.6, 1.3, 2]]] },
  escritorio: { ir: 'abiblioteca', perto: [0, 2.6], fotos: [[2, J], [0.3, [2.4, 1.5, 1.7]], [0.4, [3.6, 1.5, 1.7]], [0.4, [4.6, 1.4, 1.7]], [0.4, [1.4, 1.4, 1.7]]] },
  galeria: { ir: 'agaleriadoscondenados', poe: [0, 0, -11, 0, 0], fotos: [[2, J], [0.3, [0.7, 1.3, 1.6]], [0.4, [-0.8, 1.3, 1.6]], [0.4, [2.4, 1.4, 1.8]]], depois: { poe: [-1, 0, -15, 0.4, 0], fotos: [[0.3, [0.9, 1.4, 1.8]], [0.3, [0.9, 1.4, 1.8]], [0.3, [0.9, 1.4, 1.8]], [0.3, [0.9, 1.4, 1.8]]] } },
  cestos: { ir: 'abalancaquefala', perto: [0, 5], fotos: [[2, J], [0.3, [2.4, 1.5, 1.9]], [0.5, [3.9, 1.5, 1.9]], [0.5, [1.2, 1.4, 1.9]]], segue: [16, 1, (P) => 0, [2.4, 1.4, 2.4]] },
  varanda: { ir: 'avaranda', poe: [0, 0, -3, null, 0], fotos: [[2, J], [0.4, [1.6, 1.4, 1.8]], [0.4, [3.4, 1.4, 1.8]], [0.4, [-1.4, 1.4, 1.8]]], segue: [22, 1, 0, [1.2, 1.4, 2.4]] },
  sempre: { ir: 'sempreembaixodaluz', antes: () => { window.__sempreVoz = 1; }, fotos: [[8.5, [0.8, 1.5, 2.4]]], segue: [15, 1, 0, [0.8, 1.5, 2.4]] },
  giz: { ir: 'abiblioteca', alto: 8.8, perto: [0, 4.6], fotos: [[1, J], [0.3, [1.5, 1.4, 1.7]], [0.3, [-1.5, 1.4, 1.7]]], segue: [40, 2, 0, [1.3, 1.4, 1.9]], fala: true },
  poco: { q: 'intro=1', fotos: [], segue: [46, 1.5, 0, J], fala: false },
};
const nome = process.argv[2], fps = +(process.argv[3] ?? 60), cel = process.argv[4] === 'cel', C = LISTA[nome];
const P = await abre('x', C.q ?? 'ir=' + C.ir, cel ? { w: 844, h: 390, touch: true } : { w: 800, h: 450 }); const { ev, page } = P; await page.waitForTimeout(1500);
const i = await ev(() => window.__mdd.state().room); console.log('sala', i);
await ev(() => {
  window.__mdd.noHud(true); window.__limpa(); window.__clk.manual(); const T = window.__mdd.three();
  window.__ele = () => { let r = null, m = 1e9; const c = T.camera.position; T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) { let v = true; for (let p = o; p; p = p.parent) if (!p.visible) v = false; const e = o.matrixWorld.elements, d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z); if (v && d < m) { m = d; let g = o; while (g.parent && !(g.type === 'Group' && g.children.length >= 3 && g.parent?.type !== 'Bone' && g.children.some((q) => q !== o.parent && /Mesh|Object3D/.test(q.type)))) g = g.parent; r = { o, g, d }; } } }); return r; };
  const ren = T.renderer.render.bind(T.renderer); T.renderer.render = (s, c) => { if (window.__cam && s === T.scene && c === T.camera) { const [a, y, d] = window.__cam, e = window.__ele(); if (e) { const g = new T.scene.matrixWorld.constructor(); const m = e.o.matrixWorld.elements; const p = [m[12], m[13], m[14]]; let q = e.o; while (!/Armature|Scene/.test(q.parent?.name ?? '') && q.parent && q.parent.type !== 'Scene' && q.isBone) q = q.parent; const w = q.matrixWorld.elements; const yaw = Math.atan2(w[8], w[10]); const alto = p[1] - 0.95 * Math.hypot(w[4], w[5], w[6]); c.position.set(p[0] + Math.sin(yaw + a) * d, alto + y, p[2] + Math.cos(yaw + a) * d); c.fov = 50; c.updateProjectionMatrix(); c.lookAt(p[0], alto + 1, p[2]); c.updateMatrixWorld(true); } } return ren(s, c); };
});
const onde = () => ev((i) => { const T = window.__mdd.three(); let L = []; T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) { const e = o.matrixWorld.elements; L.push([e[12], e[13], e[14]].map((v) => +v.toFixed(2))); } }); const a = window.__mdd.localToWorld(i, 0, 0, 0), b = window.__mdd.localToWorld(i, 1, 0, 0), c = window.__mdd.localToWorld(i, 0, 0, 1); return { L, a, b, c }; }, i);
const loc = (O, p) => { const d = [p[0] - O.a[0], p[1] - O.a[1], p[2] - O.a[2]], u = [O.b[0] - O.a[0], O.b[2] - O.a[2]], v = [O.c[0] - O.a[0], O.c[2] - O.a[2]]; return [d[0] * u[0] + d[2] * u[1], d[1], d[0] * v[0] + d[2] * v[1]].map((q) => +q.toFixed(2)); };
const poe = async (c) => { const L = await ev(([i, x, y, z, yaw, p]) => { const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [i, ...c]); };
const O = await onde(); const ELES = O.L.map((p) => loc(O, p)); console.log('eles', JSON.stringify(ELES));
if (process.argv.includes('onde')) { await P.browser.close(); process.exit(); }
let alvo = C.alto ? ELES.find((e) => Math.abs(e[1] - 1 - C.alto) < 2) : ELES[0];
if (nome === 'nichos') { C.poe[2] = -8; }
if (C.poe) { const c = C.poe.slice(); if (c[2] === null) c[2] = alvo[2]; if (c[3] === null) c[3] = Math.atan2(-(alvo[0] - c[0]), -(alvo[2] - c[2])); await poe(c); }
if (C.perto) await poe([alvo[0] + C.perto[0], C.alto ?? 0, alvo[2] + C.perto[1], Math.atan2(C.perto[0], C.perto[1]), 0]);
if (C.antes) await ev(C.antes);
const d = `${OUT}/f/ap_${nome}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); let n = 0;
const anda = async (s) => passos(P, Math.max(2, Math.round(s * fps)), 1000 / fps);
const foto = async (cam) => { await ev((c) => { window.__cam = c === 'jogo' ? null : c; }, cam); await passos(P, 2, 1000 / fps); await page.screenshot({ path: `${d}/${String(n++).padStart(2, '0')}.png` }); };
const roda = async (F) => { for (const [s, c] of F) { await anda(s); await foto(c); } };
await roda(C.fotos); if (C.depois) { await poe(C.depois.poe); await roda(C.depois.fotos); }
if (C.segue) for (let t = 0; t < C.segue[0]; t += C.segue[1]) { await anda(C.segue[1]); await foto(C.segue[3]); if (C.fala) { await page.keyboard.press('e'); } }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${d}/%02d.png`, '-vf', `scale=480:-1:flags=neighbor,tile=5x${Math.ceil(n / 5)}`, '-frames:v', '1', `${OUT}/ap_${nome}${cel ? '_cel' : ''}.png`]);
console.log(nome, fps, 'fotos', n, 'erros', P.erros); await P.browser.close();
