import re
P='/tmp/claude-0/s/744101831698/scratchpad/som56/t/arv/tools/verify_c6_jogo.mjs'
s=open(P).read()
s=s.replace("  globalThis.PG = page;\n","")
rota='''  globalThis.PG = page;
  await page.route(/audioCap6\\.ts/, async (r) => { const x = await r.fetch(); let b = await x.text();
    const log = (e) => `(globalThis.__k ??= []).push([+(performance.now()/1000).toFixed(2), ${e}, +v.toFixed(2)]);`;
    b = b.replace(/(export function cap6\\([^)]*\\)\\s*\\{)/, `$1${log('key')}`).replace(/(export function lugar6\\([^)]*\\)\\s*\\{)/, `$1${log('key')}`);
    await r.fulfill({ response: x, body: b }); });
'''
a="  await page.goto(`${URL0}?${busca}"
assert s.count(a)==1
s=s.replace(a,rota+a)
a="  ok(await parados(), 's6: os seis esperam');\n"
assert s.count(a)==1
s=s.replace(a,a+'''  { // o corredor, antes de entrar
    await page.mouse.click(5, 5); await page.keyboard.press('Shift');
    const sala = () => page.evaluate(() => window.__mdd.rooms()[window.__mdd.state().room].n);
    await vai(-13.5, -14, 0, 3.6, -14, 2); await page.waitForTimeout(1500);
    for (const x of [-12.5, -10, -7.2, -5]) { await vai(x, -14, 0, 3.6, -14, 2); await page.evaluate(() => { globalThis.__k = []; }); await page.waitForTimeout(5000);
      console.log('x', x, await sala(), JSON.stringify(await page.evaluate(() => globalThis.__k))); }
  }
''')
a="await browser.close();\nconsole.log(fail"
assert s.count(a)==1
s=s.replace(a,'''console.log('CHAVES', JSON.stringify(globalThis.CH ?? {}));
await browser.close();
console.log(fail''')
s=s.replace("const ok = (c, m) => {","const ok = (c, m) => {\n  globalThis.PG?.evaluate(() => { const k = globalThis.__k ?? []; const o = {}; for (const [, q] of k) o[q] = (o[q] ?? 0) + 1; globalThis.__k = []; return o; }).then((o) => { if (Object.keys(o).length) console.log('     ', JSON.stringify(o)); }, () => {});",1)
open('/tmp/claude-0/s/744101831698/scratchpad/som56/t/arv/tools/jogo56.mjs','w').write(s)
