// uma página VAZIA com o rato preso: cresce? node branco.mjs <preso|solto>
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
let chromium;
try { ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const modo = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const mem = () => {
  const L = execSync('ps -eo pid,ppid,args', { maxBuffer: 1e8 }).toString().split('\n').slice(1).map((l) => l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean);
  const pai = new Map(L.map((m) => [+m[1], +m[2]]));
  const meu = (p) => { while (pai.has(p)) { if (p === process.pid) return true; p = pai.get(p); } return false; };
  const o = {};
  for (const m of L) if (/chrome-headless-shell/.test(m[3]) && meu(+m[1])) { const t = m[3].match(/--type=([\w-]+)/)?.[1] ?? 'main'; try { const s = readFileSync(`/proc/${m[1]}/status`, 'utf8'); o[t] = Math.max(o[t] ?? 0, Math.round(+s.match(/RssAnon:\s+(\d+)/)[1] / 1024)); } catch {} }
  return `main ${o.main} page ${o.renderer}`;
};
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
await p.goto('http://127.0.0.1:5321/favicon.ico').catch(() => {});
await p.setContent('<canvas id=c width=320 height=180></canvas>');
await p.evaluate((modo) => {
  window.n = { move: 0, raw: 0, zero: 0 };
  c.addEventListener('pointermove', (e) => { n.move++; if (!e.movementX && !e.movementY) n.zero++; const t = performance.now(); while (performance.now() - t < (modo.includes('lento') ? 60 : 0)); });
  if (modo.includes('preso')) c.addEventListener('click', () => c.requestPointerLock());
}, modo);
console.log('antes', mem());
await p.mouse.click(160, 90);
await p.waitForTimeout(500);
if (modo.includes('trava')) { void p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 20000); }).catch(() => {}); }
for (let t = 4; t <= 28; t += 4) { await new Promise((f) => setTimeout(f, 4000)); console.log(t + 's', mem()); }
console.log(JSON.stringify(await p.evaluate(() => n)));
await b.close();
