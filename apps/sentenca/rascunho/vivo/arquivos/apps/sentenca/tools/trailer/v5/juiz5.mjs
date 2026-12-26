// F1, F2 e F3 (o fim do trailer de 14/12) na sala do Juiz (?ir=juiz; juizsala.ts, DESIGN.md §210), numa tomada só, pelos olhos do jogador:
// anda devagar pelo corredor que se desfaz até o branco (F1); no escuro, só o dado na mão e os passos, até o tremor (F2); a revelação inteira,
// com o olhar preso pelo jogo na cátedra (F3). Depois a tomada é cortada em três clipes com sobra (clips/F1.mp4, F2.mp4, F3.mp4).
// node juiz5.mjs [probe] [z0=29.5] [v=1.5]
import { open, encoder, shot, unpause, soundLog, sway, FPS, OUT } from './lib5.mjs';
import { writeFileSync } from 'fs';
import { execFileSync } from 'child_process';
const args = process.argv.slice(2);
const PROBE = args.includes('probe');
const arg = (k, d) => +(args.find((a) => a.startsWith(k + '=')) ?? `=${d}`).split('=')[1];
const Z0 = arg('z0', 29.5); // onde a tomada começa, no corredor (o branco sobe de 28,5 a 19,5)
const V = arg('v', 1.5); // m/s no corredor
const VD = arg('vd', 4.2); // o empurrão no escuro (o jogo freia o passo lá: ritmo 0,42)
const SALTO = arg('salto', 1.6); // s de escuro andando antes do salto invisível para perto do tremor
const ZS = arg('zs', 10.4); // para onde o salto leva (o tremor é em z = 8)
const TFIM = arg('tfim', 19.0); // até quantos segundos depois do tremor a tomada vai
const { browser, page, ev, step } = await open({ url: '?ir=juizprova&titulo=0&splash=0&lang=en' });
await page.addStyleTag({ content: '.vignette{display:none!important}' });
await ev(() => window.__vtStart());
await step(30);
await unpause(page);
await ev(() => { window.__juizSala.hud(false); window.__semGiz = true; window.__mdd.noHud(false); });
await soundLog(ev);
await ev(() => window.__juizSala.etapa('corredor'));
await step(2);
const W = (x, y, z) => ev(([x, y, z]) => window.__mdd.w(0, x, y, z), [x, y, z]);
// o lugar do começo, olhando o fundo
const P0 = await W(0, 0, Z0);
await ev(([x, z]) => window.__mdd.place(x, z, 0, -0.03), [P0[0], P0[2]]);
await step(3);
const yaw0 = await ev(() => window.__mdd.yaw());
const tgt = await W(0, 1.75, -40);
const enc = PROBE ? null : encoder(OUT + 'clips/F_tomada.mp4');
const log = [];
let f = 0, fase = 'corredor', tEscuro = -1, tBranco = -1, tTremor = -1, saltou = false;
const t0 = await ev(() => window.__vtNow() / 1000);
let yaw = yaw0, pitch = -0.03;
for (; f < 24 * 60; f++) {
  const st = await ev(() => ({ ...window.__juizSala.estado(), cam: window.__mdd.three().camera.position.toArray() }));
  const t = f / FPS;
  if (st.fase !== fase) {
    if (st.fase === 'branco') tBranco = t;
    if (st.fase === 'escuro') tEscuro = t;
    if (st.fase === 'juiz') tTremor = t;
    fase = st.fase;
  }
  if (fase !== 'juiz') {
    // o olhar: o fundo do corredor, com o tremor leve de quem anda; o passo: o analógico (no escuro, mais fundo, o jogo freia)
    const c = st.cam;
    const ty = Math.atan2(-(tgt[0] - c[0]), -(tgt[2] - c[2]));
    const tp = Math.atan2(tgt[1] - c[1], Math.hypot(tgt[0] - c[0], tgt[2] - c[2]));
    yaw += (ty - yaw) * 0.08;
    pitch += (tp - pitch) * 0.08;
    const [sy, sp] = sway(t, 1.2);
    const v = fase === 'escuro' ? VD : V;
    const m = 0.12 + 0.78 * Math.pow(Math.min(1, v / 4.2), 1 / 1.2);
    await ev(([y, p, m]) => { window.__mdd.look(y, p); window.__mdd.stick(0, -m); }, [yaw + sy, pitch + sp, m]);
    // no escuro nada se vê (só o dado na mão): depois de SALTO s andando, o jogador é levado para perto do tremor, sem se ver
    if (fase === 'escuro' && !saltou && t - tEscuro > SALTO) {
      saltou = true;
      const Q = await W(0, 0, ZS);
      await ev(([x, z, y, p]) => window.__mdd.place(x, z, y, p), [Q[0], Q[2], yaw + sy, pitch + sp]);
      log.push({ f, salto: ZS });
    }
  } else if (f > 0) await ev(() => window.__mdd.stick(0, 0));
  await step(1);
  log.push({ f, fase: st.fase, T: st.T, z: st.z, P: st.P, branco: st.branco });
  const b = PROBE && f % 12 !== 0 ? null : await shot(page);
  if (enc) await enc.put(b);
  if (b && (PROBE || f % 24 === 0)) writeFileSync(OUT + `probe/F${PROBE ? 'p' : ''}_${String(f).padStart(4, '0')}.jpg`, b);
  if (f % 48 === 47) await unpause(page);
  if (tTremor >= 0 && t - tTremor > TFIM) break;
}
if (enc) await enc.close();
await ev(() => window.__mdd.stick(0, 0));
const tempos = await ev(() => window.__juizSala.tempos);
const linha = await ev(() => window.__juizLinha ?? null);
const snd = await ev((t0) => window.__sndLog.filter((s) => s[0] >= t0 - 3).map((s) => [+(s[0] - t0).toFixed(4), s[1], s[2], s[3]]), t0);
writeFileSync(OUT + `juiz5${PROBE ? '_probe' : ''}.json`, JSON.stringify({ quadros: f, tBranco, tEscuro, tTremor, tempos, linha, log, snd }));
console.log('ok juiz', JSON.stringify({ quadros: f, tBranco, tEscuro, tTremor }));
await browser.close();
