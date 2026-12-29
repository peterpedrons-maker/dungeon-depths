// os planos 2 e 3: a abertura de verdade (DESIGN.md §187). Passa rápido (sem gravar) pelo acordar, a porta e a caminhada; grava o olhar para
// cima e a cabeça dele surgindo (2); passa pela conversa; grava do braço estendido até o dado bater no chão (3, cortado depois no impacto)
import { open, encoder, shot, unpause, FPS, OUT } from './lib.mjs';
import { writeFileSync } from 'fs';
const { browser, page, ev, step } = await open({ url: '?titulo=0&splash=0&lang=en', progress: null });
await ev(() => window.__vtStart());
const log = [];
let dlgSince = -1, promptSince = -1, door = false;
let rec2 = null, rec3 = null, n2 = 0, n3 = 0, landF = -1;
for (let f = 0; f < 30 * 200; f++) {
  await step(1);
  const st = await ev(() => {
    const m = window.__mdd;
    const op = m.opening();
    return { ph: op.ph, walk: op.walk, cc: op.cine, die: op.die, dieY: op.dieY, inv: m.inv(), next: !!document.querySelector('.dlg-next'), dlg: !!document.querySelector('.dlg'), prompt: document.querySelector('.prompt span')?.textContent ?? null, cine: m.cine() };
  });
  if (f % 30 === 0) await unpause(page);
  if (st.next) {
    if (dlgSince < 0) dlgSince = f;
    if (f - dlgSince > (rec2 || rec3 ? 6 : 20)) { await page.keyboard.press('Enter'); dlgSince = -1; }
  } else dlgSince = -1;
  if (st.prompt && !/Pegar|Pick|Take/.test(st.prompt)) {
    if (promptSince < 0) promptSince = f;
    if (f - promptSince > 15) { await ev(() => window.__mdd.interact()); promptSince = -1; }
  } else promptSince = -1;
  if (!door && f > 40 && !st.cine.intro && !st.walk && !st.cc && !st.inv.die && st.ph === null && !st.dlg) {
    door = true;
    await ev(() => window.__mdd.placeIn(0, 0, -7.6, 0, 0));
  }
  // 2: do instante em que o olhar chega lá em cima (fase 3,5), 6 s
  if (!rec2 && n2 === 0 && st.ph === 3.5) { rec2 = encoder(OUT + 'clips/p2_raw.mp4'); log.push({ f, ev: 'p2' }); }
  if (rec2) {
    await rec2.put(await page.screenshot({ type: 'jpeg', quality: 96 }));
    if (++n2 >= 30 * 13) { await rec2.close(); rec2 = null; log.push({ f, ev: 'p2 fim' }); if (process.env.ONLY2) break; }
  }
  // 3: do braço (fase 6) até 1 s depois de o dado parar
  if (!rec3 && n3 === 0 && st.ph >= 6 && st.ph < 9) { rec3 = encoder(OUT + 'clips/p3_raw.mp4'); log.push({ f, ev: 'p3' }); }
  if (rec3) {
    await rec3.put(await page.screenshot({ type: 'jpeg', quality: 96 }));
    log.push({ f, n3, ph: st.ph, die: st.die, y: st.dieY, cc: st.cc });
    n3++;
    if (landF < 0 && st.ph === 9) landF = n3;
    if (n3 > 30 * 16 || (landF > 0 && n3 > landF + 45)) { await rec3.close(); rec3 = null; break; }
  }
}
writeFileSync(OUT + 'abertura_log.json', JSON.stringify(log));
await browser.close();
console.log('ok abertura', landF);
