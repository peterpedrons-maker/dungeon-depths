// a mão sozinha, sem o jogo: node mao.mjs <saida.png> '<js que devolve lista de poses>'
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [out, arq] = process.argv.slice(2);
import { readFileSync } from 'node:fs';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 500)));
page.on('console', (m) => console.log(m.text().slice(0, 500)));
await page.route('**/vazio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#667"></body>' }));
await page.goto('http://127.0.0.1:5321/vazio.html');
await page.evaluate(readFileSync(arq, 'utf8'));
await page.waitForFunction(() => window.pronto, null, { timeout: 100000 });
await page.screenshot({ path: out });
await b.close();
