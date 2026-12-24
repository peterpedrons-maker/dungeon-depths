import { abre, erros } from './lib.mjs';
const so = process.argv[2];
if (!so || so === '1') { const { browser, page, vai, foto } = await abre('cap6=1&ir=papelempe', 'Papel em Pé', 960, 540);
const T = 1200;
await foto('s1_a_entrada');
for (const [n, ...v] of [['b_e1', 5, -3, 3, 2.4, -13], ['c_sw', -3, -6, -7, 2, -2.5], ['d_fresta', -6.3, -2.5, -25, 0.5, -2.5], ['e_misula', -4.4, -7.4, -4.7, 4.6, -1], ['f_porta', 0, -10, 0, 2.5, -18]]) { await vai(...v); await page.waitForTimeout(T); await foto('s1_' + n); }
await browser.close(); }
if (!so || so === '2') { const { browser, page, vai, foto } = await abre('cap6=1&ir=porumtriz', 'Por um Triz', 960, 540);
await foto('s2_a_entrada');
for (const [n, ...v] of [['b_torre', -1.4, -4.4, 0.6, 5.6, -10], ['c_alcova', 4.6, -2.9, 5, 1.6, -9], ['d_passagem', -6, -1, -6, 1.6, -8], ['e_porta', -2, -13, -2, 3.6, -18], ['f_vao', -2, -6, -2, 1.6, -10]]) { await vai(...v); await page.waitForTimeout(1200); await foto('s2_' + n); }
await browser.close(); }
console.log(erros.slice(0, 6));
