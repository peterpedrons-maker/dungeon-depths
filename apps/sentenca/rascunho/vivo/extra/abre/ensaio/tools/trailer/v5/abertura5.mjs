// A1 e A2 (o trailer de 14/12): a abertura de verdade, passada sem gravar até o braço dele. node abertura5.mjs [lento] [so=A1]
//  A1: a câmera da queda (a mesma conta da fase 8 do opening.ts), com o Escrivão escondido (`__mdd.semEscrivao`: o corpo some, o dado na mão
//      dele fica): 0,5 s com o dado parado lá em cima, a queda, e a câmera segue até depois do baque (o corte é na montagem, antes do baque).
//      `lento` grava a queda com o relógio a 0,75 (A1K muda): a queda dura ~4 s, como no roteiro.
//  A2: a 1ª conversa do dado, como no jogo (o olhar desce até ele, ele acorda, olha em volta e fala; o balão fica, o resto da interface some).
import { open, encoder, shot, unpause, soundLog, FPS, OUT } from './lib5.mjs';
import { writeFileSync } from 'fs';
const args = process.argv.slice(2);
const LENTO = args.includes('lento');
const SO = (args.find((a) => a.startsWith('so=')) ?? '').slice(3);
const K = LENTO ? +(process.env.A1K ?? 0.75) : 1;
const { browser, page, ev, step } = await open({ url: '?titulo=0&splash=0&lang=en', progress: null });
await ev(() => window.__vtStart());
await soundLog(ev);
const log = [];
const marks = {};
let dlgSince = -1, promptSince = -1, door = false;
const ring = [];
let recA1 = null, nA1 = 0, a1Start = -1, cutF = -1, impactF = -1, lastY = null, lastVy = 0, restF = -1;
let recA2 = null, nA2 = 0, a2T0 = -1, ph10F = -1, endF = -1;
let ph = null;
const cam = (c) => ev((c) => (window.__trailerCam = c), c);
const nameA1 = LENTO ? 'A1_lento' : 'A1';
for (let f = 0; f < 24 * 260; f++) {
  const inFall = ph !== null && ph >= 6 && ph < 9 && !(recA1 === null && nA1 > 0);
  await step(1, (1000 / FPS) * (inFall && a1Start >= 0 ? K : 1));
  const st = await ev(() => {
    const m = window.__mdd;
    const op = m.opening();
    return { ph: op.ph, walk: op.walk, cc: op.cine, die: op.die, dieY: op.dieY, inv: m.inv(), next: !!document.querySelector('.dlg-next'), dlg: !!document.querySelector('.dlg'), prompt: document.querySelector('.prompt span')?.textContent ?? null, cine: m.cine(), t: window.__vtNow() / 1000, boato: !!document.querySelector('.boato') };
  });
  ph = st.ph;
  if (f % 30 === 0) await unpause(page);
  if (st.next) {
    if (dlgSince < 0) dlgSince = f;
    if (f - dlgSince > 20) { await page.keyboard.press('Enter'); dlgSince = -1; }
  } else dlgSince = -1;
  if (st.prompt && !/Pegar|Pick|Take/.test(st.prompt)) {
    if (promptSince < 0) promptSince = f;
    if (f - promptSince > 15) { await ev(() => window.__mdd.interact()); promptSince = -1; }
  } else promptSince = -1;
  if (!door && f > 40 && !st.cine.intro && !st.walk && !st.cc && !st.inv.die && st.ph === null && !st.dlg) {
    door = true;
    await ev(() => window.__mdd.placeIn(0, 0, -7.6, 0, 0));
  }
  if (st.ph !== null && st.ph >= 4 && st.ph < 9.2) await ev(() => window.__mdd.semEscrivao(true));
  // ── A1: do fim do braço (fase 6) em diante, a câmera da queda; os últimos 12 quadros antes de soltar ficam guardados ──
  if (st.ph !== null && st.ph >= 6 && nA1 === 0 && !recA1) {
    const P = await ev(() => window.__mdd.pocoMundo());
    const dw = st.ph >= 8 ? P.die : P.hand;
    const sh = P.shaft, W = P.well;
    const kx = Math.max(sh[0] - 0.6, Math.min(sh[0] + 0.6, dw[0] + 0.28));
    const cz = Math.max(sh[2] - 0.6, Math.min(sh[2] + 0.6, dw[2] - 0.22));
    await cam({ p: [kx, Math.min(dw[1] - 1.6, W[1] - 4.5), cz], t: dw, fov: 56 });
    if (st.ph < 8) {
      await step(0, 0);
      ring.push(await shot(page));
      if (ring.length > 12) ring.shift();
    } else {
      recA1 = encoder(OUT + `clips/${nameA1}.mp4`);
      for (const b of ring) { await recA1.put(b); nA1++; }
      a1Start = st.t - (ring.length / FPS) * K;
      marks.A1 = { soltou: +(ring.length / FPS).toFixed(3) };
    }
  }
  if (recA1) {
    const P = await ev(() => window.__mdd.pocoMundo());
    const dw = P.die, sh = P.shaft, W = P.well;
    const kx = Math.max(sh[0] - 0.6, Math.min(sh[0] + 0.6, dw[0] + 0.28));
    const cz = Math.max(sh[2] - 0.6, Math.min(sh[2] + 0.6, dw[2] - 0.22));
    const cy = Math.max(P.floor + 0.35, Math.min(dw[1] - 1.6, W[1] - 4.5));
    await cam({ p: [kx, cy, cz], t: dw, fov: 56 });
    // (o quadro é tirado com a câmera já posta: um passo de zero para o motor redesenhar)
    await step(1, 0);
    const b = await shot(page);
    await recA1.put(b);
    if (nA1 % 6 === 0) writeFileSync(OUT + `probe/${nameA1}_${String(nA1).padStart(3, '0')}.jpg`, b);
    const vy = lastY === null ? 0 : dw[1] - lastY;
    if (cutF < 0 && st.ph >= 8.5) cutF = nA1; // (o corte do jogo: o dado perto do teto da sala)
    if (impactF < 0 && lastY !== null && lastVy < -1e-4 && vy >= -1e-4 && dw[1] < P.floor + 1.0) impactF = nA1;
    lastVy = vy;
    lastY = dw[1];
    log.push({ n: nA1, ph: st.ph, y: +dw[1].toFixed(3), cam: +cy.toFixed(2) });
    nA1++;
    if (impactF > 0 && nA1 >= impactF + 12) {
      await recA1.close();
      recA1 = null;
      await cam(undefined);
      marks.A1 = { ...marks.A1, corteDoJogo: cutF > 0 ? +(cutF / FPS).toFixed(3) : null, baque: +(impactF / FPS).toFixed(3), quadros: nA1, lento: LENTO };
      console.log('ok', nameA1, JSON.stringify(marks.A1));
      if (LENTO || SO === 'A1') break;
    }
  }
  // ── A2: do meio da virada do olhar para o dado (fase 10) até 0,5 s depois de ele terminar de falar ──
  if (!LENTO && SO !== 'A1') {
    if (ph10F < 0 && st.ph === 11) ph10F = f;
    if (!recA2 && nA2 === 0 && st.ph !== null && st.ph >= 10 && st.ph < 11.5) {
      await page.addStyleTag({ content: '.boato{display:flex!important}' });
      recA2 = encoder(OUT + 'clips/A2.mp4');
      a2T0 = st.t;
    }
    if (recA2) {
      const b = await shot(page);
      await recA2.put(b);
      if (nA2 % 12 === 0) writeFileSync(OUT + `probe/A2_${String(nA2).padStart(3, '0')}.jpg`, b);
      log.push({ n2: nA2, ph: st.ph, boato: st.boato, t: +(st.t - a2T0).toFixed(3) });
      nA2++;
      if (endF < 0 && st.ph === null) endF = nA2;
      if (endF > 0 && nA2 >= endF + 12) {
        await recA2.close();
        recA2 = null;
        break;
      }
    }
  }
}
// os sons do jogo, com o tempo de cada clipe
const snd = await ev(() => window.__sndLog);
writeFileSync(OUT + `abertura5_${LENTO ? 'lento' : 'normal'}.json`, JSON.stringify({ marks, a1Start, a2T0, K, log, snd }, null, 0));
await browser.close();
console.log('ok abertura5', JSON.stringify(marks));
