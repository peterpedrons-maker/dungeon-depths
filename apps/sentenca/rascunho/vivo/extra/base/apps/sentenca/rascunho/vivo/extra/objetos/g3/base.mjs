// base do teste no navegador (s7 e s8 do cap. 4)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const OUT = '/tmp/claude-0/s/744101831698/scratchpad/objetos/g3/bruto';
export async function abre(ir, extra = '') {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  // (os outros agentes salvam arquivos o tempo todo: sem o canal do vite, a página não recarrega no meio do teste)
  await context.addInitScript(() => { const W = window.WebSocket; window.WebSocket = function (u, p) { if (String(p).includes('vite')) return { addEventListener() {}, removeEventListener() {}, send() {}, close() {}, readyState: 0 }; return new W(u, p); }; });
  const page = await context.newPage();
  const erros = [];
  page.on('pageerror', (e) => { erros.push(e.message); console.log('ERRO', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (/Shader Error|VALIDATE_STATUS/.test(t)) console.log("SHADER", t.slice(0, 1200)); else if (!/GPU stall|WebGL|THREE.WebGLRenderer|Autoplay|AudioContext/.test(t)) console.log('console.' + m.type(), t.slice(0, 300)); } });
  if (process.env.SEM) await page.route('**/rooms/cap3Props.ts*', (r) => r.fulfill({ contentType: 'application/javascript', body: 'export function propsVertigem(){} export function propsVisita(){} export function propsSemResposta(){}' }));
  await page.goto(`http://127.0.0.1:${process.env.PORTA ?? 5317}/?cap4=1&ir=${ir}&splash=0&titulo=0&intro=0&lang=pt${extra}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
  await page.addStyleTag({ content: '.clicktoplay{display:none!important}' });
  await page.waitForTimeout(6000);
  const w = (ms) => page.waitForTimeout(ms);
  const ev = (f, a) => page.evaluate(f, a);
  const room = await ev(() => window.__mdd.state().room);
  // põe o jogador num ponto LOCAL da sala i (pés em y local), olhando para yawL (local) e pitch
  const poe = async (i, x, y, z, yawL, pitch = -0.05) => {
    await ev(([i, x, y, z, yawL, pitch]) => {
      const p = window.__mdd.localToWorld(i, x, y, z);
      window.__mdd.place(p[0], p[2], 0, pitch, p[1]);
      window.__mdd.lookIn(i, yawL, pitch);
    }, [i, x, y, z, yawL, pitch]);
    await w(400);
  };
  const shot = async (nome) => { await page.screenshot({ path: `${OUT}/${nome}.png` }); console.log('captura', nome); };
  return { browser, page, w, ev, room, poe, shot, erros };
}
