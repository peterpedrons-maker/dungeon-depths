// macaco: entra em cada sala [parte de n] e mexe ao acaso; regista erros, NaN, quedas do mundo, cena presa e dado perdido
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [q, parte = '0', de = '1', lang = 'pt', modo = 'pc', secs = '9', so = ''] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const ctx = await b.newContext(modo === 'cel' ? { viewport: { width: 640, height: 320 }, hasTouch: true, isMobile: true } : { viewport: { width: 480, height: 270 } });
const p = await ctx.newPage(); let sala = '(carga)'; let ruim = 0;
const diz = (t) => { ruim++; console.log(`✗ [${sala}] ${t}`); };
p.on('pageerror', (e) => diz('pageerror ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | ').slice(0, 300)));
p.on('console', (m) => { if (m.type() === 'error' && !/ERR_CONNECTION|Failed to load resource|supabase/i.test(m.text())) diz('console ' + m.text().slice(0, 420)); });
p.on('crash', () => { diz('A PAGINA CAIU'); process.exit(3); });
await p.goto(`http://127.0.0.1:5321/?${q}&titulo=0&intro=0&splash=0&lang=${lang}`);
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 180000 });
await p.waitForTimeout(2500); await p.mouse.click(240, 135).catch(() => {});
const salas = await p.evaluate(() => { const M = window.__mdd, fant = M.three().rooms; return M.rooms().map((r, i) => ({ i, n: r.n, f: !!fant[i].fantasma || !fant[i].group?.children?.length })); });
const minhas = salas.filter((s) => !s.f && (!so || s.n.includes(so))).filter((_, k) => k % +de === +parte);
console.log(`salas montadas ${salas.filter((s) => !s.f).length}, minhas ${minhas.length}`);
const heap = () => p.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1e6)); const h0 = await heap();
for (const s of minhas) {
  sala = s.n; const t0 = Date.now();
  const r = await p.evaluate(async ({ i, secs }) => {
    const M = window.__mdd, esp = (ms) => new Promise((r) => setTimeout(r, ms)), out = [], rnd = (n) => Math.floor(Math.random() * n);
    const tec = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true }));
    const toca = async (k) => { tec('keydown', k); await esp(30); tec('keyup', k); };
    const vivo = () => { const s = M.state(), q = [s.x, s.y, s.z, ...s.die, s.vx, s.vz]; return q.every(Number.isFinite) ? null : 'NaN ' + JSON.stringify(s); };
    M.diary(false); M.goto(i); await esp(500);
    const y0 = M.state().y; let yaw = M.yaw(), minY = 1e9, fora = 0; const fim = performance.now() + secs * 1000; const visit = new Set(); let faces = [1, 2, 3, 4, 5, 6];
    while (performance.now() < fim) {
      const z = rnd(20);
      if (z < 5) { yaw += (Math.random() - 0.5) * 2.4; M.look(yaw, (Math.random() - 0.55) * 1.3); }
      else if (z < 9) { for (const k of 'wasd') tec('keyup', k); tec('keydown', 'wwwasd'[rnd(6)]); }
      else if (z < 12) M.act(); else if (z < 13) M.put(); else if (z < 15) await toca('e'); else if (z < 17) await toca(String(faces[rnd(6)]));
      else if (z < 18) await toca('q'); else if (z === 18 && rnd(5) === 0) await toca('r');
      else if (z === 19 && rnd(6) === 0) { M.diary(true); await esp(300 + rnd(700)); M.diary(false); }
      try { const qz = M.quiz(); if (qz.live && rnd(3) === 0) M.quizAnswer(rnd(5)); } catch (e) { out.push('quiz ' + e.message); }
      const n = vivo(); if (n) { out.push(n); break; }
      const st = M.state(); minY = Math.min(minY, st.y); visit.add(st.room); await esp(70 + rnd(90));
    }
    for (const k of 'wasd') tec('keyup', k); M.diary(false);
    // calma: a cena acaba? o dado volta?
    let preso = null, dado = null; const lim = performance.now() + 30000;
    while (performance.now() < lim) { const c = M.cine(); try { if (M.quiz().live) M.quizAnswer(4); } catch {} preso = c.holds || c.burn !== null || c.intro !== null; if (!preso) break; await esp(300); }
    if (preso) out.push('PRESO 30s ' + JSON.stringify(M.cine()) + ' quiz=' + M.quiz().ph);
    else { for (let k = 0; k < 14 && !(dado = M.quiz().why.hasDie); k++) { if (M.painel().on ?? M.painel().ativo) await toca('e'); await toca('e'); await esp(450); } if (!dado) out.push('DADO NAO VOLTA ' + JSON.stringify(M.state()) + ' prompt=' + M.inv().prompt); }
    const st = M.state(); if (minY < y0 - 40) out.push(`QUEDA minY=${minY.toFixed(1)} y0=${y0.toFixed(1)}`);
    const e = localStorage.getItem('mdd-erro'); if (e) { out.push('mdd-erro ' + e.slice(0, 500)); localStorage.removeItem('mdd-erro'); }
    return { out, salas: visit.size, st: [st.room, +st.y.toFixed(1)] };
  }, { i: s.i, secs: +secs }).catch((e) => ({ out: ['avaliacao ' + e.message.slice(0, 300)] }));
  r.out.forEach(diz); if (process.argv[9] || !r.out.length) console.log(`ok ${s.n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
const h1 = await heap(); console.log(`memoria JS ${h0} -> ${h1} MB; ${ruim} achado(s)`); console.log('FIM'); await b.close(); process.exit(0);
