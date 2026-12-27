import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.addInitScript(() => { window.__gl = []; const G = WebGL2RenderingContext.prototype;
  for (const n of ['compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getShaderParameter','texImage2D','texSubImage2D','texStorage2D','generateMipmap','bufferData','drawElements','drawArrays','drawElementsInstanced','readPixels','getUniformLocation','getActiveUniform','getActiveAttrib','clientWaitSync','finish','getError','blitFramebuffer']) { const o = G[n]; if (o) G[n] = function (...a) { const t = performance.now(); const r = o.apply(this, a); const d = performance.now() - t; if (d > 40) window.__gl.push([Math.round(t), n, Math.round(d), (new Error().stack || '').split('\n').slice(2, 9).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+/, '').slice(0, 70)).join(' < ')]); return r; }; } });
await p.goto(`http://127.0.0.1:5321/?ir=corrente&titulo=0&intro=0&splash=0&lang=pt`);
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 90000 }); await p.evaluate(() => { window.__gl.push([Math.round(performance.now()), 'JOGO', 0, '']); let a = performance.now(); const f = () => { const t = performance.now(); if (t - a > 1500) window.__gl.push([Math.round(a), 'QUADRO', Math.round(t - a), '']); a = t; requestAnimationFrame(f); }; f(); });
await p.waitForTimeout(8000); await p.keyboard.press('2'); await p.waitForTimeout(4000);
const l = await p.evaluate(() => window.__gl); const i = l.findIndex((x) => x[1] === 'JOGO'); const m = {}; for (const x of l.slice(i)) { m[x[1]] = (m[x[1]] || 0) + x[2]; }
console.log(JSON.stringify(m)); for (const x of l.slice(i).sort((a, c) => c[2] - a[2]).slice(0, 14)) console.log(x.join(' | ')); await b.close();
