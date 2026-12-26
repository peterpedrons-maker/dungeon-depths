// os planos do jogo de verdade (caps. 1 e 2): node jogo.mjs [planos...] [probe]
// 4 o balão do dado no preto · 5 o corredor (a Galeria dos Condenados) · 6 e 7 a frase que acende (o Tribunal dos Rumores) · 9a–9e os
// mecanismos · 10 o caderno
import { open, encoder, shot, probe, unpause, path, ease, FPS, OUT, HIDE } from './lib.mjs';
import { writeFileSync } from 'fs';
const args = process.argv.slice(2);
const P = args.includes('probe');
const only = args.filter((a) => a !== 'probe');
const sm = (a, b, x) => ease((x - a) / (b - a));
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => window.__vtStart());
const rooms = await ev(() => window.__mdd.rooms());
const W = (i, x, y, z) => ev(([i, x, y, z]) => window.__mdd.w(i, x, y, z), [i, x, y, z]);
const cam = (c) => ev((c) => (window.__trailerCam = c), c);
const go = async (i) => {
  await ev(() => (window.__trailerCam = undefined));
  await ev((i) => window.__mdd.goto(i), i);
  await step(30);
  await unpause(page);
};
const LOG = {};
// grava `frames` quadros; antes de cada um, `each(f)`; `pre` quadros sem gravar antes (o tempo anda)
async function take(name, frames, each, { ms = 1000 / FPS } = {}) {
  if (only.length && !only.includes(name)) return false;
  const enc = P ? null : encoder(OUT + `clips/${name}.mp4`);
  for (let f = 0; f < frames; f++) {
    await each(f);
    await step(1, typeof ms === 'function' ? ms(f) : ms);
    if (P) { if (f % 20 === 0 || f === frames - 1) await probe(page, `${name}_${String(f).padStart(3, '0')}`); }
    else await enc.put(await shot(page));
    if (f % 60 === 59) await unpause(page);
  }
  if (enc) await enc.close();
  console.log('ok', name);
  return true;
}
const want = (n) => !only.length || only.includes(n);

// ── 5 · O CORREDOR: a mão com o dado, andando devagar pela Galeria dos Condenados; uma tocha passa à direita ──
if (want('p5')) {
  const i = 14;
  await go(i);
  await ev(() => window.__mdd.noHud(false));
  await ev(() => window.__mdd.tool?.('die'));
  const r = rooms[i];
  // as tochas da sala (emissores), no mundo, para a câmera passar por uma
  const em = await ev((i) => { try { const R = window.__mdd.three().rooms[i]; return (R.emitters ?? []).slice(0, 40).map((e) => (e.position ? [e.position.x, e.position.y, e.position.z] : e.pos ? [e.pos.x, e.pos.y, e.pos.z] : null)); } catch (e) { return String(e); } }, i);
  LOG.p5em = em;
  const fw = [-Math.sin(r.sy), -Math.cos(r.sy)];
  const a = await W(i, r.sx, 1.6, r.sz - 1.0);
  const yawW = await ev(([i, y]) => { const R = window.__mdd.three(); return y; }, [i, r.sy]);
  // anda 4,2 m (0,7 m/s) pela linha da entrada, um pouco à direita; o olhar à frente, um nada para a direita no fim (a tocha)
  const L0 = await W(i, r.sx + 0.55, 1.6, r.sz - 0.6);
  const L1 = await W(i, r.sx + 0.75, 1.6, r.sz - 4.8);
  const T0 = await W(i, r.sx + 0.2, 1.45, r.sz - 14);
  const T1 = await W(i, r.sx + 1.4, 1.5, r.sz - 13);
  await take('p5', 180, async (f) => {
    const u = f / 179;
    const p = L0.map((v, k) => v + (L1[k] - v) * u);
    const ph = f / FPS * Math.PI * 2 * 0.85; // (o passo: 1,7 passos por segundo)
    p[1] += Math.sin(ph * 2) * 0.012;
    const t = T0.map((v, k) => v + (T1[k] - v) * sm(0.3, 1, u));
    t[1] += Math.sin(ph * 2 + 0.4) * 0.01;
    await cam({ p, t: [t[0] + Math.sin(ph) * 0.03, t[1], t[2]], fov: 58 });
    if (f === 75) await ev(() => window.__mdd.glance?.(0.6, 0.1, 0.9)); // (o dado olha a tocha que passa)
  });
}

// ── 6 e 7 · A FRASE QUE ACENDE: no Tribunal dos Rumores, a câmera chega devagar a uma parede de frases; uma linha pega fogo e o fogo corre
// glifo a glifo (o som: o fogo pega em 3,0 s e corre um glifo a cada 0,48 s; o jogo corre a 0,2 s por glifo: o tempo anda mais devagar
// enquanto o fogo corre) ──
if (want('p6') || want('p7') || want('cal6')) {
  const i = 23;
  const K = +(process.env.SPOT ?? 1);
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const f0 = await ev(() => window.__fires['O Tribunal dos Rumores']());
  const [sx, sy, sz, yaw] = f0.spots[K];
  const nx = Math.sin(yaw), nz = Math.cos(yaw);
  // a calibragem: do soltar o dado até o fogo pegar (quadros) e quantos glifos a linha tem
  const fireNow = async () => (await ev((i) => window.__mdd.glyphFire(i), i)).join(' ');
  const drop = () => ev(([x, y, z]) => { window.__mdd.face(3); window.__mdd.drop(x, y, z); }, [sx + nx * 0.12, sy + 0.25, sz + nz * 0.12]);
  const base = await fireNow();
  await drop();
  let catchF = -1;
  const hist = [];
  for (let f = 0; f < 150; f++) {
    await step(1);
    const s = await fireNow();
    hist.push(s);
    if (catchF < 0 && s !== base) catchF = f;
  }
  LOG.cal6 = { catchF, last: hist[hist.length - 1], hist: hist.filter((_, k) => k % 5 === 0) };
  writeFileSync(OUT + 'cal6.json', JSON.stringify(LOG.cal6, null, 1));
  console.log('cal6', catchF, hist[hist.length - 1]);
  const nG = +(process.env.NG ?? 7);
  const slow = +(process.env.SLOW ?? (0.2 * nG) / (0.48 * 7)); // (a linha toda em 3,36 s de vídeo)
  const C0 = await W(i, sx + nx * 4.6, 1.62, sz + nz * 4.6 + 0.4);
  const C1 = await W(i, sx + nx * 2.3, 1.58, sz + nz * 2.3 + 0.15);
  const TG = await W(i, sx, sy + 0.05, sz);
  const TG1 = await W(i, sx, sy, sz - 0.35);
  if (want('p6')) {
    await ev(() => window.__mdd.reset());
    await step(20);
    await unpause(page);
    // o fogo pega em 3,0 s (quadro 90): solta o dado `catchF` quadros antes, contando o tempo lento depois do quadro 90
    const dropAt = +(process.env.DROPAT ?? 90 - catchF); // (medido no vídeo: o fogo pega ~15 quadros depois de o dado bater)
    await take('p6', 210, async (f) => {
      const u = sm(0, 210, f);
      const p = C0.map((v, k) => v + (C1[k] - v) * u);
      const t = TG.map((v, k) => v + (TG1[k] - v) * u);
      await cam({ p, t, fov: 54 });
      if (f === dropAt) await drop();
    }, { ms: (f) => (f < 90 ? 1000 / FPS : (1000 / FPS) * slow) });
  }
  if (want('p7')) {
    await ev(() => window.__mdd.reset());
    await step(20);
    await unpause(page);
    // o close: um glifo do meio da linha, de perto, com o fogo andando no risco (devagar)
    const G = await W(i, sx, sy, sz - 0.25);
    const P0 = await W(i, sx + nx * 0.85, sy + 0.08, sz + nz * 0.85 - 0.1);
    const P1 = await W(i, sx + nx * 0.7, sy + 0.05, sz + nz * 0.7 - 0.15);
    await drop();
    await step(catchF + 2);
    await take('p7', 90, async (f) => {
      const u = f / 89;
      await cam({ p: P0.map((v, k) => v + (P1[k] - v) * u), t: G, fov: 40 });
    }, { ms: (1000 / FPS) * 0.45 });
  }
}

// ── 9 · OS MECANISMOS (cinco cortes de 1,2 s: 0:39,0 · 40,2 · 41,4 · 42,6 · 43,8): a porta, a balança, a corrente, a ponte, os braseiros ──
if (want('p9a')) {
  // a porta de pedra subindo (A Balança Acesa; `doorPeek` leva a laje do fechado ao aberto)
  const i = 31;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const r = rooms[i];
  const A = await W(i, 0.35, r.dy + 1.35, r.door + 3.9), B = await W(i, 0.25, r.dy + 1.4, r.door + 3.4);
  const T = await W(i, 0, r.dy + 1.55, r.door);
  await take('p9a', 36, async (f) => {
    const u = f / 35;
    await cam({ p: A.map((v, k) => v + (B[k] - v) * u), t: T, fov: 52 });
    await ev((v) => window.__mdd.doorPeek(v), 0.02 + 0.8 * ease(Math.min(1, (f + 2) / 34)));
  });
  await ev(() => window.__mdd.doorPeek(null));
}
if (want('p9b')) {
  // o prato da balança afundando (A Balança, cap. 1): a corda queima e o peso cai; o prato bate no fim do curso 0,62 s depois do corte
  const i = 11;
  await go(i);
  await ev((i) => window.__mdd.placeIn(i, 0, 5.0, 0, 0), i);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, -0.2, 1.35, 3.6), B = await W(i, -0.45, 1.42, 3.15), TA = await W(i, -1.4, 2.15, 0), TB = await W(i, -1.5, 2.05, 0);
  await cam({ p: A, t: TA, fov: 52 });
  await ev(() => window.__balanca.burn(0));
  await step(+(process.env.BAL ?? 41));
  await take('p9b', 36, async (f) => {
    const u = f / 35;
    await cam({ p: A.map((v, k) => v + (B[k] - v) * u), t: TA.map((v, k) => v + (TB[k] - v) * u), fov: 52 });
  });
}
if (want('p9c')) {
  // a corrente correndo na roda (A Volta à Biblioteca: o elevador; queimar uma corda do cesto e a roda gira)
  const i = 33;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const c = await ev(() => window.__elevador.cesto());
  const A = await W(i, c[0] + 0.3, 1.5, c[2] + 3.0), B = await W(i, c[0] + 0.2, 1.6, c[2] + 2.6);
  const TA = await W(i, c[0], 6, c[2]), TB = await W(i, c[0], 7, c[2]);
  await cam({ p: A, t: TA, fov: 56 });
  const lg = [];
  await ev(() => window.__elevador.burn('k1'));
  for (let f = 0; f < +(process.env.CHAIN ?? 45); f++) { await step(1); lg.push(await ev(() => window.__elevador.state().cesto)); }
  LOG.p9c = lg;
  await take('p9c', +(process.env.CHAINF ?? 36), async (f) => {
    const u = f / 35;
    if (f % 6 === 0) LOG.p9c.push(await ev(() => window.__elevador.state().cesto));
    await cam({ p: A.map((v, k) => v + (B[k] - v) * u), t: TA.map((v, k) => v + (TB[k] - v) * u), fov: 56 });
  });
}
if (want('p9d')) {
  // a ponte levadiça subindo e batendo no lugar (As Pontes Levadiças: queimar a corda de baixo da laje X)
  const i = 32;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const r = rooms[i];
  const A = await W(i, 1.6, 1.7, r.sz - 0.4), B = await W(i, 1.35, 1.75, r.sz - 0.8);
  const T0 = await W(i, 0, -0.6, -3), T1 = await W(i, 0, -0.1, -3);
  await cam({ p: A, t: T0, fov: 56 });
  const lg = [];
  await ev((id) => window.__levadicas.burn(id), process.env.ROPE ?? 'xa2');
  let top = -1;
  for (let f = 0; f < 150; f++) {
    await step(1);
    const y = await ev(() => window.__levadicas.state().pontes[0].laje);
    lg.push(y);
    if (top < 0 && f > 10 && Math.abs(y - lg[lg.length - 2]) < 1e-4 && y > -2.9) top = f;
  }
  LOG.p9d = { lg, top };
  writeFileSync(OUT + 'p9d_cal.json', JSON.stringify(LOG.p9d));
  // (a corda e a laje voltam: a sala repõe; de novo, agora gravando: a ponte bate 15 quadros depois do corte)
  await ev(() => window.__levadicas.reset());
  await step(10);
  await cam({ p: A, t: T0, fov: 56 });
  await ev((id) => window.__levadicas.burn(id), process.env.ROPE ?? 'xa2');
  await step(Math.max(0, top - 15));
  await take('p9d', 36, async (f) => {
    const u = f / 35;
    await cam({ p: A.map((v, k) => v + (B[k] - v) * u), t: T0.map((v, k) => v + (T1[k] - v) * u), fov: 56 });
  });
}
if (want('p9e')) {
  // os braseiros acendendo em fila no chão (O Fogo que Corre: o fogo desce pelas canaletas); grava 3 s e o corte escolhe 1,2 s
  const i = 19;
  await go(i);
  await ev((i) => window.__mdd.placeIn(i, 0, 1.0, 0, 0), i);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, 3.2, 7.2, 0.6), B = await W(i, -1.2, 6.4, -1.2), TA = await W(i, 0, 0.6, -8.8), TB = await W(i, 0, 0.8, -9.6);
  await cam({ p: A, t: TA, fov: 62 });
  const s4 = (await ev(() => window.__fires['O Fogo que Corre']().sock))[4];
  await ev((s) => { window.__mdd.face(3); window.__mdd.drop(s[0], s[1] + 0.3, s[2]); }, s4);
  await step(+(process.env.FOGO ?? 12));
  await take('p9e', 90, async (f) => {
    const u = f / 89;
    await cam({ p: A.map((v, k) => v + (B[k] - v) * u), t: TA.map((v, k) => v + (TB[k] - v) * u), fov: 62 });
  });
}

// ── 10 · O CADERNO: abre (0,2 s), os glifos com as anotações à mão, e as folhas viram até o mapa com os furos de luz (1,3 · 2,15 · 3,0 s) ──
if (want('p10')) {
  const i = +(process.env.R10 ?? 5);
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  await ev(() => {
    const m = window.__mdd;
    for (const id of ['voce', 'condenado', 'boato', 'acender', 'brasa', 'fogo', 'grande', 'pequeno', 'igual', 'antes', 'depois', 'verdade', 'conf', 'n1', 'n2', 'n3', 'n4', 'todos', 'ler', 'dado', 'viver', 'dar', 'eu', 'perg']) m.seen(id);
    const N = { voce: 'you', acender: 'light it', brasa: 'ember', boato: 'rumor? lie?', grande: 'big', pequeno: 'small', igual: 'same', condenado: 'condemned?', antes: 'before', n2: 'two', dado: 'the die', ler: 'read' };
    for (const [k, v] of Object.entries(N)) m.note(k, v);
    for (const r of m.rooms().slice(0, 25)) { m.visit(r.n.replace(/^Sala \d+ · /, '')); m.visit(r.n); }
  });
  await step(5);
  const lay = await ev(() => window.__mdd.bookLayout());
  LOG.p10 = lay;
  const flips = { [Math.round(1.3 * FPS)]: lay.dictAt, [Math.round(2.15 * FPS)]: lay.dictAt + 1, [Math.round(3.0 * FPS)]: lay.mapAt };
  await take('p10', 120, async (f) => {
    if (f === 0) await ev(() => window.__mdd.diary(true));
    if (flips[f] != null) await ev((n) => window.__mdd.bookClick(`goto:${n}`), flips[f]);
  });
  await ev(() => window.__mdd.diary(false));
  await step(30);
}

// ── 4 · O BALÃO DO DADO NO PRETO: o mundo some; o dado da mão vem ao meio, olha para o jogador, curioso, e diz VOCÊ · CONDENADO · BOATO
// (os glifos aparecem em 1,2 · 2,4 · 3,6 s: o relógio anda a 1,1/1,2 para o balão escrever no passo do som); no BOATO, o quase-sorriso ──
if (want('p4')) {
  const i = 0;
  await go(i);
  await ev(() => window.__mdd.noHud(false));
  await ev(() => window.__mdd.tool?.('die'));
  await ev(() => {
    const T = window.__mdd.three();
    T.rooms.forEach((r) => (r.group.visible = false));
    window.__trailerCam = { p: [0, -500, 0], t: [0, -500, -5], fov: 55 };
  });
  await page.addStyleTag({ content: '.boato{display:flex!important;zoom:1.45}' });
  await step(10);
  const pos = await ev(() => { const s = getComputedStyle(document.documentElement); const b = getComputedStyle(document.body); return [s.getPropertyValue('--die-x') || b.getPropertyValue('--die-x'), s.getPropertyValue('--die-y') || b.getPropertyValue('--die-y')]; });
  LOG.p4pos = pos;
  const dx = parseFloat(pos[0]) || 72, dy = parseFloat(pos[1]) || 80;
  const Z = +(process.env.ZOOM ?? 1.25);
  await page.addStyleTag({ content: `#root{transform-origin:${dx}% ${dy}%;transform:translate(${50 - dx}vw,${70 - dy}vh) scale(${Z})} html,body{background:#000}` });
  const k = 1100 / 1200;
  await take('p4', 150, async (f) => {
    if (f === 8) await ev(() => window.__mdd.glance?.(0, 0, 1.2));
    if (f === 10) await ev(() => window.__mdd.expr('curioso', 3.4, 2));
    if (f === Math.round(1.05 * FPS)) await ev(() => window.__mdd.dieSay(['voce', 'condenado', 'boato']));
    if (f === Math.round(3.85 * FPS)) await ev(() => window.__mdd.expr('alegria', 1.4, 1));
  }, { ms: (1000 / FPS) * k });
}

// ── versão 2: mais mecanismos (gravados com folga; o corte escolhe ~1 s) ──
const lin = (A, B, u) => A.map((v, k) => v + (B[k] - v) * u);
if (want('m8')) {
  // a grade subindo (A Placa: o dado de Peso na placa do corredor ergue a grade dele)
  const i = 25;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, 0.7, 1.45, -0.6), B = await W(i, 0.55, 1.5, -1.0), T = await W(i, 0, 1.5, -3.6);
  await cam({ p: A, t: T, fov: 56 });
  await ev(() => { window.__mdd.face(2); window.__mdd.drop(0, 0.6, -5.4); });
  await step(+(process.env.GR ?? 10));
  await take('m8', 75, async (f) => cam({ p: lin(A, B, f / 74), t: T, fov: 56 }));
}
if (want('m9')) {
  // a Ponte de Frases: uma frase acende em ouro e a laje dela sobe do fosso (depois da queda, a sala volta sem a ponte)
  const i = 13;
  await go(i);
  await ev((i) => window.__mdd.placeIn(i, 2.8, -15, 0, 0), i);
  await step(30 * 6);
  await ev((i) => window.__mdd.placeIn(i, 0, -0.3, 0, 0), i);
  await step(20);
  await unpause(page);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, 2.6, 1.7, -2.0), B = await W(i, 2.1, 1.45, -2.7), TA = await W(i, -3.6, 0.5, -6.5), TB = await W(i, -3.7, 0.7, -6.5);
  await cam({ p: A, t: TA, fov: 55 });
  const s2 = (await ev(() => window.__fires['A Ponte de Frases']().spots))[2];
  const sw = [s2[0] + 0.3, s2[1], s2[2]];
  await ev((s) => { window.__mdd.face(3); window.__mdd.drop(...s); }, sw);
  await take('m9', 90, async (f) => cam({ p: lin(A, B, f / 89), t: lin(TA, TB, f / 89), fov: 55 }));
}
if (want('m10')) {
  // o Claustro do Vento: o fogaréu e o vento; as fagulhas queimam o estandarte
  const i = 20;
  await go(i);
  await ev((i) => window.__mdd.placeIn(i, 0, -1.0, 0, 0), i);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, -3.0, 1.0, -7.0), B = await W(i, -3.1, 1.3, -8.0), TA = await W(i, -2.3, 2.3, -12.4), TB = await W(i, -2.3, 2.9, -13.0);
  await cam({ p: A, t: TA, fov: 54 });
  await ev(() => { window.__vento.setWind(0.4); window.__vento.light(0); });
  await step(+(process.env.VE ?? 20));
  await take('m10', 120, async (f) => cam({ p: lin(A, B, f / 119), t: lin(TA, TB, f / 119), fov: 54 }));
}
if (want('m11')) {
  // o 1º fogo, de perto: o dado cai no braseiro do Poço e a chama sobe
  const i = 0;
  await go(i);
  await ev((i) => window.__mdd.placeIn(i, 0, -2.0, 0, 0), i);
  await ev(() => window.__mdd.noHud(true));
  const A = await W(i, 1.3, 1.3, -6.2), B = await W(i, 1.65, 1.22, -6.75), TA = await W(i, 2.6, 1.2, -8.0), TB = await W(i, 2.6, 1.3, -8.0);
  await cam({ p: A, t: TA, fov: 46 });
  const so = (await ev((i) => window.__mdd.sockets(i), i))[0];
  const sw = [so[0], so[1] + 0.4, so[2]];
  await ev((s) => { window.__mdd.face(3); window.__mdd.drop(...s); }, sw);
  await take('m11', 75, async (f) => cam({ p: lin(A, B, f / 74), t: lin(TA, TB, f / 74), fov: 46 }));
}

if (want('m12')) {
  // outra porta de pedra subindo (A Balança que Fala), de mais perto e de baixo
  const i = 39;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const r = rooms[i];
  const A = await W(i, -0.5, r.dy + 1.0, r.door + 2.9), B = await W(i, -0.35, r.dy + 1.1, r.door + 2.5);
  const T = await W(i, 0, r.dy + 1.9, r.door);
  await take('m12', 36, async (f) => {
    await cam({ p: lin(A, B, f / 35), t: T, fov: 56 });
    await ev((v) => window.__mdd.doorPeek(v), 0.02 + 0.85 * ease(Math.min(1, (f + 2) / 34)));
  });
  await ev(() => window.__mdd.doorPeek(null));
}

// ── versão 3: mecanismos de salas que não aparecem em mais nenhum plano (o alvo em coordenadas da sala; a câmera vem do começo da sala) ──
async function mec(name, i, alvo, acao, { k = 0.45, fr = 75, pre = 6, fov = 54, y = 1.6 } = {}) {
  if (!want(name)) return;
  await go(i);
  await ev(() => window.__mdd.noHud(true));
  const r = rooms[i];
  const T = await alvo();
  const sx = r.sx + (T[0] - r.sx) * k, sz = r.sz + (T[2] - r.sz) * k;
  const A = await W(i, sx, y, sz), B = await W(i, sx + (T[0] - sx) * 0.12, y - 0.05, sz + (T[2] - sz) * 0.12), TW = await W(i, T[0], T[1], T[2]);
  await cam({ p: A, t: TW, fov });
  await acao(T);
  await step(pre);
  await take(name, fr, async (f) => cam({ p: lin(A, B, f / (fr - 1)), t: TW, fov }));
}
const dropAt = (face, x, y, z) => ev(([f, x, y, z]) => { window.__mdd.face(f); window.__mdd.drop(x, y, z); }, [face, x, y, z]);
await mec('m13', 6, async () => { const b = (await ev(() => window.__chama().bowls))[0]; return [b[0], b[1] + 0.2, b[2]]; }, (T) => dropAt(3, T[0], T[1] + 0.35, T[2]));
await mec('m14', 26, async () => { const p = (await ev(() => window.__c2pratos().pans))[0]; return [p.x, p.h + 0.2, p.z]; }, (T) => dropAt(2, T[0], T[1] + 0.7, T[2]), { pre: 2 });
await mec('m15', 30, async () => { const g = await ev(() => window.__gangorras.state().gangs[0].e); const c = await ev((n) => window.__gangorras.cell(n), g[0]); return [c[0], 0.5, c[1]]; }, (T) => dropAt(2, T[0], T[1] + 0.8, T[2]), { pre: 2, k: 0.35, fov: 58 });
await mec('m16', 2, async () => { const c = (await ev(() => window.__lousa().cells(0)))[4]; return c; }, (T) => dropAt(3, T[0], T[1] + 0.15, T[2]), { k: 0.55 });
await mec('m17', 27, async () => { const G = await ev(() => window.__c2contrapeso().G.cesto); return [(G.x0 + G.x1) / 2, (G.cima ?? 0.5) + 0.1, (G.z0 + G.z1) / 2]; }, (T) => dropAt(2, T[0], T[1] + 0.8, T[2]), { pre: 2, k: 0.3, fov: 60 });
writeFileSync(OUT + 'jogo_log.json', JSON.stringify(LOG, null, 1));
await browser.close();
