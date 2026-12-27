import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } });
p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('framenavigated', () => console.log('navegou'));
await p.goto('http://127.0.0.1:5321/?lang=pt&splash=0&aviso=0');
await p.waitForFunction(() => document.querySelector('.title-scr') && !document.querySelector('.loadscr'), undefined, { timeout: 60000 });
await p.getByText('Novo jogo').first().click();
const e = p.getByText('Espaço 1'); console.log('achados', await e.count(), await p.evaluate(() => [...document.querySelectorAll('button')].map((x) => x.textContent.slice(0, 40))));
await e.last().click();
for (let i = 0; i < 18; i++) { await p.waitForTimeout(700); console.log(await p.evaluate(() => window.__mdd ? window.__mdd.boot().mode + ' ' + JSON.stringify(window.__mdd.boot().resto) + ' ' + JSON.stringify(Object.keys(localStorage)) + ' ' + [...document.querySelectorAll('button')].map((x) => x.textContent.slice(0, 14)).join('|') : '-')); }
await b.close();
