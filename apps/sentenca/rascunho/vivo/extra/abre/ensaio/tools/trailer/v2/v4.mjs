// a VERSÃO 4 (docs/TRAILER_ROTEIRO.md, «Versão 4»): os planos do jogo de verdade. node v4.mjs <sessão A|B> [planos...]
// A (sem o Peso): queda, braseiros, lousa, descida, nicho do altar, o escuro. B (com o Peso): a placa.
import { open, encoder, shot, probe, unpause, ease, FPS, OUT } from './lib.mjs';
import { writeFileSync } from 'fs';
const [SES, ...only] = process.argv.slice(2);
const want = (n) => !only.length || only.includes(n);
const flags = { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true, ...(SES === 'B' ? { peso: true } : {}) };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: { flags, burned: {} } });
await ev(() => window.__vtStart());
const rooms = await ev(() => window.__mdd.rooms());
const W = (i, x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]);
const cam = (c) => ev((c) => (window.__trailerCam = c), c);
const lin = (A, B, u) => A.map((v, k) => v + (B[k] - v) * u);
const sm = (a, b, x) => ease((x - a) / (b - a));
const LOG = {};
const go = async (i, hud = false) => {
  await ev(() => (window.__trailerCam = undefined));
  await ev((i) => window.__mdd.goto(i), i);
  await step(30);
  await unpause(page);
  await ev((h) => { window.__mdd.noHud(!h); window.__semGiz = true; window.__semMira = true; }, hud);
};
async function take(name, frames, each, ms = () => 1000 / FPS) {
  const enc = encoder(OUT + `clips/${name}.mp4`);
  for (let f = 0; f < frames; f++) {
    await each(f);
    await step(1, ms(f));
    const b = await shot(page);
    await enc.put(b);
    if (f % 15 === 0) writeFileSync(OUT + `probe/${name}_${String(f).padStart(3, '0')}.jpg`, b);
    if (f % 60 === 59) await unpause(page);
  }
  await enc.close();
  console.log('ok', name);
}
const placeLook = (i, x, z, tx, ty, tz, eye = 1.6) => {
  const yaw = Math.atan2(-(tx - x), -(tz - z));
  const pitch = Math.atan2(ty - eye, Math.hypot(tx - x, tz - z));
  return ev(([i, x, z, y, p]) => window.__mdd.placeIn(i, x, z, y, p), [i, x, z, yaw, pitch]);
};

// ── 0:03–0:06 · A QUEDA: o dado cai pelo poço, a câmera por baixo dele olhando para cima (sem a abertura: o Escrivão não existe aqui) ──
if (SES === 'A' && want('q')) {
  await go(0);
  const S = await ev(() => { const R = window.__mdd.three().rooms[0]; return { x: R.shaft.x, y: R.shaft.y, z: R.shaft.z, top: R.wellTop.y }; });
  await ev(() => (window.__dropSpin = [4, 2.5, -3.5]));
  const y0 = S.top - 1.2;
  const dieAt = async () => { const o = await ev(() => window.__mdd.opening()); return [o.dieXZ[0], o.dieY, o.dieXZ[1]]; };
  await ev(([x, y, z]) => { window.__mdd.face(3); window.__mdd.drop(x, y, z); }, [S.x + 0.05, y0, S.z + 0.1]);
  const ys = [];
  await take('q', 96, async (f) => {
    const d = await dieAt();
    ys.push(+d[1].toFixed(2));
    const cx = Math.max(S.x - 0.6, Math.min(S.x + 0.6, d[0] + 0.28)), cz = Math.max(S.z - 0.6, Math.min(S.z + 0.6, d[2] - 0.22));
    const p = await W(0, cx, d[1] - 1.7, cz), t = await W(0, d[0], d[1], d[2]);
    await cam({ p, t, fov: 56 });
  }, () => (1000 / FPS) * 0.5);
  LOG.q = ys;
  await ev(() => (window.__dropSpin = undefined));
}

// ── 0:15–0:21 · TRÊS BRASEIROS, três salas, o mesmo gesto: o dado sai da mão e o braseiro acende ──
if (SES === 'A' && want('b')) {
  const alvos = [[1, 2], [19, 1], [8, 0]];
  for (let k = 0; k < alvos.length; k++) {
    const [i, si] = alvos[k];
    await go(i, true);
    await ev(() => window.__mdd.tool?.('die'));
    await ev(() => window.__mdd.face(3));
    const s = (await ev((i) => window.__mdd.sockets(i), i))[si];
    const r = rooms[i];
    // de onde o jogador joga: 2,6 m do braseiro, na direção do começo da sala
    let dx = r.sx - s[0], dz = r.sz - s[2];
    const dl = Math.hypot(dx, dz) || 1;
    const px = s[0] + (dx / dl) * 2.6, pz = s[2] + (dz / dl) * 2.6;
    await placeLook(i, px, pz, s[0], s[1] + 0.35, s[2]);
    await step(10);
    let lit = -1;
    await take('b' + (k + 1), 66, async (f) => {
      if (f === 10) await ev(() => window.__mdd.act());
      // (o gesto é o do jogo; o dado vai até a brasa: o arremesso é guiado para o soquete, como a mira ajuda no jogo)
      if (f === 22) await ev(([x, y, z]) => window.__mdd.drop(x, y, z), [s[0], s[1] + 0.35, s[2]]);
      if (lit < 0 && f > 22) {
        const ok = await ev((i) => (window.__fires ? Object.values(window.__fires).length : 0), i);
        void ok;
      }
    });
  }
}

// ── 0:21–0:25 · A LOUSA: as casas acendem (o 1º quadro d'A Lousa, copiando o número da parede; a sala-tutorial) ──
if (SES === 'A' && want('l')) {
  const i = 2;
  await go(i);
  const cells = await ev(() => window.__lousa().cells(0));
  const pts = await ev(async () => { const L = await import('/src/story/lexicon.ts'); return L.glyphsOf('n2')[0].p; });
  LOG.lousa = { cells, pts };
  const c4 = cells[4];
  const A = await W(i, c4[0] - 2.3, 1.5, c4[2] + 0.35), B = await W(i, c4[0] - 1.85, 1.47, c4[2] + 0.15);
  const T = await W(i, c4[0], c4[1], c4[2]);
  await take('l', 126, async (f) => {
    await cam({ p: lin(A, B, f / 125), t: T, fov: 56 });
    pts.forEach(async (cIdx, n) => {
      if (f === 12 + n * 30) { const c = cells[cIdx]; await ev(([x, y, z]) => { window.__mdd.face(3); window.__mdd.drop(x, y, z); }, [c[0], c[1] + 0.15, c[2]]); }
    });
  });
  LOG.lousaSolved = await ev(() => window.__lousa().l1);
}

// ── 0:41–0:46 · A DESCIDA: passos lentos no Poço de Carga (o caminho do cap. 1 para o 2) ──
if (SES === 'A' && want('d')) {
  const i = 24;
  await go(i);
  const r = rooms[i];
  const fx = -Math.sin(r.sy), fz = -Math.cos(r.sy);
  await take('d', 156, async (f) => {
    const u = f / 155;
    const ph = (f / FPS) * Math.PI * 2 * 0.75;
    const x = r.sx + fx * (0.3 + 2.6 * u), z = r.sz + fz * (0.3 + 2.6 * u);
    const gy = await ev(([i, x, z]) => { const R = window.__mdd.three().rooms[i]; return R.groundY ? R.groundY(x, z) : 0; }, [i, x, z]);
    const p = await W(i, x, gy + 1.6 + Math.abs(Math.sin(ph)) * 0.025, z);
    const t = await W(i, x + fx * 4, gy + 1.35 + Math.sin(ph * 0.5) * 0.01, z + fz * 4);
    await cam({ p, t, fov: 60 });
  });
}

// ── 0:46–0:49 · O NICHO: a pedra do altar racha e o ouro brilha nas frestas (sem o dado) ──
if (SES === 'A' && want('n')) {
  const i = 23;
  await go(i);
  const sl = await ev(() => window.__altar.state().slab);
  const A = await W(i, sl[0] - 0.15, 1.05, sl[2] + 1.5), B = await W(i, sl[0] - 0.05, 0.95, sl[2] + 1.1), T = await W(i, sl[0], sl[1] + 0.05, sl[2]);
  await take('n', 96, async (f) => {
    if (f === 6) await ev(() => window.__altar.crack());
    await cam({ p: lin(A, B, f / 95), t: T, fov: 40 });
  });
}

// ── 1:02–1:09 · O ESCURO: só o dado da mão, brilho fraco, o jogador andando (o mundo some) ──
if (SES === 'A' && want('e')) {
  const i = 14;
  await go(i, true);
  await ev(() => window.__mdd.tool?.('die'));
  await ev(() => { window.__mdd.three().scene.visible = false; });
  await take('e', 216, async (f) => {
    if (f === 152) await ev(() => window.__mdd.life('shake'));
    if (f % 10 === 0) await ev(() => (window.__mdd.three().scene.visible = false));
  });
}

// ── 0:25–0:29 · A PLACA: o dado de Peso na placa do corredor; ela afunda e a grade sobe (A Placa, cap. 2) ──
if (SES === 'B' && want('p')) {
  const i = 25;
  await go(i);
  const A = await W(i, 0.75, 1.45, -0.7), B = await W(i, 0.55, 1.4, -1.2), T = await W(i, 0, 0.7, -4.8);
  await take('p', 126, async (f) => {
    if (f === 15) await ev(() => { window.__mdd.face(2); window.__mdd.drop(0, 0.9, -5.4); });
    if (f % 15 === 0) (LOG.p ??= []).push(await ev(() => window.__c2placa().grades));
    await cam({ p: lin(A, B, f / 125), t: T, fov: 56 });
  });
}
writeFileSync(OUT + `v4_${SES}.json`, JSON.stringify(LOG));
await browser.close();
