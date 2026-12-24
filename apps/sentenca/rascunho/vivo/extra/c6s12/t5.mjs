import { abre, erros } from './lib.mjs';
import { createRequire } from 'node:module';
const r = {};
for (const q of ['', 'cap5=1&ir=abismo']) {
  const { browser, page } = await abre(q || 'x=1', '');
  r[q] = await page.evaluate(() => ({ salas: window.__mdd.rooms().map((x) => x.n).filter(Boolean).length, tem6: window.__mdd.rooms().some((x) => /Papel em P|Por um Triz/.test(x.n)), estado: window.__mdd.boot().mode, sala: window.__mdd.rooms()[window.__mdd.state().room].n }));
  await browser.close();
}
console.log(JSON.stringify(r), erros.length, erros.slice(0, 3));
