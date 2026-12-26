// A PAREDE LISA, JOGADA (cap. 7, s3; docs/cap7/textos.md §4): escreve-se a giz, à mão livre e na lousa-painel (mouse, toque, controle), e vê-se o que a parede faz. PEDE SERVIDOR.
// Uso: node tools/verify_c7_jogo.mjs [--url http://127.0.0.1:5321/] [--so conf|nao|denovo|lancar|pergunta|desbota|dedo|rato|volta|recarrega] [--fotos <pasta>]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { CASA7 } from '/home/user/dungeon-depths/apps/sentenca/src/scene/paredeMedidas.js';
import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const FOTOS = opt('--fotos');
let chromium;
try {
  ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
const raw = JSON.parse(readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', import.meta.url), 'utf8'));
const g = (id) => (Array.isArray(raw) ? raw : raw.words).find((w) => w.id === id).g;
const GEMAS = [...readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/gems.ts', import.meta.url), 'utf8').matchAll(/\{ id: '(\w+)', chapter/g)].map((m) => m[1]);
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
  return c;
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--js-flags=--optimize-for-size --max-old-space-size=1400'] });
let semente = 11;
const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

// (um jogo SALVO de verdade, no fim do capítulo 6, à entrada da parede: o que os marcos do link de teste não provam)
const MARCOS = ['intro', 'caiu', 'dado', 'caderno', 'giz', 'fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas', 'peso', 'gema', 'cap1', 'eco', 'passagem1', 'corredor1', 'cap2', 'passagem2', 'cap3', 'troca', 'passagem3', 'elevador', 'cap4', 'fim4', 'cap5abre', 'deslizar', 'abismo5', 'atravessar', 'cap5', 'fim5', 'cap6abre', 'dela6', 'cidade6', 'varal6fim', 'limiar6viu', 'limiar6', 'limiar6foi', 'cap6', 'fim6', 'cap7abre', 'contou7', 'mureta7', 'juiz7'];
async function abre({ gemas = [], marcos = [], toque = false, salvo = false, titulo = false } = {}) {
  const cx = await browser.newContext(toque ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: FOTOS ? { width: 640, height: 360 } : { width: 480, height: 270 } });
  const page = await cx.newPage();
  page.on('pageerror', (e) => ok(false, 'erro na página: ' + e.message.slice(0, 200)));
  // O RATO PRESO É IMITADO: com ele preso de verdade, o Chromium sem janela manda a si próprio movimentos de zero sem parar, e, enquanto a página está ocupada, eles amontoam-se até à morte
  // dela (3 GB em 20 s, numa página VAZIA; não é do jogo). O jogo só vê o que o navegador lhe diz: o elemento preso, o aviso, e o `movementX/Y` de cada movimento
  await page.addInitScript(() => {
    let preso = null;
    if (!localStorage.getItem('mdd-config-v1')) localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'baixa', shadows: 'desligadas', pixel: 'grosso' })); // (a «Mínima» do menu: o teste não olha para a luz)
    const muda = (e) => { if (e !== preso) (preso = e), setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); };
    Object.defineProperty(document, 'pointerLockElement', { get: () => preso, configurable: true });
    HTMLElement.prototype.requestPointerLock = function () { return navigator.userActivation?.hasBeenActive ? (muda(this), Promise.resolve()) : Promise.reject(new DOMException('sem gesto', 'NotAllowedError')); };
    document.exitPointerLock = () => muda(null);
  });
  if (salvo) await page.addInitScript(([meta, prog, diario]) => {
    const ler = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : ler.call(this, k); };
    if (localStorage.getItem('teste-posto')) return;
    for (const [k, v] of [['teste-posto', '1'], ['mdd-slot', '1'], ['mdd-slot1-meta', meta], ['mdd-slot1-progress', prog], ['mdd-slot1-diary', diario]]) localStorage.setItem(k, v);
  }, [
    JSON.stringify({ room: 0, roomName: 'Sala 1 · A Parede Lisa', x: 0, z: -3, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: gemas.length, time: 100, chapter: 7, duro: true, done: [], metade: 1, fora: [], face: 6, at: 1 }),
    JSON.stringify({ flags: Object.fromEntries(MARCOS.map((m) => [m, true])), burned: {} }),
    JSON.stringify({ gems: gemas, rooms: Array.from({ length: 130 }, (_, k) => `Sala ${k + 1} · A Parede Lisa`), strokes: [], stamps: [], pages: ['p23'] }),
  ]);
  else await page.addInitScript(([gemas, marcos]) => {
    const ler = Storage.prototype.getItem;
    const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) {
      if (/quiz/.test(k)) return r;
      if (/diary/.test(k)) return JSON.stringify({ gems: gemas, rooms: [], strokes: [], stamps: [], pages: [] });
      if (/progress/.test(k)) return JSON.stringify({ flags: Object.fromEntries(marcos.map((m) => [m, true])), burned: {} });
      return ler.call(this, k);
    };
    window.__pad = { on: false, b: new Array(16).fill(0), a: [0, 0, 0, 0] };
    navigator.getGamepads = () => (window.__pad.on ? [{ index: 0, id: 'teste', connected: true, mapping: 'standard', timestamp: performance.now(), axes: window.__pad.a, buttons: window.__pad.b.map((v) => ({ pressed: v > 0.5, touched: v > 0, value: v })) }] : []);
  }, [gemas, marcos]);
  await page.goto(`${URL0}?cap7=1&${salvo ? (titulo ? '' : 'titulo=0&') : 'ir=paredelisa&titulo=0&intro=0&'}splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  const joga = async () => {
    await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 400000 });
    await page.waitForTimeout(1500);
    await page.requestGC?.().catch(() => {}); // (a memória que sobrou do carregamento)
  };
  if (!titulo) await joga();
  let i = titulo ? -1 : await page.evaluate(() => window.__mdd.state().room);
  const est = () => page.evaluate(() => window.__c7parede());
  const ate = (f, arg, ms = 120000) => page.waitForFunction(f, arg, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const vai = (x, y, d = 1.6) => page.evaluate(([i, x, y, d]) => window.__mdd.placeIn(i, x, -14 + d, 0, Math.atan2(y - 1.6, d), 0), [i, x, y, d]);
  // (por quadros e não por tempo: numa máquina cheia passam poucos)
  const quadros = (n) => page.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
  const giz = (on) => page.evaluate((on) => window.__mdd.tool(on ? 'chalk' : 'die'), on);
  const ndc = (pts) => page.evaluate(([i, pts]) => pts.map(([x, y]) => window.__mdd.ndc(...window.__mdd.w(i, x, y, -13.97))), [i, pts]);
  // à mão livre: os traços da palavra, com a mão a tremer e a casa um pouco fora do sítio
  const risca = async (k, id) => {
    const c = (await est()).casas[k];
    await vai(c[0], c[1]);
    await quadros(5);
    const [dx, dy] = [(acaso() - 0.5) * 0.03, (acaso() - 0.5) * 0.03];
    const pts = desenhar(g(id), CASA7.s, CASA7.f, 0.006, acaso).map(([u, v]) => [c[0] + u + dx, c[1] + v + dy]);
    // (cada ponta solta é outro risco: o desenho vem numa lista só)
    const tracos = [];
    pts.forEach((p, j) => (j && Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) < 0.05 ? tracos.at(-1).push(p) : tracos.push([p])));
    for (const t of tracos) {
      const n = await ndc(t);
      await page.evaluate((n) => window.__mdd.stroke(n), n);
    }
    await page.waitForTimeout(300);
    await quadros(8);
  };
  // embaixo: encostar o giz na pedra lisa, e a fila nasce
  const encosta = async (x, y) => {
    await vai(x, y);
    await quadros(5);
    const n = await ndc([[x, y], [x + 0.03, y]]);
    await page.evaluate((n) => window.__mdd.stroke(n), n);
    const nasceu = await ate(() => window.__c7parede().nascidas === 1, null, 120000);
    if (!nasceu) console.log('  ', JSON.stringify(await est()));
    return nasceu;
  };
  // (só o jogo, sem as placas por cima)
  const foto = async (n) => {
    if (!FOTOS) return;
    const st = await page.addStyleTag({ content: 'body *:not(:has(canvas)):not(canvas) { visibility: hidden !important; }' });
    await page.screenshot({ path: `${FOTOS}/c7_${n}.png`, timeout: 120000 });
    await st.evaluate((e) => e.remove());
  };
  const aviso = () => ate(() => window.__mdd.hud().prompt, null, 120000); // (o aviso de ação na tela)
  return { cx, page, i, est, quadros, ate, vai, giz, ndc, risca, encosta, foto, aviso, joga, reve: (n) => void (i = n) };
}
const fimDe = (id) => [(id) => window.__mdd.fim()?.id === id, id, 300000]; // (numa máquina cheia o relógio do jogo anda devagar)

// as linhas seguidas (0-2, 2-6, 6-8) numa passada só, como a mão faz
const juntas = (ls) => ls.reduce((a, [p, q]) => (a.length && a.at(-1).at(-1) === p ? (a.at(-1).push(q), a) : [...a, [p, q]]), []);

const CASOS = { async mao() {
  const j = await abre();
  await j.vai(0, 1.6, 2.2);
  await j.quadros(20);
  await j.page.evaluate(() => {
    const { ela } = window.__arte7, g = ela.rig.group, P = g.parent;
    let pele; g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') pele ??= o; });
    const B = pele.skeleton.bones, L = B.find((b) => b.name.endsWith('LeftHand')), si = pele.geometry.attributes.skinIndex, V = g.position.constructor;
    const vs = [], cor = [];
    for (let i = 0; i < si.count; i++) { let b = B[si.getX(i)]; while (b && b !== L) b = b.parent; if (b) vs.push(i); }
    window.__m = { n: vs.length, am: [], fotos: {} };
    const { scene, camera, renderer } = window.__mdd.three();
    const v = new V();
    const topo = 2.1, z0 = -14 + 0.02;
    window.__mede = () => {
      P.updateWorldMatrix(true, true);
      const e = ela.estado(); let min = 9, fundo = 0;
      for (const i of vs) { pele.getVertexPosition(i, v).applyMatrix4(pele.matrixWorld); P.worldToLocal(v); if (v.z > z0 - 0.17 && v.z < z0 + 0.05) { min = Math.min(min, v.y - topo); if (v.y < topo - 0.012) fundo++; } }
      return { t: +e.t.toFixed(2), desce: e.desce, mao: e.mao, x: e.x, min: min === 9 ? null : +min.toFixed(3), fundo };
    };
    const ras = () => { window.__m.am.push(window.__mede()); requestAnimationFrame(ras); };
    requestAnimationFrame(ras);
    window.__foto = (px, py, pz, lx, ly, lz) => { const c = camera.clone(); c.fov = 34; c.aspect = 640 / 420; c.near = 0.02; const x = g.position.x; c.position.copy(P.localToWorld(new V(x + px, py, z0 + pz))); c.up.set(0, 1, 0); c.lookAt(P.localToWorld(new V(x + lx, ly, z0 + lz))); c.updateProjectionMatrix(); c.updateMatrixWorld(true); const rt = renderer.getRenderTarget(); const a = renderer.domElement; const w = a.width, h = a.height; renderer.setRenderTarget(null); renderer.setSize(640, 420, false); renderer.setViewport(0, 0, 640, 420); renderer.render(scene, c); const u = a.toDataURL('image/png'); renderer.setSize(w, h, false); renderer.setRenderTarget(rt); return u; };
  });
  const { writeFileSync } = await import('node:fs');
  const foto = async (n, ...a) => { const u = await j.page.evaluate((a) => window.__foto(...a), a); writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/c7f/mao_' + n + '.png', Buffer.from(u.split(',')[1], 'base64')); };
  await foto('pe_frente', 0.5, 2.6, 2.2, 0.1, 2.25, 0);
  await j.giz(true);
  await j.risca(0, 'perg');
  await j.ate(() => { const e = window.__mede(); return e.t > 1.6 && e.desce > 0.95; }, null, 120000);
  console.log(JSON.stringify(await j.page.evaluate(() => window.__mede())));
  await foto('lado', 1.7, 2.35, 0.35, 0.3, 2.1, 0);
  await foto('frente', 0.9, 2.5, 1.3, 0.4, 2.1, 0);
  await foto('alto', 0.75, 3.1, 0.55, 0.45, 2.1, -0.02);
  console.log('pedra por baixo da mão', await j.page.evaluate(async () => { const T = await import('/node_modules/.vite/deps/three.js').catch(() => null); const { ela } = window.__arte7, P = ela.rig.group.parent; if (!T) return 'sem three'; let L; ela.rig.group.traverse((o) => { if (o.isBone && o.name.endsWith('LeftHand')) L = o; }); const w = L.getWorldPosition(new T.Vector3()); const l = P.worldToLocal(w.clone()); const ms = []; P.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.visible) ms.push(o); }); const r = new T.Raycaster(w.clone().setY(w.y + 0.3), new T.Vector3(0, -1, 0), 0, 3); r.layers.enableAll(); const h = r.intersectObjects(ms, false)[0]; return { pulso: l.toArray().map((v) => +v.toFixed(3)), pedra: h && +P.worldToLocal(h.point.clone()).y.toFixed(3) }; }));
  await j.ate(() => window.__c7parede().fase === 'livre', null, 120000);
  const am = await j.page.evaluate(() => window.__m);
  const c = am.am.filter((a) => a.min !== null);
  console.log('vértices da mão', am.n, 'amostras', am.am.length);
  let u = null; for (const a of c) { const k = a.desce.toFixed(1) + (a.fundo > 0); if (k !== u) console.log(JSON.stringify(a)), (u = k); }
  console.log('pior', JSON.stringify(c.reduce((a, b) => (b.min < a.min ? b : a), c[0])));
  await j.cx.close();
} };
const so = opt('--so');
for (const [n, f] of Object.entries(CASOS)) {
  if (so && so !== n) continue;
  console.log(`— ${n}`);
  await f();
}
await browser.close();
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
