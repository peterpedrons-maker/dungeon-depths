import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
const ids = ['n1','acender','n2','n3','porta','voce','boato','eu','grande','boatodado','igual','placa'];
await p.addInitScript((ids) => { localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: { intro: true, prologo: true, caderno: true, dado: true, giz: true }, burned: {} }));
 localStorage.setItem('mdd-slot1-diary', JSON.stringify({ seen: Object.fromEntries(ids.map((x, k) => [x, { room: 'Sala 1 · O Poço', at: k }])), order: ids, notes: { acender: 'fogo?', n3: 'três', porta: 'porta (acho)', igual: 'igual' }, texts: [], pages: ['p2'], rooms: ['Sala 1 · O Poço'], strokes: [], stamps: [], gems: [], unread: 0, copy: { from: 'parede', room: 'Sala 1 · O Poço', lines: [['voce', 'acender', 'porta'], ['boatodado', 'igual']] } })); }, ids);
await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 }); await p.waitForTimeout(800);
const M = (f, a) => p.evaluate(f, a);
await p.evaluate(() => window.__mdd.diary(true)); await p.waitForTimeout(1800);
const lay = await M(() => window.__mdd.bookLayout());
const vai = async (s) => { await M((s) => window.__mdd.bookClick(`goto:${s}`), s); await p.waitForTimeout(1500); };
const foto = (n) => p.screenshot({ path: `${process.argv[2]}/${n}.png`, timeout: 60000 });
await vai(lay.dictAt); for (const x of ['acender', 'n1', 'boatodado']) { await M((x) => window.__mdd.bookClick(`sel:${x}`), x); await p.waitForTimeout(500); await foto('l_' + x); }
await vai(lay.copyAt); await M(() => window.__mdd.bookClick('csel:1')); await p.waitForTimeout(500); await foto('l_copia');
await vai(lay.mapAt); await M(() => window.__mdd.bookClick('pen:4')); await p.waitForTimeout(400); await M(() => window.__mdd.bookClick('stamp:1')); await p.waitForTimeout(500); await foto('l_mapa');
await M(() => window.__mdd.diary(false)); await p.waitForTimeout(1500); await M(() => window.__mdd.bookTutorial()); const f = Date.now() + 30000;
while (Date.now() < f) { const x = await M(() => window.__mdd.bookTut()); if (x?.part === 'simbolos' && x.phase === 'pick') { for (let i = 0; i < 4; i++) { await foto('l_tut' + i); await p.waitForTimeout(170); } break; } if (x?.phase === 'pick' && x.want) await M((id) => window.__mdd.bookClick(id), x.want); else await p.keyboard.press('Space'); await p.waitForTimeout(250); }
await b.close();
