
import { createServer } from 'http'; import { writeFileSync } from 'fs';
const L = await import('/home/user/dungeon-depths/apps/sentenca/tools/trailer/steam/lib.mjs');
const { noQuiz, unpause, soundLog } = await import('/home/user/dungeon-depths/apps/sentenca/tools/trailer/v5/lib5.mjs');
const { abre, FPS, OUT, sway, ease, lerp } = L;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const aim = (c, t) => [Math.atan2(-(t[0] - c[0]), -(t[2] - c[2])), Math.atan2(t[1] - c[1], Math.hypot(t[0] - c[0], t[2] - c[2]))];
async function monta(S, { browser, page, ev, step }) {
    await noQuiz(ev);
    await ev(() => window.__vtStart());
    await step(20, 50);
    await unpause(page);
    await ev((g) => { window.__semMira = true; window.__semGiz = !g; window.__mdd.noHud(false); }, !!S.giz);
    await soundLog(ev);
    let room = await ev(() => window.__mdd.state().room);
    const w = (x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [room, x, y, z]);
    const op = { yaw: 0, pitch: 0, vy: 0, vp: 0, hz: S.hz ?? 1.1, tgt: null, walk: null, speed: 0, sway: S.sway ?? 1, t: 0 };
    const get = () => ev(() => { const T = window.__mdd.three(); const c = T.camera.position; const st = window.__mdd.state(); return { cam: [c.x, c.y, c.z], feet: st.y, x: st.x, z: st.z }; });
    const C = { ev, step, page, room, W: w, op, get, ease, lerp, marks: {}, feitos: new Set(), FPS };
    C.espera = (s) => step(Math.round(s * 20), 50); // (o preparo anda a 20 passos por segundo)
    // põe o jogador num ponto LOCAL da sala, já olhando o alvo
    C.place = async (x, z, alvo, feet) => {
      await ev(([i, x, z, f]) => window.__mdd.placeIn(i, x, z, 0, 0, f ?? undefined), [room, x, z, feet]);
      await step(2, 50);
      const g = await get(), t = await w(...alvo);
      const [y, p] = aim(g.cam, t);
      Object.assign(op, { yaw: y, pitch: p, vy: 0, vp: 0, tgt: t });
      await ev(([y, p]) => window.__mdd.look(y, p), [y, p]);
      await step(1, 50);
    };
    C.vai = async (nome) => { const i = await ev((n) => { const k = window.__mdd.rooms().findIndex((r) => r.n.replace(/^Sala \d+ · /, '') === n); if (k >= 0) window.__mdd.goto(k); return k; }, nome); room = C.room = i; op.walk = null; op.tgt = null; await step(30, 50); return i; };
    C.face = (n) => ev((n) => window.__mdd.face(n), n);
    C.act = () => ev(() => window.__mdd.act());
    C.put = () => ev(() => window.__mdd.put());
    C.uma = async (t, t0, id, f) => { if (t >= t0 - 1e-6 && !C.feitos.has(id)) { C.feitos.add(id); C.marks[id] = +t.toFixed(3); await f(); } };
    C.olha = async (x, y, z) => { op.tgt = await w(x, y, z); };
    // o alvo do olhar andando de A a B entre t0 e t1 (locais); a mola por cima dá o atraso de gente
    C.glide = async (t, t0, t1, A, B) => { if (t < t0 || t > t1 + 0.06) return; op.tgt = await w(...lerp(A, B, ease((t - t0) / (t1 - t0)))); };
    C.anda = async (x, z, v) => { op.walk = await w(x, 0, z); op.speed = v; };
    C.para = () => { op.walk = null; op.speed = 0; };
    C.mark = (k, t) => (C.marks[k] = +t.toFixed(3));
    const tick = async (dt) => {
      if (S.livre) return; // (uma cena do jogo conduz o olhar)
      const g = await get();
      op.t += dt;
      if (op.tgt) {
        const [ty, tp] = aim(g.cam, op.tgt), k = 2 * Math.PI * op.hz;
        const n = Math.max(1, Math.round(dt * 120)), h = dt / n;
        for (let i = 0; i < n; i++) {
          op.vy += (k * k * wrap(ty - op.yaw) - 2 * k * op.vy) * h;
          op.vp += (k * k * (tp - op.pitch) - 2 * k * op.vp) * h;
          op.yaw += op.vy * h; op.pitch += op.vp * h;
        }
      }
      const [sy, sp] = sway(op.t, op.sway);
      let sx = 0, sz = 0;
      if (op.walk && op.speed > 0) {
        const dx = op.walk[0] - g.x, dz = op.walk[2] - g.z, d = Math.hypot(dx, dz);
        if (d > 0.06) {
          const v = Math.min(op.speed, d * 2.2 + 0.15), m = 0.12 + 0.78 * Math.pow(Math.min(1, v / 4.2), 1 / 1.2);
          const Y = op.yaw + sy, fx = -Math.sin(Y), fz = -Math.cos(Y), rx = Math.cos(Y), rz = -Math.sin(Y);
          sx = ((dx * rx + dz * rz) / d) * m;
          sz = -((dx * fx + dz * fz) / d) * m;
        }
      }
      await ev(([y, p, sx, sz]) => { window.__mdd.look(y, p); window.__mdd.stick(sx, sz); }, [op.yaw + sy, op.pitch + sp, sx, sz]);
    };
    return { C, tick };
}

const S = { ir: process.argv[2], giz: false, mostra: '.eco-tut{display:none!important}' };
const A = await abre(S);
const { C, tick } = await monta(S, A);
await C.ev(() => window.__mdd.cfg('pixel', 'fino'));
await C.espera(0.5);
const foto = async (n) => { await unpause(A.page); writeFileSync(OUT + `probe/${n}.jpg`, await A.page.screenshot({ type: 'jpeg', quality: 88 })); };
// roda(s, cada, nome, each): anda s segundos do plano com o operador, uma foto a cada "cada" segundos
const roda = async (s, cada = 0.5, n = 'x', each) => { C.feitos.clear(); C.marks = {}; const N = Math.round(s * FPS), q = Math.max(1, Math.round(cada * FPS)); for (let f = 0; f < N; f++) { if (each) await each(f / FPS, C); await tick(1 / FPS); await A.step(1); if (f % q === 0 || f === N - 1) await foto(`${n}_${(f / FPS).toFixed(2).padStart(5, '0')}`); } return C.marks; };
// prova(nome, n): um plano do arquivo (sempre a versão de agora), na sala dele, com n fotos
let vv = 0;
const NOMES = { entulho: 'Entulho', obraparada: 'A Obra Parada', pedramolhada: 'Pedra Molhada' };
const prova = async (nome, cada = 0.4) => { let P; for (const f of ['planos_puzzle', 'planos_mundo']) { const m = await import(`/home/user/dungeon-depths/apps/sentenca/tools/trailer/steam/${f}.mjs?v=${++vv}`); P ??= Object.values(m)[0][nome]; } 
  C.op.hz = P.hz ?? 1.1; C.op.sway = P.sway ?? 1; C.op.walk = null; C.op.tgt = null; C.marks = {}; C.feitos.clear(); await C.ev(() => { window.__noDieHand = false; }); 
  const i = await C.ev((k) => { const ch = (n) => n.replace(/^Sala \d+ · /, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); const R = window.__mdd.rooms(); let i = R.findIndex((r) => ch(r.n) === k); if (i < 0) i = R.findIndex((r) => ch(r.n).includes(k)); return R[i]?.n.replace(/^Sala \d+ · /, ''); }, P.ir);
  await C.vai(i); await C.ev(() => window.__mdd.reset()); await C.espera(1); C.op.hz = P.hz ?? 1.1; for (const k of Object.keys(C)) if (/^_/.test(k)) delete C[k]; await P.setup(C); C.marks = {}; const M = C.marks; const N = Math.round(P.secs * FPS), q = Math.max(1, Math.round(cada * FPS)); for (let f = 0; f < N; f++) { if (P.each) await P.each(f / FPS, C); await tick(1 / FPS); await A.step(1); if (f % q === 0 || f === N - 1) await foto(`${nome}_${(f / FPS).toFixed(2).padStart(5, '0')}`); } return M; };
const F = Object.getPrototypeOf(async () => {}).constructor;
createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)).on('end', async () => { const t = Date.now(); try { const v = await new F('C', 'tick', 'foto', 'roda', 'prova', b)(C, tick, foto, roda, prova); r.end(JSON.stringify(v ?? null) + ' ' + (Date.now() - t) + 'ms\n'); } catch (e) { r.end('ERRO ' + e.stack.slice(0, 500) + '\n'); } }); }).listen(5377, '127.0.0.1', () => console.log('pronta'));
