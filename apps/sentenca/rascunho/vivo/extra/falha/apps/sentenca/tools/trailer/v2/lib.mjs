// o trailer de 12/12 (docs/TRAILER_ROTEIRO.md): o mesmo relógio virtual do trailer antigo (../vt.js), a 30 quadros por segundo
import { createRequire } from 'module';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
export const OUT = process.env.TRAILER_OUT ?? fileURLToPath(new URL('../out/v2/', import.meta.url));
export const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5400/';
export const FPS = 30;
export const W = +(process.env.TW ?? 1920);
export const H = +(process.env.TH ?? 1080);
const VT = fileURLToPath(new URL('../vt.js', import.meta.url));
mkdirSync(OUT + 'clips', { recursive: true });
mkdirSync(OUT + 'probe', { recursive: true });
// tudo que é interface do jogo some (o balão do dado só aparece no plano 4, que o mostra de propósito)
export const HIDE = '.clicktoplay,.crosshair,.prompt,.skipintro,.toast,.hint-pc,.touchbtns,.diary-btn,.book-call,.btn-throw,.overlay,.start,.help,.hint,.save-spin,.saving,.caption,.dlg,.thought,.bars,.roomtitle,.room-title,.title-card,.mapbtn,.hud,.hud-die,.savedie,.toolbar,.tools,.tool-btn,.subtitle,.legend,.skip,.mnu-veil,.chcard,.boato{display:none!important}';
export async function open({ url = '?intro=0&titulo=0&splash=0&lang=en', progress = null, hide = HIDE, click = true } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript({ content: readFileSync(VT, 'utf8') });
  await ctx.addInitScript((p) => {
    localStorage.clear();
    localStorage.setItem('mdd-config-v1', JSON.stringify({ lang: 'en' }));
    if (p) localStorage.setItem('mdd-progress-v1', JSON.stringify(p));
  }, progress);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  page.on('console', (m) => m.type() === 'error' && !/GL Driver|AudioContext|favicon|404/.test(m.text()) && console.log('CONSOLE', m.text().slice(0, 200)));
  await page.goto(URL0 + url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__mdd, null, { timeout: 180000 });
  // a tela de carregamento: espera o «clique para começar» (ou que ela saia sozinha) e clica
  await page.waitForFunction(() => { const l = document.querySelector('.loadscr'); return !l || l.classList.contains('asked'); }, null, { timeout: 240000 });
  if (click) await page.mouse.click(W / 2, H / 2);
  await page.waitForFunction(() => !document.querySelector('.loadscr'), null, { timeout: 60000 }).catch(() => console.log('(a tela de carregamento não saiu)'));
  await page.waitForTimeout(1500);
  if (hide) await page.addStyleTag({ content: hide });
  const ev = (f, a) => page.evaluate(f, a);
  // um passo do relógio virtual; as animações de CSS (o desenho dos glifos do balão) andam junto, presas ao mesmo relógio
  const step = async (n = 1, ms = 1000 / FPS) => {
    for (let k = 0; k < n; k++)
      await ev((m) => {
        window.__vtStep(m);
        const now = window.__vtNow();
        for (const a of document.getAnimations()) {
          if (a.__t0 == null) a.__t0 = now;
          a.pause();
          a.currentTime = now - a.__t0;
        }
      }, ms);
  };
  return { browser, page, ev, step };
}
export function encoder(file, fps = FPS) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '10', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  return {
    async put(buf) {
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    },
    close: () => new Promise((r) => {
      ff.on('close', r);
      ff.stdin.end();
    }),
  };
}
// (a pausa: o navegador sem foco ou o ponteiro solto abre o menu; fecha-o pelo «Continuar»)
export const unpause = (page) => page.evaluate(() => { const r = document.querySelector('.mnu-veil.pause .title-list > *'); if (r) r.click(); return !!r; });
export const shot = (page) => page.screenshot({ type: 'jpeg', quality: 96 });
export const probe = async (page, name) => writeFileSync(OUT + `probe/${name}.jpg`, await shot(page));
export const ease = (u) => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
export const easeIO = (u) => (u < 0 ? 0 : u > 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// um caminho por chaves [u, p, t, fov]: interpolação de Catmull-Rom (suave, sem tranco nas chaves)
export function path(keys) {
  const cr = (p0, p1, p2, p3, s) => p1.map((_, i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * s + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * s * s + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * s * s * s));
  return (u) => {
    let i = 0;
    while (i < keys.length - 2 && u >= keys[i + 1][0]) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
    const s = Math.min(1, Math.max(0, (u - k1[0]) / (k2[0] - k1[0] || 1)));
    return { p: cr(k0[1], k1[1], k2[1], k3[1], s), t: cr(k0[2], k1[2], k2[2], k3[2], s), fov: (k1[3] ?? 55) + ((k2[3] ?? 55) - (k1[3] ?? 55)) * s };
  };
}
