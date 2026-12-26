// node p3.mjs <pre> vista1,vista2…   (porta 5348)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
import { CASA7 } from '/home/user/dungeon-depths/apps/sentenca/src/scene/paredeMedidas.js';
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', 'utf8')); const lex = Array.isArray(LEX) ? LEX : LEX.words;
const [pre, quais] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 540) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 600)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 900)));
await p.goto(`http://127.0.0.1:${process.env.PORTA || 5348}/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 400000 });
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
const casa = (await p.evaluate(() => window.__c7parede())).casas[0];
console.log('casa', casa, await p.evaluate(() => JSON.stringify(window.__arte7.estado())));
const quadros = (n) => p.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
const poe = (x, z, ax, ay, az, pes = 0) => p.evaluate(([i, x, z, ax, ay, az, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(ax - x), -(az - z)), Math.atan2(ay - 1.6 - f, Math.hypot(ax - x, az - z)), f), [i, x, z, ax, ay, az, pes]);
const foto = async (n) => { await quadros(4); await p.screenshot({ path: `${pre}_${n}.png`, timeout: 180000 });
  console.log(n, await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok(`${r.info.render.calls - a} desenhos ${r.info.render.triangles - t} tri`); }; })), await p.evaluate(() => JSON.stringify(window.__arte7.estado()))); };
const casaDe = async (k) => (await p.evaluate(() => window.__c7parede())).casas[k];
const risca = async (k, id) => {
  const c = await casaDe(k); await poe(c[0], -12.5, c[0], c[1], -14); await quadros(4);
  const pts = desenhar(lex.find((w) => w.id === id).g, CASA7.s, CASA7.f, 0.004, () => 0.5).map(([u, v]) => [c[0] + u, c[1] + v]);
  const tr = []; pts.forEach((q, j) => (j && Math.hypot(q[0] - pts[j - 1][0], q[1] - pts[j - 1][1]) < 0.05 ? tr.at(-1).push(q) : tr.push([q])));
  for (const t of tr) { const n = await p.evaluate(([i, t]) => t.map(([x, y]) => window.__mdd.ndc(...window.__mdd.w(i, x, y, -13.97))), [i, t]); await p.evaluate((n) => window.__mdd.stroke(n), n); }
};
const escala = (s) => p.evaluate((s) => void (window.__timeScale = s), s);
const giz = (on) => p.evaluate((on) => window.__mdd.tool(on ? 'chalk' : 'die'), on);
const ate = (f, a) => p.waitForFunction(f, a, { timeout: 200000, polling: 50 }).catch(() => console.log('não chegou'));
const V = {
  async entra() { await poe(0, -1.4, 0.1, 1.9, -14); await foto('entra'); },
  async meio() { await poe(-0.6, -8.5, 0.2, 2.5, -14); await foto('meio'); },
  async ela() { await poe(0.3, -10.8, 0.2, 3.4, -14); await foto('ela'); },
  async perto() { await poe(0.1, -12.1, 0.1, 1.6, -14); await foto('perto'); },
  async casa() { await poe(casa[0], -12.9, casa[0], casa[1], -14); await foto('casa'); },
  async risco() {
    await poe(0.1, -12.1, 0.1, 1.6, -14); await foto('r0');
    console.log(await p.evaluate(() => { const T = window.__mdd.three(); const L = []; const c = T.camera.getWorldPosition(new T.camera.position.constructor()); T.scene.traverse((o) => { if (!o.isMesh || !o.castShadow) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; } const w = o.getWorldPosition(c.clone()); if (w.distanceTo(c) < 6) L.push([o.name || o.parent?.name || o.type, o.geometry.type, w.toArray().map((x) => +x.toFixed(2)).join()].join('|')); }); return c.toArray().map((x) => +x.toFixed(2)).join() + ' :: ' + L.join(' ; '); }));
    await poe(0.1, -9, 0.1, 1.6, -14); await foto('r1'); await poe(2.6, -12.1, 2.6, 1.4, -14); await foto('r2');
  },
  async montes() { await p.evaluate(() => ['conf', 'nao', 'denovo', 'lancar'].forEach((q) => { const o = window.__mdd.three().scene.getObjectByName('monte-' + q); o.visible = true; })); await poe(0.4, -11.4, casa[0], 0.5, -14); await foto('montes'); },
  async giz() { await giz(true); await poe(0.2, -12.2, casa[0] - 0.4, 1.2, -14); const n = await p.evaluate(([i, t]) => t.map(([x, y]) => window.__mdd.ndc(...window.__mdd.w(i, x, y, -13.97))), [i, [[casa[0], 0.95], [casa[0] + 0.03, 0.95]]]); await p.evaluate((n) => window.__mdd.stroke(n), n); await ate(() => window.__c7parede().nascidas === 1); await risca(0, 'boato'); await poe(casa[0] - 0.5, -12.3, casa[0] - 0.5, 1.4, -14); await foto('giz'); },
  async le() { await p.evaluate(() => (window.__timeScale = 1)); await giz(false); await ate(() => window.__c7parede().fase === 'le'); await ate(() => { if (window.__c7parede().halos.filter((x) => x > 0.9).length >= 2) return ((window.__timeScale = 0.0001), true); }); await foto('le1'); await escala(1); await ate(() => { if (window.__c7parede().fase === 'cai') return ((window.__timeScale = 0.0001), true); }); await foto('le2'); await escala(1); await p.waitForTimeout(400); await ate(() => { if (window.__c7parede().halos[0] < 0.2) return ((window.__timeScale = 0.0001), true); }); await foto('cai'); await escala(1); await ate(() => window.__c7parede().fase === 'livre'); },
  async mao() {
    await giz(true); await risca(0, 'perg'); await ate(() => { if (window.__c7parede().fase === 'mao') return ((window.__timeScale = 0.0001), true); });
    const jogo = () => poe(casa[0] - 0.15, -12.35, casa[0] + 0.12, casa[1] + 0.28, -14);
    const quando = (process.env.TS || '0.4,0.8,1.2,2.6,3.95,4.7,5.35,5.8').split(',').map(Number); const lado = (process.env.LADO || '0.8,2.6,4.7,5.8').split(',').map(Number);
    await jogo(); let tam = [];
    for (const T of quando) { await escala(1); const r = await p.evaluate(([T]) => new Promise((ok) => { const L = []; const r = () => { const m = window.__arte7.estado().mao; L.push([m.braco, m.ante]); m.t >= T || m.t < 0 ? ((window.__timeScale = 0.0001), ok(L)) : requestAnimationFrame(r); }; r(); }), [T]); tam.push(...r); await foto('mao' + String(T).replace('.', '_')); if (lado.includes(T)) { await poe(casa[0] + 2.6, -13.15, casa[0] + 0.1, 2.05, -13.9, 0.35); await foto('lado' + String(T).replace('.', '_')); await jogo(); } }
    const mm = (k) => [Math.min(...tam.map((x) => x[k])), Math.max(...tam.map((x) => x[k]))].map((v) => v.toFixed(5)).join('..'); console.log('COMPRIMENTOS em', tam.length, 'quadros: ombro-cotovelo', mm(0), 'cotovelo-punho', mm(1));
    await poe(casa[0] - 0.9, -10.6, casa[0], 2.2, -14); await foto('maolonge'); await escala(1);
  },
  async segura() { await giz(true); await risca(0, 'perg'); await ate(() => { if (window.__arte7.estado().mao.t > 1.7) return ((window.__timeScale = 0.0001), true); }); await poe(casa[0] - 1.1, -11, casa[0], 2.5, -14); await foto('segura'); await poe(casa[0] - 0.5, -13, casa[0], casa[1], -14); await foto('segura2'); await poe(casa[0] + 0.7, -13.2, casa[0], casa[1] + 0.1, -14); await foto('segura3'); await escala(1); },
};
for (const q of quais.split(',')) { try { await V[q](); } catch (e) { console.log(q, String(e).slice(0, 300)); } }
await b.close();
