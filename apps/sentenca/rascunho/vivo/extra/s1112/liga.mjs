import { abre, browser, erros, ok } from './base.mjs';
const { page, i, ate, vai } = await abre('parapeito', true);
const S = await page.evaluate(() => window.__c5parapeito().SALA);
const [AX, AY, AZ] = S.do_abismo;
// a pé, da s12 para a s11 e de volta
await vai(7.6, -10, 12, 2.4, -10, 1);
await page.keyboard.down('w');
ok(await ate((i) => window.__mdd.state().room === i - 1, i, 30000), 'da s12, para o leste, chega-se à s11 a pé');
await page.keyboard.up('w');
await page.evaluate((i) => window.__mdd.placeIn(i - 1, -7.6, -18, Math.PI / 2, 0, 0), i);
await page.keyboard.down('w');
ok(await ate((i) => window.__mdd.state().room === i, i, 40000), 'e da s11, pela porta, à s12');
ok(await ate((x) => window.__mdd.state().x < x, await page.evaluate((i) => window.__mdd.w(i, 7.4, 0, 0)[0], i), 30000), 'até o patamar');
await page.keyboard.up('w');
// sai com o dado na calha
await vai(-1, -1.9, -1, 1.45, 0);
await ate(() => window.__mdd.inv().prompt === 'Tocar a lousa', null, 15000); await page.keyboard.press('e');
await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1);
for (let k = 0; k < 11; k++) { const [x, y] = await page.evaluate((k) => window.__mdd.painel().tela(k), k); await page.mouse.click(x, y); await ate((k) => window.__c5parapeito().palavras[k], k); }
await page.keyboard.press('e'); await ate(() => window.__mdd.painel().k === 0);
await vai(S.pulpito.fresta[0] + AX, 1.35 + AZ, S.pulpito.fresta[0] + AX, S.pulpito.fresta[1] + AY, S.galeria.z0 + AZ, S.pulpito.y + AY);
await ate(() => window.__mdd.inv().prompt === 'Soltar o dado'); await page.keyboard.press('e');
await ate(() => window.__c5parapeito().t > 2);
await page.evaluate((i) => window.__mdd.placeIn(i - 1, -6, -18, 0, 0, 0), i);
ok(await ate(() => { const e = window.__c5parapeito(); return !e.descendo && e.palavras.every((p) => !p) && window.__mdd.quiz().why.dieState === 'hand'; }, null, 20000), 'quem sai com o dado na calha: o dado volta à mão e a lousa se apaga');
console.log(erros);
await browser.close();
