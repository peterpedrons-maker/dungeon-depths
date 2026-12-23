// node anda.mjs saida.json parada(s) : anda de verdade da s5 à s6 e guarda o que o jogo pediu ao motor de som, no tempo do jogo
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 170000).unref();
const page = await b.newPage({ viewport: { width: 240, height: 135 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto('http://127.0.0.1:5321/?ir=ferrugem&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 90000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 34, null, { timeout: 40000 }).catch(() => console.log('som incompleto'));
const r = await page.evaluate(async (para) => {
  const M = window.__mdd, nomes = M.rooms().map((q) => JSON.stringify(q)), s5 = nomes.findIndex((q) => q.includes('Ferrugem')), s6 = nomes.findIndex((q) => q.includes('Água Parada'));
  M.skipRoom(s5); await new Promise((f) => setTimeout(f, 4000));
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/src\/scene\/audio\.ts/.test(n));
  const { Sfx } = await import(url); const P = Sfx.prototype;
  const log = { amb: [], ops: [], cam: [] }; let t = -1, tecla = false, fase = 0, desde = 0;
  const anda = (q) => { if (q !== tecla) { tecla = q; window.dispatchEvent(new KeyboardEvent(q ? 'keydown' : 'keyup', { code: 'KeyW', key: 'w', bubbles: true })); } };
  M.placeIn(s5, 1.5, -4, -Math.PI / 2, 0);
  const o = { tick: P.tick, ambient: P.ambient, step: P.step, play: P.play, escrivao: P.escrivao };
  let ult = '', esc = '';
  P.ambient = function (a) { if (t >= 0) { const c = JSON.parse(JSON.stringify(a)); if (JSON.stringify(c) !== ult) { ult = JSON.stringify(c); log.amb.push([t, c]); } } return o.ambient.call(this, a); };
  P.step = function (k) { if (t >= 0) log.ops.push([t, 'steps', k, 1, 0]); return o.step.apply(this, arguments); };
  P.play = function (n, v, k, p) { if (t >= 0) log.ops.push([t, 'play', n, v ?? 1, k, p ?? 0]); return o.play.apply(this, arguments); };
  P.escrivao = function (m) { if (t >= 0 && m !== esc) { esc = m; log.ops.push([t, 'esc?', m]); } return o.escrivao.apply(this, arguments); };
  return await new Promise((fim) => {
    P.tick = function (dt) {
      const res = o.tick.call(this, dt); t = t < 0 ? 0 : t + dt;
      const a = M.where(s5), sala = M.audio && log.sala; const pos = [+t.toFixed(2), a.x, a.z]; if (!log.cam.length || t - log.cam.at(-1)[0] > 0.1) log.cam.push(pos);
      const vai = (x, z) => { M.lookIn(s5, Math.atan2(-(x - a.x), -(z - a.z)), 0); anda(true); return Math.hypot(x - a.x, z - a.z) < 0.35; };
      const prox = () => { fase++; desde = t; };
      if (fase === 0) { if (t > 3.5) prox(); }
      else if (fase === 1) { if (vai(10.2, -4)) prox(); }
      else if (fase === 2) { if (vai(para ? 11.0 : 10.2, para ? -0.4 : 1)) prox(); }
      else if (fase === 3) { if (para) { anda(false); M.lookIn(s5, -Math.PI / 2, -0.2); } if (t - desde > para) prox(); }
      else if (fase === 4) { if (vai(10.2, 7)) prox(); }
      else if (fase === 5) { if (vai(6.2, 7)) prox(); }
      else { anda(false); if (!desde) desde = t; if (t - desde > (para ? 10 : 6)) { Object.assign(P, o); fim({ log, s5, s6, url }); } }
      return res;
    };
  });
}, +process.argv[3]);
writeFileSync(process.argv[2], JSON.stringify(r)); console.log(r.log.amb.length, 'ambientes', r.log.ops.map((q) => q.map((v) => (typeof v === 'number' ? +v.toFixed(2) : v)).join(' ')).join(' | '));
console.log(r.log.cam.filter((_, i) => i % 4 === 0).map((q) => q.join(',')).join('  ')); console.log('ERROS', erros.length, erros.slice(0, 3));
await b.close(); process.exit(0);
