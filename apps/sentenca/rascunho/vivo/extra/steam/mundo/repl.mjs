// navegador de composição que fica aberto: POST /  com o corpo = código JS assíncrono (S = ajudas)
import http from 'http'; import { writeFileSync } from 'fs';
const L = await import('/home/user/dungeon-depths/apps/sentenca/tools/trailer/steam/lib.mjs');
const L5 = await import('/home/user/dungeon-depths/apps/sentenca/tools/trailer/v5/lib5.mjs');
const { page, ev, step } = await L.abre({ ir: process.argv[2] ?? 'ondeaaguacai', mostra: process.env.CHIP ? '' : '.facechip{display:none!important}' });
await L5.noQuiz(ev); await ev(() => window.__vtStart()); await step(10, 50); await L5.unpause(page);
await ev(() => { window.__semMira = true; window.__semGiz = true; window.__mdd.noHud(false); });
const S = { page, ev, step, L, n: 0 };
S.room = () => ev(() => window.__mdd.state().room);
S.ir = async (nome) => { const i = await ev((n) => { const k = window.__mdd.rooms().findIndex((r) => r.n.replace(/^Sala \d+ · /, '') === n); if (k >= 0) window.__mdd.goto(k); return k; }, nome); await step(30, 50); return i; };
S.w = async (x, y, z) => { const i = await S.room(); return ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]); };
S.look = async (alvo) => { const t = await S.w(...alvo); const c = await ev(() => { const c = window.__mdd.three().camera.position; return [c.x, c.y, c.z]; });
  const y = Math.atan2(-(t[0] - c[0]), -(t[2] - c[2])), p = Math.atan2(t[1] - c[1], Math.hypot(t[0] - c[0], t[2] - c[2])); await ev(([y, p]) => window.__mdd.look(y, p), [y, p]); };
S.place = async (x, z, alvo, feet) => { const i = await S.room(); await ev(([i, x, z, f]) => window.__mdd.placeIn(i, x, z, 0, 0, f ?? undefined), [i, x, z, feet]); await step(2, 50); await S.look(alvo); await step(2, 50); return ev(() => { const s = window.__mdd.state(); return [s.room, s.x, s.y, s.z]; }); };
S.shot = async (nome) => { await L5.unpause(page); await page.screenshot({ path: new URL(`./sc/${nome}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 85 }); };
// várias vistas: [nome, x, z, alvo, feet]
S.vistas = async (vs) => { const o = []; for (const [n, x, z, a, f] of vs) { o.push([n, ...(await S.place(x, z, a, f)).map((v) => +v.toFixed(1))]); await step(6, 50); await S.shot(n); } return o; };
const AF = Object.getPrototypeOf(async function () {}).constructor;
http.createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)); q.on('end', async () => { try { const v = await new AF('S', b)(S); r.end(JSON.stringify(v ?? null) + '\n'); } catch (e) { r.end('ERRO ' + e.stack.slice(0, 600) + '\n'); } }); }).listen(5377, '127.0.0.1', () => console.log('pronto'));
