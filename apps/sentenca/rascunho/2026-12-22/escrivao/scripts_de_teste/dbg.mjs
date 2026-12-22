import { carrega, CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/');
const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); const c = CENAS[process.argv[2] ?? 'parado']; const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; const T = +(process.argv[3] ?? 3);
let t = 0; const pano = sc.tecido(); const hist = [];
sc.group.updateMatrixWorld(true);
for (let i = 0; i < T * 60; i++) { for (let k = 0; k < 12; k++) { t += 1 / 720; S.pose = {}; c.f(S, t, 1 / 720); } sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / 60, t, S.pose); hist.push(['A', 'B', 'C'].map((k) => pano[k].x.slice()).concat(pano.S.map((f) => f.x.slice()))); }
const nomes = ['A', 'B', 'C', 'SL', 'SR'], fs = [pano.A, pano.B, pano.C, ...pano.S];
const o = sc.group.matrixWorld.elements;
fs.forEach((f, q) => { console.log(nomes[q]); for (let j = 0; j < f.M; j++) { let l = ''; const a = hist.at(-1)[q], b = hist.at(-2)[q], h = hist.at(-20)[q]; let mv = 0, mv2 = 0; for (let i = 0; i < f.N; i++) { const k = (j * f.N + i) * 3; if (q < 2 && process.argv[4] !== "xyz") l += ` ${Math.hypot(a[k] - o[12] / .92, a[k + 2] - o[14] / .92).toFixed(2)}/${a[k + 1].toFixed(2)}`; else if (i % 2 === 0) l += ` (${[0, 1, 2].map((c) => (a[k + c] - o[12 + c] / .92).toFixed(2))})`; mv = Math.max(mv, Math.hypot(a[k] - b[k], a[k + 1] - b[k + 1], a[k + 2] - b[k + 2])); } console.log(j, `mov ${(mv * 60000).toFixed(0)}mm/s`, l.slice(0, 260)); } });
const f3 = (a) => [...a].map((v, c) => (v - o[12 + c] / .92).toFixed(2)).join(',');
for (const l of [0, 1]) console.log('lado', l, 'braço', f3(pano.bracoO[l].aN), '→', f3(pano.bracoO[l].bN), 'ante', f3(pano.ante[l].aN), '→', f3(pano.ante[l].bN), 'mão', f3(pano.mao[l].aN), '→', f3(pano.mao[l].bN));
console.log('joelhos', pano.joelho.map((j) => f3(j.toArray())), 'coxa', f3(pano.coxa[0].aN), 'pé', f3(pano.pe[0].aN), '->', f3(pano.pe[0].bN), JSON.stringify(pano.onde));
