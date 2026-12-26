// node filme.mjs : do plano `boca` ao fim do recuo, com som
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const P = '/tmp/claude-0/s/744101831698/scratchpad/rec/filme', F = 24, S = 'http://127.0.0.1:5321';
fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(P + '/q', { recursive: true });
let b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.goto(S + '/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('denovo'));
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
const pl = await page.evaluate(() => window.__mdd.fim().planos);
const i0 = pl.findIndex((p) => p[0] === 'boca'), i1 = pl.findIndex((p) => p[0] === 'giz');
await page.waitForFunction(() => window.__mdd.fimPreparo?.()?.prontos > 12 || (window.__recuo?.filter(Boolean).length >= 6), null, { timeout: 300000 });
await page.waitForTimeout(25000);
await page.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__log = []; window.__k = 0; Sfx.prototype.final = function (id, k, v) { window.__log.push([window.__k, id, k, v ?? 1]); }; });
await page.evaluate((i) => void window.__mdd.fim(undefined, i, 0, true), i0);
await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i0, { timeout: 250000 });
await page.waitForTimeout(3000);
await page.addStyleTag({ content: '[class*=skip], [class*=pular] { display: none !important }' });
let k = 0; const t0 = Date.now();
for (; k < 420; k++) {
  const e = await page.evaluate(([k, F]) => new Promise((ok) => { window.__k = k / F; const e = k ? window.__mdd.fimPasso(1 / F, 100 + k / F) : window.__mdd.fim(); requestAnimationFrame(() => requestAnimationFrame(() => ok(e))); }), [k, F]);
  if (e.i > i1 || (e.i === i1 && e.t > 0.9)) break;
  await page.screenshot({ path: `${P}/q/${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95, timeout: 180000 });
  if (k % 48 === 0) console.log(k, e.plano, e.t, Math.round((Date.now() - t0) / 1000), 's');
}
const log = await page.evaluate(() => window.__log);
fs.writeFileSync(P + '/log.json', JSON.stringify(log)); console.log(k, JSON.stringify(log));
await b.close();
b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const a = await b.newPage();
await a.route('**/vazia', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await a.goto(S + '/vazia');
const PRE = 4; // (os sons do final a carregar)
const wav = await a.evaluate(async ([log, secs, PRE]) => {
  const { renderAudio } = await import('/src/scene/audioRender.ts');
  return renderAudio(secs + PRE, [[0, 'vol', 0.8, 0.6, 0.8], [0.1, 'final', 'denovo', 'comeca', 1], ...log.map(([t, id, k, v]) => [t + PRE, 'final', id, k, v])], 48000);
}, [log, k / F, PRE]);
fs.writeFileSync(P + '/som.wav', Buffer.from(wav, 'base64'));
await b.close();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(F), '-i', P + '/q/%05d.jpg', '-ss', String(PRE), '-i', P + '/som.wav', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', '/tmp/claude-0/s/744101831698/scratchpad/rec/recuo.mp4']);
console.log('pronto');
