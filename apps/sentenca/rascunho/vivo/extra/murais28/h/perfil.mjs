// folha.mjs <entrada.ts> <saida.png> [k=v] : junta e abre numa página; a página põe window.PRONTO = canvas
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
const R = '/home/user/dungeon-depths/apps/sentenca/';
const require = createRequire(R + 'package.json');
const { rolldown } = await import(R + 'node_modules/rolldown/dist/index.mjs');
const { chromium } = require('playwright');
const [ent, out, ...kv] = process.argv.slice(2);
const b = await rolldown({ input: ent, cwd: R, resolve: { modules: [R + 'node_modules'], alias: { '@': R + 'src', '@antes': '/tmp/claude-0/s/744101831698/scratchpad/murais28/antes' } }, transform: { define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"x"', 'import.meta.env.BASE_URL': '"/"', '__VERSAO__': '"x"', '__MODELOS__': '{}' } }, logLevel: 'silent' });
const { output } = await b.generate({ format: 'iife', name: 'X', codeSplitting: false });
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await br.newPage({ viewport: { width: 1600, height: 900 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => console.log(m.text()));
await p.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<canvas id=o></canvas>' }));
await p.goto('http://127.0.0.1:1/x?' + kv.join('&'));
const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); await p.evaluate(output[0].code + ';0'); const { profile } = await cdp.send('Profiler.stop'); const T = {}; const id = Object.fromEntries(profile.nodes.map((n) => [n.id, n])); profile.samples.forEach((s, i) => { const n = id[s].callFrame; const k = n.functionName + ':' + n.lineNumber; T[k] = (T[k] ?? 0) + profile.timeDeltas[i] / 1000; }); console.log(Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => k + ' ' + v.toFixed(1)).join('\n'));
const d = await p.evaluate(async () => { await window.VAI; return document.getElementById('o').toDataURL('image/png'); });
writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
await br.close();
