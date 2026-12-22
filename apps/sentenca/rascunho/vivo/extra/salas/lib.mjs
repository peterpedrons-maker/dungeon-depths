// JOGAR como gente: teclas de verdade (W, espaço, E, G, 1..6, Tab), a mira com erro, o arremesso com a física. Só o OLHAR é posto (lookIn).
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
export const OUT = '/tmp/claude-0/s/744101831698/scratchpad/salas/jogo';
let sd = +(process.env.SEED ?? 7);
export const rnd = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
for (let i = 0; i < 5; i++) rnd();
export async function abre(ir, o = {}) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const vp = o.cel ? { width: 740, height: 340 } : { width: 800, height: 450 };
  const context = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, ...(o.cel ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  // (o servidor tem HMR: uma edição de outro agente recarregaria a página no meio da medição)
  await page.addInitScript(() => { const W0 = window.WebSocket; window.WebSocket = new Proxy(W0, { construct: (t, ar) => (String(ar[1]).includes('vite') ? Object.assign(new EventTarget(), { readyState: 0, send() {}, close() {} }) : new t(...ar)) }); });
  const erros = [];
  await page.addInitScript(() => performance.setResourceTimingBufferSize(5000));
  page.on('pageerror', (e) => { erros.push(e.message); console.log('ERRO', e.message); });
  page.on('console', (m) => { const t = m.text(); if (/\[recusa\]|\[estado\]|Shader Error/.test(t)) { erros.push(t); console.log('console', t.slice(0, 400)); } });
  await page.goto(`http://127.0.0.1:5317/?cap4=1&ir=${ir}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 300000 });
  await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
  await page.waitForTimeout(3000);
  const w = (ms) => page.waitForTimeout(ms);
  const ev = (f, a) => page.evaluate(f, a);
  const R = await ev(() => window.__mdd.state().room);
  await ev((i) => {
    const M = { t: 0, passo: 0, die: [], textos: [], n: 0, x: null };
    window.__J = M;
    let last = performance.now();
    const f = (now) => {
      M.t += Math.min(0.05, (now - last) / 1000); last = now; M.n++;
      const s = window.__mdd.state();
      if (M.x) { const d = Math.hypot(s.x - M.x[0], s.z - M.x[1]); if (d < 0.8) M.passo += d; }
      M.x = [s.x, s.z];
      if (s.dieState === 'flying') M.die.push(s.die);
      const txt = document.body.innerText.replace(/\s+/g, ' ');
      if (M.textos[M.textos.length - 1] !== txt) M.textos.push(txt);
      if (M.textos.length > 60) M.textos.shift();
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }, R);
  const st = () => ev(() => window.__mdd.state());
  const W = () => ev((i) => window.__mdd.where(i), R);
  const T = () => ev(() => window.__mdd.troca());
  const quadros = async (n) => { const a = await ev(() => window.__J.n); await page.waitForFunction((k) => window.__J.n >= k, a + n, { timeout: 60000 }); };
  const jogo = async (s) => { const a = await ev(() => window.__J.t); await page.waitForFunction((k) => window.__J.t >= k, a + s, { timeout: 240000 }); };
  const espera = (f, a, tmax = 60000) => page.waitForFunction(f, a, { timeout: tmax }).then(() => true).catch(() => false);
  // olha para um ponto local com erro de `e` graus (0 = exato). Devolve o erro posto
  const olha = async (to, e = 0) => {
    const ang = rnd() * Math.PI * 2;
    const er = [Math.cos(ang) * e * Math.PI / 180, Math.sin(ang) * e * Math.PI / 180];
    await ev(([i, t, er]) => {
      const w = window.__mdd.where(i), y = window.__mdd.feet() + 1.6;
      const dx = t[0] - w.x, dz = t[2] - w.z, h = Math.hypot(dx, dz);
      const p = Math.atan2(t[1] - y, h);
      window.__mdd.lookIn(i, Math.atan2(-dx, -dz) + er[0] / Math.max(0.3, Math.cos(p)), p + er[1]);
    }, [R, to, er]);
    await quadros(3);
  };
  const anda = async (x, z, perto = 0.3, tj = 14) => {
    let w0 = await W();
    const t0 = await ev(() => window.__J.t);
    let ult = { t: t0, d: Math.hypot(x - w0.x, z - w0.z) };
    let ok = false;
    await page.keyboard.down('w');
    for (;;) {
      const r = await ev(([i, x, z]) => { const w = window.__mdd.where(i); window.__mdd.lookIn(i, Math.atan2(-(x - w.x), -(z - w.z)), -0.12); return { d: Math.hypot(x - w.x, z - w.z), t: window.__J.t, x: w.x, z: w.z }; }, [R, x, z]);
      if (r.d < perto) { ok = true; break; }
      if (r.d < ult.d - 0.1) ult = { t: r.t, d: r.d };
      if (r.t - ult.t > 0.8 && (await ev(() => window.__mdd.quiz().ph)) !== 'idle') { // o dado pergunta no caminho: responde e segue
        if (await espera(() => /não sei/.test(document.body.innerText), null, 20000)) await page.keyboard.press('1');
        await espera(() => window.__mdd.quiz().ph === 'idle', null, 60000); console.log('   (respondeu ao dado no caminho)'); ult = { t: await ev(() => window.__J.t), d: r.d }; continue;
      }
      if (r.t - ult.t > 1.2 || r.t - t0 > tj + 20) { console.log(`   !! preso andando para (${x}, ${z}) em (${r.x}, ${r.z})`, JSON.stringify((await ev(([]) => { const s = window.__mdd.state(); return window.__mdd.rectsNear(s.x, s.z, 0.4); }, [])).slice(0, 3))); break; }
      await w(25);
    }
    await page.keyboard.up('w');
    await quadros(2);
    return ok;
  };
  const rota = async (pts) => { for (const [x, z] of pts) await anda(x, z); return W(); };
  const face = async (n) => { if ((await st()).face !== n || (await st()).tool !== 'die') { await page.keyboard.press(String(n)); await quadros(3); } };
  const mao = () => espera(() => window.__mdd.state().dieState === 'hand', null, 60000);
  // ARREMESSA (espaço) mirando `to` com erro e. Espera o dado voltar (Troca) ou parar (as outras)
  const joga = async (to, e = 2.5, o = {}) => {
    await mao();
    await olha(to, e);
    await jogo(0.25);
    const mag = await ev(() => window.__mdd.painel().magnet);
    const ml = mag ? (await ev(([i, m]) => window.__mdd.worldToLocal(i, m[0], m[1], m[2]), [R, mag])).map((v) => +v.toFixed(2)) : null;
    const pr = await ev(() => window.__mdd.inv().prompt);
    await ev(() => { window.__J.die = []; });
    await page.keyboard.press(' ');
    await espera(() => window.__mdd.state().dieState !== 'hand', null, 5000);
    const fim = await espera((q) => { const s = window.__mdd.state().dieState; return s === 'hand' || (s === 'rest'); }, null, 90000);
    await quadros(2);
    const s = await st();
    const die = await ev((i) => { const D = window.__J.die; return D.length ? [D[0], D[Math.floor(D.length / 2)], D[D.length - 1]] : []; }, R);
    return { mag: ml, estado: s.dieState, die: s.die, fim, prompt: pr, traj: die };
  };
  // anda (tecla W) pelos pontos do MUNDO do corredor da sala R até a próxima
  const atravessa = async () => {
    const p = await ev((i) => window.__mdd.paths()[i], R);
    console.log('  corredor', JSON.stringify(p).slice(0, 300));
    const u = p.pts[p.pts.length - 1];
    const pts = [...p.pts, [u[0] + p.in[0] * 1.6, u[1] + p.in[1] * 1.6]];
    await page.keyboard.down('w');
    for (const q of pts) {
      const [x, z] = Array.isArray(q) ? (q.length > 2 ? [q[0], q[2]] : q) : [q.x, q.z];
      const ok = await espera(([x, z]) => { const s = window.__mdd.state(); const dx = x - s.x, dz = z - s.z; window.__mdd.look(Math.atan2(-dx, -dz), -0.05); return Math.hypot(dx, dz) < 0.35; }, [x, z], 25000);
      if (!ok) { console.log('   !! não chegou a', x, z, JSON.stringify(await st()).slice(0, 200)); break; }
    }
    await page.keyboard.up('w'); await quadros(3);
    return (await st()).room;
  };
  const aviso = () => ev(() => window.__mdd.inv().prompt);
  const conta = () => ev(() => ({ passo: +window.__J.passo.toFixed(1), t: +window.__J.t.toFixed(1) }));
  const shot = async (n) => { await page.screenshot({ path: `${OUT}/${n}.png` }); console.log('  [captura]', n); };
  return { browser, page, ev, w, R, st, W, T, quadros, jogo, espera, olha, anda, rota, face, mao, joga, aviso, conta, shot, erros, atravessa };
}
