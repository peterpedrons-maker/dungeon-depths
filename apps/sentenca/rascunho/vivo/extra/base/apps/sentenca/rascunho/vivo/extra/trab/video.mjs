import { abre, boneco, passos, OUT } from './lab.mjs'; import { mkdirSync, rmSync } from 'node:fs';
const FPS = 60, prova = process.argv[2] === 'prova', DUR = 33; const d = `${OUT}/f/video`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
const P = await abre('x', 'vitrine=escrivao&fase=0', { w: 1280, h: 720 });
await boneco(P, `(() => { const su = (u) => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u)); let L = [0.17, 1.12, 0.4], R = [-0.17, 1.12, 0.4]; const vai = (a, b, r, dt) => a.forEach((_, i) => (a[i] += (b[i] - a[i]) * (1 - Math.exp(-dt * r))));
 let a = 0, fase = 0, ft = 0, ini = 0; const BX = 0.9, BZ = -5.0, FZ = -4.66, TOPO = 0.42;
 const anda = (S, dt, x, z, v) => { const dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz); if (d < 0.02) return true; const y = Math.atan2(dx, dz); S.yaw += Math.atan2(Math.sin(y - S.yaw), Math.cos(y - S.yaw)) * (1 - Math.exp(-dt * 5)); const p = Math.min(d, v * dt); S.x += dx / d * p; S.z += dz / d * p; S.pose.walk = v; return false; };
 const vira = (S, y, r, dt) => { S.yaw += Math.atan2(Math.sin(y - S.yaw), Math.cos(y - S.yaw)) * (1 - Math.exp(-dt * r)); };
 return (t, dt, S) => { if (!ini) { ini = 1; S.x = -3.1; S.z = FZ; S.yaw = Math.PI / 2; S.y = 0;
   const T = window.__mdd.three(); let ref; T.scene.traverse((o) => { if (!ref && o.isMesh && o.geometry.type === 'BoxGeometry' && !Array.isArray(o.material)) ref = o; }); const G = ref.geometry.parameters;
   const caixa = (x0, x1, y1, z0, z1) => { const B = new ref.constructor(ref.geometry, ref.material); B.scale.set((x1 - x0) / G.width, y1 / G.height, (z1 - z0) / G.depth); B.position.set((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2); B.receiveShadow = B.castShadow = true; B.layers.mask = ref.layers.mask; T.scene.add(B); };
   caixa(-0.3, 2.3, TOPO, -5.75, BZ); caixa(-3.5, -2.1, 0.5, -3.7, -1.9); }
  const e = { x: S.x, z: S.z }; ft += dt; const vaip = (n) => { fase = n; ft = 0; }; const P = S.pose; P.walk = 0; let rr = 4, HA = [-0.17, 1.12, 0.4], LA = [0.17, 1.12, 0.4]; const sentado = () => { P.sit = 1; P.hold = P.rest = 1; S.y = TOPO - 0.78 * 0.92; S.z = FZ - 0.67; P.banco = [TOPO, BZ - S.z]; vira(S, 0, 6, dt); };
  if (fase === 0) { if (anda(S, dt, BX, FZ, 0.8)) vaip(1); }
  else if (fase === 1) { vira(S, 0, 3.5, dt); P.headYaw = ft > 1.4 && ft < 2.7 ? 0.75 : ft >= 2.7 && ft < 3.9 ? -0.6 : 0; if (ft > 4.8) vaip(2); }
  else if (fase === 2 || fase === 6) { const u = fase === 2 ? su(ft / 1.5) : su(1 - ft / 1.4); const w = fase === 2 ? Math.min(1, ft / 1.5) : Math.max(0, 1 - ft / 1.4); S.y = (TOPO - 0.78 * 0.92) * u; S.z = FZ - 0.67 * su(Math.min(1, w * 1.25)); P.sit = u; P.banco = [TOPO, BZ - S.z]; if (fase === 2) P.hold = P.rest = Math.min(1, ft); if (ft > 1.7) vaip(fase === 2 ? 3 : 7); }
  else if (fase === 3) { sentado(); if (ft > 1.2) vaip(4); }
  else if (fase === 4) { sentado(); HA = [-0.2, 1.22, 0.7]; P.palma = 1; P.open = 0.25; if (ft > 3.2) vaip(5); }
  else if (fase === 5) { sentado(); P.grip = 1; rr = 2.4; if (ft < 2) P.headPitch = 0.42; if (ft > 2.4) vaip(6); }
  else if (fase === 7) { if (anda(S, dt, -0.7, -3.1, 0.85)) vaip(8); }
  else if (fase === 8) { if (anda(S, dt, -1.88, -2.8, 0.7)) vaip(9); }
  else if (fase === 9) { vira(S, -Math.PI / 2, 4, dt); if (ft > 0.9) vaip(10); }
  else if (fase === 10) { vira(S, -Math.PI / 2, 4, dt); Object.assign(P, { lean: 1, rest: 1, press: 0.2, ledgeY: 0.75, write: 1, writeAt: [-0.08, 0.86, 0.62], headPitch: 0.25 }); if (ft > 5.5) vaip(11); }
  else { vira(S, -Math.PI / 2, 4, dt); Object.assign(P, { lean: 0, press: 0.2 }); }
  if (fase >= 2 && fase <= 6) { vai(R, HA, rr, dt); vai(L, LA, 3.5, dt); P.holdAt = R.slice(); P.restAt = L.slice(); }
  // a câmera
  const seg = fase <= 1 && t < 7 ? 0 : fase < 7 ? 1 : fase < 9 ? 2 : 3; if (S.seg !== seg) { S.seg = seg; S.cx = S.x; S.cz = S.z; S.t0 = t; } S.cx += (S.x - S.cx) * (1 - Math.exp(-dt * 3)); S.cz += (S.z - S.cz) * (1 - Math.exp(-dt * 3)); const k = t - S.t0;
  S.cam = seg === 0 ? [S.cx * 0.75 + 0.4, 1.4, -1.9, S.cx, 1.02, FZ, 46] : seg === 1 ? [2.0 - k * 0.05, 1.4, -2.55, 0.9, (S.ly = (S.ly ?? 1.14) + (1.14 - 0.3 * (P.sit ?? 0) - (S.ly ?? 1.14)) * (1 - Math.exp(-dt * 2.5))), -4.95, 46] : seg === 2 ? [S.cx + 1.2, 1.45, 0.1, S.cx, 1.0, S.cz, 46] : [-2.6 + k * 0.05, 1.45, -0.05, -2.05, 1.0, -2.8, 46];
  S.fase = fase; }; })()`, { chave: true });
const T0 = Date.now(); let n = 0; for (let i = 0; i < DUR * FPS; i++) { if (prova) { await passos(P, 45, 1000 / FPS); i += 44; } else await P.ev((ms) => window.__clk.tick(ms), 1000 / FPS); await P.page.screenshot({ path: `${d}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95, timeout: 150000 }); if (n % 60 === 0 || prova) console.log(n, await P.ev(() => window.__bon.fase), ((Date.now() - T0) / 1000) | 0); }
console.log('fim', n, P.erros); await P.browser.close();
