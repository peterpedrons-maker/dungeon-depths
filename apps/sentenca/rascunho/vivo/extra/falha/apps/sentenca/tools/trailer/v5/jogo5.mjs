// os planos B e C do trailer de 14/12 (a versão 5): tudo nas salas de verdade, pelos olhos do jogador (a mão com o dado, como no jogo), o olhar
// que acompanha devagar (uma mola, não um trilho) e o andar do próprio jogo (o analógico, com o balanço e os passos). node jogo5.mjs <plano> [probe]
// Cada plano: 0,5 s de sobra antes e depois; os instantes dos eventos e os sons do jogo vão para `planos_<plano>.json` (TRAILER_OUT).
import { open, encoder, shot, unpause, soundLog, noQuiz, sway, ease, sm, FPS, OUT } from './lib5.mjs';
import { writeFileSync } from 'fs';
const [NAME, ...rest] = process.argv.slice(2);
const PROBE = rest.includes('probe');
const SHOTS = (await import('./planos5.mjs')).SHOTS;
const S = SHOTS[NAME];
if (!S) throw new Error('plano? ' + Object.keys(SHOTS).join(' '));
const { browser, page, ev, step } = await open({ url: S.url, progress: S.progress ?? null });
await noQuiz(ev);
await ev(() => window.__vtStart());
await step(30);
await unpause(page);
await ev((g) => { window.__semMira = true; window.__semGiz = !g; window.__mdd.noHud(false); }, !!S.giz);
await soundLog(ev);
const room = await ev(() => window.__mdd.state().room);
// ── o operador: onde o jogador olha (uma mola criticamente amortecida, ~1 Hz) e por onde anda (o analógico) ──
const W = (x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [room, x, y, z]);
const op = { yaw: 0, pitch: 0, vy: 0, vp: 0, hz: S.hz ?? 1.1, tgt: null, walk: null, speed: 0, sway: S.sway ?? 1, t: 0 };
const get = () => ev(() => { const T = window.__mdd.three(); const c = T.camera.position; const st = window.__mdd.state(); return { yaw: window.__mdd.yaw(), pitch: window.__mdd.where(st.room).pitch, cam: [c.x, c.y, c.z], feet: st.y, x: st.x, z: st.z, die: st.dieState, face: st.face }; });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const aim = (c, t) => [Math.atan2(-(t[0] - c[0]), -(t[2] - c[2])), Math.atan2(t[1] - c[1], Math.hypot(t[0] - c[0], t[2] - c[2]))];
// põe o jogador num ponto LOCAL e já olhando o alvo (sem mola)
async function place(x, z, tgtLocal) {
  await ev(([i, x, z]) => window.__mdd.placeIn(i, x, z, 0, 0), [room, x, z]);
  await step(1);
  const g = await get();
  const t = await W(...tgtLocal);
  const [y, p] = aim([g.x, g.feet + 1.6, g.z], t);
  op.yaw = y; op.pitch = p; op.vy = 0; op.vp = 0;
  op.tgt = t;
  await ev(([y, p]) => window.__mdd.look(y, p), [y, p]);
  await step(1);
}
// um quadro do operador: a mola leva o olhar até o alvo; o andar segue `op.walk` (um ponto do mundo) a `op.speed` m/s
async function tick(dt) {
  const g = await get();
  op.t += dt;
  if (op.tgt) {
    const [ty, tp] = aim(g.cam, op.tgt);
    const w = 2 * Math.PI * op.hz;
    const ey = wrap(ty - op.yaw), ep = tp - op.pitch;
    op.vy += (w * w * ey - 2 * w * op.vy) * dt;
    op.vp += (w * w * ep - 2 * w * op.vp) * dt;
    op.yaw += op.vy * dt;
    op.pitch += op.vp * dt;
  }
  const [sy, sp] = sway(op.t, op.sway);
  let sx = 0, sz = 0;
  if (op.walk && op.speed > 0) {
    const dx = op.walk[0] - g.x, dz = op.walk[2] - g.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.06) {
      const v = Math.min(op.speed, d * 2.2 + 0.15);
      const m = 0.12 + 0.78 * Math.pow(Math.min(1, v / 4.2), 1 / 1.2);
      const fx = -Math.sin(op.yaw + sy), fz = -Math.cos(op.yaw + sy), rx = Math.cos(op.yaw + sy), rz = -Math.sin(op.yaw + sy);
      const f = (dx * fx + dz * fz) / d, s = (dx * rx + dz * rz) / d;
      sx = s * m;
      sz = -f * m;
    }
  }
  await ev(([y, p, sx, sz]) => { window.__mdd.look(y, p); window.__mdd.stick(sx, sz); }, [op.yaw + sy, op.pitch + sp, sx, sz]);
}
// de onde o POSICIONAR alcança o alvo (o ponto da mira do jogo, `aimProbe`, a menos de `tol` dele): o 1º lugar da lista que serve
async function findSpot(cands, tgt, tol = 0.45) {
  for (const [x, z, dy = 0] of cands) {
    await place(x, z, [tgt[0], tgt[1] + dy, tgt[2]]);
    await step(2);
    const a = await ev((i) => { const p = window.__mdd.aimProbe(); return p ? window.__mdd.worldToLocal(i, ...p) : null; }, room);
    const d = a ? Math.hypot(a[0] - tgt[0], a[2] - tgt[2]) : 99;
    console.log('  lugar', x, z, dy, 'mira', a ? a.map((v) => +v.toFixed(2)).join(',') : '-', d.toFixed(2));
    if (d < tol) return [x, z, dy];
  }
  return null;
}
const C = { ev, step, page, room, W, op, place, tick, get, aim, sm, ease, FPS, marks: {}, t0: 0, findSpot };
C.mark = (k, f) => (C.marks[k] = +(f / FPS).toFixed(3));
if (S.setup) await S.setup(C);
// ── a gravação ──
const tag = PROBE ? `${NAME}_probe` : NAME;
const enc = PROBE ? null : encoder(OUT + `clips/${NAME}.mp4`);
C.t0 = await ev(() => window.__vtNow() / 1000);
const L = S.frames;
for (let f = 0; f < L; f++) {
  if (S.each) await S.each(f, C);
  await tick(1 / FPS);
  await step(1, (1000 / FPS) * (S.k ?? 1));
  const b = PROBE && f % (S.probeEvery ?? 12) !== 0 && f !== L - 1 ? null : await shot(page);
  if (enc) await enc.put(b ?? (await shot(page)));
  if (b && (PROBE || f % 12 === 0)) writeFileSync(OUT + `probe/${tag}_${String(f).padStart(3, '0')}.jpg`, b);
  if (f % 48 === 47) await unpause(page);
}
if (enc) await enc.close();
await ev(() => window.__mdd.stick(0, 0));
const snd = await ev((t0) => window.__sndLog.filter((s) => s[0] >= t0 - 3).map((s) => [+(s[0] - t0).toFixed(4), s[1], s[2], s[3]]), C.t0);
const info = S.info ? await S.info(C) : null;
writeFileSync(OUT + `planos_${tag}.json`, JSON.stringify({ plano: NAME, quadros: L, dur: +(L / FPS).toFixed(3), k: S.k ?? 1, marks: C.marks, info, snd }, null, 0));
console.log('ok', NAME, JSON.stringify(C.marks), info ? JSON.stringify(info).slice(0, 400) : '');
await browser.close();
