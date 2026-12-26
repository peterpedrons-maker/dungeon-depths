import { abre } from './abre.mjs'; import { gancho } from './gancho.mjs';
const { W, M } = await abre({ pacote: './d4d.mjs', ir: 'papelempe' }); gancho(); const T = M.three();
for (const n of ['A Mais Nova', 'Retrato']) { const k = T.rooms.findIndex((r) => r.name.endsWith(n)); const f = M.footprints()[k]; const g = T.rooms[k].group; const P = window.__chao(k, 2.4); console.log('##', n, k, JSON.stringify(f), JSON.stringify(g.position), g.rotation.y.toFixed(2), 'pts', P.length, 'x', Math.min(...P.map((q) => q[0])), Math.max(...P.map((q) => q[0])), 'z', Math.min(...P.map((q) => q[1])), Math.max(...P.map((q) => q[1])), JSON.stringify(P.filter((q) => q[0] < -11))); }
const i = T.rooms.findIndex((r) => r.name.endsWith('Retrato')); M.goto(i); for (const x of [-9, -10.5, -12.25, -16]) { M.placeIn(i, x, -8.5, 3.14, 0, 1); W.quadro(); W.quadro(); console.log('##', x, M.state().room); }
process.exit(0);
