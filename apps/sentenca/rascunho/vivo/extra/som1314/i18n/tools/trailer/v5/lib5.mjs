// o trailer de 14/12 (a versão 5: tudo nas salas de verdade, pelos olhos do jogador). O mesmo relógio virtual (../vt.js), a 24 quadros por
// segundo, 1920 × 1080; cada plano sai num clipe separado com 0,5 s de sobra antes e depois (TRAILER_OUT, `clips/`)
import { createRequire } from 'module';
import { readFileSync, mkdirSync, writeFileSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
export const OUT = process.env.TRAILER_OUT ?? fileURLToPath(new URL('../out/v5/', import.meta.url));
export const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5402/';
export const FPS = 24;
export const W = +(process.env.TW ?? 1920);
export const H = +(process.env.TH ?? 1080);
const VT = fileURLToPath(new URL('../vt.js', import.meta.url));
mkdirSync(OUT + 'clips', { recursive: true });
mkdirSync(OUT + 'probe', { recursive: true });
// toda a interface some (a mão com o dado fica: ela é do mundo 3D). O balão do dado (.boato) só no plano A2, que o mostra de propósito
export const HIDE = '.clicktoplay,.crosshair,.prompt,.skipintro,.toast,.hint-pc,.touchbtns,.diary-btn,.book-call,.btn-throw,.overlay,.start,.help,.hint,.save-spin,.saving,.caption,.dlg,.thought,.bars,.roomtitle,.room-title,.title-card,.mapbtn,.hud,.hud-die,.savedie,.toolbar,.tools,.tool-btn,.subtitle,.legend,.skip,.mnu-veil,.chcard,.boato,.facebar,.faces,.die-faces,.fps,.dbg,.recusa{display:none!important}';
export async function open({ url = '?intro=0&titulo=0&splash=0&lang=en', progress = null, hide = HIDE, click = true, lang = 'en' } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript({ content: readFileSync(VT, 'utf8') });
  await ctx.addInitScript(([p, lang]) => {
    localStorage.clear();
    localStorage.setItem('mdd-config-v1', JSON.stringify({ lang }));
    if (p) localStorage.setItem('mdd-progress-v1', JSON.stringify(p));
  }, [progress, lang]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  page.on('console', (m) => m.type() === 'error' && !/GL Driver|AudioContext|favicon|404/.test(m.text()) && console.log('CONSOLE', m.text().slice(0, 200)));
  await page.goto(URL0 + url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__mdd, null, { timeout: 240000 });
  await page.waitForFunction(() => { const l = document.querySelector('.loadscr'); return !l || l.classList.contains('asked'); }, null, { timeout: 300000 });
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
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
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
export const unpause = (page) => page.evaluate(() => { const r = document.querySelector('.mnu-veil.pause .title-list > *'); if (r) r.click(); return !!r; });
export const shot = (page) => page.screenshot({ type: 'jpeg', quality: 96 });
export const probe = async (page, name) => writeFileSync(OUT + `probe/${name}.jpg`, await shot(page));
export const ease = (u) => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
export const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export const sm = (a, b, x) => ease((x - a) / (b - a));
// o olhar de gente: um alvo que muda devagar e um tremor leve (duas senoides lentas, sem nada de aleatório: a gravação se repete igual)
export const sway = (t, k = 1) => [Math.sin(t * 0.9 + 0.3) * 0.006 * k + Math.sin(t * 2.3 + 1.1) * 0.0025 * k, Math.sin(t * 0.7 + 2.0) * 0.004 * k + Math.sin(t * 1.9) * 0.002 * k];
// os sons do jogo durante a gravação: embrulha os métodos do motor de som (a classe Sfx, o mesmo módulo do jogo) e anota [s, método, args, d]
// (d = 0: o jogo chamou; d > 0: o motor chamou de dentro de outro método). O som de cada clipe sai de refazer as chamadas d = 0 (som5.mjs)
export async function soundLog(ev) {
  return ev(async () => {
    const m = await import('/src/scene/audio.ts');
    const P = m.Sfx.prototype;
    window.__sndLog = [];
    if (P.__wrapped) return true;
    P.__wrapped = true;
    let depth = 0;
    for (const k of Object.getOwnPropertyNames(P)) {
      if (k === 'constructor' || k === 'debug' || k === 'music' || k.startsWith('_')) continue;
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (!d || typeof d.value !== 'function') continue;
      const f = d.value;
      P[k] = function (...a) {
        try { window.__sndLog.push([+(window.__vtNow() / 1000).toFixed(4), k, a.map((x) => (x && typeof x === 'object' ? JSON.parse(JSON.stringify(x)) : x)), depth]); } catch (e) {}
        depth++;
        try { return f.apply(this, a); } finally { depth--; }
      };
    }
    return true;
  });
}
// sem as perguntas do dado (elas trariam o dado para o meio da tela com as opções): todas já respondidas, só na memória desta gravação
export const noQuiz = (ev) => ev(async () => {
  const m = await import('/src/story/quiz.ts');
  const s = m.quiz.debug().saved;
  for (const q of m.QUIZ) s[q.id] = { tries: 1, ok: true, wait: false };
  m.quiz.noSave();
  return m.QUIZ.length;
});
