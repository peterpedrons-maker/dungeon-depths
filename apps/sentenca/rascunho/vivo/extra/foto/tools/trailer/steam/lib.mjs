// O TRAILER DA STEAM (28/12): o gravador. Os planos são medidos em SEGUNDOS, então o mesmo roteiro serve ao rascunho e à gravação final.
// TRAILER_OUT = a pasta de saída; FPS, TW, TH = quadros por segundo e tamanho (rascunho: 20, 960 × 540; final: 60, 1920 × 1080); TLANG = pt|en|es.
// O jogo de verdade no relógio virtual (../vt.js): nada trava nem pula, por mais lento que o computador seja.
import { createRequire } from 'module';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { HIDE, sway, ease, soundLog, noQuiz, unpause } from '../v5/lib5.mjs';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
export { sway, ease };
export const OUT = process.env.TRAILER_OUT ?? fileURLToPath(new URL('../out/steam/', import.meta.url));
export const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5321/';
export const FPS = +(process.env.FPS ?? 20);
export const W = +(process.env.TW ?? 960);
export const H = +(process.env.TH ?? 540);
export const LANG = process.env.TLANG ?? 'pt';
// (o tamanho de pixel do jogo: Configurações → Vídeo; «fino» treme menos com a câmera andando)
export const PIXEL = process.env.PIXEL ?? 'fino';
const VT = fileURLToPath(new URL('../vt.js', import.meta.url));
for (const d of ['clips', 'probe', 'som']) mkdirSync(OUT + d, { recursive: true });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const aim = (c, t) => [Math.atan2(-(t[0] - c[0]), -(t[2] - c[2])), Math.atan2(t[1] - c[1], Math.hypot(t[0] - c[0], t[2] - c[2]))];
export const lerp = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u);

export function encoder(file) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  return {
    put: async (b) => { if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); },
    close: () => new Promise((r) => { ff.on('close', r); ff.stdin.end(); }),
  };
}

// abre o jogo já dentro da sala do plano, sem interface, com o relógio virtual
export async function abre({ ir, url, mostra = '', cfg = {} }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript({ content: readFileSync(VT, 'utf8') });
  // (o dado da mão não «traduz» as palavras: o rabisco dele na face de cima entregaria a resposta a quem vê o trailer)
  await ctx.addInitScript(() => { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return /sketch$/.test(k) ? '{"brasa":9,"acender":9,"porta":9,"placa":9}' : g.call(this, k); }; });
  await ctx.addInitScript((c) => { localStorage.clear(); localStorage.setItem('mdd-config-v1', JSON.stringify(c)); localStorage.setItem('mdd-instalar', 'nunca'); }, { lang: LANG, pixel: PIXEL, ...cfg });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.goto(URL0 + (url ?? `?ir=${ir}&titulo=0&intro=0&splash=0&aviso=0&lang=${LANG}`));
  await page.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 200000 });
  await page.mouse.click(W / 2, H / 2);
  await page.waitForTimeout(800);
  await page.addStyleTag({ content: HIDE + '.vignette{display:none!important}' + mostra });
  const ev = (f, a) => page.evaluate(f, a);
  const step = async (n = 1, ms = 1000 / FPS) => {
    for (let k = 0; k < n; k++)
      await ev((m) => {
        window.__vtStep(m);
        const now = window.__vtNow();
        for (const a of document.getAnimations()) { if (a.__t0 == null) a.__t0 = now; a.pause(); a.currentTime = now - a.__t0; }
      }, ms);
  };
  return { browser, page, ev, step };
}

// ── um plano ── S = { ir, secs, setup(C), each(t, C), mostra (css), giz, mira, info(C) }
async function monta(S, { browser, page, ev, step }) {
    await noQuiz(ev);
    await ev(() => window.__vtStart());
    await step(20, 50);
    await unpause(page);
    await ev((g) => { window.__semMira = true; window.__semGiz = !g; window.__mdd.noHud(false); }, !!S.giz);
    await soundLog(ev);
    const room = await ev(() => window.__mdd.state().room);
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
export async function grava(nome, S, { prova = 0 } = {}) {
  const A = await abre(S);
  const { browser, page, ev, step } = A;
  try {
    const { C, tick } = await monta(S, A);
    if (S.setup) await S.setup(C);
    const enc = prova ? null : encoder(OUT + `clips/${nome}.mp4`);
    const t0 = await ev(() => window.__vtNow() / 1000);
    const N = Math.round(S.secs * FPS), cada = prova ? Math.max(1, Math.round(N / prova)) : Math.round(FPS / 2);
    for (let f = 0; f < N; f++) {
      const t = f / FPS;
      if (S.each) await S.each(t, C);
      await tick(1 / FPS);
      await step(1);
      const quer = f % cada === 0 || f === N - 1;
      if (enc || quer) {
        const b = await page.screenshot({ type: 'jpeg', quality: enc ? 95 : 88 });
        if (enc) await enc.put(b);
        if (quer && prova) writeFileSync(OUT + `probe/${nome}_${t.toFixed(2).padStart(5, '0')}.jpg`, b);
      }
      if (f % 40 === 39) await unpause(page);
    }
    if (enc) await enc.close();
    const snd = await ev((t0) => window.__sndLog.filter((s) => s[0] >= t0 - 3).map((s) => [+(s[0] - t0).toFixed(4), s[1], s[2], s[3]]), t0);
    const info = S.info ? await S.info(C) : null;
    writeFileSync(OUT + `som/${nome}.json`, JSON.stringify({ plano: nome, dur: S.secs, marks: C.marks, info, snd }));
    console.log('ok', nome, JSON.stringify(C.marks), info ? JSON.stringify(info).slice(0, 500) : '');
  } finally { await browser.close(); }
}

// A BANCADA: uma sala aberta esperando ordens, para compor um plano sem recarregar o jogo. Cada POST traz o corpo de uma função assíncrona (C, tick, foto);
// foto('nome') guarda OUT/probe/<nome>.jpg. node bancada.mjs <sala> <porta>
export async function bancada(S, porta) {
  const A = await abre(S);
  const { C, tick } = await monta(S, A);
  if (S.setup) await S.setup(C);
  const foto = async (n) => writeFileSync(OUT + `probe/${n}.jpg`, await A.page.screenshot({ type: 'jpeg', quality: 88 }));
  const roda = async (s, cada = 0, n = 'x', antes) => { for (let f = 0; f < s * FPS; f++) { if (antes) await antes(f / FPS); await tick(1 / FPS); await A.step(1); if (cada && f % Math.round(cada * FPS) === 0) await foto(`${n}_${(f / FPS).toFixed(2).padStart(5, '0')}`); } };
  const { createServer } = await import('http');
  const F = Object.getPrototypeOf(async () => {}).constructor;
  createServer((q, r) => {
    let b = '';
    q.on('data', (d) => (b += d)).on('end', async () => {
      try { const v = await new F('C', 'tick', 'foto', 'roda', b)(C, tick, foto, roda); r.end(JSON.stringify(v ?? null) + '\n'); } catch (e) { r.end('ERRO ' + e.message.slice(0, 500) + '\n'); }
    });
  }).listen(porta, '127.0.0.1');
  console.log('bancada pronta', porta);
}

// UMA FOTO DA LOJA: o plano corre até cada instante pedido e a imagem sai em PNG, sem perda (tools/loja/capturas.mjs)
// (antes = quantos quadros já na tela cheia; as anotações da parede precisam de uns 30, porque reaparecem aos poucos quando a tela muda)
export async function fotografa(S, tempos, salva, antes = 5) {
  const A = await abre(S);
  try {
    // (o caminho até a foto corre numa tela pequena, que é rápida; a tela cresce uns quadros antes de cada foto)
    const tela = (g) => A.page.setViewportSize(g ? { width: W, height: H } : { width: W / 4, height: H / 4 });
    let grande = false;
    await tela(false);
    const { C, tick } = await monta(S, A);
    if (S.setup) await S.setup(C);
    const falta = [...tempos].sort((a, b) => a - b);
    for (let f = 0; falta.length; f++) {
      const t = f / FPS, g = t >= falta[0] - antes / FPS;
      if (g !== grande) await tela((grande = g));
      if (S.each) await S.each(t, C);
      await tick(1 / FPS);
      await A.step(1);
      if (f % 40 === 39) await unpause(A.page);
      if (t >= falta[0] - 1e-6) salva(falta.shift(), await A.page.screenshot({ type: 'png' }));
    }
  } finally { await A.browser.close(); }
}
