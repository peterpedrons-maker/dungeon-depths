import re
s=open('/home/user/dungeon-depths/apps/sentenca/tools/verify_c6_jogo.mjs').read()
m=re.findall(r"\n( *)await page\.goto\(",s); print('goto',len(m)); assert len(m)>=1
s=s.replace("await page.goto(","""globalThis.PG = page;
  await page.route(/audioCap6\\.ts/, async (r) => { const x = await r.fetch(); let b = await x.text();
    const log = (e) => `(globalThis.__k ??= []).push([+(performance.now()/1000).toFixed(1), ${e}]);`;
    b = b.replace(/(export function cap6\\([^)]*\\)\\s*\\{)/, `$1${log('key')}`).replace(/(export function lugar6\\([^)]*\\)\\s*\\{)/, `$1${log('key')}`).replace(/(export function nao\\([^)]*\\)\\s*\\{)/, `$1${log("'nao:'+ev")}`);
    await r.fulfill({ response: x, body: b }); });
  await page.route(/c6bocafechada\\.ts/, async (r) => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('cada: [35, 80]', 'cada: [1, 2]') }); });
  await page.goto(""",1)
b="ok(erros.length === 0,"; assert s.count(b)==1
s=s.replace(b,"console.log('CHAVES', (await PG.evaluate(() => globalThis.__k ?? [])).map((k) => k.join(' ')).join(' | '));\n"+b)
open('/tmp/claude-0/s/744101831698/scratchpad/c6som/t/jogo34.mjs','w').write(s)
