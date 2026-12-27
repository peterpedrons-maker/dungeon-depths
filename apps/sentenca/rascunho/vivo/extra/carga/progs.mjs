import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const c = await b.newContext({ viewport: { width: 200, height: 120 } });
// guarda o texto de cada shader ao compilar, sem compilar de verdade mais do que preciso
await c.addInitScript(() => { window.__src = new Map(); const P = WebGL2RenderingContext.prototype; const a = P.shaderSource; P.shaderSource = function (s, t) { s.__t = t; return a.call(this, s, t); }; const l = P.linkProgram; window.__pg = []; const at = P.attachShader; P.attachShader = function (p, s) { (p.__s ??= []).push(s.__t); return at.call(this, p, s); }; P.linkProgram = function (p) { window.__pg.push(p.__s); return l.call(this, p); }; });
const p = await c.newPage();
await p.goto('http://127.0.0.1:5321/?lang=pt&titulo=0&intro=0&splash=0&ir=Pedra%20Solta');
await p.waitForFunction(() => window.__mdd?.progs && window.__mdd.progs().warm === 'done', undefined, { timeout: 150000 });
const r = await p.evaluate(() => ({ pg: window.__pg, keys: window.__mdd.three().renderer?.info.programs?.map((x) => [x.name, x.cacheKey, x.usedTimes]) ?? null }));
writeFileSync(process.argv[2], JSON.stringify(r)); console.log('programas ligados', r.pg.length, 'chaves', r.keys?.length); process.exit(0);
