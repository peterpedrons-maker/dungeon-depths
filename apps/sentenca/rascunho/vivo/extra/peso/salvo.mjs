// node salvo.mjs <dist> <pc|cel> <caso> <pasta|-> : caso = novo | cimaT | cimaL | baixoT | baixoL  (T = pela tela inicial e «Continuar»; L = entra direto depois de recarregar)
import { createRequire } from 'module'; const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
import http from 'http'; import { readFileSync, existsSync, statSync, mkdirSync } from 'fs'; import { extname, join } from 'path';
const [dist, ap, caso, pasta = '-'] = process.argv.slice(2); const D = '/tmp/claude-0/s/744101831698/scratchpad/peso/' + dist; const BUSCA = process.env.BUSCA ?? '';
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/' || !p) p = '/index.html'; const f = join(D, p); if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(5343);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const c = await b.newContext(ap === 'cel' ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
const fl = (l) => Object.fromEntries(l.split(' ').map((k) => [k, true])); const A = 'intro prologo dado giz fogo dois tres escrivao selo brasas caderno'; const base = { bonus: [], time: 5000, duro: true, solvedHere: false, at: 1 };
const casos = { novo: null, cedo: [A, { ...base, room: 2, roomName: 'A Lousa', x: 0, z: -3, feet: 0, yaw: 0, metade: 0, chapter: 1 }],
  cima: [A + ' cap1 peso', { ...base, room: 11, roomName: process.env.SALA ?? 'A Biblioteca', x: 0, z: -4, feet: 0, yaw: 0, metade: 0, chapter: 2 }],
  baixo: [A + ' cap1 peso cap2 eco cap3 troca passagem3', { ...base, room: 63, roomName: process.env.SALA ?? 'A Nave', x: 0, z: -14, feet: 0, yaw: 0.4, metade: 1, fora: ['O Poço'], chapter: 4 }] };
const k = caso.replace(/[TL]$/, ''), direto = /L$/.test(caso), S = casos[k];
const p = await c.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && erros.push(m.text().slice(0, 200)));
await p.addInitScript(([S, direto]) => { if (localStorage.getItem('teste')) return; localStorage.setItem('teste', '1'); if (S) { localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: S[0], burned: {} })); localStorage.setItem('mdd-slot1-meta', JSON.stringify(S[1])); } if (direto) sessionStorage.setItem('mdd-play', '1'); }, [S ? [fl(S[0]), S[1]] : null, direto]);
const t = Date.now(); const T = () => ((Date.now() - t) / 1000).toFixed(1); const o = {};
await p.goto(`http://127.0.0.1:5343/?splash=0&lang=pt${BUSCA}`); const est = () => p.evaluate(() => window.__mdd?.boot?.());
await p.waitForFunction(() => (window.__mdd?.boot?.().drawn ?? 0) >= 1, null, { timeout: 150000, polling: 100 }); o.quadro1 = T();
if (process.env.VER) console.log(JSON.stringify(await est()));
const info = () => p.evaluate(() => { const R = window.__mdd.three(); const s = window.__mdd.state(); return { sala: s.room, nome: R.rooms[s.room]?.name, montadas: R.rooms.filter((r) => r.name).length, pos: R.camera.position.toArray().map((v) => +v.toFixed(2)), yaw: +(s.yaw ?? 0).toFixed?.(2), metade: window.__mdd.metade?.().metade, mem: R.renderer.info.memory }; });
if (!direto) {
  await p.waitForFunction(() => document.body.innerText.match(/Novo jogo|Continuar|NOVO JOGO|CONTINUAR/i), null, { timeout: 150000, polling: 100 }).catch(() => {}); o.titulo = T(); o.t1 = JSON.stringify(await info());
  await p.waitForTimeout(1500); await p.evaluate(() => [...document.querySelectorAll('button,[role=button]')].find((x) => /Agora/i.test(x.innerText + x.textContent + (x.getAttribute('aria-label') ?? '')))?.click()); await p.waitForTimeout(3500); if (pasta !== '-') { mkdirSync(pasta, { recursive: true }); await p.screenshot({ path: `${pasta}/${caso}_${ap}_titulo.png` }); }
  if (S) { const t2 = Date.now(); await p.evaluate(() => document.querySelector('.title-list button, .title-list [role=button], .title-list > *').click());
    await p.waitForFunction(() => window.__mdd.boot().mode === 'load', null, { timeout: 60000, polling: 50 }); o.cliqueAteCarga = ((Date.now() - t2) / 1000).toFixed(1); const t3 = Date.now(); await esperaPronto(); o.cliqueAtePronto = ((Date.now() - t2) / 1000).toFixed(1); }
} else { await esperaPronto(); o.pronto = T(); }
async function esperaPronto() { for (let i = 0; i < 1200; i++) { const x = await p.evaluate(() => window.__mdd.boot()); if (x.mode === 'play' || x.pronto) break; const tx = await p.evaluate(() => document.body.innerText); if (/Clique|Toque|Aperte/i.test(tx)) break; await p.waitForTimeout(100); } }
if (S) { const v = p.viewportSize(); await p.mouse.click(v.width / 2, v.height / 2); await p.waitForFunction(() => window.__mdd.boot().mode === 'play', null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(3000); o.jogo = JSON.stringify(await info()); if (pasta !== '-') { mkdirSync(pasta, { recursive: true }); await p.screenshot({ path: `${pasta}/${caso}_${ap}_jogo.png` }); } }
console.log(dist, ap, caso, JSON.stringify(o, null, 1), erros.length ? 'ERROS ' + erros.join(' || ') : 'sem erros'); await b.close(); sv.close();
