// SALVAR, FECHAR E CONTINUAR EM TODAS AS SALAS (a bateria de testes do ROTEIRO, «antes do lançamento»). Pede o servidor de desenvolvimento.
//   node tools/bateria_salvos.mjs --colhe <pasta>            anda por todas as salas das duas metades e guarda o salvo que o JOGO faz em cada uma
//   node tools/bateria_salvos.mjs --volta <pasta> [k] [n]    abre o jogo de novo em cada salvo (a parte k de n) e confere: a mesma sala, o mesmo lugar, a mesma
//                                                            face, o dado na mão, nenhum erro, nenhuma cena presa, e dá para andar
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [modo, pasta, k = '0', n = '1', so = ''] = process.argv.slice(2);
const URL = (process.env.SERVIDOR ?? 'http://127.0.0.1:5321') + '/?titulo=0&splash=0&aviso=0';
mkdirSync(pasta, { recursive: true });
const ARQ = path.join(pasta, 'salvos.json');
const v7 = readFileSync(path.join(import.meta.dirname, 'verify_c7_jogo.mjs'), 'utf8');
const MARCOS = [...v7.match(/const MARCOS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const mapa = JSON.parse(readFileSync(path.join(import.meta.dirname, '../src/scene/mapa_metades.json'), 'utf8'));
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const cx = await b.newContext({ viewport: { width: 480, height: 270 } });
const p = await cx.newPage();
await p.route('**/vazia.html', (r) => r.fulfill({ contentType: 'text/html', body: '<title>vazia</title>' }));
let falhas = [];
p.on('pageerror', (e) => falhas.push('erro: ' + e.message.slice(0, 200)));
p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && falhas.push('console: ' + m.text().slice(0, 260)));
const CFG = JSON.stringify({ lang: 'pt', langChosen: true, quality: 'baixa', shadows: 'desligadas', pixel: 'grosso', fullscreen: false });
const quiz = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, q) => [`q${q}`, { tries: 1, ok: true, wait: false }])));
const base = (metade, sala, i) => ({
  'mdd-config-v1': CFG, 'mdd-slot': '1',
  'mdd-slot1-meta': JSON.stringify({ room: i, roomName: `Sala ${i + 1} · ${sala}`, x: 1e9, z: 1e9, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 100, chapter: metade ? 7 : 3, duro: true, done: [], metade, fora: [], face: 1, at: 1 }),
  'mdd-slot1-progress': JSON.stringify({ flags: Object.fromEntries(MARCOS.map((m) => [m, true])), burned: {} }),
  'mdd-slot1-diary': JSON.stringify({ gems: [], rooms: mapa.flatMap((m) => m.salas.map((s, j) => `Sala ${j + 1} · ${s.n}`)), strokes: [], stamps: [], pages: ['p23'] }),
  'mdd-slot1-quiz': quiz,
});
async function entra(dados) {
  await p.goto(URL.replace(/\/\?.*/, '/vazia.html')); // (o mesmo endereço, sem o jogo: escrever no armazenamento sem que ninguém regrave)
  await p.evaluate((d) => { localStorage.clear(); for (const [a, v] of Object.entries(d)) if (v !== null) localStorage.setItem(a, v); sessionStorage.setItem('mdd-play', '1'); }, dados);
  falhas = [];
  await p.goto(URL);
  await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' || /Clique para começar/i.test(document.body.innerText), null, { timeout: 90000, polling: 200 }).catch(() => {});
  await p.mouse.click(240, 135);
  await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 90000, polling: 200 }).catch(async (e) => { await p.screenshot({ path: path.join(pasta, 'parou.png') }).catch(() => {}); throw e; });
}
if (modo === '--colhe') {
  const salvos = [];
  for (const metade of [0, 1]) {
    const t0 = Date.now();
    await entra(base(metade, mapa[metade].salas[0].n, 0));
    await p.waitForTimeout(2500);
    const salas = await p.evaluate(() => { const M = window.__mdd, R = M.three().rooms; return M.rooms().map((r, i) => ({ i, n: r.n, f: !!R[i].fantasma || !R[i].group?.children?.length })).filter((s) => !s.f); });
    for (const s of salas) {
      const r = await p.evaluate(async ({ i, face }) => {
        const M = window.__mdd, esp = (ms) => new Promise((f) => setTimeout(f, ms));
        const tec = (t, c) => window.dispatchEvent(new KeyboardEvent(t, { key: c, bubbles: true }));
        M.goto(i); await esp(350);
        tec('keydown', String(face)); await esp(40); tec('keyup', String(face)); await esp(250);
        tec('keydown', 'w'); await esp(700); tec('keyup', 'w'); await esp(300);
        for (let t = 0; t < 40 && (M.cine().holds || M.cine().burn !== null); t++) await esp(250);
        const antes = localStorage.getItem('mdd-slot1-meta'); M.save();
        for (let t = 0; t < 30 && localStorage.getItem('mdd-slot1-meta') === antes; t++) await esp(60);
        const st = M.state();
        return { mudou: localStorage.getItem('mdd-slot1-meta') !== antes, st: [st.x, st.y, st.z, st.room], cine: M.cine(), d: Object.fromEntries(Object.keys(localStorage).filter((c) => /^mdd-(slot|config)/.test(c)).map((c) => [c, localStorage.getItem(c)])) };
      }, { i: s.i, face: 1 + (s.i % 6) });
      const m = JSON.parse(r.d['mdd-slot1-meta']);
      delete m.thumb; r.d['mdd-slot1-meta'] = JSON.stringify(m);
      if (!r.mudou) console.log(`✗ ${s.n}: não salvou ${JSON.stringify(r.cine)}`);
      else salvos.push({ metade, pedida: s.n, ...r });
    }
    console.log(`metade ${metade}: ${salas.length} salas em ${((Date.now() - t0) / 1000).toFixed(0)} s; ${falhas.length} erro(s) ${falhas.slice(0, 3).join(' | ')}`);
  }
  writeFileSync(ARQ, JSON.stringify(salvos));
  console.log(`FIM ${salvos.length} salvos`);
} else {
  // (FEITAS=<registros de antes, separados por vírgula>: pula as salas que já passaram, para continuar uma bateria parada no meio)
  const feitas = (process.env.FEITAS ?? '').split(',').filter(Boolean).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/^✓ (.+) \(\d+ s\)$/gm)].map((m) => m[1]));
  const meus = JSON.parse(readFileSync(ARQ, 'utf8'))
    .filter((s) => (!so || s.pedida.includes(so)) && !feitas.includes(JSON.parse(s.d['mdd-slot1-meta']).roomName))
    .filter((_s, j) => j % +n === +k);
  let ruins = 0;
  for (const s of meus) {
    const m = JSON.parse(s.d['mdd-slot1-meta']), t0 = Date.now(), ruim = [];
    try {
      await entra(s.d);
      const r = await p.evaluate(async () => {
        const M = window.__mdd, esp = (ms) => new Promise((f) => setTimeout(f, ms));
        const tec = (t, c) => window.dispatchEvent(new KeyboardEvent(t, { key: c, bubbles: true }));
        const a = M.state(), sala = M.rooms()[a.room].n;
        const pes = M.feet(); await esp(1200);
        let preso = true; for (let t = 0; t < 100 && preso; t++) { const c = M.cine(); preso = !!(c.holds || c.burn !== null || c.intro !== null); if (preso) await esp(300); }
        const b0 = M.state(); let andou = 0;
        for (const c of ['s', 'w', 'a', 'd']) { const q = M.state(); tec('keydown', c); await esp(450); tec('keyup', c); const z = M.state(); andou = Math.max(andou, Math.hypot(z.x - q.x, z.z - q.z)); }
        return { sala, x: a.x, y: a.y, z: a.z, pes, caiu: a.y - b0.y, preso, andou, inv: M.inv(), face: a.face ?? null, erro: localStorage.getItem('mdd-erro'), meta: JSON.parse(localStorage.getItem('mdd-slot1-meta')) };
      });
      const nome = (t) => t.replace(/^Sala \d+ · /, '');
      if (nome(r.sala) !== nome(m.roomName)) ruim.push(`voltou para «${r.sala}»`);
      const d = Math.hypot(r.x - s.st[0], r.z - s.st[2]), dy = Math.abs(r.y - s.st[1]);
      if (d > 0.4 || dy > 0.6) ruim.push(`voltou a ${d.toFixed(1)} m (altura ${dy.toFixed(1)})`);
      if (r.preso) ruim.push('uma cena prende há 30 s');
      if (Math.abs(r.caiu) > 1.5) ruim.push(`caiu ${r.caiu.toFixed(1)} m ao entrar`);
      if (r.andou < 0.25) ruim.push(`não anda (${r.andou.toFixed(2)} m)`);
      if (!r.inv.die) ruim.push('sem o dado na mão');
      if (r.face !== null && r.face !== m.face) ruim.push(`face ${m.face} virou ${r.face}`);
      if (r.erro) ruim.push('mdd-erro ' + r.erro.slice(0, 200));
    } catch (e) { ruim.push('não abriu: ' + e.message.split('\n')[0].slice(0, 160)); }
    ruim.push(...falhas.slice(0, 3));
    if (ruim.length) ruins++;
    console.log(`${ruim.length ? '✗' : '✓'} ${m.roomName} (${((Date.now() - t0) / 1000).toFixed(0)} s)${ruim.length ? ': ' + ruim.join(' · ') : ''}`);
  }
  console.log(`FIM ${meus.length} salvos, ${ruins} com problema`);
}
await b.close();
process.exit(0);
