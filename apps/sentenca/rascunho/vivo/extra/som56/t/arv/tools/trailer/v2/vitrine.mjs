// os planos das vitrines (fora do jogo, atrás de ?vitrine=): node vitrine.mjs <plano> [probe]
import { open, encoder, shot, probe, unpause, path, ease, FPS, OUT } from './lib.mjs';
const [plano, mode] = process.argv.slice(2);
const P = mode === 'probe';
const sm = (a, b, x) => ease((x - a) / (b - a));
const pw = (pts) => (s) => { // interpolação linear por pedaços [s, t]
  let i = 0;
  while (i < pts.length - 2 && s >= pts[i + 1][0]) i++;
  const [s0, t0] = pts[i], [s1, t1] = pts[i + 1];
  return t0 + ((t1 - t0) * (s - s0)) / (s1 - s0);
};
const SHOTS = {
  // 12 · a fenda em azul: lá longe um vulto de pontos anda, para e vira a cabeça (a conversa com o eco, a câmera solta)
  p12: { url: '?vitrine=ecoconversa&livre=1', frames: 210, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s) => {
      const t = s < 1.4 ? 0 : Math.min(2.75, (s - 1.4) * 0.52);
      const c = path([[0, [0.75, 1.72, -16.6], [-0.75, 1.4, -27.5], 44], [1, [0.55, 1.68, -18.4], [-0.9, 1.38, -27.0], 40]])(sm(0, 7, s));
      await ev(([t, c]) => { window.__ecoConversa = { t }; window.__trailerCam = c; }, [t, c]);
    } },
  // 13 · o giz e a resposta (a câmera roteirizada da própria vitrine; o tempo é puxado para casar com o som: o giz de 0,6 a 3,75 s, ele
  // escreve a partir de 5,9 s e o pó começa em 7,6 s)
  p13: { url: '?vitrine=ecoconversa', frames: 270, setup: async (ev) => {},
    each: async (ev, s, ctx) => {
      if (!ctx.warp) {
        const T = await ev(() => window.__ecoConversaTimes);
        ctx.warp = pw([[0, 2.85], [0.6, 3.45], [3.75, T.meEnd], [5.9, T.heFrom], [7.6, T.off], [9.0, T.off + 1.4]]);
      }
      await ev((t) => (window.__ecoConversa = { t }), ctx.warp(s));
    } },
  // 14 · o Contador: a contagem até o 5 na cabeça e a descida para o chão (o quadro que anda, `__contador.t` no roteiro dele)
  p14: { url: '?vitrine=contador', frames: +(process.env.FR ?? 120), setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s, ctx) => {
      const t0 = +(process.env.C0 ?? 5.6);
      const c = process.env.FR ? { p: [0.55, 1.62, -25.6], t: [-3.4, 0.45, -25.6], fov: 58 } : path([[0, [-0.4, 1.6, -26.9], [-3.4, 1.05, -27.1], 50], [0.45, [-0.35, 1.58, -26.5], [-3.4, 0.95, -26.4], 50], [1, [-0.2, 1.55, -25.6], [-3.4, 0.45, -25.2], 52]])(sm(0, 4, s));
      await ev(([t, c]) => { window.__contador = { t }; window.__trailerCam = c; }, [t0 + s, c]);
    } },
  // 16 · a Casa se desfazendo em movimento (&mover=1): a câmera anda pela galeria enquanto a frente vem do fundo
  p16: { url: '?vitrine=casafrase&mover=1', frames: 180, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s) => {
      const u = sm(0, 6, s);
      const c = path([[0, [0.3, 1.6, 2.2], [-0.1, 2.3, -24], 64], [0.5, [0.15, 1.6, 0.4], [0, 2.6, -24], 66], [1, [0.0, 1.62, -1.4], [0, 3.0, -22], 70]])(u);
      await ev(([p, c]) => { window.__casaFrase = { p }; window.__trailerCam = c; }, [0.3 + 1.0 * Math.pow(s / 6, 1.1), c]);
    } },
  // 17 · a cátedra: ele respira (a luz enche o assento), o losango acende e talha a linha; corta quando ela termina (o cinzel do som: de 2,5 a 6,91 s)
  p17: { url: '?vitrine=juiz', frames: 210, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s, ctx) => {
      if (!ctx.L) ctx.L = await ev(() => window.__juizLinha);
      const { rule, end } = ctx.L;
      const E = s < 1.0 ? null : s < 2.5 ? ((s - 1.0) / 1.5) * rule : rule + ((Math.min(s, 6.91) - 2.5) / 4.41) * (end - rule) + (s > 6.91 ? 0.001 : 0);
      const breath = s < 1.0 ? sm(0, 1.0, s) : 1;
      const c = path([[0, [0.6, 1.6, 0.5], [-0.2, 5.4, -13.0], 72], [1, [0.4, 1.55, -3.2], [0.0, 7.3, -13.0], 62]])(sm(0, 7, s));
      await ev(([E, b, c]) => { window.__juiz = { speak: E, breath: E == null ? b : null, ease: true, semEla: true }; window.__trailerCam = c; }, [E, breath, c]);
    } },
  // ── versão 2: MAIS FUNDO (câmera sempre andando) ──
  d3: { url: '?vitrine=cap3', frames: 100, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s) => { const c = path([[0, [0.6, 1.65, 2.0], [0.0, 1.9, -24], 62], [1, [0.2, 1.75, -5.5], [-0.4, 2.3, -26], 60]])(sm(0, 3.33, s) * 0.85 + (s / 3.33) * 0.15); await ev((c) => (window.__trailerCam = c), c); } },
  d4: { url: '?vitrine=cap4', frames: 100, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s) => { const c = path([[0, [-0.8, 1.7, 2.0], [0.0, 2.6, -14], 62], [1, [0.3, 1.9, -3.5], [0.0, 2.2, -14], 58]])(sm(0, 3.33, s) * 0.85 + (s / 3.33) * 0.15); await ev((c) => (window.__trailerCam = c), c); } },
  d5: { url: '?vitrine=cap5', frames: 100, setup: async (ev) => ev(() => { window.__mdd.noHud(true); window.__semEla = true; }),
    each: async (ev, s) => { const c = path([[0, [0.0, 4.3, 4.2], [-6, -5, -24], 66], [1, [0.8, 3.9, 1.4], [6, -7.5, -27], 64]])(sm(0, 3.33, s) * 0.8 + (s / 3.33) * 0.2); await ev((c) => (window.__trailerCam = c), c); } },
  d6: { url: '?vitrine=cap6', frames: 100, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s) => { const c = path([[0, [0.15, 1.6, 2.0], [0, 3.0, -30], 62], [1, [0.0, 1.7, -6.5], [0, 8.0, -24], 64]])(sm(0, 3.33, s) * 0.85 + (s / 3.33) * 0.15); await ev((c) => (window.__trailerCam = c), c); } },
  // ── versão 4 ──
  // 0:29–0:38 · a frase do trailer: o giz completa a última palavra, a frase acende, a câmera vira para a porta que sobe
  tf: { url: '?vitrine=trailerfrase', frames: 270, setup: async (ev) => ev(() => { window.__mdd.noHud(false); window.__noDieHand = true; window.__mdd.tool?.('chalk'); }),
    each: async (ev, s, ctx) => {
      if (!ctx.A) { ctx.A = await ev(() => window.__trailerFraseAlvo); ctx.TR = await ev(() => window.__trailerFraseTracos); }
      const { frase, palavra, porta } = ctx.A;
      const writing = ctx.TR.some(([a, b]) => s >= a && s <= b);
      const look = s < 4.2 ? [palavra[0] - 0.42 - 0.1 * (1 - sm(0.9, 3.8, s)), palavra[1], palavra[2]] : [frase[0] - 0.05, frase[1], frase[2]]; // (a porta e o medalhão dela ficam fora do quadro até a câmera virar)
      const tgt = s < 6.0 ? look : [look[0] + (porta[0] - look[0]) * sm(6.0, 6.7, s), look[1] + (porta[1] + 0.5 - look[1]) * sm(6.0, 6.7, s), porta[2]];
      const p0 = [palavra[0] - 0.5, 0.22, -11.9], p1 = [palavra[0] - 0.48, 0.2, -12.85], p2 = [-0.9, 0.2, -11.3];
      const p = s < 6.0 ? p0.map((v, k) => v + (p1[k] - v) * sm(0, 0.9, s)) : p1.map((v, k) => v + (p2[k] - v) * sm(6.0, 6.8, s));
      await ev(([t, w, c]) => { window.__trailerFrase = { t }; window.__handDraw = w; window.__trailerCam = c; }, [s, writing, { p, t: tgt, fov: s < 6 ? 44 : 64 }]);
    } },
  // 1:09–1:15 · o Juiz por partes, no escuro: a luz sobe pelos degraus, pela estela; o losango acende e talha a linha
  jz: { url: '?vitrine=juiz', frames: 180, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s, ctx) => {
      if (!ctx.L) ctx.L = await ev(() => window.__juizLinha);
      const { rule, end } = ctx.L;
      let c, E = null, b = 0;
      if (s < 2) { b = sm(0, 1.9, s); c = { p: [2.2, 0.55, -6.2], t: [4.6, 1.6 + 1.2 * sm(0, 2, s), -10.4], fov: 46 }; }
      else if (s < 4) { b = sm(2, 3.9, s); c = { p: [-0.6, 2.2, -5.6], t: [0, 6.2 + 3.0 * sm(2, 4, s), -12.6], fov: 40 }; }
      else { E = rule * 0.2 + ((s - 4) / 1.95) * (end - rule * 0.2); c = { p: [0.25, 3.4, -6.4], t: [0, 7.2, -12.6], fov: 34 }; }
      await ev(([E, b, c]) => {
        window.__juiz = { speak: E, breath: E == null ? b : null, ease: true, semEla: true };
        window.__trailerCam = c;
        window.__mdd.three().scene.traverse((o) => { if (o.isAmbientLight || o.isHemisphereLight) { o.userData.k0 ??= o.intensity; o.intensity = o.userData.k0 * 0.25; } });
      }, [E, b, c]);
    } },
  // 1:09–1:15 · o Juiz INTEIRO, de longe, da altura dos olhos de quem está no chão (a revelação por partes é feita na montagem: juiz_reveal2.filter)
  jz2: { url: '?vitrine=juiz', frames: 180, setup: async (ev) => ev(() => window.__mdd.noHud(true)),
    each: async (ev, s, ctx) => {
      if (!ctx.L) ctx.L = await ev(() => window.__juizLinha);
      const { rule, end } = ctx.L;
      const E = s < 4 ? null : rule * 0.2 + ((Math.min(s, 5.95) - 4) / 1.95) * (end - rule * 0.2);
      const c = path([[0, [0.3, 1.6, 8.5], [0, 4.2, -13.0], 70], [1, [0.2, 1.6, 7.3], [0, 4.4, -13.0], 66]])(s / 6);
      await ev(([E, c]) => { window.__juiz = { speak: E, breath: E == null ? 0.7 : null, ease: true, semEla: true }; window.__trailerCam = c; }, [E, c]);
    } },
};
const S = SHOTS[plano];
const { browser, page, ev, step } = await open({ url: `${S.url}&lang=en&titulo=0&splash=0&intro=0` });
await ev(() => window.__vtStart());
await unpause(page);
await S.setup(ev);
const ctx = {};
await S.each(ev, 0, ctx);
await step(45);
const enc = P ? null : encoder(OUT + `clips/${plano}.mp4`);
for (let f = 0; f < S.frames; f++) {
  const s = f / FPS;
  await S.each(ev, s, ctx);
  await step(1);
  if (P) { if (f % 15 === 0) await probe(page, `${plano}_${String(f).padStart(3, '0')}`); }
  else await enc.put(await shot(page));
  if (f % 60 === 0) await unpause(page);
}
if (enc) await enc.close();
await browser.close();
console.log('ok', plano);
