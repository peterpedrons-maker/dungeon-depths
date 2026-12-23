// laboratório do Escrivão: navegador com o relógio do jogo na mão
import { createRequire } from 'node:module';
import { mkdirSync, existsSync } from 'node:fs';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json');
let pw; for (const n of ['playwright', 'playwright-core', '/opt/node22/lib/node_modules/playwright', '/usr/lib/node_modules/playwright', '/usr/local/lib/node_modules/playwright']) { try { pw = req(n); break; } catch {} }
export const OUT = '/tmp/claude-0/s/744101831698/scratchpad/trab/fotos'; mkdirSync(OUT + '/f', { recursive: true });
export async function abre(_q, query, { w = 960, h = 540, touch = false, dpr = 1 } = {}) {
  const browser = await pw.chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? undefined : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr, locale: 'pt-BR' });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', (e) => erros.push(String(e).slice(0, 300))); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|ERR_/.test(m.text())) erros.push('console: ' + m.text().slice(0, 300)); });
  await page.addInitScript(() => {
    for (const [o, n] of [[window, 'blur'], [document, 'visibilitychange'], [document, 'pointerlockchange']]) o.addEventListener(n, (e) => e.stopImmediatePropagation(), true);
    const raf0 = window.requestAnimationFrame.bind(window), now0 = performance.now.bind(performance); let man = false, t = 0, fila = [], id = 1e6, antes = [];
    performance.now = () => (man ? t : now0());
    window.requestAnimationFrame = (f) => { if (!man) return raf0((x) => (man ? fila.push([++id, f]) : f(x))); fila.push([++id, f]); return id; };
    const caf = window.cancelAnimationFrame.bind(window); window.cancelAnimationFrame = (i) => { fila = fila.filter((q) => q[0] !== i); caf(i); };
    window.__clk = { manual() { if (!man) { t = now0(); man = true; } }, solta() { man = false; const q = fila; fila = []; q.forEach(([, f]) => raf0(f)); }, antes, tick(ms) { t += ms; antes.forEach((f) => f(t / 1000, ms / 1000)); const q = fila; fila = []; for (const [, f] of q) f(t); }, get n() { return fila.length; } };
  });
  await page.addInitScript(() => { console.log('PAGINA NOVA'); window.WebSocket = class { constructor() { this.readyState = 0; } addEventListener() {} removeEventListener() {} send() {} close() {} }; window.addEventListener('webglcontextlost', () => console.log('GL PERDIDO'), true); });
  page.on('console', (m) => { if (/PAGINA NOVA|GL PERDIDO|vite|reload/.test(m.text())) console.log('>>', m.text().slice(0, 120)); }); page.on('crash', () => console.log('>> CAIU'));
  await page.addInitScript(() => { window.__limpa = () => { const s = document.createElement('style'); s.textContent = 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'; document.head.append(s); }; });
  await page.goto(`http://127.0.0.1:5317/?titulo=0&${/intro=/.test(query) ? "" : "intro=0&"}${query}`, { waitUntil: 'load' });
  page.on('framenavigated', (f) => f === page.mainFrame() && console.log('NAVEGOU', f.url())); const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.__mdd && window.__mdd.three, null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  return { browser, page, ev, erros };
}
export async function passos(P, n, ms) { await P.ev(([n, ms]) => {
  const r = window.__mdd.three().renderer; if (!r.__mudo) { const ren = r.render.bind(r); r.__mudo = 1; r.render = (s, c) => { if (!window.__calado) ren(s, c); }; }
  for (let i = 0; i < n; i++) { window.__calado = i < n - 2; window.__clk.tick(ms); } window.__calado = false;
}, [n, ms]); }
// um Escrivão só do teste, na vitrine; `fn` (t, dt, S) move S {x,y,z,yaw,pose,cam}
export async function boneco(P, fn, { chave = false, esc = 0.92, wind = 0 } = {}) {
  await P.ev(async ([src, chave, esc, wind]) => {
    const { makeScribeRig } = await import('/src/scene/scribeRig.ts');
    const T = window.__mdd.three(); const sc = makeScribeRig({ wind }); await sc.ready; sc.group.scale.setScalar(esc); if (chave) sc.setKey?.(true);
    const S = (window.__bon = { sc, pose: {}, x: 0, y: 0, z: -3.3, yaw: 0, cam: [0, 1.3, 2.6, 0, 1, 0, 48] });
    // o da vitrine sai de cena
    T.scene.traverse((o) => { if (o.isBone && /Hips/.test(o.name)) { let p = o; while (p.parent && p.parent.type !== 'Scene' && !p.userData.noCollide) p = p.parent; p.visible = false; S.outros = (S.outros ?? []).concat(p); } });
    T.scene.add(sc.group); let pai = null; (S.outros ?? []).forEach((o) => (pai ??= o.parent)); if (pai) { let l = 0; pai.traverse((o) => { if (o.isMesh) l |= o.layers.mask; }); sc.group.traverse((o) => { o.layers.mask = l || o.layers.mask; }); }
    const f = (0, eval)('(' + src + ')'); let t = 0;
    window.__mdd.noHud(true); window.__limpa(); window.__clk.manual();
    window.__clk.antes.push((_t, dt) => { (S.outros ?? []).forEach((o) => (o.visible = false)); t += dt; S.pose = S.fixa ? S.pose : {}; f(t, dt, S); sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(dt, t, S.pose); });
    const r = T.renderer, ren = r.render.bind(r);
    r.render = (s, c) => { if (s === T.scene && c === T.camera && S.cam) { const [x, y, z, a, b, d, fov] = S.cam; c.position.set(x, y, z); c.fov = fov ?? 48; c.updateProjectionMatrix(); c.lookAt(a, b, d); c.updateMatrixWorld(true); } return ren(s, c); };
  }, [fn, chave, esc, wind]);
}
