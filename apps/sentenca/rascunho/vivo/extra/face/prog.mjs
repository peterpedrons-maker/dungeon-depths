import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); const sala = process.argv[2] || 'corrente';
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.addInitScript(() => { window.__src = []; const G = WebGL2RenderingContext.prototype; const o = G.shaderSource; G.shaderSource = function (s, t) { if (t.includes('gl_FragColor') || t.includes('pc_fragColor')) window.__src.push([performance.now(), t]); return o.call(this, s, t); }; });
await p.goto(`http://127.0.0.1:5321/?ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`);
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 90000 });
const n = () => p.evaluate(() => window.__src.length); const out = [];
out.push(['jogo', await n()]); await p.waitForTimeout(12000); out.push(['parado 12 s', await n()]);
for (const k of ['1', '2', '3', '4', '5', '6']) { await p.keyboard.press(k); await p.waitForTimeout(3000); out.push([k, await n()]); }
console.log(JSON.stringify(out));
const jogo = out[0][1];
console.log(await p.evaluate((jogo) => { const s = window.__src.map((x) => x[1]); const def = (t) => new Set(t.split('\n').filter((l) => l.startsWith('#define')).map((l) => l.trim())); const luz = (t) => (t.match(/NUM_[A-Z_]*LIGHT[A-Z_]*\s+\d+|i < \d+/g) || []).join(','); const R = [];
  for (let i = jogo; i < s.length; i++) { const t = s[i]; const igual = s.slice(0, i).indexOf(t); const corpo = t.replace(/^#define.*$/gm, '').replace(/\d+/g, '#'); let perto = -1; for (let j = i - 1; j >= 0; j--) if (s[j].replace(/^#define.*$/gm, '').replace(/\d+/g, '#') === corpo) { perto = j; break; }
    let dif = ''; if (perto >= 0 && igual < 0) { const a = t.split('\n'), c = s[perto].split('\n'); const A = new Set(a), C = new Set(c); dif = a.filter((l) => !C.has(l)).slice(0, 4).join(' ; ') + '  <<ANTES>>  ' + c.filter((l) => !A.has(l)).slice(0, 4).join(' ; '); }
    R.push(i + ' ' + (t.match(/SHADER_NAME (\S+)/) || [])[1] + ' igual=' + igual + ' perto=' + perto + ' ' + dif.slice(0, 260)); } return R.slice(0, 40).join('\n'); }, jogo));
await b.close();
