import { createRequire } from 'module'; import { execSync } from 'child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const novo = async (w, h, dsf=1) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: true, isMobile: true }); return c.newPage(); };
const U = 'http://127.0.0.1:5321/';
const entra = async (ir) => { const p = await novo(932, 430); p.on('pageerror', (e) => console.log('ERRO', e.message)); await p.goto(`${U}?ir=${ir}&titulo=0&intro=0&splash=0&aviso=0&lang=pt`);
  await p.waitForFunction(() => { try { return window.__mdd.state().room >= 0 && window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 100000 }); await p.waitForTimeout(3000); return p; };
const jobs = {
  async menu() { for (const [w,h,l] of [[932,430,'pt'],[844,350,'en'],[667,320,'es'],[1280,720,'pt']]) { const p = await novo(w,h);
      await p.addInitScript(() => { try { localStorage.setItem('mdd-instalar','nunca'); localStorage.setItem('mdd-slot1-meta', JSON.stringify({ room: 3, roomName: 'O Fio de Fogo', x: 0, z: 1, feet: 0, yaw: 0, at: 1766900000000, solvedHere: false, duro: true })); } catch {} });
      await p.goto(`${U}?splash=0&aviso=0&lang=${l}`); await p.locator('.title-list').waitFor({ timeout: 120000 });
            await p.waitForTimeout(3500); await p.screenshot({ path: `menu_${w}.png` });
      console.log(w, h, await p.evaluate(() => { const r = document.querySelector('.title-stele').getBoundingClientRect(); return [r.top, r.bottom, innerHeight].map(Math.round) + ' ' + document.querySelector('.title-list').innerText.replace(/\n+/g, '|'); })); await p.close(); } },
  async pausa() { for (const [w,h] of [[932,430],[844,350],[667,320]]) { const p = await novo(w,h); await p.goto(`${U}?ir=ofiodefogo&titulo=0&intro=0&splash=0&aviso=0&lang=pt`);
      await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 100000 }); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); await p.locator('.pause .title-list').waitFor({ timeout: 8000 }); await p.waitForTimeout(900); await p.screenshot({ path: `pausa_${w}.png` });
      const foco = []; for (const k of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']) { await p.keyboard.press(k); await p.waitForTimeout(120); foco.push(await p.evaluate(() => document.activeElement?.textContent?.trim())); }
      console.log(w, await p.evaluate(() => { const r = document.querySelector('.pause .board-s').getBoundingClientRect(); return [r.top, r.bottom, innerHeight].map(Math.round) + ''; }), foco.join(' > ')); await p.close(); } },
  async envp() { const p = await novo(932,430,2); await p.goto(`${U}?ir=ofiodefogo&titulo=0&intro=0&splash=0&aviso=0&lang=pt`); await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 100000 }); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); await p.locator('.pause .title-list').waitFor({ timeout: 8000 }); await p.waitForTimeout(900); await p.screenshot({ path: 'env/pausa.png' }); await p.close(); },
  async env6() { const p = await novo(932,430,2); await p.goto(`${U}?ir=acasaescreve&titulo=0&intro=0&splash=0&aviso=0&lang=pt`); await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 100000 }); await p.waitForTimeout(6000);
      await p.evaluate(() => { window.__mdd.face(3); window.__mdd.placeIn(window.__mdd.state().room, 0.6, -14 + 12.0, 0, -0.75, 0); }); await p.waitForTimeout(4000); await p.evaluate(() => window.__mdd.placeIn(window.__mdd.state().room, 0.6, -14 + 11.3, 0, -0.95, 0)); await p.waitForTimeout(8000); await p.screenshot({ path: 'env/sala6.png' }); await p.close(); },
  async envm() { const p = await novo(932,430,2); await p.addInitScript(() => { localStorage.setItem('mdd-instalar','nunca'); localStorage.setItem('mdd-slot1-meta', JSON.stringify({ room: 3, roomName: 'O Fio de Fogo', x: 0, z: 1, feet: 0, yaw: 0, at: 1766900000000, solvedHere: false, duro: true })); });
      await p.goto(`${U}?splash=0&aviso=0&lang=pt`); await p.locator('.title-list').waitFor({ timeout: 100000 }); await p.waitForTimeout(3500); await p.screenshot({ path: 'env/menu.png' }); await p.close(); },
  async s6() { const p = await entra('acasaescreve'); await p.evaluate(() => { const i = window.__mdd.state().room; window.__mdd.placeIn(i, 0.6, -14 + 11.3, 0, -0.95, 0); }); await p.waitForTimeout(2500); await p.screenshot({ path: 's6.png' });
      await p.evaluate(() => { const i = window.__mdd.state().room; window.__mdd.placeIn(i, 0.6, -14 + 13.2, 0, -0.55, 0); }); await p.waitForTimeout(1500); await p.screenshot({ path: 's6b.png' }); await p.close(); },
  async s4() { const p = await entra('ofiodefogo'); const v = async (n, ...a) => { await p.evaluate((a) => window.__mdd.placeIn(window.__mdd.state().room, ...a), a); await p.waitForTimeout(1800); await p.screenshot({ path: `s4${n}.png` }); };
      await v('a', -2, -3.6, 1.1, -0.15, 3); await v('b', 2.5, -4.2, -0.9, -0.2, 3); await v('c', 1, -3.4, 0, -0.25, 3); await p.close(); },
};
await Promise.all((process.argv[2] ?? 'menu,s6').split(',').map((k) => jobs[k]().catch((e) => console.log(k, String(e).slice(0, 300)))));
await b.close();
