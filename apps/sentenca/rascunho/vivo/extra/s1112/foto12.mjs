import { abre, browser, erros } from './base.mjs';
const D = '/tmp/claude-0/s/744101831698/scratchpad/s1112/f12/';
const { page, i, ate, vai } = await abre('parapeito', true);
const S = await page.evaluate(() => window.__c5parapeito().SALA);
const [AX, AY, AZ] = S.do_abismo;
await page.setViewportSize({ width: 640, height: 360 });
const f = (n) => page.screenshot({ path: D + n + '.png' });
await page.evaluate(async () => { const r = window.__mdd.rooms(); });
console.log(await page.evaluate(async () => { const m = await import('/src/scene/abismo.ts'); return [[-10.8,-3],[-10.9,-8],[-10.2,-9.7],[-6.8,-9.8],[-4.4,-9.7],[-9,-9.8]].map(([x,z]) => m.fundoY(x,z).toFixed(2)); }));
const solta = async (pal) => {
  await vai(S.lousa.x, -1.9, S.lousa.x, S.lousa.y, 0);
  await ate(() => window.__mdd.inv().prompt === 'Tocar a lousa', null, 15000); await page.keyboard.press('e');
  await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1);
  for (let k = 0; k < 11; k++) for (let n = 0; n < 2; n++) {
    const t = await page.evaluate((k) => window.__c5parapeito().palavras[k], k); if (t === pal[k]) break;
    const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), k); await page.mouse.click(x, y);
    await ate(([k, t]) => window.__c5parapeito().palavras[k] !== t, [k, t]);
  }
  await page.keyboard.press('e'); await ate(() => window.__mdd.painel().k === 0);
  await page.evaluate(() => window.__mdd.face(3));
  await vai(S.pulpito.fresta[0] + AX, 1.35 + AZ, S.pulpito.fresta[0] + AX, S.pulpito.fresta[1] + AY, S.galeria.z0 + AZ, S.pulpito.y + AY);
  await ate(() => window.__mdd.inv().prompt === 'Soltar o dado'); await f('n_pulpito'); await page.keyboard.press('e');
  await ate(() => window.__c5parapeito().descendo);
};
await solta(Array(11).fill('acima'));
await vai(3.6 + AX, 0.9 + AZ, -6 + AX, 1 + AY, -17 + AZ);
await ate(() => window.__c5parapeito().t > 17); await f('n_boia');
console.log(await page.evaluate(() => window.__c5parapeito().dado));
await ate(() => window.__mdd.recusas().n > 0); await page.waitForTimeout(3500);
await solta(S.resposta);
await vai(4.6 + AX, 0.9 + AZ, -12 + AX, 9.5 + AY, -8 + AZ);
await ate(() => window.__c5parapeito().t > 6.6); await f('n_desce1');
await ate(() => window.__c5parapeito().t > 14.5); await f('n_desce2');
await vai(1.9 + AX, 1.4 + AZ, 0.9 + AX, 1.6, 1.4 + AZ); await page.waitForTimeout(300); await f('n_vao');
console.log(erros);
await browser.close();
