// vistas de perto do pano: node vista.mjs <antes|depois> <lista>
import { abre, boneco, passos, OUT } from './lab.mjs';
import { execFileSync } from 'node:child_process';
const q = process.argv[2], so = process.argv[3]?.split(',');
const P = await abre(q, 'vitrine=escrivao&fase=0', { w: 800, h: 600 });
await boneco(P, `(t, dt, S) => { S.x = 0; if (S.anda) { S.z += S.anda * dt; S.pose.walk = S.anda; } else if (!S.sit) S.z = -3.3; S.yaw = 0; if (!S.banco) { const T = window.__mdd.three(), k = T.scene.children; S.banco = 1; /*BANCADA*/ let ref; T.scene.traverse((o) => { if (!ref && o.isMesh && o.geometry.type === 'BoxGeometry' && !Array.isArray(o.material)) ref = o; }); const G = ref.geometry.parameters; const B = new ref.constructor(ref.geometry, ref.material); B.scale.set(1.6 / G.width, 0.42 / G.height, 0.9 / G.depth); B.position.set(0, 0.21, -3.3 - 0.34 - 0.45); T.scene.add(B); S.bm = B; }
 S.bm.visible = !!S.sit; if (S.sit) { S.u = Math.min(1, (S.u ?? 0) + dt / 1.5); const e = S.u * S.u * (3 - 2 * S.u); const f = Math.min(1, S.u * 1.25); S.z = -3.3 - 0.67 * f * f * (3 - 2 * f); S.y = (0.42 - 0.78 * 0.92) * e; S.pose.sit = e; S.pose.banco = [0.42, -0.34 - (S.z + 3.3)]; S.pose.hold = S.pose.rest = e; S.pose.holdAt = [-0.17, 1.12, 0.4]; S.pose.restAt = [0.17, 1.12, 0.4]; } else { S.u = 0; S.y = 0; }
 if (S.mao) { S.pose.hold = 1; S.pose.holdAt = [-0.2, 1.22, 0.7]; S.pose.open = 0.25; S.pose.palma = 1; } if (S.lean) { S.pose.lean = 0.75; } if (S.escreve) { S.pose.write = 1; S.pose.writeAt = [-0.2, 1.5, 0.42]; } }`, { chave: true });
await passos(P, 60, 33);
const lista = { frente: [[0, 1.3, 2.6, 0, 1.0], {}], tres: [[1.8, 1.4, 1.9, 0, 1.0], {}], perfil: [[2.6, 1.2, 0, 0, 1.0], {}], costas: [[-1, 1.4, -2.4, 0, 1.0], {}], anda1: [[2.4, 1.0, 0.9, 0, 0.8], { anda: 0.8, n: 34 }], anda2: [[1.2, 0.9, 2.4, 0, 0.7], { anda: 0.8, n: 50 }], anda3: [[-1.2, 1, -2.4, 0, 0.7], { anda: 0.8, n: 44 }], mao: [[0.6, 1.6, 2.0, -0.1, 1.1], { mao: 1, n: 70 }], mao2: [[-2.0, 1.4, 1.3, -0.1, 1.0], { mao: 1 }], senta1: [[0.5, 1.4, 2.4, 0, 0.6], { sit: 1, n: 90 }], senta2: [[2.2, 1.1, 0.8, 0, 0.5], { sit: 1 }], senta4: [[-1.0, 1.0, 2.2, 0, 0.5], { sit: 1 }], senta5: [[2.0, 1.0, -0.4, 0, 0.5], { sit: 1 }], senta3: [[-1.6, 1.6, 1.5, 0, 0.6], { sit: 1, mao: 1 }], lean: [[2.4, 1.2, 0.8, 0, 0.8], { lean: 1, n: 70 }], escreve: [[-1.9, 1.5, 1.4, 0, 1.1], { escreve: 1, n: 70 }] };
let k = 0;
for (const [n, [cam, m]] of Object.entries(lista)) { if (so && !so.includes(n)) continue;
  await P.ev((m) => { const S = window.__bon; Object.assign(S, { mao: 0, sit: 0, anda: 0, lean: 0, escreve: 0 }, m); S.z = -3.3; }, m);
  await passos(P, m.n ?? 45, 25);
  await P.ev((c) => { const S = window.__bon; S.cam = [S.x + c[0], c[1], S.z + c[2], S.x + c[3], c[4], S.z, 48]; }, cam); await passos(P, 1, 1);
  await P.page.screenshot({ path: `${OUT}/f/v${q}_${String(k++).padStart(2, '0')}.png` }); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}/f/v${q}_%02d.png`, '-frames:v', '1', '-vf', `scale=560:-1:flags=neighbor,tile=${Math.min(4, k)}x${Math.ceil(k / 4)}`, `${OUT}/vista_${q}.png`]);
console.log(q, 'erros', P.erros); await P.browser.close();
